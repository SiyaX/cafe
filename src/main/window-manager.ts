import { app, BrowserWindow, screen } from "electron";
import { join } from "node:path";
import {
  PET_WINDOW_HEIGHT,
  SETTINGS_WINDOW_HEIGHT,
  SETTINGS_WINDOW_WIDTH,
  TOOLBAR_GAP,
  TOOLBAR_WIDTH,
  IPC_CHANNELS,
  type AchievementChange,
  type AppSettings,
  type CafeStaffMember,
  type CafeState,
  type RendererWindowKind,
  type RevealedReward
} from "../shared";

function appIconPath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, "assets", "images", "mazzo_icon.png")
    : join(process.cwd(), "assets", "images", "mazzo_icon.png");
}

export class WindowManager {
  private petWindow: BrowserWindow | null = null;
  private toolbarWindow: BrowserWindow | null = null;
  private settingsWindow: BrowserWindow | null = null;
  private albumWindow: BrowserWindow | null = null;
  private revealedRewards: RevealedReward[] = [];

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
      icon: appIconPath(),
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
    this.applyRewardBounds();
    this.broadcastSettings(settings);
  }

  setMousePassthrough(windowKind: RendererWindowKind, ignore: boolean): void {
    const target = this.getWindow(windowKind);
    if (!target || target.isDestroyed()) {
      return;
    }

    target.setIgnoreMouseEvents(ignore, { forward: true });
  }

  getRevealedReward(): RevealedReward[] | null {
    return this.revealedRewards;
  }

  openRewardReveal(rewards: RevealedReward[]): void {
    this.revealedRewards = rewards;
    if (this.albumWindow && !this.albumWindow.isDestroyed()) {
      this.applyRewardBounds();
      this.sendReward();
      this.albumWindow.show();
      this.albumWindow.focus();
      return;
    }
    this.createAlbumWindow();
  }

  dismissRewardReveal(): void {
    this.revealedRewards = [];
    this.sendReward();
    if (this.albumWindow && !this.albumWindow.isDestroyed()) {
      this.albumWindow.hide();
    }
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
      closable: false,
      show: false,
      icon: appIconPath(),
      webPreferences: this.webPreferences()
    });

    this.petWindow.setIgnoreMouseEvents(true, { forward: true });
    this.applyLayerMode(settings);
    this.petWindow.once("ready-to-show", () => this.petWindow?.showInactive());
    this.loadRenderer(this.petWindow, "pet");
  }

  private createToolbarWindow(): void {
    const settings = this.getSettings();
    const display = screen.getPrimaryDisplay();
    const workArea = display.workArea;

    this.toolbarWindow = new BrowserWindow({
      x: workArea.x + workArea.width - TOOLBAR_WIDTH - TOOLBAR_GAP,
      y: workArea.y,
      width: TOOLBAR_WIDTH,
      height: workArea.height - settings.petPosition.bottomOffset,
      frame: false,
      transparent: true,
      resizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      hasShadow: false,
      show: false,
      icon: appIconPath(),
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

  private createAlbumWindow(): void {
    const workArea = screen.getPrimaryDisplay().workArea;

    this.albumWindow = new BrowserWindow({
      x: workArea.x,
      y: workArea.y,
      width: workArea.width,
      height: workArea.height,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      maximizable: false,
      fullscreenable: false,
      hasShadow: false,
      skipTaskbar: true,
      focusable: true,
      show: false,
      icon: appIconPath(),
      webPreferences: this.webPreferences()
    });

    // Above pet (`pop-up-menu`) and toolbar (`floating`) so the polaroid is visible.
    this.albumWindow.setAlwaysOnTop(true, "screen-saver");
    this.albumWindow.once("ready-to-show", () => {
      this.sendReward();
      this.albumWindow?.show();
      this.albumWindow?.focus();
    });
    this.albumWindow.on("closed", () => {
      this.albumWindow = null;
      this.revealedRewards = [];
    });
    this.loadRenderer(this.albumWindow, "album");
  }

  private applyRewardBounds(): void {
    if (!this.albumWindow || this.albumWindow.isDestroyed()) {
      return;
    }

    const workArea = screen.getPrimaryDisplay().workArea;
    this.albumWindow.setBounds({
      x: workArea.x,
      y: workArea.y,
      width: workArea.width,
      height: workArea.height
    });
  }

  private sendReward(): void {
    if (!this.albumWindow || this.albumWindow.isDestroyed()) {
      return;
    }
    this.albumWindow.webContents.send(IPC_CHANNELS.rewardChanged, this.revealedRewards);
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
      y: workArea.y,
      width: TOOLBAR_WIDTH,
      height: workArea.height - settings.petPosition.bottomOffset,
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

  broadcastAchievementChanged(change: AchievementChange): void {
    console.log("window manager broadcast achievement", change);
    for (const win of [this.petWindow, this.toolbarWindow, this.settingsWindow, this.albumWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC_CHANNELS.achievementsChanged, change);
      }
    }
  }

  broadcastCafe(state: CafeState): void {
    for (const win of [this.petWindow, this.toolbarWindow, this.settingsWindow, this.albumWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(IPC_CHANNELS.cafeChanged, state);
      }
    }
  }

  notifyStaffAppeared(staff: CafeStaffMember): void {
    this.sendStaffEvent(IPC_CHANNELS.staffAppeared, staff);
  }

  notifyStaffDisappeared(staff: CafeStaffMember): void {
    this.sendStaffEvent(IPC_CHANNELS.staffDisappeared, staff);
  }

  private sendStaffEvent(channel: string, payload: unknown): void {
    for (const win of [this.petWindow, this.toolbarWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(channel, payload);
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
    if (windowKind === "album") {
      return this.albumWindow;
    }
    return this.settingsWindow;
  }
}
