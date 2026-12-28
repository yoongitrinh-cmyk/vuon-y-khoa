/* Tiến độ học của mọi môn: lưu ngay trên máy, và đồng bộ giữa điện thoại với máy tính khi trang có kho dữ liệu riêng của người xem. */
const pad = n => String(n).padStart(2, '0');
const dayOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dayOf(d); };
const daysTo = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);

const Store = (() => {
  /* Không đổi ba khóa này: tiến độ của người học nằm ở đây. Hai khóa CŨ là của hai trang riêng trước khi ghép. */
  const KEY = 'vuon-y-khoa-1', RUN = 'vuon-y-khoa-run', DONE = 'vuon-y-khoa-da-nhap', OLD = { noi: 'vuon-noi-khoa-1', san: 'goc-hoc-san-1' };
  const REVIEW = [1, 3, 7, 14, 30], WRONG = [1, 3, 7];
  /* L bài {o ngày đọc, r ngày ôn 80/20, n số lần ôn, d ngày ôn tới, q điểm trắc nghiệm cao nhất %}
     W câu sai {n lần đúng lại, d ngày luyện tới, u lúc sửa} · T câu [đúng, tổng]
     E bài thi {at, m môn (qt-… là ca quốc tế), w tuần (0 là thi thử), c đúng, n tổng, t giây, g theo khoa, ids, a}
     D ngày {x giọt nước, r bài đã học hoặc ôn, q câu đúng, k đã khởi động, g đã mở quà} · set {snd, exam: {môn: ngày thi}, focus} */
  const blank = () => ({ v: 2, rs: 0, t0: '', L: {}, W: {}, T: {}, E: [], D: {}, set: { snd: 1, exam: {}, focus: 'all', u: 0 } });
  let S = blank(), ref = null, ready = false, writing = false, dirty = false, timer = 0, note = 'local';
  const listeners = [];
  const stable = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
  const keys = (a, b) => new Set([...Object.keys(a), ...Object.keys(b)]);

  function merge(a, b) {
    a = { ...blank(), ...a }; b = { ...blank(), ...b };
    if ((a.rs || 0) !== (b.rs || 0)) return a.rs > b.rs ? a : b;
    const m = blank(); m.rs = a.rs;
    m.t0 = [a.t0, b.t0].filter(Boolean).sort()[0] || '';
    for (const id of keys(a.L, b.L)) {
      const x = a.L[id] || {}, y = b.L[id] || {}, z = {};
      const o = [x.o, y.o].filter(Boolean).sort()[0]; if (o) z.o = o;
      const rx = x.r || '', ry = y.r || '', r = rx > ry || (rx === ry && (x.n || 0) >= (y.n || 0)) ? x : y; if (r.r) { z.r = r.r; z.n = r.n; } const d = r.d || x.d || y.d; if (d) z.d = d;
      const q = Math.max(x.q ?? -1, y.q ?? -1); if (q >= 0) z.q = q;
      m.L[id] = z;
    }
    for (const id of keys(a.W, b.W)) { const x = a.W[id], y = b.W[id]; m.W[id] = !y || (x && x.u >= y.u) ? x : y; }
    for (const id of keys(a.T, b.T)) { const x = a.T[id], y = b.T[id]; m.T[id] = !y || (x && x[1] >= y[1]) ? x : y; }
    m.E = tidy([...b.E, ...a.E]);
    for (const d of keys(a.D, b.D)) { const x = a.D[d] || {}, y = b.D[d] || {}, z = {}; for (const k of keys(x, y)) z[k] = Math.max(x[k] || 0, y[k] || 0); z.x ??= 0; m.D[d] = z; }
    m.set = (a.set.u || 0) >= (b.set.u || 0) ? a.set : b.set;
    return m;
  }
  /* bỏ bài thi trùng, mới nhất đứng trước; chỉ 15 bài gần nhất giữ đáp án để kho không phình */
  function tidy(es) {
    const seen = new Map(); for (const e of es) { const k = e.m + e.at, p = seen.get(k); seen.set(k, p && p.a && !e.a ? p : e); }
    return [...seen.values()].sort((p, q) => q.at - p.at).slice(0, 120).map((e, i) => { if (i < 15 || !e.a) return e; const { a, ids, ...rest } = e; return rest; });
  }
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const emit = () => listeners.forEach(f => f(S));
  function save() { local(); emit(); if (ref) { dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500); } }
  /* kho chung nhận tối đa 256 KB mỗi người. Bốn môn học nhiều năm vẫn dưới mức đó; nếu sắp đầy thì bỏ bớt phần ít cần nhất ở bản gửi lên, máy này vẫn giữ đủ */
  function gon(s, max = 235000) {
    const o = JSON.parse(JSON.stringify(s)), dai = () => new Blob([JSON.stringify(o)]).size;
    if (dai() > max) o.E = o.E.map((e, i) => { if (i < 5) return e; const { a, ids, ...r } = e; return r; });
    if (dai() > max) o.W = Object.fromEntries(Object.entries(o.W).filter(([, w]) => w.n < 3));
    if (dai() > max) { const cu = addDays(dayOf(), -400); for (const d in o.D) if (d < cu) o.D[d] = { x: o.D[d].x, ...(o.D[d].g ? { g: 1 } : {}) }; o.E = o.E.slice(0, 60); }
    return o;
  }
  async function push() {
    if (!ref || !ready || writing || !dirty) return;
    writing = true; dirty = false;
    try { await ref.set(gon(S)); note = 'cloud'; }
    catch (e) {
      if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { dirty = true; note = 'late'; clearTimeout(timer); timer = setTimeout(push, 15000 + Math.random() * 5000); }
      else { ref = null; note = 'local'; }
    }
    writing = false; emit(); if (dirty && note === 'cloud') { clearTimeout(timer); timer = setTimeout(push, 1500); }
  }
  async function cloud() {
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      const id = db && user ? await user.id() : null; if (!id) return;
      ref = db.doc(`data/users/${id}/progress`);
      const slow = setTimeout(() => { if (!ready) { note = 'late'; emit(); } }, 10000);
      ref.onSnapshot(s => {
        if (s.metadata.hasPendingWrites) return;
        const got = s.exists ? JSON.parse(JSON.stringify(s.data())) : null;
        if (got) { const m = merge(S, got); if (stable(m) !== stable(S)) { S = m; local(); emit(); } }
        if (!s.metadata.fromCache && !ready) {
          ready = true; clearTimeout(slow); note = 'cloud'; emit();
          if (S.t0 && (!got || stable(S) !== stable(got))) { dirty = true; push(); }
        }
      }, () => { clearTimeout(slow); ref = null; note = 'local'; emit(); });
    } catch { ref = null; }
  }

  /* ---------- Nhập tiến độ của hai trang cũ ---------- */
  const okDay = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d : '', num = (x, a = 0, b = 1e15) => Math.min(b, Math.max(a, +x || 0));
  function fromNoi(o) {
    const s = blank(); s.t0 = okDay(o.t0); s.L = o.L || {}; s.W = o.W || {}; s.T = o.T || {}; s.D = o.D || {};
    s.E = (o.E || []).map(e => ({ ...e, m: 'noi' })); if (okDay(o.set?.exam)) s.set.exam = { noi: o.set.exam }; return s;
  }
  /* o: tiến độ trang Góc học Sản; ma: mã câu cũ -> mới; ps: các ca luyện của môn Sản */
  function fromSan(o, ma, ps) {
    const s = blank(), t = dayOf(), GAP = [1, 2, 4, 7], x = (d, n) => { if (okDay(d)) (s.D[d] ||= { x: 0 }).x += n; };
    Object.keys(o.days || {}).forEach(d => x(d, 5));
    for (const [i, d] of Object.entries(o.done || {})) {
      const at = okDay(d.at); if (!at || !(+i >= 1)) continue; const n = num(d.n, 0, 9), l = s.L['s' + +i] = { o: at }, r = okDay(d.r); x(at, 10);
      if (n && r) { l.r = r; l.n = n; l.d = addDays(r, GAP[n] || 30); } else l.d = addDays(at, 1);
    }
    for (const [k, v] of Object.entries(o.q || {})) { const id = ma[k]; if (!id) continue; s.T[id] = [v ? 1 : 0, 1]; if (!v) s.W[id] = { n: 0, d: t, u: 1 }; }
    const by = {}; ps.forEach(q => { const a = by[q.l] ||= [0, 0, 0]; a[2]++; if (s.T[q.id]) { a[1]++; a[0] += s.T[q.id][0]; } });
    for (const [l, [c, d, n]] of Object.entries(by)) if (d === n) (s.L[l] ||= {}).q = Math.round(c / n * 100);
    const ex = o.ex || {};
    for (const [w, r] of Object.entries(ex.runs || {})) {
      const day = okDay(r.last?.at) || okDay(ex.w0) || '2026-12-01', at = toDate(day).getTime() + 432e5 + +w, L = r.last;
      if (L?.ids) { const ids = L.ids.map(i => ma[i]), a = {}; ids.forEach((id, i) => { if (id && L.ans?.[i] != null) a[id] = +L.ans[i]; }); s.E.push({ at, m: 'san', w: +w, c: num(L.ok, 0, 50), n: ids.length, t: Math.round(num(L.use) / 1000), g: {}, ids: ids.filter(Boolean), a }); }
      if (r.b > (L?.ok ?? -1)) s.E.push({ at: at - 6e4, m: 'san', w: +w, c: num(r.b, 0, 50), n: num(r.t, 1, 50), t: 0, g: {} });
    }
    s.t0 = [okDay(ex.w0), ...Object.keys(s.D)].filter(Boolean).sort()[0] || ''; if (okDay(o.exam)) s.set.exam = { san: o.exam };
    return s;
  }
  /* số liệu nhập từ ngoài chỉ được là số và ngày */
  function clean(s) {
    s.E = (Array.isArray(s.E) ? s.E : []).filter(e => e && e.at).map(e => ({ ...e, at: num(e.at), m: /^(qt-)?(noi|san|ngoai|nhi|mix)$/.test(e.m) ? e.m : 'noi', w: num(e.w, 0, 999), c: num(e.c, 0, 200), n: num(e.n, 1, 200), t: num(e.t, 0, 9e4), g: Object.fromEntries(Object.entries(e.g || {}).map(([k, v]) => [k, [num(v?.[0]), num(v?.[1])]])) }));
    s.D = Object.fromEntries(Object.entries(s.D || {}).filter(([d]) => okDay(d)).map(([d, v]) => [d, Object.fromEntries(['x', 'r', 'q', 'k', 'g'].filter(k => k === 'x' || v[k]).map(k => [k, num(v[k], 0, 1e5)]))]));
    s.L = Object.fromEntries(Object.entries(s.L || {}).filter(([k]) => /^\w+$/.test(k)).map(([k, v]) => { const z = {}; for (const f of 'ord') if (okDay(v[f])) z[f] = v[f]; if (v.n) z.n = num(v.n, 0, 999); if (v.q != null) z.q = num(v.q, 0, 100); return [k, z]; }));
    s.T = Object.fromEntries(Object.entries(s.T || {}).map(([k, v]) => { const n = num(v?.[1]); return [k, [num(v?.[0], 0, n), n]]; })); s.W = Object.fromEntries(Object.entries(s.W || {}).filter(([, v]) => okDay(v?.d)).map(([k, v]) => [k, { n: num(v.n, 0, 3), d: v.d, u: num(v.u) }]));
    return s;
  }
  function take(o, ma, ps) {
    const s = clean(o?.v === 2 ? { ...blank(), ...o } : o?.v === 1 ? fromNoi(o) : fromSan(o, ma, ps)), exam = { ...s.set?.exam, ...S.set.exam };
    s.rs = S.rs; const set = S.set; S = merge(S, s); S.set = { ...set, exam: Object.fromEntries(Object.entries(exam).filter(([, d]) => okDay(d))), u: Date.now() }; save();
  }
  const old = k => { try { const o = JSON.parse(localStorage.getItem(OLD[k])), did = (localStorage.getItem(DONE) || '').split(','); return o && !did.includes(k) ? o : null; } catch { return null; } };
  const mark = k => { try { localStorage.setItem(DONE, [...new Set([...(localStorage.getItem(DONE) || '').split(',').filter(Boolean), k])].join()); } catch {} };

  const today = () => dayOf(), L = id => S.L[id] || (S.L[id] = {}), D = () => S.D[today()] ||= { x: 0 };
  function drop(n, k) { S.t0 ||= today(); const d = D(); d.x += n; if (k) d[k] = (d[k] || 0) + 1; }
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 2) S = { ...blank(), ...s }; } catch {}

  return {
    get s() { return S; }, get note() { return note; }, on: f => listeners.push(f), cloud, drop, save, merge, take, old, mark, gon,
    day: () => S.D[today()] || { x: 0 },
    stage: id => { const l = S.L[id]; return l ? (l.o ? 1 : 0) + (l.r ? 1 : 0) + (l.q >= 80 ? 1 : 0) : 0; },
    read(id) { const l = L(id), first = !l.o; l.o ||= today(); if (first) { l.d ||= addDays(today(), 1); drop(10, 'r'); } save(); return first; },
    review(id) { const l = L(id), t = today(); if (l.r === t) return false; l.n = (l.n || 0) + 1; l.r = t; l.d = addDays(t, REVIEW[Math.min(l.n - 1, 4)]); drop(5, 'r'); save(); return true; },
    answer(id, ok) {
      const t = S.T[id] || (S.T[id] = [0, 0]); t[1]++; if (ok) t[0]++;
      const w = S.W[id];
      if (!ok) S.W[id] = { n: 0, d: addDays(today(), 1), u: Date.now() };
      else if (w && w.n < 3 && w.d <= today()) S.W[id] = { n: w.n + 1, d: addDays(today(), WRONG[Math.min(w.n + 1, 2)]), u: Date.now() };
      if (ok) drop(2, 'q');
    },
    quiz(id, pct) { const l = L(id); l.q = Math.max(l.q ?? 0, pct); save(); },
    warm() { drop(3, 'k'); save(); },
    openGift() { if (S.D[today()]?.g) return false; drop(5, 'g'); save(); return true; },
    gifts: () => Object.values(S.D).filter(d => d.g).length,
    exam(e) { S.E = tidy([e, ...S.E]); drop(20 + e.c); save(); },
    wrong: due => Object.entries(S.W).filter(([, w]) => w.n < 3 && (!due || w.d <= today())).map(([id]) => id),
    due: () => Object.entries(S.L).filter(([, l]) => l.o && l.d && l.d <= today() && l.r !== today()).sort((a, b) => a[1].d < b[1].d ? -1 : 1).map(([id]) => id),
    streak() { let d = today(), n = 0; if (!S.D[d]?.x) d = addDays(d, -1); while (S.D[d]?.x) { n++; d = addDays(d, -1); } return n; },
    drops: () => Object.values(S.D).reduce((a, d) => a + d.x, 0),
    week: () => S.t0 ? Math.max(1, Math.floor(daysTo(S.t0, today()) / 7) + 1) : 1,
    set(k, v) { S.set = { ...S.set, [k]: v, u: Date.now() }; save(); },
    reset() { const { snd } = S.set; S = blank(); S.rs = Date.now(); S.set.snd = snd; S.t0 = today(); save(); },
    code: () => btoa(unescape(encodeURIComponent(JSON.stringify(S)))),
    run: { get() { try { return JSON.parse(localStorage.getItem(RUN)); } catch { return null; } }, set(r) { try { r ? localStorage.setItem(RUN, JSON.stringify(r)) : localStorage.removeItem(RUN); } catch {} } }
  };
})();
