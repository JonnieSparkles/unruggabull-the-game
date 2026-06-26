import { unruggabullVoiceSounds } from '../../sound.js';

export const pilotBossDefeatTimeline = [
  { time: 0, action: 'setCarpshitsFalling' },
  { time: 0, action: 'setPlayerControl', data: false },
  { time: 0, action: 'setBossSprite', data: 'dead' },

  // Boss drifts upward off the right side and fades out
  { time: 400, action: 'tweenBossPosition', data: { x: 740, y: -300 }, duration: 3200 },
  { time: 400, action: 'tweenBossOpacity', data: { opacity: 0 }, duration: 2200 },

  // Victory
  { time: 700, action: 'playSfx', data: unruggabullVoiceSounds[1] },

  { time: 2200, action: 'clearEntities' },
  { time: 5000, action: 'transitionTo', data: 'congrats' }
];
