# 《失落的七个邮袋》实施计划

1. **生成并抠图 8 张 16-bit 像素立绘**：分两批用 `image-generator` 生成纯色背景半身像（`tuantuan` + 7 站长），Python Pillow 边缘泛洪去背为透明 PNG（统一 `320×320`），存入 `src/assets/pixel/portraits/` 并逐张 `read_file` 审查一致性。
2. **数据层与状态兼容**：
   - 扩展 `src/core/types.ts`：`CharacterId`, `EmotionTag`, `DialogueLine`, `LevelDialogueScript`, `seenDialogues?: Record<string, true>`
   - 更新 `src/app/state.ts` & `src/app/AppContext.tsx`：兼容旧存档缺省 `seenDialogues: {}`，添加 `MARK_DIALOGUE_SEEN` 与 `playDialogueBlip`（`src/audio/soundEngine.ts`）
   - 新增 `src/data/storyScripts.ts`：完整 35 关头尾中文 Galgame 对话（含第 6 阶第 5 封全剧终庆典）与角色元信息
3. **Galgame 对话 UI 组件**：
   - `src/skins/game/DialogueOverlay.tsx`：左右双立绘舞台 + 说话高亮/退后 + `crispEdges` 像素情绪气泡 + 打字机对话框 + 跳过 / 键盘推进（`Space`/`Enter`）
   - 接入 `JourneyMap.tsx`（每封信可「回看剧情」）、`GameTypingView.tsx`（首进自动播开场、首通先播结关再弹邮戳结算、右上角「剧情」重看按钮、打字框暂停防抢键）
4. **测试与视觉复核**：
   - 更新 `tests/stateMigration.test.ts` 与新增 `tests/storyScripts.test.ts`（验证全部 35 关脚本完整性与角色合法性）
   - 运行 `npm test`、`npm run typecheck`、`npm run build`
   - 无头 Edge E2E 截取 **开场对话 / 结关对话 / 邮戳结算 / 回看剧情**，人工审查立绘抠图边缘与对话框排版并验证 `Esc` 秒切回办公文档模式正文。
