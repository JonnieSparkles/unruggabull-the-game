const clouds = Array.from({ length: 6 }, () => ({
  x: Math.random() * 960,
  y: 40 + Math.random() * 180,
  rx: 60 + Math.random() * 80,
  ry: 18 + Math.random() * 22,
  speed: 0.15 + Math.random() * 0.25
}));

export default function drawHelicopterBackground(ctx, canvas) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0d2a5e');
  grad.addColorStop(0.55, '#2060b0');
  grad.addColorStop(1, '#87ceeb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const c of clouds) {
    c.x -= c.speed;
    if (c.x + c.rx < 0) c.x = canvas.width + c.rx;
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Small puff on top
    ctx.beginPath();
    ctx.ellipse(c.x - c.rx * 0.2, c.y - c.ry * 0.7, c.rx * 0.55, c.ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ground strip
  ctx.fillStyle = '#2e5c1e';
  ctx.fillRect(0, canvas.height - 22, canvas.width, 22);
  // Yellow landing stripes
  ctx.fillStyle = '#f0c040';
  const sw = 14, gap = 28;
  for (let x = 0; x < canvas.width; x += gap) {
    ctx.fillRect(x, canvas.height - 22, sw, 4);
  }
}
