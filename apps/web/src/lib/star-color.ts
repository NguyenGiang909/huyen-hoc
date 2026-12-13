/**
 * Tô màu sao theo ngũ hành — post-process DOM của Iztrolabe.
 * react-iztro chỉ tô theo loại sao (major/tough/soft…), không theo hành,
 * nên ta quét text node đầu của từng star element, tra bảng star-wuxing
 * (school-profiles) rồi gắn class star-wx-<hành> (+ data-wx2 nếu lưỡng hành).
 */
import { starWuXingOf, KNOWN_VI_NAMES } from '@school/index.ts';

const STAR_SEL = '.iztro-star-major, .iztro-star-tough, .iztro-star-soft, .iztro-star-helper, .iztro-star-flower, .iztro-star-adjective, .iztro-star-minor, .iztro-star-lucun, .iztro-star-tianma';

/** Text của các text-node trực tiếp (bỏ qua child elements như brightness tag). */
function directText(el: Element): string {
  let out = '';
  for (const n of el.childNodes) if (n.nodeType === 3) out += n.textContent;
  return out.trim();
}

function colorize(root: Element) {
  for (const el of root.querySelectorAll(STAR_SEL)) {
    // bỏ tô khi đang highlight tứ hóa — màu hóa quan trọng hơn màu hành
    if (/mutagen/.test(el.className)) {
      el.classList.remove('star-wx-moc', 'star-wx-hoa', 'star-wx-tho', 'star-wx-kim', 'star-wx-thuy');
      continue;
    }
    const txt = directText(el) || el.textContent?.trim() || '';
    const name = KNOWN_VI_NAMES.find((n) => txt.startsWith(n));
    if (!name) continue;
    const wx = starWuXingOf(name);
    if (!wx) continue;
    el.classList.remove('star-wx-moc', 'star-wx-hoa', 'star-wx-tho', 'star-wx-kim', 'star-wx-thuy');
    el.classList.add(`star-wx-${wx.primary}`);
    if (wx.secondary) (el as HTMLElement).dataset.wx2 = wx.secondary;
    else delete (el as HTMLElement).dataset.wx2;
  }
}

/**
 * Gắn observer vào container chứa Iztrolabe. Trả về hàm cleanup.
 * Click cung/vận hạn làm react-iztro re-render → observer tô lại.
 */
export function observeStarColors(root: Element): () => void {
  colorize(root);
  const obs = new MutationObserver((muts) => {
    // tránh loop: mutation do chính mình gây ra vẫn cần xử lý vì class
    // đã xóa/gắn xong thì lần sau directText match giống hệt — idempotent.
    if (muts.some((m) => m.addedNodes.length > 0 || m.type === 'characterData')) colorize(root);
  });
  obs.observe(root, { childList: true, subtree: true, characterData: true });
  return () => obs.disconnect();
}
