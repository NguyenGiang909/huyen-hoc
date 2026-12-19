import { useSyncExternalStore } from 'react';
import defaultLogo from '../assets/logo.png?inline';

/** Tiêu đề lá số chia sẻ giữa Tử Vi tam hợp và Khâm Thiên — một ô nhập ở
 *  tab nào cũng cập nhật cả hai lá số, nhớ localStorage qua reload.
 *  Store ngoài React-tree: đổi tiêu đề không làm các tab khác render lại. */
const KEY = 'ziwei-chart-title';

function load(): string {
  try {
    const raw = localStorage.getItem(KEY);
    return raw != null ? (JSON.parse(raw) as string) : '';
  } catch { return ''; }
}

let current = load();
const subs = new Set<() => void>();

export function setChartTitle(v: string) {
  current = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ignore */ }
  subs.forEach((f) => f());
}

export function useChartTitle(): [string, (v: string) => void] {
  const v = useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => current,
  );
  return [v, setChartTitle];
}

// ─── Logo lá số — dataURL, chia sẻ Tử Vi / Bát Tự ───────────────────────

const LOGO_KEY = 'hh-chart-logo';

function loadLogo(): string {
  try {
    const raw = localStorage.getItem(LOGO_KEY);
    return raw != null ? (JSON.parse(raw) as string) : '';
  } catch { return ''; }
}

let logo = loadLogo();

export function setChartLogo(v: string) {
  logo = v;
  try { localStorage.setItem(LOGO_KEY, JSON.stringify(v)); } catch { /* ignore */ }
  subs.forEach((f) => f());
}

/** Logo hiệu dụng: localStorage trống → logo mặc định của app;
 *  sentinel 'none' → người dùng đã tắt; còn lại → logo custom đã upload. */
export function useChartLogo(): [string, (v: string) => void] {
  const v = useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => (logo === 'none' ? '' : logo || defaultLogo),
  );
  return [v, setChartLogo];
}

/** true nếu đang dùng logo mặc định (chưa upload, chưa tắt) — UI hiển thị hint. */
export function useIsDefaultLogo(): boolean {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => logo === '',
  );
}

/** Đọc file ảnh → resize về tối đa 240px cạnh dài (đủ nét cho xuất PNG x2)
 *  rồi trả dataURL PNG — giữ alpha trong suốt của logo gốc. */
export async function fileToLogoDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 240 / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return cv.toDataURL('image/png');
}

// ─── Dòng trang web dưới logo — tùy chọn, để trống vẫn giữ chỗ ──────────

const WEB_KEY = 'hh-brand-web';

function loadWeb(): string {
  try {
    const raw = localStorage.getItem(WEB_KEY);
    return raw != null ? (JSON.parse(raw) as string) : '';
  } catch { return ''; }
}

let web = loadWeb();

export function setBrandWeb(v: string) {
  web = v;
  try { localStorage.setItem(WEB_KEY, JSON.stringify(v)); } catch { /* ignore */ }
  subs.forEach((f) => f());
}

export function useBrandWeb(): [string, (v: string) => void] {
  const v = useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => web,
  );
  return [v, setBrandWeb];
}
