# Hướng dẫn sửa trang Vườn Y khoa

Dành cho người (hoặc đoạn chat Claude) sửa trang lần sau.

## Cập nhật trang

Mọi lệnh chạy trong thư mục `nguon/`.

1. Sửa trong `content/` (bài, câu hỏi) hoặc `site/js`, `site/css` (giao diện). `site/data/` do máy tạo, không nằm trong kho.
2. `python3 tools/build.py` phải báo 0 cảnh báo, 0 lỗi.
3. Chạy kiểm thử.
4. `python3 tools/xuat-github.py` để đặt trang mới ra ngoài cùng của kho.
5. Đưa thay đổi lên nhánh `main`. Vài phút sau trang tự đổi.

**Không đổi** các khóa lưu trên máy `vuon-y-khoa-1`, `vuon-y-khoa-run`, `vuon-y-khoa-da-nhap`, `vuon-y-khoa-mon`, `vuon-y-khoa-tieng`, và không đổi mã bài, mã câu: đổi là người học mất tiến độ.

## Trang hoạt động thế nào

- **Hôm nay:** bốn nhà nấm, việc hôm nay, hộp quà hằng ngày, tem tuần, ngày thi từng môn. Mỗi ngày trang mời vào 2 trong 4 môn, xoay vòng; môn đã đặt ngày thi thì ngày nào cũng có (hàm `luot` trong `nha.js`).
- **Nhà của môn:** lối vào bốn mục và khu vườn. Mỗi bài là một bông hoa: đọc tổng quan → mầm, ôn 80/20 → nụ, trắc nghiệm từ 80% → nở.
- **Tổng quan, 80/20, Trắc nghiệm, Thi tuần:** hàng nút đổi môn ở trên cùng, trang nhớ môn vừa xem.
- **Quốc tế:** học 5 ca (có gợi ý, tô dữ kiện, giải thích từng đáp án), thi 20 ca trong 30 phút, đổi tiếng Việt – English, hộ chiếu dán tem 80 ca, trang "Ngoài kia họ ôn thi thế nào?". Ca này không lẫn vào đề tuần và đề trộn. Câu sai vẫn vào sổ câu sai.
- **Bộ sưu tập 284 món:** 184 bạn thú theo bài học, 48 bạn thú phòng thi (đạt từ 1 sao, tuần 1–12, bốn môn), 36 họa tiết từ hộp quà hằng ngày, 16 bạn thú du lịch (cứ 5 ca quốc tế đúng được một bạn).
- **Hộp quà:** khởi động 3 câu, học hoặc ôn 1 bài, trả lời đúng 5 câu → mở một hộp mỗi ngày.
- **Trộn ca:** chọn môn, mức Bloom, số ca, luyện tập hoặc thi thử 90 giây mỗi ca.
- **Đề thi:** tuần 1–4 cố định (Nhi là tuần 1–6); các tuần sau và đề trộn thì ghép từ câu có sẵn, ưu tiên câu từng sai và câu chưa gặp. Tạm dừng hoặc rời trang thì đồng hồ dừng.
- **Tìm kiếm:** từ ngắn dưới 4 chữ chỉ khớp đầu từ; có bảng từ đồng nghĩa `SYN` và danh sách `RIENG` trong `bai.js`.
- **Làm lại câu sai:** không tính điểm cho bài học, tránh việc làm lại 1–2 câu mà bài được 3 sao. Bấm liên kết vào Trắc nghiệm thì bắt đầu lượt mới; bấm Quay lại của trình duyệt thì vẫn thấy kết quả cũ.
- **Nhắc ôn:** bài sau 1, 3, 7, 14, 30 ngày; câu sai sau 1, 3, 7 ngày.
- **Giọt nước:** đọc bài 10, ôn 5, câu đúng 2, khởi động 3, mở quà 5, nộp đề 20 cộng số câu đúng.

## Thêm bài, thêm môn

Thêm bài vào môn có sẵn: viết vào `content/<môn>/`, sửa số bài ở dòng `MON` trong `tools/build.py`, rồi sửa các con số trong `site/index.html`, `chuc-nang.js`, `dong-bo.js`.

Thêm một môn mới:
1. `site/js/mon.js`: thêm một dòng với `open: 1`, `bloom`, `th` (số câu lý thuyết mỗi đề, nay là 0), `de` (số đề cố định nếu khác 4), `src`, `groups`. Mã phần chỉ gồm chữ thường không dấu và số, không trùng phần khác.
2. `content/<môn>/*.txt` theo khuôn dưới.
3. `tools/build.py`: thêm một dòng vào `MON`; nếu khác 4 đề thì thêm vào `SO_DE`.
4. `site/js/art.js`: thêm mái nhà, hoa, thú phòng thi (`THI`, `AO`) và một khoảng `LECH` riêng để thú bài học không trùng.
5. Sửa câu nguồn ở chân trang trong `site/index.html` và thẻ `claude:search`.
6. Chạy `python3 tools/build.py`, rồi các bài kiểm thử ở phần Kiểm thử.

Mã bài: Ngoại `g1`–`g27`, Nhi `h1`–`h86`, Sản `s1`–`s27`, Nội là chữ (`copd`, `tha`…).

Khuôn một bài (xem mẫu thật trong `content/noi/`):

```
#ID mabai            (chữ thường không dấu và số, không trùng bài khác)
#GROUP maphan
#TITLE Tên bài
#PNT Nguồn trong giáo trình trường
#FA Nguồn First Aid  (không bắt buộc)
#YDS Nguồn Đại học Y Dược TP.HCM  (không bắt buộc, đi cùng "## Mới: …")
#HD Nguồn hướng dẫn mới hơn sách  (không bắt buộc, đi cùng "## Phác đồ mới: …")
== OVERVIEW
## Đề mục            (viết "## Mới: …" thì trang gắn nhãn Mới)
## Phác đồ mới: chủ đề (nguồn, năm)   (khung xanh viền đứt, nhãn "Phác đồ mới")
~~ Phác đồ mới: …    (một ý ngắn, có ghi năm; không cần #HD)
- ý chính, **từ khóa**, ==tô vàng==, _nghiêng_
- - ý con
| cột | cột |        (dòng đầu là tiêu đề bảng)
>> mẹo nhớ     !! lưu ý     ~~ so sánh hai sách
== CORE
- ý cốt lõi 80/20
== Q
?P4 CL               (ca luyện tập, Bloom 4, mã năng lực CL)
Ca lâm sàng theo khuôn bên dưới
? Câu hỏi … phù hợp nhất là gì?
+ đáp án đúng :: vì sao
- đáp án sai :: vì sao
- …
- …
! điểm mấu chốt
?E1.3 TH             (câu đề thi, Bloom 3, mã năng lực TH)
```

Mỗi bài cần đúng 5 câu `?P` và ít nhất 4 câu `?E`; cả môn đủ 200 câu `?E` thì máy tự chia thành 4 đề (Nhi 300 câu, 6 đề). Trong file, đáp án đúng luôn đứng đầu; trang tự xáo khi hiện. Câu hỏi phải kết thúc bằng `?` hoặc `:`, nếu không build báo lỗi. Đừng đổi thứ tự lựa chọn của câu đã có, vì bài thi đang dở lưu theo thứ tự gốc. Môn Sản dùng khuôn riêng trong `content/san/`.

### Khuôn ca lâm sàng theo Hội đồng Y khoa Quốc gia

Từ ngày 29/12/2026, cả 1.835 câu của bốn môn là ca lâm sàng viết theo 28 câu minh họa kèm Quyết định 91/QĐ-HĐYKQG ngày 22/12/2026. Mọi câu ở mức Bloom 3 (áp dụng), 4 (phân tích) hoặc 5 (đánh giá). Mục Quốc tế giữ khuôn đề quốc tế, không theo khuôn này.

```
?P3 TH
Trẻ nam, 6 tuần tuổi, nhập khoa Cấp cứu vì lừ đừ và co giật.      (giới, tuổi, lý do đến khám; không tên riêng)
Bệnh sử: …
Tiền sử: …
Khám: Tỉnh, tiếp xúc tốt, mạch … lần/phút, huyết áp … mmHg, nhiệt độ … độ C, nhịp thở … lần/phút, SpO2 …% (khí trời). …
Diễn tiến: …                 (nếu có)
Xét nghiệm cận lâm sàng:     (trang tự in đậm; mỗi nhóm xét nghiệm một dòng)
…
? … phù hợp nhất là gì?
```

- Sau `?P3` là mã năng lực, có thể thêm số vấn đề chuyên môn nếu khác vấn đề chính của bài: `?P4 CL 21`.
- `content/nang-luc.txt`: 12 mã năng lực, 128 vấn đề chuyên môn và bảng bài → vấn đề, dùng cho bảng thông tin hiện sau khi trả lời.
- `content/chia-de.json`: giữ thành phần các đề cố định, để sửa câu không làm câu nhảy sang đề khác.
- Câu cộng đồng hoặc hệ thống dùng dòng `Bối cảnh:` hay `Bảng số liệu:` thay cho phần khám.
- Build báo lỗi khi còn câu lý thuyết, ca quá ngắn, thiếu dòng mở hoặc mã lạ. Sinh hiệu, tiền sử thêm vào cho đủ khuôn là do Claude viết; đáp án và giải thích vẫn theo nội dung cũ.

### Cảnh báo liều ở đầu bài

`tools/build.py` tự nhận bài có số liệu (hàm `co_so`) và ghi trường `so`: 2 là có liều thuốc, 1 là chỉ có ngưỡng số, 0 là không có số nào. `canhBao` trong `bai.js` hiện ô cảnh báo ở đầu Tổng quan và 80/20: ô hồng cho liều, ô vàng nhạt cho ngưỡng số. Thêm bài mới thì không phải làm gì. Build in ra số bài mỗi loại; nếu nhận nhầm thì sửa các mẫu `LIEU`, `KHONG_LIEU`, `NGUONG`.

### Thêm ca quốc tế

Ca nằm trong `content/quoc-te/`, mỗi môn hai file (`noi-1.txt`, `noi-2.txt`, `ngoai-1.txt`…). Bài hướng dẫn nằm ở `huong-dan.md` cùng thư mục. Ca tự viết theo khuôn đề, không chép từ UWorld hay AMBOSS.

```
@ qn21 mabai 3 C       (mã ca, mã bài học liên quan, độ khó 1–5; C = câu chẩn đoán, không có C = câu xử trí)
V Đoạn bệnh án tiếng Việt, {{dữ kiện quan trọng}}
E Cùng đoạn đó bằng tiếng Anh, cùng số {{…}}
L Natri ~ Sodium | 126 mEq/L | 136-146      (số viết kiểu Mỹ, bản tiếng Việt tự đổi dấu)
Q Câu hỏi
QE Câu hỏi tiếng Anh
+ đáp án đúng ~ tiếng Anh :: vì sao
- đáp án sai ~ tiếng Anh :: vì sao           (đủ 4 dòng)
T gợi ý
X đoạn giải thích                            (nhiều dòng X, xen bảng | | được)
O mục tiêu học tập
N khác với Việt Nam                          (không bắt buộc)
R nguồn
```

Mã ca: Nội `qn<số>`, Sản `qs<số>`, Ngoại `qg<số>`, Nhi `qh<số>`. Thêm ca thì sửa số 80 trong `chuc-nang.js`. Thi 20 ca lấy ngẫu nhiên, ưu tiên ca chưa làm và ca từng sai.

## Bản đồ file

| Chỗ | Nội dung |
|---|---|
| `content/` | Bài học và câu hỏi. Chỉ sửa nội dung ở đây. |
| `content/san/ma-cau-cu.json` | Mã câu trang Sản cũ → mã mới. Giữ nguyên, không tạo lại. |
| `tools/build.py` | Kiểm tra nội dung, ghi `site/data/` và `Vuon-Y-khoa.html` |
| `site/js/mon.js` | Danh sách môn và phần |
| `site/js/ban-thu.js`, `art.js` | Thú, họa tiết, nhà nấm, hoa, hộp quà |
| `site/js/store.js` | Lưu tiến độ, đồng bộ, nhập từ trang cũ |
| `site/js/fx.js` | Âm thanh, pháo giấy, mở quà |
| `site/js/chung.js` | Menu, đồ dùng chung |
| `site/js/nha.js` | Hôm nay, nhà của môn, bộ sưu tập, tiến độ |
| `site/js/bai.js` | Danh sách bài, tìm kiếm, tổng quan, 80/20 |
| `site/js/luyen.js` | Trắc nghiệm, khởi động, trộn ca |
| `site/js/thi.js` | Bản đồ đề, phòng thi, kết quả |
| `site/js/quoc-te.js` | Mục Quốc tế, hộ chiếu, trang Ngoài kia họ ôn thi thế nào |
| `site/js/app.js` | Đường dẫn, phím tắt, tải dữ liệu |
| `site/css/site.css` | Giao diện |
| `tools/xuat-github.py` | Đặt trang mới ra ngoài cùng của kho GitHub |

Mọi file js dùng chung một không gian tên và nạp theo thứ tự trong `index.html`.

## Kiểm thử

Chạy bằng `node`, cần Playwright. Các bài độc lập, chạy cùng lúc được.

- `tools/kiem-thu/moi-trang.js 360`: mở mọi trang (879 trang mỗi cỡ; chạy mỗi cỡ một lệnh, song song; gồm từng ca quốc tế trước và sau khi trả lời), tìm lỗi mã, tràn ngang, chữ nhỏ, nút bé, chữ khó đọc.
- `tools/kiem-thu/chuc-nang.js`: 19 tình huống dùng thật.
- `tools/kiem-thu/dong-bo.js`: hai máy, mất kết nối, file không cần mạng, tải lỗi.
- `tools/kiem-thu/nhap-trang-cu.js <file Sản cũ> <thư mục site của Nội cũ>`: học trên trang cũ rồi so tiến độ mang sang.
- `tools/kiem-thu/dien-thoai.js 1/2` và `2/2`: 8 cấu hình iPhone và Android giả lập, gồm cầm ngang và phóng to chữ. Tìm bảng bị cắt, nút dưới 44px, ô nhập dưới 16px, thanh nổi che nút, bài thiếu cảnh báo liều.
- `tools/kiem-thu/safari.js 1/3`, `2/3`, `3/3`: mở trang bằng WebKit, nhân của Safari, ở khung 320, 390, 430px. Cần `apt-get install webkit2gtk-driver xvfb`.
- `tools/kiem-thu/chup-man-hinh.js`, `chup-dang-hoc.js`: chụp để xem bằng mắt.

Lần chạy cuối ngày 29/12/2026: `moi-trang` (320, 360, 390, 768, 1366), `chuc-nang`, `dong-bo`, `dien-thoai`, `safari` đều đạt. `nhap-trang-cu.js` không chạy lại lần này vì cần hai trang cũ; phần nhập tiến độ không đổi. `chup-dang-hoc.js` viết từ lúc có hai môn, chưa chạy lại. Vẫn **chưa thử trên điện thoại thật** và **chưa thử hai máy thật**: các bài trên đều là giả lập.

## Các quyết định về kiến thức và giao diện

Nguyên tắc: thi ở trường theo giáo trình PNT, phần mới ghi riêng và nói rõ khác chỗ nào. Số liệu được đối chiếu qua trích đoạn tìm kiếm, mỗi điểm từ hai nguồn trở lên.

| Vấn đề được góp ý | Kết luận | Đã làm |
|---|---|---|
| COPD: GOLD 2026 đổi nhóm E thành ≥ 1 đợt cấp | Đúng, nhưng đã có GOLD 2027 (nhóm A ưu tiên LAMA), và còn sót cách xếp độ nặng đợt cấp Rome | Bài `copd` có bảng so GOLD 2023 (PNT) với 2026, 2027 |
| Tăng huyết áp: thêm ESC 2024 | Số đúng; bài cũ không sai. Sót ACC/AHA 2025 | Bài `tha` có bảng Việt Nam, châu Âu, Mỹ |
| Metformin khi eGFR 30–45 | Đúng, bài cũ thiếu | Bài `dtd2`: không khởi trị; đang dùng thì tối đa 1.000 mg/ngày |
| Ngưỡng tiểu cầu khi sinh, mổ, tê vùng chỉ cần ghi chú | Chưa đủ: `s19` và `s18` nói lệch nhau về ngưỡng tê vùng | Thống nhất: mổ lấy thai ≥ 50.000, tê vùng ≥ 70.000, ghi thêm mốc 75–80 nghìn của trường |
| Tầm soát cổ tử cung 21 hay 25 tuổi | Cả hai đúng, tùy hướng dẫn | Ghi chú chéo ở `s2`, `s20`, thêm ACS 12/2025 và ACOG 2026 |
| Bảng xét nghiệm bị cắt trên điện thoại | Đúng | Vuốt ngang được, chữ gọn lại |
| Tìm "ra" ra kết quả lạ | Đúng | Sửa cả cách tìm từ ngắn |
| Làm lại câu sai nên giữ `lesson` | Sai: làm lại 1–2 câu sẽ thành 3 sao | Ghi tên bài, không tính sao |
| `q.s.length` có thể lỗi | Không xảy ra: mọi câu đều có `s` | Không sửa |
| Thiếu từ nặng nề trong `HEAVY` | Đúng một phần | Mở rộng danh sách, bớt pháo giấy |
| Trắc nghiệm kẹt ở kết quả cũ | Đúng | Sửa trong `app.js` |
| Hết 36 quà thì thẻ quà nói sai | Đúng | Báo "5 giọt nước" |
| Đáp án Nội luôn ở vị trí đầu | Chỉ ở file dữ liệu, trang luôn xáo | Không sửa, đổi là hỏng bài thi đang dở |
| Báo trước giải thích chỉ có tiếng Việt | Nên có | Đã thêm |

### Sửa thêm ngày 28/12/2026

| Vấn đề được góp ý | Kết luận | Đã làm |
|---|---|---|
| Enoxaparin liều cao "80 mg/ngày" nên ghi 40 mg × 2 | Đúng. Giáo trình chỉ ghi tổng liều; RCOG, ACOG ghi 40 mg mỗi 12 giờ | Sửa bảng `s19`, `s19-p1` |
| Từng DVT do estrogen có thể dùng liều chuẩn | Đúng (ACOG, Highlow 2022), nhưng giáo trình xếp liều cao | `s19`, `s19-p5` ghi cả hai, đi thi theo giáo trình. Thêm: RCOG mới thay bảng cân nặng, dưới 100 kg dùng 40 mg/ngày (chưa đọc được bản đầy đủ) |
| Pha adrenalin bằng NaCl 0,9% thay nước cất | Nên thêm, nhưng bài cũ không sai: sách Nhi PNT và Thông tư 51/2017 ghi nước cất | `h1` ghi cả hai, thêm 3–5 mL NaCl đẩy thuốc |
| Bù dịch viêm tụy cấp ở `vtc` | Đúng, bài cũ trộn hai phác đồ | Tách bảng. Sửa thêm `g27`: 5–10 mL/kg/giờ chỉ cho giờ đầu, không phải suốt 24 giờ |
| "Bốn mươi ca", "Allen này" | Đúng | Đã sửa |
| Đổi hết "dưỡng trấp" thành "dưỡng chấp" | Không cần: sách Nhi PNT viết "trấp", sách Nội tập 1 viết "chấp" | Giữ theo sách từng môn, ghi chú cả hai cách, tìm chữ nào cũng ra |

### Rà liều Ngoại, Nhi ngày 28/12/2026

Đối chiếu với văn bản của Bộ Y tế và hướng dẫn quốc tế. Đợt này chưa có sách; đợt so với từng trang sách là ngày 29/12/2026, bảng ở phần sau.

| Chỗ | Vấn đề | Đã làm |
|---|---|---|
| Ca `qh17`, bài `h4` | Liều adrenalin theo ống ghi lệch Thông tư 51/2017 | Sửa: dưới 10 kg 1/5 ống, khoảng 10 kg 1/4, khoảng 20 kg 1/3, trên 30 kg 1/2. `h4` có bảng so với cách tính 0,01 mg/kg |
| Ca `qh9`, bài `h62` | Sốc Dengue ghi 15–20 mL/kg/giờ | Sửa thành 20 mL/kg giờ đầu; ghi thêm các bậc giảm dịch của Quyết định 2760 (2023), trần paracetamol 60 mg/kg/ngày |
| `h63` | IVIG tay chân miệng | Sách 2 ngày; Quyết định 292 (2024) một liều, ghi cả hai. Đáp án `h63-p2` viết lại để đúng với cả hai |
| `h64` | Calci gluconate, NaCl 3%: hai bài trong cùng bộ sách ghi khác nhau | Calci 0,5–1 mL/kg (tối đa 20 mL), giữ NaCl 3% 3–5 mL/kg, thêm ghi chú so sánh |
| `h5`, `h64` | Midazolam mũi, má ghi khác nhau | Mũi 0,2–0,3; má 0,3–0,5 mg/kg; tối đa 10 mg |
| `h1`, `h27`, `h59` | Thiếu liều tối đa | Adrenalin 1 mg mỗi lần, sốc điện 10 J/kg, prednisolone 20–30–40 mg theo tuổi, rifampicin 600 mg |
| `h35`, `qh14` | Prednisone lúc cách ngày | Theo sách 60 mg/m²; ghi thêm KDIGO 2025: 40 mg/m², tối đa 40 mg |
| `h21` | Caffeine không ghi dạng nào | Ghi rõ caffeine citrate |
| `h57` | Truyền dịch 2–3 lít/m² thiếu đơn vị thời gian | Thêm "/ngày" |
| `h85` | 20 ng/mL đổi đơn vị sai | Sửa thành 50 nmol/L; ghi liều vitamin D của đồng thuận 2016 |
| `h49-p1` | Giải thích "liều gây chết" quá lời | Ghi 30–60 mg/kg là mức gây ngộ độc sắt |
| `g1` | Cefazolin 1 g, 2 g khi trên 80 kg | Giữ theo sách, ghi thêm liều Mỹ: 2 g, và 3 g từ 120 kg |
| `s19` | Bảng cân nặng RCOG mới | Đã đọc bản 9/2026, thêm bảng |

Các chỗ từng để ngỏ (`h41`, `h63`, `h27`) đã chốt theo sách, xem bảng so liều Nhi, Ngoại ở dưới.

### Phác đồ mới và so liều Nội với sách (28/12/2026)

Dòng chính của bài luôn theo **sách PNT**, vì đề của trường chấm theo sách. Hướng dẫn mới hơn nằm riêng trong mục hoặc ô có nhãn **Phác đồ mới**, luôn ghi nguồn và năm, và nói rõ khác sách chỗ nào. Build báo lỗi nếu thiếu năm hoặc thiếu dòng `#HD` (môn Sản: `hd:` ở đầu file). Có ở 75 bài: Nội 27, Ngoại 15, Nhi 20, Sản 13.

Đã so liều môn Nội với *Điều trị bệnh Nội khoa 2023* và *Triệu chứng & Bệnh học* tập 1, 2. Những chỗ trang từng ghi lệch sách, đã sửa:

| Bài | Trước | Sách PNT | Trang |
|---|---|---|---|
| `hen` | Prednisone 40–50 mg, 5–7 ngày cho mọi mức | Nhẹ – trung bình 3–5 ngày; nặng methylprednisolone 40 mg TM 5–7 ngày | 36, 39, 40 |
| `vpcd` | Tối thiểu 5 ngày | Thêm: Legionella, Chlamydia 2–3 tuần; suy giảm miễn dịch > 14 ngày | 59 |
| `stemi` | Thất phải: NaCl 0,9% 250–500 mL | 0,5–1 L | 168 |
| `mangtim` | Colchicine không ghi liều | 0,5–0,6 mg × 1 (< 70 kg), × 2 (≥ 70 kg) | 221 |
| `vntm` | Tụ cầu van tự nhiên 6 tuần | 4–6 tuần, có liều từng thuốc | 249 |
| `dtd2` | Insulin nền tăng 2 đơn vị mỗi 3 ngày | 2–4 đơn vị, 1–2 lần/tuần | 362 |
| `dtdcap` | Dịch 15–20 mL/kg giờ đầu; bù kali 20–40 mEq/L | 1 L trong 30–60 phút đầu, rồi 1–2 L; kali theo từng mức; HHS 1 L/giờ × 2–3 giờ | 396–403 |
| `xogan` | Rifaximin 550 mg × 2 | 400 mg × 3 | 415 |
| `xhth` | Co mạch 2–5 ngày | 3–5 ngày; terlipressin 2 mg rồi 1 mg mỗi 4 giờ | 416, 439 |
| `loetdd` | PPI 4–8 và 8–12 tuần | Tá tràng 8 tuần, dạ dày 12 tuần; phác đồ thay thế có levofloxacin + bismuth | 456, 465 |
| `tieuchay` | C. difficile 10 ngày | Vancomycin 125 mg × 4, 7–10 ngày; hoặc metronidazole 400 mg × 3 | 486 |
| `vtc` | Chưa ghi ca nặng | 20 mL/kg trong 60–90 phút rồi 250–300 mL/giờ | 451 |
| `utin` | Nitrofurantoin 5 ngày | 50–100 mg × 4, 5–7 ngày | tập 2, 234 |
| `ckd` | Bù sắt khi TSAT ≤ 30%, ferritin ≤ 500; đích Hb 10–11,5 | Ferritin < 100 kèm TSAT < 20%; đích Hb 11–12 | 557, 558 |
| `gout` | Prednisone 5–10 ngày; colchicine trong 24–36 giờ | 5 ngày; tốt nhất trong 24 giờ; dự phòng 1–2 lần/ngày | 609, 611 |
| `loangxuong` | Canxi 1.000–1.200 mg, vitamin D 800–1.000 IU | 800–1.200 mg, 400–800 IU | 616 |

Ngày 29/12/2026 đã so liều cả 86 bài Nhi và 27 bài Ngoại với *Bài giảng Nhi khoa* tập 1, 2 (PNT 2026) và *Ngoại khoa điều trị* (PNT 2023), đọc từ bản quét. 39 bài phải sửa (Nhi 36, Ngoại 3). Những chỗ trang từng ghi lệch sách:

| Bài | Trước | Sách PNT | Trang |
|---|---|---|---|
| `h12` | CPAP bắt đầu 4–6 cmH₂O | 4–5, tối đa 6–7,5 | T1, 179 |
| `h16` | Nhiễm khuẩn huyết 7–14 ngày, viêm màng não 14–21 | 10–14 ngày; 21–28 ngày; viêm phổi 7–10 | T1, 259 |
| `h22` | Đạm bắt đầu 2–3, mỡ 1–2 g/kg | Đạm 1–2, mỡ 1, tăng tới 4 g/kg | T1, 440–442 |
| `h25` | Rút lõm ngực kèm thở nhanh: nặng | WHO: viêm phổi; sách vẫn cho nhập viện | T1, 507–510 |
| `h27` | Salbutamol 4–10 nhát mỗi 20 phút | 4–6 nhát mỗi 20–30 phút, tối đa 3 lần | T1, 558 |
| `h28` | Mủ màng phổi 2–4 tuần | 4–6 tuần, tĩnh mạch ít nhất 2 tuần | T1, 575 |
| `h32` | Không di chứng van: đến 21–25 tuổi | Đến 25 tuổi; thêm liều aspirin 100 mg/kg/ngày | T1, 636–637 |
| `h33` | Furosemide 1–2 mg/kg/lần | Tĩnh mạch 0,5–1; uống 2–3 mg/kg/ngày | T1, 649 |
| `h35` | Củng cố 4–8 tuần | 8 tuần, rồi giảm dần 6 tuần | T1, 669 |
| `h37` | Đài bể thận 7–14 ngày, bàng quang 3–5 | 14 ngày; 7–10 ngày | T1, 700–701 |
| `h38` | Mất không nhận biết 300–400 mL/m² | 30–40 mL/kg/ngày (đổi đáp án câu 20 kg) | T1, 715 |
| `h40` | Duy trì từ 3 năm | MMF ít nhất 4 năm | T1, 752 |
| `h41` | Hydrocortisone cấp cứu 50–100, lâu dài 10–15 mg/m² | 100 mỗi 6–8 giờ; 20–25 chia 3 | T2, 5–6 |
| `h42` | Theo dõi mỗi 1–3 tháng | 1–2 tuần, 4 tuần, 2 tháng, 3–4 tháng theo tuổi | T2, 18 |
| `h44` | Triptorelin 3,75 mg mọi cân nặng | 1,875 / 2,5 / 3,75 mg theo mốc 20, 30 kg | T2, 43 |
| `h45` | Glucagon theo mốc 25 kg | 0,5 mg dưới 12 tuổi, 1 mg trên 12 tuổi | T2, 55 |
| `h46` | Insulin 0,05–0,1; dịch 10 mL/kg giờ đầu; kali 40 | 0,1 (giảm nửa khi dưới 5 tuổi, toan nhẹ); 8–10 mL/kg/giờ × 2 giờ; kali 20–40 | T2, 65–67 |
| `h49` | Uống sắt thêm 2–3 tháng | Thêm 1 tháng, tổng ít nhất 3 tháng | T2, 102 |
| `h51` | Hb trước truyền 9–10,5 | 9,5–10,5 | T2, 134 |
| `h52` | Yếu tố IX mỗi 12–24 giờ | Mỗi 24 giờ | T2, 151 |
| `h59` | Trên 1–3 tháng: ceftriaxone + vancomycin | Dưới 3 tháng: cefotaxime + ampicillin + gentamicin; trên 3 tháng: ceftriaxone, thêm vancomycin khi nghi phế cầu kháng | T2, 242–245 |
| `h60` | Acyclovir 10–15 mg/kg | 20 mg/kg mỗi 8 giờ mọi tuổi (có ghi chú mức quốc tế) | T2, 275 |
| `h63` | Ghi "sách: IVIG 2 ngày", nghỉ học 10–14 ngày | Sách đã theo bản 2024: một liều; nghỉ 7–10 ngày | T2, 363–369 |
| `h64` | NaCl 3% 3–5 mL/kg | 3–4 mL/kg trong 30 phút | T2, 379 |
| `h66` | Ngưng thuốc sau 2 năm hết cơn | 3–5 năm, điện não bình thường | T2, 400 |
| `h75` | Ceftriaxone 2–5 ngày | 3–5 ngày | T2, 538 |
| `h78` | Tiểu > 0,5–1 mL/kg/giờ | > 1 mL/kg/giờ | T2, 591 |
| `h79` | Áp-xe gan 4–6 tuần | 2–6 tuần | T2, 609 |
| `h84` | Tăng cân tốt > 10 g/kg/ngày | ≥ 8 g/kg/ngày | T2, 690–691 |
| `h85` | Còi xương 2.000 IU × 3 tháng | Dưới 6 tháng 1.500–2.000 IU × 3–4 tuần; trên 6 tháng 5.000 IU × 2–3 tuần (đổi đáp án câu 14 tháng tuổi) | T2, 702 |
| `g4` | Mở ngực khi ra ngay 1.500 mL | Trên 1.500 mL trong 24 giờ, hoặc 250 mL/giờ × 3 giờ | 100–101 |
| `g9` | Tầm soát từ 20 gói-năm | Từ 30 gói-năm | 234 |
| `g27` | Bảng để mức dịch mới ở dòng chính | 5–10 mL/kg/giờ; mức mới để ở ô Phác đồ mới | 597 |

Ngoài bảng còn sửa nhỏ ở `h15`, `h18`, `h23`, `h26`, `h62`, `h73`. `h18`, `h62`, `h63` bỏ nhãn "Phác đồ mới" vì sách bản 2026 đã ghi giống vậy.

Hai điều cần biết khi dò sách Nhi: số trang in lệch số trang của file quét. Tập 1: trừ 6 (tới trang 613 của file), trừ 8 (616–744), trừ 10 (từ 746). Tập 2: trừ 8 (tới 154), trừ 6 (từ 155). Sách Ngoại bản quét thiếu trang 74, 607, 608.

Sách ghi khác hướng dẫn quốc tế, trang theo sách và có ghi chú: `h37`, `h41`, `h60`, `h66`, `h85`. Riêng `h41` chưa mở được bản gốc hướng dẫn quốc tế.

Chữ quét mờ, nên mở sách giấy xem lại: liều aspirin trong viêm màng ngoài tim (tr. 221, máy đọc ra "75-ỉ00 mg × 3", trang ghi 750–1.000 mg).

Sách PNT không ghi, trang lấy từ nguồn khác: adenosine, atropine, mức J sốc điện, magnesium trong xoắn đỉnh, erythromycin trước nội soi, liều propranolol và carvedilol, desmopressin, ceftriaxone trong viêm khớp do lậu, naproxen trong gút.

Ngày 29/12/2026 đã đọc bản gốc và sửa theo: WHO viêm màng não 2025, WHO trẻ 0–59 ngày 2024, WHO viêm phổi và tiêu chảy 2024, WHO ngưỡng thiếu máu 2024, WHO phòng RSV 2025, WHO MEC bản 6, WHO băng huyết sau sinh 2025 (thư viện iris.who.int), đồng thuận châu Âu về bệnh màng trong 2025 (PMC13038240, kho mở của PMC). Chỗ từng ghi sai: viêm màng não không tìm ra vi khuẩn mà chưa hồi phục thì kéo dài kháng sinh và chọc dò lại, không phải cố định 10 ngày.

Quyết định 2818/QĐ-BYT (sàng lọc trước sinh, 9/2026) chưa đọc được bản gốc.

Mới có nguồn thứ cấp, chưa đọc toàn văn: ESC 2026 suy tim, ESC 2025 màng ngoài tim, ACC/AHA 2025 hội chứng vành cấp (ticagrelor đơn độc), ATS 2025, ERS 2025, SSC 2026, AASLD/IDSA 2025, IDSA 2025, ACG 2024 H. pylori, EULAR 2025, ATA 2025, AABB 2023, TNM 9, ASCRS 2021.

Kỳ kiểm tra năng lực trong `huong-dan.md` lấy từ văn bản gốc của Hội đồng Y khoa Quốc gia, tra ngày 28/12/2026. Lệ phí, địa chỉ điểm thi và mức điểm đạt lúc đó chưa công bố; nên tra lại từ tháng 1/2027.
