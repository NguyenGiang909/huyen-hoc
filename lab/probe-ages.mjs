import { astro } from 'iztro';
const a = astro.withOptions({
  type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
  language: 'vi-VN', config: { algorithm: 'zhongzhou' },
});
for (const p of a.palaces.slice(0, 4)) {
  console.log(p.earthlyBranch, p.name, '| ages:', JSON.stringify(p.ages), '| decadal:', JSON.stringify(p.decadal));
}
