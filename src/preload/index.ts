import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "../shared/ipc";
import type { MazzoApi } from "../shared/preload";
import type { AppSettings } from "../shared/types";

const api: MazzoApi = {
  getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.settingsGet),
  updateSettings: (patch) => ipcRenderer.invoke(IPC_CHANNELS.settingsUpdate, patch),
  onSettingsChanged: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, settings: AppSettings) => listener(settings);
    ipcRenderer.on(IPC_CHANNELS.settingsChanged, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.settingsChanged, handler);
  },
  getPetConfig: () => ipcRenderer.invoke(IPC_CHANNELS.petConfigGet),
  openSettings: () => ipcRenderer.invoke(IPC_CHANNELS.settingsOpen),
  setMousePassthrough: (windowKind, ignore) =>
    ipcRenderer.invoke(IPC_CHANNELS.windowMousePassthrough, windowKind, ignore)
};

contextBridge.exposeInMainWorld("mazzo", api);
