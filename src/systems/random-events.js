export function maybeTriggerRandomEvent(game, spawnFood, showToast, addObstacle) {
  if (game.randomEventTriggered || Math.random() > 0.2) {
    return;
  }
  const roll = Math.random();
  game.randomEventTriggered = true;
  if (roll < 0.34) {
    game.score += 80;
    for (let i = 0; i < 3; i += 1) {
      spawnFood("gold");
    }
    showToast("灵兽祈福：额外金豆降临。");
    return;
  }
  if (roll < 0.67) {
    addObstacle?.(3);
    showToast("天降毒雾：地图毒障增加。");
    return;
  }
  game.safeGuideUntil = performance.now() + 2000;
  showToast("仙人指路：短暂显示安全引导。");
}
