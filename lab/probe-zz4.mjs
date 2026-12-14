import { astro } from 'iztro';
for (const algo of ['zhongzhou', 'default']) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-03-31', timeIndex: 11, gender: 'male',
    language: 'vi-VN', config: { algorithm: algo },
  });
  console.log(`== ${algo}:`);
  const seq = {};
  for (const k of ['changsheng12','boshi12','jiangqian12','suiqian12']) {
    const names = a.palaces.map(p => p[k]).filter(Boolean);
    seq[k] = names;
  }
  // ts12 theo thứ tự cung từ Tý: in để so sánh
  const order = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  for (const k of ['boshi12','jiangqian12','suiqian12','changsheng12']) {
    console.log(' ', k + ':', a.palaces.map(p => `${p.earthlyBranch}=${p[k]}`).slice(0,12).join(' '));
  }
}
