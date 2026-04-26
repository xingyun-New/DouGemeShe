const DAY = 24 * 60 * 60 * 1000;

function toDateKey(ts = Date.now()) {
  return new Date(ts).toISOString().slice(0, 10);
}

export function processDailyLogin(save) {
  const today = toDateKey();
  const last = save.lastLoginDate || "";
  if (last === today) {
    return null;
  }
  const yesterday = toDateKey(Date.now() - DAY);
  save.loginStreak = last === yesterday ? (save.loginStreak ?? 0) + 1 : 1;
  save.lastLoginDate = today;
  const reward = 15 + Math.min(6, save.loginStreak - 1) * 10;
  save.spirit += reward;
  return { streak: save.loginStreak, reward };
}
