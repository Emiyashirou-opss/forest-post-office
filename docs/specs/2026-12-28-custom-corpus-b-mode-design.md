# B 模式：自定义语料导入、切分与统一文库工作台 — 设计规格说明书

- **日期**：2026-12-28
- **作者**：Emiyashirou-opss
- **工作目录**：`./`（`forest-post-office`）
- **前置规格**：[2026-12-25-typing-journey-design.md](./2026-12-25-typing-journey-design.md)（§1.3 中延后的 B 模式）

---

## 1. 目标与边界

### 1.1 目标
将原先独立且突兀的 100 篇 `FINANCE_ARCHIVE` 升级为**统一「文库包 / 书袋」工作台**，并打通 **粘贴 / `.txt` / `.md` 导入 → 无损归一化 → 非 ASCII 残留检测与修复 → 句界智能切分 → 预览微调 → 独立包管理 → 连续顺打与统计复盘** 的完整 B 模式闭环。

### 1.2 第一版明确包含
1. **输入方式**：粘贴板文本 + 本地 UTF-8 `.txt` / `.md` 文件读取（纯前端离线，兼容 `dist-preview/森林邮局_双击预览.html` 单文件版）。
2. **清洗引擎**：无损排版符号 ASCII 归一化、可选 Markdown 去噪、残留非 ASCII 字符检测与 3 种一键修复动作（不静默吞字），硬性拦截非 ASCII 进入打字引擎。
3. **智能切分引擎**：保留完整自然段，按避开缩写/小数点/编号/省略号的启发式句界切分，提供短 / 标准 / 长 3 档目标篇幅，支持合并短段、尾段平衡与超长句标黄。
4. **轻量预览微调**：改标题 / 改正文、删除噪声段、与下一段合并、从光标处拆成两段。
5. **统一文库包模型**：内置 `FINANCE_ARCHIVE`（100 篇，只读系统包，原 ID `fin-001..fin-100` 不变）与自定义导入包并列管理，共享搜索、筛选（全部 / 未练 / 已练）、进度统计与同包「下一段」顺打；移除摸鱼皮档案页里空转的 5 个无效分类选项（`financeArchive.ts` 当前 100 篇全为 `"cat": "finance"`）。
6. **备份与双键持久化**：自定义包正文独立存储于 `typing_journey_packs_v1`（与 350ms 高频写盘的 `typing_journey_state_v1` 解耦），支持 JSON 备份导入/导出。
7. **双皮肤与双语**：摸鱼皮（办公文档模式 1 / 2）与游戏皮（16-bit 森林邮局）均提供薄壳 UI，完整适配 `zh` / `en` 双语，严格遵守 `Esc` 老板键与失焦保护优先。

### 1.3 明确不包含（YAGNI）
- `.pdf` / `.docx` 二进制解析与跨站网页正文抓取。
- 离线 Python 批量预处理脚本工作流。
- 中英对照双语段自动配对写入 `zh`。
- 自定义星级标尺、顺序解锁与强塞 NPC 对话剧情。
- IndexedDB 异步文库（当前规模下 `localStorage` + JSON 备份已足够，且不破坏现有同步 `PlatformBridge` 契约）。

---

## 2. 统一数据模型与双键持久化

### 2.1 核心类型扩展（`src/core/types.ts`）

```ts
export type SplitPreset = 'short' | 'medium' | 'long';
export type ArchivePackKind = 'builtin' | 'custom';

export interface CustomPassage {
  id: string;        // 全局唯一：cst-<packId>-<seq>，新建递增且删段不复用
  title: string;
  text: string;      // 保存前强制校验纯 ASCII 可打印字符（\x20-\x7E）
  zh: string;        // 保持与 ArchivePassage 一致，当前固定存 ''
}

export interface CustomPack {
  id: string;        // 格式：pack-<ts>-<rand4>
  title: string;
  createdAt: number;
  splitPreset: SplitPreset;
  nextSeq: number;   // 段序号游标，确保编辑/删段后不复用旧 ID
  items: CustomPassage[];
}

export interface ArchivePassage {
  id: string;
  title: string;
  text: string;
  zh: string;
  cat: 'finance' | 'general' | 'tech' | 'data' | 'long' | 'weak' | 'custom';
}

export interface ArchivePack {
  id: string;        // 内置固定 'builtin-finance'
  kind: ArchivePackKind;
  title: string;
  createdAt?: number;
  splitPreset?: SplitPreset;
  items: readonly ArchivePassage[];
}

export interface PackBackupFile {
  schema: 'typing-journey-pack-v1';
  exportedAt: number;
  packs: CustomPack[];
}
```

- `SessionResult`（`src/app/state.ts`）新增 `nextArchiveId?: string | null`，用于同一包内完赛后跳转下一段。
- `PersistedAction`（`src/app/state.ts`）新增 `{ type: 'REMOVE_ARCHIVE_PROGRESS'; ids: string[] }`，在删包/删段时同步清理对应 `archiveDone` 记录，保留全局 `keyStats` 与 `bigramStats`。

### 2.2 双键存储（`src/app/packsStorage.ts`）

| 存储键 | 内容 | 写入时机 | 异常保护 |
| --- | --- | --- | --- |
| `typing_journey_state_v1` | 原有 `PersistedState`（含 `archiveDone`、统计、偏好） | 沿用现有 `350ms` 节流 / 立即写 | 沿用现有历史裁剪重试 |
| `typing_journey_packs_v1` | `CustomPack[]` | 仅在导入 / 重命名 / 编辑段 / 删段 / 删包 / JSON 导入时写入 | 配额失败时拒绝覆盖旧数据并返回 `{ ok: false, reason: 'quota' }`；读取 JSON 损坏时降级为 `[]` 并 `console.warn` |

- **重置统计边界**：`RESET_STATS` 清空 `archiveDone` 与历史数据，**保留 `typing_journey_packs_v1` 中的自定义包本身**。
- **内置包兼容**：`builtin-finance` 直接映射 `FINANCE_ARCHIVE`，ID 保持 `fin-001..fin-100`，原有 `archiveDone` 进度零迁移损失。
- **统计分母隔离**：`StageChecklist.tsx` 与 `StealthStatsPanel.tsx` 的内置研报进度按 `FINANCE_ARCHIVE` 中存在的 ID 统计（分子不再混入自定义段）；若有自定义段，另行显示自定义已练数，避免出现 `103 / 100` 错位。

### 2.3 JSON 备份导入/导出
- **导出**：支持导出单个自定义包或全部自定义包，生成 `typing-journey-pack-v1` 格式 `.json` 文件并触发浏览器下载。
- **导入**：校验 `schema === 'typing-journey-pack-v1'`、`packs` 数组结构、以及每段 `text` 为非空纯 ASCII；若 `pack.id` 或任意 `passage.id` 与本地已有记录冲突，自动重铸新 `pack.id` 与新 `cst-<newPackId>-<seq>` 作为副本导入，**禁止静默覆盖已有包**。

---

## 3. 文本清洗、残留检测与句界切分引擎（`src/core/textProcessor.ts`）

纯 TypeScript 模块，零 DOM / React 依赖，通过 Vitest TDD 验证。

### 3.1 常量与档位

| 常数 / 档位 | 值 |
| --- | --- |
| 单次导入软上限 `MAX_IMPORT_CHARS` | `200_000` 字符（超出阻止生成预览并提示分批导入） |
| `short`（短段冲刺） | `minWords: 40`, `targetWords: 70`, `maxWords: 85` |
| `medium`（标准研报） | `minWords: 80`, `targetWords: 130`, `maxWords: 155` |
| `long`（长段耐力） | `minWords: 150`, `targetWords: 250`, `maxWords: 290` |
| 尾段合并阈值 | 末段 `< 15` 词且合并后 `<= Math.round(maxWords * 1.15)` 时并入前一段 |

### 3.2 `normalizeText(raw, { stripMarkdown })`
- **默认开启的无损排版归一化**：
  - 换行统一：`\r\n` / `\r` → `\n`。
  - 零宽字符清理：移除 `\u200B-\u200D`、`\uFEFF`。
  - 空白规整：`\u00A0`（NBSP）、`\u3000`（全角空格）、`\t` → 普通空格；行尾空格清除；连续空格压缩为单空格；连续 3 个及以上换行压为 `\n\n`。
  - 弯引号：`‘’‚‛′` → `'`；`“”„‟″` → `"`。
  - 短横/负号/破折号：`–`（en-dash）与 `−`（minus）→ `-`；`—`（em-dash）与 `―` → ` - `（随后再压缩多余空格）。
  - 省略号与连字：`…` → `...`；`ﬁ`→`fi`、`ﬂ`→`fl`、`ﬀ`→`ff`、`ﬃ`→`ffi`、`ﬄ`→`ffl`。
- **可选 Markdown 去噪**（上传 `.md` 文件时自动勾选，粘贴模式默认关闭可切换）：
  - 移除围栏代码标记行（```` ``` ````）及图片语法 `![alt](url)`。
  - 链接 `[label](url)` → `label`。
  - 行首标题 `# `、引用 `> `、无序列表 `- ` / `* ` 标记剥离（保留 `1. ` 等编号正文）。
  - 行内 `**text**` / `__text__` / `*text*` / `` `code` `` 去除包裹符。
- **不静默吞字**：`€`、`£`、`¥`、拉丁重音字母、中文等一律保留到下一步检测。

### 3.3 `detectNonAsciiIssues(text)` 与 3 种一键修复
- 扫描所有非 `\n` 且不在 `0x20–0x7E` 的字符，按字符汇总 `{ char, codePoint, count }`（UI 默认展示前 12 项并提示总数）。
- 3 个显式纯函数修复动作：
  1. `transliterateKnownSymbols(text)`：`€→EUR`、`£→GBP`、`¥→JPY`、`§→Sec.`、`©→(c)`、`®→(R)`、`™→(TM)`、`×→x`、`÷→/`、`±→+/-`、`°→ deg`，并对拉丁重音字符做 `NFKD` 分解去组合音标（如 `café → cafe`、`naïve → naive`）。
  2. `dropChineseLines(text)`：移除包含 CJK 统一表意文字（`\u4E00-\u9FFF`）或全角标点（`\u3000-\u303F`、`\uFF00-\uFFEF`）的整行（适合清理笔记中的中文标题与批注）。
  3. `stripRemainingNonAscii(text)`：剔除其余无法映射的非 ASCII 字符并重新压缩多余空格（兜底净化）。
- **硬性闸门**：保存前对每一段先将段内误粘入的 `\r?\n` 收敛为单空格并 `trim`，再执行 `containsNonAscii(item.text)`；任一段含非 ASCII、为空文本或总段数为 0 时，**禁止保存**。

### 3.4 `splitIntoPassages(text, preset, { mergeShort })`
1. **自然段拆分**：按 `\n\n` 切段；段内单个换行合并为空格并清理多余空白。
2. **启发式句界识别**：仅在 `[.!?]`（后可跟闭合引号/括号 `["')]]*`）+ 空白 + 下一句首字符（`[A-Z0-9"'(]`）处候选断句，**跳过以下误切场景**：
   - 点前完整词元（允许含内部缩写点，如 `e.g` / `i.e` / `u.s` / `u.k` / `e.u`）命中常见缩写表（大小写不敏感）：`mr`, `mrs`, `ms`, `dr`, `prof`, `st`, `vs`, `etc`, `e.g`, `i.e`, `fig`, `tab`, `eq`, `no`, `vol`, `pp`, `inc`, `ltd`, `corp`, `co`, `jr`, `sr`, `jan`, `feb`, `mar`, `apr`, `jun`, `jul`, `aug`, `sep`, `sept`, `oct`, `nov`, `dec`, `u.s`, `u.k`, `e.u`, `fed`, `sec`, `approx`, `est`, `cf`, `al`。
   - 单字母首字母缩写（如 `J. P. Morgan`、`A. Smith`）。
   - 小数 / 百分比 / 版本号（点前或点后紧贴数字，如 `3.5%`、`v2.1`）。
   - 段首/句首序号（如 `1. Growth...`）。
   - 省略号 `...` 内部不切。
3. **拼装与标记**：
   - 词数 `<= maxWords` 的自然段优先整段保留；当 `mergeShort === true` 且当前段 `< minWords`、与下一段合并后 `<= maxWords` 时合并。
   - 词数 `> maxWords` 的自然段按句界贪心累积到 `[minWords, maxWords]` 区间切块；**单一超长句超过 `maxWords` 时不强行按逗号劈开**，改为输出 `isOversized: true` 标志并在预览卡片标黄提示。
   - 执行尾段平衡（末段 `< 15` 词且合并后 `<= Math.round(maxWords * 1.15)` 时并入前一段）。
   - 默认段标题格式：`<包名> #01`..`#NN`（两位补零，满百自动扩展位数）。

### 3.5 预览微调辅助函数
- `updateSegment(items, tempId, patch)`：修改标题或正文（将单段正文中的 `\r?\n` 收敛为单空格并压缩多余空格），并重算 `wordCount`、`nonAsciiIssues`、`isOversized`。
- `deleteSegment(items, tempId)`：移除噪声段（如页脚/免责声明）。
- `mergeWithNext(items, tempId)`：与下一段用单空格合并并重算指标。
- `splitSegmentAt(items, tempId, cursorPos)`：在光标处拆成两段（若任意半段去空白后为空则拒绝拆分并返回原数组）。

---

## 4. 模块与双皮肤 UI 架构

### 4.1 新增 / 修改文件清单

| 文件 | 职责 |
| --- | --- |
| `src/core/types.ts` | 新增 `SplitPreset`、`CustomPassage`、`CustomPack`、`ArchivePack`、`PackBackupFile`；扩展 `ArchivePassage['cat']` |
| `src/core/textProcessor.ts` | 纯 TS 清洗、残留检测、3 种修复、句界切分与预览微调 |
| `src/app/packsStorage.ts` | `typing_journey_packs_v1` 读写、JSON 备份导入导出与冲突重铸、ID 生成辅助 |
| `src/app/state.ts` | `SessionResult.nextArchiveId`、`REMOVE_ARCHIVE_PROGRESS` reducer action |
| `src/app/AppContext.tsx` | 管理 `customPacks` 状态与动作（`importCustomPack`, `renameCustomPack`, `deleteCustomPack`, `updateCustomPassage`, `deleteCustomPassage`, `importPacksBackup`, `exportPacksBackup`）；扩展 `startArchivePassage` 与 `finishSession` 同包 `nextArchiveId` 计算 |
| `src/app/useImportWizard.ts` | 双皮肤共用的导入向导无头 Hook（文件读取、UTF-8 校验、预览生成、修复、微调、保存） |
| `src/skins/stealth/StealthArchiveView.tsx` | 重构为左侧文库包栏 + 右侧统一表格（移除死分类下拉） |
| `src/skins/stealth/StealthImportModal.tsx` | 办公文档模式 1 / 2 扁平风格导入与切分微调弹窗 |
| `src/skins/game/GameArchiveView.tsx` | 重构为顶部像素邮袋切换条 + 下方统一信笺卡片网格 |
| `src/skins/game/GameImportModal.tsx` | 16-bit 像素木框 / 羊皮纸风格导入与切分微调弹窗 |
| `src/skins/game/StampResultModal.tsx` | 支持 `lastResult.nextArchiveId` 的「下一段」按钮 |
| `src/skins/stealth/StealthTypingView.tsx` | 支持 `lastResult.nextArchiveId` 的「下一段」按钮 |
| `src/skins/stealth/StageChecklist.tsx` | 修正内置档案进度分母计算，并附自定义段计数 |
| `src/skins/stealth/StealthStatsPanel.tsx` | 同上 |
| `src/i18n/messages.ts` | 同步补齐 `zh` 与 `en` 全部文库包与导入向导文案 |

### 4.2 交互流程
1. **统一档案库入口**：
   - 默认选中内置包 `builtin-finance`；用户导入新包后自动切换至新包。
   - 搜索词与 `全部 / 未练 / 已练` 筛选对当前选中包生效（跨包管理清晰直观）。
   - 摸鱼皮自定义包支持行内/表头「重命名 / 导出 / 删包 / 删段」；游戏皮自定义包在邮袋工具栏提供同样管理动作（删包前二次确认）。
2. **导入工作台弹窗（2 步）**：
   - **步骤 1（输入与参数）**：包名 input（上传文件时默认取去后缀文件名，否则默认 `自定义练习 #N` / `Custom Pack #N`）、粘贴 `textarea`、「读取 `.txt` / `.md`」文件按钮、篇幅档位三选一、`Markdown 去噪` 与 `合并短段` 勾选框、按钮「生成切分预览」。
   - **步骤 2（清洗与微调预览）**：顶部汇总（段数 / 总词数 / 超长句数 / 残留非 ASCII 警告）+ 3 个一键修复按钮；每段卡片展示序号、可编辑标题、词数与异常徽章、可编辑正文 `textarea`、以及「拆开（按光标）/ 合并下一段 / 删除」按钮；底部提供「返回上一步」与「保存并导入」（残留非 ASCII 或 0 段时禁用）。
   - **保存成功**：弹窗关闭，档案页自动切至新包，并提供轻量提示或直接点击第 1 段开练。
3. **文件读取与异常边界**：
   - 仅接受 `.txt` / `.md` 后缀（或 `text/plain` / `text/markdown`）；使用 `File.arrayBuffer()` + `new TextDecoder('utf-8', { fatal: true })` 严格校验 UTF-8，失败时提示“请先将文件另存为 UTF-8 编码”，不清空已输入文本。
   - 超出 `200,000` 字符、空文本、损坏 JSON、非 `typing-journey-pack-v1` 格式、以及 `localStorage` 配额溢出均有明确中英文错误提示。
   - **老板键与失焦保护**：弹窗状态挂载在档案页组件树内，开启期间按 `Esc` 或失焦切换到 `decoy` 时随视图卸载自动关闭，静音并切回办公文档模式伪装正文；焦点守卫继续跳过 `INPUT` / `TEXTAREA` / `SELECT`，不抢打字隐藏输入框焦点。

---

## 5. 测试与验证计划

### 5.1 Vitest 单元测试（TDD）
- **`tests/textProcessor.test.ts`**：
  - `normalizeText`：弯引号、短横/负号/破折号、省略号、连字、零宽字符与空白规整；`stripMarkdown` 开关行为（标题/引用/列表/粗体/行内代码/链接/图片/围栏）。
  - `detectNonAsciiIssues` 与 3 种修复函数：`€`/`£`/`¥`/重音字母转换、含中文整行剔除、剩余非 ASCII 强制剔除。
  - `splitIntoPassages`：`U.S.`、`Dr.`、`e.g.`、`3.5%`、`v2.1`、`J. P. Morgan`、`1. `、`...` 均不误切；`short` / `medium` / `long` 切块符合目标范围；`mergeShort` 开关；尾段 `< 15` 词合并；单一超长句标 `isOversized: true` 不硬劈。
  - 预览微调：`updateSegment` / `deleteSegment` / `mergeWithNext` / `splitSegmentAt`（含边界空半段拒绝拆分）。
  - 超过 `200,000` 字符拒绝处理。
- **`tests/customPacks.test.ts`**：
  - `typing_journey_packs_v1` 独立读写、损坏 JSON 降级为空数组、配额写入失败不覆盖旧数据。
  - JSON 备份导入/导出 schema 校验、ID 冲突时自动重铸新 ID 作为副本导入、非 ASCII 备份拒绝导入。
  - `RESET_STATS` 保留自定义包；`REMOVE_ARCHIVE_PROGRESS` 清理已删段/包进度且保留 `keyStats` / `bigramStats`。
  - 统计分母隔离验证（内置 `FINANCE_ARCHIVE` 完成数不受自定义段影响）。

### 5.2 类型检查、构建与端到端核验
- 运行 `npm test`、`npm run typecheck`、`npm run build`、`npm run build:preview`。
- 无头 Edge CDP 端到端核验（`1280×720`，`zh` + `en` 双语，控制台报错 `0`）：
  1. 双皮肤档案页默认展示内置 `100` 篇金融研报，摸鱼皮无死分类下拉；
  2. 导入含弯引号、破折号、中文注释、`€` 与 `U.S.` / `3.5%` 的测试文本，确认按钮被残留警告禁用 → 执行一键修复 → 预览微调（删/合/拆分）→ 保存并自动切到新包；
  3. 刷新页面确认自定义包持久化；
  4. 打完第 1 段验证结算弹窗出现「下一段」并能顺打第 2 段；
  5. 打开导入弹窗时按 `Esc` 验证仍立即切回办公文档模式伪装正文；
  6. 截取双皮肤档案页、导入预览弹窗与结算页人工视觉审查（检查像素风与办公文档模式 1/2 拟真风格隔离以及中英文无溢出）。

---

## 6. 实施前置提醒
当前工作区存在上一轮 bug 修复与森林邮局像素 UI 改造的 **17 个未提交修改文件**及 `bugs.txt`。进入编码实施前，需先与用户确认是否保持现状直接叠加开发，或先将其提交为干净基线后再推进 B 模式。
