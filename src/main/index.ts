import { app, ipcMain } from "electron";
import { join } from "node:path";
import { AchievementService } from "./achievement-service";
import { ConfigService } from "./config-service";
import { WindowManager } from "./window-manager";
import {
  IPC_CHANNELS,
  type RendererWindowKind,
  type RevealedReward,
  type SettingsPatch
} from "../shared";

let configService: ConfigService;
let achievementService: AchievementService;
let windowManager: WindowManager;

const acquireSingleInstanceLock = app.requestSingleInstanceLock();

if (!acquireSingleInstanceLock) {
  app.quit();
}

app.whenReady().then(() => {
  applyDockIcon();
  configService = new ConfigService();
  achievementService = new AchievementService();
  windowManager = new WindowManager(() => configService.loadSettings());

  // Bridge: any state change in AchievementService → broadcast to every window.
  achievementService.onChange((state) => windowManager.broadcastAchievements(state));

  registerIpcHandlers();
  windowManager.createCoreWindows();

  app.on("activate", () => {
    windowManager.openSettingsWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

function applyDockIcon(): void {
  if (app.isPackaged || process.platform !== "darwin" || !app.dock) {
    return;
  }

  app.dock.setIcon(join(process.cwd(), "assets", "images", "mazzo_icon.png"));
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.settingsGet, () => configService.loadSettings());
  ipcMain.handle(IPC_CHANNELS.petConfigGet, () => configService.loadPetConfig());
  ipcMain.handle(IPC_CHANNELS.settingsOpen, () => {
    windowManager.openSettingsWindow();
  });
  ipcMain.handle(IPC_CHANNELS.settingsUpdate, (_event, patch: SettingsPatch) => {
    const settings = configService.updateSettings(patch);
    windowManager.applySettings(settings);
    return settings;
  });
  ipcMain.handle(
    IPC_CHANNELS.windowMousePassthrough,
    (_event, windowKind: RendererWindowKind, ignore: boolean) => {
      windowManager.setMousePassthrough(windowKind, ignore);
    }
  );

  ipcMain.handle(IPC_CHANNELS.achievementsGet, () => achievementService.getState());
  ipcMain.handle(IPC_CHANNELS.achievementUnlock, (_event, id: string) => {
    console.log("main achievement unlock", id);
    return achievementService.unlock(id)
  }
  );
  ipcMain.handle(IPC_CHANNELS.achievementMarkSeen, (_event, id: string) =>
    achievementService.markSeen(id)
  );
  ipcMain.handle(IPC_CHANNELS.rewardReveal, (_event, rewards: RevealedReward[]) => {
    windowManager.openRewardReveal(rewards);
  });
  ipcMain.handle(IPC_CHANNELS.rewardDismiss, () => {
    windowManager.dismissRewardReveal();
  });
  ipcMain.handle(IPC_CHANNELS.rewardGet, () => windowManager.getRevealedReward());
}
