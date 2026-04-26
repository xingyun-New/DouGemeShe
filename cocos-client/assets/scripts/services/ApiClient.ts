import { LeaderboardEntry, SettlementPayload, UserGameData } from "../core/GameTypes";

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  async login(code: string): Promise<{ token: string; user: UserGameData }> {
    return this.post("/auth/douyin-login", { code });
  }

  async getMe(token: string): Promise<UserGameData> {
    return this.get("/me", token);
  }

  async saveProgress(token: string, data: Partial<UserGameData>): Promise<UserGameData> {
    return this.post("/me/progress", data, token);
  }

  async submitSettlement(token: string, payload: SettlementPayload): Promise<UserGameData> {
    return this.post("/settlements", payload, token);
  }

  async claimAdReward(token: string, rewardType: string, context: Record<string, unknown>): Promise<UserGameData> {
    return this.post("/ad-rewards/claim", { rewardType, context }, token);
  }

  async getLeaderboard(mode = "endless"): Promise<LeaderboardEntry[]> {
    return this.get(`/leaderboard?mode=${encodeURIComponent(mode)}`);
  }

  private async get<T>(path: string, token?: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: this.headers(token),
    });
    return this.parse<T>(response);
  }

  private async post<T>(path: string, body: unknown, token?: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.headers(token),
      body: JSON.stringify(body),
    });
    return this.parse<T>(response);
  }

  private headers(token?: string): HeadersInit {
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async parse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      throw new Error(`API ${response.status}: ${await response.text()}`);
    }
    return response.json() as Promise<T>;
  }
}
