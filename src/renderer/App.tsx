import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { useSettingsStore } from "./store/setting-store";
import { useNotificationsStore } from "./store/notification-store";
import { PetCanvasHost } from "./window/pet";
import { SettingsWindow } from "./settings/SettingsWindow";
import { Toolbar } from "./window/toolbar";
import { AlbumHost } from "./window/album";
import { ACHIEVEMENT_DEFS, type RendererWindowKind } from "@/shared";
import "./styles/global.less";

function App(): React.JSX.Element {
  const [loaded, setLoaded] = useState(false);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const setSettings = useSettingsStore((state) => state.setSettings);
  const hydrateNotifications = useNotificationsStore((state) => state.hydrate);
  const pushToast = useNotificationsStore((state) => state.pushToast);
  const applyAchievementChange = useNotificationsStore((state) => state.applyAchievementChange);

  const windowKind = useMemo<RendererWindowKind>(() => {
    const value = new URLSearchParams(window.location.search).get("window");
    if (value === "settings" || value === "toolbar" || value === "pet" || value === "album") {
      return value;
    }
    return "settings";
  }, []);

  useEffect(() => {
    let mounted = true;
    // Register subscribers FIRST, then hydrate initial state, so no
    // broadcast fired during hydration is missed.
    const offs = [
      window.mazzo.onSettingsChanged(setSettings),
      window.mazzo.onAchievementsChanged((change) => {
        applyAchievementChange(change);
        if (change.record.seen) {
          return;
        }
        const achievement = ACHIEVEMENT_DEFS[change.id];
        if (achievement) {
          pushToast({ kind: "achievement", achievement });
        }
      }),
      window.mazzo.onStaffAppeared((staff) => {
        pushToast({ kind: "attend", staff });
      }),
      window.mazzo.onStaffDisappeared((staff) => {
        pushToast({ kind: "withdraw", staff });
      }),
    ];
    Promise.all([loadSettings(), hydrateNotifications()]).finally(() => {
      if (mounted) {
        setLoaded(true);
      }
    });

    return () => {
      mounted = false;
      for (const off of offs) {
        off();
      }
    };
  }, [loadSettings, setSettings, hydrateNotifications, pushToast, applyAchievementChange]);

  if (!loaded) {
    return <div className="loading" />;
  }

  if (windowKind === "pet") {
    return <PetCanvasHost />;
  }

  if (windowKind === "toolbar") {
    return <Toolbar />;
  }

  if (windowKind === "album") {
    return <AlbumHost />;
  }

  return <SettingsWindow />;
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
