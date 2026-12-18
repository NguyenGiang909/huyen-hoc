/** Đại Tượng của 64 quẻ, Việt hóa gọn theo hai phần:
 *  hình tượng toàn quẻ và cách ứng dụng/tu dưỡng tương ứng. */
export interface HexagramXiangVi {
  image: string;
  practice: string;
}

export const HEXAGRAM_XIANG_VI: Record<string, HexagramXiangVi> = {
  乾为天: {
    image: 'Trời vận hành cường kiện, không ngừng nghỉ',
    practice: 'quân tử tự làm mình mạnh lên không dừng',
  },
  坤为地: {
    image: 'Thế đất dày rộng, nâng đỡ vạn vật',
    practice: 'quân tử lấy đức dày để chở vạn vật',
  },
  水雷屯: {
    image: 'Mây và sấm khởi động, sự việc mới mở còn chông gai',
    practice: 'quân tử quy hoạch, dệt nên trật tự từ lúc rối đầu',
  },
  山水蒙: {
    image: 'Dưới núi phun ra dòng suối, vật mới sinh còn mờ mịt',
    practice: 'quân tử dứt khoát hành động để nuôi dưỡng đức',
  },
  水天需: {
    image: 'Mây dâng lên trời, mưa chưa xuống, phải chờ thời',
    practice: 'quân tử ăn uống yến lạc, thản nhiên giữ sức mà chờ',
  },
  天水讼: {
    image: 'Trời và nước đi ngược chiều nhau, dễ sinh tranh tụng',
    practice: 'quân tử khi khởi sự thì lo liệu ngay từ đầu',
  },
  地水师: {
    image: 'Trong đất chứa nước, như trong dân chứa quân đội',
    practice: 'quân tử rộng chứa dân, nuôi dưỡng quần chúng',
  },
  水地比: {
    image: 'Nước bám trên mặt đất, vạn vật thân phụ lẫn nhau',
    practice: 'vua xưa dựng muôn nước, thân phụ các chư hầu',
  },
  风天小畜: {
    image: 'Gió đi trên trời, tụ hợp còn nhỏ, chưa thành mưa',
    practice: 'quân tử tô điểm văn đức của mình',
  },
  天泽履: {
    image: 'Trời ở trên, đầm ở dưới, trên dưới có phân vị',
    practice: 'quân tử phân biệt trên dưới, định rõ chí hướng của dân',
  },
  地天泰: {
    image: 'Trời đất giao nhau, khí thông thuận',
    practice: 'vua điều tiết hoàn thiện đạo trời đất, phụ giúp trời đất để nâng đỡ dân',
  },
  天地否: {
    image: 'Trời đất không giao nhau, khí bế tắc',
    practice: 'quân tử giữ đức thu liễm để tránh nạn, không lấy lộc làm vinh',
  },
  天火同人: {
    image: 'Trời với lửa cùng hướng sáng lên, người hợp nhau',
    practice: 'quân tử phân loại người, biện rõ vật',
  },
  火天大有: {
    image: 'Lửa ở trên trời, chiếu sáng khắp, có nhiều giữ được',
    practice: 'quân tử ngăn điều ác, phát dương điều thiện, thuận mệnh tốt đẹp của trời',
  },
  地山谦: {
    image: 'Trong đất có núi, cao mà giấu thấp',
    practice: 'quân tử giảm nơi nhiều, thêm nơi ít, cân xứng mà ban phát bình đẳng',
  },
  雷地豫: {
    image: 'Sấm vang dậy khỏi đất, vạn vật phấn khởi',
    practice: 'vua xưa làm nhạc để tôn đức, dâng lễ lớn cho Thượng Đế và tổ tông',
  },
  泽雷随: {
    image: 'Trong đầm có sấm, động rồi nghỉ theo thời',
    practice: 'quân tử đến lúc tối thì vào nghỉ ngơi an dưỡng',
  },
  山风蛊: {
    image: 'Dưới núi có gió, vật lâu ngày bị hỏng cần chỉnh lý',
    practice: 'quân tử chấn hưng dân, nuôi dưỡng đức',
  },
  地泽临: {
    image: 'Đất ở trên đầm, chỗ cao lớn đứng gần chỗ thấp',
    practice: 'quân tử giáo hóa không cùng, dung bảo dân vô biên',
  },
  风地观: {
    image: 'Gió đi khắp mặt đất, xem xét được rộng xa',
    practice: 'vua xưa xem xét các phương, quan sát dân mà đặt giáo hóa',
  },
  火雷噬嗑: {
    image: 'Sấm và điện hợp nhau, như miệng cắn qua vật chắn',
    practice: 'vua xưa làm sáng hình phạt, chỉnh đốn pháp lệnh',
  },
  山火贲: {
    image: 'Dưới núi có lửa, ánh sáng tô điểm vẻ bề ngoài',
    practice: 'quân tử làm sáng các chính sự, không dám tùy tiện đoán án',
  },
  山地剥: {
    image: 'Núi bám trên đất, chỗ cao dễ bị bóc mòn',
    practice: 'người trên làm vững chỗ dưới để an cư',
  },
  地雷复: {
    image: 'Sấm ở trong đất, một dương vừa quay lại',
    practice: 'vua xưa ngày chí đóng cửa quan, thương khách không đi, quân vương không xét phương xa',
  },
  天雷无妄: {
    image: 'Sấm đi khắp thiên hạ, vạn vật đều chân thật không vọng',
    practice: 'vua xưa cùng thời vận mà nuôi dưỡng vạn vật',
  },
  山天大畜: {
    image: 'Trời ở trong núi, chứa được rất lớn',
    practice: 'quân tử ghi nhớ nhiều lời và việc xưa để tích lũy đức',
  },
  山雷颐: {
    image: 'Dưới núi có sấm, hình miệng hàm nuôi dưỡng',
    practice: 'quân tử cẩn thận lời nói, tiết chế ăn uống',
  },
  泽风大过: {
    image: 'Đầm chìm lên cây, nước nhiều vượt quá chứa',
    practice: 'quân tử đứng độc lập không sợ, rời đời cũng không u buồn',
  },
  坎为水: {
    image: 'Nước chảy nối tiếp đến, hiểm chồng hiểm',
    practice: 'quân tử giữ đức hành thường xuyên, quen luyện việc giáo hóa',
  },
  离为火: {
    image: 'Ánh sáng hai lần nổi lên, sáng rực bám vào nhau',
    practice: 'bậc đại nhân nối tiếp ánh sáng mà soi bốn phương',
  },
  泽山咸: {
    image: 'Trên núi có đầm, chỗ cao tiếp nhận nước',
    practice: 'quân tử giữ tâm rỗng lặng để tiếp nhận người',
  },
  雷风恒: {
    image: 'Sấm và gió phối hợp nhau, lâu dài không đổi',
    practice: 'quân tử đứng vững, không thay đổi phương hướng',
  },
  天山遯: {
    image: 'Dưới trời có núi, trời lùi xa mà núi không đuổi theo',
    practice: 'quân tử tránh xa tiểu nhân, không thù ghét nhưng giữ nghiêm',
  },
  雷天大壮: {
    image: 'Sấm vang trên trời, dương khí đang lớn mạnh',
    practice: 'quân tử không làm điều phi lễ',
  },
  火地晋: {
    image: 'Ánh sáng xuất hiện trên đất, càng lên càng sáng',
    practice: 'quân tử tự làm sáng đức sáng của mình',
  },
  地火明夷: {
    image: 'Ánh sáng chìm vào trong đất, cái sáng bị thương tổn',
    practice: 'quân tử đứng giữa quần chúng thì che sự sáng ngoài mà vẫn giữ sáng trong',
  },
  风火家人: {
    image: 'Từ lửa sinh ra gió, trong nhà có trật tự ảnh hưởng ra ngoài',
    practice: 'quân tử nói có nội dung, làm có thường trình',
  },
  火泽睽: {
    image: 'Lửa bốc lên, đầm thấm xuống, hai vật khác hướng',
    practice: 'quân tử ở chung hòa mà vẫn giữ khác biệt',
  },
  水山蹇: {
    image: 'Trên núi có nước, đường đi hiểm trở khó tiến',
    practice: 'quân tử xét lại thân mình mà tu dưỡng đức',
  },
  雷水解: {
    image: 'Sấm và mưa nổi lên, khí đông giải tán',
    practice: 'quân tử tha thứ lỗi quá, khoan hồng tội phạm',
  },
  山泽损: {
    image: 'Dưới núi có đầm, trũng bị bào mòn để nuôi cao',
    practice: 'quân tử chế ngự cơn giận, kiềm chế ham muốn',
  },
  风雷益: {
    image: 'Gió và sấm trợ lực nhau, cùng gia tăng',
    practice: 'quân tử thấy điều thiện thì đổi theo, có lỗi thì sửa',
  },
  泽天夬: {
    image: 'Nước đầm dâng lên trời, lớn mạnh phải quyết đoán',
    practice: 'quân tử ban ân xuống dưới, kiêng ỷ lại vào đức riêng',
  },
  天风姤: {
    image: 'Dưới trời có gió, gặp gỡ lan khắp',
    practice: 'vua ban lệnh truyền khắp bốn phương',
  },
  泽地萃: {
    image: 'Đầm nước tụ trên đất, vạn vật tề tựu',
    practice: 'quân tử sửa binh khí, đề phòng điều bất ngờ',
  },
  地风升: {
    image: 'Trong đất mọc lên cây, từ nhỏ tiến lên cao',
    practice: 'quân tử thuận theo đức, tích nhỏ thành cao lớn',
  },
  泽水困: {
    image: 'Đầm không còn nước, khô cạn bị khốn',
    practice: 'quân tử liều thân để làm trọn chí hướng',
  },
  水风井: {
    image: 'Trên gỗ có nước, giếng nuôi người không cạn',
    practice: 'quân tử khuyến lao dân, khuyên họ giúp nhau',
  },
  泽火革: {
    image: 'Trong đầm có lửa, nước lửa bức nhau phải thay đổi',
    practice: 'quân tử chỉnh lịch pháp, làm sáng thời tiết',
  },
  火风鼎: {
    image: 'Trên gỗ có lửa, đỉnh nấu chín vật để nuôi người',
    practice: 'quân tử đứng đúng vị trí, giữ vững sứ mệnh',
  },
  震为雷: {
    image: 'Sấm nối tiếp sấm, chấn động lớn',
    practice: 'quân tử vì sợ hãi mà tu sửa, xem xét lại mình',
  },
  艮为山: {
    image: 'Hai núi đứng cạnh nhau, vững nhiên dừng lại',
    practice: 'quân tử suy nghĩ không vượt khỏi vị trí của mình',
  },
  风山渐: {
    image: 'Trên núi có cây, mọc cao từ từ',
    practice: 'quân tử an ở đức hiền, làm tốt phong tục',
  },
  雷泽归妹: {
    image: 'Trên đầm có sấm, cảm động mà đi theo, dễ trật chính vị',
    practice: 'quân tử biết giữ trọn kết cục, thấy rõ điều khuyết hại',
  },
  雷火丰: {
    image: 'Sấm và điện cùng đến, sáng động cực lớn',
    practice: 'quân tử phán đoán kiện tụng, thi hành hình phạt',
  },
  火山旅: {
    image: 'Trên núi có lửa, cháy qua rồi đi, như khách lữ hành',
    practice: 'quân tử sáng suốt thận trọng khi dùng hình phạt, không để vụ án kéo dài',
  },
  巽为风: {
    image: 'Gió nối gió, nhu thuận mà thấm vào từng nơi',
    practice: 'quân tử nhân thế đó truyền mệnh lệnh và thi hành việc',
  },
  兑为泽: {
    image: 'Hai đầm nối nhau, nước tương trợ tươi vui',
    practice: 'quân tử cùng bạn bè học tập rèn luyện',
  },
  风水涣: {
    image: 'Gió đi trên nước, sóng tản ra bốn phía',
    practice: 'vua xưa dâng lễ Thượng Đế, lập miếu thờ để tụ lòng người',
  },
  水泽节: {
    image: 'Trên đầm có nước, đầy rồi phải biết giới hạn',
    practice: 'quân tử đặt ra số đo, luận xét đức hành',
  },
  风泽中孚: {
    image: 'Gió đi trên đầm, khí thấm vào trong, thành tín cảm hóa',
    practice: 'quân tử cân nhắc kiện tụng, khoan xét án tử',
  },
  雷山小过: {
    image: 'Trên núi có sấm, tiếng động nhỏ đi qua',
    practice: 'quân tử hành động hơi quá cung kính, tang sự hơi quá ai thương, dùng tiền hơi quá tiết kiệm',
  },
  水火既济: {
    image: 'Nước ở trên lửa, nấu chín vừa đúng, việc đã thành',
    practice: 'quân tử nghĩ trước tai họa mà phòng bị từ sớm',
  },
  火水未济: {
    image: 'Lửa ở trên nước, hai khí chưa giao, việc chưa thành',
    practice: 'quân tử cẩn thận phân biệt vật và đặt chúng đúng phương vị',
  },
};
