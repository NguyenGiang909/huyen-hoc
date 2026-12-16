// Kiểm chứng tứ hóa — transcription đọc lại từ ảnh phóng to tr.102
import { zzHuaBrightness } from '../packages/school-profiles/src/zz-brightness.ts';
const BR = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const EXPECT = {
  //        Tý    Sửu   Dần   Mão   Thìn  Tỵ    Ngọ   Mùi   Thân  Dậu   Tuất  Hợi
  'Lộc':  ['Bình','Miếu','Bình','Hãm','Miếu','Đắc','Bình','Miếu','Miếu','Bình','Miếu','Miếu'],
  'Quyền':['Nhàn','Miếu','Vượng','Vượng','Bình','Bình','Miếu','Vượng','Vượng','Bình','Miếu','Vượng'],
  'Khoa': ['Vượng','Vượng','Vượng','Miếu','Miếu','Nhàn','Miếu','Vượng','Miếu','Bình','Vượng','Vượng'],
  'Kỵ':   ['Vượng','Miếu','Hãm','Vượng','Nhàn','Hãm','Hãm','Vượng','Hãm','Hãm','Hãm','Hãm'],
};
let bad = 0, good = 0;
for (const [kind, row] of Object.entries(EXPECT)) {
  row.forEach((exp, i) => {
    const got = zzHuaBrightness(kind, BR[i]);
    if (got === exp) good++;
    else { bad++; console.log(`LỆCH Hóa ${kind} @ ${BR[i]}: sách=${exp} app=${got}`); }
  });
}
console.log(`tứ hóa: khớp ${good}/48 ô` + (bad ? ` — sai ${bad}` : ' — VERIFY PASS'));
