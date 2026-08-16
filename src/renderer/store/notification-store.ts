import { create } from "zustand";
import {
  EMPTY_ACHIEVEMENT_STATE,
  pendingAchievementsForAnchor,
  type AchievementDef,
  type AchievementState,
  type NotificationAnchor
} from "../../shared/achievements";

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
  return (store) => pendingAchievementsForAnchor(store.achievements, anchor);
}
