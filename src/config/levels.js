export const LEVELS = {
  Level1Scene: {
    key: "Level1Scene",
    next: "Level2Scene",
    level: 1,
    npcCount: 4,
    requiredSaves: 3,
    hazardInterval: 2600,
    warningTime: 1700,
  },
  Level2Scene: {
    key: "Level2Scene",
    next: "Level3Scene",
    level: 2,
    npcCount: 6,
    requiredSaves: 5,
    hazardInterval: 2000,
    warningTime: 1300,
  },
  Level3Scene: {
    key: "Level3Scene",
    next: "VictoryScene",
    level: 3,
    npcCount: 7,
    requiredSaves: 6,
    hazardInterval: 1600,
    warningTime: 1000,
  },
};