import {
  MAX_HP, NUM_PHASES, PHASE_ATTACK_COOLDOWNS,
  PHASE1_MOVE_AMPLITUDE, PHASE1_MOVE_PERIOD,
  PHASE1_JUMP_HEIGHT, PHASE1_JUMP_PERIOD,
  BOSS_WIDTH, BOSS_HEIGHT
} from './bossConstants.js';
import { setCarpshitsDuringBoss, getCurrentLevelKey } from '../../state.js';
import { projectiles, spawnRugfatherCarpet } from '../../projectiles/index.js';
import { PILOT_SPRITES } from './bossSprites.js';
import { bgMusic, muhahahaSfx, challengeMeSfx } from '../../sound.js';
import { carpshits, lowerCarpshits, NUM_CARPSHITS, NUM_LOWER_CARPSHITS } from '../../enemies/carpshits.js';
import levels from '../index.js';
import * as stateModule from '../../state.js';

const PROJECTILE_SPEED = 6;
const ATTACK_FRAMES = PILOT_SPRITES.attack.frameSequence.length;
const FRAME_DURATION = PILOT_SPRITES.attack.frameDuration;
const ATTACK_ANIM_DURATION = ATTACK_FRAMES * FRAME_DURATION;

function basicAttack(now, state) {
  if (state.sprite === 'attack') {
    if (state.attackAnimationStartTime == null) {
      state.attackAnimationStartTime = now;
      state.hasSpawnedProjectile = false;
    }
    const elapsed = now - state.attackAnimationStartTime;
    const frameIndex = Math.floor(elapsed / FRAME_DURATION);
    if (frameIndex >= 3 && !state.hasSpawnedProjectile) {
      spawnProjectile(state);
      stateModule.setScreenShake(true);
      stateModule.setScreenShakeStartTime(performance.now());
      stateModule.setScreenShakeMagnitude(stateModule.DEFAULT_SCREEN_SHAKE_MAGNITUDE * 0.5);
      setTimeout(
        () => stateModule.setScreenShakeMagnitude(stateModule.DEFAULT_SCREEN_SHAKE_MAGNITUDE),
        stateModule.SCREEN_SHAKE_DURATION
      );
      state.hasSpawnedProjectile = true;
    }
    if (elapsed >= ATTACK_ANIM_DURATION) {
      state.sprite = 'idle';
      state.attackAnimationStartTime = null;
      state.hasSpawnedProjectile = false;
    }
    return;
  }
  if (state.lastAttackTime == null) state.lastAttackTime = now;
  if (now - state.lastAttackTime >= state.attackCooldown) {
    state.sprite = 'attack';
    state.lastAttackTime = now;
  }
}

// Phase 3: rapid oscillation + attack
function spinBounceBehavior(now, state) {
  if (!state.spinCaptured) {
    state.spinBaseX = state.x;
    state.spinBaseY = state.y;
    state.spinCaptured = true;
  }
  state.x = state.spinBaseX + 100 * Math.sin((now / 1200) * 2 * Math.PI);
  state.y = state.spinBaseY + 50 * Math.abs(Math.sin((now / 600) * 2 * Math.PI));
  state.sprite = 'spin';
  basicAttack(now, state);
}

export function updateBossAI(now, state) {
  if (!state.active) return;
  if (state.phase === NUM_PHASES) {
    spinBounceBehavior(now, state);
  } else {
    basicAttack(now, state);
  }
}

export function updatePhaseLogic(state) {
  const ratio = state.hp / MAX_HP;
  const oldPhaseIdx = Math.ceil(ratio * NUM_PHASES);
  const newPhase = NUM_PHASES - oldPhaseIdx + 1;
  if (newPhase === state.phase) return;

  const dramaticPause = 1500;
  state.sprite = 'hit';
  state.invulnerable = true;
  bgMusic.pause();
  setTimeout(() => {
    if (state.sprite === 'hit') state.sprite = 'idle';
    bgMusic.play();
  }, dramaticPause);
  setTimeout(() => {
    state.invulnerable = false;
    state.invulnFadeIn = true;
    state.invulnFadeInStart = performance.now();
  }, dramaticPause);

  state.phase = newPhase;
  state.hasCapturedBaseX = false;
  state.hasCapturedBaseY = false;
  state.spinCaptured = false;
  state.attackCooldown = PHASE_ATTACK_COOLDOWNS[newPhase] || state.attackCooldown;

  const canvas = document.getElementById('gameCanvas');
  const levelConfig = levels[getCurrentLevelKey()];

  if (newPhase === 2) {
    challengeMeSfx.currentTime = 0;
    challengeMeSfx.play();
    bgMusic.playbackRate = 1.3;
    setCarpshitsDuringBoss(true);
    for (let i = 0; i < NUM_CARPSHITS; i++) {
      const fromLeft = Math.random() < 0.5;
      const speed = 2 + Math.random();
      carpshits.push({
        x: fromLeft ? -48 : canvas.width + 48, y: 80 + Math.random() * 200,
        vx: fromLeft ? speed : -speed, alive: true,
        frame: 0, frameTimer: 0, falling: false, vy: 0, onFloor: false, respawnTimer: 0
      });
    }
    for (let i = 0; i < NUM_LOWER_CARPSHITS; i++) {
      const fromLeft = Math.random() < 0.5;
      const speed = 1.5 + Math.random();
      lowerCarpshits.push({
        x: fromLeft ? -48 : canvas.width + 48, y: 300 + Math.random() * 100,
        vx: fromLeft ? speed : -speed, alive: true,
        frame: 0, frameTimer: 0, falling: false, vy: 0, onFloor: false, respawnTimer: 0
      });
    }
  } else if (newPhase === NUM_PHASES) {
    muhahahaSfx.currentTime = 0;
    muhahahaSfx.play();
    bgMusic.playbackRate = 1.8;
    setCarpshitsDuringBoss(true);
    for (let i = 0; i < NUM_CARPSHITS + 1; i++) {
      const fromLeft = Math.random() < 0.5;
      const speed = 2.5 + Math.random();
      carpshits.push({
        x: fromLeft ? -48 : canvas.width + 48, y: 60 + Math.random() * 250,
        vx: fromLeft ? speed : -speed, alive: true,
        frame: 0, frameTimer: 0, falling: false, vy: 0, onFloor: false, respawnTimer: 0
      });
    }
  }
}

function spawnProjectile(state) {
  const x = state.facing < 0
    ? state.x + BOSS_WIDTH * 0.2
    : state.x + BOSS_WIDTH * 0.8;
  const y = state.y + BOSS_HEIGHT * 0.65;
  spawnRugfatherCarpet(x, y);
  const p = projectiles[projectiles.length - 1];
  if (p) p.vx = PROJECTILE_SPEED * state.facing;
}
