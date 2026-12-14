import { astro } from 'iztro';
const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
// chart 1990-06-15 giờ Thìn nam, xem vận năm 2024 (Giáp Thìn) và 2025 (Ất Tỵ)
for (const algo of ['zhongzhou','default']) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
    language: 'vi-VN', config: { algorithm: algo },
  });
  for (const year of [2024, 2025]) {
    const h = a.horoscope(`${year}-06-01`);
    console.log(`== ${algo} năm ${year}:`);
    for (const [label, layer] of [['decadal', h.decadal], ['yearly', h.yearly]]) {
      if (!layer) { console.log(`  ${label}: null`); continue; }
      const inv = [];
      (layer.stars ?? []).forEach((arr, idx) => {
        for (const s of arr) inv.push(`${s.name}@${CHI[idx] ?? idx}${s.type ? '(' + s.type + ')' : ''}`);
      });
      console.log(`  ${label} [${layer.heavenlyStem}${layer.earthlyBranch}]:`, inv.join(' ') || '(trống)');
      console.log(`  ${label} mutagen:`, JSON.stringify(layer.mutagen));
    }
  }
}
