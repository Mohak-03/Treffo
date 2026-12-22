/**
 * Runs the page: reads the scroll position on every frame and updates both scenes and
 * the top bar. Load this last.
 */

const scrollProgress = (el) => {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / (r.height - innerHeight));
};
let driveProgress = scrollProgress(driveSection),
  homeProgress = 0,
  lastFrameTime = performance.now(),
  navIsLight = '',
  lastScrollY = 0;
function onFrame(n) {
  const dt = Math.min(0.05, (n - lastFrameTime) / 1000);
  lastFrameTime = n;
  const p = scrollProgress(driveSection),
    q = scrollProgress(homeSection),
    ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
  driveProgress += (p - driveProgress) * ease;
  homeProgress += (q - homeProgress) * ease;
  if (Math.abs(p - driveProgress) > 0.5) driveProgress = p;
  if (!reducedMotion) {
    animTime += dt;
    distanceDriven += dt * mix(7, 14, smoothstep(0.2, 0.6, driveProgress));
  }
  const dr = driveSection.getBoundingClientRect();
  if (dr.bottom > 0) {
    drawMap(driveProgress);
    updateCaptions(driveProgress);
  }
  const hr = homeSection.getBoundingClientRect();
  if (hr.top < innerHeight && hr.bottom > 0) updateHome(homeProgress);
  let on = dr.bottom > 40 && driveProgress > 0.185 && driveProgress < 0.9;
  for (const s of ['#who', '#privacy', 'footer']) {
    const r = $(s).getBoundingClientRect();
    if (r.top < 40 && r.bottom > 40) on = true;
  }
  const Y = scrollY;
  if (Math.abs(Y - lastScrollY) > 6) {
    $('#nav').classList.toggle('up', Y > lastScrollY && dr.bottom < innerHeight * 0.6);
    lastScrollY = Y;
  }
  if (on !== navIsLight) {
    navIsLight = on;
    $('#nav').classList.toggle('on', on);
  }
  requestAnimationFrame(onFrame);
}
let lastWidth = 0;
function onResize() {
  if (innerWidth === lastWidth && Math.abs(mapCanvas.clientHeight - mapHeight) < 2) return;
  lastWidth = innerWidth;
  resizeMap();
  drawHome();
  lastHomeProgress = -1;
}
addEventListener('resize', onResize);
onResize();
requestAnimationFrame(onFrame);
