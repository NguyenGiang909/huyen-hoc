/**
 * Phân tích đầy đủ quan hệ can chi trong tứ trụ bát tự — kiểm chứng theo lệ
 * sách tử bình truyền thống. Engine taibu-core chỉ liệt kê 10 loại và bỏ qua
 * ám hợp, tự hợp, cung hợp nên app tự phân tích cho đầy đủ một lượt:
 *
 *   thiên can:  ngũ hợp (kèm hóa), tứ xung
 *   địa chi:    lục hợp (kèm hóa), tam hợp cục, sinh địa/mộ địa bán hợp,
 *               tam hội phương, lục xung, hình (vô ân/thiệt thế/vô lễ/tự hình),
 *               lục hại, tương phá, ám hợp (tàng can bản khí ngũ hợp),
 *               cung hợp (sinh–mộ vắng trung tinh)
 *   trong trụ:  can chi tự hợp (can trụ ngũ hợp bản khí chi trụ)
 *
 * Mọi quan hệ chỉ nêu thực, không kết luận cát hung.
 */

export interface RelationPillar {
  key: 'year' | 'month' | 'day' | 'hour';
  stem: string;
  branch: string;
  /** tàng can engine trả về, phần tử đầu là bản khí */
  hiddenStems: { stem: string; qiType: string }[];
}

export interface RelationItem {
  /** nhóm hiển thị: hợp các loại vs xung hình hại phá */
  nature: 'hop' | 'khac';
  /** nhãn loại: Ngũ hợp, Lục xung, Ám hợp… */
  type: string;
  /** nội dung chính, đã ghép can chi — chưa việt hóa */
  text: string;
  /** hóa khí nếu có (hợp hóa X) — chữ Hán hành */
  hua?: string;
  /** vị trí trụ tham gia */
  pos: string[];
}

const GAN_ORDER = '甲乙丙丁戊己庚辛壬癸';

// ngũ hợp thiên can — khóa đã xếp theo thứ tự can
const WU_HE: Record<string, string> = {
  甲己: '土', 乙庚: '金', 丙辛: '水', 丁壬: '木', 戊癸: '火',
};
// tứ xung thiên can
const GAN_CHONG = new Set(['甲庚', '乙辛', '丙壬', '丁癸']);

const pairKey = (a: string, b: string) =>
  [a, b].sort((x, y) => GAN_ORDER.indexOf(x) - GAN_ORDER.indexOf(y)).join('');
/** ngũ hợp của hai can (mọi chiều) → hành hóa hoặc undefined */
const wuHe = (a: string, b: string) => WU_HE[pairKey(a, b)];
const ganChong = (a: string, b: string) => GAN_CHONG.has(pairKey(a, b));

// lục hợp kèm hóa — chi xếp theo thứ tự Tý→Hợi của đôi
const CHI_ORDER = '子丑寅卯辰巳午未申酉戌亥';
const LIU_HE: Record<string, string> = {
  子丑: '土', 寅亥: '木', 卯戌: '火', 辰酉: '金', 巳申: '水', 午未: '土',
};
const LIU_CHONG = new Set(['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']);
const XIANG_HAI = new Set(['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌']);
// khóa cặp phải theo thứ tự CHI_ORDER tăng dần vì tra qua chiPairKey đã sort
const XIANG_PO = new Set(['子酉', '卯午', '丑辰', '未戌', '寅亥', '巳申']);

const chiPairKey = (a: string, b: string) =>
  [a, b].sort((x, y) => CHI_ORDER.indexOf(x) - CHI_ORDER.indexOf(y)).join('');

// tam hợp: [sinh, vượng, mộ] — bán hợp cần vượng tinh, cung hợp là sinh–mộ vắng vượng
const SAN_HE: { branches: [string, string, string]; element: string }[] = [
  { branches: ['申', '子', '辰'], element: '水' },
  { branches: ['巳', '酉', '丑'], element: '金' },
  { branches: ['寅', '午', '戌'], element: '火' },
  { branches: ['亥', '卯', '未'], element: '木' },
];
// tam hội phương
const SAN_HUI: { branches: [string, string, string]; element: string }[] = [
  { branches: ['寅', '卯', '辰'], element: '木' },
  { branches: ['巳', '午', '未'], element: '火' },
  { branches: ['申', '酉', '戌'], element: '金' },
  { branches: ['亥', '子', '丑'], element: '水' },
];
// hình: tam hình hai bộ + vô lễ + tự hình
const XING_PAIRS: { members: string[]; name: string }[] = [
  { members: ['寅', '巳', '申'], name: 'vô ân chi hình' },
  { members: ['丑', '戌', '未'], name: 'thiệt thế chi hình' },
];
const TU_HINH = new Set(['辰', '午', '酉', '亥']);

// ám hợp — ba đôi kinh điển sách tử bình: bản khí (và tàng can) hai chi ngũ hợp nhau.
// không suy diễn cơ học theo bản khí vì sinh thêm các đôi sách không thừa nhận (子辰, 巳酉…)
const AM_HOP: Record<string, string> = {
  丑寅: '甲己', // 寅 tàng 甲丙戊, 丑 tàng 己癸辛 — cả ba đôi tàng can đều hợp
  午亥: '丁壬', // 午 tàng 丁己, 亥 tàng 壬甲 — 丁壬 hợp, 甲己 hợp
  卯申: '乙庚', // 卯 tàng 乙, 申 tàng 庚 — 乙庚 hợp
};

const POS_LABEL: Record<RelationPillar['key'], string> = {
  year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ',
};

/**
 * Phân tích toàn bộ quan hệ trong tứ trụ. Trả về đã nhóm hợp/xung, sẵn sàng render.
 */
export function analyzeBaziRelations(pillars: RelationPillar[]): RelationItem[] {
  const items: RelationItem[] = [];
  const posOf = (ps: RelationPillar[]) => ps.map((p) => POS_LABEL[p.key]);

  // ── cặp đôi giữa các trụ: can (hợp/xung) + chi (hợp/xung/hại/phá) ──
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i], b = pillars[j];
      const pos = posOf([a, b]);

      const canHe = wuHe(a.stem, b.stem);
      if (canHe) items.push({ nature: 'hop', type: 'Ngũ hợp', text: `${a.stem}${b.stem}`, hua: canHe, pos });
      if (ganChong(a.stem, b.stem)) items.push({ nature: 'khac', type: 'Can xung', text: `${a.stem}${b.stem}tương xung`, pos });

      const ck = chiPairKey(a.branch, b.branch);
      const chiHe = LIU_HE[ck];
      if (chiHe) items.push({ nature: 'hop', type: 'Lục hợp', text: `${a.branch}${b.branch}`, hua: chiHe, pos });
      if (LIU_CHONG.has(ck)) items.push({ nature: 'khac', type: 'Lục xung', text: `${a.branch}${b.branch}tương xung`, pos });
      if (XIANG_HAI.has(ck)) items.push({ nature: 'khac', type: 'Lục hại', text: `${a.branch}${b.branch}tương hại`, pos });
      if (XIANG_PO.has(ck)) items.push({ nature: 'khac', type: 'Tương phá', text: `${a.branch}${b.branch}tương phá`, pos });

      // ám hợp: ba đôi kinh điển — tàng can hai chi ngũ hợp nhau
      const amHop = AM_HOP[chiPairKey(a.branch, b.branch)];
      if (amHop) {
        items.push({ nature: 'hop', type: 'Ám hợp', text: `${a.branch}${b.branch}ám hợp(${amHop}hợp)`, pos });
      }
    }
  }

  // ── hình: tam hình theo cặp, đủ 3 chi thì gộp một mục ──
  const allBranches = pillars.map((p) => p.branch);
  for (const xing of XING_PAIRS) {
    const present = xing.members.filter((m) => allBranches.includes(m));
    if (present.length < 2) continue;
    const involved = pillars.filter((p) => xing.members.includes(p.branch));
    if (present.length === 3) {
      items.push({
        nature: 'khac', type: 'Tam hình',
        text: `${xing.members.join('')}${xing.name}`,
        pos: posOf(involved),
      });
    } else {
      // từng cặp hai chi KHÁC NHAU — cùng một chi không tự thành hình vô ân/thiệt thế;
      // chi lặp ở hai trụ vẫn liệt theo cặp vị trí thực với chi khác trong bộ
      for (let i = 0; i < involved.length; i++) {
        for (let j = i + 1; j < involved.length; j++) {
          if (involved[i].branch === involved[j].branch) continue;
          items.push({
            nature: 'khac', type: 'Tương hình',
            text: `${involved[i].branch}${involved[j].branch}${xing.name}`,
            pos: posOf([involved[i], involved[j]]),
          });
        }
      }
    }
  }
  // vô lễ chi hình Tý–Mão
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const ck = chiPairKey(pillars[i].branch, pillars[j].branch);
      if (ck === '子卯') {
        items.push({ nature: 'khac', type: 'Tương hình', text: '子卯vô lễ chi hình', pos: posOf([pillars[i], pillars[j]]) });
      }
    }
  }
  // tự hình: cùng một chi (Thìn/Ngọ/Dậu/Hợi) xuất hiện ở hai trụ
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      if (pillars[i].branch === pillars[j].branch && TU_HINH.has(pillars[i].branch)) {
        items.push({ nature: 'khac', type: 'Tự hình', text: `${pillars[i].branch}${pillars[i].branch}tự hình`, pos: posOf([pillars[i], pillars[j]]) });
      }
    }
  }

  // ── tam hợp cục / bán hợp / cung hợp / tam hội — theo chi đang có ──
  for (const sh of SAN_HE) {
    const [sinh, vuong, mo] = sh.branches;
    const has = (b: string) => allBranches.includes(b);
    const inGroup = pillars.filter((p) => sh.branches.includes(p.branch));
    const uniquePresent = sh.branches.filter(has);
    if (uniquePresent.length === 3) {
      items.push({ nature: 'hop', type: 'Tam hợp', text: `${sh.branches.join('')}tam hợp`, hua: sh.element, pos: posOf(inGroup) });
    } else if (has(sinh) && has(vuong) && !has(mo)) {
      const pair = pillars.filter((p) => p.branch === sinh || p.branch === vuong);
      items.push({ nature: 'hop', type: 'Bán hợp', text: `${sinh}${vuong}sinh địa bán hợp`, hua: sh.element, pos: posOf(pair) });
    } else if (has(vuong) && has(mo) && !has(sinh)) {
      const pair = pillars.filter((p) => p.branch === vuong || p.branch === mo);
      items.push({ nature: 'hop', type: 'Bán hợp', text: `${vuong}${mo}mộ địa bán hợp`, hua: sh.element, pos: posOf(pair) });
    } else if (has(sinh) && has(mo) && !has(vuong)) {
      // cung hợp: sinh–mộ vắng vượng tinh, cung về trung tinh
      const pair = pillars.filter((p) => p.branch === sinh || p.branch === mo);
      items.push({ nature: 'hop', type: 'Cung hợp', text: `${sinh}${mo}cung hợp hướng${vuong}`, hua: sh.element, pos: posOf(pair) });
    }
  }
  for (const sh of SAN_HUI) {
    const uniquePresent = sh.branches.filter((b) => allBranches.includes(b));
    if (uniquePresent.length === 3) {
      const inGroup = pillars.filter((p) => sh.branches.includes(p.branch));
      items.push({ nature: 'hop', type: 'Tam hội', text: `${sh.branches.join('')}tam hội`, hua: sh.element, pos: posOf(inGroup) });
    }
  }

  // ── can chi tự hợp: can trụ ngũ hợp bản khí chi trụ (Đinh Hợi, Mậu Tý, Tân Tỵ, Nhâm Ngọ) ──
  for (const p of pillars) {
    const bk = p.hiddenStems[0]?.stem;
    if (bk && wuHe(p.stem, bk)) {
      items.push({ nature: 'hop', type: 'Tự hợp', text: `${p.stem}${p.branch}can chi tự hợp (${p.stem}${bk}hợp)`, pos: [POS_LABEL[p.key]] });
    }
  }

  // sắp xếp: hợp trước xung sau, trong nhóm theo thứ tự loại kinh điển
  const TYPE_ORDER = [
    'Ngũ hợp', 'Tự hợp', 'Lục hợp', 'Tam hợp', 'Bán hợp', 'Cung hợp', 'Tam hội', 'Ám hợp',
    'Can xung', 'Lục xung', 'Tam hình', 'Tương hình', 'Tự hình', 'Lục hại', 'Tương phá',
  ];
  return items.sort((x, y) => TYPE_ORDER.indexOf(x.type) - TYPE_ORDER.indexOf(y.type));
}
