import PlayerBullet    from './playerBullets.js';
import RugfatherCarpet from './rugfatherCarpets.js';
import SkyWreckerShot  from './skyWreckerShot.js';
import SkyWreckerBomb  from './skyWreckerBomb.js';

export const projectiles = [];

export function updateProjectiles(canvasWidth, canvasHeight) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.update();
    const offX = p.x < -300 || p.x > canvasWidth  + 300;
    const offY = canvasHeight !== undefined && p.y > canvasHeight + 100;
    if (offX || offY) projectiles.splice(i, 1);
  }
}

export function drawProjectiles(ctx, debug) {
  projectiles.forEach(p => p.draw(ctx, debug));
}

export function spawnPlayerBullet(player) {
  projectiles.push(new PlayerBullet(player));
}

export function spawnRugfatherCarpet(x, y) {
  projectiles.push(new RugfatherCarpet(x, y));
}

export function spawnSkyWreckerShot(x, y, speed) {
  projectiles.push(new SkyWreckerShot(x, y, speed));
}

export function spawnSkyWreckerBomb(x, y) {
  projectiles.push(new SkyWreckerBomb(x, y));
}
