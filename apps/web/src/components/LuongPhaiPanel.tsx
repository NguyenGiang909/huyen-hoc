/**
 * LuongPhaiPanel — render phân tích Lương phái phi tinh.
 * Dữ liệu thô từ analyzeLuongPhai(); mọi text luận đều là dữ kiện cấu trúc, không phải văn luận.
 */
import { useMemo, useState } from 'react';
import {
  chainToText, keysFor, groupHits,
  type LuongPhaiAnalysis, type LuongChain, type MutagenKind,
  MUTAGEN_VI, KY_LEVEL_VI, STEM_VI, PALACE_VI,
} from '@school/index.ts';

const MUT_CLASS: Record<MutagenKind, string> = { lu: 'mut-lu', quan: 'mut-quyen', ke: 'mut-khoa', ji: 'mut-ky' };

function MutChip({ m }: { m: MutagenKind }) {
  return <span className={`mut-chip ${MUT_CLASS[m]}`}>{MUTAGEN_VI[m]}</span>;
}

function srcLabel(s: LuongChain['source']): string {
  return s.kind === 'palace' ? s.palace.nameVi : `Sinh niên (${STEM_VI[s.stem]})`;
}


/** Nhãn kỵ đếm thuần Việt (backend giữ gloss Hán trong ngoặc). */
const KY_LABEL: Record<string, string> = {
  lao: 'Lao — khổ/vất/để tâm', benh: 'Bệnh — khổ', hung: 'Hung phá', bai: 'Bại',
};
const kyLabel = (k: string) => KY_LABEL[k] ?? KY_LEVEL_VI[k] ?? k;

/** Dịch key 672 canonical (zh) sang nhãn đọc được. */
function hitLabel(id: string): string {
  const pal = (zh: string) => PALACE_VI[zh] ?? zh;
  const mut = (m: string) => MUTAGEN_VI[m as MutagenKind] ?? m;
  let m: RegExpMatchArray | null;
  if ((m = id.match(/^sheng:(\w+)@(.+)$/))) return `Sinh niên ${mut(m[1])} → ${pal(m[2])}`;
  if ((m = id.match(/^menh:(\w+)@(.+)$/))) return `Mệnh ${mut(m[1])} → ${pal(m[2])}`;
  if ((m = id.match(/^pair:(.+)\|(.+):(\w+):(.*)$/))) return `${pal(m[1])} ⇄ ${pal(m[2])} · ${mut(m[3])} ${m[4]}`;
  if ((m = id.match(/^tu:(.+):(\w+)$/))) return `${pal(m[1])} tự hóa ${mut(m[2])}`;
  return id;
}

function ChainCard({ c }: { c: LuongChain }) {
  return (
    <div className="chain-card">
      <div className="chain-head">
        <span className={`chain-type ${c.type === 'loc-chuyen-ky' ? 'mut-lu' : 'mut-ky'}`}>
          {c.type === 'loc-chuyen-ky' ? 'Lộc chuyển kỵ' : 'Kỵ chuyển kỵ'}
        </span>
        <span className="chain-src">{srcLabel(c.source)}</span>
        {c.flags.map((f) => <span key={f} className="flag">{f}</span>)}
      </div>
      <div className="chain-route">{chainToText(c)}</div>
      <ol className="chain-readings">
        {c.readings.map((r, i) => <li key={i}>{r}</li>)}
      </ol>
      {c.truy.length > 0 && (
        <div className="chain-truy">
          ⤚ Truy: {c.truy.map((f, i) => (
            <span key={i} className="truy-item">
              {srcLabel(f.source)} <MutChip m={f.mutagen} /> {f.starVi}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function LuongPhaiPanel({ analysis }: { analysis: LuongPhaiAnalysis }) {
  const [filter, setFilter] = useState<'all' | 'lu' | 'ji' | 'truy' | 'xuat'>('all');

  const chains = useMemo(() => analysis.chains.filter((c) => {
    if (filter === 'lu') return c.type === 'loc-chuyen-ky';
    if (filter === 'ji') return c.type === 'ky-chuyen-ky';
    if (filter === 'truy') return c.truy.length > 0;
    if (filter === 'xuat') return c.flags.includes('ky-xuat');
    return true;
  }), [analysis, filter]);

  const hits = useMemo(() => keysFor(analysis), [analysis]);
  const hitGroups = useMemo(() => groupHits(hits), [hits]);

  const axesWarn = analysis.kyAxes.filter((x) => x.luongDauKienKy);
  const ltkt = analysis.dongSaoDaHoa.filter((d) => d.locTuyKyTau);
  const giaiKy = analysis.incoming.filter((x) => x.giaiKy);
  const luoVong = analysis.palaces.filter((p) => p.thienLaDiaVong);

  return (
    <div className="lp-panel">
      <div className="lp-stats">
        <span>{analysis.flights.length} phi hóa</span>
        <span>{analysis.chains.length} chuỗi</span>
        <span>{analysis.tuHoa.length} tự hóa</span>
        <span>{analysis.chains.filter((c) => c.truy.length).length} chuỗi có truy</span>
        <span>{analysis.giao.length} giao</span>
        <span>{hits.length} / 672 tượng hiện diện</span>
        <span className="dim">ngã cung: {analysis.options.woGong === 'tam-phuong' ? 'Mệnh+Điền tam' : 'lục nội'}</span>
      </div>

      {(axesWarn.length > 0 || ltkt.length > 0) && (
        <section className="lp-section lp-warnings">
          <h3>⚠ Điểm nổi bật</h3>
          {axesWarn.map((ax, i) => (
            <div key={i} className="warn-row">
              <strong>{ax.a.nameVi}–{ax.b.nameVi}</strong>: lưỡng đầu kiến kỵ — {ax.jiCount} kỵ
              {ax.tuHoaJi > 0 && ` (+${ax.tuHoaJi} tự hóa)`}
              {ax.level && <> · mức <em>{kyLabel(ax.level)}</em></>}
              {ax.sinhTu && <span className="flag">{ax.sinhTu === 'sinh' ? 'SINH trục' : 'TỬ trục'}</span>}
            </div>
          ))}
          {ltkt.map((d, i) => (
            <div key={i} className="warn-row">
              <strong>{d.starVi}</strong> @ {d.at.nameVi}: lộc tùy kỵ tẩu —{' '}
              {d.locTuyKyTau && <>{srcLabel(d.locTuyKyTau.luSource)} gia bội THẤT, {srcLabel(d.locTuyKyTau.jiSource)} gia bội ĐẮC</>}
            </div>
          ))}
        </section>
      )}

      <section className="lp-section">
        <h3>Chuỗi hóa ({chains.length})</h3>
        <div className="lp-filters">
          {([['all', 'Tất cả'], ['lu', 'Lộc chuyển'], ['ji', 'Kỵ chuyển'], ['truy', 'Có truy'], ['xuat', 'Kỵ xuất']] as const).map(([k, label]) => (
            <button key={k} className={filter === k ? 'active' : ''} onClick={() => setFilter(k)}>{label}</button>
          ))}
        </div>
        <div className="chain-list">
          {chains.map((c, i) => <ChainCard key={i} c={c} />)}
        </div>
      </section>

      <details className="lp-section">
        <summary>Tự hóa ({analysis.tuHoa.length})</summary>
        {analysis.tuHoa.map((f, i) => (
          <div key={i} className="row">
            {f.source.kind === 'palace' ? srcLabel(f.source) : 'Sinh niên'}: <MutChip m={f.mutagen} /> {f.starVi}
            {f.mutagen === 'ji' ? ' — Kỵ xuất, không tính một kỵ' : ' — Lộc xuất, không chuyển'}
          </div>
        ))}
      </details>

      <details className="lp-section">
        <summary>Giao hóa ({analysis.giao.length})</summary>
        {analysis.giao.map((g, i) => (
          <div key={i} className="row">
            {g.a.nameVi} ↔ {g.b.nameVi}: <MutChip m={g.mutagen} />
            <span className="dim"> ({g.dang === 'ho-ho' ? 'hỗ hỗ' : g.dang === 'dong-cung' ? 'đồng cung' : 'trên trục'})</span>
            {g.mutagen === 'ji' && <span className="flag">bát tự bất hợp</span>}
          </div>
        ))}
      </details>

      <details className="lp-section">
        <summary>Hóa đến từng cung (12)</summary>
        {analysis.incoming.map((inc, i) => (
          <details key={i} className="palace-incoming">
            <summary>
              {inc.palace.nameVi}
              {inc.palace.woGong && <span className="flag flag-wo">ngã</span>}
              {inc.palace.thienLaDiaVong && <span className="flag">{inc.palace.thienLaDiaVong === 'thien-la' ? 'Thiên La' : 'Địa Võng'}</span>}
              {inc.jiNgoi > 0 && <span className="mut-chip mut-ky">{inc.jiNgoi} kỵ{inc.jiLevel ? ` · ${kyLabel(inc.jiLevel)}` : ''}</span>}
              {inc.giaiKy && <span className="flag flag-good">giải kỵ</span>}
            </summary>
            {inc.arrivals.map((f, j) => (
              <div key={j} className="row indent">
                {srcLabel(f.source)} <MutChip m={f.mutagen} /> {f.starVi}
                {f.isSelf && <span className="dim"> (tự hóa)</span>}
              </div>
            ))}
            {inc.jiXung.length > 0 && <div className="row indent dim">Bị xung bởi {inc.jiXung.length} kỵ từ đối cung</div>}
            {inc.chieu.length > 0 && <div className="row indent dim">Được chiếu {inc.chieu.length} cát hóa (cung Phúc tam)</div>}
          </details>
        ))}
      </details>

      <details className="lp-section">
        <summary>Tượng 672 hiện diện ({hits.length})</summary>
        <div className="row dim">
          sinh niên: {hitGroups['sheng-nian'].length} · mệnh: {hitGroups.menh.length} · cặp cung: {hitGroups.pair.length} · tự hóa: {hitGroups['tu-hoa'].length}
        </div>
        <div className="hit-list">
          {hits.map((h, i) => (
            <details key={i} className="hit-item">
              <summary>
                <span className="hit-tag" title={h.xiang.id}>{hitLabel(h.xiang.id)}</span>
                {h.xiang.text
                  ? <span className="hit-preview dim">{h.xiang.text.split(';')[0].replace(/^\d+\.\s*/, '').slice(0, 60)}…</span>
                  : <span className="hit-text dim">—</span>}
              </summary>
              {h.xiang.text && (
                <div className="hit-text">
                  {h.xiang.text.split(/;\s*/).filter(Boolean).map((s, j) => (
                    <div key={j} className="hit-point">{s.replace(/^\d+\.\s*/, '')}</div>
                  ))}
                </div>
              )}
            </details>
          ))}
        </div>
      </details>

      {giaiKy.length > 0 && (
        <div className="lp-footnote dim">
          ✓ Giải kỵ tại: {giaiKy.map((x) => x.palace.nameVi).join(', ')}
          {luoVong.length > 0 && <> · Thiên la/địa võng: {luoVong.map((p) => p.nameVi).join(', ')}</>}
        </div>
      )}
    </div>
  );
}
