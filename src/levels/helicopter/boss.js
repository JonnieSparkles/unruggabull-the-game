import { player } from '../../player.js';
import * as stateModule from '../../state.js';
import { PILOT_SPRITES } from './bossSprites.js';
import {
  MAX_HP, NUM_PHASES,
  PHASE_ATTACK_COOLDOWNS,
  BOSS_SRC_FRAME_WIDTH, BOSS_SRC_FRAME_HEIGHT,
  BOSS_DISPLAY_WIDTH, BOSS_DISPLAY_HEIGHT,
  BOSS_WIDTH, BOSS_HEIGHT,
  HOVER_AMPLITUDE, HOVER_PERIOD_MS,
  HOVER_AMPLITUDE_P3, HOVER_PERIOD_P3_MS,
  BOSS_X_FROM_RIGHT, BOSS_BASE_Y
} from './bossConstants.js';
import { updateBossAI, updatePhaseLogic } from './bossAI.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const state = {
  x: 0, y: 0,
  baseY: null, hasCapturedBaseY: false,
  hp: MAX_HP,
  phase: 1,
  active: false,
  opacity: 1,
  scale: 1.0,
  dying: false,
  deathStart: 0,
  sprite: 'idle',
  lastAttackTime: 0,
  lastBombTime: 0,
  attackCooldown: PHASE_ATTACK_COOLDOWNS[1],
  attackAnimationStartTime: null,
  hasSpawnedProjectile: false,
  bombAnimationStartTime: null,
  hasSpawnedBomb: false,
  entering: true,
  facing: -1,
  invulnerable: false,
  invulnFadeIn: false,
  invulnFadeInStart: 0,
  hitFlashEnd: 0,
  hitJitterX: 0,
  hitJitterY: 0
};

export { BOSS_WIDTH, BOSS_HEIGHT };

function spawn() {
  state.active = true;
  state.hp = MAX_HP;
  state.phase = 1;
  state.attackCooldown = PHASE_ATTACK_COOLDOWNS[1];
  state.scale = 1.0;
  state.x = canvas.width - BOSS_X_FROM_RIGHT;
  state.y = BOSS_BASE_Y;
  state.opacity = 1;
  state.entering = true;
  state.facing = -1;
  state.dying = false;
  state.deathStart = 0;
  state.sprite = 'idle';
  state.lastAttackTime = performance.now();
  state.lastBombTime = performance.now();
  state.attackAnimationStartTime = null;
  state.hasSpawnedProjectile = false;
  state.bombAnimationStartTime = null;
  state.hasSpawnedBomb = false;
  state.baseY = null;
  state.hasCapturedBaseY = false;
  state.invulnerable = false;
  state.invulnFadeIn = false;
  state.hitFlashEnd = 0;
  stateModule.setBossBattleStarted(false);
}

function update() {
  if (state.dying || !state.active) return;
  const now = performance.now();

  if (state.hitJitterX) { state.hitJitterX *= 0.8; if (Math.abs(state.hitJitterX) < 0.5) state.hitJitterX = 0; }
  if (state.hitJitterY) { state.hitJitterY *= 0.8; if (Math.abs(state.hitJitterY) < 0.5) state.hitJitterY = 0; }

  // Capture hover baseline once battle starts
  if (!state.hasCapturedBaseY) {
    state.baseY = state.y;
    state.hasCapturedBaseY = true;
  }

  // Vertical hover — amplitude and speed increase in phase 3
  const amp    = state.phase === NUM_PHASES ? HOVER_AMPLITUDE_P3 : HOVER_AMPLITUDE;
  const period = state.phase === NUM_PHASES ? HOVER_PERIOD_P3_MS : HOVER_PERIOD_MS;
  state.y = state.baseY + amp * Math.sin((now / period) * 2 * Math.PI);

  // X stays fixed on the right side
  state.x = canvas.width - BOSS_X_FROM_RIGHT;

  updateBossAI(now, state);
}

function draw() {
  if (state.dying) {
    const si = PILOT_SPRITES.dead;
    const srcX = si.frame * BOSS_SRC_FRAME_WIDTH;
    const srcY = (si.srcRow || 0) * BOSS_SRC_FRAME_HEIGHT;
    ctx.save();
    ctx.globalAlpha = Math.max(0, state.opacity);
    ctx.drawImage(si.image, srcX, srcY, BOSS_SRC_FRAME_WIDTH, BOSS_SRC_FRAME_HEIGHT,
      state.x, state.y, BOSS_DISPLAY_WIDTH * state.scale, BOSS_DISPLAY_HEIGHT * state.scale);
    ctx.globalAlpha = 1;
    ctx.restore();
    return;
  }
  if (!state.active) return;
  if (!isFinite(state.x) || !isFinite(state.y)) return;

  let filterApplied = false;
  if (state.hitFlashEnd && performance.now() < state.hitFlashEnd) {
    ctx.filter = 'brightness(1.8)';
    filterApplied = true;
  }

  let drawAlpha = state.opacity;
  if (state.invulnerable) {
    drawAlpha = (Math.floor(performance.now() / 80) % 2 === 0) ? 0.25 : 1.0;
  } else if (state.invulnFadeIn) {
    const t = Math.min(1, (performance.now() - state.invulnFadeInStart) / 400);
    drawAlpha = t;
    if (t >= 1) state.invulnFadeIn = false;
  }

  const jx = state.hitJitterX ? (Math.random() - 0.5) * state.hitJitterX : 0;
  const jy = state.hitJitterY ? (Math.random() - 0.5) * state.hitJitterY : 0;

  const spriteState = state.sprite || 'idle';
  const spriteInfo  = PILOT_SPRITES[spriteState] || PILOT_SPRITES.idle;
  const now = performance.now();
  const srcRowY = (spriteInfo.srcRow || 0) * BOSS_SRC_FRAME_HEIGHT;
  const dw = BOSS_DISPLAY_WIDTH  * state.scale;
  const dh = BOSS_DISPLAY_HEIGHT * state.scale;

  ctx.save();
  ctx.globalAlpha = drawAlpha;

  if (spriteInfo.animated && spriteInfo.frameSequence) {
    const idx = Math.floor(now / spriteInfo.frameDuration) % spriteInfo.frameSequence.length;
    const frameCol = spriteInfo.frameSequence[idx];
    const srcX = (typeof frameCol === 'object' ? frameCol.frame : frameCol) * BOSS_SRC_FRAME_WIDTH;
    ctx.drawImage(spriteInfo.image, srcX, srcRowY, BOSS_SRC_FRAME_WIDTH, BOSS_SRC_FRAME_HEIGHT,
      state.x + jx, state.y + jy, dw, dh);
  } else {
    const srcX = (spriteInfo.frame || 0) * BOSS_SRC_FRAME_WIDTH;
    ctx.drawImage(spriteInfo.image, srcX, srcRowY, BOSS_SRC_FRAME_WIDTH, BOSS_SRC_FRAME_HEIGHT,
      state.x + jx, state.y + jy, dw, dh);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
  if (filterApplied) ctx.filter = 'none';

  // HP bar (centered at top)
  if (!state.entering) {
    const barWidth = 220;
    const hpRatio  = Math.max(0, state.hp) / MAX_HP;
    const bx = canvas.width / 2 - barWidth / 2;
    const by = 16;
    ctx.fillStyle = '#333';
    ctx.fillRect(bx, by, barWidth, 12);
    ctx.fillStyle = hpRatio > 0.5 ? '#44dd44' : hpRatio > 0.25 ? '#ffaa00' : '#ff3333';
    ctx.fillRect(bx, by, barWidth * hpRatio, 12);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, barWidth, 12);
    ctx.font = 'bold 11px Arial';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText('SKY WRECKER', canvas.width / 2, by - 3);
  }
}

function hit(damage = 1) {
  if (!state.active || state.entering || state.invulnerable || state.dying) return;
  state.hp -= damage;
  state.hitFlashEnd = performance.now() + 140;
  state.hitJitterX = 20;
  state.hitJitterY = 10;
  if (state.hp > 0) {
    updatePhaseLogic(state);
  } else if (!state.dying) {
    state.hp = 0;
    state.active = false;
    state.dying = true;
    state.deathStart = performance.now();
  }
}

function getHitbox() {
  // Target the eye: roughly center of the sprite, slight left bias (boss faces left)
  const eyeW = 76;
  const eyeH = 60;
  const eyeOffX = Math.round((BOSS_DISPLAY_WIDTH  - eyeW) / 2);
  const eyeOffY = Math.round(BOSS_DISPLAY_HEIGHT * 0.28);
  return {
    x: state.x + eyeOffX,
    y: state.y + eyeOffY,
    width:  eyeW,
    height: eyeH
  };
}

function checkBulletCollision(bullet) {
  if (!state.active) return false;
  const hb = getHitbox();
  return bullet.x > hb.x && bullet.x < hb.x + hb.width &&
         bullet.y > hb.y && bullet.y < hb.y + hb.height;
}

function setSprite(name)    { state.sprite  = name; }
function setPosition(x, y)  { state.x = x; state.y = y; }
function setOpacity(alpha)   { state.opacity = alpha; }
function setScale(scale)     { state.scale   = scale; }
function setEntering(val)    { state.entering = val; }

const pilotBoss = {
  spawn, update, draw, hit, getHitbox, checkBulletCollision,
  setSprite, setPosition, setOpacity, setScale, setEntering,
  get dying() { return state.dying; }
};
export default pilotBoss;

export const __bossState = state;
