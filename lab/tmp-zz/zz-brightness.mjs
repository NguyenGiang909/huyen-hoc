/**
 * Bảng độ sáng (miếu/vượng) Trung Châu phái — 5 thang: 1=Miếu 2=Vượng 3=Bình 4=Nhàn 5=Hãm, 0=không ghi.
 * Nguồn: ziwei-doushu school-tables.generated.ts SB_ZZ (85星×12宫, đã đối chiếu kim chuẩn bàn).
 * Cột theo chi địa cung: index 0=Tý … 11=Hợi.
 */
const ZZ_ROWS = {
    1: '311252112342', 2: '152213153213', 3: '552122134455', 4: '214513213213',
    5: '254131552331', 6: '321425311325', 7: '111313213512', 8: '114545533221',
    9: '213415213315', 10: '221133251122', 11: '111523241543', 12: '121125125425',
    13: '211523221413', 14: '125224115523', 15: '215321532152', 16: '113211523152',
    17: '211513213514', 18: '112513214513', 19: '220100100002', 20: '002002021100',
    21: '201201201201', 22: '002003002003', 23: '321342145513', 24: '551122122511',
    25: '510510310510', 26: '015015015015', 27: '355351131155', 28: '553354131332',
    29: '302302301101', 30: '003222110332', 31: '351135355115', 32: '511321231131',
    33: '313513212123', 34: '231251231251', 37: '535311152253', 38: '532153325115',
    39: '313134531433', 40: '251251152152', 41: '512152351253', 42: '123223125123',
    43: '312513322312', 45: '113312213413', 48: '003005003005', 51: '152112251251',
    52: '313113123514', 53: '050005000300', 55: '050010050030', 56: '131112134213',
    57: '030050040050', 58: '131251354112', 60: '233115413152', 62: '235435235435',
    64: '553353333552', 65: '533533553332', 77: '545351111100', 78: '535351151153',
    79: '131112134213', 82: '500300500300',
};
/** Tên sao vi-VN của iztro → ID sao trong bảng (theo SCHOOL_STAR_ID_TO_NAME + alias Tuần Không→78). */
const NAME_TO_ID = {
    'Tử Vi': 1, 'Thiên Cơ': 2, 'Thái Dương': 3, 'Vũ Khúc': 4, 'Thiên Đồng': 5,
    'Liêm Trinh': 6, 'Thiên Phủ': 7, 'Thái Âm': 8, 'Tham Lang': 9, 'Cự Môn': 10,
    'Thiên Tướng': 11, 'Thiên Lương': 12, 'Thất Sát': 13, 'Phá Quân': 14,
    'Văn Xương': 15, 'Văn Khúc': 16, 'Tả Phù': 17, 'Hữu Bật': 18,
    'Thiên Khôi': 19, 'Thiên Việt': 20, 'Lộc Tồn': 21, 'Thiên Mã': 22,
    'Hỏa Tinh': 23, 'Linh Tinh': 24, 'Kình Dương': 25, 'Đà La': 26,
    'Địa Không': 27, 'Địa Kiếp': 28, 'Thiên Phúc': 29, 'Thiên Quan': 30,
    'Thiên Hình': 31, 'Bát Tọa': 32, 'Tam Thai': 33, 'Thiên Tài': 34,
    'Thiên Không': 37, 'Thiên Diêu': 38, 'Thiên Khốc': 39, 'Thiên Hỷ': 40,
    'Thiên Hư': 41, 'Thiên Quý': 42, 'Thiên Thọ': 43, 'Thiên Đức': 45,
    'Cô Thần': 48, 'Hồng Loan': 51, 'Ân Quang': 52, 'Phá Toái': 53,
    'Hoa Cái': 55, 'Giải Thần': 56, 'Quả Tú': 57, 'Phụng Các': 58,
    'Long Trì': 60, 'Đại Hao': 62, 'Thiên Sứ': 64, 'Thiên Thương': 65,
    'Triệt Không': 77, 'Tuần Không': 78, 'Niên Giải': 79, 'Hàm Trì': 82,
};
const ZZ_LABEL = ['', 'Miếu', 'Vượng', 'Bình', 'Nhàn', 'Hãm'];
const BRANCH_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
/**
 * Độ sáng ZZ của một sao tại cung chi (vi-VN). Trả '' nếu bảng không ghi (không hiển thị),
 * null nếu sao không có trong bảng (giữ nguyên brightness gốc).
 */
export function zzBrightness(viStarName, viBranch) {
    const id = NAME_TO_ID[viStarName];
    if (!id)
        return null;
    const bi = BRANCH_VI.indexOf(viBranch);
    if (bi < 0)
        return null;
    const v = Number(ZZ_ROWS[id]?.[bi] ?? 0);
    return ZZ_LABEL[v] ?? '';
}
