// Mô phỏng đúng pipeline app: iztro zhongzhou + applyZhongzhou patch
// đếm sao được gán độ sáng trên lá số thực
import { astro } from 'iztro';
import { zzBrightness } from '../packages/school-profiles/src/zz-brightness.ts';

const chart = astro.bySolar('1990-05-15', 8, 'male', false, 'vi-VN', { algorithm: 'zhongzhou' });
let marked = [], stripped = 0;
for (const p of chart.palaces) {
  for (const grp of ['majorStars', 'minorStars', 'adjectiveStars']) {
    for (const st of p[grp] ?? []) {
      const z = zzBrightness(st.name, p.earthlyBranch);
      const final = z !== null ? z : st.brightness; // logic patch của app
      if (z !== null && z === '' && st.brightness) stripped++;
      if (final) marked.push(`${st.name}@${p.earthlyBranch}:${final}${z === null ? '(iztro)' : ''}`);
    }
  }
}
console.log('số sao có ký hiệu độ sáng sau patch:', marked.length);
console.log(marked.join('  '));
