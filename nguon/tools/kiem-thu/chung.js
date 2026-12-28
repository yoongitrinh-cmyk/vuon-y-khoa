/* Đồ dùng chung cho các bài kiểm thử: máy chủ tạm, trình duyệt, phông chữ lấy từ fonts/ thay cho mạng. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '../..'), SITE = path.join(GOC, 'site'), OFF = path.join(GOC, 'Vuon-Y-khoa.html');
const KIEU = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const FONT = () => JSON.parse(fs.readFileSync(path.join(GOC, 'fonts/fonts.json'))).map(f => `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(GOC, 'fonts', f.file)).toString('base64')}) format('woff2');unicode-range:${f.range}}`).join('');
async function mo() {
  const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = p === '/off.html' ? OFF : path.join(SITE, path.normalize(p)); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (KIEU[path.extname(f)] || 'text/plain') + ';charset=utf-8' }); r.end(d); }); });
  await new Promise(k => sv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${sv.address().port}/`, b = await chromium.launch(), css = FONT(), loi = [];
  const trang = async (o = {}, init) => {
    const c = await b.newContext({ viewport: { width: 1366, height: 900 }, ...o }); await c.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: css }));
    if (init) await c.addInitScript(init.fn, init.arg); const p = await c.newPage(); p.on('pageerror', e => loi.push(p.url().split('#')[1] + ' ' + e.stack.split('\n').slice(0, 3).join(' | '))); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.location().url) && loi.push('console ' + m.text() + ' ' + m.location().url)); return p;
  };
  return { url, trang, loi, dong: async () => { await b.close(); sv.close(); } };
}
/* tiến độ giả: a phần bài đã đọc, có đề thi, có câu sai */
const GIA = { key: 'vuon-y-khoa-1' };
module.exports = { mo, GIA, OFF };
