/** Bảng tượng bát quái dùng trong Mai Hoa.
 *  Gom theo các lớp hay tra: Thuyết Quái (người, thân thể, con vật),
 *  ngũ hành (màu, vị, số), và phần mở rộng lưu hành của Mai Hoa Dịch Số. */
export interface TrigramTuong {
  glyph: string;
  nature: string;
  place: string;
  direction: string;
  season: string;
  family: string;
  people: string;
  body: string;
  animal: string;
  objects: string;
  food: string;
  color: string;
  taste: string;
  numbers: string;
  core: string;
}

export const TRIGRAM_TUONG: Record<string, TrigramTuong> = {
  乾: {
    glyph: '☰',
    nature: 'Trời quang, băng giá, mưa đá',
    place: 'Kinh đô, chỗ cao ráo, nơi trang nghiêm',
    direction: 'Tây Bắc',
    season: 'Cuối thu đầu đông, tháng 9–10 âm',
    family: 'Cha',
    people: 'Người có quyền, người cao tuổi, người có danh',
    body: 'Đầu, xương, phổi',
    animal: 'Ngựa',
    objects: 'Vật tròn, kim loại, ngọc, gương, mũ',
    food: 'Thịt có xương, đồ quý, quả tròn',
    color: 'Đỏ thẫm, đen huyền (Kim cũng lấy trắng)',
    taste: 'Cay',
    numbers: '1 · 4, 9',
    core: 'trời, vua, cha, quyền quý, cương kiện, vật tròn, kim loại, đầu',
  },
  坤: {
    glyph: '☷',
    nature: 'Trời âm u, mây mù',
    place: 'Đồng ruộng, làng quê, đất bằng',
    direction: 'Tây Nam',
    season: 'Cuối hạ đầu thu, tháng 6–7 âm',
    family: 'Mẹ',
    people: 'Đám đông, nông dân, người lớn tuổi hiền hậu',
    body: 'Bụng, tỳ vị, thịt',
    animal: 'Trâu bò',
    objects: 'Vật vuông, vải vóc, đồ gốm, xe lớn, ngũ cốc',
    food: 'Thịt bò, ngũ cốc, củ trong đất',
    color: 'Vàng, đen',
    taste: 'Ngọt',
    numbers: '8 · 5, 10',
    core: 'đất, mẹ, nhu thuận, quần chúng, vải vóc, chứa đựng, bụng',
  },
  震: {
    glyph: '☳',
    nature: 'Sấm',
    place: 'Rừng cây, chợ đông, đường lớn',
    direction: 'Đông',
    season: 'Giữa xuân, tháng 2 âm',
    family: 'Con trai cả',
    people: 'Người hăng hái, người làm việc chạy nhanh',
    body: 'Chân, gan, tóc, tiếng nói',
    animal: 'Rồng, rắn',
    objects: 'Tre gỗ, nhạc cụ có tiếng, vật đang động',
    food: 'Rau tươi, măng, móng chân thú',
    color: 'Xanh',
    taste: 'Chua',
    numbers: '4 · 3, 8',
    core: 'sấm, động, phát khởi, trưởng nam, chân, tiếng, xe cộ',
  },
  巽: {
    glyph: '☴',
    nature: 'Gió',
    place: 'Vườn cây, nơi cỏ cây tươi tốt',
    direction: 'Đông Nam',
    season: 'Cuối xuân đầu hạ, tháng 3–4 âm',
    family: 'Con gái cả',
    people: 'Người buôn bán, thợ thủ công, người tu hành',
    body: 'Đùi, cánh tay, hơi thở',
    animal: 'Gà',
    objects: 'Dây thừng, vật dài thẳng, quạt, đồ đan',
    food: 'Thịt gà, rau quả, đồ có mùi thơm',
    color: 'Xanh, trắng',
    taste: 'Chua',
    numbers: '5 · 3, 8',
    core: 'gió, nhập, lan truyền, trưởng nữ, dây dài, tin tức, hơi thở',
  },
  坎: {
    glyph: '☵',
    nature: 'Mưa, tuyết, sương, trăng',
    place: 'Sông, giếng, mương rãnh, chỗ ẩm thấp',
    direction: 'Bắc',
    season: 'Giữa đông, tháng 11 âm',
    family: 'Con trai giữa',
    people: 'Người làm nghề sông nước, kẻ trộm',
    body: 'Tai, máu, thận',
    animal: 'Lợn, cá',
    objects: 'Bánh xe, cung, vật đựng nước, rượu',
    food: 'Thịt lợn, rượu, đồ biển, món có nước',
    color: 'Đen',
    taste: 'Mặn',
    numbers: '6 · 1, 6',
    core: 'nước, hiểm, lo âu, trung nam, tai, máu, dòng chảy, kẻ trộm',
  },
  离: {
    glyph: '☲',
    nature: 'Nắng, chớp, cầu vồng',
    place: 'Bếp lò, chỗ khô, nơi sáng sủa',
    direction: 'Nam',
    season: 'Giữa hạ, tháng 5 âm',
    family: 'Con gái giữa',
    people: 'Người làm văn thư, người mặc giáp',
    body: 'Mắt, tim',
    animal: 'Chim trĩ, rùa, cua, ốc, trai',
    objects: 'Lửa, văn thư, giáp trụ, vật rỗng giữa, vật khô',
    food: 'Đồ nướng, đồ khô',
    color: 'Đỏ',
    taste: 'Đắng',
    numbers: '3 · 2, 7',
    core: 'lửa, sáng, văn thư, danh tiếng, trung nữ, mắt, tim, hình ảnh',
  },
  艮: {
    glyph: '☶',
    nature: 'Mây núi, sương mù',
    place: 'Núi, gò đá, đường nhỏ, cổng',
    direction: 'Đông Bắc',
    season: 'Cuối đông đầu xuân, tháng 12–1 âm',
    family: 'Con trai út',
    people: 'Trẻ nhỏ, người ở núi, người giữ cổng',
    body: 'Tay, ngón tay, mũi, lưng',
    animal: 'Chó, chuột',
    objects: 'Đá, đất, cổng, quả hạt',
    food: 'Thú rừng, quả hạt, củ',
    color: 'Vàng',
    taste: 'Ngọt',
    numbers: '7 · 5, 10',
    core: 'núi, dừng, chặn, thiếu nam, tay, cửa, nhà đất, chờ đợi',
  },
  兑: {
    glyph: '☱',
    nature: 'Mưa nhỏ, trăng non',
    place: 'Đầm, ao hồ, chỗ đất trũng, bờ lở',
    direction: 'Tây',
    season: 'Giữa thu, tháng 8 âm',
    family: 'Con gái út',
    people: 'Thiếu nữ, người làm nghề nói, thầy cúng',
    body: 'Miệng, lưỡi, răng, phổi',
    animal: 'Dê',
    objects: 'Kim loại, nhạc cụ bằng kim loại, vật sứt mẻ',
    food: 'Thịt dê, đồ ở ao đầm',
    color: 'Trắng',
    taste: 'Cay',
    numbers: '2 · 4, 9',
    core: 'đầm, vui, miệng, thiếu nữ, lời nói, giao tiếp, sứt mẻ',
  },
};

export const TRIGRAM_TUONG_ORDER = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
