/** Khung quẻ nạp giáp đầy đủ kiểu "Kinh Dịch Hội" (lapquekinhdich.com):
 *  header thời gian/can chi/tiết khí/thần sát — hàng figure Bản/Hỗ/Biến có
 *  dấu ×/○ hào động — hai bảng hào song song — bảng phụ vượng suy/thần sát.
 *  Dùng chung cho tab Lục Hào và Mai Hoa. */
import { Lunar } from 'lunar-typescript';
import { solar2vnLunar, parseYmd } from '@school/index.ts';
import { vi, hexName } from '../lib/glossary';
import { viLiuyao } from '../lib/liuyao-vi';
import type { LiuyaoOutput } from 'taibu-core/liuyao';
import { getHexagramContext } from 'taibu-core/liuyao';
import {
  WX_VI, LIU_SHEN_VI, BRANCH_EL, SHENG, KE, LOC_OF, QUI_OF, MA_DAO,
  PALACE_ORDER_VI, GUA_DE, LIU_CHONG, LIU_HE, JIEQI_VI, linesOf, nuclearCodeOf,
} from '../lib/liuyao-shared';
import type { CalSystem } from '../lib/ziwei';

/** nét hào: liền dương / đứt âm, động tô đỏ */
export function YaoBar({ yang, mv, big }: { yang: boolean; mv?: boolean; big?: boolean }) {
  return (
    <span className={`ly-bar ${yang ? 'yang' : 'yin'} ${mv ? 'mv' : ''} ${big ? 'big' : ''}`}>
      <i /><i />
    </span>
  );
}

/** Figure quẻ lớn kiểu Kinh Dịch Hội: 6 hào trên xuống, tách nhóm quái trên/dưới,
 *  hào động tô đỏ kèm dấu × (bản quẻ) hoặc ○ (biến quái) bên trái. */
export function HexFigure({
  code, moving, mark, big,
}: {
  code: string;
  moving?: Set<number>;      // vị trí hào động (1-6)
  mark?: 'x' | 'o';          // bản quẻ ×, biến quẻ ○
  big?: boolean;
}) {
  const rows = [6, 5, 4, 3, 2, 1];
  return (
    <div className={`lyf-fig${big ? ' big' : ''}`}>
      {rows.map((pos) => {
        const isMv = moving?.has(pos) ?? false;
        return (
          <div key={pos} className={`lyf-row${pos === 3 ? ' lyf-gap' : ''}`}>
            <span className={`lyf-mark${isMv && mark ? ' on' : ''}`}>
              {isMv && mark ? (mark === 'x' ? '×' : '○') : ''}
            </span>
            <YaoBar big={big} yang={code[pos - 1] === '1'} mv={isMv} />
          </div>
        );
      })}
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
  headerExtra?: React.ReactNode;
  /** hiện phần phân tích dụng thần cuối khung — mặc định true */
  showYongShen?: boolean;
}

export function LiuyaoFrame({ out, date, hour, minute, cal, question, methodVi, headerExtra, showYongShen = true }: LiuyaoFrameProps) {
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
  const mainCtx = getHexagramContext(code);
  const bienCtx = getHexagramContext(bienCode);
  const nucCode = nuclearCodeOf(code);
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
    ? (() => { const v = solar2vnLunar(d, m, y, 7); return `ngày ${v.day}/${v.month}${v.isLeap ? ' nhuận' : ''} âm VN`; })()
    : `ngày ${Math.abs(lun.getDay())}/${Math.abs(lun.getMonth())} âm TQ`;
  const jieqi = JIEQI_VI[lun.getPrevJieQi()?.getName() ?? ''] ?? lun.getPrevJieQi()?.getName();
  const gzt = out.ganZhiTime;
  const md = MA_DAO[gzt.day.zhi];
  const quiPair = (QUI_OF[gzt.day.gan] ?? '').split('').filter(Boolean);

  const hoOf = (c: string, gong: string, ctx: ReturnType<typeof getHexagramContext>) =>
    `HỌ ${vi(gong).toUpperCase()} (${LIU_CHONG.has(c) ? 'LỤC XUNG'
      : LIU_HE.has(c) ? 'LỤC HỢP'
      : ctx?.palace?.order ? PALACE_ORDER_VI[ctx.palace.order]
      : ''})`;

  const nameOf = (c: string, zhName: string, gong: string, ctx: ReturnType<typeof getHexagramContext>) =>
    ctx?.palace?.order === 0 ? `BÁT THUẦN ${vi(gong).toUpperCase()}` : hexName(c, zhName).toUpperCase();

  return (
    <div className="lyf-frame">
      <div className="lyf-corner tl" /><div className="lyf-corner tr" />
      <div className="lyf-corner bl" /><div className="lyf-corner br" />

      {/* ── header thông tin ── */}
      <div className="ly-head lyf-head">
        <div><b>Thời gian lập quẻ:</b> {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} — {date.split('-').reverse().join('/')}
          <span className="dim"> (giờ {vi(gzt.hour.zhi)}, {amText})</span></div>
        <div><b>Can Chi:</b> Giờ {vi(gzt.hour.gan)} {vi(gzt.hour.zhi)}, ngày {vi(gzt.day.gan)} {vi(gzt.day.zhi)},
          tháng {vi(gzt.month.gan)} {vi(gzt.month.zhi)}, năm {vi(gzt.year.gan)} {vi(gzt.year.zhi)}</div>
        <div className="lyf-hrow">
          <span><b>Tiết khí:</b> {jieqi ?? '—'}</span>
          <span><b>Nhật thần:</b> {vi(gzt.day.gan)} {vi(gzt.day.zhi)} · {vi(BRANCH_EL[gzt.day.zhi] ?? '')}</span>
          <span><b>Nguyệt thần:</b> {vi(gzt.month.gan)} {vi(gzt.month.zhi)} · {vi(BRANCH_EL[gzt.month.zhi] ?? '')}</span>
          <span><b>Tuần không:</b> {vi(out.kongWang.kongDizhi.join(' – '))}</span>
        </div>
        <div className="lyf-hrow">
          <span><b>Phương pháp:</b> {methodVi}</span>
          {question ? <span><b>Việc cần xem:</b> {question}</span> : null}
        </div>
        <div className="lyf-hrow dim">
          {out.guaShen ? <span>Quái thân: {vi(out.guaShen.branch)}{out.guaShen.absent ? ' (vắng)' : ''}</span> : null}
          <span>Lộc Tồn: {vi(LOC_OF[gzt.day.gan] ?? '')}</span>
          <span>Dịch Mã: {vi(md?.ma ?? '')}</span>
          <span>Quý Nhân: {quiPair.map(vi).join(', ')}</span>
          <span>Đào Hoa: {vi(md?.dao ?? '')}</span>
        </div>
        {headerExtra}
      </div>

      {/* ── hàng figure Bản / Hỗ / Biến ── */}
      <div className="lyf-hexrow">
        <div className="lyf-hexcol">
          <div className="lyf-hexname">{nameOf(code, out.hexagramName, out.hexagramGong, mainCtx)}</div>
          <HexFigure big code={code} moving={changing} mark="x" />
          <div className="ly-ho dim">{hoOf(code, out.hexagramGong, mainCtx)}</div>
        </div>
        <div className="lyf-hexcol mid">
          <div className="lyf-hexname">{hexName(nucCode, out.nuclearHexagram?.name ?? '').toUpperCase()}</div>
          <HexFigure big code={nucCode} />
          <div className="ly-ho dim">HỖ QUÁI</div>
        </div>
        <div className="lyf-hexcol">
          <div className="lyf-hexname">
            {hasMoving ? nameOf(bienCode, out.changedHexagramName ?? out.hexagramName, out.changedHexagramGong ?? out.hexagramGong, bienCtx) : '—'}
          </div>
          {hasMoving
            ? <HexFigure big code={bienCode} moving={changing} mark="o" />
            : <div className="lyf-static dim">quẻ tĩnh<br />không biến</div>}
          <div className="ly-ho dim">{hasMoving ? hoOf(bienCode, out.changedHexagramGong ?? out.hexagramGong, bienCtx) : ''}</div>
        </div>
      </div>

      {/* ── hai bảng song song ── */}
      <div className="ly-two">
        {/* ── Bản quái ── */}
        <div className="ly-panel">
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
                      {vi(line?.stem ?? '')} {vi(y.naJia)}-{vi(y.wuXing)}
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
              <tr><th>Hào</th><th>V-S</th><th>Thần sát</th><th>Q.T</th><th>Lộc</th><th>Mã</th><th>Quý</th><th>Đào</th></tr>
            </thead>
            <tbody>
              {mainLines.slice().reverse().map((l) => {
                const mk = marksOf(l.branch);
                const vs = vsOf(l.el);
                const yao = out.fullYaos.find((yy) => yy.position === l.pos);
                return (
                  <tr key={l.pos} className={l.changing ? 'ly-moving ly-mv-t' : ''}>
                    <td>{vi(l.stem)} {vi(l.branch)}</td>
                    <td className={vs === 'Hưu' || vs === 'Tử' ? 'ly-vs-weak' : vs === 'Tù' ? 'ly-vs-tu' : ''}>{vs}</td>
                    <td className="dim lyf-ss">{yao?.shenSha?.length ? yao.shenSha.map((s) => vi(s)).join(', ') : '-'}</td>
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
          {hasMoving && GUA_DE[bienCode] && <div className="ly-de">{GUA_DE[bienCode].toUpperCase()}</div>}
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

      {showYongShen && (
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
      )}
    </div>
  );
}
