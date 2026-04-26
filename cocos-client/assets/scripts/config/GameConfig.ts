import { BeanConfig, LevelConfig, SceneConfig, SnakeConfig } from "../core/GameTypes";

export const scenes: SceneConfig[] = [
  { id: "qingqiu", name: "青丘竹林", chapter: "1-4关", bgmKey: "bgm_qingqiu" },
  { id: "kunlun", name: "昆仑雪境", chapter: "5-8关", bgmKey: "bgm_kunlun" },
  { id: "dragonsea", name: "东海龙宫", chapter: "9-12关", bgmKey: "bgm_dragonsea" },
];

export const snakes: SnakeConfig[] = [
  { id: "green", name: "青鳞蛇", description: "圆润蛇头、青色鳞纹、柔和灵气尾迹。", shardsRequired: 0, assetKey: "snake_green", trailKey: "trail_green" },
  { id: "fire", name: "赤焰蛇", description: "尖角蛇头、火焰纹、红橙火星尾迹。", shardsRequired: 6, assetKey: "snake_fire", trailKey: "trail_fire" },
  { id: "ice", name: "玄冰蛇", description: "冰晶角、菱形鳞片、蓝白冰雾尾迹。", shardsRequired: 8, assetKey: "snake_ice", trailKey: "trail_ice" },
  { id: "thunder", name: "雷纹蛇", description: "雷纹蛇身，适合后续活动投放。", shardsRequired: 12, assetKey: "snake_thunder", trailKey: "trail_thunder" },
  { id: "ghost", name: "九幽蛇", description: "暗紫鬼火，适合高级关卡掉落。", shardsRequired: 16, assetKey: "snake_ghost", trailKey: "trail_ghost" },
  { id: "dragon", name: "应龙灵蛇", description: "龙首蛇身，适合节日限定售卖。", shardsRequired: 24, assetKey: "snake_dragon", trailKey: "trail_dragon" },
];

export const beans: BeanConfig[] = [
  { id: "spirit", name: "灵气豆", score: 12, spirit: 5, grow: 1, effect: "score", assetKey: "bean_spirit" },
  { id: "gold", name: "金币豆", score: 20, spirit: 14, grow: 1, effect: "score", assetKey: "bean_gold" },
  { id: "herb", name: "仙草豆", score: 18, spirit: 8, grow: 2, effect: "speed", assetKey: "bean_herb" },
  { id: "core", name: "妖丹豆", score: 55, spirit: 20, grow: 1, effect: "score", assetKey: "bean_core" },
  { id: "ice", name: "冰魄豆", score: 22, spirit: 9, grow: 1, effect: "slow", assetKey: "bean_ice" },
  { id: "thunder", name: "雷纹豆", score: 36, spirit: 12, grow: 1, effect: "clearObstacle", assetKey: "bean_thunder" },
  { id: "poison", name: "毒瘴豆", score: -35, spirit: 0, grow: 0, effect: "poison", assetKey: "bean_poison" },
  { id: "portal", name: "传送豆", score: 26, spirit: 10, grow: 1, effect: "teleport", assetKey: "bean_portal" },
];

export const levels: LevelConfig[] = [
  { id: 1, name: "青丘初醒", sceneId: "qingqiu", targetBeans: 10, targetScore: 140, timeLimit: 90, speed: 135, beanPool: ["spirit", "gold"], obstacleCount: 4, rewards: { spirit: 40, shardSnake: "fire", shards: 1 } },
  { id: 2, name: "竹影试炼", sceneId: "qingqiu", targetBeans: 14, targetScore: 220, timeLimit: 85, speed: 128, beanPool: ["spirit", "gold", "herb"], obstacleCount: 8, rewards: { spirit: 52, shardSnake: "fire", shards: 1 } },
  { id: 3, name: "灵草疾行", sceneId: "qingqiu", targetBeans: 16, targetScore: 300, timeLimit: 80, speed: 122, beanPool: ["spirit", "herb", "core"], obstacleCount: 10, rewards: { spirit: 62, shardSnake: "fire", shards: 1 } },
  { id: 4, name: "青丘守门", sceneId: "qingqiu", targetBeans: 18, targetScore: 420, timeLimit: 78, speed: 116, beanPool: ["spirit", "gold", "herb", "core"], obstacleCount: 14, rewards: { spirit: 80, shardSnake: "fire", shards: 2 } },
  { id: 5, name: "昆仑落雪", sceneId: "kunlun", targetBeans: 18, targetScore: 430, timeLimit: 78, speed: 112, beanPool: ["spirit", "gold", "ice", "poison"], obstacleCount: 14, rewards: { spirit: 90, shardSnake: "ice", shards: 1 } },
  { id: 6, name: "冰柱迷径", sceneId: "kunlun", targetBeans: 20, targetScore: 520, timeLimit: 74, speed: 106, beanPool: ["spirit", "ice", "core", "poison"], obstacleCount: 18, rewards: { spirit: 100, shardSnake: "ice", shards: 1 } },
  { id: 7, name: "雷破冰川", sceneId: "kunlun", targetBeans: 22, targetScore: 620, timeLimit: 72, speed: 102, beanPool: ["spirit", "gold", "ice", "thunder", "poison"], obstacleCount: 22, rewards: { spirit: 115, shardSnake: "ice", shards: 2 } },
  { id: 8, name: "昆仑封印", sceneId: "kunlun", targetBeans: 24, targetScore: 760, timeLimit: 70, speed: 96, beanPool: ["spirit", "core", "ice", "thunder", "poison"], obstacleCount: 28, rewards: { spirit: 135, shardSnake: "thunder", shards: 1 } },
  { id: 9, name: "龙宫潮声", sceneId: "dragonsea", targetBeans: 22, targetScore: 700, timeLimit: 72, speed: 102, beanPool: ["spirit", "gold", "core", "portal"], obstacleCount: 22, rewards: { spirit: 145, shardSnake: "thunder", shards: 1 } },
  { id: 10, name: "珊瑚回廊", sceneId: "dragonsea", targetBeans: 24, targetScore: 820, timeLimit: 68, speed: 96, beanPool: ["spirit", "gold", "thunder", "portal", "poison"], obstacleCount: 28, rewards: { spirit: 160, shardSnake: "ghost", shards: 1 } },
  { id: 11, name: "海眼旋门", sceneId: "dragonsea", targetBeans: 26, targetScore: 980, timeLimit: 66, speed: 92, beanPool: ["spirit", "core", "ice", "thunder", "portal", "poison"], obstacleCount: 34, rewards: { spirit: 180, shardSnake: "ghost", shards: 1 } },
  { id: 12, name: "应龙残梦", sceneId: "dragonsea", targetBeans: 30, targetScore: 1180, timeLimit: 64, speed: 88, beanPool: ["spirit", "gold", "core", "ice", "thunder", "portal", "poison"], obstacleCount: 40, rewards: { spirit: 220, shardSnake: "dragon", shards: 1 } },
];
