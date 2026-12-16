// Đối chiếu bảng độ sáng ZZ trong app với bảng chuẩn trích từ sách Vương Đình Chi
// 《安星法》mục 22 "諸星廟陷總表" (PDF trang 101-102).
// Ký hiệu: 1=Miếu 2=Vượng 3=Bình 4=Nhàn 5=Hãm 6=Địa(得地) 0=không ghi (/)
const CANON = {
  // ── 14 chính diệu (sách tr.101) ──
  'Tử Vi':      '311252112342',
  'Thiên Cơ':   '152213153213',
  'Thái Dương': '552122134455',
  'Vũ Khúc':    '214513213213',
  'Thiên Đồng': '254131552331',
  'Liêm Trinh': '321425311325',
  'Thiên Phủ':  '111313213512',
  'Thái Âm':    '114545533221',
  'Tham Lang':  '213615213315', // Mão = 地(6)!
  'Cự Môn':     '221133251122',
  'Thiên Tướng':'111523241543',
  'Thiên Lương':'121125125625', // Dậu = 地(6)!
  'Thất Sát':   '211523221413',
  'Phá Quân':   '125224115523',
  // ── phụ táo diệu (sách tr.101) ──
  'Thiên Khôi': '220100100002',
  'Thiên Việt': '002002021100',
  'Tả Phù':     '211513213514',
  'Hữu Bật':    '112513214513',
  'Văn Xương':  '215321532152',
  'Văn Khúc':   '113211523152',
  'Lộc Tồn':    '201201201201',
  'Thiên Mã':   '002003002003',
  // ── tứ sát không kiếp (sách tr.102) ──
  'Kình Dương': '510510310510',
  'Đà La':      '015015015015',
  'Hỏa Tinh':   '321342145513',
  'Linh Tinh':  '551122122511',
  'Địa Không':  '355351131155',
  'Địa Kiếp':   '553354131332',
};
// tứ hóa diệu — độ sáng của chính hóa theo cung (đặc thù Trung Châu, sách tr.102)
export const CANON_HUA = {
  'Hóa Lộc': '313516131131', // Tị = 地(6)
  'Hóa Quyền':'412232322122',
  'Hóa Khoa': '222114212122',
  'Hóa Kỵ':  '215245515555',
};

const ZZ_ROWS = {
  1: '311252112342', 2: '152213153213', 3: '552122134455', 4: '214513213213',
  5: '254131552331', 6: '321425311325', 7: '111313213512', 8: '114545533221',
  9: '213415213315', 10: '221133251122', 11: '111523241543', 12: '121125125425',
  13: '211523221413', 14: '125224115523', 15: '215321532152', 16: '113211523152',
  17: '211513213514', 18: '112513214513', 19: '220100100002', 20: '002002021100',
  21: '201201201201', 22: '002003002003', 23: '321342145513', 24: '551122122511',
  25: '510510310510', 26: '015015015015', 27: '355351131155', 28: '553354131332',
  29: '302302301101', 30: '003222110332', 31: '351135355115', 32: '511321231131',
  33: '313513212123', 34: '231251231251', 37: '535311152253', 38: '532153325115',
  39: '313134531433', 40: '251251152152', 41: '512152351253', 42: '123223125123',
  43: '312513322312', 45: '113312213413', 48: '003005003005', 51: '152112251251',
  52: '313113123514', 53: '050005000300', 55: '050010050030', 56: '131112134213',
  57: '030050040050', 58: '131251354112', 60: '233115413152', 62: '235435235435',
  64: '553353333552', 65: '533533553332', 77: '545351111100', 78: '535351151153',
  79: '131112134213', 82: '500300500300',
};
const NAME_TO_ID = {
  'Tử Vi': 1, 'Thiên Cơ': 2, 'Thái Dương': 3, 'Vũ Khúc': 4, 'Thiên Đồng': 5,
  'Liêm Trinh': 6, 'Thiên Phủ': 7, 'Thái Âm': 8, 'Tham Lang': 9, 'Cự Môn': 10,
  'Thiên Tướng': 11, 'Thiên Lương': 12, 'Thất Sát': 13, 'Phá Quân': 14,
  'Văn Xương': 15, 'Văn Khúc': 16, 'Tả Phù': 17, 'Hữu Bật': 18,
  'Thiên Khôi': 19, 'Thiên Việt': 20, 'Lộc Tồn': 21, 'Thiên Mã': 22,
  'Hỏa Tinh': 23, 'Linh Tinh': 24, 'Kình Dương': 25, 'Đà La': 26,
  'Địa Không': 27, 'Địa Kiếp': 28, 'Thiên Phúc': 29, 'Thiên Quan': 30,
  'Thiên Hình': 31, 'Bát Tọa': 32, 'Tam Thai': 33, 'Thiên Tài': 34,
  'Thiên Không': 37, 'Thiên Diêu': 38, 'Thiên Khốc': 39, 'Thiên Hỷ': 40,
  'Thiên Hư': 41, 'Thiên Quý': 42, 'Thiên Thọ': 43, 'Thiên Đức': 45,
  'Cô Thần': 48, 'Hồng Loan': 51, 'Ân Quang': 52, 'Phá Toái': 53,
  'Hoa Cái': 55, 'Giải Thần': 56, 'Quả Tú': 57, 'Phụng Các': 58,
  'Long Trì': 60, 'Đại Hao': 62, 'Thiên Sứ': 64, 'Thiên Thương': 65,
  'Triệt Không': 77, 'Tuần Không': 78, 'Niên Giải': 79, 'Hàm Trì': 82,
};
const BR = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const L = ['','M','V','B','N','H','Đ'];

let mismatch = 0, match = 0;
for (const [name, canon] of Object.entries(CANON)) {
  const id = NAME_TO_ID[name];
  const app = ZZ_ROWS[id];
  for (let i = 0; i < 12; i++) {
    const c = canon[i], a = app[i];
    if (c === a) { match++; continue; }
    mismatch++;
    console.log(`SAI LỆCH ${name} @ ${BR[i]}: sách=${L[+c] || canon[i]}(${c}) app=${L[+a] || a}(${a})`);
  }
}
console.log(`\nchính diệu+phụ táo+sát: khớp ${match}/${match + mismatch} ô, sai lệch ${mismatch}`);

// sao tạp diệu trong bảng app nhưng sách không hề xếp độ sáng
const canonIds = new Set(Object.keys(CANON).map(n => NAME_TO_ID[n]));
const extra = Object.entries(NAME_TO_ID).filter(([, id]) => !canonIds.has(id)).map(([n]) => n);
console.log(`\ntạp diệu đang bị gán độ sáng KHÔNG có trong sách (${extra.length} sao):`);
console.log(extra.join(', '));
