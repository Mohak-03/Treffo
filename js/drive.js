/**
 * Opening scroll scene. drawMap(p) paints one frame, where p is how far you have
 * scrolled through the scene, from 0 to 1.
 */

const mapCanvas = $('#map'),
  ctx = mapCanvas.getContext('2d'),
  driveSection = $('#drive');
let mapWidth = 0,
  mapHeight = 0,
  pixelRatio = 1,
  isPhone = false,
  startZoom = 18;
function resizeMap() {
  const r = mapCanvas.getBoundingClientRect();
  mapWidth = r.width;
  mapHeight = r.height;
  pixelRatio = Math.min(devicePixelRatio || 1, mapWidth > 900 ? 1.5 : 2);
  mapCanvas.width = mapWidth * pixelRatio;
  mapCanvas.height = mapHeight * pixelRatio;
  isPhone = mapWidth <= 760;
  startZoom = isPhone ? 17 : clamp(mapWidth / 46, 18, 32);
}
const ZOOM_KEYFRAMES = [
  [0, 1],
  [0.2, 1],
  [0.34, 0.62],
  [0.46, 0.24],
  [0.6, 0.1],
  [0.74, 0.052],
  [0.88, 0.04],
  [1, 0.028],
];
function zoomAt(p) {
  for (let i = 1; i < ZOOM_KEYFRAMES.length; i++)
    if (p <= ZOOM_KEYFRAMES[i][0]) {
      const [a, u] = ZOOM_KEYFRAMES[i - 1],
        [b, v] = ZOOM_KEYFRAMES[i],
        t = (p - a) / (b - a);
      return (
        startZoom * Math.exp(mix(Math.log(u), Math.log(v), t * t * (3 - 2 * t) * 0.5 + t * 0.5))
      );
    }
  return startZoom * ZOOM_KEYFRAMES.at(-1)[1];
}
let roadBend = 0.1;
const roadX = (y) =>
  roadBend * (46 * Math.sin(y / 170) + 17 * Math.sin(y / 71 + 2) + 90 * Math.sin(y / 610 + 1));
const coastOffset = (y) =>
  21 +
  7 * Math.sin(y / 37) +
  4 * Math.sin(y / 13.7 + 1) +
  2 * Math.sin(y / 5.3) +
  70 * Math.max(0, Math.sin(y / 210 + 0.6)) ** 2 +
  40 * Math.max(0, Math.sin(y / 97 + 3)) ** 3;
const crew = [
  { n: 'R', c: '#d42a20', v: vehicles.bike, o: 0, l: 1.3 },
  { n: 'K', c: '#d6134f', v: vehicles.pink, o: 5.2, l: 2.8 },
  { n: 'M', c: '#8f6400', v: vehicles.car, o: 12.6, l: 2 },
  { n: 'A', c: '#0a5fe0', v: vehicles.van, o: 22.5, l: 2 },
  { n: 'D', c: '#157a3c', v: vehicles.rick, o: 33, l: 2 },
];
const FAR_SPACING = [0, 0.1, 0.19, 0.285, 0.56];
let animTime = 0,
  distanceDriven = 0;
function coastBand(off, wob, step, ya, yb, sx, sy) {
  ctx.beginPath();
  ctx.moveTo(-50, sy(ya) + 60);
  for (let y = ya; y <= yb + step; y += step)
    ctx.lineTo(
      sx(
        roadX(y) +
          coastOffset(y) +
          off +
          wob * Math.sin(y / (9 + off * 0.3) + off + animTime * 0.5),
      ),
      sy(y),
    );
  ctx.lineTo(-50, sy(yb) - 60);
  ctx.closePath();
}
function worldPattern(img, m, z, sx, sy, dx = 0, dy = 0) {
  const p = ctx.createPattern(img, 'repeat'),
    k = (m * z) / img.width;
  p.setTransform(new DOMMatrix([k, 0, 0, k, (sx(0) % (m * z)) + dx, (sy(0) % (m * z)) + dy]));
  return p;
}
function traceRoad(step, ya, yb, sx, sy, off = 0) {
  ctx.beginPath();
  for (let y = ya; y <= yb + step; y += step) ctx.lineTo(sx(roadX(y) + off), sy(y));
}

function drawMap(p) {
  const z = zoomAt(p),
    w = smoothstep(0.1, 0.2, p);
  roadBend = mix(0.07, 1, smoothstep(0.12, 0.42, p));
  const ax = mapWidth * mix(isPhone ? 0.78 : 0.55, isPhone ? 0.5 : 0.5, smoothstep(0.1, 0.24, p)),
    ay =
      mapHeight *
      (isPhone
        ? mix(0.2, mapHeight < 700 ? 0.5 : 0.46, smoothstep(0.68, 0.75, p))
        : mix(0.24, 0.2, smoothstep(0.2, 0.7, p)));
  const cy = distanceDriven + p * 620,
    far = smoothstep(0.38, 0.74, p),
    cx =
      mix(
        roadX(cy - (mapHeight * 0.3) / z),
        mix(roadX(cy), roadBend * 90 * Math.sin(cy / 610 + 1), 0.6),
        far,
      ) +
      far * mix(0, isPhone ? 20 : 40, far);
  const sx = (x) => ax + (x - cx) * z,
    sy = (y) => ay - (y - cy) * z,
    ya = cy - (mapHeight - ay) / z - 6,
    yb = cy + ay / z + 6,
    step = Math.max(0.8, 4 / z);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = '#eceeef';
  ctx.fillRect(0, 0, mapWidth, mapHeight);
  const road = (paper) => {
    ctx.lineJoin = 'round';
    const rw = Math.max(8.4 * z, 5);
    if (!paper) {
      traceRoad(step, ya, yb, sx, sy);
      ctx.strokeStyle = '#b7a37c';
      ctx.lineWidth = rw * 1.36;
      ctx.stroke();
      if (z < 6) {
        traceRoad(step, ya, yb, sx, sy);
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.75 * (1 - smoothstep(3, 6, z)) + ')';
        ctx.lineWidth = rw + 4;
        ctx.stroke();
      }
    }
    traceRoad(step, ya, yb, sx, sy);
    ctx.strokeStyle = '#17191e';
    ctx.lineWidth = rw;
    ctx.stroke();
    if (z > 3) {
      ctx.globalAlpha = smoothstep(3, 6, z);
      for (const o of [-3.8, 3.8]) {
        traceRoad(step, ya, yb, sx, sy, o);
        ctx.strokeStyle = '#e9ebee';
        ctx.lineWidth = 0.13 * z;
        ctx.stroke();
      }
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 0.22 * z;
      ctx.beginPath();
      for (let y = Math.floor(ya / 8) * 8; y < yb; y += 8) {
        ctx.moveTo(sx(roadX(y)), sy(y));
        ctx.lineTo(sx(roadX(y + 3.6)), sy(y + 3.6));
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };
  if (w < 1) road(true);
  if (w > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, mapHeight * (1 - w), mapWidth, mapHeight);
    ctx.clip();
    const q = ctx.createLinearGradient(0, 0, mapWidth, mapHeight);
    q.addColorStop(0, '#0b49d6');
    q.addColorStop(1, '#06269a');
    ctx.fillStyle = q;
    ctx.fillRect(0, 0, mapWidth, mapHeight);
    for (const [o, wb, c] of [
      [150, 12, 'rgba(18,98,226,.45)'],
      [78, 8, 'rgba(16,118,230,.6)'],
      [40, 5, 'rgba(18,150,226,.7)'],
      [19, 3, 'rgba(40,190,214,.8)'],
      [8, 1.5, 'rgba(120,226,214,.85)'],
    ]) {
      coastBand(o, wb, step, ya, yb, sx, sy);
      ctx.fillStyle = c;
      ctx.fill();
    }
    ctx.globalAlpha = 0.5 * smoothstep(1.2, 6, z) + 0.12;
    ctx.fillStyle = worldPattern(waterTile, 34, z, sx, sy, (animTime * 0.7 * z) % (34 * z), 0);
    ctx.fillRect(0, 0, mapWidth, mapHeight);
    ctx.globalAlpha = 0.32 * (1 - smoothstep(6, 14, z));
    ctx.fillStyle = worldPattern(waterTile, 210, z, sx, sy, (-animTime * 1.2 * z) % (210 * z), 0);
    ctx.fillRect(0, 0, mapWidth, mapHeight);
    ctx.globalAlpha = 1;
    // boats
    if (z < 9)
      for (let i = Math.floor(ya / 130); i <= yb / 130; i++) {
        const y = i * 130 + hash(i) * 70 + animTime * 2 * (hash(i + 5) - 0.5),
          x = roadX(y) + coastOffset(y) + 60 + hash(i + 2) * 170,
          s = Math.max(z * 8, 7),
          X = sx(x),
          Y = sy(y);
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.lineWidth = Math.max(1, s * 0.09);
        ctx.beginPath();
        ctx.moveTo(X, Y - s * 0.4);
        ctx.lineTo(X - s * 0.75, Y + s * 2);
        ctx.moveTo(X, Y - s * 0.4);
        ctx.lineTo(X + s * 0.75, Y + s * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(X, Y - s * 0.7);
        ctx.quadraticCurveTo(X + s * 0.42, Y, X + s * 0.24, Y + s * 0.6);
        ctx.lineTo(X - s * 0.24, Y + s * 0.6);
        ctx.quadraticCurveTo(X - s * 0.42, Y, X, Y - s * 0.7);
        ctx.fillStyle = ['#fff', '#ffc400', '#ff3b30'][Math.abs(i) % 3];
        ctx.fill();
      }
    // foam and beach
    for (let k = 0; k < 3; k++) {
      const f = (animTime * 0.13 + k / 3) % 1;
      coastBand(mix(11, 1, f), 1.6, step, ya, yb, sx, sy);
      ctx.strokeStyle = `rgba(255,255,255,${0.75 * Math.sin(f * 3.14)})`;
      ctx.lineWidth = Math.max(1, mix(0.3, 1, f) * z);
      ctx.stroke();
    }
    coastBand(1.2, 0.5, step, ya, yb, sx, sy);
    ctx.fillStyle = '#fff';
    ctx.fill();
    coastBand(0, 0.4, step, ya, yb, sx, sy);
    ctx.fillStyle = '#cdb489';
    ctx.fill();
    coastBand(-1.8, 0.4, step, ya, yb, sx, sy);
    ctx.fillStyle = '#efdcb0';
    ctx.fill();
    coastBand(-8, 1.4, step, ya, yb, sx, sy);
    ctx.fillStyle = '#0f4a35';
    ctx.fill();
    const nr = smoothstep(4, 9, z);
    if (nr < 1) {
      ctx.fillStyle = worldPattern(forestFar, 300, z, sx, sy);
      ctx.fill();
    }
    if (nr > 0) {
      ctx.globalAlpha = nr;
      ctx.fillStyle = worldPattern(forestNear, 48, z, sx, sy);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (z < 9) {
      ctx.save();
      ctx.clip();
      const fa = 1 - smoothstep(5, 9, z);
      for (let i = Math.floor(ya / 210) - 1; i <= yb / 210 + 1; i++) {
        const y = i * 210 + hash(i + 30) * 80,
          bx = roadX(y) - 70 - hash(i + 9) * 160;
        ctx.globalAlpha = fa;
        const cs = ['#9cc04a', '#c8c552', '#6fae4c', '#b5a24a'];
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < 3; b++) {
            if (hash(i * 31 + a * 7 + b) < 0.2) continue;
            ctx.fillStyle = cs[Math.floor(hash(i * 17 + a * 3 + b * 5) * 4)];
            const X = bx - a * 30,
              Y = y + b * 25;
            ctx.save();
            ctx.translate(sx(X), sy(Y));
            ctx.rotate(0.2 * (hash(i) - 0.5));
            ctx.fillRect(0, 0, 28 * z, 23 * z);
            ctx.fillStyle = 'rgba(20,60,20,.16)';
            if (z > 1)
              for (let s = 0; s < 6; s++) ctx.fillRect(0, (s * 4 + 1) * z, 28 * z, 1.3 * z);
            ctx.restore();
          }
        ctx.strokeStyle = '#d9c79c';
        ctx.lineWidth = Math.max(1.2, 3.4 * z);
        ctx.beginPath();
        ctx.moveTo(sx(roadX(y - 20)), sy(y - 20));
        ctx.quadraticCurveTo(sx(bx + 40), sy(y - 34), sx(bx - 110), sy(y - 12));
        ctx.stroke();
        for (let h = 0; h < 16; h++) {
          const X = bx + 34 - hash(i * 13 + h) * 120,
            Y = y - 24 + (hash(i * 19 + h * 2) - 0.5) * 34,
            s = (6 + hash(h + i) * 5) * z;
          ctx.save();
          ctx.translate(sx(X), sy(Y));
          ctx.rotate((hash(h * 3 + i) - 0.5) * 0.7);
          ctx.fillStyle = 'rgba(3,30,28,.4)';
          ctx.fillRect(s * 0.12, s * 0.16, s, s * 0.75);
          ctx.fillStyle = '#c9502f';
          ctx.fillRect(0, 0, s, s * 0.38);
          ctx.fillStyle = '#e8744a';
          ctx.fillRect(0, s * 0.37, s, s * 0.38);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    road(false);
    if (z > 3.2) {
      ctx.globalAlpha = smoothstep(3.2, 5.5, z);
      const T = (x, y, r, h) => {
        const s = (r * z * 150) / 46;
        ctx.drawImage(treeSprites[Math.floor(h * 6)], sx(x) - s * 0.44, sy(y) - s * 0.44, s, s);
      };
      for (let i = Math.floor(yb / 3.1); i >= ya / 3.1 - 1; i--) {
        const y = i * 3.1,
          h = hash(i),
          r = 1.6 + h * 1.5;
        if (
          ![0, 1, 2].some((o) => {
            const v = Math.floor(y / 210) - 1 + o;
            return Math.abs(y - (v * 210 + hash(v + 30) * 80 - 20)) < 8;
          })
        )
          T(roadX(y) - 7.2 - r * 0.75 - h * 1.6, y, r, hash(i + 0.5));
        if (coastOffset(y) > 19)
          T(roadX(y) + 7.2 + r * 0.6 + hash(i + 7), y + 1, r * 0.85, hash(i + 3.5));
        if (coastOffset(y) > 25)
          T(roadX(y) + coastOffset(y) - 9.6 + h * 2.4, y, r * 0.9, hash(i + 1.5));
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (w < 1) {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fillRect(0, mapHeight * (1 - w) - 3, mapWidth, 4);
    }
  }
  // shade behind the words
  const sh = (x0, y0, x1, y1, a) => {
    if (a <= 0) return;
    const q = ctx.createLinearGradient(x0, y0, x1, y1);
    q.addColorStop(0, `rgba(2,24,38,${a})`);
    q.addColorStop(0.5, `rgba(2,24,38,${a * 0.75})`);
    q.addColorStop(1, 'rgba(2,24,38,0)');
    ctx.fillStyle = q;
    ctx.fillRect(0, 0, mapWidth, mapHeight);
  };
  const e1 = smoothstep(0.19, 0.23, p) * (1 - smoothstep(0.33, 0.37, p)),
    e2 = smoothstep(0.38, 0.46, p) * (1 - smoothstep(0.68, 0.73, p)),
    e3 = smoothstep(0.71, 0.76, p) * (1 - smoothstep(0.85, 0.89, p));
  if (isPhone) {
    sh(0, mapHeight, 0, mapHeight * 0.45, e1 * 0.95);
    sh(0, 0, 0, mapHeight * 0.44, e3 * 0.97);
  } else {
    sh(0, 0, mapWidth * 0.5, 0, Math.max(e1, e2, e3) * 0.82);
    sh(mapWidth, 0, mapWidth * 0.58, 0, e2 * 0.7);
  }
  // the app's blue route
  const rt = smoothstep(0.36, 0.44, p);
  if (rt > 0) {
    const e = cy + (ay / z) * rt + 5;
    traceRoad(step, cy - (FAR_SPACING[4] * (isPhone ? 0.76 : 1) * mapHeight) / z, e, sx, sy);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,255,255,${rt})`;
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = `rgba(10,132,255,${rt})`;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  const ca = smoothstep(0.66, 0.76, p),
    cc = smoothstep(0.84, 0.97, p);
  const clouds = (big) => {
    for (let i = big ? 4 : 0; i < (big ? 30 : 4); i++) {
      const a = big ? cc : ca * 0.75;
      if (a <= 0) continue;
      const s =
          Math.max(mapWidth, mapHeight * 0.7) *
          (big ? mix(0.5, 1.25, hash(i + 3)) : 0.4) *
          (1 + cc * 0.9),
        dir = hash(i * 3.1) > 0.5 ? 1 : -1,
        X =
          (big ? hash(i * 7.3) : [1.06, 1.02, -0.06, 0.42][i]) * mapWidth +
          (big ? (1 - cc) * mapWidth * 0.9 * dir : 0) +
          Math.sin(animTime * 0.1 + i) * 10,
        Y = (big ? hash(i * 11.9) : [0.46, 0.98, 1.12, 1.16][i]) * mapHeight;
      ctx.globalAlpha = a;
      ctx.drawImage(cloudSprites[i % 3], X - s / 2, Y - s / 2, s, s);
    }
    if (big) {
      ctx.globalAlpha = smoothstep(0.93, 0.995, p);
      ctx.fillStyle = '#eceeef';
      ctx.fillRect(0, 0, mapWidth, mapHeight);
    }
    ctx.globalAlpha = 1;
  };
  clouds(0);
  // people
  const pinA = smoothstep(0.355, 0.395, p),
    spr = 1 - smoothstep(0.345, 0.385, p),
    sp = smoothstep(0.31, 0.42, p),
    st = smoothstep(0.7, 0.75, p) * (1 - smoothstep(0.86, 0.9, p));
  for (const pass of [0, 1])
    for (let i = 4; i >= 0; i--) {
      const c = crew[i],
        o = mix(c.o, Math.max(c.o, (FAR_SPACING[i] * (isPhone ? 0.76 : 1) * mapHeight) / z), sp),
        y = cy - o,
        a = Math.atan2(roadX(y + 1) - roadX(y - 1), 2),
        X = sx(roadX(y) + c.l * (1 - sp * 0.6)),
        Y = sy(y);
      if (Y > mapHeight + 90 || Y < -90) continue;
      if (!pass && spr > 0) {
        const k = 1.24 * Math.max(z, 3.2);
        ctx.save();
        ctx.globalAlpha = spr;
        ctx.translate(X, Y);
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = 'rgba(0,0,0,.34)';
        roundedRect(
          ctx,
          -c.v.w * 0.34 * k + 0.28 * k,
          -c.v.h * 0.42 * k + 0.34 * k,
          c.v.w * 0.72 * k,
          c.v.h * 0.86 * k,
          0.4 * k,
        );
        ctx.fill();
        ctx.drawImage(c.v, (-c.v.w * k) / 2, (-c.v.h * k) / 2, c.v.w * k, c.v.h * k);
        ctx.restore();
        ctx.restore();
      }
      if (pass && pinA > 0) {
        const big = i == 4 ? 1 + st * 0.35 : 1,
          R = (isPhone ? 17 : 20) * big,
          up = mix(c.v.h * 0.62 * 1.24 * Math.max(z, 3.2) + R + 10, R + 11, 1 - spr);
        const py = Y - up * pinA;
        ctx.globalAlpha = pinA;
        const ring = i == 4 && st > 0.5 ? '#ff9500' : '#30d158';
        if (!reducedMotion) {
          const f = (animTime * 0.55 + i * 0.2) % 1;
          ctx.beginPath();
          ctx.arc(X, Y, 6 + f * 34, 0, 7);
          ctx.strokeStyle = ring;
          ctx.globalAlpha = pinA * (1 - f) * 0.9;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.globalAlpha = pinA;
        }
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.moveTo(X - 8, py + R);
        ctx.lineTo(X + 8, py + R);
        ctx.lineTo(X, py + R + 12);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(X, py, R + 5, 0, 7);
        ctx.fillStyle = ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(X, py, R + 2, 0, 7);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(X, py, R - 1, 0, 7);
        ctx.fillStyle = c.c;
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `700 ${R * 0.95}px "Hanken Grotesk",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.n, X, py + 1);
        if (i == 4 && st > 0) {
          ctx.globalAlpha = st;
          ctx.font = '700 16px "Hanken Grotesk",sans-serif';
          const tx = 'Fuel stop',
            tw = ctx.measureText(tx).width + 30,
            left = X > mapWidth - tw - 60,
            bx = left ? X - R - 14 - tw : X + R + 14;
          roundedRect(ctx, bx, py - 19, tw, 38, 19, '#ff9500');
          ctx.fillStyle = '#241400';
          ctx.fillText(tx, bx + tw / 2, py + 1);
        }
        ctx.globalAlpha = 1;
      }
    }
  clouds(1);
}

const captions = $$('#drive .sc');
function updateCaptions(p) {
  for (const e of captions) {
    const a = +((isPhone && e.dataset.ma) || e.dataset.a),
      b = +((isPhone && e.dataset.mb) || e.dataset.b),
      f = 0.022,
      o = clamp((p - a) / f) * (1 - clamp((p - b) / f + (isPhone && e.dataset.ma ? 1 : 0)));
    e.style.opacity = o;
    e.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    e.style.transform = e.classList.contains('hero')
      ? `translateY(${-smoothstep(b, b + f, p) * 30}px)`
      : isPhone && e.dataset.ma
        ? `translateY(${(1 - clamp((p - a) / f)) * 50}px)`
        : '';
  }
}
