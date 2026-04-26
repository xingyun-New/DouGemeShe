import { UserGameData } from "./types.js";

export function createDefaultUser(openid: string): UserGameData {
  const now = new Date().toISOString();
  return {
    openid,
    nickname: "山海玩家",
    avatarUrl: "",
    spirit: 0,
    bestScore: 0,
    selectedSnake: "green",
    selectedLevel: 1,
    unlockedLevels: [1],
    completedLevels: [],
    levelStars: {},
    unlockedSnakes: ["green"],
    snakeShards: { green: 0, fire: 0, ice: 0, thunder: 0, ghost: 0, dragon: 0 },
    snakeLevels: { green: 1, fire: 1, ice: 1, thunder: 1, ghost: 1, dragon: 1 },
    adRewardClaims: {},
    updatedAt: now,
  };
}
