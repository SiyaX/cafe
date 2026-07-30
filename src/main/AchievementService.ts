import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  ACHIEVEMENT_DEFS,
  EMPTY_ACHIEVEMENT_STATE,
  type AchievementState
} from "../shared/achievements";

/**
 * Owns achievement state for the whole app.
 * - Persists to userData/achievements.json (mirrors ConfigService pattern).
 * - Emits `change` after every mutating operation; WindowManager subscribes
 *   and forwards the new state to every renderer via IPC.
 */
export class AchievementService {
  private readonly storagePath = join(app.getPath("userData"), "achievements.json");
  private state: AchievementState;
  private readonly listeners = new Set<(state: AchievementState) => void>();

  constructor() {
    this.state = this.readFromDisk();
  }

  getState(): AchievementState {
    return this.state;
  }

  /** Fires listener whenever state changes. Returns unsubscribe. */
  onChange(listener: (state: AchievementState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Idempotent unlock. Ignores unknown ids and already-unlocked achievements.
   * Returns the (possibly unchanged) state.
   */
  unlock(id: string): AchievementState {
    if (!ACHIEVEMENT_DEFS[id]) {
      return this.state;
    }
    if (this.state.unlocked[id]) {
      return this.state;
    }

    this.state = {
      ...this.state,
      unlocked: {
        ...this.state.unlocked,
        [id]: { unlockedAt: Date.now(), seen: false }
      }
    };
    this.persist();
    this.emit();
    return this.state;
  }

  markSeen(id: string): AchievementState {
    const record = this.state.unlocked[id];
    if (!record || record.seen) {
      return this.state;
    }

    this.state = {
      ...this.state,
      unlocked: {
        ...this.state.unlocked,
        [id]: { ...record, seen: true }
      }
    };
    this.persist();
    this.emit();
    return this.state;
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private persist(): void {
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(this.state, null, 2)}\n`, "utf8");
  }

  private readFromDisk(): AchievementState {
    if (!existsSync(this.storagePath)) {
      return EMPTY_ACHIEVEMENT_STATE;
    }
    try {
      const parsed = JSON.parse(readFileSync(this.storagePath, "utf8")) as AchievementState;
      return {
        unlocked: parsed?.unlocked ?? {}
      };
    } catch {
      return EMPTY_ACHIEVEMENT_STATE;
    }
  }
}
