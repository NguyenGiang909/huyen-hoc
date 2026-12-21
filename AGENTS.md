# Huyền Học — quy ước làm việc

## Quy tắc của người dùng (standing instructions)
- **Commit + push LUÔN ngay sau khi xong việc** — không cần hỏi xác nhận.
- **Ghi chép phiên vào `docs/PHIEN-LAM-VIEC.md`** (một mục/ngày, mới nhất lên đầu) —
  sổ gộp duy nhất, không tạo file theo ngày. Có phiên song song cùng repo — đọc sổ này
  đầu tiên để biết phiên khác đã làm gì.
- User sửa file giữa chừng: trước khi commit phải `git status`/`git diff` kiểm tra,
  chỉ stage phần việc của mình (selective staging), không cuốn theo việc đang dở của user.
- File scratch trong `lab/` (ảnh png, script .mjs test…) KHÔNG commit.

## Môi trường
- Dev server: `cd apps/web && npm run dev -- --port 5200 --strictPort` → http://localhost:5200
  (hay chết sau vài giờ — nếu puppeteer CONNECTION_REFUSED thì khởi động lại)
- Typecheck: `cd apps/web && npx tsc --noEmit`
- Regression: `cd lab && node verify.mts` (10 tests) — chạy trước mọi commit
- Puppeteer: dùng Chrome `C:/Program Files (x86)/Google/Chrome/Application/chrome.exe`
  (Edge bị lỗi), mỗi script một userDataDir riêng trong lab/
- Commit cần override identity: `git -c user.name=Devin -c user.email=devin@cognition.ai commit`

## Kiến trúc chính
- `apps/web` — React+Vite, 8 tab bộ môn; state tab giữ mount (display:none), input nhớ
  localStorage qua `lib/persist.ts` (usePersistedState)
- Brand chia sẻ (tiêu đề/logo/web) — `lib/chart-title.ts` store ngoài React-tree
- Xuất ảnh PNG: `lib/export-png.ts` (html-to-image, pixelRatio 2); vùng xuất đánh dấu
  `data-png-export` → chuột phải có menu lưu. LƯU Ý: phần tử cuối vùng xuất phải có
  padding dọc — chữ sát mép biên ảnh sẽ bị cắt nửa glyph (foreignObject giãn layout)
- Build desktop: `cd apps/web && npx tauri build` (~4-5 phút) →
  `apps/web/src-tauri/target/release/bundle/nsis/Huyền Học_0.1.0_x64-setup.exe`

## Android APK
- Toolchain đã cài: SDK/NDK 26.1 tại `%LOCALAPPDATA%\Android\Sdk` (env ANDROID_HOME đã setx),
  JDK 21, rust targets 4×`*-linux-android`. Project: `apps/web/src-tauri/gen/android` (committed).
- Build: `cd apps/web && npx tauri android build --apk` (universal 4 ABI, ~40 phút vì cargo compile
  tuần tự từng ABI do file lock — `--target aarch64` chỉ 1 ABI nhanh hơn nhiều).
  Output: `gen/android/app/build/outputs/apk/...` — đã cấu hình signingConfigs release đọc
  `gen/android/keystore.properties` (gitignored) → APK ra đã ký sẵn.
- Keystore NGOÀI repo: `D:\huyen-hoc-keys\huyen-hoc.jks`, pass trong storepass.txt cùng thư mục.
  Mất keystore = user không update được app — phải backup.
- Icon adaptive: nguồn `src-tauri/icons/icon.png` → script gen trong lab (navy #1e1b29 full-bleed,
  glyph 62.5% safe zone). Nền trắng mặc định của `tauri icon` làm icon bị dẹt khi crop tròn.
