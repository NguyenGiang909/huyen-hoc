import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const STEM = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
// Triệt Không chuẩn #16: GiápKỷ→ThânDậu, ẤtCanh→NgọMùi, BínhTân→ThìnTỵ, ĐinhNhâm→DầnMão, MậuQuý→TýSửu
// chính không = cung cùng âm-dương với can năm (can dương→cung dương chính)
const PAIRS = { 0:[8,9], 1:[6,7], 2:[4,5], 3:[2,3], 4:[0,1] }; // stem%5 → cặp cung
const YANG_B = new Set([0,2,4,6,8,10]);
function canonJiekong(stemIdx) {
  const pair = PAIRS[stemIdx % 5];
  const yang = stemIdx % 2 === 0;
  return pair.find(b => YANG_B.has(b) === yang);
}
// Thiên Trù chuẩn #15: GiápTỵ ẤtNgọ BínhTý ĐinhTỵ MậuNgọ KỷThân CanhDần TânNgọ NhâmDậu QuýHợi
const THIEN_TRU = [5,6,0,5,6,8,2,6,9,11];
// năm theo can: Giáp=1984(+10y)… mỗi stem: 1984+idx (năm 4,5,6.. chi gì cũng được)
function posOf(a, name) {
  for (const p of a.palaces) {
    for (const arr of [p.majorStars, p.minorStars, p.adjectiveStars]) {
      if ((arr ?? []).some(s => s.name === name)) return CHI.indexOf(p.earthlyBranch);
    }
  }
  return -1;
}
let pass = 0, fail = 0; const fails = [];
for (let s = 0; s < 10; s++) {
  const a = astro.withOptions({
    type: 'solar', dateStr: `${1984+s}-06-15`, timeIndex: 4, gender: 'male',
    language: 'vi-VN', config: { algorithm: 'zhongzhou' },
  });
  // xác nhận can năm
  const seg = (a.chineseDate ?? '').split(/[-–—|]/)[0]?.trim() ?? '';
  const gotStem = STEM.indexOf(seg.split(/\s+/)[0] ?? '');
  if (gotStem !== s) { console.log(`harness lệch can ${s} vs ${gotStem}`); continue; }
  const wantJ = canonJiekong(s), gotJ = posOf(a, 'Triệt Không');
  if (gotJ === wantJ) pass++; else { fail++; fails.push(`Triệt Không can=${STEM[s]}: canon=${CHI[wantJ]} iztro=${gotJ<0?'(vắng)':CHI[gotJ]}`); }
  const wantT = THIEN_TRU[s], gotT = posOf(a, 'Thiên Trù');
  if (gotT === wantT) pass++; else { fail++; fails.push(`Thiên Trù can=${STEM[s]}: canon=${CHI[wantT]} iztro=${gotT<0?'(vắng)':CHI[gotT]}`); }
}
console.log(`Triệt Không + Thiên Trù theo can: PASS ${pass} / ${pass+fail}`);
fails.forEach(f => console.log('  FAIL', f));
// mệnh chủ theo chi năm + thương sứ hoán đổi
console.log('\n-- mệnh chủ/thân chủ/thương sứ (zz vs default), nam 1990 (Canh Ngọ, dương nam):');
for (const algo of ['zhongzhou','default']) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
    language: 'vi-VN', config: { algorithm: algo },
  });
  console.log(`  ${algo}: mệnh chủ=${a.soul} thân chủ=${a.body} | Thiên Sứ@${['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'][posOf(a,'Thiên Sứ')]} Thiên Thương@${['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'][posOf(a,'Thiên Thương')]}`);
}
