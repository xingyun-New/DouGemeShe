import { on } from "../core/events.js";

let audioCtx = null;
let muted = false;
let bgmTimer = null;
let bgmStep = 0;
const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0];

function ensureCtx() {
  if (!audioCtx) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function beep(freq = 440, duration = 0.1, type = "sine", gainValue = 0.04) {
  if (muted) {
    return;
  }
  ensureCtx();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = gainValue;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  osc.stop(audioCtx.currentTime + duration);
}

function playBgmTick() {
  const note = pentatonic[bgmStep % pentatonic.length];
  bgmStep += 1;
  beep(note, 0.22, "triangle", 0.012);
}

export function initAudio() {
  on("food:eaten", ({ foodId, combo = 0 }) => {
    const freqMap = { spirit: 520, gold: 620, herb: 680, core: 760, ice: 460, thunder: 820, poison: 240, portal: 560 };
    beep(freqMap[foodId] ?? 520, 0.08, "square", 0.03 + Math.min(combo * 0.001, 0.02));
  });
  on("run:fail", () => beep(180, 0.2, "sawtooth", 0.06));
  on("run:success", () => {
    beep(523, 0.1, "triangle", 0.05);
    setTimeout(() => beep(659, 0.1, "triangle", 0.05), 80);
    setTimeout(() => beep(784, 0.14, "triangle", 0.05), 160);
  });
  on("snake:levelup", () => beep(880, 0.15, "sine", 0.05));
  on("boss:spawn", () => beep(130, 0.28, "sawtooth", 0.06));
  on("scene:changed", () => {
    stopBgm();
    startBgm();
  });
  startBgm();
}

export function startBgm() {
  if (bgmTimer) {
    return;
  }
  bgmTimer = window.setInterval(playBgmTick, 360);
}

export function stopBgm() {
  if (!bgmTimer) {
    return;
  }
  window.clearInterval(bgmTimer);
  bgmTimer = null;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
