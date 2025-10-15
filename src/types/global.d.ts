// src/types/global.d.ts

export interface IElectronAPI {
  getAppPath: () => Promise<string>;
  resizeWindow: (width: number, height: number) => Promise<void>;
  
  // 윈도우 컨트롤
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  getPlatform: () => Promise<string>;

  // 앱 종료 전 이벤트 리스너
  onAppBeforeQuit: (callback: () => void) => void;
  removeAppBeforeQuitListener: (callback: () => void) => void;

  // 범용 이벤트 리스너 (ipcRenderer.on)
  on: (channel: string, callback: (...args: any[]) => void) => () => void;

  // Store API
  store: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<void>;
    delete: (key: string) => Promise<void>;
    clear: () => Promise<void>;
    has: (key: string) => Promise<boolean>;
  };

  // Notification API
  showNotification: (options: {
    title: string;
    body: string;
    icon?: string;
    silent?: boolean;
  }) => Promise<void>;

  // Google OAuth API
  googleOAuth: {
    start: () => Promise<any>;
    stop: () => Promise<void>;
  };
  openExternal: (url: string) => Promise<void>;

  // 앱 버전 가져오기
  getAppVersion: () => Promise<string>;
}

declare global {
  interface Window {
    electronApi: IElectronAPI;
  }
}