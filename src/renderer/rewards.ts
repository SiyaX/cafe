import boss1 from "@assets/album/boss_1.jpg";
import type { AchievementDef } from "@/shared/achievements";
import type { RevealedReward } from "@/shared/types";

/**
 * Maps achievement `rewards` ids to bundled album images.
 * Add an entry here whenever a new reward id is introduced in ACHIEVEMENT_DEFS.
 */
export const REWARD_IMAGES: Record<string, string> = {
  boss_1: boss1
};

export function firstRewardImage(def: AchievementDef | undefined): RevealedReward | null {
  const rewardId = def?.rewards[0];
  if (!def || !rewardId) {
    return null;
  }
  const src = REWARD_IMAGES[rewardId];
  if (!src) {
    return null;
  }
  return { src, displayName: def.displayName };
}
