import React from 'react';
import ReactDOM from 'react-dom/client';
// @ts-ignore — subpath CJS của iztro, không có type export
import { setLanguage } from 'iztro/lib/i18n';
import App from './App';
import './styles.css';
import './light-theme.css';

// react-iztro dùng chung i18n instance của iztro core (default zh-CN) —
// phải set toàn cục vi-VN thì nhãn center panel mới việt hóa.
try { (setLanguage as unknown as (l: string) => void)('vi-VN'); } catch { /* noop */ }

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
