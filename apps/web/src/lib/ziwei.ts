/**
 * Helpers tử vi: giờ sinh + compute chart phục vụ phân tích Lương phái.
 */
import { astro } from 'iztro';
import { Solar } from 'lunar-typescript';
import { analyzeKhamThien, analyzeLuongPhai, toIztroConfig, solar2vnLunar, parseYmd, zzBrightness, zzHuaBrightness, vnBrightness, vnHuaBrightness, type AnSaoProfile, type KhamThienAnalysis, type LuongPhaiAnalysis } from '@school/index.ts';

/** timeIndex iztro: 0 = Tý sớm (0–1h) … 11 = Hợi (21–23h), 12 = Tý muộn (23–24h). */
export const GIO_SINH: { index: number; label: string }[] = [
  { index: 0, label: 'Tý sớm (0–1h)' },
  { index: 1, label: 'Sửu (1–3h)' },
  { index: 2, label: 'Dần (3–5h)' },
  { index: 3, label: 'Mão (5–7h)' },
  { index: 4, label: 'Thìn (7–9h)' },
  { index: 5, label: 'Tỵ (9–11h)' },
  { index: 6, label: 'Ngọ (11–13h)' },
  { index: 7, label: 'Mùi (13–15h)' },
  { index: 8, label: 'Thân (15–17h)' },
  { index: 9, label: 'Dậu (17–19h)' },
  { index: 10, label: 'Tuất (19–21h)' },
  { index: 11, label: 'Hợi (21–23h)' },
  { index: 12, label: 'Tý muộn (23–24h)' },
];

export interface BirthInput {
  dateStr: string;          // YYYY-MM-DD dương lịch
  timeIndex: number;
  gender: 'male' | 'female';
}

/** Hệ lịch âm khi an sao: 'vn' điểm sóc UTC+7 (Hồ Ngọc Đức), 'cn' lịch TQ gốc của engine. */
export type CalSystem = 'vn' | 'cn';

/**
 * Chọn kiểu nạp ngày cho iztro theo âm lịch VN (điểm sóc giờ UTC+7).
 * iztro convert solar→âm bằng lịch TQ (UTC+8) nên ngày biên sóc lệch 1 ngày,
 * thậm chí lệch tháng/năm âm (điển hình Tết 1985: VN 21/1, TQ 20/2).
 * Khi âm VN == âm TQ thì giữ 'solar' như cũ; lệch thì nạp âm VN trực tiếp —
 * iztro qua vòng lunar→solar→lunar TQ nhưng số âm lịch được bảo toàn,
 * toàn bộ an sao theo tháng/ngày âm do đó đúng chuẩn VN.
 */
function iztroDateOption(birth: BirthInput, cal: CalSystem): { type: 'solar' | 'lunar'; dateStr: string; isLeapMonth?: boolean } {
  if (cal === 'cn') return { type: 'solar', dateStr: birth.dateStr };
  try {
    const { y, m, d } = parseYmd(birth.dateStr);
    const vn = solar2vnLunar(d, m, y, 7);
    const cn = Solar.fromYmd(y, m, d).getLunar();
    const same = vn.year === cn.getYear()
      && vn.month === Math.abs(cn.getMonth())
      && vn.day === cn.getDay()
      && vn.isLeap === (cn.getMonth() < 0);
    if (same) return { type: 'solar', dateStr: birth.dateStr };
    return {
      type: 'lunar',
      dateStr: `${vn.year}-${vn.month}-${vn.day}`,
      isLeapMonth: vn.isLeap,
    };
  } catch {
    return { type: 'solar', dateStr: birth.dateStr };
  }
}

/** withOptions theo lịch VN; nếu âm VN không tồn tại trong lịch TQ (tháng nhuận lệch) thì về 'solar'. */
function buildAstro(birth: BirthInput, profile: AnSaoProfile, language: 'zh-CN' | 'vi-VN', cal: CalSystem, zzSihua = false) {
  const base = {
    timeIndex: birth.timeIndex,
    gender: birth.gender,
    language,
    config: toIztroConfig(profile.options, zzSihua) as never,
  };
  const opt = iztroDateOption(birth, cal);
  try {
    const chart = astro.withOptions({ ...base, ...opt });
    if (opt.type === 'lunar') {
      // lunar2solar TQ trả ngày dương lệch — ghi đè lại ngày sinh thật để hiển thị
      const { y, m, d } = parseYmd(birth.dateStr);
      (chart as { solarDate?: string }).solarDate = `${y}-${m}-${d}`;
    }
    return chart;
  } catch {
    return astro.withOptions({ ...base, type: 'solar' as const, dateStr: birth.dateStr });
  }
}

/** Chart zh-CN để phân tích (tên cung/sao Hán canonical) + analyzeLuongPhai. */
export function computeLuongPhai(birth: BirthInput, profile: AnSaoProfile, cal: CalSystem = 'vn', zzSihua = false): LuongPhaiAnalysis {
  const chart = buildAstro(birth, profile, 'zh-CN', cal, zzSihua);
  return analyzeLuongPhai(chart as never, { zzSihua });
}


/** Chart zh-CN + phân tích Khâm Thiên tứ hóa. */
export function computeKhamThien(birth: BirthInput, profile: AnSaoProfile, cal: CalSystem = 'vn', zzSihua = false): KhamThienAnalysis {
  return computeKhamThienFull(birth, profile, cal, zzSihua).kt;
}

/** Phân tích Khâm Thiên + chart vi-VN (tên cung/sao/can chi tiếng Việt) để vẽ lá số. */
export function computeKhamThienFull(birth: BirthInput, profile: AnSaoProfile, cal: CalSystem = 'vn', zzSihua = false) {
  const zhChart = buildAstro(birth, profile, 'zh-CN', cal, zzSihua);
  const viChart = buildAstro(birth, profile, 'vi-VN', cal, zzSihua);
  return { kt: analyzeKhamThien(zhChart as never, { zzSihua }), viChart: viChart as never as ViChartLike };
}

/** Shape tối thiểu của chart vi-VN dùng để vẽ lá số tứ hóa. */
export interface ViChartLike {
  palaces: {
    index: number;
    name: string;
    heavenlyStem: string;
    earthlyBranch: string;
    isBodyPalace?: boolean;
    majorStars?: { name: string; mutagen?: string; brightness?: string }[];
    minorStars?: { name: string; mutagen?: string; brightness?: string }[];
    adjectiveStars?: { name: string; brightness?: string; type?: string }[];
    changsheng12?: string;
    boshi12?: string;
    jiangqian12?: string;
    suiqian12?: string;
    ages?: number[];
    decadal?: { range?: [number, number] };
  }[];
  solarDate?: string;
  lunarDate?: string;
  chineseDate?: string;
  time?: string;
  timeRange?: string;
  gender?: string;
  sign?: string;
  zodiac?: string;
  earthlyBranchOfSoulPalace?: string;
  earthlyBranchOfBodyPalace?: string;
  soul?: string;
  body?: string;
  fiveElementsClass?: string;
}

/** Chart vi-VN thuần để vẽ lá số. */
export function computeViChart(birth: BirthInput, profile: AnSaoProfile, cal: CalSystem = 'vn', zzSihua = false): ViChartLike {
  const chart = buildAstro(birth, profile, 'vi-VN', cal, zzSihua) as never as ViChartLike;
  // Hàm Trì (咸池): Nam phái VN gọi Đào Hoa (mộc xanh) — đổi tên; Trung Châu
  // giữ nguyên Hàm Trì, không nhuộm ngũ hành (mực đen — không có trong bảng wx).
  const renameDaoHoa = profile.id !== 'trung-chau';
  for (const p of chart.palaces) {
    for (const arr of [p.majorStars, p.minorStars, p.adjectiveStars]) {
      for (const st of arr ?? []) {
        if (renameDaoHoa && st.name === 'Hàm Trì') st.name = 'Đào Hoa';
        // iztro vi-VN viết sai chính tả — đúng là Phượng Các (鳳閣)
        if (st.name === 'Phụng Các') st.name = 'Phượng Các';
      }
    }
    // hệ tướng tinh (jiangqian12) cũng có 咸池 dạng string — đổi luôn,
    // dedupe trong TamHopChart sẽ gộp thành 1 sao duy nhất
    if (renameDaoHoa) {
      for (const k of ['boshi12', 'jiangqian12', 'suiqian12'] as const) {
        if (p[k] === 'Hàm Trì') p[k] = 'Đào Hoa';
      }
    }
    // Sao đầu vòng thái tuế: iztro đặt tên 岁建 (Tuế Kiện) nhưng khẩu quyết
    // Vương Đình Chi #39 viết "太岁晦气丧门起" — sao đầu vòng chính là Thái Tuế
    // (cùng một sao, cùng vị trí cung chi năm) — cả hai hệ đều hiển thị Thái Tuế.
    if (p.suiqian12 === 'Tuế Kiện') p.suiqian12 = 'Thái Tuế';
    // vòng thái tuế: đổi tên gốc Hán/Đài của iztro sang tên VN truyền thống
    // (Thiếu Dương, Thiếu Âm, Tử Phù, Phúc Đức, Trực Phù…) — kiểm chứng theo vị
    // trí trên lá số mẫu luangiaituvi.net. CHỈ áp cho suiqian12 — boshi12 có
    // Tiểu Hao/Đại Hao/Bệnh Phù là sao khác, không được đổi nhầm.
    // CHỈ Nam phái: Trung Châu giữ tên chuẩn Vương Đình Chi (Hối Khí, Tang Môn,
    // Quán Tác, Quan Phù, Tiểu Hao, Tuế Phá, Long Đức, Bạch Hổ, Thiên Đức,
    // Điếu Khách, Bệnh Phù — 歲建十二神《安星法》#39).
    if (profile.id === 'nam-phai-vn' && p.suiqian12 && SUIQIAN_VN[p.suiqian12]) p.suiqian12 = SUIQIAN_VN[p.suiqian12];
  }
  // Đẩu Quân (斗君) — phúc tinh hành Hỏa, chung cho mọi phái: từ cung chi năm
  // sinh kể tháng Giêng đếm NGHỊCH đến tháng sinh, rồi từ cung đó kể giờ Tý
  // đếm THUẬN đến giờ sinh. Khớp lasotuvi (dichCung(chiNam,-tt+gioSinh)) và
  // tuvi-neo — tháng nhuận dùng nguyên số tháng như lasotuvi.
  const rawL = (chart as unknown as { rawDates?: { lunarDate?: { lunarYear?: number; lunarMonth?: number } } })
    .rawDates?.lunarDate;
  if (rawL?.lunarYear && rawL.lunarMonth) {
    const yb = mod12(rawL.lunarYear - 4); // chi năm sinh, Tý=0
    const hIdx = birth.timeIndex === 12 ? 0 : birth.timeIndex; // giờ Tý khuya vẫn là Tý
    const dqBranch = CHI_ORD[mod12(yb - (rawL.lunarMonth - 1) + hIdx)];
    const pal = chart.palaces.find((p) => p.earthlyBranch === dqBranch);
    if (pal) (pal.minorStars ??= []).push({ name: 'Đẩu Quân' });
  }
  if (profile.id === 'nam-phai-vn') applyNamPhai(chart, birth);
  if (profile.id === 'trung-chau') applyZhongzhou(chart);
  return chart;
}

/** Trung Châu: ghi đè độ sáng theo bảng 5 thang ZZ (Miếu/Vượng/Bình/Nhàn/Hãm).
 *  Việc còn lại của an sao Trung Châu iztro đã xử lý qua algorithm='zhongzhou':
 *  mệnh chủ theo chi năm, Thiên Thương/Sứ hoán đổi âm nam dương nữ, tạp diệu
 *  (bỏ Triệt Lộ/Không Vong, thêm Long Đức/Triệt Không/Kiếp Sát/Đại Hao). */
export function applyZhongzhou(chart: ViChartLike) {
  for (const p of chart.palaces) {
    const patch = (stars?: { name: string; brightness?: string; mutagen?: string; mutagenBrightness?: string }[]) => {
      for (const st of stars ?? []) {
        const z = zzBrightness(st.name, p.earthlyBranch);
        if (z !== null) st.brightness = z;
        // tứ hóa sinh niên xếp độ sáng riêng theo cung (chuẩn ZZ tr.102) —
        // trước đây hiển thị thừa kế từ sao chủ, sai về mặt lý luận
        if (st.mutagen) {
          const kind = st.mutagen.replace(/^Hóa /, '');
          st.mutagenBrightness = zzHuaBrightness(kind, p.earthlyBranch);
        }
      }
    };
    patch(p.majorStars);
    patch(p.minorStars);
    patch(p.adjectiveStars);
  }
}

/** Index chi: Tý=0 … Hợi=11. */
const CHI_ORD = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const CHI_IDX = Object.fromEntries(CHI_ORD.map((c, i) => [c, i]));
const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** Sao iztro an nhưng mẫu Nam phái (luangiaituvi) không đặt — gỡ khỏi lá số.
 *  'Giải Thần' của iztro là 解神 theo THÁNG (月解 TQ) — tử vi VN không dùng nên gỡ;
 *  còn sao Giải Thần của VN là sao chi năm = 'Niên Giải' của iztro (年解 — Tuất khởi
 *  Tý đếm nghịch, trùng quy tắc Phượng Các nên luôn đồng cung) — giữ và đổi tên. */
const NAMPHAI_DROP = new Set([
  'Thiên Vu', 'Thiên Nguyệt', 'Thiên Phúc', 'Thiên Thọ',
  'Giải Thần', 'Âm Sát', 'Thiên Tài', 'Thiên Quan', 'Thiên Không',
]);

/** Đổi tên sao iztro sang cách viết mẫu VN (gồm cả chuỗi boshi12). */
const NAMPHAI_RENAME: Record<string, string> = {
  'Hỷ Thần': 'Hỉ Thần', 'Bác Sỹ': 'Bác Sĩ', 'Lực Sỹ': 'Lực Sĩ',
  'Đài Phụ': 'Thai Phụ',
  'Niên Giải': 'Giải Thần', // 年解 chi năm chính là Giải Thần VN — gỡ 月解 trước nên không trùng tên
};

/**
 * Lưu Hà theo can năm — bảng TVUD/Bửu Đình (mẫu luangiaituvi dùng):
 * Giáp Dậu, Ất Tuất, Bính Mùi, Đinh Thân, Mậu Tỵ, Kỷ Ngọ, Canh Mão, Tân Thìn, Nhâm Hợi, Quý Dần.
 * (Bảng Tân Biên/tracuutuvi khác ở Đinh=Thìn, Canh=Thân, Tân=Mão.)
 */
const LUU_HA_BY_STEM = ['Dậu', 'Tuất', 'Mùi', 'Thân', 'Tỵ', 'Ngọ', 'Mão', 'Thìn', 'Hợi', 'Dần'];
/** Lưu Niên Văn Tinh theo can năm (Tân Biên 8.33 = tracuutuvi "Văn Tinh"). */
const VAN_TINH_BY_STEM = ['Tỵ', 'Ngọ', 'Thân', 'Dậu', 'Thân', 'Dậu', 'Hợi', 'Tý', 'Dần', 'Mão'];
/** Cung khởi Hỏa/Linh theo cụm tam hợp chi năm (Tân Biên 8.6.3). */
const HOA_KHOI: Record<string, string> = { 'DầnNgọTuất': 'Sửu', 'ThânTýThìn': 'Dần', 'TỵDậuSửu': 'Mão', 'HợiMãoMùi': 'Dậu' };
const LINH_KHOI: Record<string, string> = { 'DầnNgọTuất': 'Mão', 'ThânTýThìn': 'Tuất', 'TỵDậuSửu': 'Tuất', 'HợiMãoMùi': 'Tuất' };

/**
 * Patch an sao Nam phái VN theo mẫu luangiaituvi + Tử Vi Đẩu Số Tân Biên ch.8:
 * - gỡ sao mẫu không an; đổi tên theo cách viết VN
 * - dời: Linh Tinh/Hỏa Tinh (chiều đếm theo âm-dương nam-nữ), Thiên Quý
 *   (từ Văn Khúc đếm NGHỊCH, lùi 1 cung), Khôi/Việt hoán đổi cho can Canh,
 *   Địa Không → hiển thị "Thiên Không" (mẫu gọi thế), bỏ 天空 theo chi năm
 * - thêm: Quốc Ấn (Lộc Tồn +8), Đường Phù (LT nghịch 8), Thiên Y (đồng cung
 *   Thiên Diêu), Lưu Hà, LN.Văn Tinh (theo can), Thiên La@Thìn, Địa Võng@Tuất
 */
function applyNamPhai(chart: ViChartLike, birth: BirthInput) {
  type Star = { name: string; mutagen?: string; brightness?: string };
  type Pal = ViChartLike['palaces'][number];
  const starArrs = (p: Pal) => [p.majorStars ?? [], p.minorStars ?? [], p.adjectiveStars ?? []] as Star[][];
  const findStarPalace = (name: string): Pal | undefined =>
    chart.palaces.find((p) => starArrs(p).some((a) => a.some((s) => s.name === name)));
  const findStar = (name: string): Star | undefined => {
    for (const p of chart.palaces) for (const a of starArrs(p)) for (const s of a) if (s.name === name) return s;
    return undefined;
  };
  const removeStar = (name: string) => {
    for (const p of chart.palaces) for (const a of starArrs(p)) {
      const i = a.findIndex((s) => s.name === name);
      if (i >= 0) { a.splice(i, 1); return; }
    }
  };
  const pushStar = (branch: string, st: Star) => {
    const pal = chart.palaces.find((p) => p.earthlyBranch === branch);
    (pal!.minorStars ??= []).push(st);
  };

  // 0) độ sáng Nam phái — bảng 5 thang Thái Thứ Lang (vn-brightness.ts), chạy TRƯỚC
  //    khi đổi tên vì bảng tra theo tên gốc iztro. Sao không có trong bảng thì xóa
  //    hẳn độ sáng QS của iztro (hệ 7 thang có Lợi/Bất — Nam phái không dùng).
  //    Hóa Kỵ có độ sáng riêng (đắc địa tại tứ khố), Lộc/Quyền/Khoa không xếp.
  for (const p of chart.palaces) {
    for (const a of starArrs(p)) for (const s of a) {
      const v = vnBrightness(s.name, p.earthlyBranch);
      s.brightness = v === null ? '' : v;
      if (s.mutagen) {
        const kind = s.mutagen.replace(/^Hóa /, '');
        (s as { mutagenBrightness?: string }).mutagenBrightness = vnHuaBrightness(kind, p.earthlyBranch);
      }
    }
  }

  // 1) gỡ + đổi tên (gỡ 'Thiên Không' = 天空 theo chi năm TRƯỚC khi đổi Địa Không→Thiên Không)
  for (const n of NAMPHAI_DROP) removeStar(n);
  for (const p of chart.palaces) {
    for (const a of starArrs(p)) for (const s of a) {
      if (NAMPHAI_RENAME[s.name]) s.name = NAMPHAI_RENAME[s.name];
      else if (s.name === 'Địa Không') s.name = 'Thiên Không';
    }
    for (const k of ['boshi12'] as const) {
      if (p[k] && NAMPHAI_RENAME[p[k]!]) p[k] = NAMPHAI_RENAME[p[k]!];
    }
  }

  // 2) dữ kiện chi nhánh
  const { y: solarY } = parseYmd(birth.dateStr);
  const vn = solar2vnLunar(parseYmd(birth.dateStr).d, parseYmd(birth.dateStr).m, solarY);
  const stemIdx = mod12(vn.year - 4) % 10; // Giáp=0 … Quý=9
  const branchIdx = mod12(vn.year - 4);    // Tý=0 … Hợi=11
  const lunarDay = (chart as unknown as { rawDates?: { lunarDate?: { lunarDay?: number } } })
    .rawDates?.lunarDate?.lunarDay ?? 1;
  const tOff = birth.timeIndex === 12 ? 0 : birth.timeIndex;
  const yang = stemIdx % 2 === 0;
  const shun = (yang && birth.gender === 'male') || (!yang && birth.gender === 'female');
  // dương nam/âm nữ: Hỏa thuận Linh nghịch; ngược lại đổi chiều (Tân Biên 8.6.3)
  const group = ['Dần', 'Ngọ', 'Tuất'].includes(CHI_ORD[branchIdx]) ? 'DầnNgọTuất'
    : ['Thân', 'Tý', 'Thìn'].includes(CHI_ORD[branchIdx]) ? 'ThânTýThìn'
    : ['Tỵ', 'Dậu', 'Sửu'].includes(CHI_ORD[branchIdx]) ? 'TỵDậuSửu' : 'HợiMãoMùi';
  const hoaTarget = CHI_ORD[mod12(CHI_IDX[HOA_KHOI[group]] + (shun ? tOff : -tOff))];
  const linhTarget = CHI_ORD[mod12(CHI_IDX[LINH_KHOI[group]] + (shun ? -tOff : tOff))];

  const moveStar = (name: string, targetBranch: string) => {
    const cur = findStarPalace(name);
    if (!cur || cur.earthlyBranch === targetBranch) return;
    const st = findStar(name)!;
    removeStar(name);
    pushStar(targetBranch, st);
  };
  moveStar('Hỏa Tinh', hoaTarget);
  moveStar('Linh Tinh', linhTarget);

  // 3) Thiên Quý: từ cung Văn Khúc kể mùng 1, đếm nghịch đến ngày sinh, lùi 1 cung
  const vkPal = findStarPalace('Văn Khúc');
  if (vkPal) {
    const tq = CHI_ORD[mod12(CHI_IDX[vkPal.earthlyBranch] - lunarDay + 2)];
    moveStar('Thiên Quý', tq);
  }

  // 4) can Canh: hoán đổi Khôi/Việt (mẫu: Khôi Mùi, Việt Sửu — ngược iztro)
  if (stemIdx === 6) {
    const khoi = findStar('Thiên Khôi'), viet = findStar('Thiên Việt');
    if (khoi) khoi.name = 'Thiên Việt_tmp';
    if (viet) viet.name = 'Thiên Khôi';
    if (khoi) khoi.name = 'Thiên Việt';
  }

  // 5) sao mẫu có mà iztro thiếu
  const ltPal = findStarPalace('Lộc Tồn');
  if (ltPal) {
    const lt = CHI_IDX[ltPal.earthlyBranch];
    pushStar(CHI_ORD[mod12(lt + 8)], { name: 'Quốc Ấn' });   // thuận đến cung thứ 9
    pushStar(CHI_ORD[mod12(lt - 7)], { name: 'Đường Phù' }); // nghịch đến cung thứ 8
  }
  const dieuPal = findStarPalace('Thiên Diêu');
  if (dieuPal) pushStar(dieuPal.earthlyBranch, { name: 'Thiên Y', brightness: findStar('Thiên Diêu')?.brightness });
  pushStar(LUU_HA_BY_STEM[stemIdx], { name: 'Lưu Hà' });
  pushStar(VAN_TINH_BY_STEM[stemIdx], { name: 'LN.Văn Tinh' });
  pushStar('Thìn', { name: 'Thiên La' });
  pushStar('Tuất', { name: 'Địa Võng' });

  // 6) Thiên Giải + Địa Giải — sao riêng của tử vi VN, an theo tháng âm:
  // Thiên Giải từ Thân kể tháng Giêng đếm THUẬN; Địa Giải từ Mùi kể tháng Giêng đếm thuận.
  // Tháng nhuận: nửa đầu theo tháng đó, sau ngày 15 tính tháng kế (lệ phổ thông VN).
  const rawLunar = (chart as unknown as { rawDates?: { lunarDate?: { lunarMonth?: number; lunarDay?: number; isLeap?: boolean } } })
    .rawDates?.lunarDate;
  const bm = rawLunar?.lunarMonth ?? 0;
  if (bm >= 1) {
    const bmEff0 = bm + (rawLunar?.isLeap && (rawLunar?.lunarDay ?? 1) > 15 ? 1 : 0);
    const bmEff = bmEff0 > 12 ? bmEff0 - 12 : bmEff0;
    pushStar(CHI_ORD[mod12(8 + bmEff - 1)], { name: 'Thiên Giải' }); // Thân=8
    pushStar(CHI_ORD[mod12(7 + bmEff - 1)], { name: 'Địa Giải' });   // Mùi=7
  }
}

/** Tên vòng thái tuế theo truyền thống VN — key là tên iztro vi-VN. */
const SUIQIAN_VN: Record<string, string> = {
  'Tuế Kiện': 'Thái Tuế',
  'Hối Khí': 'Thiếu Dương',
  'Quán Tác': 'Thiếu Âm',
  'Tiểu Hao': 'Tử Phù',
  'Đại Hao': 'Tuế Phá',
  'Thiên Đức': 'Phúc Đức',
  'Bệnh Phù': 'Trực Phù',
};

/** Tên đầy đủ của sao vận/lưu — iztro vi-VN rút gọn "Vận X" / "Lưu X". */
const VAN_FULL: Record<string, string> = {
  'Vận Dương': 'Kình Dương', 'Vận Đà': 'Đà La', 'Vận Khôi': 'Thiên Khôi', 'Vận Việt': 'Thiên Việt',
  'Vận Xương': 'Văn Xương', 'Vận Khúc': 'Văn Khúc', 'Vận Lộc': 'Lộc Tồn', 'Vận Mã': 'Thiên Mã',
  'Vận Loan': 'Hồng Loan', 'Vận Hỷ': 'Thiên Hỷ',
  'Lưu Dương': 'Kình Dương', 'Lưu Đà': 'Đà La', 'Lưu Khôi': 'Thiên Khôi', 'Lưu Việt': 'Thiên Việt',
  'Lưu Xương': 'Văn Xương', 'Lưu Khúc': 'Văn Khúc', 'Lưu Lộc': 'Lộc Tồn', 'Lưu Mã': 'Thiên Mã',
  'Lưu Loan': 'Hồng Loan', 'Lưu Hỷ': 'Thiên Hỷ',
};

export interface DecadalLuu {
  palaceIndex: number;
  stem: string;
  branch: string;
  /** 4 sao bị hóa theo can đại hạn, thứ tự [Lộc, Quyền, Khoa, Kỵ] */
  mutagen: string[];
  /** sao vận theo index cung gốc — tên đầy đủ, tough=true là sát */
  stars: { name: string; tough: boolean }[][];
}

/**
 * Sao lưu đại vận theo năm xem vận — năm đó thuộc đại hạn nào thì an sao
 * vận của hạn đó (đại hạn tính theo tuổi mụ, engine iztro tự xử lý).
 */
export interface LuuForYear {
  year: number;
  decadal: DecadalLuu | null;
  yearly: DecadalLuu | null;
  /** tiểu hạn của năm xem — cung tuổi mụ đi qua, KHÁC với cung lưu Thái Tuế
   *  (vd người sinh năm Ngọ: tiểu hạn năm Ngọ ở cung Thìn, lưu Thái Tuế ở cung Ngọ) */
  tieuhan: { palaceIndex: number; branch: string; age: number } | null;
}

/**
 * Sao lưu đại vận + lưu niên theo năm xem vận. Đại hạn là hạn chứa tuổi mụ
 * của năm đó (engine iztro tự xử lý); lưu niên theo can chi của chính năm xem.
 */
/** Sao lưu ngoài chuẩn Trung Châu — danh sách lưu diệu ZZ là khép kín
 *  (《安星法》#43: 流魁流钺流禄流羊流陀流昌流曲 + 流四化 — KHÔNG có 流马/流鸾/流喜/流年解).
 *  Tên sau khi đã qua VAN_FULL — lọc ở cả tầng vận lẫn lưu. */
const ZZ_LUU_DROP = new Set(['Thiên Mã', 'Hồng Loan', 'Thiên Hỷ', 'Niên Giải']);

export function computeLuuForYear(chart: ViChartLike, year: number, useDaoHoa = true, zzCanon = false): LuuForYear | null {
  type HLayer = {
    index: number; heavenlyStem: string; earthlyBranch: string;
    mutagen?: string[];
    stars?: { name: string; type?: string }[][];
  };
  const astroObj = chart as unknown as { horoscope?: (d: string) => {
    decadal?: HLayer;
    yearly?: HLayer & { yearlyDecStar?: { jiangqian12?: string[]; suiqian12?: string[] } };
    age?: { index: number; nominalAge: number };
  } };
  if (typeof astroObj.horoscope !== 'function' || !year) return null;
  const h = astroObj.horoscope(`${year}-06-01`);
  if (!h) return null;
  const conv = (layer?: HLayer): DecadalLuu | null => {
    if (!layer) return null;
    return {
      palaceIndex: layer.index,
      stem: layer.heavenlyStem,
      branch: layer.earthlyBranch,
      mutagen: layer.mutagen ?? [],
      stars: (layer.stars ?? []).map((arr) => arr
        .map((st) => ({
          name: VAN_FULL[st.name] ?? st.name,
          tough: st.type === 'tough',
        }))
        .filter((st) => !zzCanon || !ZZ_LUU_DROP.has(st.name))),
    };
  };
  const yearly = conv(h.yearly);
  // Lưu Đào Hoa (lưu Hàm Trì): iztro để trong hệ tướng tinh lưu, không nằm
  // trong yearly.stars — moi ra và an như sao lưu bình thường, đổi tên Đào Hoa
  if (yearly) {
    const jq = h.yearly?.yearlyDecStar?.jiangqian12 ?? [];
    const daoIdx = jq.findIndex((n) => n === 'Hàm Trì');
    if (daoIdx >= 0) {
      const arr = yearly.stars[daoIdx] ?? (yearly.stars[daoIdx] = []);
      arr.push({ name: useDaoHoa ? 'Đào Hoa' : 'Hàm Trì', tough: false });
    }
    // Tuế quân lưu: moi từ hệ tuế tinh lưu (suiqian12) — Thái Tuế xếp cột cát
    // (trung/quý), Tang Môn/Bạch Hổ cột sát. iztro đặt tên "Tuế Kiện" = Thái Tuế.
    const sq = h.yearly?.yearlyDecStar?.suiqian12 ?? [];
    const TUE_QUAN: [string, string, boolean][] = [
      ['Tuế Kiện', 'Thái Tuế', false],
      ['Tang Môn', 'Tang Môn', true],
      ['Bạch Hổ', 'Bạch Hổ', true],
    ];
    for (const [src, dst, tough] of TUE_QUAN) {
      const idx = sq.findIndex((n) => n === src);
      if (idx >= 0) {
        const arr = yearly.stars[idx] ?? (yearly.stars[idx] = []);
        arr.push({ name: dst, tough });
      }
    }
    // Lưu Thiên Khốc / Lưu Thiên Hư — Nam phái VN có an theo chi lưu niên (ZZ không:
    // danh sách lưu diệu #43 khép kín). Cùng quy tắc bản mệnh áp cho chi năm xem:
    // Khốc khởi Ngọ kể Tý đếm NGHỊCH, Hư khởi Ngọ kể Tý đếm THUẬN (đối xứng qua Ngọ,
    // năm Tý/Ngọ cả hai đồng cung tại Ngọ/Tý) — probe natal 12/12 khớp engine.
    if (!zzCanon) {
      const ybi = CHI_ORDER.indexOf(yearly.branch);
      if (ybi >= 0) {
        for (const [off, nm] of [[(6 - ybi + 12) % 12, 'Thiên Khốc'], [(6 + ybi) % 12, 'Thiên Hư']] as const) {
          const pi = chart.palaces.findIndex((pp) => pp.earthlyBranch === CHI_ORDER[off]);
          if (pi >= 0) {
            const arr = yearly.stars[pi] ?? (yearly.stars[pi] = []);
            arr.push({ name: nm, tough: true });
          }
        }
      }
    }
  }
  const tieuhan = h.age && chart.palaces[h.age.index]
    ? { palaceIndex: h.age.index, branch: chart.palaces[h.age.index]!.earthlyBranch, age: h.age.nominalAge }
    : null;
  return { year, decadal: conv(h.decadal), yearly, tieuhan };
}

export type NguyetHan = {
  month: number; // tháng âm đang xem 1–12
  method: 'tieuhan' | 'dauquan';
  anchorBranch: string; // cung khởi đếm: tiểu hạn hoặc lưu Thái Tuế
  giangBranch: string; // cung tháng Giêng (đấu quân của năm)
  branchesByMonth: string[]; // chi cung của tháng 1..12 (index 0 = tháng Giêng)
  palaceIndexByMonth: number[]; // index cung trong chart.palaces theo tháng 1..12
};

/**
 * Nguyệt hạn — lưu nguyệt theo tháng âm của năm xem.
 * Hai trường phái khởi tháng Giêng (phép đếm giống nhau, chỉ khác điểm khởi):
 * - 'tieuhan' : khởi từ cung tiểu hạn của năm — Tân Biên cách 1 "thường dùng", Chỉ Nam, Hàm số
 * - 'dauquan' : khởi từ cung lưu Thái Tuế (chi năm) — phép Đấu Quân sách Hán/Toàn thư = cách iztro tính sẵn
 * Phép đếm chung: cung khởi kể là tháng Giêng, đếm NGHỊCH đến tháng sinh âm; tới đó kể là giờ Tý,
 * đếm THUẬN đến giờ sinh → cung tháng Giêng của năm; các tháng sau đi thuận mỗi cung một tháng.
 * (Không dùng phái Nghiệm Lý/Thiên Lương đặt tháng Giêng cố định ở Dần.)
 */
export function computeNguyetHan(chart: ViChartLike, year: number, month: number, method: 'tieuhan' | 'dauquan'): NguyetHan | null {
  if (!year || !month || month < 1 || month > 12) return null;
  const raw = (chart as unknown as { rawDates?: { lunarDate?: { lunarMonth?: number; lunarDay?: number; isLeap?: boolean } } }).rawDates?.lunarDate;
  const bm = raw?.lunarMonth;
  if (!bm) return null;
  // tháng sinh hiệu dụng — iztro cộng 1 nếu sinh tháng nhuận sau ngày 15
  const bmEff = bm + (raw.isLeap && (raw.lunarDay ?? 1) > 15 ? 1 : 0);
  // chi giờ sinh — đoạn cuối chineseDate dạng "... - Giáp Thân"
  const hourSeg = (chart.chineseDate ?? '').split(/[-–—|]/).pop()?.trim() ?? '';
  const hourBranch = hourSeg.split(/\s+/)[1] ?? '';
  const hourIdx = CHI_ORDER.indexOf(hourBranch);
  if (hourIdx < 0) return null;

  let anchorIdx: number;
  if (method === 'dauquan') {
    anchorIdx = (((year - 4) % 12) + 12) % 12; // chi của năm xem — cung lưu Thái Tuế
  } else {
    // cung tiểu hạn của năm — lấy từ horoscope engine như phần sao lưu
    const astroObj = chart as unknown as { horoscope?: (d: string) => { age?: { index: number } } };
    if (typeof astroObj.horoscope !== 'function') return null;
    const ageIdx = astroObj.horoscope(`${year}-06-01`)?.age?.index;
    if (ageIdx == null) return null;
    anchorIdx = CHI_ORDER.indexOf(chart.palaces[ageIdx]?.earthlyBranch ?? '');
    if (anchorIdx < 0) return null;
  }

  const giang = (((anchorIdx - (bmEff - 1) + hourIdx) % 12) + 12) % 12;
  const branchesByMonth = Array.from({ length: 12 }, (_, m) => CHI_ORDER[(giang + m) % 12]);
  const palaceIndexByMonth = branchesByMonth.map((b) => chart.palaces.findIndex((pp) => pp.earthlyBranch === b));
  return {
    month,
    method,
    anchorBranch: CHI_ORDER[anchorIdx],
    giangBranch: CHI_ORDER[giang],
    branchesByMonth,
    palaceIndexByMonth,
  };
}

const CHI_ORDER = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const DUONG_STEMS = new Set(['Giáp', 'Bính', 'Mậu', 'Canh', 'Nhâm']);

/**
 * An lại cả đôi Hỏa Tinh – Linh Tinh theo chiều đếm chọn — iztro luôn đếm thuận một chiều.
 * - 'thuan'   : đếm thuận mọi trường hợp (phái Tàu/iztro — mặc định, không động vào)
 * - 'amduong' : Nam phái (Chỉ Nam, Tân Biên 8.6.3) — hai sao luôn đi NGƯỢC CHIỀU nhau:
 *   Dương Nam Âm Nữ: Hỏa thuận, Linh nghịch · Âm Nam Dương Nữ: Hỏa nghịch, Linh thuận.
 * Cung khởi theo Toàn thư (巳酉丑人卯戌位): Dần/Ngọ/Tuất Hỏa Sửu Linh Mão · Thân/Tý/Thìn Hỏa Dần
 * Linh Tuất · Tỵ/Dậu/Sửu Hỏa Mão Linh Tuất · Hợi/Mão/Mùi Hỏa Dậu Linh Tuất; cung khởi tính là giờ Tý.
 * Sao bị dời phải tính lại độ sáng — Hỏa/Linh dùng chung bảng theo chi (probe từ iztro).
 */
const HOA_LINH_KHOI: [string[], string, string][] = [
  [['Dần', 'Ngọ', 'Tuất'], 'Sửu', 'Mão'],
  [['Thân', 'Tý', 'Thìn'], 'Dần', 'Tuất'],
  [['Tỵ', 'Dậu', 'Sửu'], 'Mão', 'Tuất'],
  [['Hợi', 'Mão', 'Mùi'], 'Dậu', 'Tuất'],
];
const HOA_LINH_BRIGHT: Record<string, string> = {
  'Dần': 'Miếu', 'Ngọ': 'Miếu', 'Tuất': 'Miếu',
  'Tỵ': 'Đắc', 'Dậu': 'Đắc', 'Sửu': 'Đắc',
  'Mão': 'Lợi', 'Mùi': 'Lợi', 'Hợi': 'Lợi',
  'Thìn': 'Hãm', 'Thân': 'Hãm', 'Tý': 'Hãm',
};

export function relocateHoaLinh(chart: ViChartLike, method: 'thuan' | 'amduong', timeIndex: number, gender: string, schoolId?: string): ViChartLike {
  if (method === 'thuan') return chart;
  // trụ năm từ chineseDate dạng "Canh Ngọ - ..."
  const yearPillar = (chart.chineseDate ?? '').split(/[-–—|]/)[0]?.trim() ?? '';
  const [stemVi, branchVi] = yearPillar.split(/\s+/);
  const nhom = HOA_LINH_KHOI.find(([branches]) => branches.includes(branchVi));
  if (!nhom) return chart;
  const duongNamAmNu = (DUONG_STEMS.has(stemVi) && gender === 'male') || (!DUONG_STEMS.has(stemVi) && gender === 'female');
  // sao phải đếm nghịch mới cần dời — sao đi thuận iztro đã an sẵn đúng
  const jobs: [string, string][] = []; // [tên sao, cung khởi]
  if (duongNamAmNu) jobs.push(['Linh Tinh', nhom[2]]);
  else jobs.push(['Hỏa Tinh', nhom[1]]);

  for (const [starName, khoiBranch] of jobs) {
    const start = CHI_ORDER.indexOf(khoiBranch);
    if (start < 0) continue;
    const targetBranch = CHI_ORDER[(((start - timeIndex) % 12) + 12) % 12];
    let star: { name: string; mutagen?: string; brightness?: string } | null = null;
    for (const p of chart.palaces) {
      const arr = p.minorStars ?? [];
      const i = arr.findIndex((st) => st.name === starName);
      if (i >= 0) {
        star = arr.splice(i, 1)[0];
        break;
      }
    }
    if (!star) continue;
    const target = chart.palaces.find((p) => p.earthlyBranch === targetBranch);
    if (target) {
      // độ sáng cung đích theo bảng của hệ đang dùng — bảng HOA_LINH_BRIGHT cũ
      // là hệ QS 7 thang (có Lợi) không đúng Nam phái lẫn Trung Châu
      const vb = schoolId === 'trung-chau' ? zzBrightness(starName, targetBranch)
        : schoolId === 'nam-phai-vn' ? vnBrightness(starName, targetBranch) : null;
      star.brightness = vb ?? HOA_LINH_BRIGHT[targetBranch];
      target.minorStars = target.minorStars ?? [];
      target.minorStars.push(star);
    } else {
      // không tìm thấy cung đích (không thể xảy ra) — trả sao về chỗ cũ
      const home = chart.palaces.find((p) => p.earthlyBranch === branchVi);
      (home ?? chart.palaces[0]).minorStars?.push(star);
    }
  }
  return chart;
}

/** Config iztro cho Iztrolabe theo hệ phái. */
export function iztroConfigOf(profile: AnSaoProfile) {
  return toIztroConfig(profile.options);
}

export { astro };
