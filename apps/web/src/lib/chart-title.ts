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
