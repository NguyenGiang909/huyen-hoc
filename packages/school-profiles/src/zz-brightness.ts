/**
 * Bảng độ sáng (miếu/vượng) Trung Châu phái — theo 《安星法》Vương Đình Chi, mục 22
 * "諸星廟陷總表" (tr.101-102) — đã trích trực tiếp từ PDF gốc và đối chiếu 336 ô.
 * Thang: 1=Miếu 2=Vượng 3=Bình 4=Nhàn 5=Hãm 6=Đắc(得地), 0=không ghi (sách ghi "/").
 * Sách CHỈ xếp độ sáng cho 28 sao: 14 chính diệu + 8 phụ táo (Khôi Việt Phù Bật
 * Xương Khúc Lộc Mã) + tứ sát không kiếp. Tạp diệu không hề có độ sáng trong
 * Trung Châu phái — bảng cũ gán cho ~30 tạp diệu là lấy từ nguồn ngoài, đã gỡ.
 * (Sách còn xếp độ sáng cho chính tứ hóa theo cung — đặc thù Trung Châu — chưa implement.)
 * Cột theo chi địa cung: index 0=Tý … 11=Hợi.
 */

const ZZ_ROWS: Record<number, string> = {
  // 14 chính diệu
  1: '311252112342', 2: '152213153213', 3: '552122134455', 4: '214513213213',
  5: '254131552331', 6: '321425311325', 7: '111313213512', 8: '114545533221',
  9: '213615213315', 10: '221133251122', 11: '111523241543', 12: '121125125625',
  13: '211523221413', 14: '125224115523',
  // phụ diệu + táo diệu (Khôi Việt Phù Bật Xương Khúc Lộc Mã)
  19: '220100100002', 20: '002002021100', 17: '211513213514', 18: '112513214513',
  15: '215321532152', 16: '113211523152', 21: '201201201201', 22: '002003002003',
  // tứ sát + không kiếp — hết. Sách KHÔNG xếp độ sáng cho bất kỳ tạp diệu nào
  25: '510510310510', 26: '015015015015', 23: '321342145513', 24: '551122122511',
  27: '355351131155', 28: '553354131332',
};

/** Độ sáng của chính tứ hóa theo cung — đặc thù Trung Châu, sách tr.102.
 *  Hóa có thế mạnh/yếu riêng theo chi cung, độc lập với độ sáng sao chủ. */
const ZZ_HUA_ROWS: Record<string, string> = {
  'Lộc':   '313516311311', // Tỵ = Đắc(6)
  'Quyền': '412233122312',
  'Khoa':  '222114121322',
  'Kỵ':    '215245525555',
};

/** Độ sáng ZZ của hóa (Lộc/Quyền/Khoa/Kỵ) tại cung chi. '' nếu không xếp. */
export function zzHuaBrightness(huaKind: string, viBranch: string): string {
  const row = ZZ_HUA_ROWS[huaKind];
  if (!row) return '';
  const bi = BRANCH_VI.indexOf(viBranch);
  if (bi < 0) return '';
  return ZZ_LABEL[Number(row[bi])] ?? '';
}

/** Tên sao vi-VN của iztro → ID sao trong bảng (theo SCHOOL_STAR_ID_TO_NAME + alias Tuần Không→78). */
const NAME_TO_ID: Record<string, number> = {
  'Tử Vi': 1, 'Thiên Cơ': 2, 'Thái Dương': 3, 'Vũ Khúc': 4, 'Thiên Đồng': 5,
  'Liêm Trinh': 6, 'Thiên Phủ': 7, 'Thái Âm': 8, 'Tham Lang': 9, 'Cự Môn': 10,
  'Thiên Tướng': 11, 'Thiên Lương': 12, 'Thất Sát': 13, 'Phá Quân': 14,
  'Văn Xương': 15, 'Văn Khúc': 16, 'Tả Phù': 17, 'Hữu Bật': 18,
  'Thiên Khôi': 19, 'Thiên Việt': 20, 'Lộc Tồn': 21, 'Thiên Mã': 22,
  'Hỏa Tinh': 23, 'Linh Tinh': 24, 'Kình Dương': 25, 'Đà La': 26,
  'Địa Không': 27, 'Địa Kiếp': 28,
};

const ZZ_LABEL = ['', 'Miếu', 'Vượng', 'Bình', 'Nhàn', 'Hãm', 'Đắc'];
const BRANCH_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

/**
 * Độ sáng ZZ của một sao tại cung chi (vi-VN). Trả '' nếu bảng không ghi (không hiển thị),
 * null nếu sao không có trong bảng (giữ nguyên brightness gốc).
 */
export function zzBrightness(viStarName: string, viBranch: string): string | null {
  const id = NAME_TO_ID[viStarName];
  if (!id) return null;
  const bi = BRANCH_VI.indexOf(viBranch);
  if (bi < 0) return null;
  const v = Number(ZZ_ROWS[id]?.[bi] ?? 0);
  return ZZ_LABEL[v] ?? '';
}
