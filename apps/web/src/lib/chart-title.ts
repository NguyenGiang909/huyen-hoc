import { useSyncExternalStore } from 'react';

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

export function useChartLogo(): [string, (v: string) => void] {
  const v = useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => logo,
  );
  return [v, setChartLogo];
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
