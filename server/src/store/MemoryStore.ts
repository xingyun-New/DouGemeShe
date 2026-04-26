import { LeaderboardEntry, Store, UserGameData } from "../types.js";

export class MemoryStore implements Store {
  private readonly users = new Map<string, UserGameData>();
  private readonly leaderboards = new Map<string, LeaderboardEntry[]>();

  async findUser(openid: string): Promise<UserGameData | null> {
    return this.users.get(openid) ?? null;
  }

  async saveUser(user: UserGameData): Promise<UserGameData> {
    const next = { ...user, updatedAt: new Date().toISOString() };
    this.users.set(user.openid, next);
    return next;
  }

  async getLeaderboard(mode: string): Promise<LeaderboardEntry[]> {
    return [...(this.leaderboards.get(mode) ?? [])].sort((a, b) => b.score - a.score).slice(0, 100);
  }

  async addLeaderboardEntry(mode: string, entry: LeaderboardEntry): Promise<void> {
    const current = this.leaderboards.get(mode) ?? [];
    current.push(entry);
    this.leaderboards.set(mode, current.sort((a, b) => b.score - a.score).slice(0, 100));
  }
}
