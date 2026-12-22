/**
 * Side-view scene: Papa driving home. updateHome(q) moves the van, where q is how far
 * you have scrolled through the scene, from 0 to 1.
 */

const homeSvg = $('#side'),
  papaTag = $('#chip'),
  homeSection = $('#home');
let homeWidth, homeHeight, homeScale, groundY;
const wheelSvg = (x, r = 31) =>
  `<g transform="translate(${x} 0)"><circle r="${r}" cy="${-r}" fill="#101216"/><g class="wh"><circle r="${r * 0.56}" fill="#d5d9de"/><circle r="${r * 0.2}" fill="#101216"/>${[0, 72, 144, 216, 288].map((a) => `<rect x="-3" y="${-r * 0.52}" width="6" height="${r * 0.34}" fill="#7e858f" transform="rotate(${a})"/>`).join('')}</g></g>`;
function drawHome() {
  homeWidth = homeSvg.clientWidth;
  homeHeight = homeSvg.clientHeight;
  homeScale = clamp(
    Math.max(homeWidth / 1350, Math.min(homeWidth / 1000, homeHeight / 700)),
    0.6,
    1.25,
  );
  groundY = homeHeight - Math.max(44, homeHeight * 0.1);
  homeSvg.setAttribute('viewBox', `0 0 ${homeWidth} ${homeHeight}`);
  const tr = (x, s, c) =>
    `<g transform="translate(${x} 0) scale(${s})"><rect x="-6" y="-110" width="12" height="110" fill="#5a3d28"/><path d="M0-250C60-250 78-205 70-176 100-150 80-96 36-96H-36C-84-96-98-150-68-176-80-210-56-250 0-250Z" fill="${c}"/><path d="M-10-236C-50-230-62-196-52-176-80-160-76-122-50-112" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="9" stroke-linecap="round"/></g>`;
  homeSvg.innerHTML = `<rect y="${groundY}" width="${homeWidth}" height="${homeHeight}" fill="#17191e"/><g transform="translate(0 ${groundY + (homeHeight - groundY) * 0.5})"><path d="M0 0H${homeWidth}" stroke="#fff" stroke-width="5" stroke-dasharray="54 46"/></g>
 <g transform="translate(${homeWidth - (homeWidth < 760 ? 200 : 430) * (homeWidth < 760 ? 1 : homeScale)} ${groundY}) scale(${homeWidth < 760 ? homeScale * 0.98 : homeScale})">
  ${tr(395, 1.15, '#1b6d4b')}
  <rect x="0" y="-236" width="330" height="236" fill="#ff5c3d"/><path d="M-34-236L165-370 364-236Z" fill="#17191e"/><rect x="246" y="-370" width="38" height="96" fill="#17191e"/>
  <rect x="42" y="-150" width="78" height="150" fill="#0a5fe0"/><circle cx="106" cy="-72" r="5" fill="#fff"/>
  <g id="win" fill="#33404e"><rect x="166" y="-170" width="118" height="92"/><circle cx="165" cy="-292" r="22"/><rect x="52" y="-140" width="58" height="34"/></g><path d="M225-170V-78M166-124H284" stroke="#ff5c3d" stroke-width="7"/>
  <rect x="158" y="-78" width="134" height="13" fill="#17191e"/><rect x="22" y="-9" width="118" height="9" fill="#cfd3d8"/>
 </g>
 <g transform="translate(0 ${groundY}) scale(${homeScale})">${tr((homeWidth / homeScale) * 0.1, 0.8, '#227a4c')}${homeWidth > 760 ? tr((homeWidth / homeScale) * 0.2, 0.55, '#2f8a4e') : ''}</g>
 <g id="vg"><g transform="translate(-390 0)">
  <path d="M10-30V-176Q10-200 34-200H292Q312-200 322-184L356-122 384-108Q396-102 396-86V-30Z" fill="#fbfbf8"/><path d="M10-30V-96H392Q396-94 396-86V-30Z" fill="#0a5fe0"/><path d="M10-104H372" stroke="#ffc400" stroke-width="8"/>
  <path d="M262-184H290Q302-184 308-174L334-122H262Z" fill="#1b2430"/><path d="M276-184H288L272-130H262V-146Z" fill="#fff" opacity=".2"/><rect x="42" y="-180" width="88" height="56" rx="8" fill="#1b2430"/><rect x="146" y="-180" width="88" height="56" rx="8" fill="#1b2430"/>
  <circle cx="290" cy="-142" r="15" fill="#9a6240"/><path d="M272-122Q290-142 308-122Z" fill="#fbfbf8"/><path d="M275-147Q290-168 305-147Z" fill="#e8eaee"/>
  <path d="M250-196V-34M140-196V-34" stroke="#000" stroke-opacity=".15" stroke-width="3"/><rect x="222" y="-88" width="20" height="6" rx="3" fill="#fff"/><rect x="378" y="-84" width="16" height="22" rx="6" fill="#fff3c4"/><rect x="8" y="-84" width="10" height="26" fill="#ff3b30"/><rect x="4" y="-42" width="396" height="13" rx="5" fill="#2a2e36"/>
  <path d="M50-200V-212H220V-200" fill="none" stroke="#17191e" stroke-width="6"/><rect x="66" y="-236" width="72" height="26" rx="4" fill="#ff2d6b"/><rect x="144" y="-230" width="58" height="20" rx="4" fill="#157a3c"/>
  ${wheelSvg(84)}${wheelSvg(318)}</g></g>`;
}
let lastHomeProgress = -1;
function updateHome(q) {
  if (Math.abs(q - lastHomeProgress) < 0.0004) return;
  lastHomeProgress = q;
  const e = 1 - (1 - clamp(q / 0.8)) ** 1.8,
    vs = (homeWidth < 760 ? 0.68 : 1) * homeScale,
    end = homeWidth - (homeWidth < 760 ? 228 : 500 * homeScale),
    x = mix(-20, end, e),
    in_ = smoothstep(0.78, 0.86, q);
  $('#vg').setAttribute('transform', `translate(${x} ${groundY + 2}) scale(${vs})`);
  homeSvg.querySelectorAll('.wh').forEach((w) => {
    w.setAttribute('transform', `translate(0 -31) rotate(${(x / (31 * vs)) * 57.3})`);
  });
  $('#win').setAttribute('fill', in_ > 0.5 ? '#ffd34d' : '#33404e');
  const km = 4.2 * (1 - e);
  $('#hh').textContent = in_ > 0.5 ? 'Papa’s home' : 'Almost home';
  $('#chipt').textContent =
    in_ > 0.5
      ? 'At home'
      : km < 1
        ? Math.max(50, Math.round(km * 100) * 10) + ' m away'
        : km.toFixed(1) + ' km away';
  const cw = papaTag.offsetWidth,
    cx = clamp(x - 200 * vs - cw / 2, 14, homeWidth - cw - 14);
  papaTag.style.transform = `translate(${cx}px,${homeSection.firstElementChild.clientHeight - homeHeight + groundY - 240 * vs - 72}px)`;
}
