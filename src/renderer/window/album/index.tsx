import { useEffect, useState } from "react";
import type { RevealedReward } from "@/shared/setting";
import { PHOTO_DEFS, LOCKED_PHOTO_DEF, PhotoDef } from "@/shared/album";
import { isPhotoUnlocked } from "@/shared/achievements";
import { useNotificationsStore } from "@/renderer/store/notification-store";
import { albumPhotoUrl, albumThumbUrl } from "@/utils";
import styles from "./index.module.less";

type AlbumView = "idle" | "rewards" | "gallery";

export function AlbumHost(): React.JSX.Element {
  const [rewards, setRewards] = useState<RevealedReward[]>([]);
  const [view, setView] = useState<AlbumView>("idle");
  const closeAlbum = (): void => {
    setView("idle");
    void window.mazzo.dismissReward();
  };

  useEffect(() => {
    const applyRewards = (next: RevealedReward[] | null): void => {
      const list = next ?? [];
      setRewards(list);
      setView(list.length > 0 ? "rewards" : "gallery");
    };

    const unsubscribe = window.mazzo.onRewardChanged(applyRewards);
    void window.mazzo.getRevealedReward().then(applyRewards);
    return unsubscribe;
  }, []);

  const dismissRewardAt = (index: number): void => {
    setRewards((current) => {
      const next = current.filter((_, i) => i !== index);
      if (next.length === 0) {
        setView("gallery");
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") {
        return;
      }
      if (view === "rewards" && rewards.length > 0) {
        dismissRewardAt(rewards.length - 1);
        return;
      }
      if (view === "gallery") {
        closeAlbum();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, rewards.length]);

  if (view === "gallery") {
    return <PhotoGallery onClose={closeAlbum} />;
  }

  if (view !== "rewards" || rewards.length === 0) {
    return <div />;
  }

  return (
    <>
      {rewards.map((reward, index) => (
        <div
          key={`${reward.src}-${index}`}
          className={styles.overlay}
          role="dialog"
          aria-label={reward.displayName}
          onClick={() => dismissRewardAt(index)}
        >
          <figure className={styles.polaroid}>
            <img src={albumPhotoUrl(reward.src)} alt="" draggable={false} />
            <figcaption>{reward.displayName}</figcaption>
          </figure>
        </div>
      ))}
    </>
  );
}

function PhotoGallery({ onClose }: { onClose: () => void }): React.JSX.Element {
  const achievements = useNotificationsStore((s) => s.achievements);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-label="Album"
      onClick={onClose}
    >
      <section
        className={styles.gallery}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.galleryHeader}>
          <h1>相册</h1>
          <button type="button" className={styles.galleryClose} onClick={onClose}>
            Close
          </button>
        </header>
        <ul className={styles.thumbs}>
          {PHOTO_DEFS.map((photo) => {
            const unlocked = isPhotoUnlocked(photo.id, achievements);
            const visual: PhotoDef = unlocked ? photo : LOCKED_PHOTO_DEF;
            return (
              <li key={photo.id} className={styles.thumb} data-locked={!unlocked || undefined}>
                <img
                  src={albumThumbUrl(visual.id)}
                  alt={unlocked ? photo.title : LOCKED_PHOTO_DEF.title}
                  draggable={false}
                />
                <span>{unlocked ? photo.title : LOCKED_PHOTO_DEF.title}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
