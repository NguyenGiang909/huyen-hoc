import { useEffect, useMemo, useState } from 'react';
import { usePersistedState } from '../lib/persist';
import { calculateQimen, deriveQimenPalace, type QimenInput, type QimenOutput } from 'taibu-core/qimen';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';
import { vi } from '../lib/glossary';
import { QimenLookup, qimenSelectorForLookup } from './QimenLookup';

type QimenPalaceInfo = QimenOutput['palaces'][number];

/** Lạc thư: 4 9 2 / 3 5 7 / 8 1 6 → vị trí grid theo palaceIndex */
const LUOSHU: Record<number, [number, number]> = {
  4: [0, 0], 9: [0, 1], 2: [0, 2],
  3: [1, 0], 5: [1, 1], 7: [1, 2],
  8: [2, 0], 1: [2, 1], 6: [2, 2],
};

/** ngũ hành → class màu, dùng chung palette với các học phái khác */
const WX_CLASS: Record<string, string> = { 木: 'moc', 火: 'hoa', 土: 'tho', 金: 'kim', 水: 'thuy' };

function PalaceCell({ p, style, active, onSelect }: {
  p: QimenPalaceInfo;
  style?: React.CSSProperties;
  active: boolean;
  onSelect: () => void;
}) {
  const flags = [
    p.isKongWang && 'không vong', p.isYiMa && 'dịch mã', p.isRuMu && 'nhập mộc', p.isMenPo && 'môn phá', p.isJiXing && 'kịch hình',
  ].filter((f): f is string => Boolean(f));
  const isCenter = p.palaceIndex === 5;
  const formations = p.formations.filter((name) => !(p.isMenPo && name === '门迫'));
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`qm-cell qm-cell-btn ${isCenter ? 'qm-center' : ''} ${active ? 'active' : ''}`}
      style={style}
      onClick={onSelect}
    >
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
      {formations.length > 0 && <div className="qm-formations">{formations.map(vi).join('；')}</div>}
    </button>
  );
}

interface QimenFormState {
  date: string;
  hour: number;
  minute: number;
  panType: 'zhuan' | 'fei';
  juMethod: 'chaibu' | 'maoshan' | 'equal';
  question: string;
}

function qimenInputFromForm(form: QimenFormState): QimenInput | null {
  const [year, month, day] = form.date.split('-').map(Number);
  if (!year) return null;
  return {
    year, month, day, hour: form.hour, minute: form.minute,
    panType: form.panType, juMethod: form.juMethod,
    question: form.question || undefined, timezone: 'Asia/Ho_Chi_Minh',
  };
}

export function QimenTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [form, setForm] = usePersistedState<QimenFormState>('qm-form', { date: '2026-12-05', hour: 15, minute: 0, panType: 'zhuan', juMethod: 'chaibu', question: '' });
  const [out, setOut] = useState<QimenOutput | null>(null);
  const [err, setErr] = useState('');
  const [lookup, setLookup] = useState('zhishi');
  const input = useMemo(() => qimenInputFromForm(form), [form]);

  useEffect(() => {
    let live = true;
    if (!input) return;
    calculateQimen(input)
      .then((r) => { if (live) { setOut(r); setErr(''); } })
      .catch((e) => { if (live) { setErr(String(e)); setOut(null); } });
    return () => { live = false; };
  }, [input]);

  const lookupState = useMemo(() => {
    if (!out || !input) return null;
    try {
      return { detail: deriveQimenPalace(out, qimenSelectorForLookup(lookup, out), input), missing: false };
    } catch {
      try {
        return { detail: deriveQimenPalace(out, { palace: out.zhiShi.palace }, input), missing: true };
      } catch {
        return null;
      }
    }
  }, [out, input, lookup]);
  const lookupDetail = lookupState?.detail ?? null;
  const activePalaceIndex = lookupDetail?.sections.宫位.宫位序号 ?? out?.zhiShi.palace;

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
              return pos ? (
                <PalaceCell
                  key={p.palaceIndex}
                  p={p}
                  active={activePalaceIndex === p.palaceIndex}
                  onSelect={() => setLookup(`palace:${p.palaceIndex}`)}
                  style={{ gridRow: pos[0] + 1, gridColumn: pos[1] + 1 }}
                />
              ) : null;
            })}
          </div>
          {lookupDetail && <QimenLookup detail={lookupDetail} chart={out} lookup={lookup} missing={lookupState?.missing ?? false} onLookup={setLookup} />}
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
