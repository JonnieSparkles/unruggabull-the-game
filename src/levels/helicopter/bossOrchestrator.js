import { pilotBossIntroTimeline } from './bossIntroScene.js';
import { pilotBossDefeatTimeline } from './bossDefeatScene.js';
import { setAutoRunLeft, setBossBattleStarted } from '../../state.js';
import pilotBoss, { __bossState, BOSS_HEIGHT } from './boss.js';
import { player } from '../../player.js';
import * as stateModule from '../../state.js';
import levels from '../../levels/index.js';
import { projectiles } from '../../projectiles/index.js';
import { getCurrentLevelKey } from '../../state.js';
import { bgMusic } from '../../sound.js';
import { platforms } from '../../physics.js';
import { carpshits, lowerCarpshits } from '../../enemies/carpshits.js';
import { wovenIntoRugSfx } from '../../sound.js';
import { clearEntities } from '../../utils/sceneUtils.js';

let timelineStart = 0;
let timelineIndex = 0;
let defeatTimelineStart = 0;
let defeatTimelineIndex = 0;
let defeatTimelineActive = false;

const tweens = [];

function startTween(target, to, duration, now) {
  const from = {};
  for (const key in to) from[key] = target[key];
  tweens.push({ target, from, to, startTime: now, duration });
}

function updateTweens(now) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const t = Math.min(1, (now - tw.startTime) / tw.duration);
    for (const key in tw.to) tw.target[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * t;
    if (t >= 1) tweens.splice(i, 1);
  }
}

function completeAllTweens() {
  for (const tw of tweens) {
    for (const key in tw.to) tw.target[key] = tw.to[key];
  }
  tweens.length = 0;
}

export function startBossIntro() {
  timelineStart = performance.now();
  timelineIndex = 0;
  setAutoRunLeft(false);
}

export function updateBossIntro(now) {
  const elapsed = now - timelineStart;
  while (timelineIndex < pilotBossIntroTimeline.length && elapsed >= pilotBossIntroTimeline[timelineIndex].time) {
    handleEvent(pilotBossIntroTimeline[timelineIndex], now);
    timelineIndex++;
  }
  updateTweens(now);
}

export function launchDefeatScene() {
  defeatTimelineStart = performance.now();
  defeatTimelineIndex = 0;
  __bossState.deathStart = defeatTimelineStart;
  defeatTimelineActive = true;
}

export function updateDefeatScene(now) {
  if (!defeatTimelineActive) return;
  const elapsed = now - defeatTimelineStart;
  while (defeatTimelineIndex < pilotBossDefeatTimeline.length && elapsed >= pilotBossDefeatTimeline[defeatTimelineIndex].time) {
    handleEvent(pilotBossDefeatTimeline[defeatTimelineIndex], now);
    defeatTimelineIndex++;
  }
  updateTweens(now);
}

function handleEvent(event, now) {
  switch (event.action) {
    case 'clearEntities':
      clearEntities(window.bullets || [], projectiles, platforms, carpshits, lowerCarpshits);
      if (player && typeof player.muzzleFlashTimer === 'number') player.muzzleFlashTimer = 0;
      break;
    case 'spawnBoss':
      stateModule.setCurrentBoss(pilotBoss);
      stateModule.setBossActive(true);
      pilotBoss.spawn();
      clearEntities(platforms, carpshits, lowerCarpshits);
      break;
    case 'stopMusic':
      bgMusic.pause();
      bgMusic.currentTime = 0;
      break;
    case 'playSfx':
      if (event.data && typeof event.data.play === 'function') {
        event.data.currentTime = 0;
        event.data.play();
      }
      break;
    case 'setPlayerControl':
      player.controlEnabled = !!event.data;
      break;
    case 'setPlayerSprite':
      player.sprite = event.data;
      break;
    case 'setPlayerFacing':
      player.facing = event.data === 'left' ? -1 : 1;
      break;
    case 'movePlayerToFloor': {
      const lc = levels[getCurrentLevelKey()];
      player.feetY = lc.floorY;
      player.y = player.feetY - player.height;
      break;
    }
    case 'startBattle':
      pilotBoss.setEntering(false);
      wovenIntoRugSfx.currentTime = 0;
      wovenIntoRugSfx.play();
      completeAllTweens();
      setBossBattleStarted(true);
      setAutoRunLeft(false);
      stateModule.setBossHold(false);
      stateModule.setBossTransition(false);
      stateModule.setBossPause(false);
      stateModule.setBlinkingOut(false);
      break;
    case 'tweenBossPosition': {
      const posX = typeof event.data.x === 'number' ? event.data.x : __bossState.x;
      const targetY = event.data.y === 'floor'
        ? levels[getCurrentLevelKey()].floorY - BOSS_HEIGHT
        : event.data.y;
      startTween(__bossState, { x: posX, y: targetY }, event.duration || 0, now);
      break;
    }
    case 'tweenBossOpacity':
      if (event.data && typeof event.data.opacity === 'number') {
        startTween(__bossState, { opacity: event.data.opacity }, event.duration || 0, now);
      }
      break;
    case 'tweenBossScale':
      if (event.data && typeof event.data.scale === 'number') {
        startTween(__bossState, { scale: event.data.scale }, event.duration || 0, now);
      }
      break;
    case 'setBossPosition': {
      const posX = typeof event.data.x === 'number' ? event.data.x : __bossState.x;
      const posY = event.data.y === 'floor'
        ? levels[getCurrentLevelKey()].floorY - BOSS_HEIGHT
        : event.data.y;
      pilotBoss.setPosition(posX, posY);
      break;
    }
    case 'setBossSprite':
      pilotBoss.setSprite(event.data);
      break;
    case 'setBossOpacity':
      pilotBoss.setOpacity(event.data);
      break;
    case 'setBossScale':
      pilotBoss.setScale(event.data);
      break;
    case 'flashScreen':
      stateModule.setFlashActive(true);
      stateModule.setFlashEndTime(now + (event.data || 300));
      break;
    case 'screenShake':
      stateModule.setScreenShake(true);
      stateModule.setScreenShakeStartTime(now);
      break;
    case 'showFightBanner':
      stateModule.setFightBanner(true);
      stateModule.setFightBannerStartTime(now);
      break;
    case 'startMusic': {
      const lc = levels[getCurrentLevelKey()];
      bgMusic.src = lc.music;
      bgMusic.currentTime = 0;
      bgMusic.play();
      break;
    }
    case 'setCarpshitsFalling':
      [carpshits, lowerCarpshits].forEach(arr => {
        arr.forEach(c => { c.alive = false; c.falling = true; c.vy = 0; });
      });
      break;
    case 'transitionTo':
      stateModule.setGameState(event.data);
      if (event.data === 'congrats') {
        stateModule.setBossActive(false);
        stateModule.setCurrentBoss(null);
        __bossState.dying = false;
        stateModule.setCongratsStartTime(performance.now());
      }
      break;
    default:
      break;
  }
}
