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

/** People who ask for less motion get the same words and colours, without the flying about. */
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Restart a one-shot CSS animation that hangs on a class. */
function replay(node, cls, ...others) {
  node.classList.remove(cls, ...others);
  void node.getBoundingClientRect();
  node.classList.add(cls);
}
let uid = 0;

/** A four-point sparkle round 0,0 (the same shape the animals throw). */
const sparkle = (r) => {
  const k = +(r * 0.22).toFixed(2);
  return `M0 ${-r} Q${k} ${-k} ${r} 0 Q${k} ${k} 0 ${r} Q${-k} ${k} ${-r} 0 Q${-k} ${-k} 0 ${-r} Z`;
};
/** A quaver, its head round 0,0: the golden note that flies to the band. */
const NOTE = 'M4.6 0 a4.6 3.7 0 1 1 -9.2 0 a4.6 3.7 0 1 1 9.2 0 v-17 q8 1.5 8.5 9 q-3.5 -4 -8.5 -4 Z';
/** The balloon's string, from the knot down to the hand that holds it. */
const STRING = 'M50,92 Q46,104 52,112 Q56,120 50,128';
/** Scraps of a popped balloon, and the confetti that comes with them. */
const SCRAPS = ['M-5.5 -3 Q0 -6.5 6 -2.5 Q3.5 2 1 5.5 Q-3 2 -5.5 -3 Z', 'M-6 -1.5 Q0 -5 5.5 -4 L2 4.5 Z', 'M-4.5 -4.5 Q3 -5.5 5 0 Q0.5 1.5 -3 5 Z'];
const CONFETTI = ['#ffc23d', '#ff6a8e', '#2ec4b6', '#7b5cff', '#ffffff'];
/** How long a short-lived effect stays in the page: well past the end of its animation, which has faded it out by then. */
const LINGER = 2600;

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
    /** Short-lived effect nodes (a balloon on its way out, a pop word, a flying note). */
    this._temp = new Set();

    // Animal
    this.critterBox = el('div', 'fx-critter');
    this.bubble = el('div', 'fx-bubble hidden');
    this.critterSlot = el('div', 'fx-critter-slot');
    this.critterBox.append(this.bubble, this.critterSlot);
    /** One avatar per string animal, plus one with a violin, made on demand. */
    this._critters = {};
    this._hat = null;
    this._playUntil = 0;
    this._shownAt = 0;
    this.nameEl = el('div', 'fx-critter-name', '');
    this.critterBox.appendChild(this.nameEl);

    // Balloon
    this.balloonBox = el('div', 'fx-balloon');
    this._grow = 0;
    this._was = 0;
    this._wasT = -1e9;
    this._buildBalloon();

    // HUD: combo + the next Forest Orchestra friend
    const hud = el('div', 'fx-hud');
    this.comboEl = el('div', 'fx-combo hidden');
    this.comboN = el('span', 'fx-combo-n', '0');
    this.comboEl.append(this.comboN, el('span', 'fx-combo-l', 'in a row'));
    // three sparkles for every fifth note in a row
    for (const [i, r] of [7, 5, 6].entries()) {
      const sp = svg('svg', { class: `fx-combo-s fx-combo-s${i + 1}`, viewBox: '-10 -10 20 20', width: r * 2.6, height: r * 2.6, 'aria-hidden': 'true' });
      svg('path', { d: sparkle(8), fill: '#ffe07a', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, sp);
      this.comboEl.appendChild(sp);
    }
    this.bandEl = el('div', 'fx-band');
    this.bandPic = el('div', 'fx-band-pic');
    const bandT = el('div', 'fx-band-t');
    this.bandN = el('span', 'fx-band-n');
    this.bandNow = el('span', 'fx-band-now', '');
    this.bandN.appendChild(this.bandNow);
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

  /**
   * The balloon, from the outside in:
   *   g.fx-bal         sways on its string, always a little alive
   *     g.fx-bal-in    a new balloon pops in here after the last one has gone
   *       path         the string (it wobbles)
   *       g.fx-bal-grow  how full it is (setGrowth), springy
   *         g.fx-bal-body  rubbery wobble while the note is good
   *           halo, then g.fx-bal-skin: knot, shape, shine
   *   g.fx-exits       balloons on their way out (pop, float away, deflate): copies of the skin,
   *                    so the next note's balloon can already grow underneath
   */
  _buildBalloon() {
    const s = svg('svg', { viewBox: '0 0 100 130', class: 'fx-balloon-svg' });
    const glow = svg('radialGradient', { id: `fx-glow${++uid}` }, svg('defs', {}, s));
    svg('stop', { offset: '55%', 'stop-color': '#ffd24a', 'stop-opacity': 0.75 }, glow);
    svg('stop', { offset: '100%', 'stop-color': '#ffd24a', 'stop-opacity': 0 }, glow);
    this.balloonG = svg('g', { class: 'fx-bal' }, s);
    const inG = svg('g', { class: 'fx-bal-in' }, this.balloonG);
    svg('path', { class: 'fx-bal-string', d: STRING, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, inG);
    this.balloonScale = svg('g', { class: 'fx-bal-grow' }, inG);
    const body = svg('g', { class: 'fx-bal-body' }, this.balloonScale);
    svg('circle', { class: 'fx-bal-glow', cx: 50, cy: 50, r: 56, fill: `url(#${glow.id})` }, svg('g', { class: 'fx-bal-halo' }, body));
    this.balloonSkin = svg('g', { class: 'fx-bal-skin' }, body);
    this.balloonKnot = svg('path', { d: 'M50 88 L45.5 95.5 Q50 97.5 54.5 95.5 Z', stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, this.balloonSkin);
    this.balloonShape = svg('path', { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, this.balloonSkin);
    this.balloonShine = svg('ellipse', { cx: 38, cy: 38, rx: 6, ry: 10, fill: '#fff', opacity: 0.55, transform: 'rotate(25 38 38)' }, this.balloonSkin);
    this.exitG = svg('g', { class: 'fx-exits' }, s);
    this.balloonBox.appendChild(s);
    this.setGrowth(0, false);
  }

  _balloonPath(shape) {
    return balloonPath(shape);
  }

  _paintBalloon(fill, shape) {
    this.balloonShape.setAttribute('fill', fill);
    this.balloonKnot.setAttribute('fill', fill);
    if (shape !== undefined) {
      this.balloonShape.setAttribute('d', this._balloonPath(shape));
      // a star balloon has no bottom tip for a knot
      this.balloonKnot.style.display = shape === 'star' ? 'none' : '';
    }
  }

  // ───────────── State ─────────────

  /** Which string the current note is on (0 = G … 3 = E): picks the animal. */
  setString(s) {
    const i = s == null || s < 0 || s > 3 ? 2 : s;
    if (i === this._animal) return;
    this._animal = i;
    const a = ANIMALS[i];
    this._showCritter(true);
    this.nameEl.textContent = a.short;
    this.nameEl.style.color = STRING_COLORS[i];
    if (!equipped('balloon')) this._paintBalloon(BALLOON[i]);
    // Each animal introduces its string the first time it appears
    this._met ??= new Set();
    if (!this._met.has(i)) {
      this._met.add(i);
      this.say(a.intro, 2800);
      this.critter.react('hello');
    }
  }

  /**
   * Put the right avatar on screen: the current string animal, with its violin while it plays along.
   * @param {boolean} [hop] a different animal is coming: the old one ducks out and the new one hops in
   */
  _showCritter(hop = false) {
    const playing = performance.now() < this._playUntil;
    const i = this._animal ?? 2;
    const key = playing ? `violin${i}` : `${i}`;
    const mood = playing ? 'play' : this._mood;
    let c = this._critters[key];
    if (!c) {
      c = this._critters[key] = createCritter(ANIMALS[i].kind, { size: CRITTER_SIZE, mood, hat: this._hat, instrument: playing ? 'violin' : null });
    }
    if (c !== this.critter) {
      const old = this.critter;
      old?.remove();
      this.critterSlot.appendChild(c);
      this.critter = c;
      this._enter(old, hop);
    }
    c.setHat(this._hat);
    c.setMood(mood);
  }

  /** The avatar was swapped: move the slot it stands in (never the avatar's own parts). */
  _enter(old, hop) {
    const now = performance.now();
    // the old animal ducks out, if it had really been on screen
    if (hop && old && !calm() && this.root.offsetWidth && now - this._shownAt > 400) {
      const out = el('div', 'fx-critter-out');
      out.setAttribute('aria-hidden', 'true');
      out.appendChild(old.cloneNode(true));
      this.critterBox.insertBefore(out, this.critterSlot);
      this._transient(out, 700);
    }
    this._shownAt = now;
    replay(this.critterBox, hop ? 'hop' : 'swap', 'hop', 'swap');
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
    this._paintBalloon(b?.color ?? BALLOON[this._animal ?? 2], b?.shape ?? null);
    this._ribbon = equipped('ribbon')?.id ?? null;
    this._hat = equipped('hat')?.id ?? null;
    this.critter?.setHat(this._hat);
  }

  /**
   * Show golden notes on the way to the next Forest Orchestra friend.
   * With `bump` a golden note was just played: it flies from the balloon to the widget and is counted when it lands.
   */
  setGolden(total, bump = false) {
    const p = bandProgress(total);
    const key = p.next?.kind ?? 'full';
    if (key !== this._bandKey) {
      this._bandKey = key;
      this.bandPic.innerHTML = '';
      if (p.next) this.bandPic.appendChild(musicianSvg(p.next, { size: 46, hidden: true, crop: 'face' }));
      else this.bandPic.textContent = '🎺';
    }
    const was = this.bandNow.textContent;
    if (p.next) {
      this.bandNow.textContent = `${p.have} / ${p.need}`;
      this.bandL.textContent = 'golden notes to the next band friend';
      this.bandFill.style.transform = `scaleX(${(p.have / p.need).toFixed(4)})`;
    } else {
      this.bandNow.textContent = String(total);
      this.bandL.textContent = 'golden notes · full band!';
      this.bandFill.style.transform = 'scaleX(1)';
    }
    this.bandEl.classList.remove('bump', 'collect');
    if (bump) {
      // the old count stays up (drawn by CSS from data-was) until the note lands
      const flying = this._collect();
      if (flying) this.bandN.dataset.was = was;
      void this.bandEl.offsetWidth;
      this.bandEl.classList.add('bump');
      if (flying) this.bandEl.classList.add('collect');
    }
  }

  /** A little golden note flies from the balloon to the band widget. Returns false if it could not take off. */
  _collect() {
    const g = this._geo();
    if (!g || calm() || typeof this.root.animate !== 'function') return false;
    const fly = el('div', 'fx-fly');
    fly.setAttribute('aria-hidden', 'true');
    const s = svg('svg', { class: 'fx-fly-note', viewBox: '-10 -23 28 31', width: 28, height: 31 }, fly);
    svg('path', { d: NOTE, fill: '#ffc83d', stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, s);
    svg('ellipse', { cx: -1.2, cy: -1, rx: 1.6, ry: 1, fill: '#fff', opacity: 0.85 }, s);
    // it rises out of the pop, a little above the word, then swoops across
    const x0 = g.bx + g.bh * 0.1;
    const y0 = g.by - g.bh * 0.2;
    fly.style.left = `${x0.toFixed(1)}px`;
    fly.style.top = `${y0.toFixed(1)}px`;
    this.popLayer.appendChild(fly);
    const dx = g.px - x0;
    const dy = g.py - y0;
    const t = { duration: 620, delay: 180, fill: 'both' };
    fly.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx.toFixed(1)}px)` }], { ...t, easing: 'cubic-bezier(0.55, 0, 0.85, 0.6)' });
    s.animate([
      { transform: 'translateY(14px) scale(0.2) rotate(-30deg)', opacity: 0, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
      { transform: 'translateY(-4px) scale(1.25) rotate(10deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
      { transform: `translateY(${dy.toFixed(1)}px) scale(0.6) rotate(-14deg)`, opacity: 1, offset: 0.93 },
      { transform: `translateY(${dy.toFixed(1)}px) scale(0.2) rotate(-14deg)`, opacity: 0 },
    ], t);
    this._transient(fly);
    return true;
  }

  /** 0..1: how full the balloon is for the current note. */
  setGrowth(frac, good) {
    const f = Math.max(0, Math.min(1, frac));
    // The balloon is suddenly small again: the next note has begun. Its neighbour's result arrives in this
    // same frame, and the balloon that pops or floats away is the full one, so remember how big it was.
    if (f < this._grow - 0.2) { this._was = this._grow; this._wasT = performance.now(); }
    this._grow = f;
    const sc = (0.35 + f * 0.65).toFixed(3);
    if (sc !== this._sc) {
      this._sc = sc;
      this.balloonScale.style.transform = `scale(${sc})`;
    }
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
      const party = this.combo >= 5 && this.combo % 5 === 0;
      if (party) {
        this._pop(`${this.combo} in a row!`, 'combo'); // it comes in a beat after the first word (a CSS delay)
        this.say(this.combo >= 10 ? 'You’re on fire!' : 'Wow, a combo!');
        soundSec = Math.max(soundSec, chime(synth, [96, 98, 100, 103, 105, 108], { gap: 0.05, vol }));
      }
      // the badge: it arrives at two in a row, bumps with every note, and has a party on every fifth
      if (this.combo >= 2) replay(this.comboEl, party ? 'milestone' : this.combo === 2 ? 'enter' : 'bump', 'milestone', 'enter', 'bump');
      this.comboN.textContent = String(this.combo);
    } else {
      this.combo = 0;
      this._balloon('shrink');
      if (tier === 'late') {
        this.say('Almost!');
        this._react('almost');
      }
      // the badge fades away quietly, still showing its number while it does
      if (this.comboEl.classList.contains('hidden')) this.comboN.textContent = '0';
    }
    this.comboEl.classList.toggle('hidden', this.combo < 2);
    return soundSec;
  }

  resetRun() {
    this.combo = 0;
    this.bestCombo = 0;
    this.comboEl.classList.add('hidden');
    this.comboEl.classList.remove('milestone', 'enter', 'bump');
    this.comboN.textContent = '0';
    for (const n of this._temp) n.remove();
    this._temp.clear();
    this.balloonBox.classList.remove('renew');
    this.setGrowth(0, false);
    this.clearRibbon();
    clearTimeout(this._sayT);
    this.bubble.classList.remove('show', 'again', 'out');
    this.bubble.classList.add('hidden');
    this._stopPlayAlong();
  }

  /** The animal says something: the bubble springs out of its tail and slips away softly. */
  say(text, ms = 1400) {
    const b = this.bubble;
    const up = !b.classList.contains('hidden') && !b.classList.contains('out');
    b.textContent = text;
    b.classList.remove('hidden');
    // already talking: the new words get a little bounce rather than the whole entrance again
    replay(b, up ? 'again' : 'show', 'show', 'again', 'out');
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => {
      b.classList.add('out');
      this._sayT = setTimeout(() => b.classList.add('hidden'), 280);
    }, ms);
  }

  /** Keep a short-lived effect node until it has long finished (its animation ends invisible). */
  _transient(node, ms = LINGER) {
    this._temp.add(node);
    setTimeout(() => { node.remove(); this._temp.delete(node); }, ms);
  }

  /** Where things are inside the panel (px from its top-left corner), or null while it is not on screen. */
  _geo() {
    const root = this.root.getBoundingClientRect();
    if (!root.width) return null;
    const at = (e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left - root.left - this.root.clientLeft, y: r.top - root.top - this.root.clientTop, w: r.width, h: r.height };
    };
    const bal = at(this.balloonBox);
    const cr = at(this.critterBox);
    const pic = at(this.bandPic);
    return {
      w: this.root.clientWidth,
      bx: bal.x + bal.w / 2,          // the middle of a full balloon
      by: bal.y + bal.h * (50 / 130),
      bh: bal.h,
      left: cr.x + cr.w,              // words stay to the right of the animal
      px: pic.x + pic.w / 2,          // the next band friend
      py: pic.y + pic.h / 2,
    };
  }

  /**
   * A pop word where the balloon was: Good! < Great! < Golden! (the biggest, with rays and sparkles),
   * and "N in a row!" under it. Drawn as SVG text for a chunky outline with round corners.
   */
  _pop(text, kind) {
    const p = el('div', `fx-pop ${kind}`);
    const s = svg('svg', { class: 'fx-pop-svg', width: 1, height: 1 }, p);
    const rays = kind === 'golden' ? svg('g', { class: 'fx-pop-rays' }, s) : null;
    const word = svg('g', { class: 'fx-pop-w' }, s);
    const id = `fx-word${++uid}`;
    svg('use', { class: 'fx-pop-sh', href: `#${id}`, y: 3 }, word); // the hard shadow under the word
    const t = svg('text', { id, class: 'fx-pop-t' }, svg('g', { class: 'fx-pop-fill' }, word), text);
    this.popLayer.appendChild(p);

    const g = this._geo();
    if (g) {
      // over the balloon; never over the animal, never out of the panel
      const half = t.getComputedTextLength() / 2 + 5;
      const x = Math.max(g.left + half, Math.min(g.w - 6 - half, g.bx));
      p.style.left = `${x.toFixed(1)}px`;
      p.style.top = `${(g.by + g.bh * (kind === 'combo' ? 0.39 : 0.03)).toFixed(1)}px`;
      if (rays) {
        for (let i = 0; i < 12; i++) {
          const a = ((i + 0.5) / 12) * Math.PI * 2;
          const c = Math.cos(a);
          const sn = Math.sin(a);
          const x1 = c * (half + 9);
          const y1 = sn * 30;
          const len = i % 2 ? 8 : 13;
          const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} L${(x1 + c * len).toFixed(1)} ${(y1 + sn * len).toFixed(1)}`;
          svg('path', { d, stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }, rays);
          svg('path', { d, stroke: '#ffd95a', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, rays);
        }
      }
      const stars = kind === 'golden' ? [[-half - 3, -18, 9, 0.34], [half + 6, -8, 7, 0.46], [half - 16, 21, 5, 0.58]]
        : kind === 'great' ? [[half + 4, -13, 6, 0.2]] : [];
      for (const [x1, y1, r, delay] of stars) {
        const sp = svg('path', { class: 'fx-pop-s', d: sparkle(r), fill: '#ffe07a', stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' },
          svg('g', { transform: `translate(${x1.toFixed(1)} ${y1})` }, s));
        sp.style.animationDelay = `${delay}s`;
      }
    }
    this._transient(p);
  }

  /**
   * The note is over and its balloon goes: 'pop' (Golden), 'float' (Great, Good) or 'shrink' (missed).
   * A copy of the balloon plays the exit, at the size the balloon had, while the real one starts again
   * small for the next note (which may already be sounding).
   */
  _balloon(anim) {
    const now = performance.now();
    const size = now - this._wasT < 150 ? Math.max(this._was, this._grow) : this._grow;
    this._wasT = -1e9;
    const sc = 0.35 + size * 0.65;
    const b = this.balloonBox;
    b.classList.remove('renew');
    if (anim !== 'shrink' || sc > 0.45) this._exit(anim, sc);
    // the real balloon: small again at once (no springing back down)
    this._grow = 0;
    this._sc = '0.350';
    this.balloonScale.style.transition = 'none';
    this.balloonScale.style.transform = 'scale(0.350)';
    void b.getBoundingClientRect();
    this.balloonScale.style.transition = '';
    if (anim !== 'shrink') {
      // ...and out of sight for a moment, then a new one pops in
      b.style.setProperty('--renew', anim === 'pop' ? '0.4s' : '0.24s');
      b.classList.add('renew');
    }
  }

  /** Build the balloon that leaves. Everything it does is CSS (see ".fx-exit" in rewards.css). */
  _exit(anim, sc) {
    const g = svg('g', { class: `fx-exit ${anim}` });
    const string = () => svg('path', { class: 'fx-ex-string', d: STRING, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
    const size = svg('g', { class: 'fx-ex-size', style: `transform:scale(${sc.toFixed(3)})` });
    const body = svg('g', { class: 'fx-ex-body' }, size);
    body.appendChild(this.balloonSkin.cloneNode(true));
    if (anim === 'pop') {
      g.append(string(), size);
      this._burst(g, sc);
    } else if (anim === 'float') {
      const tilt = svg('g', { class: 'fx-ex-tilt' }, svg('g', { class: 'fx-ex-drift' }, g));
      tilt.append(string(), size);
    } else {
      // deflating: down to the size of a new balloon, so the real one is simply there when this one has gone
      body.style.setProperty('--to', (0.35 / sc).toFixed(3));
      svg('g', { class: 'fx-ex-tilt' }, g).append(size);
    }
    this.exitG.appendChild(g);
    this._transient(g);
  }

  /** The pop: a ring, scraps of balloon and confetti on their own paths, and three sparkles. */
  _burst(parent, sc) {
    const k = 0.6 + 0.4 * ((sc - 0.35) / 0.65);
    const burst = svg('g', { class: 'fx-burst', transform: `translate(50 ${(90 - 40 * sc).toFixed(1)}) scale(${k.toFixed(2)})` }, parent);
    const fill = this.balloonShape.getAttribute('fill');
    svg('circle', { class: 'fx-ring', r: 30, fill: 'none', stroke: '#fff3c4', 'stroke-width': 6 }, burst);
    const fly = (node, a, dist, spin, wait) => {
      node.style.cssText = `--dx:${(Math.cos(a) * dist).toFixed(1)}px;--dy:${(Math.sin(a) * dist * 0.9 - 5).toFixed(1)}px;--r:${Math.round(spin)}deg;--d:${wait.toFixed(3)}s`;
    };
    const a0 = Math.random() * Math.PI * 2;
    const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
    for (let i = 0; i < 8; i++) {
      const scrap = svg('path', { class: 'fx-scrap', d: SCRAPS[i % 3], fill, stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, burst);
      fly(scrap, a0 + (i / 8) * Math.PI * 2 + rnd(-0.22, 0.22), rnd(34, 52), rnd(140, 320) * (i % 2 ? 1 : -1), rnd(0, 0.07));
    }
    for (let i = 0; i < 6; i++) {
      const dot = svg('circle', { class: 'fx-dot', r: i % 2 ? 2.4 : 3.2, fill: CONFETTI[i % CONFETTI.length], stroke: INK, 'stroke-width': 1.2 }, burst);
      fly(dot, a0 + ((i + 0.5) / 6) * Math.PI * 2 + rnd(-0.2, 0.2), rnd(50, 64), 0, rnd(0.03, 0.12));
    }
    [[-43, -24, 9, 0.2], [45, -30, 7, 0.3], [34, 30, 6, 0.4]].forEach(([x, y, r, wait]) => {
      const sp = svg('path', { class: 'fx-spark', d: sparkle(r), fill: '#ffe07a', stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' },
        svg('g', { transform: `translate(${x} ${y})` }, burst));
      sp.style.cssText = `--d:${wait}s`;
    });
  }
}

/** SVG path of a balloon shape (0..100 box, knot at 50,90). */
export function balloonPath(shape) {
  if (shape === 'heart') return 'M50,90 C20,68 10,48 18,32 C26,16 44,18 50,32 C56,18 74,16 82,32 C90,48 80,68 50,90 Z';
  if (shape === 'star') return 'M50,8 L61,36 L91,37 L67,56 L76,86 L50,69 L24,86 L33,56 L9,37 L39,36 Z';
  return 'M50,90 C22,88 14,60 16,46 C18,22 34,10 50,10 C66,10 82,22 84,46 C86,60 78,88 50,90 Z';
}
