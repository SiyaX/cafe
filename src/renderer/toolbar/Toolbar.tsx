import boardIcon from "../../../assets/images/board.png";
import mainIcon from "../../../assets/images/main.png";
import settingIcon from "../../../assets/images/setting.png";
import albumIcon from "../../../assets/images/album.png";

export function Toolbar(): React.JSX.Element {
  const enableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", false);
  };

  const disableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", true);
  };

  return (
    <div className="toolbar-shell" onMouseEnter={enableInteraction} onMouseLeave={disableInteraction}>
      <div className="toolbar-art">
        <img className="toolbar-art-image toolbar-main-image" src={boardIcon} alt="" draggable={false} aria-hidden="true" />
        <img className="toolbar-art-image toolbar-main-image" src={mainIcon} alt="" draggable={false} aria-hidden="true" />
        <img className="toolbar-art-image toolbar-main-image" src={albumIcon} alt="" draggable={false} aria-hidden="true" />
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
