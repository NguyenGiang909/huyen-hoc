import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const m12 = n => ((n%12)+12)%12;
function posOf(a, name) {
  for (const p of a.palaces) {
    for (const arr of [p.majorStars, p.minorStars, p.adjectiveStars]) {
      if ((arr ?? []).some(s => s.name === name)) return CHI.indexOf(p.earthlyBranch);
    }
  }
  return -1;
}
// canon #35: Ân Quang = Văn Xương + (ngày âm - 1) THUẬN - 1; Thiên Quý = Văn Khúc + (ngày âm - 1) THUẬN - 1
let pass = 0, fail = 0; const fails = [];
for (const [ldate, label] of [['1990-3-5','mùng 5'], ['1990-7-12','12'], ['1990-11-28','28'], ['1991-1-1','mùng 1']]) {
  const a = astro.withOptions({
    type: 'lunar', dateStr: ldate, timeIndex: 4, gender: 'male', isLeapMonth: false,
    language: 'vi-VN', config: { algorithm: 'zhongzhou' },
  });
  const day = parseInt(ldate.split('-')[2]);
  const vx = posOf(a, 'Văn Xương'), vk = posOf(a, 'Văn Khúc');
  const aq = posOf(a, 'Ân Quang'), tq = posOf(a, 'Thiên Quý');
  const wantAQ = m12(vx + (day - 1) - 1), wantTQ = m12(vk + (day - 1) - 1);
  const okAQ = aq === wantAQ, okTQ = tq === wantTQ;
  pass += (okAQ ? 1 : 0) + (okTQ ? 1 : 0);
  fail += (okAQ ? 0 : 1) + (okTQ ? 0 : 1);
  if (!okAQ) fails.push(`${label}: Ân Quang canon=${CHI[wantAQ]} iztro=${CHI[aq]}`);
  if (!okTQ) fails.push(`${label}: Thiên Quý canon=${CHI[wantTQ]} iztro=${CHI[tq]}`);
  console.log(`${label}: Xương@${CHI[vx]} Khúc@${CHI[vk]} → ÂnQuang@${CHI[aq]}(canon ${CHI[wantAQ]}) ThiênQuý@${CHI[tq]}(canon ${CHI[wantTQ]})`);
}
console.log(`\nPASS ${pass}/${pass+fail}`);
fails.forEach(f => console.log('  FAIL', f));
