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

export type NotificationAnchor =
  | "toolbar.album"
  | "toolbar.board"
  | "toolbar.main"
  | "toolbar.settings"
  | "pet";

export interface AchievementDef {
  id: string;
  displayName: string;
  description: string;
  anchor: NotificationAnchor;
}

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
    displayName: "First Memory",
    description: "You saved your first photo to the album.",
    anchor: "toolbar.album"
  }
};

export function getAchievementDef(id: string): AchievementDef | undefined {
  return ACHIEVEMENT_DEFS[id];
}

/** Achievements whose anchor matches and which are not yet seen. */
export function pendingAchievementsForAnchor(
  state: AchievementState,
  anchor: NotificationAnchor
): AchievementDef[] {
  const result: AchievementDef[] = [];
  for (const [id, record] of Object.entries(state.unlocked)) {
    if (record.seen) continue;
    const def = ACHIEVEMENT_DEFS[id];
    if (def && def.anchor === anchor) {
      result.push(def);
    }
  }
  return result;
}
