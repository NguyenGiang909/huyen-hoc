import { useEffect, useMemo, useState } from 'react';
import { calculateMeihua, type MeihuaOutput } from 'taibu-core/meihua';
import { calculateLiuyao, type LiuyaoOutput } from 'taibu-core/liuyao';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { CalPicker } from './BirthForm';
import type { CalSystem } from '../lib/ziwei';

import { vi } from '../lib/glossary';
import { viMeihua } from '../lib/meihua-vi';
import { usePersistedState } from '../lib/persist';
import { LiuyaoFrame } from './LiuyaoFrame';
import { MeihuaTuongTable } from './MeihuaTuongTable';
import { LogoPicker, BrandWebInput } from './LogoPicker';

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
  // mọi input nhớ localStorage — mở lại app thấy đúng quẻ đang xem gần nhất
  const [question, setQuestion] = usePersistedState('mh-question', '');
  const [date, setDate] = usePersistedState('mh-date', new Date().toISOString().slice(0, 10));
  const [hour, setHour] = usePersistedState('mh-hour', new Date().getHours());
  const [minute, setMinute] = usePersistedState('mh-minute', new Date().getMinutes());
  const [method, setMethod] = usePersistedState<Method>('mh-method', 'time');
  const [nums, setNums] = usePersistedState<[number, number, number]>('mh-nums', [0, 0, 0]);

  // 'time' + lịch VN: tự tính số gieo theo âm VN rồi nạp qua number_triplet.
  // Phải useMemo: vnTimeCastNumbers trả về array mới mỗi render; nếu để trực tiếp,
  // useMemo out bên dưới luôn thấy dependency đổi → useEffect nạp lại Lục Hào →
  // setLyOut → render lại, tạo vòng lặp vô hạn ngay cả khi tab đang ẩn.
  const vnNumbers = useMemo(
    () => (method === 'time' && cal === 'vn' ? vnTimeCastNumbers(date, hour) : null),
    [method, cal, date, hour],
  );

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

  // quẻ mai hoa → phân tích nạp giáp đầy đủ qua engine lục hào (cùng bản/biến quái):
  // khung hình Kinh Dịch Hội — lục thân, thế ứng, phục thần, lục thú, thần sát
  const [lyOut, setLyOut] = useState<LiuyaoOutput | null>(null);
  useEffect(() => {
    if (!out?.changedHexagram) { setLyOut(null); return; }
    let alive = true;
    const wall = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    calculateLiuyao({
      question: question || 'Chưa nhập câu hỏi',
      yongShenTargets: ['妻财', '官鬼', '父母', '兄弟', '子孙'],
      date: wall,
      timezone: 'Asia/Ho_Chi_Minh',
      seed: `mh|${question}|${wall}|${out.mainHexagram.name}|${out.changedHexagram.name}`,
      detailLevel: 'default',
      method: 'select',
      hexagramName: out.mainHexagram.name,
      changedHexagramName: out.changedHexagram.name,
    })
      .then((r) => { if (alive) setLyOut(r); })
      .catch((e) => { if (alive) { console.error(e); setLyOut(null); } });
    return () => { alive = false; };
  }, [out, date, hour, minute, question]);

  const rel = out?.bodyUseRelation;
  const judge = out?.judgement;

  const methodVi = out
    ? method === 'time'
      ? 'Mai Hoa — theo năm tháng ngày giờ'
      : method === 'number_pair'
        ? `Mai Hoa (seri tiền): ${nums[0]}, ${nums[1]}`
        : `Mai Hoa (seri 3 số): ${nums[0]}, ${nums[1]}, ${nums[2]}`
    : '';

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
        <LogoPicker />
        <BrandWebInput />
      </div>

      {out && (
        <div className="ly-split">
          <div className="ly-split-l">
      {lyOut && (
        <LiuyaoFrame
          out={lyOut}
          date={date}
          hour={hour}
          minute={minute}
          cal={cal}
          question={question}
          methodVi={methodVi}
          showYongShen={false}
          showNuclear
          trigramRoles={out.movingLine <= 3
            ? { upper: 'Thể' as const, lower: 'Dụng' as const }
            : { upper: 'Dụng' as const, lower: 'Thể' as const }}
          headerExtra={
            castDerivation(out, method, nums, vnNumbers)
              ? <div className="dim lyf-derive">{castDerivation(out, method, nums, vnNumbers)}</div>
              : undefined
          }
        />
      )}
          </div>
          <div className="ly-split-r">
      <MeihuaTuongTable out={out} />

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
          </div>
        </div>
      )}
    </div>
  );
}
