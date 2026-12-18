import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { exportNodePng } from '../lib/export-png';

interface MenuState {
  x: number;
  y: number;
  node: HTMLElement;
  filename: string;
}

/** Menu chuột phải toàn cục: vùng nào gắn data-png-export="<tên file>"
 *  thì right-click hiện menu "Lưu ảnh PNG…". Nếu vùng có data-png-capture="<selector>"
 *  thì chụp node con khớp selector thay vì chính vùng đó. */
export function PngContextMenu() {
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onCtx = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.('[data-png-export]') as HTMLElement | null;
      if (!el) { setMenu(null); return; }
      e.preventDefault();
      const filename = el.getAttribute('data-png-export') || 'huyen-hoc';
      setMenu({ x: e.clientX, y: e.clientY, node: el, filename });
    };
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('contextmenu', onCtx);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('contextmenu', onCtx);
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', close);
    };
  }, []);

  if (!menu) return null;

  const save = async () => {
    if (busy) return;
    setBusy(true);
    const sel = menu.node.getAttribute('data-png-capture');
    const target = (sel ? menu.node.querySelector(sel) : menu.node) as HTMLElement | null;
    const filename = menu.filename.endsWith('.png') ? menu.filename : `${menu.filename}.png`;
    setMenu(null);
    try {
      if (target) await exportNodePng(target, filename);
    } catch (e) {
      console.error('export png failed', e);
    } finally {
      setBusy(false);
    }
  };

  // né mép phải/đáy màn hình
  const x = Math.min(menu.x, window.innerWidth - 180);
  const y = Math.min(menu.y, window.innerHeight - 60);

  return createPortal(
    <div className="png-menu" style={{ left: x, top: y }}>
      <button type="button" className="png-menu-item" onClick={save}>
        {busy ? 'Đang xuất…' : 'Lưu ảnh PNG…'}
      </button>
    </div>,
    document.body,
  );
}
