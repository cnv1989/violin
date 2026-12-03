/**
 * Bow-zone guide for whole-bow (bow distribution) exercises.
 *
 * The bow is split into four zones: frog, lower middle, upper middle, tip.
 * Down-bow on counts 1-2-3-4 travels frog → tip one zone per count;
 * up-bow on counts 5-6-7-8 travels back tip → frog.
 *
 * The marker shows where on the bow the string *should* be right now
 * (driven by the metronome). After each stroke the zones are coloured by
 * how even the sound was in each one (measured from loudness).
 */

const NS = 'http://www.w3.org/2000/svg';
export const ZONE_NAMES = ['frog', 'lower middle', 'upper middle', 'tip'];

function svg(tag, attrs = {}, parent = null, text = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

const W = 360;
const X0 = 42;   // frog end of the hair
const X1 = 336;  // tip end
const SHORT = ['FROG', 'LOWER MID', 'UPPER MID', 'TIP'];
const ZW = (X1 - X0) / 4;

export class BowZones {
  constructor(parent) {
    this.root = el('div', 'bz-root hidden');
    const head = el('div', 'bz-head');
    head.append(el('span', 'bc-title', 'Bow zones'));
    this.countEl = el('span', 'bz-count', '–');
    this.dirEl = el('span', 'bz-dir', 'Get ready');
    head.append(this.countEl, this.dirEl);
    this.root.appendChild(head);

    const s = svg('svg', { viewBox: `0 0 ${W} 96`, class: 'bz-svg' });
    // Zones (hair)
    this.zoneRects = [];
    for (let z = 0; z < 4; z++) {
      const r = svg('rect', { x: X0 + z * ZW + 1, y: 34, width: ZW - 2, height: 24, rx: 4, class: 'bz-zone' }, s);
      this.zoneRects.push(r);
      svg('text', { x: X0 + (z + 0.5) * ZW, y: 14, class: 'bz-zname' }, s, SHORT[z]);
      // Counts: down-bow (1-4) and up-bow (8-5) for each zone
      svg('text', { x: X0 + (z + 0.5) * ZW - 13, y: 84, class: 'bz-cnt down' }, s, String(z + 1));
      svg('text', { x: X0 + (z + 0.5) * ZW + 13, y: 84, class: 'bz-cnt up' }, s, String(8 - z));
    }
    // Stick, frog and tip
    svg('rect', { x: X0 - 4, y: 22, width: X1 - X0 + 10, height: 7, rx: 3, class: 'bz-stick' }, s);
    svg('rect', { x: 8, y: 22, width: 36, height: 36, rx: 6, class: 'bz-frog' }, s);
    svg('path', { d: `M${X1 + 4},22 L${X1 + 16},22 L${X1 + 10},58 L${X1},58 Z`, class: 'bz-tip' }, s);
    // The string crossing the bow: where it should be now
    this.marker = svg('g', { class: 'bz-marker idle' }, s);
    svg('line', { x1: 0, x2: 0, y1: 18, y2: 66, class: 'bz-string' }, this.marker);
    svg('circle', { cx: 0, cy: 46, r: 7, class: 'bz-dot' }, this.marker);
    this.root.appendChild(s);
    const legend = el('div', 'bz-legend');
    legend.append(el('span', 'down', '⊓ Down-bow: 1 2 3 4 (frog → tip)'), el('span', 'up', 'V Up-bow: 5 6 7 8 (tip → frog)'));
    this.root.appendChild(legend);

    this.msg = el('div', 'bz-msg', 'Use the whole bow: one zone per count, the same amount of bow on every beat.');
    this.root.appendChild(this.msg);
    parent.appendChild(this.root);
  }

  show(on) {
    this.root.classList.toggle('hidden', !on);
  }

  /**
   * @param {number|null} p      position along the bow, 0 = frog … 1 = tip (null = idle)
   * @param {number} count       1–8
   * @param {'down'|'up'} dir
   */
  setProgress(p, count, dir) {
    if (p == null) {
      this.marker.classList.add('idle');
      this.countEl.textContent = '–';
      this.dirEl.textContent = 'Get ready';
      for (const r of this.zoneRects) r.classList.remove('now');
      return;
    }
    this.marker.classList.remove('idle');
    this.marker.setAttribute('transform', `translate(${X0 + p * (X1 - X0)} 0)`);
    this.countEl.textContent = String(count);
    this.dirEl.textContent = dir === 'down' ? 'Down-bow ⟶ towards the tip' : '⟵ Up-bow towards the frog';
    this.dirEl.className = `bz-dir ${dir}`;
    const z = Math.min(3, Math.floor(p * 4 + (dir === 'up' ? 0.0001 : 0)));
    this.zoneRects.forEach((r, i) => r.classList.toggle('now', i === z));
  }

  /** Colour each zone: 'good' | 'ok' | 'bad' | null. */
  setZoneResults(results) {
    this.zoneRects.forEach((r, i) => {
      r.classList.remove('good', 'ok', 'bad');
      if (results?.[i]) r.classList.add(results[i]);
    });
  }

  setMessage(text, mood = '') {
    this.msg.textContent = text;
    this.msg.className = `bz-msg ${mood}`;
  }
}

/**
 * Judge the evenness of one stroke from loudness samples per bow zone.
 * @param {number[][]} zoneDb  dB samples for zones 0..3 (frog … tip)
 * @returns {{ even: boolean, results: string[], weakest: number|null, loudest: number|null, spread: number, missing: number[] }}
 */
export function judgeStroke(zoneDb) {
  const med = zoneDb.map((a) => {
    if (!a || a.length < 3) return null;
    const s = a.slice().sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  });
  const missing = med.map((m, i) => (m == null ? i : -1)).filter(i => i >= 0);
  const present = med.filter(m => m != null);
  if (present.length === 0) return { even: false, results: ['bad', 'bad', 'bad', 'bad'], weakest: null, loudest: null, spread: 99, missing };
  const max = Math.max(...present);
  const min = Math.min(...present);
  const results = med.map(m => (m == null ? 'bad' : max - m <= 4 ? 'good' : max - m <= 8 ? 'ok' : 'bad'));
  let weakest = null;
  let loudest = null;
  med.forEach((m, i) => {
    if (m == null) return;
    if (weakest == null || m < med[weakest]) weakest = i;
    if (loudest == null || m > med[loudest]) loudest = i;
  });
  if (missing.length) weakest = missing[0];
  const spread = max - min;
  return { even: missing.length === 0 && spread <= 8, results, weakest, loudest, spread, missing };
}

/** Kid-friendly advice for an uneven stroke. */
export function strokeAdvice(j) {
  if (j.even) return 'Even all the way. Lovely whole bow!';
  if (j.missing.length) return `The sound stopped in the ${ZONE_NAMES[j.missing[0]]} zone. Keep the bow moving and on the string the whole time.`;
  if (j.weakest === 3) return 'The sound faded at the tip. Lean a little more weight into the index finger there.';
  if (j.weakest === 0) return 'The sound was weak at the frog. Don\'t rush the start: one zone per count.';
  if (j.loudest === 0) return 'Too heavy at the frog. Let the bow’s own weight do the work there.';
  return `The ${ZONE_NAMES[j.weakest]} zone was quieter. Keep the same bow speed through every zone.`;
}
