/**
 * Lương phái phi tinh — engine chuỗi hóa (梁派飛星).
 *
 * Cơ chế (nguồn: giáo trình 梁若瑜《忌轉忌祿轉忌》《道藏飛秘》+
 * site chính thức PurpleStarAstrology/transtar + 周星飛《這樣學最快懂》+
 * ziweifu.com 飛星派斗數資料 + zgjm.wiki 交忌詳釋):
 *
 *   - Mọi cung có CUNG CAN; can cung phi 4 hóa (lộc/quyền/khoa/kỵ) lên 4 sao
 *     → sao đó tọa cung nào thì hóa "lạc" vào cung đó.
 *   - LỘC CHUYỂN Kỵ (祿轉忌): A hóa lộc vào B → cung B hóa kỵ vào C.
 *     Kỵ trong chuỗi chỉ là "phương tiện vận chuyển" (轉忌當運輸工具),
 *     không luận như kỵ thường — đọc "lộc của A đến B, kết quả rơi ở C".
 *     3 tượng nghĩa: A lộc B | A lộc C (xuyên qua B) | B lộc C.
 *   - Kỵ CHUYỂN Kỵ (忌轉忌): A hóa kỵ vào B → B hóa kỵ vào C.
 *     3 tượng nghĩa: A kỵ B | B kỵ C | A kỵ C (xuyên qua B).
 *   - TỰ HÓA (自化): can cung hóa sao tọa ngay trong mình = "xuất nhi bất tàng".
 *   - Kỵ XUẤT (忌出): tự hóa kỵ | kỵ vào đối cung | kỵ vào Thiên Di/Phụ Mẫu.
 *     Còn lại = kỵ NHẬP (được giữ). Tự hóa kỵ "bất toán nhất kỵ".
 *   - Kỵ ĐẾM (忌之算法): 1=執, 2=病, 3=敗, ≥4=空. Mỗi nguồn chỉ tính 1 —
 *     chặng vận chuyển trong chuỗi KHÔNG cộng thêm (轉忌不可以多算一忌).
 *   - CHIẾU (照): lộc/quyền/khoa lạc vào {Phúc Đức, Phu Thê, Thiên Di} được phép
 *     chiếu sang đối cung (Phúc tam phương chiếu Mệnh tam phương).
 *     Kỵ thì luôn XUNG đối cung.
 *   - TRUY (追): tại đích cuối chuỗi chuyển, nguồn khác đổ cùng loại hóa đến.
 *     Truy LỘC/QUYỀN/KHOA bắt buộc ĐỒNG SAO (同星曜) mới 串連一氣;
 *     Truy Kỵ KHÔNG cần đồng sao. "Truy cũng tất chuyển kỵ".
 *   - GIAO (交): 2 nguồn cùng loại hóa gặp nhau — đồng cung HOẶC hai đầu
 *     trục đối cung (giao kỵ = "bát tự bất hợp" giữa 2 cung), kèm 延長象義.
 *   - 祿隨忌走 / 祿忌成雙: đồng sao nhận cả lộc lẫn kỵ từ nguồn khác nhau →
 *     cung phát lộc "gia bội thất", cung phát kỵ "gia bội đắc".
 *   - NGÃ CUNG (我宮): mặc định Mệnh tam + Điền tam {命,財,官,田,兄,疾}
 *     (theo bản thầy trả lời trực tiếp); biến thể 六內 {命,財,官,田,疾,福}.
 *   - TAM PHƯƠNG: Mệnh(汲營,dương)/Phúc(果報)/Điền(收藏,âm)/Giao(人際).
 *   - 得其所: kỵ tọa Điền tam = 藏 (đắc, theo chủ đề tài); tọa Giao tam = 失.
 *     Chủ đề nhân tình thì đảo ngược. Truyền `topic`.
 *   - 一氣生死訣: trục Phụ–Tật (sinh vị) + Huynh–Nô (tử vị) đánh dấu riêng.
 *   - 共宗位: +5 vai trò (一六共宗). 天羅地網: chi 辰/戌.
 *   - 解忌: cát hóa (lộc/quyền/khoa) đến nơi đang ngồi kỵ.
 *   - Nguồn chuỗi: 12 cung + SINH NIÊN + MỆNH cung — sinh niên & mệnh là 2 nhóm
 *     tứ hóa gốc "khiên liên nhất sinh"; 11 cung còn lại = 後天導運.
 *
 * Input: astrolabe iztro sinh ở language 'zh-CN' (tên cung/sao Hán — canonical).
 */

import { SIHUA_TABLE, SIHUA_TABLE_ZZ, STEM_HAN, type StemKey, type SihuaRow } from './sihua-tables.ts';

// ─── Bản đồ nhãn ────────────────────────────────────────────────────────

/** StarKey → tên Hán (zh-CN iztro). Chỉ 18 sao có thể nhận hóa. */
export const STAR_ZH: Record<string, string> = {
  ziweiMaj: '紫微', tianjiMaj: '天机', taiyangMaj: '太阳', wuquMaj: '武曲',
  tiantongMaj: '天同', lianzhenMaj: '廉贞', tianfuMaj: '天府', taiyinMaj: '太阴',
  tanlangMaj: '贪狼', jumenMaj: '巨门', tianxiangMaj: '天相', tianliangMaj: '天梁',
  qishaMaj: '七杀', pojunMaj: '破军',
  zuofuMin: '左辅', youbiMin: '右弼', wenchangMin: '文昌', wenquMin: '文曲',
};

/** tên Hán → tiếng Việt (phục vụ render/luận). */
export const STAR_VI: Record<string, string> = {
  紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc',
  天同: 'Thiên Đồng', 廉贞: 'Liêm Trinh', 天府: 'Thiên Phủ', 太阴: 'Thái Âm',
  贪狼: 'Tham Lang', 巨门: 'Cự Môn', 天相: 'Thiên Tướng', 天梁: 'Thiên Lương',
  七杀: 'Thất Sát', 破军: 'Phá Quân',
  左辅: 'Tả Phù', 右弼: 'Hữu Bật', 文昌: 'Văn Xương', 文曲: 'Văn Khúc',
};

export const PALACE_VI: Record<string, string> = {
  命宫: 'Mệnh', 兄弟: 'Huynh Đệ', 夫妻: 'Phu Thê', 子女: 'Tử Tức',
  财帛: 'Tài Bạch', 疾厄: 'Tật Ách', 迁移: 'Thiên Di', 仆役: 'Nô Bộc',
  官禄: 'Quan Lộc', 田宅: 'Điền Trạch', 福德: 'Phúc Đức', 父母: 'Phụ Mẫu',
  身宫: 'Thân', 来因: 'Lai Nhân',
};

export const STEM_VI: Record<StemKey, string> = {
  jiaHeavenly: 'Giáp', yiHeavenly: 'Ất', bingHeavenly: 'Bính', dingHeavenly: 'Đinh',
  wuHeavenly: 'Mậu', jiHeavenly: 'Kỷ', gengHeavenly: 'Canh', xinHeavenly: 'Tân',
  renHeavenly: 'Nhâm', guiHeavenly: 'Quý',
};

const HAN_TO_STEM: Record<string, StemKey> = Object.fromEntries(
  Object.entries(STEM_HAN).map(([k, v]) => [v, k as StemKey]),
) as Record<string, StemKey>;

export type MutagenKind = 'lu' | 'quan' | 'ke' | 'ji';
export const MUTAGEN_ORDER: MutagenKind[] = ['lu', 'quan', 'ke', 'ji'];
export const MUTAGEN_VI: Record<MutagenKind, string> = {
  lu: 'Lộc', quan: 'Quyền', ke: 'Khoa', ji: 'Kỵ',
};
export const MUTAGEN_ZH: Record<MutagenKind, string> = {
  lu: '祿', quan: '權', ke: '科', ji: '忌',
};

// ─── Khái niệm phái: vai trò cung, tam phương, ngã cung, cộng tông, thiên la ──

/** Vai trò cung theo thứ tự chuẩn (命兄夫子財疾遷友官田福父). */
export const ROLE_ORDER = [
  '命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄',
  '迁移', '仆役', '官禄', '田宅', '福德', '父母',
] as const;
export type RoleName = (typeof ROLE_ORDER)[number];

/** 4 tam phương — nền cấu trúc 672 tượng + đắc sở. */
export const TAM_PHUONG = {
  menh: ['命宫', '财帛', '官禄'],   // 汲營三方 — 陽
  phuc: ['福德', '夫妻', '迁移'],   // 果報三方
  dien: ['田宅', '兄弟', '疾厄'],   // 收藏三方 — 陰
  giao: ['仆役', '父母', '子女'],   // 人際交往三方
} as const;
export type TamPhuongGroup = keyof typeof TAM_PHUONG;

const TAM_OF: Record<string, TamPhuongGroup> = Object.fromEntries(
  Object.entries(TAM_PHUONG).flatMap(([g, ps]) => ps.map((p) => [p, g as TamPhuongGroup])),
);

/** 命 tam = dương (chiếu tốt hơn tọa); Điền tam = âm (tọa tốt, chiếu "cát bất nhập thất"). */
export const DUONG_AM: Record<TamPhuongGroup, 'duong' | 'am' | null> = {
  menh: 'duong', phuc: null, dien: 'am', giao: null,
};

/** Ngã cung — 2 biến thể; mặc định 'tam-phuong' theo bản thầy trả lời trực tiếp. */
export const WO_GONG_VARIANTS = {
  /** 命三方 + 田宅三方 = 我 (梁若瑜: 命三方和田三方為我) */
  'tam-phuong': ['命宫', '财帛', '官禄', '田宅', '兄弟', '疾厄'],
  /** 六內 biến thể phổ biến trên tài liệu mạng */
  'luc-noi': ['命宫', '财帛', '官禄', '田宅', '疾厄', '福德'],
} as const;
export type WoGongVariant = keyof typeof WO_GONG_VARIANTS;

/** 一六共宗: vai trò +5 (ví dụ Phu Thê 夫妻 → Nô Bộc 仆役 là 共宗位). */
export const congTong = (role: number): number => (role + 5) % 12;

/** Mượn bàn: vai trò của cung cách gốc `offset` vị trí (gốc coi như Mệnh). */
export const borrowRole = (anchorRole: number, offset: number): RoleName =>
  ROLE_ORDER[(anchorRole + offset) % 12];

/** 天羅地網: 辰=thiên la, 戌=địa võng. */
export const TIAN_LUO_DI_VONG: Record<string, 'thien-la' | 'dia-vong'> = {
  辰: 'thien-la', 戌: 'dia-vong',
};

const CUNG_CHIEU = new Set(['福德', '夫妻', '迁移']);   // Phúc tam — được phép chiếu
const CUNG_XA_HOI = new Set(['迁移', '父母']);         // kỵ vào đây = 忌出

/** Mức kỵ hội (nguồn chính thức mục 30): 1=勞 lao, 2=病 bệnh, ≥3=凶破 hung, ≥4=敗 bại.
 *  Mỗi nguồn chỉ tính 1 — 轉忌不可以多算一忌. */
export const kyLevel = (n: number): 'lao' | 'benh' | 'hung' | 'bai' | null =>
  n <= 0 ? null : n === 1 ? 'lao' : n === 2 ? 'benh' : n === 3 ? 'hung' : 'bai';
export const KY_LEVEL_VI: Record<string, string> = {
  lao: 'Lao (勞 — khổ/vất/在乎)', benh: 'Bệnh (病 — khổ)', hung: 'Hung phá (凶破)', bai: 'Bại (敗)',
};

// ─── Kiểu dữ liệu ───────────────────────────────────────────────────────

interface StarLike { name: string }
interface PalaceLike {
  index: number; name: string; heavenlyStem: string; earthlyBranch: string;
  isBodyPalace?: boolean; isOriginalPalace?: boolean;
  majorStars?: StarLike[]; minorStars?: StarLike[]; adjectiveStars?: StarLike[];
}
interface AstrolabeLike {
  palaces: PalaceLike[]; chineseDate?: string;
  rawDates?: { chineseDate?: { year?: [string, string] } };
}

export interface PalaceRef {
  index: number;       // vị trí trong palaces[] (vòng địa chi)
  name: string;        // 命宫… (zh canonical)
  nameVi: string;      // Mệnh…
  stem: StemKey;       // can cung
  branch: string;      // chi cung (寅卯辰…)
  role: number;        // vai trò 0-11 trong ROLE_ORDER (-1 nếu thân/lai nhân)
  tamPhuong: TamPhuongGroup | null;
  woGong: boolean;     // theo variant đã chọn
  thienLaDiaVong: 'thien-la' | 'dia-vong' | null; // 辰/戌
}

/** Nguồn phi hóa: 1 trong 12 cung, hoặc sinh niên (can năm). */
export type FlightSource = { kind: 'palace'; palace: PalaceRef } | { kind: 'sheng-nian'; stem: StemKey };

export interface Flight {
  source: FlightSource;
  mutagen: MutagenKind;
  starKey: string;          // 'lianzhenMaj'
  star: string;             // 廉贞
  starVi: string;           // Liêm Trinh
  to: PalaceRef | null;     // cung sao tọa (null nếu sao vắng — hiếm)
  isSelf: boolean;          // 自化
  isOppositeSource: boolean;// lạc vào đối cung nguồn
  jiChu: 'nhap' | 'xuat' | 'tu-xuat' | null; // chỉ kỵ
}

export interface LuongChain {
  type: 'loc-chuyen-ky' | 'ky-chuyen-ky';
  source: FlightSource;
  legs: Flight[];           // [S─M→B, B─kỵ→C] (+ thêm nếu maxHops>2)
  /**
   * Tượng nghĩa theo bảng công thức giáo trình《忌轉忌祿轉忌》(周星飛 giảng):
   * - lộc-chuyển-kỵ: sinh niên & Mệnh cung = 3 tượng; 11 cung = 2 tượng
   *   (không có "B lộc C"); 逢B自化祿 +1 tượng
   * - kỵ-chuyển-kỵ: mọi nguồn = 3 tượng
   * - chuỗi kết thúc bằng tự hóa kỵ tại B = 2 tượng (S─→B, B自化忌)
   * - 轉忌回本宮: tượng cuối đọc "S─→S xuyên qua B, xem như S có X"
   */
  readings: string[];
  flags: string[];          // 'chuyen-ky-hoi-nguon' | 'dich-tu-hoa-ky' | 'ky-xuat' | 'co-tu-hoa-tai-diem-chuyen'
  /** Truy tại đích cuối chuỗi (落點): chuỗi lộc → cát hóa (祿/權/科)
   *  BẮT BUỘC đồng sao với sao kỵ chuyển (同星曜 = 善因緣匯集: 追祿/追權/追科);
   *  chuỗi kỵ → kỵ từ nguồn khác, không cần đồng sao (雙忌/多忌匯集). */
  truy: Flight[];
  /**
   * 追X必轉忌: khối lượng tụ tại 落點 C (chuỗi + truy) được chuyển tiếp
   * qua Kỵ CỦA CHÍNH C — đây là chặng tiếp nối của đồ thị khí.
   * (Chuỗi của từng nguồn truy đã nằm trong `chains`: D lộc→C, 轉C kỵ→E.)
   */
  continueVia: Flight | null;
}

export interface TruyGroup {
  mutagen: MutagenKind;
  target: PalaceRef;
  starKey: string | null;   // sao chung nếu cùng sao (bắt buộc với lu/quan/ke)
  sources: FlightSource[];
  flights: Flight[];
}

export interface DongSaoDaHoa {
  starKey: string; star: string; starVi: string;
  at: PalaceRef;
  received: { mutagen: MutagenKind; source: FlightSource }[];
  /** Cặp hóa đồng sao: 'loc-quyen'(祿權交拱) 'loc-khoa' 'quyen-ji' 'loc-ji'(祿隨忌走)… */
  pairFlags: string[];
  /** 祿隨忌走: có đồng sao lộc+kỵ → nguồn phát lộc gia bội thất, phát kỵ gia bội đắc */
  locTuyKyTau: null | {
    luSource: FlightSource; jiSource: FlightSource;
    /** 'that'=mất (cung phát lộc) | 'dac'=được (cung phát kỵ) */
    luSourceKetQua: 'gia-boi-that'; jiSourceKetQua: 'gia-boi-dac';
    luSourceWoGong: boolean | null; jiSourceWoGong: boolean | null;
  };
}

export interface GiaoPair {
  mutagen: MutagenKind;
  a: PalaceRef; b: PalaceRef;
  /** 'giao-loc'…'giao-ky'; dang: 'ho-ho'(A↔B thẳng) | 'dong-cung'(gặp cùng cung) | 'tren-truc'(hai đầu đối cung) */
  kind: 'giao-loc' | 'giao-quyen' | 'giao-khoa' | 'giao-ky';
  dang: 'ho-ho' | 'dong-cung' | 'tren-truc';
  /** 延長象義: các quan hệ kỵ suy ra giữa A,B — văn bản dạng chuỗi */
  dienTruongTuongNghia: string[];
}

export interface KyAxis {
  a: PalaceRef; b: PalaceRef;
  jiCount: number;                  // tổng kỵ ngồi 2 đầu (không tính tự hóa kỵ)
  tuHoaJi: number;                  // tự hóa kỵ — "bất toán nhất kỵ"
  luongDauKienKy: boolean;          // 兩頭見忌 → giao kỵ trên trục
  level: 'lao' | 'benh' | 'hung' | 'bai' | null; // 勞/病/凶破/敗
  /** 一氣生死訣: 'sinh' trục Phụ–Tật | 'tu' trục Huynh–Nô */
  sinhTu: 'sinh' | 'tu' | null;
}

export interface PalaceIncoming {
  palace: PalaceRef;
  arrivals: Flight[];               // hóa bay VÀO (mọi nguồn)
  jiXung: Flight[];                 // kỵ XUNG từ đối cung
  chieu: Flight[];                  // cát hóa được CHIẾU sang (cung ∈ Phúc tam)
  /** 解忌: có cát hóa đến trong khi đang ngồi kỵ */
  giaiKy: boolean;
  /** Số kỵ ngồi (theo nguồn, không tính tự hóa) + mức 執/病/敗/空 */
  jiNgoi: number;
  jiLevel: 'lao' | 'benh' | 'hung' | 'bai' | null;
}

export interface LuongPhaiOptions {
  /** số chặng kỵ tối đa mỗi chuỗi (2 = chuẩn giáo trình Lương) */
  maxHops?: number;
  /** biến thể ngã cung — mặc định 'tam-phuong' (Mệnh+Điền tam) */
  woGong?: WoGongVariant;
  /** chủ đề đánh giá 得其所 cho kỵ nhập — mặc định 'tai' (tài lợi) */
  topic?: 'tai' | 'nhan-tinh';
  /** true = bảng tứ hóa Trung Châu (khoa Mậu→Thái Dương, Canh/Nhâm→Thiên Phủ) */
  zzSihua?: boolean;
}

export interface LuongPhaiAnalysis {
  options: Required<LuongPhaiOptions>;
  palaces: PalaceRef[];             // 12 theo index palaces[]
  palaceByRole: Record<string, PalaceRef>;
  shengNianStem: StemKey;
  flights: Flight[];                // 12×4 + sinh niên×4 = 52
  chains: LuongChain[];             // 13 nguồn × 2 = 26 chuỗi (kèm truy)
  tuHoa: Flight[];
  truy: TruyGroup[];                // truy đã lọc đồng sao (lu/quan/ke)
  dongSaoDaHoa: DongSaoDaHoa[];
  giao: GiaoPair[];
  incoming: PalaceIncoming[];
  kyAxes: KyAxis[];
}

// ─── Tiện ích nội bộ ────────────────────────────────────────────────────

function palaceRef(p: PalaceLike, woGongSet: Set<string>): PalaceRef {
  const stem = HAN_TO_STEM[p.heavenlyStem];
  if (!stem) throw new Error(`can cung không hợp lệ: ${p.heavenlyStem} — chart phải là zh-CN`);
  const role = (ROLE_ORDER as readonly string[]).indexOf(p.name);
  return {
    index: p.index, name: p.name, nameVi: PALACE_VI[p.name] ?? p.name, stem,
    branch: p.earthlyBranch,
    role,
    tamPhuong: TAM_OF[p.name] ?? null,
    woGong: woGongSet.has(p.name),
    thienLaDiaVong: TIAN_LUO_DI_VONG[p.earthlyBranch] ?? null,
  };
}

function starLocations(astrolabe: AstrolabeLike): Map<string, PalaceLike> {
  const map = new Map<string, PalaceLike>();
  for (const p of astrolabe.palaces)
    for (const s of [...(p.majorStars ?? []), ...(p.minorStars ?? []), ...(p.adjectiveStars ?? [])])
      if (!map.has(s.name)) map.set(s.name, p);
  return map;
}

function yearStemKey(astrolabe: AstrolabeLike): StemKey {
  const key = astrolabe.rawDates?.chineseDate?.year?.[0];
  if (key && key in SIHUA_TABLE) return key as StemKey;
  const han = astrolabe.chineseDate?.trim().charAt(0);
  const k = han ? HAN_TO_STEM[han] : undefined;
  if (!k) throw new Error(`không xác định được can năm từ chineseDate=${astrolabe.chineseDate}`);
  return k;
}

// ─── Engine ─────────────────────────────────────────────────────────────

/** Phi 4 hóa từ 1 can (cung hoặc sinh niên) lên lá số. */
function flightsFrom(
  source: FlightSource,
  stem: StemKey,
  loc: Map<string, PalaceLike>,
  refOf: (p: PalaceLike) => PalaceRef,
  table: Record<StemKey, SihuaRow> = SIHUA_TABLE,
): Flight[] {
  const row = table[stem];
  return MUTAGEN_ORDER.map((mutagen, i) => {
    const starKey = row[i];
    const star = STAR_ZH[starKey];
    const target = loc.get(star) ?? null;
    const to = target ? refOf(target) : null;
    const fromIdx = source.kind === 'palace' ? source.palace.index : -1;
    const isSelf = to !== null && fromIdx >= 0 && to.index === fromIdx;
    const isOppositeSource = to !== null && fromIdx >= 0 && to.index === (fromIdx + 6) % 12;
    let jiChu: Flight['jiChu'] = null;
    if (mutagen === 'ji') {
      if (isSelf) jiChu = 'tu-xuat';
      else if (isOppositeSource || (to !== null && CUNG_XA_HOI.has(to.name))) jiChu = 'xuat';
      else jiChu = 'nhap';
    }
    return {
      source, mutagen, starKey, star, starVi: STAR_VI[star] ?? star,
      to, isSelf, isOppositeSource, jiChu,
    };
  });
}

const srcLabel = (s: FlightSource): string =>
  s.kind === 'palace' ? s.palace.nameVi : `Sinh niên(${STEM_VI[s.stem]})`;
const pLabel = (p: PalaceRef | null): string => (p ? p.nameVi : '?');
const sameSource = (a: FlightSource, b: FlightSource): boolean =>
  a.kind === 'palace' && b.kind === 'palace'
    ? a.palace.index === b.palace.index
    : a.kind === b.kind && (a as { stem: StemKey }).stem === (b as { stem: StemKey }).stem;

/**
 * Chuỗi Lương phái: S─M→B, B─kỵ→C. Tùy chọn kéo dài maxHops.
 * Trả về null nếu chặng đầu là TỰ HÓA (自化祿/忌不可轉忌 — đứng một mình, 象義=1).
 */
function buildChain(
  source: FlightSource,
  first: Flight,
  palaceFlights: Map<number, Flight[]>,
  maxHops: number,
): LuongChain | null {
  if (first.isSelf || !first.to) return null;
  const type = first.mutagen === 'lu' ? 'loc-chuyen-ky' : 'ky-chuyen-ky';
  const legs: Flight[] = [first];
  const flags: string[] = [];
  let cursor: FlightSource = { kind: 'palace', palace: first.to };

  for (let hop = 1; hop < maxHops; hop++) {
    const cp: PalaceRef = (cursor as Extract<FlightSource, { kind: 'palace' }>).palace;
    const jiFlight: Flight | undefined = (palaceFlights.get(cp.index) ?? []).find((f) => f.mutagen === 'ji');
    if (!jiFlight) break;
    legs.push(jiFlight);
    if (jiFlight.isSelf) { flags.push('dich-tu-hoa-ky'); break; }
    if (!jiFlight.to) break;
    if (source.kind === 'palace' && jiFlight.to.index === source.palace.index)
      flags.push('chuyen-ky-hoi-nguon');   // 轉忌回本宮
    cursor = { kind: 'palace', palace: jiFlight.to };
  }

  // ── Tượng nghĩa theo bảng công thức giáo trình ──
  const B = first.to;
  const lastLeg = legs[legs.length - 1];
  const C = lastLeg.to;
  const M = MUTAGEN_VI[first.mutagen];
  const sLab = srcLabel(source);
  const isGoc = source.kind === 'sheng-nian'
    || (source.kind === 'palace' && source.palace.name === '命宫');
  const ketBangTuHoa = lastLeg.isSelf;                  // 逢B自化忌 → chuỗi dừng, 2 tượng
  const hoiNguon = source.kind === 'palace' && C !== null && C.index === source.palace.index;
  const readings: string[] = [];

  readings.push(`${sLab} ${M} vào ${pLabel(B)}`);
  if (ketBangTuHoa) {
    readings.push(`${pLabel(B)} tự hóa Kỵ`);            // A─→B 逢B自化忌: 2 tượng
  } else if (C) {
    // tượng "xuyên qua / xem như có"
    if (hoiNguon)
      readings.push(`${sLab} ${M} vào ${pLabel(C)} (xuyên qua ${pLabel(B)}, xem như ${pLabel(C)} có ${M})`);
    else if (source.kind === 'sheng-nian')
      readings.push(`xem như ${pLabel(C)} có sinh niên ${M}`);   // 視同C有生年祿/忌
    else
      readings.push(`${sLab} ${M} vào ${pLabel(C)} (xuyên qua ${pLabel(B)})`);
    // tượng "B─M→C": kỵ-chuỗi mọi nguồn đều có; lộc-chuỗi CHỈ sinh niên & Mệnh
    if (type === 'ky-chuyen-ky' || isGoc)
      readings.push(`${pLabel(B)} ${M} vào ${pLabel(C)}`);
  }
  // 逢B自化(祿/權/科) tại điểm chuyển → +1 tượng mỗi cái
  const bSelf = (palaceFlights.get(B.index) ?? []).filter((f) => f.isSelf && f.mutagen !== 'ji');
  for (const f of bSelf) {
    readings.push(`${pLabel(B)} tự hóa ${MUTAGEN_VI[f.mutagen]}`);
    flags.push('co-tu-hoa-tai-diem-chuyen');
  }

  if (lastLeg.jiChu === 'xuat' || lastLeg.jiChu === 'tu-xuat') flags.push('ky-xuat');
  return { type, source, legs, readings, flags, truy: [], continueVia: null };
}

/**
 * Phân tích Lương phái toàn diện trên 1 lá số.
 * @param astrolabe lá số iztro (zh-CN); nên sinh kèm config mutagens của profile.
 */
export function analyzeLuongPhai(astrolabe: AstrolabeLike, opts: LuongPhaiOptions = {}): LuongPhaiAnalysis {
  const table = opts.zzSihua ? SIHUA_TABLE_ZZ : SIHUA_TABLE;
  const options: Required<LuongPhaiOptions> = {
    maxHops: opts.maxHops ?? 2,
    woGong: opts.woGong ?? 'tam-phuong',
    topic: opts.topic ?? 'tai',
    zzSihua: opts.zzSihua ?? false,
  };
  const woGongSet = new Set<string>(WO_GONG_VARIANTS[options.woGong]);

  const byIndex = new Map<number, PalaceRef>();
  const palaces = astrolabe.palaces.map((p) => {
    const r = palaceRef(p, woGongSet);
    byIndex.set(r.index, r);
    return r;
  });
  const palaceByRole = Object.fromEntries(palaces.map((p) => [p.name, p])) as Record<string, PalaceRef>;
  const loc = starLocations(astrolabe);
  const refOf = (p: PalaceLike): PalaceRef => byIndex.get(p.index)!;
  const shengNianStem = yearStemKey(astrolabe);

  // 1. Toàn bộ phi hóa: 12 cung + sinh niên
  const palaceFlights = new Map<number, Flight[]>();
  const flights: Flight[] = [];
  for (const p of palaces) {
    const fs = flightsFrom({ kind: 'palace', palace: p }, p.stem, loc, refOf, table);
    palaceFlights.set(p.index, fs);
    flights.push(...fs);
  }
  const shengFlights = flightsFrom({ kind: 'sheng-nian', stem: shengNianStem }, shengNianStem, loc, refOf, table);
  flights.push(...shengFlights);

  // 2. Chuỗi: mỗi nguồn 2 chuỗi (lộc→kỵ, kỵ→kỵ)
  const chains: LuongChain[] = [];
  const sources: { source: FlightSource; flights: Flight[] }[] = [
    ...palaces.map((p) => ({ source: { kind: 'palace', palace: p } as FlightSource, flights: palaceFlights.get(p.index)! })),
    { source: { kind: 'sheng-nian', stem: shengNianStem }, flights: shengFlights },
  ];
  for (const { source, flights: fs } of sources)
    for (const m of ['lu', 'ji'] as MutagenKind[]) {
      const first = fs.find((f) => f.mutagen === m)!;
      const ch = buildChain(source, first, palaceFlights, options.maxHops);
      if (ch) chains.push(ch);
    }

  // 2b. Truy tại đích cuối chuỗi (落點, theo đúng định nghĩa thầy):
  //   chuỗi lộc → nguồn khác phát CÁT HÓA (祿/權/科) lên CÙNG SAO đang ngồi kỵ chuyển
  //     (同星曜 → 追祿/追權/追科, 善因緣匯集: 雙祿/祿權/祿科交拱)
  //   chuỗi kỵ → nguồn khác phát Kỵ vào đích (không cần đồng sao) → 雙忌/多忌匯集
  for (const c of chains) {
    const last = c.legs[c.legs.length - 1];
    if (!last?.to) continue;
    const C = last.to.index;
    if (c.type === 'loc-chuyen-ky') {
      c.truy = flights.filter(
        (f) => f.mutagen !== 'ji' && f.starKey === last.starKey && f.to?.index === C && !sameSource(f.source, c.source),
      );
    } else {
      c.truy = flights.filter(
        (f) => f.mutagen === 'ji' && f.to?.index === C && !f.isSelf && !sameSource(f.source, c.source) && !c.legs.includes(f),
      );
    }
    // 追X必轉忌: khối tụ tại 落點 C được C chuyển tiếp qua kỵ của chính nó.
    // (Chuỗi kết bằng tự hóa kỵ thì kỵ đó không chở tiếp được — continueVia=null.)
    if (!last.isSelf)
      c.continueVia = (palaceFlights.get(C) ?? []).find((f) => f.mutagen === 'ji') ?? null;
  }

  // 3. Tự hóa
  const tuHoa = flights.filter((f) => f.isSelf);

  // 4. Truy nhóm tổng quát: gom theo (loại hóa × cung đích [× sao])
  //    lu/quan/ke BẮT BUỘC đồng sao (同星曜) mới 串連一氣; kỵ không cần.
  const truyMap = new Map<string, { target: PalaceRef; mutagen: MutagenKind; starKey: string | null; flights: Flight[] }>();
  for (const f of flights) {
    if (!f.to) continue;
    const starPart = f.mutagen === 'ji' ? '*' : f.starKey;
    const key = `${f.mutagen}@${f.to.index}:${starPart}`;
    const g = truyMap.get(key) ?? { target: f.to, mutagen: f.mutagen, starKey: f.mutagen === 'ji' ? null : f.starKey, flights: [] };
    g.flights.push(f);
    truyMap.set(key, g);
  }
  const truy: TruyGroup[] = [...truyMap.values()]
    .filter((g) => g.flights.length >= 2)
    .map((g) => ({ mutagen: g.mutagen, target: g.target, starKey: g.starKey, sources: g.flights.map((f) => f.source), flights: g.flights }));

  // 5. Đồng sao đa hóa — cùng sao nhận ≥2 hóa từ nguồn khác nhau
  const byStar = new Map<string, Flight[]>();
  for (const f of flights) {
    const arr = byStar.get(f.starKey) ?? [];
    arr.push(f);
    byStar.set(f.starKey, arr);
  }
  const PAIR_FLAGS: Record<string, string> = {
    'lu+quan': 'loc-quyen-giao-cung',  // 祿權交拱
    'lu+ke': 'loc-khoa-giao-cung',     // 祿科
    'quan+ji': 'quyen-ji-giao-sai',    // 權忌 — động lực đẩy sự việc
    'quan+ke': 'quyen-khoa',
    'ke+ji': 'khoa-ji',
  };
  const woGongOf = (s: FlightSource): boolean | null =>
    s.kind === 'palace' ? s.palace.woGong : null;
  const dongSaoDaHoa: DongSaoDaHoa[] = [...byStar.entries()]
    .filter(([, fs]) => fs.length >= 2 && fs[0].to)
    .map(([starKey, fs]) => {
      const kinds = new Set(fs.map((f) => f.mutagen));
      const pairFlags: string[] = [];
      if (kinds.has('lu') && kinds.has('ji')) pairFlags.push('loc-ji-loc-tuy-ky-tau');
      for (const [pair, flag] of Object.entries(PAIR_FLAGS)) {
        const [x, y] = pair.split('+') as MutagenKind[];
        if (kinds.has(x) && kinds.has(y)) pairFlags.push(flag);
      }
      const luF = fs.find((f) => f.mutagen === 'lu');
      const jiF = fs.find((f) => f.mutagen === 'ji');
      return {
        starKey, star: fs[0].star, starVi: fs[0].starVi, at: fs[0].to!,
        received: fs.map((f) => ({ mutagen: f.mutagen, source: f.source })),
        pairFlags,
        locTuyKyTau: luF && jiF
          ? {
              luSource: luF.source, jiSource: jiF.source,
              luSourceKetQua: 'gia-boi-that' as const,   // 化祿之宮位，加倍之失
              jiSourceKetQua: 'gia-boi-dac' as const,    // 化忌之宮位，加倍之得
              luSourceWoGong: woGongOf(luF.source), jiSourceWoGong: woGongOf(jiF.source),
            }
          : null,
      };
    });

  // 6. Giao — 3 dạng: hỗ hỗ (A↔B), đồng cung (≥2 nguồn cùng hóa vào 1 cung),
  //    trên trục (hai đầu trục đối — chỉ áp dụng kỵ: 兩頭見忌 = 交忌 trên tuyến)
  const giao: GiaoPair[] = [];
  const pushDienTruong = (mutagen: MutagenKind, a: PalaceRef, b: PalaceRef): string[] =>
    [`${a.nameVi} ${MUTAGEN_VI[mutagen]} vào ${b.nameVi}`, `${b.nameVi} ${MUTAGEN_VI[mutagen]} vào ${a.nameVi}`];
  for (let i = 0; i < palaces.length; i++)
    for (let j = i + 1; j < palaces.length; j++) {
      const A = palaces[i], B = palaces[j];
      for (const m of MUTAGEN_ORDER) {
        const ab = palaceFlights.get(A.index)!.find((f) => f.mutagen === m && f.to?.index === B.index);
        const ba = palaceFlights.get(B.index)!.find((f) => f.mutagen === m && f.to?.index === A.index);
        if (ab && ba)
          giao.push({
            mutagen: m, a: A, b: B, dang: 'ho-ho',
            kind: `giao-${m === 'lu' ? 'loc' : m === 'quan' ? 'quyen' : m === 'ke' ? 'khoa' : 'ky'}` as GiaoPair['kind'],
            dienTruongTuongNghia: pushDienTruong(m, A, B),
          });
      }
    }
  // đồng cung: mọi cặp nguồn trong nhóm truy (kỵ: đã đủ; lu/quan/ke: cùng sao)
  for (const g of truy) {
    const srcs = g.flights.map((f) => f.source).filter((s): s is Extract<FlightSource, { kind: 'palace' }> => s.kind === 'palace');
    for (let i = 0; i < srcs.length; i++)
      for (let j = i + 1; j < srcs.length; j++)
        giao.push({
          mutagen: g.mutagen, a: srcs[i].palace, b: srcs[j].palace, dang: 'dong-cung',
          kind: `giao-${g.mutagen === 'lu' ? 'loc' : g.mutagen === 'quan' ? 'quyen' : g.mutagen === 'ke' ? 'khoa' : 'ky'}` as GiaoPair['kind'],
          dienTruongTuongNghia: [
            `${srcs[i].palace.nameVi} & ${srcs[j].palace.nameVi} giao ${MUTAGEN_VI[g.mutagen]} tại ${g.target.nameVi}`,
            ...pushDienTruong(g.mutagen, srcs[i].palace, srcs[j].palace),
          ],
        });
  }

  // 7. Hóa đến từng cung + xung + chiếu + giải kỵ + đếm kỵ theo nguồn
  const incoming: PalaceIncoming[] = palaces.map((p) => {
    const arrivals = flights.filter((f) => f.to?.index === p.index);
    const oppIdx = (p.index + 6) % 12;
    const jiXung = flights.filter((f) => f.mutagen === 'ji' && f.to?.index === oppIdx && !f.isSelf);
    const chieu = arrivals.filter((f) => f.mutagen !== 'ji' && CUNG_CHIEU.has(p.name));
    const jiNgoi = arrivals.filter((f) => f.mutagen === 'ji' && !f.isSelf).length;
    const giaiKy = jiNgoi > 0 && arrivals.some((f) => f.mutagen !== 'ji');
    return { palace: p, arrivals, jiXung, chieu, giaiKy, jiNgoi, jiLevel: kyLevel(jiNgoi) };
  });

  // 8. Trục kỵ — 6 cặp đối cung (兩頭見忌 = giao kỵ trên tuyến) + sinh–tử trục
  const kyAxes: KyAxis[] = [];
  for (let i = 0; i < 6; i++) {
    const a = byIndex.get(i)!, b = byIndex.get(i + 6)!;
    const names = new Set([a.name, b.name]);
    const sinhTu = names.has('父母') && names.has('疾厄') ? 'sinh'
      : names.has('兄弟') && names.has('仆役') ? 'tu' : null;
    const seatOf = (idx: number) =>
      flights.filter((f) => f.mutagen === 'ji' && f.to?.index === idx && !f.isSelf);
    const selfOf = (idx: number) =>
      flights.filter((f) => f.mutagen === 'ji' && f.to?.index === idx && f.isSelf);
    const jiCount = seatOf(a.index).length + seatOf(b.index).length;
    const tuHoaJi = selfOf(a.index).length + selfOf(b.index).length;
    kyAxes.push({ a, b, jiCount, tuHoaJi, luongDauKienKy: jiCount >= 2, level: kyLevel(jiCount), sinhTu });
  }

  return {
    options, palaces, palaceByRole, shengNianStem, flights, chains, tuHoa,
    truy, dongSaoDaHoa, giao, incoming, kyAxes,
  };
}

/**
 * Đắc sở / bất đắc sở cho 1 phi hóa Kỵ đã lạc — theo chủ đề.
 * 'tai' (tài lợi): kỵ vào Điền tam = 藏 đắc | vào Giao tam = 失 bất đắc.
 * 'nhan-tinh': đảo — Giao tam = 惜情重義 đắc | Điền tam = 利己存私 thất.
 */
export function danhGiaDatSo(f: Flight, topic: 'tai' | 'nhan-tinh' = 'tai'): 'dac' | 'that' | 'trung-lap' | null {
  if (f.mutagen !== 'ji' || !f.to?.tamPhuong) return null;
  const { tamPhuong } = f.to;
  const dacGroup = topic === 'tai' ? 'dien' : 'giao';
  const thatGroup = topic === 'tai' ? 'giao' : 'dien';
  if (tamPhuong === dacGroup) return 'dac';
  if (tamPhuong === thatGroup) return 'that';
  return 'trung-lap';
}

/** Render chuỗi thành câu tiếng Việt: "Mệnh(Mậu) ─Lộc Tham Lang→ Tài Bạch ─Kỵ Liêm Trinh→ Thiên Di". */
export function chainToText(c: LuongChain): string {
  const head = `${srcLabel(c.source)}${c.source.kind === 'palace' ? `(${STEM_VI[c.source.palace.stem]})` : ''}`;
  const parts = c.legs.map((f) => `─${MUTAGEN_VI[f.mutagen]} ${f.starVi}→ ${pLabel(f.to)}`);
  const truyTxt = c.truy.length ? `  ⤚truy:${c.truy.map((f) => `${srcLabel(f.source)} ${MUTAGEN_VI[f.mutagen]}`).join(' + ')}` : '';
  const cont = c.continueVia?.isSelf ? '  ⇉tiếp:tự-hóa(lộ)' : c.continueVia?.to ? `  ⇉tiếp:${pLabel(c.continueVia.to)}` : '';
  const flag = c.flags.length ? `  [${c.flags.join(', ')}]` : '';
  return `${head} ${parts.join(' ')}${truyTxt}${cont}${flag}`;
}

/** Tóm tắt nhanh toàn phân tích dạng text (debug/luận thô). */
export function summarizeLuongPhai(a: LuongPhaiAnalysis): string {
  const lines: string[] = [];
  lines.push(`Sinh niên can: ${STEM_VI[a.shengNianStem]} | ngã cung: ${a.options.woGong} | topic: ${a.options.topic}`);
  lines.push(`Phi hóa: ${a.flights.length} | Chuỗi: ${a.chains.length} | Tự hóa: ${a.tuHoa.length}`);
  lines.push(`Truy: ${a.truy.length} nhóm | Đồng sao đa hóa: ${a.dongSaoDaHoa.length} | Giao: ${a.giao.length}`);
  const kyKept = a.flights.filter((f) => f.mutagen === 'ji' && f.jiChu === 'nhap').length;
  const kyOut = a.flights.filter((f) => f.mutagen === 'ji' && f.jiChu !== 'nhap').length;
  lines.push(`Kỵ nhập (giữ): ${kyKept} | Kỵ xuất (lộ): ${kyOut}`);
  const truyChains = a.chains.filter((c) => c.truy.length);
  if (truyChains.length) lines.push(`Chuỗi có truy tại chốt: ${truyChains.length}`);
  for (const ax of a.kyAxes.filter((x) => x.luongDauKienKy)) {
    const tag = ax.sinhTu ? ` [${ax.sinhTu === 'sinh' ? 'SINH trục' : 'TỬ trục'}]` : '';
    lines.push(`  ⚠ ${ax.a.nameVi}–${ax.b.nameVi}: lưỡng đầu kiến kỵ (${ax.jiCount} kỵ${ax.tuHoaJi ? ` +${ax.tuHoaJi} tự hóa` : ''}, mức ${KY_LEVEL_VI[ax.level!]})${tag}`);
  }
  for (const d of a.dongSaoDaHoa) {
    if (!d.locTuyKyTau) continue;
    lines.push(`  ⚠ ${d.starVi} @ ${d.at.nameVi}: lộc tùy kỵ tẩu — ${srcLabel(d.locTuyKyTau.luSource)} gia bội THẤT, ${srcLabel(d.locTuyKyTau.jiSource)} gia bội ĐẮC`);
  }
  for (const p of a.incoming.filter((x) => x.giaiKy))
    lines.push(`  ✓ ${p.palace.nameVi}: giải kỵ (cát hóa đến nơi ngồi kỵ)`);
  for (const p of a.palaces.filter((x) => x.thienLaDiaVong))
    lines.push(`  · ${p.nameVi}: ${p.thienLaDiaVong === 'thien-la' ? 'Thiên La' : 'Địa Võng'} (${p.name})`);
  return lines.join('\n');
}
