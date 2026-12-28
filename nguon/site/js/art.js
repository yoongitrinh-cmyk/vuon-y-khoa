/* Hình vẽ: mèo Bông, con vật của từng khoa, hoa theo từng giai đoạn, bốn ngôi nhà, hộp quà, sao, biểu tượng. Bạn thú sưu tầm nằm ở ban-thu.js. */
const INK = '#4a2b45';
const eyes = (x1, x2, y, m = 'ok', r = 4.2) => m === 'vui'
  ? [x1, x2].map(x => `<path d="M${x - 5} ${y + 2}q5 -8 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')
  : m === 'ngu'
  ? [x1, x2].map(x => `<path d="M${x - 5} ${y - 1}q5 6 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')
  : [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + 1.4}" cy="${y - 1.6}" r="1.5" fill="#fff"/>`).join('');
const cheeks = (x1, x2, y, c = '#ff9fb6') => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="3.8" fill="${c}" opacity=".75"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="3.8" fill="${c}" opacity=".75"/>`;
const mouth = (x, y, m = 'ok') => m === 'buon'
  ? `<path d="M${x - 5} ${y + 4}q5 -6 10 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
  : m === 'vui'
  ? `<path d="M${x - 6} ${y}h12q0 9 -6 9t-6 -9z" fill="#c9376a"/>`
  : `<path d="M${x - 6} ${y}q3 5 6 0q3 5 6 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (vb, body, cls = '', label = '') => `<svg class="${cls}" viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

/* Mèo Bông, bác sĩ thực tập của khu vườn */
function cat(m = 'ok', cls = 'cat') {
  const e = m === 'buon' ? 'ok' : m;
  return svg('0 0 200 220', `
  <ellipse cx="100" cy="212" rx="62" ry="7" fill="${INK}" opacity=".13"/>
  <path class="tail" d="M150 188c34 2 40-34 22-48c-8-6-17 3-11 10c10 12 2 24-18 22z" fill="#f7b27a"/>
  <path d="M52 206c-8-52 14-84 48-84s56 32 48 84z" fill="#fff"/>
  <path d="M118 126c22 10 36 38 30 80h-28c10-28 8-58-2-80z" fill="#eaf1fb"/>
  <path d="M100 206v-60" stroke="#cbdaf0" stroke-width="2.5"/>
  <circle cx="106" cy="172" r="2.6" fill="#8fb4de"/><circle cx="106" cy="188" r="2.6" fill="#8fb4de"/>
  <rect x="118" y="164" width="20" height="17" rx="4" fill="#dbe8f9"/><path d="M128 167v10M123 172h10" stroke="#e2507f" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="74" cy="206" rx="17" ry="8" fill="#fff7ef"/><ellipse cx="126" cy="206" rx="17" ry="8" fill="#fff7ef"/>
  <path d="M46 58L42 16q0-6 6-3l34 20z" fill="#f7b27a"/><path d="M154 58l4-42q0-6-6-3l-34 20z" fill="#fff7ef"/>
  <path d="M52 48l-2-22 19 12z" fill="#ffc2cf"/><path d="M148 48l2-22-19 12z" fill="#ffc2cf"/>
  <path d="M100 26c40 0 64 22 64 54s-26 52-64 52s-64-20-64-52s24-54 64-54z" fill="#fff7ef"/>
  <path d="M42 56c9-20 30-30 58-30c-4 20-14 36-30 40c-14 3-26-2-28-10z" fill="#f7b27a"/>
  <path d="M150 104c-10 18-28 26-50 26c34 2 60-12 64-44c0 7-6 12-14 18z" fill="#f3ddd0" opacity=".8"/>
  ${eyes(74, 126, 84, e, 6)}${cheeks(58, 142, 99)}
  <path d="M95 92h10l-5 6z" fill="#ff8fab"/>${mouth(100, 99, m === 'vui' ? 'vui' : m === 'buon' ? 'buon' : 'ok')}
  <path d="M28 88l18 4M28 102l18-1M172 88l-18 4M172 102l-18-1" stroke="#d9bfae" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M72 128c-4 22 8 34 26 34M128 128c4 22-8 34-26 34" fill="none" stroke="#6a48b5" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="100" cy="164" r="8.5" fill="#cdbdf2" stroke="#6a48b5" stroke-width="4"/>
  ${m === 'vui' ? '<path d="M50 150c-14-6-22-20-22-32" stroke="#fff" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="28" cy="116" r="10" fill="#fff7ef"/><path d="M150 150c14-6 22-20 22-32" stroke="#eaf1fb" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="172" cy="116" r="10" fill="#fff7ef"/>' : ''}`, cls);
}

const ANIMAL = {
  hohap: m => `<path d="M58 22c-2-12-16-14-20-6M58 22c2-12 16-14 20-6" fill="none" stroke="#7cc3ee" stroke-width="5" stroke-linecap="round"/>
    <path d="M10 74c0-28 22-42 48-42c30 0 40 20 41 34c6 0 12-6 12-14c0-5 7-6 8-1c2 26-14 50-54 50c-34 0-55-8-55-27z" fill="#8fc9ef"/>
    <path d="M12 82c16 8 58 8 84-2c-8 16-22 21-41 21c-24 0-40-6-43-19z" fill="#eef8ff"/>
    <path d="M24 92c10 4 28 6 40 4" stroke="#c4e2f5" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${eyes(32, 60, 66, m)}${cheeks(24, 68, 76)}${mouth(46, 73, m === 'vui' ? 'vui' : 'ok')}`,
  timmach: m => `<path d="M40 48C26 20 32 2 42 4s14 22 12 42zM80 48c14-28 8-46-2-44s-14 22-12 42z" fill="#fff"/><path d="M43 42c-6-16-4-28 0-28s6 14 5 26zM77 42c6-16 4-28 0-28s-6 14-5 26z" fill="#ffb9ca"/>
    <ellipse cx="60" cy="66" rx="36" ry="30" fill="#fff"/><path d="M60 96c24 0 36-14 36-30c2 22-14 34-36 34s-38-12-36-34c0 16 12 30 36 30z" fill="#f3dce4"/>
    ${eyes(46, 74, 62, m)}${cheeks(37, 83, 72)}${mouth(60, 70, m === 'vui' ? 'vui' : 'ok')}
    <path d="M60 116c-20-12-24-22-18-29s15-3 18 4c3-7 12-11 18-4s2 17-18 29z" fill="#f0628d"/><path d="M49 92c-4 1-5 5-4 9" stroke="#ffc2d3" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
  noitiet: m => `<path d="M58 60C40 14 4 14 8 44c2 16 18 22 34 20C18 70 14 98 32 102c14 3 24-14 26-34z" fill="#c4aef5"/><path d="M62 60c18-46 54-46 50-16c-2 16-18 22-34 20c24 6 28 34 10 38c-14 3-24-14-26-34z" fill="#b197ef"/>
    <circle cx="28" cy="42" r="8" fill="#ffd9e6"/><circle cx="92" cy="42" r="8" fill="#ffd9e6"/><circle cx="35" cy="86" r="6" fill="#fff0b8"/><circle cx="85" cy="86" r="6" fill="#fff0b8"/>
    <path d="M54 34c-2-12-10-16-14-16M66 34c2-12 10-16 14-16" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M60 104c-10 0-12-20-12-32h24c0 12-2 32-12 32z" fill="#ffdf8f"/><path d="M49 84h22M51 94h18" stroke="#e9b44c" stroke-width="4"/>
    <circle cx="60" cy="54" r="21" fill="#ffe9b0"/>${eyes(52, 68, 53, m, 3.6)}${cheeks(46, 74, 61)}${mouth(60, 59, m === 'vui' ? 'vui' : 'ok')}`,
  tieuhoa: m => `<circle cx="32" cy="34" r="13" fill="#e8a565"/><circle cx="88" cy="34" r="13" fill="#e8a565"/><circle cx="32" cy="35" r="7" fill="#ffc9b0"/><circle cx="88" cy="35" r="7" fill="#ffc9b0"/>
    <path d="M60 24c28 0 46 20 48 48c2 24-18 40-48 40s-50-16-48-40c2-28 20-48 48-48z" fill="#f2b679"/><path d="M60 52c-10-2-22 6-34 8c-14 3-16 26-2 32c10 16 62 16 72 0c14-6 12-29-2-32c-12-2-24-10-34-8z" fill="#fff6ea"/>
    ${eyes(44, 76, 58, m)}${cheeks(27, 93, 74)}${mouth(60, 66, m === 'vui' ? 'vui' : 'ok')}
    <path d="M60 80c9 6 12 16 0 24c-12-8-9-18 0-24z" fill="#7c5a3e"/><path d="M60 84v16" stroke="#e8d3b5" stroke-width="2.6"/><circle cx="46" cy="94" r="7" fill="#f2b679"/><circle cx="74" cy="94" r="7" fill="#f2b679"/>`,
  than: m => `<ellipse cx="60" cy="102" rx="54" ry="12" fill="#9fdcf0"/><ellipse cx="60" cy="99" rx="40" ry="7" fill="#c8eefa"/>
    <path d="M22 78c-8-2-12-12-8-18c6 6 12 8 20 6z" fill="#f7cf55"/><path d="M20 74c10-14 30-14 44-14c26 0 36 10 34 22c-2 14-20 20-40 20c-24 0-40-10-38-28z" fill="#ffe07a"/><path d="M34 80c8 12 28 12 36-2c-10 2-24 4-36 2z" fill="#f7cf55"/>
    <circle cx="74" cy="44" r="29" fill="#ffe588"/><path d="M70 16c-2-10 6-12 8-6c4-4 10 0 4 7z" fill="#f7cf55"/>
    ${eyes(66, 90, 41, m)}${cheeks(58, 97, 52)}<path d="M68 48c6-5 16-5 22 0c4 5-4 9-11 9s-15-4-11-9z" fill="#f79a4b"/><path d="M69 51q10 4 20 0" stroke="#d9762a" stroke-width="2" fill="none"/>`,
  cxk: m => `<path d="M26 34C8 34 6 62 16 78c6 8 16 4 18-8zM94 34c18 0 20 28 10 44c-6 8-16 4-18-8z" fill="#a9744a"/>
    <path d="M60 18c28 0 40 20 40 42s-16 36-40 36s-40-14-40-36s12-42 40-42z" fill="#e9c49a"/><path d="M60 18c-6 14-6 26-2 38c-12 4-20 14-20 24c4 12 14 16 22 16s18-4 22-16c0-10-8-20-20-24c4-12 4-24-2-38z" fill="#fff6ea"/>
    ${eyes(43, 77, 54, m)}${cheeks(33, 87, 67)}<ellipse cx="60" cy="64" rx="7" ry="5" fill="${INK}"/>${mouth(60, 71, m === 'vui' ? 'vui' : 'ok')}
    <path d="M30 92a8 8 0 1 1-4 13a8 8 0 1 0 8 8c6-5 46-5 52 0a8 8 0 1 0 8-8a8 8 0 1 1-4-13c-6 5-54 5-60 0z" fill="#fff" stroke="#e3c9ad" stroke-width="2.4" transform="translate(0 -2)"/>`
};
/* khoa nào chưa có hình riêng thì dùng bạn thú toàn thân khai báo ở mon.js */
const animal = (g, m = 'ok', cls = 'animal') => ANIMAL[g] ? svg('0 0 120 120', ANIMAL[g](m), cls) : svg('0 -14 126 166', Pet.bud(GROUPS.find(x => x.id === g)?.k || 'rabbit', m === 'vui' ? { hold: 'heart', wear: 'coat' } : { hold: 'book', wear: 'coat' }), cls);

/* Hoa: 0 hạt · 1 mầm (đã đọc) · 2 nụ (đã ôn 80/20) · 3 nở (trắc nghiệm từ 80%) */
const PETAL = { hohap: ['#6db9ea', '#ffe07a'], timmach: ['#f58aab', '#ffe9a8'], noitiet: ['#a98af0', '#ffe07a'], tieuhoa: ['#f79a5e', '#fff0c2'], than: ['#4fc39a', '#fff6c9'], cxk: ['#f2bf2e', '#a9744a'], sinhly: ['#f58aab', '#fff0c2'], thaiky: ['#6db9ea', '#ffe07a'], tienung: ['#a98af0', '#ffe9a8'], khhgd: ['#4fc39a', '#fff6c9'] };
/* phần của môn mới chưa có màu riêng thì tự lấy một màu trong bảng này */
const MAU = [['#6db9ea', '#d3ecff', '#1a5f8a'], ['#f58aab', '#ffd3df', '#a92f5b'], ['#4fc39a', '#c8f0dc', '#1a6a50'], ['#a98af0', '#e6dcff', '#6443ae'], ['#f79a5e', '#ffdfc4', '#994c14'], ['#f2bf2e', '#fff0b3', '#765908']];
GROUPS.filter(g => !PETAL[g.id]).forEach((g, i) => { const [m, c, d] = MAU[(i + 2) % 6], st = document.createElement('style'); PETAL[g.id] = [m, '#fff0c2']; st.textContent = `.g-${g.id}{--m:${m};--c:${c};--d:${d}}`; document.head.append(st); });
/* nhà Nội trồng hoa cánh tròn, nhà Sản cánh tim, nhà Ngoại cánh nhọn, nhà Nhi hoa bông xù */
const BED = Object.fromEntries(GROUPS.map(g => [g.id, g.m])), quay = (n, s) => Array.from({ length: n }, (_, i) => s.replace('ROT', `transform="rotate(${360 / n * i} 24 20)"`)).join('');
const petals = (g, fill, k = 1) => BED[g] === 'ngoai' ? quay(6, `<path d="M24 20C16 14 17 5 24 0C31 5 32 14 24 20z" fill="${fill}" ROT/>`) : BED[g] === 'nhi' ? quay(8, `<circle cx="24" cy="10" r="${6 * k}" fill="${fill}" ROT/>`) : BED[g] === 'san' ? [0, 72, 144, 216, 288].map(a => `<path d="M24 19c-4-4-9-7-9-12a5 5 0 0 1 9-3a5 5 0 0 1 9 3c0 5-5 8-9 12z" fill="${fill}" transform="rotate(${a} 24 20)"/>`).join('') : [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="24" cy="10" rx="${7 * k}" ry="${9 * k}" fill="${fill}" transform="rotate(${a} 24 20)"/>`).join('');
function flower(g, st, cls = 'fl') {
  const [p, c] = PETAL[g], soil = '<path d="M8 58c4-7 28-7 32 0z" fill="#b98663"/><path d="M12 57c4-4 20-4 24 0" fill="#cf9f7c"/>';
  const stem = h => `<path d="M24 55V${h}" stroke="#5fae6e" stroke-width="3.4" stroke-linecap="round"/>`;
  const leaf = y => `<path d="M24 ${y}c-10 0-13-6-13-9c7-1 12 2 13 9zM24 ${y - 3}c10 0 13-6 13-9c-7-1-12 2-13 9z" fill="#7fcb8a"/>`;
  if (st === -1) return svg('0 0 48 62', `<g opacity=".8">${petals(g, '#fff', .93)}<path d="M22.6 28h2.8v22h-2.8z" fill="#fff"/></g><circle cx="24" cy="20" r="6" fill="${p}" opacity=".45"/>` + soil + '<ellipse cx="24" cy="51" rx="4" ry="5" fill="#8a5b3c"/>', cls);
  if (!st) return svg('0 0 48 62', soil + '<ellipse cx="24" cy="50" rx="4" ry="5.4" fill="#8a5b3c"/><path d="M22.6 48q1-2 2.4-2" stroke="#d8ab88" stroke-width="1.6" fill="none"/>', cls);
  if (st === 1) return svg('0 0 48 62', soil + stem(40) + leaf(42), cls);
  if (st === 2) return svg('0 0 48 62', soil + stem(26) + leaf(46) + `<path d="M24 30c-9-2-9-14 0-21c9 7 9 19 0 21z" fill="${p}"/><path d="M24 31c-7 0-9-5-8-9c4 1 6 3 8 6c2-3 4-5 8-6c1 4-1 9-8 9z" fill="#5fae6e"/>`, cls);
  const pet = petals(g, p);
  return svg('0 0 48 62', soil + stem(24) + leaf(48) + `<g class="bloom">${pet}<circle cx="24" cy="20" r="7.4" fill="${c}"/><circle cx="21.6" cy="19" r="1.2" fill="${INK}"/><circle cx="26.4" cy="19" r="1.2" fill="${INK}"/><path d="M22 22q2 2 4 0" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`, cls);
}
const STAR = 'M50 6c4 0 6 3 8 8l9 20l22 3c10 1 12 9 5 15l-16 15l4 22c2 10-5 14-13 9L50 87L31 98c-8 5-15 1-13-9l4-22L6 52c-7-6-5-14 5-15l22-3l9-20c2-5 4-8 8-8z';
const star = (on, cls = '') => svg('0 0 100 104', `<path d="${STAR}" fill="${on ? '#ffd24a' : '#fff'}" stroke="${on ? '#e9a100' : '#e6cbd6'}" stroke-width="5" stroke-linejoin="round"/>${on ? '<path d="M34 42c4-1 8-2 10-6" stroke="#fff3c4" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="41" cy="56" r="4" fill="#4a2b45"/><circle cx="59" cy="56" r="4" fill="#4a2b45"/><path d="M44 65q6 6 12 0" stroke="#4a2b45" stroke-width="3.4" fill="none" stroke-linecap="round"/>' : ''}`, 'star ' + (on ? 'on ' : '') + cls);
const starsRow = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;

const P = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICON = {
  home: P('M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'),
  book: P('M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2c2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14'),
  bolt: P('M13 3L5 13h6l-1 8l8-11h-6z'),
  quiz: P('M9 3h6v3H9zM9 4.5H6V21h12V4.5h-3M9 13l2 2l4-4'),
  cup: P('M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1 5 3 5M17 5h3c0 4-1 5-3 5M12 14v4M8 20h8'),
  chart: P('M5 20v-7M12 20V5M19 20v-10'),
  sound: P('M4 10v4h3l5 4V6L7 10zM16 9q2 3 0 6M18.5 6.5q4 5.5 0 11'),
  mute: P('M4 10v4h3l5 4V6L7 10zM16 10l5 5M21 10l-5 5'),
  search: P('M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20'),
  flag: P('M6 21V4c4-2 7 2 12 0v9c-5 2-8-2-12 0'),
  clock: P('M12 4a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17zM12 8v5l3 2'),
  check: P('M5 13l4 4L19 7'), x: P('M6 6l12 12M18 6L6 18'), next: P('M9 5l7 7l-7 7'), prev: P('M15 5l-7 7l7 7'),
  flame: '<path d="M12.5 2c1 4 6 6 6 12a6.5 7 0 0 1-13 0c0-3 1.5-4.5 2.5-6c.6 1.5 1.2 2.2 2 2.5c-.3-3 .5-6 2.5-8.5z" fill="#f28a3c"/><path d="M12 13c1.5 1.5 2.8 2.6 2.8 4.3a2.8 2.9 0 0 1-5.6 0c0-1.7 1.3-2.8 2.8-4.3z" fill="#ffe07a"/>', drop: '<path d="M12 2.5c4 5 6.5 8.3 6.5 11.7a6.5 6.5 0 0 1-13 0c0-3.4 2.5-6.7 6.5-11.7z" fill="#5fb4ea"/><path d="M9 14.5a3 3 0 0 0 2 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
};
const icon = n => svg('0 0 24 24', ICON[n], 'ic');

ICON.gift = P('M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-7-4-6-1.500c.500 1.500 4 1.500 6 1.500c2 0 5.500 0 6-1.500c1-2.500-4-2.500-6 1.500z');
ICON.pause = P('M9 6v12M15 6v12'); ICON.redo = P('M4 5v5h5M5 10a8 8 0 1 1-1 5');

/* Họa tiết tí hon rải trên trang */
const mo = (k, size = 20) => Pet.mo(k, { size });
const sprig = (set, i, n = 3) => `<span class="sprig" aria-hidden="true">${Array.from({ length: n }, (_, j) => Pet.mo(Pet.moAt(set, i + j), { size: [22, 17, 14][j] || 14 })).join('')}</span>`;
const garland = (set, from = 0, n = 11) => `<div class="gar" aria-hidden="true">${Array.from({ length: n }, (_, i) => Pet.mo(Pet.moAt(set, from + i), { size: 18 })).join('')}</div>`;

/* Ngôi nhà của mỗi môn. busy: nhà đang xây */
const ROOF = { noi: ['#6db9ea', '#4f9fd3', '#1c6592'], san: ['#f58aab', '#e06c91', '#a92f5b'], ngoai: ['#7ccba0', '#5fb488', '#1a6a50'], nhi: ['#f9d35c', '#eabb3a', '#8f6a0c'] };
function house(id) {
  const m = mon(id), [r, r2, d] = ROOF[id], put = (k, x, y, z, o) => `<g transform="translate(${x} ${y}) scale(${z})"><g class="hop">${Pet.bud(k, o)}</g></g>`, at = (k, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${Pet.MO[k]}</g>`;
  const win = x => `<circle cx="${x}" cy="150" r="19" fill="#fff"/><circle cx="${x}" cy="150" r="14.500" fill="${m.open ? '#ffe28a' : '#e6dfe9'}"/><path d="M${x} 135v30M${x - 15} 150h30" stroke="#fff" stroke-width="3.500"/><path d="M${x - 20} 172h40v7q0 4-4 4h-32q-4 0-4-4z" fill="${r2}"/>${at('daisy', x - 19, 160, .55)}${at('flower', x + 2, 160, .55)}`;
  return svg('0 0 280 236', `<ellipse cx="140" cy="221" rx="124" ry="12" fill="#5d8f58" opacity=".28"/>
   <g><path d="M190 34h24v52h-24z" fill="${d}" opacity=".75"/><rect x="186" y="28" width="32" height="11" rx="4" fill="${d}"/>${m.open ? `<g class="smoke">${at('heart', 192, 2, .62)}${at('heart', 210, -12, .42)}</g>` : ''}
   <path d="M54 104h172v98q0 18-18 18H72q-18 0-18-18z" fill="#fff8ee"/><path d="M192 104h34v98q0 18-18 18h-28q12-50 12-116z" fill="#f3e2d6"/>
   <path d="M140 18C86 20 42 62 24 106c-4 10 1 18 12 18h208c11 0 16-8 12-18C238 62 194 20 140 18z" fill="${r}"/><path d="M24 106c-4 10 1 18 12 18h208c11 0 16-8 12-18q-1-4-3-8c-3 8-10 11-20 11H48c-10 0-18-3-21-11z" fill="${r2}"/>
   <g fill="#fff" opacity=".55"><circle cx="82" cy="70" r="9"/><circle cx="60" cy="94" r="6"/><circle cx="196" cy="66" r="8"/><circle cx="222" cy="94" r="7"/><circle cx="112" cy="40" r="6"/></g>
   <circle cx="140" cy="80" r="27" fill="#fff"/><circle cx="140" cy="80" r="27" fill="none" stroke="${r2}" stroke-width="3"/>${at(m.moc, 120, 60, 1.25)}
   <path d="M112 220v-48a28 28 0 0 1 56 0v48z" fill="${d}"/><path d="M118 220v-47a22 22 0 0 1 44 0v47z" fill="${r2}"/><circle cx="154" cy="196" r="3.600" fill="#ffe28a"/>${at('heart', 130, 160, .62)}${win(82)}${win(198)}</g>
   ${m.open ? `<g fill="#8fd09a"><circle cx="246" cy="208" r="17"/><circle cx="264" cy="213" r="11"/></g>${at('tulip', 236, 190, .62)}${at('mushroom', 176, 200, .6)}` : `<path d="M76 142l128 44M204 142L76 186" stroke="#d9a877" stroke-width="13" stroke-linecap="round"/><path d="M76 142l128 44M204 142L76 186" stroke="#eac69b" stroke-width="5" stroke-linecap="round"/><g transform="translate(224 176)"><path d="M4 42L16 4h8l12 38z" fill="#f79a5e"/><path d="M12 18h16l3 9H9z" fill="#fff"/><path d="M-2 40h44v7H-2z" fill="#e07a3a"/></g>`}
   ${id === 'noi' ? `<svg x="-4" y="112" width="100" height="112" viewBox="0 0 200 220"><g class="hop">${cat('vui').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>` : id === 'san' ? put('rabbit', 0, 128, .66, { wear: 'coat', hold: 'heart' }) : id === 'ngoai' ? put('bear', 0, 130, .64, { wear: 'coat', hold: 'band' }) : id === 'nhi' ? put('chick', 0, 130, .64, { wear: 'bow', hold: 'balloon' }) : put(m.k, 0, 130, .64, { wear: 'scarf', hold: 'pencil' })}`, 'house');
}
const giftBox = (open = 0) => svg('0 0 160 150', `<ellipse cx="80" cy="141" rx="58" ry="7" fill="${INK}" opacity=".12"/><path d="M24 70h112v58a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10z" fill="#ffc2d3"/><path d="M112 70h24v58a10 10 0 0 1-10 10h-14z" fill="#f5a5bd"/><path d="M68 70h24v68H68z" fill="#c9376a"/><g class="lid"${open ? ' transform="translate(34 -8) rotate(24 80 60)"' : ''}><path d="M80 44C62 14 36 26 48 42C54 50 70 48 80 44C90 48 106 50 112 42C124 26 98 14 80 44z" fill="#c9376a"/><rect x="14" y="44" width="132" height="30" rx="10" fill="#ffd6e3"/><path d="M66 44h28v30H66z" fill="#c9376a"/></g>`, 'box-gift');

/* Bạn thú tặng theo bài và theo đề. Nhà Sản giữ đúng bạn cũ của từng bài; nhà khác tặng bạn toàn thân cầm đồ.
   LECH: mỗi nhà lấy một đoạn riêng nên 157 bạn của ba nhà không trùng nhau (43 con vật x 15 món đồ). Đừng đổi các số này. */
const LECH = { noi: 0, ngoai: 100, nhi: 200 };
const DO = { balloon: 'cầm bóng bay', strawberry: 'ôm dâu', book: 'đọc sách', pencil: 'cầm bút chì', boba: 'uống trà sữa', tulip: 'cầm tulip', lolly: 'mút kẹo', heart: 'ôm tim', star: 'ôm sao', icecream: 'ăn kem', flower: 'cầm hoa', cherry: 'ôm cherry', cupcake: 'ăn bánh', letter: 'đưa thư', carrot: 'gặm cà rốt' };
const TAY = Object.keys(DO), BAN = Object.keys(Pet.BD);
function petLesson(l) {
  if (l.m === 'san') { const k = Pet.ORDER[(l.id.slice(1) - 1) % Pet.ORDER.length]; return { name: Pet.VI[k], pic: z => Pet.sticker(k, { size: z }), ghost: z => Pet.sticker(k, { size: z, ghost: 1 }) }; }
  const i = l.n + (LECH[l.m] ?? 400), k = BAN[i % BAN.length], hold = TAY[i * 4 % 15];
  return { name: `${Pet.VI[k]} ${DO[hold]}`, pic: z => Pet.buddy(k, { size: z, hold, wear: ['coat', 'bow', 'scarf', '', 'coat'][i % 5] }), ghost: z => Pet.sticker(k, { size: z * .85, ghost: 1 }) };
}
const THI = { san: Pet.NEW.slice(0, 12), noi: Pet.NEW.slice(12, 24), ngoai: ['bear', 'cat', 'lion', 'penguin', 'tiger', 'panda', 'raccoon', 'fox', 'owl', 'deer', 'hippo', 'dog'], nhi: ['chick', 'mouse', 'koala', 'squirrel', 'pig', 'sheep', 'frog', 'duck', 'rabbit', 'seal', 'hamster', 'otter'] };
const AO = { ngoai: ['Bác sĩ ', { hold: 'stetho', wear: 'coat' }], nhi: ['Bé ', { hold: 'bottle', wear: 'bow' }] };
const examPet = (m, w) => { const k = THI[m]?.[w - 1], [pre, o] = AO[m] || ['', { hold: 'star', wear: 'bow' }]; return k && { k, name: pre + Pet.VI[k], pic: z => Pet.petOf(k, { size: z, ...o }), ghost: z => Pet.sticker(k, { size: z * .85, ghost: 1 }) }; };
/* 36 họa tiết làm quà; 'band' chỉ là biểu tượng của nhà Ngoại, thêm vào đây sẽ xáo thứ tự quà đã tặng */
const TI = Object.keys(Pet.MO).filter(k => k !== 'band'), TIVI = { strawberry: 'Dâu tây', cherry: 'Cherry', peach: 'Đào', carrot: 'Cà rốt', cupcake: 'Bánh cupcake', candy: 'Kẹo', lolly: 'Kẹo mút', icecream: 'Kem', boba: 'Trà sữa', donut: 'Donut', cookie: 'Bánh quy', bottle: 'Bình sữa', pacifier: 'Núm vú giả', bow: 'Nơ', daisy: 'Cúc trắng', flower: 'Hoa tím', tulip: 'Tulip', sprout: 'Mầm cây', mushroom: 'Nấm', cloud: 'Mây', rain: 'Mưa', moon: 'Trăng', star: 'Sao', sun: 'Mặt trời', rainbow: 'Cầu vồng', heart: 'Trái tim', balloon: 'Bóng bay', pencil: 'Bút chì', book: 'Quyển sách', pill: 'Viên thuốc', stetho: 'Ống nghe', planet: 'Hành tinh', snow: 'Người tuyết', paw: 'Dấu chân', letter: 'Lá thư', egg: 'Quả trứng' };
/* thứ tự quà mỗi ngày: trộn cho đỡ đoán được, nhưng cố định để mọi máy giống nhau */
const QUA = TI.map((k, i) => [i * 23 % 36, k]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const heavy = q => Pet.HEAVY.test(q.s + ' ' + q.q), heavyL = l => !!l && Pet.HEAVY.test(l.title), pick = a => a[Math.floor(Math.random() * a.length)];
const gang = (n, size) => { const a = [...BAN]; return Array.from({ length: n }, () => `<span class="hop">${Pet.buddy(a.splice(Math.floor(Math.random() * a.length), 1)[0], { size, hold: pick(TAY), wear: pick(['bow', 'scarf', '', 'coat']) })}</span>`).join(''); };
