import { useRef } from 'react';
import { useChartLogo, useBrandWeb, fileToLogoDataUrl } from '../lib/chart-title';

/** Nút chọn/xóa logo lá số — logo hiển thị trong lá số và theo luôn vào ảnh PNG xuất ra.
 *  Mặc định dùng logo của app; upload để thay, × để tắt hẳn. */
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
          <img
            className="logo-picker-thumb"
            src={logo}
            alt="logo"
            title="Bấm để đổi logo khác"
            onClick={() => fileRef.current?.click()}
          />
          <button type="button" className="logo-picker-btn logo-picker-x" title="Tắt logo" onClick={() => setLogo('none')}>×</button>
        </>
      ) : (
        <button type="button" className="logo-picker-btn" title="Chọn ảnh logo chèn vào lá số" onClick={() => fileRef.current?.click()}>
          Logo…
        </button>
      )}
    </span>
  );
}

/** Ô nhập dòng trang web/điện thoại hiển thị dưới logo — dùng chung mọi tab. */
export function BrandWebInput() {
  const [brandWeb, setBrandWeb] = useBrandWeb();
  return (
    <input
      className="bz-web-inp"
      value={brandWeb}
      onChange={(e) => setBrandWeb(e.target.value)}
      placeholder="Trang web (dưới logo)…"
      title="Dòng chữ nhỏ dưới logo — thường là trang web hoặc số điện thoại"
    />
  );
}
