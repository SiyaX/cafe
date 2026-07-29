import boardIcon from "../../../assets/images/board.png";
import mainIcon from "../../../assets/images/main.png";

export function Toolbar(): React.JSX.Element {
  const enableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", false);
  };

  const disableInteraction = (): void => {
    void window.mazzo.setMousePassthrough("toolbar", true);
  };

  return (
    <div className="toolbar-shell" onMouseEnter={enableInteraction} onMouseLeave={disableInteraction}>
      <div className="toolbar-art" aria-hidden="true">
        <img className="toolbar-art-image toolbar-board-image" src={boardIcon} alt="" draggable={false} />
        <img className="toolbar-art-image toolbar-main-image" src={mainIcon} alt="" draggable={false} />
      </div>
      <button className="settings-menu-button" type="button" aria-label="Open settings" onClick={() => window.mazzo.openSettings()}>
        <span aria-hidden="true">⚙</span>
      </button>
    </div>
  );
}
