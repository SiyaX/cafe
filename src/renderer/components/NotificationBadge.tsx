import { useShallow } from "zustand/react/shallow";
import {
  selectPendingForAnchor,
  useNotificationsStore
} from "../store/notification-store";
import styles from "./notification-badge.module.less";
import {
  RewardType,
  type NotificationAnchor
} from "@/shared";
import { getPhotoDefByTag } from "@/shared/album";
import { albumAsset } from "@/renderer/album-assets";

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
    const photoAchievements = pending.filter(p => p.rewardType === RewardType.Photo);
    if (!photoAchievements.length) {
      return;
    }
    const photos = photoAchievements.map(p => getPhotoDefByTag(...p.rewards)).filter(p => p !== undefined);
    if (photos.length) {
      void window.mazzo.revealReward(photos.map(p => ({
        src: albumAsset(p.id).src,
        displayName: p.title,
      })));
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
