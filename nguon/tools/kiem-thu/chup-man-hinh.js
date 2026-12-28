/* node chup-man-hinh.js <thư mục> [rộng] [đường dẫn...]: chụp màn hình để xem bằng mắt */
const { mo } = require('./chung');
(async () => {
  const [out, w = '1366', ...rs] = process.argv.slice(2), W = +w, k = await mo(), p = await k.trang({ viewport: { width: W, height: W < 600 ? 844 : 900 } });
  await p.goto(k.url); await p.waitForSelector('.town');
  for (const r of rs.length ? rs : ['hom-nay']) { const full = r.endsWith('!'), h = r.replace('!', ''); await p.goto(k.url + '#' + h); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${w}-${h}.png`, fullPage: full }); }
  console.log(k.loi.length ? 'LỖI\n' + k.loi.join('\n') : 'không lỗi'); await k.dong();
})();
