import type { HorizontalAnchor, PetLayerMode } from "../../shared/setting";
import { useSettingsStore } from "../store/setting-store";
import styles from "./setting-window.module.less";

export function SettingsWindow(): React.JSX.Element {
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);

  if (!settings) {
    return <div className={styles.window} />;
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
    <main className={styles.window}>
      <header className={styles.header}>
        <h1>Mazzo Settings</h1>
      </header>

      <section className={styles.section}>
        <h2>Pet Layer Mode</h2>
        <div className={styles.segmentedControl}>
          <button
            type="button"
            className={settings.petLayerMode === "alwaysAbove" ? styles.active : ""}
            onClick={() => setLayerMode("alwaysAbove")}
          >
            Always Above
          </button>
          <button
            type="button"
            className={settings.petLayerMode === "alwaysBelow" ? styles.active : ""}
            onClick={() => setLayerMode("alwaysBelow")}
          >
            Always Below
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Pet Position</h2>
        <label className={styles.field}>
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

        <div className={styles.segmentedControl}>
          {(["left", "center", "right"] as const).map((anchor) => (
            <button
              key={anchor}
              type="button"
              className={settings.petPosition.horizontalAnchor === anchor ? styles.active : ""}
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
