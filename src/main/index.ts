import { app, ipcMain } from "electron";
import { join } from "node:path";
import { AchievementService } from "./achievement-service";
import { CafeService } from "./cafe-service";
import { ConfigService } from "./config-service";
import { WindowManager } from "./window-manager";
import {
  EMPTY_CAFE_STATE,
  IPC_CHANNELS,
  type RendererWindowKind,
  type RevealedReward,
  type SettingsPatch
} from "../shared";

let configService: ConfigService;
let achievementService: AchievementService;
let cafeService: CafeService | undefined;
let windowManager: WindowManager;

const acquireSingleInstanceLock = app.requestSingleInstanceLock();

if (!acquireSingleInstanceLock) {
  app.quit();
}

app.whenReady().then(() => {
  applyDockIcon();
  configService = new ConfigService();
  achievementService = new AchievementService();
  cafeService = new CafeService();
  windowManager = new WindowManager(() => configService.loadSettings());

  // Bridge: the changed achievement → broadcast to every window.
  achievementService.onChange((change) => windowManager.broadcastAchievementChanged(change));
  cafeService.onChange((state) => windowManager.broadcastCafe(state));
  cafeService.onStaffAppeared((staff, achievements) => {
    windowManager.notifyStaffAppeared(staff);
    for (const achievement of achievements) {
      achievementService.unlock(achievement.id);
    }
  });
  cafeService.onStaffDisappeared((staff) => windowManager.notifyStaffDisappeared(staff));

  registerIpcHandlers();
  windowManager.createCoreWindows();
  cafeService.start();

  app.on("activate", () => {
    windowManager.openSettingsWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  cafeService?.stop();
});

function applyDockIcon(): void {
  if (app.isPackaged || process.platform !== "darwin" || !app.dock) {
    return;
  }

  app.dock.setIcon(join(process.cwd(), "assets", "images", "mazzo_icon.png"));
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.settingsGet, () => configService.loadSettings());
  ipcMain.handle(IPC_CHANNELS.petConfigGet, (_event, id?: string) =>
    configService.loadPetConfig(id)
  );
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
  ipcMain.handle(IPC_CHANNELS.cafeGet, () => cafeService?.getState() ?? EMPTY_CAFE_STATE);
}
