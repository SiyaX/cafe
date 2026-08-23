import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DEFAULT_PET_CONFIG, DEFAULT_SETTINGS, type AppSettings, type PetConfig, type SettingsPatch } from "../shared";

export class ConfigService {
  private readonly userSettingsPath = join(app.getPath("userData"), "settings.json");

  loadSettings(): AppSettings {
    return this.readJsonFile<AppSettings>(this.userSettingsPath, DEFAULT_SETTINGS);
  }

  saveSettings(settings: AppSettings): void {
    mkdirSync(dirname(this.userSettingsPath), { recursive: true });
    writeFileSync(this.userSettingsPath, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
  }

  updateSettings(patch: SettingsPatch): AppSettings {
    const current = this.loadSettings();
    const next: AppSettings = {
      ...current,
      ...patch,
      petPosition: {
        ...current.petPosition,
        ...patch.petPosition
      }
    };
    this.saveSettings(next);
    return next;
  }

  loadPetConfig(id = "boss"): PetConfig {
    const fileName = `default-${id}.json`;
    const bundledPath = app.isPackaged
      ? join(process.resourcesPath, "config", "pets", fileName)
      : join(process.cwd(), "config", "pets", fileName);

    return this.readJsonFile<PetConfig>(bundledPath, DEFAULT_PET_CONFIG);
  }

  private readJsonFile<T>(path: string, fallback: T): T {
    if (!existsSync(path)) {
      return fallback;
    }

    try {
      return JSON.parse(readFileSync(path, "utf8")) as T;
    } catch {
      return fallback;
    }
  }
}
