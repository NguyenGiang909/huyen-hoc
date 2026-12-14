import { astro } from 'iztro';
// Kiểm chứng iztro zhongzhou vs chuẩn Vương Đình Chi《安星法》
// Chi index: Tý=0..Hợi=11 (vi-VN)
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const m12 = n => ((n%12)+12)%12;

// ── công thức chuẩn theo khẩu quyết (chi năm idx) ──
const YANG = new Set([0,2,4,6,8,10]); // Tý Dần Thìn Ngọ Thân Tuất
const canon = {
  // #23 大耗: đối cung chi năm, dương chi +1, âm chi -1
  'Đại Hao': i => m12(i+6 + (YANG.has(i) ? 1 : -1)),
  // #24 龙德: Mùi cung khởi Tý thuận
  'Long Đức': i => m12(7+i),
  // #24 月德: Tỵ cung khởi Tý thuận
  'Nguyệt Đức': i => m12(5+i),
  // #25 年解: Tuất cung khởi Tý NGHỊCH
  'Niên Giải': i => m12(10-i),
  // #25 天德: Dậu cung khởi Tý thuận
  'Thiên Đức': i => m12(9+i),
  // #22 劫煞: tam hợp — ThânTýThìn→Tỵ, DầnNgọTuất→Hợi, HợiMãoMùi→Thân, TỵDậuSửu→Dần
  'Kiếp Sát': i => [5,2,11,8][i%4]===undefined?0:({'0':5,'1':2,'2':11,'3':8}[ ((i%4)+4)%4 ]),
  // #24 华盖: Thìn Sửu Tuất Mùi luân
  'Hoa Cái': i => [4,1,10,7][i%4],
  // #24 咸池: Dậu Ngọ Mão Tý luân
  'Hàm Trì': i => [9,6,3,0][i%4],
  // #24 破碎: Tỵ Sửu Dậu luân
  'Phá Toái': i => [5,1,9][i%3],
  // #18 天空: chi năm +1
  'Thiên Không': i => m12(i+1),
  // #24 蜚廉: TýSửuDần→ThânDậuTuất, MãoThìnTỵ→TỵNgọMùi, NgọMùiThân→DầnMãoThìn, DậuTuấtHợi→HợiTýSửu
  'Phi Liêm': i => [8,9,10, 5,6,7, 2,3,4, 11,0,1][i],
};
// fix 劫煞 mapping đơn giản hơn
canon['Kiếp Sát'] = i => {
  if ([8,0,4].includes(i)) return 5;  // Thân Tý Thìn → Tỵ
  if ([2,6,10].includes(i)) return 11; // Dần Ngọ Tuất → Hợi
  if ([11,3,7].includes(i)) return 8;  // Hợi Mão Mùi → Thân
  return 2;                            // Tỵ Dậu Sửu → Dần
};

function zzChart(y) {
  return astro.withOptions({
    type: 'solar', dateStr: `${y}-06-15`, timeIndex: 4, gender: 'male',
    language: 'vi-VN', config: { algorithm: 'zhongzhou' },
  });
}
// chi năm của năm dương — lấy từ chineseDate
function yearBranchOf(a) {
  const seg = (a.chineseDate ?? '').split(/[-–—|]/)[0]?.trim() ?? '';
  return CHI.indexOf(seg.split(/\s+/)[1] ?? '');
}
function posOf(a, name) {
  for (const p of a.palaces) {
    for (const arr of [p.majorStars, p.minorStars, p.adjectiveStars]) {
      if ((arr ?? []).some(s => s.name === name)) return CHI.indexOf(p.earthlyBranch);
    }
  }
  return -1;
}
// các năm có chi khác nhau: 1990 Ngọ(6), trừ lùi: 1984 Tý(0)… 1995 Hợi(11)
const yearFor = { 0:1984, 1:1985, 2:1986, 3:1987, 4:1988, 5:1989, 6:1990, 7:1991, 8:1992, 9:1993, 10:1994, 11:1995 };
let pass = 0, fail = 0; const fails = [];
for (const [star, fn] of Object.entries(canon)) {
  for (let i = 0; i < 12; i++) {
    const a = zzChart(yearFor[i]);
    const bi = yearBranchOf(a);
    if (bi !== i) { console.log('!! chi năm không khớp test harness', i, bi); continue; }
    const want = fn(i), got = posOf(a, star);
    if (got === want) pass++;
    else { fail++; fails.push(`${star} chi=${CHI[i]}: canon=${CHI[want]} iztro=${got<0?'(vắng)':CHI[got]}`); }
  }
}
console.log(`sao theo chi năm: PASS ${pass} / ${pass+fail}`);
fails.forEach(f => console.log('  FAIL', f));
