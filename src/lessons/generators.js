import { parseNoteName } from './notation.js';

/**
 * Helpers that write lesson notation (scales, arpeggios, thirds, patterns)
 * so the curriculum doesn't have to spell every note by hand.
 */

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export const SCALES = {
  major: [2, 2, 1, 2, 2, 2, 1],
  minor: [2, 1, 2, 2, 1, 2, 2],
  harmonic: [2, 1, 2, 2, 1, 3, 1],
  melodic: [2, 1, 2, 2, 2, 2, 1], // ascending; descends as natural minor
};

const ARPS = {
  major: [4, 3, 5],
  minor: [3, 4, 5],
  dom7: [4, 3, 3, 2],
  dim7: [3, 3, 3, 3],
};

export function tok(midi, flat = false, beats = null) {
  const name = `${(flat ? FLAT : SHARP)[midi % 12]}${Math.floor(midi / 12) - 1}`;
  return beats == null ? name : `${name}:${beats}`;
}

function walk(startMidi, steps, count) {
  const out = [startMidi];
  let m = startMidi;
  for (let i = 0; i < count; i++) {
    m += steps[i % steps.length];
    out.push(m);
  }
  return out;
}

/** Ascending + descending scale. `root` like "G3". */
export function scale(root, type = 'major', octaves = 1, { flat = false, beats = null, up = true, down = true } = {}) {
  const r = parseNoteName(root);
  const n = 7 * octaves;
  const asc = walk(r, SCALES[type], n);
  let desc = asc.slice().reverse();
  if (type === 'melodic') {
    const top = asc[asc.length - 1];
    desc = walk(top, SCALES.minor.slice().reverse().map(x => -x), n);
  }
  const seq = [...(up ? asc : []), ...(down ? desc.slice(up ? 1 : 0) : [])];
  return seq.map(m => tok(m, flat, beats)).join(' ');
}

/** Arpeggio up and down over `octaves`. */
export function arpeggio(root, quality = 'major', octaves = 1, { flat = false, beats = null } = {}) {
  const r = parseNoteName(root);
  const steps = ARPS[quality];
  const asc = walk(r, steps, steps.length * octaves);
  const seq = [...asc, ...asc.slice(0, -1).reverse()];
  return seq.map(m => tok(m, flat, beats)).join(' ');
}

/** Broken thirds in a scale: 1-3, 2-4, 3-5 … up, then back down. */
export function brokenThirds(root, type = 'major', octaves = 1, { flat = false, beats = null } = {}) {
  const r = parseNoteName(root);
  const n = 7 * octaves;
  const deg = walk(r, SCALES[type], n + 2);
  const up = [];
  for (let i = 0; i < n - 1; i++) up.push(deg[i], deg[i + 2]);
  up.push(deg[n]);
  const down = [];
  for (let i = n; i >= 2; i--) down.push(deg[i], deg[i - 2]);
  return [...up, ...down.slice(1)].map(m => tok(m, flat, beats)).join(' ');
}

/** Broken octaves: G3 G4 A3 A4 … up the scale. */
export function brokenOctaves(root, type = 'major', { flat = false, beats = null } = {}) {
  const r = parseNoteName(root);
  const deg = walk(r, SCALES[type], 7);
  const out = [];
  for (const m of deg) out.push(m, m + 12);
  return out.map(m => tok(m, flat, beats)).join(' ');
}

/** Chromatic scale between two notes, up and back down. */
export function chromatic(from, to, { beats = null } = {}) {
  const a = parseNoteName(from);
  const b = parseNoteName(to);
  const asc = [];
  for (let m = a; m <= b; m++) asc.push(m);
  const seq = [...asc, ...asc.slice(0, -1).reverse()];
  return seq.map(m => tok(m, false, beats)).join(' ');
}

/** Repeat a notation fragment n times. */
export function times(fragment, n) {
  return Array.from({ length: n }, () => fragment).join(' ');
}

/** Each note of a fragment played `n` times in a row (e.g. 4 × each scale note). */
export function eachTimes(fragment, n, beats = null) {
  return fragment.trim().split(/\s+/).map(t => {
    const base = beats == null ? t : `${t.split(':')[0]}:${beats}`;
    return times(base, n);
  }).join(' ');
}
