// perks.js — the roguelike draft: eight stackable upgrades, three offered
// between waves. Effects are recomputed from the owned counts so every
// system (dash, knockback, combo, graze, scoring) reads one mods object.

export const PERKS = {
  life: {
    id: "life", code: "+1", name: "EXTRA LIFE", max: 99,
    blurb: "+1 life, right now. The rink forgives once more.",
  },
  dash: {
    id: "dash", code: "DSH", name: "LONG DASH", max: 3,
    blurb: "Dash lasts 35% longer. Cross the rink in one burn.",
  },
  recharge: {
    id: "recharge", code: "RCH", name: "FAST RECHARGE", max: 3,
    blurb: "Dash recharges 22% faster. Stay dangerous.",
  },
  impact: {
    id: "impact", code: "IMP", name: "HEAVY IMPACT", max: 3,
    blurb: "Knockback +18%. Flyers stay lethal longer.",
  },
  combo: {
    id: "combo", code: "CMB", name: "SLOW BURN", max: 3,
    blurb: "Combo window +1.0s. Your chain forgives a breath.",
  },
  graze: {
    id: "graze", code: "GRZ", name: "GRAZE MAGNET", max: 3,
    blurb: "Graze from farther away; each graze pays +25 more.",
  },
  aegis: {
    id: "aegis", code: "AEG", name: "AEGIS SHIELD", max: 3,
    blurb: "A shield charge: the next death is refused.",
  },
  surge: {
    id: "surge", code: "SRG", name: "CHAIN SURGE", max: 3,
    blurb: "Every chain kill pays +25% more points.",
  },
};

export const PERK_IDS = Object.keys(PERKS);

export function perkCount(state, id) {
  const owned = state.perks.find((p) => p.id === id);
  return owned ? owned.count : 0;
}

// Fold the owned perk counts into the single mods object every system reads.
export function recomputeMods(state) {
  const n = (id) => perkCount(state, id);
  state.mods = {
    dashTimeMul: 1 + 0.35 * n("dash"),
    dashCooldownMul: Math.pow(0.78, n("recharge")),
    knockMul: 1 + 0.18 * n("impact"),
    flyTimeBonus: 0.15 * n("impact"),
    grazeReach: 16 * n("graze"),
    grazePoints: 25 + 25 * n("graze"),
    scoreMul: 1 + 0.25 * n("surge"),
  };
  state.comboWindow = 3.0 + 1.0 * n("combo");
}

// Apply a drafted perk: immediate effects (life, shield) land now, the rest
// flow through recomputeMods. Returns the perk definition.
export function applyPerk(state, id) {
  const owned = state.perks.find((p) => p.id === id);
  if (owned) owned.count += 1;
  else state.perks.push({ id, count: 1 });
  if (id === "life") state.lives += 1;
  if (id === "aegis") state.shield += 1;
  recomputeMods(state);
  return PERKS[id];
}

// Roll three distinct, not-yet-maxed perks for the between-wave draft.
export function rollDraft(state, rng) {
  const pool = PERK_IDS.filter((id) => perkCount(state, id) < PERKS[id].max);
  const picks = [];
  const bag = [...pool];
  while (picks.length < 3 && bag.length > 0) {
    const idx = Math.floor(rng() * bag.length) % bag.length;
    picks.push(PERKS[bag.splice(idx, 1)[0]]);
  }
  return picks;
}

// Short run summary for HUD chips and the game-over card: "DSH x2 · AEG x1".
export function perkSummary(state) {
  return state.perks
    .map((p) => `${PERKS[p.id].code} x${p.count}`)
    .join(" · ");
}
