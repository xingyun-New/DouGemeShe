declare const tt:
  | undefined
  | {
      login(options: { success: (res: { code: string }) => void; fail: (err: unknown) => void }): void;
      createRewardedVideoAd(options: { adUnitId: string }): {
        load(): Promise<void>;
        show(): Promise<void>;
        onClose(callback: (res: { isEnded: boolean }) => void): void;
        onError(callback: (err: unknown) => void): void;
      };
      shareAppMessage(options: { title: string; imageUrl?: string; query?: string }): void;
      setStorageSync(key: string, value: unknown): void;
      getStorageSync(key: string): unknown;
    };

export class DouyinPlatform {
  private readonly rewardedAdUnitId = "REPLACE_WITH_DOUYIN_REWARDED_AD_UNIT_ID";

  isAvailable(): boolean {
    return typeof tt !== "undefined";
  }

  login(): Promise<string> {
    if (!this.isAvailable()) {
      return Promise.resolve("dev-login-code");
    }

    return new Promise((resolve, reject) => {
      tt?.login({
        success: (res) => resolve(res.code),
        fail: reject,
      });
    });
  }

  showRewardedVideo(): Promise<boolean> {
    if (!this.isAvailable()) {
      return Promise.resolve(true);
    }

    return new Promise((resolve, reject) => {
      const ad = tt?.createRewardedVideoAd({ adUnitId: this.rewardedAdUnitId });
      if (!ad) {
        resolve(false);
        return;
      }
      ad.onClose((res) => resolve(Boolean(res?.isEnded)));
      ad.onError(reject);
      ad.load().then(() => ad.show()).catch(reject);
    });
  }

  share(title = "来挑战《山海一条蛇》"): void {
    if (!this.isAvailable()) {
      return;
    }
    tt?.shareAppMessage({ title });
  }

  setLocal<T>(key: string, value: T): void {
    if (this.isAvailable()) {
      tt?.setStorageSync(key, value);
      return;
    }
    localStorage.setItem(key, JSON.stringify(value));
  }

  getLocal<T>(key: string): T | null {
    if (this.isAvailable()) {
      return (tt?.getStorageSync(key) as T) ?? null;
    }
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }
}
