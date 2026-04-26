export type GameMode = "level" | "endless";

export type SceneId = "qingqiu" | "kunlun" | "dragonsea";

export type SnakeId = "green" | "fire" | "ice" | "thunder" | "ghost" | "dragon";

export type BeanId = "spirit" | "gold" | "herb" | "core" | "ice" | "thunder" | "poison" | "portal";

export interface GridPoint {
  x: number;
  y: number;
}

export interface SceneConfig {
  id: SceneId;
  name: string;
  chapter: string;
  bgmKey: string;
}

export interface SnakeConfig {
  id: SnakeId;
  name: string;
  description: string;
  shardsRequired: number;
  assetKey: string;
  trailKey: string;
}

export interface BeanConfig {
  id: BeanId;
  name: string;
  score: number;
  spirit: number;
  grow: number;
  effect: "score" | "speed" | "slow" | "clearObstacle" | "poison" | "teleport";
  assetKey: string;
}

export interface LevelConfig {
  id: number;
  name: string;
  sceneId: SceneId;
  targetBeans: number;
  targetScore: number;
  timeLimit: number;
  speed: number;
  beanPool: BeanId[];
  obstacleCount: number;
  rewards: {
    spirit: number;
    shardSnake: SnakeId;
    shards: number;
  };
}

export interface UserGameData {
  openid: string;
  spirit: number;
  bestScore: number;
  selectedSnake: SnakeId;
  selectedLevel: number;
  unlockedLevels: number[];
  completedLevels: number[];
  levelStars: Record<number, number>;
  unlockedSnakes: SnakeId[];
  snakeShards: Record<SnakeId, number>;
  snakeLevels: Record<SnakeId, number>;
  updatedAt: string;
}

export interface LeaderboardEntry {
  openid: string;
  nickname: string;
  avatarUrl: string;
  score: number;
  beans: number;
  elapsed: number;
  snakeId: SnakeId;
  createdAt: string;
}

export interface SettlementPayload {
  mode: GameMode;
  levelId?: number;
  success: boolean;
  score: number;
  beans: number;
  elapsed: number;
  revived: boolean;
  snakeId: SnakeId;
}
