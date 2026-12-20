import { useEffect, useState } from 'react';
import { usePersistedState } from '../lib/persist';
import { calculateQimen, type QimenOutput } from 'taibu-core/qimen';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';
import { vi } from '../lib/glossary';

type QimenPalaceInfo = QimenOutput['palaces'][number];

/** Lạc thư: 4 9 2 / 3 5 7 / 8 1 6 → vị trí grid theo palaceIndex */
const LUOSHU: Record<number, [number, number]> = {
  4: [0, 0], 9: [0, 1], 2: [0, 2],
  3: [1, 0], 5: [1, 1], 7: [1, 2],
  8: [2, 0], 1: [2, 1], 6: [2, 2],
};

/** ngũ hành → class màu, dùng chung palette với các học phái khác */
const WX_CLASS: Record<string, string> = { 木: 'moc', 火: 'hoa', 土: 'tho', 金: 'kim', 水: 'thuy' };

function PalaceCell({ p, style }: { p: QimenPalaceInfo; style?: React.CSSProperties }) {
  const flags = [
    p.isKongWang && 'không vong', p.isYiMa && 'dịch mã', p.isRuMu && 'nhập mộc', p.isMenPo && 'môn phá', p.isJiXing && 'kịch hình',
  ].filter((f): f is string => Boolean(f));
  const isCenter = p.palaceIndex === 5;
  return (
    <div className={`qm-cell ${isCenter ? 'qm-center' : ''}`} style={style}>
      <div className="qm-cell-top dim">
        <span>{vi(p.deity)}</span>
        <span>{vi(p.palaceName)} · {vi(p.element)}</span>
      </div>
      <div className={`qm-star wx-c-${WX_CLASS[p.starElement] ?? 'tho'}`}>{vi(p.star)}</div>
      <div className="qm-stems">
        {isCenter ? (
          <span className="qm-heaven">{vi(p.heavenStem || p.earthStem)}</span>
        ) : (
          <>
            <span className="qm-heaven">{vi(p.heavenStem)}</span>
            <span className="qm-earth dim">{vi(p.earthStem)}</span>
          </>
        )}
      </div>
      <div className={`qm-gate wx-c-${WX_CLASS[p.gateElement] ?? 'tho'}`}>{vi(p.gate)}</div>
      <div className="qm-flags">{flags.map((f) => <span key={f} className="flag">{f}</span>)}</div>
      {p.formations.length > 0 && <div className="qm-formations">{p.formations.map(vi).join('；')}</div>}
    </div>
  );
}

export function QimenTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [form, setForm] = usePersistedState('qm-form', { date: '2026-12-05', hour: 15, minute: 0, panType: 'zhuan' as 'zhuan' | 'fei', juMethod: 'chaibu' as 'chaibu' | 'maoshan' | 'equal', question: '' });
  const [out, setOut] = useState<QimenOutput | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    const [y, m, d] = form.date.split('-').map(Number);
    if (!y) return;
    calculateQimen({
      year: y, month: m, day: d, hour: form.hour, minute: form.minute,
      panType: form.panType, juMethod: form.juMethod,
      question: form.question || undefined, timezone: 'Asia/Ho_Chi_Minh',
    })
      .then((r) => { if (live) { setOut(r); setErr(''); } })
      .catch((e) => { if (live) { setErr(String(e)); setOut(null); } });
    return () => { live = false; };
  }, [form]);

  return (
    <div className="tab-qimen">
      <div className="controls-row">
        <div className="birth-form">
          <label>Ngày<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label>Giờ<input type="number" min={0} max={23} value={form.hour} onChange={(e) => setForm({ ...form, hour: Number(e.target.value) })} /></label>
          <label>Phút<input type="number" min={0} max={59} value={form.minute} onChange={(e) => setForm({ ...form, minute: Number(e.target.value) })} /></label>
          <label>Bàn
            <select value={form.panType} onChange={(e) => setForm({ ...form, panType: e.target.value as 'zhuan' | 'fei' })}>
              <option value="zhuan">Chuyển bàn</option>
              <option value="fei">Phi bàn</option>
            </select>
          </label>
          <label>Pháp cục
            <select value={form.juMethod} onChange={(e) => setForm({ ...form, juMethod: e.target.value as 'chaibu' | 'maoshan' | 'equal' })}>
              <option value="chaibu">Sửa bổ</option>
              <option value="maoshan">Mao Sơn</option>
              <option value="equal">Tam đẳng phân</option>
            </select>
          </label>
          <CalPicker value={cal} onChange={setCal} />
          <label className="wide">Câu hỏi<input type="text" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></label>
        </div>
      </div>
      {err && <div className="error">{err}</div>}
      {out && (
        <div className="qm-layout">
          <div className="qm-header lp-section">
            <strong>{out.dunType === 'yang' ? 'Dương độn' : 'Âm độn'} cục {out.juNumber}</strong> · nguyên {vi(out.yuan)} · tuần thủ {vi(out.xunShou)} ·{' '}
            trực phù {vi(out.zhiFu.star)} (cung {out.zhiFu.palace}) · trực sử {vi(out.zhiShi.gate)} (cung {out.zhiShi.palace})
            <div className="dim">{vi(out.dateInfo.solarTerm)} · {vi(out.siZhu.year)} {vi(out.siZhu.month)} {vi(out.siZhu.day)} {vi(out.siZhu.hour)}</div>
          </div>
          <div className="qm-grid">
            {out.palaces.map((p) => {
              const pos = LUOSHU[p.palaceIndex];
              return pos ? <PalaceCell key={p.palaceIndex} p={p} style={{ gridRow: pos[0] + 1, gridColumn: pos[1] + 1 }} /> : null;
            })}
          </div>
          {out.globalFormations.length > 0 && (
            <details className="lp-section">
              <summary>Cách cục toàn cục ({out.globalFormations.length})</summary>
              {out.globalFormations.map((f, i) => <div key={i} className="row">{vi(f)}</div>)}
            </details>
          )}
        </div>
      )}
    </div>
  );
}
