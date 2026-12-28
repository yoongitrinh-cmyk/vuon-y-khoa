/* Trang chủ, nhà của từng môn, bộ sưu tập bạn thú, tiến độ. */
const unread = m => lesOf(m).filter(l => !Store.s.L[l.id]?.o), doneToday = m => lesOf(m).filter(l => Store.s.L[l.id]?.o === dayOf()), examDay = m => Store.s.set.exam?.[m] || '';
/* số bài mới mỗi ngày để kịp ngày thi, chừa lại vài ngày cuối để ôn */
function pace(m) { const e = examDay(m), left = unread(m).length + doneToday(m).length; if (!e || e <= dayOf()) return 1; const d = daysTo(dayOf(), e); return Math.max(1, Math.ceil(left / Math.max(1, d - Math.min(3, Math.floor(d / 4))))); }
const tag = m => `<em class="mtag m-${/^qt-/.test(m) ? 'qt' : m}">${/^qt-/.test(m) ? 'Quốc tế' : mon(m)?.name.split(' ')[0] || 'Trộn'}</em>`;
function planItems() {
  const out = [], ms = inFocus(), nay = luot(), few = ms.length > 1 ? 2 : 4;
  if (run) out.push({ h: 'dang-thi', pic: star(1), t: `Thi tiếp ${examName(run)}`, s: `Đang tạm dừng, còn ${mmss(run.left)}` });
  for (const m of ms) {
    const did = doneToday(m.id), next = nay.includes(m) ? unread(m.id).slice(0, Math.max(0, pace(m.id) - did.length)) : [];
    did.slice(0, 2).forEach(l => out.push({ h: 'bai-' + l.id, m: m.id, pic: petLesson(l).pic(46), t: short(l), s: 'Bài mới, đã học hôm nay', done: 1 }));
    next.slice(0, few).forEach(l => out.push({ h: 'bai-' + l.id, m: m.id, pic: animal(l.group), t: short(l), s: `Bài mới · ${group(l.group).name}` }));
    if (next.length > few) out.push({ h: 'tong-quan-' + m.id, m: m.id, pic: star(1), t: `Thêm ${next.length - few} bài mới nữa`, s: 'Để kịp ngày thi' });
  }
  const due = Store.due().filter(id => Lm[id] && ms.some(m => m.id === M(id)));
  due.slice(0, 3).forEach(id => out.push({ h: 'nhanh-' + id, m: M(id), pic: flower(G(id), Store.stage(id)), t: `Ôn lại: ${short(Lm[id])}`, s: 'Đến hạn ôn 80/20, khoảng 2 phút' }));
  if (due.length > 3) out.push({ h: 'on-nhanh', pic: star(1), t: `Còn ${due.length - 3} bài đến hạn ôn`, s: 'Mỗi bài khoảng 2 phút' });
  const w = Store.wrong(true).filter(id => Qm[id]).length; if (w) out.push({ h: 'luyen-sai', pic: star(0), t: `Luyện lại ${Math.min(20, w)} câu từng sai`, s: 'Làm đúng 3 lần cách ngày là xong' });
  const wk = Store.week(); if (Store.drops() && !run) for (const m of ms) { const b = bestOf(m.id, wk); if (b || ms.length < 3 || (nay.includes(m) && unread(m.id).length < lesOf(m.id).length)) out.push({ h: `de-${m.id}-${wk}`, m: m.id, pic: Pet.sticker('lion', { size: 46 }), t: `Đề thi tuần ${wk}`, s: b ? `Đã làm: ${b.c}/${b.n} câu` : '50 câu trong 50 phút, làm trước cuối tuần', done: !!b }); }
  return out;
}
/* mở từ ba môn trở lên thì mỗi ngày chỉ mời hai môn, luân phiên cho đỡ ngợp; môn đã hẹn ngày thi thì ngày nào cũng có */
const luot = () => { const ms = inFocus(); if (ms.length < 3) return ms; const k = (daysTo('2026-01-01', dayOf()) % 2 + 2) % 2; return ms.filter((m, i) => i % 2 === k || examDay(m.id) > dayOf()); };
const nextLesson = () => { const ms = inFocus(), last = ms.find(m => m.id === MN) || ms[0]; return unread(last.id)[0] || ms.map(m => unread(m.id)[0]).find(Boolean); };
const NOI = ['Uống miếng nước rồi mình bắt đầu nhé!', 'Học 5 phút thôi cũng tính là học đó.', 'Có hộp quà đang chờ bạn ở dưới kìa!', 'Các bạn thú nhớ bạn lắm luôn.', 'Mở nhà nào trước cũng được, mình theo bạn.', 'Gấu Khâu Vá và Gà Con mở cửa nhà rồi, ghé chơi không?', `Cáo Du Học mang về 80 ca kiểu nước ngoài ở mục Quốc tế kìa!`];
let noi = 0, more = false;
function missions() {
  const d = Store.day(); return [
    { h: 'khoi-dong', k: 'boba', t: 'Khởi động 3 câu dễ', s: 'Khoảng 2 phút', ok: !!d.k },
    { h: Store.due().find(id => Lm[id]) ? 'nhanh-' + Store.due().find(id => Lm[id]) : nextLesson() ? 'bai-' + nextLesson().id : 'on-nhanh', k: 'book', t: 'Học hoặc ôn 1 bài', s: 'Bài mới hay ôn 80/20 đều được', ok: (d.r || 0) > 0 },
    { h: 'tron', k: 'star', t: `Trả lời đúng 5 câu`, s: `Hôm nay đã đúng ${Math.min(5, d.q || 0)}/5`, ok: (d.q || 0) >= 5 }];
}
function home() {
  const h = new Date().getHours(), items = planItems(), left = items.filter(i => !i.done), fresh = !Store.drops(), n = nextLesson(), ms = missions(), got = ms.filter(x => x.ok).length, opened = !!Store.day().g;
  const hi = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const bub = fresh ? 'Mình là mèo Bông! Học xong một bài là có một bạn thú dọn về với bạn.' : got === 3 && !opened ? 'Đủ 3 việc rồi, mở quà thôi!' : !left.length ? 'Hôm nay xong hết rồi. Nghỉ ngơi đi nhé!' : Store.streak() > 1 && noi % 2 ? `Bạn đã học ${Store.streak()} ngày liền. Giữ chuỗi này nhé!` : NOI[noi % NOI.length];
  const nhaCard = m => { const ls = lesOf(m.id), b = bloomed(ls), rd = ls.length - unread(m.id).length; return m.open ? `<a class="nha m-${m.id}" href="#mon-${m.id}">${house(m.id)}<strong>${m.nha}</strong><span class="track"><i style="width:${ls.length ? rd / ls.length * 100 : 0}%"></i></span><small>${rd}/${ls.length} bài đã học · ${b} hoa nở</small></a>` : `<a class="nha dang m-${m.id}" href="#mon-${m.id}">${house(m.id)}<strong>${m.nha}</strong><small>Đang xây, chờ tài liệu</small></a>`; };
  const mon0 = addDays(dayOf(), -((new Date().getDay() + 6) % 7)), pets = petCount();
  main(`<section class="sky"><svg class="scene" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="1090" cy="110" r="46" fill="#ffe38a"/><circle cx="1090" cy="110" r="68" fill="#ffe38a" opacity=".35"/>
    <g fill="none" stroke-width="15" opacity=".6"><path d="M700 620V470a250 250 0 0 1 500 0" stroke="#f9a9bc"/><path d="M715 620V470a235 235 0 0 1 470 0" stroke="#fbd98a"/><path d="M730 620V470a220 220 0 0 1 440 0" stroke="#a9d8b5"/><path d="M745 620V470a205 205 0 0 1 410 0" stroke="#a9cdeb"/></g>
    <g class="cloud" fill="#fff" opacity=".9"><path d="M600 130a34 34 0 0 1 62-18a28 28 0 0 1 46 22a22 22 0 0 1-4 44H604a24 24 0 0 1-4-48z"/><path d="M880 236a26 26 0 0 1 48-12a22 22 0 0 1 36 18a17 17 0 0 1-3 34h-78a19 19 0 0 1-3-40z"/></g>
    <path d="M0 470C180 380 360 380 560 450S980 520 1200 390V760H0z" fill="#d6f0cf"/><path d="M0 560C220 480 420 520 620 550S1000 580 1200 510V760H0z" fill="#c9ebc0"/><path d="M0 650C260 610 560 660 800 640S1080 620 1200 632V760H0z" fill="#bfe8b4"/></svg>
   <div class="wrap"><div class="hello"><button class="bong" type="button" aria-label="Chọc mèo Bông">${cat(got === 3 || fresh || !left.length ? 'vui' : h >= 23 || h < 5 ? 'ngu' : 'ok')}</button><div><p class="bubble">${esc(bub)}</p><h1 tabindex="-1">${hi}, hôm nay mình vào nhà nào chơi?</h1>
     <div class="row">${n ? `<a class="btn" href="#bai-${n.id}">${Store.s.L[n.id] || !fresh ? 'Học tiếp' : 'Học bài đầu tiên'}: ${esc(short(n))}</a>` : `<a class="btn" href="#tron">Luyện ca trộn các môn</a>`}</div></div></div>
    <div class="town">${MON.map(nhaCard).join('')}</div></div></section>
  <section class="band duoi"><div class="wrap day">
   <div class="cot"><div class="plan panel"><header><h2>Việc hôm nay</h2><div class="seg" role="group" aria-label="Hôm nay học môn nào">${[['all', 'Tất cả'], ...OPEN.map(m => [m.id, ten(m)])].map(([k, t]) => `<button type="button" data-fo="${k}" aria-pressed="${focus() === k}">${t}</button>`).join('')}</div></header>${inFocus().length > 2 ? `<p class="luot">Hôm nay mời bạn vào nhà ${vaList(luot().map(ten))}. Muốn học riêng một môn thì chọn ở trên.</p>` : ''}
    <ol>${[...left, ...items.filter(i => i.done)].map((i, k) => `<li class="${i.done ? 'done' : ''}" ${k > 4 && !more ? 'hidden' : ''}><a href="#${i.h}">${i.pic}<span><strong>${esc(i.t)}</strong><small>${i.m && inFocus().length > 1 ? tag(i.m) : ''}${esc(i.s)}</small></span><span class="go">${icon(i.done ? 'check' : 'next')}</span></a></li>`).join('')}</ol>${items.length > 5 && !more ? `<button class="btn ghost small" type="button" id="them">Xem thêm ${items.length - 5} việc</button>` : ''}</div>
   <div class="doi"><div class="panel"><h2>Tuần này</h2><div class="tuan">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => { const d = addDays(mon0, i), on = Store.s.D[d]?.x; return `<span class="${d === dayOf() ? 'nay' : ''}"><i>${on ? mo(Pet.moAt('home', i * 2), 28) : ''}</i>${x}</span>`; }).join('')}</div><p>${Store.streak() ? `Chuỗi ${Store.streak()} ngày học liền.` : 'Học một chút hôm nay để dán sticker đầu tiên.'}</p><div class="thucung" aria-hidden="true">${gang(3, 96)}</div></div>
   <div class="panel"><h2>Ngày thi</h2><form id="exf">${OPEN.map(m => { const e = examDay(m.id), d = e ? daysTo(dayOf(), e) : 0; return `<label class="m-${m.id}" for="exd-${m.id}"><b>${m.name}</b><input type="date" id="exd-${m.id}" data-m="${m.id}" value="${esc(e)}"><small>${!e ? 'Chọn ngày để Bông chia bài giúp bạn' : d > 0 ? `Còn ${d} ngày · ${unread(m.id).length ? `${pace(m.id)} bài mới mỗi ngày` : 'đã học đủ bài, giờ ôn 80/20'}` : d ? 'Đã thi xong' : 'Thi hôm nay, tự tin lên nhé!'}</small></label>`; }).join('')}</form></div></div></div>
   <div class="cot"><div class="qua panel ${got === 3 && !opened ? 'ready' : ''}">${sprig('home', noi, 3)}<h2>Quà hôm nay</h2><p>${opened ? 'Bạn đã mở quà hôm nay. Mai lại có hộp mới nhé!' : 'Làm xong 3 việc nhỏ là được mở hộp.'}</p>
    <div class="qhop">${opened ? `<span class="daqua">${mo(QUA[(Store.gifts() - 1) % 36], 84)}<b>${Store.gifts() > 36 ? '5 giọt nước' : TIVI[QUA[Store.gifts() - 1]]}</b></span>` : giftBox()}</div>
    <ol>${ms.map(x => `<li class="${x.ok ? 'ok' : ''}"><a href="#${x.h}">${x.ok ? icon('check') : mo(x.k, 28)}<span><strong>${x.t}</strong><small>${x.ok ? 'Xong rồi!' : x.s}</small></span></a></li>`).join('')}</ol>
    ${opened ? '' : `<button class="btn" type="button" id="moqua" ${got === 3 ? '' : 'disabled'}>${got === 3 ? 'Mở quà!' : `Đã xong ${got}/3`}</button>`}</div>
   <a class="panel bst" href="#bo-suu-tap"><h2>Bạn thú của bạn: ${pets.got}/${pets.all}</h2><p>${pets.got ? 'Chạm để xem cả bộ sưu tập.' : 'Học xong bài đầu tiên là có bạn đầu tiên.'}</p><span class="hang">${pets.last.length ? pets.last.map(p => p.pic(62)).join('') : [0, 50, 78, 120].map(i => LES[i] ? petLesson(LES[i]).ghost(62) : '').join('')}</span></a></div>
  </div><div class="parade" aria-hidden="true">${gang(innerWidth < 761 ? 7 : 15, 54)}</div></section>`);
  $$('#exf input').forEach(x => x.onchange = () => { Store.set('exam', { ...Store.s.set.exam, [x.dataset.m]: x.value }); say(x.value ? `Đã lên lịch ${mon(x.dataset.m).name}: ${pace(x.dataset.m)} bài mới mỗi ngày` : 'Đã bỏ ngày thi'); x.blur(); home(); });
  $('#exf').onsubmit = e => e.preventDefault();
  $$('[data-fo]').forEach(b => b.onclick = () => { const y = scrollY; Store.set('focus', b.dataset.fo); home(); scrollTo(0, y); $(`[data-fo="${b.dataset.fo}"]`).focus({ preventScroll: true }); });
  if ($('#them')) $('#them').onclick = () => { more = true; const y = scrollY; home(); scrollTo(0, y); $$('.plan li a')[5]?.focus({ preventScroll: true }); };
  $('.bong').onclick = () => { noi++; const y = scrollY; Sound.play('tap'); $('.bubble').textContent = NOI[noi % NOI.length]; burst($('.bong'), 9, 90, ['heart', 'star', 'daisy']); scrollTo(0, y); };
  if ($('#moqua')) $('#moqua').onclick = () => { if (!Store.openGift()) return; const i = Store.gifts() - 1, k = QUA[i % 36]; gift({ pic: mo(k, 96), title: i < 36 ? `Bạn được tặng ${TIVI[k]}!` : 'Quà hôm nay: 5 giọt nước', text: i < 36 ? `Họa tiết tí hon: ${i + 1}/36. Mai quay lại mở hộp mới nhé.` : 'Bạn đã sưu tầm đủ 36 họa tiết, giỏi quá!', btn: [['Xem bộ sưu tập', 'bo-suu-tap'], ['Đóng', null, 'ghost']] }); };
}

/* ---------- Nhà của một môn ---------- */
function subject(id) {
  const m = mon(id); if (!m) return go('hom-nay');
  if (!m.open) { main(`<section class="head m-${id}"><div class="wrap dangxay">${house(id)}<div class="txt"><h1 tabindex="-1">${m.nha} đang xây</h1><p class="lead">${m.host} đang giữ chỗ cho bạn. Khi có tài liệu ${m.name}, bạn gửi cho Claude là nhà mở cửa: vẫn đủ Tổng quan, 80/20, Trắc nghiệm và Thi tuần như các nhà kia.</p><div class="row" style="margin-top:18px">${OPEN.map(x => `<a class="btn grp m-${x.id}" href="#mon-${x.id}">Sang ${x.nha}</a>`).join('')}</div></div></div></section>`); return; }
  setMon(id); const ls = lesOf(id), n = unread(id)[0], w = Store.week(), b = bestOf(id, w), due = Store.due().filter(x => Lm[x]?.m === id).length;
  main(`<section class="head nhahead m-${id}"><div class="wrap">${house(id)}<div class="txt"><h1 tabindex="-1">${m.nha} khoa</h1><p class="lead">${ls.length} bài · ${ls.length - unread(id).length} bài đã học · ${bloomed(ls)} hoa đã nở${examDay(id) > dayOf() ? ` · còn ${daysTo(dayOf(), examDay(id))} ngày tới ngày thi` : ''}</p>${n ? `<div class="row" style="margin-top:16px"><a class="btn grp" href="#bai-${n.id}">Học bài: ${esc(short(n))}</a></div>` : ''}</div></div></section>
  <div class="wrap"><nav class="phong" aria-label="Các mục của ${m.name}">${[['tong-quan', 'rabbit', 'Tổng quan', 'Mỗi ngày học một bài', '#ffd3df'], ['on-nhanh', 'hamster', '80/20', due ? `${due} bài đến hạn ôn` : 'Ôn nhanh khi sát ngày thi', '#ffe9a8'], ['trac-nghiem', 'owl', 'Trắc nghiệm', `${QS.filter(q => q.u === 'P' && M(q.l) === id).length} ca lâm sàng`, '#cfeaff'], ['thi-tuan', 'lion', 'Thi tuần', b ? `Tuần ${w}: ${b.c}/${b.n} câu` : `Đề tuần ${w} đang chờ`, '#e2d7fb']].map(([h, k, t, s, c]) => `<a href="#${h}-${id}" style="--t:${c}">${Pet.buddy(k, { size: 84, wear: 'bow', hold: { rabbit: 'book', hamster: 'cupcake', owl: 'pencil', lion: 'star' }[k] })}<strong>${t}</strong><small>${s}</small></a>`).join('')}</nav></div>
  <section class="garden"><div class="wrap"><div class="top"><h2>Khu vườn ${m.name}</h2><p>Chạm vào một cây để mở bài học đó</p></div>
   <div class="beds">${m.groups.map(g => { const gs = ls.filter(l => l.group === g.id), k = bloomed(gs); return `<div class="bed g-${g.id}"><header>${animal(g.id, k === gs.length ? 'vui' : 'ok')}<div><h3><a href="#khoa-${g.id}">${g.name}</a></h3><p>${g.pet} · ${k}/${gs.length} hoa nở</p></div></header><div class="plots">${gs.map(l => { const s = Store.stage(l.id); return `<a href="#bai-${l.id}" data-n="${esc(short(l))}" aria-label="${esc(l.title)}: ${STAGE[s]}">${flower(g.id, s || -1)}</a>`; }).join('')}</div></div>`; }).join('')}</div>
   <ol class="grow">${[['Đọc tổng quan', 'Hạt nảy mầm, một bạn thú về nhà'], ['Ôn 80/20', 'Che từ khóa rồi tự nhớ lại, cây ra nụ'], ['Trắc nghiệm từ 80%', 'Làm ca lâm sàng của bài, hoa nở']].map(([a, c], i) => `<li>${flower(m.groups[i % m.groups.length].id, i + 1)}<b>${a}</b><p>${c}</p></li>`).join('')}</ol></div></section>`);
}

/* ---------- Bộ sưu tập ---------- */
function albums() {
  const S = Store.s, best = (m, w) => S.E.some(e => e.m === m && e.w === w && starsOf(pct(e.c, e.n))), g = Store.gifts();
  return [...OPEN.map(m => ({ t: `Bạn thú ${m.nha}`, p: 'Học xong một bài ở mục Tổng quan là có một bạn.', c: 'm-' + m.id, x: lesOf(m.id).map(l => ({ ...petLesson(l), h: 'bai-' + l.id, on: !!S.L[l.id]?.o, d: S.L[l.id]?.o, tip: short(l) })) })),
    { t: 'Bạn thú phòng thi', p: 'Đề thi tuần đạt từ 1 sao là có một bạn.', c: 'm-mix', x: OPEN.flatMap(m => Array.from({ length: 12 }, (_, i) => ({ p: examPet(m.id, i + 1), m, w: i + 1 }))).filter(x => x.p).map(x => ({ ...x.p, h: `de-${x.m.id}-${x.w}`, on: best(x.m.id, x.w), tip: `Đề ${ten(x.m)} tuần ${x.w}` })) },
    { t: 'Bạn thú du lịch', p: 'Cứ 5 ca quốc tế làm đúng là có một bạn bay về.', c: 'm-qt', x: DU.map((_, i) => ({ ...duPet(i), h: 'quoc-te', on: i < duN(), tip: `Đúng ${(i + 1) * 5} ca quốc tế` })) },
    { t: 'Họa tiết tí hon', p: 'Mỗi ngày làm xong 3 việc nhỏ là mở được một hộp.', c: 'm-nhi', x: QUA.map((k, i) => ({ name: TIVI[k], pic: z => mo(k, z * .7), ghost: () => `<b class="hoi">?</b>`, h: 'hom-nay', on: i < g, tip: `Quà ngày thứ ${i + 1}` })) }];
}
const petCount = () => { const a = albums().flatMap(b => b.x), on = a.filter(x => x.on); return { got: on.length, all: a.length, last: on.filter(x => x.d).sort((p, q) => p.d < q.d ? 1 : -1).slice(0, 5) }; };
function collection() {
  const A = albums(), n = A.flatMap(a => a.x);
  main(`<section class="head m-mix"><div class="wrap"><div class="txt"><h1 tabindex="-1">Bạn thú của bạn</h1><p class="lead">${n.filter(x => x.on).length} trên ${n.length} bạn đã về nhà. Ô còn mờ là bạn đang chờ, chạm vào để đi đón.</p></div><span class="hang">${gang(innerWidth < 600 ? 3 : 5, 92)}</span></div></section>
  <div class="wrap" style="padding-bottom:48px">${A.map(a => `<section class="album ${a.c}"><h2>${a.t} · ${a.x.filter(x => x.on).length}/${a.x.length}</h2><p>${a.p}</p><div class="luoi">${a.x.map(x => `<a href="#${x.h}" class="${x.on ? 'on' : ''}"><span>${x.on ? x.pic(72) : x.ghost(72)}</span><small>${esc(x.on ? x.name : x.tip)}</small></a>`).join('')}</div></section>`).join('')}</div>`);
}

/* ---------- Tiến độ ---------- */
const LV = [[0, 'Hạt mầm'], [100, 'Mầm xanh'], [300, 'Cây non'], [700, 'Người làm vườn'], [1500, 'Chủ vườn hoa'], [3000, 'Bác sĩ của khu vườn'], [6000, 'Trưởng khoa vườn thú']];
function progress() {
  const S = Store.s, x = Store.drops(), lv = LV.filter(l => x >= l[0]).at(-1), nx = LV[LV.indexOf(lv) + 1], w = Store.wrong().filter(i => Qm[i]), due = Store.wrong(true).filter(i => Qm[i]), all = LES.length;
  const T = f => [...QS, ...QT].filter(f).reduce((a, q) => { const t = S.T[q.id]; return t ? [a[0] + t[0], a[1] + t[1]] : a; }, [0, 0]), tot = T(() => true), bar = (c, n, [k, t]) => { const p = t ? Math.round(k / t * 100) : 0; return `<div class="${c}"><span>${n}</span><span class="track"><i style="width:${p}%"></i></span><span>${t ? p + '%' : 'chưa'}</span></div>`; };
  main(`<section class="head"><div class="wrap"><div class="txt"><h1 tabindex="-1">${lv[1]}</h1><p class="lead">${x} giọt nước${nx ? ` · thêm ${nx[0] - x} giọt nữa để thành ${nx[1]}` : ' · cấp cao nhất rồi đó'}</p>${nx ? `<div class="bar" style="margin-top:12px"><i style="width:${(x - lv[0]) / (nx[0] - lv[0]) * 100}%"></i></div>` : ''}</div>${cat(x ? 'vui' : 'ok')}</div></section>
  <section class="band"><div class="wrap"><div class="nums4"><div><b>${Store.streak()}</b><span>ngày học liên tục</span></div><div><b>${all - unread('all').length}/${all}</b><span>bài đã đọc tổng quan</span></div><div><b>${bloomed(LES)}/${all}</b><span>bông hoa đã nở</span></div><div><b>${tot[1] ? Math.round(tot[0] / tot[1] * 100) + '%' : '–'}</b><span>câu trả lời đúng</span></div></div>
   <div class="two" style="margin-top:28px">${OPEN.map(m => `<div class="panel"><h2>Tỉ lệ đúng ${m.name}</h2><div class="meters">${m.groups.map(g => bar('g-' + g.id, g.name, T(q => G(q.l) === g.id))).join('')}</div></div>`).join('')}
   <div class="panel"><h2>Sổ câu sai</h2>${w.length ? `<p style="margin:10px 0 16px">${w.length} câu đang chờ bạn làm đúng, ${due.length} câu đến hạn hôm nay. Mỗi câu quay lại sau 1, 3 rồi 7 ngày; đúng cả ba lần thì rời sổ.</p><div class="row"><a class="btn" href="#luyen-sai">${due.length ? `Luyện ${Math.min(20, due.length)} câu đến hạn` : 'Luyện sớm'}</a></div>` : '<p style="margin-top:10px">Chưa có câu sai nào. Khi bạn làm sai, câu đó sẽ tự vào đây và quay lại đúng lúc bạn sắp quên.</p>'}</div>
   <div class="panel"><h2>Chuyển tiến độ</h2><p style="margin:10px 0 12px">Dán mã từ trang <b>Góc học Sản</b> cũ hoặc từ máy khác vào ô này rồi bấm Nhập. Tiến độ đang có không bị mất, hai bên được cộng lại.</p><textarea id="ma" rows="3" spellcheck="false" aria-label="Mã tiến độ"></textarea><div class="row" style="margin-top:10px"><button class="btn small" type="button" id="nhap">Nhập mã</button><button class="btn ghost small" type="button" id="chep">Lấy mã của máy này</button></div></div></div>
   ${hist() ? `<h2 style="margin-top:36px">Điểm các lần thi</h2>${hist()}` : ''}
   <p style="margin-top:36px;color:var(--soft)">${{ cloud: 'Tiến độ đang được đồng bộ, mở trên điện thoại hay máy tính đều thấy.', late: 'Chưa kết nối được nơi lưu chung. Tiến độ vẫn nằm trên máy này và sẽ tự đồng bộ lại.', local: 'Tiến độ đang lưu trên trình duyệt của máy này.' }[Store.note]}</p><button class="quiet" type="button" id="rst">Xóa tiến độ và học lại từ đầu</button></div></section>`);
  $('#chep').onclick = async () => { const t = $('#ma'); t.value = Store.code(); t.select(); try { await navigator.clipboard.writeText(t.value); say('Đã chép mã. Dán vào ô này ở máy kia nhé'); } catch { say('Mã nằm trong ô, bạn bấm giữ để chép nhé'); } };
  $('#nhap').onclick = async () => { const v = $('#ma').value.trim(); let o; try { o = JSON.parse(decodeURIComponent(escape(atob(v)))); if (!o || !(o.v === 1 || o.v === 2 || (o.done && typeof o.done === 'object'))) throw 0; } catch { say('Mã chưa đúng. Bạn chép lại đủ cả đoạn nhé'); return; } try { await bring(o); } catch { say('Chưa nhập được, bạn thử lại nhé'); return; } progress(); Sound.play('grow'); Confetti(80, .5, .4); say('Đã nhập xong tiến độ!'); };
  $('#rst').onclick = async () => { if (await ask('Xóa toàn bộ tiến độ?', 'Hoa, bạn thú, sổ câu sai và điểm thi của mọi môn, trên mọi thiết bị, sẽ mất. Không khôi phục được.', 'Xóa hết', 'Giữ lại', 'buon')) { run = null; quiz = null; Store.run.set(null); Store.reset(); progress(); say('Đã xóa tiến độ'); } };
}
