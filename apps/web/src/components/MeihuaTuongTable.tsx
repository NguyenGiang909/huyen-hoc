import type { MeihuaOutput } from 'taibu-core/meihua';
import { getHexagramContext } from 'taibu-core/liuyao';
import { hexName, vi } from '../lib/glossary';
import { BRANCH_EL, KE, SHENG, WX_VI } from '../lib/liuyao-shared';
import { TRIGRAM_TUONG, TRIGRAM_TUONG_ORDER, type TrigramTuong } from '../lib/meihua-tuong';
import { HEXAGRAM_XIANG_VI } from '../lib/meihua-xiang';
import { TRIGRAM_ZHAN_LEI, ZHAN_CATEGORY_LABELS, ZHAN_CATEGORY_ORDER } from '../lib/meihua-zhanlei';

type Trigram = MeihuaOutput['bodyTrigram'];
type Hexagram = MeihuaOutput['mainHexagram'];
type SeasonState = MeihuaOutput['seasonalState']['body'];

const SEASON_VI: Record<string, string> = { 旺: 'Vượng', 相: 'Tướng', 休: 'Hưu', 囚: 'Tù', 死: 'Tử' };
const TRI_ELEMENT: Record<string, string> = { 乾: '金', 兑: '金', 离: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };

function wxCls(el: string): string {
  return `wx-c-${WX_VI[el] ?? 'tho'}`;
}

/** Quái khí theo nguyệt lệnh: đồng hành Vượng, được sinh Tướng, sinh ra Hưu, khắc lệnh Tù, bị khắc Tử. */
function seasonStateOf(element: string, monthBranch: string): SeasonState | undefined {
  const monthEl = BRANCH_EL[monthBranch];
  if (!monthEl) return undefined;
  if (element === monthEl) return '旺';
  if (SHENG[monthEl] === element) return '相';
  if (SHENG[element] === monthEl) return '休';
  if (KE[element] === monthEl) return '囚';
  return '死';
}

function relationToBody(bodyEl: string, otherEl: string, label: string): { text: string; favorable: boolean } {
  if (otherEl === bodyEl) return { text: 'Tỷ hòa', favorable: true };
  if (SHENG[otherEl] === bodyEl) return { text: `${label} sinh Thể`, favorable: true };
  if (SHENG[bodyEl] === otherEl) return { text: `Thể sinh ${label}`, favorable: false };
  if (KE[bodyEl] === otherEl) return { text: `Thể khắc ${label}`, favorable: true };
  return { text: `${label} khắc Thể`, favorable: false };
}

interface TuongRow {
  key: string;
  layer: string;
  sub: string;
  meaning: string;
  trigram: Trigram;
  relationLabel?: string;
}

function TuongDetail({ sym }: { sym: TrigramTuong }) {
  return (
    <div className="mh-tuong-detail">
      <div><b>Người:</b> {sym.family}; {sym.people}</div>
      <div><b>Thân thể:</b> {sym.body}</div>
      <div><b>Con vật:</b> {sym.animal}</div>
      <div><b>Đồ vật:</b> {sym.objects}</div>
      <div><b>Ăn uống:</b> {sym.food}</div>
      <div><b>Nơi chốn:</b> {sym.place}</div>
      <div><b>Thời tiết/mùa:</b> {sym.nature}; {sym.season}</div>
      <div><b>Phương/màu/vị/số:</b> {sym.direction}; {sym.color}; vị {sym.taste}; số {sym.numbers}</div>
    </div>
  );
}

function ZhanLeiCell({ hex }: { hex: Hexagram }) {
  const ctx = getHexagramContext(hex.code);
  const palace = ctx?.palace?.name;
  const palaceElement = ctx?.palace?.element ?? '';
  const zhan = palace ? TRIGRAM_ZHAN_LEI[palace] : undefined;
  if (!palace || !zhan) return <>—</>;
  return (
    <div className="mh-zhan-cell">
      <div className="mh-zhan-palace">
        <b>Họ {vi(palace)}</b>
        <span className={palaceElement ? wxCls(palaceElement) : ''}>{vi(palaceElement)}</span>
      </div>
      <div className="mh-zhan-food"><b>Ăn uống:</b> {zhan.food}</div>
      <details>
        <summary>tra 13 loại chiêm</summary>
        <div className="mh-zhan-detail">
          {ZHAN_CATEGORY_ORDER.map((key) => (
            <div key={key}><b>{ZHAN_CATEGORY_LABELS[key]}:</b> {zhan[key]}</div>
          ))}
        </div>
      </details>
    </div>
  );
}

function TrigramZhanDetail({ name }: { name: string }) {
  const zhan = TRIGRAM_ZHAN_LEI[name];
  if (!zhan) return null;
  return (
    <details className="mh-zhan-tri">
      <summary>13 loại chiêm theo quái</summary>
      <div className="mh-zhan-detail">
        {ZHAN_CATEGORY_ORDER.map((key) => (
          <div key={key}><b>{ZHAN_CATEGORY_LABELS[key]}:</b> {zhan[key]}</div>
        ))}
      </div>
    </details>
  );
}

export function MeihuaTuongTable({ out }: { out: MeihuaOutput }) {
  // Hào 1–3: hạ quái động nên hạ là Dụng, thượng là Thể; hào 4–6 ngược lại.
  // Không so tên quái vì bát thuần có thượng/hạ trùng nhau.
  const bodyUpper = out.movingLine <= 3;
  const useUpper = !bodyUpper;
  const upperMutualRole = bodyUpper ? 'Thể hỗ' : 'Dụng hỗ';
  const lowerMutualRole = bodyUpper ? 'Dụng hỗ' : 'Thể hỗ';

  const rows: TuongRow[] = [
    {
      key: 'body',
      layer: 'Thể',
      sub: bodyUpper ? 'thượng quái' : 'hạ quái',
      meaning: 'Chủ thể · người hỏi',
      trigram: out.bodyTrigram,
    },
    {
      key: 'use',
      layer: 'Dụng',
      sub: useUpper ? 'thượng quái' : 'hạ quái',
      meaning: 'Sự việc · ứng hiện tại',
      trigram: out.useTrigram,
      relationLabel: 'Dụng',
    },
  ];

  if (out.nuclearHexagram) {
    rows.push(
      {
        key: 'upper-mutual',
        layer: 'Hỗ thượng',
        sub: upperMutualRole,
        meaning: 'Diễn biến giữa · nội tình',
        trigram: out.nuclearHexagram.upperTrigram,
        relationLabel: 'Hỗ',
      },
      {
        key: 'lower-mutual',
        layer: 'Hỗ hạ',
        sub: lowerMutualRole,
        meaning: 'Diễn biến giữa · nội tình',
        trigram: out.nuclearHexagram.lowerTrigram,
        relationLabel: 'Hỗ',
      },
    );
  }

  const changedTrigram = out.changedTrigram ?? (out.changedHexagram
    ? (useUpper ? out.changedHexagram.upperTrigram : out.changedHexagram.lowerTrigram)
    : undefined);
  if (changedTrigram) {
    rows.push({
      key: 'changed',
      layer: 'Biến',
      sub: 'Dụng biến',
      meaning: 'Kết cục · ứng cuối',
      trigram: changedTrigram,
      relationLabel: 'Biến',
    });
  }

  const wholeRows: { key: string; stage: string; sub: string; hex: Hexagram }[] = [
    { key: 'main', stage: 'Bản quẻ', sub: 'hiện tại', hex: out.mainHexagram },
  ];
  if (out.nuclearHexagram) {
    wholeRows.push({ key: 'nuclear', stage: 'Hỗ quẻ', sub: 'diễn biến · chỉ tham khảo', hex: out.nuclearHexagram });
  }
  if (out.changedHexagram) {
    wholeRows.push({ key: 'changed', stage: 'Biến quẻ', sub: 'kết cục', hex: out.changedHexagram });
  }

  return (
    <div className="lp-section mh-tuong-section">
      <h3>Bảng tra tượng pháp — toàn quẻ · Thể · Dụng · Hỗ · Biến</h3>
      <div className="dim mh-tuong-note">
        Hỗ thượng là hào 3–4–5, hỗ hạ là hào 2–3–4. Hỗ cùng phía Thể là Thể hỗ, gần Thể nhất;
        hỗ còn lại là Dụng hỗ. Riêng thuần Càn/Khôn theo lệ “Càn Khôn vô hỗ, hỗ kỳ biến quái” — lấy các hào giữa của biến quẻ làm hỗ.
        Quẻ hỗ chủ yếu lấy bát quái để xét tượng và sinh khắc, không lấy tên trùng quái làm lời đoán chính.
      </div>

      <h4 className="dim mh-xiang-title">Tượng toàn quẻ — Đại Tượng</h4>
      <div className="dim mh-xiang-note">
        Đại Tượng nêu hình thế của cả quẻ rồi rút ra cách ứng dụng/tu dưỡng; phần của hỗ quẻ chỉ xem như tham khảo phụ.
        Cột loại chiêm tra theo họ cung như bảng kinh điển (ví dụ Hỏa Địa Tấn thuộc họ Càn); khi luận Thể–Dụng chặt theo Mai Hoa, ưu tiên tra “13 loại chiêm theo quái” ở bảng bát quái bên dưới.
      </div>
      <div className="mh-table-scroll">
        <table className="mh-tuong-table mh-xiang-table">
          <thead>
            <tr><th>Tầng</th><th>Quẻ · họ cung</th><th>Tượng toàn quẻ</th><th>Ứng dụng</th></tr>
          </thead>
          <tbody>
            {wholeRows.map((row) => {
              const xiang = HEXAGRAM_XIANG_VI[row.hex.name];
              return (
                <tr key={row.key}>
                  <td className="mh-tuong-layer">
                    <b>{row.stage}</b>
                    <span>{row.sub}</span>
                  </td>
                  <td className="mh-xiang-name">
                    <b>{hexName(row.hex.code, row.hex.name)}</b>
                    <small title={row.hex.xiangCi}>{row.hex.name}</small>
                    <ZhanLeiCell hex={row.hex} />
                  </td>
                  <td className="mh-xiang-image">{xiang?.image ?? '—'}</td>
                  <td className="mh-xiang-practice">{xiang?.practice ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h4 className="dim mh-xiang-title">Tượng bát quái theo Thể · Dụng · Hỗ · Biến</h4>
      <div className="mh-table-scroll">
        <table className="mh-tuong-table">
          <thead>
            <tr><th>Tầng</th><th>Quái</th><th>Hành</th><th>Khí</th><th>Với Thể</th><th>Tượng pháp</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const tri = row.trigram;
              const sym = TRIGRAM_TUONG[tri.name];
              const state = seasonStateOf(tri.element, out.seasonalState.monthBranch);
              const rel = row.relationLabel ? relationToBody(out.bodyTrigram.element, tri.element, row.relationLabel) : null;
              return (
                <tr key={row.key}>
                  <td className="mh-tuong-layer">
                    <b>{row.layer}</b>
                    <span>{row.sub}</span>
                    <small>{row.meaning}</small>
                  </td>
                  <td className="mh-tuong-tri">
                    <span className="mh-tuong-glyph">{sym?.glyph ?? ''}</span>
                    <b>{vi(tri.name)}</b>
                    <small>tiên thiên {tri.number}</small>
                  </td>
                  <td><b className={wxCls(tri.element)}>{vi(tri.element)}</b></td>
                  <td>{state ? <span className={`mh-ss ss-${state}`}>{SEASON_VI[state]}</span> : '—'}</td>
                  <td>{rel ? <span className={`mh-rel ${rel.favorable ? 'good' : 'bad'}`}>{rel.text}</span> : <span className="dim">gốc</span>}</td>
                  <td className="mh-tuong-cell">
                    <div className="mh-tuong-core">{sym?.core ?? '—'}</div>
                    {sym && (
                      <details>
                        <summary>tra đủ</summary>
                        <TuongDetail sym={sym} />
                      </details>
                    )}
                    <TrigramZhanDetail name={tri.name} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <details className="mh-tuong-all">
        <summary>Bảng tra đầy đủ bát quái vạn vật</summary>
        <div className="dim mh-tuong-note">
          Tượng là từ điển để chọn theo câu hỏi, không phải lời đoán cứng. Khi dùng, ưu tiên người/thân thể/con vật
          theo Thuyết Quái, sau đó đến màu/vị/số theo ngũ hành và các tượng mở rộng của Mai Hoa.
          Cột số ghi “tiên thiên · Hà Đồ”.
        </div>
        <div className="mh-table-scroll">
          <table className="mh-tuong-table mh-all-table">
            <thead>
              <tr><th>Quái</th><th>Người</th><th>Thân thể</th><th>Con vật</th><th>Đồ vật</th><th>Ăn uống</th><th>Nơi chốn</th><th>Trời · mùa</th><th>Màu · vị · số</th></tr>
            </thead>
            <tbody>
              {TRIGRAM_TUONG_ORDER.map((name) => {
                const sym = TRIGRAM_TUONG[name];
                return (
                  <tr key={name}>
                    <td className="mh-tuong-tri">
                      <span className="mh-tuong-glyph">{sym.glyph}</span><b>{vi(name)}</b>
                      <small className={wxCls(TRI_ELEMENT[name])}>{vi(TRI_ELEMENT[name])}</small>
                    </td>
                    <td>{sym.family}; {sym.people}</td>
                    <td>{sym.body}</td>
                    <td>{sym.animal}</td>
                    <td>{sym.objects}</td>
                    <td>{sym.food}</td>
                    <td>{sym.place}</td>
                    <td>{sym.nature}; {sym.season}</td>
                    <td>{sym.color}; vị {sym.taste}; số {sym.numbers}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
