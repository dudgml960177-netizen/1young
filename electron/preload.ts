import { contextBridge, ipcRenderer } from "electron";

console.log("✅ Preload script loaded (contextIsolation: true)");

contextBridge.exposeInMainWorld("electronApi", {
  store: {
    get: (key: string) => ipcRenderer.invoke("store-get", key),
    set: (key: string, value: any) => ipcRenderer.invoke("store-set", key, value),
    delete: (key: string) => ipcRenderer.invoke("store-delete", key),
    has: (key: string) => ipcRenderer.invoke("store-has", key),
    clear: () => ipcRenderer.invoke("store-clear"),
  },
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
});

declare global {
  interface Window {
    electronApi: {
      store: {
        get: (key: string) => Promise<any>;
        set: (key: string, value: any) => Promise<void>;
        delete: (key: string) => Promise<void>;
        has: (key: string) => Promise<boolean>;
        clear: () => Promise<void>;
      };
      getAppVersion: () => Promise<string>;
    };
  }
}
