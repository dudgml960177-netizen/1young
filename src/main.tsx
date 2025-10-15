// [✅ 최종 수정본] src/main.tsx
console.log("window.electronApi:", window.electronApi);
import React from "react";
import ReactDOM from "react-dom/client";
import { RecoilRoot } from "recoil";
import App from "./App";
import ErrorBoundary from "./components/Common/ErrorBoundary";
import "./styles/index.scss";

// Electron은 preload를 통해 window.electronApi로 접근합니다.
// (BrowserWindow 관련 코드는 electron/main.ts에만 존재해야 함)

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <RecoilRoot>
        <App />
      </RecoilRoot>
    </ErrorBoundary>
  </React.StrictMode>
);
