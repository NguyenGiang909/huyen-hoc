import { useMemo } from 'react';
import { usePersistedState } from '../lib/persist';
import { useFitZoom } from '../lib/fit-zoom';
import { calculateDaliuren, type DaliurenOutput } from 'taibu-core/daliuren';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';
import { vi } from '../lib/glossary';

type GongInfo = DaliurenOutput['gongInfos'][number];

/** Vị trí 12 chi trên vòng 4×4 (chuẩn bàn địa chi): hàng trên 巳午未申 … hàng dưới 寅丑子亥 */
const GRID_POS: Record<string, [number, number]> = {
  巳: [0, 0], 午: [0, 1], 未: [0, 2], 申: [0, 3],
  辰: [1, 0], 酉: [1, 3],
  卯: [2, 0], 戌: [2, 3],
  寅: [3, 0], 丑: [3, 1], 子: [3, 2], 亥: [3, 3],
};

/** ngũ hành chi / can → class màu wx-c-* (dùng chung palette với lá số Tử Vi) */
const CHI_WX: Record<string, string> = {
  寅: 'moc', 卯: 'moc', 巳: 'hoa', 午: 'hoa', 申: 'kim', 酉: 'kim',
  亥: 'thuy', 子: 'thuy', 辰: 'tho', 戌: 'tho', 丑: 'tho', 未: 'tho',
};
const STEM_WX: Record<string, string> = { 甲: 'moc', 乙: 'moc', 丙: 'hoa', 丁: 'hoa', 戊: 'tho', 己: 'tho', 庚: 'kim', 辛: 'kim', 壬: 'thuy', 癸: 'thuy' };
const WX_KHAC: Record<string, string> = { moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim', kim: 'moc' };

/** 12 thiên tướng: cát thần xanh lá, hung thần đỏ (theo tính chất truyền thống) */
const CAT_THAN = new Set(['贵人', '貴人', '天后', '太阴', '太陰', '六合', '青龙', '青龍', '太常']);
const godColor = (tj: string) => (CAT_THAN.has(tj) ? 'var(--wx-moc, #6fc276)' : 'var(--wx-hoa, #ef5350)');

function wxOf(char: string): string {
  return CHI_WX[char] ?? STEM_WX[char] ?? 'tho';
}

/** Quan hệ thượng-hạ của một khóa: 上剋下 = Khắc, 下賊上 = Tặc, đồng hành = Tỷ, sinh thì bỏ trống */
function khacRelation(upper: string, lower: string): string {
  const eu = wxOf(upper), el = wxOf(lower);
  if (eu === el) return 'Tỷ';
  if (WX_KHAC[eu] === el) return 'Khắc';
  if (WX_KHAC[el] === eu) return 'Tặc';
  return '';
}

/** Tứ khóa: cột xếp từ phải sang (khóa 1 ngoài cùng bên phải) như sách truyền thống.
 *  Mỗi khóa: hàng trên — thượng thần (chi to, màu ngũ hành); hàng dưới — hạ (can/chi nhỏ dim) + quan hệ tặc khắc tỷ */
function TuKhoaBlock({ out }: { out: DaliurenOutput }) {
  const kes = [out.siKe.yiKe, out.siKe.erKe, out.siKe.sanKe, out.siKe.siKe];
  return (
    <div className="lr-tukhoa">
      {kes.map((ke, i) => {
        const label = ['Khóa 1', 'Khóa 2', 'Khóa 3', 'Khóa 4'][i];
        const chars = ke[0] ?? '';
        const upper = chars[0] ?? '';
        const lower = chars[1] ?? '';
        return (
          <div key={i} className="lr-khoa-col" style={{ order: 4 - i }}>
            <div className="lr-khoa-label dim">{label}</div>
            <div className={`lr-khoa-upper wx-c-${wxOf(upper)}`}>{vi(upper)}</div>
            <div className="lr-khoa-divider" />
            <div className="lr-khoa-lower dim">{vi(lower)}</div>
            <div className="lr-khoa-rel dim">{khacRelation(upper, lower)}</div>
          </div>
        );
      })}
    </div>
  );
}

/** Tam truyền: chi to màu ngũ hành + lục thân dim + thiên tướng màu cát/hung */
function TamTruyenBlock({ out }: { out: DaliurenOutput }) {
  const labels = ['Sơ truyền', 'Trung truyền', 'Mạt truyền'];
  const truyens = [out.sanChuan.chu, out.sanChuan.zhong, out.sanChuan.mo];
  return (
    <div className="lr-tamtruyen">
      {truyens.map((t, i) => (
        <div key={i} className="lr-truyen-col">
          <div className="lr-truyen-label dim">{labels[i]}</div>
          <div className={`lr-truyen-chi wx-c-${wxOf(t[0] ?? '')}`}>{vi(t[0])}</div>
          <div className="lr-truyen-lucthan dim">{vi(t[2])}</div>
          <div className="lr-truyen-god" style={{ color: godColor(t[1] ?? '') }}>{vi(t[1])}</div>
        </div>
      ))}
    </div>
  );
}

function TianDiPanGrid({ out }: { out: DaliurenOutput }) {
  const byDiZhi = new Map<string, GongInfo>(out.gongInfos.map((g) => [g.diZhi, g]));
  const kongWang = new Set(out.dateInfo.kongWang ?? []);
  const truyenOf = new Map<string, string[]>();
  const labels = ['Sơ truyền', 'Trung truyền', 'Mạt truyền'];
  [out.sanChuan.chu, out.sanChuan.zhong, out.sanChuan.mo].forEach((t, i) => {
    if (t[0]) truyenOf.set(t[0], [...(truyenOf.get(t[0]) ?? []), labels[i]]);
  });
  const fitRef = useFitZoom<HTMLDivElement>(607);
  return (
    <div className="lr-grid" ref={fitRef}>
      {Object.entries(GRID_POS).map(([diZhi, [r, c]]) => {
        const g = byDiZhi.get(diZhi);
        if (!g) return null;
        const truyens = truyenOf.get(g.tianZhi) ?? [];
        return (
          <div key={diZhi} className={`lr-cell${truyens.length ? ' lr-truyen-here' : ''}`} style={{ gridRow: r + 1, gridColumn: c + 1 }}>
            <div className="lr-cell-top dim">
              <span>Địa bàn {vi(g.diZhi)}</span>
              {g.dunGan ? <span>độn {vi(g.dunGan)}</span> : <span />}
            </div>
            <div className={`lr-tianzhi wx-c-${wxOf(g.tianZhi)}`}>{vi(g.tianZhi)}</div>
            <div className="lr-tianjiang" style={{ color: godColor(g.tianJiang) }}>{vi(g.tianJiang)}</div>
            <div className="lr-wang dim">{vi(g.wangShuai)}</div>
            <div className="lr-pills">
              {truyens.map((t) => <span key={t} className="lr-pill lr-pill-truyen">{t}</span>)}
              {kongWang.has(g.tianZhi) && <span className="lr-pill">Tuần không</span>}
            </div>
          </div>
        );
      })}
      <div className="lr-center">
        <TuKhoaBlock out={out} />
        <TamTruyenBlock out={out} />
        <div className="lr-center-foot dim">
          {[vi(out.keTi.method), ...(out.keTi.subTypes ?? []).filter((t) => t !== out.keTi.method).map(vi)].join(', ')}
        </div>
      </div>
    </div>
  );
}

export function DaliurenTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [date, setDate] = usePersistedState('dlr-date', '2026-12-05');
  const [hour, setHour] = usePersistedState('dlr-hour', 15);
  const [minute, setMinute] = usePersistedState('dlr-minute', 0);
  const [question, setQuestion] = usePersistedState('dlr-question', '');

  const out = useMemo(() => {
    try {
      return calculateDaliuren({ date, hour, minute, question: question || undefined, timezone: 'Asia/Ho_Chi_Minh' });
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [date, hour, minute, question]);


  return (
    <div className="tab-daliuren">
      <div className="controls-row">
        <div className="birth-form">
          <label>Ngày (dương lịch)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Giờ (0–23)<input type="number" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} /></label>
          <label>Phút<input type="number" min={0} max={59} value={minute} onChange={(e) => setMinute(Number(e.target.value))} /></label>
          <CalPicker value={cal} onChange={setCal} />
          <label className="wide">Câu hỏi (tùy chọn)<input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Việc cần chiêm…" /></label>
        </div>
      </div>
      {out ? (
        <div className="lr-layout">
          <TianDiPanGrid out={out} />
          <div className="lr-side">
            <section className="lp-section">
              <h3>Thông tin khởi cục</h3>
              <div className="row"><strong>{vi(out.keName)}</strong> <span className="dim">({vi(out.sanChuan.method)}{out.keTi?.extraTypes?.length ? ' · ' + out.keTi.extraTypes.map(vi).join('/') : ''})</span></div>
              <div className="row dim">{vi(out.dateInfo.ganZhi.year)} {vi(out.dateInfo.ganZhi.month)} {vi(out.dateInfo.ganZhi.day)} {vi(out.dateInfo.ganZhi.hour)}</div>
              <div className="row dim">Nguyệt tướng {vi(out.dateInfo.yueJiang)} ({vi(out.dateInfo.yueJiangName)}) · Tuần không: {out.dateInfo.kongWang.map(vi).join(' ')}</div>
              <div className="row dim">Dịch mã {vi(out.dateInfo.yiMa)} · Đinh mã {vi(out.dateInfo.dingMa)} · Thiên mã {vi(out.dateInfo.tianMa)}</div>
            </section>
            {out.shenSha.length > 0 && (
              <details className="lp-section">
                <summary>Thần sát ({out.shenSha.length})</summary>
                {out.shenSha.map((s, i) => <div key={i} className="row">{vi(s.name)}: {vi(s.value)}</div>)}
              </details>
            )}
          </div>
        </div>
      ) : <div className="dim">Không tính được — kiểm tra input.</div>}
    </div>
  );
}
