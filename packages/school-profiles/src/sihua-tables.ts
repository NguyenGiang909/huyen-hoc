/**
 * Bảng tứ hóa 10 can — khẩu quyết thống nhất.
 *
 * Quyết định (user 2026-11-22): can Canh (庚) CHỐT 1 khẩu quyết duy nhất
 *   太陽化祿 / 武曲化權 / 太陰化科 / 天同化忌  (= GYWYT, thông hành)
 * Các khẩu quyết Canh khác (GYWTY/GYWFT/GYWFX/GYWTX) giữ lại dưới dạng
 * dữ liệu tham khảo, KHÔNG đưa vào profile.
 *
 * Nguồn: iztro `src/data/heavenlyStems.ts` ≡ ziwei-doushu `lib/ziwei/sihua.ts`.
 * Thứ tự mảng: [Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ]. Star key = StarKey của iztro.
 */

export type StemKey =
  | 'jiaHeavenly' | 'yiHeavenly' | 'bingHeavenly' | 'dingHeavenly' | 'wuHeavenly'
  | 'jiHeavenly' | 'gengHeavenly' | 'xinHeavenly' | 'renHeavenly' | 'guiHeavenly';

export type SihuaRow = [string, string, string, string]; // [Lộc, Quyền, Khoa, Kỵ]

/** Bảng tứ hóa thống nhất — dùng cho cả 2 nhánh luận (Lương phái & Khâm thiên). */
export const SIHUA_TABLE: Record<StemKey, SihuaRow> = {
  // 甲: 廉貞祿 破軍權 武曲科 太陽忌
  jiaHeavenly: ['lianzhenMaj', 'pojunMaj', 'wuquMaj', 'taiyangMaj'],
  // 乙: 天機祿 天梁權 紫微科 太陰忌
  yiHeavenly: ['tianjiMaj', 'tianliangMaj', 'ziweiMaj', 'taiyinMaj'],
  // 丙: 天同祿 天機權 文昌科 廉貞忌
  bingHeavenly: ['tiantongMaj', 'tianjiMaj', 'wenchangMin', 'lianzhenMaj'],
  // 丁: 太陰祿 天同權 天機科 巨門忌
  dingHeavenly: ['taiyinMaj', 'tiantongMaj', 'tianjiMaj', 'jumenMaj'],
  // 戊: 貪狼祿 太陰權 右弼科 天機忌
  wuHeavenly: ['tanlangMaj', 'taiyinMaj', 'youbiMin', 'tianjiMaj'],
  // 己: 武曲祿 貪狼權 天梁科 文曲忌
  jiHeavenly: ['wuquMaj', 'tanlangMaj', 'tianliangMaj', 'wenquMin'],
  // 庚: 太陽祿 武曲權 太陰科 天同忌 — CHỐT (không còn biến thể)
  gengHeavenly: ['taiyangMaj', 'wuquMaj', 'taiyinMaj', 'tiantongMaj'],
  // 辛: 巨門祿 太陽權 文曲科 文昌忌
  xinHeavenly: ['jumenMaj', 'taiyangMaj', 'wenquMin', 'wenchangMin'],
  // 壬: 天梁祿 紫微權 左輔科 武曲忌
  renHeavenly: ['tianliangMaj', 'ziweiMaj', 'zuofuMin', 'wuquMaj'],
  // 癸: 破軍祿 巨門權 太陰科 貪狼忌
  guiHeavenly: ['pojunMaj', 'jumenMaj', 'taiyinMaj', 'tanlangMaj'],
};

/**
 * Bảng tứ hóa TRUNG CHÂU (王亭之) — chỉ khác phổ thông ở HÓA KHOA của 3 can:
 *   戊: 右弼→太陽 hóa khoa · 庚: 太陰→天府 hóa khoa · 壬: 左輔→天府 hóa khoa
 * Lộc/Quyền/Kỵ 30 mục giữ nguyên. Nguồn: đối chiếu 2000 lá số shunshi.ai
 * + xingge.tw (王亭之中州派 戊干太陽、庚干天府化科).
 */
export const SIHUA_TABLE_ZZ: Record<StemKey, SihuaRow> = {
  ...SIHUA_TABLE,
  wuHeavenly: ['tanlangMaj', 'taiyinMaj', 'taiyangMaj', 'tianjiMaj'],
  gengHeavenly: ['taiyangMaj', 'wuquMaj', 'tianfuMaj', 'tiantongMaj'],
  renHeavenly: ['tianliangMaj', 'ziweiMaj', 'tianfuMaj', 'wuquMaj'],
};

export const STEM_HAN: Record<StemKey, string> = {
  jiaHeavenly: '甲', yiHeavenly: '乙', bingHeavenly: '丙', dingHeavenly: '丁', wuHeavenly: '戊',
  jiHeavenly: '己', gengHeavenly: '庚', xinHeavenly: '辛', renHeavenly: '壬', guiHeavenly: '癸',
};

/**
 * Tham khảo — các khẩu quyết can Canh KHÁC tồn tại trong thực tế
 * (ziwei-doushu school-config.ts), không dùng trong profiles.
 */
export const GENG_VARIANTS_REFERENCE: Record<string, { row: SihuaRow; note: string }> = {
  GYWTY: { row: ['taiyangMaj', 'wuquMaj', 'tiantongMaj', 'taiyinMaj'], note: 'khoa/kỵ hoán đổi' },
  GYWFT: { row: ['taiyangMaj', 'wuquMaj', 'tianfuMaj', 'tiantongMaj'], note: 'Phủ khoa' },
  GYWFX: { row: ['taiyangMaj', 'wuquMaj', 'tianfuMaj', 'tianxiangMaj'], note: 'Phủ khoa + Tướng kỵ' },
  GYWTX: { row: ['taiyangMaj', 'wuquMaj', 'tiantongMaj', 'tianxiangMaj'], note: 'Đồng khoa + Tướng kỵ' },
};
