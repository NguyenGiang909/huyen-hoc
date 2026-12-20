export type QimenGateTone = 'cat' | 'hung' | 'mixed';

export interface QimenGateQuick {
  tone: QimenGateTone;
  short: string;
  suitable: string;
  caution: string;
}

export const QIMEN_GATE_ORDER = ['开门', '休门', '生门', '伤门', '杜门', '景门', '死门', '惊门'] as const;

export const QIMEN_GATE_QUICK: Record<string, QimenGateQuick> = {
  开门: {
    tone: 'cat',
    short: 'khởi mở, công việc, công khai, quyền lực hỗ trợ',
    suitable: 'khai nghiệp, xin việc, triển khai dự án, gặp cấp trên/quý nhân, công khai thương lượng',
    caution: 'khi bị môn phá, bị chế hoặc lâm không vong thì việc mở ra khó đứng vững',
  },
  休门: {
    tone: 'cat',
    short: 'nghỉ ngơi, hòa hoãn, quý nhân, an dưỡng',
    suitable: 'hòa giải, cầu quý nhân, gặp cấp trên, hôn nhân, điều dưỡng, giảm áp lực',
    caution: 'không hợp tranh đấu, hình sự, hoặc việc cần phải xung phong mạnh',
  },
  生门: {
    tone: 'cat',
    short: 'tài lợi, sinh cơ, nguồn lực, phục hồi',
    suitable: 'cầu tài, kinh doanh, giao dịch, đầu tư, chữa bệnh/phục hồi, gieo trồng phát triển',
    caution: 'không hợp tang mai, đoạn tuyệt, thanh lý hay các việc cần kết thúc',
  },
  伤门: {
    tone: 'hung',
    short: 'tranh đấu, thương tổn, đòi bằng được, phá vật cản',
    suitable: 'cạnh tranh, thể thao, thu hồi nợ, săn bắt/tìm bắt, xử lý chướng ngại',
    caution: 'dễ thương tổn thân thể, xe cộ, tài vật; kỵ khai trương, hôn nhân, ký kết êm đẹp',
  },
  杜门: {
    tone: 'mixed',
    short: 'bế tắc, bảo mật, che giấu, phòng thủ',
    suitable: 'giữ kín, che giấu, phòng bị, tu tập, nghiên cứu, củng cố nội bộ',
    caution: 'không hợp công khai, khai trương, cầu quan lộ, lan truyền nhanh',
  },
  景门: {
    tone: 'mixed',
    short: 'văn thư, tin tức, danh thanh, biểu hiện',
    suitable: 'thi cử, hồ sơ, chứng chỉ, quảng bá, trình bày, xin xét duyệt',
    caution: 'cũng chủ thị phi, hỏa khí, tin thật giả lẫn; cần kiểm chứng trước khi tin',
  },
  死门: {
    tone: 'hung',
    short: 'kết thúc, tử khí, tang mai, đoạn tuyệt',
    suitable: 'chấm dứt, thanh lý, tang sự, xử lý thứ đã chết/không còn sống',
    caution: 'đại kỵ cầu tài, hôn nhân, khai nghiệp, sinh sản và các việc muốn phát triển',
  },
  惊门: {
    tone: 'hung',
    short: 'kinh động, thị phi, kiện tụng, cảnh báo',
    suitable: 'pháp lý, tranh luận, chất vấn, răn đe, phá thế bế tắc khi buộc phải dùng cứng',
    caution: 'dễ hoảng loạn, khẩu thiệt, tranh cãi; kỵ hôn sự, xuất hành cầu an',
  },
};

export interface QimenYongshenQuick {
  topic: string;
  main: string;
  support: string;
  links?: { label: string; lookup: string }[];
  note?: string;
}

export const QIMEN_YONGSHEN_QUICK: QimenYongshenQuick[] = [
  {
    topic: 'Sự nghiệp / công việc / dự án',
    main: 'Khai Môn',
    support: 'Trực Phù, Nhật can',
    links: [
      { label: 'Khai Môn', lookup: 'gate:开门' },
      { label: 'Trực Phù', lookup: 'zhifu' },
      { label: 'Nhật can', lookup: 'pillar:日干' },
    ],
  },
  {
    topic: 'Cầu tài / giao dịch / đầu tư',
    main: 'Sinh Môn',
    support: 'Mậu, Nhật can',
    links: [
      { label: 'Sinh Môn', lookup: 'gate:生门' },
      { label: 'Mậu', lookup: 'stem:戊' },
      { label: 'Nhật can', lookup: 'pillar:日干' },
    ],
  },
  {
    topic: 'Thi cử / học tập / chứng chỉ',
    main: 'Cảnh Môn, Thiên Phụ',
    support: 'Đinh',
    links: [
      { label: 'Cảnh Môn', lookup: 'gate:景门' },
      { label: 'Thiên Phụ', lookup: 'star:天辅' },
      { label: 'Đinh', lookup: 'stem:丁' },
    ],
  },
  {
    topic: 'Bệnh tật / sức khỏe',
    main: 'Thiên Nhuế, Tử Môn',
    support: 'Nhật can',
    links: [
      { label: 'Thiên Nhuế', lookup: 'star:天芮' },
      { label: 'Tử Môn', lookup: 'gate:死门' },
      { label: 'Nhật can', lookup: 'pillar:日干' },
    ],
    note: 'Chỉ xem xu hướng, không thay thế khám và tư vấn y khoa.',
  },
  {
    topic: 'Xuất hành / phương hướng / gặp người',
    main: 'Cung phương hướng định đi',
    support: 'Khai Môn, Sinh Môn, Trực Phù',
    links: [
      { label: 'Khai Môn', lookup: 'gate:开门' },
      { label: 'Sinh Môn', lookup: 'gate:生门' },
      { label: 'Trực Phù', lookup: 'zhifu' },
    ],
  },
  {
    topic: 'Kiện tụng / hợp đồng / tranh chấp',
    main: 'Khai Môn, Kinh Môn',
    support: 'Thiên Tâm, Trực Phù',
    links: [
      { label: 'Khai Môn', lookup: 'gate:开门' },
      { label: 'Kinh Môn', lookup: 'gate:惊门' },
      { label: 'Thiên Tâm', lookup: 'star:天心' },
      { label: 'Trực Phù', lookup: 'zhifu' },
    ],
  },
  {
    topic: 'Tình cảm / quan hệ',
    main: 'Nam hỏi nữ tham Ất, nữ hỏi nam tham Canh; quan hệ đồng giới ưu tiên Lục Hợp',
    support: 'Nhật can, Thời can',
    links: [
      { label: 'Ất', lookup: 'stem:乙' },
      { label: 'Canh', lookup: 'stem:庚' },
      { label: 'Lục Hợp', lookup: 'deity:六合' },
      { label: 'Nhật can', lookup: 'pillar:日干' },
      { label: 'Thời can', lookup: 'pillar:时干' },
    ],
  },
  {
    topic: 'Tìm người / tìm vật',
    main: 'Thời can và loại tượng của vật',
    support: 'Huyền Vũ, trạng thái môn',
    links: [
      { label: 'Thời can', lookup: 'pillar:时干' },
      { label: 'Huyền Vũ', lookup: 'deity:玄武' },
    ],
  },
];
