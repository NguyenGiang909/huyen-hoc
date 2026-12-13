# huyen-hoc

Workspace nghiên cứu & fork các engine thuật số: **tử vi đẩu số đa phái** (nam phái, Trung Châu, Nghi Hải Hạ, khâm thiên tứ hóa, Lương phái phi tinh), **đại/tiểu lục nhâm**, **kỳ môn độn giáp (bát môn)**.

## Cấu trúc

```
references/   Upstream clones (read-only, shallow) — xem docs/RESEARCH.md
docs/         RESEARCH.md (khảo sát repo) · SCHOOLS.md (khẩu quyết theo phái)
packages/
  school-profiles/  Hồ sơ hệ phái -> iztro Config + engine Lương phái phi tinh
apps/
  web/          SPA client-side: Tử Vi + Đại/Tiểu Lục Nhâm + Kỳ Môn (Vite + React)
lab/          Smoke tests đã verify từng engine
```

## Web app

```bash
cd apps/web && npm install && npm run dev    # http://localhost:5173
npm run build                                # static dist/ — deploy bất kỳ đâu
```

4 tab, mọi tính toán client-side (không server):
- **Tử Vi Đẩu Số** — `react-iztro` lá số vi-VN + panel **Lương phái phi tinh**
  (52 phi hóa, chuỗi lộc/kỵ chuyển đúng giáo trình《忌轉忌祿轉忌》, truy, giao,
  kỵ đếm 勞病凶敗, lộc tùy kỵ tẩu, 672 tượng index). Chọn hệ phái an sao
  Nam phái VN / Trung Châu; tứ hóa can Canh khóa cứng 陽武陰同.
- **Đại Lục Nhâm** — thiên địa bàn 12 cung (grid 4×4), tứ khóa, tam truyền,
  khóa thể, thần sát. Engine `taibu-core/daliuren` (MIT).
- **Tiểu Lục Nhâm** — 6 cung 大安留連速喜赤口小吉空亡, dây chuyền
  tháng→ngày→giờ + kết quả/bài thi. `taibu-core/xiaoliuren`.
- **Kỳ Môn Độn Giáp** — bàn 3×3 Lạc thư, chuyển/phi bàn, 3 pháp cục
  (sửa bổ/Mao Sơn/tam đẳng), trực phù trực sử, cách cục. `taibu-core/qimen`.
  Lưu ý: timezone xử lý qua shim browser — đối chiếu kỹ trước khi tin tuyệt đối.

## Chạy smoke tests

```bash
# Tử vi (iztro, output tiếng Việt)
cd lab && npm install && node smoke-iztro.mjs

# Lục nhâm + kỳ môn (chạy từ source vendored trong references/kinliuren/src)
cd lab && python smoke_tamthuc.py     # cần: sxtwl ephem (đã cài)

# Verify school profiles
cd packages/school-profiles && npm install && node verify.mts
```

## Quyết định kiến trúc (phương án C — hybrid)

- **Tử vi**: `iztro` (TS, MIT) làm lõi + lớp `school-profiles` config khẩu quyết theo phái.
- **Lục nhâm / kỳ môn**: dùng trực tiếp bản vendored trong `references/kinliuren/src` (Python) làm engine nội bộ; port TS sau.
- **Âm lịch**: cần adapter UTC+7 (lịch VN) — iztro/6tail mặc định UTC+8.

Chi tiết: `docs/SCHOOLS.md`.
