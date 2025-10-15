import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "path";
import Store from "electron-store";

process.env.DIST = path.join(__dirname, "../dist");
process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.DIST, "../public")
  : process.env.DIST;

const store = new Store();
let win: BrowserWindow | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 900,
    frame: false, // ✅ 윈도우 타이틀바 및 시스템 시간바 제거
    titleBarStyle: "hidden",
    titleBarOverlay: false,
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devServer = process.env["VITE_DEV_SERVER_URL"];
  if (devServer) {
    win.loadURL(devServer);
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(process.env.DIST, "index.html"));
  }

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:")) shell.openExternal(url);
    return { action: "deny" };
  });
}

function setupIpcHandlers() {
  ipcMain.handle("store-get", (_, key) => store.get(key));
  ipcMain.handle("store-set", (_, key, value) => store.set(key, value));
  ipcMain.handle("store-delete", (_, key) => store.delete(key));
  ipcMain.handle("store-has", (_, key) => store.has(key));
  ipcMain.handle("store-clear", () => store.clear());
  ipcMain.handle("get-app-version", () => app.getVersion());
}

app.whenReady().then(() => {
  createWindow();
  setupIpcHandlers();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
