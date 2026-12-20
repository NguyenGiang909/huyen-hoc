/** Khung quẻ nạp giáp đầy đủ theo mẫu "Trang Dịch Quái":
 *  header thời gian/can chi/tiết khí — hai figure Bản/Biến — hai bảng hào
 *  song song — bảng phụ vượng suy/quái thân/Lộc Mã Quý Đào.
 *  Dùng chung cho tab Lục Hào và Mai Hoa. */
import type { ReactNode } from 'react';
import { Lunar } from 'lunar-typescript';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { vi, hexName } from '../lib/glossary';
import { viLiuyao } from '../lib/liuyao-vi';
import type { LiuyaoOutput } from 'taibu-core/liuyao';
import { getHexagramContext } from 'taibu-core/liuyao';
import {
  LIU_SHEN_VI, BRANCH_EL, SHENG, KE, LOC_OF, QUI_OF, MA_DAO,
  PALACE_ORDER_VI, GUA_DE, LIU_CHONG, LIU_HE, JIEQI_VI, linesOf, nuclearCodeOf, pureHexCodeOfGong,
} from '../lib/liuyao-shared';
import type { CalSystem } from '../lib/ziwei';
import { useChartLogo, useBrandWeb } from '../lib/chart-title';
import { useFitZoom } from '../lib/fit-zoom';

/** nét hào: liền dương / đứt âm, động tô đỏ */
export function YaoBar({ yang, mv, big }: { yang: boolean; mv?: boolean; big?: boolean }) {
  return (
    <span className={`ly-bar ${yang ? 'yang' : 'yin'} ${mv ? 'mv' : ''} ${big ? 'big' : ''}`}>
      <i /><i />
    </span>
  );
}

/** Figure quẻ lớn: 6 hào xếp trên xuống dưới, hào động tô đỏ. */
export function HexFigure({
  code, moving, movingMark, big, roles,
}: {
  code: string;
  moving?: Set<number>;
  /** dấu bên cạnh nét hào động: × ở bản quẻ, ○ ở biến quẻ */
  movingMark?: 'x' | 'o';
  big?: boolean;
  /** Mai Hoa: quái trên/dưới của bản quẻ là Thể hay Dụng */
  roles?: { upper?: 'Thể' | 'Dụng'; lower?: 'Thể' | 'Dụng' };
}) {
  const rows = [6, 5, 4, 3, 2, 1];
  return (
    <div className={`lyf-figwrap${(roles?.upper || roles?.lower) ? ' has-roles' : ''}`}>
      {(roles?.upper || roles?.lower) && (
        <div className="lyf-roles">
          <div className="lyf-rolecell">{roles?.upper && <span className="lyf-role" data-role={roles.upper}>{roles.upper}</span>}</div>
          <div className="lyf-rolecell">{roles?.lower && <span className="lyf-role" data-role={roles.lower}>{roles.lower}</span>}</div>
        </div>
      )}
      <div className={`lyf-fig${big ? ' big' : ''}`}>
        {rows.map((pos) => (
          <div key={pos} className="lyf-row">
            <span className="lyf-barwrap">
              <YaoBar big={big} yang={code[pos - 1] === '1'} mv={(movingMark !== 'o' && moving?.has(pos)) ?? false} />
              {moving?.has(pos) && movingMark && (
                <span className={`lyf-mark${movingMark === 'o' ? ' o' : ''}`}>{movingMark === 'o' ? '○' : '×'}</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface LiuyaoFrameProps {
  out: LiuyaoOutput;
  date: string;             // yyyy-mm-dd
  hour: number;
  minute: number;
  cal: CalSystem;
  question?: string;
  /** nhãn phương pháp — vd "Lục hào — gieo đồng xu" · "Mai Hoa (seri tiền): 14376, 124" */
  methodVi: string;
  /** dòng phụ thêm trong header (vd suy diễn số của mai hoa) */
  headerExtra?: ReactNode;
  /** hiện phần phân tích dụng thần sau khung — mặc định true */
  showYongShen?: boolean;
  /** Mai Hoa cần đủ Bản–Hỗ–Biến; Lục Hào theo mẫu chỉ Bản–Biến */
  showNuclear?: boolean;
  /** Mai Hoa: nhãn Thể/Dụng của quái trên và quái dưới trong bản quẻ */
  trigramRoles?: { upper?: 'Thể' | 'Dụng'; lower?: 'Thể' | 'Dụng' };
}

/** Panel phân tích dụng thần — render riêng được để đặt cột phải trong layout tách. */
export function YongShenPanel({ out }: { out: LiuyaoOutput }) {
  return (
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
  );
}

export function LiuyaoFrame({ out, date, hour, minute, cal, question, methodVi, headerExtra, showYongShen = true, showNuclear = false, trigramRoles }: LiuyaoFrameProps) {
  const chartLogo = useChartLogo()[0];
  const brandWeb = useBrandWeb()[0];
  // code quẻ gốc từ 6 hào (hào 1→6, dưới→trên)
  const code = out.fullYaos.slice().sort((a, b) => a.position - b.position).map((y) => (y.type === 1 ? '1' : '0')).join('');
  const changedCode = out.fullYaos.some((y) => y.changedYao)
    ? out.fullYaos.slice().sort((a, b) => a.position - b.position)
        .map((y) => (y.isChanging ? (y.type === 1 ? '0' : '1') : y.type === 1 ? '1' : '0')).join('')
    : '';
  const topDown = out.fullYaos.slice().sort((a, b) => b.position - a.position);
  const changing = new Set(out.fullYaos.filter((y) => y.isChanging).map((y) => y.position));
  const palEl = out.hexagramElement ?? '';
  const mainLines = linesOf(code, palEl, changing);
  const bienCode = changedCode || code;
  const bienLines = linesOf(bienCode, palEl, changing);
  const nucCode = nuclearCodeOf(code);
  const mainCtx = getHexagramContext(code);
  const bienCtx = getHexagramContext(bienCode);
  const purePalaceCode = pureHexCodeOfGong(out.hexagramGong);
  const purePalaceLines = purePalaceCode ? linesOf(purePalaceCode, palEl, new Set()) : [];
  const hasMoving = changing.size > 0;

  const monthEl = BRANCH_EL[out.ganZhiTime.month.zhi];
  // vượng suy đối chiếu nguyệt lệnh: đồng hành Vượng, đắc sinh Tướng, sinh ra Hưu, khắc Tù, bị khắc Tử
  const vsOf = (el: string) =>
    el === monthEl ? 'Vượng' : SHENG[monthEl] === el ? 'Tướng' : SHENG[el] === monthEl ? 'Hưu' : KE[el] === monthEl ? 'Tù' : 'Tử';
  // Lộc/Mã/Quý/Đào đối chiếu can chi ngày
  const marksOf = (branch: string) => {
    const g = out.ganZhiTime.day;
    const md2 = MA_DAO[g.zhi];
    return {
      loc: LOC_OF[g.gan] === branch,
      ma: md2?.ma === branch,
      qui: (QUI_OF[g.gan] ?? '').includes(branch),
      dao: md2?.dao === branch,
    };
  };

  // ── header ──
  const { y, m, d } = parseYmd(date);
  const lun = Lunar.fromDate(new Date(y, m - 1, d));
  const amText = cal === 'vn'
    ? (() => { const v = solar2vnLunar(d, m, y, 7); return `ngày ${v.day}/${v.month}/${v.year}${v.isLeap ? ' nhuận' : ''} âm lịch`; })()
    : `ngày ${Math.abs(lun.getDay())}/${Math.abs(lun.getMonth())}/${lun.getYear()} âm lịch`;
  const jieqi = JIEQI_VI[lun.getPrevJieQi()?.getName() ?? ''] ?? lun.getPrevJieQi()?.getName();
  const gzt = out.ganZhiTime;

  const hoOf = (c: string, gong: string, ctx: ReturnType<typeof getHexagramContext>) =>
    `HỌ ${vi(gong).toUpperCase()} (${LIU_CHONG.has(c) ? 'LỤC XUNG'
      : LIU_HE.has(c) ? 'LỤC HỢP'
      : ctx?.palace?.order ? PALACE_ORDER_VI[ctx.palace.order]
      : ''})`;

  const nameOf = (c: string, zhName: string, gong: string, ctx: ReturnType<typeof getHexagramContext>) =>
    ctx?.palace?.order === 0 ? `BÁT THUẦN ${vi(gong).toUpperCase()}` : hexName(c, zhName).toUpperCase();

  const fitRef = useFitZoom<HTMLDivElement>(760);
  return (
    <>
      <div ref={fitRef} className={`lyf-frame${showNuclear ? ' lyf-nuc' : ''}`} data-png-export={`trang-dich-quai-${date}`}>
        <div className="lyf-title">TRANG DỊCH QUÁI</div>

        {/* ── header thông tin ── */}
        <div className="ly-head lyf-head">
          <div className="lyf-hline"><b>Thời gian lập quẻ:</b> {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} — {date.split('-').reverse().join('/')}
            <span className="dim"> (giờ {vi(gzt.hour.zhi)}, {amText})</span></div>
          <div className="lyf-hline"><b>Can Chi:</b><span className="lyf-cc">Giờ {vi(gzt.hour.gan)} {vi(gzt.hour.zhi)}, ngày {vi(gzt.day.gan)} {vi(gzt.day.zhi)},
            tháng {vi(gzt.month.gan)} {vi(gzt.month.zhi)}, năm {vi(gzt.year.gan)} {vi(gzt.year.zhi)}</span></div>
          <div className="lyf-hrow lyf-hrow3">
            <span><b>Tiết khí:</b> <b className="lyf-red">{jieqi ?? '—'}</b></span>
            <span><b>Nhật thần:</b> <b>{vi(gzt.day.zhi)}-{vi(BRANCH_EL[gzt.day.zhi] ?? '')}</b></span>
            <span><b>Nguyệt lệnh:</b> <b>{vi(gzt.month.zhi)}-{vi(BRANCH_EL[gzt.month.zhi] ?? '')}</b></span>
          </div>
          <div className="lyf-hline"><b>Phương pháp lập quẻ:</b> <b className="lyf-method">{methodVi}</b></div>
          {question ? <div className="lyf-hline lyf-question"><b>Việc cần xem:</b> {question}</div> : null}
          {headerExtra}
          {(chartLogo || brandWeb) && (
            <div className="lyf-brand">
              {chartLogo && <img className="lyf-logo" src={chartLogo} alt="" />}
              {brandWeb && <div className="lyf-web">{brandWeb}</div>}
            </div>
          )}
        </div>

        {/* ── hàng figure Bản / Biến ── */}
        <div className={`lyf-hexrow${showNuclear ? ' three' : ''}`}>
          <div className="lyf-hexcol">
            <div className="lyf-hexname">{nameOf(code, out.hexagramName, out.hexagramGong, mainCtx)}</div>
            <HexFigure big code={code} moving={changing} movingMark="x" roles={trigramRoles} />
            <div className="ly-ho dim">{hoOf(code, out.hexagramGong, mainCtx)}</div>
          </div>
          {showNuclear && (
            <div className="lyf-hexcol">
              <div className="lyf-hexname">{hexName(nucCode, out.nuclearHexagram?.name ?? '').toUpperCase()}</div>
              <HexFigure big code={nucCode} />
              <div className="ly-ho dim">HỖ QUÁI</div>
            </div>
          )}
          <div className="lyf-hexcol">
            <div className="lyf-hexname">
              {nameOf(bienCode, out.changedHexagramName ?? out.hexagramName, out.changedHexagramGong ?? out.hexagramGong, bienCtx)}
            </div>
            <HexFigure big code={bienCode} moving={changing} movingMark="o" />
            <div className="ly-ho dim">{hoOf(bienCode, out.changedHexagramGong ?? out.hexagramGong, bienCtx)}{hasMoving ? '' : ' · QUẺ TĨNH'}</div>
          </div>
        </div>

        {/* ── bảng hào chính: bản quái trái, biến quái phải ── */}
        <div className="lyf-grid2">
          <div className="lyf-half">
            {GUA_DE[code] && <div className="ly-de"><span>{GUA_DE[code].toUpperCase()}</span></div>}
            <table className="lyf-table lyf-main-left">
              <thead>
                <tr><th>Hào</th><th>T/Ứ</th><th>Lục Thân</th><th>Can Chi</th><th>Phục thần</th><th>TK</th></tr>
              </thead>
              <tbody>
                {topDown.map((y) => {
                  const fu = out.fuShen?.find((f) => f.feiShenPosition === y.position);
                  const fuStem = fu ? purePalaceLines.find((l) => l.branch === fu.naJia)?.stem : undefined;
                  const fuText = fu
                    ? `${vi(fu.liuQin)} ${fuStem ? `${vi(fuStem)} ` : ''}${vi(fu.naJia)}-${vi(fu.wuXing)}`
                    : '';
                  return (
                    <tr key={y.position} className={y.isChanging ? 'ly-moving' : ''}>
                      <td className="lyf-yao"><YaoBar yang={y.type === 1} mv={y.isChanging} /></td>
                      <td className="lyf-shiying">
                        {y.isShiYao && <span className="ly-tag ly-shi">Thế</span>}
                        {y.isYingYao && <span className="ly-tag ly-ying">Ứng</span>}
                      </td>
                      <td>{vi(y.liuQin)}</td>
                      <td className="ly-najia">
                        {vi(y.naJia)}-{vi(y.wuXing)}
                      </td>
                      <td className="dim lyf-fu">{fuText}</td>
                      <td className="ly-kong">{y.kongWangState && y.kongWangState !== 'not_kong' ? 'K' : ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="lyf-half">
            {GUA_DE[bienCode] && <div className="ly-de"><span>{GUA_DE[bienCode].toUpperCase()}</span></div>}
            <table className="lyf-table lyf-main-right">
              <thead>
                <tr><th>Lục Thân</th><th>Can Chi</th><th>TK</th><th>Lục Thú</th><th>Hào</th></tr>
              </thead>
              <tbody>
                {bienLines.slice().reverse().map((l) => {
                  const y = topDown.find((x) => x.position === l.pos);
                  const moving = l.changing;
                  const kong = out.kongWang.kongDizhi.includes(l.branch as never);
                  return (
                    <tr key={l.pos} className={moving ? 'ly-moving' : ''}>
                      <td>{vi(l.lq)}</td>
                      <td className="ly-najia">
                        {vi(l.branch)}-{vi(l.el)}
                      </td>
                      <td className="ly-kong">{kong ? 'K' : ''}</td>
                      <td className="ly-god">{y ? (LIU_SHEN_VI[y.liuShen] ?? vi(y.liuShen)) : ''}</td>
                      <td className="lyf-yao right"><YaoBar yang={l.yang} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── bảng phụ vượng suy / quái thân / lộc mã quý đào ── */}
        <div className="lyf-grid2 lyf-subgrid">
          <div className="lyf-half">
            <table className="lyf-table lyf-subtable">
              <thead>
                <tr><th>Hào</th><th>V-S</th><th>Quái thân</th><th>Lộc</th><th>Mã</th><th>Quý</th><th>Đào</th></tr>
              </thead>
              <tbody>
                {mainLines.slice().reverse().map((l) => {
                  const mk = marksOf(l.branch);
                  const vs = vsOf(l.el);
                  return (
                    <tr key={l.pos} className={l.changing ? 'ly-moving' : ''}>
                      <td className="lyf-branch">{vi(l.stem)} {vi(l.branch)}</td>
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
          <div className="lyf-half">
            <table className="lyf-table lyf-subtable">
              <thead>
                <tr><th>Hào</th><th>V-S</th><th>Lộc</th><th>Mã</th><th>Quý</th><th>Đào</th></tr>
              </thead>
              <tbody>
                {bienLines.slice().reverse().map((l) => {
                  const mk = marksOf(l.branch);
                  const vs = vsOf(l.el);
                  return (
                    <tr key={l.pos} className={l.changing ? 'ly-moving' : ''}>
                      <td className="lyf-branch">{vi(l.stem)} {vi(l.branch)}</td>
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
      </div>

      {showYongShen && <YongShenPanel out={out} />}
    </>
  );
}
