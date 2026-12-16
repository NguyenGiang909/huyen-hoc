import { useMemo, useState } from 'react';
import { calculateBazi, type BaziOutput } from 'taibu-core/bazi';
import { calculateBaziDayun, type DayunOutput } from 'taibu-core/bazi-dayun';
import { BirthForm, CalPicker } from './BirthForm';
import { vi } from '../lib/glossary';
import type { BirthInput, CalSystem } from '../lib/ziwei';

// can/chi (ký tự Hán trong output taibu-core) → hành, dùng class .wx-c-* chung
const CAN_WX: Record<string, string> = {
  甲: 'moc', 乙: 'moc', 丙: 'hoa', 丁: 'hoa', 戊: 'tho',
  己: 'tho', 庚: 'kim', 辛: 'kim', 壬: 'thuy', 癸: 'thuy',
};
const CHI_WX: Record<string, string> = {
  子: 'thuy', 丑: 'tho', 寅: 'moc', 卯: 'moc', 辰: 'tho', 巳: 'hoa',
  午: 'hoa', 未: 'tho', 申: 'kim', 酉: 'kim', 戌: 'tho', 亥: 'thuy',
};
// thứ tự cột trình bày: Năm → Tháng → Ngày → Giờ theo lệ đọc mệnh bàn Việt Nam
const PILLAR_COLS = [
  { key: 'year', label: 'Năm', sub: 'niên trụ' },
  { key: 'month', label: 'Tháng', sub: 'nguyệt trụ' },
  { key: 'day', label: 'Ngày', sub: 'nhật trụ' },
  { key: 'hour', label: 'Giờ', sub: 'thìn trụ' },
] as const;
type PillarKey = (typeof PILLAR_COLS)[number]['key'];

/** timeIndex của GIO_SINH → giờ lẻ giữa canh (Tý sớm=0 … Hợi=22, Tý muộn=23) */
export function timeIndexToHour(timeIndex: number): number {
  if (timeIndex === 12) return 23;
  return timeIndex * 2;
}

// vị trí trụ trong quan hệ: 年干/月支… → nhãn trụ gọn bằng tiếng Việt
const POS_VI: Record<string, string> = {
  年干: 'năm', 月干: 'tháng', 日干: 'ngày', 时干: 'giờ',
  年支: 'năm', 月支: 'tháng', 日支: 'ngày', 时支: 'giờ',
  年: 'năm', 月: 'tháng', 日: 'ngày', 时: 'giờ',
};
const posVi = (p: string) => POS_VI[p] ?? vi(p);

/** "7年2月0天起运" → "7 năm 2 tháng" — chuỗi khởi vận engine là số động nên dịch theo đơn vị, bỏ đơn vị 0 */
export function viKhoiVan(s: string): string {
  return s
    .replace(/起运/g, '')
    .replace(/(\d+)年/g, '$1 năm ')
    .replace(/(\d+)月/g, '$1 tháng ')
    .replace(/(\d+)天/g, '$1 ngày ')
    .replace(/\b0 (năm|tháng|ngày) /g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Props {
  birth: BirthInput;
  setBirth: (b: BirthInput) => void;
  cal: CalSystem;
  setCal: (c: CalSystem) => void;
}

export function BaziTab({ birth, setBirth, cal, setCal }: Props) {
  const input = useMemo(() => {
    const [y, m, d] = birth.dateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    return {
      birthYear: y, birthMonth: m, birthDay: d,
      birthHour: timeIndexToHour(birth.timeIndex),
      gender: birth.gender, timezone: 'Asia/Ho_Chi_Minh' as const,
    };
  }, [birth]);

  const out = useMemo<{ bazi: BaziOutput; dayun: DayunOutput } | null>(() => {
    if (!input) return null;
    try {
      return { bazi: calculateBazi(input), dayun: calculateBaziDayun(input) };
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [input]);

  // đại vận đang chọn để xem lưu niên — mặc định vận chứa năm hiện tại (lệ mệnh bàn VN);
  // nếu startYear đã chọn không còn trong danh sách (đổi ngày sinh) thì rơi về mặc định
  const [selDyYear, setSelDyYear] = useState<number | null>(null);
  const nowYear = new Date().getFullYear();
  const selDy = useMemo(() => {
    if (!out) return null;
    const list = out.dayun.list;
    return (
      list.find((d) => d.startYear === selDyYear) ??
      list.find((d) => nowYear >= d.startYear && nowYear < d.startYear + 10) ??
      list[0]
    );
  }, [out, selDyYear, nowYear]);

  const pillars = out?.bazi.fourPillars;
  // thập thần gộp thẳng vào ô can/chi (kiểu mệnh bàn in): nhãn nhỏ trên can, dưới chi;
  // thập thần của chi lấy theo bản khí — tàng can engine xếp bản khí đầu tiên
  const rows: { label: string; cell: (k: PillarKey) => React.ReactNode }[] = pillars
    ? [
        {
          label: 'Thiên can',
          cell: (k) =>
            pillars[k] && (
              <span className="bz-gz-cell">
                <i className="bz-tg">{k === 'day' ? 'Nhật chủ' : vi(pillars[k]!.tenGod)}</i>
                <b className={`bz-can wx-c-${CAN_WX[pillars[k]!.stem] ?? 'tho'}`}>{vi(pillars[k]!.stem)}</b>
              </span>
            ),
        },
        {
          label: 'Địa chi',
          cell: (k) => {
            const p = pillars[k];
            if (!p) return null;
            const benKhi = p.hiddenStems.find((h) => h.qiType === '本气') ?? p.hiddenStems[0];
            return (
              <span className="bz-gz-cell">
                <b className={`bz-chi wx-c-${CHI_WX[p.branch] ?? 'tho'}`}>{vi(p.branch)}</b>
                <i className="bz-tg">{vi(benKhi?.tenGod)}</i>
              </span>
            );
          },
        },
        {
          label: 'Tàng can',
          cell: (k) => (
            <span className="bz-hidden">
              {pillars[k]?.hiddenStems.map((h, idx) => (
                <span key={h.stem + h.qiType} className={`bz-hs${idx === 0 ? ' bk' : ''}`}>
                  <b className={`wx-c-${CAN_WX[h.stem] ?? 'tho'}`}>{vi(h.stem)}</b>
                  <i>{vi(h.tenGod)}</i>
                </span>
              ))}
            </span>
          ),
        },
        {
          label: 'Nạp âm',
          cell: (k) => <span className="bz-small">{vi(pillars[k]?.naYin)}</span>,
        },
        {
          label: 'Trường sinh',
          cell: (k) => <span className="bz-small">{vi(pillars[k]?.diShi)}</span>,
        },
        {
          label: 'Thần sát',
          cell: (k) => (
            <span className="bz-shensha">
              {/* lọc 空亡 — đã có hàng tuần không riêng bên dưới, tránh trùng thông tin */}
              {pillars[k]?.shenSha.filter((s) => s !== '空亡').map((s) => (
                <span key={s} className="bz-ss">{vi(s)}</span>
              ))}
            </span>
          ),
        },
        {
          label: 'Tuần không',
          cell: (k) => (pillars[k]?.kongWang.isKong ? <span className="bz-kong">Không</span> : <span className="dim">—</span>),
        },
      ]
    : [];

  return (
    <div className="tab-bazi">
      <div className="controls-row">
        <BirthForm value={birth} onChange={setBirth}>
          <CalPicker value={cal} onChange={setCal} />
        </BirthForm>
      </div>
      {!out && <p className="dim">Nhập ngày sinh hợp lệ để lập lá số.</p>}
      {out && pillars && (
        <>
          <div className="bz-info">
            <span>Nhật chủ: <b>{vi(out.bazi.dayMaster)}</b> ({vi(out.bazi.fourPillars.day.stem + out.bazi.fourPillars.day.branch)})</span>
            {out.bazi.mingGong && <span>Mệnh cung: <b>{vi(out.bazi.mingGong)}</b></span>}
            {out.bazi.taiYuan && <span>Thai nguyên: <b>{vi(out.bazi.taiYuan)}</b></span>}
            <span>Tuần không: <b>{vi(out.bazi.kongWang.kongZhi.join(''))}</b> ({vi(out.bazi.kongWang.xun)})</span>
          </div>
          <table className="bz-table">
            <thead>
              <tr>
                <th></th>
                {PILLAR_COLS.map((c) => (
                  <th key={c.key} className={c.key === 'day' ? 'bz-day-col' : ''}>
                    {c.label} <i className="dim">{c.sub}</i>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th className="bz-row-label">{r.label}</th>
                  {PILLAR_COLS.map((c) => (
                    <td key={c.key} className={c.key === 'day' ? 'bz-day-col' : ''}>{r.cell(c.key)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="lp-section">
            <h3>
              Đại vận — khởi vận {viKhoiVan(out.dayun.startAgeDetail)}
              {out.dayun.direction && <span className="dim"> ({out.dayun.direction === 'forward' ? 'thuận hành' : 'nghịch hành'})</span>}
            </h3>
            <div className="bz-dayun">
              {out.dayun.list.map((d) => (
                <div
                  key={d.startYear}
                  className={`bz-dy-card${d.startYear === selDy?.startYear ? ' sel' : ''}`}
                  title={[d.naYin, d.diShi, ...d.shenSha].map(vi).join(' · ')}
                  onClick={() => setSelDyYear(d.startYear)}
                >
                  <div className="bz-dy-ten">{vi(d.tenGod)}</div>
                  <div className="bz-dy-gz">
                    <b className={`wx-c-${CAN_WX[d.stem] ?? 'tho'}`}>{vi(d.stem)}</b>
                    <b className={`wx-c-${CHI_WX[d.branch] ?? 'tho'}`}>{vi(d.branch)}</b>
                  </div>
                  <div className="bz-dy-ten">{vi(d.branchTenGod)}</div>
                  <div className="bz-dy-age">{d.startAge}t · {d.startYear}</div>
                </div>
              ))}
            </div>
            {selDy && (
              <div className="bz-liunian">
                {selDy.liunianList.map((ln) => (
                  <div
                    key={ln.year}
                    className={`bz-ln-card${ln.year === nowYear ? ' now' : ''}`}
                    title={[vi(ln.nayin), vi(ln.diShi), ...ln.shenSha.map(vi), ln.taiSui.length ? 'Thái tuế: ' + ln.taiSui.map(vi).join(' ') : ''].filter(Boolean).join(' · ')}
                  >
                    <div className="bz-ln-year">{ln.year} <i>{ln.age}t</i></div>
                    <div className="bz-ln-gz">
                      <b className={`wx-c-${CAN_WX[ln.gan] ?? 'tho'}`}>{vi(ln.gan)}</b>
                      <b className={`wx-c-${CHI_WX[ln.zhi] ?? 'tho'}`}>{vi(ln.zhi)}</b>
                    </div>
                    <div className="bz-ln-ten">{vi(ln.tenGod)}</div>
                  </div>
                ))}
              </div>
            )}
            <p className="dim bz-dy-note">Bấm vào một đại vận để xem lưu niên 10 năm; trỏ chuột vào từng ô xem nạp âm, trường sinh, thần sát.</p>
          </div>

          {(out.bazi.relations.length > 0 || out.bazi.tianGanWuHe.length > 0 || out.bazi.tianGanChongKe.length > 0) && (
            <div className="lp-section">
              <h3>Quan hệ trụ</h3>
              {out.bazi.tianGanWuHe.map((x, i) => (
                <div key={'wh' + i} className="row">
                  Ngũ hợp: {vi(x.stemA)} + {vi(x.stemB)} → hóa {vi(x.resultElement)}
                  <span className="dim"> ({x.positions.map(posVi).join('–')})</span>
                </div>
              ))}
              {out.bazi.tianGanChongKe.map((x, i) => (
                <div key={'ck' + i} className="row">
                  Thiên can tương khắc: {vi(x.stemA)} khắc {vi(x.stemB)}
                  <span className="dim"> ({x.positions.map(posVi).join('–')})</span>
                </div>
              ))}
              {out.bazi.relations.map((r, i) => (
                <div key={'r' + i} className="row">{vi(r.description)} <span className="dim">({r.pillars.map(posVi).join('–')})</span></div>
              ))}
            </div>
          )}

        </>
      )}
    </div>
  );
}
