const clouds = Array.from({ length: 6 }, () => ({
  x: Math.random() * 960,
  y: 36 + Math.random() * 130,
  rx: 55 + Math.random() * 70,
  ry: 16 + Math.random() * 20,
  speed: 0.18 + Math.random() * 0.25
}));

const skylineLayers = [
  {
    speed: 0.22,
    alpha: 0.35,
    color: '#163b73',
    yBase: 330,
    minHeight: 38,
    maxHeight: 105,
    widthMin: 42,
    widthMax: 88,
    gapMin: 10,
    gapMax: 26,
    buildings: []
  },
  {
    speed: 0.55,
    alpha: 0.58,
    color: '#102a4d',
    yBase: 390,
    minHeight: 65,
    maxHeight: 155,
    widthMin: 34,
    widthMax: 72,
    gapMin: 8,
    gapMax: 18,
    buildings: []
  },
  {
    speed: 1.05,
    alpha: 0.9,
    color: '#0a182c',
    yBase: 462,
    minHeight: 88,
    maxHeight: 215,
    widthMin: 38,
    widthMax: 86,
    gapMin: 6,
    gapMax: 14,
    buildings: []
  }
];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function seedLayer(layer, canvasWidth) {
  layer.buildings.length = 0;
  let x = -layer.widthMax;
  while (x < canvasWidth + layer.widthMax * 2) {
    const width = randomBetween(layer.widthMin, layer.widthMax);
    const height = randomBetween(layer.minHeight, layer.maxHeight);
    layer.buildings.push({
      x,
      width,
      height,
      antenna: Math.random() < 0.18,
      windowOffset: Math.floor(Math.random() * 8)
    });
    x += width + randomBetween(layer.gapMin, layer.gapMax);
  }
}

function ensureLayer(layer, canvasWidth) {
  if (!layer.buildings.length) seedLayer(layer, canvasWidth);

  let rightEdge = layer.buildings.reduce((max, b) => Math.max(max, b.x + b.width), -Infinity);
  while (rightEdge < canvasWidth + layer.widthMax * 2) {
    const width = randomBetween(layer.widthMin, layer.widthMax);
    const height = randomBetween(layer.minHeight, layer.maxHeight);
    const gap = randomBetween(layer.gapMin, layer.gapMax);
    const x = rightEdge + gap;
    layer.buildings.push({
      x,
      width,
      height,
      antenna: Math.random() < 0.18,
      windowOffset: Math.floor(Math.random() * 8)
    });
    rightEdge = x + width;
  }
}

function drawWindows(ctx, building, yTop, layer) {
  if (layer.alpha < 0.5) return;
  ctx.save();
  ctx.globalAlpha = layer.alpha * 0.42;
  ctx.fillStyle = layer.speed > 0.8 ? '#ffd36a' : '#c6e6ff';
  const cols = Math.max(1, Math.floor(building.width / 16));
  const rows = Math.max(1, Math.floor(building.height / 24));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if ((c + r + building.windowOffset) % 3 === 0) continue;
      ctx.fillRect(building.x + 8 + c * 16, yTop + 12 + r * 22, 5, 8);
    }
  }
  ctx.restore();
}

function drawSkylineLayer(ctx, canvas, layer) {
  ensureLayer(layer, canvas.width);
  ctx.save();
  ctx.globalAlpha = layer.alpha;
  ctx.fillStyle = layer.color;
  for (const building of layer.buildings) {
    building.x -= layer.speed;
    const yTop = layer.yBase - building.height;
    ctx.fillRect(building.x, yTop, building.width, building.height);
    if (building.antenna) {
      ctx.fillRect(building.x + building.width * 0.5 - 1, yTop - 22, 2, 22);
      ctx.beginPath();
      ctx.arc(building.x + building.width * 0.5, yTop - 24, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawWindows(ctx, building, yTop, layer);
  }
  ctx.restore();

  while (layer.buildings.length && layer.buildings[0].x + layer.buildings[0].width < -layer.widthMax) {
    layer.buildings.shift();
  }
}

export default function drawHelicopterBackground(ctx, canvas) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#071733');
  grad.addColorStop(0.48, '#1557a5');
  grad.addColorStop(1, '#83d3ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const c of clouds) {
    c.x -= c.speed;
    if (c.x + c.rx < 0) c.x = canvas.width + c.rx;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x - c.rx * 0.2, c.y - c.ry * 0.7, c.rx * 0.55, c.ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  skylineLayers.forEach(layer => drawSkylineLayer(ctx, canvas, layer));

  const streetGrad = ctx.createLinearGradient(0, canvas.height - 72, 0, canvas.height);
  streetGrad.addColorStop(0, '#152033');
  streetGrad.addColorStop(1, '#05080f');
  ctx.fillStyle = streetGrad;
  ctx.fillRect(0, canvas.height - 78, canvas.width, 78);
  ctx.fillStyle = '#f0c040';
  const sw = 38, gap = 76;
  const stripeOffset = (performance.now() * 0.16) % gap;
  for (let x = -gap + stripeOffset; x < canvas.width + gap; x += gap) {
    ctx.fillRect(x, canvas.height - 42, sw, 5);
  }
}
