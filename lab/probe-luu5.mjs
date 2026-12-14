import { astro } from 'iztro';
// 2030 = Canh Tuất: bảng ZZ → Khoa=Thiên Phủ; phổ thông → Khoa=Thái Âm
const mutZZ = { 庚: ['taiyangMaj', 'wuquMaj', 'tianfuMaj', 'tiantongMaj'] };
for (const [label, cfg] of [['phổ thông', {}], ['ZZ', { mutagens: mutZZ }]]) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-06-15', timeIndex: 4, gender: 'male',
    language: 'vi-VN', config: { algorithm: 'zhongzhou', ...cfg },
  });
  const h = a.horoscope('2030-06-01');
  console.log(`${label}: canh=${h.yearly.heavenlyStem} mutagen(Lộc,Quyền,Khoa,Kỵ)=`, JSON.stringify(h.yearly.mutagen));
}
