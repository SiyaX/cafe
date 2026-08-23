import { useRef } from "react";
import boardIcon from "@assets/images/board.png";
import mainIcon from "@assets/images/main.png";
import settingIcon from "@assets/images/setting.png";
import albumIcon from "@assets/images/album.png";
import { NotificationBadge } from "@/renderer/components/NotificationBadge";
import { Toast } from "@/renderer/window/toolbar/Toast";
import styles from "./index.module.less";

export function Toolbar(): React.JSX.Element {
  const artRef = useRef<HTMLDivElement | null>(null);

  const enableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", false);
  };

  const disableInteraction = (): void => {
    // In dev, keep the window interactive so DevTools (docked or not) can
    // receive clicks. mouseleave would otherwise turn click-through back on.
    if (import.meta.env.DEV) {
      return;
    }
    void window.mazzo.setMousePassthrough("toolbar", true);
  };

  return (
    <div className={styles.root}>
      <Toast />
      <div className={styles.shell} onMouseEnter={enableInteraction} onMouseLeave={disableInteraction}>
        <div ref={artRef} className={`${styles.art} art-stack`}>
          <div className="art-layer art-layer--interactive" data-layer="board">
            <img src={boardIcon} alt="" draggable={false} aria-hidden="true" />
          </div>
          <div className="art-layer art-layer--base" data-layer="main">
            <img src={mainIcon} alt="" draggable={false} aria-hidden="true" />
          </div>
          <div
            className="art-layer"
            data-layer="album"
            role="button"
            tabIndex={0}
            onClick={() => window.mazzo.revealReward([])}
          >
            <NotificationBadge anchor="toolbar.album">
              <img src={albumIcon} alt="" draggable={false} aria-hidden="true" />
            </NotificationBadge>
          </div>
          <div
            className="art-layer art-layer--interactive"
            data-layer="setting"
            role="button"
            tabIndex={0}
            onClick={() => window.mazzo.openSettings()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                window.mazzo.openSettings();
              }
            }}
          >
            <img src={settingIcon} alt="Open settings" draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
