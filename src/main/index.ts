import { app, ipcMain } from "electron";
import { ConfigService } from "./ConfigService";
import { WindowManager } from "./WindowManager";
import { IPC_CHANNELS } from "../shared/ipc";
import type { RendererWindowKind, SettingsPatch } from "../shared/types";

let configService: ConfigService;
let windowManager: WindowManager;

const acquireSingleInstanceLock = app.requestSingleInstanceLock();

if (!acquireSingleInstanceLock) {
  app.quit();
}

app.whenReady().then(() => {
  configService = new ConfigService();
  windowManager = new WindowManager(() => configService.loadSettings());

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
}
