"""Đặt bản mới của trang web ra ngoài cùng của kho GitHub (index.html, css, js, data, hoa.svg, .nojekyll).
Trong kho, chạy từ thư mục nguon/:  python3 tools/build.py && python3 tools/xuat-github.py
Từ nơi khác:                        python3 tools/xuat-github.py <thư mục kho>
Trang giống hệt site/, chỉ thêm biểu tượng thẻ và lời giới thiệu trang."""
import pathlib, shutil, sys
GOC = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) == 2: dich = pathlib.Path(sys.argv[1]).resolve()
elif GOC.name == "nguon": dich = GOC.parent
else: sys.exit(__doc__)
if not (dich / ".git").exists(): sys.exit(f"{dich} không phải kho GitHub")
for f in ("index.html", "css/site.css", "js/app.js", "data/noi-bai.json"):
    if not (GOC / "site" / f).exists(): sys.exit(f"Thiếu site/{f}, hãy chạy tools/build.py trước")
for d in ("css", "js", "data"): shutil.rmtree(dich / d, ignore_errors=True)
shutil.copytree(GOC / "site", dich, dirs_exist_ok=True)
HOA = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#ff9fbf">""" + "".join(
    f'<ellipse cx="32" cy="15" rx="10" ry="13" transform="rotate({a} 32 32)"/>' for a in range(0, 360, 72)) + """</g><circle cx="32" cy="32" r="10" fill="#ffd86b"/><path d="M28 31v2M36 31v2" stroke="#4a2545" stroke-width="2.4" stroke-linecap="round"/><path d="M30 36q2 2 4 0" fill="none" stroke="#4a2545" stroke-width="1.8" stroke-linecap="round"/></svg>"""
(dich / "hoa.svg").write_text(HOA, encoding="utf8")
(dich / ".nojekyll").write_text("")
p = dich / "index.html"; t = p.read_text(encoding="utf8"); moc = '<link rel="preconnect" href="https://fonts.googleapis.com">'
assert t.count(moc) == 1
p.write_text(t.replace(moc, '<meta name="description" content="Trang tự học Nội, Ngoại, Sản, Nhi: tổng quan, 80/20, trắc nghiệm ca lâm sàng và thi thử hàng tuần.">\n<meta name="theme-color" content="#ffeef4">\n<link rel="icon" type="image/svg+xml" href="hoa.svg">\n' + moc), encoding="utf8")
print("Đã đặt trang mới vào", dich)
