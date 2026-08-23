import { contextBridge, ipcRenderer } from "electron";
import {
  IPC_CHANNELS,
  type AchievementChange,
  type AppSettings,
  type CafeStaffMember,
  type CafeState,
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
  getPetConfig: (id) => ipcRenderer.invoke(IPC_CHANNELS.petConfigGet, id),
  openSettings: () => ipcRenderer.invoke(IPC_CHANNELS.settingsOpen),
  setMousePassthrough: (windowKind, ignore) =>
    ipcRenderer.invoke(IPC_CHANNELS.windowMousePassthrough, windowKind, ignore),
  getAchievements: () => ipcRenderer.invoke(IPC_CHANNELS.achievementsGet),
  onAchievementsChanged: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, change: AchievementChange) => listener(change);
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
  },
  getCafe: () => ipcRenderer.invoke(IPC_CHANNELS.cafeGet),
  onCafeChanged: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, state: CafeState) => listener(state);
    ipcRenderer.on(IPC_CHANNELS.cafeChanged, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.cafeChanged, handler);
  },
  onStaffAppeared: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, staff: CafeStaffMember) => listener(staff);
    ipcRenderer.on(IPC_CHANNELS.staffAppeared, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.staffAppeared, handler);
  },
  onStaffDisappeared: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, staff: CafeStaffMember) => listener(staff);
    ipcRenderer.on(IPC_CHANNELS.staffDisappeared, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.staffDisappeared, handler);
  }
};

contextBridge.exposeInMainWorld("mazzo", api);
