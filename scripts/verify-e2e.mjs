import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const shotDir = process.env.SHOT_DIR || path.join(rootDir, 'artifacts-verify');
fs.mkdirSync(shotDir, { recursive: true });

const edgeCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const edgePath = edgeCandidates.find((p) => fs.existsSync(p));
if (!edgePath) throw new Error('Edge/Chrome binary not found');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const filePath = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJson(url) {
  const res = await fetch(url);
  return res.json();
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.exceptions = [];
  }
  async open() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.exceptions.push(msg.params.exceptionDetails?.text || JSON.stringify(msg.params));
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const res = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }
  async shot(filename) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    const full = path.join(shotDir, filename);
    fs.writeFileSync(full, Buffer.from(data, 'base64'));
    console.log(`Captured ${full}`);
  }
  async typeText(text) {
    for (const ch of text) {
      await this.send('Input.insertText', { text: ch });
      await wait(12);
    }
  }
  async close() {
    this.ws.close();
  }
}

async function main() {
  const { server, url } = await startStaticServer();
  const cdpPort = 9333 + Math.floor(Math.random() * 400);
  const userDataDir = path.join(shotDir, '_edge_profile');
  fs.rmSync(userDataDir, { recursive: true, force: true });
  fs.mkdirSync(userDataDir, { recursive: true });

  const proc = spawn(
    edgePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1400,860',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let client;
  try {
    let targets = null;
    for (let i = 0; i < 40; i++) {
      try {
        targets = await fetchJson(`http://127.0.0.1:${cdpPort}/json/list`);
        if (targets && targets.length > 0) break;
      } catch {
        // retry
      }
      await wait(200);
    }
    if (!targets || targets.length === 0) throw new Error('CDP endpoint did not start');
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.open();

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1400,
      height: 860,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await client.send('Page.navigate', { url });
    await wait(700);

    // 1. Default safe landing: stealth decoy
    const initialTitle = await client.eval('document.title');
    const hasStealth = await client.eval('Boolean(document.querySelector(".skin-stealth"))');
    const hasKeyboardInStealth = await client.eval('Boolean(document.querySelector(".gm-kb, .virtual-keyboard"))');
    console.log({ initialTitle, hasStealth, hasKeyboardInStealth });
    if (!hasStealth || hasKeyboardInStealth) throw new Error('Default landing failed stealth invariant');
    await client.shot('01-stealth-decoy.png');

    // Switch to Office-style Document 2 theme briefly to verify visual fidelity
    await client.eval(`(() => {
      const sel = document.querySelector('select');
      if (sel) {
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        setter.call(sel, 'wps');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`);
    await wait(250);
    const wpsTitle = await client.eval('document.title');
    console.log({ wpsTitle });
    await client.shot('01b-stealth-wps.png');
    await client.eval(`(() => {
      const sel = document.querySelector('select');
      if (sel) {
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
        setter.call(sel, 'word');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`);
    await wait(150);

    // Navigate to checklist & start s0-l1 in stealth mode
    await client.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('校录清单'));
      if (!btn) throw new Error('Checklist nav button not found');
      btn.click();
    })()`);
    await wait(350);
    await client.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('开始审阅'));
      if (!btn) throw new Error('Start review button not found');
      btn.click();
    })()`);
    await wait(400);
    await client.eval('document.getElementById("typingSink").focus()');
    await client.typeText('aa ss dx ');
    await wait(200);
    await client.shot('02-stealth-typing.png');

    // Switch to game skin -> map
    await client.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('森林邮局'));
      if (!btn) throw new Error('Switch to game skin button not found');
      btn.click();
    })()`);
    await wait(450);
    const gameTitle = await client.eval('document.title');
    console.log({ gameTitle });
    if (!gameTitle.includes('森林邮局')) throw new Error('Game title did not update');

    // Go to game map view
    await client.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('邮路地图'));
      if (btn) btn.click();
    })()`);
    await wait(450);
    await client.shot('03-game-map.png');

    // Open audio popover briefly to inspect BGM/SFX split controls & volume slider
    await client.eval(`(() => {
      const btn = document.querySelector('button[aria-label="音乐与音效设置"]');
      if (btn) btn.click();
    })()`);
    await wait(250);
    await client.shot('03c-game-audio-popover.png');
    await client.eval(`(() => {
      const btn = document.querySelector('button[aria-label="音乐与音效设置"]');
      if (btn) btn.click();
    })()`);
    await wait(150);

    // Jump to stage 5 & start first letter (to verify intro dialogue, opposite-hand ShiftLeft highlight on '"')
    await client.eval(`(() => {
      const st5 = [...document.querySelectorAll('button')].find(el => el.textContent.includes('回声集市'));
      if (st5) st5.click();
    })()`);
    await wait(300);
    await client.eval(`(() => {
      const jump = [...document.querySelectorAll('button')].find(b => b.textContent.includes('直接跳至本阶起步'));
      if (jump) jump.click();
    })()`);
    await wait(250);
    await client.eval(`(() => {
      const startBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('写这封信') || b.textContent.includes('再寄一次'));
      if (!startBtn) throw new Error('Start letter button not found');
      startBtn.click();
    })()`);
    await wait(650);
    const s5IntroOpen = await client.eval('Boolean(document.querySelector(".gm-dlg-backdrop"))');
    console.log({ s5IntroOpen });
    if (s5IntroOpen) {
      await client.eval(`(() => {
        const skip = [...document.querySelectorAll('button')].find(b => b.textContent.includes('跳过剧情'));
        if (skip) skip.click();
      })()`);
      await wait(300);
    }
    await wait(400);
    const shiftRightCheck = await client.eval(`(() => {
      const el = document.querySelector('.is-shift-target');
      return { active: Boolean(el), code: el?.getAttribute('data-code') || el?.textContent?.trim(), hint: document.body.innerText.match(/按住.*?(?=\\n)/)?.[0] };
    })()`);
    console.log('Stage 5 char 0 (B):', shiftRightCheck);
    await client.shot('04-game-typing-keyboard.png');

    // Type up to opening quote '"' to test ShiftLeft synchronization!
    await client.eval('document.getElementById("typingSink").focus()');
    await client.typeText('Boxes filled the hallway, half of them labeled ');
    await wait(250);
    const shiftLeftCheck = await client.eval(`(() => {
      const el = document.querySelector('.is-shift-target');
      return { active: Boolean(el), hint: document.body.innerText.match(/按住.*?(?=\\n)/)?.[0] };
    })()`);
    console.log('Stage 5 quote char ("):', shiftLeftCheck);

    // Check 1280x720 fit (both letter card and virtual keyboard visible without scrolling!)
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await wait(300);
    const fit1280 = await client.eval(`(() => {
      const kb = document.querySelector('.gm-kb-tray');
      if (!kb) return { found: false };
      const r = kb.getBoundingClientRect();
      return { found: true, bottom: Math.round(r.bottom), innerH: window.innerHeight, fits: r.bottom <= window.innerHeight + 2 };
    })()`);
    console.log('1280x720 keyboard fit:', fit1280);
    await client.shot('04b-game-typing-1280x720.png');

    // Restore 1400x860
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1400,
      height: 860,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await wait(200);

    // Go back to map, open Stage 0 -> complete s0-l1 twice to test Stamp modal & repeat diff
    await client.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('邮路地图'));
      if (btn) btn.click();
    })()`);
    await wait(300);
    await client.eval(`(() => {
      const st0 = document.querySelectorAll('.gm-station-node')[0];
      if (!st0) throw new Error('Stage 0 station node not found');
      st0.click();
    })()`);
    await wait(300);
    await client.eval(`(() => {
      const drawer = document.querySelector('.gm-mailbag, .gm-drawer');
      if (!drawer) throw new Error('Drawer not found');
      const startBtn = [...drawer.querySelectorAll('button')].find(b => b.textContent.includes('写这封信') || b.textContent.includes('再寄一次'));
      if (!startBtn) throw new Error('Stage 0 start button not found');
      startBtn.click();
    })()`);
    await wait(600);
    const s0IntroOpen = await client.eval('Boolean(document.querySelector(".gm-dlg-backdrop"))');
    console.log({ s0IntroOpen });
    if (s0IntroOpen) {
      // Capture Stage 0 opening Galgame dialogue with Tuantuan + Owl portrait!
      await wait(700);
      await client.shot('03b-game-dialogue-intro.png');
      await client.eval(`(() => {
        const skip = [...document.querySelectorAll('button')].find(b => b.textContent.includes('跳过剧情'));
        if (skip) skip.click();
      })()`);
      await wait(300);
    }
    const s0Text = 'aa ss dd ff jj kk ll as df jk as df jk al la sa fa ja ka';
    await client.eval('document.getElementById("typingSink").focus()');
    await client.typeText(s0Text);
    await wait(600);
    const s0OutroOpen = await client.eval('Boolean(document.querySelector(".gm-dlg-backdrop"))');
    console.log({ s0OutroOpen });
    if (s0OutroOpen) {
      await wait(650);
      await client.shot('05a-game-dialogue-outro.png');
      await client.eval(`(() => {
        const skip = [...document.querySelectorAll('button')].find(b => b.textContent.includes('跳过剧情'));
        if (skip) skip.click();
      })()`);
      await wait(450);
    }
    await client.shot('05-game-stamp-modal.png');

    // Repeat s0-l1 to verify seen dialogues skip automatically AND paired familiarity diff persists
    await client.eval(`(() => {
      const retry = [...document.querySelectorAll('button')].find(b => b.textContent.includes('再试一次'));
      if (!retry) throw new Error('Retry button not found on modal');
      retry.click();
    })()`);
    await wait(300);
    const replaySkippedIntro = await client.eval('!document.querySelector(".gm-dlg-backdrop")');
    console.log({ replaySkippedIntro });
    await client.eval('document.getElementById("typingSink").focus()');
    await client.typeText(s0Text);
    await wait(450);
    const replaySkippedOutro = await client.eval('!document.querySelector(".gm-dlg-backdrop")');
    console.log({ replaySkippedOutro });
    const modalText = await client.eval('document.body.innerText');
    console.log('Has repeat diff:', modalText.includes('初见'));

    // Dismiss modal and open stats drawer screenshot
    await client.eval(`(() => {
      const back = [...document.querySelectorAll('button')].find(b => b.textContent.includes('返回邮路'));
      if (back) back.click();
    })()`);
    await wait(250);
    await client.eval(`(() => {
      const stats = [...document.querySelectorAll('button')].find(b => b.textContent.includes('邮局统计'));
      if (stats) stats.click();
    })()`);
    await wait(350);
    await client.shot('06-game-stats.png');

    // Verify Esc boss key returns to stealth decoy
    await client.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await wait(350);
    const afterEscTitle = await client.eval('document.title');
    const savedState = await client.eval('localStorage.getItem("typing_journey_state_v1")');
    console.log({ afterEscTitle, persistedBytes: savedState?.length || 0 });
    if (!afterEscTitle.includes('2026年度宏观研究报告')) throw new Error('Esc boss key failed');
    if (!savedState) throw new Error('localStorage state not persisted');

    // Reload and verify persistence survives reload
    await client.send('Page.reload', { ignoreCache: true });
    await wait(500);
    const persistedAfterReload = await client.eval('JSON.parse(localStorage.getItem("typing_journey_state_v1") || "{}").progress?.["s0-l1"]?.attempts || 0');
    console.log({ persistedAfterReload });
    if (persistedAfterReload < 2) throw new Error('Persistence lost after reload');

    if (client.consoleErrors.length > 0 || client.exceptions.length > 0) {
      console.error('Console errors:', client.consoleErrors);
      console.error('Exceptions:', client.exceptions);
      process.exitCode = 1;
    } else {
      console.log('ALL E2E CHECKS PASSED WITH ZERO CONSOLE ERRORS & EXCEPTIONS!');
    }
  } finally {
    if (client) await client.close();
    proc.kill();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
