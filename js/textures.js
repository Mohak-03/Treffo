/**
 * Forest, trees, water and clouds, drawn once at load and reused on every frame.
 */

function makeForest(size, m, n, seed, rmin, rmax) {
  const c = makeCanvas(size, size),
    g = c.getContext('2d'),
    k = size / m;
  g.fillStyle = '#0f4a35';
  g.fillRect(0, 0, size, size);
  const T = [];
  for (let i = 0; i < n; i++)
    T.push([
      hash(i + seed) * m,
      hash(i * 3.3 + seed + 9) * m,
      mix(rmin, rmax, hash(i * 7.7 + seed)),
      hash(i * 1.9 + seed + 4),
    ]);
  for (const t of T)
    for (const ox of [-m, 0, m])
      for (const oy of [-m, 0, m]) {
        const x = t[0] + ox,
          y = t[1] + oy,
          r = t[2];
        if (x < -r * 2 || y < -r * 2 || x > m + r * 2 || y > m + r * 2) continue;
        drawTree(g, x * k, y * k, r * k, t[3]);
      }
  return c;
}
const TREE_COLOURS = ['#166046', '#1b6d4b', '#227a4c', '#2f8a4e', '#125540', '#3f9650'];
function drawTree(g, x, y, r, h) {
  g.fillStyle = 'rgba(3,30,28,.5)';
  g.beginPath();
  g.arc(x + r * 0.32, y + r * 0.36, r, 0, 7);
  g.fill();
  const col = TREE_COLOURS[Math.floor(h * TREE_COLOURS.length)];
  if (r < 5) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(190,240,140,.2)';
    g.beginPath();
    g.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, 7);
    g.fill();
    return;
  }
  g.fillStyle = col;
  g.beginPath();
  const L = 8;
  for (let i = 0; i < L; i++) {
    const a = (i / L) * 6.283 + h * 6;
    g.moveTo(x, y);
    g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, 0, 7);
  }
  g.arc(x, y, r * 0.75, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(185,236,130,.17)';
  for (let i = 0; i < 5; i++) {
    const a = 3.4 + i * 0.55;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.3, 0, 7);
    g.fill();
  }
  g.fillStyle = 'rgba(225,255,170,.16)';
  g.beginPath();
  g.arc(x - r * 0.3, y - r * 0.34, r * 0.26, 0, 7);
  g.fill();
}
const forestNear = makeForest(1024, 48, 230, 3, 2, 3.6),
  forestFar = makeForest(1024, 300, 5200, 71, 2.4, 4.6);
const treeSprites = [0, 1, 2, 3, 4, 5].map((i) => {
  const c = makeCanvas(150, 150);
  drawTree(c.getContext('2d'), 66, 66, 46, (i + 0.5) / 6);
  return c;
});
function makeWater(sz) {
  const c = makeCanvas(sz, sz),
    g = c.getContext('2d'),
    d = g.createImageData(sz, sz),
    P = 6.28318 / sz;
  for (let y = 0; y < sz; y++)
    for (let x = 0; x < sz; x++) {
      const u = x * P,
        v = y * P,
        a = u * 3 + 1.3 * Math.sin(v * 2 + Math.sin(u * 2)) + 0.6 * Math.sin(v * 5 + u * 3),
        b = v * 4 + 1.2 * Math.sin(u * 3 + Math.sin(v * 3)) + 0.5 * Math.sin(u * 7 - v * 2);
      let q = 1 - Math.abs(Math.sin(a) * 0.6 + Math.sin(b) * 0.6);
      q = Math.max(0, q);
      q = q ** 7;
      const i = (y * sz + x) * 4;
      d.data[i] = 190;
      d.data[i + 1] = 228;
      d.data[i + 2] = 255;
      d.data[i + 3] = q * 165;
    }
  g.putImageData(d, 0, 0);
  return c;
}
const waterTile = makeWater(384);
function makeCloud(seed) {
  const c = makeCanvas(512, 512),
    g = c.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const a = hash(i + seed) * 6.28,
      d = hash(i * 2.1 + seed) ** 0.8 * 150,
      x = 256 + Math.cos(a) * d * 1.15,
      y = 256 + Math.sin(a) * d * 0.75,
      r = mix(45, 95, hash(i * 5 + seed)),
      q = g.createRadialGradient(x - r * 0.1, y - r * 0.15, 0, x, y, r),
      s = y > 280 ? '222,230,242' : '255,255,255';
    q.addColorStop(0, `rgba(${s},.55)`);
    q.addColorStop(0.5, `rgba(${s},.26)`);
    q.addColorStop(1, `rgba(${s},0)`);
    g.fillStyle = q;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return c;
}
const cloudSprites = [makeCloud(1), makeCloud(20), makeCloud(40)];
