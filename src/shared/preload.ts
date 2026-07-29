import type { AppSettings, PetConfig, RendererWindowKind, SettingsPatch } from "./types";

export interface MazzoApi {
  getSettings: () => Promise<AppSettings>;
  updateSettings: (patch: SettingsPatch) => Promise<AppSettings>;
  onSettingsChanged: (listener: (settings: AppSettings) => void) => () => void;
  getPetConfig: () => Promise<PetConfig>;
  openSettings: () => Promise<void>;
  setMousePassthrough: (windowKind: RendererWindowKind, ignore: boolean) => Promise<void>;
}
