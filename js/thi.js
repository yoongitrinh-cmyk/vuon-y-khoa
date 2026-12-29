/* Đề thi tuần của từng môn, đề trộn các môn, thi thử tính giờ, kết quả.
   run {m môn hoặc 'mix', w tuần (0: thi thử), ids, ord, a, f cờ, i, at, left mili giây còn lại}. Rời trang là đồng hồ dừng. */
const PHUT = 50, SOCAU = 50, shortMon = m => m === 'mix' ? 'trộn các môn' : mon(m).name;
const examName = r => isQtRun(r.m) ? `đề quốc tế ${VAN[r.m.slice(3)]}` : r.w ? `đề ${r.m === 'mix' ? 'trộn' : mon(r.m).name.split(' ')[0]} tuần ${r.w}` : `bài thi thử ${r.ids?.length || r.n} câu`;
/* số đề soạn sẵn của môn; từ tuần sau đó và đề trộn thì ghép từ các câu trong web */
const soDe = m => m === 'mix' ? 0 : mon(m).de || 4;
const examsOf = (m, w) => Store.s.E.filter(e => e.m === m && e.w === w);
const bestOf = (m, w) => examsOf(m, w).reduce((b, e) => !b || e.c / e.n > b.c / b.n ? e : b, null), sao = e => e ? starsOf(pct(e.c, e.n)) : 0;
function examIds(m, w) {
  if (w <= soDe(m)) { const a = QS.filter(q => q.u === 'E' + w && M(q.l) === m).map(q => q.id); if (a.length) return shuffle(a); }
  /* đề ghép: lấy từ câu có sẵn, ưu tiên câu từng sai rồi tới câu chưa gặp */
  const r = rng(w * 7919 + 13 + (m === 'noi' ? 0 : m.length * 977 + m.charCodeAt(0))), by = {}, bad = new Set(Store.wrong()), used = new Set(), out = [];
  QS.forEach(q => { if (m === 'mix' || M(q.l) === m) if (!(M(q.l) === 'san' && q.b === 5)) (by[q.l] ||= []).push(q); });
  const take = (l, wantTh) => { const c = by[l]?.filter(q => !used.has(q.id) && (!wantTh || q.th)).map(q => [q, (bad.has(q.id) ? 3 : 0) + (Store.s.T[q.id] ? 0 : 1.2) + r() * 2 - (!wantTh && q.th ? 2 : 0)]).sort((a, b) => b[1] - a[1])[0]; if (c) { used.add(c[0].id); out.push(c[0].id); } };
  const part = (ms, n, th) => { const start = out.length, all = shuffle(ms, r), T = new Set(all.filter(l => by[l]?.some(q => q.th)).slice(0, th)); let i = 0; for (; out.length - start < n && i < all.length; i++) take(all[i], T.has(all[i])); for (const l of shuffle(all, r)) { if (out.length - start >= n) break; take(l, false); } };
  if (m === 'mix') OPEN.forEach((x, i) => part(lesOf(x.id).map(l => l.id), Math.floor(SOCAU / OPEN.length) + (i < SOCAU % OPEN.length ? 1 : 0), Math.round(x.th / OPEN.length)));
  else part(lesOf(m).map(l => l.id), SOCAU, mon(m).th);
  return shuffle(out);
}

/* ---------- Bản đồ đề thi ---------- */
let chosen = {};
function weeks(m, w) {
  if (m !== 'mix') setMon(m); if (w) chosen[m] = w;
  const now = Store.week(), last = Math.max(0, ...Store.s.E.filter(e => e.m === m).map(e => e.w)), co = soDe(m) || 4, n = Math.max(co, now, chosen[m] || 0, last + (last >= co ? 1 : 0)), from = Math.max(1, n - 11), sel = chosen[m] ||= Math.min(n, Math.max(now, 1));
  const ls = m === 'mix' ? LES : lesOf(m), node = i => { const p = examPet(m, i) || { pic: z => Pet.sticker('unicorn', { size: z }) }, b = bestOf(m, i); return `<button type="button" class="nut ${b ? 'xong' : ''} ${i === now ? 'nay' : ''}" data-w="${i}" aria-pressed="${i === sel}" aria-label="Đề tuần ${i}${i === now ? ', tuần này' : ''}${b ? `, ${sao(b)} sao` : ', chưa làm'}"><span class="con">${p.pic(48)}</span><b>${i}</b>${starsRow(sao(b))}<small>${i === now ? 'Tuần này' : 'Tuần ' + i}</small></button>`; };
  main(`<section class="head w-exam"><div class="wrap"><div class="txt"><h1 tabindex="-1">Thi thử mỗi tuần</h1><p class="lead">${m === 'mix' ? `Mỗi đề trộn đều ${vaList(OPEN.map(ten))}, giống lúc ôn thi tốt nghiệp.` : `${ls.length > SOCAU ? `Mỗi đề lấy ${SOCAU} bài ${mon(m).name} khác nhau, làm hai đề đầu là gặp đủ ${ls.length} bài.` : `Mỗi đề phủ đủ ${ls.length} bài ${mon(m).name}.`} ${QS.some(q => q.th && M(q.l) === m) ? 'Lý thuyết trộn với tình huống lâm sàng như đề thi kết thúc học phần.' : 'Câu nào cũng là ca lâm sàng, viết theo khuôn đề minh họa của Hội đồng Y khoa Quốc gia.'}`}</p></div>${Pet.buddy('lion', { size: 128, hold: 'star', wear: 'coat', cls: 'big' })}</div><div class="wrap">${monTabs('thi-tuan', m, `<a class="m-mix" href="#thi-tuan-mix" ${m === 'mix' ? 'aria-current="page"' : ''}>${mo('rainbow', 24)}<span>Đề trộn</span></a>`)}</div></section>
  <section class="band"><div class="wrap thi"><div class="bando m-${m}"><svg class="duongdi" aria-hidden="true"></svg><div class="nuts">${Array.from({ length: n - from + 1 }, (_, i) => node(from + i)).join('')}</div></div><aside class="panel the" id="the"></aside></div>
  ${hist(m) ? `<div class="wrap"><h2 style="margin-top:44px">Các lần thi</h2>${hist(m)}</div>` : ''}</section>`);
  const card = pop => {
    const w = chosen[m], b = bestOf(m, w), k = examsOf(m, w).length, p = examPet(m, w), mine = run && run.m === m && run.w === w, fixed = w <= soDe(m);
    $('#the').innerHTML = `${sprig('exam', w * 3)}<div class="tren">${p ? p.pic(92) : Pet.buddy('unicorn', { size: 92, hold: 'star' })}<div><h2>Đề tuần ${w}</h2><span class="stars lon">${starsRow(sao(b))}</span></div></div>${b ? `<p>Cao nhất <b>${b.c}/${b.n} câu</b> sau ${k} lần thi.</p>` : ''}
     <ul><li><b>${SOCAU} câu, ${PHUT} phút</b>, Bloom ${m === 'mix' ? '3–5' : mon(m).bloom}. Hết giờ tự nộp.</li><li>${fixed ? 'Câu hỏi không trùng với phần luyện tập.' : 'Ghép từ các câu trong web, ưu tiên câu bạn từng sai và câu chưa gặp.'}</li><li>Bấm Tạm dừng hoặc rời trang thì đồng hồ dừng, bài được giữ lại.</li><li>Từ 40% một sao, 60% hai sao, <b>80% đủ ba sao</b>.</li>${p ? `<li>${b && sao(b) ? `Bạn <b>${p.name}</b> đã về bộ sưu tập.` : `Từ 1 sao được đón bạn <b>${p.name}</b>.`}</li>` : ''}</ul>
     <div class="row">${mine ? `<a class="btn" href="#dang-thi">Thi tiếp, còn ${mmss(run.left)}</a>` : `<button class="btn" type="button" id="go">${b ? 'Thi lại' : 'Vào thi'}</button>`}</div>${run && !mine ? `<p class="do">Bạn đang làm dở ${examName(run)}. <a href="#dang-thi">Thi tiếp bài đó</a></p>` : ''}`;
    if ($('#go')) $('#go').onclick = async () => { if (await clearRun()) begin({ m, w, ids: examIds(m, w), left: PHUT * 6e4 }); };
    if (pop) { $('#the').classList.remove('nay'); void $('#the').offsetWidth; $('#the').classList.add('nay'); }
  };
  $$('.nut').forEach(b => b.onclick = () => { chosen[m] = +b.dataset.w; $$('.nut').forEach(x => x.setAttribute('aria-pressed', x === b)); Sound.play('tap'); card(1); if (innerWidth < 900) $('#the').scrollIntoView({ block: 'nearest', behavior: smooth() }); });
  card(); path();
}
/* đường đi uốn lượn nối các đề */
function path() {
  const map = $('.bando'), ns = $$('.nut'), way = $('.duongdi'); if (!map) return; let old = 0;
  const lay = () => {
    const w = map.clientWidth; if (!w || w === old) return; old = w; const c = w < 480 ? 2 : Math.min(ns.length, Math.max(3, Math.floor(w / 165))), rows = Math.ceil(ns.length / c), one = rows === 1;
    const P = ns.map((_, i) => { const r = Math.floor(i / c), k = r % 2 ? c - 1 - i % c : i % c; return [w * (k + .5) / c, 108 + r * 184 + (i % 2 ? 34 : 0) + (one ? 50 : 0)]; }), H = Math.max(...P.map(p => p[1])) + (one ? 170 : 120);
    map.style.height = H + 'px'; way.setAttribute('viewBox', `0 0 ${w} ${H}`); let d = 'M' + P[0];
    for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], p = P[i], q = P[i + 1], z = P[i + 2] || q; d += 'C' + [p[0] + (q[0] - a[0]) / 6, p[1] + (q[1] - a[1]) / 6, q[0] - (z[0] - p[0]) / 6, q[1] - (z[1] - p[1]) / 6, q[0], q[1]].map(v => v.toFixed(1)).join(' '); }
    way.innerHTML = `<path d="${d}" stroke="#fff" stroke-width="22"/><path d="${d}" stroke="#d9b18f" stroke-width="5" stroke-dasharray="2 15"/>`; ns.forEach((e, i) => { e.style.left = P[i][0] + 'px'; e.style.top = P[i][1] + 'px'; });
  };
  lay(); const ro = new ResizeObserver(lay); ro.observe(map);
}
const hist = m => { const es = Store.s.E.filter(e => !m || (m.call ? m(e.m) : e.m === m)); return es.length ? `<ul class="hist">${es.slice(0, 20).map(e => { const p = pct(e.c, e.n), t = `<span>${m && !m.call ? '' : tag(e.m)}${e.w ? 'Tuần ' + e.w : isQtRun(e.m) ? `Đề ${VAN[e.m.slice(3)]}` : `Thi thử ${e.n} câu`} · ${vday(dayOf(new Date(e.at)))}</span><span class="track"><i style="width:${p}%"></i></span><span>${p}%</span>`; return `<li class="${p >= 80 ? 'good' : ''}">${e.a ? `<a href="#ket-qua-${e.at}">${t}</a>` : `<div>${t}</div>`}</li>`; }).join('')}</ul>` : ''; };

/* ---------- Phòng thi ---------- */
let endAt = 0, beatN = 0;
async function clearRun() { return !run || !Object.keys(run.a).length || await ask('Bỏ bài đang làm dở?', `Bạn đã làm ${Object.keys(run.a).length} câu của ${examName(run)}. Bỏ rồi không lấy lại được.`, 'Bỏ, thi bài mới', 'Giữ lại'); }
function begin(o) { run = { ...o, ord: orders(o.ids), a: {}, f: {}, i: 0, at: Date.now(), all: o.left }; Store.run.set(run); Sound.play('bell'); go('dang-thi'); }
const keep = () => { if (run && endAt) { run.left = Math.max(0, endAt - Date.now()); Store.run.set(run); } };
function pauseRun() { if (!endAt) return; keep(); endAt = 0; clearInterval(tick); }
function beat() {
  clearInterval(tick); tick = setInterval(() => {
    if (!run || !endAt) return clearInterval(tick); const left = endAt - Date.now(); run.left = Math.max(0, left);
    if (left <= 0) { submit(); setTimeout(() => say('Hết giờ, bài đã được nộp'), 300); return; }
    const t = $('#tm'); if (t) { t.textContent = mmss(left); t.parentElement.classList.toggle('hot', left < 3e5); }
    if (!run.w5 && left < 3e5 && run.all > 6e5) { run.w5 = 1; say('Còn 5 phút'); Sound.play('bell'); } if (++beatN % 10 === 0) keep();
  }, 500);
}
function exam() {
  if (!run) return go('thi-tuan'); endAt = Date.now() + run.left; beat();
  main(`<div class="clock"><div class="wrap"><button class="btn ghost small" type="button" id="ps" aria-label="Tạm dừng">${icon('pause')}<span>Tạm dừng</span></button><span class="time">${icon('clock')}<span id="tm">${mmss(run.left)}</span></span><b class="n" id="n"></b><button class="btn small" type="button" id="sub">Nộp bài</button></div></div>
  <div class="wrap sheetx ${isQtRun(run.m) ? 'm-qt' : ''}"><div><h1 tabindex="-1" class="skip">Đang làm ${examName(run)}</h1><div id="qz"></div></div><details class="pad" ${innerWidth > 900 ? 'open' : ''}><summary>Bảng câu hỏi</summary><div class="nums" id="nums"></div><p>Ô xanh là đã trả lời. Chấm cam là câu cắm cờ.</p></details></div>`);
  $('#ps').onclick = () => { const r = run; pauseRun(); say('Đã tạm dừng, bài được giữ lại'); go(isQtRun(r.m) ? 'quoc-te' : r.w ? `de-${r.m}-${r.w}` : 'tron'); }; $('#sub').onclick = askSubmit;
  $('#nums').innerHTML = run.ids.map((_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join(''); $('#nums').onclick = e => { const b = e.target.closest('button'); if (b) { run.i = +b.dataset.i; if (innerWidth <= 900) $('.pad').open = false; drawExam(1); } }; drawExam();
}
function drawExam(top) {
  const r = run, id = r.ids[r.i], q = Qm[id], n = r.ids.length, done = Object.keys(r.a).length;
  $('#qz').innerHTML = `<div class="q ${isQt(q) ? 'qt' : ''}"><div class="tag"><h2>Câu ${r.i + 1}</h2>${isQt(q) ? nnBtn() : ''}</div>${stem(q)}<div class="opts" id="opts">${optHtml(q, r.ord[id], r.a[id], false)}</div></div><div class="qnav ex"><button class="btn ghost" type="button" id="pv" ${r.i ? '' : 'disabled'}>${icon('prev')}Trước</button><button class="btn ghost" type="button" id="fl" aria-pressed="${!!r.f[id]}">${icon('flag')}${r.f[id] ? 'Bỏ cờ' : 'Cắm cờ'}</button>${r.i + 1 < n ? `<button class="btn" type="button" id="nx">Tiếp${icon('next')}</button>` : `<button class="btn" type="button" id="nx">Nộp bài</button>`}</div>`;
  $('#n').textContent = `${done}/${n} câu`; $$('#nums button').forEach((b, i) => { const x = r.ids[i]; b.className = (r.a[x] != null ? 'a ' : '') + (r.f[x] ? 'f ' : '') + (i === r.i ? 'now' : ''); b.setAttribute('aria-label', `Câu ${i + 1}${r.a[x] != null ? ', đã trả lời' : ''}${r.f[x] ? ', cắm cờ' : ''}`); });
  $$('#opts .opt').forEach(b => b.onclick = () => { const k = +b.dataset.k; r.a[id] = k; Sound.play('tap'); drawExam(); $(`#opts [data-k="${k}"]`)?.focus({ preventScroll: true }); });
  $('#pv').onclick = () => { r.i--; drawExam(1); }; $('#nx').onclick = () => { if (r.i + 1 < n) { r.i++; drawExam(1); } else askSubmit(); }; $('#fl').onclick = () => { if (r.f[id]) delete r.f[id]; else r.f[id] = 1; drawExam(); $('#fl').focus({ preventScroll: true }); };
  keep(); if (top) scrollTo(0, 0);
}
async function askSubmit() { const n = run.ids.length, left = n - Object.keys(run.a).length, fl = Object.keys(run.f).length; if (await ask('Nộp bài nhé?', left ? `Bạn còn ${left} câu chưa trả lời${fl ? ` và ${fl} câu cắm cờ` : ''}. Câu bỏ trống tính là sai.` : fl ? `Bạn đã trả lời hết, còn ${fl} câu cắm cờ.` : `Bạn đã trả lời hết ${n} câu.`, 'Nộp bài', 'Làm tiếp') && run) submit(); }
function submit() {
  const r = run, n = r.ids.length, use = Math.round((r.all - Math.max(0, endAt ? endAt - Date.now() : r.left)) / 1000); run = null; endAt = 0; clearInterval(tick); Store.run.set(null); if ($('#ask').open) $('#ask').close();
  let c = 0; const du = duN(), g = {}, was = r.w ? bestOf(r.m, r.w) : null; for (const id of r.ids) { const q = Qm[id], ok = okAt(q, r.a[id]); if (ok) c++; const k = G(q.l); (g[k] ||= [0, 0])[1]++; if (ok) g[k][0]++; Store.answer(id, ok); }
  Store.exam({ at: r.at, m: r.m, w: r.w, c, n, t: use, g, ids: r.ids, a: r.a }); fresh = { at: r.at, rec: was && c / n > was.c / was.n, pet: !sao(was), du: DU.map((_, i) => i).slice(du, duN()) }; ordOf = { [r.at]: r.ord }; go('ket-qua-' + r.at);
}
let fresh = null, ordOf = {};
function result(at) {
  const e = Store.s.E.find(x => x.at === +at && x.a); if (!e) return go('thi-tuan');
  const n = e.n, p = pct(e.c, n), s = starsOf(p), f = fresh?.at === e.at ? fresh : null, play = f && !f.shown; if (f) f.shown = 1; const qs = e.ids.map(i => Qm[i]).filter(Boolean), hit = q => okAt(q, e.a[q.id]), need = Math.ceil([.4, .6, .8][s] * n) - e.c;
  const row = (t, fn, c = '') => { const x = qs.filter(fn), y = x.filter(hit).length; return x.length ? `<div class="${c}"><span>${t}</span><span class="track"><i style="width:${y / x.length * 100}%"></i></span><span>${y}/${x.length}</span></div>` : ''; };
  const by = {}; qs.forEach(q => { const a = by[q.l] ||= [0, 0]; a[1]++; if (!hit(q)) a[0]++; }); const weak = Object.entries(by).filter(([, a]) => a[0]).sort((a, b) => b[1][0] - a[1][0] || b[1][0] / b[1][1] - a[1][0] / a[1][1]).slice(0, 8), pet = e.w && s ? examPet(e.m, e.w) : null, nm = examName(e), gs = GROUPS.filter(g => qs.some(q => G(q.l) === g.id));
  main(`${resultTop({ c: e.c, n, p, s, title: `Kết quả ${nm}`, msg: s === 3 ? 'Đỉnh quá! Cả vườn đang vỗ tay cho bạn.' : s === 2 ? `Tốt lắm, thêm ${need} câu nữa là đủ 3 sao.` : s === 1 ? `Bạn đang đi đúng hướng, thêm ${need} câu nữa là được 2 sao.` : 'Không sao đâu, đây là bản đồ cho biết cần ôn chỗ nào.', extra: `${f?.rec ? '<b class="kl">Kỷ lục mới!</b> ' : ''}${(e.c / n * 10).toFixed(1).replace('.', ',')} điểm trên thang 10${e.t ? ` · làm trong ${Math.floor(e.t / 60)} phút ${e.t % 60} giây${isQtRun(e.m) ? `, trung bình ${Math.round(e.t / n)} giây mỗi ca (đề thật: 90 giây)` : ''}` : ''}` })}
  <section class="band"><div class="wrap">${f?.du?.length ? `<div class="veque panel"><span class="dan">${f.du.map(i => duPet(i).pic(f.du.length > 1 ? 72 : 96)).join('')}</span><div><h2>${f.du.map(i => duPet(i).name).join(', ').replace(/, ([^,]*)$/, ' và $1')} vừa bay về với bạn!</h2><p><a href="#bo-suu-tap">Xem bộ sưu tập</a></p></div></div>` : ''}${pet ? `<div class="veque panel">${pet.pic(96)}<div><h2>Bạn ${pet.name} ${f?.pet ? 'vừa dọn về với bạn!' : 'đang ở bộ sưu tập'}</h2><p><a href="#bo-suu-tap">Xem bộ sưu tập</a></p></div></div>` : ''}<div class="two"><div class="panel"><h2>Theo phần</h2><div class="meters">${gs.map(g => row(g.name, q => G(q.l) === g.id, 'g-' + g.id)).join('')}</div></div><div class="panel g-noitiet"><h2>Theo dạng câu</h2><div class="meters">${isQtRun(e.m) ? row('Chẩn đoán', q => q.dx) + row('Xử trí', q => !q.dx) + row('Độ khó 1–2', q => q.lv < 3) + row('Độ khó 3', q => q.lv === 3) + row('Độ khó 4–5', q => q.lv > 3) : row('Lý thuyết', q => q.th) + row('Tình huống', q => !q.th) + [3, 4, 5].map(b => row(['Áp dụng', 'Phân tích', 'Đánh giá'][b - 3], q => q.b === b)).join('')}</div><p style="margin-top:16px">Câu sai đã vào sổ luyện lại, bắt đầu từ ngày mai.</p></div></div>
   ${weak.length ? `<h2 style="margin-top:40px">Bài nên ôn trước</h2><div class="cards" style="margin-top:14px">${weak.map(([l, a]) => `<a class="card g-${G(l)}" href="#nhanh-${l}"><h3>${esc(short(Lm[l]))}</h3><p>Sai ${a[0]}/${a[1]} câu</p>${flower(G(l), Math.max(1, Store.stage(l)))}</a>`).join('')}</div>` : ''}
   <h2 style="margin-top:40px">Đáp án và giải thích</h2><div class="seg" role="group" aria-label="Lọc câu"><button type="button" aria-pressed="false" data-f="0">${n - e.c} câu sai</button><button type="button" aria-pressed="true" data-f="">Tất cả ${n} câu</button></div><div id="rv">${review(e.ids, e.a, ordOf[e.at])}</div><div class="row" style="margin-top:26px"><a class="btn" href="#${isQtRun(e.m) ? 'quoc-te' : e.w ? `de-${e.m}-${e.w}` : 'tron'}">${isQtRun(e.m) ? 'Về mục Quốc tế' : e.w ? 'Về bản đồ đề thi' : 'Về trang trộn ca'}</a></div></div></section>`);
  $$('.seg button').forEach(b => b.onclick = () => { $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.rev').forEach(d => d.hidden = b.dataset.f !== '' && d.dataset.ok !== b.dataset.f); });
  if (e.c < n) $('.seg button').click(); celebrate(p, s, play);
}
