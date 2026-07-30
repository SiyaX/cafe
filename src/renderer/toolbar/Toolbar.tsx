import boardIcon from "../../../assets/images/board.png";
import mainIcon from "../../../assets/images/main.png";
import settingIcon from "../../../assets/images/setting.png";
import albumIcon from "../../../assets/images/album.png";
import { NotificationBadge } from "../components/NotificationBadge";
import { useNotificationsStore } from "../store/notificationsStore";

export function Toolbar(): React.JSX.Element {
  const unlock = useNotificationsStore((s) => s.unlock);

  const enableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", false);
  };

  const disableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", true);
  };

  return (
    <div className="toolbar-shell" onMouseEnter={enableInteraction} onMouseLeave={disableInteraction}>
      <div className="toolbar-art">
        <img
          className="toolbar-art-image toolbar-main-image"
          src={boardIcon}
          alt=""
          draggable={false}
          aria-hidden="true"
          // Temporary trigger for manual testing: clicking the board image
          // unlocks the sample achievement so we can watch the badge appear.
          style={{ pointerEvents: "auto", cursor: "pointer" }}
          onClick={() => void unlock("first-album-photo")}
        />
        <img className="toolbar-art-image toolbar-main-image" src={mainIcon} alt="" draggable={false} aria-hidden="true" />
        <NotificationBadge anchor="toolbar.album">
          <img
            className="toolbar-art-image toolbar-main-image"
            src={albumIcon}
            alt=""
            draggable={false}
            aria-hidden="true"
          />
        </NotificationBadge>
        <img
          className="toolbar-art-image toolbar-main-image toolbar-setting-image"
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
