```mermaid
sequenceDiagram
  autonumber
  participant UI as Renderer UI<br/>(pet / toolbar)
  participant Store as notifications-store<br/>(per window)
  participant Preload as preload (mazzo)
  participant Main as main IPC
  participant Svc as AchievementService
  participant WM as WindowManager
  participant Other as Other renderer windows
  participant Badge as NotificationBadge

  Note over Store,Preload: Startup — App subscribes before hydrate
  App->>Preload: onAchievementsChanged(setAchievements)
  Preload->>Preload: ipcRenderer.on(achievementsChanged)
  App->>Preload: getAchievements()
  Preload->>Main: invoke achievementsGet
  Main->>Svc: getState()
  Svc-->>Store: hydrate → set({ achievements })

  Note over UI,Badge: Unlock path (trigger → update → emit → broadcast → listen → UI)
  UI->>Store: unlock("first-album-photo")
  Store->>Preload: unlockAchievement(id)
  Preload->>Main: invoke achievementUnlock
  Main->>Svc: unlock(id)

  Svc->>Svc: validate id / skip if already unlocked
  Svc->>Svc: update state (unlockedAt, seen:false)
  Svc->>Svc: persist achievements.json
  Svc->>Svc: emit() → onChange listeners

  Svc->>WM: onChange(state)
  WM->>WM: broadcastAchievements(state)
  WM-->>Preload: webContents.send(achievementsChanged)
  WM-->>Other: webContents.send(achievementsChanged)

  Preload->>Store: setAchievements(state)
  Note over Store: Unlock invoke return also updates this window store - duplicate, idempotent

  Store->>Badge: selector pendingForAnchor re-runs
  Badge->>Badge: show "!" if unseen for anchor

  Note over Badge,Svc: Ack path (mark seen)
  Badge->>Store: markSeen(id)
  Store->>Preload: markAchievementSeen(id)
  Preload->>Main: invoke achievementMarkSeen
  Main->>Svc: markSeen(id)
  Svc->>Svc: persist + emit()
  Svc->>WM: broadcast again
  WM-->>Store: setAchievements(seen:true)
  Store->>Badge: pending empty → badge hides

```