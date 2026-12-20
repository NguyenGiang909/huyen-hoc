import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ZiweiTab } from './components/ZiweiTab';
import { BaziTab } from './components/BaziTab';
import { KhamThienTab } from './components/KhamThienTab';
import { DaliurenTab } from './components/DaliurenTab';
import { XiaoliurenTab } from './components/XiaoliurenTab';
import { QimenTab } from './components/QimenTab';
import { LiuyaoTab } from './components/LiuyaoTab';
import { MeihuaTab } from './components/MeihuaTab';
import type { BirthInput, CalSystem } from './lib/ziwei';
import { usePersistedState } from './lib/persist';
import { PngContextMenu } from './components/PngContextMenu';

export default function App() {
  const [tab, setTab] = usePersistedState<string>('hh-tab', 'ziwei');
  // ngày sinh + hệ phái dùng chung cho Tử Vi và Khâm Thiên — nhập một lần,
  // chuyển tab không mất; state nâng lên đây vì 2 tab cùng phân tích 1 lá số.
  // Nhớ localStorage: mở lại app khôi phục đúng lá số đang xem gần nhất.
  const [birth, setBirth] = usePersistedState<BirthInput>('hh-birth', { dateStr: '1990-05-15', timeIndex: 8, gender: 'male' });
  const [profileId, setProfileId] = usePersistedState<string>('hh-profile', 'nam-phai-vn');
  // hệ lịch âm dùng chung mọi bộ môn: VN (điểm sóc UTC+7) hay TQ (engine gốc)
  const [cal, setCal] = usePersistedState<CalSystem>('hh-cal', 'vn');
  // giao diện sáng/tối — mặc định tối, nhớ lựa chọn
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    (localStorage.getItem('hh-theme') as 'dark' | 'light') || 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('hh-theme', theme);
  }, [theme]);
  // bảng tứ hóa: phổ thông (mặc định) hay Trung Châu (khoa Mậu→Thái Dương, Canh/Nhâm→Thiên Phủ)
  const [zzSihua, setZzSihua] = usePersistedState<boolean>('hh-zzsihua', false);
  const shared = { birth, setBirth, profileId, setProfileId, cal, setCal, zzSihua, setZzSihua };
  const calOnly = { cal, setCal };

  // mọi tab render một lần và giữ nguyên mount — tab ẩn bằng display:none,
  // để state trong từng tab (checkbox, năm xem, giờ quẻ…) không bị reset.
  // useMemo giữ nguyên React element giữa các lần đổi tab: nếu không, mỗi cú
  // bấm tab làm cả 8 bộ môn render lại (kể cả tab ẩn), rất nặng ở Tử Vi/Lục Hào.
  const panes: [string, ReactNode][] = useMemo(() => [
    ['ziwei', <ZiweiTab {...shared} />],
    ['khamthien', <KhamThienTab {...shared} />],
    ['bazi', <BaziTab {...shared} />],
    ['daliuren', <DaliurenTab {...calOnly} />],
    ['xiaoliuren', <XiaoliurenTab {...calOnly} />],
    ['qimen', <QimenTab {...calOnly} />],
    ['liuyao', <LiuyaoTab {...calOnly} />],
    ['meihua', <MeihuaTab {...calOnly} />],
  ], [birth, profileId, cal, zzSihua]);
  const TABS: [string, string][] = [
    ['ziwei', 'Tử Vi Đẩu Số'],
    ['khamthien', 'Khâm Thiên'],
    ['bazi', 'Bát Tự'],
    ['daliuren', 'Đại Lục Nhâm'],
    ['xiaoliuren', 'Tiểu Lục Nhâm'],
    ['qimen', 'Kỳ Môn Độn Giáp'],
    ['liuyao', 'Lục Hào'],
    ['meihua', 'Mai Hoa'],
  ];

  return (
    <div className="app">
      <header className="app-header">
        <h1>Huyền Học</h1>
        <nav className="tabs">
          {TABS.map(([id, label]) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
        <button
          className="theme-toggle"
          title={theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      <main>
        {panes.map(([id, node]) => (
          <div key={id} style={{ display: tab === id ? undefined : 'none' }}>
            {node}
          </div>
        ))}
      </main>
      <PngContextMenu />
    </div>
  );
}
