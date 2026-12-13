import { useMemo, useState } from 'react';
import { calculateMeihua, type MeihuaOutput } from 'taibu-core/meihua';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';

type MeihuaHexagramInfo = MeihuaOutput['mainHexagram'];
type MeihuaTrigramInfo = MeihuaHexagramInfo['upperTrigram'];
import { vi, hexName } from '../lib/glossary';

const WX_VI: Record<string, string> = { 金: 'kim', 木: 'moc', 水: 'thuy', 火: 'hoa', 土: 'tho' };
const REL_VI: Record<string, string> = {
  比和: 'Tỷ hòa (hòa thuận)', 体生用: 'Thể sinh Dụng (hao tán)', 用生体: 'Dụng sinh Thể (đắc ích)',
  体克用: 'Thể khắc Dụng (khắc phục được)', 用克体: 'Dụng khắc Thể (bất lợi)',
};
const OUTCOME_VI: Record<string, string> = { 吉: 'Cát', 平: 'Bình', 凶: 'Hung' };
const SEASON_VI: Record<string, string> = { 旺: 'Vượng', 相: 'Tướng', 休: 'Hưu', 囚: 'Tù', 死: 'Tử' };
const TRIGRAM_LINE = ['━━', '━ ━'];

type Method = 'time' | 'number_pair' | 'number_triplet';

function trigramGlyph(t: MeihuaTrigramInfo): string {
  // code 3 bit dưới→trên, 1=dương; hiển thị từ trên xuống
  return t.code.split('').reverse().map((b: string) => TRIGRAM_LINE[b === '1' ? 0 : 1]).join('\n');
}

function HexCard({ title, h, note }: { title: string; h?: MeihuaHexagramInfo; note?: string }) {
  if (!h) return null;
  return (
    <div className="mh-card">
      <div className="mh-card-title dim">{title}</div>
      <div className="mh-card-name">{hexName(h.code, h.name)}</div>
      <pre className="mh-glyph">
        {trigramGlyph(h.upperTrigram)}
        {'\n'}{trigramGlyph(h.lowerTrigram)}
      </pre>
      <div className="dim">
        {vi(h.upperTrigram.name)}({vi(h.upperTrigram.element)}) / {vi(h.lowerTrigram.name)}({vi(h.lowerTrigram.element)})
        {note ? ` · ${note}` : ''}
      </div>
    </div>
  );
}

/** Số gieo Mai Hoa theo năm tháng ngày giờ nhưng đếm bằng âm lịch VN
 *  (điểm sóc UTC+7): thượng = chi năm + tháng + ngày, hạ = + canh giờ, động = tổng. */
function vnTimeCastNumbers(date: string, hour: number): number[] | null {
  try {
    const { y, m, d } = parseYmd(date);
    const vn = solar2vnLunar(d, m, y, 7);
    const yearBranch = ((vn.year - 4) % 12 + 12) % 12 + 1; // Tý=1 … Hợi=12
    const hourBranch = (Math.floor((hour + 1) / 2) % 12) + 1;
    const n1 = yearBranch + vn.month + vn.day;
    const n2 = n1 + hourBranch;
    return [n1, n2, n2];
  } catch {
    return null;
  }
}

export function MeihuaTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [question, setQuestion] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hour, setHour] = useState(() => new Date().getHours());
  const [minute, setMinute] = useState(() => new Date().getMinutes());
  const [method, setMethod] = useState<Method>('time');
  const [nums, setNums] = useState<[number, number, number]>([0, 0, 0]);

  // 'time' + lịch VN: tự tính số gieo theo âm VN rồi nạp qua number_triplet
  const vnNumbers = method === 'time' && cal === 'vn' ? vnTimeCastNumbers(date, hour) : null;

  const out: MeihuaOutput | null = useMemo(() => {
    try {
      const wall = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      const input: Parameters<typeof calculateMeihua>[0] = vnNumbers
        ? { question: question || 'Chưa nhập câu hỏi', date: wall, method: 'number_triplet', numbers: vnNumbers }
        : {
            question: question || 'Chưa nhập câu hỏi',
            date: wall,
            method,
            ...(method === 'number_pair' ? { numbers: [nums[0], nums[1]] }
              : method === 'number_triplet' ? { numbers: [nums[0], nums[1], nums[2]] }
              : {}),
          };
      return calculateMeihua(input);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [question, date, hour, minute, method, nums, vnNumbers]);

  const rel = out?.bodyUseRelation;
  const judge = out?.judgement;

  return (
    <div className="tab-meihua">
      <div className="controls-row">
        <div className="birth-form">
          <label className="wide">Câu hỏi
            <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Việc cần hỏi…" />
          </label>
          <label>Ngày gieo
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>Giờ
            <input type="number" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} />
          </label>
          <label>Phút
            <input type="number" min={0} max={59} value={minute} onChange={(e) => setMinute(Number(e.target.value))} />
          </label>
          <label>Phương pháp
            <select value={method} onChange={(e) => setMethod(e.target.value as Method)}>
              <option value="time">Theo năm tháng ngày giờ</option>
              <option value="number_pair">Theo 2 số (thượng/hạ)</option>
              <option value="number_triplet">Theo 3 số (thượng/hạ/động)</option>
            </select>
          </label>
          <CalPicker value={cal} onChange={setCal} />
          {method !== 'time' && (
            <label className="wide">Các số
              <span className="mh-nums">
                {[0, 1, 2].slice(0, method === 'number_pair' ? 2 : 3).map((i) => (
                  <input
                    key={i}
                    type="number"
                    value={nums[i]}
                    placeholder={['Thượng', 'Hạ', 'Động'][i]}
                    onChange={(e) => setNums(nums.map((x, j) => (j === i ? Number(e.target.value) : x)) as [number, number, number])}
                  />
                ))}
              </span>
            </label>
          )}
        </div>
      </div>

      {out && (
        <>
          <div className="row dim mh-meta">
            {vi(out.castMeta.methodLabel)} · {out.castMeta.inputSummary.map(vi).join(' · ')}
            {' · '}{vi(out.ganZhiTime.year.gan + out.ganZhiTime.year.zhi)} {vi(out.ganZhiTime.month.gan + out.ganZhiTime.month.zhi)}{' '}
            {vi(out.ganZhiTime.day.gan + out.ganZhiTime.day.zhi)} {vi(out.ganZhiTime.hour.gan + out.ganZhiTime.hour.zhi)}
            {' · '}Động hào {out.movingLine}
          </div>
          <div className="mh-grid">
            <HexCard title="Bản quái" h={out.mainHexagram} />
            <HexCard title="Hỗ quái" h={out.nuclearHexagram} />
            <HexCard title="Biến quái" h={out.changedHexagram} />
          </div>

          <div className="lp-section">
            <h3>
              Thể — Dụng
              {judge && (
                <span className={`flag ${judge.outcome === '吉' ? 'flag-good' : judge.outcome === '凶' ? 'flag-bad' : ''}`}>
                  {OUTCOME_VI[judge.outcome] ?? judge.outcome}
                </span>
              )}
            </h3>
            <div className="row">
              Thể: <b className={`wx-c-${WX_VI[out.bodyTrigram.element] ?? 'tho'}`}>{vi(out.bodyTrigram.name)} ({vi(out.bodyTrigram.element)})</b>
              {' — '}Dụng: <b className={`wx-c-${WX_VI[out.useTrigram.element] ?? 'tho'}`}>{vi(out.useTrigram.name)} ({vi(out.useTrigram.element)})</b>
            </div>
            {rel && <div className="row">{REL_VI[rel.relation] ?? vi(rel.relation)} — {vi(rel.summary)}</div>}
            <div className="row dim">
              Vượng suy theo tháng {vi(out.seasonalState.monthBranch)}: Thể {SEASON_VI[out.seasonalState.body]} · Dụng {SEASON_VI[out.seasonalState.use]}
              {out.seasonalState.changed ? ` · Biến ${SEASON_VI[out.seasonalState.changed]}` : ''}
            </div>
            {out.interactionReadings.map((r, i) => (
              <div key={i} className="row">{vi(r.stageLabel)}: {REL_VI[r.relation] ?? vi(r.relation)} — {vi(r.summary)}</div>
            ))}
            {out.timingHints.length > 0 && (
              <>
                <h4 className="dim">Ứng kỳ</h4>
                {out.timingHints.map((t, i) => (
                  <div key={i} className="row">{vi(t.summary)} ({vi(t.trigger)})</div>
                ))}
              </>
            )}
            {judge && (
              <>
                <h4 className="dim">Đoán</h4>
                <div className="row">{vi(judge.summary)}</div>
                {judge.basis.map((b, i) => <div key={i} className="row dim">· {vi(b)}</div>)}
              </>
            )}
            {out.mainHexagram.guaCi && (
              <details className="dim xl-original">
                <summary>Quẻ từ nguyên văn</summary>
                <pre className="xl-poem">{out.mainHexagram.guaCi}{'\n'}{out.mainHexagram.xiangCi}</pre>
              </details>
            )}
          </div>
        </>
      )}
    </div>
  );
}
