/**
 * School profiles — kiến trúc 2 tầng (chốt 2026-11-22):
 *
 *   Tầng AN SAO:  2 cách an — 'nam-phai-vn' | 'trung-chau'
 *   Tầng TỨ HÓA:  2 nhánh luận — 'luong-phai' | 'kham-thien'
 *   (can Canh khóa cứng GYWYT, không còn biến thể)
 *
 * Các chiều khẩu quyết còn lại: mỗi chiều chỉ giữ 2 option phổ biến nhất.
 * Taxonomy 10 chiều tham chiếu: ziwei-doushu `lib/ziwei/school-config.ts`.
 *
 * Mapping sang iztro `Config`:
 *   mutagens       <- SIHUA_TABLE (thống nhất)
 *   brightness     <- bảng độ sáng QS | ZZ (TODO: trích số liệu)
 *   yearDivide     <- 'normal' (mùng 1 tết) | 'exact' (lập xuân)
 *   horoscopeDivide<- cùng chiều yearDivide cho vận hạn
 *   dayDivide      <- 'forward' (tý muộn sang ngày sau) | 'current' (ngày hiện tại)
 *   algorithm      <- 'default' | 'zhongzhou'
 */

import { SIHUA_TABLE, SIHUA_TABLE_ZZ, STEM_HAN, type StemKey, type SihuaRow } from './sihua-tables.ts';

// ─── Các chiều khẩu quyết — mỗi chiều 2 option phổ biến nhất ──────────

export interface AnSaoOptions {
  /** Độ sáng sao: 'QS' 《斗数全书》= thông hành | 'ZZ' 中州派 */
  brightness: 'QS' | 'ZZ';
  /** Thiên Khôi/Việt: 'qs1' | 'qs2' (2 cách đọc ca quyết Toàn Thư) */
  kuiyue: 'qs1' | 'qs2';
  /** Thiên Mã: 'year-branch' theo chi năm | 'month-branch' theo chi tháng */
  tianma: 'year-branch' | 'month-branch';
  /** Thiên Không: 'normal' | 'shun-jia-shi' thuận gia thời */
  tiankong: 'normal' | 'shun-jia-shi';
  /** Triệt Không: 'double' song tinh | 'single' đơn tinh */
  jiekong: 'double' | 'single';
  /** Thiên Sứ/Thương: 'normal' | 'zhongzhou' (sinh tháng chẵn lẻ × giới tính) */
  tianshiTianshang: 'normal' | 'zhongzhou';
  /** Trường Sinh 12: 'yin-yang-shun-ni' âm dương thuận nghịch | 'shui-tu' thủy thổ cộng */
  changsheng: 'yin-yang-shun-ni' | 'shui-tu';
  /** Giờ Tý muộn: 'next-day' tính ngày sau | 'current-day' ngày hiện tại */
  lateZishi: 'next-day' | 'current-day';
  /** Tháng nhuận: 'split' phân bán (ngày 15 đổi tháng) | 'next-month' quy tháng sau */
  leapMonth: 'split' | 'next-month';
  /** Ranh giới năm/vận: 'newyear' mùng 1 tết | 'lichun' lập xuân */
  yearBoundary: 'newyear' | 'lichun';
  /** Thuật toán an sao iztro */
  algorithm: 'default' | 'zhongzhou';
}

export interface AnSaoProfile {
  id: 'nam-phai-vn' | 'trung-chau';
  label: string;
  options: AnSaoOptions;
  /** Chiều chưa map được vào iztro (xử lý ở tầng patch/post-process) */
  unmappedNotes: string[];
  sources: string[];
}

// ─── 2 cách an sao ─────────────────────────────────────────────────────

/** Tử vi Nam phái Việt Nam — tất cả khẩu quyết thông hành (mặc định mainstream). */
export const NAM_PHAI_VN: AnSaoProfile = {
  id: 'nam-phai-vn',
  label: 'Tử vi Nam phái Việt Nam',
  options: {
    brightness: 'QS',
    kuiyue: 'qs1',
    tianma: 'year-branch',
    tiankong: 'normal',
    jiekong: 'double',
    tianshiTianshang: 'normal',
    changsheng: 'yin-yang-shun-ni',
    lateZishi: 'next-day',
    leapMonth: 'split',
    yearBoundary: 'newyear',
    algorithm: 'default',
  },
  unmappedNotes: [
    'leapMonth=split ≡ iztro fixLeap=true',
    'khôi việt/thiên mã/triệt không/thiên sứ/trường sinh: theo default iztro, patch sau nếu cần',
  ],
  sources: ['iztro default', 'ziwei-doushu SCHOOL_DEFAULT_CONFIG', 'lasotuvi/ansaotuvi (nam phái VN)'],
};

/** Tử vi Trung Châu — an sao zhongzhou + bảng độ sáng ZZ + thiên sứ thương zhongzhou. */
export const TRUNG_CHAU: AnSaoProfile = {
  id: 'trung-chau',
  label: 'Tử vi Trung Châu',
  options: {
    brightness: 'ZZ',                    // bảng 中州 5 thang — đã trích SB_ZZ, patch hậu kỳ trong applyZhongzhou
    kuiyue: 'qs1',                       // TODO: kiểm chứng khẩu quyết khôi việt Trung Châu
    tianma: 'year-branch',
    tiankong: 'normal',
    jiekong: 'double',
    tianshiTianshang: 'zhongzhou',
    changsheng: 'yin-yang-shun-ni',
    lateZishi: 'next-day',
    leapMonth: 'split',
    yearBoundary: 'newyear',
    algorithm: 'zhongzhou',
  },
  unmappedNotes: [
    'iztro astroType heaven/earth/human = tam bàn (thiên/địa/nhân) — đặc trưng Trung Châu, expose qua option riêng',
    'thiên sứ thương zhongzhou: iztro chưa mở config — cần patch',
  ],
  sources: ['iztro algorithm=zhongzhou', 'ziwei-doushu tianshiTianshang=zhongzhou / brightnessSchool=ZZ'],
};

export const ANSAO_PROFILES: Record<string, AnSaoProfile> = {
  'nam-phai-vn': NAM_PHAI_VN,
  'trung-chau': TRUNG_CHAU,
};

// ─── 2 nhánh tứ hóa (tầng luận — không đổi an sao) ────────────────────

export interface TuHoaBranch {
  id: 'luong-phai' | 'kham-thien';
  label: string;
  /** Mô tả kỹ thuật cần implement trên lá số */
  engineNotes: string[];
  sources: string[];
}

export const LUONG_PHAI: TuHoaBranch = {
  id: 'luong-phai',
  label: 'Lương phái phi tinh',
  engineNotes: [
    'lộc chuyển kỵ: hóa lộc cung A bay sang cung B; cung B lại hóa kỵ bay tiếp — chuỗi nhân-quả',
    'kỵ chuyển kỵ: hóa kỵ cung A → cung B hóa kỵ → tiếp tục chuyển',
    'truy lộc/quyền/khoa/kỵ: đuổi theo sao cùng loại hóa trong chuỗi',
    'nền API: iztro palace fly-mutagen (cung can → phi hóa); xây tầng chain resolver',
  ],
  sources: ['references/PurpleStarAstrology/Knowledge.html', '梁若瑜《飛星紫微斗數》'],
};

export const KHAM_THIEN: TuHoaBranch = {
  id: 'kham-thien',
  label: 'Khâm thiên tứ hóa',
  engineNotes: [
    'sinh niên tứ hóa + phi cung tứ hóa theo can từng cung + tự hóa + lai nhân cung',
    '13 methodology topics: lập thái cực, lạc cung giải tượng, hóa kỵ lục nội/ngoại…',
    'input tốt nhất: text-pan (không OCR ảnh — mô hình đọc sai cung)',
  ],
  sources: ['references/qintian-sihua', '许铨仁《钦天四化紫微斗数基础》'],
};

export const TUHOA_BRANCHES: Record<string, TuHoaBranch> = {
  'luong-phai': LUONG_PHAI,
  'kham-thien': KHAM_THIEN,
};

// ─── Adapter → iztro ───────────────────────────────────────────────────

/** Map options → bảng mutagens đầy đủ (10 can, thống nhất — không biến thể). */
export function mutagenTable(_opts: AnSaoOptions, zzSihua = false): Record<StemKey, SihuaRow> {
  return { ...(zzSihua ? SIHUA_TABLE_ZZ : SIHUA_TABLE) };
}

/** Map AnSaoOptions → iztro `config` (dùng trong astro.withOptions). */
export function toIztroConfig(o: AnSaoOptions, zzSihua = false) {
  return {
    mutagens: Object.fromEntries(
      Object.entries(mutagenTable(o, zzSihua)).map(([stem, row]) => [STEM_HAN[stem as StemKey], row]),
    ),
    dayDivide: o.lateZishi === 'next-day' ? 'forward' : 'current',
    yearDivide: o.yearBoundary === 'lichun' ? 'exact' : 'normal',
    horoscopeDivide: o.yearBoundary === 'lichun' ? 'exact' : 'normal',
    algorithm: o.algorithm,
    // brightness ZZ: patch hậu kỳ qua applyZhongzhou (zz-brightness.ts) — không qua config iztro
    // leapMonth 'next-month': chưa có field — pre-process ngày âm ở tầng adapter
  } as const;
}
