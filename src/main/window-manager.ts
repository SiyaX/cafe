import { BrowserWindow, screen } from "electron";
import { join } from "node:path";
import {
  PET_WINDOW_HEIGHT,
  SETTINGS_WINDOW_HEIGHT,
  SETTINGS_WINDOW_WIDTH,
  TOOLBAR_GAP,
  TOOLBAR_HEIGHT,
  TOOLBAR_WIDTH,
  IPC_CHANNELS,
  type AchievementState,
  type AppSettings, 
  type RendererWindowKind
} from "../shared";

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
    const workArea = display.workArea;

    this.petWindow = new BrowserWindow({
      x: workArea.x,
      y: workArea.y + workArea.height - PET_WINDOW_HEIGHT - settings.petPosition.bottomOffset,
      width: workArea.width,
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
    const workArea = display.workArea;

    this.toolbarWindow = new BrowserWindow({
      x: workArea.x + workArea.width - TOOLBAR_WIDTH - TOOLBAR_GAP,
      y: workArea.y + workArea.height - TOOLBAR_HEIGHT - TOOLBAR_GAP,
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
      webPreferences: this.webPreferences(),
      closable: false
    });

    this.toolbarWindow.setAlwaysOnTop(true, "floating");
    // Interactive = receive clicks. `true` means click-through (desktop pet mode).
    // Keep interactive in dev so docked DevTools can be clicked/scrolled.
    this.toolbarWindow.setIgnoreMouseEvents(!process.env.VITE_DEV_SERVER_URL, {
      forward: true
    });
    this.toolbarWindow.once("ready-to-show", () => this.toolbarWindow?.showInactive());
    this.loadRenderer(this.toolbarWindow, "toolbar");
  }

  private applyPetBounds(settings: AppSettings): void {
    if (!this.petWindow || this.petWindow.isDestroyed()) {
      return;
    }

    const display = screen.getPrimaryDisplay();
    const workArea = display.workArea;
    this.petWindow.setBounds({
      x: workArea.x,
      y: workArea.y + workArea.height - PET_WINDOW_HEIGHT - settings.petPosition.bottomOffset,
      width: workArea.width,
      height: PET_WINDOW_HEIGHT
    });
    this.applyToolbarBounds(settings);
  }

  private applyToolbarBounds(settings: AppSettings): void {
    if (!this.toolbarWindow || this.toolbarWindow.isDestroyed()) {
      return;
    }

    const display = screen.getPrimaryDisplay();
    const workArea = display.workArea;
    this.toolbarWindow.setBounds({
      x: workArea.x + workArea.width - TOOLBAR_WIDTH - TOOLBAR_GAP,
      y: workArea.y + workArea.height - settings.petPosition.bottomOffset - TOOLBAR_HEIGHT - TOOLBAR_GAP,
      width: TOOLBAR_WIDTH,
      height: TOOLBAR_HEIGHT
    });
  }

  private applyLayerMode(settings: AppSettings): void {
    if (!this.petWindow || this.petWindow.isDestroyed()) {
      return;
    }

    if (settings.petLayerMode === "alwaysAbove") {
      // Use a higher always-on-top level than the toolbar window (which uses
      // "normal") so the pet is always painted in front of the toolbar.
      this.petWindow.setAlwaysOnTop(true, "pop-up-menu");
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
    console.log("window manager broadcast achievements", state);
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
