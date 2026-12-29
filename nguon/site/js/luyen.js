/* Luyện tập: từng câu, giải thích ngay. Gồm ca của một bài, trộn nhiều môn, khởi động 3 câu, luyện câu sai. */
/* q.c có giá trị: ca viết theo khuôn đề của Hội đồng Y khoa Quốc gia, mỗi phần một dòng, chỉ in đậm "Xét nghiệm cận lâm sàng" như đề thật. */
const CLS = 'Xét nghiệm cận lâm sàng:', caHtml = q => q.c ? `<div class="case hd-ca">${q.s.split('\n').map(x => x === CLS ? `<p class="cls"><b>${CLS}</b></p>` : `<p>${fmt(x)}</p>`).join('')}</div>` : q.s ? `<p class="case">${fmt(q.s)}</p>` : '';
const stem = q => isQt(q) ? qtStem(q) : `${caHtml(q)}<p class="stem">${fmt(q.q)}</p>`;
/* bảng "Thông tin câu hỏi" như cột bên phải của đề minh họa, chỉ hiện sau khi đã trả lời */
const ttin = q => { if (!q.c) return ''; const l = Lm[q.l], [he, vd] = VD[q.v || l.vd]; return `<dl class="ttin" aria-label="Thông tin câu hỏi">${[['Hệ cơ quan', he], ['Chuyên ngành', { noi: 'Nội', ngoai: 'Ngoại', nhi: 'Nhi', san: 'Sản phụ khoa' }[l.m]], ['Vấn đề chuyên môn', vd], ['Bệnh lý', l.title], ['Năng lực', NL[q.c]], ['Mức tư duy', BLOOM[q.b]]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`; };
const optHtml = (q, ord, k0, show, tag = 'button') => ord.map((k, i) => {
  const [t, why, ok] = q.o[k], c = show ? (ok ? 'ok' : k0 === k ? 'no' : '') : k0 === k ? 'sel' : '', note = !show ? '' : `${ok ? '<b>Đúng.</b> ' : k0 === k ? '<b>Bạn đã chọn.</b> ' : ''}${why ? fmt(why) : ''}`;
  return `<${tag} class="opt ${c}" ${tag === 'button' ? `type="button" data-k="${k}" ${show ? 'disabled' : `aria-pressed="${k0 === k}"`}` : ''}><i>${show && ok ? icon('check') : show && k0 === k ? icon('x') : 'ABCDE'[i]}</i><span>${isQt(q) && NN === 'en' ? `<span lang="en">${fmt(q.oe[k])}</span>` : fmt(t)}${note ? `<small>${note}</small>` : ''}</span></${tag}>`;
}).join('');
const why = q => isQt(q) ? qtGiai(q) : q.e ? `<p><b>Giải thích:</b> ${fmt(q.e)}</p>` : `<p><b>Chốt lại:</b> ${fmt(q.k)}</p>`;
function startQuiz(o) { quiz = { ...o, ord: orders(o.ids), a: {}, h: {}, du: null, i: 0, combo: 0, best: 0, chay: pick(BAN) }; }
function quizView(key, make) {
  if (!quiz || quiz.key !== key) { const o = make(); if (!o?.ids?.length) return go('trac-nghiem'); startQuiz({ key, ...o }); }
  drawQuiz();
}
function drawQuiz() {
  const z = quiz, q = Qm[z.ids[z.i]], l = Lm[q.l], done = z.a[q.id] != null, n = z.ids.length, p = (z.i + (done ? 1 : 0)) / n * 100;
  if (z.over) return quizEnd(); if (z.lesson) setMon(l.m);
  const qt = isQt(q), head = z.lesson ? lhead(Lm[z.lesson], 'quiz') : `<div class="lhead ${qt ? 'm-qt' : 'g-' + (z.g || l.group)}"><div class="wrap" style="padding-bottom:12px"><div><a class="back" href="#${z.back}">${icon('prev')}Quay lại</a><h1 tabindex="-1">${esc(z.title)}</h1></div>${qt ? Pet.buddy('fox', { size: 100, hold: 'planet', wear: 'scarf' }) : animal(z.g || l.group)}</div></div>`;
  main(`${head}<div class="wrap ${qt ? 'm-qt' : 'g-' + l.group}"><div class="solo">${z.one ? '' : `<div class="qtop"><div class="duong"><div class="track" role="progressbar" aria-valuenow="${z.i + (done ? 1 : 0)}" aria-valuemin="0" aria-valuemax="${n}" aria-label="Tiến độ"><i style="width:${p}%"></i></div><u style="left:${p}%" aria-hidden="true">${Pet.sticker(z.chay, { size: 34 })}</u><s aria-hidden="true">${mo('strawberry', 24)}</s></div><b>Câu ${z.i + 1}/${n}</b></div>`}
   ${qt ? qtCard(q, z, done) : `<div class="q"><div class="tag"><span>${BLOOM[q.b]}</span><span>${q.th ? 'Lý thuyết' : 'Tình huống lâm sàng'}</span>${z.lesson ? '' : `<span>${esc(short(l))}</span>`}</div>${stem(q)}<div class="opts" id="opts">${optHtml(q, z.ord[q.id], z.a[q.id], done)}</div>
   ${done ? after(q, z) + ttin(q) : ''}</div>`}<div class="qnav">${z.one && done ? '<button class="btn ghost" type="button" id="lai">Làm lại ca này</button>' : '<span></span>'}<button class="btn" type="button" id="nx" ${done ? '' : 'disabled'}>${z.one ? 'Ca tiếp theo' : z.i + 1 < n ? 'Câu tiếp theo' : 'Xem kết quả'}${icon('next')}</button></div></div></div>`);
  $$('#opts .opt').forEach(b => b.onclick = () => pickQuiz(+b.dataset.k)); $('#nx').onclick = nextQuiz; if (qt) qtWire(q, z); if ($('#lai')) $('#lai').onclick = () => { startQuiz({ ...z, make: null }); drawQuiz(); scrollTo(0, 0); };
}
const VUI = ['Chính xác!', 'Chuẩn luôn!', 'Hay quá!', 'Giỏi ghê!', 'Tuyệt!'];
function after(q, z) {
  const ok = okAt(q, z.a[q.id]), hv = heavy(q), h = parseInt(q.id.replace(/\D/g, ''), 10) || 0, k = BAN[(h * 7 + q.id.length + z.i) % BAN.length];
  return `<div class="after ${hv ? 'nang' : ''}" id="after">${hv ? '' : Pet.buddy(k, { size: 84, hold: ok ? 'star' : 'book', wear: ok ? 'bow' : 'scarf' })}<div><h3>${ok ? (z.combo > 1 && !hv ? `Đúng ${z.combo} câu liền!` : hv ? 'Đúng rồi' : VUI[(h + z.i) % 5]) : 'Chưa đúng, mình xem lại nhé'}</h3>${why(q)}${z.lesson ? '' : `<a href="#nhanh-${q.l}">Ôn lại bài này</a>`}</div></div>`;
}
function pickQuiz(k) {
  const z = quiz, q = Qm[z.ids[z.i]]; if (z.a[q.id] != null) return;
  const ok = okAt(q, k), hv = heavy(q), y = scrollY, du = duN(); z.a[q.id] = k; z.combo = ok ? z.combo + 1 : 0; z.best = Math.max(z.best, z.combo); Store.answer(q.id, ok); Store.save(); if (duN() > du) z.du = du;
  drawQuiz(); scrollTo(0, y); Sound.play(ok ? 'ok' : 'no');
  if (ok) { floatUp($('.opt.ok'), z.combo > 1 && !hv ? `${z.combo} câu liền!` : '+2 giọt'); if (!hv) { burst($('.opt.ok>i'), 12, 110); if (z.combo >= 3) Confetti(26 + z.combo * 6, .5, .4); } }
  $('#nx').focus({ preventScroll: true }); const a = $('#after').getBoundingClientRect(); if (a.bottom > innerHeight - 90) $('#after').scrollIntoView({ block: 'center', behavior: smooth() });
}
function nextQuiz() {
  const z = quiz; if (z.a[z.ids[z.i]] == null) return; if (z.du != null) { const i = z.du; z.du = null; setTimeout(() => duGift(i), 60); }
  if (z.one) { const x = qtNext(Qm[z.ids[0]]); return go('ca-' + x.id); }
  if (z.i + 1 < z.ids.length) { z.i++; drawQuiz(); toTop(); return; }
  z.over = 1; z.c = z.ids.filter(i => okAt(Qm[i], z.a[i])).length; if (z.warm) Store.warm(); if (z.lesson) { z.was = Store.stage(z.lesson); Store.quiz(z.lesson, pct(z.c, z.ids.length)); }
  quizEnd(true); scrollTo(0, 0); $('#main h1').focus({ preventScroll: true });
}
function toTop() { const t = $('.qtop') || $('#main'); scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 76) }); }
function quizEnd(play) {
  const z = quiz, n = z.ids.length, p = pct(z.c, n), s = starsOf(p), em = heavyL(Lm[z.lesson || z.tu]), bloom = z.lesson && Store.stage(z.lesson) === 3 && z.was < 3, ls = z.lesson && lesOf(M(z.lesson)), next = ls && ls[ls.indexOf(Lm[z.lesson]) + 1], bad = z.ids.filter(i => !okAt(Qm[i], z.a[i]));
  main(`${resultTop({ c: z.c, n, p, s, title: z.lesson ? Lm[z.lesson].title : z.title, msg: z.warm ? 'Khởi động xong, người nóng rồi đó!' : bloom ? 'Bông hoa của bài này vừa nở!' : s === 3 ? 'Tuyệt vời, bạn nắm bài rất chắc.' : s ? 'Gần tới rồi. Từ 80% là đủ 3 sao.' : 'Mình đọc lại 80/20 rồi thử lần nữa nhé.', em, extra: z.best > 2 ? `Chuỗi đúng dài nhất: ${z.best} câu` : '' })}
   <div class="wrap"><div class="solo"><div class="row" style="justify-content:center;margin-bottom:10px">${z.warm ? `<a class="btn" href="#hom-nay">Về trang chủ</a><button class="btn ghost" type="button" id="again">Thêm 3 câu nữa</button>` : `${bad.length && bad.length < n ? `<button class="btn" type="button" id="redo">Làm lại ${bad.length} câu sai</button>` : ''}<button class="btn ${bad.length && bad.length < n ? 'ghost' : ''}" type="button" id="again">${z.make ? 'Làm lượt mới' : z.tu ? 'Làm lại cả bài' : 'Làm lại'}</button>${next ? `<a class="btn ghost" href="#bai-${next.id}">Bài tiếp theo</a>` : `<a class="btn ghost" href="#${z.back || 'trac-nghiem'}">Về danh sách</a>`}`}</div><h2 style="margin-top:26px">Xem lại các câu</h2>${review(z.ids, z.a, z.ord)}</div></div>`);
  $('#again').onclick = () => { const ca = z.lesson || z.tu, o = ca ? { key: z.key, ids: shuffle(casesOf(ca).map(q => q.id)), lesson: ca, back: 'trac-nghiem-' + M(ca) } : z.make ? { ...z, ...z.make(), title: z.ten || z.title, redo: 0 } : { ...z }; if (!o.ids?.length) return go(z.back); delete o.over; delete o.c; startQuiz(o); drawQuiz(); toTop(); };
  /* lượt làm lại câu sai: tu là bài gốc. Không gắn lesson, vì làm đúng vài câu sót lại không được tính là đạt cả bài. */
  if ($('#redo')) $('#redo').onclick = () => { const tu = z.lesson || z.tu; startQuiz({ key: z.key, ids: shuffle(bad), title: tu ? `Làm lại câu sai: ${short(Lm[tu])}` : z.redo ? z.title : `${z.qt ? 'Làm lại ca sai' : 'Làm lại câu sai'}: ${z.title}`, back: tu ? 'quiz-' + tu : z.back, make: z.make, ten: z.ten || z.title, qt: z.qt, g: tu ? G(tu) : z.g, tu, redo: 1 }); drawQuiz(); toTop(); };
  celebrate(p, s, play, em);
}
function resultTop({ c, n, p, s, title, msg, extra, em }) {
  return `<section class="result ${s === 3 ? 'win' : ''}"><div class="rays"></div><div class="wrap"><h1 tabindex="-1" style="font-size:clamp(26px,4vw,38px)">${esc(title)}</h1><div class="big" role="img" aria-label="${s} trên 3 sao">${[1, 2, 3].map(i => `<span>${star(i <= s)}</span>`).join('')}</div>
   <p class="score"><span id="cnt">${c}</span><small>/${n} câu đúng</small></p><div class="pbar"><div class="track" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="Tỉ lệ đúng"><i id="pfill"></i></div><u id="prun" aria-hidden="true">${Pet.sticker('rabbit', { size: 44 })}</u><b style="left:${Math.min(94, Math.max(6, p))}%;${Math.abs(p - 80) < 17 && p !== 80 ? 'top:-34px' : p === 80 ? 'display:none' : ''}">${p}%</b><b class="goal">80% đủ 3 sao</b></div>
   <div class="row">${cat(s === 3 ? 'vui' : s ? 'ok' : 'buon')}<div style="text-align:left;max-width:340px"><h2>${msg}</h2>${extra ? `<p>${extra}</p>` : ''}</div></div>${s === 3 && !em ? `<div class="reo" aria-hidden="true">${gang(innerWidth < 600 ? 5 : 8, 60)}</div>` : ''}</div></section>`;
}
let fxT = [];
/* em: bài về chuyện buồn, chỉ hiện sao, không pháo giấy */
function celebrate(p, s, play, em) {
  fxT.forEach(clearTimeout); fxT = []; requestAnimationFrame(() => requestAnimationFrame(() => { if ($('#pfill')) { $('#pfill').style.width = p + '%'; $('#prun').style.left = p + '%'; } }));
  if (!play) return; countUp($('#cnt'), +$('#cnt').textContent);
  for (let i = 0; i < s; i++) fxT.push(setTimeout(() => { Sound.play('pop', i); if (em) return; Confetti(22, [.35, .5, .65][i], .3); burst($$('.big span')[i], 9, 90); }, calm() ? 0 : 480 + i * 500));
  fxT.push(setTimeout(() => { if (s === 3 && !em) { Sound.play('win'); Confetti(170, .5, .3); fxT.push(setTimeout(() => Confetti(90, .2, .4), 500), setTimeout(() => Confetti(90, .8, .4), 900)); } else Sound.play('soft'); }, 700 + s * 500));
}
const review = (ids, a, ord) => ids.map((id, i) => { const q = Qm[id]; if (!q) return ''; const k = a[id], ok = okAt(q, k); return `<details class="rev g-${Lm[q.l].group} ${ok ? '' : 'bad'} ${isQt(q) ? 'soi' : ''}" data-ok="${ok ? 1 : 0}"><summary><i>${i + 1}</i><span>${fmt(q.s ? q.s.length > 150 ? q.s.slice(0, 150).replace(/\*\*/g, '') + '… ' : q.s.replace(/\*\*/g, '') + ' ' : '')}<b>${fmt(q.q)}</b></span></summary><div><div class="tag"><span>${esc(short(Lm[q.l]))}</span>${isQt(q) ? cay(q.lv) : `<span>${BLOOM[q.b]}</span>`}${k == null ? '<span>Chưa trả lời</span>' : ''}</div>${isQt(q) ? qtStem(q) : q.s.length > 150 ? caHtml(q) : ''}<div class="opts">${optHtml(q, ord?.[id] || q.o.map((_, i) => i), k, true, 'div')}</div><div style="margin-top:14px">${why(q)}</div>${isQt(q) ? '' : ttin(q)}${isQt(q) ? '' : `<p><a href="#nhanh-${q.l}">Ôn lại bài này</a></p>`}</div></details>`; }).join('');

/* ---------- Khởi động 3 câu: câu Bloom 3, ưu tiên bài đã học ---------- */
function warmIds() {
  const ms = inFocus().map(m => m.id), pool = QS.filter(q => q.u === 'P' && q.b === 3 && ms.includes(M(q.l)) && !heavy(q)), known = pool.filter(q => Store.s.L[q.l]?.o);
  const a = shuffle(known), b = shuffle(pool.filter(q => !known.includes(q))); return { ids: [...a, ...b].slice(0, 3).map(q => q.id) };
}
/* ---------- Trộn ca: tự chọn môn, Bloom, số câu, cách làm ---------- */
const cfg = { m: 'all', b: { 3: 1, 4: 1, 5: 1 }, n: 10, mode: 'luyen' };
const mixPool = () => QS.filter(q => q.u === 'P' && cfg.b[q.b] && (cfg.m === 'all' || M(q.l) === cfg.m));
/* trộn đều các môn: lấy lần lượt mỗi môn một câu rồi xáo */
function mixIds() { const p = shuffle(mixPool()), by = OPEN.map(m => p.filter(q => M(q.l) === m.id)).filter(a => a.length), out = []; for (let i = 0; out.length < Math.min(cfg.n, p.length); i++) { const q = by[i % by.length][Math.floor(i / by.length)]; if (q) out.push(q.id); } return shuffle(out); }
function mix() {
  const chip = (g, k, t, on) => `<button type="button" class="chon" data-${g}="${k}" aria-pressed="${!!on}">${t}</button>`, n = mixPool().length, bad = Store.wrong().filter(i => Qm[i]).length;
  main(`<section class="head w-quiz"><div class="wrap"><div class="txt"><a class="back" href="#trac-nghiem">${icon('prev')}Trắc nghiệm</a><h1 tabindex="-1">Trộn ca các môn</h1><p class="lead">Không biết trước ca thuộc môn nào, giống lúc đi thi thật.</p></div>${Pet.buddy('unicorn', { size: 128, hold: 'balloon', wear: 'coat', cls: 'big' })}</div></section>
  <div class="wrap"><div class="solo"><div class="panel tron"><h2>Môn</h2><div class="hangchon">${chip('m', 'all', 'Trộn tất cả', cfg.m === 'all')}${OPEN.map(m => chip('m', m.id, m.name, cfg.m === m.id)).join('')}</div>
   <h2>Mức Bloom</h2><div class="hangchon">${[3, 4, 5].map(b => chip('b', b, `${BLOOM[b].slice(6)}`, cfg.b[b])).join('')}</div>
   <h2>Số ca</h2><div class="hangchon">${[5, 10, 20, 40].map(x => chip('n', x, `${x} ca`, cfg.n === x)).join('')}</div>
   <h2>Cách làm</h2><div class="hangchon">${chip('mode', 'luyen', 'Luyện tập, giải thích ngay', cfg.mode === 'luyen')}${chip('mode', 'thi', 'Thi thử, 90 giây mỗi ca', cfg.mode === 'thi')}</div>
   <div class="row" style="margin-top:24px"><button class="btn" type="button" id="st" ${n ? '' : 'disabled'}>${n ? `Bắt đầu ${Math.min(cfg.n, n)} ca` : 'Chọn ít nhất một mức Bloom'}</button>${bad ? `<a class="btn ghost" href="#luyen-sai">Luyện ${Math.min(20, bad)} câu từng sai</a>` : ''}</div></div></div></div>`);
  $$('.chon').forEach(b => b.onclick = () => { const [g, k] = Object.entries(b.dataset)[0], y = scrollY; if (g === 'b') cfg.b[k] = cfg.b[k] ? 0 : 1; else cfg[g] = g === 'n' ? +k : k; Sound.play('tap'); mix(); scrollTo(0, y); $(`.chon[data-${g}="${k}"]`).focus({ preventScroll: true }); });
  $('#st').onclick = async () => { if (cfg.mode === 'thi') { const ids = mixIds(); if (await clearRun()) begin({ m: cfg.m === 'all' ? 'mix' : cfg.m, w: 0, ids, left: ids.length * 9e4 }); } else { quiz = null; go('luyen-tron'); } };
}
