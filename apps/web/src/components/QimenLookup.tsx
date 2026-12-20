import type { QimenOutput } from 'taibu-core/qimen';
import type { QimenPalaceOutput, QimenPalaceSelector } from 'taibu-core/qimen';
import { vi } from '../lib/glossary';
import { QIMEN_GATE_ORDER, QIMEN_GATE_QUICK, QIMEN_YONGSHEN_QUICK } from '../lib/qimen-lookup';

const WX_CLASS: Record<string, string> = { 木: 'moc', 火: 'hoa', 土: 'tho', 金: 'kim', 水: 'thuy' };
const PILLAR_LOCATE = new Set(['年干', '月干', '日干', '时干']);

export function qimenSelectorForLookup(key: string, out: QimenOutput): QimenPalaceSelector {
  if (key.startsWith('palace:')) {
    const palace = Number(key.slice('palace:'.length));
    if (palace >= 1 && palace <= 9) return { palace };
  }
  if (key === 'zhifu') return { palace: out.zhiFu.palace };
  if (key === 'zhishi') return { palace: out.zhiShi.palace };

  const sep = key.indexOf(':');
  const kind = sep >= 0 ? key.slice(0, sep) : key;
  const value = sep >= 0 ? key.slice(sep + 1) : '';
  if (kind === 'pillar' && PILLAR_LOCATE.has(value)) {
    return { locate: { type: value as '年干' | '月干' | '日干' | '时干' } };
  }
  if (kind === 'gate' && value) return { locate: { type: '门', value } };
  if (kind === 'star' && value) return { locate: { type: '星', value } };
  if (kind === 'deity' && value) return { locate: { type: '神', value } };
  if (kind === 'stem' && value) {
    const onHeaven = out.palaces.find((palace) => [palace.heavenStem, ...(palace.hostedHeavenStems ?? [])].includes(value));
    if (onHeaven) return { palace: onHeaven.palaceIndex };
    const onEarth = out.palaces.find((palace) => [palace.earthStem, ...(palace.hostedEarthStems ?? [])].includes(value));
    if (onEarth) return { palace: onEarth.palaceIndex };
  }
  return { palace: out.zhiShi.palace };
}

function normalizeLookupName(kind: string, value: string): string {
  if (kind === 'gate') return value.endsWith('门') ? value : `${value}门`;
  if (kind === 'star') return value.endsWith('星') ? value : `${value}星`;
  return value.replace('腾蛇', '螣蛇');
}

function qimenLookupTargetExists(key: string, chart: QimenOutput): boolean {
  const sep = key.indexOf(':');
  const kind = sep >= 0 ? key.slice(0, sep) : key;
  const value = sep >= 0 ? key.slice(sep + 1) : '';
  if (!value || kind === 'palace' || kind === 'pillar') return true;
  const name = normalizeLookupName(kind, value);
  if (kind === 'gate') return chart.palaces.some((palace) => palace.gate === name);
  if (kind === 'stem') return chart.palaces.some((palace) => [palace.heavenStem, ...(palace.hostedHeavenStems ?? [])].includes(value) || [palace.earthStem, ...(palace.hostedEarthStems ?? [])].includes(value));
  if (kind === 'star') return chart.palaces.some((palace) => [palace.star, ...(palace.hostedStars ?? [])].includes(name));
  if (kind === 'deity') return chart.palaces.some((palace) => palace.deity.replace('腾蛇', '螣蛇') === name);
  return true;
}

function wxCls(element: string | undefined): string {
  return `wx-c-${WX_CLASS[element ?? ''] ?? 'tho'}`;
}

function show(value: string | undefined): string {
  return value && value !== '-' ? vi(value) : '—';
}

function statusClass(status: string): string {
  if (status.includes('驿马')) return 'flag-good';
  if (status.includes('门迫') || status.includes('击刑')) return 'flag-bad';
  if (status.includes('空') || status.includes('入墓')) return 'flag-wo';
  return '';
}

function relationTypeVi(type: string): string {
  return ({
    门宫: 'môn–cung',
    星宫: 'sao–cung',
    天盘干与宫: 'thiên bàn can–cung',
    地盘干与宫: 'địa bàn can–cung',
    天地盘干: 'thiên–địa bàn can',
  } as Record<string, string>)[type] ?? vi(type);
}

function relationTextVi(text: string): string {
  const same = text.match(/^(.+?)\(([木火土金水])\)与(.+?)\(([木火土金水])\)比和$/);
  if (same) return `${vi(same[1])} (${vi(same[2])}) tỷ hòa với ${vi(same[3])} (${vi(same[4])})`;
  const relation = text.match(/^(.+?)\(([木火土金水])\)(生|克)(.+?)\(([木火土金水])\)$/);
  if (relation) return `${vi(relation[1])} (${vi(relation[2])}) ${relation[3] === '生' ? 'sinh' : 'khắc'} ${vi(relation[4])} (${vi(relation[5])})`;
  return vi(text);
}

function relationResultVi(result: string | undefined): string {
  if (!result) return '—';
  return ({
    比和: 'tỷ hòa',
    门生宫: 'môn sinh cung',
    宫生门: 'cung sinh môn',
    门克宫: 'môn khắc cung',
    宫克门: 'cung khắc môn',
    星生宫: 'sao sinh cung',
    宫生星: 'cung sinh sao',
    星克宫: 'sao khắc cung',
    宫克星: 'cung khắc sao',
    天盘干生宫: 'thiên can sinh cung',
    宫生天盘干: 'cung sinh thiên can',
    天盘干克宫: 'thiên can khắc cung',
    宫克天盘干: 'cung khắc thiên can',
    地盘干生宫: 'địa can sinh cung',
    宫生地盘干: 'cung sinh địa can',
    地盘干克宫: 'địa can khắc cung',
    宫克地盘干: 'cung khắc địa can',
    天盘干生地盘干: 'thiên can sinh địa can',
    地盘干生天盘干: 'địa can sinh thiên can',
    天盘干克地盘干: 'thiên can khắc địa can',
    地盘干克天盘干: 'địa can khắc thiên can',
  } as Record<string, string>)[result] ?? vi(result);
}

const PILLAR_TYPE_VI: Record<string, string> = { 年干: 'Niên can', 月干: 'Nguyệt can', 日干: 'Nhật can', 时干: 'Thời can' };
const DIRECTION_VI: Record<string, string> = {
  正东: 'Chính Đông', 正南: 'Chính Nam', 正西: 'Chính Tây', 正北: 'Chính Bắc',
  东北: 'Đông Bắc', 东南: 'Đông Nam', 西北: 'Tây Bắc', 西南: 'Tây Nam', 中央: 'Trung ương',
};

type QimenFactRow = QimenPalaceOutput['sections']['柱干落宫'][number];

function statusVi(status: string): string {
  if (status === '日空') return 'không vong nhật';
  if (status === '时空') return 'không vong giờ';
  if (status === '驿马') return 'dịch mã';
  if (status === '门迫') return 'môn phá';
  if (status === '六仪击刑') return 'lục nghi kịch hình';
  if (status === '寄宫参看对应宫位') return 'ký cung';
  const ruMu = status.match(/^入墓\((.+)\)$/);
  if (ruMu) return `nhập mộ (${ruMu[1].split('、').map(vi).join(', ')})`;
  if (status === '入墓') return 'nhập mộ';
  return vi(status);
}

function directionVi(direction: string | undefined): string {
  return DIRECTION_VI[direction ?? ''] ?? (direction ? vi(direction) : '—');
}

function pillarRowVi(row: QimenFactRow): string {
  const match = row.说明.match(/^(年干|月干|日干|时干)([甲乙丙丁戊己庚辛壬癸])(?:（(.+?)遁于([甲乙丙丁戊己庚辛壬癸])）)?临本宫(天盘|地盘)$/);
  if (!match) return vi(row.说明);
  const [, type, stem, pillar, hiddenStem, plate] = match;
  const hidden = pillar ? ` (${vi(pillar)} độn tại ${vi(hiddenStem)})` : '';
  return `${PILLAR_TYPE_VI[type] ?? vi(type)} ${vi(stem)}${hidden} lâm ${plate === '天盘' ? 'thiên bàn' : 'địa bàn'} cung này`;
}

function hiddenJiaVi(line: string): string {
  const match = line.match(/^时旬首(.+?)遁于([甲乙丙丁戊己庚辛壬癸])，本宫(天盘|地盘)见([甲乙丙丁戊己庚辛壬癸])$/);
  if (!match) return vi(line);
  const [, xunShou, hiddenStem, plate, seenStem] = match;
  return `Tuần thủ theo giờ ${vi(xunShou)} độn tại ${vi(hiddenStem)}; cung này có ${vi(seenStem)} ở ${plate === '天盘' ? 'thiên bàn' : 'địa bàn'}`;
}

function lookupQueryLabel(lookup: string, detail: QimenPalaceOutput, missing: boolean): string {
  if (missing) return 'theo Trực Sử (đối tượng đã chọn không có trong bàn)';
  if (lookup === 'zhishi') return 'theo Trực Sử';
  if (lookup === 'zhifu') return 'theo Trực Phù';
  const sep = lookup.indexOf(':');
  const kind = sep >= 0 ? lookup.slice(0, sep) : lookup;
  const value = sep >= 0 ? lookup.slice(sep + 1) : '';
  if (kind === 'pillar' && value) return `theo ${PILLAR_TYPE_VI[value] ?? vi(value)}`;
  if (kind === 'gate' && value) return `theo bát môn ${vi(value)}`;
  if (kind === 'stem' && value) return `theo can ${vi(value)}`;
  if (kind === 'star' && value) return `theo cửu tinh ${vi(value)}`;
  if (kind === 'deity' && value) return `theo bát thần ${vi(value)}`;
  return detail.sections.查询.定位 ? vi(detail.sections.查询.定位) : 'theo cung đang chọn';
}

function centerHostedVi(line: string): string {
  const earth = line.match(/^中五地盘([甲乙丙丁戊己庚辛壬癸])寄(.+?)(\d)$/);
  if (earth) return `Trung cung địa bàn ${vi(earth[1])} ký tại ${vi(earth[2])} ${earth[3]}`;
  const star = line.match(/^天禽星随(.+?)落(.+?)(\d)(?:，带天盘(.+))?$/);
  if (star) {
    const carried = star[4] ? `, mang theo thiên bàn ${star[4].split('、').map(vi).join(', ')}` : '';
    return `Thiên Cầm đi theo ${vi(star[1])} lạc ${vi(star[2])} ${star[3]}${carried}`;
  }
  return vi(line);
}

function quickNotes(detail: QimenPalaceOutput): string[] {
  const sec = detail.sections;
  const notes: string[] = [];
  const statuses = sec.状态;
  const formations = sec.格局;
  const doorRel = sec.生克.find((row) => row.类型 === '门宫')?.结果 ?? '';

  if (statuses.some((s) => s.includes('门迫')) || formations.some((s) => s.includes('门迫')) || doorRel === '门克宫') {
    notes.push('Môn phá: việc muốn làm đang đụng ngược môi trường; càng ép mạnh càng dễ phản lại, nên đổi cách hoặc đổi bối cảnh trước khi tiến.');
  } else if (doorRel === '宫克门') {
    notes.push('Môn bị cung chế: điều kiện chưa thuận, cát môn giảm lực; hung môn bị chế thì tính xấu bị thu lại.');
  } else if (doorRel === '宫生门') {
    notes.push('Cung sinh môn: bối cảnh đang nuôi cánh cửa này; dùng đúng loại việc của môn thì thuận hơn.');
  }
  if (statuses.some((s) => s === '日空' || s === '时空')) {
    notes.push('Không vong: lực hiện tại hư, việc dễ trì hoãn, chưa thực hoặc chưa đáp ứng; nên chờ xuất không/thực ứng rồi mới chốt.');
  }
  if (statuses.some((s) => s.includes('入墓'))) {
    notes.push('Nhập mộ: khí bị thu tàng, việc khó phát huy ngay; thường phải chờ xung mộ, xuất mộ hoặc đổi cách khai mở.');
  }
  if (statuses.some((s) => s.includes('击刑'))) {
    notes.push('Kịch hình: có xung đột cứng, dễ tổn thương hoặc trở ngại; không nên xử lý bằng áp lực cưỡng ép.');
  }
  if (statuses.some((s) => s.includes('驿马'))) {
    notes.push('Dịch mã: cung này chủ động, biến động, xuất hành; sự việc dễ phát động hoặc đổi vị trí.');
  }
  if (formations.some((s) => s.includes('反吟'))) {
    notes.push('Phản ngâm: việc dễ lặp lại, đảo ngược, làm đi làm lại; hợp thu hồi/kiểm tra lại hơn mở cục diện mới.');
  }
  if (sec.星门神.八神 === '白虎') {
    notes.push('Bạch Hổ lâm cung: đề phòng xung đột, thương tổn, cứng đối cứng.');
  }
  if (sec.星门神.八神 === '玄武') {
    notes.push('Huyền Vũ lâm cung: đề phòng tin lệch thật, ẩn tình, tiểu nhân, kéo dài hoặc thất thoát.');
  }
  return notes;
}

function QuickButton({ active, label, lookup, onLookup, disabled, title }: {
  active: boolean;
  label: string;
  lookup: string;
  onLookup: (key: string) => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button type="button" className={`qm-chip ${active ? 'active' : ''}`} onClick={() => onLookup(lookup)} disabled={disabled} title={title}>
      {label}
    </button>
  );
}

export function QimenLookup({ detail, chart, lookup, missing, onLookup }: {
  detail: QimenPalaceOutput;
  chart: QimenOutput;
  lookup: string;
  missing: boolean;
  onLookup: (key: string) => void;
}) {
  const sec = detail.sections;
  const palace = sec.宫位;
  const stems = sec.天地盘;
  const sms = sec.星门神;
  const gateQuick = QIMEN_GATE_QUICK[sms.八门];
  const gateToneLabel = gateQuick?.tone === 'cat' ? 'cát môn' : gateQuick?.tone === 'hung' ? 'hung môn' : 'tùy việc';
  const notes = quickNotes(detail);
  const statuses = sec.状态;
  const isZhiFu = sec.值符值使.本宫?.includes('值符');
  const isZhiShi = sec.值符值使.本宫?.includes('值使');
  const pillarRows = sec.柱干落宫;
  const hiddenJia = sec.遁甲;
  const centerHosted = sec.中宫寄宫 ?? [];
  const isTurningCenter = palace.宫位序号 === 5 && sms.八门 === '-';
  const samePalaces = sec.查询.同见宫位 ?? [];
  const queryLabel = lookupQueryLabel(lookup, detail, missing);

  const axisButtons = [
    { key: 'zhishi', label: 'Trực Sử' },
    { key: 'zhifu', label: 'Trực Phù' },
    { key: 'pillar:年干', label: 'Niên can' },
    { key: 'pillar:月干', label: 'Nguyệt can' },
    { key: 'pillar:日干', label: 'Nhật can' },
    { key: 'pillar:时干', label: 'Thời can' },
  ];

  return (
    <section className="lp-section qm-lookup" aria-label="Tra cứu nhanh cung Kỳ Môn">
      <div className="qm-lookup-head">
        <div>
          <h3>Tra cứu nhanh cung · bát môn</h3>
          <div className="dim">Bấm một cung trên bàn, hoặc chọn trực tiếp trụ can/bát môn để định vị.</div>
        </div>
        <div className="qm-query dim">
          {queryLabel}
          {samePalaces.length ? ` · đồng thấy ${samePalaces.map(vi).join(', ')}` : ''}
        </div>
      </div>

      <div className="qm-quick-row">
        <span className="qm-quick-label">Trục chính</span>
        {axisButtons.map((btn) => (
          <QuickButton key={btn.key} active={lookup === btn.key} label={btn.label} lookup={btn.key} onLookup={onLookup} />
        ))}
      </div>
      <div className="qm-quick-row">
        <span className="qm-quick-label">Bát môn</span>
        {QIMEN_GATE_ORDER.map((gate) => {
          const gateLookup = `gate:${gate}`;
          const exists = qimenLookupTargetExists(gateLookup, chart);
          return (
            <QuickButton
              key={gate}
              active={sms.八门 === gate}
              label={vi(gate)}
              lookup={gateLookup}
              onLookup={onLookup}
              disabled={!exists}
              title={exists ? undefined : 'Môn này không có trong bàn hiện tại'}
            />
          );
        })}
      </div>

      {missing && (
        <div className="qm-lookup-warning">
          Đối tượng vừa chọn không có trong bàn hiện tại; đang hiển thị cung Trực Sử.
        </div>
      )}

      <div className="qm-detail">
        <div className="qm-detail-head">
          <div>
            <h4>{vi(palace.宫名)} {palace.宫位序号} · {directionVi(palace.方位)}</h4>
            <div className="dim">
              hành {show(palace.宫位五行)}{palace.宫旺衰 ? ` · ${vi(palace.宫旺衰)}` : ''}
            </div>
          </div>
          <div className="qm-detail-flags">
            {isZhiFu && <span className="flag flag-good">Trực Phù</span>}
            {isZhiShi && <span className="flag flag-good">Trực Sử</span>}
            {statuses.map((status) => (
              <span key={status} className={`flag ${statusClass(status)}`}>{statusVi(status)}</span>
            ))}
          </div>
        </div>

        <div className="qm-mini-grid">
          <div className="qm-mini-card">
            <span>Bát môn</span>
            <b className={wxCls(sms.八门五行)}>{show(sms.八门)}</b>
            <small>{isTurningCenter ? 'chuyển bàn không an môn riêng' : show(sms.八门五行)}</small>
          </div>
          <div className="qm-mini-card">
            <span>Cửu tinh</span>
            <b className={wxCls(sms.九星五行)}>{show(sms.九星)}</b>
            <small>{isTurningCenter ? 'Thiên Cầm ký theo cung tiếp nhận' : `${show(sms.九星五行)}${sms.寄星?.length ? ` · kèm ${sms.寄星.map(vi).join(', ')}` : ''}`}</small>
          </div>
          <div className="qm-mini-card">
            <span>Bát thần</span>
            <b>{show(sms.八神)}</b>
            <small>{isTurningCenter ? 'chuyển bàn không an thần riêng' : 'ẩn trợ/ẩn trở'}</small>
          </div>
          <div className="qm-mini-card">
            <span>Thiên / địa</span>
            <b>{show(stems.天盘天干)} / {show(stems.地盘天干)}</b>
            <small>{show(stems.天盘天干五行)} / {show(stems.地盘天干五行)}</small>
          </div>
        </div>

        {chart.zhiShi.gate === '虚中' && palace.宫位序号 === chart.zhiShi.palace && (
          <div className="qm-gate-quick qm-tone-mixed">
            <div className="qm-gate-quick-head">
              <b>Hư Trung</b>
              <span>trực sử phi bàn</span>
            </div>
            <div>Trực Sử đang ở vị trí hư trung; đây không phải một trong bát môn thực nên không tra loại tượng môn riêng.</div>
          </div>
        )}

        {gateQuick && (
          <div className={`qm-gate-quick qm-tone-${gateQuick.tone}`}>
            <div className="qm-gate-quick-head">
              <b>{vi(sms.八门)}</b>
              <span>{gateToneLabel}</span>
            </div>
            <div>{gateQuick.short}.</div>
            <div><b>Hợp:</b> {gateQuick.suitable}.</div>
            <div><b>Kỵ/lưu ý:</b> {gateQuick.caution}.</div>
          </div>
        )}

        {notes.length > 0 && (
          <div className="qm-notes">
            <b>Đọc nhanh trạng thái</b>
            <ul>
              {notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
          </div>
        )}

        <div className="qm-fact-grid">
          <section>
            <h5>Thiên địa bàn</h5>
            <div>Thiên bàn: <b>{show(stems.天盘天干)}</b>{stems.天盘天干五行 ? ` · ${vi(stems.天盘天干五行)}` : ''}{stems.天盘天干旺衰 ? ` · ${vi(stems.天盘天干旺衰)}` : ''}</div>
            <div>Địa bàn: <b>{show(stems.地盘天干)}</b>{stems.地盘天干五行 ? ` · ${vi(stems.地盘天干五行)}` : ''}{stems.地盘天干旺衰 ? ` · ${vi(stems.地盘天干旺衰)}` : ''}</div>
            {stems.寄天盘干?.length ? <div>Ký thiên can: {stems.寄天盘干.map(vi).join(', ')}</div> : null}
            {stems.寄地盘干?.length ? <div>Ký địa can: {stems.寄地盘干.map(vi).join(', ')}</div> : null}
          </section>

          <section>
            <h5>Trụ can lạc cung</h5>
            {pillarRows.length ? pillarRows.map((row, index) => (
              <div key={`${row.类型}-${index}`}>{pillarRowVi(row)}</div>
            )) : <div className="dim">Không có trụ can nào lâm trực tiếp cung này.</div>}
            {hiddenJia.map((line) => <div key={line}>{hiddenJiaVi(line)}</div>)}
            {centerHosted.map((line) => <div key={line}>{centerHostedVi(line)}</div>)}
          </section>

          <section className="qm-fact-wide">
            <h5>Sinh khắc trong cung</h5>
            {sec.生克.length ? sec.生克.map((row, index) => (
              <div className="qm-rel-row" key={`${row.类型}-${index}`}>
                <span>{relationTypeVi(row.类型)}</span>
                <b>{relationResultVi(row.结果)}</b>
                <em>{relationTextVi(row.说明)}</em>
              </div>
            )) : <div className="dim">—</div>}
          </section>

          <section>
            <h5>Cách cục</h5>
            {sec.格局.length ? sec.格局.map((formation) => <div key={formation}>{vi(formation)}</div>) : <div className="dim">Không có cách cục riêng.</div>}
          </section>

          <section>
            <h5>Trực Phù · Trực Sử</h5>
            <div>Trực Phù: {vi(sec.值符值使.值符)}</div>
            <div>Trực Sử: {vi(sec.值符值使.值使)}</div>
          </section>
        </div>

        <details className="qm-yongshen">
          <summary>Dụng thần theo việc — tra nhanh</summary>
          <div className="qm-ys-list">
            {QIMEN_YONGSHEN_QUICK.map((row) => (
              <div className="qm-ys-row" key={row.topic}>
                <div className="qm-ys-main">
                  <b>{row.topic}</b>
                  <span>Chính: {row.main}</span>
                  <span className="dim">Phụ: {row.support}</span>
                  {row.note && <span className="qm-ys-note">{row.note}</span>}
                </div>
                {row.links?.length ? (
                  <div className="qm-ys-links">
                    {row.links.map((link) => {
                      const exists = qimenLookupTargetExists(link.lookup, chart);
                      return (
                        <button
                          key={link.lookup}
                          type="button"
                          onClick={() => onLookup(link.lookup)}
                          disabled={!exists}
                          title={exists ? undefined : 'Đối tượng này không có trong bàn hiện tại'}
                        >
                          {link.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </details>

        <div className="dim qm-lookup-foot">
          Tra nhanh chỉ liệt kê dữ kiện và loại tượng; phần hợp/kỵ của bát môn là tóm lược thực dụng, không phải nguyên văn Bát Môn khắc ứng. Kết luận thật còn phải hợp dụng thần, vượng suy, không vong, môn phá/chế và cách cục toàn bàn.
        </div>
      </div>
    </section>
  );
}
