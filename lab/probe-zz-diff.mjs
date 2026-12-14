import { astro } from 'iztro';
function probe(algorithm) {
  const a = astro.withOptions({
    type: 'solar', dateStr: '1990-03-31', timeIndex: 11, gender: 'male',
    language: 'vi-VN', config: { algorithm },
  });
  const out = {};
  for (const p of a.palaces) {
    out[p.earthlyBranch] = [
      ...p.majorStars.map(s => s.name),
      ...p.minorStars.map(s => s.name),
      ...p.adjectiveStars.map(s => s.name),
    ];
  }
  return out;
}
const zz = probe('zhongzhou');
const def = probe('default');
const zzPairs = Object.entries(zz).flatMap(([br, ns]) => ns.map(n => n + '@' + br));
const defPairs = new Set(Object.entries(def).flatMap(([br, ns]) => ns.map(n => n + '@' + br)));
const zzNames = new Set(Object.values(zz).flat());
const defNames = new Set(Object.values(def).flat());
console.log('== sao ZZ co, default KO co:');
[...zzNames].filter(n => !defNames.has(n)).forEach(n => {
  const pos = Object.entries(zz).filter(([,ns]) => ns.includes(n)).map(([b]) => b).join(',');
  console.log('  ', n, '@', pos);
});
console.log('== sao default co, ZZ KO co:');
[...defNames].filter(n => !zzNames.has(n)).forEach(n => {
  const pos = Object.entries(def).filter(([,ns]) => ns.includes(n)).map(([b]) => b).join(',');
  console.log('  ', n, '@', pos);
});
console.log('== sao ca hai co nhung VI TRI khac:');
for (const n of [...zzNames].filter(n => defNames.has(n))) {
  const posZ = Object.entries(zz).filter(([,ns]) => ns.includes(n)).map(([b]) => b).join(',');
  const posD = Object.entries(def).filter(([,ns]) => ns.includes(n)).map(([b]) => b).join(',');
  if (posZ !== posD) console.log(`   ${n}: zz=${posZ} vs def=${posD}`);
}
console.log('\n== vi tri ZZ cua cac sao can kiem chung:');
for (const n of ['Đại Hao', 'Long Đức', 'Nguyệt Đức', 'Niên Giải', 'Giải Thần', 'Thiên Trù', 'Phi Liêm', 'Phá Toái', 'Hoa Cái', 'Hàm Trì', 'Thiên Không', 'Thiên Nguyệt', 'Thiên Vu', 'Âm Sát', 'Thiên Tài', 'Thiên Thọ', 'Đài Phụ', 'Phong Cáo', 'Ân Quang', 'Thiên Quý', 'Tuần Không', 'Triệt Không', 'Kiếp Sát']) {
  const pos = Object.entries(zz).filter(([,ns]) => ns.includes(n)).map(([b]) => b).join(',');
  console.log('  ', n, ':', pos || '(VANG)');
}
