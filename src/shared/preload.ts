import type { AchievementChange, AchievementState } from "./achievements";
import type { CafeStaffMember, CafeState } from "./cafe";
import type {
  AppSettings,
  RendererWindowKind,
  RevealedReward,
  SettingsPatch
} from "./setting";
import type { PetConfig } from "./pet";

export interface MazzoApi {
  getSettings: () => Promise<AppSettings>;
  updateSettings: (patch: SettingsPatch) => Promise<AppSettings>;
  onSettingsChanged: (listener: (settings: AppSettings) => void) => () => void;
  getPetConfig: (id?: string) => Promise<PetConfig>;
  openSettings: () => Promise<void>;
  setMousePassthrough: (windowKind: RendererWindowKind, ignore: boolean) => Promise<void>;
  getAchievements: () => Promise<AchievementState>;
  onAchievementsChanged: (listener: (change: AchievementChange) => void) => () => void;
  unlockAchievement: (id: string) => Promise<AchievementState>;
  markAchievementSeen: (id: string) => Promise<AchievementState>;
  revealReward: (rewards: RevealedReward[]) => Promise<void>;
  dismissReward: () => Promise<void>;
  getRevealedReward: () => Promise<RevealedReward[] | null>;
  onRewardChanged: (listener: (rewards: RevealedReward[] | null) => void) => () => void;
  getCafe: () => Promise<CafeState>;
  onCafeChanged: (listener: (state: CafeState) => void) => () => void;
  onStaffAppeared: (listener: (staff: CafeStaffMember) => void) => () => void;
  onStaffDisappeared: (listener: (staff: CafeStaffMember) => void) => () => void;
}
