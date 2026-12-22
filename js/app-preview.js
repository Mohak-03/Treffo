/**
 * Phone preview: the three tabs and the pins on its map.
 */

const PREVIEW_PINS = [
  [
    [150, 84, 'R', '#d42a20'],
    [168, 176, 'K', '#d6134f'],
    [142, 276, 'M', '#8f6400'],
    [140, 372, 'D', '#157a3c', 1],
  ],
  [[168, 190, 'K', '#d6134f']],
  [
    [70, 120, 'R', '#d42a20'],
    [166, 215, 'K', '#d6134f'],
    [84, 300, 'D', '#666a73', 2],
  ],
];
const routeXAt = (y) => {
  const e = $('#rt');
  let a = 0,
    b = e.getTotalLength();
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    e.getPointAtLength(m).y < y ? (a = m) : (b = m);
  }
  return e.getPointAtLength(a).x;
};
const previewTabs = $$('.tabs button'),
  previewSheets = $$('.sheet');
function showPreview(i) {
  previewTabs.forEach((t, j) => {
    t.setAttribute('aria-selected', i === j);
    t.tabIndex = i === j ? 0 : -1;
  });
  previewSheets.forEach((s, j) => s.classList.toggle('on', i === j));
  $('#phone').setAttribute('aria-labelledby', 't' + i);
  $('#pp').innerHTML = PREVIEW_PINS[i]
    .map(([x, y, n, c, s]) => {
      if (s !== 2) x = routeXAt(y);
      return `<g transform="translate(${x} ${y})"><path d="M-7 18H7L0 30Z" fill="${['#30d158', '#ff9500', '#9a9ca3'][s || 0]}"/><circle r="23" fill="${['#30d158', '#ff9500', '#9a9ca3'][s || 0]}"/><circle r="20" fill="#fff"/><circle r="17" fill="${c}"/><text y="5">${n}</text></g>`;
    })
    .join('');
}
previewTabs.forEach((t, i) => {
  t.onclick = () => showPreview(i);
  t.onkeydown = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) {
      e.preventDefault();
      const j = (i + d + 3) % 3;
      showPreview(j);
      previewTabs[j].focus();
    }
  };
});
showPreview(0);
