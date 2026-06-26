import {
  MAX_HP, NUM_PHASES,
  PHASE2_HP_RATIO, PHASE3_HP_RATIO,
  PHASE_ATTACK_COOLDOWNS, PHASE_BOMB_COOLDOWNS,
  BOSS_DISPLAY_WIDTH, BOSS_DISPLAY_HEIGHT,
  SHOT_SPEED
} from './bossConstants.js';
import { spawnSkyWreckerShot, spawnSkyWreckerBomb } from '../../projectiles/index.js';
import { bgMusic, challengeMeSfx, muhahahaSfx } from '../../sound.js';
import * as stateModule from '../../state.js';

// How long (ms) to hold the firing/bomb sprite before returning to idle
const ATTACK_HOLD_MS = 420;
const BOMB_HOLD_MS   = 480;

function spawnEyeShot(state) {
  const speed = SHOT_SPEED[state.phase] || SHOT_SPEED[1];
  // Eye is roughly center-left of the 160×160 sprite
  const eyeX = state.x + BOSS_DISPLAY_WIDTH  * 0.30;
  const eyeY = state.y + BOSS_DISPLAY_HEIGHT  * 0.42;
  spawnSkyWreckerShot(eyeX, eyeY, speed);
}

function spawnFallingBomb(state) {
  const bombX = state.x + BOSS_DISPLAY_WIDTH  * 0.50;
  const bombY = state.y + BOSS_DISPLAY_HEIGHT * 0.90;
  spawnSkyWreckerBomb(bombX, bombY);
}

export function updateBossAI(now, state) {
  if (!state.active) return;

  // --- Eye-shot attack in progress ---
  if (state.sprite === 'firing') {
    if (!state.attackAnimationStartTime) {
      state.attackAnimationStartTime = now;
      state.hasSpawnedProjectile = false;
    }
    const elapsed = now - state.attackAnimationStartTime;
    if (elapsed >= 180 && !state.hasSpawnedProjectile) {
      spawnEyeShot(state);
      state.hasSpawnedProjectile = true;
    }
    if (elapsed >= ATTACK_HOLD_MS) {
      state.sprite = state.phase === NUM_PHASES ? 'hit' : 'idle';
      state.attackAnimationStartTime = null;
      state.hasSpawnedProjectile = false;
      state.lastAttackTime = now;
    }
    return;
  }

  // --- Bomb-drop attack in progress ---
  if (state.sprite === 'bomb') {
    if (!state.bombAnimationStartTime) {
      state.bombAnimationStartTime = now;
      state.hasSpawnedBomb = false;
    }
    const elapsed = now - state.bombAnimationStartTime;
    if (elapsed >= 200 && !state.hasSpawnedBomb) {
      spawnFallingBomb(state);
      state.hasSpawnedBomb = true;
    }
    if (elapsed >= BOMB_HOLD_MS) {
      state.sprite = state.phase === NUM_PHASES ? 'hit' : 'idle';
      state.bombAnimationStartTime = null;
      state.hasSpawnedBomb = false;
      state.lastBombTime = now;
    }
    return;
  }

  // --- Trigger eye-shot when cooldown expires ---
  const shotCooldown = PHASE_ATTACK_COOLDOWNS[state.phase] || PHASE_ATTACK_COOLDOWNS[1];
  if (now - (state.lastAttackTime || 0) >= shotCooldown) {
    state.sprite = 'firing';
    return;
  }

  // --- Trigger bomb drop in phase 2+ when its own cooldown expires ---
  if (state.phase >= 2) {
    const bombCooldown = PHASE_BOMB_COOLDOWNS[state.phase] || PHASE_BOMB_COOLDOWNS[2];
    if (now - (state.lastBombTime || 0) >= bombCooldown) {
      state.sprite = 'bomb';
    }
  }
}

export function updatePhaseLogic(state) {
  const ratio = state.hp / MAX_HP;
  let newPhase;
  if (ratio <= PHASE3_HP_RATIO) {
    newPhase = 3;
  } else if (ratio <= PHASE2_HP_RATIO) {
    newPhase = 2;
  } else {
    newPhase = 1;
  }
  if (newPhase === state.phase) return;

  const pause = 1000;
  state.sprite = 'hit';
  state.invulnerable = true;
  bgMusic.pause();
  setTimeout(() => {
    if (state.sprite === 'hit') state.sprite = newPhase === NUM_PHASES ? 'hit' : 'idle';
    bgMusic.play();
  }, pause);
  setTimeout(() => {
    state.invulnerable = false;
    state.invulnFadeIn = true;
    state.invulnFadeInStart = performance.now();
    // Reset hover baseline so it re-anchors at current position after the pause
    state.hasCapturedBaseY = false;
    state.lastBombTime = performance.now();
  }, pause);

  state.phase = newPhase;
  state.attackCooldown = PHASE_ATTACK_COOLDOWNS[newPhase] || state.attackCooldown;

  if (newPhase === 2) {
    challengeMeSfx.currentTime = 0;
    challengeMeSfx.play();
    bgMusic.playbackRate = 1.25;
  } else if (newPhase === NUM_PHASES) {
    muhahahaSfx.currentTime = 0;
    muhahahaSfx.play();
    bgMusic.playbackRate = 1.6;
    stateModule.setScreenShake(true);
    stateModule.setScreenShakeStartTime(performance.now());
  }
}
