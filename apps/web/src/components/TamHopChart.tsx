import { starWuXingOf, type MutagenKind } from '@school/index.ts';
import type { ViChartLike, LuuForYear, NguyetHan } from '../lib/ziwei';
import { useChartLogo, useBrandWeb } from '../lib/chart-title';

/**
 * Lá số tam hợp truyền thống — layout theo kiểu in Việt Nam:
 * - Header cung: can.tắt + chi (màu ngũ hành chi) · tên cung giữa · tuổi đại hạn phải
 * - Chính tinh to ở giữa, màu ngũ hành, độ sáng trong ngoặc (M/V/Đ/L/B/Bt/H)
 * - Phụ tinh 2 cột: cát tinh trái, sát tinh phải (đỏ nhạt)
 * - Sao nhỏ (phụ tá) + bác sĩ/tướng/tuế tinh xếp hàng nhỏ
 * - Dải đáy: chi · tràng sinh 12 · tháng âm tương ứng
 * - Trung cung: thông tin sinh + tứ trụ + cục + chủ mệnh/thân
 */

const GRID_POS: Record<string, [number, number]> = {
  'Tỵ': [0, 0], 'Ngọ': [0, 1], 'Mùi': [0, 2], 'Thân': [0, 3],
  'Thìn': [1, 0], 'Dậu': [1, 3],
  'Mão': [2, 0], 'Tuất': [2, 3],
  'Dần': [3, 0], 'Sửu': [3, 1], 'Tý': [3, 2], 'Hợi': [3, 3],
};

const STEM_ABBR: Record<string, string> = {
  'Giáp': 'G', 'Ất': 'Á', 'Bính': 'B', 'Đinh': 'Đ', 'Mậu': 'M',
  'Kỷ': 'K', 'Canh': 'C', 'Tân': 'T', 'Nhâm': 'N', 'Quý': 'Q',
};
const CHI_WX: Record<string, string> = {
  'Dần': 'moc', 'Mão': 'moc', 'Tỵ': 'hoa', 'Ngọ': 'hoa', 'Thân': 'kim', 'Dậu': 'kim',
  'Hợi': 'thuy', 'Tý': 'thuy', 'Thìn': 'tho', 'Tuất': 'tho', 'Sửu': 'tho', 'Mùi': 'tho',
};
const BRIGHT: Record<string, string> = { 'Miếu': 'M', 'Vượng': 'V', 'Đắc': 'Đ', 'Lợi': 'L', 'Bình': 'B', 'Bất': 'Bt', 'Hãm': 'H', 'Nhàn': 'N' };
const MUT_LETTER: Record<string, string> = { 'Lộc': 'Lộc', 'Quyền': 'Quyền', 'Khoa': 'Khoa', 'Kỵ': 'Kỵ' };
const MUT_KIND: Record<string, MutagenKind> = { 'Lộc': 'lu', 'Quyền': 'quan', 'Khoa': 'ke', 'Kỵ': 'ji' };

/**
 * Sát/bại tinh xếp cột phải — phân loại theo lá số in truyền thống Việt Nam:
 * lục sát + hóa kỵ + hình/diêu/la/võng + thái tuế hệ + bác sĩ hệ hung + phụ tá bại.
 * (Kiểm chứng trên hình mẫu: Tử Phù, Phục Binh, Tướng Quân, Thái Tuế, Quan Phù,
 * Thiên Diêu, Thiên Sứ, Quả Tú, Cô Thần, Địa Võng… đều nằm cột phải.)
 */
// Tuần Không / Triệt Lộ / Không Vong / Triệt Không đã có ký hiệu Tuần–Triệt overlay
// trên biên ô nên không đặt tên trong ô nữa — lọc khỏi hàng sao phụ.
// (Triệt Không đơn tinh của Trung Châu là cung chính không trong cặp — overlay đã
// nối đủ 2 cung chính/bàng theo đúng bản chất 截空 chiếm hai cung của khẩu quyết #16)
const VOID_OVERLAY_STARS = new Set(['Tuần Không', 'Triệt Lộ', 'Không Vong', 'Triệt Không']);

const SAT_TINH = new Set([
  // lục sát + hóa kỵ
  'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Thiên Không', 'Địa Kiếp', 'Hóa Kỵ',
  // hình phạt, đào tà, la võng
  'Thiên Hình', 'Thiên Diêu', 'Thiên La', 'Địa Võng', 'Thiên Y',
  // khốc hư tang bại
  'Thiên Hư', 'Thiên Khốc', 'Tang Môn', 'Bạch Hổ', 'Điếu Khách', 'Thiên Thương', 'Thiên Sứ',
  // thái tuế hệ + tướng tinh hung
  'Tuế Phá', 'Quan Phù', 'Quan Phủ', 'Tử Phù', 'Phục Binh', 'Bệnh Phù',
  'Tướng Quân', 'Phi Liêm', 'Trực Phù', 'Đẩu Quân', 'Đường Phù',
  // hao sát
  'Đại Hao', 'Tiểu Hao', 'Kiếp Sát', 'Phá Toái', 'Địa Sát', 'Thiên Sát',
  'Nguyệt Sát', 'Vong Thần', 'Hối Khí', 'Tai Sát', 'Cô Thần', 'Quả Tú', 'Tuần Không', 'Triệt Không',
]);

const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
/** Triệt không theo can năm: GiápKỷ ThânDậu · ẤtCanh NgọMùi · BínhTân ThìnTỵ · ĐinhNhâm DầnMão · MậuQuý TýSửu */
const TRIET_BY_STEM: number[][] = [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1], [8, 9], [6, 7], [4, 5], [2, 3], [0, 1]];

type Palace = ViChartLike['palaces'][number];
type Star = { name: string; mutagen?: string; brightness?: string };

function brightOf(s: Star) {
  const b = BRIGHT[s.brightness ?? ''];
  return b ? `(${b})` : '';
}

function MutBadge({ mutagen }: { mutagen?: string }) {
  if (!mutagen) return null;
  const kind = MUT_KIND[mutagen];
  return <span className={`th-mut k-${kind ?? 'lu'}`}>{MUT_LETTER[mutagen] ?? mutagen}</span>;
}

export function TamHopChart({ chart, luu, nguyetHan, showTuongTinh = false, title }: { chart: ViChartLike; luu?: LuuForYear | null; nguyetHan?: NguyetHan | null; showTuongTinh?: boolean; title?: string }) {
  const chartLogo = useChartLogo()[0];
  const brandWeb = useBrandWeb()[0];
  const byBranch = new Map(chart.palaces.map((p) => [p.earthlyBranch, p]));

  // tuần không theo trụ năm + triệt không theo can năm
  const yearPillar = (chart.chineseDate ?? '').split(' - ')[0] ?? '';
  const [yStem, yBranch] = yearPillar.split(' ');
  const si = STEMS_VI.indexOf(yStem);
  const bi = CHI_VI.indexOf(yBranch);
  const tuanChi = new Set<string>();
  const trietChi = new Set<string>();
  if (si >= 0 && bi >= 0) {
    const start = (bi - si + 12) % 12;
    tuanChi.add(CHI_VI[(start + 10) % 12]).add(CHI_VI[(start + 11) % 12]);
    for (const c of TRIET_BY_STEM[si]) trietChi.add(CHI_VI[c]);
  }

  // Tuần/Triệt một nhãn nối 2 cung liền nhau. Hai kiểu vị trí:
  // - cặp có cung GÓC (Dần/Thân/Tỵ/Hợi — tức các cặp dọc cột biên): đặt trung
  //   điểm cạnh chung, vì đầu cạnh là điểm giao 4 ô sẽ trông như dính cung thứ 3
  // - cặp ngang giữa (Ngọ-Mùi / Tý-Sửu): đặt tại điểm giao phía trung cung —
  //   kiểu in truyền thống, ở đây điểm giao chỉ chạm đúng 2 cung + trung cung
  const ttOverlays: { label: string; x: number; y: number }[] = [];
  const CORNER_CHI = new Set(['Dần', 'Thân', 'Tỵ', 'Hợi']);
  // Tuần và Triệt đồng cung (cùng 1 cặp chi — vd năm Giáp Tuất: tuần Thân-Dậu,
  // triệt Giáp cũng Thân-Dậu) thì gộp một nhãn "Tuần - Triệt" kiểu bản in
  const keyOf = (set: Set<string>) => [...set].sort((a, b) => CHI_VI.indexOf(a) - CHI_VI.indexOf(b)).join('|');
  const ttEntries: [string, Set<string>][] =
    tuanChi.size === 2 && keyOf(tuanChi) === keyOf(trietChi)
      ? [['Tuần - Triệt', tuanChi]]
      : [['Tuần', tuanChi], ['Triệt', trietChi]];
  for (const [label, set] of ttEntries) {
    const pair = [...set];
    if (pair.length !== 2) continue;
    const [chiA, chiB] = pair.sort((a, b) => CHI_VI.indexOf(a) - CHI_VI.indexOf(b));
    const posA = GRID_POS[chiA], posB = GRID_POS[chiB];
    if (!posA || !posB) continue;
    const hasCorner = CORNER_CHI.has(chiA) || CORNER_CHI.has(chiB);
    if (posA[0] === posB[0]) {
      // ngang (hàng 0/3): cạnh chung là biên dọc giữa 2 ô
      const x = (Math.min(posA[1], posB[1]) + 1) * 25;
      const y = hasCorner ? (posA[0] === 0 ? 12.5 : 87.5) : (posA[0] === 0 ? 25 : 75);
      ttOverlays.push({ label, x, y });
    } else {
      // dọc (cột 0/3): cạnh chung là biên ngang giữa 2 ô
      const y = (Math.min(posA[0], posB[0]) + 1) * 25;
      const x = hasCorner ? (posA[1] === 0 ? 12.5 : 87.5) : (posA[1] === 0 ? 25 : 75);
      ttOverlays.push({ label, x, y });
    }
  }

  // vận hóa/lưu hóa: tìm cung chứa sao bị hóa, gắn hóa giả "DV.Hóa X"/"L.Hóa X"
  // DV = đại vận, L = lưu niên — tách tiền tố để không nhầm 2 lớp khi trùng sao
  const luuHoaByPalace = new Map<number, { name: string; sat: boolean; host?: string }[]>();
  if (luu) {
    const HOA4 = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
    for (const [layer, prefix] of [[luu.decadal, 'DV'], [luu.yearly, 'L']] as const) {
      if (!layer) continue;
      layer.mutagen.forEach((starName, i) => {
        for (const p of chart.palaces) {
          const hit = [...(p.majorStars ?? []), ...(p.minorStars ?? [])].some((st) => st.name === starName);
          if (hit) {
            const arr = luuHoaByPalace.get(p.index) ?? [];
            arr.push({ name: prefix + '.Hóa ' + HOA4[i], sat: HOA4[i] === 'Kỵ', host: starName });
            luuHoaByPalace.set(p.index, arr);
            break;
          }
        }
      });
    }
  }

  const renderStarLine = (s: Star & { luu?: boolean; host?: string }, cls: string) => {
    // sao lưu có tiền tố DV./L. — bỏ tiền tố khi tra ngũ hành để đúng màu sao gốc
    const wx = starWuXingOf(s.name.replace(/^(?:DV|L)\./, ''));
    return (
      <div key={s.name} className={cls + (s.luu ? ' th-luu' : '')}>
        <span className={wx ? `wx-c-${wx.primary}` : s.name === 'Hàm Trì' ? 'th-plain' : ''}>{s.name}</span>
        {brightOf(s) && <span className="th-bright">{brightOf(s)}</span>}
      </div>
    );
  };

  const renderCell = (branch: string) => {
    const p = byBranch.get(branch);
    if (!p) return null;
    const [row, col] = GRID_POS[branch];
    // pool chung: phụ tinh + phụ tá + bác sĩ/tướng/tuế tinh, phân cột cát/sát;
    // hóa lộc/quyền/khoa/kỵ là sao giả riêng (hóa kỵ xếp cột sát)
    type SmallStar = { name: string; brightness?: string; mutagen?: string; mutagenBrightness?: string; luu?: boolean; host?: string };
    const minors: SmallStar[] = (p.minorStars ?? []).filter((m) => !VOID_OVERLAY_STARS.has(m.name));
    // vòng tướng tinh (jiangqian12): Nam phái VN truyền thống không an (đối chiếu
    // mẫu luangiaituvi) — ngoại trừ Kiếp Sát là sát độc lập 劫煞. Trung Châu AN đủ
    // vòng tướng tinh (《安星法》#40 将前诸星); Hoa Cái/Kiếp Sát/Hàm Trì trùng tạp diệu
    // cùng vị trí nên dedupe gộp — trên lá số chỉ viết một lần đúng lệ sách.
    const jq = showTuongTinh ? p.jiangqian12 : (p.jiangqian12 === 'Kiếp Sát' ? p.jiangqian12 : '');
    const extras = [p.boshi12, jq, p.suiqian12].filter(Boolean) as string[];
    const seen = new Set<string>();
    const allSmall: SmallStar[] = [];
    for (const st of [...minors, ...(p.adjectiveStars ?? []), ...extras.map((n) => ({ name: n }))]) {
      if (VOID_OVERLAY_STARS.has(st.name)) continue;
      if (seen.has(st.name)) continue;
      seen.add(st.name);
      allSmall.push(st);
    }
    const hoaGia: SmallStar[] = [];
    for (const s of [...(p.majorStars ?? []), ...minors]) {
      if (s.mutagen) hoaGia.push({ name: 'Hóa ' + s.mutagen, brightness: (s as { mutagenBrightness?: string }).mutagenBrightness ?? s.brightness, host: s.name });
    }
    const hoaCat = hoaGia.filter((h) => h.name !== 'Hóa Kỵ');
    const hoaSat = hoaGia.filter((h) => h.name === 'Hóa Kỵ');
    const catRows: SmallStar[] = [
      ...minors.filter((m) => !SAT_TINH.has(m.name)),
      ...hoaCat,
      ...allSmall.slice(minors.length).filter((m) => !SAT_TINH.has(m.name)),
    ];
    const satRows: SmallStar[] = [
      ...minors.filter((m) => SAT_TINH.has(m.name)),
      ...hoaSat,
      ...allSmall.slice(minors.length).filter((m) => SAT_TINH.has(m.name)),
    ];
    // sao lưu xếp cuối cột — đại vận tiền tố DV., lưu niên tiền tố L.
    if (luu) {
      for (const [layer, prefix] of [[luu.decadal, 'DV'], [luu.yearly, 'L']] as const) {
        if (!layer) continue;
        for (const lst of layer.stars[p.index] ?? []) {
          (lst.tough ? satRows : catRows).push({ name: prefix + '.' + lst.name, luu: true });
        }
      }
      for (const lh of luuHoaByPalace.get(p.index) ?? []) {
        (lh.sat ? satRows : catRows).push({ name: lh.name, luu: true });
      }
    }
    return (
      <div key={branch} className={`th-cell ${p.isBodyPalace ? 'than' : ''}${luu?.decadal && luu.decadal.palaceIndex === p.index ? ' luu-here' : ''}${luu?.yearly && luu.yearly.palaceIndex === p.index ? ' ln-here' : ''}${nguyetHan && nguyetHan.branchesByMonth[nguyetHan.month - 1] === branch ? ' nh-here' : ''}`} style={{ gridRow: row + 1, gridColumn: col + 1 }}>
        <div className="th-head">
          <span className={`th-cc wx-c-${CHI_WX[branch] ?? 'tho'}`}>{STEM_ABBR[p.heavenlyStem] ?? p.heavenlyStem}.{branch}</span>
          <span className="th-name">
            {p.name.toUpperCase()}
            {p.isBodyPalace && <span className="th-than">THÂN</span>}
          </span>
          <span className="th-age">{p.decadal?.range ? `${p.decadal.range[0]}–${p.decadal.range[1]}` : ''}</span>
        </div>
        <div className="th-majors">
          {(p.majorStars ?? []).map((s) => renderStarLine(s, 'th-major'))}
        </div>
        <div className="th-minors">
          <div className="th-col">{catRows.map((s) => renderStarLine(s, 'th-minor'))}</div>
          <div className="th-col sat">{satRows.map((s) => renderStarLine(s, 'th-minor'))}</div>
        </div>
        <div className="th-foot">
          {/* góc trái chân cung ghi chi của năm có tiểu hạn rơi vào cung này — lệ lá
              số giấy (vd tiểu hạn năm Ngọ ở cung Thìn thì cung Thìn ghi "Ngọ"). Suy từ
              tuổi đầu dãy: năm tuổi a có chi = chi năm sinh + (a−1); các tuổi trong một
              cung đồng dư mod 12 nên chi năm cố định cho từng cung */}
          {(() => {
            const firstAge = (p.ages ?? []).filter((a) => a <= 120)[0];
            if (firstAge == null || bi < 0) return <span />;
            const chiNien = CHI_VI[(bi + firstAge - 1) % 12];
            const sel = luu?.tieuhan?.palaceIndex === p.index;
            return <span className={`th-nienhan${sel ? ' sel' : ''}`}>{chiNien}</span>;
          })()}
          <span className="th-changsheng">{p.changsheng12}</span>
          {nguyetHan ? (
            <span className={`th-nh${nguyetHan.branchesByMonth[nguyetHan.month - 1] === branch ? ' sel' : ''}`}>
              T{nguyetHan.branchesByMonth.indexOf(branch) + 1}
            </span>
          ) : <span />}
        </div>
        {/* tiểu hạn — dãy tuổi mụ đi qua cung (khởi 1 tuổi theo tam hợp chi năm,
            nam thuận nữ nghịch), canh trái sát mép đúng lệ lá số giấy.
            Khi xem vận: tô nổi đúng số tuổi của năm — cung tiểu hạn KHÁC cung
            lưu Thái Tuế (vd sinh năm Ngọ xem năm Ngọ: tiểu hạn ở Thìn, Thái Tuế ở Ngọ) */}
        {(p.ages?.length ?? 0) > 0 && (
          <div className="th-tieuhan">
            {(p.ages ?? []).filter((a) => a <= 120).map((a) => (
              <span key={a} className={luu?.tieuhan && luu.tieuhan.age === a && luu.tieuhan.palaceIndex === p.index ? ' sel' : ''}>{a}</span>
            ))}
          </div>
        )}

      </div>
    );
  };

  const pillars = (chart.chineseDate ?? '').split(' - ');

  return (
    <div className="tamhop-chart">
      <div className="th-grid">
        {Object.keys(GRID_POS).map(renderCell)}
        {ttOverlays.map((m, i) => (
          <span key={`tt-${i}`} className="th-tt th-tt-overlay" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
            {m.label}
          </span>
        ))}
        <div className="th-center" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
          {chartLogo && <img className="th-center-logo" src={chartLogo} alt="" />}
          {(chartLogo || brandWeb) && <div className="th-center-web">{brandWeb || ' '}</div>}
          <div className="th-center-title">{(title ?? "").trim() || "LÁ SỐ TỬ VI"}</div>
          <div className="th-center-rows">
            <div><span className="dim">Dương lịch:</span> {chart.solarDate}</div>
            <div><span className="dim">{chart.lunarDate}</span></div>
            <div><span className="dim">Giờ:</span> {chart.time} <span className="dim">({chart.timeRange})</span></div>
          </div>
          {pillars.length === 4 && (
            <div className="th-pillars">
              {['Năm', 'Tháng', 'Ngày', 'Giờ'].map((label, i) => (
                <div key={label} className="th-pillar">
                  <span className="dim">{label}</span>
                  <b>{pillars[i]}</b>
                </div>
              ))}
            </div>
          )}
          <div className="th-center-rows">
            <div><span className="dim">Âm Dương:</span> {si >= 0 ? (si % 2 === 0 ? 'Dương' : 'Âm') : ''} {chart.gender === 'Nam' ? 'Nam' : 'Nữ'}</div>
            <div><span className="dim">Cục:</span> <b className="th-cuc">{chart.fiveElementsClass}</b></div>
            <div><span className="dim">Chủ Mệnh:</span> {chart.soul} · <span className="dim">Chủ Thân:</span> {chart.body}</div>
            <div><span className="dim">Cung Mệnh:</span> {chart.earthlyBranchOfSoulPalace} · <span className="dim">Cung Thân:</span> {chart.earthlyBranchOfBodyPalace}</div>
            <div><span className="dim">{chart.sign} · {chart.zodiac}</span></div>
            {luu?.yearly && (
              <div className="th-namhan"><span className="dim">Năm hạn:</span> <b>{luu.year}</b> — {luu.yearly.stem} {luu.yearly.branch}{luu.tieuhan ? ` (${luu.tieuhan.age} tuổi)` : ''}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
