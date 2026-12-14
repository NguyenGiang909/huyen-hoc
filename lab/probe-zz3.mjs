import { astro } from 'iztro';
const a = astro.withOptions({
  type: 'solar', dateStr: '1990-03-31', timeIndex: 11, gender: 'male',
  language: 'vi-VN', config: { algorithm: 'zhongzhou' },
});
const p = a.palaces[0];
console.log('palace keys:', Object.keys(p).join(','));
