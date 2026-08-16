import { useEffect, useRef } from "react";
import { createPetEngine, type PetEngineRuntime } from "@/engine/pet";
import { useNotificationsStore } from "@/renderer/store/notification-store";
import { useSettingsStore } from "@/renderer/store/setting-store";
import styles from "./pet-canvas-host.module.less";

export function PetCanvasHost(): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<PetEngineRuntime | null>(null);
  const settings = useSettingsStore((state) => state.settings);
  const unlock = useNotificationsStore((s) => s.unlock);

  // Create the engine once on mount
  useEffect(() => {
    const initialSettings = useSettingsStore.getState().settings;
    if (!hostRef.current || !initialSettings) {
      return;
    }
    
    // Strict Mode stabilizer
    // async start and leaves Pixi emitting on a bus with no listeners.
    let disposed = false;
    let unsubscribeBus = (): void => undefined;

    createPetEngine(hostRef.current, initialSettings, window.mazzo.getPetConfig).then(async (runtime) => {
      if (disposed) {
        runtime.engine.stop();
        return;
      }

      runtimeRef.current = runtime;

      // event bus listener returns a cleanup function
      const offs = [
        runtime.eventBus.on("pet:clicked", () => {
          // Temporary trigger for manual testing — same achievement as toolbar board.
          console.log("pet:clicked");
          void unlock("first-album-photo");
        }),
        runtime.eventBus.on("pet:pointer-enter", () => {
          console.log("pet:pointer-enter");
          void window.mazzo.setMousePassthrough("pet", false);
        }),
        runtime.eventBus.on("pet:pointer-leave", () => {
          // In dev, keep the window interactive so DevTools can receive clicks.
          // leaving mouse pass through blocked affect the toolbar window, disable for default
          // if (import.meta.env.DEV) {
          //   return;
          // }
          void window.mazzo.setMousePassthrough("pet", true);
        })
      ];
      unsubscribeBus = () => {
        for (const off of offs) {
          off();
        }
      };

      await runtime.engine.start();

      if (disposed) {
        unsubscribeBus();
        runtime.engine.stop();
        runtimeRef.current = null;
      }
    });

    return () => {
      disposed = true;
      unsubscribeBus();
      runtimeRef.current?.engine.stop();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (settings) {
      runtimeRef.current?.renderSystem.applySettings(settings);
    }
  }, [settings]);

  return <div ref={hostRef} className={styles.host} />;
}
