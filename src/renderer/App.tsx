import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { useSettingsStore } from "./store/setting-store";
import { useNotificationsStore } from "./store/notification-store";
import { PetCanvasHost } from "./window/pet";
import { SettingsWindow } from "./settings/SettingsWindow";
import { Toolbar } from "./window/toolbar";
import { RewardOverlayHost } from "./window/reward";
import type { RendererWindowKind } from "@/shared";
import "./styles/global.less";

function App(): React.JSX.Element {
  const [loaded, setLoaded] = useState(false);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const setSettings = useSettingsStore((state) => state.setSettings);
  const hydrateNotifications = useNotificationsStore((state) => state.hydrate);
  const setAchievements = useNotificationsStore((state) => state.setAchievements);
  const windowKind = useMemo<RendererWindowKind>(() => {
    const value = new URLSearchParams(window.location.search).get("window");
    if (value === "settings" || value === "toolbar" || value === "pet" || value === "reward") {
      return value;
    }
    return "settings";
  }, []);

  useEffect(() => {
    let mounted = true;
    // Register subscribers FIRST, then hydrate initial state, so no
    // broadcast fired during hydration is missed.
    const unsubscribeSettings = window.mazzo.onSettingsChanged(setSettings);
    const unsubscribeAchievements = window.mazzo.onAchievementsChanged(setAchievements);

    Promise.all([loadSettings(), hydrateNotifications()]).finally(() => {
      if (mounted) {
        setLoaded(true);
      }
    });

    return () => {
      mounted = false;
      unsubscribeSettings();
      unsubscribeAchievements();
    };
  }, [loadSettings, setSettings, hydrateNotifications, setAchievements]);

  if (!loaded) {
    return <div className="loading" />;
  }

  if (windowKind === "pet") {
    return <PetCanvasHost />;
  }

  if (windowKind === "toolbar") {
    return <Toolbar />;
  }

  if (windowKind === "reward") {
    return <RewardOverlayHost />;
  }

  return <SettingsWindow />;
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
