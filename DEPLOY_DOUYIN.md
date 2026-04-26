# 《山海一条蛇》抖音小游戏上线清单

## 已确定

- 游戏名称：山海一条蛇
- 主体：个人主体
- 技术方案：Cocos Creator + TypeScript
- 变现方式：激励视频广告
- 数据方案：后端保存用户数据
- AppID：`tt66cf1072f8a90ea602`

## 你需要先办理

1. 注册抖音开放平台账号。
2. 完成个人开发者认证。
3. 已创建小游戏应用，AppID 为 `tt66cf1072f8a90ea602`。
4. 获取 AppSecret，用于后端 code2session 登录。
5. 开通广告能力后创建激励视频广告位，获取广告位 ID。
6. 准备 HTTPS 后端域名，并配置到抖音开放平台合法域名。

## 客户端接入步骤

1. 用 Cocos Creator 3.8.x 创建 2D 项目。
2. 将 `cocos-client/assets/scripts` 复制到 Cocos 项目的 `assets/scripts`。
3. 在 Cocos 主场景创建 `GameRoot` 节点并挂载 `GameRoot.ts`。
4. 将当前 HTML 原型中的画布绘制逐步替换为 Cocos 节点、Prefab、Sprite 和粒子。
5. 在构建面板选择抖音小游戏，填写 AppID：`tt66cf1072f8a90ea602`。
6. 替换 `DouyinPlatform.ts` 中的广告位 ID。
7. 替换 `GameRoot.ts` / `ApiClient` 的后端 API 域名。

## 后端接入步骤

1. 进入 `server` 目录运行 `npm install`。
2. 复制 `.env.example` 为 `.env`。
3. 填入 `JWT_SECRET`、`DOUYIN_APP_SECRET`，`DOUYIN_APP_ID` 已在示例中写为 `tt66cf1072f8a90ea602`。
4. 将 `resolveDouyinOpenid()` 接入抖音 code2session。
5. 将 `MemoryStore` 替换为 MongoDB Store。
6. 部署到支持 HTTPS 的服务器。
7. 在抖音开放平台配置后端域名。

## 审核材料

- 游戏图标
- 启动图
- 游戏截图
- 游戏录屏
- 游戏简介
- 隐私政策
- 用户协议
- 广告奖励说明
- 未成年人合规说明

## 风险提醒

- 个人主体广告变现能力可能受平台政策限制，具体以抖音开放平台后台为准。
- 排行榜和奖励必须由后端校验，不能只相信前端提交。
- 广告奖励需要防重复领取和每日次数限制。
- 上线前必须真机测试低端安卓机性能。
