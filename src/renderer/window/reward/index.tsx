import { useEffect, useState } from "react";
import type { RevealedReward } from "@/shared/types";
import styles from "./index.module.less";

export function RewardOverlayHost(): React.JSX.Element {
  const [rewards, setRewards] = useState<RevealedReward[] | null>([]);
  const onDismiss = window.mazzo.dismissReward;

  useEffect(() => {
    const unsubscribe = window.mazzo.onRewardChanged(setRewards);
    void window.mazzo.getRevealedReward().then(setRewards);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onDismiss]);


  if (!rewards?.length) {
    return <div />;
  }

  return <>
  {rewards.map(reward => (
    <div
      className={styles.overlay}
      role="dialog"
      aria-label={reward.displayName}
      onClick={onDismiss}
      >
      <figure className={styles.polaroid}>
        <img src={reward.src} alt="" draggable={false} />
        <figcaption>{reward.displayName}</figcaption>
      </figure>
    </div>
  ))}
  </>
}
