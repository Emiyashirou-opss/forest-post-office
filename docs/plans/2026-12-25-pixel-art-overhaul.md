# 森林邮局游戏皮 16-bit 像素风美术重做计划

**Goal:** 将游戏皮（`src/skins/game/`）全面重做为温暖 16-bit 田园像素风（星露谷 / 风来之国风格），摸鱼皮（`src/skins/stealth/`）严格保持办公文档模式 1 / 2 原生外观不变。

**Visual & Asset Decisions:**
- **美术氛围**：暖调 16-bit 田园像素（暖胡桃木框、羊皮纸信箱、金秋阳光与森林溪流）
- **美术资产**：
  - `src/assets/pixel/map-overworld.jpg`：16:9 森林邮路大地图（7 个天然空地精确对应 0–6 阶）
  - `src/assets/pixel/desk-interior.jpg`：16:9 森林邮局室内胡桃木桌面/墙面背景
  - `src/skins/game/PixelSprites.tsx`：纯整数像素网格（`crispEdges`）精灵图组件（小邮差、金星、信封、邮戳、锁、喇叭、徽章、小箭头、图标）
- **离线字体**：`@fontsource/fusion-pixel-12px-monospaced-sc`（SIL OFL 1.1，全离线本地打包，仅应用于 `.skin-game`）
- **UI 体系**：零圆角/阶梯像素倒角边框、双线木框与黄铜铆钉、实体硬阴影、3D 阶梯像素机械键帽、复古 RPG 像素弹窗与分段进度条。
- **范围边界**：严格不动 `src/skins/stealth/`、`src/core/`、`src/data/`、`tests/`。
