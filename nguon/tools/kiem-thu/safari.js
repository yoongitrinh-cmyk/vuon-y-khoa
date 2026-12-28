/* node safari.js [phần/tổng]: mở trang bằng WebKit, nhân của Safari trên iPhone. Cần: apt-get install webkit2gtk-driver xvfb. Trang nằm trong khung rộng 320, 390, 430px nên bố cục giống iPhone. */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(__dirname, '../../site'), KIEU = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const FONTS = path.resolve(__dirname, '../../fonts'), CSS = JSON.parse(fs.readFileSync(FONTS + '/fonts.json')).map(f => `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};src:url(/font/${f.file}) format('woff2');unicode-range:${f.range}}`).join('');
const ngu = t => new Promise(k => setTimeout(k, t));
(async () => {
  const [i, n] = (process.argv[2] || '1/1').split('/').map(Number), cong = 4460 + i;
  const sv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/khung') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body style="margin:0"><iframe id="f" style="border:0;width:390px;height:780px"></iframe>'); }
    if (p === '/phong.css') { r.writeHead(200, { 'content-type': 'text/css' }); return r.end(CSS); }
    const f = p.startsWith('/font/') ? path.join(FONTS, path.basename(p)) : path.join(SITE, path.normalize(p === '/' ? '/index.html' : p)); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } if (f.endsWith('index.html')) d = String(d).replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="/phong.css">').replace(/<link rel="preconnect"[^>]*>/g, '').replace('<head>', '<head><script>window.LOI=[];addEventListener("error",e=>LOI.push(String(e.message)+" "+e.filename+":"+e.lineno));addEventListener("unhandledrejection",e=>LOI.push("hứa hỏng "+e.reason))</script>'); r.writeHead(200, { 'content-type': (KIEU[path.extname(f)] || 'font/woff2') + (f.endsWith('woff2') ? '' : ';charset=utf-8') }); r.end(d); }); });
  await new Promise(k => sv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${sv.address().port}`;
  const x = spawn('Xvfb', [`:${90 + i}`, '-screen', '0', '1280x900x24'], { stdio: 'ignore' }); await ngu(700);
  const wd = spawn('WebKitWebDriver', [`--port=${cong}`], { stdio: 'ignore', env: { ...process.env, DISPLAY: `:${90 + i}`, WEBKIT_DISABLE_COMPOSITING_MODE: '1', no_proxy: '127.0.0.1', NO_PROXY: '127.0.0.1', http_proxy: '', https_proxy: '', HTTP_PROXY: '', HTTPS_PROXY: '' } }); await ngu(700);
  const goi = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${cong}${p}`, { method: m, body: b && JSON.stringify(b) }), j = await r.json(); if (j.value?.error) throw Error(j.value.error + ' ' + j.value.message); return j.value; };
  let s, ma = 1; const don = async () => { try { s && await goi('DELETE', `/session/${s}`); } catch { } wd.kill(); x.kill(); sv.close(); };
  try {
    const c = await goi('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: require('child_process').execSync('ls /usr/lib/*/webkit2gtk-4.*/MiniBrowser | tail -1').toString().trim(), args: ['--automation'] } } } }); s = c.sessionId; console.log('WebKit', c.capabilities.browserVersion);
    const S = `/session/${s}`, chay = (script, ...args) => goi('POST', S + '/execute/async', { script, args }); await goi('POST', S + '/timeouts', { script: 200000 }); await goi('POST', S + '/url', { url: url + '/khung' });
    const tong = new Map(); let mo = 0;
    for (const w of [320, 390, 430].filter((_, j) => j % n === i - 1)) {
      const r = await chay(`const [w, xong] = arguments; const f = document.getElementById('f'); f.style.width = w + 'px'; f.onload = async () => { const W = f.contentWindow, D = f.contentDocument, ngu = t => new Promise(k => setTimeout(k, t)), out = []; let n = 0;
        try { while (!D.querySelector('.town') && n++ < 200) await ngu(50); await D.fonts.ready; n = 0;
        const rs = W.eval("['hom-nay','tien-do','bo-suu-tap','tim-kiem','tron','quoc-te','the-gioi','thi-tuan-mix',...QT.filter((q,i)=>i%5===0).map(q=>'ca-'+q.id),...OPEN.flatMap(m=>['mon-','tong-quan-','on-nhanh-','trac-nghiem-','thi-tuan-'].map(x=>x+m.id)),...LES.flatMap(l=>['bai-'+l.id,'nhanh-'+l.id]),...LES.filter((l,i)=>i%6===0).map(l=>'quiz-'+l.id)]");
        const t = e => (e.id ? '#' + e.id : e.tagName) + ' “' + e.textContent.trim().slice(0, 22) + '”';
        for (const h of rs) { W.location.hash = h; let z = 0; while (W.eval('cur') !== h && z++ < 400) await ngu(3); if (z > 399) { out.push(['không mở được', h]); continue; } n++;
          if (D.documentElement.scrollWidth > w + 1) out.push(['tràn ngang ' + D.documentElement.scrollWidth, h]);
          for (const e of D.querySelectorAll('.tb,.labx')) if (e.scrollWidth > e.clientWidth + 1) out.push(['bảng phải vuốt ngang +' + (e.scrollWidth - e.clientWidth), h]);
          for (const e of D.querySelectorAll('td,.box,.core>li,.opt')) if (e.scrollWidth > e.clientWidth + 2 && e.getClientRects().length) out.push(['chữ tràn khỏi ô ' + t(e), h]);
          for (const e of D.querySelectorAll('button,a.btn,.toc a,.tabs a,summary,input,.brand,.card')) { const c = e.getBoundingClientRect(); if (c.height && !e.closest('dialog,[hidden]') && (c.height < 43.5 || c.width < 40)) out.push(['nút nhỏ ' + Math.round(c.width) + 'x' + Math.round(c.height) + ' ' + t(e), h]); }
          for (const e of D.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea')) if (e.getClientRects().length && parseFloat(W.getComputedStyle(e).fontSize) < 16) out.push(['ô nhập dưới 16px ' + t(e), h]); }
        /* thử việc thật: che từ khóa, làm một câu, đọc xong bài, đổi tiếng */
        const lam = async (ten, g) => { try { if (!await g()) out.push(['không chạy: ' + ten, '-']); } catch (e) { out.push(['hỏng: ' + ten + ' ' + e, '-']); } }, toi = async h => { W.location.hash = h; await ngu(150); };
        await lam('che từ khóa', async () => { await toi('nhanh-h4'); D.querySelector('#cov').click(); await ngu(80); const b = D.querySelector('#cz.cover b'); const an = W.getComputedStyle(b).color; b.click(); await ngu(250); return /, 0\\)|transparent/.test(an) && b.classList.contains('show'); });
        await lam('đọc xong bài', async () => { await toi('bai-h4'); D.querySelector('#readok').click(); await ngu(300); const g = D.querySelector('#gift'); const m = g.open; g.open && g.close(); return m && W.eval("Store.s.L.h4.o"); });
        await lam('trả lời câu hỏi', async () => { await toi('quiz-h4'); D.querySelector('.opt').click(); await ngu(250); return D.querySelectorAll('.opt em, .opt.dung, .opt.ok, .after').length > 0; });
        await lam('lưu trên máy', async () => !!W.localStorage.getItem('vuon-y-khoa-1'));
        await lam('cảnh báo liều', async () => { await toi('bai-h62'); const a = D.querySelector('.sheet .lieu'); return a && /đối chiếu sách gốc và thầy cô/.test(a.textContent); });
        } catch (e) { out.push(['hỏng ' + e, '-']); } xong({ n, out, loi: W.LOI }); }; f.src = '/?w=' + w;`, w);
      mo += r.n; console.log(`${w}px: đã mở ${r.n} trang`); for (const [b, h] of r.out) { const key = `${w} ${b}`; if (!tong.has(key)) tong.set(key, []); tong.get(key).push(h); } for (const l of new Set(r.loi)) tong.set('LỖI MÃ ' + l, []);
      if (process.env.ANH) { await chay("const x=arguments[1];document.getElementById('f').contentWindow.location.hash=arguments[0];setTimeout(x,700)", process.env.ANH); fs.writeFileSync(`${process.env.ANH_RA || '.'}/safari-${w}.png`, Buffer.from(await goi('GET', S + '/screenshot'), 'base64')); }
    }
    for (const [b, r] of tong) console.log(' -', b, '·', r.slice(0, 2).join(', ') + (r.length > 2 ? ` và ${r.length - 2} trang nữa` : '')); console.log(tong.size, 'điểm cần xem'); ma = tong.size ? 1 : 0;
  } catch (e) { console.log('HỎNG', e.message.slice(0, 400)); } await don(); process.exit(ma);
})();
