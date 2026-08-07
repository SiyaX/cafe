import { useEffect, useRef } from "react";
import { createPetEngine, type PetEngineRuntime } from "@/engine/create-pet-engine";
import { useSettingsStore } from "@/renderer/store/setting-store";
import styles from "./pet-canvas-host.module.less";

export function PetCanvasHost(): React.JSX.Element {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<PetEngineRuntime | null>(null);
  const settings = useSettingsStore((state) => state.settings);

  useEffect(() => {
    if (!hostRef.current || !settings) {
      return;
    }

    let disposed = false;

    createPetEngine(hostRef.current, settings, window.mazzo.getPetConfig).then(async (runtime) => {
      if (disposed) {
        runtime.engine.stop();
        return;
      }

      runtimeRef.current = runtime;
      await runtime.engine.start();
    });

    return () => {
      disposed = true;
      runtimeRef.current?.engine.stop();
      runtimeRef.current = null;
    };
  }, [settings]);

  useEffect(() => {
    if (settings) {
      runtimeRef.current?.renderSystem.applySettings(settings);
    }
  }, [settings]);

  return <div ref={hostRef} className={styles.host} />;
}
