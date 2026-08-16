export const IPC_CHANNELS = {
  settingsGet: "settings:get",
  settingsUpdate: "settings:update",
  settingsChanged: "settings:changed",
  petConfigGet: "pet-config:get",
  settingsOpen: "settings:open",
  windowMousePassthrough: "window:mouse-passthrough",
  achievementsGet: "achievements:get",
  achievementsChanged: "achievements:changed",
  achievementUnlock: "achievement:unlock",
  achievementMarkSeen: "achievement:mark-seen",
  rewardReveal: "reward:reveal",
  rewardDismiss: "reward:dismiss",
  rewardGet: "reward:get",
  rewardChanged: "reward:changed"
} as const;
