# 森林邮局 / 宏观研究底稿双皮肤打字旅程 — 实施计划

**Goal:** 在 `./`（`forest-post-office`）构建模块化 React + TypeScript + Vite 双皮肤英文盲打训练应用，并预留 `PlatformBridge` 桌面壳接口。

**Architecture:** 采用 `src/core`（纯 TS 核心，零 DOM/React 依赖）、`src/data`（0–6 阶 35 关主线 + v2 迁移语料/词表/词典）、`src/audio`（Web Audio + 硬性静音锁）、`src/platform`（桌面壳接口与浏览器实现）、`src/app`（Reducer/Context/路由/存档迁移）与 `src/skins/{stealth,game}`（双皮肤严格 CSS 变量隔离）分层架构。

**Tech Stack:** Vite, React 18/19, TypeScript, Vitest, Web Audio API, Inline SVG, Headless Edge CDP 端到端验证。

---

## 任务清单

1. **工程脚手架与数据迁移**
   - 创建 `package.json`、`tsconfig.json`、`vite.config.ts`、`index.html`（元数据作者 `Emiyashirou-opss`）
   - 编写 `scripts/migrate-from-v2.mjs`，只读提取 `2026年度宏观研究报告_v2.html` 的 100 篇金融研报、16 篇精选主线底稿（`weak`/`long`/`general`/`data`）、2,793 通用英文词表、22 缩写词、大写缩略词与离线英汉词典
2. **纯 TS 核心层 TDD（先写失败测试 → 实现 → 绿灯）**
   - `src/core/types.ts`：完整类型契约
   - `src/core/keyboardMap.ts`：全可打印 ASCII 键位、推荐手指、反向手 `Shift` 规则
   - `src/core/typingEngine.ts`：单字录入、退格保留首次准确率、净 WPM
   - `src/core/streamGenerator.ts`：0–6 阶参数（`homeRowOnly` / `punctLevel`）与 8 组正交开关 + 弱项加权
   - `src/core/statsEngine.ts`：宽进严星判定、同篇配对熟稿差、错键 Top 10、Bigram Top 8、`Shift` 漏按率
   - `src/core/progression.ts`：解锁推进、自由跳阶（不伪造星级）、推荐关与阶段汇总
3. **关卡与语料完整性验证**
   - `src/data/stages.ts`：0–6 阶配置（游戏皮站名 + 摸鱼皮映射 + 星级标尺）
   - `src/data/levels.ts`：0–2 阶原创低龄启蒙 12 关 + 3–6 阶精选 16 关 + 7 关随机流测验关 = 35 关主线
   - `tests/corpusIntegrity.test.ts`：纯 ASCII、标题唯一、篇幅与阻力断言
4. **平台抽象、音效与全局状态**
   - `src/platform/bridge.ts` + `src/platform/webAdapter.ts`
   - `src/audio/soundEngine.ts`（摸鱼皮硬性静音 + 立即终止残留振荡器）
   - `src/app/state.ts` + `src/app/AppContext.tsx`（`typing_journey_state_v1` + `v2`/`v1` 只读迁移 + 配额裁剪保护）
   - `src/app/App.tsx`（双皮肤零延迟热切换、`Esc`/`F2`/`Ctrl+Enter`/`Alt+1~2` 快捷键、IME 防误伤）
5. **双皮肤 UI 与交互精修**
   - `src/styles/tokens.css`
   - `src/skins/stealth/`（办公文档模式 1 / 2 双外观、宏观报告正文、审阅清单与拓展专题库、跟打视图、统计面板）
   - `src/skins/game/`（森林邮局绘本纸感、SVG 曲线邮路地图、实时虚拟键盘+手指色块+反向手 `Shift` 高亮、邮戳结算卡、统计抽屉）
6. **测试、构建与端到端视觉验证**
   - 运行 `npm test`、`npx tsc --noEmit && npm run build`
   - 使用无头 Edge CDP 脚本验证默认落地、双皮肤切换、Shift 高亮、通关与重刷熟稿差、`Esc` 老板键、刷新持久化，截取 5 张关键页面并用 `read_file` 人工审查修复视觉问题
