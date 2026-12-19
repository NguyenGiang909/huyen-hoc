import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Solar } from 'lunar-typescript';
import { calculateBazi, type BaziOutput } from 'taibu-core/bazi';
import { calculateBaziDayun, type DayunOutput } from 'taibu-core/bazi-dayun';
import { BirthForm, CalPicker } from './BirthForm';
import { vi } from '../lib/glossary';
import { analyzeBaziRelations, type RelationPillar } from '../lib/bazi-relations';
import { GIO_SINH, type BirthInput, type CalSystem } from '../lib/ziwei';
import { LogoPicker } from './LogoPicker';
import { useChartLogo, useBrandWeb } from '../lib/chart-title';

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
  const chartLogo = useChartLogo()[0];
  const [brandWeb, setBrandWeb] = useBrandWeb();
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

  // thông tin sinh hiển thị đầu lá số — để ảnh lưu tự mang đủ dữ kiện;
  // âm lịch quy theo lịch VN (lunar-typescript tính điểm sóc theo giờ VN)
  const birthInfo = useMemo(() => {
    if (!input) return null;
    try {
      const solar = Solar.fromYmdHms(input.birthYear, input.birthMonth, input.birthDay, input.birthHour ?? 12, 0, 0);
      const lunar = solar.getLunar();
      const leap = lunar.getMonth() < 0 ? ' nhuận' : '';
      return {
        gender: birth.gender === 'female' ? 'Nữ' : 'Nam',
        solarText: `${input.birthDay}/${input.birthMonth}/${input.birthYear}`,
        hourText: GIO_SINH.find((g) => g.index === birth.timeIndex)?.label ?? '',
        lunarText: `ngày ${lunar.getDay()} tháng ${Math.abs(lunar.getMonth())}${leap} năm ${vi(lunar.getYearInGanZhi())}`,
      };
    } catch {
      return null;
    }
  }, [input, birth]);

  // xuất lá số thành ảnh PNG — capture cả khối .bz-sheet (thông tin sinh + mệnh bàn + vận)
  const sheetRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const exportPng = async () => {
    const root = sheetRef.current;
    if (!root || exporting) return;
    setExporting(true);
    try {
      const bg = getComputedStyle(document.body).backgroundColor || '#14121a';
      const dataUrl = await toPng(root, { pixelRatio: 2, backgroundColor: bg, cacheBust: true });
      const a = document.createElement('a');
      a.download = `la-so-bat-tu-${birth.dateStr || 'la-so'}.png`;
      a.href = dataUrl;
      a.click();
    } catch (err) {
      console.error('export png failed', err);
    } finally {
      setExporting(false);
    }
  };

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
  // quan hệ trụ phân tích đầy đủ trong app — engine bỏ qua ám hợp/tự hợp/cung hợp
  const relationItems = useMemo(() => {
    if (!pillars) return [];
    const ps: RelationPillar[] = [];
    for (const c of PILLAR_COLS) {
      const p = pillars[c.key];
      if (p) ps.push({ key: c.key, stem: p.stem, branch: p.branch, hiddenStems: p.hiddenStems });
    }
    return analyzeBaziRelations(ps);
  }, [pillars]);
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
        {out && (
          <>
            <LogoPicker />
            <input
              className="bz-web-inp"
              value={brandWeb}
              onChange={(e) => setBrandWeb(e.target.value)}
              placeholder="Trang web (dưới logo)…"
              title="Dòng chữ nhỏ dưới logo — thường là trang web hoặc số điện thoại"
            />
            <button type="button" className="bz-export" onClick={exportPng} disabled={exporting}>
              {exporting ? 'Đang xuất…' : 'Lưu ảnh PNG'}
            </button>
          </>
        )}
      </div>
      {!out && <p className="dim">Nhập ngày sinh hợp lệ để lập lá số.</p>}
      {out && pillars && (
        <div className="bz-sheet" ref={sheetRef} data-png-export={`la-so-bat-tu-${birth?.dateStr || 'la-so'}`}>
          {birthInfo && (
            <div className="bz-birth">
              <div className="bz-brand">
                {chartLogo && <img className="bz-logo" src={chartLogo} alt="" />}
                <div className="bz-brand-web">{brandWeb || ' '}</div>
              </div>
              <div className="bz-titleblock">
                <div className="bz-birth-title">LÁ SỐ BÁT TỰ</div>
                <div className="bz-birth-sub">Tứ trụ · Đại vận · Lưu niên</div>
              </div>
              <div className="bz-fields">
                <div className="bz-field"><span>Giới tính</span><b>{birthInfo.gender}</b></div>
                <div className="bz-field"><span>Dương lịch</span><b>{birthInfo.solarText} — giờ {birthInfo.hourText}</b></div>
                <div className="bz-field"><span>Âm lịch</span><b>{birthInfo.lunarText}</b></div>
              </div>
            </div>
          )}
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
                  <div className="bz-dy-age">{d.startAge}–{d.startAge + 9}t<br />{d.startYear}</div>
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

          {relationItems.length > 0 && (
            <div className="lp-section">
              <h3>Quan hệ trụ</h3>
              {relationItems.map((r, i) => (
                <div key={i} className="row bz-rel">
                  <span className={`bz-rel-type ${r.nature}`}>{r.type}</span>
                  <span>
                    {vi(r.text)}
                    {r.hua && <span className="dim"> hóa {vi(r.hua)}</span>}
                    <span className="dim"> ({r.pos.join('–')})</span>
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
