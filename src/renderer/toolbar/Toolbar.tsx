import boardIcon from "../../../assets/images/board.png";
import mainIcon from "../../../assets/images/main.png";
import settingIcon from "../../../assets/images/setting.png";
import albumIcon from "../../../assets/images/album.png";
import { NotificationBadge } from "../components/NotificationBadge";
import { useNotificationsStore } from "../store/notificationsStore";
import styles from "./Toolbar.module.less";

export function Toolbar(): React.JSX.Element {
  const unlock = useNotificationsStore((s) => s.unlock);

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
    <div className={styles.shell} onMouseEnter={enableInteraction} onMouseLeave={disableInteraction}>
      <div className={`${styles.art} art-stack`}>
        <img
          className="art-layer art-layer--interactive"
          data-layer="board"
          src={boardIcon}
          alt=""
          draggable={false}
          aria-hidden="true"
          // Temporary trigger for manual testing: clicking the board image
          // unlocks the sample achievement so we can watch the badge appear.
          onClick={() => void unlock("first-album-photo")}
        />
        <img
          className="art-layer"
          data-layer="main"
          src={mainIcon}
          alt=""
          draggable={false}
          aria-hidden="true"
        />
        <NotificationBadge anchor="toolbar.album">
          <img
            className="art-layer"
            data-layer="album"
            src={albumIcon}
            alt=""
            draggable={false}
            aria-hidden="true"
          />
        </NotificationBadge>
        <img
          className="art-layer art-layer--interactive"
          data-layer="setting"
          src={settingIcon}
          alt="Open settings"
          draggable={false}
          role="button"
          tabIndex={0}
          onClick={() => window.mazzo.openSettings()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              window.mazzo.openSettings();
            }
          }}
        />
      </div>
    </div>
  );
}
