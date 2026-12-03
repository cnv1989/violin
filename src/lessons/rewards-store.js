import { todayKey } from './lesson-store.js';
import { MUSIC_CARDS, findCard } from './music-cards.js';

/**
 * Rewards that make practice feel like a game:
 *  - Golden notes: every note played in tune, with a clean tone and an
 *    even bow, is a golden note. Golden notes bring forest friends to the
 *    child's Forest Orchestra: every 50 brings a new musician.
 *  - Stickers per exercise: plain / colour / shiny follow the stars; the
 *    sparkly (holographic) sticker
 *    needs 3 stars *and* mostly golden notes (perfection is a bonus, never
 *    a gate).
 *  - Treasures: cosmetic surprises from treasure chests (balloon colours,
 *    ribbon styles, hats for the string animals). They never skip practice.
 */

const KEY = 'vaw.lessons.rewards.v1';
const fresh = () => ({ jar: 0, golden: {}, owned: [], equipped: {}, chests: {}, cards: [], quiz: {}, bandSeen: 0 });
export const FRIEND_EVERY = 50; // golden notes for each new orchestra friend

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return fresh();
}
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export const HOLO_GOLDEN = 0.7; // share of golden notes for a sparkly sticker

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

/** 'none' | 'plain' | 'colour' | 'shiny' | 'sparkly' */
export function stickerFor(stars, goldenShare) {
  if (stars >= 3 && goldenShare >= HOLO_GOLDEN) return 'sparkly';
  return ['none', 'plain', 'colour', 'shiny'][Math.max(0, Math.min(3, stars))];
}

export const STICKER_LABEL = { none: 'No sticker yet', plain: 'Sticker', colour: 'Colour sticker', shiny: 'Shiny sticker', sparkly: 'Sparkly sticker' };
export const STICKER_RANK = { none: 0, plain: 1, colour: 2, shiny: 3, sparkly: 4 };

// ───────────── Forest Orchestra ─────────────

/** How many forest friends have joined (one per FRIEND_EVERY golden notes). */
export function friendsJoined(count = state.jar) { return Math.floor(count / FRIEND_EVERY); }

/** Friends who joined but haven't been welcomed yet; marks them as seen. */
export function takeNewFriends(max) {
  const joined = Math.min(max, friendsJoined());
  const seen = Math.min(state.bandSeen || 0, joined);
  if (joined <= seen) return [];
  state.bandSeen = joined;
  save();
  return Array.from({ length: joined - seen }, (_, i) => seen + i);
}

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
  state = fresh();
  save();
}

// ───────────── Music Cards (learning in every chest) ─────────────

export function ownedCards() { return state.cards.map(findCard).filter(Boolean); }

/** Give the next card (one of the next three in teaching order), or null if all collected. */
export function giveCard() {
  const left = MUSIC_CARDS.filter(c => !state.cards.includes(c.id));
  if (!left.length) return null;
  const pickFrom = left.slice(0, 3);
  const card = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  state.cards.push(card.id);
  save();
  return card;
}

/**
 * A riddle that reviews something already learned: a collected card that
 * was missed before, or asked least recently. Before any card is collected,
 * the first card (string names, taught in lesson 1) is used.
 */
export function pickRiddle() {
  const owned = ownedCards();
  if (!owned.length) return MUSIC_CARDS[0];
  const score = (c) => {
    const q = state.quiz[c.id];
    if (!q) return -1e12;                   // never asked: ask soon
    return (q.lastRight ? 0 : -1e11) + q.at; // missed last time, then oldest
  };
  return owned.slice().sort((a, b) => score(a) - score(b))[0];
}

export function recordRiddle(id, right) {
  const q = state.quiz[id] || { asked: 0, right: 0 };
  q.asked++;
  if (right) q.right++;
  q.lastRight = right;
  q.at = Date.now();
  state.quiz[id] = q;
  if (right) state.jar += 3; // a correct answer adds 3 golden notes
  save();
}
