import { toBlob } from 'html-to-image';

/** Render một node DOM thành PNG blob — nền theo theme hiện tại, pixelRatio 2 cho nét */
export async function nodeToPngBlob(node: HTMLElement): Promise<Blob> {
  const isLight = document.documentElement.dataset.theme === 'light';
  const bg = getComputedStyle(document.body).backgroundColor || (isLight ? '#f4f0e4' : '#171a26');
  const blob = await toBlob(node, { pixelRatio: 2, backgroundColor: bg, cacheBust: true });
  if (!blob) throw new Error('blob null');
  return blob;
}

/** Lưu blob với dialog "Save As" thật (File System Access API — Chrome/Edge/WebView2);
 *  fallback thẻ <a download> cho browser không hỗ trợ. User bấm hủy thì thôi, không fallback. */
export async function saveBlobAs(blob: Blob, filename: string): Promise<void> {
  const w = window as unknown as {
    showSaveFilePicker?: (o: {
      suggestedName?: string;
      types?: { description?: string; accept: Record<string, string[]> }[];
    }) => Promise<{ createWritable: () => Promise<{ write: (b: Blob) => Promise<void>; close: () => Promise<void> }> }>;
  };
  if (typeof w.showSaveFilePicker === 'function') {
    try {
      const handle = await w.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'Ảnh PNG', accept: { 'image/png': ['.png'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return; // user hủy chọn nơi lưu
      // lỗi khác (không secure context, iframe…) — rơi xuống fallback
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = filename;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Chụp node và lưu — gộp hai bước cho tiện */
export async function exportNodePng(node: HTMLElement, filename: string): Promise<void> {
  const blob = await nodeToPngBlob(node);
  await saveBlobAs(blob, filename);
}
