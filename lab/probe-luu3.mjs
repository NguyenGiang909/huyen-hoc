import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
// bảng chuẩn ZZ (Vương Đình Chi): stem idx 0=Giáp..9=Quý → chi idx (Tý=0)
const ZZ_XUONG = [5,6,8,9,8,9,11,0,2,3];   // 巳午申酉申酉亥子寅卯
const ZZ_KHUC  = [9,8,6,5,6,5,3,2,0,11];   // 酉申午巳午巳卯寅子亥
const STEMS = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
const a = astro.withOptions({
  type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
  language: 'vi-VN', config: { algorithm: 'zhongzhou' },
});
let pass = 0, fail = 0; const fails = [];
for (let y = 2024; y <= 2033; y++) {
  const h = a.horoscope(`${y}-06-01`);
  const layer = h.yearly;
  const stemIdx = STEMS.indexOf(layer.heavenlyStem);
  const want = (y - 4) % 10; // can của năm dương
  if (stemIdx !== want) { console.log('harness: can lệch', y, layer.heavenlyStem, want); continue; }
  const pos = {};
  (layer.stars ?? []).forEach((arr, idx) => {
    for (const s of arr) pos[s.name] = a.palaces[idx]?.earthlyBranch;
  });
  for (const [nm, tbl] of [['Lưu Xương', ZZ_XUONG], ['Lưu Khúc', ZZ_KHUC]]) {
    const got = CHI.indexOf(pos[nm] ?? '');
    if (got === tbl[stemIdx]) pass++;
    else { fail++; fails.push(`${y} ${layer.heavenlyStem}: ${nm} canon=${CHI[tbl[stemIdx]]} iztro=${pos[nm] ?? '(vắng)'}`); }
  }
  // kiểm luôn khôi việt lộc dương đà theo quy tắc bản mệnh
}
console.log(`Lưu Xương/Khúc theo bảng ZZ × 10 can: PASS ${pass}/20`);
fails.forEach(f => console.log('  FAIL', f));
