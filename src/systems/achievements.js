export const achievements = [
  { id: "firstClear", text: "初入山海：首次通关", reward: 40, check: (ctx) => ctx.save.completedLevels.length >= 1 },
  { id: "snakeCollector", text: "灵蛇图鉴：解锁3种灵蛇", reward: 60, check: (ctx) => ctx.save.unlockedSnakes.length >= 3 },
  { id: "bean100", text: "百豆不倒：单局吃100豆", reward: 90, check: (ctx) => (ctx.game.beansEaten ?? 0) >= 100 },
  { id: "combo15", text: "连击达人：连击达到15", reward: 50, check: (ctx) => (ctx.game.combo ?? 0) >= 15 },
  { id: "fullStars", text: "完美通关：全关三星", reward: 150, check: (ctx) => Object.values(ctx.save.levelStars ?? {}).filter((s) => s >= 3).length >= 12 },
];

export function checkAchievements(ctx, showToast) {
  if (!Array.isArray(ctx.save.achievementsUnlocked)) {
    ctx.save.achievementsUnlocked = [];
  }
  achievements.forEach((ach) => {
    if (!ctx.save.achievementsUnlocked.includes(ach.id) && ach.check(ctx)) {
      ctx.save.achievementsUnlocked.push(ach.id);
      ctx.save.spirit += ach.reward;
      showToast?.(`达成成就：${ach.text}，奖励${ach.reward}灵气。`);
    }
  });
}
