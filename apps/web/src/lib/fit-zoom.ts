import { useEffect, useRef } from 'react';

/** Scale nội dung vừa chiều rộng khung chứa bằng thuộc tính `zoom`
 *  (Chromium/WebView Android, Firefox 126+, Safari đều hỗ trợ).
 *  Giữ NGUYÊN layout tỉ lệ gốc — co khoảng cách + cỡ chữ cùng lúc,
 *  không xếp dòng lại, không thanh trượt ngang.
 *  Khác transform: zoom ảnh hưởng layout nên chiều cao cha tự co theo.
 *  Đủ rộng (desktop) thì zoom = 1 và width về auto — không đổi gì.
 *  Đánh dấu data-fitzoom để xuất PNG reset về cỡ thiết kế cho nét. */
export function useFitZoom<T extends HTMLElement>(designWidth: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    el.dataset.fitzoom = String(designWidth);
    const apply = () => {
      const z = Math.min(1, parent.clientWidth / designWidth);
      const scale = z < 0.985;
      el.style.zoom = scale ? String(Math.max(z, 0.3)) : '';
      el.style.width = scale ? `${designWidth}px` : '';
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [designWidth]);
  return ref;
}
