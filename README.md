# Forest Post Office · 森林邮局

**简体中文** · [English](#english)

---

<a id="简体中文"></a>

## 简体中文

一款纯本地、零后端的**双皮肤英文盲打训练应用**：一边是低调拟真的 **办公文档模式（外观 1 / 2）皮肤**，一边是暖调 **16-bit 森林邮局像素游戏皮肤**，支持零延迟热切换与完整中英文界面。

> **隐私说明**：应用不含任何账号体系、联网请求或统计上报。所有星级、错键记录与自定义导入文本仅保存在本机（网页版位于浏览器 `localStorage`，桌面版位于系统应用数据目录下的 `storage.json`）。

### 核心特性

#### 1. 双皮肤零延迟热切换
- **办公文档模式（外观 1 / 2 伪装皮，默认启动页）**：拟真文档界面与研究报告正文，自动隐藏虚拟键盘并强制硬静音；支持 `Esc` 一键切文与窗口失焦自动切文。
- **森林邮局（`16-bit` 像素游戏皮）**：木屋开屏页 `Forest Post`、7 站邮路地图与沿路行走动画、7 站独立场景背景、35 关中英双语 Galgame 剧情、7 件邮袋信物收集柜与剧情回忆录、实时虚拟键盘（含手指分区色块与反向手 `Shift` 联动高亮）以及轻量 Web Audio 合成音效 / 场景配乐。

#### 2. 分阶主线与统计复盘
- **7 阶 35 关主线**：按阻力维度递进（`0` 基准行 → `1` 全字母 → `2` 简单短句 → `3` 大写与弱频字母 → `4` 长稿耐力 → `5` 高密度对话标点 → `6` 数字与混合符号）；每阶包含 4 关固定底稿 + 1 关动态随机测验关。
- **宽进严星与自由跳阶**：完成且首次击键准确率达标即可拿 `1★` 解锁下一关，速度只影响 `2★ / 3★`；已有基础的练习者可直接跳至任意阶段起步。
- **防背诵统计**：区分初见与重刷，计算**同篇配对熟稿差**、近 24 轮速度趋势、错键 Top 10、易错 Bigram Top 8 与 `Shift` 漏按率；打字时提供误按红闪与退格修正琥珀下划线（退格不抹除首次击键准确率口径）。

#### 3. 自定义强化练习（随机流 + B 模式文库）
- **自定义随机词流**：自由组合全字母 / 基准行、词数、大小写、数字、弱键加权与标点密度。
- **B 模式自定义语料工作台**：与内置 100 篇金融研报底稿统一为「文库包 / 书袋」视图，支持：
  - 粘贴文本或读取 UTF-8 `.txt` / `.md` 文件；
  - 无损排版符号 ASCII 归一化与可选 Markdown 去噪；
  - 残留非 ASCII 字符检测与 3 种显式一键修复（转换已知符号、剔除含中文行、移除残留非 ASCII）；
  - 避开常见缩写、小数点、版本号、序号与省略号的句界智能切分（短 / 标准 / 长 3 档）；
  - 预览区实时改标题/正文、删除、合并与光标处拆分；
  - JSON 备份包导入/导出与同包「下一段」连续练习。

### 下载与安装

请从本仓库右侧 **Releases** 页面下载对应版本：

| 产物 | 适用方式 | 体积（v1.0.0） |
| --- | --- | --- |
| `ForestPostOffice-Setup-1.0.0.exe` | Windows 10/11 (x64) 安装包，自带运行环境，无须额外安装依赖 | 约 `122.83 MB` |
| `ForestPostOffice-Preview.html`（可选） | 免安装单文件浏览器离线预览版（不含全局热键与托盘） | 约 `5.16 MiB`（`5.42 MB`） |

> **Windows SmartScreen 提示**：本项目的个人构建未购买商业代码签名证书。首次运行安装包时若出现「Windows 已保护你的电脑」，可先核对 Release 说明中的 **SHA-256 校验值**，确认无误后点击 **「更多信息 → 仍要运行」**。

### 常用快捷键

| 快捷键 | 作用域 | 功能 |
| --- | --- | --- |
| `Esc` | 应用内 | 立即静音、暂停并切回办公伪装正文（正文下再按可恢复） |
| `Ctrl + Alt + Space` | 桌面版全局 | 跨窗口一键切回伪装并隐藏到托盘 / 再次唤回窗口 |
| `F2` | 练习页 | 暂停 / 继续计时 |
| `Ctrl + Enter` | 练习页 | 重置本节 |
| `Alt + 1` | 应用内 | 切换至报告正文（办公皮）/ 邮路地图（游戏皮） |
| `Alt + 2` | 应用内 | 切换至校录清单（办公皮）/ 邮局统计（游戏皮） |
| `?` | 非输入态 | 打开 / 关闭快捷键一览（打字进行中自动放行不拦截） |
| `Backspace` | 练习页 | 退格修正视图（保留首次击键真实准确率） |

### 本地开发与打包

环境要求：Node.js 20+（推荐 22/24）。

```bash
npm install

# 启动本地开发服务器
npm run dev

# 类型检查与单元测试
npm run typecheck
npm test

# 构建 Web 静态产物（dist/）与单文件离线预览包（dist-preview/）
npm run build
npm run build:preview

# 构建 Windows x64 NSIS 安装包（release/）
npm run desktop:pack
```

### 许可与第三方声明

- **本项目源码与原创内容**：采用 [LICENSE](./LICENSE)（仅限个人学习查看源码与个人非商业试玩；未经许可禁止商用、出售、搬运或二次打包分发）。
- **第三方字体与依赖**：本项目内嵌 `Fusion Pixel 12px Monospaced SC` 与 `Fusion Pixel 12px Proportional SC`（SIL Open Font License 1.1），完整版权声明与许可证全文见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

作者：`Emiyashirou-opss`

---

<a id="english"></a>

## English

A local-first, zero-backend **dual-skin English touch-typing trainer** that switches instantaneously between a realistic **Office-style Document disguise (1 / 2)** and a warm **16-bit pixel-art Forest Post Office game**, with full Chinese and English UI support.

> **Privacy**: No accounts, no network calls, and no telemetry. All progress, keystroke stats, and custom imported texts stay strictly on your machine (`localStorage` in the browser build, or `storage.json` inside the OS application data directory in the desktop app).

### Key Features

#### 1. Zero-Latency Dual Skins
- **Office-style Document (1 / 2 disguise, default landing view)**: Authentic office ribbon and macro research report preview with the virtual keyboard hidden and audio hard-muted. Supports instant `Esc` panic-switch and auto-hide on window blur.
- **Forest Post (`16-bit` pixel-art game skin)**: Cozy cabin title screen (`Forest Post`), 7-stop overworld route map with road-following postman animation, 7 unique station backgrounds, 35 bilingual Galgame-style story scripts, a 7-keepsake collection cabinet & story log, a real-time virtual keyboard (finger color zones + opposite-hand `Shift` highlighting), and synthesized Web Audio SFX / scene BGM.

#### 2. Progressive Campaign & Anti-Memorization Analytics
- **7 Stages / 35 Mainline Levels**: Orthogonally scaled from `0` home row → `1` full alphabet → `2` simple sentences → `3` capitalization & weak letters → `4` long-form endurance → `5` dialogue punctuation → `6` digits & symbols. Each stage has 4 fixed passages + 1 dynamic random quiz.
- **Forgiving Unlock, Strict Stars & Free Stage Jump**: Reaching the first-keystroke accuracy threshold earns `1★` and unlocks the next letter regardless of speed; WPM governs `2★ / 3★`. Experienced typists can jump directly to any stage.
- **Honest Metrics**: Tracks first-try vs. repeated attempts separately, including **paired repeat WPM gap**, last-24-runs trend, Top 10 error keys, Top 8 error bigrams, and `Shift` miss rate. Wrong keys flash red and backspaced corrections show an amber underline without erasing first-keystroke accuracy.

#### 3. Custom Practice (Random Stream + B-Mode Corpus Workbench)
- **Custom Random Stream**: Configure full alphabet vs. home row, word count, uppercase, digits, weak-key weighting, and punctuation density.
- **B-Mode Custom Text Workbench**: Unifies the built-in 100 finance briefs and user-imported packs under one archive workbench:
  - Paste text or load UTF-8 `.txt` / `.md` files;
  - Lossless typographic ASCII normalization and optional Markdown stripping;
  - Non-ASCII detection with 3 explicit one-click repair actions (convert known symbols, drop Chinese lines, strip remaining non-ASCII);
  - Sentence-aware chunking protecting common abbreviations, decimals, version numbers, list markers, and ellipses (`Short` / `Medium` / `Long` presets);
  - Inline preview editing (title/body, delete, merge next, split at cursor);
  - JSON backup import/export and seamless in-pack **Next Passage** chaining.

### Download & Install

Download builds from the **Releases** section of this repository:

| Artifact | Usage | Size (v1.0.0) |
| --- | --- | --- |
| `ForestPostOffice-Setup-1.0.0.exe` | Windows 10/11 (x64) installer with bundled runtime (no extra dependencies) | ~`122.83 MB` |
| `ForestPostOffice-Preview.html` (optional) | Standalone single-file offline browser preview (no global hotkey or tray) | ~`5.16 MiB` (`5.42 MB`) |

> **Windows SmartScreen Notice**: This personal build is not signed with a commercial code-signing certificate. If Windows displays "Windows protected your PC" on first launch, verify the **SHA-256** checksum published in the release notes, then click **More info → Run anyway**.

### Keyboard Shortcuts

| Shortcut | Scope | Action |
| --- | --- | --- |
| `Esc` | In-app | Mute, pause, and switch immediately to the Office decoy report (press again to resume) |
| `Ctrl + Alt + Space` | Desktop global | Switch to decoy and hide to tray / restore window from any app |
| `F2` | Typing view | Pause / resume timer |
| `Ctrl + Enter` | Typing view | Restart current passage |
| `Alt + 1` | In-app | Go to Report preview (Office) / Post Map (Game) |
| `Alt + 2` | In-app | Go to Review Checklist (Office) / Stats (Game) |
| `?` | Non-typing | Toggle shortcut guide (ignored during active typing) |
| `Backspace` | Typing view | Correct current view while keeping first-keystroke accuracy intact |

### Development & Build

Requires Node.js 20+ (22/24 recommended).

```bash
npm install

# Start dev server
npm run dev

# Typecheck & unit tests
npm run typecheck
npm test

# Build web bundle (dist/) and standalone preview HTML (dist-preview/)
npm run build
npm run build:preview

# Build Windows x64 NSIS installer (release/)
npm run desktop:pack
```

### License & Third-Party Notices

- **Original code and assets**: Governed by [LICENSE](./LICENSE) (free to view source and play personally for non-commercial purposes; commercial use, selling, mirroring, or repackaged redistribution is not permitted without written permission).
- **Third-party fonts and libraries**: Bundles `Fusion Pixel 12px Monospaced SC` and `Fusion Pixel 12px Proportional SC` under the SIL Open Font License 1.1. Full copyright notices and license texts are provided in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

Author: `Emiyashirou-opss`
