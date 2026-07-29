import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { useSettingsStore } from "./store/settingsStore";
import { PetCanvasHost } from "./pet/PetCanvasHost";
import { SettingsWindow } from "./settings/SettingsWindow";
import { Toolbar } from "./toolbar/Toolbar";
import type { RendererWindowKind } from "../shared/types";
import "./styles.css";

function App(): React.JSX.Element {
  const [loaded, setLoaded] = useState(false);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const setSettings = useSettingsStore((state) => state.setSettings);
  const windowKind = useMemo<RendererWindowKind>(() => {
    const value = new URLSearchParams(window.location.search).get("window");
    if (value === "settings" || value === "toolbar" || value === "pet") {
      return value;
    }
    return "settings";
  }, []);

  useEffect(() => {
    let mounted = true;
    const unsubscribe = window.mazzo.onSettingsChanged(setSettings);

    loadSettings().finally(() => {
      if (mounted) {
        setLoaded(true);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadSettings, setSettings]);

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
