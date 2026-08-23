import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  ACHIEVEMENT_DEFS,
  EMPTY_ACHIEVEMENT_STATE,
  type AchievementChange,
  type AchievementState
} from "../shared";

/**
 * Owns achievement state for the whole app.
 * - Persists to userData/achievements.json (mirrors ConfigService pattern).
 * - Emits `change` after every mutating operation; WindowManager subscribes
 *   and forwards the new state to every renderer via IPC.
 */
export class AchievementService {
  private readonly storagePath = join(app.getPath("userData"), "achievements.json");
  private state: AchievementState;
  private readonly listeners = new Set<(change: AchievementChange) => void>();

  constructor() {
    this.state = this.readFromDisk();
  }

  getState(): AchievementState {
    return this.state;
  }

  /** Fires listener with the achievement that changed. Returns unsubscribe. */
  onChange(listener: (change: AchievementChange) => void): () => void {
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
      console.log("achievement service unlock already unlocked", id, ACHIEVEMENT_DEFS[id]);
      return this.state;
    }
    
    const record = { unlockedAt: Date.now(), seen: false };
    this.state = {
      ...this.state,
      unlocked: {
        ...this.state.unlocked,
        [id]: record
      }
    };
    this.persist();
    this.emit({ id, record });
    console.log("achievement service unlock emitted", id, ACHIEVEMENT_DEFS[id]);
    return this.state;
  }

  markSeen(id: string): AchievementState {
    const existing = this.state.unlocked[id];
    if (!existing || existing.seen) {
      return this.state;
    }

    const record = { ...existing, seen: true };
    this.state = {
      ...this.state,
      unlocked: {
        ...this.state.unlocked,
        [id]: record
      }
    };
    this.persist();
    this.emit({ id, record });
    return this.state;
  }

  private emit(change: AchievementChange): void {
    console.log("achievement service emit", change);
    for (const listener of this.listeners) {
      listener(change);
    }
  }

  private persist(): void {
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(this.state, null, 2)}\n`, "utf8");
  }

  private readFromDisk(): AchievementState {
    if (process.env.NODE_ENV !== "production" || !existsSync(this.storagePath)) {
      console.log("achievement service load empty", this.storagePath);
      return EMPTY_ACHIEVEMENT_STATE;
    }
    try {
      const parsed = JSON.parse(readFileSync(this.storagePath, "utf8")) as AchievementState;
      console.log("achievement service read from disk",this.storagePath, parsed);
      return {
        unlocked: parsed?.unlocked ?? {}
      };
    } catch {
      return EMPTY_ACHIEVEMENT_STATE;
    }
  }
}
