import { useEffect, useMemo, useState } from 'react';
import { calculateLiuyao, type LiuyaoOutput } from 'taibu-core/liuyao';
import { HEXAGRAMS } from 'taibu-core/data/hexagrams';
import { CalPicker } from './BirthForm';
import { vi, hexName } from '../lib/glossary';
import { LiuyaoFrame, YaoBar, YongShenPanel } from './LiuyaoFrame';
import type { CalSystem } from '../lib/ziwei';
import { usePersistedState } from '../lib/persist';
import { LogoPicker, BrandWebInput } from './LogoPicker';

const YONG_SHEN = ['妻财', '官鬼', '父母', '兄弟', '子孙'] as const;

type Method = 'time' | 'coins' | 'select';

export function LiuyaoTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  // mọi input nhớ localStorage — mở lại app thấy đúng quẻ đang xem gần nhất
  const [question, setQuestion] = usePersistedState('lh-question', '');
  const [date, setDate] = usePersistedState('lh-date', new Date().toISOString().slice(0, 10));
  const [hour, setHour] = usePersistedState('lh-hour', new Date().getHours());
  const [minute, setMinute] = usePersistedState('lh-minute', new Date().getMinutes());
  const [method, setMethod] = usePersistedState<Method>('lh-method', 'coins');
  // gieo đồng xu: tổng 3 đồng xu mỗi lần, hào 1 (dưới) → hào 6 (trên)
  const [yaos, setYaos] = usePersistedState<number[]>('lh-yaos', [7, 7, 7, 7, 7, 7]);
  const [hexSel, setHexSel] = usePersistedState('lh-hexsel', '乾为天');
  // hào động chọn tay trong chế độ chọn quẻ — index 0 = hào 1 (dưới).
  // Người gieo xuống tiền biết hào nào động, không tự tính biến quái —
  // biến quái được suy ra tự động bằng cách lật các hào động.
  const [movingSel, setMovingSel] = usePersistedState<boolean[]>('lh-movingsel', [false, false, false, false, false, false]);
  const [targets, setTargets] = usePersistedState<string[]>('lh-targets', ['妻财', '官鬼', '父母', '兄弟', '子孙']);
  const [out, setOut] = useState<LiuyaoOutput | null>(null);
  const [err, setErr] = useState('');

  const hexOptions = useMemo(() => {
    // nguồn chuẩn từ engine: đủ 64 quẻ tên giản thể (findHexagram chỉ nhận giản thể —
    // bảng cũ dùng tên phồn thể nên rớt mất 47/64 quẻ), thứ tự chuẩn Kinh Dịch
    return HEXAGRAMS.map((h) => [h.name, hexName(h.code, h.name)] as [string, string]);
  }, []);

  const selBase = useMemo(() => HEXAGRAMS.find((h) => h.name === hexSel) ?? null, [hexSel]);
  // biến quái suy ra bằng lật bit tại các hào động (code bit i = hào i+1, dưới→trên)
  const selChangedHex = useMemo(() => {
    if (!selBase || !movingSel.some(Boolean)) return null;
    const flipped = selBase.code.split('').map((c, i) => (movingSel[i] ? (c === '1' ? '0' : '1') : c)).join('');
    return HEXAGRAMS.find((h) => h.code === flipped) ?? null;
  }, [selBase, movingSel]);

  useEffect(() => {
    let alive = true;
    const dateStr = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const input: Parameters<typeof calculateLiuyao>[0] = {
      question: question || 'Chưa nhập câu hỏi',
      yongShenTargets: targets as never[],
      date: dateStr,
      timezone: 'Asia/Ho_Chi_Minh',
      // taibu-core hash seed bằng node:crypto — không có trong browser;
      // truyền seed sẵn để bỏ qua bước hash (phương pháp thủ công vốn không dùng RNG)
      seed: `lh|${question}|${dateStr}|${method}|${yaos.join(',')}`,
      detailLevel: 'default',
      ...(method === 'coins'
        ? { method: 'coins' as const, yaoValues: yaos }
        : method === 'select'
          ? { method: 'select' as const, hexagramName: hexSel, changedHexagramName: selChangedHex?.name || undefined }
          : { method: 'time' as const }),
    };
    calculateLiuyao(input)
      .then((r) => { if (alive) { setOut(r); setErr(''); } })
      .catch((e) => { if (alive) { setErr(String(e?.message ?? e)); } });
    return () => { alive = false; };
  }, [question, date, hour, minute, method, yaos, hexSel, selChangedHex, targets]);

  const methodVi = method === 'coins' ? 'Lục hào — gieo đồng xu' : method === 'time' ? 'Lục hào — theo giờ' : 'Lục hào — chọn quẻ sẵn';

  return (
    <div className="tab-liuyao">
      <div className="controls-row">
        <div className="birth-form">
          <label className="wide">Câu hỏi
            <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Việc cần hỏi…" />
          </label>
          <label>Ngày gieo
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>Giờ (0–23)
            <input type="number" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} />
          </label>
          <label>Phút
            <input type="number" min={0} max={59} value={minute} onChange={(e) => setMinute(Number(e.target.value))} />
          </label>
          <label>Phương pháp
            <select value={method} onChange={(e) => setMethod(e.target.value as Method)}>
              <option value="coins">Gieo đồng xu (6 lần)</option>
              <option value="time">Theo giờ gieo</option>
              <option value="select">Chọn quẻ sẵn</option>
            </select>
          </label>
          <CalPicker value={cal} onChange={setCal} />
          <label className="wide">Dụng thần tra
            <span className="ly-targets">
              {YONG_SHEN.map((t) => (
                <label key={t} className="ly-tg">
                  <input
                    type="checkbox"
                    checked={targets.includes(t)}
                    onChange={(e) =>
                      setTargets(e.target.checked ? [...targets, t] : targets.filter((x) => x !== t))
                    }
                  />
                  {vi(t)}
                </label>
              ))}
            </span>
          </label>
        </div>
        <LogoPicker />
        <BrandWebInput />
      </div>

      {method === 'coins' && (
        <div className="ly-coins birth-form">
          {yaos.map((v, i) => (
            <label key={i}>Hào {i + 1} {i === 0 ? '(dưới)' : i === 5 ? '(trên)' : ''}
              <select value={v} onChange={(e) => setYaos(yaos.map((x, j) => (j === i ? Number(e.target.value) : x)))}>
                <option value={7}>Thiếu Dương — 7 (2 ngửa 1 sấp)</option>
                <option value={8}>Thiếu Âm — 8 (2 sấp 1 ngửa)</option>
                <option value={9}>Lão Dương động — 9 (3 ngửa)</option>
                <option value={6}>Lão Âm động — 6 (3 sấp)</option>
              </select>
            </label>
          ))}
        </div>
      )}
      {method === 'select' && (
        <div className="ly-coins birth-form">
          <label>Bản quẻ
            <select value={hexSel} onChange={(e) => setHexSel(e.target.value)}>
              {hexOptions.map(([zh, name]) => <option key={zh} value={zh}>{name}</option>)}
            </select>
          </label>
          <div className="ly-dong-wrap">
            <span className="ly-dong-label">Hào động — bấm vào nét hào để chọn (trên xuống dưới):</span>
            <div className="ly-dong-picker">
              {[6, 5, 4, 3, 2, 1].map((pos) => {
                const idx = pos - 1;
                const yang = selBase ? selBase.code[idx] === '1' : true;
                return (
                  <button
                    key={pos}
                    type="button"
                    className={`ly-dong-line${movingSel[idx] ? ' on' : ''}`}
                    onClick={() => setMovingSel((prev) => prev.map((v, j) => (j === idx ? !v : v)))}
                    title={`Hào ${pos}${movingSel[idx] ? ' động' : ''}`}
                  >
                    <YaoBar yang={yang} mv={movingSel[idx]} big />
                    <span className="ly-dong-pos">hào {pos}{movingSel[idx] ? ' động' : ''}</span>
                  </button>
                );
              })}
            </div>
            <span className="ly-bien-result">
              Biến quái: {selChangedHex ? <b>{hexName(selChangedHex.code, selChangedHex.name)}</b> : <span className="dim">— quẻ tĩnh, không hào động</span>}
            </span>
          </div>
        </div>
      )}

      {err && <p className="ly-err">{err}</p>}
      {out && (
        <div className="ly-split">
          <div className="ly-split-l">
            <LiuyaoFrame
              out={out}
              date={date}
              hour={hour}
              minute={minute}
              cal={cal}
              question={question}
              methodVi={methodVi}
              showYongShen={false}
            />
          </div>
          <div className="ly-split-r">
            <YongShenPanel out={out} />
          </div>
        </div>
      )}
    </div>
  );
}
