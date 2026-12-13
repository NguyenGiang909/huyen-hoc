/**
 * STAR_XING — ý nghĩa 18 sao có thể nhận hóa, theo cách dùng của Lương phái.
 *
 * Tự soạn từ tài liệu mở (transtar/ziweifu/starbook + kiến thức đấu số chung),
 * KHÔNG sao chép nguyên văn sách 《星曜釋義》của 梁若瑜 (bản quyền).
 * Mỗi sao: nghĩa ngắn (vi) + tags phân loại theo nhóm Lương phái hay dùng.
 *
 * Nhóm tags phái:
 *  'tinh-cam'   感情曜 — sao tình cảm (Tham Lang, Liêm Trinh, Thiên Đồng, Văn Khúc…)
 *  'tai-tinh'   財星   — sao tài chính
 *  'quyen-tinh' 權星   — quyền/thế
 *  'quy-nhan'   貴人   — phù trợ/quý nhân
 *  'dong-tinh'  動星   — biến động
 *  'khau-thiet' 口舌   — thị phi/khẩu thiệt
 *  'tat-ach'    疾厄關 — hay bị lôi vào luận bệnh trong giáo trình Lương
 */

export interface StarXing {
  star: string;          // zh
  starVi: string;
  key: string;           // StarKey iztro
  nghia: string;         // ý nghĩa cốt lõi (vi, tự soạn)
  tags: string[];
}

export const STAR_XING: Record<string, StarXing> = {
  // ── Tử Vi hệ ──
  ziweiMaj: {
    key: 'ziweiMaj', star: '紫微', starVi: 'Tử Vi',
    nghia: 'đế tinh — tôn quý, tự chủ, muốn được tôn trọng; đại diện "cái tôi" và vị thế',
    tags: ['quyen-tinh', 'quy-nhan'],
  },
  tianjiMaj: {
    key: 'tianjiMaj', star: '天机', starVi: 'Thiên Cơ',
    nghia: 'trí mưu, tính toán, biến động; linh hoạt đa nghề; huynh đệ chủ',
    tags: ['dong-tinh'],
  },
  taiyangMaj: {
    key: 'taiyangMaj', star: '太阳', starVi: 'Thái Dương',
    nghia: 'quang minh, bốc phát, phóng xuất; đại diện nam giới (phụ/huynh/phu/tử); quan tinh chủ',
    tags: ['quyen-tinh'],
  },
  wuquMaj: {
    key: 'wuquMaj', star: '武曲', starVi: 'Vũ Khúc',
    nghia: 'tài tinh — quả quyết, cương nghị, thực tế; đa tình nhưng nghịch cốt (tình trong cương)',
    tags: ['tai-tinh', 'quyen-tinh'],
  },
  tiantongMaj: {
    key: 'tiantongMaj', star: '天同', starVi: 'Thiên Đồng',
    nghia: 'phúc tinh — hưởng thụ, hòa dung, tình cảm non nớt; kỵ hóa thì tình cảm dễ tổn thương',
    tags: ['tinh-cam'],
  },
  lianzhenMaj: {
    key: 'lianzhenMaj', star: '廉贞', starVi: 'Liêm Trinh',
    nghia: 'tình cảm diệu + tù tinh — đa tình mãnh liệt, huyết quang/huyết dịch; quan lộc chủ',
    tags: ['tinh-cam', 'quyen-tinh', 'tat-ach'],
  },
  // ── Thiên Phủ hệ ──
  tianfuMaj: {
    key: 'tianfuMaj', star: '天府', starVi: 'Thiên Phủ',
    nghia: 'kho tàng — bao dung, thận trọng, giữ gìn; tài tinh dạng tích trữ (khác Vũ Khúc đa tình)',
    tags: ['tai-tinh'],
  },
  taiyinMaj: {
    key: 'taiyinMaj', star: '太阴', starVi: 'Thái Âm',
    nghia: 'tài tinh — nội liễm, phú quý êm; đại diện nữ giới (mẫu/thê/nữ); điền trạch chủ',
    tags: ['tai-tinh'],
  },
  tanlangMaj: {
    key: 'tanlangMaj', star: '贪狼', starVi: 'Tham Lang',
    nghia: 'dục vọng + đào hoa + tài nghệ — đa tình đa tài đa dục; chủ nhân phúc (giàu nghèo tùy hóa)',
    tags: ['tinh-cam'],
  },
  jumenMaj: {
    key: 'jumenMaj', star: '巨门', starVi: 'Cự Môn',
    nghia: 'ám tinh — khẩu thiệt, nghi ngờ, cái "bóng"; giỏi phân tích nói năng; kỵ hóa thị phi lớn',
    tags: ['khau-thiet'],
  },
  tianxiangMaj: {
    key: 'tianxiangMaj', star: '天相', starVi: 'Thiên Tướng',
    nghia: 'ấn tinh — phục thị, y thực, cầu cạnh; nhiệt tình hay giúp đỡ; dễ bị cảnh ngộ kéo theo',
    tags: ['quy-nhan'],
  },
  tianliangMaj: {
    key: 'tianliangMaj', star: '天梁', starVi: 'Thiên Lương',
    nghia: 'ấm tinh — che chở, y dược, trưởng bối; phùng hung hóa cát nhưng trước phải trải qua hung',
    tags: ['quy-nhan', 'tat-ach'],
  },
  qishaMaj: {
    key: 'qishaMaj', star: '七杀', starVi: 'Thất Sát',
    nghia: 'tướng tinh — cương liệt, độc lập, quyết đoán; biến động mạnh; trên biên giới sống chết dứt khoát',
    tags: ['dong-tinh', 'tat-ach'],
  },
  pojunMaj: {
    key: 'pojunMaj', star: '破军', starVi: 'Phá Quân',
    nghia: 'phá hao — biến cách, phá cũ lập mới, tiêu hao trước hưởng thụ sau; tử tức/nô bộc chủ',
    tags: ['dong-tinh', 'tai-tinh'],
  },
  // ── Phụ tinh thời hệ + phù bật ──
  wenchangMin: {
    key: 'wenchangMin', star: '文昌', starVi: 'Văn Xương',
    nghia: 'văn thư, khoa danh, lễ nhạc; kỵ hóa thì giấy tờ/văn thư đổ vỡ thị phi',
    tags: ['khau-thiet'],
  },
  wenquMin: {
    key: 'wenquMin', star: '文曲', starVi: 'Văn Khúc',
    nghia: 'văn nghệ, dị lộ công danh, tài tình; khẩu tài biện tài; kỵ hóa khẩu thiệt/tình nhiễu',
    tags: ['khau-thiet', 'tinh-cam'],
  },
  zuofuMin: {
    key: 'zuofuMin', star: '左辅', starVi: 'Tả Phù',
    nghia: 'trợ thủ, quý nhân trực tiếp; thêm một tay — sự việc được phò trợ',
    tags: ['quy-nhan'],
  },
  youbiMin: {
    key: 'youbiMin', star: '右弼', starVi: 'Hữu Bật',
    nghia: 'trợ thủ, quý nhân gián tiếp; đào hoa tính nhẹ; thêm phương hướng lựa chọn',
    tags: ['quy-nhan', 'tinh-cam'],
  },
};

/** Tra ý nghĩa sao theo StarKey hoặc tên zh. */
export const starXing = (keyOrZh: string): StarXing | undefined =>
  STAR_XING[keyOrZh] ?? Object.values(STAR_XING).find((s) => s.star === keyOrZh);
