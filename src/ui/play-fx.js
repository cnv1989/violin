import { STRING_COLORS } from './staff.js';
import { equipped } from '../lessons/rewards-store.js';

/**
 * Live "juice" while a child plays:
 *  - a string animal (G bear, D dog, A cat, E bird) that reacts to the sound,
 *  - a balloon that inflates while the note is held in tune and pops with
 *    sparkles on a Golden note,
 *  - a sound ribbon: smooth and wide for an even bow, wobbly when the pitch
 *    drifts, jagged when the tone gets scratchy,
 *  - Good / Great / Golden pop-ups, an in-a-row combo, and the Golden Note jar.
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

const INK = '#2B2140';
/** Bright balloon colours per string (G, D, A, E), matching the animals. */
const BALLOON = ['#ff8a3d', '#4d9de0', '#ffc23d', '#ff6a8e'];
export const ANIMALS = [
  { name: 'Bruno the Bear', short: 'Bruno', intro: 'I’m Bruno! G is the lowest, thickest string.', kind: 'bear', body: '#c98b5a', belly: '#f1d2b0' },
  { name: 'Dot the Dog', short: 'Dot', intro: 'I’m Dot! D is the second string, next to G.', kind: 'dog', body: '#8fb6e8', belly: '#e3eefc' },
  { name: 'Ava the Cat', short: 'Ava', intro: 'I’m Ava! A is the string we tune first.', kind: 'cat', body: '#f2c84b', belly: '#fff1c4' },
  { name: 'Eli the Bird', short: 'Eli', intro: 'I’m Eli! E is the highest, thinnest string.', kind: 'bird', body: '#ff8a8a', belly: '#ffe0e0' },
];

const CHEERS = {
  golden: ['Bow-zing!', 'Golden!', 'Shiny!', 'Perfect!'],
  great: ['Yay!', 'Lovely!', 'So good!', 'Nice one!'],
  good: ['Got it!', 'Good!', 'Keep going!'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** A short bell chime (high and quiet, so it doesn't confuse the pitch detector). */
export function chime(synth, midis, { gap = 0.07, vol = 0.12, dur = 0.35 } = {}) {
  if (!synth || synth.ctx.state !== 'running') return 0;
  const ctx = synth.ctx;
  const t0 = ctx.currentTime + 0.01;
  midis.forEach((m, i) => {
    const t = t0 + i * gap;
    const f = 440 * Math.pow(2, (m - 69) / 12);
    for (const [mult, g] of [[1, 1], [2.76, 0.25]]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * mult;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol * g, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(env).connect(synth.master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  });
  return (midis.length - 1) * gap + dur;
}

export class PlayFx {
  /**
   * @param {HTMLElement} parent
   * @param {{ getSynth: () => any, getVolume: () => number, soundsOn: () => boolean }} deps
   */
  constructor(parent, deps) {
    this.deps = deps;
    this.root = el('div', 'fx-root');

    // Animal
    this.critterBox = el('div', 'fx-critter idle');
    this.bubble = el('div', 'fx-bubble hidden');
    this.critterBox.appendChild(this.bubble);
    this._buildCritter();
    this.nameEl = el('div', 'fx-critter-name', '');
    this.critterBox.appendChild(this.nameEl);

    // Balloon
    this.balloonBox = el('div', 'fx-balloon');
    this._buildBalloon();

    // HUD: combo + jar
    const hud = el('div', 'fx-hud');
    this.comboEl = el('div', 'fx-combo hidden');
    this.comboN = el('span', 'fx-combo-n', '0');
    this.comboEl.append(this.comboN, el('span', 'fx-combo-l', 'in a row'));
    this.jarEl = el('div', 'fx-jar');
    this._buildJar();
    this.jarN = el('span', 'fx-jar-n', '0');
    const jarL = el('div', 'fx-jar-l');
    jarL.append(this.jarN, el('span', null, 'golden notes'));
    this.jarEl.appendChild(jarL);
    this.sessionEl = el('div', 'fx-session', '');
    hud.append(this.comboEl, this.jarEl, this.sessionEl);

    const top = el('div', 'fx-top');
    top.append(this.critterBox, this.balloonBox, hud);
    this.root.appendChild(top);

    // Ribbon
    this.canvas = el('canvas', 'fx-ribbon');
    this.root.appendChild(this.canvas);
    this.popLayer = el('div', 'fx-pops');
    this.root.appendChild(this.popLayer);

    parent.appendChild(this.root);
    this.combo = 0;
    this.bestCombo = 0;
    this._last = null;
    this._hue = 0;
    this._mood = 'idle';
    this._moodSince = 0;
    this.setString(2);
    this.applyTreasures();
  }

  // ───────────── Building the pictures ─────────────

  _buildCritter() {
    const s = svg('svg', { viewBox: '0 0 100 100', class: 'fx-critter-svg' });
    this.critterG = svg('g', { class: 'fx-crit' }, s);
    const g = this.critterG;
    this.earsG = svg('g', {}, g);
    this.bodyC = svg('ellipse', { cx: 50, cy: 60, rx: 32, ry: 30, stroke: INK, 'stroke-width': 3 }, g);
    this.bellyC = svg('ellipse', { cx: 50, cy: 70, rx: 18, ry: 14 }, g);
    // eyes
    this.eyesG = svg('g', { class: 'fx-eyes' }, g);
    for (const x of [38, 62]) {
      svg('ellipse', { cx: x, cy: 52, rx: 7, ry: 8, fill: '#fff', stroke: INK, 'stroke-width': 2 }, this.eyesG);
      svg('circle', { cx: x + 1, cy: 54, r: 4, fill: INK }, this.eyesG);
      svg('circle', { cx: x + 2.5, cy: 52, r: 1.4, fill: '#fff' }, this.eyesG);
      svg('circle', { cx: x - 0.5, cy: 56, r: 0.8, fill: '#fff' }, this.eyesG);
    }
    // happy eyes (^ ^)
    this.happyEyes = svg('g', { class: 'fx-eyes-happy' }, g);
    for (const x of [38, 62]) svg('path', { d: `M${x - 6},55 Q${x},46 ${x + 6},55`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, this.happyEyes);
    svg('ellipse', { cx: 30, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
    svg('ellipse', { cx: 70, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
    this.noseG = svg('g', {}, g);
    // mouths
    svg('path', { d: 'M43,68 Q50,74 57,68', fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round', class: 'fx-mouth calm' }, g);
    svg('path', { d: 'M41,67 Q50,82 59,67 Z', fill: '#c0394b', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', class: 'fx-mouth big' }, g);
    svg('ellipse', { cx: 50, cy: 71, rx: 3.5, ry: 4, fill: '#c0394b', stroke: INK, 'stroke-width': 2, class: 'fx-mouth oh' }, g);
    // hat slot
    this.hatG = svg('g', { class: 'fx-hat' }, g);
    // sparkles for golden notes
    this.sparkG = svg('g', { class: 'fx-sparks' }, s);
    for (const [x, y, r] of [[12, 22, 5], [88, 18, 6], [90, 70, 4], [8, 74, 4]]) {
      svg('path', { d: `M${x},${y - r} L${x + r * 0.3},${y - r * 0.3} L${x + r},${y} L${x + r * 0.3},${y + r * 0.3} L${x},${y + r} L${x - r * 0.3},${y + r * 0.3} L${x - r},${y} L${x - r * 0.3},${y - r * 0.3} Z`, fill: '#ffc23d', stroke: INK, 'stroke-width': 1 }, this.sparkG);
    }
    this.critterBox.appendChild(s);
  }

  _drawAnimal(a) {
    this.earsG.innerHTML = '';
    this.noseG.innerHTML = '';
    const body = a.body;
    const dark = shade(body, -0.25);
    const ink = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' };
    if (a.kind === 'bear') {
      for (const x of [26, 74]) {
        svg('circle', { cx: x, cy: 34, r: 11, fill: body, ...ink }, this.earsG);
        svg('circle', { cx: x, cy: 34, r: 5, fill: a.belly }, this.earsG);
      }
      svg('ellipse', { cx: 50, cy: 62, rx: 4, ry: 3, fill: INK }, this.noseG);
    } else if (a.kind === 'dog') {
      svg('path', { d: 'M24,36 C10,40 12,66 22,70 C28,62 30,48 30,40 Z', fill: dark, ...ink }, this.earsG);
      svg('path', { d: 'M76,36 C90,40 88,66 78,70 C72,62 70,48 70,40 Z', fill: dark, ...ink }, this.earsG);
      svg('ellipse', { cx: 50, cy: 62, rx: 4.5, ry: 3.2, fill: INK }, this.noseG);
    } else if (a.kind === 'cat') {
      svg('path', { d: 'M24,44 L28,18 L44,34 Z', fill: body, ...ink }, this.earsG);
      svg('path', { d: 'M76,44 L72,18 L56,34 Z', fill: body, ...ink }, this.earsG);
      svg('path', { d: 'M47,61 L53,61 L50,64 Z', fill: '#ff8fa3', stroke: INK, 'stroke-width': 1.5 }, this.noseG);
      for (const sgn of [-1, 1]) {
        svg('line', { x1: 50 + sgn * 10, y1: 64, x2: 50 + sgn * 24, y2: 61, stroke: INK, 'stroke-width': 1.5 }, this.noseG);
        svg('line', { x1: 50 + sgn * 10, y1: 66, x2: 50 + sgn * 24, y2: 68, stroke: INK, 'stroke-width': 1.5 }, this.noseG);
      }
    } else {
      // bird: a crest and a beak
      svg('path', { d: 'M44,32 C40,18 48,14 50,26 C52,12 62,16 56,32 Z', fill: dark, ...ink }, this.earsG);
      svg('path', { d: 'M44,62 L56,62 L50,70 Z', fill: '#ffb703', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, this.noseG);
    }
  }

  _buildBalloon() {
    const s = svg('svg', { viewBox: '0 0 100 130', class: 'fx-balloon-svg' });
    this.balloonG = svg('g', { class: 'fx-bal' }, s);
    this.balloonScale = svg('g', {}, this.balloonG);
    this.balloonShape = svg('path', { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, this.balloonScale);
    this.balloonShine = svg('ellipse', { cx: 38, cy: 38, rx: 6, ry: 10, fill: '#fff', opacity: 0.55, transform: 'rotate(25 38 38)' }, this.balloonScale);
    svg('path', { d: 'M50,92 Q46,104 52,112 Q56,120 50,128', fill: 'none', stroke: INK, 'stroke-width': 1.5 }, this.balloonG);
    this.burstG = svg('g', { class: 'fx-burst' }, s);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      svg('circle', { cx: 50 + Math.cos(a) * 34, cy: 50 + Math.sin(a) * 34, r: i % 2 ? 3 : 4.5, fill: ['#ffc23d', '#ff6a8e', '#2ec4b6', '#7b5cff', '#ff8a3d'][i % 5], stroke: INK, 'stroke-width': 1 }, this.burstG);
    }
    this.balloonBox.appendChild(s);
    this.setGrowth(0, false);
  }

  _balloonPath(shape) {
    return balloonPath(shape);
  }

  _buildJar() {
    const s = svg('svg', { viewBox: '0 0 40 48', class: 'fx-jar-svg' });
    const clip = svg('clipPath', { id: `fxjar${Math.random().toString(36).slice(2, 7)}` }, s);
    svg('path', { d: 'M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z' }, clip);
    this.jarFill = svg('rect', { x: 0, y: 44, width: 40, height: 0, fill: '#ffb703', 'clip-path': `url(#${clip.id})` }, s);
    svg('path', { d: 'M8,12 L32,12 C36,16 36,40 32,44 L8,44 C4,40 4,16 8,12 Z', fill: 'rgba(255,255,255,0.12)', stroke: INK, 'stroke-width': 2.5 }, s);
    svg('rect', { x: 9, y: 5, width: 22, height: 7, rx: 2, fill: '#c98b5a', stroke: INK, 'stroke-width': 2.5 }, s);
    svg('text', { x: 20, y: 36, 'text-anchor': 'middle', 'font-size': 16, fill: INK, 'font-weight': 700 }, s, '♪');
    this.jarEl.appendChild(s);
  }

  // ───────────── State ─────────────

  /** Which string the current note is on (0 = G … 3 = E): picks the animal. */
  setString(s) {
    const i = s == null || s < 0 || s > 3 ? 2 : s;
    if (i === this._animal) return;
    this._animal = i;
    const a = ANIMALS[i];
    this.bodyC.setAttribute('fill', a.body);
    this.bellyC.setAttribute('fill', a.belly);
    this._drawAnimal(a);
    this.nameEl.textContent = a.short;
    this.nameEl.style.color = STRING_COLORS[i];
    if (!equipped('balloon')) this.balloonShape.setAttribute('fill', BALLOON[i]);
    // Each animal introduces its string the first time it appears
    this._met ??= new Set();
    if (!this._met.has(i)) {
      this._met.add(i);
      this.say(a.intro, 2800);
    }
  }

  applyTreasures() {
    const b = equipped('balloon');
    this.balloonShape.setAttribute('d', this._balloonPath(b?.shape));
    this.balloonShape.setAttribute('fill', b?.color ?? BALLOON[this._animal ?? 2]);
    this._ribbon = equipped('ribbon')?.id ?? null;
    this._drawHat(equipped('hat')?.id ?? null);
  }

  _drawHat(id) {
    this.hatG.innerHTML = '';
    drawHat(this.hatG, id);
  }

  setJar(n, bump = false) {
    this.jarN.textContent = String(n);
    const fill = n === 0 ? 0 : ((n - 1) % 50 + 1) / 50; // a jar holds 50, then a fresh one
    this.jarFill.setAttribute('y', 44 - fill * 32);
    this.jarFill.setAttribute('height', fill * 32);
    if (bump) {
      this.jarEl.classList.remove('bump');
      void this.jarEl.offsetWidth;
      this.jarEl.classList.add('bump');
    }
  }

  setSessionText(t) { this.sessionEl.textContent = t; }

  /** 0..1: how full the balloon is for the current note. */
  setGrowth(frac, good) {
    const f = Math.max(0, Math.min(1, frac));
    const sc = 0.35 + f * 0.65;
    this.balloonScale.setAttribute('transform', `translate(50 90) scale(${sc}) translate(-50 -90)`);
    this.balloonBox.classList.toggle('good', !!good && f > 0);
  }

  /**
   * Per-frame: update the ribbon and the animal's mood.
   * @param {{ freq: number|null, cents: number|null, inTune: boolean, tone: any }} f
   */
  frame({ freq, cents, inTune, tone }) {
    const now = performance.now();
    const mood = !freq ? 'idle' : inTune ? 'happy' : 'curious';
    if (mood !== this._mood && now - this._moodSince > 180) {
      this._mood = mood;
      this._moodSince = now;
      this.critterBox.classList.remove('idle', 'happy', 'curious');
      this.critterBox.classList.add(mood);
    }
    this._drawRibbon(freq, cents, inTune, tone);
  }

  _drawRibbon(freq, cents, inTune, tone) {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (!w || !h) return;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this._last = null; }
    const g = c.getContext('2d');
    const step = Math.max(1, Math.round(2 * dpr));
    g.globalCompositeOperation = 'copy';
    g.drawImage(c, -step, 0);
    g.globalCompositeOperation = 'source-over';
    const x = w - 6 * dpr;
    if (!freq || cents == null) { this._last = null; return; }
    const mid = h / 2;
    const cl = Math.max(-50, Math.min(50, cents));
    let y = mid + (cl / 50) * (h / 2 - 8 * dpr);
    const q = tone?.quality;
    if (q === 'scratchy' || q === 'airy') y += (Math.random() - 0.5) * 10 * dpr;
    const db = tone?.db ?? -30;
    const steady = tone?.steadiness ?? 0.6;
    const thick = Math.max(3, Math.min(16, (db + 55) * 0.35)) * (0.6 + 0.4 * steady) * dpr;
    let color;
    this._hue = (this._hue + 2) % 360;
    if (this._ribbon === 'ribbon-rainbow') color = `hsl(${this._hue},85%,58%)`;
    else if (this._ribbon === 'ribbon-candy') color = Math.floor(this._hue / 20) % 2 ? '#ff6a8e' : '#ffd1dc';
    else if (this._ribbon === 'ribbon-ocean') color = `hsl(${180 + 20 * Math.sin(this._hue / 20)},70%,50%)`;
    else color = inTune ? (q === 'clean' ? '#2ec4b6' : '#7bc96f') : '#ff8a3d';
    if (q === 'scratchy') color = '#e05a47';
    const last = this._last ?? { x: x - step, y };
    g.strokeStyle = color;
    g.lineWidth = thick;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(last.x - step, last.y);
    g.lineTo(x, y);
    g.stroke();
    if (inTune && q === 'clean' && Math.random() < 0.25) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x - Math.random() * 8 * dpr, y + (Math.random() - 0.5) * thick, 1.6 * dpr, 0, Math.PI * 2);
      g.fill();
    }
    this._last = { x, y };
  }

  clearRibbon() {
    const c = this.canvas;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    this._last = null;
  }

  // ───────────── Note results ─────────────

  /**
   * A note just finished. tier: 'golden' | 'great' | 'good' | 'late' | 'miss'.
   * Returns how long (s) any reward sound lasts, so scoring can ignore it.
   */
  noteDone(tier, { silent = false } = {}) {
    let soundSec = 0;
    const synth = !silent && this.deps.soundsOn() ? this.deps.getSynth() : null;
    const vol = 0.06 + 0.12 * (this.deps.getVolume?.() ?? 0.5);
    if (tier === 'golden' || tier === 'great' || tier === 'good') {
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this._pop(tier === 'golden' ? 'Golden!' : tier === 'great' ? 'Great!' : 'Good!', tier);
      this._balloon(tier === 'golden' ? 'pop' : 'float');
      if (tier !== 'good') this.say(pick(CHEERS[tier]));
      if (tier === 'golden') soundSec = chime(synth, [96, 100, 103, 108], { vol });
      else if (tier === 'great') soundSec = chime(synth, [96, 103], { vol: vol * 0.8 });
      if (this.combo >= 5 && this.combo % 5 === 0) {
        setTimeout(() => this._pop(`${this.combo} in a row!`, 'combo'), 250);
        this.say(this.combo >= 10 ? 'You’re on fire!' : 'Wow, a combo!');
        soundSec = Math.max(soundSec, chime(synth, [96, 98, 100, 103, 105, 108], { gap: 0.05, vol }));
        this.comboEl.classList.remove('milestone');
        void this.comboEl.offsetWidth;
        this.comboEl.classList.add('milestone');
      }
    } else {
      this.combo = 0;
      this._balloon('shrink');
      if (tier === 'late') this.say('Almost!');
    }
    this.comboN.textContent = String(this.combo);
    this.comboEl.classList.toggle('hidden', this.combo < 2);
    return soundSec;
  }

  resetRun() {
    this.combo = 0;
    this.bestCombo = 0;
    this.comboEl.classList.add('hidden');
    this.setGrowth(0, false);
    this.clearRibbon();
    this.bubble.classList.add('hidden');
  }

  say(text, ms = 1400) {
    this.bubble.textContent = text;
    this.bubble.classList.remove('hidden', 'show');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('show');
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => this.bubble.classList.add('hidden'), ms);
  }

  _pop(text, kind) {
    const p = el('div', `fx-pop ${kind}`, text);
    this.popLayer.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }

  _balloon(anim) {
    const b = this.balloonBox;
    b.classList.remove('pop', 'float', 'shrink');
    void b.offsetWidth;
    b.classList.add(anim);
    clearTimeout(this._balT);
    this._balT = setTimeout(() => { b.classList.remove(anim); this.setGrowth(0, false); }, 650);
  }
}

/** SVG path of a balloon shape (0..100 box, knot at 50,90). */
export function balloonPath(shape) {
  if (shape === 'heart') return 'M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z';
  if (shape === 'star') return 'M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z';
  return 'M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z';
}

/** Draw a hat treasure into an SVG group (critter coordinates, 0..100). */
export function drawHat(g, id) {
  const ink = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' };
  if (id === 'hat-party') {
    svg('path', { d: 'M38,32 L50,4 L62,32 Z', fill: '#7b5cff', ...ink }, g);
    svg('path', { d: 'M42,24 L58,24 M45,16 L55,16', stroke: '#ffc23d', 'stroke-width': 3 }, g);
    svg('circle', { cx: 50, cy: 4, r: 4, fill: '#ff6a8e', ...ink }, g);
  } else if (id === 'hat-bow') {
    svg('path', { d: 'M50,28 L34,18 L34,38 Z M50,28 L66,18 L66,38 Z', fill: '#ff6a8e', ...ink }, g);
    svg('circle', { cx: 50, cy: 28, r: 5, fill: '#ff4d6d', ...ink }, g);
  } else if (id === 'hat-flower') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      svg('circle', { cx: 68 + Math.cos(a) * 7, cy: 28 + Math.sin(a) * 7, r: 6, fill: '#fff', ...ink }, g);
    }
    svg('circle', { cx: 68, cy: 28, r: 5, fill: '#ffc23d', ...ink }, g);
  } else if (id === 'hat-crown') {
    svg('path', { d: 'M32,32 L30,12 L41,22 L50,8 L59,22 L70,12 L68,32 Z', fill: '#ffc23d', ...ink }, g);
    svg('circle', { cx: 50, cy: 24, r: 3, fill: '#ff6a8e' }, g);
  } else if (id === 'hat-wizard') {
    svg('path', { d: 'M30,32 L70,32 L56,26 L48,0 L42,26 Z', fill: '#3d348b', ...ink }, g);
    svg('path', { d: 'M48,16 l2,-4 l2,4 l-4,-2 h4 z', fill: '#ffc23d' }, g);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
