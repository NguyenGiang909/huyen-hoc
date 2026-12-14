import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const rows = [];
for (let y = 1984; y < 1996; y++) {
  const a = astro.withOptions({ type: 'solar', dateStr: `${y}-06-15`, timeIndex: 4, gender: 'male', language: 'vi-VN' });
  const yb = CHI[(y - 4) % 12];
  let khoc = null, hu = null;
  for (const p of a.palaces) {
    for (const s of [...(p.minorStars ?? []), ...(p.adjectiveStars ?? [])]) {
      if (s.name === 'Thiên Khốc') khoc = p.earthlyBranch;
      if (s.name === 'Thiên Hư') hu = p.earthlyBranch;
    }
  }
  rows.push(`${yb}: Khốc=${khoc} Hư=${hu}`);
}
console.log(rows.join('\n'));
