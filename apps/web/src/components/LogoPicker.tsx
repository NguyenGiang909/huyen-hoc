import { useRef } from 'react';
import { useChartLogo, fileToLogoDataUrl } from '../lib/chart-title';

/** Nút chọn/xóa logo lá số — logo hiển thị trong lá số và theo luôn vào ảnh PNG xuất ra. */
export function LogoPicker() {
  const [logo, setLogo] = useChartLogo();
  const fileRef = useRef<HTMLInputElement>(null);

  const onPick = async (f: File | undefined) => {
    if (!f) return;
    try {
      setLogo(await fileToLogoDataUrl(f));
    } catch (e) {
      console.error('đọc logo lỗi', e);
    }
  };

  return (
    <span className="logo-picker">
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        style={{ display: 'none' }}
        onChange={(e) => { onPick(e.target.files?.[0]); e.target.value = ''; }}
      />
      {logo ? (
        <>
          <img className="logo-picker-thumb" src={logo} alt="logo" />
          <button type="button" className="logo-picker-btn" title="Xóa logo" onClick={() => setLogo('')}>×</button>
        </>
      ) : (
        <button type="button" className="logo-picker-btn" title="Chọn ảnh logo chèn vào lá số" onClick={() => fileRef.current?.click()}>
          Logo…
        </button>
      )}
    </span>
  );
}
