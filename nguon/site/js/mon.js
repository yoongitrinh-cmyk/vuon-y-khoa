/* Các môn trong vườn. Mở môn mới: đặt open:1, khai báo groups, rồi thêm content/<mã môn>/ và một dòng trong tools/build.py.
   th: số câu lý thuyết trong một đề ghép; de: số đề soạn sẵn (không ghi là 4). */
const g3 = a => a.map(([id, name, pet, k]) => ({ id, name, pet, k }));
const MON = [
  { id: 'noi', name: 'Nội khoa', nha: 'Nhà Nội', host: 'Mèo Bông', open: 1, bloom: '3–5', th: 16, moc: 'stetho', src: 'giáo trình Phạm Ngọc Thạch và First Aid',
    groups: g3([['hohap', 'Hô hấp', 'Cá voi Phì Phò'], ['timmach', 'Tim mạch', 'Thỏ Tim'], ['noitiet', 'Nội tiết', 'Bướm Giáp'], ['tieuhoa', 'Tiêu hóa', 'Hamster Bụng'], ['than', 'Thận – tiết niệu', 'Vịt Lọc'], ['cxk', 'Cơ xương khớp', 'Cún Xương']]) },
  { id: 'san', name: 'Sản Phụ khoa', nha: 'Nhà Sản', host: 'Thỏ Hồng', open: 1, bloom: '3–4', th: 20, moc: 'pacifier', src: 'giáo trình Sản Phụ khoa Phạm Ngọc Thạch và các slide bài giảng',
    groups: g3([['sinhly', 'Dậy thì và mãn kinh', 'Cừu Bông Gòn', 'sheep'], ['thaiky', 'Bệnh lý thai kỳ', 'Cánh Cụt Ấp Trứng', 'penguin'], ['tienung', 'Tiền ung thư và nguyên bào nuôi', 'Cú Soi Đêm', 'owl'], ['khhgd', 'Kế hoạch hóa gia đình', 'Sóc Tính Ngày', 'squirrel']]) },
  { id: 'ngoai', name: 'Ngoại khoa', nha: 'Nhà Ngoại', host: 'Gấu Khâu Vá', open: 1, bloom: '3–5', th: 14, k: 'bear', moc: 'band', src: 'giáo trình Ngoại khoa điều trị Phạm Ngọc Thạch 2023',
    groups: g3([['nentang', 'Nền tảng ngoại khoa', 'Rùa Cẩn Thận', 'turtle'], ['chanthuong', 'Chấn thương', 'Gấu Trúc Băng Bó', 'panda'], ['congucngoai', 'Cổ – Ngực', 'Hươu Cổ Dài', 'giraffe'], ['bungcap', 'Bụng cấp', 'Heo Ôm Bụng', 'pig'], ['ruothaumon', 'Dạ dày – Ruột – Hậu môn', 'Khỉ Cuộn Ruột', 'monkey'], ['ganmat', 'Gan – Mật – Tụy', 'Hà Mã Túi Mật', 'hippo']]) },
  { id: 'nhi', name: 'Nhi khoa', nha: 'Nhà Nhi', host: 'Gà Con', open: 1, bloom: '3–5', th: 14, de: 6, k: 'chick', moc: 'balloon', src: 'giáo trình Nhi khoa Phạm Ngọc Thạch, tập 1 và 2',
    groups: g3([['ccnhi', 'Hồi sức cấp cứu', 'Shiba Cứu Hộ', 'shiba'], ['sosinh', 'Sơ sinh', 'Koala Da Kề Da', 'koala'], ['hohapnhi', 'Hô hấp', 'Voi Con Khò Khè', 'elephant'], ['timnhi', 'Tim mạch – Khớp', 'Gấu Đỏ Nhịp Tim', 'redpanda'], ['thannhi', 'Thận', 'Rái Cá Bơi Lội', 'otter'], ['noitietnhi', 'Nội tiết', 'Khủng Long Mau Lớn', 'dino'], ['huyethoc', 'Huyết học', 'Dơi Giọt Máu', 'bat'], ['nhiemtk', 'Nhiễm – Thần kinh', 'Nhím Chích Ngừa', 'hedgehog'], ['tieuhoanhi', 'Tiêu hóa', 'Bò Sữa No Bụng', 'cow'], ['dinhduong', 'Dinh dưỡng – Phát triển', 'Alpaca Ăn Dặm', 'alpaca']]) }
];
const OPEN = MON.filter(m => m.open), mon = id => MON.find(m => m.id === id), GROUPS = OPEN.flatMap(m => m.groups.map(g => Object.assign(g, { m: m.id })));
