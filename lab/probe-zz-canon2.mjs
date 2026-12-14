import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
// sao theo tháng âm (idx 1..12) — chuẩn Vương Đình Chi:
const canonM = {
  // #31 天月: 一犬二蛇三在龙 四虎五羊六兔宫 七猪八羊九在虎 十马冬犬腊寅中
  'Thiên Nguyệt': m => [10,5,4,2,7,3,11,7,2,6,10,2][m-1],
  // #32 阴煞: 正Dần khởi, cách 1 cung NGHỊCH: Dần Tý Tuất Thân Ngọ Thìn chu kỳ 6
  'Âm Sát': m => [2,0,10,8,6,4,2,0,10,8,6,4][m-1],
  // #30 天巫: Tỵ Thân Dần Hợi luân theo tháng
  'Thiên Vu': m => [5,8,2,11][(m-1)%4],
  // #30 解神(月解): tháng đơn xung cung — 1,2→Thân 3,4→Tuất 5,6→Tý 7,8→Dần 9,10→Thìn 11,12→Ngọ
  'Giải Thần': m => [8,8,10,10,0,0,2,2,4,4,6,6][m-1],
  // #29 天刑: Dậu cung khởi tháng Giêng thuận
  'Thiên Hình': m => ((9 + (m-1)) % 12),
  // #29 天姚: Sửu cung khởi tháng Giêng thuận
  'Thiên Diêu': m => ((1 + (m-1)) % 12),
};
function posOf(a, name) {
  for (const p of a.palaces) {
    for (const arr of [p.majorStars, p.minorStars, p.adjectiveStars]) {
      if ((arr ?? []).some(s => s.name === name)) return CHI.indexOf(p.earthlyBranch);
    }
  }
  return -1;
}
let pass = 0, fail = 0; const fails = [];
for (const [star, fn] of Object.entries(canonM)) {
  for (let m = 1; m <= 12; m++) {
    const a = astro.withOptions({
      type: 'lunar', dateStr: `1990-${m}-15`, timeIndex: 4, gender: 'male',
      language: 'vi-VN', config: { algorithm: 'zhongzhou' }, isLeapMonth: false,
    });
    const want = fn(m), got = posOf(a, star);
    if (got === want) pass++;
    else { fail++; fails.push(`${star} tháng=${m}: canon=${CHI[want]} iztro=${got<0?'(vắng)':CHI[got]}`); }
  }
}
console.log(`sao theo tháng âm: PASS ${pass} / ${pass+fail}`);
fails.forEach(f => console.log('  FAIL', f));
