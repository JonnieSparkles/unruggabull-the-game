import { evilLaughSfx, helloUnruggabullSfx, unruggabullVoiceSounds } from '../../sound.js';
import { FLASH_DURATION } from '../../constants/timing.js';

export const pilotBossIntroTimeline = [
  { time: 0, action: 'clearEntities' },
  { time: 0, action: 'flashScreen', data: FLASH_DURATION },
  { time: 0, action: 'screenShake' },
  { time: 0, action: 'stopMusic' },
  { time: 0, action: 'setPlayerControl', data: false },

  // Boss materializes above the right side of the screen (x=740 for 960px canvas)
  { time: 300, action: 'spawnBoss' },
  { time: 300, action: 'setBossPosition', data: { x: 740, y: -220 } },
  { time: 300, action: 'setBossSprite', data: 'idle' },
  { time: 300, action: 'setBossOpacity', data: 0 },

  // Dramatic descent with fade-in
  { time: 500, action: 'playSfx', data: evilLaughSfx },
  { time: 500, action: 'tweenBossOpacity', data: { opacity: 1 }, duration: 900 },
  { time: 500, action: 'tweenBossPosition', data: { x: 740, y: 100 }, duration: 2400 },

  // Face-off
  { time: 3100, action: 'setBossSprite', data: 'faceCamera' },
  { time: 3600, action: 'playSfx', data: helloUnruggabullSfx },
  { time: 4200, action: 'playSfx', data: unruggabullVoiceSounds[6] },

  // Go!
  { time: 5400, action: 'startMusic' },
  { time: 5400, action: 'startBattle' },
  { time: 5400, action: 'setPlayerControl', data: true },
  { time: 5400, action: 'showFightBanner' }
];
