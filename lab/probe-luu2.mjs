import { astro } from 'iztro';
const a = astro.withOptions({
  type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
  language: 'vi-VN', config: { algorithm: 'zhongzhou' },
});
const h = a.horoscope('2024-06-01');
// stars[] index khớp với palaces[] index — map qua earthlyBranch thật
for (const [label, layer] of [['decadal', h.decadal], ['yearly', h.yearly]]) {
  const inv = [];
  (layer.stars ?? []).forEach((arr, idx) => {
    const br = a.palaces[idx]?.earthlyBranch ?? `#${idx}`;
    for (const s of arr) inv.push(`${s.name}@${br}`);
  });
  console.log(`${label} [${layer.heavenlyStem}${layer.earthlyBranch}]:`, inv.join(' '));
}
