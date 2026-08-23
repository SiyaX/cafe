import { create } from "zustand";
import {
  ACHIEVEMENT_DEFS,
  EMPTY_ACHIEVEMENT_STATE,
  type AchievementChange,
  type AchievementDef,
  type AchievementState,
  type NotificationAnchor
} from "@/shared/achievements";
import type { CafeStaffMember } from "@/shared/cafe";
import { PhotoDef } from "@/shared/album";

export type ToastKind = "attend" | "withdraw" | "achievement" | "photo";

export type Toast = StaffToast | AchievementToast | PhotoToast;
type StaffToast = {
  id?: string;
  kind: "attend" | "withdraw";
  staff: CafeStaffMember;
};
type AchievementToast = {
  id?: string;
  kind: "achievement";
  achievement: AchievementDef;
};
type PhotoToast = {
  id?: string;
  kind: "photo";
  photo: PhotoDef;
};

const TOAST_DURATION_MS = 3300;

interface NotificationsStore {
  achievements: AchievementState;
  toasts: Toast[];
  hydrate: () => Promise<void>;
  setAchievements: (state: AchievementState) => void;
  applyAchievementChange: (change: AchievementChange) => void;
  unlock: (id: string) => Promise<void>;
  markSeen: (id: string) => Promise<void>;
  pushToast: (toast: Toast) => void;
  dismissToast: (id: string) => void;
}

/**
 * Single, per-window source of truth for notification / achievement state.
 * Components should read from this store; the store is kept in sync with
 * the main process via `onAchievementsChanged` IPC broadcasts.
 */
export const useNotificationsStore = create<NotificationsStore>((set) => ({
  achievements: EMPTY_ACHIEVEMENT_STATE,
  toasts: [],
  hydrate: async () => {
    const state = await window.mazzo.getAchievements();
    set({ achievements: state });
  },
  setAchievements: (state) => {
    set({ achievements: state });
    console.log("setAchievements", state);
  },
  applyAchievementChange: (change) => {
    set((state) => ({
      achievements: {
        unlocked: {
          ...state.achievements.unlocked,
          [change.id]: change.record
        }
      }
    }));
  },
  unlock: async (id) => {
    console.log("achievement unlock", id);
    const state = await window.mazzo.unlockAchievement(id);
    set({ achievements: state });
  },
  markSeen: async (id) => {
    const state = await window.mazzo.markAchievementSeen(id);
    set({ achievements: state });
  },
  pushToast: (toast) => {
    const { kind } = toast;
    if (kind === "attend" || kind === "withdraw") {
      const { staff } = toast;
      const id = `${kind}-${staff.id}-${Date.now()}`;
      set((state) => ({ toasts: [...state.toasts, { id, kind, staff }] }));
      window.setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
      }, TOAST_DURATION_MS);
    } else if (kind === "achievement") {
      const { achievement } = toast;
      const id = `${kind}-${achievement.id}-${Date.now()}`;
      set((state) => ({ toasts: [...state.toasts, { id, kind, achievement }] }));
      window.setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
      }, TOAST_DURATION_MS);
    }
  },
  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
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
