/**
 * Bảng độ sáng Nam phái Việt Nam — 5 thang: Miếu/Vượng/Đắc/Bình/Hãm (không có
 * Lợi/Bất/Nhàn như hệ Toàn thư TQ). Nguồn: ma trận dacTinhSao của lasotuvi
 * (doanguyen) — đã đối chiếu khớp 100% 13/14 chính tinh với bảng phổ biến trong
 * sách Thái Thứ Lang 《Tử Vi Đẩu Số Tân Biên》 (trang aihuyenhoc.com trích lại);
 * hàng Thiên Phủ lasotuvi thiếu, lấy từ TuViMCP — cũng khớp bảng Thái Thứ Lang.
 * (TuViMCP có vài ô sửa khác lasotuvi — đối chiếu sách thì lasotuvi đúng, bỏ qua
 * các sửa đổi đó; riêng Thiên Phủ thì chỉ TuViMCP có và khớp sách.)
 * Cột theo chi địa cung: index 0=Tý … 11=Hợi. '.' = không xếp.
 */

// Ma trận gốc giữ nguyên chữ cái VN — build bằng mảng cho khỏi lỗi encoding
const ROWS_RAW: Record<string, (string | null)[]> = {
  'Tử Vi':      ['B','Đ','M','B','V','M','M','Đ','M','B','V','B'],
  'Liêm Trinh': ['V','Đ','V','H','M','H','V','Đ','V','H','M','H'],
  'Thiên Đồng': ['V','H','M','Đ','H','Đ','H','H','M','H','H','Đ'],
  'Vũ Khúc':    ['V','M','V','Đ','M','H','V','M','V','Đ','M','H'],
  'Thái Dương': ['H','Đ','V','V','V','M','M','Đ','H','H','H','H'],
  'Thiên Cơ':   ['Đ','Đ','H','M','M','V','Đ','Đ','V','M','M','H'],
  'Thiên Phủ':  ['M','B','M','B','V','Đ','M','Đ','M','B','V','Đ'],
  'Thái Âm':    ['V','Đ','H','H','H','H','H','Đ','V','M','M','M'],
  'Tham Lang':  ['H','M','Đ','H','V','H','H','M','Đ','H','V','H'],
  'Cự Môn':     ['V','H','V','M','H','H','V','H','Đ','M','H','Đ'],
  'Thiên Tướng':['V','Đ','M','H','V','Đ','V','Đ','M','H','V','Đ'],
  'Thiên Lương':['V','Đ','V','V','M','H','M','Đ','V','H','M','H'],
  'Thất Sát':   ['M','Đ','M','H','H','V','M','Đ','M','H','H','V'],
  'Phá Quân':   ['M','V','H','H','Đ','H','M','V','H','H','Đ','H'],
  // tứ sát — Kình/Đà đắc địa tại tứ mộ (Sửu Thìn Mùi Tuất): "dương đà nhập khố"
  'Đà La':      ['H','Đ','H','H','Đ','H','H','Đ','H','H','Đ','H'],
  'Kình Dương': ['H','Đ','H','H','Đ','H','H','Đ','H','H','Đ','H'],
  'Linh Tinh':  ['H','H','Đ','Đ','Đ','Đ','Đ','H','H','H','H','H'],
  'Hỏa Tinh':   ['H','H','Đ','Đ','Đ','Đ','Đ','H','H','H','H','H'],
  'Văn Xương':  ['H','Đ','H','Đ','H','Đ','H','Đ','H','H','Đ','Đ'],
  'Văn Khúc':   ['H','Đ','H','Đ','H','Đ','H','Đ','H','H','Đ','Đ'],
  'Địa Không':  ['H','H','Đ','H','H','Đ','H','H','Đ','H','H','Đ'],
  'Địa Kiếp':   ['H','H','Đ','H','H','Đ','H','H','Đ','H','H','Đ'],
  // tạp diệu — chỉ xếp Đắc tại một số cung, còn lại không xếp
  'Thiên Mã':   [null,null,'Đ',null,null,'Đ',null,null,null,null,null,null],
  'Thiên Khốc': ['Đ','Đ',null,'Đ',null,null,'Đ','Đ',null,'Đ',null,null],
  'Thiên Hư':   ['Đ','Đ',null,'Đ',null,null,'Đ','Đ',null,'Đ',null,null],
  'Thiên Hình': [null,null,'Đ','Đ',null,null,null,null,'Đ','Đ',null,null],
  'Thiên Diêu': [null,null,'Đ','Đ',null,null,null,null,null,'Đ','Đ',null],
};

/** Hóa Kỵ đắc địa tại tứ khố (Sửu/Thìn/Mùi/Tuất) — nhập khố thì kỵ không còn hại.
 *  Lộc/Quyền/Khoa: Nam phái không xếp độ sáng. */
const VN_KY_DAC = new Set(['Sửu', 'Thìn', 'Mùi', 'Tuất']);

const BRANCH_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const VN_LABEL: Record<string, string> = { M: 'Miếu', V: 'Vượng', 'Đ': 'Đắc', B: 'Bình', H: 'Hãm' };

/** Độ sáng Nam phái của sao tại cung chi.
 *  Trả '' nếu sao có trong bảng nhưng cung không xếp; null nếu sao không có trong bảng. */
export function vnBrightness(viStarName: string, viBranch: string): string | null {
  const row = ROWS_RAW[viStarName];
  if (!row) return null;
  const bi = BRANCH_VI.indexOf(viBranch);
  if (bi < 0) return null;
  const v = row[bi];
  return v ? VN_LABEL[v] : '';
}

/** Độ sáng Nam phái của tứ hóa — chỉ Hóa Kỵ có Đắc tại tứ khố, còn lại không xếp. */
export function vnHuaBrightness(huaKind: string, viBranch: string): string {
  if (huaKind === 'Kỵ' && VN_KY_DAC.has(viBranch)) return 'Đắc';
  return '';
}
