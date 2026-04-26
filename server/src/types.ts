export type SnakeId = "green" | "fire" | "ice" | "thunder" | "ghost" | "dragon";

export interface UserGameData {
  openid: string;
  nickname: string;
  avatarUrl: string;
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
  adRewardClaims: Record<string, number>;
  updatedAt: string;
}

export interface SettlementPayload {
  mode: "level" | "endless";
  levelId?: number;
  success: boolean;
  score: number;
  beans: number;
  elapsed: number;
  revived: boolean;
  snakeId: SnakeId;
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

export interface Store {
  findUser(openid: string): Promise<UserGameData | null>;
  saveUser(user: UserGameData): Promise<UserGameData>;
  getLeaderboard(mode: string): Promise<LeaderboardEntry[]>;
  addLeaderboardEntry(mode: string, entry: LeaderboardEntry): Promise<void>;
}
