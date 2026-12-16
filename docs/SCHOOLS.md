# Khẩu quyết theo hệ phái — kiến trúc 2×2

**Chốt 2026-11-22:**
- **An sao: 2 cách** — `nam-phai-vn` | `trung-chau`
- **Tứ hóa: 2 nhánh luận** — `luong-phai` | `kham-thien` (không đổi an sao)
- **Can Canh: khóa cứng** 太陽祿 / 武曲權 / 太陰科 / 天同忌 (GYWYT); các khẩu quyết Canh khác chỉ giữ làm dữ liệu tham khảo
- Mỗi chiều khẩu quyết còn lại: **chỉ 2 option phổ biến nhất**

Implement: `packages/school-profiles` — `AnSaoOptions` → `toIztroConfig()`.

## Các chiều khẩu quyết (mỗi chiều 2 option)

| Chiều | Option A (mặc định nam-phai-vn) | Option B | iztro map |
|---|---|---|---|
| Độ sáng sao | `QS` 《斗数全书》 | `ZZ` 中州 | `brightness` — TODO trích bảng |
| Khôi việt | `qs1` | `qs2` | chưa mở — patch |
| Thiên mã | `year-branch` chi năm | `month-branch` chi tháng | chưa mở — patch |
| Thiên không | `normal` | `shun-jia-shi` | chưa mở — patch |
| Triệt không | `double` song tinh | `single` đơn tinh | chưa mở — patch |
| Thiên sứ/thương | `normal` | `zhongzhou` | chưa mở — patch |
| Trường sinh 12 | `yin-yang-shun-ni` | `shui-tu` | chưa mở — patch |
| Giờ tý muộn | `next-day` | `current-day` | `dayDivide` ✅ |
| Tháng nhuận | `split` phân bán | `next-month` | `fixLeap` chỉ phủ `split` — B cần pre-process |
| Ranh giới năm | `newyear` mùng 1 tết | `lichun` lập xuân | `yearDivide`+`horoscopeDivide` ✅ |
| Thuật toán an sao | `default` | `zhongzhou` | `algorithm` ✅ |

## 2 cách an sao

| Profile | Đặc điểm | Khác default |
|---|---|---|
| `nam-phai-vn` | Tất cả khẩu quyết thông hành (iztro default) | — |
| `trung-chau` | `algorithm=zhongzhou` + độ sáng ZZ + thiên sứ zhongzhou; tam bàn thiên/địa/nhân qua `astroType` | an sao + phụ tinh |

## 2 nhánh tứ hóa (tầng luận — lá số giữ nguyên)

| Nhánh | Kỹ thuật | Nguồn |
|---|---|---|
| `kham-thien` | phi cung tứ hóa theo cung can, tự hóa, lai nhân cung; 13 topics từ sách Hứa Thuyên Nhân | `references/qintian-sihua` |
| `luong-phai` | lộc→kỵ chuyển, kỵ→kỵ chuyển, truy lộc/quyền/khoa/kỵ (chuỗi nhân-quả giữa các cung) | giáo trình 梁若瑜《忌轉忌祿轉忌》+ `references/PurpleStarAstrology` |

Cả 2 nhánh dùng chung `SIHUA_TABLE` (10 can thống nhất); khác nhau ở **tầng luận phía trên lá số**.

### `luong-phai` — ĐÃ IMPLEMENT (`src/luong-phai.ts` + `src/luong-672.ts` + `src/star-xing.ts`)

`analyzeLuongPhai(astrolabe, opts)` trên lá số zh-CN; `opts = {maxHops=2, woGong='tam-phuong', topic='tai'}`.

**Cơ chế nền (Phase A — nguồn đã xác minh):**

- **52 phi hóa**: 12 cung × 4 + sinh niên (can năm) × 4; mỗi flight biết sao/cung đích/tự hóa/đối xung
- **Chuỗi lộc/kỵ chuyển** theo bảng công thức giáo trình《忌轉忌祿轉忌》(周星飛 giảng, nguồn 51xingli/transtar):
  - **Tự hóa không chuyển** (自化祿/忌不可轉忌): chặng đầu tự hóa → không sinh chuỗi, đứng một mình 象義=1
  - **Tượng nghĩa biến thiên theo nguồn**: lộc-chuỗi sinh niên/Mệnh = 3 tượng (S→B | 視同C有祿 | B→C); **lộc-chuỗi 11 cung chỉ 2 tượng** (không có "B lộc C"); kỵ-chuỗi mọi nguồn = 3 tượng
  - **Kết thúc bằng tự hóa kỵ** (逢B自化忌): 2 tượng (S→B, B自化忌) — `dich-tu-hoa-ky`
  - **逢B自化祿/權/科** tại điểm chuyển: +1 tượng mỗi cái — `co-tu-hoa-tai-diem-chuyen`
  - **轉忌回本宮**: tượng cuối "S→S xuyên qua B, xem như S có X" — `chuyen-ky-hoi-nguon`
- **Quy tắc chuyển tiếp/dừng** (khi nào chuỗi đi tiếp): phương tiện chuyển luôn là **kỵ của cung NHẬN** (B), không phải kỵ nguồn. Chuỗi đi tiếp khi kỵ của B lạc cung khác; **dừng** khi: chặng đầu tự hóa (không chuỗi), kỵ của B tự hóa (逢B自化忌 — hàng tản tại B), kỵ của B lạc đối cung B/Di/Phụ Mẫu (忌出 — hàng lộ). **`continueVia`** = kỵ của cung đích cuối: theo `追X必轉忌`, khối lượng tụ tại 落點 (chuỗi + truy) được cung đích chuyển tiếp — chặng tiếp nối của đồ thị khí; `continueVia.isSelf` = tự hóa kỵ → khối tụ lộ ra, không chở tiếp được
- **Kỵ xuất theo Lương**: tự hóa kỵ | kỵ vào đối cung | kỵ vào Di/Phụ Mẫu; còn lại = kỵ nhập
- **Kỵ đếm theo nguồn**: mỗi nguồn chỉ tính 1 kỵ vào đích (chặng vận chuyển trong chuỗi KHÔNG cộng thêm — 轉忌不可以多算一忌); mức hội theo nguồn chính thức **1=勞 lao (khổ/vất/在乎), 2=病 bệnh, ≥3=凶破 hung, ≥4=敗 bại**
- **Truy 2 tầng**: (a) nhóm truy tổng quát — gom theo (hóa × cung × sao), **lộc/quyền/khoa bắt buộc đồng sao** (同星曜) mới 串連一氣, kỵ không cần; (b) truy tại chốt chuỗi (落點) — theo đúng định nghĩa thầy: chuỗi lộc → nguồn khác phát **cát hóa 祿/權/科 lên cùng sao** đang ngồi kỵ chuyển (追祿/追權/追科 = 善因緣匯集: 雙祿交拱/祿權/祿科); chuỗi kỵ → nguồn khác phát kỵ vào cùng đích = 雙忌/多忌匯集
- **Giao 3 dạng**: hỗ hỗ (A↔B), đồng cung (≥2 nguồn cùng hóa vào 1 cung), trên trục (hai đầu đối cung — giao kỵ = bát tự bất hợp giữa 2 cung); kèm 延長象義 (cặp quan hệ sinh ra)
- **Đồng sao đa hóa + 祿隨忌走**: cùng sao nhận ≥2 hóa; cờ cặp `loc-quyen/loc-khoa/quyen-ji/…`; khi lộc+kỵ dính cùng sao → nguồn phát lộc **gia bội thất**, nguồn phát kỵ **gia bội đắc**
- **Chiếu**: lộc/quyền/khoa lạc {Phúc Đức, Phu Thê, Thiên Di} chiếu sang đối cung; kỵ luôn xung
- **Giải kỵ**: cát hóa đến nơi đang ngồi kỵ (per cung, trong `incoming[]`)
- **6 trục kỵ**: lưỡng đầu kiến kỵ + mức 執/病/敗/空 + cờ **nhất khí sinh tử quyết** (trục Phụ–Tật = sinh vị, Huynh–Nô = tử vị)

**Khái niệm phái (Phase A):**

- `TAM_PHUONG` 4 nhóm: Mệnh(汲營, dương) / Phúc(果報) / Điền(收藏, âm) / Giao(人際)
- `WO_GONG_VARIANTS`: mặc định `tam-phuong` = Mệnh tam + Điền tam {命,財,官,田,兄,疾} (theo bản 梁若瑜 trả lời trực tiếp); `luc-noi` = 六內 {命,財,官,田,疾,福}
- `congTong()` 一六共宗 +5 vai trò; `borrowRole()` mượn bàn (vd 夫妻共宗位 = 仆役/交友)
- `TIAN_LUO_DI_VONG`: chi 辰=thiên la, 戌=địa võng — cờ trên `PalaceRef`
- `danhGiaDatSo(f, topic)`: kỵ nhập Điền tam = 藏 đắc / Giao tam = 失 (topic `tai`); topic `nhan-tinh` đảo ngược

**Index 672 tượng nghĩa (Phase B — `luong-672.ts`):**

- `XIANG_672` = 672 key sinh động: sinh niên×4×12 (48) + mệnh×4×12 (48) + 66 cặp×4×2 hướng (528) + tự hóa×12×4 (48)
- `keysFor(analysis)` → key hiện diện trên lá số (điểm nối L3/L4); slot `text` trống — **không nhúng nguyên văn sách 《十二宮六七二象》vì bản quyền**, nội dung luận attach sau từ nguồn được phép
- `star-xing.ts`: ý nghĩa 18 sao tự soạn (tags theo nhóm Lương phái: 感情曜/財星/權星/貴人/動星/口舌/疾厄關)

Verify: **đối chứng khớp 48/48 với `mutagedPlaces()` của iztro** + 11 invariant mới (672 key unique, tam phương phân hoạch, ngã cung 2 variant, cộng tông, thiên la địa võng, sinh–tử trục, truy đồng sao, đắc sở theo topic…). Mẫu: trục Tử Tức–Điền Trạch 5 kỵ mức Không, 8 sao lộc tùy kỵ tẩu, 7 cung giải kỵ.

## Việc còn lại

1. Trích bảng độ sáng QS/ZZ → `Config.brightness` (từ `ziwei-doushu/lib/ziwei/school-tables.generated.ts`).
2. Patch hậu kỳ sao phụ biến thể (khôi việt, thiên mã, triệt không, thiên sứ, trường sinh, thiên không).
3. Engine Lương phái: ~~bản mệnh~~ ✅ Phase A+B xong — **còn Phase C động bàn** (đại hạn/lưu niên/tương ứng 相應 thời điểm) + attach text 672 tượng từ nguồn được phép.
4. Tầng luận khâm thiên: **bản mệnh xong** `src/kham-thien.ts` + tab Khâm Thiên (lai nhân cung theo chi cố định của can năm, hà đồ sinh thái không gian, thể/dụng, tự hóa/thị đồng tự hóa, song tượng + va chạm thể-dụng, hóa kỵ decision tree thu-tàng/quản-thúc/khuy-khiêm/duyên-bạc/xung-mệnh, phi cung tĩnh động hợp tham 12 cung — tượng giải dùng chung kho 672; verify 9 invariant PASS, sinh thái không gian lá số mẫu khớp đúng ví dụ sách Mệnh/Tật/Di/Phụ). **Còn**: đại hạn/lưu niên ứng số (trọng tâm giải tự hóa) + phi cung bát đại nguyên tắc động bàn.
5. Adapter âm lịch VN UTC+7.
6. Kiểm chứng khẩu quyết khôi việt/thiên sứ của Trung Châu (TODO trong profile).

## Ngũ hành sao — tô màu lá số (2026-12)

Bảng chuẩn trong `src/star-wuxing.ts`, theo《紫微斗數全書》卷二〈論諸星分屬南北斗化吉凶並分屬五行第五十九〉+ 卷一〈諸星問答論〉:

- **14 chính tinh**: Tử Vi thổ · Thiên Cơ mộc · Thái Dương hỏa · Vũ Khúc kim · Thiên Đồng thủy(總表 kiêm kim) · Liêm Trinh hỏa · Thiên Phủ thổ · Thái Âm thủy · **Tham Lang mộc+thủy** (希夷: 氣屬木體屬水) · **Cự Môn thủy** (問答 kiêm kim; truyền thống Đài Loan 己土+癸水+辛金; ⚠ iztro core ghi thổ — lệch toàn thư) · Thiên Tướng thủy · Thiên Lương thổ · **Thất Sát kim+hỏa** (總表 火金, hiện đại lấy dương kim làm chính) · Phá Quân thủy
- **Phụ tinh**: Xương kim/Khúc thủy · Tả Phù thổ/Hữu Bật thủy · Khôi Việt hỏa · Lộc Tồn thổ · Mã hỏa · Kình Đà kim · Hỏa Linh hỏa · Không Kiếp hỏa · Loan Hỷ Diêu thủy · Hình hỏa…

Sao lưỡng hành: `primary` tô màu chữ, `secondary` gạch chân (Tham Lang, Thất Sát). Biến thể phái ghi `altNote`, không trộn bảng chính.
Web: `apps/web/src/lib/star-color.ts` — MutationObserver post-process DOM Iztrolabe, toggle "Màu sao theo ngũ hành" + legend. Màu: Mộc #6fc276 · Hỏa #ef5350 · Thổ #d4a94e · Kim #e8e6e0 · Thủy #53b1f0.

## 672 tượng nghĩa — đã có nội dung (2026-12)

`src/luong-672-text.ts` — 672/672 tượng có văn luận tiếng Việt cô đọng (~138k chars), coverage invariant trong verify.mts.

**Nguồn & phương pháp**: full text 《十二宮六七二象》梁若瑜 bản giản thể lưu hành mạng (Scribd) được parse thành 624 entry có cấu trúc (lab/xiang672/) — sách thực chất trình bày 624 mục vì 48 tượng "mệnh hóa" trùng với cặp Mệnh×cung trong 528 hỗ hóa. Nội dung **diễn giải nén tiếng Việt** (2-4 ý chính/tượng, thuật ngữ Hán-Việt chuẩn), không nguyên văn sách bản quyền. 48 tượng menh copy từ cặp Mệnh tương ứng. Pipeline: parse → 12 batch × 52 → assemble.py map đúng id XIANG_672 (quy đổi 交友→仆役, 事业→官禄).

UI: LuongPhaiPanel mục "Tượng 672 hiện diện" render hit kèm nghĩa đầy đủ.

## An sao Trung Châu — nghiên cứu chuẩn Vương Đình Chi (2026-12-14)

Nguồn chuẩn: **王亭之《安星法及推断实例》** (PDF full text — `lab/research/wang-anxing.txt`,
41 khẩu quyết an sao + bảng tra). Đây là giáo trình gốc của Trung Châu phái,
tác giả là đệ tử chính thống — khẩu quyết do chính ông hiệu đính.

### Kết quả kiểm chứng iztro `algorithm:'zhongzhou'` vs chuẩn (probe tự động)

| Nhóm | Kết quả |
|---|---|
| Sao chi năm: Đại Hao, Long Đức, Nguyệt Đức, Niên Giải, Thiên Đức, Kiếp Sát, Hoa Cái, Hàm Trì, Phá Toái, Thiên Không, Phi Liêm — × 12 chi | **132/132 PASS** |
| Sao tháng âm: Thiên Nguyệt, Âm Sát, Thiên Vu, Giải Thần (月解), Thiên Hình, Thiên Diêu — × 12 tháng | **72/72 PASS** |
| Sao can năm: Triệt Không (chính không đơn tinh), Thiên Trù — × 10 can | **20/20 PASS** |
| Thương/Sứ: dương nam âm nữ Thương@Nô Sứ@Tật; âm nam dương nữ hoán đổi — 4 ca | **4/4 PASS** |
| Mệnh chủ theo chi năm (子午安身铃火宿…) | PASS (vd Ngọ→Phá Quân) |
| Vòng thái tuế: vị trí 7 = **Tuế Phá** 岁破 (không phải Đại Hao) | PASS — iztro zz tự đổi |
| Vòng bác sĩ/tướng tiền/trường sinh | khớp khẩu quyết #38-41 |
| Hỏa/Linh: ZZ **luôn đếm thuận** (#13, không có chiều âm-dương như Nam phái) | = iztro mặc định |
| Khôi/Việt: 甲戊庚牛羊… — **trùng thông hành**, không hoán đổi can Canh | = iztro mặc định |
| Ân Quang/Thiên Quý: cả hai **đếm thuận** từ Xương/Khúc (#35) | = iztro mặc định (khác Nam phái VN đếm nghịch) |

→ **iztro zhongzhou là hiện thực trung thành chuẩn Vương Đình Chi** — không cần patch vị trí.
Phần app đã làm riêng: độ sáng ZZ **theo sách gốc tr.101-102** — chỉ 28 sao
(14 chính diệu + Khôi Việt Phù Bật Xương Khúc Lộc Mã + tứ sát không kiếp),
6 thang Miếu/Vượng/Bình/Nhàn/Hãm/Đắc (得地), tạp diệu không xếp độ sáng —
kiểm chứng 336/336 ô khớp bảng 諸星廟陷總表 (lab/verify-zz-brightness2.mjs);
tứ hóa ZZ (Mậu/Canh/Nhâm hóa Khoa khác), Hàm Trì không đổi tên, mực đen.
Chưa implement: độ sáng của chính tứ hóa theo cung (sách tr.102).

### Bảng diff sao — Nam phái VN (mẫu luangiaituvi) ↔ Trung Châu

**Sao Trung Châu CÓ mà lá số Nam phái VN (hiện tại trong app) không an:**
Đại Hao (tạp diệu chi năm) · Long Đức · Nguyệt Đức · Kiếp Sát · Niên Giải (年解 — ZZ
tách Giải Thần thành 2 sao: 年解 theo chi năm + 月解=Giải Thần theo tháng) · Giải Thần ·
Thiên Nguyệt · Thiên Vu · Âm Sát · Thiên Tài · Thiên Thọ · Thiên Quan · Thiên Phúc ·
Thiên Không (天空 theo chi năm — Nam phái VN bỏ, thay bằng cách gọi Địa Không là "Thiên Không") ·
Tuế Kiện/Hối Khí/Quán Tác/Thiên Đức/Bệnh Phù… (vòng thái tuế giữ tên Hán gốc thay vì tên dân gian VN)

**Sao Nam phái VN có mà Trung Châu KHÔNG an:**
Triệt Lộ + Không Vong (ZZ thay bằng **Triệt Không đơn tinh** — chính không theo âm/dương can năm,
không nhập Tuất Hợi) · Quốc Ấn · Đường Phù · Thiên Y · Lưu Hà · LN.Văn Tinh · Thiên La ·
Địa Võng (7 sao đặc trưng trường phái VN) · cách gọi "Đào Hoa" (ZZ gọi **Hàm Trì**, không nhuộm
ngũ hành — mực đen) · tên dân gian vòng thái tuế (Thiếu Dương/Thiếu Âm/Tử Phù/Phúc Đức/Trực Phù)

**Khác biệt vận hành khác (không phải tên sao):**
- Mệnh chủ: ZZ theo **chi năm** · Nam phái theo chi cung Mệnh
- Thiên Sứ/Thương: ZZ hoán đổi vị trí cho âm nam/dương nữ
- Độ sáng: ZZ 5 thang không có Đắc/Lợi/Bất; 留白 (ô trống) thì ẩn
- Hóa Khoa: Mậu→Thái Dương, Canh→Thiên Phủ, Nhâm→Thiên Phủ (thay Hữu Bật/Thái Âm/Tả Phù)
- Tiểu hạn ZZ #44: nam thuận nữ nghịch **không phân âm dương** (trùng thông hành)

### Còn mở (nâng cao — chưa thuộc phạm vi an sao bản mệnh)
- **Tam bàn thiên/địa/nhân** (astroType heaven/earth/human của iztro) — đặc trưng Trung Châu
  dùng khi luận biến hóa, chưa expose UI.
- Lưu diệu ZZ (流昌起巳位顺行/流曲起酉位逆行 — #42 "坊本无年解及流曲此为中州学派传授") —
  lưu Xương/Khúc của ZZ khác thông hành, chỉ dùng khi luận vận, chưa implement.

### Sao lưu Nam phái VN — bổ sung lưu Thiên Khốc / lưu Thiên Hư

Nam phái an thêm **lưu Thiên Khốc/Hư** theo chi lưu niên (ZZ không — danh sách #43
khép kín). Quy tắc giống bản mệnh áp cho chi năm xem: Khốc khởi Ngọ kể Tý đếm nghịch,
Hư khởi Ngọ kể Tý đếm thuận — đối xứng nhau qua trục Tý-Ngọ, năm Tý/Ngọ đồng cung.
Probe natal 12/12 chi khớp engine; verify năm 2026 (Ngọ) cả hai đồng cung tại Tý.

### Sao lưu Trung Châu (2026-12-14 — nghiên cứu《安星法》#42-45 + kiểm chứng)

**Danh sách lưu diệu ZZ là KHÉP KÍN** (#43): 流魁 流钺 流禄 流羊 流陀 **流昌 流曲** + 流四化
— dùng cho cả đại hạn (vận), lưu niên, lưu nguyệt, lưu nhật, lưu thời.
**KHÔNG có**: 流马 (Lưu Mã), 流鸾/流喜 (Lưu Loan/Hỷ), 流年解 — iztro render thừa 3 sao này,
app đã lọc bỏ cho profile trung-chau (ZZ_LUU_DROP trong ziwei.ts). Nam phái giữ nguyên.

**流昌/流曲 — đặc truyền Trung Châu** (#42 "坊本无年解及流曲此为中州学派传授"):
- 流昌 khởi Tỵ thuận hành, 流曲 khởi Dậu nghịch hành, đều **không nhập tứ mộ** (Thìn Tuất Sửu Mùi)
- Bảng chuẩn theo can (kiểm chứng hình 31 trong sách + repo ziwei-doushu):

| can | Giáp | Ất | Bính | Đinh | Mậu | Kỷ | Canh | Tân | Nhâm | Quý |
|---|---|---|---|---|---|---|---|---|---|---|
| 流昌 | Tỵ | Ngọ | Thân | Dậu | Thân | Dậu | Hợi | Tý | Dần | Mão |
| 流曲 | Dậu | Thân | Ngọ | Tỵ | Ngọ | Tỵ | Mão | Dần | Tý | Hợi |

(Mậu trùng Bính, Kỷ trùng Đinh — 戊己同丙丁; dùng cho mọi tầng vận theo can của tầng đó:
đại hạn theo can cung đại hạn, lưu niên theo can năm…)
- **iztro đã an đúng sẵn bảng này cả ở default lẫn zhongzhou** — kiểm chứng 20/20 × 10 can,
không cần patch.

**流魁钺禄羊陀**: cùng quy tắc bản mệnh theo can của tầng vận — kiểm chứng 50/50 × 10 can PASS.
**流四化**: theo bảng tứ hóa đang chọn (ZZ/pr thường) — engine thừa hưởng config, kiểm chứng
năm Canh: Khoa = Thiên Phủ khi bật ZZ ✓.

**Vòng lưu**: chuẩn có bảng 流年岁前诸星 + 流年将前诸星 (bảng 18/19) — hai vòng tuế/tướng tinh
tái an theo chi lưu niên. App hiện trích 3 tuế quân (Thái Tuế/Tang Môn/Bạch Hổ) + lưu Hàm Trì
— đều là thành viên vòng chuẩn. Mở rộng hiển thị đủ 24 sao vòng lưu: chưa implement
(lệ sách ZZ vốn không viết sao lưu lên bàn — 注二, chỉ ghi nhớ khi luận).

**Tiểu hạn ZZ** (#44): 寅午戌人 khởi Thìn, 申子辰 khởi Tuất, 巳酉丑 khởi Mùi, 亥卯未 khởi Sửu
(mộ khố xung), nam thuận nữ nghịch **không phân âm dương** — trùng engine.
