import type { AchievementState } from "./achievements";
import type {
  AppSettings,
  RendererWindowKind,
  RevealedReward,
  SettingsPatch
} from "./types";
import type { PetConfig } from "./pet";

export interface MazzoApi {
  getSettings: () => Promise<AppSettings>;
  updateSettings: (patch: SettingsPatch) => Promise<AppSettings>;
  onSettingsChanged: (listener: (settings: AppSettings) => void) => () => void;
  getPetConfig: () => Promise<PetConfig>;
  openSettings: () => Promise<void>;
  setMousePassthrough: (windowKind: RendererWindowKind, ignore: boolean) => Promise<void>;
  getAchievements: () => Promise<AchievementState>;
  onAchievementsChanged: (listener: (state: AchievementState) => void) => () => void;
  unlockAchievement: (id: string) => Promise<AchievementState>;
  markAchievementSeen: (id: string) => Promise<AchievementState>;
  revealReward: (rewards: RevealedReward[]) => Promise<void>;
  dismissReward: () => Promise<void>;
  getRevealedReward: () => Promise<RevealedReward[] | null>;
  onRewardChanged: (listener: (rewards: RevealedReward[] | null) => void) => () => void;
}
