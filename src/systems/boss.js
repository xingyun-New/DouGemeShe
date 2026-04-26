const bossMap = {
  4: {
    name: "青丘妖狐",
    desc: "妖狐在地图上徘徊，碰到你会扣分并让你后退。吃满15个豆即可通关！",
    hp: 99,
    speed: 1000,
    color: "#ff9f80",
    pattern: "wander",
    beanTarget: 15,
    scoreMultiplier: 0.6,
  },
  8: {
    name: "昆仑雪巨人",
    desc: "雪巨人不断召唤冰柱封路。在障碍封死前达到目标分数！用雷纹豆可以清除冰柱。",
    hp: 99,
    speed: 3000,
    color: "#bdefff",
    pattern: "spawnObstacles",
    spawnInterval: 3000,
    scoreMultiplier: 0.7,
  },
  12: {
    name: "东海龙王",
    desc: "龙王会追踪你！引诱它撞墙3次即可击败。撞墙时龙王会暂停移动2秒。",
    hp: 3,
    speed: 650,
    color: "#87d8ff",
    pattern: "chase",
    wallHitsNeeded: 3,
    scoreMultiplier: 0.8,
  },
};

export function createBossState(levelId) {
  if (!bossMap[levelId]) {
    return null;
  }
  const config = bossMap[levelId];
  return {
    ...config,
    levelId,
    x: 20,
    y: 6,
    lastMoveAt: 0,
    lastSpawnAt: 0,
    alive: true,
    wallHits: 0,
    stunnedUntil: 0,
    defeated: false,
  };
}

export function updateBoss(game, level, timestamp, cols, rows, addBurst) {
  if (!game.boss?.alive || !level || level.type !== "boss") {
    return;
  }

  const boss = game.boss;

  // Stunned state after wall hit
  if (boss.stunnedUntil > timestamp) {
    return;
  }

  if (boss.pattern === "wander") {
    // Level 4: Wander and chase snake slowly
    if (timestamp - boss.lastMoveAt < boss.speed) {
      return;
    }
    boss.lastMoveAt = timestamp;
    const head = game.snake[0];
    const dx = Math.sign(head.x - boss.x);
    const dy = Math.sign(head.y - boss.y);
    // 60% chance to move toward snake, 40% random
    const moveX = Math.random() < 0.6 ? dx : (Math.random() > 0.5 ? 1 : -1);
    const moveY = Math.random() < 0.6 ? dy : (Math.random() > 0.5 ? 1 : -1);
    const nx = boss.x + moveX;
    const ny = boss.y + moveY;
    if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1) {
      boss.x = nx;
      boss.y = ny;
    }
  } else if (boss.pattern === "spawnObstacles") {
    // Level 8: Periodically spawn ice obstacles
    if (timestamp - boss.lastSpawnAt >= boss.spawnInterval && game.obstacles.length < 50) {
      boss.lastSpawnAt = timestamp;
      // Spawn 2-3 ice blocks near the boss
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i += 1) {
        const ox = boss.x + Math.floor(Math.random() * 6) - 3;
        const oy = boss.y + Math.floor(Math.random() * 6) - 3;
        if (ox > 0 && ox < cols - 1 && oy > 0 && oy < rows - 1) {
          const occupied = game.obstacles.some((o) => o.x === ox && o.y === oy);
          const onSnake = game.snake.some((s) => s.x === ox && s.y === oy);
          if (!occupied && !onSnake) {
            game.obstacles.push({ x: ox, y: oy });
            addBurst?.(ox, oy, "#bdefff", 6, "ring");
          }
        }
      }
    }
  } else if (boss.pattern === "chase") {
    // Level 12: Chase snake head aggressively
    if (timestamp - boss.lastMoveAt < boss.speed) {
      return;
    }
    boss.lastMoveAt = timestamp;
    const head = game.snake[0];
    const dx = Math.sign(head.x - boss.x);
    const dy = Math.sign(head.y - boss.y);
    const nx = boss.x + dx;
    const ny = boss.y + dy;
    // Check wall collision
    if (nx <= 0 || nx >= cols - 1 || ny <= 0 || ny >= rows - 1) {
      boss.wallHits += 1;
      addBurst?.(boss.x, boss.y, "#ff4444", 20, "bolt");
      if (boss.wallHits >= boss.wallHitsNeeded) {
        boss.alive = false;
        boss.defeated = true;
        return;
      }
      // Stun for 2 seconds after wall hit
      boss.stunnedUntil = timestamp + 2000;
      // Bounce to center
      boss.x = Math.max(2, Math.min(cols - 3, Math.floor(cols / 2)));
      boss.y = Math.max(2, Math.min(rows - 3, Math.floor(rows / 2)));
      return;
    }
    boss.x = nx;
    boss.y = ny;
  }
}

export function isBossCollision(game) {
  if (!game.boss?.alive) {
    return false;
  }
  const head = game.snake[0];
  return head.x === game.boss.x && head.y === game.boss.y;
}
