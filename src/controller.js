// Controller module: manage game start, loop, and reset logic
import { setupControls } from './input.js';
import { generatePlatforms } from './physics.js';
import { applyLevelAudio } from './sound.js';
import * as state from './state.js';
import { updateGame } from './update.js';
import { renderGame } from './render.js';
import { carpshitSprite } from './assets.js';
import { player} from './player.js';
import { carpshits as enemyCarpshits, lowerCarpshits as enemyLowerCarpshits, spikedMines, NUM_CARPSHITS, NUM_LOWER_CARPSHITS, NUM_SPIKED_MINES } from './enemies/carpshits.js';
import levels from './levels/index.js';
import { getCurrentLevelKey } from './state.js';
import { GAME_STATES } from './constants/gameStates.js';
import { PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_START_HEALTH } from './constants/player.js';
import { clearEntities } from './utils/sceneUtils.js';
import { BLASTER_MAX_ENERGY } from './constants/blaster.js';

/**
 * Reset player, enemies, and bullets for a new game.
 */
export function resetGame(canvas, bullets) {
  // Reset boss trigger state
  state.setBossTriggered(false);
  // Reset exit sequence flags
  state.setBossExit(false);
  state.setBossExitDoorClosing(false);
  // FULLY RESET BOSS STATE
  state.setBossActive(false);
  state.setCurrentBoss(null);
  state.setBossBattleStarted(false);
  state.setBossTransition(false);
  state.setBossHold(false);
  state.setBossPause(false);
  state.setBlinkingOut(false);
  state.setCarpshitsDuringBoss(false);
  player.x = 50;
  // Reset player dimensions
  player.width = PLAYER_WIDTH;
  player.height = PLAYER_HEIGHT;
  const levelConfig = levels[getCurrentLevelKey()];
  player.feetY = levelConfig.floorY;
  player.vx = 0;
  player.vy = 0;
  player.jumping = false;
  player.grounded = true;
  player.firing = false;
  player.facing = 1;
  player.health = PLAYER_START_HEALTH;
  player.invulnerable = false;
  player.invulnerableUntil = null;
  // Initialize blaster energy system
  player.blasterEnergy = BLASTER_MAX_ENERGY;
  player.blasterMaxEnergy = BLASTER_MAX_ENERGY;
  player.blasterLastRechargeTime = performance.now();
  player.blasterEmptyFlashEndTime = 0;
  state.resetKillCount();
  // Configure how many kills until difficulty increases for this level
  state.setPhaseChangeKillCount(levelConfig.phaseChangeKillCount);
  // Reset enemies arrays to initial state
  enemyCarpshits.length = 0;
  for (let i = 0; i < NUM_CARPSHITS; i++) {
    enemyCarpshits.push({
      x: canvas.width + 48 + Math.random() * 200,
      y: 80 + Math.random() * 180,
      vx: -(1.5 + Math.random()),
      alive: true,
      frame: 0,
      frameTimer: 0,
      falling: false,
      vy: 0,
      onFloor: false,
      respawnTimer: 0
    });
  }
  enemyLowerCarpshits.length = 0;
  for (let i = 0; i < NUM_LOWER_CARPSHITS; i++) {
    enemyLowerCarpshits.push({
      x: canvas.width + 48 + Math.random() * 200,
      y: 300 + Math.random() * 40,
      vx: -(1 + Math.random()),
      alive: true,
      frame: 0,
      frameTimer: 0,
      falling: false,
      vy: 0,
      onFloor: false,
      respawnTimer: 0
    });
  }
  spikedMines.length = 0;
  for (let i = 0; i < NUM_SPIKED_MINES; i++) {
    spikedMines.push({
      x: canvas.width + 140 + Math.random() * 520,
      y: canvas.height * 0.18 + Math.random() * (levelConfig.floorY - 70 - canvas.height * 0.18),
      vx: -(1.15 + Math.random() * 0.9),
      radius: 20 + Math.random() * 7,
      bobPhase: Math.random() * Math.PI * 2,
      bobSpeed: 0.018 + Math.random() * 0.012,
      bobAmplitude: 10 + Math.random() * 12,
      spin: Math.random() * Math.PI * 2,
      alive: true,
      damage: 1
    });
  }
  clearEntities(bullets);
  state.setDyingStartTime(null);
  state.setGameState('playing');
  state.setGameStartTime(performance.now());
  state.setGameStopTime(0);
  state.setCongratsStartTime(0);
  state.setDifficultyLevel(1);
  state.setWaveBanner(false);
  state.setWaveBannerStartTime(0);
  // Reset defeat scene trigger
  if (typeof updateGame !== 'undefined') updateGame._defeatSceneStarted = false;
  // Re-initialize player state
  Object.assign(player, {
    x: 50,
    feetY: levelConfig.floorY,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    frame: 0,
    speed: player.speed,
    vx: 0,
    vy: 0,
    jumping: false,
    grounded: true,
    firing: false,
    facing: 1,
    health: PLAYER_START_HEALTH,
    crouching: false,
    muzzleFlashTimer: 0,
    shockedFrame: 0,
    shockedFrameTimer: 0,
    controlEnabled: true,
    sprite: 'idle',
    invulnerable: false,
    invulnerableUntil: null,
    hitHoldUntil: 0,
    scale: 1,
    opacity: 1,
    blasterEnergy: BLASTER_MAX_ENERGY,
    blasterMaxEnergy: BLASTER_MAX_ENERGY,
    blasterLastRechargeTime: performance.now(),
    blasterEmptyFlashEndTime: 0
  });

  // Helicopter mode: override size, position, and starting sprite
  if (levelConfig.helicopterMode) {
    const HW = 180, HH = 180;
    player.width = HW;
    player.height = HH;
    player.feetY = Math.round(canvas.height / 2 + HH / 2);
    player.y = player.feetY - HH;
    player.grounded = false;
    player.sprite = 'helicopterIdle';
  }
}

/**
 * Main game loop.
 */
export function gameLoop(canvas, ctx, bullets, restartButton, isRestartHover) {
  // Continue loop for playing, dying, exit phases, or congrats state
  if (
    state.gameState !== 'playing' &&
    state.gameState !== 'dying' &&
    state.gameState !== 'bossExit' &&
    state.gameState !== 'bossExitDoorClosing' &&
    state.gameState !== 'congrats'
  ) return;
  updateGame(bullets, canvas);
  renderGame(ctx, canvas, bullets, player, restartButton, isRestartHover);
  if (
    state.gameState === 'playing' ||
    state.gameState === 'dying' ||
    state.gameState === 'bossExit' ||
    state.gameState === 'bossExitDoorClosing' ||
    state.gameState === 'congrats'
  ) {
    requestAnimationFrame(() => gameLoop(canvas, ctx, bullets, restartButton, isRestartHover));
  }
}

/**
 * Start a new game: show controls screen, initialize, then enter main loop.
 */
export function startGame(canvas, ctx, bullets, restartButton, isRestartHover) {
  // Reset player, enemies, and bullets to the updated canvas-based starting positions
  resetGame(canvas, bullets);
  setupControls();
  generatePlatforms();
  // Load level-specific music (and helicopter ambient when applicable)
  const levelConfig = levels[getCurrentLevelKey()];
  applyLevelAudio(levelConfig);
  // Controls screen dismissal
  function controlsScreenHandler(e) {
    if (state.gameState === 'controls') {
      state.setGameState('playing');
      state.setGameStartTime(performance.now());
      // Show initial wave banner only after controls screen is dismissed
      state.setWaveBanner(true);
      state.setWaveBannerStartTime(performance.now());
      gameLoop(canvas, ctx, bullets, restartButton, isRestartHover);
      document.removeEventListener('keydown', controlsScreenHandler);
      canvas.removeEventListener('click', controlsScreenHandler);
    }
  }
  document.addEventListener('keydown', controlsScreenHandler);
  canvas.addEventListener('click', controlsScreenHandler);
  if (carpshitSprite.complete) {
    state.setGameState('controls');
    renderGame(ctx, canvas, bullets, player, restartButton, isRestartHover);
  } else {
    carpshitSprite.onload = function() {
      state.setGameState('controls');
      renderGame(ctx, canvas, bullets, player, restartButton, isRestartHover);
    };
  }
  enemyCarpshits.forEach(c => c.respawnTimer = 0);
  enemyLowerCarpshits.forEach(c => c.respawnTimer = 0);
}

/**
 * Restart boss battle: reset player, boss, and bullets, but preserve difficulty, kill count, and timer.
 */
export function restartBossBattle(canvas, ctx, bullets, restartButton, isRestartHover) {
  // Reset player state (health, position, etc.)
  const levelConfig = levels[getCurrentLevelKey()];
  player.x = 50;
  player.width = PLAYER_WIDTH;
  player.height = PLAYER_HEIGHT;
  player.feetY = levelConfig.floorY;
  player.vx = 0;
  player.vy = 0;
  player.jumping = false;
  player.grounded = true;
  player.firing = false;
  player.facing = 1;
  player.health = PLAYER_START_HEALTH;
  player.invulnerable = false;
  player.invulnerableUntil = null;
  player.crouching = false;
  player.muzzleFlashTimer = 0;
  player.shockedFrame = 0;
  player.shockedFrameTimer = 0;
  player.controlEnabled = true;
  player.sprite = 'idle';
  player.hitHoldUntil = 0;
  player.scale = 1;
  player.opacity = 1;
  player.blasterEnergy = BLASTER_MAX_ENERGY;
  player.blasterMaxEnergy = BLASTER_MAX_ENERGY;
  player.blasterLastRechargeTime = performance.now();
  player.blasterEmptyFlashEndTime = 0;

  // Restore helicopter player dimensions if needed
  if (levelConfig.helicopterMode) {
    player.width = 180;
    player.height = 180;
    player.feetY = Math.round(canvas.height / 2 + 90);
    player.y = player.feetY - 180;
    player.grounded = false;
    player.sprite = 'helicopterIdle';
  }

  // Reset boss state
  const boss = levels[getCurrentLevelKey()].boss;
  if (boss && typeof boss.spawn === 'function') {
    boss.spawn();
    // Skip intro/entrance, go straight to battle
    if (typeof boss.setEntering === 'function') boss.setEntering(false);
  }
  // Clear bullets/projectiles
  clearEntities(bullets);
  if (typeof window.projectiles !== 'undefined') {
    clearEntities(window.projectiles);
  }
  // Set game state to playing (skip controls screen)
  state.setGameState('playing');
  // Remove dying/gameover flags
  state.setDyingStartTime(null);
  // Redraw immediately
  renderGame(ctx, canvas, bullets, player, restartButton, isRestartHover);
  // Resume game loop
  gameLoop(canvas, ctx, bullets, restartButton, isRestartHover);
}

// Expose to global for inline HTML
window.startGame = startGame;
