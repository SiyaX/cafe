/**
 * Notification / achievement system — shared definitions.
 *
 * Design notes:
 * - Anchors are stable string identifiers pointing to a UI slot where a badge
 *   can be rendered (e.g. the album icon on the toolbar). New anchors can be
 *   added by extending the union type below and rendering a `<NotificationBadge
 *   anchor="..."/>` at that spot in the renderer.
 * - Achievements are declared once in `ACHIEVEMENT_DEFS`. Each achievement is
 *   pinned to a single anchor; a single anchor may host multiple achievements.
 */

import { getPhotoDefByTag, type PhotoTag } from "./album";

export type NotificationAnchor =
  | "toolbar.album"
  | "toolbar.board"
  | "toolbar.main"
  | "toolbar.settings"
  | "pet";

export enum RewardType {
  Photo = 'photo',
}
export type AchievementDef = PhotoAchievementDef;

export type PhotoAchievementDef = {
  id: string;
  displayName: string;
  description: string;
  anchor: NotificationAnchor;
  rewardType: RewardType;
  rewards: PhotoTag[];
  triggers: string[];   // just for memorizing
};

/**
 * Runtime state stored (and persisted) by the main process.
 * `seen` becomes true once the user has acknowledged the badge.
 */
export interface AchievementRecord {
  unlockedAt: number;
  seen: boolean;
}

export interface AchievementState {
  unlocked: Record<string, AchievementRecord>;
}

/** One achievement that just changed (unlocked or marked seen). */
export interface AchievementChange {
  id: string;
  record: AchievementRecord;
}

export const EMPTY_ACHIEVEMENT_STATE: AchievementState = {
  unlocked: {}
};

/**
 * Central registry of every achievement the app knows about.
 * Add new achievements here — no other code changes required to render badges.
 */
export const ACHIEVEMENT_DEFS: Record<string, AchievementDef> = {
  "first-album-photo": {
    id: "first-album-photo",
    displayName: "第一份回忆",
    description: "你将第一份回忆保存到了相册中。",
    anchor: "toolbar.album",
    rewardType: RewardType.Photo,
    rewards: ["boss"],
    triggers: [
      "click on boss",
    ]
  }
};

export function getAchievementDef(id: string): AchievementDef | undefined {
  return ACHIEVEMENT_DEFS[id];
}

/** True when an unlocked photo achievement's reward tags match this photo. */
export function isPhotoUnlocked(
  photoId: string,
  state: AchievementState
): boolean {
  for (const id of Object.keys(state.unlocked)) {
    const def = ACHIEVEMENT_DEFS[id];
    if (def?.rewardType !== RewardType.Photo) {
      continue;
    }
    const photo = getPhotoDefByTag(...def.rewards);
    if (photo?.id === photoId) {
      return true;
    }
  }
  return false;
}
