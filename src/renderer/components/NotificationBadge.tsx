import { useShallow } from "zustand/react/shallow";
import { firstRewardImage } from "../rewards";
import {
  selectPendingForAnchor,
  useNotificationsStore
} from "../store/notification-store";
import type { NotificationAnchor } from "../../shared/achievements";
import styles from "./notification-badge.module.less";

interface NotificationBadgeProps {
  anchor: NotificationAnchor;
  children: React.ReactNode;
}

/**
 * Wraps a UI element and overlays a "!" badge whenever there is at least one
 * unseen achievement pinned to `anchor`. Clicking the badge reveals the first
 * reward image in a fullscreen overlay and marks every pending achievement
 * for the anchor as seen.
 *
 * The visual placement of the badge is driven by CSS keyed off the
 * `data-anchor` attribute — see NotificationBadge.module.less.
 */
export function NotificationBadge({ anchor, children }: NotificationBadgeProps): React.JSX.Element {
  const pending = useNotificationsStore(useShallow(selectPendingForAnchor(anchor)));
  const markSeen = useNotificationsStore((s) => s.markSeen);
  const hasBadge = pending.length > 0;

  const handleAck = (event: React.MouseEvent): void => {
    console.log("notification badge handle ack", pending);
    event.stopPropagation();
    const reward = firstRewardImage(pending[0]);
    if (reward) {
      void window.mazzo.revealReward(reward);
    }
    for (const item of pending) {
      void markSeen(item.id);
    }
  };

  return (
    <div className={styles.anchor} data-anchor={anchor}>
      {children}
      {hasBadge && (
        <button
          type="button"
          className={styles.badge}
          aria-label={`${pending.length} new notification${pending.length > 1 ? "s" : ""}`}
          title={pending.map((p) => p.displayName).join(", ")}
          onClick={handleAck}
        >
          !
        </button>
      )}
    </div>
  );
}
