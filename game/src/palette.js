// palette.js — the Ricochet Rink risograph palette and the cast list.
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

// One unmistakable creature per enemy type — the cast the banners and
// the game-over card name. The bodies themselves live in characters.js.
export const ENEMY_LABELS = {
  chaser: "GNASH",
  charger: "BORIS",
  orbiter: "OCULO",
  spinner: "TIZZY",
};
