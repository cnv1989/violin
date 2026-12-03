import { toneAdvice, DEFAULT_CAL } from '../audio/tone-analyzer.js';

/**
 * Bow Coach panel: a "bow highway" picture of the strings between the
 * bridge and the fingerboard, with the bow drawn where the *sound* says it
 * is, plus clean-tone and steady-bow meters and a calibration wizard.
 *
 * It's an estimate from the sound (brightness, noise, evenness), not a
 * camera. Calibration teaches it what your violin sounds like.
 */

const NS = 'http://www.w3.org/2000/svg';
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

const W = 260;
const H = 150;
const Y_BRIDGE = 22;
const Y_BOARD = 128;
const laneY = (p) => Y_BRIDGE + 6 + p * (Y_BOARD - Y_BRIDGE - 12);

export const LANE_LABEL = {
  bridge: 'near the bridge',
  sweet: 'in the sweet spot',
  tasto: 'near the fingerboard',
};

export class BowCoach {
  /** @param {HTMLElement} parent @param {import('../audio/tone-analyzer.js').ToneAnalyzer} analyzer */
  constructor(parent, analyzer, { compact = false } = {}) {
    this.analyzer = analyzer;
    this.root = el('div', `bc-root${compact ? ' compact' : ''}`);
    const head = el('div', 'bc-head');
    head.append(el('span', 'bc-title', 'Bow Coach'));
    this.calBtn = el('button', 'bc-cal-btn', analyzer.cal.calibrated ? 'Re-calibrate' : 'Calibrate');
    this.calBtn.addEventListener('click', () => this.openCalibration());
    head.appendChild(this.calBtn);
    this.root.appendChild(head);

    // Highway diagram
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'bc-svg' });
    // lanes (5 lanes like the "Kreisler highway")
    const laneColors = ['#e9a3a3', '#f1d39a', '#a9d8a4', '#a9d8a4', '#a9c4ec'];
    for (let i = 0; i < 5; i++) {
      const y0 = laneY(i / 5);
      const y1 = laneY((i + 1) / 5);
      svg('rect', { x: 20, y: y0, width: W - 40, height: y1 - y0, fill: laneColors[i], opacity: 0.55 }, s);
    }
    this.targetRect = svg('rect', { x: 18, y: 0, width: W - 36, height: 0, class: 'bc-target' }, s);
    // strings
    for (let i = 0; i < 4; i++) {
      const x = 70 + i * 40;
      svg('line', { x1: x, x2: x, y1: Y_BRIDGE - 4, y2: H - 4, class: 'bc-string', 'stroke-width': 2.4 - i * 0.4 }, s);
    }
    // bridge and fingerboard
    svg('rect', { x: 40, y: Y_BRIDGE - 10, width: W - 80, height: 9, rx: 3, class: 'bc-bridge' }, s);
    svg('text', { x: W / 2, y: Y_BRIDGE - 13, class: 'bc-label' }, s, 'BRIDGE');
    svg('rect', { x: 46, y: Y_BOARD, width: W - 92, height: H - Y_BOARD, rx: 3, class: 'bc-board' }, s);
    svg('text', { x: W / 2, y: H - 6, class: 'bc-label light' }, s, 'FINGERBOARD');
    svg('text', { x: 4, y: laneY(0.1) + 4, class: 'bc-side' }, s, '1');
    svg('text', { x: 4, y: laneY(0.5) + 4, class: 'bc-side' }, s, '3');
    svg('text', { x: 4, y: laneY(0.9) + 4, class: 'bc-side' }, s, '5');
    // bow
    this.bow = svg('g', { class: 'bc-bow idle' }, s);
    svg('rect', { x: 4, y: -4, width: W - 8, height: 8, rx: 4, class: 'bc-bow-stick' }, this.bow);
    svg('rect', { x: 8, y: -1.5, width: W - 16, height: 3, class: 'bc-bow-hair' }, this.bow);
    this.root.appendChild(s);

    this.verdict = el('div', 'bc-verdict', 'Play a long note so I can listen to your bow.');
    this.root.appendChild(this.verdict);

    const meters = el('div', 'bc-meters');
    this.cleanBar = this._meter(meters, 'Clean tone');
    this.steadyBar = this._meter(meters, 'Even bow');
    this.root.appendChild(meters);
    if (!compact) {
      this.root.appendChild(el('p', 'bc-note', 'The coach listens to the sound: bright and glassy means the bow is near the bridge, soft and flutey means it is over the fingerboard, noise means too much weight or too slow a bow. Calibrate once on your own violin for the best results.'));
    }
    parent.appendChild(this.root);
    this._target = null;
  }

  _meter(parent, label) {
    const row = el('div', 'bc-meter');
    row.appendChild(el('span', 'bc-meter-l', label));
    const bar = el('div', 'bc-meter-bar');
    const fill = el('div', 'bc-meter-fill');
    bar.appendChild(fill);
    row.appendChild(bar);
    parent.appendChild(row);
    return fill;
  }

  /** Highlight the lane an exercise asks for ('sweet' | 'tasto' | 'bridge' | null). */
  setTarget(lane) {
    this._target = lane;
    const ranges = { bridge: [0, 0.3], sweet: [0.3, 0.7], tasto: [0.7, 1] };
    const r = ranges[lane];
    if (!r) { this.targetRect.setAttribute('height', 0); return; }
    const y0 = laneY(r[0]);
    this.targetRect.setAttribute('y', y0 - 1);
    this.targetRect.setAttribute('height', laneY(r[1]) - y0 + 2);
  }

  update(t) {
    this._calFeed?.(t);
    if (!t || !t.sounding || t.tooHigh || t.lanePos == null) {
      this.bow.classList.add('idle');
      const adv = toneAdvice(t);
      this.verdict.textContent = adv.text;
      this.verdict.className = 'bc-verdict';
      this.cleanBar.style.width = '0%';
      this.steadyBar.style.width = '0%';
      return;
    }
    this.bow.classList.remove('idle');
    this.bow.setAttribute('transform', `translate(0 ${laneY(t.lanePos)})`);
    const adv = toneAdvice(t);
    let text = adv.text;
    let mood = adv.mood;
    if (this._target && this._target !== 'sweet' && t.quality !== 'scratchy' && t.quality !== 'airy') {
      if (t.lane === this._target) { text = `Yes! That's the sound ${LANE_LABEL[this._target]}.`; mood = 'good'; }
      else text = `Aim for the lane ${LANE_LABEL[this._target]}. You're ${LANE_LABEL[t.lane]}.`;
    }
    this.verdict.textContent = text;
    this.verdict.className = `bc-verdict ${mood}`;
    this.bow.classList.toggle('good', mood === 'good');
    const ref = this.analyzer.cal.clean ?? 0.75;
    const clean = Math.max(0, Math.min(1, t.harmonicity / ref));
    this.cleanBar.style.width = `${clean * 100}%`;
    this.cleanBar.className = `bc-meter-fill ${clean > 0.8 ? 'good' : clean > 0.55 ? 'ok' : 'bad'}`;
    const st = t.steadiness ?? 0;
    this.steadyBar.style.width = `${st * 100}%`;
    this.steadyBar.className = `bc-meter-fill ${st > 0.6 ? 'good' : st > 0.4 ? 'ok' : 'bad'}`;
  }

  // ───────────── Calibration wizard ─────────────

  openCalibration() {
    const steps = [
      { key: 'sweet', title: 'Your best sound', text: 'Play the open A string with your most beautiful sound, halfway between the bridge and the fingerboard. Keep it going.' },
      { key: 'tasto', title: 'Near the fingerboard', text: 'Now move the bow over the end of the fingerboard and play softly. It should sound gentle and flutey.' },
      { key: 'bridge', title: 'Near the bridge', text: 'Now play close to the bridge. It will sound bright and glassy. That is OK for this step!' },
    ];
    const results = {};
    let stepIdx = 0;
    const overlay = el('div', 'bc-cal');
    const box = el('div', 'bc-cal-box');
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const close = () => { this._calFeed = null; overlay.remove(); };

    const finish = () => {
      const s = results.sweet;
      if (!s) { close(); return; }
      const cal = {
        sweet: s.b,
        tasto: results.tasto ? Math.min(results.tasto.b, s.b - 0.25) : s.b - (DEFAULT_CAL.sweet - DEFAULT_CAL.tasto),
        bridge: results.bridge ? Math.max(results.bridge.b, s.b + 0.35) : s.b + (DEFAULT_CAL.bridge - DEFAULT_CAL.sweet),
        clean: Math.max(0.5, Math.min(0.95, s.h)),
        calibrated: true,
      };
      this.analyzer.setCalibration(cal);
      this.calBtn.textContent = 'Re-calibrate';
      box.innerHTML = '';
      box.append(
        el('h3', null, 'All set!'),
        el('p', null, 'The Bow Coach now knows what your violin sounds like.'),
      );
      const ok = el('button', 'ls-btn primary', 'Done');
      ok.addEventListener('click', close);
      box.appendChild(ok);
    };

    const showStep = () => {
      const st = steps[stepIdx];
      box.innerHTML = '';
      box.append(el('div', 'ls-eyebrow', `Calibrate · step ${stepIdx + 1} of ${steps.length}`), el('h3', null, st.title), el('p', null, st.text));
      const bar = el('div', 'bc-meter-bar big');
      const fill = el('div', 'bc-meter-fill good');
      bar.appendChild(fill);
      const status = el('div', 'bc-cal-status', 'Waiting for sound…');
      box.append(bar, status);
      const btns = el('div', 'ls-result-btns');
      if (stepIdx > 0) {
        const skip = el('button', 'ls-btn', 'Skip this step');
        skip.addEventListener('click', next);
        btns.appendChild(skip);
      }
      const cancel = el('button', 'ls-btn ghost', 'Cancel');
      cancel.addEventListener('click', close);
      btns.appendChild(cancel);
      box.appendChild(btns);

      const samplesB = [];
      const samplesH = [];
      let lastT = performance.now();
      let collected = 0;
      const NEED = 2500;
      this._calFeed = (t) => {
        const now = performance.now();
        const dt = Math.min(100, now - lastT);
        lastT = now;
        if (t && t.sounding && !t.tooHigh && t.brightness != null) {
          collected += dt;
          samplesB.push(t.brightness);
          samplesH.push(t.harmonicity);
          status.textContent = 'Listening… keep playing';
        } else status.textContent = 'Waiting for sound…';
        fill.style.width = `${Math.min(100, (collected / NEED) * 100)}%`;
        if (collected >= NEED) {
          const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
          results[st.key] = { b: med(samplesB), h: med(samplesH) };
          next();
        }
      };
    };

    function next() {
      stepIdx++;
      if (stepIdx >= steps.length) finish();
      else showStep();
    }

    showStep();
  }
}
