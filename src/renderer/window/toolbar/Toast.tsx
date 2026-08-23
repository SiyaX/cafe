import { ACHIEVEMENT_DEFS, RevealedReward } from "@/shared";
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
  if (toast.kind === "photo") {
    return `新增照片 ${toast.photo.title}`;
  }
  return "";
}

/**
 * Ephemeral toasts above the toolbar shell. The store drops each toast after 3s.
 */
export function Toast(): React.JSX.Element | null {
  const toasts = useNotificationsStore((state) => state.toasts);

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
