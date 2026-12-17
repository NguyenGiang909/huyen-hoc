/** Hằng số + helper dùng chung cho khung quẻ nạp giáp (Lục Hào + Mai Hoa).
 *  Tách từ LiuyaoTab — bảng nạp giáp, lục thân, quẻ đề, lục xung/hợp… */
import { TRIGRAM_NA_JIA } from 'taibu-core/liuyao';

export const CAN_WX: Record<string, string> = {
  甲: 'moc', 乙: 'moc', 丙: 'hoa', 丁: 'hoa', 戊: 'tho',
  己: 'tho', 庚: 'kim', 辛: 'kim', 壬: 'thuy', 癸: 'thuy',
};
export const CHI_WX: Record<string, string> = {
  子: 'thuy', 丑: 'tho', 寅: 'moc', 卯: 'moc', 辰: 'tho', 巳: 'hoa',
  午: 'hoa', 未: 'tho', 申: 'kim', 酉: 'kim', 戌: 'tho', 亥: 'thuy',
};
export const WX_VI: Record<string, string> = { 金: 'kim', 木: 'moc', 水: 'thuy', 火: 'hoa', 土: 'tho' };
export const LIU_SHEN_VI: Record<string, string> = {
  青龙: 'Thanh Long', 朱雀: 'Chu Tước', 勾陈: 'Câu Trần',
  螣蛇: 'Đằng Xà', 腾蛇: 'Đằng Xà', 白虎: 'Bạch Hổ', 玄武: 'Huyền Vũ',
};

export const TRI_BY_CODE: Record<string, string> = {
  '111': '乾', '110': '兑', '101': '离', '100': '震',
  '011': '巽', '010': '坎', '001': '艮', '000': '坤',
};
export const NA_STEM: Record<string, [string, string]> = {
  乾: ['甲', '壬'], 坤: ['乙', '癸'], 震: ['庚', '庚'], 巽: ['辛', '辛'],
  坎: ['戊', '戊'], 离: ['己', '己'], 艮: ['丙', '丙'], 兑: ['丁', '丁'],
};
export const BRANCH_EL: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};
export const SHENG: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
export const KE: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
export const LOC_OF: Record<string, string> = {
  甲: '寅', 乙: '卯', 丙: '巳', 戊: '巳', 丁: '午',
  己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子',
};
export const QUI_OF: Record<string, string> = {
  甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申',
  丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '巳卯', 癸: '巳卯',
};
/** Thứ tự quẻ trong bát cung: 0=bát thuần … 6=du hồn, 7=quy hồn. */
export const PALACE_ORDER_VI = ['BÁT THUẦN', 'NHẤT THẾ', 'NHỊ THẾ', 'TAM THẾ', 'TỨ THẾ', 'NGŨ THẾ', 'DU HỒN', 'QUY HỒN'];
export const MA_DAO: Record<string, { ma: string; dao: string }> = {
  申: { ma: '寅', dao: '酉' }, 子: { ma: '寅', dao: '酉' }, 辰: { ma: '寅', dao: '酉' },
  寅: { ma: '申', dao: '卯' }, 午: { ma: '申', dao: '卯' }, 戌: { ma: '申', dao: '卯' },
  巳: { ma: '亥', dao: '午' }, 酉: { ma: '亥', dao: '午' }, 丑: { ma: '亥', dao: '午' },
  亥: { ma: '巳', dao: '子' }, 卯: { ma: '巳', dao: '子' }, 未: { ma: '巳', dao: '子' },
};

/** Quẻ đề (tượng quẻ) 64 quẻ theo code 6 hào (hào 1→6) — bảng tượng quẻ bốc dịch truyền thống VN. */
export const GUA_DE: Record<string, string> = {
  '111111': 'Khốn Long Đắc Thủy', '000000': 'Ngạ Hổ Đắc Thực', '100010': 'Loạn Ti Vô Đầu',
  '010001': 'Tiểu Quỷ Thâu Tiền', '111010': 'Minh Châu Xuất Thổ', '010111': 'Nhị Nhân Tranh Lộ',
  '010000': 'Mã Đáo Thành Công', '000010': 'Thuận Phong Hành Thuyền', '111011': 'Mật Vân Bất Vũ',
  '110111': 'Phụng Minh Kỳ Sơn', '111000': 'Hỉ Báo Tam Nguyên', '000111': 'Hổ Lạc Hãm Khanh',
  '101111': 'Tiên Nhân Chỉ Lộ', '111101': 'Trảm Thọ Mô Tước', '001000': 'Nhị Nhân Phân Kim',
  '000100': 'Thanh Long Đắc Vị', '100110': 'Bộ Bộ Đăng Cao', '011001': 'Thôi Ma Phấn Đạo',
  '110000': 'Phát Chánh Thi Nhân', '000011': 'Hạn Bồng Phùng Hà', '100101': 'Cơ Nhân Ngộ Thực',
  '101001': 'Hỉ Khí Doanh Môn', '000001': 'Ưng Thước Đồng Lâm', '100000': 'Phu Thê Phản Mục',
  '100111': 'Điểu Bị Lao Lung', '111001': 'Trận Thế Đắc Khai', '100001': 'Vị Thủy Phỏng Hiền',
  '011110': 'Dạ Mộng Kim Ngân', '010010': 'Thủy Để Lao Nguyệt', '101101': 'Thiên Quan Tứ Phúc',
  '001110': 'Manh Nha Xuất Thổ', '011100': 'Ngư Lai Tràng Võng', '001111': 'Nùng Vân Tế Nhật',
  '111100': 'Công Sư Đắc Mộc', '000101': 'Sử Địa Đắc Kim', '101000': 'Quá Giang Chiết Kiều',
  '101011': 'Cảnh Lý Quan Hoa', '110101': 'Phản Mại Trư Dương', '001010': 'Vũ Tuyết Tải Đồ',
  '010100': 'Ngũ Quan Thoát Nạn', '110001': 'Thôi Xa Phí Lực', '100011': 'Khô Mộc Khai Hoa',
  '111110': 'Du Phong Thoát Võng', '011111': 'Tha Hương Ngộ Hữu', '000110': 'Lý Ngư Hóa Long',
  '011000': 'Chỉ Nhật Cao Thăng', '010110': 'Thoát Lãng Trừu Đê', '011010': 'Khô Tỉnh Sanh Tuyền',
  '101110': 'Hạn Miêu Đắc Vũ', '011101': 'Ngư Nhân Đắc Lợi', '100100': 'Kim Chung Dạ Tràng',
  '001001': 'Nhân Đoản Táo Cao', '001011': 'Tuấn Mã Xuất Lung', '110100': 'Duyên Mộc Cầu Ngư',
  '101100': 'Cổ Kính Trùng Minh', '001101': 'Túc Điểu Phấn Sào', '011011': 'Châu Đắc Thuận Phong',
  '110110': 'Chẩn Thủy Hòa Nê', '010011': 'Cách Hà Vọng Kim', '110010': 'Trảm Tướng Phong Thần',
  '110011': 'Hành Tẩu Bạc Băng', '001100': 'Cấp Quá Độc Kiều', '101010': 'Kim Bảng Đề Danh',
  '010101': 'Tiểu Nhân Hãm Hại',
};

/** Lục xung (bát thuần + Vô Vọng, Đại Tráng) và lục hợp quái theo code. */
export const LIU_CHONG = new Set(['111111', '000000', '010010', '101101', '100100', '001001', '011011', '110110', '100111', '111100']);
export const LIU_HE = new Set(['000111', '111000', '010110', '110010', '001101', '101001', '000100', '100000']);

export const JIEQI_VI: Record<string, string> = {
  立春: 'Lập Xuân', 雨水: 'Vũ Thủy', 驚蟄: 'Kinh Trập', 惊蛰: 'Kinh Trập',
  春分: 'Xuân Phân', 清明: 'Thanh Minh', 穀雨: 'Cốc Vũ', 谷雨: 'Cốc Vũ',
  立夏: 'Lập Hạ', 小滿: 'Tiểu Mãn', 小满: 'Tiểu Mãn', 芒種: 'Mang Chủng', 芒种: 'Mang Chủng',
  夏至: 'Hạ Chí', 小暑: 'Tiểu Thử', 大暑: 'Đại Thử', 立秋: 'Lập Thu',
  處暑: 'Xử Thử', 处暑: 'Xử Thử', 白露: 'Bạch Lộ', 秋分: 'Thu Phân',
  寒露: 'Hàn Lộ', 霜降: 'Sương Giáng', 立冬: 'Lập Đông', 小雪: 'Tiểu Tuyết',
  大雪: 'Đại Tuyết', 冬至: 'Đông Chí', 小寒: 'Tiểu Hàn', 大寒: 'Đại Hàn',
};

export interface LyLine { pos: number; stem: string; branch: string; el: string; lq: string; yang: boolean; changing: boolean }

/** 6 hào của một quẻ (theo code 6 bit dưới→trên) + nạp giáp + lục thân theo cung gốc. */
export function linesOf(hexCode: string, palEl: string, changing: Set<number>): LyLine[] {
  return [1, 2, 3, 4, 5, 6].map((pos) => {
    const triCode = pos <= 3 ? hexCode.slice(0, 3) : hexCode.slice(3);
    const tri = TRI_BY_CODE[triCode];
    const branch = TRIGRAM_NA_JIA[tri][pos <= 3 ? 'lower' : 'upper'][pos <= 3 ? pos - 1 : pos - 4];
    const stem = NA_STEM[tri][pos <= 3 ? 0 : 1];
    const el = BRANCH_EL[branch];
    const lq = el === palEl ? '兄弟'
      : SHENG[el] === palEl ? '父母'
      : SHENG[palEl] === el ? '子孙'
      : KE[el] === palEl ? '官鬼' : '妻财';
    return { pos, stem, branch, el, lq, yang: hexCode[pos - 1] === '1', changing: changing.has(pos) };
  });
}

/** Code hỗ quái từ code bản quẻ: hạ hỗ = hào 2-3-4, thượng hỗ = hào 3-4-5. */
/** Code quẻ bát thuần của một cung (ví dụ cung Càn → 111111). Dùng để tra can của phục thần. */
export function pureHexCodeOfGong(gong: string): string {
  const triCode = Object.entries(TRI_BY_CODE).find(([, tri]) => tri === gong)?.[0];
  return triCode ? triCode + triCode : '';
}

export function nuclearCodeOf(code: string): string {
  // bit i = hào i+1; hỗ hạ: hào 2,3,4 (bit 1,2,3); hỗ thượng: hào 3,4,5 (bit 2,3,4)
  // ghép dưới→trên: hạ hỗ rồi thượng hỗ
  return code[1] + code[2] + code[3] + code[2] + code[3] + code[4];
}
