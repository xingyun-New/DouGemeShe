import { UserGameData } from "../core/GameTypes";
import { DouyinPlatform } from "../platform/DouyinPlatform";
import { ApiClient } from "./ApiClient";

const LOCAL_CACHE_KEY = "shanhai-yitiaoshe-user-cache";

export class SaveService {
  private token = "";

  constructor(
    private readonly platform: DouyinPlatform,
    private readonly api: ApiClient,
  ) {}

  async bootstrap(): Promise<UserGameData> {
    const cached = this.platform.getLocal<UserGameData>(LOCAL_CACHE_KEY);
    try {
      const code = await this.platform.login();
      const result = await this.api.login(code);
      this.token = result.token;
      this.platform.setLocal(LOCAL_CACHE_KEY, result.user);
      return result.user;
    } catch (error) {
      if (cached) {
        return cached;
      }
      throw error;
    }
  }

  async saveProgress(data: Partial<UserGameData>): Promise<UserGameData> {
    const user = await this.api.saveProgress(this.token, data);
    this.platform.setLocal(LOCAL_CACHE_KEY, user);
    return user;
  }

  async claimAdReward(rewardType: string, context: Record<string, unknown>): Promise<UserGameData> {
    const user = await this.api.claimAdReward(this.token, rewardType, context);
    this.platform.setLocal(LOCAL_CACHE_KEY, user);
    return user;
  }

  getToken(): string {
    return this.token;
  }
}
