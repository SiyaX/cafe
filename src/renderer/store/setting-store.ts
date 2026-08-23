import { create } from "zustand";
import type { AppSettings, SettingsPatch } from "../../shared/setting";

interface SettingsStore {
  settings: AppSettings | null;
  loadSettings: () => Promise<void>;
  setSettings: (settings: AppSettings) => void;
  updateSettings: (patch: SettingsPatch) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: null,
  loadSettings: async () => {
    const settings = await window.mazzo.getSettings();
    set({ settings });
  },
  setSettings: (settings) => set({ settings }),
  updateSettings: async (patch) => {
    const settings = await window.mazzo.updateSettings(patch);
    set({ settings });
  }
}));
