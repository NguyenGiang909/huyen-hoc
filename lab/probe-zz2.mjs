import { astro } from 'iztro';
function full(algorithm) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-03-31', timeIndex: 11, gender: 'male',
    language: 'vi-VN', config: { algorithm },
  });
  const rows = [];
  for (const p of a.palaces) {
    for (const s of p.majorStars) rows.push(['major', s.name, p.earthlyBranch]);
    for (const s of p.minorStars) rows.push(['minor', s.name, p.earthlyBranch]);
    for (const s of p.adjectiveStars) rows.push(['adj', s.name, p.earthlyBranch]);
  }
  return rows;
}
const zz = full('zhongzhou');
const def = full('default');
// year-branch 天德 presence?
for (const [label, rows] of [['ZZ', zz], ['DEF', def]]) {
  console.log(`-- ${label}: Thiên Đức / Nguyệt Đức / Thiên Hỷ / Hồng Loan adj+minor:`);
  rows.filter(([,n]) => ['Thiên Đức','Nguyệt Đức'].includes(n)).forEach(r => console.log('  ', r.join(' ')));
  // vòng thái tuế 12 (ts12) names: adjective stars usually include them — list all adj names unique
  const adj = [...new Set(rows.filter(([t]) => t === 'adj').map(([,n]) => n))];
  console.log(`   adj(${adj.length}):`, adj.join(' | '));
}
