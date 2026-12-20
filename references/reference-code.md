# 参考代码

两个成品工程的公开源码：
- 魂1：[creamycalf/ContraHD](https://github.com/creamycalf/ContraHD)
- 魂2：[creamycalf/Contra2HD](https://github.com/creamycalf/Contra2HD)，结构更清楚，优先看。公开仓库可能还没更新到正式版，找不到下面的文件时就按分册自己实现。

如果同目录有 `local-paths.md`，里面是本机完整工程的位置，优先用它。**只读参考，不要改动，也不要把里面的 ROM 和素材拷进新项目。** 各自 `docs/` 里文件名带“整体项目文档_Claude写”的是总说明，先读它。

| 想做 | 参考（相对各自工程） |
|---|---|
| 给 jsnes 补卡带类型 | 魂1 `playtest/jp-core.js` |
| 封装模拟器、只读观察 | 魂2 `src/emu/NesCore.ts`、`Native*Observer.ts` |
| 模拟器提速 | 魂2 `src/emu/FastPaths.ts` |
| 帧节奏 | 魂2 `src/FrameClock.ts` |
| 横向铺满和角色补偿 | 魂2 `src/render/SideViewport.ts`；魂1 `pc-app/scene-stretch.js` |
| 远近景分层 | 魂2 `src/render/SideDepth.ts` |
| 首领局部动画 | 魂2 `src/render/AltarPoses.ts`、`LairMouth.ts`、`Helicopter.ts` |
| 爆炸和预画 | 魂2 `src/render/Blast.ts` |
| 逐步崩塌的墙 | 魂2 `src/render/CoreWall.ts` |
| 手机图片限流重试 | 魂2 `src/render/MobileDecode.ts`、`ArtWindow.ts` |
| 触屏、手柄、改键 | 魂2 `src/TouchPad.ts`、`PcPads.ts`、`Controls.ts` |
| 安卓原生声音 | 魂2 `android/GameSound.java`、`SoundMixer.java`、`src/emu/AlbumMusic.ts` |
| 重制音乐制作 | 魂2 `tools/port/` |
| 打包 | 魂2 `scripts/package-pc.mjs`、`android/build.ps1`；魂1 `tools/package_release.py` |
| 宣传片 | 魂2 `tools/trailer/` |

里面的内存地址、关卡坐标、图块编号只适用于那一款 ROM，不能照搬。
