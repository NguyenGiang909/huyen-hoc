import { HANVIET_CHARS } from './hanviet-chars';

/**
 * Glossary việt hóa — thay thuật ngữ Hán trong output các engine taibu-core
 * (lục nhâm, kỳ môn) bằng âm Hán-Việt / thuật ngữ Việt tương đương.
 *
 * vi(): replace token dài trước, ngắn sau — an toàn với tổ hợp can chi,
 * tên cách cục ghép. Token nào chưa biết sẽ giữ nguyên chữ Hán.
 */

// ─── Thiên can / địa chi ────────────────────────────────────────────────
const CAN: [string, string][] = [
  ['甲', 'Giáp'], ['乙', 'Ất'], ['丙', 'Bính'], ['丁', 'Đinh'], ['戊', 'Mậu'],
  ['己', 'Kỷ'], ['庚', 'Canh'], ['辛', 'Tân'], ['壬', 'Nhâm'], ['癸', 'Quý'],
];
const CHI: [string, string][] = [
  ['子', 'Tý'], ['丑', 'Sửu'], ['寅', 'Dần'], ['卯', 'Mão'], ['辰', 'Thìn'], ['巳', 'Tỵ'],
  ['午', 'Ngọ'], ['未', 'Mùi'], ['申', 'Thân'], ['酉', 'Dậu'], ['戌', 'Tuất'], ['亥', 'Hợi'],
];

// ─── Thuật ngữ đa âm (đặt trước đơn âm) ────────────────────────────────
const TERMS: [string, string][] = [
  // 12 thiên tướng lục nhâm
  ['天乙贵人', 'Thiên Ất Quý Nhân'], ['贵人', 'Quý Nhân'], ['螣蛇', 'Đằng Xà'], ['腾蛇', 'Đằng Xà'],
  ['朱雀', 'Chu Tước'], ['六合', 'Lục Hợp'], ['勾陈', 'Câu Trần'], ['青龙', 'Thanh Long'],
  ['天空', 'Thiên Không'], ['白虎', 'Bạch Hổ'], ['太常', 'Thái Thường'], ['玄武', 'Huyền Vũ'],
  ['太阴', 'Thái Âm'], ['天后', 'Thiên Hậu'],
  // kỳ môn cửu tinh (kèm hậu tố 星)
  ['天蓬星', 'Thiên Bồng'], ['天任星', 'Thiên Nhâm'], ['天冲星', 'Thiên Xung'], ['天辅星', 'Thiên Phụ'],
  ['天英星', 'Thiên Anh'], ['天芮星', 'Thiên Nhuế'], ['天芮禽', 'Thiên Nhuế'], ['天柱星', 'Thiên Trụ'],
  ['天心星', 'Thiên Tâm'], ['天禽星', 'Thiên Cầm'],
  ['天蓬', 'Thiên Bồng'], ['天任', 'Thiên Nhâm'], ['天冲', 'Thiên Xung'], ['天辅', 'Thiên Phụ'],
  ['天英', 'Thiên Anh'], ['天芮', 'Thiên Nhuế'], ['天柱', 'Thiên Trụ'], ['天心', 'Thiên Tâm'], ['天禽', 'Thiên Cầm'],
  // bát môn (kèm hậu tố 门/門)
  ['休门', 'Hưu Môn'], ['生门', 'Sinh Môn'], ['伤门', 'Thương Môn'], ['杜门', 'Đỗ Môn'],
  ['景门', 'Cảnh Môn'], ['死门', 'Tử Môn'], ['惊门', 'Kinh Môn'], ['开门', 'Khai Môn'],
  // thần kỳ môn (trùng tên tướng lục nhâm đã cover phần lớn)
  ['值符', 'Trực Phù'], ['九地', 'Cửu Địa'], ['九天', 'Cửu Thiên'],
  // cung quẻ
  ['坎宫', 'Khảm cung'], ['坤宫', 'Khôn cung'], ['震宫', 'Chấn cung'], ['巽宫', 'Tốn cung'],
  ['中宫', 'Trung cung'], ['乾宫', 'Càn cung'], ['兑宫', 'Đoài cung'], ['艮宫', 'Cấn cung'], ['离宫', 'Ly cung'],
  // phương hướng ghép trước
  ['东北', 'Đông Bắc'], ['东南', 'Đông Nam'], ['西北', 'Tây Bắc'], ['西南', 'Tây Nam'],
  ['東北', 'Đông Bắc'], ['東南', 'Đông Nam'], ['北方', 'phương Bắc'], ['南方', 'phương Nam'],
  ['东方', 'phương Đông'], ['西方', 'phương Tây'], ['中央', 'Trung ương'],
  // 24 tiết khí
  ['立春', 'Lập Xuân'], ['雨水', 'Vũ Thủy'], ['惊蛰', 'Kinh Trập'], ['驚蟄', 'Kinh Trập'], ['春分', 'Xuân Phân'],
  ['清明', 'Thanh Minh'], ['谷雨', 'Cốc Vũ'], ['立夏', 'Lập Hạ'], ['小满', 'Tiểu Mãn'], ['芒种', 'Mang Chủng'],
  ['夏至', 'Hạ Chí'], ['小暑', 'Tiểu Thử'], ['大暑', 'Đại Thử'], ['立秋', 'Lập Thu'], ['处暑', 'Xử Thử'],
  ['白露', 'Bạch Lộ'], ['秋分', 'Thu Phân'], ['寒露', 'Hàn Lộ'], ['霜降', 'Sương Giáng'], ['立冬', 'Lập Đông'],
  ['小雪', 'Tiểu Tuyết'], ['大雪', 'Đại Tuyết'], ['冬至', 'Đông Chí'], ['小寒', 'Tiểu Hàn'], ['大寒', 'Đại Hàn'],
  // nguyên/tuần
  ['上元', 'Thượng Nguyên'], ['中元', 'Trung Nguyên'], ['下元', 'Hạ Nguyên'],
  // pháp lục nhâm — khóa thể
  ['贼克', 'Tặc Khắc'], ['比用', 'Tỷ Dụng'], ['涉害', 'Thiệp Hại'], ['遥克', 'Dao Khắc'], ['遙克', 'Dao Khắc'],
  ['昴星', 'Mão Tinh'], ['伏吟', 'Phục Ngâm'], ['返吟', 'Phản Ngâm'], ['反吟', 'Phản Ngâm'],
  ['别责', 'Biệt Trách'], ['八专', 'Bát Chuyên'],
  ['元首', 'Nguyên Thủ'], ['重审', 'Trùng Thẩm'], ['知一', 'Tri Nhất'], ['蒿矢', 'Hao Thỉ'], ['弹射', 'Đàn Xạ'],
  ['三交', 'Tam Giao'], ['铸印', 'Chú Ấn'], ['亨通', 'Han Thông'], ['连珠', 'Liên Châu'], ['斬關', 'Trảm Quan'],
  ['斩关', 'Trảm Quan'], ['三光', 'Tam Quang'], ['玄胎', 'Huyền Thai'], ['稼穑', 'Giá Tắc'], ['从革', 'Tòng Cách'],
  ['曲直', 'Khúc Trực'], ['润下', 'Nhuận Hạ'], ['炎上', 'Viêm Thượng'], ['龙德', 'Long Đức'], ['励德', 'Lệ Đức'],
  ['龙战', 'Long Chiến'], ['游子', 'Du Tử'], ['天印', 'Thiên Ấn'], ['地网', 'Địa Võng'], ['天罗', 'Thiên La'],
  // lục thân
  ['官鬼', 'Quan Quỷ'], ['父母', 'Phụ Mẫu'], ['兄弟', 'Huynh Đệ'], ['妻财', 'Thê Tài'], ['子孙', 'Tử Tôn'],
  // trường sinh 12 (đa âm trước)
  ['长生', 'Trường Sinh'], ['長生', 'Trường Sinh'], ['沐浴', 'Mộc Dục'], ['冠带', 'Quán Đới'],
  ['临官', 'Lâm Quan'], ['帝旺', 'Đế Vượng'],
  // kiến trừ / vượng tướng — đơn âm xử lý bên dưới
  // nguyệt tướng
  ['功曹', 'Công Tào'], ['太冲', 'Thái Xung'], ['天罡', 'Thiên Cương'], ['太乙', 'Thái Ất'],
  ['胜光', 'Thắng Quang'], ['小吉', 'Tiểu Cát'], ['传送', 'Truyền Tống'], ['从魁', 'Tòng Khôi'],
  ['河魁', 'Hà Khôi'], ['登明', 'Đăng Minh'], ['神后', 'Thần Hậu'], ['大吉', 'Đại Cát'],
  // tiểu lục nhâm
  ['大安', 'Đại An'], ['留连', 'Lưu Liên'], ['留連', 'Lưu Liên'], ['速喜', 'Tốc Hỷ'],
  ['赤口', 'Xích Khẩu'], ['空亡', 'Không Vong'],
  // thần sát thông dụng
  ['太岁', 'Thái Tuế'], ['太歲', 'Thái Tuế'], ['月建', 'Nguyệt Kiến'], ['日破', 'Nhật Phá'], ['旬空', 'Tuần Không'],
  ['驿马', 'Dịch Mã'], ['驛馬', 'Dịch Mã'], ['桃花', 'Đào Hoa'], ['劫煞', 'Kiếp Sát'], ['灾煞', 'Tai Sát'],
  ['文昌', 'Văn Xương'], ['华盖', 'Hoa Cái'], ['将星', 'Tướng Tinh'], ['亡神', 'Vong Thần'], ['孤辰', 'Cô Thần'],
  ['寡宿', 'Quả Tú'], ['红鸾', 'Hồng Loan'], ['天喜', 'Thiên Hỷ'], ['天医', 'Thiên Y'], ['丧门', 'Tang Môn'],
  ['吊客', 'Điếu Khách'], ['病符', 'Bệnh Phù'], ['大耗', 'Đại Hao'], ['小耗', 'Tiểu Hao'], ['天德', 'Thiên Đức'],
  ['月德', 'Nguyệt Đức'], ['禄神', 'Lộc Thần'], ['羊刃', 'Dương Nhận'], ['金舆', 'Kim Dư'], ['国印', 'Quốc Ấn'],
  ['学堂', 'Học Đường'], ['词馆', 'Từ Quán'], ['咸池', 'Hàm Trì'], ['天赦', 'Thiên Xá'], ['天马', 'Thiên Mã'],
  ['丁马', 'Đinh Mã'], ['月将', 'Nguyệt Tướng'], ['日禄', 'Nhật Lộc'], ['日墓', 'Nhật Mộ'], ['日刑', 'Nhật Hình'],
  ['三奇', 'Tam Kỳ'], ['六仪', 'Lục Nghi'],
  // cách cục kỳ môn thông dụng
  ['飞鸟跌穴', 'Phi Điểu Điệt Huyệt'], ['青龙返首', 'Thanh Long Phản Thủ'], ['青龙返身', 'Thanh Long Phản Thân'],
  ['白虎猖狂', 'Bạch Hổ Xương Cuồng'], ['玄武天乙', 'Huyền Vũ Thiên Ất'],
  ['螣蛇夭矫', 'Đằng Xà Yểu Kiệu'], ['朱雀投江', 'Chu Tước Đầu Giang'],
  ['太白入荧', 'Thái Bạch Nhập Huỳnh'], ['荧入太白', 'Huỳnh Nhập Thái Bạch'],
  ['青龙逃走', 'Thanh Long Tẩu Tẩu'], ['玉女守门', 'Ngọc Nữ Thủ Môn'],
  ['青龙明光', 'Thanh Long Minh Quang'], ['伏吟', 'Phục Ngâm'], ['反吟', 'Phản Ngâm'],
  ['五不遇时', 'Ngũ Bất Ngộ Thời'], ['时干入墓', 'Thời can nhập mộ'],
  ['门迫', 'Môn Phá'], ['击刑', 'Kịch Hình'], ['入墓', 'Nhập Mộ'], ['空亡', 'Không Vong'],
  ['驿马', 'Dịch Mã'], ['天乙', 'Thiên Ất'], ['地遁', 'Địa Độn'], ['天遁', 'Thiên Độn'], ['人遁', 'Nhân Độn'],
  ['风遁', 'Phong Độn'], ['云遁', 'Vân Độn'], ['龙遁', 'Long Độn'], ['虎遁', 'Hổ Độn'], ['神遁', 'Thần Độn'],
  ['鬼遁', 'Quỷ Độn'], ['三诈', 'Tam Trá'], ['五假', 'Ngũ Giả'], ['三胜', 'Tam Thắng'],
  // từ ngữ cấu trúc hay gặp
  ['五行', 'ngũ hành'], ['方位', 'phương vị'], ['农历', 'âm lịch'], ['公历', 'dương lịch'], ['时辰', 'thời thần'],
  ['值使', 'trực sử'], ['遁甲', 'Độn Giáp'], ['阳遁', 'Dương độn'], ['阴遁', 'Âm độn'],
  ['月将', 'Nguyệt Tướng'], ['占事', 'chiêm sự'], ['本命', 'bản mệnh'], ['行年', 'hành niên'],
  // thần sát lục nhâm mở rộng (dạng giản thể)
  ['岁破', 'Tuế Phá'], ['岁刑', 'Tuế Hình'], ['岁墓', 'Tuế Mộ'],
  ['官符', 'Quan Phù'], ['天庭', 'Thiên Đình'], ['皇书', 'Hoàng Thư'], ['四废', 'Tứ Phế'],
  ['丧车', 'Tang Xa'], ['浴盆', 'Dục Bồn'], ['游神', 'Du Thần'], ['月合', 'Nguyệt Hợp'],
  ['生气', 'Sinh Khí'], ['死气', 'Tử Khí'], ['死神', 'Tử Thần'], ['月破', 'Nguyệt Phá'],
  ['天诏', 'Thiên Chiếu'], ['天财', 'Thiên Tài'], ['成神', 'Thành Thần'], ['皇恩', 'Hoàng Ân'],
  ['天解', 'Thiên Giải'], ['月厌', 'Nguyệt Yếm'], ['大煞', 'Đại Sát'], ['小煞', 'Tiểu Sát'],
  ['天鬼', 'Thiên Quỷ'], ['天刑', 'Thiên Hình'], ['火鬼', 'Hỏa Quỷ'], ['月刑', 'Nguyệt Hình'],
  ['月空', 'Nguyệt Không'], ['天恩', 'Thiên Ân'], ['天福', 'Thiên Phúc'], ['天贵', 'Thiên Quý'],
  ['天仓', 'Thiên Thương'], ['天贼', 'Thiên Tặc'], ['月贼', 'Nguyệt Tặc'], ['天狱', 'Thiên Ngục'], ['地狱', 'Địa Ngục'], ['天网', 'Thiên Võng'], ['囚狱', 'Tù Ngục'], ['血忌', 'Huyết Kỵ'], ['血支', 'Huyết Chi'], ['奸门', 'Gian Môn'], ['日德', 'Nhật Đức'], ['破碎', 'Phá Toái'], ['血光', 'Huyết Quang'], ['受死', 'Thụ Tử'], ['归忌', 'Quy Kỵ'],
  ['流霞', 'Lưu Hà'], ['魁罡', 'Khôi Cương'], ['十恶大败', 'Thập Ác Đại Bại'], ['十惡大敗', 'Thập Ác Đại Bại'],
  ['德秀贵人', 'Đức Tú Quý Nhân'], ['国印贵人', 'Quốc Ấn Quý Nhân'], ['红艳煞', 'Hồng Diễm Sát'],
  ['披头', 'Phi Đầu'], ['披頭', 'Phi Đầu'], ['勾煞', 'Câu Sát'], ['旬', 'tuần'],
  ['阴差阳错', 'Âm Sai Dương Thác'], ['陰差陽錯', 'Âm Sai Dương Thác'], ['阴错阳差', 'Âm Thác Dương Sai'],
  ['体互', 'Thể Hỗ'], ['體互', 'Thể Hỗ'], ['用互', 'Dụng Hỗ'], ['起卦', 'khởi quái'], ['起卦', 'khởi quái'],
  ['耗泄', 'hao tổn'], ['耗洩', 'hao tổn'], ['先见', 'hiện trước'], ['先見', 'hiện trước'],
  ['有利', 'hữu lợi'], ['不利', 'bất lợi'], ['中程', 'giữa đường'], ['后程', 'đoạn sau'],
  ['六冲', 'Lục Xung'], ['六害', 'Lục Hại'], ['三传', 'tam truyền'], ['四课', 'tứ khóa'],
  ['干上', 'can thượng'], ['支上', 'chi thượng'], ['初传', 'sơ truyền'], ['中传', 'trung truyền'],
  ['末传', 'mạt truyền'], ['初傳', 'sơ truyền'], ['中傳', 'trung truyền'], ['末傳', 'mạt truyền'],
  // cách cục kỳ môn mở rộng
  ['飞宫格', 'Phi Cung Cách'], ['飞干格', 'Phi Can Cách'], ['伏宫格', 'Phục Cung Cách'],
  ['伏干格', 'Phục Can Cách'], ['上格', 'Thượng Cách'], ['得使', 'đắc sử'], ['门迫', 'môn phá'],
  ['星伏吟', 'tinh phục ngâm'], ['门伏吟', 'môn phục ngâm'], ['星反吟', 'tinh phản ngâm'],
  ['门反吟', 'môn phản ngâm'], ['全盘', 'toàn bàn'], ['虚中', 'Hư Trung'], ['虛中', 'Hư Trung'],
  // bát tự — quan hệ can chi & thần sát ghép
  ['无恩之刑', 'vô ân chi hình'], ['恃势之刑', 'thiệt thế chi hình'], ['无礼之刑', 'vô lễ chi hình'],
  ['自刑', 'tự hình'], ['相刑', 'tương hình'], ['相破', 'tương phá'], ['相害', 'tương hại'], ['相冲', 'tương xung'],
  ['三合', 'tam hợp'], ['半合', 'bán hợp'], ['三会', 'tam hội'],
  ['福星贵人', 'Phúc Tinh Quý Nhân'], ['福星', 'Phúc Tinh'],
  ['天德贵人', 'Thiên Đức Quý Nhân'], ['月德贵人', 'Nguyệt Đức Quý Nhân'], ['太极贵人', 'Thái Cực Quý Nhân'],
  // bát tự — thập thần
  ['正官', 'Chính Quan'], ['偏官', 'Thiên Quan'], ['七杀', 'Thất Sát'], ['七殺', 'Thất Sát'],
  ['正财', 'Chính Tài'], ['正財', 'Chính Tài'], ['偏财', 'Thiên Tài'], ['偏財', 'Thiên Tài'],
  ['正印', 'Chính Ấn'], ['偏印', 'Thiên Ấn'], ['枭神', 'Kiêu Thần'], ['食神', 'Thực Thần'],
  ['伤官', 'Thương Quan'], ['傷官', 'Thương Quan'], ['比肩', 'Tỷ Kiên'], ['劫财', 'Kiếp Tài'],
  ['劫財', 'Kiếp Tài'], ['日元', 'Nhật Nguyên'], ['日主', 'Nhật Chủ'], ['命宫', 'Mệnh Cung'],
  ['胎元', 'Thai Nguyên'], ['藏干', 'Tàng Can'], ['本气', 'Bản Khí'], ['中气', 'Trung Khí'], ['余气', 'Dư Khí'],
  // bát tự — nạp âm 60 hoa giáp
  ['海中金', 'Hải Trung Kim'], ['炉中火', 'Lô Trung Hỏa'], ['爐中火', 'Lô Trung Hỏa'],
  ['大林木', 'Đại Lâm Mộc'], ['路旁土', 'Lộ Bàng Thổ'], ['剑锋金', 'Kiếm Phong Kim'],
  ['劍鋒金', 'Kiếm Phong Kim'], ['山头火', 'Sơn Đầu Hỏa'], ['山頭火', 'Sơn Đầu Hỏa'],
  ['涧下水', 'Giản Hạ Thủy'], ['澗下水', 'Giản Hạ Thủy'], ['城头土', 'Thành Đầu Thổ'],
  ['城頭土', 'Thành Đầu Thổ'], ['白蜡金', 'Bạch Lạp Kim'], ['白蠟金', 'Bạch Lạp Kim'],
  ['杨柳木', 'Dương Liễu Mộc'], ['楊柳木', 'Dương Liễu Mộc'], ['泉中水', 'Tuyền Trung Thủy'],
  ['屋上土', 'Ốc Thượng Thổ'], ['霹雳火', 'Phích Lịch Hỏa'], ['霹靂火', 'Phích Lịch Hỏa'],
  ['松柏木', 'Tùng Bách Mộc'], ['长流水', 'Trường Lưu Thủy'], ['長流水', 'Trường Lưu Thủy'],
  ['砂中金', 'Sa Trung Kim'], ['山下火', 'Sơn Hạ Hỏa'], ['平地木', 'Bình Địa Mộc'],
  ['壁上土', 'Bích Thượng Thổ'], ['金箔金', 'Kim Bạc Kim'], ['覆灯火', 'Phúc Đăng Hỏa'],
  ['覆燈火', 'Phúc Đăng Hỏa'], ['天河水', 'Thiên Hà Thủy'], ['大驿土', 'Đại Dịch Thổ'],
  ['大驛土', 'Đại Dịch Thổ'], ['钗钏金', 'Thoa Xuyến Kim'], ['釵釧金', 'Thoa Xuyến Kim'],
  ['桑柘木', 'Tang Chất Mộc'], ['大溪水', 'Đại Khê Thủy'], ['沙中土', 'Sa Trung Thổ'],
  ['天上火', 'Thiên Thượng Hỏa'], ['石榴木', 'Thạch Lựu Mộc'], ['大海水', 'Đại Hải Thủy'],
  // lục hào — lục thần, thế ứng, động tĩnh
  ['世爻', 'Thế Hào'], ['应爻', 'Ứng Hào'], ['應爻', 'Ứng Hào'], ['动爻', 'Động Hào'],
  ['動爻', 'Động Hào'], ['静爻', 'Tĩnh Hào'], ['纳甲', 'Nạp Giáp'], ['納甲', 'Nạp Giáp'],
  ['伏神', 'Phục Thần'], ['飞神', 'Phi Thần'], ['飛神', 'Phi Thần'], ['用神', 'Dụng Thần'],
  ['原神', 'Nguyên Thần'], ['忌神', 'Kỵ Thần'], ['仇神', 'Cừu Thần'],
  ['暗动', 'Ám Động'], ['暗動', 'Ám Động'], ['日辰', 'Nhật Thần'],
  ['六神', 'Lục Thần'], ['卦身', 'Quái Thân'],
  // từ ghép cổ văn chứa chữ trùng địa chi — phải đặt trước đơn âm chi
  ['君子', 'quân tử'], ['女子', 'nữ tử'], ['男子', 'nam tử'], ['小子', 'tiểu tử'],
  ['夫子', 'phu tử'], ['弟子', 'đệ tử'], ['童子', 'đồng tử'], ['赤子', 'xích tử'],
  ['巳时', 'giờ Tỵ'], ['午时', 'giờ Ngọ'], ['子孫', 'Tử Tôn'],
  // mai hoa — thể dụng
  ['体卦', 'Thể Quái'], ['體卦', 'Thể Quái'], ['用卦', 'Dụng Quái'], ['互卦', 'Hỗ Quái'],
  ['变卦', 'Biến Quái'], ['變卦', 'Biến Quái'], ['本卦', 'Bản Quái'], ['错卦', 'Tóa Quái'],
  ['錯卦', 'Tóa Quái'], ['综卦', 'Tông Quái'], ['綜卦', 'Tông Quái'],
];

// ─── Đơn âm: hướng, hành, vượng suy, kiến trừ, số ──────────────────────
const SINGLE: [string, string][] = [
  ['东', 'Đông'], ['西', 'Tây'], ['南', 'Nam'], ['北', 'Bắc'], ['中', 'Trung'],
  ['旺', 'Vượng'], ['相', 'Tướng'], ['休', 'Hưu'], ['囚', 'Tù'],
  ['衰', 'Suy'], ['病', 'Bệnh'], ['死', 'Tử'], ['墓', 'Mộ'], ['绝', 'Tuyệt'], ['胎', 'Thai'], ['养', 'Dưỡng'],
  ['建', 'Kiến'], ['除', 'Trừ'], ['满', 'Mãn'], ['平', 'Bình'], ['定', 'Định'], ['执', 'Chấp'],
  ['破', 'Phá'], ['危', 'Nguy'], ['成', 'Thành'], ['收', 'Thu'], ['开', 'Khai'], ['闭', 'Bế'],
  ['日', 'nhật'], ['月', 'nguyệt'], ['年', 'niên'], ['时', 'giờ'], ['局', 'cục'], ['第', 'đệ'],
  ['干', 'can'], ['支', 'chi'], ['气', 'khí'], ['符', 'phù'], ['鬼', 'quỷ'], ['神', 'thần'],
  ['煞', 'sát'], ['格', 'cách'], ['门', 'môn'], ['星', 'sao'], ['宫', 'cung'],
  ['岁', 'Tuế'], ['龙', 'Long'], ['虎', 'Hổ'],
  ['分', 'phút'], ['〇', 'linh'], ['廿', 'nhập'], ['卅', 'táp'], ['闰', 'nhuận'], ['正', 'chính'],
  ['一', 'nhất'], ['二', 'nhị'], ['三', 'tam'], ['四', 'tứ'], ['五', 'ngũ'],
  ['六', 'lục'], ['七', 'thất'], ['八', 'bát'], ['九', 'cửu'], ['十', 'thập'],
  ['吉', 'cát'], ['凶', 'hung'],
  ['主', 'chủ'], ['我', 'ngã'], ['生', 'sinh'], ['克', 'khắc'], ['泄', 'tiết'],
  ['有', 'hữu'], ['无', 'vô'], ['无', 'vô'], ['见', 'kiến'], ['对', 'đối'], ['数', 'số'],
  ['静', 'tĩnh'], ['明', 'minh'], ['暗', 'ám'], ['利', 'lợi'], ['程', 'trình'], ['动', 'động'], ['動', 'động'],
  ['去', 'khứ'], ['事', 'sự'], ['情', 'tình'], ['反', 'phản'], ['制', 'chế'],
  ['于', 'vu'], ['助', 'trợ'], ['阻', 'trở'], ['受', 'thụ'], ['应', 'ứng'],
  ['体', 'thể'], ['體', 'thể'], ['多', 'đa'], ['得', 'đắc'], ['为', 'vi'], ['為', 'vi'],
  ['耗', 'hao'], ['先', 'tiên'], ['后', 'hậu'], ['化', 'hóa'],
  ['阳', 'dương'], ['阴', 'âm'],
  ['坎', 'Khảm'], ['坤', 'Khôn'], ['震', 'Chấn'], ['巽', 'Tốn'], ['乾', 'Càn'],
  ['兑', 'Đoài'], ['艮', 'Cấn'], ['离', 'Ly'],
  ['金', 'Kim'], ['木', 'Mộc'], ['水', 'Thủy'], ['火', 'Hỏa'], ['土', 'Thổ'],
];

/** Bảng token đã sort dài→ngắn, build regex một lần. */
const ALL = [...TERMS, ...CAN, ...CHI, ...SINGLE].sort((a, b) => b[0].length - a[0].length);
const RE = new RegExp(ALL.map(([zh]) => zh.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
const MAP = new Map(ALL);

/**
 * Việt hóa một chuỗi chứa thuật ngữ Hán. Thay token dài trước;
 * giữa các token liền nhau chèn khoảng trắng, gọn lại sau.
 */
export function vi(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(RE, (m) => ` ${MAP.get(m) ?? m} `)
    // tầng cuối: chữ Hán lẻ chưa nằm trong glossary → phiên âm Hán-Việt
    // từng chữ (đúng chuẩn đọc văn cổ điển của người Việt), chữ lạ quá
    // thì giữ nguyên thay vì nuốt mất.
    .replace(/[一-鿿]/g, (ch) => ` ${HANVIET_CHARS[ch] ?? ch} `)
    // dấu câu CJK → kiểu Việt
    .replace(/，/g, ',').replace(/。/g, '.').replace(/：/g, ':')
    .replace(/；/g, ';').replace(/、/g, ',').replace(/（/g, '(').replace(/）/g, ')')
    .replace(/「/g, '“').replace(/」/g, '”').replace(/！/g, '!').replace(/？/g, '?')
    // khoảng trắng thừa quanh dấu câu: bỏ trắng trước dấu đóng/kết cụm,
    // sau dấu mở; gom lại một trắng cuối cùng
    .replace(/\s+([,.;:?!）)\]”'])/g, '$1')
    .replace(/([(（\[“])\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Tiểu lục nhâm: dịch tay 6 cung ─────────────────────────────────────
export const XIAOLIUREN_VI: Record<string, { description: string; poem: string }> = {
  大安: {
    description: 'Lúc thân bất động. Hành Mộc, sắc xanh, phương Đông, lâm Thanh Long. Mọi mưu toan ứng số 1–5–7. Nghĩa: tĩnh chỉ, an tâm.',
    poem: 'Đại An sự sự hanh xương, cầu mưu hướng Đông phương. Đồ thất đi không xa, nhà cửa giữ an khương. Người đi thân chưa động, bệnh nhân vốn không ngại. Tướng quân về đồng ruộng, xem kỹ lại càng tường.',
  },
  留连: {
    description: 'Lúc tốt chưa về. Hành Thủy, sắc đen, phương Bắc, lâm Huyền Vũ. Mọi mưu toan ứng số 2–8–10. Nghĩa: ám muội không rõ, trì hoãn.',
    poem: 'Lưu Liên việc khó thành, cầu mưu ngày chưa minh. Quan sự nên chậm lại, kẻ đi chưa hồi trình. Đồ thất phương Nam hiện, gấp đòi mới xứng tình. Còn phải phòng thị phi, nhân khẩu tạm bình yên.',
  },
  速喜: {
    description: 'Lúc người sắp tới. Hành Hỏa, sắc đỏ, phương Nam, lâm Chu Tước. Mọi mưu toan ứng số 3–6–9. Nghĩa: nhanh chóng, hỉ khánh.',
    poem: 'Tốc Hỷ hỉ sắp lâm, cầu tài hướng Nam hành. Đồ thất Thân Mùi Ngọ, gặp người đường tìm liền. Quan sự có phúc đức, bệnh nhân không họa xâm. Điền trạch lục súc cát, người đi có tín âm.',
  },
  赤口: {
    description: 'Lúc quan sự hung. Hành Kim, sắc trắng, phương Tây, lâm Bạch Hổ. Mọi mưu toan ứng số 4–7–10. Nghĩa: bất cát, kinh hãi.',
    poem: 'Xích Khẩu chủ thị phi, quan phi thiết nên phòng. Đồ thất mau mau đòi, người đi có kinh hoảng. Lục súc nhiều quấy quá, bệnh nhân xuất Tây phương. Còn phải phòng chú nguyền, thành thật sợ ôn ương.',
  },
  小吉: {
    description: 'Lúc người đến vui. Hành Thủy, sắc đen, phương Bắc (một thuyết phương Nam), lâm Lục Hợp. Mọi mưu toan ứng số 1–5–7. Nghĩa: hòa hợp, cát lợi.',
    poem: 'Tiểu Cát cát xương nhất, trên đường dễ thương lượng. Âm nhân đến báo hỉ, đồ thất tại Khôn phương. Người đi lập tức tới, giao quan thật là cường. Phàm sự đều hòa hợp, bệnh nhân khấu thương khung.',
  },
  空亡: {
    description: 'Lúc tin tức thưa thớt. Hành Thổ, sắc vàng, phương Trung ương, lâm Câu Trần. Mọi mưu toan ứng số 3–6–9. Nghĩa: không kết quả, hư hao.',
    poem: 'Không Vong sự bất tường, âm nhân nhiều quai trương. Cầu tài không lợi ích, người đi có tai ương. Đồ thất tìm không thấy, quan sự có hình thương. Bệnh nhân phùng ám quỷ, giải nhương mới bảo an.',
  },
};

// ─── 64 quẻ Kinh Dịch: code 6 bit (dưới→trên, 1=dương) → tên Hán-Việt ───
// format code của taibu-core: 3 bit quẻ dưới + 3 bit quẻ trên, bit đầu = hào dưới
export const HEXAGRAM_VI: Record<string, string> = {
  '111111': 'Càn Vi Thiên', '110111': 'Thiên Trạch Lý', '101111': 'Thiên Hỏa Đồng Nhân',
  '100111': 'Thiên Lôi Vô Vọng', '011111': 'Thiên Phong Cấu', '010111': 'Thiên Thủy Tụng',
  '001111': 'Thiên Sơn Độn', '000111': 'Thiên Địa Bĩ',
  '111110': 'Trạch Thiên Quái', '110110': 'Đoài Vi Trạch', '101110': 'Trạch Hỏa Cách',
  '100110': 'Trạch Lôi Tùy', '011110': 'Trạch Phong Đại Quá', '010110': 'Trạch Thủy Khốn',
  '001110': 'Trạch Sơn Hàm', '000110': 'Trạch Địa Tụy',
  '111101': 'Hỏa Thiên Đại Hữu', '110101': 'Hỏa Trạch Khuê', '101101': 'Ly Vi Hỏa',
  '100101': 'Hỏa Lôi Phệ Hạp', '011101': 'Hỏa Phong Đỉnh', '010101': 'Hỏa Thủy Vị Tế',
  '001101': 'Hỏa Sơn Lữ', '000101': 'Hỏa Địa Tấn',
  '111100': 'Lôi Thiên Đại Tráng', '110100': 'Lôi Trạch Quy Muội', '101100': 'Lôi Hỏa Phong',
  '100100': 'Chấn Vi Lôi', '011100': 'Lôi Phong Hằng', '010100': 'Lôi Thủy Giải',
  '001100': 'Lôi Sơn Tiểu Quá', '000100': 'Lôi Địa Dự',
  '111011': 'Phong Thiên Tiểu Súc', '110011': 'Phong Trạch Trung Phu', '101011': 'Phong Hỏa Gia Nhân',
  '100011': 'Phong Lôi Ích', '011011': 'Tốn Vi Phong', '010011': 'Phong Thủy Hoán',
  '001011': 'Phong Sơn Tiệm', '000011': 'Phong Địa Quan',
  '111010': 'Thủy Thiên Nhu', '110010': 'Thủy Trạch Tiết', '101010': 'Thủy Hỏa Ký Tế',
  '100010': 'Thủy Lôi Truân', '011010': 'Thủy Phong Tỉnh', '010010': 'Khảm Vi Thủy',
  '001010': 'Thủy Sơn Kiển', '000010': 'Thủy Địa Tỷ',
  '111001': 'Sơn Thiên Đại Súc', '110001': 'Sơn Trạch Tổn', '101001': 'Sơn Hỏa Bí',
  '100001': 'Sơn Lôi Di', '011001': 'Sơn Phong Cổ', '010001': 'Sơn Thủy Mông',
  '001001': 'Cấn Vi Sơn', '000001': 'Sơn Địa Bác',
  '111000': 'Địa Thiên Thái', '110000': 'Địa Trạch Lâm', '101000': 'Địa Hỏa Minh Di',
  '100000': 'Địa Lôi Phục', '011000': 'Địa Phong Thăng', '010000': 'Địa Thủy Sư',
  '001000': 'Địa Sơn Khiêm', '000000': 'Khôn Vi Địa',
};

/** Tên Việt của quẻ theo code; fallback về tên Hán đã việt hóa. */
export function hexName(code: string | undefined, zhName?: string): string {
  if (code && HEXAGRAM_VI[code]) return HEXAGRAM_VI[code];
  return vi(zhName ?? code ?? '');
}
