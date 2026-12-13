import { useMemo } from 'react';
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
const QI_VI: Record<string, string> = { 本气: '', 中气: '·tr', 余气: '·d' };

/** timeIndex của GIO_SINH → giờ lẻ giữa canh (Tý sớm=0 … Hợi=22, Tý muộn=23) */
export function timeIndexToHour(timeIndex: number): number {
  if (timeIndex === 12) return 23;
  return timeIndex * 2;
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

  const pillars = out?.bazi.fourPillars;
  const rows: { label: string; cell: (k: 'year' | 'month' | 'day' | 'hour') => React.ReactNode }[] = pillars
    ? [
        {
          label: 'Thập thần',
          cell: (k) => <span className="dim">{k === 'day' ? 'Nhật Chủ' : vi(pillars[k]?.tenGod)}</span>,
        },
        {
          label: 'Thiên can',
          cell: (k) =>
            pillars[k] && (
              <span className={`bz-can wx-c-${CAN_WX[pillars[k]!.stem] ?? 'tho'}`}>{vi(pillars[k]!.stem)}</span>
            ),
        },
        {
          label: 'Địa chi',
          cell: (k) =>
            pillars[k] && (
              <span className={`bz-chi wx-c-${CHI_WX[pillars[k]!.branch] ?? 'tho'}`}>{vi(pillars[k]!.branch)}</span>
            ),
        },
        {
          label: 'Tàng can',
          cell: (k) => (
            <span className="bz-hidden">
              {pillars[k]?.hiddenStems.map((h) => (
                <span key={h.stem + h.qiType} className="bz-hs">
                  <b className={`wx-c-${CAN_WX[h.stem] ?? 'tho'}`}>{vi(h.stem)}</b>
                  <i>{vi(h.tenGod)}{QI_VI[h.qiType]}</i>
                </span>
              ))}
            </span>
          ),
        },
        {
          label: 'Nạp âm',
          cell: (k) => <span>{vi(pillars[k]?.naYin)}</span>,
        },
        {
          label: 'Trường sinh',
          cell: (k) => <span>{vi(pillars[k]?.diShi)}</span>,
        },
        {
          label: 'Thần sát',
          cell: (k) => (
            <span className="bz-shensha">
              {pillars[k]?.shenSha.map((s) => (
                <span key={s} className="bz-ss">{vi(s)}</span>
              ))}
            </span>
          ),
        },
        {
          label: 'Tuần không',
          cell: (k) => (pillars[k]?.kongWang.isKong ? <span className="bz-kong">vong</span> : <span className="dim">—</span>),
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
                <th>Giờ<br /><i className="dim">Thìn trụ</i></th>
                <th>Ngày<br /><i className="dim">Nhật trụ</i></th>
                <th>Tháng<br /><i className="dim">Nguyệt trụ</i></th>
                <th>Năm<br /><i className="dim">Niên trụ</i></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th className="bz-row-label">{r.label}</th>
                  <td>{r.cell('hour')}</td>
                  <td>{r.cell('day')}</td>
                  <td>{r.cell('month')}</td>
                  <td>{r.cell('year')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {(out.bazi.relations.length > 0 || out.bazi.tianGanWuHe.length > 0 || out.bazi.tianGanChongKe.length > 0) && (
            <div className="lp-section">
              <h3>Quan hệ trụ</h3>
              {out.bazi.tianGanWuHe.map((x, i) => (
                <div key={'wh' + i} className="row">Ngũ hợp: {vi(x.stemA)} + {vi(x.stemB)} → hóa {vi(x.resultElement)}</div>
              ))}
              {out.bazi.tianGanChongKe.map((x, i) => (
                <div key={'ck' + i} className="row">Thiên can tương khắc: {vi(x.stemA)} khắc {vi(x.stemB)}</div>
              ))}
              {out.bazi.relations.map((r, i) => (
                <div key={'r' + i} className="row">{vi(r.description)} ({r.pillars.map((p) => vi(p)).join('–')})</div>
              ))}
            </div>
          )}

          <div className="lp-section">
            <h3>
              Đại vận — khởi vận {out.dayun.startAgeDetail}
              {out.dayun.direction && <span className="dim"> ({out.dayun.direction === 'forward' ? 'thuận hành' : 'nghịch hành'})</span>}
            </h3>
            <div className="bz-dayun">
              {out.dayun.list.map((d) => (
                <div key={d.startYear} className="bz-dy-card" title={[d.naYin, d.diShi, ...d.shenSha].map(vi).join(' · ')}>
                  <div className="bz-dy-gz">
                    <b className={`wx-c-${CAN_WX[d.stem] ?? 'tho'}`}>{vi(d.stem)}</b>
                    <b className={`wx-c-${CHI_WX[d.branch] ?? 'tho'}`}>{vi(d.branch)}</b>
                  </div>
                  <div className="bz-dy-ten">{vi(d.tenGod)}</div>
                  <div className="bz-dy-age">{d.startAge}t · {d.startYear}</div>
                </div>
              ))}
            </div>
            <p className="dim bz-dy-note">Trỏ chuột vào từng vận để xem nạp âm, trường sinh, thần sát.</p>
          </div>
        </>
      )}
    </div>
  );
}
