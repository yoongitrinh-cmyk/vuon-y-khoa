/* node moi-trang.js [rộng...]: giả lập người đã học lâu (130 ngày, hơn 12.000 giọt), mở mọi đường dẫn, tìm lỗi mã, tràn ngang, chữ quá nhỏ, nút quá bé, chữ khó đọc trên nền, chữ dài che nhau. */
const { mo } = require('./chung');
(async () => {
  const k = await mo(), WS = process.argv.slice(2).map(Number); if (!WS.length) WS.push(360, 1366); const loi = new Map();
  await Promise.all(WS.map(async w => {
    const p = await k.trang({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' }); await p.goto(k.url); await p.waitForSelector('.town');
    await p.evaluate(() => { for (let i = 0; i < 130; i++) Store.s.D[addDays(dayOf(), -i)] = { x: 95 }; Store.s.t0 = addDays(dayOf(), -60); LES.forEach((l, i) => i % 3 && Store.read(l.id)); QS.forEach((q, i) => i % 9 === 0 && Store.answer(q.id, false)); for (let w = 1; w < 8; w++) OPEN.forEach(m => Store.exam({ at: Date.now() - w * 6e8, m: m.id, w, c: 50 - w * 4, n: 50, t: 2400, g: {}, ids: [], a: {} })); });
    const rs = await p.evaluate(() => ['hom-nay', 'tien-do', 'bo-suu-tap', 'tim-kiem', 'tron', 'khoi-dong', 'luyen-tron', 'thi-tuan-mix', 'de-noi-7', 'quoc-te', 'the-gioi', 'hoc-ca-noi', 'hoc-ca-mix', ...QT.flatMap(q => ['ca-' + q.id, 'ca-' + q.id + '#xong', 'ca-' + q.id + '#en']), 'thi-quoc-te', 'ket-qua-quoc-te', ...MON.map(m => 'mon-' + m.id), ...OPEN.flatMap(m => ['tong-quan-', 'on-nhanh-', 'trac-nghiem-', 'thi-tuan-'].map(x => x + m.id)), ...GROUPS.flatMap(g => ['nhanh-khoa-' + g.id, 'quiz-khoa-' + g.id]), ...LES.flatMap(l => ['bai-' + l.id, 'nhanh-' + l.id, 'quiz-' + l.id])]);
    for (const r of rs) {
      const [h, kieu] = r.split('#');
      if (h === 'thi-quoc-te') { await p.evaluate(() => { run = null; begin({ m: 'qt-mix', w: 0, ids: qtPick('mix', 20), left: 18e5 }); }); await p.waitForFunction(() => cur === 'dang-thi'); }
      else if (h === 'ket-qua-quoc-te') { await p.evaluate(() => { run.ids.forEach((id, i) => { const d = Qm[id].o.findIndex(o => o[2]); run.a[id] = i < 18 ? d : (d + 1) % 5; }); submit(); }); await p.waitForFunction(() => /^ket-qua/.test(cur)); await p.evaluate(() => { document.querySelectorAll('.rev').forEach(d => { d.hidden = false; d.open = true; }); if (document.querySelectorAll('.veque .dan svg').length < 2) throw Error('thiếu khung nhiều bạn thú'); }); }
      else if (kieu === 'xong') { await p.click('#tip'); await p.click('#soi'); await p.click('#opts .opt:nth-child(5)'); await p.evaluate(() => document.querySelector('#gift').open && document.querySelector('#gift').close()); }
      else if (kieu === 'en') { await p.click('[data-nn="en"]'); }
      else { await p.evaluate(h => { if (NN === 'en') document.querySelector('[data-nn="vi"]')?.click(); location.hash = h; }, h); await p.waitForFunction(h => cur === h, h); }
      await p.waitForTimeout(12);
      const bad = await p.evaluate(() => {
        const out = [], W = innerWidth, t = e => (e.id ? '#' + e.id : '') + '.' + String(e.className?.baseVal ?? e.className).split(' ')[0] + ' “' + (e.textContent || '').trim().slice(0, 24) + '”';
        if (document.documentElement.scrollWidth > W + 1) out.push('tràn ngang ' + document.documentElement.scrollWidth);
        const lum = c => { const [a, b, d] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * d; }, col = s => { const v = (s.match(/[\d.]+/g) || []).map(Number); return /^color\(/.test(s) ? v.map((x, i) => i < 3 ? x * 255 : x) : v; };
        for (const e of document.querySelectorAll('body *')) {
          if (e.closest('svg,dialog,[hidden],.skip') || !e.getClientRects().length) continue; const cs = getComputedStyle(e), own = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
          if (own) {
            if (parseFloat(cs.fontSize) < 13) out.push('chữ nhỏ ' + cs.fontSize + ' ' + t(e)); const r = e.getBoundingClientRect(), sc = e.closest('.scroll,.montabs,.toc,.tb'); if (!sc && (r.right > W + 1 || r.left < -1)) out.push('chữ lọt ra ngoài ' + t(e));
            let b = e, bg = null, al = 1; for (; b && b !== document.documentElement; b = b.parentElement) { const x = getComputedStyle(b); al *= +x.opacity; if (!bg) { const c = col(x.backgroundColor); if (c.length === 3 || c[3] > .95) bg = c; else if (x.backgroundImage !== 'none' && b !== document.body && !b.matches('.lhead,.sheet *')) bg = 0; } if (bg === 0) break; }
            const f = col(cs.color); if (bg && al === 1 && cs.color !== 'rgba(0, 0, 0, 0)' && !e.closest(':disabled')) { const a = lum(f), c = lum(bg), q = (Math.max(a, c) + .05) / (Math.min(a, c) + .05), big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700); if (q < (big ? 3 : 4.5)) out.push(`khó đọc ${q.toFixed(2)} ` + t(e).split(' “')[0]); }
          }
          if (e.matches('button,.btn,summary,input,select,.chip,nav a,.card,.luoi a,.plots a') && !e.closest('.toc')) { const r = e.getBoundingClientRect(); if (r.height < 43.5 || r.width < 40) out.push(`nút bé ${Math.round(r.width)}x${Math.round(r.height)} ` + t(e)); }
          if (e.matches('.btn,.chip,.card h3,.tabs a,.montabs a,#menu a,.luoi small,.nut small') && e.scrollWidth > e.clientWidth + 2) out.push('chữ bị cắt ' + t(e));
        } return [...new Set(out)];
      });
      for (const b of bad) { const key = `${w} ${b}`; if (!loi.has(key)) loi.set(key, []); loi.get(key).push(r); }
    } console.log(`${w}px: đã mở ${rs.length} trang`);
  }));
  for (const [b, r] of loi) console.log(' -', b, '·', r.length > 2 ? r.slice(0, 2).join(', ') + ` và ${r.length - 2} trang nữa` : r.join(', '));
  console.log(k.loi.length ? 'LỖI MÃ\n' + [...new Set(k.loi)].join('\n') : 'Không có lỗi mã', '|', loi.size, 'điểm cần xem'); await k.dong(); process.exit(k.loi.length || loi.size ? 1 : 0);
})();
