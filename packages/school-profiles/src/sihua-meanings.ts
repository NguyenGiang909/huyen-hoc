/**
 * SIHUA_MEANINGS — ý nghĩa luận của từng cặp (sao × hóa) xuất hiện trong SIHUA_TABLE.
 *
 * TỰ SOẠN ngắn gọn theo truyền thống đấu số công khai (cùng cách star-xing.ts),
 * không sao chép sách có bản quyền. Trục triết lý theo Lương phái:
 *   祿是因 — lộc là nhân/duyên, nơi khí hội;  忌是果 — kỵ là quả/chấp, nơi khí quy.
 *
 * Coverage: mọi cặp (starKey, mutagen) trong SIHUA_TABLE — verify.mts kiểm 100%.
 */

import { SIHUA_TABLE, type StemKey } from './sihua-tables.ts';
import { MUTAGEN_ORDER, type MutagenKind } from './luong-phai.ts';

/** Ý nghĩa tổng quát của 4 hóa — theo cách dùng Lương phái. */
export const HOA_GENERAL: Record<MutagenKind, string> = {
  lu: 'Hóa Lộc — nhân duyên, thuận lợi, khí hội: tài/tình/cơ hội đến theo bản tính sao; là "nhân" của chuỗi chuyển kỵ',
  quan: 'Hóa Quyền — nắm giữ, cường hóa, chủ động: sao bị đẩy lên mặt thống lĩnh/cạnh tranh, muốn khống chế',
  ke: 'Hóa Khoa — danh tiếng, văn nhã, quý nhân phù trợ: nhu hòa, có tiếng tăm, gặp khó được che chở',
  ji: 'Hóa Kỵ — chấp trước, vướng bận, khuyết thiếu: nơi tâm ý dồn nén thành lo/nợ; là "quả" và là phương tiện chuyển vận của chuỗi',
};

type HoaMap = Partial<Record<MutagenKind, string>>;

/** key = starKey iztro; chỉ ghi hóa mà sao đó thực nhận trong SIHUA_TABLE. */
export const SIHUA_MEANINGS: Record<string, HoaMap> = {
  // ── Tử Vi hệ ──
  ziweiMaj: {
    quan: 'đế tinh nắm quyền — quyết đoán, lãnh đạo thực sự, muốn người khác phục tùng; dễ cứng nhắc độc đoán nếu thiếu phụ tinh',
    ke: 'đế tinh hóa khoa — quý nhân có tiếng, được kính nể nhờ phẩm chất; danh vọng đi kèm vị thế',
  },
  tianjiMaj: {
    lu: 'trí mưu hóa lộc — linh hoạt sinh lợi, nhiều cơ hội nhờ tính toán; hợp nghề tư vấn, môi giới, thay đổi linh tinh mà vẫn thuận',
    quan: 'trí mưu nắm quyền — kế hoạch thành quyền hành, chủ động thay đổi sắp xếp; hay tranh luận, khôn khéo thành thủ đoạn',
    ke: 'trí mưu hóa khoa — tiếng khôn ngoan lan xa, văn trí được nhìn nhận; học hành nghiên cứu thuận',
    ji: 'trí mưu hóa kỵ — tính toán vướng tâm, lo nghĩ vòng vo, thay đổi bất ổn; khẩu thiệt/động cơ bị nghi; chấp vào chữ "khôn"',
  },
  taiyangMaj: {
    lu: 'nhật tinh hóa lộc — phát tán quang minh, phóng khoáng được hưởng; nam duyên tốt, công danh thuận theo hướng phục vụ cộng đồng',
    quan: 'nhật tinh nắm quyền — quyền uy lộ ra ngoài, chủ động nắm công việc; nam giới trong nhà có thực quyền',
    ji: 'nhật tinh hóa kỵ — quang minh bị che, bốc phát thành hao tán; lo cho nam duyên (phụ/phu/tử), mắt/tâm dễ tổn; mất mặt vì danh',
  },
  wuquMaj: {
    lu: 'tài tinh hóa lộc — tài khí thực chất, tiền vào qua quyết đoán; kinh doanh tài chính thuận, cương nghị sinh lợi',
    quan: 'tài tinh nắm quyền — quyền quyết tiền bạc, cương cường độc lập; cạnh tranh tài chính thắng, nhưng dễ áp đảo người',
    ke: 'tài tinh hóa khoa — danh tiếng trong nghề tài chính/kỹ thuật; tiền đến êm nhờ uy tín',
    ji: 'tài tinh hóa kỵ — chấp vào tiền, hao tán vì quyết đoán sai; cương quá thành gãy, tình cảm bị nghịch cốt làm tổn thương',
  },
  tiantongMaj: {
    lu: 'phúc tinh hóa lộc — hưởng thụ an nhàn, phúc khí tự nhiên đến; tình cảm êm, hợp nghề dịch vụ/chăm sóc',
    quan: 'phúc tinh nắm quyền — từ hòa dung thành chủ động, hưởng thụ có kế hoạch; tình cảm muốn nắm giữ đối phương',
    ji: 'phúc tinh hóa kỵ — phúc bị tổn, tình cảm non nớt dễ tổn thương; buồn vì không được yêu thương, ốm vì tâm sự',
  },
  lianzhenMaj: {
    lu: 'lộc vào sao tình cảm diệu — đào hoa thịnh, mị lực sinh lợi; quan lộc thuận nhờ quan hệ, tình nhiều mà hỗn loạn theo',
    ji: 'kỵ vào tù tinh tình cảm — tình nợ khó trả, đào hoa thành tai họa; huyết quang/thị phi quanh chuyện tình, chấp tình nhất trong 14 chính tinh',
  },
  // ── Thiên Phủ hệ ──
  taiyinMaj: {
    lu: 'âm tinh hóa lộc — tài êm tích trữ bền, điền trạch hưng; nữ duyên tốt, được mẹ/vợ/con gái phù trợ',
    quan: 'âm tinh nắm quyền — nữ giới cầm quyền trong nhà/tài chính; quản lý điền trạch/tài sản quyết đoán',
    ke: 'âm tinh hóa khoa — nhu nhã có tiếng, vẻ đẹp trí tuệ; nữ quý nhân che chở',
    ji: 'âm tinh hóa kỵ — khuyết về nữ duyên (mẫu/thê/nữ), tài êm bị rò; tâm tư u uất, lo cho nhà cửa/điền trạch',
  },
  tanlangMaj: {
    lu: 'dục vọng được đáp ứng — đào hoa + tài nghệ sinh lợi, xã giao rộng; đa tài đa tình dễ thành đa tâm, tốt xấu tùy cung',
    quan: 'dục vọng nắm quyền — tham vọng thành hành động, chủ động tranh đoạt; đào hoa có tính chiếm hữu',
    ji: 'dục vọng hóa kỵ — chấp vào sắc/dục/tài, đào hoa bại; hỏng việc vì ham, thị phi vì tình; đây là kỵ nặng nhất về mặt "lòng người"',
  },
  jumenMaj: {
    lu: 'khẩu thiệt sinh lợi — nói năng/phân tích/nghiên cứu đem lại thu nhập; hợp nghề luật, giảng dạy, tư vấn',
    quan: 'á tinh nắm quyền — lời nói thành quyền lực, tranh luận thắng thế; khả năng thuyết phục cực mạnh, dễ át người',
    ji: 'ám tinh hóa kỵ — thị phi khẩu thiệt lớn nhất trong các kỵ; nghi ngờ gặm nhấm, lời nói gây họa, chấp vào "cái bóng"',
  },
  tianliangMaj: {
    lu: 'ấm tinh hóa lộc — phúc che chở tự nhiên, được bề trên/tiền bối nâng đỡ; hợp nghề y, bảo hiểm, cố vấn — nghề "che chở" sinh lợi',
    quan: 'ấm tinh nắm quyền — quyền uy theo kiểu trưởng giả, được tôn nể nhờ tuổi tác/kinh nghiệm; thích bao bọc quyết thay người khác',
    ke: 'ấm tinh hóa khoa — danh tiếng nhân đức, được nhớ ơn; tiếng thơm lâu bền hơn lợi trước mắt',
  },
  qishaMaj: {},
  pojunMaj: {
    lu: 'hao tinh hóa lộc — phá rồi lập lại có lợi, biến động sinh cơ hội; hợp nghề đổi mới/đổi nghề, cũ đi mới đến',
    quan: 'hao tinh nắm quyền — phá cực mạnh, tiên phong đổi mới; quyền lực đến từ dám phá cũ, nhưng tổn hao lớn',
  },
  // ── phụ tinh ──
  wenchangMin: {
    ke: 'văn khôi chính vị — thi cử/học hành/văn thư cực thuận, danh tiếng học thức; khoa bảng thực chất',
    ji: 'văn xương hóa kỵ — vướng văn thư/hợp đồng/bằng cấp; tiếng xấu vì giấy tờ, học mà lệch đường, chữ nghĩa thành nợ',
  },
  wenquMin: {
    ke: 'văn khúc hóa khoa — tài văn nghệ/tài năng mềm được tôn vinh; danh tiếng theo nghệ thuật, diễn đạt',
    ji: 'văn khúc hóa kỵ — tình cảm/văn nghệ vướng nợ; lời ăn tiếng nói quanh co, đa tình thành đa sầu, hợp đồng miệng thất hứa',
  },
  zuofuMin: {
    ke: 'tả phù hóa khoa — quý nhân nam phù trợ có danh; được giúp đỡ một cách êm đẹp, danh tiếng nhờ thiện tâm',
  },
  youbiMin: {
    ke: 'hữu bật hóa khoa — quý nhân nữ phù trợ có danh; ngoại giao êm, được nâng đỡ qua quan hệ mềm',
  },
};

export interface SihuaEntry {
  stem?: StemKey;
  starKey: string;
  hoa: MutagenKind;
  meaning: string | null;
}

/** Tra theo can: 4 hóa của can đó, kèm nghĩa. table mặc định phổ thông — truyền SIHUA_TABLE_ZZ cho Trung Châu. */
export function sihuaOfStem(stem: StemKey, table: Record<StemKey, import('./sihua-tables.ts').SihuaRow> = SIHUA_TABLE): SihuaEntry[] {
  const row = table[stem];
  return MUTAGEN_ORDER.map((hoa, i) => {
    const starKey = row[i];
    return { starKey, hoa, meaning: SIHUA_MEANINGS[starKey]?.[hoa] ?? null };
  });
}

/** Tra theo sao: hóa nào/can nào tác động sao đó, kèm nghĩa. */
export function sihuaOfStar(starKey: string, table: Record<StemKey, import('./sihua-tables.ts').SihuaRow> = SIHUA_TABLE): SihuaEntry[] {
  const out: SihuaEntry[] = [];
  for (const [stem, row] of Object.entries(table) as [StemKey, (typeof SIHUA_TABLE)[StemKey]][]) {
    for (let i = 0; i < 4; i++) {
      if (row[i] === starKey) {
        const hoa = MUTAGEN_ORDER[i];
        out.push({ stem, starKey, hoa, meaning: SIHUA_MEANINGS[starKey]?.[hoa] ?? null });
      }
    }
  }
  return out;
}

/** Cặp (starKey, hoa) nào trong bảng mà thiếu nghĩa — verify dùng, kỳ vọng rỗng. */
export function missingMeanings(): Array<{ starKey: string; hoa: MutagenKind; stem: StemKey }> {
  const out: Array<{ starKey: string; hoa: MutagenKind; stem: StemKey }> = [];
  for (const [stem, row] of Object.entries(SIHUA_TABLE) as [StemKey, (typeof SIHUA_TABLE)[StemKey]][]) {
    for (let i = 0; i < 4; i++) {
      const hoa = MUTAGEN_ORDER[i];
      if (!SIHUA_MEANINGS[row[i]]?.[hoa]) out.push({ starKey: row[i], hoa, stem });
    }
  }
  return out;
}
