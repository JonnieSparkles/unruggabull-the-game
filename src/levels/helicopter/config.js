import drawHelicopterBackground from './background.js';
import pilotBoss from './boss.js';

export default {
  key: 'helicopter',
  name: 'HIGH ALTITUDE HUSTLE',
  background: drawHelicopterBackground,
  boss: pilotBoss,
  music: 'assets/audio/bgm/high-altitude-theme.mp3',
  floorY: 490,
  wrapHorizontal: true,
  helicopterMode: true,
  enemyName: 'Droneoids',
  obstacleMode: 'spikedMines',
  bossTriggerDifficulty: 6,
  phaseChangeKillCount: 15,
  platforms: []
};
