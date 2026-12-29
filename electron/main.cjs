const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  globalShortcut,
  ipcMain,
  nativeImage,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_ID = 'com.emiyashirou.typingjourney';
const GLOBAL_BOSS_KEY = 'CommandOrControl+Alt+Space';
const MAX_STORAGE_BYTES = 16 * 1024 * 1024;
const ALLOWED_KEYS = new Set([
  'typing_journey_state_v1',
  'typing_journey_packs_v1',
  'doc_review_state_v2',
  'doc_review_state_v1',
]);

let mainWindow = null;
let tray = null;
let storeCache = null;
let writeTimer = null;
let storeDirty = false;
let currentIconKind = 'word';

function getIconPath(kind) {
  const file =
    kind === 'game'
      ? 'icon-game.ico'
      : kind === 'wps'
        ? 'icon-wps.ico'
        : 'icon-word.ico';
  return path.join(__dirname, '..', 'build', 'icons', file);
}

function loadIcon(kind) {
  const p = getIconPath(kind);
  const img = nativeImage.createFromPath(p);
  return img.isEmpty() ? undefined : img;
}

function getStorageFilePath() {
  return path.join(app.getPath('userData'), 'storage.json');
}

function ensureStoreLoaded() {
  if (storeCache !== null) return storeCache;
  const filePath = getStorageFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        storeCache = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (ALLOWED_KEYS.has(k) && typeof v === 'string') {
            storeCache[k] = v;
          }
        }
        return storeCache;
      }
    }
  } catch (err) {
    console.warn('[desktop] Failed to load storage.json, starting fresh:', err?.message || err);
  }
  storeCache = {};
  return storeCache;
}

function flushStoreSync() {
  if (!storeDirty || !storeCache) return true;
  if (writeTimer) {
    clearTimeout(writeTimer);
    writeTimer = null;
  }
  const filePath = getStorageFilePath();
  const dir = path.dirname(filePath);
  const tmpPath = `${filePath}.tmp`;
  try {
    fs.mkdirSync(dir, { recursive: true });
    const serialized = JSON.stringify(storeCache);
    if (Buffer.byteLength(serialized, 'utf-8') > MAX_STORAGE_BYTES) {
      return false;
    }
    fs.writeFileSync(tmpPath, serialized, 'utf-8');
    fs.renameSync(tmpPath, filePath);
    storeDirty = false;
    return true;
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {}
    console.warn('[desktop] Failed to flush storage.json:', err?.message || err);
    return false;
  }
}

function scheduleFlush() {
  if (writeTimer) clearTimeout(writeTimer);
  writeTimer = setTimeout(() => {
    writeTimer = null;
    flushStoreSync();
  }, 250);
}

function sendForceDecoy() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('boss:force-decoy');
  }
}

function applyWindowMeta(title, iconKind) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (typeof title === 'string' && title.length > 0) {
    mainWindow.setTitle(title);
  }
  if (iconKind && iconKind !== currentIconKind) {
    currentIconKind = iconKind;
    const ico = loadIcon(iconKind);
    if (ico) mainWindow.setIcon(ico);
  }
}

function showWindow(forceDecoy = false) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (forceDecoy) sendForceDecoy();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function hideWindowToTray() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  sendForceDecoy();
  mainWindow.hide();
}

function toggleGlobalBossKey() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isVisible()) {
    hideWindowToTray();
  } else {
    showWindow(false);
  }
}

function createTray() {
  const icon = loadIcon('game');
  if (!icon) return;
  tray = new Tray(icon);
  tray.setToolTip('森林邮局 · Forest Post Office');

  const menu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => showWindow(false),
    },
    {
      label: '切回办公伪装 (Esc)',
      click: () => showWindow(true),
    },
    {
      label: '隐藏窗口 (Ctrl+Alt+Space)',
      click: () => hideWindowToTray(),
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(menu);
  tray.on('click', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isVisible()) hideWindowToTray();
    else showWindow(false);
  });
}

function createMainWindow() {
  const distIndexPath = path.join(__dirname, '..', 'dist', 'index.html');
  const allowedOriginUrl = pathToFileURL(path.join(__dirname, '..', 'dist')).href;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f3f3f3',
    title: '2026年度宏观研究报告 - 办公文档模式 1',
    icon: loadIcon('word'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  mainWindow.removeMenu();

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!targetUrl.startsWith(allowedOriginUrl)) {
      event.preventDefault();
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadFile(distIndexPath);
}

// IPC handlers
ipcMain.on('storage:load', (event, key) => {
  if (typeof key !== 'string' || !ALLOWED_KEYS.has(key)) {
    event.returnValue = null;
    return;
  }
  const store = ensureStoreLoaded();
  event.returnValue = Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
});

ipcMain.on('storage:save', (event, key, value) => {
  if (typeof key !== 'string' || !ALLOWED_KEYS.has(key) || typeof value !== 'string') {
    event.returnValue = false;
    return;
  }
  if (Buffer.byteLength(value, 'utf-8') > MAX_STORAGE_BYTES) {
    event.returnValue = false;
    return;
  }
  const store = ensureStoreLoaded();
  store[key] = value;
  storeDirty = true;
  // Write packs immediately for durability; debounce frequent typing keystroke saves.
  if (key === 'typing_journey_packs_v1') {
    event.returnValue = flushStoreSync();
  } else {
    scheduleFlush();
    event.returnValue = true;
  }
});

ipcMain.on('window:meta', (_event, payload) => {
  if (!payload || typeof payload !== 'object') return;
  const kind = payload.iconKind === 'wps' || payload.iconKind === 'game' ? payload.iconKind : 'word';
  applyWindowMeta(payload.title, kind);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.setAppUserModelId(APP_ID);

  app.on('second-instance', () => {
    showWindow(false);
  });

  app.whenReady().then(() => {
    ensureStoreLoaded();
    createMainWindow();
    createTray();
    const ok = globalShortcut.register(GLOBAL_BOSS_KEY, toggleGlobalBossKey);
    if (!ok) {
      console.warn(`[desktop] Global shortcut ${GLOBAL_BOSS_KEY} could not be registered.`);
    }
  });

  app.on('before-quit', () => {
    flushStoreSync();
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
  });

  // Clicking X quits the application directly (per user requirement).
  app.on('window-all-closed', () => {
    flushStoreSync();
    app.quit();
  });
}
