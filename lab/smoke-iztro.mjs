// Smoke test: iztro — tử vi đẩu số, đa ngôn ngữ + cấu hình tứ hóa theo phái
import { astro } from 'iztro';

// 1. Bản mệnh nam phái chuẩn, output tiếng Việt
const a = astro.bySolar('1990-05-15', 8, 'male', false, 'vi-VN');
console.log('=== iztro vi-VN ===');
console.log('Âm lịch:', a.lunarDate, '| Tứ trụ:', a.chineseDate);
console.log('Mệnh cung:', a.earthlyBranchOfSoulPalace, '| Cục:', a.fiveElementsClass);
console.log('Chủ mệnh:', a.soul, '| Chủ thân:', a.body);
const soul = a.solarDate ? a.palaces.find(p => p.isBodyPalace === false && p.earthlyBranch === a.earthlyBranchOfSoulPalace) : null;
const menh = a.palaces.find(p => p.name === a.soulPalace?.name || p.earthlyBranch === a.earthlyBranchOfSoulPalace);
if (menh) console.log('Sao cung Mệnh:', menh.majorStars.map(s => `${s.name}${s.mutagen ? '(' + s.mutagen + ')' : ''}`).join(', '));

// 2. Tứ hóa sinh niên (can năm): sao nào hóa gì
for (const p of a.palaces) {
  for (const s of [...p.majorStars, ...p.minorStars]) {
    if (s.mutagen) console.log(`Tứ hóa: ${s.name} → ${s.mutagen} @ ${p.name}`);
  }
}

// 3. Cấu hình bảng tứ hóa tùy chỉnh theo phái qua withOptions (ví dụ: can Canh biến thể)
const b = astro.withOptions({
  type: 'solar',
  dateStr: '1990-05-15',
  timeIndex: 8,
  gender: 'male',
  language: 'vi-VN',
  config: {
    mutagens: { 庚: ['taiyangMaj', 'wuquMaj', 'tianfuMaj', 'tiantongMaj'] },
  },
});
console.log('\n=== Config mutagens tuỳ chỉnh (can Canh: 太陽祿/武曲權/天府科/天同忌) ===');
for (const p of b.palaces) {
  for (const s of [...p.majorStars, ...p.minorStars]) {
    if (s.mutagen) console.log(`${s.name} → ${s.mutagen} @ ${p.name}`);
  }
}
console.log('\nOK');
