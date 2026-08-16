import { contextBridge, ipcRenderer } from "electron";
import {
  IPC_CHANNELS,
  type AchievementState,
  type AppSettings,
  type MazzoApi,
  type RevealedReward
} from "../shared";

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
    ipcRenderer.invoke(IPC_CHANNELS.windowMousePassthrough, windowKind, ignore),
  getAchievements: () => ipcRenderer.invoke(IPC_CHANNELS.achievementsGet),
  onAchievementsChanged: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, state: AchievementState) => listener(state);
    ipcRenderer.on(IPC_CHANNELS.achievementsChanged, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.achievementsChanged, handler);
  },
  unlockAchievement: (id) => ipcRenderer.invoke(IPC_CHANNELS.achievementUnlock, id),
  markAchievementSeen: (id) => ipcRenderer.invoke(IPC_CHANNELS.achievementMarkSeen, id),
  revealReward: (rewards) => ipcRenderer.invoke(IPC_CHANNELS.rewardReveal, rewards),
  dismissReward: () => ipcRenderer.invoke(IPC_CHANNELS.rewardDismiss),
  getRevealedReward: () => ipcRenderer.invoke(IPC_CHANNELS.rewardGet),
  onRewardChanged: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, reward: RevealedReward[] | null) =>
      listener(reward);
    ipcRenderer.on(IPC_CHANNELS.rewardChanged, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.rewardChanged, handler);
  }
};

contextBridge.exposeInMainWorld("mazzo", api);
