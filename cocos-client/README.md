# 山海一条蛇 Cocos 客户端

这是把当前 HTML5 原型迁移到 Cocos Creator 正式版的客户端脚本骨架。

## 推荐环境

- Cocos Creator 3.8.x
- TypeScript
- 发布平台选择：抖音小游戏
- 抖音小游戏 AppID：`tt66cf1072f8a90ea602`

## 使用方式

1. 在 Cocos Creator 新建 2D 项目，项目名建议为 `shanhai-yitiaoshe`。
2. 将本目录下 `assets/scripts` 复制到 Cocos 项目的 `assets/scripts`。
3. 在主场景创建一个空节点 `GameRoot`。
4. 将 `scripts/controllers/GameRoot.ts` 挂到 `GameRoot` 节点。
5. 后续把蛇、豆子、障碍、场景背景替换为 Sprite、Prefab 和 ParticleSystem2D。

## 迁移状态

- 已抽出关卡、灵蛇、豆子、场景配置。
- 已预留抖音登录、激励视频广告、分享接口。
- 已预留后端 API：用户数据、排行榜、广告奖励。
- 还未创建 Cocos 场景文件和美术 Prefab，需要在 Cocos 编辑器内完成。

## 抖音平台配置

- 在 Cocos 构建面板填写抖音小游戏 AppID：`tt66cf1072f8a90ea602`。
- 替换 `DouyinPlatform.ts` 中的广告位 ID。
- 设置合法服务器域名。
- 接真实后端地址。
