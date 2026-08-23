import { ACHIEVEMENT_DEFS } from "@/shared";
import { useNotificationsStore, type Toast } from "../../store/notification-store";
import styles from "./toast.module.less";
import { useEffect } from "react";

function toastMessage(toast: Toast): string {
  if (toast.kind === "attend") {
    return `${toast.staff.displayName} 来上班了`;
  }
  if (toast.kind === "withdraw") {
    return `${toast.staff.displayName} 下班了`;
  }
  if (toast.kind === "achievement") {
    return `${toast.achievement.displayName} 达成`;
  }
  return "";
}

/**
 * Ephemeral toasts above the toolbar shell. The store drops each toast after 3s.
 */
export function Toast(): React.JSX.Element | null {
  const toasts = useNotificationsStore((state) => state.toasts);
  const pushToast = useNotificationsStore((state) => state.pushToast);
  const applyAchievementChange = useNotificationsStore((state) => state.applyAchievementChange);

  useEffect(() => {
    const offs = [
      window.mazzo.onAchievementsChanged((change) => {
        applyAchievementChange(change);
        if (change.record.seen) {
          return;
        }
        const achievement = ACHIEVEMENT_DEFS[change.id];
        if (achievement) {
          pushToast({ kind: "achievement", achievement });
        }
      }),
      window.mazzo.onStaffAppeared((staff) => {
        pushToast({ kind: "attend", staff });
      }),
      window.mazzo.onStaffDisappeared((staff) => {
        pushToast({ kind: "withdraw", staff });
      }),
    ];

    return () => {
      for (const off of offs) {
        off();
      }
    };
  }, [applyAchievementChange, pushToast]);

  return (
    <div className={styles.stack} aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast} data-kind={toast.kind} role="status">
          <span className={styles.dot} />
          <span className={styles.message}>{toastMessage(toast)}</span>
        </div>
      ))}
    </div>
  );
}
