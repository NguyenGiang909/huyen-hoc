# Phiên làm việc — sổ gộp Huyền Học (newest first)

Sổ này gom toàn bộ lịch sử các phiên làm việc (kể cả phiên song song) vào MỘT file.
Quy ước: mỗi phiên/ngày một mục, mới nhất lên đầu. Sau mỗi phiên làm việc phải cập nhật sổ này.
Nguồn dựng lần đầu (20/12): git log 68 commit + docs/GIT-REFLOG-archive.txt (lịch sử 22/11 trước re-init) + tri thức tổng kết các thread.

---

## 21/12/2026 — Mobile fit + chuẩn bị đóng gói Android

**Responsive mobile (390px) — commit `857ce6e`, `2d0dad3`, `0889c64`:**
- Nav 8 tab cuộn ngang — trước đẩy cả trang rộng 668px (thủ phạm chính mọi tràn vỡ)
- **Quyết định thiết kế quan trọng: scale poster, KHÔNG xếp dọc.** User chốt hướng "co khoảng cách / giảm cỡ chữ, không xuống hàng tè le". Cơ chế `useFitZoom` (lib/fit-zoom.ts): zoom tỉ lệ toàn khối theo chiều rộng chứa — zoom ảnh hưởng layout nên cha tự co chiều cao, khác transform. Desktop đủ rộng → zoom 1 không đổi gì.
- Khung Lục Hào/Mai Hoa: thiết kế 760px, scale vừa mọi độ rộng (390→0.49, cột hẹp 688→0.91). Hai bảng hào luôn cạnh nhau y hệt desktop.
- Bàn Đại Lục Nhâm: zoom 607px design — tránh chồng lấn chữ trung tâm (co từng ô là vỡ).
- **Xuất PNG reset zoom về cỡ thiết kế trong lúc render** (lib/export-png.ts qua data-fitzoom) — ảnh từ điện thoại vẫn 1520px nét. Lỗi đã bắt: reset zoom mà width về auto thì frame co theo parent → PNG nhỏ mờ.
- Hết cắt chữ trong bảng: font th 12/td 12.5 ở cỡ thiết kế, nét hào bảng 44px, cân lại tỉ lệ cột (Hào phải 27→16%, Quái thân có width riêng) — probe scrollWidth/clientWidth xác nhận 0 ô tràn.
- Bát tự header wrap + lưu niên 5×2; tử vi lp-wrap bỏ min-width 420; bảng tra mai hoa cuộn ngang trong vùng chứa.
- Bài học cascade: media query phải đặt CUỐI file (block mobile tổng hợp cuối styles.css).
- Regression 10/10 PASS sau mỗi commit.

**Android APK đang làm:**
- Toolchain: JDK 21 có sẵn; cài Android cmdline-tools + platform-tools + platforms;android-34 + build-tools 34 + NDK 26.1.10909125 vào `%LOCALAPPDATA%\Android\Sdk` (setx ANDROID_HOME). Rust targets aarch64/armv7/i686/x86_64-linux-android.
- Lỗi đã gặp: chạy 2 rustup song song → rollback lỗi rename file — chỉ chạy 1 cái, tuần tự.
- `npx tauri android init` xong — project ở `apps/web/src-tauri/gen/android` (đã commit, keystore.properties gitignored).
- **APK đầu tiên build + ký + verify xong**: `D:\huyen-hoc-keys\Huyen-Hoc-0.1.0.apk` (46MB universal 4 ABI). Rust .so nhúng frontend — không có file assets riêng, bình thường với Tauri mobile.
- Keystore `D:\huyen-hoc-keys\huyen-hoc.jks` + pass trong storepass.txt cùng thư mục — **NGOÀI repo, phải backup thủ công**; mất thì người dùng không update được mà phải gỡ cài lại. Validity 30 năm.
- build.gradle.kts đã thêm signingConfigs release đọc keystore.properties — các lần build sau tự ký.
- Frontend dist chưa đóng gói mới nhất vào APK? APK build chạy beforeBuildCommand npm run build — nên đã gồm mobile fit mới nhất.
- Chưa test thiết bị thật: loại trừ rủi ro PNG export download trên Android WebView (showSaveFilePicker không có, fallback <a download> — cần test).
- Tối ưu treo: strip symbols/lto chưa bật.
- **Icon adaptive đã sửa** (21/12 chiều): APK đầu dùng icon template Tauri mặc định + nền trắng — crop tròn bị dẹt. Làm lại từ icon Bắc Đẩu gốc: navy #1e1b29 full-bleed + glyph 62.5% safe zone, gen bằng PIL vào cả gen/android/res lẫn src-tauri/icons/android. Commit icons đã push.
- **Release v0.1.0 đã có 2 asset Android+Windows**: `Huyen-Hoc-0.1.0-arm64.apk` (13.6MB, chỉ arm64 — chiếm ~99% máy thật) + setup.exe Windows. Build arm64 chỉ 1.5 phút khi cargo fresh; universal 40+ phút vì cargo compile tuần tự 4 ABI do file lock.
- Lưu ý build: `tauri android build --target aarch64` GHI ĐÈ cùng thư mục output universal — file universal thật phải build riêng nếu cần. Hiện chỉ phát hành bản arm64.

---

## Trạng thái hiện tại (chốt 20/12/2026)

**App desktop (Tauri) + web, 8 tab, mọi tính toán client-side:**

| Tab | Tính năng |
|---|---|
| Tử Vi Đẩu Số | Lá số tam hợp dạng giấy in (tiểu hạn chân cung, trường sinh, band trống cung vô chính diệu, overlay Triệt Không 2 cung); hệ phái Nam phái VN / Trung Châu (độ sáng 5 thang chuẩn sách); tứ hóa phổ thông/Trung Châu; xem đại hạn/lưu niên/nguyệt hạn; panel Lương phái phi tinh (52 phi hóa, chuỗi lộc/kỵ giáo trình, 672 tượng); tra cứu tứ hóa sao×hóa; logo + tiêu đề tùy biến trong mệnh bàn; xuất PNG |
| Khâm Thiên | Lá số tứ hóa phi tinh có mũi tên tự hóa/phi cung vẽ SVG, bấm cung xem 4 hóa phi; phân tích Hứa Thuyên Nhân đầy đủ: lai nhân cung, hà đồ ngũ trục, lục nội/ngoại, song tượng (6/6 cặp), hóa kỵ decision tree; coverage tra 48/48 sinh niên × 12 cung, 528/528 phi cung, 48/48 tự hóa; xuất PNG (đã sửa lỗi cắt legend) |
| Bát Tự | Header kiểu in ấn nguahanh.net (logo trái, tên quán, thông tin căn phải có nhãn); mệnh bàn Năm-Tháng-Ngày-Giờ; quan hệ trụ 15 loại (ám hợp, tự hợp, cung hợp, bán hợp, tam hội…) xếp 2 cột; đại vận kèm khoảng tuổi + lưu niên 10 năm/vận; xuất PNG cân đối full-width |
| Đại Lục Nhâm | Thiên địa bàn 12 cung, tứ khóa tam truyền, khóa thể, thần sát |
| Tiểu Lục Nhâm | 6 cung, dây chuyền tháng→ngày→giờ |
| Kỳ Môn | Bàn 3×3 Lạc thư, chuyển/phi bàn, 3 pháp cục; **tra cứu nhanh theo cung** (bấm cung/môn/sao/thần xem không vong, môn phá, nhập mộ, sinh khắc, cách cục, loại tượng bát môn, dụng thần theo việc) |
| Lục Hào | Gieo xu/theo giờ/chọn quẻ; khung Trang Dịch Quái kiểu Kinh Dịch Hội (nạp giáp, lục thân, thế ứng, phục thần, lục thú, thần sát, hào động đỏ + dấu ×/○); panel dụng thần hữu/vô khí + ứng kỳ |
| Mai Hoa | Theo giờ/seri tiền; khung nạp giáp chung với Lục Hào; Thể-Dụng-Hỗ-Biến, quẻ tĩnh đủ 2 ô; **tra tượng pháp**: Đại Tượng 64 quẻ Việt hóa, ăn uống/tượng vật theo cung họ quẻ, 13 loại chiêm |

**Hệ thống chung:**
- Branding: logo mặc định gói sẵn + ô trang web ở cả 4 lá số, đổi một chỗ đồng bộ hết (`lib/chart-title.ts` store ngoài React-tree)
- Nhớ lá số đang xem: mọi input 8 tab + tab đang mở persist localStorage (`lib/persist.ts`) — mở lại app khôi phục nguyên trạng
- Chuột phải lên vùng `data-png-export` → menu Lưu ảnh PNG với dialog Save As thật (showSaveFilePicker)
- Theme sáng/tối nhớ lựa chọn; layout Lục Hào/Mai Hoa 2 cột (khung quẻ 832px trái, tra cứu phải)

---

## Phiên 20/12 — Branding hoàn chỉnh, layout 2 cột, nhớ lá số, app desktop đóng gói

**Làm trong phiên chính (chuỗi thread hiện tại):**
- Hệ thống branding theo mẫu nguahanh.net: logo trong vùng xuất ảnh mọi lá số; logo mặc định bundle sẵn (`assets/logo.png` inline); LogoPicker + BrandWebInput dùng chung 4 tab; header bát tự kiểu in ấn (logo 68px + tên quán + thông tin căn phải); logo lục hào/mai hoa 78px trong vùng trống phải header khung quẻ (nhiều vòng chỉnh vị trí theo feedback); logo tử vi 50px trên tiêu đề mệnh bàn
- Cân đối bát tự xuất ảnh: bảng tứ trụ full-width, grid đại vận/lưu niên, khoảng tuổi "8–17t / 1997"
- Khôi phục dấu × đỏ hào động bản quẻ + ○ biến quẻ (mất từ đợt rework khung)
- Layout 2 cột Lục Hào/Mai Hoa: frame trái, tra cứu phải (tách `YongShenPanel` khỏi `LiuyaoFrame`)
- Nhớ lá số đang xem: `usePersistedState` chung, áp App (birth/profile/cal/zzSihua/tab) + input 6 tab còn lại; verify reload khôi phục đúng
- Sửa legend Khâm Thiên bị cắt nửa chữ khi xuất PNG — nguyên nhân padding dọc = 0, chữ khít biên ảnh, foreignObject giãn layout là mất nửa glyph; fix bằng slack 14px (bài học cho mọi vùng xuất ảnh)
- Chuột phải → Save As: nghiên cứu xong `showSaveFilePicker` đủ dùng cho Chrome/Edge/WebView2, không cần plugin Tauri
- AGENTS.md: quy ước commit luôn không hỏi + lệnh verify + kiến trúc
- Build Tauri thành công: `Huyền Học_0.1.0_x64-setup.exe` 4.1MB gom toàn bộ (lần build 19:08; exe đang chạy khóa file → phải đóng trước khi rebuild)

**Làm ở phiên song song (cùng ngày, commit 18:32):**
- Kỳ Môn tra cứu nhanh theo cung (`8c43bc3`) — engine deriveQimenPalace đủ dữ kiện; bấm cung/Trực Phù/Trực Sử/trụ can/bát môn xem chi tiết; xử lý trung cung chuyển bàn, Hư Trung phi bàn
- Bát Tự quan hệ trụ 2 cột (`4a1c7ed`) — lá số xuất PNG đỡ dài; sửa khoảng trắng dính chữ can chi tự hợp

**Quyết định phát hành:** ban đầu định giữ private vì history có nguyên văn sách bản quyền (PDF Vương Đình Chi, bản dịch Việt Lương Nhược Du); **sau đó Yang chốt PUBLIC luôn** (tài liệu loại này lưu hành rộng trong cộng đồng, chấp nhận rủi ro DMCA — nếu bị claim thì xóa file sau). Repo public 20/12: https://github.com/NguyenGiang909/huyen-hoc — link release đã kiểm chứng tải công khai không cần đăng nhập. Bài công bố ở `docs/BAI-CONG-BO.md` đã cập nhật link thật (release page + mã nguồn).
File cài đã up lên **GitHub Release v0.1.0** (asset `Huyen-Hoc-0.1.0-setup.exe`, đổi tên ASCII vì GitHub cắt dấu): https://github.com/NguyenGiang909/huyen-hoc/releases/tag/v0.1.0 — LƯU Ý repo private nên link chỉ tải được khi có quyền truy cập repo; muốn public link phải public repo hoặc share Drive. Build release mới: copy exe ra tên ASCII trước khi `gh release upload` (GitHub cắt ký tự Unicode trong tên asset).

**Việc treo cuối ngày:** 12 đoạn luận lai nhân cung Khâm Thiên (nhỏ, đã bàn chưa làm); tầng ứng kỳ động bàn (Phase C LUAN.md); tam hợp chưa có tra cách cục — nguyên liệu 51 cách cục Việt sẵn trong `references/TuViMCP/tuvi_mcp/_data/cach_cuc.json`.

## Phiên 18/12 — Tra sách Mai Hoa, chuột phải lưu ảnh, quẻ đề thẳng hàng

- `meihua-xiang.ts` Đại Tượng 64 quẻ Việt hóa (hình tượng + tu dưỡng); `meihua-zhanlei.ts` vạn vật loại chiêm 13 loại theo quái; bảng tượng pháp có ô loại chiêm theo cung họ quẻ
- Chuột phải vùng `data-png-export` → menu lưu PNG — áp khung quẻ + lá số tam hợp + khâm thiên; cơ chế mở rộng chỉ cần gắn attribute
- Thanh quẻ bản về đúng trục giữa (tên quẻ/quẻ đề thẳng hàng); cân nhãn Thể/Dụng — bài học: không đẩy phần tử phụ vào flow làm xô trục quẻ, dùng absolute

## Phiên 17/12 — Khung Trang Dịch Quái Kinh Dịch Hội, quẻ đề chuẩn

- Lục Hào + Mai Hoa dùng chung `LiuyaoFrame`: khung viền trang trí, nạp giáp đầy đủ (lục thân/can chi/phục thần/tuần không/lục thú/thần sát) — engine probe: tên quẻ mai hoa ↔ liuyao findHexagram, thần sát theo hào
- Quẻ đề: sửa toàn bộ 64 danh hiệu theo chuẩn Hán Việt gốc
- Quẻ tĩnh hiển thị đủ 2 ô quẻ (không phải 1 ô như quẻ động)
- Tiêu đề lá số tùy biến từ panel điều khiển (chia sẻ tử vi/khâm thiên); letter-spacing giảm 4px→1px; xóa footer thông tin repo

## Phiên 16/12 — Bát Tự rework lớn, dịch hết Hán ngữ, độ sáng chuẩn sách

- Bát Tự: mệnh bàn Năm-Tháng-Ngày-Giờ, thập thần gộp ô, dịch hết Hán ngữ; quan hệ trụ đủ 15 loại; đại vận trước quan hệ trụ + lưu niên 10 năm từng vận; nút lưu PNG + hàng thông tin sinh
- Mai Hoa mệnh bàn kiểu diễn đàn VN: hình quẻ thật, Thể/Dụng trên quái, tiến trình Bản-Hỗ-Biến
- Nam phái: độ sáng 5 thang chuẩn Thái Thứ Lang (thay hệ QS 7 thang); Trung Châu: độ sáng đối chiếu sách gốc Vương Đình Chi tr.102 — gỡ 30 tạp diệu không có trong sách
- Lục Hào: bộ chọn hào động trực quan; fix dropdown biến quẻ thiếu 47/64 quẻ (tên phồn thể vs giản thể — findHexagram chỉ nhận giản thể)
- Dịch hết tiếng Trung sót trên UI: phiên âm Hán-Việt + dịch tự nhiên theo tầng (`hanviet-chars.ts`)
- An sao Đẩu Quân cả Nam phái lẫn Trung Châu; dòng năm hạn trung cung ghi thêm số tuổi

## Phiên 15/12 — Lưu PNG lần đầu, tách chính/phụ tinh

- Chức năng lưu lá số thành ảnh PNG (tiền thân export hiện nay)
- Tách chính/phụ tinh, chừa band trống cho cung vô chính diệu; tỷ lệ chữ header cung (tên cung nhỉnh hơn can chi/đại hạn)
- Lưu trữ script kiểm chứng + dọn artifact trung gian — sinh `docs/GIT-REFLOG-archive.txt`

## Phiên 14/12 — Trung Châu chuẩn Vương Đình Chi, theme sáng/tối (ngày git re-init)

- Kiểm chứng toàn bộ an tinh pháp Trung Châu theo sách Vương Đình Chi; fix rò tên vòng Thái Tuế; vòng tướng tinh 将前十二神 (khẩu quyết #40); Tuế Kiện → Thái Tuế theo khẩu quyết
- Nam phái: sao lưu chuẩn (gỡ Lưu Mã/Loan/Hỷ/Niên Giải ngoài chuẩn); thêm lưu Thiên Khốc/Hư; bộ ba sao Giải (Giải Thần/Thiên Giải/Địa Giải)
- Tiểu hạn góc trái chân cung theo lệ lá số giấy + tô nổi tuổi năm xem vận; đại hạn đầy đủ; overlay Triệt Không nối 2 cung
- Dropdown tứ hóa phổ thông/Trung Châu; theme sáng/tối toggle ☀/☾
- Độ sáng ZZ 5 thang (Miếu/Vượng/Bình/Nhàn/Hãm) — commit đầu tiên của git history hiện tại

## Giai đoạn đầu 22/11–13/12 (dựng lại từ reflog archive + docs — git cũ đã mất)

- **22/11**: khởi tạo workspace — khảo sát repo + baseline 3 engine (iztro tử vi, taibu-core lục nhâm/kỳ môn); chốt kiến trúc school-profiles 2×2 (2 cách an sao × 2 nhánh tứ hóa); nối 4 repo references; LUAN.md gap-analysis tầng luận giải tách khỏi engine an sao
- **22/11–cuối 11**: engine Lương phái phi tinh đầy đủ — chuỗi hóa 忌轉忌祿轉忌 đúng giáo trình, continueVia 追X必轉忌, truy/giao/kỵ đếm/lộc tùy kỵ tẩu, 672 tượng index; nâng cấp Phase A+B theo tài liệu nguồn
- **Đầu 12**: engine Khâm Thiên Hứa Thuyên Nhân (lai nhân cung, phi cung bát đại nguyên tắc, hóa kỵ decision tree, ~30 song tượng); tái sử dụng 672 tượng Lương phái cho khâm thiên (cùng hệ phi cung); lá số tam hợp dạng giấy in thay react-iztro; `sihua-meanings.ts` ý nghĩa sao×hóa + SihuaLookup; kho references qintian-sihua (13 topics methodology), ziwei-doushu (1100+ rules cách cục), TuViMCP (51 cách cục Việt)
- Ghi chú: git re-init 14/12 làm mất history chi tiết giai đoạn này — chỉ còn 9 commit 22/11 trong reflog archive

---

## Quyết định/bài học then chốt (tham chiếu nhanh)

1. **Kiến trúc 2×2**: an sao (Nam phái VN | Trung Châu) độc lập tứ hóa (phổ thông | Trung Châu) — `packages/school-profiles`
2. **Tượng chia sẻ liên phái**: 672 tượng văn Lương Nhược Du dùng chung cho Khâm Thiên (cùng hệ phi cung) — chấp nhận được nhưng cần ghi nhận không phải văn Hứa Thuyên Nhân nguyên bản
3. **Xuất PNG**: vùng xuất phải có padding dọc ở phần tử cuối — chữ sát biên ảnh sẽ bị cắt glyph do foreignObject giãn layout
4. **Không đẩy phần tử phụ vào flow khung quẻ** — absolute positioning cho dấu ×/○/nhãn, giữ trục giữa figure
5. **Persist input, không persist output** — output tự tính lại từ input nên luôn đúng engine mới nhất
6. **findHexagram chỉ nhận tên giản thể** — bảng chọn phải lấy từ HEXAGRAMS của engine, không hardcode phồn thể
7. **Tab giữ mount** (display:none) + useMemo panes — state không reset khi chuyển tab, tránh render lại 8 bộ môn
8. **Selective staging**: user sửa file giữa chừng — chỉ stage hunk việc mình, không cuốn việc đang dở của user/phiên khác; file scratch `lab/` không commit
9. **Engine taibu-core** cần shim `node:crypto` cho browser (seed truyền sẵn); timezone xử lý qua shim — đối chiếu kỹ trước khi tin tuyệt đối
10. **Lịch âm 2 hệ**: VN điểm sóc UTC+7 (Hồ Ngọc Đức) vs TQ engine gốc UTC+8 — dùng chung mọi bộ môn

## Kho tham khảo trong repo (chưa khai thác hết)

- `references/qintian-sihua/references/` — 13 topics methodology Khâm Thiên (tiếng Trung, chưa Việt hóa thành text tra)
- `references/TuViMCP/tuvi_mcp/_data/cach_cuc.json` — **51 cách cục tam hợp tiếng Việt hoàn chỉnh** (mô tả, lý do thành cục, cổ ca phiên âm, bình chú) — sẵn dùng nhất cho tầng tra tam hợp
- `references/ziwei-doushu` — 1100+ rule cách cục + dataset 675k văn luận (tiếng Trung, CC BY 4.0) — cần Việt hóa
- `docs/LUAN.md` — gap-analysis tầng luận giải; `docs/SCHOOLS.md` — khẩu quyết theo phái; `docs/RESEARCH.md` — khảo sát repo upstream

## Việc đang treo (cập nhật 20/12)

1. **Tam hợp chưa có tầng tra/luận** — nối cach_cuc.json: engine match lá số → cách cục → hiển thị văn luận + cổ ca trong tab Tử Vi
2. **12 đoạn luận lai nhân cung** Khâm Thiên (app tính đúng nhưng chưa có text) — nhỏ, làm nhanh
3. **Tầng ứng kỳ động bàn** (đại hạn/lưu niên gặp tự hóa) — Phase C LUAN.md, việc lớn
4. Bundle JS 6.4MB — chưa cần tối ưu cho desktop nhưng nếu deploy web công khai nên code-split
5. Màn hình hẹp <1400px: layout 2 cột chưa có breakpoint xếp dọc
