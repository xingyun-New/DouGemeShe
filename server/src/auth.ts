import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const jwtSecret = process.env.JWT_SECRET ?? "dev-secret";

export interface AuthRequest extends Request {
  openid?: string;
}

export function signToken(openid: string): string {
  return jwt.sign({ openid }, jwtSecret, { expiresIn: "30d" });
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!token) {
    res.status(401).json({ error: "missing_token" });
    return;
  }

  try {
    const payload = jwt.verify(token, jwtSecret) as { openid: string };
    req.openid = payload.openid;
    next();
  } catch {
    res.status(401).json({ error: "invalid_token" });
  }
}

export async function resolveDouyinOpenid(code: string): Promise<string> {
  if (!process.env.DOUYIN_APP_ID || !process.env.DOUYIN_APP_SECRET) {
    return `dev_${code || "anonymous"}`;
  }

  // TODO: AppID 到位后调用抖音 code2session 接口，换取 openid/session_key。
  // 这里先保留稳定接口，避免业务层依赖平台细节。
  return `todo_douyin_${code}`;
}
