import { create } from "zustand";
import {
  ACHIEVEMENT_DEFS,
  EMPTY_ACHIEVEMENT_STATE,
  type AchievementDef,
  type AchievementState,
  type NotificationAnchor
} from "@/shared/achievements";

interface NotificationsStore {
  achievements: AchievementState;
  hydrate: () => Promise<void>;
  setAchievements: (state: AchievementState) => void;
  unlock: (id: string) => Promise<void>;
  markSeen: (id: string) => Promise<void>;
}

/**
 * Single, per-window source of truth for notification / achievement state.
 * Components should read from this store; the store is kept in sync with
 * the main process via `onAchievementsChanged` IPC broadcasts.
 */
export const useNotificationsStore = create<NotificationsStore>((set) => ({
  achievements: EMPTY_ACHIEVEMENT_STATE,
  hydrate: async () => {
    const state = await window.mazzo.getAchievements();
    set({ achievements: state });
  },
  setAchievements: (state) => {
    set({ achievements: state });
    console.log("setAchievements", state);
  },
  unlock: async (id) => {
    console.log("notification store unlock", id);
    const state = await window.mazzo.unlockAchievement(id);
    set({ achievements: state });
  },
  markSeen: async (id) => {
    const state = await window.mazzo.markAchievementSeen(id);
    set({ achievements: state });
  }
}));

/** Convenience selector: pending (unseen) achievements for a given anchor. */
export function selectPendingForAnchor(
  anchor: NotificationAnchor
): (store: NotificationsStore) => AchievementDef[] {
  /** Achievements whose anchor matches and which are not yet seen. */
  const pendingAchievementsForAnchor = (
    state: AchievementState,
    anchor: NotificationAnchor
  ): AchievementDef[] => {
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

  return (store) => pendingAchievementsForAnchor(store.achievements, anchor);
}
