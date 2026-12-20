import { useState } from 'react';

type Setter<T> = (v: T | ((prev: T) => T)) => void;

/** useState có nhớ localStorage — mở lại app khôi phục đúng lá số/input
 *  đang xem gần nhất thay vì về mặc định. Key riêng cho từng tab. */
export function usePersistedState<T>(key: string, init: T): [T, Setter<T>] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? (JSON.parse(raw) as T) : init;
    } catch { return init; }
  });
  const set: Setter<T> = (v) => {
    setVal((prev) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };
  return [val, set];
}
