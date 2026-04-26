const steps = [
  "欢迎来到山海灵蛇，先点击“开始”进入第一局。",
  "用方向键、WASD 或滑动控制灵蛇移动。",
  "优先吃灵气豆和金币豆，快速提升分数。",
  "避开障碍与边界，合理利用冰豆和传送豆。",
  "完成目标后通关，解锁新关卡与灵蛇。",
];

export function getOnboardingText(stepIndex) {
  return steps[Math.min(stepIndex, steps.length - 1)];
}

export function nextOnboardingStep(save) {
  save.onboardingStep = (save.onboardingStep ?? 0) + 1;
  if (save.onboardingStep >= steps.length) {
    save.onboardingCompleted = true;
  }
}
