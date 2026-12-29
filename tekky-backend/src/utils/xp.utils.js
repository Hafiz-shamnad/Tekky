export const DAILY_XP = 5;

// 100 XP per level, starting at level 1 (the app shows progress the same way)
export function calculateLevel(xp) {
  return Math.floor(xp / 100) + 1;
}

export function nextLevelXP(level) {
  return level * 100;
}
