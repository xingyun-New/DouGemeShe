# 山海一条蛇

国风山海经题材的 2D 贪吃蛇收集养成小游戏。当前根目录版本是 HTML5 Canvas 玩法原型，用于验证闯关、无限冲分、排行榜、美术方向、广告点位和留存循环；正式抖音小游戏版本已开始迁移到 Cocos Creator + TypeScript。

## 如何运行

推荐在项目目录启动静态服务器运行：

```bash
npx http-server . -p 5173
```

然后访问 `http://127.0.0.1:5173`。

如果没有 `npx`，也可以用下面的 Node 命令：

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');const types={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'text/javascript;charset=utf-8','.svg':'image/svg+xml'};http.createServer((req,res)=>{let p=path.join(process.cwd(),req.url==='/'?'index.html':decodeURIComponent(req.url));fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'text/plain'});res.end(d);});}).listen(5173,()=>console.log('http://127.0.0.1:5173'))"
```

不建议直接双击 `index.html`，因为浏览器可能限制本地模块加载。

## 已实现内容

- 12 个闯关关卡：通关后解锁下一关，分为青丘竹林、昆仑雪境、东海龙宫三个章节。
- 无限模式：无倒计时和通关目标，分数越高速度越快，死亡后进入本地分数排行榜。
- 分数排行榜：记录无限模式 Top 10，包括分数、吃豆数、存活时间和所用灵蛇。
- 抖音式手机布局：顶部独立控制栏放状态和功能入口，游戏画布从控制栏下方开始，关卡、灵蛇、秘境、豆子、排行通过弹窗配置。
- 关卡目标：每关有目标吃豆数、目标分数、倒计时、移动速度和专属豆子池。
- 随机障碍物：每次进入关卡都会按难度随机生成不可碰撞格子，按场景绘制为竹桩/山石、冰柱、珊瑚。
- 8 种豆子：灵气豆、金币豆、仙草豆、妖丹豆、冰魄豆、雷纹豆、毒瘴豆、传送豆。
- 差异化蛇皮肤：青鳞、赤焰、玄冰在头部造型、纹理和尾迹上明显不同，并预留雷纹、九幽、应龙。
- 通关结算：显示得分、吃豆数量、用时、星级、奖励和下一关解锁提示。
- 激励广告模拟：失败复活、通关双倍奖励、抽碎片、进入高阶秘境。
- 每日任务：完成局数、单局分数、碎片收集。
- 本地存档：使用 `localStorage` 保存灵气、最高分、关卡星级、解锁进度和皮肤碎片。

## 正式抖音小游戏迁移建议

当前已经新增正式版骨架：

- `cocos-client/`：Cocos Creator 客户端脚本、玩法配置、抖音 SDK 适配、后端 API 客户端。
- `server/`：Node.js 后端接口骨架，覆盖用户数据、排行榜和广告奖励。
- `DEPLOY_DOUYIN.md`：抖音小游戏上线清单。

当前原型模块可以按以下方式迁移：

- `src/main.js` 的游戏循环迁移为 Cocos 的主场景脚本。
- Canvas 绘制替换为 Sprite、ParticleSystem2D、Animation 和 Prefab。
- 本地广告模拟替换为抖音小游戏 `tt.createRewardedVideoAd`。
- `localStorage` 存档替换为抖音云存储或自建后端。
- 排行榜可接抖音开放数据域或服务端榜单。

建议正式工程技术栈：

- Cocos Creator 3.x
- TypeScript
- 抖音小游戏 SDK
- 后端可选 Node.js + MongoDB，用于排行榜、用户资产和活动配置

## 下一步

优先补齐正式资产和数据闭环：

- 输出 3 条灵蛇的精修立绘、蛇身序列帧和拖尾特效。
- 输出 3 个场景的分层背景，便于做视差和动态效果。
- 接入真实抖音广告 SDK 后记录广告展示、完成、奖励发放和流失数据。
- 根据次日留存和激励视频观看率调整奖励数值。
