const comboState = { last: null, count: 0 };

export function applySnakePassive({ snake, foodId, game, save, clearNearestObstacle, addBurst }) {
  if (!snake?.ability) {
    return;
  }
  if (snake.ability === "spiritAffinity" && foodId === "spirit") {
    game.snakeSkillSpiritCounter = (game.snakeSkillSpiritCounter ?? 0) + 1;
    if (game.snakeSkillSpiritCounter % 5 === 0) {
      game.spiritEarned += 10;
    }
  } else if (snake.ability === "flameForce" && foodId === "gold") {
    game.score += 10;
  } else if (snake.ability === "thunderMark") {
    game.snakeSkillBeanCounter = (game.snakeSkillBeanCounter ?? 0) + 1;
    if (game.snakeSkillBeanCounter % 8 === 0) {
      clearNearestObstacle(game.snake[0], 12);
    }
  } else if (snake.ability === "shadowDevour" && foodId === "poison") {
    game.score += 65;
  } else if (snake.ability === "dragonMight") {
    game.score += Math.floor(game.score * 0.15);
  } else if (snake.ability === "iceBody" && foodId === "ice") {
    game.slowUntil += 2000;
  }
  if (addBurst && snake.ability === "dragonMight") {
    addBurst(game.snake[0].x, game.snake[0].y, "#f6c568", 8, "ring");
  }
  void save;
}

export function applyBeanCombo({ foodId, game, clearNearestObstacle }) {
  if (comboState.last === foodId) {
    comboState.count += 1;
  } else {
    comboState.last = foodId;
    comboState.count = 1;
  }
  const prev = game.lastFoodId;
  game.lastFoodId = foodId;
  if (prev === "ice" && foodId === "thunder") {
    for (let i = 0; i < 3; i += 1) {
      clearNearestObstacle(game.snake[0], 100);
    }
  }
  if (prev === "herb" && foodId === "core") {
    game.speedBoostUntil = Math.max(game.speedBoostUntil, performance.now() + 5000);
    game.score += 25;
  }
  if (prev === "poison" && foodId === "portal") {
    game.pendingPoisonFog = 3;
  }
}

export function applySpeedModifier(baseSpeed, snakeAbility) {
  if (snakeAbility === "iceBody") {
    return baseSpeed + 8;
  }
  return baseSpeed;
}

export function applyTimeLimitBonus(level, snakeAbility) {
  if (snakeAbility === "dragonMight") {
    return level.timeLimit + 10;
  }
  return level.timeLimit;
}
