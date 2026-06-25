import { player } from '../../player.js';
import * as stateModule from '../../state.js';
import { PILOT_SPRITES } from './bossSprites.js';
import {
  MAX_HP, NUM_PHASES, PHASE_ATTACK_COOLDOWNS,
  PHASE1_MOVE_AMPLITUDE, PHASE1_MOVE_PERIOD,
  PHASE1_JUMP_HEIGHT, PHASE1_JUMP_PERIOD,
  BOSS_WIDTH, BOSS_HEIGHT
} from './bossConstants.js';
import { updateBossAI, updatePhaseLogic } from './bossAI.js';
import levels from '../index.js';
import { getCurrentLevelKey } from '../../state.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const state = {
  x: 0, y: 0,
  baseX: null, hasCapturedBaseX: false,
  baseY: null, hasCapturedBaseY: false,
  hp: MAX_HP,
  phase: 1,
  active: false,
  opacity: 1,
  scale: 1.0,
  speedMultiplier: 1.0,
  dying: false,
  deathStart: 0,
  sprite: 'idle',
  lastAttackTime: 0,
  attackCooldown: PHASE_ATTACK_COOLDOWNS[1],
  attackAnimationStartTime: null,
  hasSpawnedProjectile: false,
  entering: true,
  blinking: false,
  bossInPosition: false,
  facing: -1,
  invulnerable: false,
  invulnFadeIn: false,
  invulnFadeInStart: 0,
  hitFlashEnd: 0,
  hitJitterX: 0,
  hitJitterY: 0,
  spinCaptured: false,
  spinBaseX: 0,
  spinBaseY: 0
};

export { BOSS_WIDTH, BOSS_HEIGHT };

const bossCenterX = () => canvas.width / 2 - BOSS_WIDTH / 2;

function spawn() {
  state.active = true;
  state.hp = MAX_HP;
  state.phase = 1;
  state.attackCooldown = PHASE_ATTACK_COOLDOWNS[1];
  state.scale = 1.0;
  state.x = bossCenterX();
  const levelConfig = levels[getCurrentLevelKey()];
  state.y = levelConfig.floorY - BOSS_HEIGHT;
  state.opacity = 1;
  state.entering = true;
  state.blinking = false;
  state.bossInPosition = false;
  state.facing = -1;
  state.lastAttackTime = performance.now();
  state.attackAnimationStartTime = null;
  state.hasSpawnedProjectile = false;
  state.dying = false;
  state.deathStart = 0;
  state.baseX = null; state.hasCapturedBaseX = false;
  state.baseY = null; state.hasCapturedBaseY = false;
  state.invulnerable = false;
  state.spinCaptured = false;
  stateModule.setBossBattleStarted(false);
}

function update() {
  if (state.dying || !state.active) return;
  const now = performance.now();

  if (state.hitJitterX) { state.hitJitterX *= 0.8; if (Math.abs(state.hitJitterX) < 0.5) state.hitJitterX = 0; }
  if (state.hitJitterY) { state.hitJitterY *= 0.8; if (Math.abs(state.hitJitterY) < 0.5) state.hitJitterY = 0; }

  // Phase 3: spinBounceBehavior in AI handles position + attack
  if (state.phase === NUM_PHASES) {
    updateBossAI(now, state);
    return;
  }

  if (state.phase === 1) {
    if (!state.hasCapturedBaseX) { state.baseX = state.x; state.hasCapturedBaseX = true; }
    state.x = state.baseX + PHASE1_MOVE_AMPLITUDE * Math.sin((now / PHASE1_MOVE_PERIOD) * 2 * Math.PI);
  } else if (state.phase === 2) {
    if (!state.hasCapturedBaseX) { state.baseX = state.x; state.hasCapturedBaseX = true; }
    if (!state.hasCapturedBaseY) { state.baseY = state.y; state.hasCapturedBaseY = true; }
    state.x = state.baseX + PHASE1_MOVE_AMPLITUDE * Math.sin((now / PHASE1_MOVE_PERIOD) * 2 * Math.PI);
    state.y = state.baseY - Math.abs(Math.sin((now / PHASE1_JUMP_PERIOD) * 2 * Math.PI)) * PHASE1_JUMP_HEIGHT;
  }

  updateBossAI(now, state);
}

function draw() {
  if (state.dying) {
    const spriteInfo = PILOT_SPRITES.dead;
    const now = performance.now();
    const elapsed = now - state.deathStart;
    const seq = spriteInfo.frameSequence;
    const fd = spriteInfo.frameDuration;
    const holdTime = 2500;
    const animTime = holdTime + seq.length * fd;
    let frameNum;
    if (elapsed < holdTime) {
      frameNum = seq[0];
    } else if (elapsed < animTime) {
      frameNum = seq[Math.min(Math.floor((elapsed - holdTime) / fd), seq.length - 1)];
    } else {
      const t = Math.floor((elapsed - animTime) / 500) % 2;
      frameNum = t === 0 ? seq[seq.length - 1] : seq[Math.max(0, seq.length - 2)];
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, state.opacity);
    ctx.drawImage(spriteInfo.image, frameNum * spriteInfo.frameWidth, 0, spriteInfo.frameWidth, spriteInfo.frameHeight,
      state.x, state.y, spriteInfo.frameWidth * state.scale, spriteInfo.frameHeight * state.scale);
    ctx.globalAlpha = 1;
    ctx.restore();
    return;
  }
  if (!state.active) return;
  if (!isFinite(state.x) || !isFinite(state.y)) return;

  // Hit flash
  let filterApplied = false;
  if (state.hitFlashEnd && performance.now() < state.hitFlashEnd) {
    ctx.filter = 'brightness(1.5)';
    filterApplied = true;
  }

  // Alpha: flicker when invulnerable, fade-in after phase change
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
  const spriteInfo = PILOT_SPRITES[spriteState] || PILOT_SPRITES.idle;
  const fw = spriteInfo.frameWidth;
  const fh = spriteInfo.frameHeight;
  const now = performance.now();

  ctx.save();
  ctx.globalAlpha = drawAlpha;

  if (spriteInfo.animated && spriteInfo.frameSequence) {
    const frameIdx = Math.floor(now / spriteInfo.frameDuration) % spriteInfo.frameSequence.length;
    let fd = spriteInfo.frameSequence[frameIdx];
    if (typeof fd === 'number') fd = { frame: fd, mirror: false };
    const shouldMirror = fd.mirror || state.facing > 0;
    ctx.save();
    ctx.globalAlpha = drawAlpha;
    if (shouldMirror) {
      ctx.translate(state.x + jx + fw * state.scale, state.y + jy);
      ctx.scale(-1, 1);
      ctx.drawImage(spriteInfo.image, fd.frame * fw, 0, fw, fh, 0, 0, fw * state.scale, fh * state.scale);
    } else {
      ctx.drawImage(spriteInfo.image, fd.frame * fw, 0, fw, fh, state.x + jx, state.y + jy, fw * state.scale, fh * state.scale);
    }
    ctx.restore();
  } else {
    const staticFrame = spriteInfo.frame || 0;
    const shouldMirror = state.facing > 0;
    if (shouldMirror) {
      ctx.translate(state.x + jx + fw * state.scale, state.y + jy);
      ctx.scale(-1, 1);
      ctx.drawImage(spriteInfo.image, staticFrame * fw, 0, fw, fh, 0, 0, fw * state.scale, fh * state.scale);
    } else {
      ctx.drawImage(spriteInfo.image, staticFrame * fw, 0, fw, fh, state.x + jx, state.y + jy, fw * state.scale, fh * state.scale);
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
  if (filterApplied) ctx.filter = 'none';

  // HP bar
  if (!state.entering) {
    const barWidth = 200;
    const hpRatio = Math.max(0, state.hp) / MAX_HP;
    ctx.fillStyle = 'red';
    ctx.fillRect(canvas.width / 2 - barWidth / 2, 20, barWidth * hpRatio, 10);
    ctx.strokeStyle = 'white';
    ctx.strokeRect(canvas.width / 2 - barWidth / 2, 20, barWidth, 10);
  }
}

function hit(damage = 1) {
  if (!state.active || state.entering || state.invulnerable || state.dying) return;
  state.hp -= damage;
  state.hitFlashEnd = performance.now() + 150;
  state.hitJitterX = 24;
  state.hitJitterY = 12;
  if (state.hp < MAX_HP * 0.25) {
    stateModule.setScreenShake(true);
    stateModule.setScreenShakeStartTime(performance.now());
  }
  if (state.hp > 0) {
    updatePhaseLogic(state);
    state.speedMultiplier += 0.5;
  } else if (!state.dying) {
    state.hp = 0;
    state.active = false;
    state.dying = true;
    state.deathStart = performance.now();
  }
}

function getHitbox() {
  const width = 100;
  const height = 196;
  const offsetX = (BOSS_WIDTH * state.scale - width) / 2;
  const offsetY = (BOSS_HEIGHT * state.scale - height) / 2;
  return { x: state.x + offsetX, y: state.y + offsetY, width, height };
}

function checkBulletCollision(bullet) {
  if (!state.active) return false;
  const hb = getHitbox();
  return bullet.x > hb.x && bullet.x < hb.x + hb.width &&
         bullet.y > hb.y && bullet.y < hb.y + hb.height;
}

function setSprite(name)      { state.sprite = name; }
function setPosition(x, y)   { state.x = x; state.y = y; }
function setOpacity(alpha)    { state.opacity = alpha; }
function setScale(scale)      { state.scale = scale; }
function setEntering(val)     { state.entering = val; }

const pilotBoss = {
  spawn, update, draw, hit, getHitbox, checkBulletCollision,
  setSprite, setPosition, setOpacity, setScale, setEntering,
  get dying() { return state.dying; }
};
export default pilotBoss;

export const __bossState = state;
