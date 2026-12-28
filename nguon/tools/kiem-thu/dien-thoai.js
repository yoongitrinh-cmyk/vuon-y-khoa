/* node dien-thoai.js [phần/tổng]: giả lập iPhone, Android (cảm ứng, đúng cỡ màn hình), cầm dọc và ngang, chữ phóng to. Mở bài, 80/20, trắc nghiệm, thi, bảng.
   Tìm: tràn ngang, bảng bị cắt mà không vuốt được, ô bảng quá hẹp, nút dưới 44px, hai nút sát nhau, ô nhập dưới 16px (iPhone sẽ tự phóng to), thanh nổi che nút cuối trang, bài thiếu cảnh báo liều. */
const { mo } = require('./chung'), { devices } = require('playwright');
const MAY = [['iPhone SE', devices['iPhone SE']], ['iPhone 14', devices['iPhone 14']], ['iPhone 14 Pro Max', devices['iPhone 14 Pro Max']], ['Pixel 7', devices['Pixel 7']], ['Galaxy S9+', devices['Galaxy S9+']], ['iPhone 14 ngang', devices['iPhone 14 landscape']], ['Android nhỏ, chữ to 130%', { ...devices['Galaxy S9+'], viewport: { width: 360, height: 740 }, chu: 1.3 }], ['iPhone, chữ to 150%', { ...devices['iPhone 14'], chu: 1.5 }]];
(async () => {
  const [i, n] = (process.argv[2] || '1/1').split('/').map(Number), k = await mo(), loi = new Map();
  await Promise.all(MAY.filter((_, j) => j % n === i - 1).map(async ([ten, { chu, defaultBrowserType, ...o }]) => {
    const p = await k.trang({ ...o, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    if (chu) await p.route(/site\.css/, async r => { const x = await r.fetch(), css = (await x.text()).replace(/(font(?:-size)?:)([^;}]+)/g, (_, a, b) => a + b.replace(/(\d+(?:\.\d+)?)px/g, (m, n) => (n * chu).toFixed(1) + 'px')); r.fulfill({ response: x, body: css }); });   // giống Android khi tăng cỡ chữ: chỉ chữ to lên, khung giữ nguyên
    await p.goto(k.url); await p.waitForSelector('.town');
    await p.evaluate(() => { LES.forEach((l, i) => i % 3 && Store.read(l.id)); QS.forEach((q, i) => i % 40 === 0 && Store.answer(q.id, false)); });
    const rs = await p.evaluate(() => ['hom-nay', 'tien-do', 'bo-suu-tap', 'tim-kiem', 'tron', 'khoi-dong', 'quoc-te', 'the-gioi', 'hoc-ca-noi', 'thi-tuan-mix', ...QT.filter((q, i) => i % 4 === 0).flatMap(q => ['ca-' + q.id, 'ca-' + q.id + '#xong']), ...OPEN.flatMap(m => ['mon-', 'tong-quan-', 'on-nhanh-', 'trac-nghiem-', 'thi-tuan-'].map(x => x + m.id)), ...GROUPS.map(g => 'nhanh-khoa-' + g.id), ...LES.flatMap(l => ['bai-' + l.id, 'nhanh-' + l.id]), ...LES.filter((l, i) => i % 6 === 0).map(l => 'quiz-' + l.id)]);
    for (const r of rs) {
      const [h, xong] = r.split('#');
      if (xong) { await p.click('#opts .opt:nth-child(5)'); await p.evaluate(() => document.querySelector('#gift').open && document.querySelector('#gift').close()); }
      else { await p.evaluate(h => { location.hash = h; }, h); await p.waitForFunction(h => cur === h, h); }
      const bad = await p.evaluate(h => {
        const out = [], W = document.documentElement.clientWidth, t = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + '.' + String(e.className?.baseVal ?? e.className).split(' ')[0] + ' “' + (e.textContent || '').trim().slice(0, 22) + '”';
        if (document.documentElement.scrollWidth > W + 1) out.push('tràn ngang ' + document.documentElement.scrollWidth + '/' + W);
        for (const e of document.querySelectorAll('.tb')) { if (e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(getComputedStyle(e).overflowX)) out.push('bảng bị cắt ' + t(e)); if (e.scrollWidth > e.clientWidth + 1) out.push('bảng phải vuốt ngang'); }
        for (const e of document.querySelectorAll('td,th,.box,.core>li,.conso>div,.nham>div,.opt')) { const c = e.getClientRects()[0]; if (!c) continue; if (e.scrollWidth > e.clientWidth + 2) out.push('chữ tràn khỏi ô ' + t(e)); if (e.matches('td,th') && c.width < 52) out.push('ô bảng quá hẹp ' + Math.round(c.width) + ' ' + t(e)); }
        const nut = [...document.querySelectorAll('button,a,summary,input,select,[role=button]')].filter(e => e.getClientRects().length && !e.closest('svg,dialog:not([open]),[hidden],.skip') && getComputedStyle(e).display !== 'inline');
        for (const e of nut) { const c = e.getBoundingClientRect(); if (c.height < 43.5 || c.width < 40) out.push(`nút nhỏ ${Math.round(c.width)}x${Math.round(c.height)} ` + t(e)); }
        for (const e of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea')) if (e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 16) out.push('ô nhập chữ dưới 16px ' + t(e));
        scrollTo(0, 1e6); const f = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && e.getClientRects().length && !e.closest('dialog,[hidden]') && getComputedStyle(e).pointerEvents !== 'none' && getComputedStyle(e).visibility !== 'hidden');
        for (const e of [...document.querySelectorAll('main button,main a,footer a,footer button')].slice(-6)) { const c = e.getBoundingClientRect(); if (!c.height || c.bottom < 0 || c.top > innerHeight) continue; const x = document.elementFromPoint(c.left + c.width / 2, Math.min(innerHeight - 1, c.top + c.height / 2)); if (x && f.some(g => g.contains(x) && !g.contains(e))) out.push('bị thanh nổi che ' + t(e)); }
        const m = /^(bai|nhanh)-(?!khoa-)(.+)$/.exec(h), a = document.querySelector('main .lieu'); if (m && !!Lm[m[2]].so !== !!a) out.push('thiếu cảnh báo liều'); if (a) { const c = a.getBoundingClientRect(); if (c.width < W * .7) out.push('cảnh báo quá hẹp ' + Math.round(c.width)); }
        scrollTo(0, 0); return [...new Set(out)];
      }, h);
      for (const b of bad) { const key = `${ten}: ${b}`; if (!loi.has(key)) loi.set(key, []); loi.get(key).push(r); }
    } console.log(`${ten}: đã mở ${rs.length} trang`);
  }));
  for (const [b, r] of loi) console.log(' -', b, '·', r.slice(0, 2).join(', ') + (r.length > 2 ? ` và ${r.length - 2} trang nữa` : ''));
  console.log(k.loi.length ? 'LỖI MÃ\n' + [...new Set(k.loi)].join('\n') : 'Không có lỗi mã', '|', loi.size, 'điểm cần xem'); await k.dong(); process.exit(k.loi.length || loi.size ? 1 : 0);
})();
