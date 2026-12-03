import { VIOLIN_STRINGS } from '../lessons/notation.js';

/**
 * Treble-clef staff for lesson exercises (SVG, horizontally scrolling).
 * Shows each note on the staff with its letter name underneath and the
 * finger number above, highlights the current note and colours results.
 *
 * Notes come from notation.js (midi/midis, beats, flat, finger, string, rest).
 */

const NS = 'http://www.w3.org/2000/svg';
const SP = 10;            // staff space (px)
const HALF = SP / 2;
const STEP_E4 = 30;       // diatonic step of the bottom line (E4)
const OTTAVA_FROM = 93;   // A6 and above are written an octave lower with 8va

export const STRING_COLORS = ['#c46a2a', '#3f7cc4', '#b08a1e', '#c24848'];

// pitch class → [letter index (C=0), accidental]
const SHARP_SPELL = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
const FLAT_SPELL = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const ACC_GLYPH = { 1: '♯', '-1': '♭', 0: '♮' };

function spell(midi, flat) {
  const pc = ((midi % 12) + 12) % 12;
  const [li, acc] = (flat ? FLAT_SPELL : SHARP_SPELL)[pc];
  const octave = Math.floor(midi / 12) - 1;
  return { step: octave * 7 + li, acc, letter: LETTERS[li] };
}

/** Pick a written duration (base value + dot) for a beat length. */
function durationOf(beats) {
  const opts = [];
  for (const base of [4, 2, 1, 0.5, 0.25]) {
    opts.push({ base, dot: false, len: base });
    opts.push({ base, dot: true, len: base * 1.5 });
  }
  let best = opts[0];
  for (const o of opts) if (Math.abs(o.len - beats) < Math.abs(best.len - beats)) best = o;
  return { ...best, triplet: Math.abs(beats - 1 / 3) < 0.01 || Math.abs(beats - 2 / 3) < 0.01 };
}

function svg(tag, attrs = {}, parent = null, text = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}

// Treble clef drawn as a stroked path (units: staff spaces, origin = top line)
const CLEF_PATH = 'M17,33 C12,34 10,27 15,25.5 C21,24 25,30 23,35 C21,41 11,42 7.5,36 C3,29 8,20 15,14 C21,8.5 23,1 21,-7 C19.5,-12 15.5,-11 15,-4 L19,47 C19.8,53 15,56 11.5,53.5';

export class StaffView {
  constructor(parent) {
    this.wrap = document.createElement('div');
    this.wrap.className = 'ls-staff-wrap';
    parent.appendChild(this.wrap);
    this.showNames = true;
    this._items = [];
  }

  /**
   * @param {object[]} notes   parsed + fingered notes (one time through)
   * @param {{ meter?: number, check?: string }} opts
   */
  render(notes, opts = {}) {
    this.notes = notes;
    this.opts = opts;
    const meter = opts.meter || 4;
    const pickup = opts.pickup || 0;
    const startBeat = pickup ? meter - pickup : 0; // a pickup starts part-way through a bar
    this.wrap.innerHTML = '';
    this._items = [];

    // Vertical range (diatonic steps) → layout
    let minStep = STEP_E4;
    let maxStep = STEP_E4 + 8;
    const layout = notes.map((n) => {
      if (n.rest) return { rest: true };
      const ottava = Math.min(...n.midis) >= OTTAVA_FROM;
      const heads = [...new Set(n.midis)].sort((a, b) => a - b).map((m) => spell(ottava ? m - 12 : m, n.flat));
      for (const h of heads) { minStep = Math.min(minStep, h.step); maxStep = Math.max(maxStep, h.step); }
      return { heads, ottava };
    });

    const topPad = 34 + Math.max(0, maxStep - (STEP_E4 + 8)) * HALF + 14; // finger row + ledger room + stems
    const yTopLine = topPad;
    const yStep = (step) => yTopLine + (STEP_E4 + 8 - step) * HALF;
    const yBottomLine = yStep(STEP_E4);
    const belowLedgers = Math.max(0, STEP_E4 - minStep) * HALF;
    const yNames = yBottomLine + belowLedgers + 34;
    const height = yNames + 26;

    // Horizontal layout
    let x = 58;
    let beatPos = startBeat;
    const xs = [];
    const bars = [];
    notes.forEach((n, i) => {
      const accW = layout[i].heads?.some(h => h.acc !== 0) ? 10 : 0;
      x += accW;
      xs.push(x);
      x += 30 + Math.min(4, n.beats) * 9;
      beatPos += n.beats;
      if (Math.abs(beatPos / meter - Math.round(beatPos / meter)) < 1e-6 && i < notes.length - 1) {
        bars.push(x - 8);
        x += 6;
      }
    });
    const width = x + 20;

    const root = svg('svg', { class: 'ls-staff', width, height, viewBox: `0 0 ${width} ${height}` });
    this.svg = root;
    this.highlight = svg('rect', { class: 'ls-staff-hl', x: -100, y: 4, width: 36, height: height - 8, rx: 8 }, root);

    // Staff lines
    for (let l = 0; l < 5; l++) {
      const y = yTopLine + l * SP;
      svg('line', { x1: 8, x2: width - 8, y1: y, y2: y, class: 'ls-st-line' }, root);
    }
    svg('line', { x1: 8, x2: 8, y1: yTopLine, y2: yBottomLine, class: 'ls-st-line' }, root);
    svg('line', { x1: width - 8, x2: width - 8, y1: yTopLine, y2: yBottomLine, class: 'ls-st-bar end' }, root);
    for (const bx of bars) svg('line', { x1: bx, x2: bx, y1: yTopLine, y2: yBottomLine, class: 'ls-st-line' }, root);

    // Clef
    svg('path', { d: CLEF_PATH, class: 'ls-st-clef', transform: `translate(6 ${yTopLine}) scale(0.95)` }, root);
    svg('circle', { cx: 6 + 11 * 0.95, cy: yTopLine + 52 * 0.95, r: 2.6, class: 'ls-st-clefdot' }, root);
    if (meter) {
      svg('text', { x: 40, y: yTopLine + 18, class: 'ls-st-time' }, root, String(meter));
      svg('text', { x: 40, y: yTopLine + 38, class: 'ls-st-time' }, root, '4');
    }

    // Labels for the rows
    svg('text', { x: 10, y: yNames, class: 'ls-st-rowlabel' }, root, 'Note');
    svg('text', { x: 10, y: 18, class: 'ls-st-rowlabel' }, root, 'Finger');

    // Notes
    let barIdx = 0;
    let accMemory = new Map();
    let cumBeats = startBeat;
    let bowIdx = 0;
    notes.forEach((n, i) => {
      const g = svg('g', { class: 'ls-st-note' }, root);
      const cx = xs[i];
      const lay = layout[i];
      const dur = durationOf(n.beats);
      if (lay.rest) {
        this._drawRest(g, cx, yStep(STEP_E4 + 4), dur);
      } else {
        const heads = lay.heads;
        const filled = dur.base <= 1;
        const midStep = (heads[0].step + heads[heads.length - 1].step) / 2;
        const stemUp = midStep < STEP_E4 + 4;
        for (const h of heads) {
          const y = yStep(h.step);
          // Ledger lines
          for (let s = STEP_E4 - 2; s >= h.step; s -= 2) svg('line', { x1: cx - 10, x2: cx + 10, y1: yStep(s), y2: yStep(s), class: 'ls-st-ledger' }, g);
          for (let s = STEP_E4 + 10; s <= h.step; s += 2) svg('line', { x1: cx - 10, x2: cx + 10, y1: yStep(s), y2: yStep(s), class: 'ls-st-ledger' }, g);
          // Accidental (shown when it differs from what the bar already set)
          const prev = accMemory.has(h.step) ? accMemory.get(h.step) : 0;
          if (h.acc !== prev) {
            svg('text', { x: cx - 12, y: y + 5, class: 'ls-st-acc' }, g, ACC_GLYPH[h.acc]);
            accMemory.set(h.step, h.acc);
          }
          svg('ellipse', {
            cx, cy: y, rx: 6.2, ry: 4.4,
            transform: `rotate(-20 ${cx} ${y})`,
            class: `ls-st-head${filled ? '' : ' open'}`,
          }, g);
          if (dur.dot) svg('circle', { cx: cx + 10, cy: h.step % 2 === 0 ? y - 3 : y, r: 1.6, class: 'ls-st-dot' }, g);
        }
        if (dur.base < 4) {
          const yLow = yStep(heads[0].step);
          const yHigh = yStep(heads[heads.length - 1].step);
          const sx = stemUp ? cx + 5.6 : cx - 5.6;
          const y1 = stemUp ? yLow : yHigh;
          const y2 = stemUp ? yHigh - 34 : yLow + 34;
          svg('line', { x1: sx, x2: sx, y1, y2, class: 'ls-st-stem' }, g);
          const flags = dur.base === 0.5 ? 1 : dur.base === 0.25 ? 2 : 0;
          for (let f = 0; f < flags; f++) {
            const fy = y2 + (stemUp ? f * 7 : -f * 7);
            const d = stemUp
              ? `M${sx},${fy} c1,6 10,8 8,18 c2,-8 -4,-12 -8,-13 z`
              : `M${sx},${fy} c1,-6 10,-8 8,-18 c2,8 -4,12 -8,13 z`;
            svg('path', { d, class: 'ls-st-flag' }, g);
          }
          if (dur.triplet) svg('text', { x: cx, y: stemUp ? y2 - 4 : y2 + 12, class: 'ls-st-trip' }, g, '3');
        }
        if (lay.ottava) {
          const yh = yStep(heads[heads.length - 1].step);
          svg('text', { x: cx, y: Math.max(32, (stemUp ? yh - 38 : yh) - 10), class: 'ls-st-8va' }, g, '8va');
        }

        // Bow marks: ⊓ down-bow, V up-bow (alternating)
        if (this.opts.bowMarks) {
          const yHigh = yStep(heads[heads.length - 1].step);
          const y = Math.max(30, Math.min(yTopLine - 8, yHigh - 12));
          const down = (bowIdx++ % 2) === 0;
          if (down) svg('path', { d: `M${cx - 6},${y} L${cx - 6},${y - 9} L${cx + 6},${y - 9} L${cx + 6},${y}`, class: 'ls-st-bowmark' }, g);
          else svg('path', { d: `M${cx - 5},${y - 10} L${cx},${y} L${cx + 5},${y - 10}`, class: 'ls-st-bowmark' }, g);
        }
        // Finger number (above) and letter name (below), coloured by string
        const color = STRING_COLORS[n.string] ?? 'currentColor';
        if (n.finger != null) {
          const harmonic = this.opts.check === 'harmonic' && n.offset === 12;
          const f = svg('text', { x: cx, y: 18, class: 'ls-st-finger', fill: color }, g, harmonic ? '◦' : String(n.finger));
          f.classList.toggle('hidden-name', !this.showNames);
        }
        const name = n.midis.map((m) => {
          const sp = spell(m, n.flat);
          return sp.letter + (sp.acc === 1 ? '♯' : sp.acc === -1 ? '♭' : '');
        }).join('+');
        const nameEl = svg('text', { x: cx, y: yNames, class: 'ls-st-name', fill: color }, g, name);
        nameEl.classList.toggle('hidden-name', !this.showNames);
        const strEl = svg('text', { x: cx, y: yNames + 15, class: 'ls-st-str' }, g, n.string != null ? VIOLIN_STRINGS[n.string].name : '');
        strEl.classList.toggle('hidden-name', !this.showNames);
      }
      cumBeats += n.beats;
      // New bar → reset accidentals
      if (bars[barIdx] != null && Math.abs(cumBeats / meter - Math.round(cumBeats / meter)) < 1e-6) {
        accMemory = new Map();
        barIdx++;
      }
      this._items.push({ g, x: cx });
    });

    this.wrap.appendChild(root);
    this.setCurrent(-1);
  }

  _drawRest(g, cx, yMid, dur) {
    if (dur.base >= 2) {
      const y = dur.base === 4 ? yMid - SP : yMid - 4;
      svg('rect', { x: cx - 6, y, width: 12, height: 5, class: 'ls-st-rest' }, g);
      return;
    }
    if (dur.base === 1) {
      svg('path', { d: `M${cx - 2},${yMid - 14} l6,7 l-5,6 l6,7 c-5,-2 -8,1 -4,6`, class: 'ls-st-restq' }, g);
      return;
    }
    svg('circle', { cx: cx - 2, cy: yMid - 4, r: 2.4, class: 'ls-st-rest' }, g);
    svg('path', { d: `M${cx - 2},${yMid - 3} l7,-2 l-5,14`, class: 'ls-st-restq' }, g);
  }

  setShowNames(show) {
    this.showNames = show;
    for (const n of this.wrap.querySelectorAll('.ls-st-name, .ls-st-str, .ls-st-finger')) n.classList.toggle('hidden-name', !show);
  }

  /** Reveal the name of one note (used after a note-reading answer). */
  revealName(i) {
    const it = this._items[i];
    if (!it) return;
    for (const n of it.g.querySelectorAll('.ls-st-name, .ls-st-str, .ls-st-finger')) n.classList.remove('hidden-name');
  }

  setCurrent(i) {
    const it = this._items[i];
    for (const x of this._items) x.g.classList.remove('current');
    if (!it) { this.highlight.setAttribute('x', -100); return; }
    it.g.classList.add('current');
    this.highlight.setAttribute('x', it.x - 18);
    const target = it.x - this.wrap.clientWidth / 3;
    this.wrap.scrollTo?.({ left: Math.max(0, target), behavior: 'smooth' });
  }

  setResult(i, result) {
    const it = this._items[i];
    if (!it) return;
    it.g.classList.remove('good', 'ok', 'bad');
    if (result) it.g.classList.add(result === 'clean' ? 'good' : result === 'late' ? 'ok' : 'bad');
  }

  clearResults() {
    for (const it of this._items) it.g.classList.remove('good', 'ok', 'bad');
  }
}
