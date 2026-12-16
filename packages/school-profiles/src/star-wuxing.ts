/**
 * Ngũ hành sao tử vi — bảng chuẩn theo《紫微斗數全書》卷二
 * 〈論諸星分屬南北斗化吉凶並分屬五行第五十九〉+ 卷一〈諸星問答論〉,
 * đối chiếu ziweicn.com phụ tinh + superfate bảng âm dương.
 *
 * Sao lưỡng hành: `primary` = hành khí/chủ thể dùng để tô màu chính,
 * `secondary` = hành kiêm (ví dụ Tham Lang 氣屬木體屬水 → mộc chính, thủy phụ).
 * Biến thể theo phái ghi ở `altNote` — KHÔNG trộn vào bảng chính.
 *
 * Phát hiện lệch của iztro core (data/stars.js): taiyang/qisha/wenchang…
 * để trống; jumenMaj ghi 土 — toàn thư cả hai chỗ đều ghi 巨門屬水(、金),
 * bảng này theo toàn thư; trường hợp thổ (己土+癸水+辛金) là truyền thống
 * Đài Loan khác — xem altNote.
 */

export type WuXing = 'moc' | 'hoa' | 'tho' | 'kim' | 'thuy';

export const WUXING_VI: Record<WuXing, string> = {
  moc: 'Mộc', hoa: 'Hỏa', tho: 'Thổ', kim: 'Kim', thuy: 'Thủy',
};

export interface StarWuXing {
  primary: WuXing;
  secondary?: WuXing;
  /** 'duong' | 'am' — khi toàn thư/bảng superfate ghi rõ */
  yinYang?: 'duong' | 'am';
  /** hóa khí trong toàn thư (帝座/善/貴/財/福/殺囚/令/富/桃花殺/暗/印/蔭/耗…) */
  hoaKhi?: string;
  /** biến thể phái / khác biệt nguồn */
  altNote?: string;
}

/** key = starKey iztro hoặc tên vi-VN hiển thị — build map ở cuối file. */
const BY_KEY: Record<string, StarWuXing> = {
  // ── 14 chính tinh (toàn thư 總表) ──
  ziweiMaj:    { primary: 'tho',  yinYang: 'am',    hoaKhi: 'Đế tọa (帝座)', altNote: 'có nguồn ghi Kỷ thổ/âm thổ, nhất trí thổ' },
  tianjiMaj:   { primary: 'moc',  yinYang: 'am',    hoaKhi: 'Thiện (善)' },
  taiyangMaj:  { primary: 'hoa',  yinYang: 'duong', hoaKhi: 'Quý (貴)', altNote: 'iztro core để trống — sai thiếu' },
  wuquMaj:     { primary: 'kim',  yinYang: 'am',    hoaKhi: 'Tài (財)' },
  tiantongMaj: { primary: 'thuy', yinYang: 'duong', hoaKhi: 'Phúc (福)', altNote: '總表 ghi 水金 (kiêm kim), 問答 ghi thuần thủy' },
  lianzhenMaj: { primary: 'hoa',  yinYang: 'am',    hoaKhi: 'Sát tù (殺囚)', altNote: 'Đài Loan: 丁火+乙木+戊土' },
  tianfuMaj:   { primary: 'tho',  yinYang: 'duong', hoaKhi: 'Lệnh tinh (令星)' },
  taiyinMaj:   { primary: 'thuy', yinYang: 'am',    hoaKhi: 'Phú (富)' },
  tanlangMaj:  { primary: 'moc',  secondary: 'thuy', yinYang: 'duong', hoaKhi: 'Đà hoa sát (桃花殺)', altNote: '希夷: 氣屬木體屬水; 問答 ghi thuần thủy — bảng chính lấy mộc làm khí' },
  jumenMaj:    { primary: 'thuy', yinYang: 'am',    hoaKhi: 'Ám (暗)', altNote: '問答 kiêm 金; Đài Loan: 己土+癸水+辛金; iztro core ghi 土 — lệch toàn thư' },
  tianxiangMaj:{ primary: 'thuy', yinYang: 'duong', hoaKhi: 'Ấn (印)' },
  tianliangMaj:{ primary: 'moc',  yinYang: 'duong', hoaKhi: 'Ấm (蔭)' },
  qishaMaj:    { primary: 'kim',  secondary: 'hoa', yinYang: 'duong', hoaKhi: 'Tướng tinh, ngộ đế vi quyền', altNote: '總表 ghi 火金; hiện đại đa số lấy dương kim làm chính' },
  pojunMaj:    { primary: 'thuy', yinYang: 'am',    hoaKhi: 'Hao (耗)' },
  // ── phụ tinh chính (toàn thư + ziweicn) ──
  wenchangMin: { primary: 'kim',  yinYang: 'duong', hoaKhi: 'Khoa giáp, văn khôi chi thủ' },
  wenquMin:    { primary: 'thuy', yinYang: 'am',    hoaKhi: 'Khoa giáp' },
  zuofuMin:    { primary: 'tho',  yinYang: 'duong', hoaKhi: 'Thiện lệnh tinh' },
  youbiMin:    { primary: 'thuy', yinYang: 'am',    hoaKhi: 'Chế lệnh tinh' },
  tiankuiMin:  { primary: 'hoa',  yinYang: 'duong', hoaKhi: 'Dương quý (thiên ất quý nhân)' },
  tianyueMin:  { primary: 'hoa',  yinYang: 'am',    hoaKhi: 'Âm quý' },
  lucunMin:    { primary: 'tho',  hoaKhi: 'Tước quý thọ tinh' },
  tianmaMin:   { primary: 'hoa',  yinYang: 'duong', hoaKhi: 'Dịch' },
  qingyangMin: { primary: 'kim',  yinYang: 'duong', hoaKhi: 'Hình' },
  tuoluoMin:   { primary: 'kim',  yinYang: 'am',    hoaKhi: 'Kỵ' },
  huoxingMin:  { primary: 'hoa',  yinYang: 'duong', hoaKhi: 'Sát' },
  lingxingMin: { primary: 'hoa',  yinYang: 'am',    hoaKhi: 'Sát' },
  dikongMin:   { primary: 'hoa',  yinYang: 'am',    hoaKhi: 'Không vong', altNote: 'thiên không/địa không đều quy hỏa theo truyền thống' },
  dijieMin:    { primary: 'hoa',  yinYang: 'duong', hoaKhi: 'Kiếp sát' },
};

/** Phụ/ád tinh khác — key là TÊN vi-VN vì iztro đặt key riêng (adjectiveStars). */
const BY_VI_NAME: Record<string, StarWuXing> = {
  'Thiên Không': { primary: 'hoa', yinYang: 'am', hoaKhi: 'Không vong' },
  'Hồng Loan':   { primary: 'thuy', yinYang: 'am', hoaKhi: 'Đà hoa' },
  'Thiên Hỷ':    { primary: 'thuy', yinYang: 'duong', hoaKhi: 'Hỷ' },
  'Thiên Diêu':  { primary: 'thuy', yinYang: 'am', hoaKhi: 'Dâm tà' },
  'Thiên Hình':  { primary: 'hoa', yinYang: 'duong', hoaKhi: 'Hình' },
  'Thiên Thương': { primary: 'tho', hoaKhi: 'Hư hao', altNote: 'theo luangiaituvi quy thổ' },
  'Thiên Sứ':    { primary: 'thuy', hoaKhi: 'Tai họa' },
  'Đài Phụ':     { primary: 'kim', yinYang: 'duong', altNote: 'theo luangiaituvi quy kim' },
  'Thai Phụ':    { primary: 'kim', yinYang: 'duong', altNote: '= 台輔, tên hiển thị mẫu luangiaituvi' },
  'Phong Cáo':   { primary: 'tho', yinYang: 'am' },
  'Thiên Quan':  { primary: 'tho' },
  'Thiên Phúc':  { primary: 'tho' },
  'Tam Thai':    { primary: 'thuy' },
  'Bát Tọa':     { primary: 'moc' },
  'Ân Quang':    { primary: 'moc' },
  'Thiên Quý':   { primary: 'tho' },
  'Long Trì':    { primary: 'thuy' },
  'Phượng Các':  { primary: 'moc' },
  'Thiên Tài':   { primary: 'moc' },
  'Thiên Thọ':   { primary: 'tho' },
  'Thiên Khốc':  { primary: 'thuy', yinYang: 'am' },
  'Thiên Hư':    { primary: 'thuy', yinYang: 'am' },
  'Cô Thần':     { primary: 'tho' },
  'Quả Tú':      { primary: 'tho' },
  'Phi Liêm':    { primary: 'hoa' },
  'Phá Toái':    { primary: 'hoa' },
  'Hoa Cái':     { primary: 'kim' },
  'Đào Hoa':     { primary: 'moc' },  // = Hàm Trì 咸池, theo phái VN hành mộc
  'Kiếp Sát':    { primary: 'hoa' },
  'Thiên Nguyệt': { primary: 'tho' },
  'Âm Sát':      { primary: 'tho', yinYang: 'am' },
  // ── vòng bác sĩ 12 (khoahoctuvi.vn / thienmenhdo, nhất trí) ──
  'Bác Sỹ':      { primary: 'thuy', hoaKhi: 'thông tuệ' },
  'Lực Sỹ':      { primary: 'hoa' },
  'Thanh Long':  { primary: 'thuy', hoaKhi: 'hỷ khí', altNote: 'toàn thư quyển 2 ch.59: 青龍屬木主喜氣 — phái VN (luangiaituvi) quy thủy' },
  'Tiểu Hao':    { primary: 'hoa' },
  'Tướng Quân':  { primary: 'moc' },
  'Tấu Thư':     { primary: 'kim' },
  'Hỷ Thần':     { primary: 'hoa' },
  'Bệnh Phù':    { primary: 'tho' },
  'Đại Hao':     { primary: 'hoa' },
  'Phục Binh':   { primary: 'hoa' },
  'Quan Phủ':    { primary: 'hoa' },
  // ── vòng thái tuế 12 (iztro dùng biến thể tên: Tuế Kiện=Thái Tuế…) ──
  'Tuế Kiện':    { primary: 'hoa', altNote: '= Thái Tuế' },
  'Thái Tuế':    { primary: 'hoa' },
  'Tang Môn':    { primary: 'moc' },
  'Quan Phù':    { primary: 'hoa' },
  'Tử Phù':      { primary: 'hoa' },
  'Tuế Phá':     { primary: 'hoa' },
  'Long Đức':    { primary: 'thuy' },
  'Bạch Hổ':     { primary: 'kim' },
  'Phúc Đức':    { primary: 'tho' },
  'Điếu Khách':  { primary: 'hoa' },
  'Hối Khí':     { primary: 'thuy' },
  'Quán Tác':    { primary: 'tho', altNote: 'có nguồn quy kim' },
  'Thiên Đức':   { primary: 'hoa', yinYang: 'duong' },
  'Nguyệt Đức':  { primary: 'hoa' },
  // ── vòng tướng tinh / tướng trước 12 ──
  'Tướng Tinh':  { primary: 'moc' },
  'Phan Án':     { primary: 'kim', altNote: 'có nguồn quy thổ' },
  'Tuế Dịch':    { primary: 'hoa', altNote: 'dịch mã quy hỏa như Thiên Mã' },
  'Tức Thần':    { primary: 'thuy' },
  'Tai Sát':     { primary: 'hoa' },
  'Thiên Sát':   { primary: 'hoa' },
  'Chỉ Bối':     { primary: 'tho' },
  'Nguyệt Sát':  { primary: 'thuy' },
  'Vong Thần':   { primary: 'thuy', altNote: 'có nguồn quy hỏa' },
  // ── tạp tinh còn thiếu ──
  'Giải Thần':   { primary: 'hoa', altNote: 'có nguồn quy mộc' },
  'Niên Giải':   { primary: 'hoa' },
  'Thiên Giải':  { primary: 'hoa', altNote: 'sao riêng VN — quy hỏa theo họ Giải; thiếu nguồn chuẩn' },
  'Địa Giải':    { primary: 'tho', altNote: 'sao riêng VN — quy thổ theo nghĩa địa; thiếu nguồn chuẩn' },
  'Thiên Trù':   { primary: 'tho' },
  'Không Vong':  { primary: 'hoa', altNote: 'cùng hệ không vong quy hỏa' },
  'Triệt Lộ':    { primary: 'hoa', altNote: 'triệt lộ không vong quy hỏa' },
  'Quốc Ấn':     { primary: 'tho' },
  'Đường Phù':   { primary: 'moc', altNote: 'theo luangiaituvi; có nguồn quy kim/hỏa' },
  'Tuần Không':  { primary: 'hoa', altNote: 'cùng hệ không vong' },
  'Thiên Vu':    { primary: 'tho' },
  'Thiếu Dương': { primary: 'hoa', altNote: 'vòng thái tuế VN (= 晦气 vị trí +1)' },
  'Thiếu Âm':   { primary: 'thuy', altNote: 'vòng thái tuế VN (= 貫索 vị trí +3)' },
  'Trực Phù':   { primary: 'hoa', altNote: 'vòng thái tuế VN vị trí cuối (= 病符 gốc Hán)' },
  'Lưu Hà':     { primary: 'thuy' },
  'Đẩu Quân':   { primary: 'hoa', altNote: 'phúc tinh hành Hỏa — lasotuvi saoDauQuan "H" + tuvi-neo hanh 4' },
  'Thiên Y':    { primary: 'thuy', altNote: 'theo luangiaituvi quy thủy' },
  'LN.Văn Tinh': { primary: 'kim', altNote: 'Lưu Niên Văn Tinh — mẫu luangiaituvi màu xám' },
  'Thiên La':   { primary: 'kim', altNote: 'la võng — mẫu luangiaituvi màu xám' },
  'Địa Võng':   { primary: 'kim', altNote: 'la võng — mẫu luangiaituvi màu xám' },
  'Hỉ Thần':    { primary: 'hoa', altNote: '= 喜神, cách viết mẫu luangiaituvi' },
  'Bác Sĩ':     { primary: 'thuy', hoaKhi: 'thông tuệ', altNote: '= 博士' },
  'Lực Sĩ':     { primary: 'hoa', altNote: '= 力士' },
  // ── tứ hóa — quy ước hành cố định theo phái VN ──
  'Hóa Lộc':     { primary: 'kim' },
  'Hóa Quyền':   { primary: 'hoa' },
  'Hóa Khoa':    { primary: 'moc' },
  'Hóa Kỵ':      { primary: 'thuy' },
};

/** vi-VN display name → starKey cho 28 sao chính/phụ của iztro. */
export const VI_NAME_BY_KEY: Record<string, string> = {
  ziweiMaj: 'Tử Vi', tianjiMaj: 'Thiên Cơ', taiyangMaj: 'Thái Dương', wuquMaj: 'Vũ Khúc',
  tiantongMaj: 'Thiên Đồng', lianzhenMaj: 'Liêm Trinh', tianfuMaj: 'Thiên Phủ', taiyinMaj: 'Thái Âm',
  tanlangMaj: 'Tham Lang', jumenMaj: 'Cự Môn', tianxiangMaj: 'Thiên Tướng', tianliangMaj: 'Thiên Lương',
  qishaMaj: 'Thất Sát', pojunMaj: 'Phá Quân',
  zuofuMin: 'Tả Phù', youbiMin: 'Hữu Bật', wenchangMin: 'Văn Xương', wenquMin: 'Văn Khúc',
  lucunMin: 'Lộc Tồn', tianmaMin: 'Thiên Mã', qingyangMin: 'Kình Dương', tuoluoMin: 'Đà La',
  huoxingMin: 'Hỏa Tinh', lingxingMin: 'Linh Tinh', tiankuiMin: 'Thiên Khôi', tianyueMin: 'Thiên Việt',
  dikongMin: 'Địa Không', dijieMin: 'Địa Kiếp',
};

/** Tra ngũ hành theo starKey iztro HOẶC tên vi-VN hiển thị. */
export function starWuXingOf(keyOrViName: string): StarWuXing | null {
  if (BY_KEY[keyOrViName]) return BY_KEY[keyOrViName];
  if (BY_VI_NAME[keyOrViName]) return BY_VI_NAME[keyOrViName];
  // thử coi là tên vi của 1 key chính
  for (const [k, viName] of Object.entries(VI_NAME_BY_KEY))
    if (viName === keyOrViName && BY_KEY[k]) return BY_KEY[k];
  return null;
}

/** Toàn bộ tên vi-VN đã biết — dùng match textContent trong DOM (dài trước). */
export const KNOWN_VI_NAMES: string[] = [
  ...Object.values(VI_NAME_BY_KEY),
  ...Object.keys(BY_VI_NAME),
].sort((a, b) => b.length - a.length);
