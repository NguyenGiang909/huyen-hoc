import { useEffect, useRef } from 'react';

/** Scale nội dung vừa chiều rộng khung chứa bằng thuộc tính `zoom`
 *  (Chromium/WebView Android, Firefox 126+, Safari đều hỗ trợ).
 *  Khác transform: zoom ảnh hưởng layout nên chiều cao cha tự co theo,
 *  không cần hack wrapper. Desktop đủ rộng thì zoom = 1 — không đổi gì.
 *  Dùng cho các khối tỉ lệ cố định (bàn lục nhâm…) vốn vỡ nếu co từng ô. */
export function useFitZoom<T extends HTMLElement>(designWidth: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const apply = () => {
      const z = Math.min(1, parent.clientWidth / designWidth);
      el.style.zoom = z >= 0.99 ? '' : String(Math.max(z, 0.3));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [designWidth]);
  return ref;
}
