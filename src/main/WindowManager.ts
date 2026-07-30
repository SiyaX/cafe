import { BrowserWindow, screen } from "electron";
import { join } from "node:path";
import {
  PET_WINDOW_HEIGHT,
  SETTINGS_WINDOW_HEIGHT,
  SETTINGS_WINDOW_WIDTH,
  TOOLBAR_GAP,
  TOOLBAR_HEIGHT,
  TOOLBAR_WIDTH
} from "../shared/constants";
import { IPC_CHANNELS } from "../shared/ipc";
import type { AchievementState } from "../shared/achievements";
import type { AppSettings, RendererWindowKind } from "../shared/types";

export class WindowManager {
  private petWindow: BrowserWindow | null = null;
  private toolbarWindow: BrowserWindow | null = null;
  private settingsWindow: BrowserWindow | null = null;

  constructor(private readonly getSettings: () => AppSettings) {}

  createCoreWindows(): void {
    this.createPetWindow();
    this.createToolbarWindow();
  }

  openSettingsWindow(): void {
    if (this.settingsWindow && !this.settingsWindow.isDestroyed()) {
      this.settingsWindow.show();
      this.settingsWindow.focus();
      return;
    }

    this.settingsWindow = new BrowserWindow({
      width: SETTINGS_WINDOW_WIDTH,
      height: SETTINGS_WINDOW_HEIGHT,
      title: "Mazzo Settings",
      resizable: false,
      maximizable: false,
      fullscreenable: false,
      show: false,
      webPreferences: this.webPreferences()
    });

    this.settingsWindow.once("ready-to-show", () => this.settingsWindow?.show());
    this.settingsWindow.on("closed", () => {
      this.settingsWindow = null;
    });

    this.loadRenderer(this.settingsWindow, "settings");
  }

  applySettings(settings: AppSettings): void {
    this.applyPetBounds(settings);
    this.applyLayerMode(settings);
    this.broadcastSettings(settings);
  }

  setMousePassthrough(windowKind: RendererWindowKind, ignore: boolean): void {
    const target = this.getWindow(windowKind);
    if (!target || target.isDestroyed()) {
      return;
    }

    target.setIgnoreMouseEvents(ignore, { forward: true });
  }

  private createPetWindow(): void {
    const settings = this.getSettings();
    const display = screen.getPrimaryDisplay();

    this.petWindow = new BrowserWindow({
      x: display.bounds.x,
      y: display.bounds.y + display.bounds.height - PET_WINDOW_HEIGHT - settings.petPosition.bottomOffset,
      width: display.bounds.width,
      height: PET_WINDOW_HEIGHT,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      hasShadow: false,
      skipTaskbar: true,
      focusable: false,
      show: false,
      webPreferences: this.webPreferences()
    });

    this.petWindow.setIgnoreMouseEvents(true, { forward: true });
    this.applyLayerMode(settings);
    this.petWindow.once("ready-to-show", () => this.petWindow?.showInactive());
    this.loadRenderer(this.petWindow, "pet");
  }

  private createToolbarWindow(): void {
    const display = screen.getPrimaryDisplay();

    this.toolbarWindow = new BrowserWindow({
      x: display.bounds.x + display.bounds.width - TOOLBAR_WIDTH - TOOLBAR_GAP,
      y: display.bounds.y + display.bounds.height - TOOLBAR_HEIGHT - TOOLBAR_GAP,
      width: TOOLBAR_WIDTH,
      height: TOOLBAR_HEIGHT,
      frame: false,
      transparent: true,
      resizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      hasShadow: false,
      show: false,
      webPreferences: this.webPreferences()
    });

    this.toolbarWindow.setAlwaysOnTop(true, "floating");
    this.toolbarWindow.setIgnoreMouseEvents(true, { forward: true });
    this.toolbarWindow.once("ready-to-show", () => this.toolbarWindow?.showInactive());
    this.loadRenderer(this.toolbarWindow, "toolbar");
  }

  private applyPetBounds(settings: AppSettings): void {
    if (!this.petWindow || this.petWindow.isDestroyed()) {
      return;
    }

    const display = screen.getPrimaryDisplay();
    this.petWindow.setBounds({
      x: display.bounds.x,
      y: display.bounds.y + display.bounds.height - PET_WINDOW_HEIGHT - settings.petPosition.bottomOffset,
      width: display.bounds.width,
      height: PET_WINDOW_HEIGHT
    });
    this.applyToolbarBounds(settings);
  }

  private applyToolbarBounds(settings: AppSettings): void {
    if (!this.toolbarWindow || this.toolbarWindow.isDestroyed()) {
      return;
    }

    const display = screen.getPrimaryDisplay();
    this.toolbarWindow.setBounds({
      x: display.bounds.x + display.bounds.width - TOOLBAR_WIDTH - TOOLBAR_GAP,
      y: display.bounds.y + display.bounds.height - settings.petPosition.bottomOffset - TOOLBAR_HEIGHT - TOOLBAR_GAP,
      width: TOOLBAR_WIDTH,
      height: TOOLBAR_HEIGHT
    });
  }

  private applyLayerMode(settings: AppSettings): void {
    if (!this.petWindow || this.petWindow.isDestroyed()) {
      return;
    }

    if (settings.petLayerMode === "alwaysAbove") {
      this.petWindow.setAlwaysOnTop(true, "floating");
      return;
    }

    this.petWindow.setAlwaysOnTop(false);
  }

  private broadcastSettings(settings: AppSettings): void {
    for (const win of [this.petWindow, this.toolbarWindow, this.settingsWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC_CHANNELS.settingsChanged, settings);
      }
    }
  }

  broadcastAchievements(state: AchievementState): void {
    for (const win of [this.petWindow, this.toolbarWindow, this.settingsWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC_CHANNELS.achievementsChanged, state);
      }
    }
  }

  private loadRenderer(window: BrowserWindow, kind: RendererWindowKind): void {
    const devServerUrl = process.env.VITE_DEV_SERVER_URL;
    if (devServerUrl) {
      void window.loadURL(`${devServerUrl}?window=${kind}`);
      return;
    }

    void window.loadFile(join(__dirname, "../../dist/index.html"), {
      query: { window: kind }
    });
  }

  private webPreferences(): Electron.BrowserWindowConstructorOptions["webPreferences"] {
    return {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    };
  }

  private getWindow(windowKind: RendererWindowKind): BrowserWindow | null {
    if (windowKind === "pet") {
      return this.petWindow;
    }
    if (windowKind === "toolbar") {
      return this.toolbarWindow;
    }
    return this.settingsWindow;
  }
}
