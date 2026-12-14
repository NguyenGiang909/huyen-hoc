import { astro } from 'iztro';
// canon #33: dương nam/âm nữ: Thương@Nô Bộc(交友), Sứ@Tật Ách(疾厄); âm nam/dương nữ: HOÁN ĐỔI
// canon #36-37: mệnh chủ thân chủ theo chi năm
for (const [dateStr, gender, label, expectSwap] of [
  ['1991-06-15', 'male', 'Tân Mùi nam (âm nam)', true],
  ['1990-06-15', 'male', 'Canh Ngọ nam (dương nam)', false],
  ['1991-06-15', 'female', 'Tân Mùi nữ (âm nữ)', false],
  ['1990-06-15', 'female', 'Canh Ngọ nữ (dương nữ)', true],
]) {
  const a = astro.withOptions({
    type: 'solar', dateStr, timeIndex: 4, gender,
    language: 'vi-VN', config: { algorithm: 'zhongzhou' },
  });
  const find = (name) => {
    for (const p of a.palaces) {
      for (const arr of [p.minorStars, p.adjectiveStars]) {
        if ((arr ?? []).some(s => s.name === name)) return p.name;
      }
    }
    return '?';
  };
  const thuong = find('Thiên Thương'), su = find('Thiên Sứ');
  const swapped = thuong.includes('Tật') || thuong.includes('Ách') || su.includes('Nô') || su.includes('Giao') || su.includes('Bộc');
  console.log(`${label}: Thương@${thuong} Sứ@${su} → hoán đổi=${swapped} (canon kỳ vọng: ${expectSwap}) ${swapped === expectSwap ? 'PASS' : 'FAIL'}`);
}
