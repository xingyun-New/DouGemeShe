import cors from "cors";
import express from "express";
import { requireAuth, resolveDouyinOpenid, signToken, AuthRequest } from "./auth.js";
import { createDefaultUser } from "./defaultUser.js";
import { Store, SettlementPayload, UserGameData } from "./types.js";

export function createApp(store: Store): express.Express {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "128kb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, name: "shanhai-yitiaoshe-server" });
  });

  app.post("/api/auth/douyin-login", async (req, res) => {
    const code = String(req.body?.code ?? "");
    const openid = await resolveDouyinOpenid(code);
    const user = (await store.findUser(openid)) ?? (await store.saveUser(createDefaultUser(openid)));
    res.json({ token: signToken(openid), user });
  });

  app.get("/api/me", requireAuth, async (req: AuthRequest, res) => {
    const user = await requireUser(store, req.openid);
    res.json(user);
  });

  app.post("/api/me/progress", requireAuth, async (req: AuthRequest, res) => {
    const user = await requireUser(store, req.openid);
    const next = await store.saveUser({ ...user, ...sanitizeProgress(req.body) });
    res.json(next);
  });

  app.post("/api/settlements", requireAuth, async (req: AuthRequest, res) => {
    const user = await requireUser(store, req.openid);
    const settlement = sanitizeSettlement(req.body);
    const next = applySettlement(user, settlement);

    if (settlement.mode === "endless" && settlement.score > 0) {
      await store.addLeaderboardEntry("endless", {
        openid: user.openid,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        score: settlement.score,
        beans: settlement.beans,
        elapsed: settlement.elapsed,
        snakeId: settlement.snakeId,
        createdAt: new Date().toISOString(),
      });
    }

    res.json(await store.saveUser(next));
  });

  app.post("/api/ad-rewards/claim", requireAuth, async (req: AuthRequest, res) => {
    const user = await requireUser(store, req.openid);
    const rewardType = String(req.body?.rewardType ?? "unknown");
    const todayKey = `${new Date().toISOString().slice(0, 10)}:${rewardType}`;
    const claimed = user.adRewardClaims[todayKey] ?? 0;
    if (claimed >= 10) {
      res.status(429).json({ error: "daily_ad_reward_limit" });
      return;
    }

    const next: UserGameData = {
      ...user,
      spirit: user.spirit + rewardSpirit(rewardType),
      adRewardClaims: { ...user.adRewardClaims, [todayKey]: claimed + 1 },
    };
    res.json(await store.saveUser(next));
  });

  app.get("/api/leaderboard", async (req, res) => {
    const mode = String(req.query.mode ?? "endless");
    res.json(await store.getLeaderboard(mode));
  });

  return app;
}

async function requireUser(store: Store, openid?: string): Promise<UserGameData> {
  if (!openid) {
    throw new Error("missing_openid");
  }
  return (await store.findUser(openid)) ?? (await store.saveUser(createDefaultUser(openid)));
}

function sanitizeProgress(input: Partial<UserGameData>): Partial<UserGameData> {
  return {
    spirit: finite(input.spirit),
    bestScore: finite(input.bestScore),
    selectedSnake: input.selectedSnake,
    selectedLevel: finite(input.selectedLevel),
    unlockedLevels: Array.isArray(input.unlockedLevels) ? input.unlockedLevels.map(finite) : undefined,
    completedLevels: Array.isArray(input.completedLevels) ? input.completedLevels.map(finite) : undefined,
    levelStars: input.levelStars,
    unlockedSnakes: input.unlockedSnakes,
    snakeShards: input.snakeShards,
    snakeLevels: input.snakeLevels,
  };
}

function sanitizeSettlement(input: Partial<SettlementPayload>): SettlementPayload {
  return {
    mode: input.mode === "endless" ? "endless" : "level",
    levelId: finite(input.levelId),
    success: Boolean(input.success),
    score: finite(input.score),
    beans: finite(input.beans),
    elapsed: finite(input.elapsed),
    revived: Boolean(input.revived),
    snakeId: input.snakeId ?? "green",
  };
}

function applySettlement(user: UserGameData, settlement: SettlementPayload): UserGameData {
  const bestScore = Math.max(user.bestScore, settlement.score);
  const spirit = user.spirit + Math.max(0, Math.floor(settlement.score / 35));
  const completedLevels = new Set(user.completedLevels);
  const unlockedLevels = new Set(user.unlockedLevels);
  const levelStars = { ...user.levelStars };

  if (settlement.mode === "level" && settlement.success && settlement.levelId) {
    completedLevels.add(settlement.levelId);
    unlockedLevels.add(settlement.levelId + 1);
    levelStars[settlement.levelId] = Math.max(levelStars[settlement.levelId] ?? 0, settlement.revived ? 2 : 3);
  }

  return {
    ...user,
    bestScore,
    spirit,
    completedLevels: [...completedLevels].sort((a, b) => a - b),
    unlockedLevels: [...unlockedLevels].filter((id) => id >= 1 && id <= 12).sort((a, b) => a - b),
    levelStars,
  };
}

function rewardSpirit(rewardType: string): number {
  const table: Record<string, number> = {
    revive: 0,
    double_settlement: 50,
    draw_shard: 20,
    unlock_secret: 30,
  };
  return table[rewardType] ?? 10;
}

function finite(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
