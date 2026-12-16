// Kiểm chứng bảng zz-brightness.ts MỚI khớp sách — đọc trực tiếp file TS
import { readFileSync } from 'fs';
const src = readFileSync('packages/school-profiles/src/zz-brightness.ts', 'utf8');
const rowsBlock = src.match(/const ZZ_ROWS[^=]*= \{([\s\S]*?)\};/)[1];
const ZZ_ROWS = {};
for (const m of rowsBlock.matchAll(/(\d+): '(\d+)'/g)) ZZ_ROWS[+m[1]] = m[2];
const mapBlock = src.match(/const NAME_TO_ID[^=]*= \{([\s\S]*?)\};/)[1];
const NAME_TO_ID = {};
for (const m of mapBlock.matchAll(/'([^']+)': (\d+)/g)) NAME_TO_ID[m[1]] = +m[2];

const CANON = {
  'Tử Vi':'311252112342','Thiên Cơ':'152213153213','Thái Dương':'552122134455','Vũ Khúc':'214513213213',
  'Thiên Đồng':'254131552331','Liêm Trinh':'321425311325','Thiên Phủ':'111313213512','Thái Âm':'114545533221',
  'Tham Lang':'213615213315','Cự Môn':'221133251122','Thiên Tướng':'111523241543','Thiên Lương':'121125125625',
  'Thất Sát':'211523221413','Phá Quân':'125224115523',
  'Thiên Khôi':'220100100002','Thiên Việt':'002002021100','Tả Phù':'211513213514','Hữu Bật':'112513214513',
  'Văn Xương':'215321532152','Văn Khúc':'113211523152','Lộc Tồn':'201201201201','Thiên Mã':'002003002003',
  'Kình Dương':'510510310510','Đà La':'015015015015','Hỏa Tinh':'321342145513','Linh Tinh':'551122122511',
  'Địa Không':'355351131155','Địa Kiếp':'553354131332',
};
const BR = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
let bad = 0, good = 0;
for (const [name, canon] of Object.entries(CANON)) {
  const app = ZZ_ROWS[NAME_TO_ID[name]];
  if (!app) { console.log('THIẾU sao trong bảng:', name); bad += 12; continue; }
  for (let i = 0; i < 12; i++) {
    if (canon[i] === app[i]) good++;
    else { bad++; console.log(`LỆCH ${name}@${BR[i]}: sách=${canon[i]} app=${app[i]}`); }
  }
}
console.log(`khớp ${good}/${good+bad} ô`);
const nRows = Object.keys(ZZ_ROWS).length;
const nMap = Object.keys(NAME_TO_ID).length;
console.log(`bảng còn ${nRows} sao (chuẩn 28) — name map ${nMap}`);
if (bad === 0 && nRows === 28 && nMap === 28) console.log('VERIFY PASS');
else console.log('VERIFY FAIL');
