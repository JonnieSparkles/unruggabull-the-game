// Falling bomb dropped by the Sky Wrecker in phase 2+
export default class SkyWreckerBomb {
  constructor(x, y) {
    this.type    = 'boss';
    this.x       = x;
    this.y       = y;
    this.vx      = 0;
    this.vy      = 0.8;
    this._gravity = 0.28;
    this.radius  = 10;
    this.width   = this.radius * 2;
    this.height  = this.radius * 2;
    this.damage  = 1;
    this.hit     = false;
    this.hp      = 1;
    this.flashEndTime = 0;
    this._fuseTimer   = 0;
  }

  update() {
    if (this.hit) return;
    this.vy  += this._gravity;
    this.y   += this.vy;
    this._fuseTimer++;
  }

  getHitbox() {
    const r = this.radius * 0.85;
    return { x: this.x - r, y: this.y - r, width: r * 2, height: r * 2 };
  }

  draw(ctx) {
    if (this.hit) return;
    ctx.save();
    // Bomb body
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#777';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    // Fuse spark (flickers on every other frame)
    if (this._fuseTimer % 4 < 2) {
      const sparkLen = 6 + Math.random() * 4;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - this.radius);
      ctx.lineTo(this.x + (Math.random() - 0.5) * 5, this.y - this.radius - sparkLen);
      ctx.strokeStyle = '#ffee44';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ffcc00';
      ctx.shadowBlur = 10;
      ctx.stroke();
    }
    ctx.restore();
  }
}
