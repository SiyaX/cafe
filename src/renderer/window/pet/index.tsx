import { useEffect, useRef } from "react";
import { createPetEngine, type PetEngineRuntime } from "@/engine/pet";
import { useNotificationsStore } from "@/renderer/store/notification-store";
import { useSettingsStore } from "@/renderer/store/setting-store";
import type { CafeStaffMember } from "@/shared";
import styles from "./index.module.less";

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
    const runtime = createPetEngine(hostRef.current, initialSettings);
    runtimeRef.current = runtime;

    const addStaff = async (staff: CafeStaffMember): Promise<void> => {
      const petConfig = await window.mazzo.getPetConfig(staff.petConfigId);
      if (disposed) {
        return;
      }
      await runtime.addStaff(staff, petConfig);
    };

    const offs = [
      // runtime.eventBus.on("pet:clicked", () => {
      //   // Temporary trigger for manual testing — same achievement as toolbar board.
      //   console.log("pet:clicked");
      //   void unlock("first-album-photo");
      // }),
      // runtime.eventBus.on("pet:pointer-enter", () => {
      //   console.log("pet:pointer-enter");
      //   void window.mazzo.setMousePassthrough("pet", false);
      // }),
      // runtime.eventBus.on("pet:pointer-leave", () => {
      //   // In dev, keep the window interactive so DevTools can receive clicks.
      //   // leaving mouse pass through blocked affect the toolbar window, disable for default
      //   // if (import.meta.env.DEV) {
      //   //   return;
      //   // }
      //   void window.mazzo.setMousePassthrough("pet", true);
      // }),
      window.mazzo.onStaffAppeared((staff) => {
        void addStaff(staff);
      }),
      window.mazzo.onStaffDisappeared((staff) => {
        runtime.removeStaff(staff.id);
      })
    ];

    const unsubscribe = (): void => {
      for (const off of offs) {
        off();
      }
    };

    void (async () => {
      await runtime.engine.start();

      if (disposed) {
        unsubscribe();
        runtime.engine.stop();
        runtimeRef.current = null;
        return;
      }

      const cafe = await window.mazzo.getCafe();
      if (disposed) {
        return;
      }
      for (const staff of cafe.onDuty) {
        await addStaff(staff);
      }
    })();

    return () => {
      disposed = true;
      unsubscribe();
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
