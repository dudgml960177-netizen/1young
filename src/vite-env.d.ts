/// <reference types="vite/client" />

interface ElectronAPI {
  getAppPath: () => Promise<string>;
  resizeWindow: (
    width: number,
    height: number
  ) => Promise<{ width: number; height: number }>;
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  getPlatform: () => Promise<string>;

  // ✅ on 함수가 여기에 반드시 있어야 합니다.
  on: (channel: string, callback: (...args: any[]) => void) => () => void;

  onAppBeforeQuit: (callback: () => void) => void;
  removeAppBeforeQuitListener: (callback: () => void) => void;
  store: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<void>;
    delete: (key: string) => Promise<void>;
    clear: () => Promise<void>;
    has: (key: string) => Promise<boolean>;
  };
  showNotification: (options: {
    title: string;
    body: string;
    icon?: string;
    silent?: boolean;
  }) => Promise<boolean>;
  googleOAuth: {
    start: () => Promise<{ success: boolean; code?: string; error?: string }>;
    stop: () => Promise<void>;
  };
  openExternal: (url: string) => Promise<void>;
  getAppVersion: () => Promise<string>;
}

interface Window {
  electronApi: ElectronAPI;
}