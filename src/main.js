import { jsx as _jsx } from "react/jsx-runtime";
// [최종] src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RecoilRoot } from 'recoil';
import App from './App';
import ErrorBoundary from './components/Common/ErrorBoundary';
import './styles/index.scss'; // _global.scss 대신 index.scss를 불러옵니다.
ReactDOM.createRoot(document.getElementById('root')).render(_jsx(React.StrictMode, { children: _jsx(ErrorBoundary, { children: _jsx(RecoilRoot, { children: _jsx(App, {}) }) }) }));
