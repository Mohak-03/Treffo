/**
 * The vehicles, seen from above. Each is drawn in metres onto its own small canvas,
 * then reused on the map, in the lanes and on the download strip.
 */

const PIXELS_PER_METRE = 56;
function roundedRect(g, x, y, w, h, r, f) {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
}
function polygon(g, p, f) {
  g.beginPath();
  p.forEach((a, i) => (i ? g.lineTo(...a) : g.moveTo(...a)));
  g.closePath();
  g.fillStyle = f;
  g.fill();
}
function makeSprite(w, h, draw) {
  const c = makeCanvas(w * PIXELS_PER_METRE, h * PIXELS_PER_METRE),
    g = c.getContext('2d');
  g.scale(PIXELS_PER_METRE, PIXELS_PER_METRE);
  g.translate(w / 2, h / 2);
  draw(g);
  c.w = w;
  c.h = h;
  return c;
}
function drawCar(col, dark, rack) {
  return makeSprite(2.4, 4.6, (g) => {
    for (const [x, y] of [
      [-1, -1.35],
      [0.76, -1.35],
      [-1, 1.1],
      [0.76, 1.1],
    ])
      roundedRect(g, x, y, 0.24, 0.68, 0.08, '#0b0c0f');
    roundedRect(g, -0.93, -2.1, 1.86, 4.2, 0.52, dark);
    roundedRect(g, -0.88, -2.1, 1.76, 4.12, 0.5, col);
    roundedRect(g, -0.6, -1.98, 1.2, 0.9, 0.3, 'rgba(255,255,255,.16)');
    g.strokeStyle = 'rgba(0,0,0,.18)';
    g.lineWidth = 0.03;
    g.beginPath();
    g.moveTo(-0.5, -1.95);
    g.lineTo(-0.62, -0.98);
    g.moveTo(0.5, -1.95);
    g.lineTo(0.62, -0.98);
    g.stroke();
    polygon(
      g,
      [
        [-0.72, -1],
        [0.72, -1],
        [0.6, -0.42],
        [-0.6, -0.42],
      ],
      '#1b2430',
    );
    polygon(
      g,
      [
        [-0.6, 1.3],
        [0.6, 1.3],
        [0.7, 1.68],
        [-0.7, 1.68],
      ],
      '#1b2430',
    );
    polygon(
      g,
      [
        [-0.8, -0.86],
        [-0.68, -0.36],
        [-0.68, 1.2],
        [-0.8, 1.44],
      ],
      '#1b2430',
    );
    polygon(
      g,
      [
        [0.8, -0.86],
        [0.68, -0.36],
        [0.68, 1.2],
        [0.8, 1.44],
      ],
      '#1b2430',
    );
    roundedRect(g, -0.62, -0.4, 1.24, 1.66, 0.16, col);
    roundedRect(g, -0.56, -0.34, 0.5, 1.54, 0.14, 'rgba(255,255,255,.2)');
    polygon(
      g,
      [
        [-0.6, -0.96],
        [-0.2, -0.96],
        [-0.36, -0.46],
        [-0.55, -0.46],
      ],
      'rgba(255,255,255,.22)',
    );
    roundedRect(g, -1.08, -0.86, 0.2, 0.22, 0.07, dark);
    roundedRect(g, 0.88, -0.86, 0.2, 0.22, 0.07, dark);
    roundedRect(g, -0.8, -2.08, 0.38, 0.2, 0.09, '#fff8dc');
    roundedRect(g, 0.42, -2.08, 0.38, 0.2, 0.09, '#fff8dc');
    roundedRect(g, -0.8, 1.9, 0.36, 0.12, 0.05, '#8d0c08');
    roundedRect(g, 0.44, 1.9, 0.36, 0.12, 0.05, '#8d0c08');
    if (rack) {
      g.fillStyle = '#22252b';
      for (const y of [-0.15, 0.9]) g.fillRect(-0.66, y, 1.32, 0.07);
      roundedRect(g, -0.5, -0.08, 0.62, 0.92, 0.08, '#7a4a24');
      roundedRect(g, 0.16, 0, 0.36, 0.76, 0.08, '#1f7a5a');
      g.fillStyle = '#e9dcc0';
      g.fillRect(-0.5, 0.14, 0.62, 0.06);
      g.fillRect(-0.5, 0.56, 0.62, 0.06);
    }
  });
}
function drawVan() {
  return makeSprite(2.7, 6, (g) => {
    for (const [x, y] of [
      [-1.12, -1.9],
      [0.86, -1.9],
      [-1.12, 1.4],
      [0.86, 1.4],
    ])
      roundedRect(g, x, y, 0.26, 0.78, 0.08, '#0b0c0f');
    roundedRect(g, -1.04, -2.8, 2.08, 5.6, 0.44, '#b9bfc6');
    roundedRect(g, -1, -2.8, 2, 5.5, 0.42, '#fbfbf8');
    roundedRect(g, -0.86, -2.72, 1.72, 0.5, 0.3, '#0a5fe0');
    polygon(
      g,
      [
        [-0.84, -2.2],
        [0.84, -2.2],
        [0.74, -1.62],
        [-0.74, -1.62],
      ],
      '#1b2430',
    );
    polygon(
      g,
      [
        [-0.72, -2.16],
        [-0.2, -2.16],
        [-0.34, -1.66],
        [-0.64, -1.66],
      ],
      'rgba(255,255,255,.22)',
    );
    g.fillStyle = '#0a5fe0';
    g.fillRect(-1, -1.5, 0.2, 4);
    g.fillRect(0.8, -1.5, 0.2, 4);
    roundedRect(g, -0.56, -1.2, 1.12, 0.86, 0.1, '#d9dde1');
    roundedRect(g, -0.48, -1.12, 0.96, 0.7, 0.07, '#33404e');
    roundedRect(g, -0.62, -0.05, 1.24, 1.74, 0.06, '#17305f');
    g.strokeStyle = '#4f78bd';
    g.lineWidth = 0.03;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(-0.62 + i * 0.31, -0.05);
      g.lineTo(-0.62 + i * 0.31, 1.69);
      g.stroke();
    }
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(-0.62, -0.05 + i * 0.435);
      g.lineTo(0.62, -0.05 + i * 0.435);
      g.stroke();
    }
    roundedRect(g, -0.4, 1.95, 0.8, 0.46, 0.1, '#c9ced4');
    roundedRect(g, -1.24, -2, 0.22, 0.26, 0.07, '#33404e');
    roundedRect(g, 1.02, -2, 0.22, 0.26, 0.07, '#33404e');
    roundedRect(g, -0.86, 2.6, 0.36, 0.12, 0.05, '#c21a12');
    roundedRect(g, 0.5, 2.6, 0.36, 0.12, 0.05, '#c21a12');
  });
}
function drawBike(col, hel) {
  return makeSprite(1.5, 2.7, (g) => {
    roundedRect(g, -0.1, -1.22, 0.2, 0.66, 0.1, '#0b0c0f');
    roundedRect(g, -0.12, 0.62, 0.24, 0.66, 0.1, '#0b0c0f');
    roundedRect(g, -0.2, -0.86, 0.4, 0.4, 0.16, col);
    roundedRect(g, -0.13, -1, 0.26, 0.18, 0.08, '#fff8dc');
    g.strokeStyle = '#22252b';
    g.lineWidth = 0.08;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-0.5, -0.42);
    g.lineTo(-0.16, -0.62);
    g.lineTo(0.16, -0.62);
    g.lineTo(0.5, -0.42);
    g.stroke();
    roundedRect(g, -0.22, -0.5, 0.44, 0.6, 0.18, col);
    roundedRect(g, -0.18, 0.1, 0.36, 0.86, 0.14, '#22252b');
    roundedRect(g, -0.34, 0.62, 0.68, 0.42, 0.1, '#3a3f48');
    roundedRect(g, -0.1, 1, 0.2, 0.1, 0.04, '#d8190f');
    g.strokeStyle = '#2c4a7c';
    g.lineWidth = 0.22;
    g.beginPath();
    g.moveTo(-0.18, 0.36);
    g.lineTo(-0.36, -0.02);
    g.moveTo(0.18, 0.36);
    g.lineTo(0.36, -0.02);
    g.stroke();
    g.strokeStyle = hel;
    g.lineWidth = 0.19;
    g.beginPath();
    g.moveTo(-0.26, 0.1);
    g.lineTo(-0.5, -0.36);
    g.moveTo(0.26, 0.1);
    g.lineTo(0.5, -0.36);
    g.stroke();
    roundedRect(g, -0.36, 0, 0.72, 0.46, 0.2, hel);
    roundedRect(g, -0.24, 0.14, 0.48, 0.44, 0.12, '#1f242c');
    g.beginPath();
    g.arc(0, -0.06, 0.25, 0, 7);
    g.fillStyle = '#fff';
    g.fill();
    g.beginPath();
    g.arc(0, -0.05, 0.21, 0, 7);
    g.fillStyle = col;
    g.fill();
    roundedRect(g, -0.19, -0.28, 0.38, 0.12, 0.06, '#10141b');
  });
}
function drawRickshaw() {
  return makeSprite(1.9, 3.4, (g) => {
    roundedRect(g, -0.1, -1.52, 0.2, 0.5, 0.08, '#0b0c0f');
    roundedRect(g, -0.78, 0.62, 0.2, 0.6, 0.07, '#0b0c0f');
    roundedRect(g, 0.58, 0.62, 0.2, 0.6, 0.07, '#0b0c0f');
    g.beginPath();
    g.moveTo(-0.3, -1.32);
    g.quadraticCurveTo(0, -1.6, 0.3, -1.32);
    g.lineTo(0.66, -0.7);
    g.lineTo(0.7, 1.36);
    g.quadraticCurveTo(0, 1.56, -0.7, 1.36);
    g.lineTo(-0.66, -0.7);
    g.closePath();
    g.fillStyle = '#157a3c';
    g.fill();
    polygon(
      g,
      [
        [-0.44, -1],
        [0.44, -1],
        [0.58, -0.62],
        [-0.58, -0.62],
      ],
      '#1b2430',
    );
    g.beginPath();
    g.moveTo(-0.56, -0.72);
    g.quadraticCurveTo(0, -0.92, 0.56, -0.72);
    g.lineTo(0.64, 1.18);
    g.quadraticCurveTo(0, 1.32, -0.64, 1.18);
    g.closePath();
    g.fillStyle = '#ffc400';
    g.fill();
    g.strokeStyle = 'rgba(90,60,0,.35)';
    g.lineWidth = 0.04;
    for (const y of [-0.3, 0.2, 0.7]) {
      g.beginPath();
      g.moveTo(-0.6, y);
      g.quadraticCurveTo(0, y - 0.12, 0.6, y);
      g.stroke();
    }
    roundedRect(g, -0.4, -0.6, 0.24, 1.7, 0.1, 'rgba(255,255,255,.3)');
    roundedRect(g, -0.9, -0.74, 0.2, 0.18, 0.05, '#22252b');
    roundedRect(g, 0.7, -0.74, 0.2, 0.18, 0.05, '#22252b');
  });
}
const vehicles = {
  car: drawCar('#ffc400', '#b98b00', 1),
  red: drawCar('#ff3b30', '#a81810', 1),
  bike: drawBike('#ff3b30', '#20262f'),
  pink: drawBike('#ff2d6b', '#f2f4f7'),
  rick: drawRickshaw(),
  van: drawVan(),
};
$$('img[data-v]').forEach(
  (i) =>
    (i.src =
      vehicles[{ car: 'car', bike: 'bike', rick: 'rick', van: 'van' }[i.dataset.v]].toDataURL()),
);
$('#strip').innerHTML = [
  ['bike', 84, 27],
  ['pink', 74, 73],
  ['car', 58, 28],
  ['van', 36, 72],
  ['rick', 13, 28],
]
  .map(
    ([v, l, t]) =>
      `<img alt="" src="${vehicles[v].toDataURL()}" style="--h:${vehicles[v].h * stripScale()}px;--l:${l}%;--t:${t}%">`,
  )
  .join('');
function stripScale() {
  return clamp(innerWidth * 0.031, 15, 38);
}
