# 山海一条蛇后端

这是抖音小游戏正式版后端骨架，用于保存每个用户的独立数据。

## 当前接口

- `POST /api/auth/douyin-login`：接收抖音登录 `code`，返回业务 token 和用户数据。
- `GET /api/me`：获取当前用户数据。
- `POST /api/me/progress`：保存关卡、皮肤、灵气等进度。
- `POST /api/settlements`：提交闯关或无限模式结算，更新进度和排行榜。
- `POST /api/ad-rewards/claim`：领取广告奖励，带每日次数限制。
- `GET /api/leaderboard?mode=endless`：获取排行榜。

## 本地运行

```bash
cd server
npm install
npm run dev
```

默认端口：`8787`。

## 上线前必须替换

- AppID 已确定为 `tt66cf1072f8a90ea602`。
- `resolveDouyinOpenid()` 目前是开发占位逻辑，拿到 AppSecret 后需要接抖音 code2session。
- 当前使用 `MemoryStore`，重启会丢数据。正式上线要替换为 MongoDB Store。
- `JWT_SECRET` 必须使用高强度随机字符串。
- 需要配置 HTTPS 域名，并在抖音开放平台配置合法服务器域名。

## 用户数据保存原则

所有核心数据都按 `openid` 保存：

- 关卡进度
- 关卡星级
- 灵气/金币
- 灵蛇碎片
- 已解锁皮肤
- 无限模式最高分
- 广告奖励领取记录
