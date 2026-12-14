/**
 * KHAM_THIEN — tầng phân tích Khâm Thiên tứ hóa (欽天四化) theo Hứa Thuyên Nhân
 * 《欽天四化紫微斗數基礎》+《紫微斗數命理學正解》.
 *
 * Khác Lương phái (chuỗi lộc/kỵ chuyển, truy hóa): Khâm Thiên đọc theo
 *   - lai nhân cung (來因宮): cung của can năm sinh — gốc sinh niên tứ hóa
 *   - thể/dụng: sinh niên tứ hóa = thể (tiên thiên định số);
 *     phi cung + tự hóa = dụng (hậu thiên biến số)
 *   - tự hóa / thị đồng tự hóa = "dụng thần trong dụng thần"
 *   - hóa kỵ theo decision tree: thu tàng/quản thúc/khuy khiếm/duyên bạc
 *     + lục nội/ngoại định tài được mất
 *   - song tượng (雙象): hai hóa cùng hội một cung
 *   - phi cung bát đại nguyên tắc: kỵ xung đối cung kiến hung,
 *     lộc quyền khoa chiếu đối cung kiến cát; phàm kỵ xung Mệnh tất kiến hung
 *
 * Engine TẦNG BẢN MỆNH (tĩnh) — đại hạn/lưu niên (ứng kỳ) là phase sau.
 * Nguồn methodology: references/qintian-sihua/references (13 topics + verified-supplements).
 */

import {
  analyzeLuongPhai, ROLE_ORDER, MUTAGEN_VI, PALACE_VI, STEM_VI, STAR_VI,
  type Flight, type LuongPhaiAnalysis, type MutagenKind, type PalaceRef,
} from './luong-phai.ts';
import type { StemKey } from './sihua-tables.ts';
import { STEM_HAN } from './sihua-tables.ts';
import { xiangById, xiangPairText } from './luong-672.ts';

// ─── Lai nhân cung (來因宮) ──────────────────────────────────────────────

/**
 * Chi của lai nhân cung theo can năm — cố định do ngũ hồ độn:
 * can năm luôn rơi vào đúng 1 chi. Tý/Sửu trùng can Dần/Mão nên không lấy.
 * Nguồn: Hứa Thuyên Nhân《命理學正解(二)》+ dịch phái dễ-đức-hiên (verified-supplements A级).
 */
export const LAI_NHAN_BRANCH: Record<StemKey, string> = {
  jiaHeavenly: '戌', yiHeavenly: '酉', bingHeavenly: '申', dingHeavenly: '未', wuHeavenly: '午',
  jiHeavenly: '巳', gengHeavenly: '辰', xinHeavenly: '卯', renHeavenly: '寅', guiHeavenly: '亥',
};

export const BRANCH_VI: Record<string, string> = {
  子: 'Tý', 丑: 'Sửu', 寅: 'Dần', 卯: 'Mão', 辰: 'Thìn', 巳: 'Tỵ',
  午: 'Ngọ', 未: 'Mùi', 申: 'Thân', 酉: 'Dậu', 戌: 'Tuất', 亥: 'Hợi',
};

// ─── Hà đồ phối cung (河圖) — sinh thái không gian ───────────────────────

/**
 * Ngũ trục hà đồ theo role index (命0 兄1 夫2 子3 財4 疾5 遷6 友7 官8 田9 福10 父11):
 *   一六共宗: Mệnh–Tật · 二七同道: Huynh–Di · 三八為朋: Phu–Nô
 *   四九為友: Tử–Quan · 五十同途: Tài–Điền
 * Phúc(10) quy về Mệnh axis, Phụ(11) quy về Huynh axis (11即1, 12即2).
 * 生數 (1-5): thành viên đầu mỗi trục = thể.
 */
export const HA_DO_AXES: { a: number; b: number; label: string; note: string }[] = [
  { a: 0, b: 5, label: '一六共宗', note: 'Mệnh–Tật đồng tông' },
  { a: 1, b: 6, label: '二七同道', note: 'Huynh–Di đồng đạo' },
  { a: 2, b: 7, label: '三八為朋', note: 'Phu–Nô vi bằng' },
  { a: 3, b: 8, label: '四九為友', note: 'Tử–Quan vi hữu' },
  { a: 4, b: 9, label: '五十同途', note: 'Tài–Điền đồng đồ' },
];

/** Trục hà đồ của một role (Phúc→trục Mệnh, Phụ→trục Huynh). */
export function haDoAxisOf(role: number): (typeof HA_DO_AXES)[number] {
  const m = role >= 10 ? role - 10 : role;
  return HA_DO_AXES.find((x) => x.a === m || x.b === m)!;
}

const opp = (role: number): number => (role + 6) % 12;

// ─── Phân tổ 12 cung (lục nội/ngoại, âm dương, thể dụng, thân sự) ────────

const R = (name: string) => ROLE_ORDER.indexOf(name as never);

/** 六內宮 — ngã cung, tự mình chưởng khống: 命財疾官田福 */
export const LUC_NOI = new Set([R('命宫'), R('财帛'), R('疾厄'), R('官禄'), R('田宅'), R('福德')]);
/** 六外宮 — tha cung, ngoại giới: 兄夫子遷友父 */
export const LUC_NGOAI = new Set([R('兄弟'), R('夫妻'), R('子女'), R('迁移'), R('交友'), R('父母')]);
/** 六陽宮 (động/thiểu/cận): 命夫財遷官福 */
export const LUC_DUONG = new Set([R('命宫'), R('夫妻'), R('财帛'), R('迁移'), R('官禄'), R('福德')]);
/** 六陰宮 (tĩnh/đa/viễn): 兄子疾友田父 */
export const LUC_AM = new Set([R('兄弟'), R('子女'), R('疾厄'), R('交友'), R('田宅'), R('父母')]);
/** 六體宮: 命夫疾田福父 */
export const LUC_THE = new Set([R('命宫'), R('夫妻'), R('疾厄'), R('田宅'), R('福德'), R('父母')]);
/** 六用宮: 兄子財遷官友 */
export const LUC_DUNG = new Set([R('兄弟'), R('子女'), R('财帛'), R('迁移'), R('官禄'), R('交友')]);
/** 六親宮 (nhân vị): 命兄夫子友父 */
export const LUC_THAN = new Set([R('命宫'), R('兄弟'), R('夫妻'), R('子女'), R('交友'), R('父母')]);
/** 六事宮: 財疾遷官田福 */
export const LUC_SU = new Set([R('财帛'), R('疾厄'), R('迁移'), R('官禄'), R('田宅'), R('福德')]);

export function palaceGroups(role: number): string[] {
  const out: string[] = [];
  out.push(LUC_NOI.has(role) ? 'lục nội' : 'lục ngoại');
  out.push(LUC_DUONG.has(role) ? 'dương' : 'âm');
  out.push(LUC_THE.has(role) ? 'thể' : 'dụng');
  out.push(LUC_THAN.has(role) ? 'nhân vị (lục thân)' : 'sự vị (lục sự)');
  return out;
}

// ─── Song tượng (雙象) ───────────────────────────────────────────────────

export type SongTuongPair = 'lu-quan' | 'lu-ke' | 'quan-ke' | 'lu-ji' | 'quan-ji' | 'ke-ji';

export const SONG_TUONG_NGHIA: Record<SongTuongPair, { nhan: string; suVat: string }> = {
  'lu-quan': {
    nhan: 'nhị độ nhân duyên, phiếm thủy đào hoa (không chuyên tình)',
    suVat: 'sự nghiệp đa nguyên hóa, xuyên ngành xuyên nghề, tài quan giai mỹ',
  },
  'lu-ke': {
    nhan: 'đào hoa lành tính, giao hữu văn giáo',
    suVat: 'tài văn giáo, sự nghiệp liên quan giáo dục/văn hóa',
  },
  'quan-ke': {
    nhan: 'chuyên môn kỹ thuật, tài nghệ; một hiển một ẩn, một trước một sau',
    suVat: 'tượng nhị số nhất — lập thân bằng chuyên kỹ',
  },
  'lu-ji': {
    nhan: '—',
    suVat: 'phục hồi đại, biến hóa đại, chu chuyển đại (nhân sinh đánh đu); thường theo song kỵ luận đại hung',
  },
  'quan-ji': {
    nhan: 'đến gấp đi mau; hôn hậu đàm luyến ái (sau cưới mới yêu); kết thúc nhất đao lưỡng đoạn',
    suVat: 'không văn bằng mà có kỹ thuật; phòng giao thông ngoài ý muốn',
  },
  'ke-ji': {
    nhan: 'ngẫu đoạn ti liên, dây dưa thị phi, kéo dài không dứt',
    suVat: 'thượng ban cách — giáo dục/khoa kỹ/phục vụ',
  },
};

export function songTuongKey(a: MutagenKind, b: MutagenKind): SongTuongPair | null {
  const pair = [a, b].sort().join('-');
  const map: Record<string, SongTuongPair> = {
    'lu-quan': 'lu-quan', 'ke-lu': 'lu-ke', 'ke-quan': 'quan-ke',
    'ji-lu': 'lu-ji', 'ji-quan': 'quan-ji', 'ji-ke': 'ke-ji',
  };
  return map[pair] ?? null;
}

// ─── Kiểu dữ liệu phân tích ─────────────────────────────────────────────

export interface LaiNhan {
  palace: PalaceRef;
  opposite: PalaceRef;
  branch: string;
  stemHan: string;
  axisLabel: string;
  /** sinh thái không gian — 4 cung hà đồ (trục + 2 đối cung) */
  sinhThai: {
    the: PalaceRef;      // 體 — thành viên sinh số của trục
    dung: PalaceRef;     // 用 — đối cung của thể
    palaces: PalaceRef[]; // 4 cung: [the, pairPartner, dung, oppPartner]
  };
}

export interface TheTuHoa {
  mutagen: MutagenKind;
  star: string;
  starVi: string;
  landing: PalaceRef | null;
  groups: string[];        // lục nội/ngoại… của cung lạc
  xiangText: string | null; // tượng 672 sinh niên (tượng y cung giải)
  isLaiNhanPalace: boolean;
}

export interface TuHoaItem {
  palace: PalaceRef;
  mutagen: MutagenKind;
  star: string;
  starVi: string;
  kind: 'tu-hoa' | 'thi-dong-tu-hoa';
  xiangText: string | null; // chỉ tự hóa đúng có tượng 672
}

export interface SongTuongHit {
  palace: PalaceRef;
  pair: SongTuongPair;
  members: { mutagen: MutagenKind; source: string; the: boolean }[];
  nghia: { nhan: string; suVat: string };
  /** true nếu là va chạm thể-dụng (伏象逢交易象 — nguyên tắc 7) */
  theDungCollision: boolean;
}

export type KySituation =
  | 'thu-tang'     // 收藏/冬藏 — kỵ nhập lục nội (tài ngữ cảnh) = được
  | 'pha-tai'      // kỵ nhập lục ngoại (tài ngữ cảnh) = mất
  | 'quan-thuc'    // nhân vị kỵ nhập nhân vị = quản thúc
  | 'khuy-khiem'   // kỵ nhập lục thân = khuy khiếm
  | 'duyen-bac'    // kỵ nhập Di/phi nhân vị = duyên bạc
  | 'xung-menh';   // kỵ tọa Di xung Mệnh = hung (nguyên tắc 5)

export interface KyPhanTich {
  flight: Flight;
  situations: { kind: KySituation; note: string }[];
  /** đối cung bị xung */
  xungPalace: PalaceRef | null;
}

export interface PhiCungItem {
  palace: PalaceRef;
  stemHan: string;
  flights: (Flight & { xiangText: string | null })[];
  hasTuHoa: boolean;
  /** cung có sinh niên tứ hóa lạc vào (phục tượng) */
  theHoaHere: MutagenKind[];
}

export interface KhamThienAnalysis {
  luong: LuongPhaiAnalysis;
  laiNhan: LaiNhan;
  /** sinh niên tứ hóa = thể, kèm tượng giải + phân tổ */
  theTuHoa: TheTuHoa[];
  /** tự hóa + thị đồng tự hóa toàn bàn */
  tuHoaList: TuHoaItem[];
  /** phi cung theo từng cung — tĩnh động hợp tham */
  phiByPalace: PhiCungItem[];
  /** song tượng phát hiện trên bàn */
  songTuong: SongTuongHit[];
  /** hóa kỵ decision tree cho mọi kỵ phi/lạc */
  kyPhanTich: KyPhanTich[];
  /** cảnh báo kỵ xung Mệnh (nguyên tắc trọng yếu nhất) */
  kyXungMenh: KyPhanTich[];
}

// ─── Engine ─────────────────────────────────────────────────────────────

function roleOf(p: PalaceRef): number {
  return p.role;
}

export function analyzeKhamThien(astrolabe: Parameters<typeof analyzeLuongPhai>[0], opts: Parameters<typeof analyzeLuongPhai>[1] = {}): KhamThienAnalysis {
  const luong = analyzeLuongPhai(astrolabe, opts);
  const { palaces, flights, shengNianStem } = luong;
  const byRole = (r: number): PalaceRef => palaces.find((p) => p.role === r)!;
  const oppPalace = (p: PalaceRef): PalaceRef => byRole(opp(roleOf(p)));

  // 1. Lai nhân cung: cung tọa chi của can năm sinh
  const lnBranch = LAI_NHAN_BRANCH[shengNianStem];
  const lnPalace = palaces.find((p) => p.branch === lnBranch)!;
  const axis = haDoAxisOf(roleOf(lnPalace));
  const theRole = axis.a;
  const sinhThaiPalaces = [axis.a, axis.b, opp(axis.a), opp(axis.b)]
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .map(byRole);
  const laiNhan: LaiNhan = {
    palace: lnPalace,
    opposite: oppPalace(lnPalace),
    branch: lnBranch,
    stemHan: STEM_HAN[shengNianStem],
    axisLabel: axis.label,
    sinhThai: { the: byRole(theRole), dung: byRole(opp(theRole)), palaces: sinhThaiPalaces },
  };

  // 2. Sinh niên tứ hóa = thể — tượng y cung giải (672 sheng)
  const shengFlights = flights.filter((f) => f.source.kind === 'sheng-nian');
  const theTuHoa: TheTuHoa[] = shengFlights.map((f) => ({
    mutagen: f.mutagen,
    star: f.star,
    starVi: f.starVi,
    landing: f.to,
    groups: f.to ? palaceGroups(roleOf(f.to)) : [],
    xiangText: f.to ? xiangById(`sheng:${f.mutagen}@${f.to.name}`)?.text ?? null : null,
    isLaiNhanPalace: f.to?.index === lnPalace.index,
  }));

  // 3. Tự hóa / thị đồng tự hóa inventory
  const tuHoaList: TuHoaItem[] = [];
  for (const f of flights) {
    if (f.source.kind !== 'palace') continue;
    if (f.isSelf) {
      tuHoaList.push({
        palace: f.source.palace, mutagen: f.mutagen, star: f.star, starVi: f.starVi,
        kind: 'tu-hoa',
        xiangText: xiangById(`tu:${f.source.palace.name}:${f.mutagen}`)?.text ?? null,
      });
    } else if (f.isOppositeSource) {
      tuHoaList.push({
        palace: f.source.palace, mutagen: f.mutagen, star: f.star, starVi: f.starVi,
        kind: 'thi-dong-tu-hoa', xiangText: null,
      });
    }
  }

  // 4. Phi cung theo cung — tĩnh động hợp tham
  const phiByPalace: PhiCungItem[] = palaces
    .filter((p) => p.role >= 0)
    .sort((a, b) => a.role - b.role)
    .map((p) => {
      const fs = flights
        .filter((f) => f.source.kind === 'palace' && f.source.palace.index === p.index)
        .map((f) => ({
          ...f,
          xiangText: f.to && !f.isSelf && f.to.role >= 0
            ? xiangPairText(p.name, f.to.name, f.mutagen)
            : f.isSelf
              ? xiangById(`tu:${p.name}:${f.mutagen}`)?.text ?? null
              : null,
        }));
      const theHoaHere = shengFlights.filter((sf) => sf.to?.index === p.index).map((sf) => sf.mutagen);
      return {
        palace: p,
        stemHan: STEM_HAN[p.stem],
        flights: fs,
        hasTuHoa: fs.some((f) => f.isSelf),
        theHoaHere,
      };
    });

  // 5. Song tượng — hội tụ ≥2 loại hóa khác nhau vào cùng cung
  //    (bao gồm va chạm thể-dụng: phi cung động tượng lạc vào cung có phục tượng sinh niên)
  const songTuong: SongTuongHit[] = [];
  for (const p of palaces) {
    if (p.role < 0) continue;
    const landing = flights.filter((f) => f.to?.index === p.index);
    const types = new Set(landing.map((f) => f.mutagen));
    if (types.size < 2) continue;
    const hasThe = landing.some((f) => f.source.kind === 'sheng-nian');
    const hasDung = landing.some((f) => f.source.kind === 'palace');
    const theDungCollision = hasThe && hasDung;
    // mọi cặp 2 loại khác nhau
    const arr = [...types];
    for (let i = 0; i < arr.length; i++)
      for (let j = i + 1; j < arr.length; j++) {
        const key = songTuongKey(arr[i], arr[j]);
        if (!key) continue;
        const members = landing
          .filter((f) => f.mutagen === arr[i] || f.mutagen === arr[j])
          .map((f) => ({
            mutagen: f.mutagen,
            source: f.source.kind === 'sheng-nian'
              ? `sinh niên (${STEM_HAN[shengNianStem]})`
              : `${f.source.palace.nameVi} (${STEM_HAN[f.source.palace.stem]})`,
            the: f.source.kind === 'sheng-nian',
          }));
        songTuong.push({ palace: p, pair: key, members, nghia: SONG_TUONG_NGHIA[key], theDungCollision });
      }
  }

  // 6. Hóa kỵ decision tree
  const menhRole = R('命宫');
  const taiRole = R('财帛');
  const kyPhanTich: KyPhanTich[] = [];
  for (const f of flights) {
    if (f.mutagen !== 'ji' || !f.to || f.to.role < 0) continue;
    const situations: KyPhanTich['situations'] = [];
    const toRole = roleOf(f.to);
    const srcRole = f.source.kind === 'palace' ? roleOf(f.source.palace) : -1;
    const srcVi = f.source.kind === 'sheng-nian' ? 'sinh niên' : f.source.palace.nameVi;
    const toVi = f.to.nameVi;

    // tài ngữ cảnh: nguồn Tài Bạch (hoặc sinh niên luận tài) — lục nội/ngoại
    if (srcRole === taiRole) {
      if (LUC_NOI.has(toRole))
        situations.push({ kind: 'thu-tang', note: `Tài Bạch kỵ nhập ${toVi} (lục nội) = thu tàng/đông tàng — ĐƯỢC TÀI, hợp khởi nghiệp/đầu tư` });
      else
        situations.push({ kind: 'pha-tai', note: `Tài Bạch kỵ nhập ${toVi} (lục ngoại) = PHÁ TÀI — nên bảo thủ, lấy thời gian đổi không gian` });
    }
    // nhân vị kỵ nhập nhân vị = quản thúc
    if (srcRole >= 0 && LUC_THAN.has(srcRole) && LUC_THAN.has(toRole) && srcRole !== toRole)
      situations.push({ kind: 'quan-thuc', note: `${srcVi} kỵ nhập ${toVi} — nhân vị kỵ nhập nhân vị: người ${srcVi} hay QUẢN THÚC người ${toVi}` });
    // kỵ nhập lục thân = khuy khiếm (sinh niên tọa hoặc phi nhập)
    if (LUC_THAN.has(toRole) && !(srcRole >= 0 && LUC_THAN.has(srcRole) && srcRole !== toRole))
      situations.push({ kind: 'khuy-khiem', note: `Kỵ lạc ${toVi} (lục thân) — tiềm ý thức KHUY KHIẾM với người thân đó, dễ nịnh yêu` });
    // duyên bạc: kỵ nhập Di hoặc phi nhân vị
    if (toRole === R('迁移'))
      situations.push({ kind: 'duyen-bac', note: `Kỵ nhập Thiên Di — duyên bạc/bất thuận, nhân sinh quan giá trị quan chênh lệch (không tất hình khắc)` });
    // xung: kỵ tọa cung này xung đối cung — trọng yếu nhất là xung Mệnh
    const xungP = oppPalace(f.to);
    const isXungMenh = roleOf(xungP) === menhRole;
    if (isXungMenh)
      situations.push({ kind: 'xung-menh', note: `${srcVi} hóa kỵ tọa ${toVi} XUNG MỆNH — phàm kỵ xung Mệnh tất kiến hung tượng (nguyên tắc 5); xem ${srcVi} hóa Lộc lạc cung nào để biết căn nguyên` });

    // nguyên tắc 2: 化忌沖對宮見凶 — mọi kỵ đều xung đối cung, luôn liệt kê
    kyPhanTich.push({ flight: f, situations, xungPalace: xungP });
  }
  const kyXungMenh = kyPhanTich.filter((k) => k.situations.some((s) => s.kind === 'xung-menh'));

  return { luong, laiNhan, theTuHoa, tuHoaList, phiByPalace, songTuong, kyPhanTich, kyXungMenh };
}

// ─── Helpers hiển thị ────────────────────────────────────────────────────

export const KY_SITUATION_VI: Record<KySituation, string> = {
  'thu-tang': 'Thu tàng (được tài)',
  'pha-tai': 'Phá tài',
  'quan-thuc': 'Quản thúc',
  'khuy-khiem': 'Khuy khiếm',
  'duyen-bac': 'Duyên bạc',
  'xung-menh': 'Kỵ xung Mệnh',
};

export { MUTAGEN_VI, PALACE_VI, STEM_VI, STAR_VI };
