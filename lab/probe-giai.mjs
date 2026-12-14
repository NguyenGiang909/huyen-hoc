// So sánh 3 sao "Giải": Niên Giải (ZZ 年解) vs Giải Thần VN vs Thiên Giải VN
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const m12 = n => ((n%12)+12)%12;

// 1) ZZ 年解: Tuất khởi Tý đếm NGHỊCH theo chi năm → pos = 10 - idx
const nienGiai = i => m12(10 - i);
// 2) Giải Thần VN (phongthuythanhhoa/aihuyenhoc): Tuất khởi Tý đếm nghịch — bảng:
const giaiThanVN = [10,9,8,7,6,5,4,3,2,1,0,11]; // TýTuất SửuDậu DầnThân MãoMùi ThìnNgọ TỵTỵ NgọThìn MùiMão ThânDần DậuSửu TuấtTý HợiHợi
// 3) Phượng Các #27: Tuất khởi Tý nghịch — theo khẩu quyết Vương Đình Chi "凤阁戌宫逆起子"
const phuongCac = i => m12(10 - i);

console.log('chi | NiênGiảiZZ | GiảiThầnVN | PhượngCác | khớp?');
let all = true;
for (let i = 0; i < 12; i++) {
  const a = nienGiai(i), b = giaiThanVN[i], c = phuongCac(i);
  const same = a === b && b === c;
  if (!same) all = false;
  console.log(`${CHI[i]} | ${CHI[a]} | ${CHI[b]} | ${CHI[c]} | ${same ? 'TRÙNG' : 'KHÁC'}`);
}
console.log('\n=> 3 sao trùng nhau 12/12:', all);

// 4) Thiên Giải VN: tháng Giêng ở Thân đếm THUẬN theo tháng — so với 月解 (Giải Thần TQ)
console.log('\ntháng | ThiênGiảiVN | 月解TQ(GiảiThần iztro) | khác nhau?');
const thienGiai = mth => m12(8 + (mth - 1));        // Thân=8, thuận
const nguyetGiai = mth => [8,8,10,10,0,0,2,2,4,4,6,6][mth-1]; // tháng đơn xung cung
for (let mth = 1; mth <= 12; mth++) {
  console.log(`${mth} | ${CHI[thienGiai(mth)]} | ${CHI[nguyetGiai(mth)]} | ${thienGiai(mth) === nguyetGiai(mth) ? 'trùng' : 'KHÁC'}`);
}
