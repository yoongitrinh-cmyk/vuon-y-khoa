/* Hiệu ứng: âm thanh nhỏ, pháo giấy, chữ bay lên, số chạy. Tắt chuyển động khi máy bật "giảm chuyển động". */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const Sound = (() => {
  let ac = null;
  const note = (f, t, len = .16, type = 'triangle', vol = .13) => {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .015); g.gain.exponentialRampToValueAtTime(.001, s + len);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len + .02);
  };
  const SET = {
    tap: () => note(660, 0, .07, 'sine', .07), ok: () => { note(784, 0); note(1047, .09, .22); }, no: () => { note(294, 0, .16, 'sine'); note(233, .12, .24, 'sine'); },
    pop: i => { note(523 * [1, 1.26, 1.5][i], 0, .2); note(1047 * [1, 1.26, 1.5][i], .06, .3, 'sine', .09); },
    grow: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .07, .2, 'sine')),
    win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, [0, .12, .24, .36, .52, .64, .78][i], i === 6 ? .7 : .18)),
    soft: () => [392, 440, 523].forEach((f, i) => note(f, i * .16, .3, 'sine')), bell: () => { note(880, 0, .4, 'sine'); note(880, .35, .4, 'sine'); }
  };
  return {
    wake() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.().catch?.(() => {}); } catch {} },
    play(n, i) { if (!Store.s.set.snd || !ac) return; try { SET[n](i); } catch {} }
  };
})();
addEventListener('pointerdown', Sound.wake, { capture: true, passive: true }); addEventListener('keydown', Sound.wake, true);

const Confetti = (() => {
  let c, x, P = [], raf = 0;
  const COL = ['#f58aab', '#ffd24a', '#6db9ea', '#a98af0', '#4fc39a', '#f79a5e'];
  const heart = s => { x.beginPath(); x.moveTo(0, s * .4); x.bezierCurveTo(-s, -s * .3, -s * .4, -s, 0, -s * .4); x.bezierCurveTo(s * .4, -s, s, -s * .3, 0, s * .4); x.fill(); };
  const petal = s => { x.beginPath(); x.ellipse(0, 0, s * .42, s * .8, 0, 0, 7); x.fill(); };
  const starP = s => { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); };
  const SH = [heart, petal, starP];
  function tick() {
    x.clearRect(0, 0, c.width, c.height); P = P.filter(p => p.y < innerHeight + 30 && p.life-- > 0);
    for (const p of P) { p.vy += p.g; p.vx *= .985; p.x += p.vx + Math.sin(p.life / 12 + p.s); p.y += p.vy; p.r += p.vr; x.save(); x.globalAlpha = Math.min(1, p.life / 40); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.abs(Math.cos(p.life / 10 + p.s)) * .5 + .5); x.fillStyle = p.c; SH[p.k](p.s); x.restore(); }
    if (P.length) raf = requestAnimationFrame(tick); else { raf = 0; c.hidden = true; }
  }
  return (n = 120, ox = .5, oy = .35) => {
    if (calm()) return;
    c ||= document.getElementById('fx'); x ||= c.getContext('2d'); c.hidden = false; c.width = innerWidth; c.height = innerHeight;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 9; P.push({ x: innerWidth * ox, y: innerHeight * oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: .16, r: Math.random() * 6, vr: (Math.random() - .5) * .2, s: 6 + Math.random() * 8, c: COL[i % 6], k: i % 3, life: 150 + Math.random() * 70 }); }
    if (!raf) raf = requestAnimationFrame(tick);
  };
})();
function floatUp(el, text) {
  if (!el) return; const b = el.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'float'; s.textContent = text; s.style.left = Math.min(innerWidth - 120, Math.max(10, b.left + b.width / 2 - 40)) + 'px'; s.style.top = Math.max(60, b.top - 10) + 'px';
  document.body.append(s); setTimeout(() => s.remove(), 1300);
}
function countUp(el, to, ms = 1100) {
  if (calm() || document.hidden) { el.textContent = to; return; }
  const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(f); })(t0);
}
/* họa tiết tí hon toé ra từ một nút hoặc một thẻ */
function burst(el, n = 10, far = 80, kinds) {
  if (calm() || !el?.getBoundingClientRect || !el.animate) return;
  const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + Math.min(b.height / 2, 40);
  for (let i = 0; i < n; i++) {
    const t = document.createElement('span'), a = Math.PI * 2 * (i + Math.random() * .7) / n, d = far * (.55 + Math.random() * .6), dx = Math.cos(a) * d, dy = Math.sin(a) * d - 16, r = (Math.random() * 2 - 1) * 180;
    t.className = 'hat'; t.innerHTML = Pet.mo(pick(kinds || TI), { size: 16 + Math.random() * 12 }); t.style.left = x - 12 + 'px'; t.style.top = y - 12 + 'px'; (el.closest('dialog') || document.body).append(t);
    t.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${dx * .8}px,${dy * .8}px) scale(1.1) rotate(${r * .6}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px,${dy + 36}px) scale(.5) rotate(${r}deg)`, opacity: 0 }], { duration: 640 + Math.random() * 360, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => t.remove();
  }
}
/* mở hộp quà. o: {pic, title, text, btn: [[chữ, hàm hoặc đường dẫn, 'ghost']]} */
function gift(o) {
  const d = document.getElementById('gift'); let on = 0;
  d.innerHTML = `<button class="quabox" type="button" aria-label="Mở quà"><i class="tia"></i><span class="pic">${o.pic}</span>${giftBox()}</button><h2 tabindex="-1">${esc(o.title)}</h2><p>${esc(o.text)}</p><div class="row">${o.btn.map((b, i) => `<button type="button" class="btn ${b[2] || ''}" data-i="${i}">${esc(b[0])}</button>`).join('')}</div>`;
  const box = d.querySelector('.quabox'), open = () => { if (on++ || !d.open) return; d.classList.add('open'); Sound.play('grow'); burst(box, 18, 140); };
  d.classList.remove('open'); box.onclick = open; d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { d.close(); const f = o.btn[b.dataset.i][1]; typeof f === 'string' ? go(f) : f?.(); });
  d.onclick = e => { if (e.target === d) d.close(); }; d.showModal(); d.querySelector('h2').focus(); calm() ? open() : setTimeout(open, 900);
}
