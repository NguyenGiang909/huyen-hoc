import { useMemo, useState } from 'react';
import { calculateMeihua, type MeihuaOutput } from 'taibu-core/meihua';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';

type MeihuaHexagramInfo = MeihuaOutput['mainHexagram'];
type MeihuaTrigramInfo = MeihuaHexagramInfo['upperTrigram'];
import { vi, hexName } from '../lib/glossary';
import { viMeihua } from '../lib/meihua-vi';

const WX_VI: Record<string, string> = { 金: 'kim', 木: 'moc', 水: 'thuy', 火: 'hoa', 土: 'tho' };
const REL_VI: Record<string, string> = {
  比和: 'Tỷ hòa (hòa thuận)', 体生用: 'Thể sinh Dụng (hao tán)', 用生体: 'Dụng sinh Thể (đắc ích)',
  体克用: 'Thể khắc Dụng (khắc phục được)', 用克体: 'Dụng khắc Thể (bất lợi)',
};
const OUTCOME_VI: Record<string, string> = { 吉: 'Cát', 平: 'Bình', 凶: 'Hung' };
const SEASON_VI: Record<string, string> = { 旺: 'Vượng', 相: 'Tướng', 休: 'Hưu', 囚: 'Tù', 死: 'Tử' };
// ký hiệu bát quái theo tên Hán (giản thể như engine trả)
const TRIGRAM_GLYPH: Record<string, string> = { 乾: '☰', 兑: '☱', 离: '☲', 震: '☳', 巽: '☴', 坎: '☵', 艮: '☶', 坤: '☷' };

type Method = 'time' | 'number_pair' | 'number_triplet';

function wxCls(el: string): string {
  return `wx-c-${WX_VI[el] ?? 'tho'}`;
}

/** Mũi tên quan hệ sinh khắc — chiều đi từ bên tác động sang bên chịu. */
function relArrow(rel: string): string {
  switch (rel) {
    case '用生体': return '⟵ sinh';
    case '体生用': return 'sinh ⟶';
    case '体克用': return 'khắc ⟶';
    case '用克体': return '⟵ khắc';
    default: return '≈';
  }
}

/** Dòng suy diễn số → quái kiểm chứng được, kiểu các bài gieo trên diễn đàn:
 *  "20∶8 dư 4 → thượng Chấn · 26∶8 dư 2 → hạ Đoài · 26∶6 dư 2 → hào 2".
 *  Theo đúng semantics engine: triplet [a,b,c] = tổng thượng/hạ/động;
 *  pair [a,b]: động = (a+b)∶6; time: total − hour = tổng thượng. */
function castDerivation(
  out: MeihuaOutput,
  method: Method,
  nums: [number, number, number],
  vnNumbers: number[] | null,
): string | null {
  const rem = (sum: number, base: number) => {
    const r = sum % base;
    return r === 0 ? `dư 0 lấy ${base}` : `dư ${r}`;
  };
  const up = vi(out.mainHexagram.upperTrigram.name);
  const lo = vi(out.mainHexagram.lowerTrigram.name);
  const mv = out.movingLine;
  let upperSum: number, lowerSum: number, movingSum: number;
  if (vnNumbers) {
    [upperSum, lowerSum, movingSum] = [vnNumbers[0], vnNumbers[1], vnNumbers[2]];
  } else if (method === 'number_triplet') {
    [upperSum, lowerSum, movingSum] = nums;
  } else if (method === 'number_pair') {
    [upperSum, lowerSum, movingSum] = [nums[0], nums[1], nums[0] + nums[1]];
  } else {
    const rn = out.castMeta.resolvedNumbers;
    if (!rn || rn.total == null || rn.hour == null) return null;
    upperSum = rn.total - rn.hour;
    lowerSum = rn.total;
    movingSum = rn.total;
  }
  return `Suy diễn: ${upperSum}∶8 ${rem(upperSum, 8)} → thượng ${up} · ${lowerSum}∶8 ${rem(lowerSum, 8)} → hạ ${lo} · ${movingSum}∶6 ${rem(movingSum, 6)} → hào ${mv} động`;
}

/** Một hào: nét liền (dương) hoặc đứt (âm); hào động tô đỏ kèm dấu chấm. */
function MhYao({ yang, moving }: { yang: boolean; moving?: boolean }) {
  return (
    <div className={`mh-yao${moving ? ' mv' : ''}`}>
      <span className={`mh-yao-bar ${yang ? 'yang' : 'yin'}`}><i /><i /></span>
      <span className="mh-yao-mk">{moving ? '●' : ''}</span>
    </div>
  );
}

/** Hình quẻ sáu hào kiểu mệnh bàn diễn đàn VN: hai nhóm quái trên/dưới tách rõ,
 *  nhãn Thể/Dụng gác bên trái nhóm tương ứng (chỉ bản quái),
 *  tên + ngũ hành từng quái đơn bên phải, hào động đỏ. */
function MhHexFigure({
  h, movingLine, bodyUpper, title, stage, small, main,
}: {
  h: MeihuaHexagramInfo;
  movingLine?: number;      // hào cần tô đỏ (bản + biến)
  bodyUpper?: boolean;      // bản quái: Thể nằm ở quái trên?
  title: string;
  stage: string;
  small?: boolean;
  main?: boolean;
}) {
  // code bit i = hào i+1 dưới→trên; vẽ hào 6 trên cùng xuống hào 1
  const grp = (posList: number[], tri: MeihuaTrigramInfo, isUpper: boolean) => (
    <div className="mh-grp">
      <span className={`mh-bu${bodyUpper === undefined ? ' none' : ''} ${(bodyUpper === isUpper) ? 'the' : 'dung'}`}>
        {bodyUpper === undefined ? '' : (bodyUpper === isUpper ? 'Thể' : 'Dụng')}
      </span>
      <span className="mh-lines">
        {posList.map((pos) => (
          <MhYao key={pos} yang={h.code[pos - 1] === '1'} moving={movingLine === pos} />
        ))}
      </span>
      <span className="mh-tri">
        <b className={wxCls(tri.element)}>{TRIGRAM_GLYPH[tri.name] ?? ''} {vi(tri.name)}</b>
        <span className={`dim mh-tri-el ${wxCls(tri.element)}`}>{vi(tri.element)}</span>
      </span>
    </div>
  );
  return (
    <div className={`mh-fig${small ? ' small' : ''}${main ? ' main' : ''}`}>
      <div className="mh-fig-head">
        <span className="mh-fig-title">{title}</span>
        <span className="dim">{stage}</span>
      </div>
      <div className="mh-fig-hex">
        {grp([6, 5, 4], h.upperTrigram, true)}
        {grp([3, 2, 1], h.lowerTrigram, false)}
      </div>
      <div className="mh-fig-name">{hexName(h.code, h.name)}</div>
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
            {{ time: 'Gieo theo năm tháng ngày giờ', number_pair: 'Gieo theo hai số', number_triplet: 'Gieo theo ba số' }[method]}
            {' · '}năm {vi(out.ganZhiTime.year.gan + out.ganZhiTime.year.zhi)} · tháng {vi(out.ganZhiTime.month.gan + out.ganZhiTime.month.zhi)}
            {' · '}ngày {vi(out.ganZhiTime.day.gan + out.ganZhiTime.day.zhi)} · giờ {vi(out.ganZhiTime.hour.gan + out.ganZhiTime.hour.zhi)}
            {' · '}động hào {out.movingLine}
          </div>
          {castDerivation(out, method, nums, vnNumbers) && (
            <div className="row dim mh-derive">{castDerivation(out, method, nums, vnNumbers)}</div>
          )}

          {/* tiến trình quẻ kiểu mệnh bàn diễn đàn: hiện tại → diễn biến → kết quả */}
          <div className="mh-flow">
            <MhHexFigure
              h={out.mainHexagram}
              movingLine={out.movingLine}
              bodyUpper={out.movingLine <= 3}
              title="Bản quái"
              stage="hiện tại"
              main
            />
            <div className="mh-arrow">→</div>
            {out.nuclearHexagram && (
              <MhHexFigure h={out.nuclearHexagram} title="Hỗ quái" stage="diễn biến giữa" small />
            )}
            <div className="mh-arrow">→</div>
            {out.changedHexagram && (
              <MhHexFigure
                h={out.changedHexagram}
                movingLine={out.movingLine}
                title="Biến quái"
                stage="kết quả"
              />
            )}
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

            {/* sơ đồ sinh khắc: hai quái + mũi tên quan hệ, màu ngũ hành */}
            {rel && (
              <div className="mh-td">
                <div className="mh-td-chip">
                  <span className="mh-td-role">Thể — người hỏi</span>
                  <b className={wxCls(out.bodyTrigram.element)}>
                    {TRIGRAM_GLYPH[out.bodyTrigram.name] ?? ''} {vi(out.bodyTrigram.name)} · {vi(out.bodyTrigram.element)}
                  </b>
                  <span className={`mh-ss ss-${out.seasonalState.body}`}>{SEASON_VI[out.seasonalState.body]}</span>
                </div>
                <div className={`mh-td-rel ${rel.favorable ? 'good' : 'bad'}`}>
                  <span className="mh-td-arrow">{relArrow(rel.relation)}</span>
                  <span>{REL_VI[rel.relation] ?? vi(rel.relation)}</span>
                </div>
                <div className="mh-td-chip">
                  <span className="mh-td-role">Dụng — sự việc</span>
                  <b className={wxCls(out.useTrigram.element)}>
                    {TRIGRAM_GLYPH[out.useTrigram.name] ?? ''} {vi(out.useTrigram.name)} · {vi(out.useTrigram.element)}
                  </b>
                  <span className={`mh-ss ss-${out.seasonalState.use}`}>{SEASON_VI[out.seasonalState.use]}</span>
                </div>
              </div>
            )}
            {rel && <div className="row">{viMeihua(rel.summary)}</div>}
            <div className="row dim">
              Vượng suy theo tháng {vi(out.seasonalState.monthBranch)}
              {out.seasonalState.changed ? ` · quái biến: ${SEASON_VI[out.seasonalState.changed]}` : ''}
            </div>

            <h4 className="dim">Sinh khắc theo tiến trình</h4>
            <div className="mh-stages">
              {out.interactionReadings.map((r, i) => (
                <div key={i} className={`mh-stage ${r.favorable ? 'good' : 'bad'}`}>
                  <span className="mh-stage-dot" />
                  <div>
                    <b>{viMeihua(r.stageLabel)}</b> — {REL_VI[r.relation] ?? vi(r.relation)}
                    <div className="dim">{viMeihua(r.summary)}</div>
                  </div>
                </div>
              ))}
            </div>

            {out.timingHints.length > 0 && (
              <>
                <h4 className="dim">Ứng kỳ</h4>
                <div className="mh-timing">
                  {out.timingHints.map((t, i) => (
                    <span key={i} className="mh-time-chip" title={viMeihua(t.summary)}>{viMeihua(t.trigger)}</span>
                  ))}
                </div>
                {out.timingHints.map((t, i) => (
                  <div key={i} className="row dim">· {viMeihua(t.summary)}</div>
                ))}
              </>
            )}
            {judge && (
              <>
                <h4 className="dim">Đoán</h4>
                <div className="row">{viMeihua(judge.summary)}</div>
                {judge.basis.map((b, i) => <div key={i} className="row dim">· {viMeihua(b)}</div>)}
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
