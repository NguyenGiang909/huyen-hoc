import { astro } from 'iztro';
import { zzHuaBrightness } from '../packages/school-profiles/src/zz-brightness.ts';

const chart = astro.bySolar('1990-05-15', 8, 'male', false, 'vi-VN', { algorithm: 'zhongzhou' });
console.log('— tứ hóa sinh niên lá số 15/5/1990:');
for (const p of chart.palaces) {
  for (const grp of ['majorStars', 'minorStars']) {
    for (const st of p[grp] ?? []) {
      if (st.mutagen) {
        const kind = st.mutagen.replace(/^Hóa /, '');
        const z = zzHuaBrightness(kind, p.earthlyBranch);
        console.log(`  ${st.name} Hóa ${kind} @ ${p.earthlyBranch} → hóa: ${z || '(không xếp)'} | sao chủ: ${st.brightness || '-'}`);
      }
    }
  }
}
// đối chiếu bảng sách: in vài ô kiểm chứng
console.log('— kiểm chứng bảng:');
console.log('  Hóa Lộc @ Sửu =', zzHuaBrightness('Lộc', 'Sửu'), '(sách: 庙 Miếu)');
console.log('  Hóa Lộc @ Tỵ =', zzHuaBrightness('Lộc', 'Tỵ'), '(sách: 地 Đắc)');
console.log('  Hóa Kỵ @ Dần =', zzHuaBrightness('Kỵ', 'Dần'), '(sách: 陷 Hãm)');
console.log('  Hóa Kỵ @ Sửu =', zzHuaBrightness('Kỵ', 'Sửu'), '(sách: 庙 Miếu)');
console.log('  Hóa Quyền @ Ngọ =', zzHuaBrightness('Quyền', 'Ngọ'), '(sách: 庙 Miếu)');
