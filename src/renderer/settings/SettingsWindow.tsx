import type { HorizontalAnchor, PetLayerMode } from "../../shared/types";
import { useSettingsStore } from "../store/settingsStore";

export function SettingsWindow(): React.JSX.Element {
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);

  if (!settings) {
    return <div className="settings-window" />;
  }

  const setLayerMode = (petLayerMode: PetLayerMode): void => {
    void updateSettings({ petLayerMode });
  };

  const setBottomOffset = (bottomOffset: number): void => {
    void updateSettings({ petPosition: { bottomOffset } });
  };

  const setHorizontalAnchor = (horizontalAnchor: HorizontalAnchor): void => {
    void updateSettings({ petPosition: { horizontalAnchor } });
  };

  return (
    <main className="settings-window">
      <header className="settings-header">
        <h1>Mazzo Settings</h1>
      </header>

      <section className="settings-section">
        <h2>Pet Layer Mode</h2>
        <div className="segmented-control">
          <button
            type="button"
            className={settings.petLayerMode === "alwaysAbove" ? "active" : ""}
            onClick={() => setLayerMode("alwaysAbove")}
          >
            Always Above
          </button>
          <button
            type="button"
            className={settings.petLayerMode === "alwaysBelow" ? "active" : ""}
            onClick={() => setLayerMode("alwaysBelow")}
          >
            Always Below
          </button>
        </div>
      </section>

      <section className="settings-section">
        <h2>Pet Position</h2>
        <label className="field">
          <span>Bottom Offset</span>
          <input
            type="range"
            min="0"
            max="220"
            value={settings.petPosition.bottomOffset}
            onChange={(event) => setBottomOffset(Number(event.currentTarget.value))}
          />
          <output>{settings.petPosition.bottomOffset}px</output>
        </label>

        <div className="segmented-control">
          {(["left", "center", "right"] as const).map((anchor) => (
            <button
              key={anchor}
              type="button"
              className={settings.petPosition.horizontalAnchor === anchor ? "active" : ""}
              onClick={() => setHorizontalAnchor(anchor)}
            >
              {anchor[0].toUpperCase() + anchor.slice(1)}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
