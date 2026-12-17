import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { starWuXingOf, MUTAGEN_VI, type KhamThienAnalysis, type MutagenKind } from '@school/index.ts';
import type { ViChartLike } from '../lib/ziwei';

/**
 * Lá số tứ hóa kiểu Khâm Thiên — khung 12 cung cố định theo chi:
 *   Tỵ Ngọ Mùi Thân / Thìn … Dậu / Mão … Tuất / Dần Sửu Tý Hợi
 * - Sinh niên tứ hóa: nút tròn đặc L/Q/K/J sau tên sao
 * - Tự hóa (ly tâm): nút tròn viền liền + mũi tên chĩa ra mép ngoài cung
 * - Thị đồng tự hóa (hướng tâm): nút tròn viền đứt + mũi tên xuyên tâm từ đối cung (hiện sẵn)
 * - Click một cung → 4 mũi tên phi hóa theo màu từ cung đó
 */

const VI_TO_KIND: Record<string, MutagenKind> = { 'Lộc': 'lu', 'Quyền': 'quan', 'Khoa': 'ke', 'Kỵ': 'ji' };
const KIND_LETTER: Record<MutagenKind, string> = { lu: 'L', quan: 'Q', ke: 'K', ji: 'J' };
// màu tứ hóa theo ngũ hành quy ước VN: Lộc kim, Quyền hỏa, Khoa mộc, Kỵ thủy — đồng bộ palette wx-c-*
const KIND_COLOR: Record<MutagenKind, string> = { lu: '#e8e6e0', quan: '#ef5350', ke: '#6fc276', ji: '#53b1f0' };
const KINDS: MutagenKind[] = ['lu', 'quan', 'ke', 'ji'];
const BRIGHT_ABBR: Record<string, string> = { 'Miếu': 'M', 'Vượng': 'V', 'Đắc': 'Đ', 'Lợi': 'L', 'Bình': 'B', 'Bất': 'Bt', 'Hãm': 'H', 'Nhàn': 'N' };
const SAT_TINH = new Set(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Hình', 'Hóa Kỵ']);

// vị trí lưới theo chi vi-VN: [row, col]
const GRID_POS: Record<string, [number, number]> = {
  'Tỵ': [0, 0], 'Ngọ': [0, 1], 'Mùi': [0, 2], 'Thân': [0, 3],
  'Thìn': [1, 0], 'Dậu': [1, 3],
  'Mão': [2, 0], 'Tuất': [2, 3],
  'Dần': [3, 0], 'Sửu': [3, 1], 'Tý': [3, 2], 'Hợi': [3, 3],
};

type Palace = ViChartLike['palaces'][number];
type Rect = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };
type Mark = { kind: 'tu-hoa' | 'thi-dong-tu-hoa'; mutagen: MutagenKind };
type Arrow = { from: number; to: number; mutagen: MutagenKind; starVi: string; slot: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function TuhoaChart({ chart, kt, title }: { chart: ViChartLike; kt: KhamThienAnalysis; title?: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; center: Rect; cells: Record<number, Rect> } | null>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const rectOf = (el: HTMLElement): Rect => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
      const centerEl = grid.querySelector<HTMLElement>('.thc-center');
      if (!centerEl) return;
      const cells: Record<number, Rect> = {};
      grid.querySelectorAll<HTMLElement>('.thc-cell').forEach((el) => {
        cells[Number(el.dataset.index)] = rectOf(el);
      });
      setGeo({ w: grid.clientWidth, h: grid.clientHeight, center: rectOf(centerEl), cells });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [chart]);

  const byBranch = useMemo(() => new Map(chart.palaces.map((p) => [p.earthlyBranch, p])), [chart]);
  const byIndex = useMemo(() => new Map(chart.palaces.map((p) => [p.index, p])), [chart]);
  const lnIndex = kt.laiNhan.palace.index;
  const lnPalace = byIndex.get(lnIndex);

  // nút tự hóa/thị đồng theo (palaceIndex, starVi) — một sao có thể chịu nhiều hóa
  const tuHoaMark = useMemo(() => {
    const map = new Map<string, Mark[]>();
    for (const t of kt.tuHoaList) {
      const at = t.kind === 'tu-hoa' ? t.palace.index : (t.palace.index + 6) % 12;
      const key = `${at}|${t.starVi}`;
      map.set(key, [...(map.get(key) ?? []), { kind: t.kind, mutagen: t.mutagen }]);
    }
    return map;
  }, [kt]);

  // tự hóa ly tâm theo cung
  const selfByPalace = useMemo(() => {
    const map = new Map<number, MutagenKind[]>();
    for (const t of kt.tuHoaList) {
      if (t.kind !== 'tu-hoa') continue;
      map.set(t.palace.index, [...(map.get(t.palace.index) ?? []), t.mutagen]);
    }
    return map;
  }, [kt]);

  const toArrows = (palaceIndex: number, onlyOpposite: boolean): Arrow[] => {
    const pc = kt.phiByPalace.find((x) => x.palace.index === palaceIndex);
    if (!pc) return [];
    const perTarget = new Map<number, number>();
    const out: Arrow[] = [];
    for (const f of pc.flights) {
      if (!f.to || f.isSelf) continue;
      if (onlyOpposite && f.to.index !== (palaceIndex + 6) % 12) continue;
      const n = perTarget.get(f.to.index) ?? 0;
      perTarget.set(f.to.index, n + 1);
      out.push({ from: palaceIndex, to: f.to.index, mutagen: f.mutagen, starVi: f.starVi, slot: n });
    }
    // dàn các mũi tên cùng đích ra hai bên
    return out.map((a) => ({ ...a, slot: a.slot - ((perTarget.get(a.to) ?? 1) - 1) / 2 }));
  };

  const oppositeArrows = useMemo(
    () => chart.palaces.flatMap((p) => toArrows(p.index, true)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, kt],
  );
  const selectedArrows = useMemo(
    () => (selected == null ? [] : toArrows(selected, false)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, kt],
  );
  const selectedPc = selected == null ? null : kt.phiByPalace.find((x) => x.palace.index === selected) ?? null;
  const flyTargets = useMemo(() => {
    const map = new Map<number, MutagenKind[]>();
    for (const a of selectedArrows) map.set(a.to, [...(map.get(a.to) ?? []), a.mutagen]);
    return map;
  }, [selectedArrows]);

  // điểm neo của cung trên viền ô giữa
  const anchor = (index: number): Pt | null => {
    if (!geo) return null;
    const r = geo.cells[index];
    if (!r) return null;
    const c = geo.center;
    return { x: clamp(r.x + r.w / 2, c.x, c.x + c.w), y: clamp(r.y + r.h / 2, c.y, c.y + c.h) };
  };

  const arrowPath = (a: Arrow) => {
    const A = anchor(a.from);
    const B0 = anchor(a.to);
    if (!A || !B0 || !geo) return null;
    const dx = B0.x - A.x, dy = B0.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const B = { x: B0.x + nx * a.slot * 12, y: B0.y + ny * a.slot * 12 };
    const mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const cc = { x: geo.center.x + geo.center.w / 2, y: geo.center.y + geo.center.h / 2 };
    const C = {
      x: mid.x + (cc.x - mid.x) * 0.45 + nx * a.slot * 26,
      y: mid.y + (cc.y - mid.y) * 0.45 + ny * a.slot * 26,
    };
    const t = 0.7;
    const badge = {
      x: (1 - t) * (1 - t) * A.x + 2 * t * (1 - t) * C.x + t * t * B.x,
      y: (1 - t) * (1 - t) * A.y + 2 * t * (1 - t) * C.y + t * t * B.y,
    };
    return { d: `M${A.x},${A.y} Q${C.x},${C.y} ${B.x},${B.y}`, badge };
  };

  // mũi tên tự hóa ly tâm: chĩa ra mép ngoài lá số
  const selfArrows = useMemo(() => {
    if (!geo) return [];
    const out: { d: string; mutagen: MutagenKind; key: string }[] = [];
    for (const [index, muts] of selfByPalace) {
      const r = geo.cells[index];
      const p = byIndex.get(index);
      const pos = p && GRID_POS[p.earthlyBranch];
      if (!r || !pos) continue;
      const [row, col] = pos;
      muts.forEach((m, i) => {
        const off = (i - (muts.length - 1) / 2) * 16;
        const L = 15;
        let d: string;
        if (row === 0) d = `M${r.x + r.w / 2 + off},${r.y + 1} l0,${-L}`;
        else if (row === 3) d = `M${r.x + r.w / 2 + off},${r.y + r.h - 1} l0,${L}`;
        else if (col === 0) d = `M${r.x + 1},${r.y + r.h / 2 + off} l${-L},0`;
        else d = `M${r.x + r.w - 1},${r.y + r.h / 2 + off} l${L},0`;
        out.push({ d, mutagen: m, key: `${index}-${m}-${i}` });
      });
    }
    return out;
  }, [geo, selfByPalace, byIndex]);

  const renderStar = (p: Palace, s: { name: string; mutagen?: string; brightness?: string }, major: boolean) => {
    const wx = starWuXingOf(s.name);
    const kind = s.mutagen ? VI_TO_KIND[s.mutagen] : undefined;
    const marks = tuHoaMark.get(`${p.index}|${s.name}`) ?? [];
    return (
      <div key={s.name} className={`thc-star ${major ? 'major' : 'minor'}`}>
        <span className={wx ? `wx-c-${wx.primary}` : ''}>{s.name}</span>
        {BRIGHT_ABBR[s.brightness ?? ''] && <span className="thc-bright">{BRIGHT_ABBR[s.brightness ?? '']}</span>}
        {kind && (
          <span className={`thc-dot solid k-${kind}`} title={`Sinh niên hóa ${MUTAGEN_VI[kind]}`}>{KIND_LETTER[kind]}</span>
        )}
        {marks.map((mk, i) => (
          <span
            key={i}
            className={`thc-dot ${mk.kind === 'tu-hoa' ? 'ring' : 'dashed'} k-${mk.mutagen}`}
            title={mk.kind === 'tu-hoa'
              ? `Tự hóa ${MUTAGEN_VI[mk.mutagen]} (ly tâm)`
              : `Thị đồng tự hóa ${MUTAGEN_VI[mk.mutagen]} (hướng tâm — do can đối cung hóa)`}
          >
            {KIND_LETTER[mk.mutagen]}
          </span>
        ))}
      </div>
    );
  };

  const renderCell = (branch: string) => {
    const p = byBranch.get(branch);
    if (!p) return null;
    const [row, col] = GRID_POS[branch];
    const isSel = selected === p.index;
    const targets = flyTargets.get(p.index);
    const cls = [
      'thc-cell',
      p.index === lnIndex ? 'lainhan' : '',
      isSel ? 'selected' : '',
      selected != null && !isSel && !targets ? 'dimmed' : '',
    ].filter(Boolean).join(' ');
    return (
      <div
        key={branch}
        data-index={p.index}
        className={cls}
        style={{ gridRow: row + 1, gridColumn: col + 1 }}
        onClick={() => setSelected(isSel ? null : p.index)}
      >
        <div className="thc-stars">{(p.majorStars ?? []).map((s) => renderStar(p, s, true))}</div>
        <div className="thc-minors">
          <div className="thc-mcol">
            {(p.minorStars ?? []).filter((s) => !SAT_TINH.has(s.name)).map((s) => renderStar(p, s, false))}
          </div>
          <div className="thc-mcol sat">
            {(p.minorStars ?? []).filter((s) => SAT_TINH.has(s.name)).map((s) => renderStar(p, s, false))}
          </div>
        </div>
        <div className="thc-foot">
          <span className="thc-pname">
            {p.name}
            {p.isBodyPalace && <span className="thc-tag body">Thân</span>}
            {p.index === lnIndex && <span className="thc-tag ln">Lai nhân</span>}
          </span>
          <span className="thc-canchi">
            {p.decadal?.range && <span className="thc-decadal">{p.decadal.range[0]}–{p.decadal.range[1]}</span>}
            {p.heavenlyStem} {p.earthlyBranch}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="tuhoa-chart">
      <div className="thc-frame">
        <div className="thc-grid" ref={gridRef}>
          {Object.keys(GRID_POS).map(renderCell)}
          <div className="thc-center" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
            <div className="thc-center-inner">
              <div className="thc-title">{(title ?? '').trim() || 'LÁ SỐ TỬ VI'}</div>
              <div><b>{chart.fiveElementsClass}</b></div>
              <div className="dim">{chart.lunarDate}</div>
              <div className="thc-center-ln">
                Lai nhân: <b>{lnPalace?.name}</b> ({lnPalace?.heavenlyStem} {lnPalace?.earthlyBranch})
              </div>
            </div>
          </div>
          {geo && (
            <svg className="thc-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
              <defs>
                {KINDS.map((k) => (
                  <marker key={k} id={`thc-ah-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
                    <path d="M0,0.5 L10,5 L0,9.5 z" fill={KIND_COLOR[k]} />
                  </marker>
                ))}
              </defs>
              {oppositeArrows.map((a, i) => {
                const g = arrowPath(a);
                if (!g || a.from === selected) return null;
                return (
                  <path key={`o${i}`} d={g.d} className={`thc-arrow opp ${selected != null ? 'faded' : ''}`}
                    stroke={KIND_COLOR[a.mutagen]} markerEnd={`url(#thc-ah-${a.mutagen})`} />
                );
              })}
              {selfArrows.map((s) => (
                <path key={s.key} d={s.d} className="thc-arrow self" stroke={KIND_COLOR[s.mutagen]} markerEnd={`url(#thc-ah-${s.mutagen})`} />
              ))}
              {selectedArrows.map((a, i) => {
                const g = arrowPath(a);
                if (!g) return null;
                return (
                  <g key={`s${i}`}>
                    <path d={g.d} className="thc-arrow sel" stroke={KIND_COLOR[a.mutagen]} markerEnd={`url(#thc-ah-${a.mutagen})`} />
                    <circle cx={g.badge.x} cy={g.badge.y} r="9" fill={KIND_COLOR[a.mutagen]} stroke="#12141c" strokeWidth="2" />
                    <text x={g.badge.x} y={g.badge.y + 3.5} className="thc-arrow-letter">{KIND_LETTER[a.mutagen]}</text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      <div className="thc-legend">
        {KINDS.map((k) => (
          <span key={k} className="thc-legend-item"><span className={`thc-dot solid k-${k}`}>{KIND_LETTER[k]}</span>{MUTAGEN_VI[k]}</span>
        ))}
        <span className="thc-legend-sep" />
        <span className="thc-legend-item"><span className="thc-dot solid k-neutral">L</span>sinh niên</span>
        <span className="thc-legend-item"><span className="thc-dot ring k-neutral">L</span>tự hóa (mũi tên ra ngoài)</span>
        <span className="thc-legend-item"><span className="thc-dot dashed k-neutral">L</span>thị đồng tự hóa (mũi tên xuyên tâm)</span>
        <span className="dim">· Bấm một cung để xem 4 hóa phi từ cung đó</span>
      </div>

      {selectedPc && selected != null && (
        <div className="thc-flybar">
          <b>{byIndex.get(selected)?.name} ({byIndex.get(selected)?.heavenlyStem})</b> phi:
          {selectedPc.flights.map((f, i) => (
            <span key={i} className="thc-flyitem">
              <span className={`thc-dot solid k-${f.mutagen}`}>{KIND_LETTER[f.mutagen]}</span>
              {f.starVi} → {f.isSelf ? 'tự hóa' : (f.to && byIndex.get(f.to.index)?.name) ?? '—'}
            </span>
          ))}
          <button className="thc-close" onClick={() => setSelected(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
