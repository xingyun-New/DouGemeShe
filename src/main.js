import { emit } from "./core/events.js";
import { cell, storageKey } from "./core/constants.js";
import { scenes } from "./config/scenes.js";
import { snakes } from "./config/snakes.js";
import { beanTypes } from "./config/beans.js";
import { levels, getEndlessConfig, endlessDifficulties, defaultEndlessDifficulty } from "./config/levels.js";
import { tasks } from "./config/tasks.js";
import { initAudio, isMuted, toggleMute } from "./systems/audio.js";
import { applyBeanCombo, applySnakePassive, applySpeedModifier, applyTimeLimitBonus } from "./systems/skills.js";
import { createBossState, isBossCollision, updateBoss } from "./systems/boss.js";
import { processDailyLogin } from "./systems/daily-login.js";
import { achievements, checkAchievements } from "./systems/achievements.js";
import { maybeTriggerRandomEvent } from "./systems/random-events.js";
import { getOnboardingText, nextOnboardingStep } from "./ui/onboarding.js";

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const cols = canvas.width / cell;
const rows = canvas.height / cell;

const elements = {
  spiritTotal: document.querySelector("#spiritTotal"),
  bestScore: document.querySelector("#bestScore"),
  collectionProgress: document.querySelector("#collectionProgress"),
  levelModeButton: document.querySelector("#levelModeButton"),
  endlessModeButton: document.querySelector("#endlessModeButton"),
  levelList: document.querySelector("#levelList"),
  snakeList: document.querySelector("#snakeList"),
  sceneList: document.querySelector("#sceneList"),
  score: document.querySelector("#score"),
  combo: document.querySelector("#combo"),
  length: document.querySelector("#length"),
  timer: document.querySelector("#timer"),
  levelName: document.querySelector("#levelName"),
  sceneName: document.querySelector("#sceneName"),
  goalText: document.querySelector("#goalText"),
  startButton: document.querySelector("#startButton"),
  pauseButton: document.querySelector("#pauseButton"),
  reviveButton: document.querySelector("#reviveButton"),
  doubleButton: document.querySelector("#doubleButton"),
  drawButton: document.querySelector("#drawButton"),
  secretButton: document.querySelector("#secretButton"),
  taskList: document.querySelector("#taskList"),
  leaderboardList: document.querySelector("#leaderboardList"),
  toast: document.querySelector("#toast"),
  featureModal: document.querySelector("#featureModal"),
  featureModalContent: document.querySelector("#featureModalContent"),
  featureCloseButton: document.querySelector("#featureCloseButton"),
  settlementModal: document.querySelector("#settlementModal"),
  settlementKicker: document.querySelector("#settlementKicker"),
  settlementTitle: document.querySelector("#settlementTitle"),
  settlementStars: document.querySelector("#settlementStars"),
  settlementScore: document.querySelector("#settlementScore"),
  settlementBeans: document.querySelector("#settlementBeans"),
  settlementTime: document.querySelector("#settlementTime"),
  settlementReward: document.querySelector("#settlementReward"),
  settlementMessage: document.querySelector("#settlementMessage"),
  nextLevelButton: document.querySelector("#nextLevelButton"),
  retryButton: document.querySelector("#retryButton"),
  settlementDoubleButton: document.querySelector("#settlementDoubleButton"),
  adModal: document.querySelector("#adModal"),
  adTitle: document.querySelector("#adTitle"),
  adDescription: document.querySelector("#adDescription"),
  adCountdown: document.querySelector("#adCountdown"),
  completeAdButton: document.querySelector("#completeAdButton"),
  muteButton: document.querySelector("#muteButton"),
  dailyList: document.querySelector("#dailyList"),
  achievementList: document.querySelector("#achievementList"),
  onboardingTip: document.querySelector("#onboardingTip"),
  difficultyModal: document.querySelector("#difficultyModal"),
  difficultyOptions: document.querySelector("#difficultyOptions"),
  confirmDifficulty: document.querySelector("#confirmDifficulty"),
  lobbyView: document.querySelector("#lobbyView"),
  gameView: document.querySelector("#gameView"),
  ingameScore: document.querySelector("#ingameScore"),
  ingameTimer: document.querySelector("#ingameTimer"),
  ingameCombo: document.querySelector("#ingameCombo"),
  ingamePauseButton: document.querySelector("#ingamePauseButton"),
  startButtonInline: document.querySelector("#startButtonInline"),
  lobbySummary: document.querySelector("#lobbySummary"),
  lobbyPanelDepot: document.querySelector(".lobby-panel-depot"),
};

const save = loadSave();
let game = createGameState();
let lastFrame = 0;
let accumulator = 0;
let toastTimer = null;
let activeAd = null;
let lastSettlement = null;

initAudio();
const dailyReward = processDailyLogin(save);
if (dailyReward) {
  persist();
}

function block(x, y, length) {
  return Array.from({ length }, (_, index) => ({ x: x + index, y }));
}

function vblock(x, y, length) {
  return Array.from({ length }, (_, index) => ({ x, y: y + index }));
}

function ring(cx, cy, radius) {
  const cells = [];
  for (let x = cx - radius; x <= cx + radius; x += 1) {
    cells.push({ x, y: cy - radius }, { x, y: cy + radius });
  }
  for (let y = cy - radius + 1; y <= cy + radius - 1; y += 1) {
    cells.push({ x: cx - radius, y }, { x: cx + radius, y });
  }
  return cells;
}

function loadSave() {
  const fallback = {
    spirit: 0,
    bestScore: 0,
    gameMode: "level",
    selectedSnake: "green",
    selectedScene: "qingqiu",
    selectedLevel: 1,
    unlockedLevels: [1],
    completedLevels: [],
    levelStars: {},
    unlockedSnakes: ["green"],
    unlockedScenes: ["qingqiu"],
    snakeShards: { green: 0, fire: 0, ice: 0, thunder: 0, ghost: 0, dragon: 0 },
    snakeLevels: { green: 1, fire: 1, ice: 1, thunder: 1, ghost: 1, dragon: 1 },
    snakeXp: { green: 0, fire: 0, ice: 0, thunder: 0, ghost: 0, dragon: 0 },
    taskProgress: { rounds: 0, bestRunScore: 0, shardsToday: 0 },
    completedTasks: [],
    leaderboard: [],
    lastLoginDate: "",
    loginStreak: 0,
    achievementsUnlocked: [],
    onboardingCompleted: false,
    onboardingStep: 0,
    endlessDifficulty: "normal",
  };

  try {
    const rawV2 = localStorage.getItem(storageKey);
    const rawV1 = localStorage.getItem("shanhai-lingshe-save-v1");
    const parsed = JSON.parse(rawV2 || rawV1 || "{}");
    return normalizeSave({ ...fallback, ...parsed });
  } catch {
    return fallback;
  }
}

function normalizeSave(data) {
  data.unlockedLevels = Array.isArray(data.unlockedLevels) ? data.unlockedLevels : [1];
  data.completedLevels = Array.isArray(data.completedLevels) ? data.completedLevels : [];
  data.levelStars = data.levelStars && typeof data.levelStars === "object" ? data.levelStars : {};
  data.selectedLevel = levels.some((level) => level.id === Number(data.selectedLevel)) ? Number(data.selectedLevel) : 1;
  data.gameMode = data.gameMode === "endless" ? "endless" : "level";
  data.spirit = numberOrZero(data.spirit);
  data.bestScore = numberOrZero(data.bestScore);
  data.leaderboard = Array.isArray(data.leaderboard)
    ? data.leaderboard
        .map((entry) => ({ ...entry, score: numberOrZero(entry.score), beans: numberOrZero(entry.beans), elapsed: numberOrZero(entry.elapsed) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
    : [];
  data.loginStreak = numberOrZero(data.loginStreak);
  data.lastLoginDate = typeof data.lastLoginDate === "string" ? data.lastLoginDate : "";
  data.achievementsUnlocked = Array.isArray(data.achievementsUnlocked) ? data.achievementsUnlocked : [];
  data.onboardingCompleted = Boolean(data.onboardingCompleted);
  data.onboardingStep = numberOrZero(data.onboardingStep);
  data.endlessDifficulty = endlessDifficulties.some((d) => d.id === data.endlessDifficulty) ? data.endlessDifficulty : defaultEndlessDifficulty;
  if (!data.unlockedLevels.includes(1)) {
    data.unlockedLevels.push(1);
  }
  for (const snake of snakes) {
    data.snakeShards[snake.id] ??= 0;
    data.snakeLevels[snake.id] ??= 1;
    data.snakeXp[snake.id] ??= 0;
  }
  return data;
}

function persist() {
  localStorage.setItem(storageKey, JSON.stringify(save));
}

function createGameState() {
  return {
    status: "menu",
    mode: save?.gameMode ?? "level",
    snake: initialSnake(),
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: [],
    obstacles: [],
    particles: [],
    score: 0,
    combo: 0,
    beansEaten: 0,
    spiritEarned: 0,
    shardsEarned: 0,
    revived: false,
    doubled: false,
    speedBoostUntil: 0,
    slowUntil: 0,
    startTime: 0,
    elapsed: 0,
    result: null,
    scenePulse: 0,
    boss: null,
    randomEventTriggered: false,
    safeGuideUntil: 0,
    screenShakeUntil: 0,
  };
}

function initialSnake() {
  return [
    { x: 4, y: 10 },
    { x: 3, y: 10 },
    { x: 2, y: 10 },
  ];
}

function currentLevel() {
  const level = levels.find((item) => item.id === Number(save.selectedLevel)) ?? levels[0];
  if (save.selectedLevel !== level.id) {
    save.selectedLevel = level.id;
  }
  return level;
}

function isEndlessMode() {
  return save.gameMode === "endless";
}

function activeRunConfig() {
  return isEndlessMode() ? getEndlessConfig(save.endlessDifficulty) : currentLevel();
}

function selectedSnake() {
  return snakes.find((snake) => snake.id === save.selectedSnake) ?? snakes[0];
}

function selectedScene() {
  const config = activeRunConfig();
  return scenes.find((scene) => scene.id === config.sceneId) ?? scenes[0];
}

function showLobby() {
  document.body.classList.add("ui-transitioning", "to-lobby");
  document.body.classList.remove("to-game");
  document.body.classList.add("ui-lobby");
  document.body.classList.remove("ui-game");
  window.setTimeout(() => {
    document.body.classList.remove("ui-transitioning", "to-lobby");
  }, 280);
}

function showGame() {
  document.body.classList.add("ui-transitioning", "to-game");
  document.body.classList.remove("to-lobby");
  document.body.classList.add("ui-game");
  document.body.classList.remove("ui-lobby");
  window.setTimeout(() => {
    document.body.classList.remove("ui-transitioning", "to-game");
  }, 280);
}

function resetRun() {
  const config = activeRunConfig();
  if (!isEndlessMode() && !save.unlockedLevels.includes(config.id)) {
    showToast("该关卡尚未解锁，请先通关前置关卡。");
    return;
  }

  closeSettlement();
  closeDifficultyModal();
  showGame();
  game = createGameState();
  game.status = "playing";
  game.mode = save.gameMode;
  game.obstacles = generateRandomObstacles(config.obstacleCount);
  game.boss = createBossState(config.id);
  game.startTime = performance.now();
  for (let i = 0; i < 6; i += 1) {
    spawnFood();
  }
  elements.reviveButton.disabled = true;
  elements.doubleButton.disabled = true;
  elements.startButton.textContent = "重新开始";
  elements.pauseButton.textContent = "暂停";
  elements.ingamePauseButton.textContent = "暂停";
  showToast(isEndlessMode() ? `无限模式开始（${(endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1]).name}）：障碍 ${config.obstacleCount} 个。` : `第${config.id}关开始：${config.name}`);
  if (game.boss) {
    emit("boss:spawn", { levelId: config.id });
    showToast(`Boss: ${game.boss.name} — ${game.boss.desc}`);
  }
  if (!save.onboardingCompleted) {
    elements.onboardingTip.textContent = getOnboardingText(save.onboardingStep);
    elements.onboardingTip.classList.add("show");
  }
}

function step(timestamp) {
  if (!lastFrame) {
    lastFrame = timestamp;
  }

  const delta = timestamp - lastFrame;
  lastFrame = timestamp;
  accumulator += delta;

  if (game.status === "playing") {
    game.elapsed = Math.floor((timestamp - game.startTime) / 1000);
    const limit = applyTimeLimitBonus(currentLevel(), selectedSnake().ability);
    if (!isEndlessMode() && game.elapsed >= limit) {
      finishRun(false, "时间耗尽，修行失败。");
    }
    updateBoss(game, currentLevel(), timestamp, cols, rows, addBurst);
    maybeTriggerRandomEvent(
      game,
      (forcedId) => spawnFood(forcedId),
      showToast,
      (count) => {
        for (let i = 0; i < count; i += 1) {
          const p = randomSafeCell();
          game.obstacles.push(p);
        }
      }
    );
  }

  if (game.status === "playing" && accumulator >= currentMoveSpeed(timestamp)) {
    updateGame(timestamp);
    accumulator = 0;
  }

  updateParticles(delta);
  draw(timestamp);
  requestAnimationFrame(step);
}

function currentMoveSpeed(timestamp) {
  const config = activeRunConfig();
  const endlessBoost = isEndlessMode() ? Math.min(42, Math.floor(game.score / 320) * 5) : 0;
  let baseSpeed = Math.max(72, config.speed - endlessBoost);
  baseSpeed = applySpeedModifier(baseSpeed, selectedSnake().ability);
  if (game.slowUntil > timestamp) {
    return baseSpeed + 58;
  }
  if (game.speedBoostUntil > timestamp) {
    return Math.max(62, baseSpeed - 24);
  }
  return baseSpeed;
}

function updateGame(timestamp) {
  game.dir = game.nextDir;
  const head = game.snake[0];
  const next = { x: head.x + game.dir.x, y: head.y + game.dir.y };

  if (isOutOfBounds(next) || hitsSnake(next) || hitsObstacle(next)) {
    emit("run:fail", { reason: "collision" });
    finishRun(false, "撞到障碍或边界，修行失败。");
    return;
  }

  game.snake.unshift(next);
  const eatenIndex = game.food.findIndex((food) => food.x === next.x && food.y === next.y);

  if (eatenIndex >= 0) {
    const food = game.food[eatenIndex];
    game.food.splice(eatenIndex, 1);
    consumeFood(food, timestamp);
    spawnFood();
    checkLevelComplete();
  } else {
    game.snake.pop();
    game.combo = 0;
  }

  if (isBossCollision(game)) {
    game.screenShakeUntil = performance.now() + 300;
    addBurst(game.snake[0].x, game.snake[0].y, "#ff4444", 16, "smoke");
    const level = currentLevel();
    if (level.id === 4) {
      // 妖狐：扣分 + 短暂缩小
      game.score = Math.max(0, game.score - 30);
      shrinkSnake(1);
      showToast("被妖狐击中！扣30分。");
    } else if (level.id === 8) {
      // 雪巨人：冻结减速
      game.slowUntil = performance.now() + 3000;
      showToast("被雪巨人冻住了！减速3秒。");
    } else if (level.id === 12) {
      // 龙王：扣分
      game.score = Math.max(0, game.score - 40);
      showToast("被龙王击中！扣40分。快引诱它撞墙！");
    }
  }
}

function consumeFood(food, timestamp) {
  const type = beanTypes[food.id];
  const snake = selectedSnake();
  game.beansEaten += 1;
  applySnakePassive({
    snake,
    foodId: food.id,
    game,
    save,
    clearNearestObstacle: (source, range = 7) => clearNearestObstacle(source, range),
    addBurst,
  });
  applyBeanCombo({
    foodId: food.id,
    game,
    clearNearestObstacle: (source, range = 7) => clearNearestObstacle(source, range),
  });

  if (food.id === "poison") {
    game.score = Math.max(0, game.score + type.score);
    game.combo = 0;
    shrinkSnake(2);
    addBurst(food.x, food.y, type.color, 24, "smoke");
    showToast("误食毒瘴豆，扣分并缩短蛇身。");
    return;
  }

  game.combo += 1;
  const comboBonus = Math.min(40, game.combo * 3);
  game.score += type.score + comboBonus;
  game.spiritEarned += type.spirit;

  if (type.grow <= 0) {
    game.snake.pop();
  } else {
    for (let i = 1; i < type.grow; i += 1) {
      game.snake.push({ ...game.snake[game.snake.length - 1] });
    }
  }

  if (food.id === "herb") {
    game.speedBoostUntil = timestamp + 3600;
    addTailSpark(type.color, 8);
    showToast("仙草豆触发：短暂加速并额外成长。");
  }

  if (food.id === "ice") {
    game.slowUntil = timestamp + 4200;
    addTailSpark(type.color, 10);
    showToast("冰魄豆触发：移动减速，更容易控制。");
  }

  if (food.id === "core") {
    addBurst(food.x, food.y, "#f6c568", 34, "ring");
  }

  if (food.id === "thunder") {
    const thunderRange = snake.ability === "thunderMark" ? 12 : 7;
    const cleared = clearNearestObstacle(food, thunderRange);
    addBurst(food.x, food.y, type.color, 30, "bolt");
    showToast(cleared ? "雷纹豆劈碎了附近障碍。" : "雷纹豆爆发，高分入账。");
  }

  if (food.id === "portal") {
    addBurst(food.x, food.y, type.color, 34, "spiral");
    teleportSnakeToSafeCell();
    showToast("传送豆触发：灵蛇闪现到安全区域。");
  }

  addBurst(food.x, food.y, type.color, food.id === "gold" ? 20 : 14, food.id);
  emit("food:eaten", { foodId: food.id, combo: game.combo });
  if (game.pendingPoisonFog > 0) {
    game.pendingPoisonFog -= 1;
    const fog = randomSafeCell();
    game.obstacles.push(fog);
  }
}

function checkLevelComplete() {
  if (isEndlessMode()) {
    maybeAddEndlessObstacle();
    return;
  }
  const level = currentLevel();
  if (level.type === "boss" && game.boss) {
    if (game.boss.pattern === "wander" && game.beansEaten >= (game.boss.beanTarget ?? 15)) {
      finishRun(true, "妖狐已被击退，青丘通关！");
      return;
    }
    if (game.boss.pattern === "spawnObstacles" && game.score >= level.targetScore) {
      finishRun(true, "雪巨人败退，昆仑封印解除！");
      return;
    }
    if (game.boss.pattern === "chase" && game.boss.defeated) {
      finishRun(true, "龙王被击退，东海龙宫通关！");
      return;
    }
    return;
  }
  if (level.type === "survival" && game.elapsed >= 60) {
    finishRun(true, "生存挑战完成。");
    return;
  }
  if (level.type === "escort" && game.beansEaten >= level.targetBeans && game.score >= level.targetScore) {
    finishRun(true, "护送成功，灵兽安全到达！");
    return;
  }
  if (level.type === "maze" && game.beansEaten >= level.targetBeans && game.score >= level.targetScore) {
    finishRun(true, "迷宫探索完成！");
    return;
  }
  if (game.beansEaten >= level.targetBeans && game.score >= level.targetScore) {
    finishRun(true, "通关成功，下一关已开启。");
  }
}

function finishRun(success, message) {
  if (game.status === "ended") {
    return;
  }

  if (isEndlessMode()) {
    finishEndlessRun(message);
    return;
  }

  const level = currentLevel();
  game.status = "ended";
  game.result = success ? "success" : "fail";
  const elapsed = Math.max(1, game.elapsed || Math.floor((performance.now() - game.startTime) / 1000));
  const stars = success ? calculateStars(level, elapsed) : 0;
  const rewardSpirit = success ? level.rewards.spirit + stars * 10 : Math.floor(game.spiritEarned * 0.35);
  const rewardShard = success ? level.rewards.shards : 0;
  const rewardSnake = level.rewards.shardSnake;

  save.spirit += rewardSpirit;
  save.bestScore = Math.max(save.bestScore, game.score);
  save.taskProgress.rounds += 1;
  save.taskProgress.bestRunScore = Math.max(save.taskProgress.bestRunScore, game.score);
  addSnakeXp(save.selectedSnake, Math.floor(game.score / 20) + rewardSpirit);

  if (success) {
    emit("run:success", { levelId: level.id });
    save.completedLevels = unique([...save.completedLevels, level.id]);
    save.levelStars[level.id] = Math.max(save.levelStars[level.id] ?? 0, stars);
    unlockLevel(level.id + 1);
    grantShard(rewardSnake, rewardShard, false);
  }
  if (!success) {
    emit("run:fail", { levelId: level.id });
  }

  completeTasks();
  checkAchievements({ game, save }, showToast);
  lastSettlement = { success, levelId: level.id, stars, rewardSpirit, rewardSnake, rewardShard, doubled: false, message };
  persist();
  showLobby();
  renderAll();
  showSettlement(lastSettlement, elapsed);
  elements.reviveButton.disabled = success || game.revived;
  elements.doubleButton.disabled = !success || game.doubled;
}

function finishEndlessRun(message) {
  game.status = "ended";
  game.result = "endless";
  const elapsed = Math.max(1, game.elapsed || Math.floor((performance.now() - game.startTime) / 1000));
  const config = activeRunConfig();
  const multiplier = config.scoreMultiplier ?? 1;
  const finalScore = Math.floor(game.score * multiplier);
  const rewardSpirit = Math.floor(finalScore / 35) + Math.floor(game.spiritEarned * 0.25);
  const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];

  save.spirit += rewardSpirit;
  save.bestScore = Math.max(save.bestScore, finalScore);
  save.taskProgress.rounds += 1;
  save.taskProgress.bestRunScore = Math.max(save.taskProgress.bestRunScore, finalScore);
  addSnakeXp(save.selectedSnake, Math.floor(finalScore / 18) + rewardSpirit);
  game.score = finalScore;
  recordLeaderboard(elapsed);
  completeTasks();
  checkAchievements({ game, save }, showToast);

  const multText = multiplier > 1 ? `（${diff.name} ${multiplier}x加成）` : "";
  lastSettlement = {
    mode: "endless",
    success: true,
    levelId: "endless",
    stars: 0,
    rewardSpirit,
    rewardSnake: null,
    rewardShard: 0,
    doubled: false,
    message: `${message}${multText} 已记录无限模式排行榜。`,
  };
  persist();
  showLobby();
  renderAll();
  showSettlement(lastSettlement, elapsed);
  elements.reviveButton.disabled = true;
  elements.doubleButton.disabled = game.doubled;
}

function recordLeaderboard(elapsed) {
  if (game.score <= 0) {
    return;
  }
  const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];
  const entry = {
    score: game.score,
    beans: game.beansEaten,
    elapsed,
    snake: selectedSnake().name,
    difficulty: diff.name,
    date: new Date().toLocaleDateString("zh-CN"),
  };
  save.leaderboard = [...save.leaderboard, entry].sort((a, b) => b.score - a.score).slice(0, 10);
}

function maybeAddEndlessObstacle() {
  if (game.beansEaten < 12 || game.beansEaten % 6 !== 0 || game.obstacles.length >= 42) {
    return;
  }
  const pos = randomSafeCell();
  if (!game.food.some((food) => food.x === pos.x && food.y === pos.y)) {
    game.obstacles.push(pos);
    addBurst(pos.x, pos.y, "#f6c568", 14, "ring");
  }
}

function calculateStars(level, elapsed) {
  let stars = 1;
  if (game.score >= level.targetScore) {
    stars = 2;
  }
  if (elapsed <= Math.floor(level.timeLimit * 0.75) && !game.revived && game.score >= level.targetScore) {
    stars = 3;
  }
  return stars;
}

function unlockLevel(levelId) {
  if (levels.some((level) => level.id === levelId) && !save.unlockedLevels.includes(levelId)) {
    save.unlockedLevels.push(levelId);
  }
}

function addSnakeXp(snakeId, xp) {
  save.snakeXp[snakeId] = (save.snakeXp[snakeId] ?? 0) + xp;
  const required = (save.snakeLevels[snakeId] ?? 1) * 130;
  if (save.snakeXp[snakeId] >= required) {
    save.snakeXp[snakeId] -= required;
    save.snakeLevels[snakeId] = (save.snakeLevels[snakeId] ?? 1) + 1;
    emit("snake:levelup", { snakeId, level: save.snakeLevels[snakeId] });
    showToast(`${snakes.find((snake) => snake.id === snakeId)?.name ?? "灵蛇"}提升到${save.snakeLevels[snakeId]}阶。`);
  }
}

function spawnFood(forcedId = null) {
  const config = activeRunConfig();
  const pool = config.beanPool;
  const typeId = forcedId || weightedBean(pool);
  const type = beanTypes[typeId];
  let pos = randomSafeCell();
  let guard = 0;
  while (game.food.some((food) => food.x === pos.x && food.y === pos.y) && guard < 100) {
    pos = randomSafeCell();
    guard += 1;
  }
  game.food.push({ ...type, ...pos, phase: Math.random() * Math.PI * 2 });
}

function weightedBean(pool) {
  const baseWeights = {
    spirit: 30,
    gold: 18,
    herb: 16,
    core: 12,
    ice: 15,
    thunder: 12,
    poison: 10,
    portal: 10,
  };
  const weightedItems = pool.map((id) => [id, baseWeights[id] ?? 10]);
  const total = weightedItems.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  for (const [id, weight] of weightedItems) {
    roll -= weight;
    if (roll <= 0) {
      return id;
    }
  }
  return pool[0];
}

function randomSafeCell() {
  let pos = randomCell();
  let guard = 0;
  while ((hitsSnake(pos) || hitsObstacle(pos) || isNearStart(pos)) && guard < 300) {
    pos = randomCell();
    guard += 1;
  }
  return pos;
}

function generateRandomObstacles(count) {
  const obstacles = [];
  let guard = 0;
  while (obstacles.length < count && guard < count * 80) {
    const pos = randomObstacleCell();
    const duplicated = obstacles.some((obstacle) => obstacle.x === pos.x && obstacle.y === pos.y);
    const occupiedBySnake = game.snake.some((part) => part.x === pos.x && part.y === pos.y);
    if (!duplicated && !occupiedBySnake && !isNearStart(pos)) {
      obstacles.push(pos);
    }
    guard += 1;
  }
  return obstacles;
}

function randomObstacleCell() {
  return {
    x: 3 + Math.floor(Math.random() * (cols - 6)),
    y: 2 + Math.floor(Math.random() * (rows - 4)),
  };
}

function randomCell() {
  return {
    x: Math.floor(Math.random() * cols),
    y: Math.floor(Math.random() * rows),
  };
}

function isNearStart(pos) {
  return pos.x < 5 && pos.y > 7 && pos.y < 13;
}

function isOutOfBounds(pos) {
  return pos.x < 0 || pos.x >= cols || pos.y < 0 || pos.y >= rows;
}

function hitsSnake(pos) {
  return game.snake.some((part) => part.x === pos.x && part.y === pos.y);
}

function hitsObstacle(pos) {
  return game.obstacles.some((obstacle) => obstacle.x === pos.x && obstacle.y === pos.y);
}

function shrinkSnake(count) {
  for (let i = 0; i < count && game.snake.length > 3; i += 1) {
    game.snake.pop();
  }
}

function clearNearestObstacle(source, maxDistance = 7) {
  if (game.obstacles.length === 0) {
    return false;
  }

  let bestIndex = -1;
  let bestDistance = Number.POSITIVE_INFINITY;
  game.obstacles.forEach((obstacle, index) => {
    const distance = Math.abs(obstacle.x - source.x) + Math.abs(obstacle.y - source.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });

  if (bestIndex >= 0 && bestDistance <= maxDistance) {
    const [removed] = game.obstacles.splice(bestIndex, 1);
    addBurst(removed.x, removed.y, "#fff06a", 22, "bolt");
    return true;
  }
  return false;
}

function teleportSnakeToSafeCell() {
  const target = randomSafeCell();
  const oldHead = game.snake[0];
  const dx = target.x - oldHead.x;
  const dy = target.y - oldHead.y;
  game.snake = game.snake.map((part) => ({ x: clamp(part.x + dx, 0, cols - 1), y: clamp(part.y + dy, 0, rows - 1) }));
  addBurst(target.x, target.y, "#5fc7ff", 28, "spiral");
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function addBurst(x, y, color, count, shape = "dot") {
  for (let i = 0; i < count; i += 1) {
    game.particles.push({
      x: x * cell + cell / 2,
      y: y * cell + cell / 2,
      vx: (Math.random() - 0.5) * 3.8,
      vy: (Math.random() - 0.5) * 3.8,
      life: 560 + Math.random() * 420,
      age: 0,
      color,
      size: 2 + Math.random() * 4,
      shape,
    });
  }
}

function addTailSpark(color, count) {
  const tail = game.snake[game.snake.length - 1];
  addBurst(tail.x, tail.y, color, count, "smoke");
}

function updateParticles(delta) {
  game.scenePulse += delta * 0.001;
  game.particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.shape === "smoke" ? -0.006 : 0.012;
    particle.age += delta;
  });
  game.particles = game.particles.filter((particle) => particle.age < particle.life);
}

function draw(timestamp) {
  const scene = selectedScene();
  if (game.screenShakeUntil > timestamp) {
    ctx.save();
    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  }
  drawScene(scene, timestamp);
  drawGrid();
  drawObstacles(scene, timestamp);
  drawBoss();
  drawFood(timestamp);
  drawSnake(timestamp);
  drawParticles();
  drawHudOnCanvas();
  drawOverlay();
  syncRunStats();
  if (game.screenShakeUntil > timestamp) {
    ctx.restore();
  }
}

function drawBoss() {
  if (!game.boss) {
    return;
  }
  const boss = game.boss;
  const x = boss.x * cell + cell / 2;
  const y = boss.y * cell + cell / 2;

  ctx.save();

  if (boss.alive) {
    // Pulsing glow
    const pulse = Math.sin(performance.now() * 0.004) * 4 + 16;
    ctx.fillStyle = boss.color;
    ctx.shadowColor = boss.color;
    ctx.shadowBlur = pulse;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    // Inner circle
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 11px Microsoft YaHei";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const label = boss.pattern === "wander" ? "狐" : boss.pattern === "spawnObstacles" ? "巨" : "龙";
    ctx.fillText(label, x, y);

    // Boss name above
    ctx.fillStyle = boss.color;
    ctx.font = "700 12px Microsoft YaHei";
    ctx.fillText(boss.name, x, y - 22);
  }

  // Draw Boss progress bar at bottom of canvas
  if (boss.alive) {
    const barW = 220;
    const barH = 18;
    const barX = (canvas.width - barW) / 2;
    const barY = canvas.height - 40;
    let progress = 0;
    let statusText = "";

    if (boss.pattern === "wander") {
      const target = boss.beanTarget ?? 15;
      progress = Math.min(1, game.beansEaten / target);
      statusText = `${boss.name} — 吃豆 ${game.beansEaten}/${target}`;
    } else if (boss.pattern === "spawnObstacles") {
      const level = currentLevel();
      progress = Math.min(1, game.score / level.targetScore);
      statusText = `${boss.name} — 分数 ${game.score}/${level.targetScore}`;
    } else if (boss.pattern === "chase") {
      progress = boss.wallHits / boss.wallHitsNeeded;
      statusText = `${boss.name} — 撞墙 ${boss.wallHits}/${boss.wallHitsNeeded}`;
    }

    // Background
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath();
    ctx.roundRect(barX - 10, barY - 8, barW + 20, barH + 24, 10);
    ctx.fill();

    // Bar background
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 8);
    ctx.fill();

    // Bar fill
    ctx.fillStyle = boss.color;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * progress, barH, 8);
    ctx.fill();

    // Text
    ctx.fillStyle = "#fff1c9";
    ctx.font = "700 11px Microsoft YaHei";
    ctx.textAlign = "center";
    ctx.fillText(statusText, canvas.width / 2, barY - 14);
  } else if (boss.defeated) {
    ctx.fillStyle = "#ffd700";
    ctx.shadowColor = "#ffd700";
    ctx.shadowBlur = 20;
    ctx.font = "800 28px Microsoft YaHei";
    ctx.textAlign = "center";
    ctx.fillText("Boss击败！", canvas.width / 2, canvas.height - 50);
  }

  ctx.restore();
}

function drawScene(scene, timestamp) {
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, scene.colors[0]);
  gradient.addColorStop(0.5, scene.colors[1]);
  gradient.addColorStop(1, scene.colors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawMoon(scene.accent);

  if (scene.kind === "bamboo") {
    drawBamboo(timestamp);
  } else if (scene.kind === "snow") {
    drawSnow(timestamp);
  } else {
    drawSea(timestamp);
  }
}

function drawMoon(color) {
  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.shadowColor = color;
  ctx.shadowBlur = 32;
  ctx.fillStyle = "rgba(255, 240, 188, 0.86)";
  ctx.beginPath();
  ctx.arc(760, 86, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBamboo(timestamp) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "#d2ffc7";
  ctx.lineWidth = 5;
  for (let i = 0; i < 12; i += 1) {
    const x = 20 + i * 78;
    const sway = Math.sin(timestamp * 0.001 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x, canvas.height);
    ctx.quadraticCurveTo(x + sway, 320, x + sway * 2, 110);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnow(timestamp) {
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  for (let i = 0; i < 80; i += 1) {
    const x = (i * 71 + timestamp * 0.018) % canvas.width;
    const y = (i * 47 + timestamp * 0.04) % canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSea(timestamp) {
  ctx.save();
  for (let i = 0; i < 9; i += 1) {
    const y = 130 + i * 46 + Math.sin(timestamp * 0.001 + i) * 8;
    ctx.strokeStyle = `rgba(177, 255, 247, ${0.1 + i * 0.012})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 30) {
      const waveY = y + Math.sin(x * 0.02 + timestamp * 0.002 + i) * 8;
      if (x === 0) {
        ctx.moveTo(x, waveY);
      } else {
        ctx.lineTo(x, waveY);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 245, 210, 0.045)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += cell) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawObstacles(scene, timestamp) {
  for (const obstacle of game.obstacles) {
    const x = obstacle.x * cell;
    const y = obstacle.y * cell;
    const cx = x + cell / 2;
    const cy = y + cell / 2;
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = scene.accent;
    if (scene.kind === "bamboo") {
      ctx.fillStyle = "#6e6254";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#41502f";
      ctx.fillRect(x + 11, y + 5, 8, 20);
    } else if (scene.kind === "snow") {
      ctx.fillStyle = "rgba(210, 248, 255, 0.88)";
      ctx.beginPath();
      ctx.moveTo(cx, y + 3);
      ctx.lineTo(x + 25, y + 25);
      ctx.lineTo(x + 6, y + 25);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ff8d82";
      ctx.beginPath();
      ctx.moveTo(cx, y + 4 + Math.sin(timestamp * 0.003 + obstacle.x) * 2);
      ctx.lineTo(x + 24, y + 26);
      ctx.lineTo(x + 15, y + 18);
      ctx.lineTo(x + 7, y + 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFood(timestamp) {
  for (const food of game.food) {
    const cx = food.x * cell + cell / 2;
    const cy = food.y * cell + cell / 2;
    const pulse = Math.sin(timestamp * 0.006 + food.phase) * 2;
    ctx.save();
    ctx.shadowColor = food.color;
    ctx.shadowBlur = food.id === "poison" ? 26 : 18;
    ctx.fillStyle = food.color;

    if (food.id === "portal") {
      ctx.lineWidth = 4;
      ctx.strokeStyle = food.color;
      ctx.beginPath();
      ctx.arc(cx, cy, food.radius + 4 + pulse, timestamp * 0.006, timestamp * 0.006 + Math.PI * 1.55);
      ctx.stroke();
    } else if (food.id === "thunder") {
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 13);
      ctx.lineTo(cx + 5, cy - 2);
      ctx.lineTo(cx - 2, cy);
      ctx.lineTo(cx + 6, cy + 13);
      ctx.lineTo(cx - 7, cy + 1);
      ctx.lineTo(cx, cy - 1);
      ctx.closePath();
      ctx.fill();
    } else if (food.id === "ice") {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx, cy + 13);
      ctx.lineTo(cx - 12, cy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, food.radius + pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = food.id === "poison" ? "#f3dcff" : "#25150d";
    ctx.font = "700 11px Microsoft YaHei";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(food.symbol, cx, cy + 0.5);
    ctx.restore();
  }
}

function drawSnake(timestamp) {
  const snake = selectedSnake();
  const level = save.snakeLevels[snake.id] ?? 1;

  drawSnakeTrail(snake);
  ctx.save();
  for (let i = game.snake.length - 1; i >= 0; i -= 1) {
    const part = game.snake[i];
    const cx = part.x * cell + cell / 2;
    const cy = part.y * cell + cell / 2;
    const scale = i === 0 ? 1.1 : Math.max(0.58, 1 - i * 0.014);
    const radius = (cell * 0.42 + Math.min(level, 8) * 0.45) * scale;

    ctx.globalAlpha = Math.max(0.42, 1 - i * 0.014);
    ctx.shadowColor = snake.aura;
    ctx.shadowBlur = i === 0 ? 30 : 14;
    ctx.fillStyle = i === 0 ? snake.head : snake.body;

    if (i === 0) {
      drawSnakeHead(cx, cy, radius, snake, timestamp);
    } else {
      drawSnakeBodySegment(cx, cy, radius, snake, i, timestamp);
    }
  }
  ctx.restore();
}

function drawSnakeTrail(snake) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = snake.trail;
  for (let i = 2; i < game.snake.length; i += 2) {
    const part = game.snake[i];
    ctx.beginPath();
    ctx.arc(part.x * cell + cell / 2, part.y * cell + cell / 2, Math.max(5, 14 - i * 0.25), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSnakeHead(cx, cy, radius, snake, timestamp) {
  const angle = Math.atan2(game.dir.y, game.dir.x);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  if (snake.style === "fire") {
    ctx.beginPath();
    ctx.moveTo(radius + 5, 0);
    ctx.quadraticCurveTo(2, -radius - 4, -radius, -radius * 0.45);
    ctx.quadraticCurveTo(-radius * 0.4, 0, -radius, radius * 0.45);
    ctx.quadraticCurveTo(2, radius + 4, radius + 5, 0);
    ctx.fill();
    ctx.fillStyle = snake.aura;
    ctx.beginPath();
    ctx.moveTo(-6, -radius - 2);
    ctx.lineTo(2, -radius - 14);
    ctx.lineTo(8, -radius + 1);
    ctx.fill();
  } else if (snake.style === "ice") {
    ctx.beginPath();
    ctx.moveTo(radius + 3, 0);
    ctx.lineTo(5, -radius);
    ctx.lineTo(-radius, -radius * 0.5);
    ctx.lineTo(-radius * 0.72, radius * 0.65);
    ctx.lineTo(6, radius);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (snake.style === "dragon") {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius + 4, radius * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff2b9";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(9, -radius - 12);
    ctx.moveTo(0, radius);
    ctx.lineTo(9, radius + 12);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius + 3, radius * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSnakeEyesLocal(radius);
  ctx.restore();
}

function drawSnakeBodySegment(cx, cy, radius, snake, index, timestamp) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = snake.body;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.52;
  ctx.strokeStyle = snake.style === "fire" ? "#ffd08d" : snake.style === "ice" ? "#ffffff" : snake.style === "ghost" ? "#f0d6ff" : "#eaffd8";
  ctx.lineWidth = 2;
  if (snake.style === "ice") {
    ctx.beginPath();
    ctx.moveTo(0, -radius + 3);
    ctx.lineTo(radius - 3, 0);
    ctx.lineTo(0, radius - 3);
    ctx.lineTo(-radius + 3, 0);
    ctx.closePath();
    ctx.stroke();
  } else if (snake.style === "fire") {
    ctx.beginPath();
    ctx.moveTo(-radius + 2, Math.sin(timestamp * 0.006 + index) * 5);
    ctx.quadraticCurveTo(0, -radius * 0.65, radius - 2, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnakeEyesLocal(radius) {
  ctx.fillStyle = "#20120c";
  ctx.beginPath();
  ctx.arc(radius * 0.35, -radius * 0.32, 2.6, 0, Math.PI * 2);
  ctx.arc(radius * 0.35, radius * 0.32, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawParticles() {
  for (const particle of game.particles) {
    const alpha = 1 - particle.age / particle.life;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.strokeStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 12;
    if (particle.shape === "bolt") {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(particle.x - particle.size, particle.y - particle.size);
      ctx.lineTo(particle.x + particle.size, particle.y + particle.size);
      ctx.stroke();
    } else if (particle.shape === "ring" || particle.shape === "spiral") {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size + particle.age * 0.02, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawHudOnCanvas() {
  if (document.body.classList.contains("ui-lobby")) {
    return;
  }
  const level = currentLevel();
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
  ctx.fillRect(16, 16, 300, 90);
  ctx.fillStyle = "#fff1c9";
  ctx.font = "700 18px Microsoft YaHei";
  if (isEndlessMode()) {
    const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];
    ctx.fillText(`无限 · ${diff.name}`, 30, 44);
    ctx.font = "14px Microsoft YaHei";
    ctx.fillText(`分数 ${game.score}  连击 ${game.combo}`, 30, 68);
    ctx.fillText(`用时 ${game.elapsed}s  障碍 ${activeRunConfig().obstacleCount}`, 30, 88);
  } else {
    ctx.fillText(`第${level.id}关 ${level.name}`, 30, 44);
    ctx.font = "14px Microsoft YaHei";
    const left = Math.max(0, level.timeLimit - game.elapsed);
    ctx.fillText(`吃豆 ${game.beansEaten}/${level.targetBeans}  分数 ${game.score}/${level.targetScore}`, 30, 68);
    ctx.fillText(`倒计时 ${left}s  连击 ${game.combo}`, 30, 88);
  }
  ctx.restore();
}

function drawOverlay() {
  if (document.body.classList.contains("ui-lobby")) {
    return;
  }
  if (game.status === "playing") {
    return;
  }

  ctx.save();
  ctx.fillStyle = "rgba(10, 8, 14, 0.48)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff0bd";
  ctx.font = "700 42px Microsoft YaHei";
  const title = game.status === "ended" ? (game.result === "success" ? "通关成功" : game.result === "endless" ? "无限结算" : "修行失败") : game.status === "paused" ? "已暂停" : "山海灵蛇";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 28);
  ctx.font = "20px Microsoft YaHei";
  const hint = game.status === "ended" ? "查看结算或重玩本关" : "方向键 / WASD / 触屏按钮控制灵蛇";
  ctx.fillText(hint, canvas.width / 2, canvas.height / 2 + 15);
  ctx.restore();
}

function setDirection(dir) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const next = directions[dir];
  if (!next) {
    return;
  }
  if (next.x + game.dir.x === 0 && next.y + game.dir.y === 0) {
    return;
  }
  game.nextDir = next;
}

function renderAll() {
  renderStats();
  renderModeSwitch();
  renderLevelList();
  renderSnakeList();
  renderSceneList();
  renderTasks();
  renderDaily();
  renderAchievements();
  renderLeaderboard();
  syncRunStats();
  elements.muteButton.textContent = `静音：${isMuted() ? "开" : "关"}`;
  if (elements.lobbySummary) {
    const snake = selectedSnake();
    const level = currentLevel();
    const modeText = isEndlessMode() ? "无限模式" : `第${level.id}关`;
    elements.lobbySummary.textContent = `${modeText} · ${snake.name} · ${sceneNameById(selectedScene().id)}`;
  }
  elements.ingamePauseButton.textContent = game.status === "paused" ? "继续" : "暂停";
  if (save.onboardingCompleted) {
    elements.onboardingTip.classList.remove("show");
  }
}

function renderStats() {
  elements.spiritTotal.textContent = save.spirit;
  elements.bestScore.textContent = save.bestScore;
  elements.collectionProgress.textContent = `${save.unlockedSnakes.length}/${snakes.length}`;
}

function renderModeSwitch() {
  elements.levelModeButton.classList.toggle("active", !isEndlessMode());
  elements.endlessModeButton.classList.toggle("active", isEndlessMode());
  elements.levelList.closest(".panel-card").hidden = isEndlessMode();
  if (isEndlessMode()) {
    const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];
    elements.endlessModeButton.textContent = `无限 · ${diff.name}`;
  } else {
    elements.endlessModeButton.textContent = "无限";
  }
}

function renderLevelList() {
  elements.levelList.innerHTML = "";
  levels.forEach((level) => {
    const unlocked = save.unlockedLevels.includes(level.id);
    const card = document.createElement("button");
    card.className = `select-card level-card ${save.selectedLevel === level.id ? "active" : ""} ${unlocked ? "" : "locked"}`;
    const stars = save.levelStars[level.id] ?? 0;
    card.innerHTML = `<strong>第${level.id}关 ${level.name}</strong><span>${sceneNameById(level.sceneId)} · 随机障碍 ${level.obstacleCount} 个</span><span>目标 ${level.targetBeans}豆 / ${level.targetScore}分</span><span class="stars-mini">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`;
    card.addEventListener("click", () => {
      if (!unlocked) {
        showToast("先通关前一关，才能解锁这里。");
        return;
      }
      save.selectedLevel = level.id;
      save.selectedScene = level.sceneId;
      emit("scene:changed", { sceneId: level.sceneId });
      persist();
      renderAll();
      draw(performance.now());
    });
    elements.levelList.appendChild(card);
  });
}

function renderLeaderboard() {
  elements.leaderboardList.innerHTML = "";
  if (save.leaderboard.length === 0) {
    const empty = document.createElement("li");
    empty.innerHTML = `<span class="rank">--</span><span>暂无无限模式记录</span><span class="score-value">0</span>`;
    elements.leaderboardList.appendChild(empty);
    return;
  }

  save.leaderboard.forEach((entry, index) => {
    const item = document.createElement("li");
    const diffText = entry.difficulty ? ` · ${entry.difficulty}` : "";
    item.innerHTML = `<span class="rank">#${index + 1}</span><span>${entry.snake}${diffText} · ${entry.beans}豆 · ${entry.elapsed}s</span><span class="score-value">${entry.score}</span>`;
    elements.leaderboardList.appendChild(item);
  });
}

function renderSnakeList() {
  elements.snakeList.innerHTML = "";
  snakes.forEach((snake) => {
    const unlocked = save.unlockedSnakes.includes(snake.id);
    const card = document.createElement("button");
    card.className = `select-card ${save.selectedSnake === snake.id ? "active" : ""} ${unlocked ? "" : "locked"}`;
    const level = save.snakeLevels[snake.id] ?? 1;
    const shardText = unlocked ? `${level}阶灵蛇` : `${save.snakeShards[snake.id] ?? 0}/${snake.shardsRequired} 碎片`;
    card.innerHTML = `<strong>${snake.name}</strong><span>${snake.desc}</span><span>${shardText}</span>`;
    card.addEventListener("click", () => {
      if (!unlocked) {
        showToast(`${snake.name}尚未解锁，可通过关卡奖励或广告抽碎片获得。`);
        return;
      }
      save.selectedSnake = snake.id;
      persist();
      renderAll();
    });
    elements.snakeList.appendChild(card);
  });
}

function renderSceneList() {
  elements.sceneList.innerHTML = "";
  scenes.forEach((scene) => {
    const related = levels.filter((level) => level.sceneId === scene.id);
    const unlockedCount = related.filter((level) => save.unlockedLevels.includes(level.id)).length;
    const card = document.createElement("button");
    card.className = `select-card ${selectedScene().id === scene.id ? "active" : ""}`;
    card.innerHTML = `<strong>${scene.name}</strong><span>${scene.desc}</span><span>已开启 ${unlockedCount}/${related.length} 关</span>`;
    card.addEventListener("click", () => {
      const firstUnlocked = related.find((level) => save.unlockedLevels.includes(level.id));
      if (!firstUnlocked) {
        showToast("该秘境关卡尚未开启。");
        return;
      }
      save.selectedLevel = firstUnlocked.id;
      save.selectedScene = scene.id;
      emit("scene:changed", { sceneId: scene.id });
      persist();
      renderAll();
    });
    elements.sceneList.appendChild(card);
  });
}

function renderTasks() {
  elements.taskList.innerHTML = "";
  tasks.forEach((task) => {
    const value = save.taskProgress[task.field] ?? 0;
    const done = save.completedTasks.includes(task.id);
    const item = document.createElement("li");
    item.className = done ? "done" : "";
    item.textContent = `${task.text}：${Math.min(value, task.target)}/${task.target}${done ? "，已领奖" : ""}`;
    elements.taskList.appendChild(item);
  });
}

function renderDaily() {
  if (!elements.dailyList) {
    return;
  }
  elements.dailyList.innerHTML = "";
  const li = document.createElement("li");
  li.textContent = `连续签到：${save.loginStreak ?? 0}天`;
  li.className = "done";
  elements.dailyList.appendChild(li);
}

function renderAchievements() {
  if (!elements.achievementList) {
    return;
  }
  elements.achievementList.innerHTML = "";
  achievements.forEach((item) => {
    const li = document.createElement("li");
    const done = (save.achievementsUnlocked ?? []).includes(item.id);
    li.className = done ? "done" : "";
    li.textContent = `${item.text}${done ? "（已完成）" : ""}`;
    elements.achievementList.appendChild(li);
  });
}

function completeTasks() {
  for (const task of tasks) {
    const value = save.taskProgress[task.field] ?? 0;
    if (value >= task.target && !save.completedTasks.includes(task.id)) {
      save.completedTasks.push(task.id);
      save.spirit += 25;
      showToast(`完成任务：${task.text}，奖励25灵气。`);
    }
  }
}

function syncRunStats() {
  const level = currentLevel();
  game.score = numberOrZero(game.score);
  game.beansEaten = numberOrZero(game.beansEaten);
  elements.score.textContent = game.score;
  elements.combo.textContent = game.combo;
  elements.length.textContent = game.snake.length;
  elements.ingameScore.textContent = game.score;
  elements.ingameCombo.textContent = game.combo;
  if (isEndlessMode()) {
    const config = activeRunConfig();
    const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];
    elements.timer.textContent = `${game.elapsed}s`;
    elements.ingameTimer.textContent = `${game.elapsed}s`;
    elements.levelName.textContent = `无限 · ${diff.name}`;
    elements.sceneName.textContent = "青丘竹林";
    elements.goalText.textContent = `障碍 ${config.obstacleCount}个 · ${diff.desc} 当前 ${game.score} 分`;
  } else {
    const left = Math.max(0, level.timeLimit - game.elapsed);
    elements.timer.textContent = `${left}s`;
    elements.ingameTimer.textContent = `${left}s`;
    elements.levelName.textContent = `第${level.id}关 ${level.name}`;
    elements.sceneName.textContent = sceneNameById(level.sceneId);
    elements.goalText.textContent = `目标：吃豆 ${game.beansEaten}/${level.targetBeans}，分数 ${game.score}/${level.targetScore}`;
  }
}

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function sceneNameById(sceneId) {
  return scenes.find((scene) => scene.id === sceneId)?.name ?? "未知秘境";
}

function grantRandomShard(count) {
  const candidates = snakes.filter((snake) => snake.id !== "green" && !save.unlockedSnakes.includes(snake.id));
  const target = candidates[Math.floor(Math.random() * candidates.length)] ?? snakes[1];
  grantShard(target.id, count, true);
  persist();
  renderAll();
}

function grantShard(snakeId, count, showMessage = true) {
  if (!snakeId || count <= 0) {
    return;
  }
  const target = snakes.find((snake) => snake.id === snakeId);
  if (!target) {
    return;
  }
  save.snakeShards[target.id] = (save.snakeShards[target.id] ?? 0) + count;
  save.taskProgress.shardsToday += count;

  if (!save.unlockedSnakes.includes(target.id) && save.snakeShards[target.id] >= target.shardsRequired) {
    save.unlockedSnakes.push(target.id);
    if (showMessage) {
      showToast(`${target.name}已收录图鉴。`);
    }
  } else if (showMessage) {
    showToast(`获得${target.name}碎片 x${count}。`);
  }
}

function showSettlement(settlement, elapsed) {
  const isEndless = settlement.mode === "endless";
  const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty) ?? endlessDifficulties[1];
  const level = isEndless ? getEndlessConfig(save.endlessDifficulty) : levels.find((item) => item.id === settlement.levelId) ?? currentLevel();
  elements.settlementKicker.textContent = isEndless ? "无限排行" : settlement.success ? "通关结算" : "修行失败";
  elements.settlementTitle.textContent = isEndless ? `无限模式 · ${diff.name}` : settlement.success ? `第${level.id}关 ${level.name} 通关` : `第${level.id}关 ${level.name} 失败`;
  elements.settlementStars.textContent = isEndless ? "∞" : `${"★".repeat(settlement.stars)}${"☆".repeat(3 - settlement.stars)}`;
  elements.settlementScore.textContent = game.score;
  elements.settlementBeans.textContent = isEndless ? `${game.beansEaten}` : `${game.beansEaten}/${level.targetBeans}`;
  elements.settlementTime.textContent = `${elapsed}秒`;
  elements.settlementReward.textContent = `${settlement.rewardSpirit}灵气${settlement.rewardShard ? `，${snakeName(settlement.rewardSnake)}碎片 x${settlement.rewardShard}` : ""}`;
  elements.settlementMessage.textContent = settlement.message;
  elements.nextLevelButton.disabled = isEndless || !settlement.success || level.id >= levels.length;
  elements.settlementDoubleButton.disabled = !settlement.success || settlement.doubled;
  elements.settlementModal.classList.add("show");
  elements.settlementModal.setAttribute("aria-hidden", "false");
}

function closeSettlement() {
  elements.settlementModal.classList.remove("show");
  elements.settlementModal.setAttribute("aria-hidden", "true");
}

function snakeName(snakeId) {
  return snakes.find((snake) => snake.id === snakeId)?.name ?? "灵蛇";
}

function showAd({ title, description, reward }) {
  activeAd = reward;
  elements.adTitle.textContent = title;
  elements.adDescription.textContent = description;
  elements.adCountdown.textContent = "3";
  elements.completeAdButton.disabled = true;
  elements.adModal.classList.add("show");
  elements.adModal.setAttribute("aria-hidden", "false");

  let count = 3;
  const timer = setInterval(() => {
    count -= 1;
    elements.adCountdown.textContent = String(count);
    if (count <= 0) {
      clearInterval(timer);
      elements.completeAdButton.disabled = false;
      elements.completeAdButton.textContent = "完成观看，领取奖励";
    }
  }, 800);
}

function closeAd() {
  elements.adModal.classList.remove("show");
  elements.adModal.setAttribute("aria-hidden", "true");
  elements.completeAdButton.textContent = "完成观看";
  activeAd = null;
}

function reviveFromAd() {
  if (game.status !== "ended" || game.revived || game.result === "success") {
    return;
  }
  closeSettlement();
  const head = randomSafeCell();
  game.snake = [head, { x: Math.max(0, head.x - 1), y: head.y }, { x: Math.max(0, head.x - 2), y: head.y }];
  game.dir = { x: 1, y: 0 };
  game.nextDir = { x: 1, y: 0 };
  game.revived = true;
  game.status = "playing";
  game.startTime = performance.now() - game.elapsed * 1000;
  elements.reviveButton.disabled = true;
  showToast("广告复活成功，继续挑战本关。");
}

function doubleRewardFromAd() {
  if (!lastSettlement || !lastSettlement.success || lastSettlement.doubled) {
    return;
  }
  save.spirit += lastSettlement.rewardSpirit;
  lastSettlement.doubled = true;
  game.doubled = true;
  elements.doubleButton.disabled = true;
  elements.settlementDoubleButton.disabled = true;
  elements.settlementReward.textContent = `${lastSettlement.rewardSpirit * 2}灵气${lastSettlement.rewardShard ? `，${snakeName(lastSettlement.rewardSnake)}碎片 x${lastSettlement.rewardShard}` : ""}`;
  persist();
  renderAll();
  showToast(`双倍结算成功，额外获得${lastSettlement.rewardSpirit}灵气。`);
}

function unlockSecretSceneFromAd() {
  unlockLevel(9);
  save.selectedLevel = 9;
  save.selectedScene = "dragonsea";
  save.spirit += 30;
  persist();
  renderAll();
  showToast("东海龙宫体验关已开启，并获得30灵气。");
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}

function unique(items) {
  return [...new Set(items)];
}

function openFeaturePanel(panelName) {
  const panel = document.querySelector(`[data-panel="${panelName}"]`);
  if (!panel) {
    return;
  }
  const current = elements.featureModalContent.firstElementChild;
  if (current && elements.lobbyPanelDepot) {
    elements.lobbyPanelDepot.appendChild(current);
  }
  elements.featureModalContent.replaceChildren(panel);
  panel.hidden = false;
  elements.featureModal.classList.add("show");
  elements.featureModal.setAttribute("aria-hidden", "false");
}

function closeFeaturePanel() {
  const current = elements.featureModalContent.firstElementChild;
  if (current && elements.lobbyPanelDepot) {
    elements.lobbyPanelDepot.appendChild(current);
  }
  elements.featureModal.classList.remove("show");
  elements.featureModal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-open-panel]").forEach((button) => {
  button.addEventListener("click", () => openFeaturePanel(button.dataset.openPanel));
});

elements.featureCloseButton.addEventListener("click", closeFeaturePanel);

elements.featureModal.addEventListener("click", (event) => {
  if (event.target === elements.featureModal) {
    closeFeaturePanel();
  }
});

elements.levelModeButton.addEventListener("click", () => {
  save.gameMode = "level";
  persist();
  closeSettlement();
  renderAll();
  showToast("已切换到闯关模式。");
});

elements.endlessModeButton.addEventListener("click", () => {
  if (isEndlessMode()) {
    showDifficultyModal();
    return;
  }
  save.gameMode = "endless";
  const config = getEndlessConfig(save.endlessDifficulty);
  save.selectedScene = config.sceneId;
  emit("scene:changed", { sceneId: config.sceneId });
  persist();
  closeSettlement();
  showDifficultyModal();
});

function showDifficultyModal() {
  elements.difficultyOptions.querySelectorAll(".diff-option").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.diff === save.endlessDifficulty);
  });
  elements.difficultyModal.classList.add("show");
  elements.difficultyModal.setAttribute("aria-hidden", "false");
}

function closeDifficultyModal() {
  elements.difficultyModal.classList.remove("show");
  elements.difficultyModal.setAttribute("aria-hidden", "true");
}

elements.difficultyOptions.querySelectorAll(".diff-option").forEach((opt) => {
  opt.addEventListener("click", () => {
    const diff = opt.dataset.diff;
    if (!endlessDifficulties.some((d) => d.id === diff)) {
      return;
    }
    save.endlessDifficulty = diff;
    elements.difficultyOptions.querySelectorAll(".diff-option").forEach((o) => {
      o.classList.toggle("active", o.dataset.diff === diff);
    });
  });
});

elements.confirmDifficulty.addEventListener("click", () => {
  const config = getEndlessConfig(save.endlessDifficulty);
  save.selectedScene = config.sceneId;
  emit("scene:changed", { sceneId: config.sceneId });
  persist();
  closeDifficultyModal();
  renderAll();
  const diff = endlessDifficulties.find((d) => d.id === save.endlessDifficulty);
  showToast(`难度已选：${diff?.name ?? save.endlessDifficulty}，障碍 ${config.obstacleCount} 个。`);
});

elements.startButton.addEventListener("click", resetRun);
elements.startButtonInline?.addEventListener("click", resetRun);
elements.startButton.addEventListener("click", () => {
  if (!save.onboardingCompleted) {
    nextOnboardingStep(save);
    persist();
    if (!save.onboardingCompleted) {
      elements.onboardingTip.textContent = getOnboardingText(save.onboardingStep);
    } else {
      elements.onboardingTip.classList.remove("show");
    }
  }
});

function togglePauseState() {
  if (game.status === "playing") {
    game.status = "paused";
    elements.pauseButton.textContent = "继续";
    elements.ingamePauseButton.textContent = "继续";
  } else if (game.status === "paused") {
    game.status = "playing";
    elements.pauseButton.textContent = "暂停";
    elements.ingamePauseButton.textContent = "暂停";
  }
}

elements.pauseButton.addEventListener("click", togglePauseState);
elements.ingamePauseButton.addEventListener("click", togglePauseState);

elements.muteButton?.addEventListener("click", () => {
  toggleMute();
  elements.muteButton.textContent = `静音：${isMuted() ? "开" : "关"}`;
});

elements.reviveButton.addEventListener("click", () => {
  showAd({
    title: "看广告复活",
    description: "模拟复活激励视频，本关限一次。",
    reward: reviveFromAd,
  });
});

elements.doubleButton.addEventListener("click", () => {
  showAd({
    title: "看广告双倍通关奖励",
    description: "通关奖励灵气翻倍，帮助更快解锁皮肤。",
    reward: doubleRewardFromAd,
  });
});

elements.settlementDoubleButton.addEventListener("click", () => {
  showAd({
    title: "看广告双倍通关奖励",
    description: "结算奖励翻倍，本次通关限一次。",
    reward: doubleRewardFromAd,
  });
});

elements.drawButton.addEventListener("click", () => {
  showAd({
    title: "看广告抽灵蛇碎片",
    description: "完成后随机获得1-2枚灵蛇碎片。",
    reward: () => grantRandomShard(Math.random() > 0.72 ? 2 : 1),
  });
});

elements.secretButton.addEventListener("click", () => {
  showAd({
    title: "看广告进入限时秘境",
    description: "直接开启东海龙宫体验关，并额外获得灵气奖励。",
    reward: unlockSecretSceneFromAd,
  });
});

elements.nextLevelButton.addEventListener("click", () => {
  const nextId = Math.min(levels.length, currentLevel().id + 1);
  if (save.unlockedLevels.includes(nextId)) {
    save.selectedLevel = nextId;
    save.selectedScene = levels.find((level) => level.id === nextId)?.sceneId ?? save.selectedScene;
    persist();
    renderAll();
    resetRun();
  }
});

elements.retryButton.addEventListener("click", resetRun);

elements.completeAdButton.addEventListener("click", () => {
  if (typeof activeAd === "function") {
    activeAd();
  }
  closeAd();
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => setDirection(button.dataset.dir));
});

window.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right",
  };
  if (keyMap[event.key]) {
    event.preventDefault();
    setDirection(keyMap[event.key]);
  }
});

let touchStart = null;
canvas.addEventListener("pointerdown", (event) => {
  touchStart = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  if (!touchStart) {
    return;
  }
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
    return;
  }
  setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  touchStart = null;
});

showLobby();
renderAll();
if (dailyReward) {
  showToast(`签到成功：连续${dailyReward.streak}天，获得${dailyReward.reward}灵气。`);
}
if (!save.onboardingCompleted) {
  elements.onboardingTip.textContent = getOnboardingText(save.onboardingStep);
  elements.onboardingTip.classList.add("show");
}
requestAnimationFrame(step);
