# 森林邮局 / 宏观研究底稿双皮肤打字旅程 — 设计规格说明书

- **日期**：2026-12-25
- **作者**：Emiyashirou-opss
- **工作目录**：`./`（`forest-post-office`）
- **前置参考**：`../2026年度宏观研究报告_v2.html`（只读复用引擎逻辑、176 篇语料、2,793 通用英文词表与离线词典；原文件保持不改）

---

## 1. 目标与范围

### 1.1 产品定位
构建一个**模块化 Web 前端（Vite + React + TypeScript）**的英文盲打训练游戏，并预留桌面壳抽象接口以便后续打包为 Windows `.exe`（Electron / Tauri / .NET WebView2 三选一）。产品包含两套可零延迟热切换的皮肤：

1. **摸鱼皮（`stealth`）**：高还原办公文档模式 1 / 2 界面，面向打工人日常练习。伪装文档名为 `2026年度宏观研究报告 - 办公文档模式 1`（或 `2`），将关卡映射为文档审阅与校录清单，隐藏虚拟键盘与童趣元素，强制静音，支持 `Esc` 一键切回宏观报告正文与失焦自动切文。
2. **游戏皮（`game`）**：主题为**「森林邮局 · 送信之旅」**，面向偏低龄的英文打字初学者。采用暖米色绘本纸感底与柔和森林绿 / 天蓝 / 阳光橙配色，主线将每一关包装为“寄出一封英文信并加盖邮戳”，配备底部实时虚拟键盘（含手指分区色块与左/右 `Shift` 联动高亮）与轻量 Web Audio 合成音效。

### 1.2 第一版明确包含
- 7 阶（0–6 阶）主线闯关地图，每阶 4 关固定底稿 + 1 关动态随机流测验关，共 **35 关主线**。
- 原有 100 篇金融研报作为独立「拓展专题库」保留，不混入主线 0–6 阶。
- 宽进严星规则（完成且准确率 ≥ 85% 拿 1★ 解锁下一关；速度只影响 2★ / 3★）+ 允许自由选段起步 + 主线无淘汰倒计时。
- 双皮肤热切换与状态完全共享。
- 虚拟键盘 + 手指分区色块 + 左右 `Shift` 反向手联动高亮（仅游戏皮显示）。
- Web Audio 合成音效与静音开关（切回摸鱼皮硬性静音）。
- 初见 vs 重刷**同篇配对熟稿差**、近 24 轮趋势图、错键 Top 10、易错 Bigram Top 8 与 `Shift` 漏按率统计。
- `PlatformBridge` 桌面壳接口与浏览器 `webAdapter` 实现。
- 独立存档键 `typing_journey_state_v1`（只读迁移 `doc_review_state_v2` / `v1` 历史记录）。

### 1.3 第一版明确延后（YAGNI）
- **自定义文本切分与金融对话剧本模式（B 模式）**：留作第二阶段独立子项目，本版仅保留「拓展专题库」入口与数据结构兼容。
- **`.exe` 实际打包与全局系统级热键**：本版只定义并接入 `PlatformBridge` 接口，待玩法与内容稳定后再接入桌面壳。
- **多人联机、账号云同步、中文主线闯关地图**。
- **原版街机小游戏（生死时速追逐 / 太空清障 / 矩阵打地鼠）**：作为后续可选奖励关或挑战关挂接，第一版先聚焦主线闯关与统计闭环。

---

## 2. 难度梯度与星级标尺（0–6 阶）

梯度以真实实测基线为锚点（短金融熟稿 ~50 WPM、长文本 45–50 WPM、高标点对话 40–45 WPM），按正交阻力维度逐阶叠加：

| 阶段 | 游戏皮站名 | 摸鱼皮映射 | 训练重心与阻力特征 | 关卡构成 | 2★ 目标 | 3★ 目标 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 启程营地 | 键位校检 | 基准行 `asdfjkl;` 与高频双字母短词，无标点、全小写、短篇幅（12–20 词） | 4 固定 + 1 随机测验 | ≥ 8 WPM, ≥ 92% | ≥ 15 WPM, ≥ 96% |
| 1 | 字母小径 | 基础录入 | 全 26 字母高频短词（3–5 字母为主），无标点、全小写（18–26 词） | 4 固定 + 1 随机测验 | ≥ 15 WPM, ≥ 92% | ≥ 25 WPM, ≥ 96% |
| 2 | 清风草坡 | 简短便签 | 简单完整短句，句首大写，仅 `.` 与少量 `,`（28–40 词） | 4 固定 + 1 随机测验 | ≥ 25 WPM, ≥ 92% | ≥ 35 WPM, ≥ 96% |
| 3 | 溪谷桥头 | 术语校核 | 句中专有名词大写 + 提升 `j/z/q/x/k` 弱频字母占比（35–55 词） | 4 固定 + 1 随机测验 | ≥ 32 WPM, ≥ 92% | ≥ 42 WPM, ≥ 96% |
| 4 | 长途灯塔 | 长稿审阅 | 550–900 字符多句长段，中低标点，训练预瞄与持续耐力 | 4 固定 + 1 随机测验 | ≥ 38 WPM, ≥ 92% | ≥ 48 WPM, ≥ 96% |
| 5 | 回声集市 | 访谈纪要 | 高密度对话与标点：`"`、`'`、`?`、`!`、`:`、`;`、`()`、`-` | 4 固定 + 1 随机测验 | ≥ 32 WPM, ≥ 92% | ≥ 44 WPM, ≥ 96% |
| 6 | 齿轮工坊 | 数据快讯 | 数字 `0–9`、`%`、`$`、小数、年份、时间、`#`、`/`、版本号混排 | 4 固定 + 1 随机测验 | ≥ 30 WPM, ≥ 92% | ≥ 42 WPM, ≥ 96% |

### 2.1 星级与解锁规则（宽进严星）
- **0★（未通过）**：未完成或准确率 < 85%。允许立即重打，不扣分、不锁重试。
- **1★（通关解锁）**：完成本关且首次击键准确率 ≥ 85%，**无速度下限**；自动解锁下一关。
- **2★（熟练邮戳）**：完成本关、准确率 ≥ 92%、净 WPM ≥ 本阶 2★ 阈值。
- **3★（金牌邮戳）**：完成本关、准确率 ≥ 96%、净 WPM ≥ 本阶 3★ 阈值。
- **自由选段起步**：默认开放第 0 阶第 1 关，同时在地图/清单中允许玩家点击任意阶段节点直接将起点切换至该阶（避免已有 40–50 WPM 基础的用户被迫从基准键刷起）。该操作只记录 `unlockedStages`（或标记 `directJump`），不伪造未完成关卡的星级。
- **每阶第 5 关（测验关）**：调用 `streamGenerator` 按该阶阻力参数实时生成全新英文文本，杜绝背诵（`homeRowOnly` 控制 0 阶基准行，`punctLevel: 'none' | 'basic' | 'dialogue' | 'data'` 控制标点层级，同时保留独立 `useCase / useDigits / usePunct` 正交开关供自由练习使用）。测验关同样记录进 `streamHistory` 和 `recentRuns`，不覆盖固定底稿的 `firstWpm`。

---

## 3. 目录结构与模块接口

```text
forest-post-office/
├── docs/
│   ├── specs/2026-12-25-typing-journey-design.md
│   └── plans/
├── scripts/
│   └── migrate-from-v2.mjs        # 一次性只读提取 v2 语料/词表/词典生成 src/data 静态模块
├── src/
│   ├── core/                      # 纯 TS 核心，零 DOM / React 依赖
│   │   ├── types.ts               # 核心类型契约
│   │   ├── typingEngine.ts        # 单字输入、退格、净 WPM、首次准确率
│   │   ├── streamGenerator.ts     # 分阶（含 homeRowOnly / punctLevel）与正交开关随机流生成器
│   │   ├── statsEngine.ts         # 星级判定、配对熟稿差、错键/Bigram/Shift 统计
│   │   ├── progression.ts         # 解锁逻辑、自由跳阶、阶段进度汇总
│   │   └── keyboardMap.ts         # 美式标准键位 -> 按键坐标、推荐手指、反向手 Shift 规则
│   ├── data/
│   │   ├── stages.ts              # 0–6 阶配置
│   │   ├── levels.ts              # 35 关主线关卡（0–2 阶原创启蒙 12 关 + 3–6 阶从 v2 weak/long/general/data 精选 16 关 + 7 关随机测验定义）
│   │   ├── financeArchive.ts      # 迁入的 100 篇原有金融研报（独立「拓展专题库」，可练习与统计但不计入主线星级）
│   │   ├── generalWords.ts        # 迁入的 2,793 个通用英文词
│   │   └── glossary.ts            # 迁入的离线英汉词典与词元还原逻辑
│   ├── audio/
│   │   └── soundEngine.ts         # Web Audio 合成音效 + 硬性静音锁
│   ├── platform/
│   │   ├── bridge.ts              # PlatformBridge 接口定义
│   │   └── webAdapter.ts          # 浏览器实现（localStorage / title+favicon / Esc / blur / file）
│   ├── app/
│   │   ├── state.ts               # AppState、defaultState、reducer、v2/v1 存档迁移
│   │   ├── AppContext.tsx         # Context Provider + 持久化节流 + 桌面桥联动
│   │   └── App.tsx                # 皮肤路由与全局快捷键（Esc / F2 / Ctrl+Enter / Alt+1~2）
│   ├── skins/
│   │   ├── stealth/               # 摸鱼皮（办公文档模式 1 / 2 双主题）
│   │   │   ├── StealthShell.tsx
│   │   │   ├── DecoyReport.tsx
│   │   │   ├── StageChecklist.tsx
│   │   │   ├── StealthTypingView.tsx
│   │   │   ├── StealthStatsPanel.tsx
│   │   │   └── stealth.css
│   │   └── game/                  # 游戏皮（森林邮局 · 送信之旅）
│   │       ├── GameShell.tsx
│   │       ├── JourneyMap.tsx
│   │       ├── GameTypingView.tsx
│   │       ├── VirtualKeyboard.tsx
│   │       ├── StampResultModal.tsx
│   │       ├── GameStatsDrawer.tsx
│   │       └── game.css
│   ├── styles/
│   │   └── tokens.css             # 公共基础重置与双皮肤 CSS 变量隔离
│   └── main.tsx
├── tests/
│   ├── typingEngine.test.ts
│   ├── streamGenerator.test.ts
│   ├── statsEngine.test.ts
│   ├── progression.test.ts
│   ├── keyboardMap.test.ts
│   └── corpusIntegrity.test.ts    # 纯 ASCII、重名、字数、阶段分布断言
├── index.html                     # 元数据作者设为 Emiyashirou-opss，默认标题伪装为宏观研究报告
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 3.1 关键接口契约

1. **`PlatformBridge` (`src/platform/bridge.ts`)**
   - `loadRawState(key: string): string | null`
   - `saveRawState(key: string, value: string): boolean`
   - `setWindowMeta(title: string, faviconHref: string): void`
   - `subscribeBossKey(cb: () => void): () => void`
   - `subscribeWindowBlur(cb: () => void): () => void`
   - `isDesktop: boolean`
2. **`SoundEngine` (`src/audio/soundEngine.ts`)**
   - 接收 `{ skin, soundEnabled }` 状态：当 `skin === 'stealth'` 或 `soundEnabled === false` 时，所有发声函数（`playKeyOk`, `playKeyErr`, `playStampClear`, `playThreeStars`）立即返回，禁止触发 `AudioContext`；切回摸鱼皮时调用 `muteNow()` 立即终止残留振荡器。
3. **`keyboardMap.ts` (`src/core/keyboardMap.ts`)**
   - 输入任意 ASCII 目标字符 `ch`（含 `A-Z` 与 `!@#$%^&*()_+{}|:"<>?~`），输出：
     - `code`: 主键标识（如 `KeyA`, `Digit1`, `Quote`, `Space`）
     - `finger`: 推荐手指 ID（`L-pinky`..`R-pinky`, `thumb`）
     - `shiftSide`: `null | 'left' | 'right'`（**反向手原则**：左手敲的主键需要大写/上档符号时高亮 `ShiftRight`，右手敲的主键高亮 `ShiftLeft`）
     - `label`: 键帽显示文本

---

## 4. 数据流、默认落地与持久化

### 4.1 启动落地策略
- 默认 `skin = 'stealth'`、`activeView = 'decoy'`（安全停在宏观报告伪装正文），避免办公场景误露馅。
- 偏好中提供开关「记住上次皮肤」（默认 `false`）；开启后重启恢复上次皮肤。
- 任意皮肤下按 `Esc`：若在游戏皮或摸鱼练习中，立即暂停计时、硬性静音、切换为 `stealth + decoy` 并记录 `lastResumeTarget`；在伪装正文下再按 `Esc` 可切回上次练习界面。
- `window.blur` 且启用「失焦自动切文」（默认 `true`）时，同样触发上述老板键动作。

### 4.2 存档结构与迁移
- 存档键：`typing_journey_state_v1`。
- 字段包含：`prefs`（皮肤外观 word/wps、记住皮肤、音效开关、失焦保护、译文对照、悬停查词）、`progress`（各关 `{ stars, attempts, firstWpm, firstAcc, lastWpm, lastAcc, bestWpm, firstAt, lastAt }`、已跳转解锁的最高阶段 `unlockedStageMax`）、`streamHistory`（最多 50 轮）、`recentRuns`（最多 40 轮）、`keyStats`（含 `__SHIFT__`）、`bigramStats`、`archiveDone`（100 篇金融专题库已练记录）。
- **只读迁移**：首次启动若 `typing_journey_state_v1` 不存在，尝试依次读取 `doc_review_state_v2`、`doc_review_state_v1`；仅迁入统计、`keyStats`、`bigramStats`、`streamHistory`、`recentRuns` 与 `donePassages`（映射到 `archiveDone`），绝不写回或改动旧键。
- **配额保护**：`saveRawState` 异常时自动裁剪 `streamHistory` 至 20 轮、`recentRuns` 至 24 轮后重试，保证 `progress` 星级与错键统计不丢失。

---

## 5. 错误处理与边界条件

1. **中文输入法（IME）防误伤**：监听 `compositionstart` / `compositionupdate` / `compositionend`；若在英文关卡提交了含非 ASCII 字符的文本，忽略错键计入并在输入框旁温和提示“请切换为英文输入法”。
2. **退格与真实准确率口径**：`Backspace` 允许用户修正当前视图上的红字并继续往前，但 `totalKeystrokes` / `correctKeystrokes` 与 `keyStats` / `bigramStats` 保留首次击键记录，不抹除错误率。
3. **纯 ASCII 校验**：通过 `tests/corpusIntegrity.test.ts` 自动检查全部 35 关固定底稿与 100 篇专题库，禁止出现弯引号、全角标点或中文破折号。
4. **焦点防丢**：在练习视图点击纸面空白或切换开关按钮后自动 `blur()` 按钮并把焦点交还隐藏输入域 `#typingSink`；打开弹窗或下拉选择时不抢焦点。
5. **虚拟键盘安全边界**：未知控制字符不崩溃，忽略高亮并记录控制台警告（测试期断言零警告）。

---

## 6. 视觉与交互设计原则

- **摸鱼皮 (`stealth`)**：保持办公文档模式 1（蓝 `#2b579a`）与办公文档模式 2（青蓝 `#2b6de9`）双外观，无圆角糖果色、无大字报鼓励文案、无音效、无底部键盘，像一份真正的桌面研究底稿。
- **游戏皮 (`game`)**：
  - 主色调：暖米纸感底 `#faf5ea`、卡片 `#fffdf8`、森林绿 `#2f855a`、晴空蓝 `#3182ce`、邮戳阳光橙 `#dd6b20`、柔和深棕文字 `#2d312e`。
  - 地图节点：手绘风 SVG 曲线路径连接 0–6 阶小站，已通关盖圆角邮戳与 1–3 颗星，当前推荐关柔和呼吸强调，高阶可点击直接跳转挑战。
  - 底部虚拟键盘：8 组低饱和手指色块分区，下一目标键轻微抬升+描边高亮，需要 `Shift` 时反向手 `Shift` 同步亮起并给出简洁文字提示（如“左小指按 `Shift` + 右小指按 `"`”）。
  - 邮戳结算卡：完成一关后显示印章落下动效、净 WPM / 准确率 / 距下一星差值 / 同篇对比（若重刷）、一键「寄下一封」或「再试一次」。

---

## 7. 测试与验证计划

1. **Vitest 单元测试**（`npm test`）：
   - `typingEngine.test.ts`：字符匹配、退格不改写首次错率、WPM 与准确率边界。
   - `streamGenerator.test.ts`：0–6 阶特征校验（如 0 阶仅含基准行字母、1 阶无标点全小写、6 阶必含数字与符号）、`useCase × useDigits × usePunct` 全部 8 种开关正交性、弱项加权频次提升。
   - `statsEngine.test.ts`：0/1/2/3 星判定边界、同篇配对熟稿差（排除未重刷篇目）、Top 错键/Bigram 排序、`Shift` 漏按率。
   - `progression.test.ts`：1★ 自动解锁、0★ 不解锁但可重试、自由跳阶不伪造星级。
   - `keyboardMap.test.ts`：全部可打印 ASCII 字符均有映射且大小写/上档符号反向手 `Shift` 正确。
   - `corpusIntegrity.test.ts`：35 关主线与 100 篇金融专题库纯 ASCII、标题唯一、篇幅与阻力特征符合各阶定义。
2. **类型检查与构建**（`npx tsc --noEmit && npm run build`）：零 TS 错误、构建产物干净。
3. **无头 Edge 端到端验证（CDP 脚本）**：
   - 默认安全落地摸鱼皮正文、零控制台错误与零未捕获异常。
   - 切至游戏皮 → 验证 SVG 关卡地图、虚拟键盘与反向手 `Shift` 高亮（测试大写字母与引号）。
   - 模拟完成一关固定底稿（1★/2★/3★ 判定与邮戳结算卡）并重刷验证 `同篇熟稿差`。
   - 切换回摸鱼皮 → 验证虚拟键盘消失、标题与 favicon 切换为办公文档模式伪装、静音生效、`Esc` 秒切宏观报告正文。
   - 刷新页面验证 `typing_journey_state_v1` 持久化。
   - 截取双皮肤关键页面（摸鱼正文 / 摸鱼练习 / 游戏地图 / 游戏练习+虚拟键盘 / 结算邮戳）并用 `read_file` 人工视觉审查。
