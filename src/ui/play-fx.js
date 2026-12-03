import { STRING_COLORS } from './staff.js';
import { equipped } from '../lessons/rewards-store.js';
import { createCritter } from './critters.js';
import { svg, INK } from './svg.js';
import { musicianSvg, bandProgress } from './orchestra.js';

/**
 * Live "juice" while a child plays:
 *  - a string animal (G bear, D dog, A cat, E bird) that reacts to the sound:
 *    happy when the note is in tune, curious when it drifts, a cheer for
 *    every good note, and it plays its own violin while the app demonstrates,
 *  - a balloon that inflates while the note is held in tune and pops with
 *    sparkles on a Golden note,
 *  - a sound ribbon: smooth and wide for an even bow, wobbly when the pitch
 *    drifts, jagged when the tone gets scratchy,
 *  - Good / Great / Golden pop-ups, an in-a-row combo, and how close the
 *    next Forest Orchestra friend is.
 */

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/** How big the string animal is drawn (CSS makes it smaller on phones). */
const CRITTER_SIZE = 112;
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
    this.critterBox = el('div', 'fx-critter');
    this.bubble = el('div', 'fx-bubble hidden');
    this.critterSlot = el('div', 'fx-critter-slot');
    this.critterBox.append(this.bubble, this.critterSlot);
    /** One avatar per string animal, plus one with a violin, made on demand. */
    this._critters = {};
    this._hat = null;
    this._playUntil = 0;
    this.nameEl = el('div', 'fx-critter-name', '');
    this.critterBox.appendChild(this.nameEl);

    // Balloon
    this.balloonBox = el('div', 'fx-balloon');
    this._buildBalloon();

    // HUD: combo + the next Forest Orchestra friend
    const hud = el('div', 'fx-hud');
    this.comboEl = el('div', 'fx-combo hidden');
    this.comboN = el('span', 'fx-combo-n', '0');
    this.comboEl.append(this.comboN, el('span', 'fx-combo-l', 'in a row'));
    this.bandEl = el('div', 'fx-band');
    this.bandPic = el('div', 'fx-band-pic');
    const bandT = el('div', 'fx-band-t');
    this.bandN = el('span', 'fx-band-n', '');
    this.bandL = el('span', 'fx-band-l', '');
    const bar = el('div', 'fx-band-bar');
    this.bandFill = el('div', 'fx-band-fill');
    bar.appendChild(this.bandFill);
    bandT.append(this.bandN, bar, this.bandL);
    this.bandEl.append(this.bandPic, bandT);
    hud.append(this.comboEl, this.bandEl);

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

  // ───────────── State ─────────────

  /** Which string the current note is on (0 = G … 3 = E): picks the animal. */
  setString(s) {
    const i = s == null || s < 0 || s > 3 ? 2 : s;
    if (i === this._animal) return;
    this._animal = i;
    const a = ANIMALS[i];
    this._showCritter();
    this.nameEl.textContent = a.short;
    this.nameEl.style.color = STRING_COLORS[i];
    if (!equipped('balloon')) this.balloonShape.setAttribute('fill', BALLOON[i]);
    // Each animal introduces its string the first time it appears
    this._met ??= new Set();
    if (!this._met.has(i)) {
      this._met.add(i);
      this.say(a.intro, 2800);
      this.critter.react('hello');
    }
  }

  /** Put the right avatar on screen: the current string animal, with its violin while it plays along. */
  _showCritter() {
    const playing = performance.now() < this._playUntil;
    const i = this._animal ?? 2;
    const key = playing ? `violin${i}` : `${i}`;
    const mood = playing ? 'play' : this._mood;
    let c = this._critters[key];
    if (!c) {
      c = this._critters[key] = createCritter(ANIMALS[i].kind, { size: CRITTER_SIZE, mood, hat: this._hat, instrument: playing ? 'violin' : null });
    }
    if (c !== this.critter) {
      this.critter?.remove();
      this.critterSlot.appendChild(c);
      this.critter = c;
    }
    c.setHat(this._hat);
    c.setMood(mood);
  }

  /** The animal picks up its violin and plays along for `ms` (while the app demonstrates a tune). */
  playAlong(ms) {
    this._playUntil = performance.now() + ms;
    this._showCritter();
    clearTimeout(this._playT);
    this._playT = setTimeout(() => { this._playUntil = 0; this._showCritter(); }, ms);
  }

  _stopPlayAlong() {
    if (!this._playUntil) return;
    clearTimeout(this._playT);
    this._playUntil = 0;
    this._showCritter();
  }

  _react(name) {
    if (performance.now() >= this._playUntil) this.critter.react(name);
  }

  applyTreasures() {
    const b = equipped('balloon');
    this.balloonShape.setAttribute('d', this._balloonPath(b?.shape));
    this.balloonShape.setAttribute('fill', b?.color ?? BALLOON[this._animal ?? 2]);
    this._ribbon = equipped('ribbon')?.id ?? null;
    this._hat = equipped('hat')?.id ?? null;
    this.critter?.setHat(this._hat);
  }

  /** Show golden notes on the way to the next Forest Orchestra friend. */
  setGolden(total, bump = false) {
    const p = bandProgress(total);
    const key = p.next?.kind ?? 'full';
    if (key !== this._bandKey) {
      this._bandKey = key;
      this.bandPic.innerHTML = '';
      if (p.next) this.bandPic.appendChild(musicianSvg(p.next, { size: 46, hidden: true, crop: 'face' }));
      else this.bandPic.textContent = '🎺';
    }
    if (p.next) {
      this.bandN.textContent = `${p.have} / ${p.need}`;
      this.bandL.textContent = 'golden notes to the next band friend';
      this.bandFill.style.width = `${(p.have / p.need) * 100}%`;
    } else {
      this.bandN.textContent = String(total);
      this.bandL.textContent = 'golden notes · full band!';
      this.bandFill.style.width = '100%';
    }
    if (bump) {
      this.bandEl.classList.remove('bump');
      void this.bandEl.offsetWidth;
      this.bandEl.classList.add('bump');
    }
  }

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
      if (now >= this._playUntil) this.critter.setMood(mood);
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
      this._react(tier);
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
      if (tier === 'late') {
        this.say('Almost!');
        this._react('almost');
      }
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
    this._stopPlayAlong();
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
