# Forest Post Office · 森林邮局

**A cozy 16-bit pixel English typing game that turns into a deadpan Office macro research report with one `Esc` keystroke.**  
暖调 **16-bit 森林邮局像素英文打字游戏**，按一下 `Esc` 秒变拟真**「2026 年度宏观研究报告」**办公文档——纯本地、零账号，支持粘贴你自己的英文文档与论文切分练习。

**[▶ Play Live Demo (EN)](https://emiyashirou-opss.github.io/forest-post-office/?lang=en)** · **[▶ 在线试玩（中文）](https://emiyashirou-opss.github.io/forest-post-office/?lang=zh)** · **[Windows Desktop (.exe)](https://github.com/Emiyashirou-opss/forest-post-office/releases)** · **[English](#english)** · **[简体中文](#简体中文)**

![Forest Post Office switching instantly into Office Mode disguise with Esc](docs/media/hero-demo.gif)

> **100% Local-First & Private**: Zero accounts, zero network calls, zero telemetry. Progress, error stats, and imported texts stay strictly on your machine (`localStorage` on web, `storage.json` on desktop).

---

<a id="english"></a>

## English

Built for **developers, students, researchers, and desk workers** who want to build rock-solid English touch-typing muscle memory (letters, capitalization, dialogue punctuation, numbers & symbols) without staring at a sterile speed bar — and without leaving a game open on screen at work.

### Why It Exists

- **Instant Dual-Skin Disguise (`Esc`)**: One keystroke switches seamlessly between a warm **16-bit Forest Post Office** game and an authentic **Office-style Macro Research Report** (`Document 1 / 2` themes) — hard-muting audio, hiding the virtual keyboard, and updating the tab title and favicon.
- **Playable in Any Browser**: Works on Windows, macOS, and Linux right from the live web demo with zero install. The first visit opens directly into the pixel post cabin (add `?mode=office` to always open straight into report mode).
- **Cohesive Campaign + Bonus Real-World Archive**: 7 stations / 35 mainline levels stay completely in-world — scaling orthogonally from home-row drills (`asdfjkl;`) to bridge toolbox notes (`j/z/q/x/k`), foggy lighthouse letters (550–900 char endurance), lively market banter (dialogue punctuation), and clocktower repair logs / postage bills / stamp inventories (digits & symbols). Ready for denser prose? Switch to the 100 built-in finance research briefs or import your own docs.
- **Anti-Memorization Analytics**: Tracks **first-try accuracy** (backspaces never erase initial mistakes), **paired repeat WPM gap**, last-24-runs trend, Top 10 error keys, Top 8 error bigrams, and `Shift` miss rate.
- **B-Mode Custom Text Workbench**: Paste your own articles, papers, or docs (or load UTF-8 `.txt` / `.md` files). Includes lossless typographic normalization, optional Markdown stripping, explicit non-ASCII detection with 3 one-click fixes, abbreviation-safe sentence chunking (`Short` / `Medium` / `Long`), inline editing (split at cursor / merge / delete), and JSON backup import/export.

### Screenshots

<table>
  <tr>
    <td><img src="docs/media/title-en.png" alt="Forest Post Office title screen" width="480" /><br/><sub><b>Title Screen</b> — Cozy pixel cabin with instant <code>Esc</code> hint</sub></td>
    <td><img src="docs/media/map-en.png" alt="7-stop overworld pixel map" width="480" /><br/><sub><b>7-Stop Route Map</b> — Forgiving unlock, strict 3-star goals &amp; free stage jump</sub></td>
  </tr>
  <tr>
    <td><img src="docs/media/typing-en.png" alt="Typing view with finger-zone virtual keyboard" width="480" /><br/><sub><b>Typing Desk</b> — Finger color zones &amp; opposite-hand <code>Shift</code> highlight</sub></td>
    <td><img src="docs/media/office-en.png" alt="Office-style macro research report disguise" width="480" /><br/><sub><b>Office Mode (<code>Esc</code>)</b> — Hard-muted research report preview &amp; hidden keyboard</sub></td>
  </tr>
</table>

### Play & Download

1. **Web Demo (Recommended — Win / macOS / Linux)**: Open **[Live Demo (EN)](https://emiyashirou-opss.github.io/forest-post-office/?lang=en)** (add `?mode=office` to start in stealth mode).
2. **Desktop App & Offline HTML**: Download from **[Releases](https://github.com/Emiyashirou-opss/forest-post-office/releases)**:

| Artifact | Best For | Size (`v1.0.0`) |
| --- | --- | --- |
| `ForestPostOffice-Setup-1.0.0.exe` | Windows 10/11 (x64) installer with global `Ctrl+Alt+Space` boss key, system tray, and default Office landing | ~`122.83 MB` |
| `ForestPostOffice-Preview.html` | Single-file offline HTML bundle (no global hotkey or tray) | ~`5.16 MiB` (`5.42 MB`) |

> **Windows SmartScreen Notice**: This personal build is not signed with a commercial code-signing certificate. If Windows warns on first run, verify the **SHA-256** checksum in the release notes, then click **More info → Run anyway**.

### Keyboard Shortcuts

| Shortcut | Scope | Action |
| --- | --- | --- |
| `Esc` | In-app | Mute audio, pause, and snap between Forest Post Office and Office decoy report |
| `Ctrl + Alt + Space` | Desktop global | Switch to decoy and hide to tray / restore window from any app |
| `F2` | Typing view | Pause / resume timer |
| `Ctrl + Enter` | Typing view | Restart current passage |
| `Alt + 1` | In-app | Report preview (Office) / Post Map (Game) |
| `Alt + 2` | In-app | Review Checklist (Office) / Stats (Game) |
| `?` | Non-typing | Toggle shortcut guide (ignored while actively typing) |
| `Backspace` | Typing view | Correct display without erasing first-keystroke accuracy |

### URL Parameters (Web)

- `?lang=en` / `?lang=zh` — Choose initial UI language (`en` or `zh`).
- `?mode=game` / `?mode=office` — Force initial landing view (`game` cabin or `office` decoy report).

### Local Development & Build

Requires Node.js 20+ (22/24 recommended).

```bash
npm install

npm run dev            # Local Vite dev server
npm run typecheck      # TypeScript check
npm test               # Vitest unit tests (15 suites)
npm run build          # Static web build (dist/)
npm run build:preview  # Single-file offline preview (dist-preview/)
npm run desktop:pack   # Windows x64 NSIS installer (release/)
```

### Licensing (Dual License)

- **Source code**: Licensed under the **MIT License** — see [`LICENSE`](./LICENSE). You are free to study, fork, modify, and port the code (e.g., to macOS/Linux).
- **Original creative assets & narrative**: Pixel-art scenes, portraits, icons, screenshots/GIFs, story scripts, and curated prose packs remain **All Rights Reserved** for personal non-commercial play and evaluation — see [`LICENSE-ASSETS.md`](./LICENSE-ASSETS.md). (If publishing a public fork, please swap in your own art and dialogue assets.)
- **Third-party fonts & dependencies**: Bundles `Fusion Pixel 12px Monospaced SC` and `Fusion Pixel 12px Proportional SC` under SIL Open Font License 1.1 — see [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

<a id="简体中文"></a>

## 简体中文

面向**开发者、学生、研究者与日常打工人**的纯本地**双面英文盲打训练器**：平时可以是一份低调拟真的宏观研究报告，按一下 `Esc` 秒变暖调 **16-bit 森林邮局像素小游戏**——既不用对着枯燥的测速条硬练，也不用担心工作间隙屏幕太显眼。

### 核心亮点

- **零延迟双皮肤伪装（`Esc`）**：在 **16-bit 森林邮局** 与拟真 **办公文档模式（外观 1 / 2）** 之间瞬时切换，切回文档自动硬静音、隐藏虚拟键盘，并同步替换标签页标题与图标。
- **浏览器即开即玩（跨平台）**：网页版兼容 Windows / macOS / Linux，零安装打开即可体验；首次访问直接进入森林邮局木屋开屏（添加 `?mode=office` 可默认直达伪装报告）。
- **自洽的 7 阶 35 关主线 + 金融拓展书袋**：主线全程贴合森林邮局世界观，正交递增训练维度——从基准行（`asdfjkl;`）、全字母短词、简单短句，到溪谷修桥与弱频字母（`j/z/q/x/k`）、灯塔长信（550–900 字符耐力）、集市动物对白（高密度引号标点）以及钟楼分拣机检修日志/邮资账单/邮票盘点（数字符号）；每阶含 4 关固定信件 + 1 关防背诵随机测验，支持宽进严星与自由跳阶。想练更硬核的英文长文，可随时切入内置 100 篇金融研报或 B 模式自定义导入。
- **诚实统计复盘**：保留**首次击键准确率**（退格修正不抹除初错记录），单独计算**同篇配对熟稿差**、近 24 轮速度趋势、错键 Top 10、易错 Bigram Top 8 与 `Shift` 漏按率。
- **B 模式自定义语料工作台**：与内置 100 篇金融研报统一为「书袋 / 文库包」视图，支持粘贴或读取 UTF-8 `.txt` / `.md`、无损排版归一化、可选 Markdown 去噪、非 ASCII 检测与 3 种一键修复、保护常见缩写与小数点的句界智能切分（短 / 标准 / 长 3 档）、预览区原地编辑/拆分/合并以及 JSON 备份导入导出。

### 界面预览

<table>
  <tr>
    <td><img src="docs/media/title-zh.png" alt="森林邮局中文开屏" width="480" /><br/><sub><b>开屏页</b> — 暖调木屋与 <code>Esc</code> 秒切提示</sub></td>
    <td><img src="docs/media/dialogue-en.png" alt="角色剧情对话界面" width="480" /><br/><sub><b>剧情对白</b> — 35 关中英双语 Galgame 过场与 7 件信物收集</sub></td>
  </tr>
  <tr>
    <td><img src="docs/media/archive-zh.png" alt="B 模式统一文库与拓展书袋" width="480" /><br/><sub><b>拓展书袋 &amp; B 模式</b> — 统一管理内置 100 篇研报与自定义导入文本</sub></td>
    <td><img src="docs/media/office-en.png" alt="办公文档伪装模式" width="480" /><br/><sub><b>办公文档模式（<code>Esc</code>）</b> — 默认静音并隐藏虚拟键盘</sub></td>
  </tr>
</table>

### 在线试玩与下载

1. **网页在线版（推荐，支持 Win / macOS / Linux）**：打开 **[在线试玩（中文）](https://emiyashirou-opss.github.io/forest-post-office/?lang=zh)**（桌面端同样适用；加 `?mode=office` 可默认落在伪装报告）。
2. **桌面版与离线单文件版**：前往 **[Releases](https://github.com/Emiyashirou-opss/forest-post-office/releases)** 下载：

| 产物 | 适用场景 | 体积（`v1.0.0`） |
| --- | --- | --- |
| `ForestPostOffice-Setup-1.0.0.exe` | Windows 10/11 (x64) 安装包，含全局老板键 `Ctrl+Alt+Space`、系统托盘与默认办公文档启动 | 约 `122.83 MB` |
| `ForestPostOffice-Preview.html` | 免安装单文件离线预览版（不含全局热键与托盘） | 约 `5.16 MiB`（`5.42 MB`） |

> **Windows SmartScreen 提示**：个人构建未购买商业代码签名证书。若首次运行提示「Windows 已保护你的电脑」，请先核对 Release 说明中的 **SHA-256 校验值**，确认无误后点击 **「更多信息 → 仍要运行」**。

### 常用快捷键与 URL 参数

| 快捷键 | 作用域 | 功能 |
| --- | --- | --- |
| `Esc` | 应用内 | 静音、暂停并在森林邮局与办公文档伪装之间瞬时切换 |
| `Ctrl + Alt + Space` | 桌面版全局 | 跨窗口一键切回伪装并隐藏到托盘 / 再次唤回窗口 |
| `F2` | 练习页 | 暂停 / 继续计时 |
| `Ctrl + Enter` | 练习页 | 重置本节 |
| `Alt + 1` | 应用内 | 报告正文（办公皮）/ 邮路地图（游戏皮） |
| `Alt + 2` | 应用内 | 校录清单（办公皮）/ 邮局统计（游戏皮） |
| `?` | 非输入态 | 打开 / 关闭快捷键一览（打字进行中自动放行） |
| `Backspace` | 练习页 | 退格修正视图（保留首次击键真实准确率） |

网页版支持 `?lang=zh` / `?lang=en`（初始界面语言）与 `?mode=game` / `?mode=office`（初始启动皮肤）。

### 本地开发与打包

环境要求：Node.js 20+（推荐 22/24）。

```bash
npm install

npm run dev            # 启动本地开发服务器
npm run typecheck      # 类型检查
npm test               # 单元测试
npm run build          # 构建 Web 静态产物（dist/）
npm run build:preview  # 构建单文件离线预览包（dist-preview/）
npm run desktop:pack   # 构建 Windows x64 NSIS 安装包（release/）
```

### 双层许可说明

- **程序源码**：采用 **MIT 开源协议**（见 [`LICENSE`](./LICENSE)），欢迎学习、Fork、二次开发与跨平台移植。
- **原创美术与文案**：像素场景、立绘、图标、宣传截图/GIF、剧情对白与内置语料**保留全部权利（All Rights Reserved）**，仅限个人非商业试玩与评测（见 [`LICENSE-ASSETS.md`](./LICENSE-ASSETS.md)）。若公开 Fork 代码，请替换为自己的美术与剧情素材。
- **第三方组件**：内嵌 `Fusion Pixel 12px Monospaced SC` 与 `Fusion Pixel 12px Proportional SC`（SIL OFL 1.1），完整声明见 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

作者：`Emiyashirou-opss`
