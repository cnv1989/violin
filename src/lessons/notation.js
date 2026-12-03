/**
 * Tiny note notation for lessons, plus a violin fingering solver.
 *
 * Token grammar (space separated):
 *   NOTE[@STRING][^POS][:BEATS]
 *     NOTE   = letter + optional # / b + octave   e.g. G3, F#4, Bb4
 *              or two notes joined by "+" for a double stop: D4+A4
 *              or "r" for a rest
 *     STRING = G | D | A | E   force the note onto this string
 *     POS    = force the hand position (1 = first position, 3 = third…)
 *     BEATS  = number (default comes from the exercise, usually 1)
 *   "|" bar lines are ignored (for readability only).
 *
 * Example: "G3:4 D4:4 A4@D:2 E5:2 | r:1 B4 C#5 D5"
 */

const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const NAMES_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

/** Violin open strings (standard GDAE), low to high, as MIDI numbers. */
export const VIOLIN_STRINGS = [
  { name: 'G', midi: 55 },
  { name: 'D', midi: 62 },
  { name: 'A', midi: 69 },
  { name: 'E', midi: 76 },
];
const STRING_INDEX = { G: 0, D: 1, A: 2, E: 3 };

export function parseNoteName(str) {
  const m = /^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(str);
  if (!m) throw new Error(`Bad note "${str}"`);
  const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0;
  return (Number(m[3]) + 1) * 12 + LETTER_PC[m[1].toUpperCase()] + acc;
}

/** Display name for a MIDI note. `flat` picks flat spellings. */
export function noteLabel(midi, flat = false) {
  const names = flat ? NAMES_FLAT : NAMES_SHARP;
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

export function pitchName(midi, flat = false) {
  return (flat ? NAMES_FLAT : NAMES_SHARP)[((midi % 12) + 12) % 12];
}

/**
 * Parse a notation string into note events.
 * @returns {{midi:number|null, midis:number[], beats:number, string:number|null, flat:boolean, rest:boolean}[]}
 */
export function parseNotes(text, defaultBeats = 1) {
  const out = [];
  for (const raw of text.trim().split(/\s+/)) {
    if (!raw || raw === '|') continue;
    let tok = raw;
    let beats = defaultBeats;
    let string = null;
    const colon = tok.indexOf(':');
    if (colon >= 0) {
      beats = Number(tok.slice(colon + 1));
      tok = tok.slice(0, colon);
    }
    let pos = null;
    const caret = tok.indexOf('^');
    if (caret >= 0) {
      pos = Number(tok.slice(caret + 1));
      tok = tok.slice(0, caret);
    }
    const at = tok.indexOf('@');
    if (at >= 0) {
      string = STRING_INDEX[tok.slice(at + 1).toUpperCase()];
      tok = tok.slice(0, at);
    }
    if (tok === 'r') {
      out.push({ midi: null, midis: [], beats, string: null, pos: null, flat: false, rest: true });
      continue;
    }
    const parts = tok.split('+');
    const midis = parts.map(parseNoteName);
    out.push({
      midi: midis[0],
      midis,
      beats,
      string,
      pos,
      flat: parts.some(p => /b|♭/.test(p.slice(1))),
      rest: false,
    });
  }
  return out;
}

// --- Fingering ---------------------------------------------------------------

const MAX_H = 19; // highest hand base (semitones above open where finger 1 sits)

/** Hand base → position number (finger 1 placement). */
const POS_OF_H = [1, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 8, 8, 9, 9, 10, 10, 11];

/** Finger for a stopped note `d` semitones above the hand base (or null if out of reach). */
function fingerFor(d) {
  if (d === -1 || d === 0) return 1;
  if (d === 1 || d === 2) return 2;
  if (d === 3 || d === 4) return 3;
  if (d === 5 || d === 6) return 4;
  return null;
}

export function positionOfBase(h) {
  return POS_OF_H[Math.max(0, Math.min(POS_OF_H.length - 1, h))];
}

/**
 * Assign string, finger and position to every (non-rest) note.
 * @param {ReturnType<typeof parseNotes>} notes
 * @param {{ minPos?: number, maxPos?: number, noOpen?: boolean }} opts
 *   minPos / maxPos restrict the hand position used for stopped notes.
 */
export function assignFingering(notes, opts = {}) {
  const minPos = opts.minPos ?? 1;
  const maxPos = opts.maxPos ?? 11;
  const playable = notes.filter(n => !n.rest);
  if (playable.length === 0) return notes;

  // Candidate states per note: { s, h, finger, cost }
  const cands = playable.map(n => {
    const list = [];
    const midi = n.midis.length > 1 ? Math.min(...n.midis) : n.midi;
    for (let s = 0; s < 4; s++) {
      if (n.string != null && n.string !== s) continue;
      const off = midi - VIOLIN_STRINGS[s].midi;
      if (off < 0) continue;
      if (off === 0 && !opts.noOpen) {
        // Open string: valid with any hand base (the hand stays where it is)
        for (let h = 1; h <= MAX_H; h++) {
          const pos = positionOfBase(h);
          if (pos < minPos || pos > maxPos) continue;
          if (n.pos != null && pos !== n.pos) continue;
          list.push({ s, h, finger: 0, cost: h >= 5 ? 0.8 : 0, open: true });
        }
        continue;
      }
      for (let h = 1; h <= MAX_H; h++) {
        const pos = positionOfBase(h);
        if (n.pos != null ? pos !== n.pos : (pos < minPos || pos > maxPos)) continue;
        const f = fingerFor(off - h);
        if (f == null) continue;
        let cost = 0.04 * h + (pos > 1 ? 0.6 : 0); // stay in 1st position unless it helps
        const d = off - h;
        if (d === 6) cost += 1.2;      // 4th-finger extension
        // In first position the open string is the default; 4th finger is
        // used only when asked for (e.g. "A4@D") or when it saves a crossing.
        if (d === 5 && h <= 2 && s < 3) cost += 0.8;
        if (d === -1) cost += 0.25;    // low first finger
        if (h === 1) cost += 0.2;      // prefer standard first position
        if (h === 6 || h === 9 || h === 11) cost += 0.3; // half-positions
        list.push({ s, h, finger: f, cost, open: false });
      }
    }
    if (list.length === 0) list.push({ s: 3, h: 2, finger: 4, cost: 99, open: false });
    return list;
  });

  const dp = cands.map(l => l.map(() => ({ cost: Infinity, prev: -1 })));
  cands[0].forEach((c, j) => { dp[0][j].cost = c.cost; });
  for (let i = 1; i < cands.length; i++) {
    for (let j = 0; j < cands[i].length; j++) {
      const c = cands[i][j];
      for (let k = 0; k < cands[i - 1].length; k++) {
        const pc = dp[i - 1][k].cost;
        if (pc === Infinity) continue;
        const p = cands[i - 1][k];
        let t = Math.abs(c.s - p.s) * 0.3;
        if (c.h !== p.h) {
          if (c.open) continue;          // open strings don't move the hand
          t += 2 + 0.08 * Math.abs(c.h - p.h);
          if (c.s !== p.s) t += 1; // shifting while crossing strings is awkward
        }
        const total = pc + c.cost + t;
        if (total < dp[i][j].cost) dp[i][j] = { cost: total, prev: k };
      }
    }
  }
  const last = cands.length - 1;
  let j = 0;
  for (let k = 1; k < dp[last].length; k++) if (dp[last][k].cost < dp[last][j].cost) j = k;
  for (let i = last; i >= 0; i--) {
    const c = cands[i][j];
    const n = playable[i];
    n.string = c.s;
    n.finger = c.finger;
    n.position = c.open ? null : positionOfBase(c.h);
    n.offset = (n.midis.length > 1 ? Math.min(...n.midis) : n.midi) - VIOLIN_STRINGS[c.s].midi;
    j = dp[i][j].prev;
  }
  return notes;
}
