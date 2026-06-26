// Orange energy shot fired from the Sky Wrecker's eye
export default class SkyWreckerShot {
  constructor(x, y, speed) {
    this.type   = 'boss';
    this.x      = x;
    this.y      = y;
    this.vx     = -Math.abs(speed); // always flies left toward player
    this.vy     = 0;
    this.radius = 11;
    this.width  = this.radius * 2;
    this.height = this.radius * 2;
    this.damage = 1;
    this.hit    = false;
    this.hp     = 1;
    this.flashEndTime = 0;
    this._spawnTime   = performance.now();
    this._trail       = [];
  }

  update() {
    if (this.hit) return;
    this.x += this.vx;
    const now = performance.now();
    this._trail.push({ x: this.x, y: this.y, t: now });
    this._trail = this._trail.filter(p => now - p.t < 180);
  }

  getHitbox() {
    const r = this.radius * 0.75;
    return { x: this.x - r, y: this.y - r, width: r * 2, height: r * 2 };
  }

  draw(ctx) {
    if (this.hit) return;
    const now = performance.now();
    // Glowing trail
    for (const tp of this._trail) {
      const age  = now - tp.t;
      const fade = Math.max(0, 1 - age / 180);
      const trailRadius = this.radius * fade * 0.8;
      if (trailRadius <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fade * 0.45;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, trailRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#ff7700';
      ctx.shadowColor = '#ff9900';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    }
    // Core orb
    ctx.save();
    const grad = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, this.radius);
    grad.addColorStop(0,   '#ffffc0');
    grad.addColorStop(0.4, '#ffcc00');
    grad.addColorStop(1,   '#ff5500');
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.shadowColor = '#ff8800';
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.restore();
  }
}
