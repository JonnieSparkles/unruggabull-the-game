export const MAX_HP = 60;
export const NUM_PHASES = 3;
export const PHASE2_HP_RATIO = 0.70; // drops to phase 2 at 70% HP
export const PHASE3_HP_RATIO = 0.35; // drops to phase 3 at 35% HP
export const PHASE_ATTACK_COOLDOWNS = { 1: 2000, 2: 1600, 3: 800 };
export const PHASE_BOMB_COOLDOWNS   = { 2: 2400, 3: 1400 };

// Source sprite dimensions (1536×1024, 3 cols × 2 rows)
export const BOSS_SRC_FRAME_WIDTH  = 512;
export const BOSS_SRC_FRAME_HEIGHT = 512;

// Display size (scaled down from 512×512 source)
export const BOSS_DISPLAY_WIDTH  = 160;
export const BOSS_DISPLAY_HEIGHT = 160;
export const BOSS_WIDTH  = BOSS_DISPLAY_WIDTH;
export const BOSS_HEIGHT = BOSS_DISPLAY_HEIGHT;

// Hover movement (vertical only — boss stays on right side)
export const HOVER_AMPLITUDE    = 80;
export const HOVER_PERIOD_MS    = 2800;
export const HOVER_AMPLITUDE_P3 = 115;
export const HOVER_PERIOD_P3_MS = 1600;

// Eye shot speed per phase
export const SHOT_SPEED = { 1: 3.5, 2: 4.5, 3: 6.5 };

// Boss right-side X anchor: canvas.width - 220 (= 740 for 960px canvas)
export const BOSS_X_FROM_RIGHT = 220;
export const BOSS_BASE_Y = 100;
