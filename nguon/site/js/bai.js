/* Danh sách bài, tìm kiếm, bài tổng quan, ôn nhanh 80/20. */
const LIST = {
  'tong-quan': { t: 'Kiến thức tổng quan', p: m => `${lesOf(m.id).length} bài theo ${m.src}. Mỗi ngày một bài, đọc kỹ khoảng 5 đến 10 phút.${lesOf(m.id).some(l => l.moi) ? ' Nhãn Mới là bài vừa thêm kiến thức mới hơn.' : ''}${lesOf(m.id).some(l => l.hd) ? ' Nhãn Phác đồ mới là bài có hướng dẫn mới hơn sách trường.' : ''}`, h: 'bai-', k: ['rabbit', 'book'], w: 'learn' },
  'on-nhanh': { t: 'Ôn nhanh 80/20', p: () => 'Phần cốt lõi khoảng 20% giúp bạn nắm 80% bài. Dành cho những ngày sát thi, mỗi bài khoảng 2 phút.', h: 'nhanh-', k: ['hamster', 'cupcake'], w: 'quick' },
  'trac-nghiem': { t: 'Trắc nghiệm lâm sàng', p: () => 'Mỗi bài có 5 đến 7 ca ở mức Bloom 3, 4 và 5. Trả lời xong là thấy ngay giải thích.', h: 'quiz-', k: ['owl', 'pencil'], w: 'quiz' }
};
const casesOf = id => QS.filter(q => q.l === id && q.u === 'P');
function meta(k, l) {
  const s = Store.s.L[l.id] || {};
  if (k === 'trac-nghiem') return s.q != null ? starsRow(starsOf(s.q)) + ` ${s.q}%` : `${casesOf(l.id).length} ca lâm sàng`;
  if (k === 'on-nhanh') return !s.r ? `${l.core.reduce((n, b) => n + (b.t === 'ul' ? b.x.length : b.t === 'num' || b.t === 'trap' ? 0 : 1), 0)} ý cốt lõi` : s.d <= dayOf() && s.r !== dayOf() ? 'Đến hạn ôn lại' : `Ôn lại ngày ${vday(s.d)}`;
  return s.o ? `Đã học ngày ${vday(s.o)}` : 'Chưa học';
}
function list(k, m, gid) {
  setMon(m); const c = LIST[k], o = mon(m), ls = lesOf(m), next = k === 'tong-quan' && unread(m)[0];
  main(`<section class="head lis w-${c.w}"><div class="wrap"><div class="txt"><h1 tabindex="-1">${c.t}</h1><p class="lead">${c.p(o)}</p></div>${Pet.buddy(c.k[0], { size: 128, hold: c.k[1], wear: 'coat', cls: 'big' })}</div><div class="wrap">${monTabs(k, m)}</div></section>
  <div class="tools"><div class="wrap"><div class="find">${icon('search')}<input type="search" id="find" placeholder="Tìm bài, thuốc, triệu chứng" aria-label="Tìm trong mọi môn"></div><div class="jump scroll">${o.groups.map(g => `<a class="g-${g.id}" href="#${k}-${m}" data-g="${g.id}">${animal(g.id)}${g.name}</a>`).join('')}</div></div></div>
  <div class="wrap" id="hits" hidden></div>
  <div class="wrap" id="all" style="padding-bottom:48px">${k === 'trac-nghiem' ? `<a class="tronbox" href="#tron">${Pet.buddy('unicorn', { size: 84, hold: 'balloon' })}<span><strong>Trộn ca các môn</strong><small>Tự chọn môn, mức Bloom, số ca, luyện tập hoặc thi thử tính giờ</small></span>${icon('next')}</a>` : next ? `<a class="tronbox" href="#bai-${next.id}">${animal(next.group)}<span><strong>Học tiếp: ${esc(short(next))}</strong><small>${group(next.group).name}</small></span>${icon('next')}</a>` : ''}
   ${o.groups.map(g => { const gs = ls.filter(l => l.group === g.id); return `<section class="group g-${g.id}" id="g-${g.id}"><header>${animal(g.id)}<div><h2>${g.name}</h2><p>${gs.length} bài cùng ${g.pet}</p></div>${k === 'on-nhanh' ? `<a class="btn grp small" href="#nhanh-khoa-${g.id}">Ôn cả phần</a>` : k === 'trac-nghiem' ? `<a class="btn grp small" href="#quiz-khoa-${g.id}">Trộn ${Math.min(20, QS.filter(q => q.u === 'P' && G(q.l) === g.id).length)} câu</a>` : ''}</header><div class="cards">${gs.map(l => `<a class="card" href="#${c.h}${l.id}"><h3>${esc(short(l))}</h3><p>${meta(k, l)}${k === 'tong-quan' ? (l.moi ? MOI : '') + (l.hd ? HD : '') : ''}</p>${flower(g.id, Store.stage(l.id))}</a>`).join('')}</div></section>`; }).join('')}</div>`);
  const jump = g => document.getElementById('g-' + g)?.scrollIntoView({ behavior: smooth(), block: 'start' });
  $$('.jump a').forEach(a => a.onclick = e => { e.preventDefault(); $('#find').value = ''; paint(''); jump(a.dataset.g); });
  const paint = v => { const on = v.trim().length > 1; $('#all').hidden = on; $('#hits').hidden = !on; if (on) $('#hits').innerHTML = hitsHtml(v, c.h) + '<div style="height:40px"></div>'; };
  $('#find').oninput = e => paint(e.target.value);
  if (gid) setTimeout(() => jump(gid), 60);
}

/* ---------- Tìm kiếm: hiểu tên gọi khác nhau của cùng một thứ (viết không dấu) ---------- */
const SYN = [['magie sulfat', 'magnesi sulfat', 'magnesium sulfate', 'mgso4'], ['tien san giat', 'tsg'], ['tang huyet ap', 'cao huyet ap', 'tha'], ['dai thao duong', 'tieu duong', 'dtd'], ['ung thu co tu cung', 'ung thu ctc'], ['co tu cung', 'ctc'], ['dung cu tu cung', 'vong tranh thai', 'dctc'], ['thuoc tranh thai phoi hop', 'thuoc vien phoi hop', 'coc'], ['mo lay thai', 'mo bat con', 'mlt'], ['bong nhau non', 'rau bong non', 'nhau bong non'], ['rau tien dao', 'nhau tien dao'], ['pha thai', 'cham dut thai'], ['dong mau noi mach', 'dic'], ['thai chung luu', 'thai cham tang truong', 'fgr', 'iugr'], ['chua trung', 'thai trung'], ['vong kinh', 'chu ky kinh'],
  ['nhoi mau co tim', 'nmct'], ['suy tim', 'hf'], ['benh than man', 'suy than man', 'ckd'], ['ton thuong than cap', 'suy than cap', 'aki'], ['xuat huyet tieu hoa', 'xhth'], ['trao nguoc da day', 'gerd'], ['rung nhi', 'rung tam nhi', 'af'], ['thuyen tac phoi', 'nhoi mau phoi', 'pe'], ['viem khop dang thap', 'vkdt', 'ra'], ['gut', 'gout'], ['benh phoi tac nghen man tinh', 'copd'], ['viem phoi mac phai cong dong', 'viem phoi cong dong', 'vpcd'],
  ['phong', 'bong'], ['thoat vi ben', 'sa ruot'], ['ung thu gan nguyen phat', 'ung thu te bao gan', 'hcc'], ['nhiem trung duong mat', 'viem duong mat'], ['sot xuat huyet dengue', 'sot xuat huyet', 'sxhd'], ['tay chan mieng', 'tcm'], ['hen', 'hen suyen', 'suyen'], ['benh mang trong', 'rds'], ['sot co giat', 'co giat do sot'], ['tieu chay', 'ia chay'], ['giam tieu cau mien dich', 'itp'], ['bach cau cap', 'ung thu mau', 'leukemia'], ['benh thap', 'thap tim', 'thap khop cap'], ['tu chung fallot', 'tof'], ['viem ruot hoai tu', 'nec'], ['nhiem trung tieu', 'nhiem khuan tiet nieu', 'uti'], ['tiem chung', 'chich ngua', 'tiem ngua'], ['vac-xin', 'vac xin', 'vaccine'], ['adrenalin', 'adrenaline', 'epinephrine'], ['viem ruot thua', 'ruot thua viem', 'dau ruot thua'], ['benh nao thieu oxy', 'hie'], ['nhiem toan ceton', 'dka'], ['thuc bao mau', 'hlh'], ['duong trap', 'duong chap']];
/* chữ viết tắt hai chữ cái và tiếng một âm dễ trùng nghĩa ('ra' trong 'ra máu') chỉ tính khi gõ đúng một mình nó */
const RIENG = t => t.length < 3 || t === 'phong' || t === 'bong';
const linesOf = b => b.t === 'ul' ? b.x.map(y => y[1]) : b.t === 'ol' ? b.x : b.t === 'tb' || b.t === 'num' || b.t === 'trap' ? b.x.map(r => r.filter(Boolean).join(' · ')) : b.t === 'algo' ? [b.x[0], ...b.x[1]] : [b.x];
/* chữ dưới 4 ký tự phải đứng đầu một tiếng, để 'hf', 'ra', 'hen' không khớp vào giữa chữ khác; trả về [vị trí, mức khớp] */
const doTim = a => { if (a.length > 3) return n => { const i = n.indexOf(a); return [i, i < 0 ? 0 : 3]; }; const x = a.replace(/[^\w ]/g, '\\$&'), tron = new RegExp(`(^|[^a-z0-9])${x}(?![a-z0-9])`), dau = new RegExp(`(^|[^a-z0-9])${x}`); return n => { let m = tron.exec(n), s = 3; if (!m) { m = dau.exec(n); s = 2; } return m ? [m.index + m[1].length, s] : [-1, 0]; }; };
function search(v) {
  const q = norm(v.trim()), alt = [q]; if (q.length < 2) return [];
  for (const g of SYN) for (const t of g) if (RIENG(t) ? q === t : (' ' + q + ' ').includes(' ' + t + ' ')) g.forEach(u => u !== t && alt.push(q.replace(t, u)));
  const ds = alt.map(a => [a, doTim(a)]), ws = q.split(/\s+/), roi = ws.length > 1 && ws.map(w => new RegExp('(^|[^a-z0-9])' + w.replace(/[^\w]/g, '\\$&')));
  /* 3: đúng cả cụm, 1: đủ các tiếng người học gõ nhưng nằm rời nhau */
  const has = n => { let s = 0, hit = ''; for (const [a, f] of ds) { const k = f(n)[1]; if (k > s) { s = k; hit = a; } } if (!s && roi && roi.every(x => x.test(n))) { s = 1; hit = ws[0]; } return [s, hit]; };
  return LES.map(l => { const t = has(l.lines[0].n)[0]; let best = 0, line, hit; for (const x of l.lines.slice(1)) { const [s, h] = has(x.n); if (s > best) { best = s; line = x; hit = h; if (s === 3) break; } } return (t || best) && { l, s: t * 10 + best, line, hit }; }).filter(Boolean).sort((a, b) => b.s - a.s);
}
function snip(line, q) { const i = Math.max(0, doTim(q)(line.n)[0]), a = Math.max(0, i - 50), s = line.s; return (a ? '…' : '') + esc(s.slice(a, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length, i + q.length + 90)) + (s.length > i + q.length + 90 ? '…' : ''); }
function hitsHtml(v, h) { const r = search(v); return `<p style="padding:18px 0 10px" role="status"><b>${r.length} bài</b> có “${esc(v.trim())}”</p><ul class="hits">${r.slice(0, 30).map(x => `<li><a class="g-${x.l.group}" href="#${h}${x.l.id}">${flower(x.l.group, Math.max(1, Store.stage(x.l.id)))}<span><b>${tag(x.l.m)}${esc(short(x.l))}</b>${x.line ? `<small>${snip(x.line, x.hit)}</small>` : ''}</span></a></li>`).join('')}</ul>${r.length ? '' : '<p class="lead">Thử từ ngắn hơn, ví dụ “heparin”, “MgSO4” hoặc “báng”.</p>'}`; }
let lastFind = '';
function findPage() {
  main(`<section class="head"><div class="wrap"><div class="txt"><h1 tabindex="-1">Tìm trong mọi môn</h1><div class="find to">${icon('search')}<input type="search" id="find" value="${esc(lastFind)}" placeholder="Tìm bài, thuốc, triệu chứng, con số" aria-label="Tìm trong mọi môn"></div><div class="goi">${['heparin', 'MgSO4', 'tiền sản giật', 'suy tim', 'viêm ruột thừa', 'vàng da', 'bù dịch', 'đái tháo đường'].map(x => `<button type="button">${x}</button>`).join('')}</div></div>${Pet.buddy('fox', { size: 128, hold: 'book', wear: 'scarf', cls: 'big' })}</div></section><div class="wrap" id="hits" style="padding-bottom:48px"></div>`);
  const f = $('#find'), paint = () => { lastFind = f.value; $('#hits').innerHTML = f.value.trim().length > 1 ? hitsHtml(f.value, 'bai-') : ''; };
  f.oninput = paint; $$('.goi button').forEach(b => b.onclick = () => { f.value = b.textContent; paint(); }); paint(); setTimeout(() => f.focus({ preventScroll: true }), 0);
}

/* ---------- Mảnh ghép của bài ---------- */
function ul(x) { let h = '', d = 0; for (const [lv, t] of x) { if (lv && !d) { h = h.replace(/<\/li>$/, '') + '<ul>'; d = 1; } if (!lv && d) { h += '</ul></li>'; d = 0; } h += `<li>${fmt(t)}</li>`; } return `<ul>${h}${d ? '</ul></li>' : ''}</ul>`; }
function table(x) { const [H, ...R] = x, st = H.length > 2; return `<div class="tb"><table class="${st ? 'stack' : ''}"><thead><tr>${H.map(c => `<th scope="col">${fmt(c)}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(plain(H[i] || ''))}">${fmt(c).replace(/([A-Za-zÀ-ỹ]{5,})\/(?=[A-Za-zÀ-ỹ]{4,})/g, '$1/<wbr>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
const MINI = { tip: () => svg('0 0 40 40', `<path d="M20 3a13 13 0 0 1 8 23c-2 2-2 3-2 5H14c0-2 0-3-2-5A13 13 0 0 1 20 3z" fill="#ffd24a"/><path d="M15 34h10M17 38h6" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>${eyes(16, 24, 16, 'ok', 2)}<path d="M17.5 21q2.5 2.5 5 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`, 'm'),
  warn: () => svg('0 0 40 40', `<path d="M20 4c2 0 3 1 4 3l13 24c1 3 0 5-3 5H6c-3 0-4-2-3-5L16 7c1-2 2-3 4-3z" fill="#f58aab"/><path d="M20 13v11" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="20" cy="30" r="2.6" fill="#fff"/>`, 'm'),
  cmp: () => svg('0 0 40 40', `<path d="M4 8c6-1 11 0 16 3v24c-5-3-10-4-16-3z" fill="#a98af0"/><path d="M36 8c-6-1-11 0-16 3v24c5-3 10-4 16-3z" fill="#cdbdf2"/><path d="M8 15q5 0 8 1.5M8 21q5 0 8 1.5M32 15q-5 0-8 1.5M32 21q-5 0-8 1.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`, 'm') };
/* hướng dẫn mới hơn sách trường: '## Phác đồ mới: …' là một mục riêng, '~~ Phác đồ mới: …' là một ô; bài có hd:1 */
const LAHD = /^Phác đồ mới: /, HD = '<em class="hd">Phác đồ mới</em>';
const LABEL = { tip: 'Mẹo nhớ', warn: 'Lưu ý', cmp: 'Giáo trình trường và hướng dẫn mới' };
const box = (t, x) => t === 'cmp' && LAHD.test(x) ? `<div class="box cmp pdm">${MINI.cmp()}<div><strong>${HD}</strong>${fmt(x.replace(LAHD, '').replace(/^./, c => c.toUpperCase()))}</div></div>` : `<div class="box ${t}">${MINI[t]()}<div><strong>${/^Bẫy thi:/.test(x) ? 'Bẫy thi' : t === 'cmp' && /First Aid/.test(x) ? 'Giáo trình trường và First Aid' : LABEL[t]}</strong>${fmt(x.replace(/^Bẫy thi:\s*/, '').replace(/^./, c => c.toUpperCase()))}</div></div>`;
const BLOCK = {
  ul: x => ul(x), ol: x => `<ol class="so">${x.map(i => `<li>${fmt(i)}</li>`).join('')}</ol>`, tb: x => table(x), p: x => `<p class="doan">${fmt(x)}</p>`, h3: x => `<h3>${fmt(x)}</h3>`,
  num: x => `<h3 class="muc">Con số phải nhớ</h3><div class="conso">${x.map(([a, b]) => `<div><strong class="k">${fmt(a)}</strong><span>${fmt(b)}</span></div>`).join('')}</div>`,
  algo: ([t, s]) => `<h3 class="muc">${fmt(t)}</h3><ol class="buoc">${s.map(i => `<li>${fmt(i)}</li>`).join('')}</ol>`,
  trap: x => `<h3 class="muc">Dễ nhầm khi thi</h3><div class="nham">${x.map(([a, b]) => `<div><p class="sai"><em>${icon('x')}Hay nhầm</em>${fmt(a)}</p><p class="dung"><em>${icon('check')}Đúng là</em><span class="k">${fmt(b)}</span></p></div>`).join('')}</div>`
};
const block = b => BLOCK[b.t] ? BLOCK[b.t](b.x) : box(b.t, b.x);
/* cảnh báo đầu bài. so: 2 có liều thuốc, 1 chỉ có ngưỡng số (build.py tự nhận); Ngoại và Nhi đọc từ sách quét nên nhắc thêm */
function canhBao(so, o) {
  if (!so) return '';
  const quet = o.m === 'ngoai' || o.m === 'nhi' ? 'đọc từ bản quét nên số có thể lệch' : '';
  return `<div class="box warn lieu${so === 1 ? ' nhe' : ''}" role="note">${MINI.warn()}<div><strong>${so === 2 ? 'Bài có liều thuốc' : 'Bài có ngưỡng số'}</strong>${so === 2 ? 'Liều' : 'Con số'} lấy từ giáo trình PNT${o.them ? ' và hướng dẫn ghi trong bài' : ''}. Trước khi áp dụng, hãy <b>đối chiếu sách gốc và thầy cô</b>.${o.sach || quet ? `<small>${o.sach ? `Sách gốc: ${esc(o.sach)}${quet && ', '}` : 'Sách '}${quet}.</small>` : ''}</div></div>`;
}
const canhBaoBai = l => canhBao(l.so, { m: l.m, them: l.moi || l.hd || l.overview.some(b => b.t === 'cmp'), sach: l.src[0].replace('Giáo trình trường: ', '') });
function lhead(l, tab) {
  const i = { bai: ['tong-quan', 'Tổng quan'], nhanh: ['on-nhanh', 'Ôn nhanh'], quiz: ['trac-nghiem', 'Trắc nghiệm'] }[tab];
  return `<div class="lhead ${tab} g-${l.group}"><div class="wrap"><div><a class="back" href="#${i[0]}-${l.m}">${icon('prev')}${mon(l.m).name.split(' ')[0]} · ${group(l.group).name}</a><h1 tabindex="-1">${esc(l.title)}</h1></div>${animal(l.group)}<nav class="tabs" aria-label="Các phần của bài">${[['bai', 'book', 'Tổng quan'], ['nhanh', 'bolt', '80/20'], ['quiz', 'quiz', 'Trắc nghiệm']].map(([t, ic, n]) => `<a href="#${t}-${l.id}" ${t === tab ? 'aria-current="page"' : ''}>${icon(ic)}${n}</a>`).join('')}</nav></div></div>`;
}
function pager(l, p) { const ls = lesOf(l.m), i = ls.indexOf(l), a = ls[i - 1], b = ls[i + 1]; return `<nav class="pager" aria-label="Bài trước và bài sau">${a ? `<a href="#${p}-${a.id}">${icon('prev')}<span>${esc(short(a))}</span></a>` : '<span></span>'}${b ? `<a href="#${p}-${b.id}"><span>${esc(short(b))}</span>${icon('next')}</a>` : ''}</nav>`; }

/* ---------- Bài tổng quan ---------- */
/* phần thêm từ tài liệu mới: đề mục bắt đầu bằng 'Mới: ', bài có moi:1 */
const MOI = '<em class="moi">Mới</em>';
function lesson(id) {
  const l = Lm[id]; if (!l) return go('tong-quan'); setMon(l.m); const from = LES.indexOf(l);
  const secs = []; for (const b of l.overview) { if (b.t === 'h') secs.push({ h: b.x, b: [] }); else { if (!secs.length) secs.push({ h: 'Mở đầu', b: [] }); secs.at(-1).b.push(b); } }
  const H = secs.map((s, i) => LAHD.test(s.h) ? `<section id="s${i}" class="pdm"><h2>${HD}<span>${fmt(s.h.replace(LAHD, '').replace(/^./, c => c.toUpperCase()))}</span></h2><p class="nhac">Mới hơn sách trường. <b>Thi ở trường vẫn trả lời theo sách PNT.</b></p>${s.b.map(block).join('')}</section>` : `<section id="s${i}"><h2>${Pet.HEAVY.test(s.h) ? '' : mo(Pet.moAt('learn', from + i), 26)}<span>${/^Mới: /.test(s.h) ? MOI + fmt(s.h.slice(5).replace(/^./, c => c.toUpperCase())) : fmt(s.h)}</span></h2>${s.b.map(block).join('')}</section>`);
  if (l.ask?.length) { secs.push({ h: 'Tự hỏi nhanh' }); H.push(`<section id="s${secs.length - 1}"><h2>${mo('letter', 26)}<span>Tự hỏi nhanh</span></h2><p class="doan">Trả lời thành tiếng trước, rồi mới mở đáp án.</p>${l.ask.map(([q, a]) => `<details class="hoidap"><summary><span>${fmt(q)}</span><i>Xem đáp án</i></summary><p>${fmt(a)}</p></details>`).join('')}</section>`); }
  main(`${lhead(l, 'bai')}<div class="wrap read g-${l.group}"><div><article class="sheet">${garland('learn', from)}${canhBaoBai(l)}${l.lead ? `<p class="mo">${fmt(l.lead)}</p>` : ''}${H.join('')}
    ${l.note?.length ? `<details class="src"><summary>Chỗ tài liệu chưa khớp và phần bổ sung</summary>${l.note.map(x => `<p>${fmt(x)}</p>`).join('')}</details>` : ''}<details class="src"><summary>Nguồn của bài này</summary>${l.src.map(x => `<p>${esc(x)}</p>`).join('')}</details></article><div class="fin" id="fin"></div>${pager(l, 'bai')}</div>
    <nav class="toc" aria-label="Mục lục bài"><h2>Trong bài này</h2>${secs.map((s, i) => `<a href="#bai-${id}" data-s="s${i}">${esc(plain(s.h))}</a>`).join('')}</nav></div>`);
  tocOn(); fin(l);
}
/* mục lục bên cạnh: bấm để tới, cuộn tới đâu sáng tới đó */
function tocOn() {
  $$('.toc a').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.s).scrollIntoView({ behavior: smooth() }); });
  if (innerWidth <= 980) $('.read').prepend($('.toc'));
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.toc a').forEach(a => a.classList.toggle('on', a.dataset.s === e.target.id)); }), { rootMargin: '-15% 0px -75%' }); $$('.sheet section').forEach(s => spy.observe(s));
}
function fin(l, just) {
  const s = Store.s.L[l.id] || {}, st = Store.stage(l.id), f = $('#fin'), p = petLesson(l), n = casesOf(l.id).length; if (!f) return;
  f.className = 'fin' + (just ? ' bloomed' : '');
  f.innerHTML = s.o ? `${flower(l.group, st)}<span class="ban">${p.pic(78)}</span><div><h3>${st === 3 ? 'Hoa của bài này đã nở' : `Hạt đã nảy mầm, ${p.name} đã về nhà`}</h3><p>${s.r ? `Bạn có thể thử sức với ${n} ca lâm sàng.` : 'Giờ che từ khóa và tự nhớ lại, bạn sẽ nhớ lâu hơn nhiều.'}</p></div><a class="btn grp" href="#${s.r ? 'quiz' : 'nhanh'}-${l.id}">${s.r ? 'Làm trắc nghiệm' : 'Sang 80/20'}</a>`
    : `${flower(l.group, 0)}<span class="ban cho">${p.ghost(78)}</span><div><h3>Bạn đọc xong rồi chứ?</h3><p>Bấm để hạt nảy mầm, nhận 10 giọt nước và đón một bạn thú về nhà.</p></div><button class="btn grp" type="button" id="readok">Mình học xong rồi</button>`;
  if ($('#readok')) $('#readok').onclick = e => { floatUp(e.target, '+10 giọt'); Store.read(l.id); fin(l, 1); chips(); const c = petCount(); gift({ pic: p.pic(120), title: `${p.name} dọn về với bạn!`, text: `Bộ sưu tập: ${c.got}/${c.all}. Ôn 80/20 ngay lúc này sẽ nhớ lâu hơn đọc lại.`, btn: [['Sang 80/20', 'nhanh-' + l.id], ['Để sau', () => $('#fin a')?.focus({ preventScroll: true }), 'ghost']] }); };
}

/* ---------- 80/20 ---------- */
let covered = false;
const coreHtml = l => `<ul class="core">${l.core.filter(b => b.t === 'ul').flatMap(b => b.x).map(([, t]) => `<li>${fmt(t)}</li>`).join('')}</ul>${l.core.filter(b => b.t !== 'ul').map(block).join('')}`;
const coverBar = txt => `<div class="bar2"><p>${txt}</p><button class="btn ghost small" type="button" id="cov" aria-pressed="${covered}"></button></div>`;
function coverOn() {
  const z = $('#cz'), Q = 'b,mark,.k', top = e => e.closest('.k') || e.closest('mark') || e.closest('b');
  const paint = () => { z.classList.toggle('cover', covered); $('#cov').textContent = covered ? 'Hiện tất cả' : 'Che từ khóa để tự nhớ'; $('#cov').setAttribute('aria-pressed', covered); z.querySelectorAll(Q).forEach(e => { e.classList.remove('show'); if (covered && top(e) === e) { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Từ khóa đang che'); } else ['tabindex', 'role', 'aria-label'].forEach(a => e.removeAttribute(a)); }); };
  const flip = t => { const e = top(t); if (!covered || !e || !z.contains(e)) return; e.classList.toggle('show'); e.setAttribute('aria-label', e.classList.contains('show') ? e.textContent : 'Từ khóa đang che'); Sound.play('tap'); };
  $('#cov').onclick = () => { covered = !covered; paint(); if (covered) say('Đoán trước, rồi chạm vào ô màu để mở'); };
  z.onclick = e => flip(e.target); z.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute('role') === 'button') { e.preventDefault(); flip(e.target); } }; paint();
}
function quick(id) {
  const l = Lm[id]; if (!l) return go('on-nhanh'); setMon(l.m);
  main(`${lhead(l, 'nhanh')}<div class="wrap g-${l.group}"><div class="solo">${canhBaoBai(l)}${coverBar('Đọc một lượt, sau đó che từ khóa và nhẩm lại từng ý.')}<div id="cz">${coreHtml(l)}</div><div class="fin" id="fin"></div>${pager(l, 'nhanh')}</div></div>`);
  coverOn(); quickFin(l);
}
function quickFin(l, just) {
  const s = Store.s.L[l.id] || {}, f = $('#fin'), t = s.r === dayOf(); f.className = 'fin' + (just ? ' bloomed' : '');
  f.innerHTML = t ? `${flower(l.group, Store.stage(l.id))}<div><h3>Đã ôn lần ${s.n}</h3><p>Bông sẽ nhắc bạn ôn lại vào ngày ${vday(s.d)}.</p></div><a class="btn grp" href="#quiz-${l.id}">Làm trắc nghiệm</a>`
    : `${flower(l.group, Store.stage(l.id))}<div><h3>Nhớ được hết chưa?</h3><p>Bấm khi bạn đã tự nhắc lại được các ý chính.</p></div><button class="btn grp" type="button" id="revok">Mình ôn xong rồi</button>`;
  if ($('#revok')) $('#revok').onclick = e => { floatUp(e.target, '+5 giọt'); Store.review(l.id); Sound.play('grow'); if (!heavyL(l)) { burst(e.target, 14, 120); Confetti(40, .5, .6); } quickFin(l, 1); chips(); };
}
function quickGroup(g) {
  const o = group(g); if (!o) return go('on-nhanh'); setMon(o.m); const ls = LES.filter(l => l.group === g);
  main(`<div class="lhead g-${g}"><div class="wrap" style="padding-bottom:14px"><div><a class="back" href="#on-nhanh-${o.m}">${icon('prev')}Ôn nhanh ${mon(o.m).name}</a><h1 tabindex="-1">Ôn cả phần ${o.name}</h1><p class="lead">${ls.length} bài, đọc liền một mạch trong khoảng ${ls.length * 2} phút</p></div>${animal(g, 'vui')}</div></div><div class="wrap g-${g}"><div class="solo">${canhBao(Math.max(...ls.map(l => l.so)), { m: o.m, them: ls.some(l => l.moi || l.hd || l.overview.some(b => b.t === 'cmp')) })}${coverBar('Che từ khóa để kiểm tra trí nhớ trước ngày thi.')}<div id="cz">${ls.map(l => `<section style="margin-top:34px"><h2 style="margin-bottom:12px"><a href="#bai-${l.id}" style="color:inherit">${esc(l.title)}</a></h2>${coreHtml(l)}</section>`).join('')}</div></div></div>`); coverOn();
}
