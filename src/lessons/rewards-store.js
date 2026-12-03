import { todayKey } from './lesson-store.js';

/**
 * Rewards that make practice feel like a game:
 *  - Golden Note jar: every note played in tune, with a clean tone and an
 *    even bow, drops a golden note into the jar.
 *  - Gems per exercise: bronze / silver / gold follow the stars; diamond
 *    needs 3 stars *and* mostly golden notes (perfection is a bonus, never
 *    a gate).
 *  - Treasures: cosmetic surprises from treasure chests (balloon colours,
 *    ribbon styles, hats for the string animals). They never skip practice.
 */

const KEY = 'vaw.lessons.rewards.v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { jar: 0, golden: {}, owned: [], equipped: {}, chests: {}, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { jar: 0, golden: {}, owned: [], equipped: {}, chests: {} };
}
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export const DIAMOND_GOLDEN = 0.7; // share of golden notes for a diamond

export function jarCount() { return state.jar; }
export function addGolden(n) {
  if (n > 0) { state.jar += n; save(); }
  return state.jar;
}

/** Best share of golden notes for an exercise (0..1). */
export function bestGolden(lessonId, i) { return state.golden[`${lessonId}#${i}`] || 0; }

/** Record a run's golden share; returns true if it's a new best. */
export function recordGolden(lessonId, i, share) {
  const k = `${lessonId}#${i}`;
  if (share > (state.golden[k] || 0)) { state.golden[k] = share; save(); return true; }
  return false;
}

/** 'none' | 'bronze' | 'silver' | 'gold' | 'diamond' */
export function gemFor(stars, goldenShare) {
  if (stars >= 3 && goldenShare >= DIAMOND_GOLDEN) return 'diamond';
  return ['none', 'bronze', 'silver', 'gold'][Math.max(0, Math.min(3, stars))];
}

export const GEM_LABEL = { none: 'No gem yet', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', diamond: 'Diamond' };

// ───────────── Treasures ─────────────

/** Cosmetic items. `rare` items are likelier when the session had many golden notes. */
export const TREASURES = [
  { id: 'balloon-sun', kind: 'balloon', name: 'Sunny balloon', color: '#ffc23d' },
  { id: 'balloon-teal', kind: 'balloon', name: 'Ocean balloon', color: '#2ec4b6' },
  { id: 'balloon-pink', kind: 'balloon', name: 'Bubblegum balloon', color: '#ff6a8e' },
  { id: 'balloon-violet', kind: 'balloon', name: 'Galaxy balloon', color: '#7b5cff' },
  { id: 'balloon-heart', kind: 'balloon', name: 'Heart balloon', color: '#ff4d6d', shape: 'heart', rare: true },
  { id: 'balloon-star', kind: 'balloon', name: 'Star balloon', color: '#ffb703', shape: 'star', rare: true },
  { id: 'ribbon-rainbow', kind: 'ribbon', name: 'Rainbow ribbon', rare: true },
  { id: 'ribbon-candy', kind: 'ribbon', name: 'Candy ribbon' },
  { id: 'ribbon-ocean', kind: 'ribbon', name: 'Ocean ribbon' },
  { id: 'hat-party', kind: 'hat', name: 'Party hat' },
  { id: 'hat-bow', kind: 'hat', name: 'Hair bow' },
  { id: 'hat-flower', kind: 'hat', name: 'Flower' },
  { id: 'hat-crown', kind: 'hat', name: 'Golden crown', rare: true },
  { id: 'hat-wizard', kind: 'hat', name: 'Wizard hat', rare: true },
];

export function ownedTreasures() { return TREASURES.filter(t => state.owned.includes(t.id)); }
export function equipped(kind) {
  const id = state.equipped[kind];
  return TREASURES.find(t => t.id === id && state.owned.includes(id)) || null;
}
export function equip(id) {
  const t = TREASURES.find(x => x.id === id);
  if (!t || !state.owned.includes(id)) return;
  state.equipped[t.kind] = state.equipped[t.kind] === id ? null : id; // tap again to take it off
  save();
}

/**
 * Open a chest: pick a treasure not yet owned. More golden notes this
 * session → better odds of a rare one. When everything is owned the
 * chest gives bonus golden notes instead.
 */
export function openChest(goldenThisSession = 0) {
  const left = TREASURES.filter(t => !state.owned.includes(t.id));
  if (!left.length) {
    const bonus = 5;
    state.jar += bonus;
    save();
    return { bonus };
  }
  const rareOdds = Math.min(0.6, 0.15 + goldenThisSession * 0.02);
  const rare = left.filter(t => t.rare);
  const common = left.filter(t => !t.rare);
  const pool = rare.length && (Math.random() < rareOdds || !common.length) ? rare : common;
  const item = pool[Math.floor(Math.random() * pool.length)];
  state.owned.push(item.id);
  if (!state.equipped[item.kind]) state.equipped[item.kind] = item.id; // wear the first one straight away
  save();
  return { item };
}

/** Chests are earned once per day for finishing today's plan, and once per completed lesson. */
export function claimChest(reason) {
  const k = reason === 'plan' ? `plan:${todayKey()}` : reason;
  if (state.chests[k]) return false;
  state.chests[k] = Date.now();
  save();
  return true;
}

export function resetRewards() {
  state = { jar: 0, golden: {}, owned: [], equipped: {}, chests: {} };
  save();
}
