const makeLevel = (id, name, sceneId, targetBeans, targetScore, timeLimit, speed, beanPool, obstacleCount, rewards, type = "normal") => ({
  id,
  name,
  sceneId,
  targetBeans,
  targetScore,
  timeLimit,
  speed,
  beanPool,
  obstacleCount,
  rewards,
  type,
});

export const levels = [
  makeLevel(1, "青丘初醒", "qingqiu", 10, 140, 90, 135, ["spirit", "gold", "herb", "core"], 4, { spirit: 40, shardSnake: "fire", shards: 1 }),
  makeLevel(2, "竹影试炼", "qingqiu", 14, 220, 85, 128, ["spirit", "gold", "herb", "core", "ice"], 8, { spirit: 52, shardSnake: "fire", shards: 1 }),
  makeLevel(3, "灵草疾行", "qingqiu", 16, 300, 80, 122, ["spirit", "gold", "herb", "core", "ice", "thunder"], 10, { spirit: 62, shardSnake: "fire", shards: 1 }, "escort"),
  makeLevel(4, "青丘守门", "qingqiu", 18, 420, 78, 116, ["spirit", "gold", "herb", "core"], 14, { spirit: 80, shardSnake: "fire", shards: 2 }, "boss"),
  makeLevel(5, "昆仑落雪", "kunlun", 18, 430, 78, 112, ["spirit", "gold", "ice", "poison"], 14, { spirit: 90, shardSnake: "ice", shards: 1 }),
  makeLevel(6, "冰柱迷径", "kunlun", 20, 520, 74, 106, ["spirit", "ice", "core", "poison"], 18, { spirit: 100, shardSnake: "ice", shards: 1 }, "survival"),
  makeLevel(7, "雷破冰川", "kunlun", 22, 620, 72, 102, ["spirit", "gold", "ice", "thunder", "poison"], 22, { spirit: 115, shardSnake: "ice", shards: 2 }),
  makeLevel(8, "昆仑封印", "kunlun", 24, 760, 70, 96, ["spirit", "core", "ice", "thunder", "poison"], 28, { spirit: 135, shardSnake: "thunder", shards: 1 }, "boss"),
  makeLevel(9, "龙宫潮声", "dragonsea", 22, 700, 72, 102, ["spirit", "gold", "core", "portal"], 22, { spirit: 145, shardSnake: "thunder", shards: 1 }, "maze"),
  makeLevel(10, "珊瑚回廊", "dragonsea", 24, 820, 68, 96, ["spirit", "gold", "thunder", "portal", "poison"], 28, { spirit: 160, shardSnake: "ghost", shards: 1 }),
  makeLevel(11, "海眼旋门", "dragonsea", 26, 980, 66, 92, ["spirit", "core", "ice", "thunder", "portal", "poison"], 34, { spirit: 180, shardSnake: "ghost", shards: 1 }),
  makeLevel(12, "应龙残梦", "dragonsea", 30, 1180, 64, 88, ["spirit", "gold", "core", "ice", "thunder", "portal", "poison"], 40, { spirit: 220, shardSnake: "dragon", shards: 1 }, "boss"),
];

const endlessAllBeans = ["spirit", "gold", "herb", "core", "ice", "thunder", "poison", "portal"];

export const endlessDifficulties = [
  { id: "easy", name: "初入山海", desc: "少量障碍，适合新手练手。", speed: 130, obstacleCount: 6, beanPool: endlessAllBeans, scoreMultiplier: 1 },
  { id: "normal", name: "小有所成", desc: "标准障碍，适合日常挑战。", speed: 122, obstacleCount: 14, beanPool: endlessAllBeans, scoreMultiplier: 1.2 },
  { id: "hard", name: "炉火纯青", desc: "障碍密集，考验走位技巧。", speed: 112, obstacleCount: 22, beanPool: endlessAllBeans, scoreMultiplier: 1.5 },
  { id: "expert", name: "登峰造极", desc: "障碍极多，速度更快。", speed: 100, obstacleCount: 32, beanPool: endlessAllBeans, scoreMultiplier: 2 },
  { id: "master", name: "万象归一", desc: "终极试炼，满屏障碍。", speed: 88, obstacleCount: 44, beanPool: endlessAllBeans, scoreMultiplier: 3 },
];

export const defaultEndlessDifficulty = "normal";

export function getEndlessConfig(difficultyId) {
  const diff = endlessDifficulties.find((d) => d.id === difficultyId) ?? endlessDifficulties[1];
  return {
    id: "endless",
    name: `无限修行 · ${diff.name}`,
    sceneId: "qingqiu",
    speed: diff.speed,
    obstacleCount: diff.obstacleCount,
    beanPool: diff.beanPool,
    type: "endless",
    difficulty: diff.id,
    scoreMultiplier: diff.scoreMultiplier,
  };
}
