// Kiểm chứng bảng Nam phái — canon nhập bằng MẢNG tường minh (tránh lỗi gõ chuỗi)
// Nguồn canon: aihuyenhoc.com — "theo bảng phổ biến trong sách Thái Thứ Lang"
import { vnBrightness, vnHuaBrightness } from '../packages/school-profiles/src/vn-brightness.ts';
const BR = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const L = { M: 'Miếu', V: 'Vượng', 'Đ': 'Đắc', B: 'Bình', H: 'Hãm' };
const D = 'Đ'; // alias gõ tắt
const CANON = {
  'Tử Vi':      ['B',D,'M','B','V','M','M',D,'M','B','V','B'],
  'Thiên Cơ':   [D,D,'H','M','M','V',D,D,'V','M','M','H'],
  'Thái Dương': ['H',D,'V','V','V','M','M',D,'H','H','H','H'],
  'Vũ Khúc':    ['V','M','V',D,'M','H','V','M','V',D,'M','H'],
  'Thiên Đồng': ['V','H','M',D,'H',D,'H','H','M','H','H',D],
  'Liêm Trinh': ['V',D,'V','H','M','H','V',D,'V','H','M','H'],
  'Thiên Phủ':  ['M','B','M','B','V',D,'M',D,'M','B','V',D],
  'Thái Âm':    ['V',D,'H','H','H','H','H',D,'V','M','M','M'],
  'Tham Lang':  ['H','M',D,'H','V','H','H','M',D,'H','V','H'],
  'Cự Môn':     ['V','H','V','M','H','H','V','H',D,'M','H',D],
  'Thiên Tướng':['V',D,'M','H','V',D,'V',D,'M','H','V',D],
  'Thiên Lương':['V',D,'V','V','M','H','M',D,'V','H','M','H'],
  'Thất Sát':   ['M',D,'M','H','H','V','M',D,'M','H','H','V'],
  'Phá Quân':   ['M','V','H','H',D,'H','M','V','H','H',D,'H'],
};
let bad = 0, good = 0;
for (const [name, canon] of Object.entries(CANON)) {
  canon.forEach((c, i) => {
    const exp = L[c];
    const got = vnBrightness(name, BR[i]);
    if (got === exp) good++;
    else { bad++; console.log(`LỆCH ${name}@${BR[i]}: sách=${exp} app=${got}`); }
  });
}
console.log(`14 chính tinh vs Thái Thứ Lang: khớp ${good}/168 ô` + (bad ? ` — sai ${bad}` : ' — VERIFY PASS'));
