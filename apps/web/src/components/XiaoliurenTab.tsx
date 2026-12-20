import { useMemo } from 'react';
import { usePersistedState } from '../lib/persist';
import { calculateXiaoliurenData, type XiaoliurenStatus } from 'taibu-core/xiaoliuren';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { CalPicker } from './BirthForm';
import { vi, XIAOLIUREN_VI } from '../lib/glossary';
import type { CalSystem } from '../lib/ziwei';

const VIET: Record<string, string> = {
  大安: 'Đại An', 留连: 'Lưu Liên', 速喜: 'Tốc Hỷ', 赤口: 'Xích Khẩu', 小吉: 'Tiểu Cát', 空亡: 'Không Vong',
};
const NATURE_VI: Record<string, string> = { 吉: 'Cát', 凶: 'Hung', 半吉半凶: 'Bán cát bán hung' };
const ORDER: XiaoliurenStatus[] = ['大安', '留连', '速喜', '赤口', '小吉', '空亡'];

export function XiaoliurenTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [date, setDate] = usePersistedState('xlr-date', '2026-12-05');
  const [hour, setHour] = usePersistedState('xlr-hour', 15);
  const [question, setQuestion] = usePersistedState('xlr-question', '');

  const out = useMemo(() => {
    try {
      if (cal === 'vn') {
        // nạp âm VN (điểm sóc UTC+7) trực tiếp — engine không tự quy đổi nữa
        const { y, m, d } = parseYmd(date);
        const vn = solar2vnLunar(d, m, y, 7);
        return calculateXiaoliurenData({
          lunarMonth: vn.month, lunarDay: vn.day, isLeapMonth: vn.isLeap,
          leapMonthStrategy: 'repeat',
          hour, hourType: 'clock', question: question || undefined,
        });
      }
      return calculateXiaoliurenData({ date, hour, hourType: 'clock', question: question || undefined });
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [date, hour, question, cal]);

  const trans = out ? XIAOLIUREN_VI[out.result.name] : null;

  return (
    <div className="tab-xiaoliuren">
      <div className="controls-row">
        <div className="birth-form">
          <label>Ngày (dương lịch)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Giờ (0–23)<input type="number" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} /></label>
          <CalPicker value={cal} onChange={setCal} />
          <label className="wide">Câu hỏi<input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Việc cần hỏi…" /></label>
        </div>
      </div>
      {out && (
        <div className="xl-layout">
          <div className="xl-grid">
            {ORDER.map((s) => {
              const active = out.hourStatus === s;
              const inChain = [out.monthStatus, out.dayStatus, out.hourStatus].filter((x) => x === s).length;
              return (
                <div key={s} className={`xl-cell ${active ? 'active' : ''}`}>
                  <div className="xl-name">{VIET[s]}</div>
                  {inChain > 0 && <div className="xl-marks">{'●'.repeat(inChain)}</div>}
                </div>
              );
            })}
          </div>
          <div className="xl-result lp-section">
            <h3>
              Kết quả: {VIET[out.result.name]}
              <span className={`flag ${out.result.nature === '吉' ? 'flag-good' : out.result.nature === '凶' ? 'flag-bad' : ''}`}>{NATURE_VI[out.result.nature] ?? out.result.nature}</span>
            </h3>
            <div className="row dim">
              Tháng: {VIET[out.monthStatus]} → Ngày: {VIET[out.dayStatus]} → Giờ: {VIET[out.hourStatus]}
            </div>
            <div className="row">Ngũ hành {vi(out.result.element)} · {vi(out.result.direction)}</div>
            <p className="row">{trans?.description ?? vi(out.result.description)}</p>
            <pre className="xl-poem">{trans?.poem ?? out.result.poem}</pre>
            {trans && <details className="dim xl-original"><summary>Nguyên văn Hán</summary><pre className="xl-poem">{out.result.poem}</pre></details>}
          </div>
        </div>
      )}
    </div>
  );
}
