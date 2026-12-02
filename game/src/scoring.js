// scoring.js — chain scoring, combo multiplier with a visible risk decay,
// and the graze bonus. Aggressive chaining pays roughly 5x safe play.

export const CHAIN_POINTS = [100, 250, 500, 800, 1200, 1700, 2300, 3000];
export const GRAZE_POINTS = 25;
export const COMBO_WINDOW = 3.0;

export function chainPoints(chainIndex) {
  if (chainIndex < CHAIN_POINTS.length) return CHAIN_POINTS[chainIndex];
  return 3000 + (chainIndex - CHAIN_POINTS.length + 1) * 500;
}

export function comboMultiplier(state) {
  return 1 + Math.min(8, Math.floor(state.chainKills / 2));
}

// One kill: extends the chain, refreshes the risk meter, returns the points
// actually awarded (base chain points times the current multiplier, times
// any roguelike CHAIN SURGE bonus).
export function addChainScore(state) {
  const idx = state.chainIndex;
  const pts = Math.round(
    chainPoints(idx) * comboMultiplier(state) * (state.mods?.scoreMul ?? 1),
  );
  state.score += pts;
  state.chainIndex += 1;
  state.chainKills += 1;
  state.comboTimer = state.comboWindow ?? COMBO_WINDOW;
  return pts;
}

export function grazeBonus(state) {
  const pts = state.mods?.grazePoints ?? GRAZE_POINTS;
  state.score += pts;
  return pts;
}

// The risk meter drains over ~3 s without a kill; when it empties the chain
// resets and the multiplier falls back to x1.
export function decayCombo(state, dt) {
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.comboTimer = 0;
      state.chainIndex = 0;
      state.chainKills = 0;
    }
  }
}

export function comboFraction(state) {
  return state.comboTimer / (state.comboWindow ?? COMBO_WINDOW);
}
