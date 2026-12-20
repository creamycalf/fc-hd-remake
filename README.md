# fc-hd-remake

给 AI agent 用的 skill：和你边聊边做，一步一步把 FC/NES 老游戏做成高清版。

做法是让原版 ROM 在模拟器里照常运行，决定全部规则，另外画高清画面、放重制音乐。**它不是一键重制工具**，每做一小步就给你看，画风、音乐和取舍由你定。

经验来自两个实际项目：[ContraHD](https://github.com/creamycalf/ContraHD) 和 [Contra2HD](https://github.com/creamycalf/Contra2HD)。两款都是横版射击，换成别的类型需要边用边调整。

## 内容
- `SKILL.md`：合作方式、规矩、开工顺序
- `references/`：模拟器、美术、动态与首领、宽屏、音乐、性能、安卓、打包发布、检查方法
- `scripts/`：查 ROM、回放截图、同帧对比、画稿检查、帧间隔、音频检查、发布前扫描等小工具
- `assets/`：项目规则、单关任务卡、开场提示词模板

## 安装
需要 Node.js 20 以上。下载后运行：

```sh
node scripts/install.mjs
```

脚本会装到通用位置 `~/.agents/skills`（Codex 等），并自动查找 Claude Code、Hermes、WorkBuddy、ZCode、千问、T3 Pi。其他 agent 可指定文件夹：

```sh
node scripts/install.mjs --to <skills 文件夹>
```

不支持 skill 的 agent，把 `assets/START_PROMPT.md` 里的话发给它。目前确认能识别的是 Claude Code 和 Hermes，其余没有逐一测试。

## 使用
新开对话说：

> 用 fc-hd-remake，和我一步一步做《游戏名》的高清重制，ROM 在（路径）。

部分工具还需要项目里装有 `jsnes`、`playwright`，以及 Python 的 Pillow、numpy 和 ffmpeg。工具只在 Windows 上测试过。

## 说明
不含任何 ROM 和游戏素材，ROM 请自备。游戏名称、角色和音乐的权利归原公司所有。
