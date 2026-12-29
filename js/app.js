/* Vườn Y khoa: điều hướng, phím tắt, tải dữ liệu và nhập tiến độ từ hai trang cũ. */
function route() {
  $('#say').classList.remove('on'); let h = location.hash.slice(1) || 'hom-nay', m; const same = h === cur; cur = h; fxT.forEach(clearTimeout); fxT = []; if (h !== 'dang-thi') pauseRun();
  const tab = /^(bai-|tong|khoa-)/.test(h) ? 'tong-quan' : /^(nhanh|on-)/.test(h) ? 'on-nhanh' : /^(quiz|trac|luyen|tron)/.test(h) ? 'trac-nghiem' : /^(quoc-te|the-gioi|hoc-ca|ca-)/.test(h) || (h === 'dang-thi' && run && isQtRun(run.m)) || Store.s.E.some(e => h === 'ket-qua-' + e.at && isQtRun(e.m)) ? 'quoc-te' : /^(thi-|de-|dang|ket)/.test(h) ? 'thi-tuan' : /^(tien-do|bo-suu-tap)$/.test(h) ? h : /^(tim-kiem)$/.test(h) ? '' : 'hom-nay';
  const P = f => QS.filter(q => q.u === 'P' && f(q)).map(q => q.id);
  frame(tab); document.body.classList.toggle('thi-dang', h === 'dang-thi');
  if (m = h.match(/^(tong-quan|on-nhanh|trac-nghiem)(?:-(\w+))?$/)) list(m[1], mon(m[2])?.open ? m[2] : MN);
  else if (m = h.match(/^khoa-(\w+)$/)) { const g = group(m[1]); g ? list('tong-quan', g.m, g.id) : go('tong-quan'); }
  else if (m = h.match(/^mon-(\w+)$/)) subject(m[1]);
  else if (m = h.match(/^bai-(\w+)$/)) lesson(m[1]);
  else if (m = h.match(/^nhanh-khoa-(\w+)$/)) quickGroup(m[1]);
  else if (m = h.match(/^nhanh-(\w+)$/)) quick(m[1]);
  else if (m = h.match(/^quiz-khoa-(\w+)$/)) { const g = group(m[1]); if (!g) return go('trac-nghiem'); const make = () => ({ ids: shuffle(P(q => G(q.l) === g.id)).slice(0, 20) }); quizView(h, () => ({ ...make(), make, title: `Trộn câu ${g.name}`, back: 'trac-nghiem-' + g.m, g: g.id })); }
  else if (m = h.match(/^quiz-(\w+)$/)) { const id = m[1]; if (!Lm[id]) return go('trac-nghiem'); if (quiz?.key === h && !quiz.lesson) quiz = null; quizView(h, () => ({ ids: casesOf(id).map(q => q.id), lesson: id, back: 'trac-nghiem-' + M(id) })); }
  else if (h === 'khoi-dong') { if (quiz?.key === h && quiz.over) quiz = null; quizView(h, () => ({ ...warmIds(), make: warmIds, warm: 1, title: 'Khởi động 3 câu', back: 'hom-nay' })); }
  else if (h === 'tron') mix();
  else if (h === 'luyen-tron') { const make = () => ({ ids: mixIds() }); quizView(h, () => ({ ...make(), make, title: cfg.m === 'all' ? 'Trộn ca các môn' : `Trộn ca ${mon(cfg.m).name}`, back: 'tron' })); }
  else if (h === 'luyen-sai') { const make = () => { const d = Store.wrong(true).filter(i => Qm[i]), all = Store.wrong().filter(i => Qm[i]); return { ids: shuffle(d.length ? d : all).slice(0, 20) }; }; if (quiz?.key === h && quiz.over) quiz = null; if (quiz?.key !== h && !make().ids.length) return go('tien-do'); quizView(h, () => ({ ...make(), make, title: 'Luyện lại câu sai', back: 'tien-do' })); }
  else if (m = h.match(/^thi-tuan(?:-(\w+))?$/)) weeks(m[1] === 'mix' || mon(m[1])?.open ? m[1] : MN);
  else if (m = h.match(/^de-(?:(\w+)-)?(\d{1,3})$/)) weeks(m[1] === 'mix' || mon(m[1])?.open ? m[1] : 'noi', Math.max(1, +m[2]));
  else if (/^(quoc-te$|the-gioi$|hoc-ca-|ca-)/.test(h)) qtRoute(h);
  else if (h === 'dang-thi') exam();
  else if (m = h.match(/^ket-qua-(\d+)$/)) result(m[1]);
  else if (h === 'tien-do') progress();
  else if (h === 'bo-suu-tap') collection();
  else if (h === 'tim-kiem') findPage();
  else home();
  if (cur !== h) return; chips();
  if (!same) { scrollTo(0, 0); if (h !== 'tim-kiem') $('#main h1')?.focus({ preventScroll: true }); }
}
addEventListener('hashchange', route);
/* bấm lại đúng lối vào của một lượt đã làm xong thì mở lượt mới; nút Back của trình duyệt vẫn xem lại được kết quả cũ.
   Lượt làm lại câu sai dùng chung đường dẫn với bài gốc, nên bấm quay lại phải tự vẽ lại trang. */
addEventListener('click', e => { const h = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1); if (!h || quiz?.key !== h || !(quiz.redo || (quiz.over && cur !== h))) return; quiz = null; if (cur === h) { e.preventDefault(); route(); scrollTo(0, 0); } });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase(), i = k.length > 1 ? -1 : 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k), o = $$('#opts .opt')[i];
  if (o && i >= 0 && !o.disabled) { e.preventDefault(); o.click(); }
  else if (cur === 'dang-thi' && run) { if (k === 'f') $('#fl')?.click(); else if (k === 'arrowright' || k === 'arrowleft') { const n = run.i + (k === 'arrowright' ? 1 : -1); if (n >= 0 && n < run.ids.length) { run.i = n; drawExam(1); } } }
});
addEventListener('pagehide', keep);
/* bấm nút nào cũng có vài họa tiết bay ra, trừ lúc đang thi */
addEventListener('click', e => { const b = e.target.closest?.('.btn,.nha,.phong a,#menu a,.montabs a'); if (b && cur !== 'dang-thi' && !b.disabled) { burst(b, 6, 52); Sound.play('tap'); } }, true);
$('#snd').onclick = () => { Store.set('snd', Store.s.set.snd ? 0 : 1); chips(); Sound.wake(); Sound.play('ok'); };
Store.on(() => { chips(); if (LES.length && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && /^(hom-nay|tien-do|bo-suu-tap)?$/.test(cur)) { const y = scrollY; cur === 'tien-do' ? progress() : cur === 'bo-suu-tap' ? collection() : home(); scrollTo(0, y); } });

/* ---------- Dữ liệu ---------- */
let got = 0; const SIZE = 2570000;
async function load(name) {
  const el = document.querySelector(`script[data-file="data/${name}"]`); if (el) return JSON.parse(el.textContent);
  const r = await fetch('data/' + name); if (!r.ok) throw Error(r.status); if (!r.body) return r.json();
  const rd = r.body.getReader(), parts = [];
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if ($('#load-bar')) { $('#load-bar').style.width = Math.min(98, got / SIZE * 100) + '%'; $('#load-note').textContent = `Đã mở ${Math.round(got / 1024)} KB`; } }
  return JSON.parse(await new Blob(parts).text());
}
/* nhập tiến độ từ trang cũ hoặc máy khác (gọi ở trang Tiến độ và lúc mở trang) */
async function bring(o) { const ma = o.v ? null : await load('san-ma-cu.json'); Store.take(o, ma, QS.filter(q => q.u === 'P' && M(q.l) === 'san')); if (ma && o.ex?.cur && !run) run = oldRun(o.ex.cur, ma); }
function oldRun(c, ma) {
  const ids = c.ids?.map(i => ma[i]); if (!ids?.length || ids.some(i => !Qm[i])) return null; const r = { m: 'san', w: +c.w || 1, ids, ord: {}, a: {}, f: {}, i: Math.min(ids.length - 1, +c.i || 0), at: Date.now(), left: Math.max(1000, +c.left || 0), all: 3e6 };
  ids.forEach((id, i) => { r.ord[id] = String(c.ord?.[i]).length === 4 ? String(c.ord[i]).split('').map(Number) : [0, 1, 2, 3]; if (c.ans?.[i] != null) r.a[id] = +c.ans[i]; if (c.flag?.[i]) r.f[id] = 1; }); Store.run.set(r); return r;
}
async function start(data) {
  $('#logo').innerHTML = cat('ok'); if ($('#load-cat')) $('#load-cat').innerHTML = cat('ok'); frame(''); $('#tim').innerHTML = icon('search'); got = 0;
  try { const [X, ...F] = await Promise.all([load('quoc-te.json'), ...OPEN.flatMap(m => [load(m.id + '-bai.json'), load(m.id + '-cau.json')])]); LES = F.filter((_, i) => i % 2 === 0).flatMap(a => a.map((l, n) => ({ ...l, n }))); QS = F.filter((_, i) => i % 2).flat(); ({ q: QT, doc: DOC, nl: NL, vd: VD } = X); QT.forEach(q => q.s = plain(q.v.join(' '))); }
  catch (e) { main(`<section class="load">${cat('buon')}<h1>Chưa mở được sách</h1><p>Kiểm tra mạng rồi bấm thử lại nhé.</p><button class="btn" type="button" id="re">Thử lại</button></section>`); $('#re').onclick = () => { main('<section class="load"><div id="load-cat"></div><h1>Đang thử lại…</h1><p id="load-note"></p><div class="bar"><i id="load-bar"></i></div></section>'); start(data); }; return; }
  const at = l => GROUPS.findIndex(g => g.id === l.group); LES.sort((a, b) => at(a) - at(b) || a.n - b.n);
  Lm = Object.fromEntries(LES.map(l => [l.id, l])); Qm = Object.fromEntries([...QS, ...QT].map(q => [q.id, q]));
  for (const l of LES) l.lines = [l.title + (l.short ? ' · ' + l.short : ''), ...[...l.overview, ...l.core].flatMap(linesOf), ...(l.ask || []).map(a => a.join(' '))].map(s => { const t = plain(s).normalize('NFC'); return { s: t, n: norm(t) }; });
  run = data?.run || Store.run.get(); if (run && !(run.ids?.every(i => Qm[i]) && run.left > 0)) run = null; if (data?.quiz?.ids?.every(i => Qm[i])) quiz = data.quiz;
  let came = 0; for (const k of ['noi', 'san']) { const o = Store.old(k); if (o) try { await bring(o); Store.mark(k); came++; } catch {} }
  route(); Store.cloud(); if (came) setTimeout(() => say('Đã đón tiến độ từ trang cũ sang đây'), 700);
}
window.claude?.hot?.snapshot(() => { keep(); return { run, quiz: quiz && JSON.parse(JSON.stringify(quiz)) }; });
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
