// palette.js — the Ricochet Rink risograph palette and enemy silhouettes.
// Bone paper, one ink, one hero colour, one danger colour. Vermilion is
// reserved ONLY for lethal threats so a glance always reads the danger.

export const COLORS = {
  paper: "#F2EDE4",
  paperWarm: "#E8DFC9",
  paperDot: "#DCD4C2",
  faint: "#C9BC9C",
  ink: "#141414",
  player: "#2B3A8F",
  playerLight: "#5B6FD6",
  danger: "#E2452B",
  dangerDark: "#B02E18",
  gold: "#D9A441",
  goldDark: "#9C7422",
  white: "#FFFFFF",
};

export const ARENA = {
  width: 1280,
  height: 800,
  wall: 28,
};

// One unmistakable silhouette per enemy type.
export const ENEMY_SILHOUETTES = {
  chaser: "square",
  charger: "chevron",
  orbiter: "ring",
  spinner: "diamond",
};

export const ENEMY_LABELS = {
  chaser: "CHASER",
  charger: "CHARGER",
  orbiter: "ORBITER",
  spinner: "SPINNER",
};
