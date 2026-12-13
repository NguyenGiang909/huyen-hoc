/**
 * LUONG_672 — khung index 《十二宮六七二象》(梁若瑜 基礎論斷訣).
 *
 * Cấu trúc 672 tượng nghĩa (theo mục lục sách + khóa học guoxuezhan):
 *   - sinh niên tứ hóa × 12 cung đích              = 48
 *   - mệnh cung tứ hóa × 12 cung đích             = 48
 *   - 66 cặp cung (12C2) × 4 hóa × 2 hướng        = 528
 *   - tự hóa 12 cung × 4 hóa                      = 48
 *   ──────────────────────────────────────────────────
 *   = 672
 *
 * File này chỉ sinh INDEX (khóa + meta: loại, cung, hóa, hướng).
 * Cột `text` để trống — nội dung luận attach sau từ nguồn được phép
 * (không nhúng nguyên văn sách vì bản quyền).
 *
 * `keysFor(analysis)` → tập key HIỆN DIỆN trên lá số đã phân tích,
 * dùng làm điểm nối sang tầng L3/L4 (văn luận/LLM knowledge pack).
 */

import { ROLE_ORDER, type Flight, type LuongPhaiAnalysis, type MutagenKind, type PalaceRef } from './luong-phai.ts';
import { XIANG_672_TEXT } from './luong-672-text.ts';

export interface Xiang672 {
  /** id ổn định: 'sheng:lu@迁移' | 'menh:ji@夫妻' | 'pair:命宫|夫妻:ji:b→a' | 'tu:命宫:ji' */
  id: string;
  kind: 'sheng-nian' | 'menh' | 'pair' | 'tu-hoa';
  mutagen: MutagenKind;
  /** cung phát hóa (pair: phía phát; tu-hoa: chính cung) */
  fromRole: string | null;
  /** cung nhận (tu-hoa: = fromRole) */
  toRole: string;
  /** pair only: 'a→b' nếu phát từ role-index nhỏ sang lớn */
  direction?: 'a→b' | 'b→a';
  /** slot văn luận — attach từ nguồn được phép (hiện null) */
  text: string | null;
}

const MUTS: MutagenKind[] = ['lu', 'quan', 'ke', 'ji'];

/** Sinh đủ 672 key. */
function buildIndex(): Xiang672[] {
  const out: Xiang672[] = [];
  for (const m of MUTS)
    for (const t of ROLE_ORDER) {
      out.push({ id: `sheng:${m}@${t}`, kind: 'sheng-nian', mutagen: m, fromRole: null, toRole: t, text: null });
      out.push({ id: `menh:${m}@${t}`, kind: 'menh', mutagen: m, fromRole: '命宫', toRole: t, text: null });
    }
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      const a = ROLE_ORDER[i], b = ROLE_ORDER[j];
      for (const m of MUTS) {
        out.push({ id: `pair:${a}|${b}:${m}:a→b`, kind: 'pair', mutagen: m, fromRole: a, toRole: b, direction: 'a→b', text: null });
        out.push({ id: `pair:${a}|${b}:${m}:b→a`, kind: 'pair', mutagen: m, fromRole: b, toRole: a, direction: 'b→a', text: null });
      }
    }
  for (const t of ROLE_ORDER)
    for (const m of MUTS)
      out.push({ id: `tu:${t}:${m}`, kind: 'tu-hoa', mutagen: m, fromRole: t, toRole: t, text: null });
  return out;
}

export const XIANG_672: Xiang672[] = buildIndex().map((x) => ({ ...x, text: XIANG_672_TEXT[x.id] ?? null }));
const INDEX_BY_ID = new Map(XIANG_672.map((x) => [x.id, x]));

/** Tra một tượng theo id canonical; null nếu không có. */
export function xiangById(id: string): Xiang672 | null {
  return INDEX_BY_ID.get(id) ?? null;
}

/** Text văn luận của tượng pair theo hướng phi thực tế (tự suy direction từ role). */
export function xiangPairText(fromRole: string, toRole: string, mutagen: MutagenKind): string | null {
  const ia = ROLE_ORDER.indexOf(fromRole as never);
  const ib = ROLE_ORDER.indexOf(toRole as never);
  if (ia < 0 || ib < 0 || ia === ib) return null;
  const [a, b, dir] = ia < ib ? [fromRole, toRole, 'a→b'] : [toRole, fromRole, 'b→a'];
  return INDEX_BY_ID.get(`pair:${a}|${b}:${mutagen}:${dir}`)?.text ?? null;
}

export interface Xiang672Hit {
  xiang: Xiang672;
  flight: Flight;
}

/**
 * Tập key hiện diện trên lá số đã phân tích.
 * Một phi hóa có thể khớp nhiều key (vd tự hóa của Mệnh → tu-hoa + menh).
 */
export function keysFor(analysis: LuongPhaiAnalysis): Xiang672Hit[] {
  const hits: Xiang672Hit[] = [];
  const push = (id: string, flight: Flight) => {
    const xiang = INDEX_BY_ID.get(id);
    if (xiang) hits.push({ xiang, flight });
  };
  const role = (p: PalaceRef | null): string | null => (p && p.role >= 0 ? p.name : null);

  for (const f of analysis.flights) {
    const to = role(f.to);
    if (!to) continue;                       // lạc vào Thân/Lai Nhân → ngoài khung 672
    if (f.source.kind === 'sheng-nian') {
      push(`sheng:${f.mutagen}@${to}`, f);
      continue;
    }
    const from = role(f.source.palace);
    if (!from) continue;
    if (f.isSelf) {
      push(`tu:${from}:${f.mutagen}`, f);
      if (from === '命宫') push(`menh:${f.mutagen}@${to}`, f);
      continue;
    }
    if (from === '命宫') push(`menh:${f.mutagen}@${to}`, f);
    const [lo, hi] = [from, to].sort((x, y) => (ROLE_ORDER as readonly string[]).indexOf(x) - (ROLE_ORDER as readonly string[]).indexOf(y));
    const dir = lo === from ? 'a→b' : 'b→a';
    push(`pair:${lo}|${hi}:${f.mutagen}:${dir}`, f);
  }
  return hits;
}

/** Gom hit theo loại — phục vụ debug/knowledge pack. */
export function groupHits(hits: Xiang672Hit[]): Record<Xiang672['kind'], Xiang672Hit[]> {
  const g: Record<Xiang672['kind'], Xiang672Hit[]> = { 'sheng-nian': [], menh: [], pair: [], 'tu-hoa': [] };
  for (const h of hits) g[h.xiang.kind].push(h);
  return g;
}
