#!/usr/bin/env python3
"""Đọc content/ -> kiểm tra -> ghi site/data/*.json và Vuon-Y-khoa.html (một file, học không cần mạng).
Chạy: python3 tools/build.py
Mỗi môn có một hàm đọc. Nội, Ngoại, Nhi cùng khuôn A; Sản khuôn B."""
import re, json, sys, glob, os, random, unicodedata, base64
from collections import Counter, defaultdict
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errs, warns = [], []
rd = lambda p: unicodedata.normalize("NFC", open(p, encoding="utf-8").read())

def balanced(b, where):
    s = json.dumps(b, ensure_ascii=False)
    for k in ("**", "=="):
        if s.count(k) % 2: errs.append(f"{where}: lẻ dấu {k}: {s[:90]}")

# ================= Cảnh báo đầu bài: bài nào có liều thuốc, bài nào chỉ có ngưỡng số =================
SO = r"\d[\d.,]*(?:\s*[–-]\s*\d[\d.,]*)?\s*"
LIEU = re.compile(SO + r"(?:mg|µg|mcg|g|IU|UI|đơn vị|mEq|mmol|mL|lít|L|J)/(?:kg|m²|giờ|phút|lần|liều)"
    + "|" + SO + r"(?:mg|µg|mcg|IU|UI|đơn vị|viên|nhát|ống)(?![\w/]|\s*(?:/|protein|đạm|albumin))"
    + "|(?<![\\d.,])\\d{1,2}(?:,\\d)? g(?![\\w/])"
    + "|" + SO + r"(?:mg|µg|mcg|g|IU|UI|đơn vị|viên|nhát|ống|mL|lít)\s*(?:/ngày|×|mỗi|tiêm|uống|truyền|TM|tĩnh mạch|ngậm|một liều|liều)")
KHONG_LIEU = re.compile(r"nước tiểu|đạm niệu|protein niệu|albumin niệu|thiểu niệu|đa niệu|cầu thận|eGFR|máu mất|mất máu|dẫn lưu|Hb |hemoglobin", re.I)   # số đo của người bệnh, không phải liều
NGUONG = re.compile(r"[≥≤<>]\s*\d|(?:trên|dưới|từ|quá)\s+\d|\d\s*(?:%|mg/dL|mmol/L|g/L|g/dL|µmol/L|ng/mL|mmHg|lần/phút|mL/phút|°C)")
def co_so(L):
    """2: có liều thuốc, 1: chỉ có ngưỡng số, 0: không có số nào cần đối chiếu."""
    def chu(x):
        if isinstance(x, str): yield x.replace("**", "")
        elif isinstance(x, list):
            if x and all(isinstance(y, str) for y in x): yield " | ".join(x).replace("**", "")
            else:
                for y in x: yield from chu(y)
    T = [t for b in L["overview"] + L["core"] for t in chu(b["x"])] + [t for x in L.get("ask", []) for t in chu(x)]
    if any(not KHONG_LIEU.search(t[max(0, k.start() - 45):k.end() + 25]) for t in T for k in LIEU.finditer(t)): return 2
    return int(any(NGUONG.search(t) for t in T))

# ================= Khuôn A: content/noi (và mọi môn mới) =================
def blocks_a(lines, where):
    out = []
    for ln in lines:
        s = ln.rstrip()
        if not s.strip(): continue
        if s.startswith("## "): out.append({"t": "h", "x": s[3:].strip()})
        elif s.startswith("- - "):
            if not out or out[-1]["t"] != "ul": errs.append(f"{where}: gạch con không có cha: {s[:50]}"); continue
            out[-1]["x"].append([1, s[4:].strip()])
        elif s.startswith("- "):
            if out and out[-1]["t"] == "ul": out[-1]["x"].append([0, s[2:].strip()])
            else: out.append({"t": "ul", "x": [[0, s[2:].strip()]]})
        elif s.startswith("|"):
            cells = [c.strip() for c in s.strip().strip("|").split("|")]
            if s.startswith("| |"): cells = [c.strip() for c in s.strip()[1:-1].split("|")]
            if out and out[-1]["t"] == "tb" and len(out[-1]["x"][0]) == len(cells): out[-1]["x"].append(cells)
            else: out.append({"t": "tb", "x": [cells]})
        elif s[:2] in (">>", "!!", "~~"): out.append({"t": {">>": "tip", "!!": "warn", "~~": "cmp"}[s[:2]], "x": s[2:].strip()})
        else: errs.append(f"{where}: dòng lạ: {s[:70]}")
    for b in out:
        if b["t"] == "tb" and len(b["x"]) < 2: errs.append(f"{where}: bảng 1 dòng: {b['x'][0]}")
        balanced(b, where)
    return out

def split_q(s):
    """Tách câu hỏi cuối đề ra khỏi ca bệnh để in đậm riêng."""
    cut = [m.end() for m in re.finditer(r"(?<=[.!?:])\s+(?=[A-ZĐÀ-ỸÂÊÔƠƯĂ])", s)]
    cut = [c for c in cut if len(s) - c >= 14 and not re.search(r"\b(BS|TS|ThS|ông|bà|anh|chị|[A-ZĐ])\.\s*$", s[:c], re.I)]
    return (s[:cut[-1]].strip(), s[cut[-1]:].strip()) if cut else ("", s)

def nang_luc():
    """content/nang-luc.txt: tên năng lực, vấn đề chuyên môn theo Quyết định 91/QĐ-HĐYKQG, và vấn đề chính của từng bài."""
    nl, vd, bai, he, phan = {}, {}, {}, "", ""
    for s in rd(f"{ROOT}/content/nang-luc.txt").split("\n"):
        s = s.strip()
        if s.startswith("%% "): phan = s[3:]
        elif not s or not phan: continue
        elif s.startswith("= "): he = s[2:]
        elif phan == "năng lực": k, v = s.split(" | "); nl[k] = v
        elif phan == "vấn đề": k, v = s.split(" | "); vd[int(k)] = [he, v]
        else:
            for x in s.split(";"): k, v = x.split(); bai[k] = int(v)
    return nl, vd, bai
NL, VD, BAI_VD = nang_luc()
CHUYEN = {"noi": "Nội", "ngoai": "Ngoại", "nhi": "Nhi", "san": "Sản phụ khoa"}
NHAN = ("Bệnh sử:", "Tiền sử:", "Khám:", "Diễn tiến:", "Xét nghiệm cận lâm sàng:")
def khuon(q, nl, vd):
    """khuôn đề của Hội đồng Y khoa Quốc gia: mở đầu, Bệnh sử, Tiền sử, Khám, Xét nghiệm cận lâm sàng, rồi câu hỏi. nl: mã năng lực; vd: số vấn đề nếu khác vấn đề chính của bài."""
    q["c"] = nl
    if vd: q["v"] = int(vd)
    if nl not in NL: errs.append(f"{q['id']}: mã năng lực lạ {nl}")
    if vd and int(vd) not in VD: errs.append(f"{q['id']}: vấn đề lạ {vd}")
    ds = [x for x in q["s"].split("\n") if x]
    if q["th"]: errs.append(f"{q['id']}: câu theo khuôn Hội đồng thì bỏ chữ T")
    if len(q["s"]) < 150: errs.append(f"{q['id']}: ca quá ngắn ({len(q['s'])} chữ)")
    if ds and ds[0].startswith(NHAN): errs.append(f"{q['id']}: thiếu dòng mở đầu")

def mon_a(m, expect):
    lessons, questions = [], []
    def flush(cur, buf):
        if not cur: return
        w = cur["id"]
        for k in ("group", "title", "pnt"):
            if not cur.get(k): errs.append(f"{w}: thiếu {k}")
        L = {"id": w, "m": m, "group": cur.get("group"), "title": cur.get("title"), "src": ["Giáo trình trường: " + cur.get("pnt", "")] + (["First Aid Step 2 CK: " + re.sub(r"^Step 2 CK 11e,?\s*", "ấn bản 11, ", cur["fa"])] if cur.get("fa") else []) + (["Phần “Mới” trong bài: " + ("" if cur["yds"].startswith("sách") else "sách Y Dược TP.HCM. ") + cur["yds"]] if cur.get("yds") else []),
             "overview": blocks_a(buf["OVERVIEW"], w + "/tổng quan"), "core": blocks_a(buf["CORE"], w + "/80-20")}
        if cur.get("yds"): L["moi"] = 1
        if ("## Mới: " in "\n".join(buf["OVERVIEW"])) != bool(cur.get("yds")): errs.append(f"{w}: phần Mới phải đi cùng dòng #YDS")
        phac_do(L, cur.get("hd"))
        if not L["overview"] or not L["core"]: errs.append(f"{w}: thiếu tổng quan hoặc 80/20")
        lessons.append(L); q, n = None, Counter()
        def endq():
            if q is None: return
            ok = [o for o in q["o"] if o[2]]
            if len(q["o"]) != 4 or len(ok) != 1: errs.append(f"{q['id']}: {len(q['o'])} lựa chọn, {len(ok)} đúng")
            if any(not o[1] for o in q["o"]): errs.append(f"{q['id']}: thiếu giải thích")
            if len({o[0] for o in q["o"]}) != len(q["o"]): errs.append(f"{q['id']}: lựa chọn trùng")
            if re.search(r"^bệnh nhân (trên|này)|câu trước", q["s"].lower()): errs.append(f"{q['id']}: đề phụ thuộc câu khác")
            if not q["s"] or not q.get("k"): errs.append(f"{q['id']}: thiếu đề hoặc điểm mấu chốt")
            if q["b"] not in (3, 4, 5): errs.append(f"{q['id']}: bloom {q['b']}")
            q["o"] = sorted(([o[0], o[1]] + ([1] if o[2] else []) for o in q["o"]), key=lambda o: -len(o))
            questions.append(q)
        for s in buf["Q"]:
            s = s.strip()
            if not s: continue
            t = re.fullmatch(r"\?(P|E([1-6])\.)(\d)(T?)(?: ([A-Z]{2}))?(?: (\d+))?", s)
            if t:
                endq(); kind = "P" if t[1] == "P" else "E" + t[2]; n[kind[0]] += 1
                q = {"id": f"{w}-{kind[0].lower()}{n[kind[0]]}", "l": w, "u": kind, "b": int(t[3]), "th": 1 if t[4] else 0, "s": "", "o": []}
                if t[5]: q["nl"] = (t[5], t[6])
            elif s.startswith("? "): q["q"] = s[2:].strip()
            elif s[0] in "+-" and s[1] == " ":
                a, sep, b = s[2:].partition(" :: ")
                if not sep: errs.append(f"{q['id']}: thiếu ' :: ': {s[:60]}")
                q["o"].append([a.strip(), b.strip(), s[0] == "+"])
            elif s.startswith("! "): q["k"] = s[2:].strip()
            elif s.startswith("?"): errs.append(f"{w}: mã câu lạ {s}")
            else: q["s"] = (q["s"] + "\n" + s).strip()
        endq()
        if n["P"] != 5: errs.append(f"{w}: {n['P']} câu luyện tập")
        if n["E"] < (3 if m == "nhi" else 4): errs.append(f"{w}: mới có {n['E']} câu đề thi")
    for f in sorted(glob.glob(f"{ROOT}/content/{m}/*.txt")):
        cur, sec, buf = None, None, defaultdict(list)
        for ln in rd(f).split("\n"):
            if ln.startswith("#ID "): flush(cur, buf); cur, sec, buf = {"id": ln[4:].strip()}, None, defaultdict(list)
            elif re.match(r"#(GROUP|TITLE|PNT|FA|YDS|HD) ", ln): k, v = ln[1:].split(" ", 1); cur[k.lower()] = v.strip()
            elif ln.startswith("== ") and ln[3:].strip() in ("OVERVIEW", "CORE", "Q"): sec = ln[3:].strip()
            elif ln.strip():
                if not sec: errs.append(f"{f}: ngoài mục: {ln[:50]}")
                else: buf[sec].append(ln)
        flush(cur, buf)
    balance(lessons, questions, expect, m)
    for q in questions:
        if "q" not in q: q["s"], q["q"] = split_q(q["s"])
        if "nl" in q: khuon(q, *q.pop("nl"))
        if not q["q"].endswith(("?", ":")): errs.append(f"{q['id']}: câu hỏi phải nằm cuối đề và kết thúc bằng ? hoặc dấu hai chấm: {(q['q'] or q['s'])[-50:]}")
    return lessons, questions

SO_DE = {"nhi": 6}                              # số đề cố định của mỗi môn, không ghi thì là 4; mỗi đề 50 câu
EX = lambda m: [f"E{i + 1}" for i in range(SO_DE.get(m, 4))]
def balance(lessons, questions, expect, m):
    """Chia câu đề thi vào các đề cố định: mỗi đề 50 câu, cân lý thuyết và Bloom. Kết quả luôn như nhau nếu content không đổi.
    Môn ≤ 50 bài: đề nào cũng đủ mọi bài. Môn đông bài hơn (Nhi 86 bài, 6 đề): hai đề liền nhau (1–2, 3–4, 5–6) cộng lại đủ mọi bài."""
    ex, pool = EX(m), defaultdict(list); need = 50 * len(ex)
    co = json.load(open(f"{ROOT}/content/chia-de.json"))   # cách chia đã khoá: sửa lời câu hỏi không làm đổi đề
    if all(q["id"] in co for q in questions if q["u"] != "P"):
        for q in questions:
            if q["u"] != "P": q["u"] = f"E{co[q['id']]}"
        return
    for q in questions:
        if q["u"] != "P": pool[q["l"]].append(q)
    if len(lessons) != expect: warns.append(f"{m}: có {len(lessons)} bài, đang chờ {expect}")
    if sum(map(len, pool.values())) != need: warns.append(f"{m}: có {sum(map(len, pool.values()))} câu đề thi, cần {need} để tự chia đề"); return
    rnd = random.Random(2026); i = 0; dong = len(lessons) > 50
    slots = {}
    if not dong:
        for l in pool:
            k = len(pool[l]) - len(ex); slots[l] = ex + [ex[(i + j) % len(ex)] for j in range(k)]; i += k
    else:
        cnt = Counter()                          # mỗi cặp đề ít nhất một câu của mỗi bài, câu dư vào đề đang vơi nhất
        for l in pool:
            got = [min(ex[c:c + 2], key=lambda e: (cnt[e], e)) for c in range(0, len(ex), 2)]
            for e in got: cnt[e] += 1
            for _ in range(len(pool[l]) - len(got)):
                e = min((x for x in ex if x not in got), key=lambda e: (cnt[e], e)); got.append(e); cnt[e] += 1
            slots[l] = got
        while max(cnt[e] for e in ex) > 50:      # chuyền câu trong cùng một cặp để mỗi đề đúng 50
            hi = max(ex, key=lambda e: cnt[e]); c = ex.index(hi) // 2 * 2; other = ex[c + 1] if ex[c] == hi else ex[c]
            if cnt[other] < 50: l = next(l for l in slots if hi in slots[l] and other not in slots[l]); slots[l][slots[l].index(hi)] = other; cnt[other] += 1
            else:
                lo = min(ex, key=lambda e: cnt[e]); l = next(l for l in slots if hi in slots[l] and other in slots[l] and lo not in slots[l]); slots[l][slots[l].index(hi)] = lo; cnt[lo] += 1
            cnt[hi] -= 1
    for l in pool:
        rnd.shuffle(slots[l])
        for q, e in zip(pool[l], slots[l]): q["u"] = e
    def cost():
        c = Counter()
        for qs in pool.values():
            for q in qs: c[q["u"], q["b"]] += 1; c[q["u"], "th"] += q["th"]
        return sum((c[e, k] * len(ex) - sum(c[f, k] for f in ex)) ** 2 for e in ex for k in (3, 4, 5, "th"))
    best = cost(); ls = list(pool)
    for _ in range(6000):
        if best <= 40: break
        a, b = rnd.sample(pool[rnd.choice(ls)], 2)
        if a["u"] == b["u"]: continue
        a["u"], b["u"] = b["u"], a["u"]; c = cost()
        if c <= best: best = c
        else: a["u"], b["u"] = b["u"], a["u"]

# ================= Khuôn B: content/san =================
SAN_GROUP = {1: "sinhly", 2: "thaiky", 3: "tienung", 4: "khhgd"}
SAN_SHORT = {1: "Tuổi dậy thì", 2: "Giáo dục giới tính", 3: "Mãn kinh", 4: "Làm mẹ an toàn", 5: "Chẩn đoán tiền sản", 6: "Thai chậm tăng trưởng", 7: "Tăng huyết áp thai kỳ", 8: "Đái tháo đường thai kỳ", 9: "Bệnh tim và thai kỳ", 10: "Cường giáp và thai kỳ", 11: "Viêm ruột thừa và thai kỳ", 12: "COVID-19 và thai kỳ", 13: "Thiếu máu thai kỳ", 14: "Nhau tiền đạo", 15: "Vỡ tử cung", 16: "Nhau bong non", 17: "HIV và thai kỳ", 18: "Vô cảm sản khoa", 19: "Rối loạn đông máu thai kỳ", 20: "Tầm soát ung thư cổ tử cung", 21: "Tân sinh trong biểu mô cổ tử cung", 22: "Tăng sinh nội mạc tử cung", 23: "Thai trứng", 24: "Các biện pháp tránh thai", 25: "Chọn biện pháp tránh thai", 26: "Phá thai an toàn", 27: "Tư vấn kế hoạch hóa gia đình"}
def cells(l):
    l = l.strip(); l = l[1:] if l.startswith("|") else l; l = l[:-1] if l.endswith("|") else l
    return [c.strip() for c in l.split("|")]
def phac_do(L, hd):
    """phác đồ mới hơn sách trường: mục "## Phác đồ mới: chủ đề (nguồn, năm)" đi cùng dòng nguồn (#HD, môn Sản là hd:), hoặc một ý "~~ Phác đồ mới: …". Luôn phải ghi năm."""
    pd = [b for b in L["overview"] if b["t"] in ("h", "cmp") and b["x"].startswith("Phác đồ mới: ")]
    if pd: L["hd"] = 1
    if hd: L["src"].append("Phần “Phác đồ mới” trong bài: " + hd)
    if any(b["t"] == "h" for b in pd) != bool(hd): errs.append(f"{L['id']}: đề mục Phác đồ mới phải đi cùng dòng nguồn #HD")
    for b in pd:
        if not re.search(r"\(.*\b20(1[89]|[2-9]\d)\b.*\)$" if b["t"] == "h" else r"\b20(1[89]|[2-9]\d)\b", b["x"]): errs.append(f"{L['id']}: phác đồ mới thiếu nguồn và năm: {b['x'][:60]}")
def blocks_b(lines, w):
    out = []; i = 0
    def grab(ok, cut):
        nonlocal i; a = []
        while i < len(lines) and ok(lines[i]): a.append(cut(lines[i]).strip()); i += 1
        return a
    while i < len(lines):
        l = lines[i].rstrip()
        if not l.strip(): i += 1; continue
        if l.startswith("### "): out.append({"t": "h3", "x": l[4:].strip()}); i += 1
        elif l.startswith("## "): out.append({"t": "h", "x": l[3:].strip()}); i += 1
        elif l.startswith("- "): out.append({"t": "ul", "x": [[0, x] for x in grab(lambda s: s.startswith("- "), lambda s: s[2:])]})
        elif re.match(r"\d+\. ", l): out.append({"t": "ol", "x": grab(lambda s: re.match(r"\d+\. ", s), lambda s: re.sub(r"^\d+\. ", "", s))})
        elif l.startswith("|"):
            a = [cells(x) for x in grab(lambda s: s.startswith("|"), lambda s: s) if not (re.match(r"^\|[\s\-|:]+\|$", x) and "-" in x)]
            for r in a:
                if len(r) != len(a[0]): errs.append(f"{w}: bảng {len(r)} ô thay vì {len(a[0])}: {r}")
            out.append({"t": "tb", "x": a})
        elif l.startswith("> "): out.append({"t": "tip", "x": l[2:].strip()}); i += 1
        elif l.startswith("! "): out.append({"t": "warn", "x": l[2:].strip()}); i += 1
        else:
            if re.match(r"^[#>!\-+=?*|]", l) and not l.startswith("**"): errs.append(f"{w}: dòng lạ: {l[:80]}")
            out.append({"t": "p", "x": l.strip()}); i += 1
    for b in out: balanced(b, w)
    return out
def quiz_b(text, l, head, kind, plan=()):
    out = []
    for ch in re.split(rf"^(?={head}\s*$)", text, flags=re.M):
        ls = [x for x in ch.strip().split("\n") if x.strip()]
        if not ls: continue
        t = re.fullmatch(r"#([345])([tc]?)(?: ([A-Z]{2}))?(?: (\d+))?", ls[0].strip())
        if not t: errs.append(f"{l}: dòng đầu câu lạ: {ls[0][:60]}"); continue
        q = {"id": f"{l}-{kind}{len(out) + 1}", "l": l, "u": "P" if kind == "p" else f"E{plan[len(out)] if len(out) < len(plan) else 0}", "b": int(t[1]), "th": int(t[2] == "t"), "s": [], "q": "", "o": [], "e": ""}
        for x in ls[1:]:
            if x.startswith("? "): q["q"] = x[2:].strip()
            elif x[:2] in ("- ", "+ "): q["o"].append([x[2:].strip(), "", 1] if x[0] == "+" else [x[2:].strip()])
            elif x.startswith("= "): q["e"] = x[2:].strip()
            elif q["q"] or q["o"]: errs.append(f"{q['id']}: dòng lạc: {x[:70]}")
            else: q["s"].append(x.strip())
        q["s"] = "\n".join(q["s"])
        if t[3]: khuon(q, t[3], t[4])
        if len(q["o"]) != 4 or sum(len(o) == 3 for o in q["o"]) != 1: errs.append(f"{q['id']}: cần 4 phương án, 1 đúng")
        if not q["q"] or not q["e"]: errs.append(f"{q['id']}: thiếu câu hỏi hoặc giải thích")
        out.append(q)
    return out
def mon_san():
    lessons, questions = [], []; plan = json.load(open(f"{ROOT}/content/san/chia-de.json"))
    for f in sorted(glob.glob(f"{ROOT}/content/san/bai/*.txt")):
        head, *secs = re.split(r"^%% ", rd(f), flags=re.M); d = {k.strip(): v.strip() for k, v in (x.split(":", 1) for x in head.strip().split("\n") if ":" in x)}
        n = int(d["id"]); w = f"s{n}"; S = {}
        for x in secs: a, _, b = x.partition("\n"); S[a.strip()] = b.strip("\n").split("\n")
        for k in "learn core num trap algo ask quiz note".split():
            if k not in S: errs.append(f"{w}: thiếu %% {k}"); S[k] = []
        def pair(k, sep):
            o = []
            for x in S[k]:
                if not x.strip(): continue
                if sep not in x: errs.append(f"{w}: {k} thiếu '{sep}': {x[:70]}"); continue
                a, b = x.split(sep, 1); o.append([re.sub(r"^- ", "", a).strip(), b.strip()])
            return o
        algo = []
        for x in S["algo"]:
            if x.startswith("- "): algo[-1]["x"][1].append(x[2:].strip())
            elif x.strip(): algo.append({"t": "algo", "x": [x.strip(), []]})
        core = [{"t": "ul", "x": [[0, x[2:].strip()] for x in S["core"] if x.startswith("- ")]}]
        if S["num"]: core.append({"t": "num", "x": pair("num", "::")})
        core += algo
        if S["trap"]: core.append({"t": "trap", "x": pair("trap", " => ")})
        lessons.append({"id": w, "m": "san", "group": SAN_GROUP[int(d["part"])], "title": d["title"], "short": SAN_SHORT.get(n, d["title"]), "lead": d["lead"], "src": [d["src"]],
                        "overview": blocks_b(S["learn"], w), "ask": pair("ask", "::"), "note": [re.sub(r"^- ", "", x).strip() for x in S["note"] if x.strip()], "core": core})
        phac_do(lessons[-1], d.get("hd"))
        questions += quiz_b("\n".join(S["quiz"]), w, "#[3-5][^\n]*", "p")
        de = f"{ROOT}/content/san/de/{n:02d}.txt"
        if os.path.exists(de): questions += quiz_b(rd(de), w, "#[34][tc][^\n]*", "e", plan.get(str(n), []))
    order = list(SAN_GROUP.values()); lessons.sort(key=lambda l: (order.index(l["group"]), int(l["id"][1:])))
    return lessons, questions

def ma_cu(questions):
    """Mã câu của trang Góc học Sản cũ -> mã mới, để chuyển được tiến độ. Lập một lần rồi giữ nguyên, kể cả khi sửa lời câu hỏi."""
    f = f"{ROOT}/content/san/ma-cau-cu.json"
    if not os.path.exists(f):
        import html
        inl = lambda t: re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(t.strip(), quote=False))
        def h(s):
            v = 5381
            for i in range(0, len(b := s.encode("utf-16-le")), 2): v = (v * 33 ^ int.from_bytes(b[i:i + 2], "little")) & 0xFFFFFFFF
            o = ""
            while v: v, r = divmod(v, 36); o = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + o
            return o or "0"
        old = {q["l"][1:] + "." + h("<br>".join(map(inl, q["s"].split("\n"))) * bool(q["s"]) + inl(q["q"])): q["id"] for q in questions}
        json.dump(old, open(f, "w"), separators=(",", ":"))
    return json.load(open(f))

# ================= Ca kiểu quốc tế: content/quoc-te =================
ITA = lambda s: re.sub(r"(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)", r"_\1_", s)
def vnso(s): return re.sub(r"(?<=\d)([.,])(?=\d)", lambda k: "," if k[1] == "." else ".", s)
def haimat(s, so=False):
    """'tiếng Việt ~ English', có thể nằm trong {{…}}. Không có ~ thì hai bên như nhau, số bên tiếng Việt tự đổi dấu."""
    k = re.fullmatch(r"\{\{(.*)\}\}", s.strip()); a, _, b = (k[1] if k else s).partition(" ~ "); b = b or a; a = vnso(a).replace("mm Hg", "mmHg").replace("copies/mL", "bản sao/mL") if so else a
    return ["{{%s}}" % x.strip() if k else x.strip() for x in (a, b)]
def quoc_te(ids):
    out = []
    for f in sorted(glob.glob(f"{ROOT}/content/quoc-te/*.txt")):
        for ch in re.split(r"^(?=@ )", rd(f), flags=re.M):
            if not ch.strip(): continue
            ls = [x.strip() for x in ch.strip().split("\n") if x.strip()]; t = re.fullmatch(r"@ (q[nsgh]\d+) (\w+) ([1-5])( C)?", ls[0])
            if not t: errs.append(f"{f}: dòng đầu lạ: {ls[0][:60]}"); continue
            q = {"id": t[1], "l": t[2], "u": "QT", "lv": int(t[3]), "v": [], "ve": [], "lab": [], "o": [], "oe": [], "x": []}; w = t[1]
            if t[2] not in ids: errs.append(f"{w}: không có bài {t[2]}")
            for s in ls[1:]:
                k, _, r = s.partition(" "); r = r.strip()
                if k in "VE" and len(k) == 1: q["v" if k == "V" else "ve"].append(r)
                elif k == "L":
                    c = [x.strip() for x in r.split(" | ")]
                    if len(c) != 3: errs.append(f"{w}: dòng xét nghiệm {len(c)} ô: {r[:60]}"); continue
                    q["lab"].append(haimat(c[0]) + haimat(c[1], 1) + haimat(c[2], 1))
                elif k in ("Q", "QE", "T", "O", "N", "R"):
                    j = {"Q": "q", "QE": "qe", "T": "tip", "O": "k", "N": "vn", "R": "src"}[k]
                    if j in q: errs.append(f"{w}: thừa dòng {k}")
                    q[j] = ITA(r)
                elif k in ("+", "-"):
                    a, sep, why = r.partition(" :: "); vi, sep2, en = a.partition(" ~ ")
                    if not (sep and sep2 and why.strip() and en.strip()): errs.append(f"{w}: lựa chọn thiếu phần: {r[:60]}")
                    q["o"].append([vi.strip(), ITA(why.strip())] + ([1] if k == "+" else [])); q["oe"].append(en.strip())
                elif k == "X": q["x"].append({"t": "p", "x": ITA(r)})
                elif s.startswith("|"):
                    c = cells(s)
                    if q["x"] and q["x"][-1]["t"] == "tb":
                        if len(c) != len(q["x"][-1]["x"][0]): errs.append(f"{w}: bảng {len(c)} ô: {s[:60]}")
                        q["x"][-1]["x"].append(c)
                    else: q["x"].append({"t": "tb", "x": [c]})
                else: errs.append(f"{w}: dòng lạ: {s[:70]}")
            for j in ("v", "ve", "q", "qe", "tip", "k", "src", "x"):
                if not q.get(j): errs.append(f"{w}: thiếu {j}")
            if len(q["v"]) != len(q["ve"]): errs.append(f"{w}: đề tiếng Việt {len(q['v'])} đoạn, tiếng Anh {len(q['ve'])} đoạn")
            if len(q["o"]) != 5 or sum(len(o) == 3 for o in q["o"]) != 1: errs.append(f"{w}: cần 5 lựa chọn, 1 đúng")
            if len({o[0] for o in q["o"]}) != 5: errs.append(f"{w}: lựa chọn trùng")
            s = json.dumps(q, ensure_ascii=False)
            if s.count("{{") != s.count("}}") or "{{" not in s: errs.append(f"{w}: dấu {{{{ }}}} lẻ hoặc chưa đánh dấu dữ kiện")
            nk = [sum(p.count("{{") for p in q[j]) for j in ("v", "ve")]
            if nk[0] != nk[1]: errs.append(f"{w}: dữ kiện quan trọng: tiếng Việt {nk[0]}, tiếng Anh {nk[1]}")
            if " ~ " in s: errs.append(f"{w}: còn sót dấu ~")
            y = re.search(r"(\d+) (?:(giờ|ngày|tuần|tháng) )?tuổi", q["v"][0]); e = re.search(r"(\d+)-(hour|day|week|month|year)-old", q["ve"][0])
            DV = {None: "year", "giờ": "hour", "ngày": "day", "tuần": "week", "tháng": "month"}
            if not y or not e or (y[1], DV[y[2]]) != (e[1], e[2]): errs.append(f"{w}: tuổi hai bản khác nhau")
            balanced(q, w); q["dx"] = 1 if t[4] else 0
            out.append(q)
    pos = Counter("ABCDE"[next(i for i, o in enumerate(q["o"]) if len(o) == 3)] for q in out if len(q["o"]) == 5)
    dai = sum(max(range(5), key=lambda i: len(q["o"][i][0])) == next(i for i, o in enumerate(q["o"]) if len(o) == 3) for q in out if len(q["o"]) == 5)
    print(f"ca quốc tế: {len(out)} ({dict(Counter(q['id'][1] for q in out))}), độ khó {dict(sorted(Counter(q['lv'] for q in out).items()))}, vị trí đúng {dict(sorted(pos.items()))}, đáp án đúng dài nhất {dai}, chẩn đoán {sum(q['dx'] for q in out)}")
    return out

def huong_dan():
    """content/quoc-te/huong-dan.md: khuôn B, thêm '%% tên' chèn hình có sẵn trong quoc-te.js và '@ tên :: đường dẫn' cho nguồn."""
    out, buf = [], []
    def xa(): out.extend(blocks_b(buf, "hướng dẫn")); buf.clear()
    for s in rd(f"{ROOT}/content/quoc-te/huong-dan.md").split("\n"):
        if s.startswith("%% "): xa(); out.append({"t": s[3:].strip(), "x": []})
        elif s.startswith("@ "): out[-1]["x"].append([x.strip() for x in s[2:].split(" :: ")])
        else: buf.append(s)
    xa(); return out

# ================= Dựng =================
MON = {"noi": lambda: mon_a("noi", 44), "ngoai": lambda: mon_a("ngoai", 27), "san": mon_san, "nhi": lambda: mon_a("nhi", 86)}
out = f"{ROOT}/site/data"; os.makedirs(out, exist_ok=True); allL, allQ, files = [], [], {}
def dump(name, arr):
    s = "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in arr) + "\n]\n"
    open(f"{out}/{name}", "w", encoding="utf-8").write(s); files["data/" + name] = s
for m, load in MON.items():
    L, Q = load(); allL += L; allQ += Q
    for l in L: l["so"] = co_so(l); l["vd"] = BAI_VD.get(l["id"]) or errs.append(f"{l['id']}: chưa có vấn đề chuyên môn trong nang-luc.txt")
    print(f"{m}: {len(L)} bài {dict(Counter(l['group'] for l in L))}; {sum(q['u'] == 'P' for q in Q)} ca luyện, {sum(q['u'] != 'P' for q in Q)} câu đề thi")
    print(f"   cảnh báo đầu bài: {sum(l['so'] == 2 for l in L)} bài có liều thuốc, {sum(l['so'] == 1 for l in L)} bài có ngưỡng số, không cần: {[l['id'] for l in L if not l['so']]}")
    phu = {}
    for e in EX(m):
        qs = [q for q in Q if q["u"] == e]; n = len({q["l"] for q in qs})
        print(f"   đề {e[1]}: {len(qs)} câu, {sum(q['th'] for q in qs)} lý thuyết, {n} bài, Bloom {dict(sorted(Counter(q['b'] for q in qs).items()))}")
        if len(qs) != 50: errs.append(f"{m} đề {e[1]}: {len(qs)} câu, cần 50")
        phu[e] = {q["l"] for q in qs}
        if len(L) <= 50 and n != len(L): errs.append(f"{m} đề {e[1]}: có {n}/{len(L)} bài")
    if len(L) > 50:
        for c in range(1, len(phu), 2):
            if len(phu[f"E{c}"] | phu[f"E{c + 1}"]) != len(L): errs.append(f"{m} đề {c} và {c + 1} cộng lại thiếu bài")
    dump(f"{m}-bai.json", L); dump(f"{m}-cau.json", Q)
    if m == "san": s = json.dumps(ma_cu(Q), separators=(",", ":")); open(f"{out}/san-ma-cu.json", "w").write(s); files["data/san-ma-cu.json"] = s
QT = quoc_te({l["id"] for l in allL}); s = json.dumps({"q": QT, "doc": huong_dan(), "nl": NL, "vd": VD}, ensure_ascii=False, separators=(",", ":")); open(f"{out}/quoc-te.json", "w", encoding="utf-8").write(s); files["data/quoc-te.json"] = s
errs += [f"trùng mã {k}" for k, v in (Counter(l["id"] for l in allL) + Counter(q["id"] for q in allQ + QT)).items() if v > 1]
errs += [f"trùng đề: {k}" for k, v in Counter(re.sub(r"\W+", "", (q["s"] + q["q"]).lower())[:120] for q in allQ).items() if v > 1]
if "-q" in sys.argv: print(*sorted({q["q"] for q in allQ}, key=len)[:40], sep="\n")
print("CẢNH BÁO", len(warns), *warns[:20], sep="\n  "); print("LỖI", len(errs), *errs[:60], sep="\n  ")
if errs: sys.exit(1)

# một file: gói mọi thứ vào HTML
page = f"{ROOT}/site/index.html"
if os.path.exists(page):
    h = rd(page); ff = "".join(f"@font-face{{font-family:'{f['family']}';font-style:{f['style']};font-weight:{f['weight']};font-display:swap;unicode-range:{f['range']};src:url(data:font/woff2;base64,{base64.b64encode(open(ROOT + '/fonts/' + f['file'], 'rb').read()).decode()}) format('woff2')}}\n" for f in json.load(open(f"{ROOT}/fonts/fonts.json")))
    h = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", h); h = re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>', lambda _: f"<style>{ff}</style>", h)
    h = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', lambda k: f"<style>{rd(ROOT + '/site/' + k[1])}</style>", h)
    js = "".join(f'<script type="application/json" data-file="{k}">{v.replace("<", chr(92) + "u003c")}</script>\n' for k, v in files.items())
    def inline(k):
        s = rd(ROOT + "/site/" + k[1]); assert "</script" not in s and "<!--" not in s, k[1]; return f"<script>{s}</script>"
    h = h.replace("<!-- du-lieu -->", js); h = re.sub(r'<script src="(js/[^"]+)"></script>', inline, h)
    open(f"{ROOT}/Vuon-Y-khoa.html", "w", encoding="utf-8").write(h); print("Vuon-Y-khoa.html", len(h.encode()) // 1024, "KB")
