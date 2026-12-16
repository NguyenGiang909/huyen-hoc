import { useEffect, useMemo, useState } from 'react';
import { calculateLiuyao, findHexagram, getHexagramContext, TRIGRAM_NA_JIA, type LiuyaoOutput } from 'taibu-core/liuyao';
import { HEXAGRAMS } from 'taibu-core/data/hexagrams';
import { Lunar } from 'lunar-typescript';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { CalPicker } from './BirthForm';
import { vi, hexName } from '../lib/glossary';
import { viLiuyao } from '../lib/liuyao-vi';
import type { CalSystem } from '../lib/ziwei';

const CAN_WX: Record<string, string> = {
  甲: 'moc', 乙: 'moc', 丙: 'hoa', 丁: 'hoa', 戊: 'tho',
  己: 'tho', 庚: 'kim', 辛: 'kim', 壬: 'thuy', 癸: 'thuy',
};
const CHI_WX: Record<string, string> = {
  子: 'thuy', 丑: 'tho', 寅: 'moc', 卯: 'moc', 辰: 'tho', 巳: 'hoa',
  午: 'hoa', 未: 'tho', 申: 'kim', 酉: 'kim', 戌: 'tho', 亥: 'thuy',
};
const WX_VI: Record<string, string> = { 金: 'kim', 木: 'moc', 水: 'thuy', 火: 'hoa', 土: 'tho' };
const LIU_SHEN_VI: Record<string, string> = {
  青龙: 'Thanh Long', 朱雀: 'Chu Tước', 勾陈: 'Câu Trần',
  螣蛇: 'Đằng Xà', 腾蛇: 'Đằng Xà', 白虎: 'Bạch Hổ', 玄武: 'Huyền Vũ',
};
const YONG_SHEN = ['妻财', '官鬼', '父母', '兄弟', '子孙'] as const;

type Method = 'time' | 'coins' | 'select';

// ── nạp giáp đầy đủ (can + chi), lục thân, vượng suy, thần sát cột ──────
const TRI_BY_CODE: Record<string, string> = {
  '111': '乾', '110': '兑', '101': '离', '100': '震',
  '011': '巽', '010': '坎', '001': '艮', '000': '坤',
};
const NA_STEM: Record<string, [string, string]> = {
  乾: ['甲', '壬'], 坤: ['乙', '癸'], 震: ['庚', '庚'], 巽: ['辛', '辛'],
  坎: ['戊', '戊'], 离: ['己', '己'], 艮: ['丙', '丙'], 兑: ['丁', '丁'],
};
const BRANCH_EL: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};
const SHENG: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const KE: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
const LOC_OF: Record<string, string> = {
  甲: '寅', 乙: '卯', 丙: '巳', 戊: '巳', 丁: '午',
  己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子',
};
const QUI_OF: Record<string, string> = {
  甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申',
  丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '巳卯', 癸: '巳卯',
};
/** Thứ tự quẻ trong bát cung: 0=bát thuần … 6=du hồn, 7=quy hồn. */
const PALACE_ORDER_VI = ['BÁT THUẦN', 'NHẤT THẾ', 'NHỊ THẾ', 'TAM THẾ', 'TỨ THẾ', 'NGŨ THẾ', 'DU HỒN', 'QUY HỒN'];
const MA_DAO: Record<string, { ma: string; dao: string }> = {
  申: { ma: '寅', dao: '酉' }, 子: { ma: '寅', dao: '酉' }, 辰: { ma: '寅', dao: '酉' },
  寅: { ma: '申', dao: '卯' }, 午: { ma: '申', dao: '卯' }, 戌: { ma: '申', dao: '卯' },
  巳: { ma: '亥', dao: '午' }, 酉: { ma: '亥', dao: '午' }, 丑: { ma: '亥', dao: '午' },
  亥: { ma: '巳', dao: '子' }, 卯: { ma: '巳', dao: '子' }, 未: { ma: '巳', dao: '子' },
};

/** Quẻ đề (tượng quẻ) 64 quẻ theo code 6 hào (hào 1→6) — bảng tượng quẻ bốc dịch truyền thống VN. */
const GUA_DE: Record<string, string> = {
  '111111': 'Khốn Long Đắc Thủy', '000000': 'Ngạ Hổ Đắc Thực', '100010': 'Loạn Ti Vô Đầu',
  '010001': 'Tiểu Quỷ Thâu Tiền', '111010': 'Minh Châu Xuất Thổ', '010111': 'Nhị Nhân Tranh Lộ',
  '010000': 'Mã Đáo Thành Công', '000010': 'Thuận Phong Hành Thuyền', '111011': 'Mật Vân Bất Vũ',
  '110111': 'Phụng Minh Kỳ Sơn', '111000': 'Hỉ Báo Tam Nguyên', '000111': 'Hổ Lạc Hãm Khanh',
  '101111': 'Tiên Nhân Chỉ Lộ', '111101': 'Trảm Thọ Mô Tước', '001000': 'Nhị Nhân Phân Kim',
  '000100': 'Thanh Long Đắc Vị', '100110': 'Bộ Bộ Đăng Cao', '011001': 'Thôi Ma Phấn Đạo',
  '110000': 'Phát Chánh Thi Nhân', '000011': 'Hạn Bồng Phùng Hà', '100101': 'Cơ Nhân Ngộ Thực',
  '101001': 'Hỉ Khí Doanh Môn', '000001': 'Ưng Thước Đồng Lâm', '100000': 'Phu Thê Phản Mục',
  '100111': 'Điểu Bị Lao Lung', '111001': 'Trận Thế Đắc Khai', '100001': 'Vị Thủy Phỏng Hiền',
  '011110': 'Dạ Mộng Kim Ngân', '010010': 'Thủy Để Lao Nguyệt', '101101': 'Thiên Quan Tứ Phúc',
  '001110': 'Manh Nha Xuất Thổ', '011100': 'Ngư Lai Tràng Võng', '001111': 'Nùng Vân Tế Nhật',
  '111100': 'Công Sư Đắc Mộc', '000101': 'Sử Địa Đắc Kim', '101000': 'Quá Giang Chiết Kiều',
  '101011': 'Cảnh Lý Quan Hoa', '110101': 'Phản Mại Trư Dương', '001010': 'Vũ Tuyết Tải Đồ',
  '010100': 'Ngũ Quan Thoát Nạn', '110001': 'Thôi Xa Phí Lực', '100011': 'Khô Mộc Khai Hoa',
  '111110': 'Du Phong Thoát Võng', '011111': 'Tha Hương Ngộ Hữu', '000110': 'Lý Ngư Hóa Long',
  '011000': 'Chỉ Nhật Cao Thăng', '010110': 'Thoát Lãng Trừu Đê', '011010': 'Khô Tỉnh Sanh Tuyền',
  '101110': 'Hạn Miêu Đắc Vũ', '011101': 'Ngư Nhân Đắc Lợi', '100100': 'Kim Chung Dạ Tràng',
  '001001': 'Nhân Đoản Táo Cao', '001011': 'Tuấn Mã Xuất Lung', '110100': 'Duyên Mộc Cầu Ngư',
  '101100': 'Cổ Kính Trùng Minh', '001101': 'Túc Điểu Phấn Sào', '011011': 'Châu Đắc Thuận Phong',
  '110110': 'Chẩn Thủy Hòa Nê', '010011': 'Cách Hà Vọng Kim', '110010': 'Trảm Tướng Phong Thần',
  '110011': 'Hành Tẩu Bạc Băng', '001100': 'Cấp Quá Độc Kiều', '101010': 'Kim Bảng Đề Danh',
  '010101': 'Tiểu Nhân Hãm Hại',
};

/** Lục xung (bát thuần + Vô Vọng, Đại Tráng) và lục hợp quái theo code. */
const LIU_CHONG = new Set(['111111', '000000', '010010', '101101', '100100', '001001', '011011', '110110', '100111', '111100']);
const LIU_HE = new Set(['000111', '111000', '010110', '110010', '001101', '101001', '000100', '100000']);

const JIEQI_VI: Record<string, string> = {
  立春: 'Lập Xuân', 雨水: 'Vũ Thủy', 驚蟄: 'Kinh Trập', 惊蛰: 'Kinh Trập',
  春分: 'Xuân Phân', 清明: 'Thanh Minh', 穀雨: 'Cốc Vũ', 谷雨: 'Cốc Vũ',
  立夏: 'Lập Hạ', 小滿: 'Tiểu Mãn', 小满: 'Tiểu Mãn', 芒種: 'Mang Chủng', 芒种: 'Mang Chủng',
  夏至: 'Hạ Chí', 小暑: 'Tiểu Thử', 大暑: 'Đại Thử', 立秋: 'Lập Thu',
  處暑: 'Xử Thử', 处暑: 'Xử Thử', 白露: 'Bạch Lộ', 秋分: 'Thu Phân',
  寒露: 'Hàn Lộ', 霜降: 'Sương Giáng', 立冬: 'Lập Đông', 小雪: 'Tiểu Tuyết',
  大雪: 'Đại Tuyết', 冬至: 'Đông Chí', 小寒: 'Tiểu Hàn', 大寒: 'Đại Hàn',
};

interface LyLine { pos: number; stem: string; branch: string; el: string; lq: string; yang: boolean; changing: boolean }

/** 6 hào của một quẻ (theo code 6 bit dưới→trên) + nạp giáp + lục thân theo cung gốc. */
function linesOf(hexCode: string, palEl: string, changing: Set<number>): LyLine[] {
  return [1, 2, 3, 4, 5, 6].map((pos) => {
    const triCode = pos <= 3 ? hexCode.slice(0, 3) : hexCode.slice(3);
    const tri = TRI_BY_CODE[triCode];
    const branch = TRIGRAM_NA_JIA[tri][pos <= 3 ? 'lower' : 'upper'][pos <= 3 ? pos - 1 : pos - 4];
    const stem = NA_STEM[tri][pos <= 3 ? 0 : 1];
    const el = BRANCH_EL[branch];
    const lq = el === palEl ? '兄弟'
      : SHENG[el] === palEl ? '父母'
      : SHENG[palEl] === el ? '子孙'
      : KE[el] === palEl ? '官鬼' : '妻财';
    return { pos, stem, branch, el, lq, yang: hexCode[pos - 1] === '1', changing: changing.has(pos) };
  });
}

/** nét hào: liền dương / đứt âm, động tô đỏ */
function YaoBar({ yang, mv, big }: { yang: boolean; mv?: boolean; big?: boolean }) {
  return (
    <span className={`ly-bar ${yang ? 'yang' : 'yin'} ${mv ? 'mv' : ''} ${big ? 'big' : ''}`}>
      <i /><i />
    </span>
  );
}

export function LiuyaoTab({ cal, setCal }: { cal: CalSystem; setCal: (c: CalSystem) => void }) {
  const [question, setQuestion] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hour, setHour] = useState(() => new Date().getHours());
  const [minute, setMinute] = useState(() => new Date().getMinutes());
  const [method, setMethod] = useState<Method>('coins');
  // gieo đồng xu: tổng 3 đồng xu mỗi lần, hào 1 (dưới) → hào 6 (trên)
  const [yaos, setYaos] = useState<number[]>([7, 7, 7, 7, 7, 7]);
  const [hexSel, setHexSel] = useState('乾为天');
  // hào động chọn tay trong chế độ chọn quẻ — index 0 = hào 1 (dưới).
  // Người gieo xuống tiền biết hào nào động, không tự tính biến quái —
  // biến quái được suy ra tự động bằng cách lật các hào động.
  const [movingSel, setMovingSel] = useState<boolean[]>([false, false, false, false, false, false]);
  const [targets, setTargets] = useState<string[]>(['妻财', '官鬼', '父母', '兄弟', '子孙']);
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

  // code quẻ gốc từ 6 hào (hào 1→6, dưới→trên)
  const code = out ? out.fullYaos.slice().sort((a, b) => a.position - b.position).map((y) => (y.type === 1 ? '1' : '0')).join('') : '';
  const changedCode = out && out.fullYaos.some((y) => y.changedYao)
    ? out.fullYaos.slice().sort((a, b) => a.position - b.position)
        .map((y) => (y.isChanging ? (y.type === 1 ? '0' : '1') : y.type === 1 ? '1' : '0')).join('')
    : '';
  const topDown = out ? out.fullYaos.slice().sort((a, b) => b.position - a.position) : [];

  // đường hào đầy đủ cho bản/biến quái (can-chi + lục thân + cờ động)
  const changing = new Set(out ? out.fullYaos.filter((y) => y.isChanging).map((y) => y.position) : []);
  const palEl = out?.hexagramElement ?? '';
  const mainLines = out ? linesOf(code, palEl, changing) : [];
  const bienCode = changedCode || code;
  const bienLines = out ? linesOf(bienCode, palEl, changing) : [];
  const mainCtx = out ? getHexagramContext(code) : null;
  const bienCtx = out ? getHexagramContext(bienCode) : null;
  const monthEl = out ? BRANCH_EL[out.ganZhiTime.month.zhi] : '';
  // vượng suy đối chiếu nguyệt lệnh: đồng hành Vượng, đắc sinh Tướng, sinh ra Hưu, khắc Tù, bị khắc Tử
  const vsOf = (el: string) =>
    el === monthEl ? 'Vượng' : SHENG[monthEl] === el ? 'Tướng' : SHENG[el] === monthEl ? 'Hưu' : KE[el] === monthEl ? 'Tù' : 'Tử';
  // Lộc/Mã/Quý/Đào đối chiếu can chi ngày
  const marksOf = (branch: string) => {
    const g = out?.ganZhiTime.day;
    if (!g) return { loc: false, ma: false, qui: false, dao: false };
    const md = MA_DAO[g.zhi];
    return {
      loc: LOC_OF[g.gan] === branch,
      ma: md?.ma === branch,
      qui: (QUI_OF[g.gan] ?? '').includes(branch),
      dao: md?.dao === branch,
    };
  };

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
        <>
          {(() => {
            const { y, m, d } = parseYmd(date);
            const lun = Lunar.fromDate(new Date(y, m - 1, d));
            const amText = cal === 'vn'
              ? (() => { const v = solar2vnLunar(d, m, y, 7); return `ngày ${v.day}/${v.month}${v.isLeap ? ' nhuận' : ''} âm VN`; })()
              : `ngày ${Math.abs(lun.getDay())}/${Math.abs(lun.getMonth())} âm TQ`;
            const jieqi = JIEQI_VI[lun.getPrevJieQi()?.getName() ?? ''] ?? lun.getPrevJieQi()?.getName();
            const gzt = out.ganZhiTime;
            const methodVi = method === 'coins' ? 'gieo đồng xu' : method === 'time' ? 'theo giờ' : 'chọn quẻ sẵn';
            return (
              <div className="ly-head birth-form">
                <div><b>Thời gian lập quẻ:</b> {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} — {date.split('-').reverse().join('/')}
                  <span className="dim"> (giờ {vi(gzt.hour.zhi)}, {amText})</span></div>
                <div><b>Can Chi:</b> Giờ {vi(gzt.hour.gan)} {vi(gzt.hour.zhi)}, ngày {vi(gzt.day.gan)} {vi(gzt.day.zhi)},
                  tháng {vi(gzt.month.gan)} {vi(gzt.month.zhi)}, năm {vi(gzt.year.gan)} {vi(gzt.year.zhi)}</div>
                <div><b>Tiết khí:</b> {jieqi ?? '—'}
                  {' '}<b>Nhật thần:</b> {vi(gzt.day.zhi)}-{vi(BRANCH_EL[gzt.day.zhi] ?? '')}
                  {' '}<b>Nguyệt lệnh:</b> {vi(gzt.month.zhi)}-{vi(BRANCH_EL[gzt.month.zhi] ?? '')}
                  <span className="dim">{' · '}Tuần {vi(out.kongWang.xun)} không {vi(out.kongWang.kongDizhi.join(''))}
                  {out.guaShen ? ` · Quái thân ${vi(out.guaShen.branch)}${out.guaShen.absent ? ' (vắng)' : ''}` : ''}</span></div>
                <div><b>Phương pháp:</b> Lục hào — {methodVi}
                  {question ? <> <b>· Việc cần xem:</b> {question}</> : ''}</div>
              </div>
            );
          })()}
          <div className="ly-two">
            {/* ── Bản quái ── */}
            <div className="ly-panel">
              <h4 className="ly-title">
                {mainCtx?.palace?.order === 0 ? `BÁT THUẦN ${vi(out.hexagramGong).toUpperCase()}` : hexName(code, out.hexagramName).toUpperCase()}
              </h4>
              <div className="ly-glyph">
                {topDown.map((y) => (
                  <YaoBar key={y.position} big yang={y.type === 1} mv={y.isChanging} />
                ))}
              </div>
              <div className="ly-ho dim">
                HỌ {vi(out.hexagramGong).toUpperCase()} ({LIU_CHONG.has(code) ? 'LỤC XUNG'
                  : LIU_HE.has(code) ? 'LỤC HỢP'
                  : mainCtx?.palace?.order ? PALACE_ORDER_VI[mainCtx.palace.order]
                  : vi(out.hexagramElement)})
              </div>
              {GUA_DE[code] && <div className="ly-de">{GUA_DE[code].toUpperCase()}</div>}
              <table className="ly-table">
                <thead>
                  <tr><th>Hào</th><th>T/Ứ</th><th>Lục thân</th><th>Can chi</th><th>Phục thần</th><th>TK</th></tr>
                </thead>
                <tbody>
                  {topDown.map((y) => {
                    const fu = out.fuShen?.find((f) => f.feiShenPosition === y.position);
                    const line = mainLines.find((l) => l.pos === y.position);
                    return (
                      <tr key={y.position} className={y.isChanging ? 'ly-moving' : ''}>
                        <td><YaoBar yang={y.type === 1} mv={y.isChanging} /></td>
                        <td>
                          {y.isShiYao && <span className="ly-tag ly-shi">Thế</span>}
                          {y.isYingYao && <span className="ly-tag ly-ying">Ứng</span>}
                        </td>
                        <td className={y.isChanging ? 'ly-mv-t' : ''}>{vi(y.liuQin)}</td>
                        <td className={`ly-najia wx-c-${WX_VI[line?.el ?? ''] ?? 'tho'} ${y.isChanging ? 'ly-mv-t' : ''}`}>
                          {vi(y.naJia)}-{vi(y.wuXing)}
                        </td>
                        <td className="dim">{fu ? `${vi(fu.liuQin)} ${vi(fu.naJia)}-${vi(fu.wuXing)}` : ''}</td>
                        <td className="ly-kong">{y.kongWangState && y.kongWangState !== 'not_kong' ? 'K' : ''}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <table className="ly-sub">
                <thead>
                  <tr><th>Hào</th><th>V-S</th><th>Quái thần</th><th>Lộc</th><th>Mã</th><th>Quý</th><th>Đào</th></tr>
                </thead>
                <tbody>
                  {mainLines.slice().reverse().map((l) => {
                    const mk = marksOf(l.branch);
                    const vs = vsOf(l.el);
                    return (
                      <tr key={l.pos} className={l.changing ? 'ly-moving ly-mv-t' : ''}>
                        <td>{vi(l.stem)} {vi(l.branch)}</td>
                        <td className={vs === 'Hưu' || vs === 'Tử' ? 'ly-vs-weak' : vs === 'Tù' ? 'ly-vs-tu' : ''}>{vs}</td>
                        <td>{out.guaShen && !out.guaShen.absent && l.branch === out.guaShen.branch ? 'QT' : '-'}</td>
                        <td>{mk.loc ? 'L' : '-'}</td>
                        <td>{mk.ma ? 'M' : '-'}</td>
                        <td>{mk.qui ? 'Q' : '-'}</td>
                        <td>{mk.dao ? 'Đ' : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Biến quái ── */}
            <div className="ly-panel">
              <h4 className="ly-title">
                {bienCtx?.palace?.order === 0
                  ? `BÁT THUẦN ${vi(out.changedHexagramGong ?? out.hexagramGong).toUpperCase()}`
                  : hexName(bienCode, out.changedHexagramName ?? out.hexagramName).toUpperCase()}
              </h4>
              <div className="ly-glyph">
                {bienLines.slice().reverse().map((l) => (
                  <YaoBar key={l.pos} big yang={l.yang} />
                ))}
              </div>
              <div className="ly-ho dim">
                HỌ {vi((out.changedHexagramGong ?? out.hexagramGong)).toUpperCase()} ({LIU_CHONG.has(bienCode) ? 'LỤC XUNG'
                  : LIU_HE.has(bienCode) ? 'LỤC HỢP'
                  : bienCtx?.palace?.order ? PALACE_ORDER_VI[bienCtx.palace.order]
                  : vi(out.changedHexagramElement ?? out.hexagramElement)})
              </div>
              {GUA_DE[bienCode] && <div className="ly-de">{GUA_DE[bienCode].toUpperCase()}</div>}
              <table className="ly-table">
                <thead>
                  <tr><th>Lục thân</th><th>Can chi</th><th>TK</th><th>Lục thú</th><th>Hào</th></tr>
                </thead>
                <tbody>
                  {bienLines.slice().reverse().map((l) => {
                    const y = topDown.find((x) => x.position === l.pos);
                    const moving = l.changing;
                    const kong = out.kongWang.kongDizhi.includes(l.branch as never);
                    return (
                      <tr key={l.pos}>
                        <td className={moving ? 'ly-mv-t' : ''}>{vi(l.lq)}</td>
                        <td className={`ly-najia wx-c-${WX_VI[l.el] ?? 'tho'} ${moving ? 'ly-mv-t' : ''}`}>
                          {vi(l.branch)}-{vi(l.el)}
                        </td>
                        <td className="ly-kong">{kong ? 'K' : ''}</td>
                        <td className="ly-god dim">{y ? (LIU_SHEN_VI[y.liuShen] ?? vi(y.liuShen)) : ''}</td>
                        <td><YaoBar yang={l.yang} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <table className="ly-sub">
                <thead>
                  <tr><th>Hào</th><th>V-S</th><th>Lộc</th><th>Mã</th><th>Quý</th><th>Đào</th></tr>
                </thead>
                <tbody>
                  {bienLines.slice().reverse().map((l) => {
                    const mk = marksOf(l.branch);
                    const vs = vsOf(l.el);
                    return (
                      <tr key={l.pos} className={l.changing ? 'ly-moving ly-mv-t' : ''}>
                        <td>{vi(l.stem)} {vi(l.branch)}</td>
                        <td className={vs === 'Hưu' || vs === 'Tử' ? 'ly-vs-weak' : vs === 'Tù' ? 'ly-vs-tu' : ''}>{vs}</td>
                        <td>{mk.loc ? 'L' : '-'}</td>
                        <td>{mk.ma ? 'M' : '-'}</td>
                        <td>{mk.qui ? 'Q' : '-'}</td>
                        <td>{mk.dao ? 'Đ' : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lp-section">
            <h3>Dụng thần</h3>
            {out.yongShen.map((g) => (
              <div key={g.targetLiuQin} className="row ly-ys">
                <div>
                  <b>{vi(g.targetLiuQin)}</b>
                  {g.selected
                    ? <>: {vi(g.selected.liuQin)} {vi(g.selected.naJia ?? '')} {vi(g.selected.element)}
                        {g.selected.position ? ` — hào ${g.selected.position}` : ''} · {vi(g.selected.strengthLabel)}
                        {g.selected.isShiYao ? ' (Thế)' : ''}{g.selected.isYingYao ? ' (Ứng)' : ''}</>
                    : <span className="dim">: ẩn phục / vắng</span>}
                </div>
                {g.selectionNote && <div className="dim ly-ys-note">{viLiuyao(g.selectionNote)}</div>}
              </div>
            ))}
            {out.fuShen && out.fuShen.length > 0 && (
              <div className="row dim">
                Phục thần: {out.fuShen.map((f) => `${vi(f.liuQin)} ${vi(f.naJia)} (phục tại hào ${f.feiShenPosition})${f.availabilityReason ? ` — ${viLiuyao(f.availabilityReason)}` : ''}`).join(', ')}
              </div>
            )}
            {out.globalShenSha.length > 0 && (
              <div className="row dim">Thần sát: {out.globalShenSha.map(vi).join(', ')}</div>
            )}
            {out.guaCi && <pre className="ly-guaci">{vi(out.guaCi)}{out.changedGuaCi ? '\nBiến: ' + vi(out.changedGuaCi) : ''}</pre>}
            {out.warnings?.map((w, i) => <div key={i} className="row dim">⚠ {viLiuyao(w)}</div>)}
            {out.timeRecommendations && out.timeRecommendations.length > 0 && (
              <div className="ly-ungky">
                <h4>Ứng kỳ</h4>
                {out.timeRecommendations.map((t, i) => (
                  <div key={i} className="row dim">{viLiuyao(t.description)}</div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
