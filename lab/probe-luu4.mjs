import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const STEMS = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
// chuẩn bản mệnh (ZZ = thông hành): lộc/khôi/việt theo can
const LOC   = [2,3,5,6,5,6,8,9,11,0];          // 寅卯巳午巳午申酉亥子
const KHOI  = [1,0,11,11,1,0,1,6,3,3];          // 甲戊庚牛羊… 魁: 丑子亥亥丑子丑午卯卯
const VIET  = [7,8,9,9,7,8,7,2,5,5];            // 钺: 未申酉酉未申未寅巳巳
const a = astro.withOptions({
  type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
  language: 'vi-VN', config: { algorithm: 'zhongzhou' },
});
let pass = 0, fail = 0; const fails = [];
for (let y = 2024; y <= 2033; y++) {
  const h = a.horoscope(`${y}-06-01`);
  const layer = h.yearly;
  const s = STEMS.indexOf(layer.heavenlyStem);
  const pos = {};
  (layer.stars ?? []).forEach((arr, idx) => { for (const st of arr) pos[st.name] = CHI.indexOf(a.palaces[idx]?.earthlyBranch ?? ''); });
  const checks = [
    ['Lưu Lộc', LOC[s]], ['Lưu Khôi', KHOI[s]], ['Lưu Việt', VIET[s]],
    ['Lưu Dương', (LOC[s] + 1) % 12], ['Lưu Đà', (LOC[s] + 11) % 12],
  ];
  for (const [nm, want] of checks) {
    if (pos[nm] === want) pass++;
    else { fail++; fails.push(`${y} ${layer.heavenlyStem}: ${nm} canon=${CHI[want]} iztro=${nm in pos ? CHI[pos[nm]] : '(vắng)'}`); }
  }
}
console.log(`Lưu Khôi/Việt/Lộc/Dương/Đà × 10 can: PASS ${pass}/50`);
fails.slice(0, 8).forEach(f => console.log('  FAIL', f));
