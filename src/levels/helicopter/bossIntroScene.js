import { evilLaughSfx, helloUnruggabullSfx, unruggabullVoiceSounds } from '../../sound.js';
import { FLASH_DURATION } from '../../constants/timing.js';

export const pilotBossIntroTimeline = [
  { time: 0, action: 'clearEntities' },
  { time: 0, action: 'flashScreen', data: FLASH_DURATION },
  { time: 0, action: 'screenShake' },
  { time: 0, action: 'stopMusic' },
  { time: 0, action: 'setPlayerControl', data: false },

  // Boss materializes above the screen
  { time: 300, action: 'spawnBoss' },
  { time: 300, action: 'setBossPosition', data: { x: 560, y: -290 } },
  { time: 300, action: 'setBossSprite', data: 'idle' },
  { time: 300, action: 'setBossOpacity', data: 0 },

  // Dramatic descent with fade-in
  { time: 500, action: 'playSfx', data: evilLaughSfx },
  { time: 500, action: 'tweenBossOpacity', data: { opacity: 1 }, duration: 900 },
  { time: 500, action: 'tweenBossPosition', data: { x: 560, y: 90 }, duration: 2600 },

  // Face-off
  { time: 3300, action: 'setBossSprite', data: 'faceCamera' },
  { time: 3700, action: 'playSfx', data: helloUnruggabullSfx },
  { time: 4300, action: 'playSfx', data: unruggabullVoiceSounds[6] },

  // Go!
  { time: 5500, action: 'startMusic' },
  { time: 5500, action: 'startBattle' },
  { time: 5500, action: 'setPlayerControl', data: true },
  { time: 5500, action: 'showFightBanner' }
];
