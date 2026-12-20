# 检查方法和工具

把下面的 `S` 换成本 skill 的 `scripts` 目录，命令在项目目录里运行。Windows 上 Python 可能是 `py`。

## 常用命令
```text
node S/rom-info.mjs game.nes
node S/replay.mjs game.nes --movie run.fm2 --at 1200-1800:60 --out out/native
node S/replay.mjs game.nes --movie run.fm2 --ram 0x18,0x30 --every 60 --until 3000
node S/replay.mjs game.nes --movie run.fm2 --diff 1200,1260
node S/replay.mjs game.nes --movie run.fm2 --hash 600 > new.txt
node S/replay.mjs game.nes --movie run.fm2 --save 5000 --out out/state
python S/compare.py out/native out/hd out/sheets --gray
python S/art-check.py near.png --native-width 256 --mask solid.png --reference key.png
node S/page-perf.mjs dist --mobile --cpu 2 --click "#story,#start" --hold ArrowRight,KeyZ --seconds 12
python S/audio-check.py stage1.ogg --loop 97020 2496060
node S/same-name.mjs src/shared src/android
node S/release-scan.mjs git . origin/main
node S/release-scan.mjs files game.zip game.apk
```
- `replay.mjs` 的“第 N 帧”指运行 N 帧之后的画面。**高清截图要用同一个定义**，并用同名帧号保存，否则并排会差一帧。
- 高清截图要项目自己做：开发页面提供“载入状态、连续走到第 N 帧、输出画布”的入口，从一开始就留好。
- `page-perf.mjs` 找不到浏览器或 playwright 时，用环境变量 `BROWSER_EXE`、`PLAYWRIGHT_DIR` 指定。
- `art-check.py` 的遮罩是原版尺寸，白色表示可站立或实心。不合格返回 1。

## 每次改完查什么
| 改了 | 至少查 |
|---|---|
| 一张图 | 原版同帧并排，前后各看几秒，落脚线，边缘 |
| 首领、特效 | 出现、受击、摧毁、退场、重打；同段放两遍量首次停顿 |
| 宽屏、位置 | 平台两端、贴墙、移动平台、首领房 |
| 模拟器、观察器 | 整场录像的哈希；声音；存档恢复 |
| 菜单、流程 | 用光命、继续、过关、结局、双人一方阵亡、加载失败 |
| 打包 | 从成品运行，缺图、报错、声音、双端 |

全八关回放留到发布前，平时只跑相关片段。

## 容易误判
- 从存档直接跳到某帧画一张，可能看到假的错误。淡入淡出和带缓存的画面，要提前连续绘制几十帧。
- 编译通过、回放没报错，不代表画面对。仍要看对比图。
- 测试时用改内存触发的死亡、过关，只能检查那段画面，不能说“已经打通”。
- 查过哪些帧、哪几关、单人还是双人，要说清楚。
- 看对比图时一次最多十几帧，太小的缩略图会漏掉接缝，可疑处放大再看。

## 更新这个 skill
有了新经验，先告诉用户要加什么，同意后改**原件**，再运行 `node S/install.mjs` 同步到各 agent；`--check` 只查看状态。别只改某个 agent 自己的那份。只加真正踩过、验证过的结论，过时的直接改掉，保持短。
