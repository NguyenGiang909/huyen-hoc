import { astro } from 'iztro';
const vals = new Set();
for (let m = 1; m <= 12; m++) for (const t of [0, 4, 8]) {
  const c = astro.withOptions({ type: 'solar', dateStr: '199' + (m % 3) + '-' + String(m).padStart(2, '0') + '-15', timeIndex: t, gender: 'male', language: 'vi-VN' });
  for (const p of c.palaces) for (const s of [...(p.majorStars ?? []), ...(p.minorStars ?? [])]) if (s.brightness) vals.add(s.brightness);
}
console.log([...vals].join(', '));
