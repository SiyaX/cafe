import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { useSettingsStore } from "./store/settingsStore";
import { useNotificationsStore } from "./store/notificationsStore";
import { PetCanvasHost } from "./pet/PetCanvasHost";
import { SettingsWindow } from "./settings/SettingsWindow";
import { Toolbar } from "./toolbar/Toolbar";
import type { RendererWindowKind } from "../shared/types";
import "./styles/global.less";

function App(): React.JSX.Element {
  const [loaded, setLoaded] = useState(false);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const setSettings = useSettingsStore((state) => state.setSettings);
  const hydrateNotifications = useNotificationsStore((state) => state.hydrate);
  const setAchievements = useNotificationsStore((state) => state.setAchievements);
  const windowKind = useMemo<RendererWindowKind>(() => {
    const value = new URLSearchParams(window.location.search).get("window");
    if (value === "settings" || value === "toolbar" || value === "pet") {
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

  return <SettingsWindow />;
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
