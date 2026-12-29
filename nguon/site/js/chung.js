/* Đồ dùng chung: chữ, ngẫu nhiên, khung trang, menu, hộp hỏi. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = s => esc(s).replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<i>$1</i>').replace(/\n/g, '<br>');
const plain = s => String(s).replace(/\*\*|==|\{\{|\}\}|_/g, '');
const norm = s => plain(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
let NL = {}, VD = {};   /* tên năng lực và vấn đề chuyên môn theo Quyết định 91/QĐ-HĐYKQG */
const BLOOM = { 3: 'Bloom 3 · Áp dụng', 4: 'Bloom 4 · Phân tích', 5: 'Bloom 5 · Đánh giá' }, STAGE = ['Chưa học', 'Đã có 1 bước', 'Còn 1 bước', 'Hoa đã nở'];
let LES = [], QS = [], Lm = {}, Qm = {}, run = null, quiz = null, tick = 0, cur = '';
const group = id => GROUPS.find(g => g.id === id), G = l => Lm[l].group, M = l => Lm[l].m, lesOf = m => LES.filter(l => m === 'all' || l.m === m), short = l => l.short || l.title;
const bloomed = ls => ls.filter(l => Store.stage(l.id) === 3).length, okAt = (q, k) => k != null && !!q.o[k]?.[2];
const pct = (c, n) => n ? Math.floor(c / n * 100 + 1e-9) : 0, starsOf = p => p >= 80 ? 3 : p >= 60 ? 2 : p >= 40 ? 1 : 0;
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ca quốc tế: lần đầu giữ thứ tự của đề, làm lại mới xáo */
const orders = ids => Object.fromEntries(ids.map(id => { const k = Qm[id].o.map((_, i) => i); return [id, isQt(Qm[id]) && !qtDid(Qm[id]) ? k : shuffle(k)]; }));
const vday = s => { const d = toDate(s); return `${d.getDate()}/${d.getMonth() + 1}`; };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
const vaList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a.at(-1), ten = m => m.name.split(' ')[0];
const smooth = () => calm() ? 'auto' : 'smooth';
let sayT = 0; const say = t => { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2600); };
function ask(h, p, yes, no = 'Để sau', mood = 'ok') {
  return new Promise(res => {
    const d = $('#ask'); $('#ask-cat').innerHTML = cat(mood); $('#ask-h').textContent = h; $('#ask-p').textContent = p; $('#ask-yes').textContent = yes; $('#ask-no').textContent = no;
    let r = false; $('#ask-yes').onclick = () => { r = true; d.close(); }; $('#ask-no').onclick = () => d.close(); d.onclose = () => res(r); d.showModal();
  });
}

/* Môn đang xem: mỗi máy tự nhớ. */
let MN = (() => { try { return OPEN.find(m => m.id === localStorage.getItem('vuon-y-khoa-mon'))?.id; } catch {} })() || OPEN[0].id;
const setMon = m => { if (m === MN || !mon(m)?.open) return; MN = m; try { localStorage.setItem('vuon-y-khoa-mon', m); } catch {} };
const focus = () => { const f = Store.s.set.focus; return mon(f)?.open ? f : 'all'; }, inFocus = () => OPEN.filter(m => focus() === 'all' || focus() === m.id);
/* hàng nút chuyển môn; h: phần đầu đường dẫn, extra: thêm nút cuối */
const monTabs = (h, on, extra = '') => `<nav class="montabs" aria-label="Chọn môn">${MON.map((m, i) => (!m.open && MON[i - 1]?.open ? extra : '') + (m.open ? `<a class="m-${m.id}" href="#${h}-${m.id}" ${on === m.id ? 'aria-current="page"' : ''}>${mo(m.moc, 24)}<span>${ten(m)}<span class="dai">${m.name.slice(ten(m).length)}</span></span></a>` : `<a class="m-${m.id} khoa" href="#mon-${m.id}">${mo(m.moc, 24)}<span>${m.name}<small>đang xây</small></span></a>`)).join('')}${MON.at(-1).open ? extra : ''}</nav>`;

/* ---------- Khung trang ---------- */
const MENU = [['hom-nay', 'cat', 'Hôm nay', '#ffd6e3'], ['tong-quan', 'rabbit', 'Tổng quan', '#ffd3df'], ['on-nhanh', 'hamster', '80/20', '#ffe9a8'], ['trac-nghiem', 'owl', 'Trắc nghiệm', '#cfeaff'], ['thi-tuan', 'lion', 'Thi tuần', '#e2d7fb'], ['quoc-te', 'fox', 'Quốc tế', '#e0f1b0'], ['bo-suu-tap', 'unicorn', 'Bạn thú', '#c8f0dc', 'far'], ['tien-do', 'bee', 'Tiến độ', '#ffdfc4', 'far']];
const WALL = { 'hom-nay': 'home', 'tong-quan': 'learn', 'on-nhanh': 'quick', 'trac-nghiem': 'quiz', 'thi-tuan': 'exam', 'quoc-te': 'world' };
function frame(active) {
  $('#menu').innerHTML = MENU.map(([h, k, n, c, x = '']) => `<a href="#${h}" class="${x}" style="--t:${c}" ${h === active ? 'aria-current="page"' : ''}>${Pet.sticker(k, { size: 30 })}<span>${n}</span></a>`).join('');
  document.body.style.setProperty('--wall', Pet.wall(WALL[active] || 'home')); chips();
}
function chips() {
  $('#chip-streak').innerHTML = icon('flame') + `<span>${Store.streak()}</span>`; $('#chip-streak').setAttribute('aria-label', `Chuỗi ${Store.streak()} ngày học liên tục, mở trang tiến độ`);
  $('#chip-drop').innerHTML = icon('drop') + `<span>${Store.drops()}</span>`; $('#chip-drop').setAttribute('aria-label', `${Store.drops()} giọt nước, mở bộ sưu tập bạn thú`);
  const on = !!Store.s.set.snd; $('#snd').innerHTML = icon(on ? 'sound' : 'mute'); $('#snd').setAttribute('aria-pressed', on); $('#snd').setAttribute('aria-label', on ? 'Tắt âm thanh' : 'Bật âm thanh');
  const p = $('#pill'); p.hidden = !run || cur === 'dang-thi'; if (run) p.textContent = `Thi tiếp · còn ${mmss(run.left)}`;
}
const main = html => { $('#main').innerHTML = html; };
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
