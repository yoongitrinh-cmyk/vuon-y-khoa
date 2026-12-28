/* Mục Quốc tế: ca lâm sàng viết theo khuôn đề Mỹ, Anh (học từng ca, thi 20 ca trong 30 phút, hộ chiếu dán tem) và trang "Ngoài kia họ ôn thi thế nào".
   Ca nằm riêng trong QT, không lẫn vào QS, nên đề tuần và đề trộn không đổi. Qm có cả hai để sổ câu sai và phần xem lại dùng chung. */
let QT = [], DOC = [], NN = 'vi'; try { if (localStorage.getItem('vuon-y-khoa-tieng') === 'en') NN = 'en'; } catch {}
const isQt = q => q.u === 'QT', isQtRun = m => /^qt-/.test(m), qtMon = q => M(q.l), qtOf = m => QT.filter(q => m === 'mix' || qtMon(q) === m), qtNo = q => +q.id.replace(/\D/g, ''), qtName = q => `Ca ${mon(qtMon(q)).name.split(' ')[0]} ${qtNo(q)}`;
const qtDid = q => !!Store.s.T[q.id], qtHit = q => !!Store.s.T[q.id]?.[0];
const VAN = { noi: 'Nội', san: 'Sản', mix: 'trộn', ngoai: 'Ngoại', nhi: 'Nhi' };
/* {{dữ kiện quan trọng}} chỉ hiện màu khi khung ngoài có lớp .soi */
const kfmt = s => fmt(s).replace(/\{\{/g, '<span class="ki">').replace(/\}\}/g, '</span>');
const OT = '<path d="M22 4c1-2 3-2 4-1-2 1-2 2-2 4z" fill="#6fae5e"/><path d="M19 9c1-3 6-4 8-1 2 4-2 15-20 20-2 0-2-2 0-3C15 21 17 15 19 9z" fill="FILL"/>';
const cay = n => `<span class="cay" role="img" aria-label="Độ khó ${n} trên 5">Độ khó ${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 32 32" width="19" height="19" aria-hidden="true">${OT.replace('FILL', i <= n ? '#ea5545' : '#e3d3da').replace('#6fae5e', i <= n ? '#6fae5e' : '#d5c5cc')}</svg>`).join('')}</span>`;
const nnBtn = () => `<span class="nn" role="group" aria-label="Ngôn ngữ của đề">${[['vi', 'Tiếng Việt'], ['en', 'English']].map(([k, t]) => `<button type="button" data-nn="${k}" aria-pressed="${NN === k}">${t}</button>`).join('')}</span>`;
function qtStem(q) {
  const en = NN === 'en', i = +en, H = en ? ['Test', 'Result', 'Reference'] : ['Xét nghiệm', 'Kết quả', 'Bình thường'];
  return `<div class="de" lang="${NN}">${(en ? q.ve : q.v).map(p => `<p>${kfmt(p)}</p>`).join('')}${q.lab.length ? `<div class="labx"><table class="lab"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${q.lab.map(r => `<tr><th scope="row">${fmt(r[i])}</th><td>${kfmt(r[2 + i])}</td><td>${fmt(r[4 + i])}</td></tr>`).join('')}</tbody></table></div>` : ''}</div><p class="stem" lang="${NN}">${fmt(en ? q.qe : q.q)}</p>`;
}
const qtGiai = q => `<div class="giai"><h3>Giải thích</h3>${NN === 'en' ? '<p class="ng">Đề có tiếng Anh, còn phần giải thích chỉ có tiếng Việt.</p>' : ''}${q.x.map(block).join('')}<div class="muctieu"><b>Mục tiêu học tập</b>${fmt(q.k)}</div>${q.vn ? `<div class="khac"><b>Khác với Việt Nam</b>${fmt(q.vn)}</div>` : ''}<p class="ng">Nguồn: ${fmt(q.src)}</p><p class="ng"><a href="#nhanh-${q.l}">Ôn 80/20: ${esc(short(Lm[q.l]))}</a></p></div>`;
/* thẻ câu hỏi lúc học: z là lượt đang làm, z.h nhớ đã mở gợi ý hay tô màu ở ca nào */
function qtCard(q, z, done) {
  const h = (z.h ||= {})[q.id] || {};
  return `<div class="q qt ${done || h.k ? 'soi' : ''}"><div class="tag">${z.one ? '' : `<span>${qtName(q)}</span>`}${cay(q.lv)}${done ? `<span>${esc(short(Lm[q.l]))}</span>` : ''}${nnBtn()}</div>${qtStem(q)}<div class="opts" id="opts">${optHtml(q, z.ord[q.id], z.a[q.id], done)}</div>
   ${h.t ? `<div class="meo" id="meo"><b>Gợi ý của đàn anh</b>${fmt(q.tip)}</div>` : ''}${done ? '' : `<div class="goiy"><button class="btn ghost small" type="button" id="tip" ${h.t ? 'disabled' : ''}>Gợi ý của đàn anh</button><button class="btn ghost small" type="button" id="soi" aria-pressed="${!!h.k}">${h.k ? 'Bỏ tô dữ kiện' : 'Tô dữ kiện quan trọng'}</button></div>`}${done ? qtAfter(q, z) + qtGiai(q) : ''}</div>`;
}
function qtAfter(q, z) {
  const ok = okAt(q, z.a[q.id]), hv = heavy(q), at = 'ABCDE'[z.ord[q.id].findIndex(k => q.o[k][2])];
  return `<div class="after ${hv ? 'nang' : ''}" id="after">${hv ? '' : Pet.buddy('fox', { size: 84, hold: ok ? 'star' : 'book', wear: 'scarf' })}<div><h3>${ok ? (z.combo > 1 && !hv ? `Đúng ${z.combo} ca liền!` : hv ? 'Đúng rồi' : VUI[qtNo(q) % 5]) : 'Chưa đúng, mình xem lại nhé'}</h3><p>${ok ? 'Đọc thử vì sao bốn đáp án kia sai, chúng đúng cho bệnh nhân khác.' : `Đáp án đúng là <b>${at}</b>. Lý do của từng đáp án nằm ngay dưới nó.`}</p></div></div>`;
}
function qtWire(q, z) {
  const h = z.h[q.id] ||= {}, again = id => { const y = scrollY; drawQuiz(); scrollTo(0, y); $(id)?.focus({ preventScroll: true }); };
  if ($('#tip')) $('#tip').onclick = () => { h.t = 1; Sound.play('tap'); again('#soi'); $('#meo').setAttribute('role', 'status'); };
  if ($('#soi')) $('#soi').onclick = () => { h.k = h.k ? 0 : 1; Sound.play('tap'); again('#soi'); };
}
addEventListener('click', e => { const b = e.target.closest?.('[data-nn]'); if (!b || b.dataset.nn === NN) return; NN = b.dataset.nn; try { localStorage.setItem('vuon-y-khoa-tieng', NN); } catch {} const y = scrollY; cur === 'dang-thi' ? drawExam() : drawQuiz(); scrollTo(0, y); $(`[data-nn="${NN}"]`)?.focus({ preventScroll: true }); });

/* chọn ca: chưa làm trước, rồi ca từng sai, rồi ca đã đúng; đề trộn chia đều các môn */
function qtPick(m, n) {
  const w = q => qtHit(q) ? 2 : qtDid(q) ? 1 : 0, one = (k, x) => shuffle(qtOf(k)).sort((a, b) => w(a) - w(b)).slice(0, x), ms = OPEN.map(o => o.id).filter(k => qtOf(k).length);
  return shuffle(m === 'mix' ? ms.flatMap((k, i) => one(k, Math.floor(n / ms.length) + (i < n % ms.length ? 1 : 0))) : one(m, n)).map(q => q.id);
}
const qtNext = q => { const a = qtOf(qtMon(q)), i = a.indexOf(q), r = [...a.slice(i + 1), ...a.slice(0, i)]; return r.find(x => !qtDid(x)) || r[0]; };

/* ---------- Bạn thú du lịch: cứ 5 ca đúng là một bạn ---------- */
const DU = [['fox', 'Cáo London', 'letter'], ['koala', 'Koala Sydney', 'tulip'], ['raccoon', 'Gấu Mèo New York', 'donut'], ['panda', 'Gấu Trúc Tứ Xuyên', 'boba'], ['penguin', 'Cánh Cụt Nam Cực', 'snow'], ['sloth', 'Lười Amazon', 'flower'], ['seal', 'Hải Cẩu Alaska', 'icecream'], ['lion', 'Sư Tử Kenya', 'sun'],
  ['shiba', 'Shiba Tokyo', 'cherry'], ['elephant', 'Voi Con Chiang Mai', 'balloon'], ['alpaca', 'Alpaca Peru', 'bow'], ['axolotl', 'Kỳ Giông Mexico', 'candy'], ['beaver', 'Hải Ly Canada', 'cookie'], ['giraffe', 'Hươu Cao Cổ Nam Phi', 'daisy'], ['tiger', 'Hổ Con Bengal', 'peach'], ['deer', 'Nai Lapland', 'moon']];
const duN = () => Math.min(DU.length, Math.floor(QT.filter(qtHit).length / 5)), duPet = i => { const [k, name, hold] = DU[i]; return { k, name, pic: z => Pet.petOf(k, { size: z, hold, wear: 'scarf' }), ghost: z => Pet.sticker(k, { size: z * .85, ghost: 1 }) }; };
const duGift = i => { const c = petCount(), p = duPet(i); gift({ pic: p.pic(120), title: `${p.name} bay về với bạn!`, text: `Bạn đã làm đúng ${(i + 1) * 5} ca quốc tế. Bộ sưu tập: ${c.got}/${c.all}.`, btn: [['Đi tiếp', null], ['Xem bộ sưu tập', 'bo-suu-tap', 'ghost']] }); };

/* ---------- Trang chính của mục ---------- */
function qtHome() {
  const n = QT.length, ok = QT.filter(qtHit).length, d = duN(), left = Math.min(5, 5 - ok % 5);
  const the = m => { const a = qtOf(m), did = a.filter(qtDid).length, k = a.filter(qtHit).length, mine = run && run.m === 'qt-' + m, es = Store.s.E.filter(e => e.m === 'qt-' + m), b = es.reduce((x, e) => !x || e.c / e.n > x.c / x.n ? e : x, null); return `<div class="panel ve m-${m}"><header>${mo(m === 'mix' ? 'rainbow' : mon(m).moc, 44)}<div><h2>${m === 'mix' ? 'Trộn các môn' : mon(m).name}</h2><p>${did ? `Đã làm ${did}/${a.length} ca, đúng ${k}` : `${a.length} ca đang chờ`}</p></div></header><span class="track"><i style="width:${k / a.length * 100}%"></i></span><a class="btn grp" href="#hoc-ca-${m}">Học 5 ca</a>${mine ? `<a class="btn ghost" href="#dang-thi">Thi tiếp, còn ${mmss(run.left)}</a>` : `<button class="btn ghost" type="button" data-thi="${m}">Thi 20 ca, 30 phút</button>`}${b ? `<small>Lần thi cao nhất: ${b.c}/${b.n} ca</small>` : ''}</div>`; };
  const tem = q => { const s = qtHit(q) ? 'ok' : qtDid(q) ? 'sai' : ''; return `<a class="tem ${s}" href="#ca-${q.id}" aria-label="${qtName(q)}: ${s === 'ok' ? 'đã đúng' : s ? 'cần làm lại' : 'chưa làm'}"><span>${s === 'ok' ? mo(Pet.moAt('world', qtNo(q) + 5 * MON.findIndex(m => m.id === qtMon(q))), 34) : s ? mo('pencil', 28) : qtNo(q)}</span><small>${s ? esc(short(Lm[q.l])) : 'Ca ' + qtNo(q)}</small></a>`; };
  main(`<section class="head w-qt"><div class="wrap"><div class="txt"><h1 tabindex="-1">Ca lâm sàng kiểu quốc tế</h1><p class="lead">${n} ca viết theo khuôn đề của Mỹ và Anh: đọc một bệnh án ngắn, chọn một trong năm việc cần làm, rồi xem vì sao từng đáp án đúng hay sai.</p></div>${Pet.buddy('fox', { size: 128, hold: 'planet', wear: 'scarf', cls: 'big' })}</div></section>
  <section class="band"><div class="wrap"><a class="tronbox tg" href="#the-gioi">${mo('planet', 54)}<span><strong>Ngoài kia họ ôn thi thế nào?</strong><small>Cách ra đề của Mỹ, Anh khác Việt Nam ở đâu, đọc khoảng 7 phút</small></span>${icon('next')}</a>
   <div class="chuyen">${[...OPEN.map(m => m.id).filter(m => qtOf(m).length), 'mix'].map(the).join('')}</div>
   <p class="chu"><b>Học</b>: có nút gợi ý, xem giải thích sau từng ca. <b>Thi</b>: 90 giây mỗi ca như Step 2 CK, nộp bài rồi mới xem đáp án.</p>
   ${OPEN.map(m => qtOf(m.id).length ? `<section class="hochieu m-${m.id}"><h2>Hộ chiếu ${m.name} · ${qtOf(m.id).filter(qtHit).length}/${qtOf(m.id).length} tem</h2><div class="temx">${qtOf(m.id).map(tem).join('')}</div></section>` : '').join('')}
   <a class="tronbox" href="#bo-suu-tap">${d < DU.length ? duPet(d).ghost(76) : duPet(0).pic(76)}<span><strong>${d < DU.length ? `Thêm ${left} ca đúng nữa là đón được ${duPet(d).name}` : `Cả ${DU.length} bạn thú du lịch đã về với bạn`}</strong><small>Cứ 5 ca đúng thì một bạn thú du lịch bay về, bạn đã có ${d}/${DU.length}</small></span>${icon('next')}</a>
   ${hist(isQtRun) ? `<h2 style="margin-top:40px">Các lần thi</h2>${hist(isQtRun)}` : ''}</div></section>`);
  $$('[data-thi]').forEach(b => b.onclick = async () => { const m = b.dataset.thi; if (await clearRun()) begin({ m: 'qt-' + m, w: 0, ids: qtPick(m, 20), left: 30 * 6e4 }); });
}
function qtRoute(h) {
  let m; if (h === 'quoc-te') return qtHome(); if (h === 'the-gioi') return theGioi();
  if (m = h.match(/^hoc-ca-(\w+)$/)) { const k = m[1]; if (!qtOf(k).length || (k !== 'mix' && !mon(k)?.open)) return go('quoc-te'); if (quiz?.key === h && quiz.over) quiz = null; const make = () => ({ ids: qtPick(k, 5) }); return quizView(h, () => ({ ...make(), make, title: k === 'mix' ? 'Chuyến 5 ca trộn' : `Chuyến 5 ca ${mon(k).name}`, back: 'quoc-te', qt: 1 })); }
  if (m = h.match(/^ca-(q\w+)$/)) { const q = Qm[m[1]]; if (!q || !isQt(q)) return go('quoc-te'); return quizView(h, () => ({ ids: [q.id], title: qtName(q), back: 'quoc-te', qt: 1, one: 1 })); }
  go('quoc-te');
}

/* ---------- Ngoài kia họ ôn thi thế nào ---------- */
const MANH = [['Ai, ở đâu', 'A 26-year-old woman comes to the emergency department', 'Nữ 26 tuổi vào cấp cứu', 'Tuổi, giới và nơi khám đã khoanh vùng bệnh. Cấp cứu thường hỏi việc làm ngay.'],
  ['Vì sao đến', 'because of severe lower abdominal pain for 2 hours.', 'vì đau dữ dội bụng dưới 2 giờ nay.', 'Triệu chứng chính và thời gian: đột ngột hay kéo dài.'],
  ['Bệnh sử', 'She feels lightheaded. Her last menstrual period was 7 weeks ago. She had pelvic inflammatory disease 3 years ago.', 'Cô thấy choáng váng. Kinh cuối cách đây 7 tuần. Ba năm trước cô bị viêm vùng chậu.', 'Yếu tố nguy cơ nằm ở đây, thường viết như chuyện phụ.'],
  ['Khám', 'Blood pressure is 82/48 mm Hg and pulse is 128/min. The abdomen is rigid with rebound tenderness.', 'Huyết áp 82/48 mmHg, mạch 128 lần/phút. Bụng gồng cứng, có phản ứng dội.', 'Sinh hiệu luôn đứng đầu phần khám. Nó cho biết có kịp làm thêm xét nghiệm không.'],
  ['Xét nghiệm', 'A urine pregnancy test is positive. Bedside ultrasonography shows free pelvic fluid and no intrauterine pregnancy.', 'Thử thai dương tính. Siêu âm tại giường thấy dịch tự do vùng chậu, không thấy thai trong tử cung.', 'Có cả kết quả bình thường. Bạn tự quyết định cái nào quan trọng.'],
  ['Câu hỏi', 'Which of the following is the most appropriate next step in management?', 'Bước xử trí tiếp theo nào phù hợp nhất?', 'Nhiều người đọc câu này trước, rồi mới đọc lại từ đầu.']];
BLOCK.moxe = () => `<ol class="moxe">${MANH.map(([t, en, vi, why], i) => `<li class="c${i}"><b>${t}</b><p lang="en">${en}</p><p>${vi}</p><small>${why}</small></li>`).join('')}</ol>`;
BLOCK.haicach = () => `<div class="hai"><div><h3>Kiểu nhớ bài</h3><p><b>Điều trị thai ngoài tử cung vỡ là:</b></p><ol><li>Methotrexate</li><li>Theo dõi β-hCG</li><li>Phẫu thuật</li><li>Kháng sinh</li></ol><details class="hoidap"><summary><span>Bạn chọn gì?</span><i>Xem đáp án</i></summary><p><b>C.</b> Đề đã nói tên bệnh, chỉ cần nhớ cách điều trị.</p></details></div>
  <div><h3>Kiểu Mỹ</h3><p>Ca nữ 26 tuổi ở phần trên. <b>Bước xử trí tiếp theo nào phù hợp nhất?</b></p><ol><li>Chụp CT bụng chậu</li><li>Định lượng lại β-hCG sau 48 giờ</li><li>Phẫu thuật cấp cứu</li><li>Siêu âm ngả âm đạo tại khoa hình ảnh</li><li>Tiêm bắp methotrexate</li></ol><details class="hoidap"><summary><span>Bạn chọn gì?</span><i>Xem đáp án</i></summary><p><b>C.</b> Trễ kinh, thử thai dương, có dịch ổ bụng, đang sốc: thai ngoài tử cung vỡ. Hồi sức và mổ ngay.</p><p>Methotrexate dành cho người huyết động ổn, khối chưa vỡ. Đo lại β-hCG khi chưa biết thai nằm đâu và người bệnh ổn. Siêu âm ngả âm đạo là bước đầu nếu huyết áp bình thường. CT không phải lựa chọn khi đang sốc và có thai.</p></details></div></div>`;
BLOCK.nguon = x => `<ul class="nguonx">${x.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul>`;
function theGioi() {
  const pre = [], S = []; DOC.forEach(b => b.t === 'h' ? S.push({ h: b.x, b: [] }) : (S.length ? S.at(-1).b : pre).push(b));
  main(`<div class="lhead m-qt"><div class="wrap" style="padding-bottom:12px"><div><a class="back" href="#quoc-te">${icon('prev')}Ca quốc tế</a><h1 tabindex="-1">Ngoài kia họ ôn thi thế nào?</h1></div>${Pet.buddy('fox', { size: 116, hold: 'planet', wear: 'scarf' })}</div></div>
  <div class="wrap read m-qt"><div><article class="sheet tgx">${pre.map(b => `<p class="mo">${fmt(b.x)}</p>`).join('')}${S.map((s, i) => `<section id="s${i}"><h2>${mo(Pet.moAt('world', i), 26)}<span>${fmt(s.h)}</span></h2>${s.b.map(block).join('')}</section>`).join('')}</article><div class="fin">${mo('planet', 60)}<div><h3>Giờ thử đi một chuyến nhé</h3><p>5 ca, làm xong ca nào xem giải thích ca đó.</p></div><a class="btn grp" href="#hoc-ca-mix">Học 5 ca</a></div></div>
   <nav class="toc" aria-label="Mục lục"><h2>Trong trang này</h2>${S.map((s, i) => `<a href="#the-gioi" data-s="s${i}">${esc(plain(s.h))}</a>`).join('')}</nav></div>`);
  tocOn();
}
