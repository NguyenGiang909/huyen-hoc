# Khảo sát repo mã nguồn mở — Tử vi / Tam thức (lục nhâm, kỳ môn)

> Trạng thái: đã clone tất cả về `references/` (shallow). Engine đã smoke-test chạy được trên máy này: iztro (TS), kinliuren + kinqimen vendored (Python + sxtwl/ephem).

## Tử vi đẩu số — engine

| Repo | Ngôn ngữ | License | Vai trò |
|---|---|---|---|
| `references/iztro` (SylarLong) | TS | MIT | **Engine chính**. i18n vi-VN; `withOptions({config})` hỗ trợ `mutagens`, `brightness`, `yearDivide`, `dayDivide`, `ageDivide`, `horoscopeDivide`, `algorithm=default/zhongzhou` |
| `references/ziwei-doushu` (Renhuai123) | TS/Next.js | MIT (data CC BY 4.0) | **Tham chiếu đa phái**. `lib/ziwei/school-config.ts` hệ thống hóa 10 chiều khẩu quyết; `sihua.ts`, `patterns.ts` (1100+ cách cục); dataset 675k lá số; hệ Nghi Hải Hạ |
| `references/tuvi-neo` (implicit-invocation) | TS | — | Tử vi VN thuần, 140+ sao, dùng `@dqcai/vn-lunar` (UTC+7). AI-gen — chỉ tham khảo |
| `references/lasotuvi` (doanguyen) | Python | MIT | An sao nam phái VN kinh điển (2016–18), code cũ. Fork được cải tiến thành `ansaotuvi` trên PyPI |
| `references/TuViMCP` (nmhaaa3218) | Python | — | MCP server; 51 cách cục Trung Châu, lưu tinh, tuần-triệt kép fix; timezone GMT+7 |
| `references/react-iztro` (SylarLong) | TS/React | MIT | Component lá số: phi cung tứ hóa khi click cung can, vạch tự hóa, chỉ tuyến tam phương |
| Chưa clone | | | `x-haose/x-iztro` (Rust, 716k golden), `spyfree/iztro-py` (pure Py, vi-VN), `0xf3cd/ziwei` (Py, khẩu quyết tường minh), `ziweiknows/ziwei-chart` (GPLv3 — chỉ xem), `xstarust/xstars` (Rust) |

## Nguồn tri thức theo phái

- **Khâm thiên tứ hóa**: `references/qintian-sihua` — 13 methodology topics chưng cất từ sách Hứa Thuyên Nhân; nhấn mạnh dùng text-pan chứ không đọc ảnh.
- **Lương phái phi tinh**: `references/PurpleStarAstrology` — mirror site chính thức Lương Nhược Du (`Knowledge.html`): lộc chuyển kỵ, kỵ chuyển kỵ, truy lộc/quyền/khoa/kỵ. **Không có engine open-source** → phải tự encode trên API phi cung của iztro.
- **Nam phái**: bảng tứ hóa thông hành khớp giữa iztro `heavenlyStems.ts` ↔ ziwei-doushu `sihua.ts` (đã đối chiếu).

## Tam thức

| Môn | Repo | Ghi chú |
|---|---|---|
| Đại lục nhâm | `references/kinliuren` (kentang2017, MIT) | Python; **vendored trong `src/`**: `kinliuren` (pure stdlib!) + `kinqimen` (đã vá relative import). Cần sxtwl+ephem chỉ để đổi ngày→can chi. Tứ khóa, tam truyền 9 phép, 12 thiên tướng, khóa thể |
| Đại lục nhâm TS | **`liuren-ts-lib`** (npm, dep của taibu) + `references/taibu` domains/daliuren | Engine TS thực tế: trung khí định nguyệt tướng, quý nhân thiên tướng, tứ khóa tam truyền, độn can, hành niên; bảng 720 khóa |
| Tiểu lục nhâm | `references/tyme4ts` (6tail, MIT) + `taibu/xiaoliuren` | `MinorRen` trong tyme; taibu có 3 chế độ giờ (clock/shichen/legacy) |
| Kỳ môn | `references/kinqimen` + bản vendored trong kinliuren/src | thời gia sửa bổ/trí nhuận, khắc gia, kim hàm ngọc kính. `Qimen(y,m,d,h,minute).pan(1|2)`, `.gpan()`, `.overall()` |
| Kỳ môn TS | `references/QiMenDunJia` (MrJelly) + **`taibu/qimen`** | taibu: chuyển bàn/phi bàn, sửa bổ/Mao Sơn/tiết khí tam đẳng phân, cách cục theo《煙波釣叟歌》《遁甲演義》|
| Đa môn TS | `references/stem-branch` (h4x0r, Apache-2.0) | đại lục nhâm + bát tự + lịch JPL-verified; mới |
| Bonus | `references/kintaiyi` + `taibu/taiyi` | thái ất thần số |

## Repo mới nổi (Trending, thêm 2026-11-22)

| Repo | Stars | License | Đánh giá cho mình |
|---|---|---|---|
| `references/ziwei-doushu` (Renhuai123) | **19.2k** (+14k/61 ngày, Trending #8) | MIT + CC BY 4.0 | Đã clone — nguồn taxonomy school-config + dataset |
| **`references/taibu`** (hhszzzz, MingAI) | 787 | app AGPL-3.0; **`packages/core` = MIT** | ⭐ Cover đủ 3 môn TS: ziwei (wrap iztro, config per-call), ziwei-flying-star, daliuren, xiaoliuren, qimen, taiyi + bazi/liuyao/meihua. `ALGORITHM_RULES.md` ghi khẩu quyết — cùng triết lý school-profiles. npm: `taibu-core` v4.1.0, deps `liuren-ts-lib@1.9.0`, `iztro@2.5.4`, `lunar-javascript@1.7.7` |
| `references/Numerologist_skills` (FANzR-arch) | 2.1k | — | AI skills chống hallucination cho kỳ môn/tử vi/bát tự; Python CLI `qimen_cli.py`, `ziwei_cli.py` + references rules — tham khảo cho tầng luận |
| `references/tu-vi-dau-so-research` (duandigi) | mới | — | Agent skill luận tử vi VN có đối chiếu (INGEST/CORE/TOPIC/TIMING/RECTIFY/CRITIQUE) — tham khảo methodology |
| `references/viet-tuvi-engine` (iZenDeveloper) | mới | MIT | Engine TS+Py+WASM chuẩn VN (UTC+7, true solar, `tradition:'vietnamese'`); chưa có sao — cần verify tay |

→ **taibu-core đổi bài toán**: phương án "full TS" từ "phải port kinliuren" thành "có thể dùng/tham chiếu taibu-core + liuren-ts-lib cho lục nhâm, taibu/qimen cho kỳ môn".

## UI có sẵn

| Repo | License | Có gì | Dùng thế nào |
|---|---|---|---|
| `react-iztro` (SylarLong) | MIT | Component `<Iztrolabe/>` chuẩn: grid 4×4 12 cung, sao + tứ hóa + độ sáng + vận hạn; **có locale vi-VN** | Dùng trực tiếp — cùng tác giả iztro, nhận output astrolabe |
| `ziwei-doushu` | MIT | Full Next.js app: ChartBoard/PalaceCell/BirthForm/StarDetailPanel/**ChatPanel (AI luận)**/ShareCardCanvas | Tham khảo layout + copy pattern (MIT); UI tiếng Trung |
| `taibu` app | **AGPL** — chỉ packages/ là MIT | Full app (Next.js + Capacitor mobile): pan display cả 3 môn | Chỉ xem tham khảo thiết kế, **không copy code** |
| `lasotuvi` | MIT | Laravel/Blade UI tử vi VN | Stack PHP — chỉ tham khảo layout |
| Kỳ môn / Lục nhâm | — | **Không có UI open nào** | Tự vẽ: kỳ môn = grid 3×3 cửu cung; lục nhâm = bàn 12 cung + panel tứ khóa/tam truyền — đơn giản hơn lá số tử vi nhiều |

## Âm lịch VN (UTC+7) — điểm mấu chốt

- iztro/6tail lunar/sxtwl đều theo lịch TQ (UTC+8); âm lịch VN lệch ở một số năm (tháng nhuận, ranh ngày).
- Ứng viên adapter: `@dqcai/vn-lunar` (dùng bởi tuvi-neo; fork `@sanphandinh/vn-lunar`), `@min98/vnlunar`, `lunar-vn` (Py), `vn-lunar-calendar` (Rust core).
- Sxtwl có `fromSolar` đơn giản; có thể thêm offset timezone khi tự tính.

## Tài liệu nguồn Lương phái (web, đã dùng cho `luong-phai.ts`)

- **Site chính thức 梁若瑜** `transtar-csft-liang.url.tw` (mục `hot_cg14919` thuật ngữ 1–33): 轉忌=運輸工具不以忌論, 轉忌不可以多算一忌; kỵ đếm 單忌勞/二忌病/三忌凶破/四忌敗; 追祿追權 bắt buộc 同星曜, 追忌 không cần; 追 cũng tất chuyển kỵ; 祿隨忌走 加倍得失.
- **Giáo trình《忌轉忌祿轉忌》** (bản copy 51xingli.com/1945 + m.638300.com): **bảng công thức tượng nghĩa đầy đủ** — lộc-chuỗi sinh niên/Mệnh 3 tượng, **11 cung chỉ 2**; kỵ-chuỗi mọi nguồn 3; 逢B自化忌 = 2 tượng chuỗi dừng; 逢B自化祿 +1; 轉忌回本宮 tượng đặc biệt; **自化祿/自化忌不可轉忌** (đứng một mình).
- **ziweifu.com/ziweizatan/1788** + **DestinyNet topic/189052**: 祿隨忌走 (đồng sao lộc+kỵ: cung phát lộc 加倍之失, cung phát kỵ 加倍之得), 共宗六位 (+5 vai trò), 天羅地網 (辰/戌), 一氣生死訣 (父疾線 sinh, 兄奴線 tu).
- **zgjm.wiki 交忌詳釋**: 交忌 = kỵ hội đồng cung HOẶC hai đầu trục đối (兩頭見忌), 延長象義 (cặp A↔B sinh thêm quan hệ).
- **周星飛《飛星紫微斗數，這樣學最快懂》**(mục 29–32 khóa guoxuezhan): kỵ đếm 1=執 2=病 3=敗 ≥4=空; mỗi nguồn tính 1 (轉忌不可以多算一忌); truy lộc/quyền/khoa **bắt buộc đồng sao** (同星曜) kỵ không cần; truy tại chốt chuỗi chuyển.
- **我宮/他宮**: bản thầy trả lời trực tiếp = **命三方+田三方** {命,財,官,田,兄,疾} (default `tam-phuong`); biến thể mạng 六內 {命,財,官,田,疾,福} (option `luc-noi`).
- Lưu ý bản quyền: 《十二宮六七二象》450 trang **không nhúng nguyên văn** — `luong-672.ts` chỉ sinh khung index 672 key, slot text attach sau từ nguồn được phép.

## Lưu ý vận hành (đã gặp trên máy này)

- Python 3.14: `ephem==4.1.3` (pin của kinqimen) build lỗi → dùng `ephem 4.2.1` + `pip install --no-deps kinqimen kinliuren`; `sxtwl` build từ source OK (có MSVC).
- Wheel PyPI của kinqimen/kinliuren **đóng gói thiếu file** (`import config` bare-import lỗi) → **chạy trực tiếp từ `references/kinliuren/src`** (bản vendored đã vá).
- `bySolar()` của iztro không nhận config per-call → dùng `astro.withOptions({config:{...}})`.
- Node 24 chạy `.ts` native (type-stripping) nhưng import phải ghi đuôi `.ts` thật.

## Nguồn ngũ hành sao (2026-12)

- 《紫微斗數全書》總表 + 問答論 — ziweishuyuan/ziweicn reproductions
- superfate bảng âm dương ngũ hành; zeelive bảng phối can (truyền thống Đài Loan — Cự Môn/Thất Sát khác toàn thư)
- iztro core `data/stars.js` có fiveElements nhưng thiếu/lệch nhiều sao (Thái Dương/Thất Sát rỗng, Cự Môn ghi thổ) → không dùng, tự tra bảng chuẩn

## Nguồn 672 tượng (2026-12)

- 《十二宮六七二象》bản giản thể 133 trang trên Scribd — parse tại lab/xiang672/source-simplified.txt (tham khảo nội bộ, không distribute)
- Cấu trúc sách: 生年四化入十二宮 (48) + tam phương hỗ hóa chéo (528) + tự hóa (48) = 624 mục

## Phân kỳ an Hỏa Tinh – Linh Tinh (2026-12)

Hai phân kỳ độc lập, đã đối chiếu cổ thư + nguồn Việt:

**1. Khởi cung nhóm Tỵ-Dậu-Sửu** — 《Toàn thư》「巳酉丑人卯戌位」Hỏa Mão Linh Tuất; 《Tiệp lãm》「巳酉丑人戌火卯铃」đảo thành Hỏa Tuất Linh Mão (Tiệp lãm tự chú là biết bản Toàn thư). VN: Đắc Lộc theo Tiệp lãm; hocvienlyso.org giải thích bản đảo bằng lý luận tam hợp cục Âm khởi cung Âm. Ba nhóm còn lại hai bản giống nhau: DầnNgọTuất Sửu/Mão · ThânTýThìn Dần/Tuất · HợiMãoMùi Dậu/Tuất. **App cố định theo Toàn thư** (quyết định của user).

**2. Chiều đếm tới giờ sinh** — phái Tàu/iztro luôn thuận (Tiệp lãm 「顺数至本人生时」; Toàn thư không ghi cách đếm); Nam phái theo âm dương: Dương Nam Âm Nữ Hỏa thuận Linh nghịch, Âm Nam Dương Nữ Hỏa nghịch Linh thuận — hai sao luôn ngược chiều nhau. Nguồn đồng thuận: Tân Biên 8.6.3 (trích qua tuvixemtuong.net), thayhungtuvi.com, tuvi9.io.vn, tuvivietnam.vn, tuvi.cohoc.net. Biến thể lẻ bỏ qua: Việt Viêm Tử, Nguyễn Mạnh Long (bị chính giới VN phê không khả tin — cohoc.net).

**Độ sáng**: Hỏa/Linh dùng chung một bảng theo chi (probe iztro): Dần/Ngọ/Tuất Miếu · Tỵ/Dậu/Sửu Đắc · Mão/Mùi/Hợi Lợi · Tý/Thìn/Thân Hãm — dời cung phải tính lại brightness.

Implement: `relocateHoaLinh` trong ziwei.ts — selector "Hỏa Linh" ở tab Tử Vi, mặc định đếm thuận.

## Nguyệt hạn — hai trường phái khởi tháng Giêng (quyết định 2026)

### Phép đếm chung (mọi trường phái giống nhau, chỉ khác điểm khởi)

1. Lấy cung khởi kể là tháng Giêng, đếm NGHỊCH đến tháng sinh âm lịch
2. Tới cung đó kể là giờ Tý, đếm THUẬN đến giờ sinh → cung tháng Giêng của năm (đấu quân)
3. Các tháng sau đi thuận, mỗi cung một tháng

### Hai điểm khởi được implement (selector trong tab Tử Vi)

| Phái | Điểm khởi | Nguồn |
|---|---|---|
| `tieuhan` (mặc định) | Cung **tiểu hạn** của năm xem | Tử Vi Chỉ Nam (Song An Vũ Như Lâm, 1934–36); Tử Vi Đẩu Số Tân Biên cách 1 — tự xếp là "thường dùng" (Vân Đằng Thái Thứ Lang, 1956); Tử vi hàm số (Nguyễn Phát Lộc, 1972); diễn đàn lyso.vn |
| `dauquan` | Cung **lưu Thái Tuế** (chi năm xem) | Sách Hán/Toàn thư, sách Đài Loan/Hồng Kông; chính là công thức iztro tính sẵn trong `horoscope().monthly` (`yearlyIndex - lunarMonth + hourIndex + targetMonth`) |

Nguồn tổng hợp đối chiếu: licham.net/tu-vi/phuong-phap (trích ảnh trang in), aihuyenhoc.com, tuvixemtuong.net/hoc-tu-vi/nguyet-han, hocvienlyso.org.

### Các biến thể KHÔNG implement

- **Tháng Giêng cố định ở Dần** — Tử vi nghiệm lý toàn thư (Thiên Lương). User quyết định BỎ (2026); nhãn "Tháng X" cố định theo chi trên strip đáy lá số cũng đã xóa theo.
- Tân Biên cách 2 (đếm thuận cả tháng lẫn giờ) và cách 3 (tháng Giêng ngay cung tiểu hạn không đếm) — Tân Biên ghi nhưng ít dùng; có thể bổ sung sau nếu cần.

### Chi tiết kỹ thuật

- Tháng sinh hiệu dụng: nếu sinh tháng nhuận sau ngày 15 âm thì cộng 1 (theo iztro).
- Cung tiểu hạn lấy từ `horoscope(year).age` của engine — nhất quán với phần sao lưu.
- Kiểm chứng: `dauquan` khớp chính xác output `monthly` của iztro; `tieuhan` khớp phép đếm trong tài liệu (cùng phép đếm, chỉ đổi điểm khởi).
