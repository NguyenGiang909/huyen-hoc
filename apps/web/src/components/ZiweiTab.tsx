import { useMemo, useRef, useState } from 'react';
import { nodeToPngBlob, saveBlobAs } from '../lib/export-png';

/** useState có nhớ localStorage — toggle xem vận không mất sau mỗi lần reload */
function usePersistedState<T>(key: string, init: T): [T, (v: T) => void] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? (JSON.parse(raw) as T) : init;
    } catch { return init; }
  });
  const set = (v: T) => {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ }
  };
  return [val, set];
}
import { ANSAO_PROFILES } from '@school/index.ts';
import { BirthForm, CalPicker } from './BirthForm';
import { LuongPhaiPanel } from './LuongPhaiPanel';
import { SihuaLookup } from './SihuaLookup';
import { TamHopChart } from './TamHopChart';
import { computeLuongPhai, computeViChart, computeLuuForYear, computeNguyetHan, relocateHoaLinh, applyZhongzhou, type BirthInput, type CalSystem } from '../lib/ziwei';
import { useChartTitle , useBrandWeb} from '../lib/chart-title';
import { LogoPicker } from './LogoPicker';

/** Props ngày sinh + hệ phái chia sẻ giữa Tử Vi và Khâm Thiên — nâng lên App
 *  để chuyển tab không mất dữ liệu đã nhập. */
export interface SharedBirthProps {
  birth: BirthInput;
  setBirth: (b: BirthInput) => void;
  profileId: string;
  setProfileId: (id: string) => void;
  cal: CalSystem;
  setCal: (c: CalSystem) => void;
  zzSihua: boolean;
  setZzSihua: (v: boolean) => void;
}

export function ZiweiTab({ birth, setBirth, profileId, setProfileId, cal, setCal, zzSihua, setZzSihua }: SharedBirthProps) {
  const [brandWeb, setBrandWeb] = useBrandWeb();
  const [showPanel, setShowPanel] = useState(true);
  const chartWrapRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [chartTitle, setChartTitle] = useChartTitle();

  /** Xuất lá số thành ảnh PNG — capture đúng node .tamhop-chart (nó là container
   *  của cqi units nên clone trong foreignObject vẫn giữ nguyên tỷ lệ chữ/layout) */
  const exportPng = async () => {
    const root = chartWrapRef.current?.querySelector('.tamhop-chart') as HTMLElement | null;
    if (!root || exporting) return;
    setExporting(true);
    try {
      const blob = await nodeToPngBlob(root);
      const d = birth?.dateStr || 'la-so';
      await saveBlobAs(blob, `la-so-tu-vi-${d}${lnOn ? `-han-${luuYear}` : ''}.png`);
    } catch (err) {
      console.error('export png failed', err);
      alert('Không xuất được ảnh — xem console để biết lỗi.');
    } finally {
      setExporting(false);
    }
  };

  const [showLookup, setShowLookup] = useState(false);
  const [lingMethod, setLingMethod] = useState<'thuan' | 'amduong'>('thuan');
  const [luuOn, setLuuOn] = usePersistedState('zw-luuOn', false);
  const [lnOn, setLnOn] = usePersistedState('zw-lnOn', false);
  const [luuYear, setLuuYear] = useState<string>(String(new Date().getFullYear()));
  const [nhOn, setNhOn] = usePersistedState('zw-nhOn', false);
  const [nhMonth, setNhMonth] = useState<string>(String(new Date().getMonth() + 1));
  const [nhMethod, setNhMethod] = useState<'tieuhan' | 'dauquan'>('tieuhan');

  const profile = ANSAO_PROFILES[profileId];

  const analysis = useMemo(() => {
    if (!birth.dateStr) return null;
    try {
      return computeLuongPhai(birth, profile, cal, zzSihua);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [birth, profile, cal, zzSihua]);

  const viChart = useMemo(() => {
    if (!birth.dateStr) return null;
    try {
      const chart = relocateHoaLinh(computeViChart(birth, profile, cal, zzSihua), lingMethod, birth.timeIndex, birth.gender, profile.id);
      // relocateHoaLinh dời Hỏa/Linh sau khi computeViChart đã patch brightness —
      // re-apply ZZ để sao vừa dời mang độ sáng đúng cung đích (bảng Trung Châu)
      if (profile.id === 'trung-chau') applyZhongzhou(chart);
      return chart;
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [birth, profile, lingMethod, cal, zzSihua]);

  // sao lưu theo năm xem — đại hạn tự xác định từ tuổi mụ, lưu niên theo can chi năm
  const luu = useMemo(() => {
    if (!viChart || (!luuOn && !lnOn)) return null;
    const year = parseInt(luuYear, 10);
    if (!year || year < 1900 || year > 2200) return null;
    try {
      const both = computeLuuForYear(viChart, year, profile.id !== 'trung-chau', profile.id === 'trung-chau');
      if (!both) return null;
      return { year: both.year, decadal: luuOn ? both.decadal : null, yearly: lnOn ? both.yearly : null, tieuhan: lnOn ? both.tieuhan : null };
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [viChart, luuOn, lnOn, luuYear]);

  // nguyệt hạn — lưu nguyệt theo tháng âm, cùng năm xem với sao lưu
  const nguyetHan = useMemo(() => {
    if (!viChart || !nhOn) return null;
    const year = parseInt(luuYear, 10);
    const month = parseInt(nhMonth, 10);
    try {
      return computeNguyetHan(viChart, year, month, nhMethod);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [viChart, nhOn, luuYear, nhMonth, nhMethod]);

  return (
    <div className="tab-ziwei">
      <div className="controls-row">
        <BirthForm value={birth} onChange={setBirth}>
          <CalPicker value={cal} onChange={setCal} />
          <label>
            Hệ phái an sao
            <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              {Object.values(ANSAO_PROFILES).map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="luu-year">
            Niên hạn năm
            <span className="bf-year-row">
              <input
                type="number"
                min={1900}
                max={2200}
                value={luuYear}
                onChange={(e) => setLuuYear(e.target.value)}
              />
              {luu?.decadal && <span className="luu-info">Hạn {luu.decadal.stem} {luu.decadal.branch}</span>}
              {luu?.yearly && <span className="luu-info ln">Năm {luu.yearly.stem} {luu.yearly.branch}</span>}
              {luu?.tieuhan && <span className="luu-info th">Tiểu hạn cung {luu.tieuhan.branch} ({luu.tieuhan.age} tuổi)</span>}
            </span>
          </label>
          <div className="bf-group">
            Hạn xem
            <span className="bf-toggles">
              <label className="toggle">
                <input type="checkbox" checked={luuOn} onChange={(e) => setLuuOn(e.target.checked)} />
                Đại vận
              </label>
              <label className="toggle">
                <input type="checkbox" checked={lnOn} onChange={(e) => setLnOn(e.target.checked)} />
                Lưu niên
              </label>
              <label className="toggle">
                <input type="checkbox" checked={nhOn} onChange={(e) => setNhOn(e.target.checked)} />
                Nguyệt hạn
              </label>
              {nhOn && (
                <>
                  <span className="nh-inline-label">Tháng âm</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={nhMonth}
                    onChange={(e) => setNhMonth(e.target.value)}
                    style={{ width: 48 }}
                    title="Tháng âm"
                  />
                  <select value={nhMethod} onChange={(e) => setNhMethod(e.target.value as 'tieuhan' | 'dauquan')}>
                    <option value="tieuhan">theo tiểu hạn</option>
                    <option value="dauquan">theo lưu đấu quân</option>
                  </select>
                </>
              )}
            </span>
          </div>
        </BirthForm>
        <label className="ling-method">
          Hỏa Linh
          <select value={lingMethod} onChange={(e) => setLingMethod(e.target.value as 'thuan' | 'amduong')}>
            <option value="thuan">đếm thuận (phái Tàu)</option>
            <option value="amduong">theo âm dương (Nam phái)</option>
          </select>
        </label>
        <label className="ling-method">
          Tứ hóa
          <select value={zzSihua ? 'zz' : 'pt'} onChange={(e) => setZzSihua(e.target.value === 'zz')}>
            <option value="pt">phổ thông (Toàn Thư)</option>
            <option value="zz">Trung Châu</option>
          </select>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={showPanel} onChange={(e) => setShowPanel(e.target.checked)} />
          Panel Lương phái phi tinh
        </label>
        <label className="toggle">
          <input type="checkbox" checked={showLookup} onChange={(e) => setShowLookup(e.target.checked)} />
          Tra cứu tứ hóa
        </label>
        <span className="wx-legend">
          <i className="wx-dot wx-moc" />Mộc <i className="wx-dot wx-hoa" />Hỏa <i className="wx-dot wx-tho" />Thổ <i className="wx-dot wx-kim" />Kim <i className="wx-dot wx-thuy" />Thủy
        </span>
        <label className="chart-title-inp">
          Tiêu đề lá số
          <input
            type="text"
            value={chartTitle}
            placeholder="LÁ SỐ TỬ VI"
            onChange={(e) => setChartTitle(e.target.value)}
          />
        </label>
          <LogoPicker />
          <input
            className="bz-web-inp"
            value={brandWeb}
            onChange={(e) => setBrandWeb(e.target.value)}
            placeholder="Trang web (dưới logo)…"
            title="Dòng chữ nhỏ dưới logo — thường là trang web hoặc số điện thoại"
          />
        {viChart && (
          <button type="button" className="btn-export-png" onClick={exportPng} disabled={exporting}>
            {exporting ? 'Đang xuất…' : 'Lưu ảnh PNG'}
          </button>
        )}
      </div>

      {showLookup && (
        <div className="sl-wrap">
          <SihuaLookup birthStem={analysis?.shengNianStem} zz={zzSihua} />
        </div>
      )}

      <div className="ziwei-layout">
        <div className="iztrolabe-wrap tamhop-wrap" ref={chartWrapRef} data-png-export={`la-so-tu-vi-${birth?.dateStr || 'la-so'}`} data-png-capture=".tamhop-chart">
          {viChart && <TamHopChart chart={viChart} luu={luu} nguyetHan={nguyetHan} showTuongTinh={profile.id === 'trung-chau'} title={chartTitle} />}
        </div>
        {showPanel && analysis && (
          <div className="lp-wrap">
            <LuongPhaiPanel analysis={analysis} />
          </div>
        )}
      </div>
    </div>
  );
}
