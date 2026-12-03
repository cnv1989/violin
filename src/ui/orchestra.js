import { createCritter } from './critters.js';
import { jarCount, friendsJoined, FRIEND_EVERY } from '../lessons/rewards-store.js';

/**
 * The Forest Orchestra: golden notes bring forest friends to hear the
 * child play. Every FRIEND_EVERY golden notes, a new musician joins the
 * band, and the band's celebration tune gets a new part.
 */

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export const MUSICIANS = [
  { kind: 'fox', name: 'Fern the Fox', instrument: 'drum', plays: 'the drums' },
  { kind: 'owl', name: 'Oliver the Owl', instrument: 'flute', plays: 'the flute' },
  { kind: 'bunny', name: 'Bea the Bunny', instrument: 'cello', plays: 'the cello' },
  { kind: 'hedgehog', name: 'Hugo the Hedgehog', instrument: 'triangle', plays: 'the triangle' },
  { kind: 'squirrel', name: 'Suki the Squirrel', instrument: 'xylophone', plays: 'the xylophone' },
  { kind: 'deer', name: 'Daisy the Deer', instrument: 'harp', plays: 'the harp' },
  { kind: 'turtle', name: 'Toby the Turtle', instrument: 'tuba', plays: 'the tuba' },
  { kind: 'mouse', name: 'Mimi the Mouse', instrument: 'bells', plays: 'the bells' },
];

/** A musician with its instrument; `hidden` shows a mystery friend who has not joined yet. */
export function musicianSvg(m, { size = 64, hidden = false, mood = 'idle', crop = 'full' } = {}) {
  const c = createCritter(m.kind, { size, crop, instrument: m.instrument, mystery: hidden, animated: !hidden, mood });
  c.classList.add('orc-mus');
  if (hidden) c.classList.add('mystery');
  return c;
}

/** The band is playing: these musicians play along for `sec` seconds, then rest. */
export function playAlong(critters, sec) {
  if (!sec) return;
  for (const c of critters) {
    c.setMood('play');
    clearTimeout(c._restT);
    c._restT = setTimeout(() => c.setMood('idle'), sec * 1000);
  }
}

/** Where the child is on the way to the next friend. */
export function bandProgress(total = jarCount()) {
  const joined = Math.min(MUSICIANS.length, friendsJoined(total));
  const next = joined < MUSICIANS.length ? MUSICIANS[joined] : null;
  const have = total - joined * FRIEND_EVERY;
  return { joined, next, have: next ? have : 0, need: FRIEND_EVERY, left: next ? FRIEND_EVERY - have : 0 };
}

// ───────────── The band's celebration tune ─────────────

let noiseBuf = null;
function tone(ctx, dest, { f, t, dur, vol = 0.1, type = 'sine', attack = 0.01, lp = null }) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(vol, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (lp) {
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = lp;
    o.connect(fl);
    node = fl;
  }
  node.connect(env).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/**
 * Play the band's tune: the violin melody, plus one part for each friend
 * who has joined. Returns its length in seconds.
 */
export function playBand(synth, joined, volume = 0.5) {
  if (!synth) return 0;
  const ctx = synth.ctx;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  const out = ctx.createGain();
  out.gain.value = 0.5 + volume;
  out.connect(synth.master);
  const b = 60 / 132; // one beat
  const t0 = ctx.currentTime + 0.1;
  // Melody (beat, midi, beats) and chords per half bar
  const melody = [[0, 72, 1], [1, 76, 1], [2, 79, 1], [3, 76, 1], [4, 77, 1], [5, 74, 1], [6, 72, 2]];
  const chords = [[0, [60, 64, 67], 48], [2, [60, 64, 67], 48], [4, [55, 59, 62], 43], [6, [60, 64, 67], 48]];
  for (const [beat, m, len] of melody) synth.note(m, t0 + beat * b, len * b * 0.95, 0.2);
  const parts = MUSICIANS.slice(0, joined).map(m => m.instrument);
  const has = (p) => parts.includes(p);
  if (has('drum')) {
    if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    for (let beat = 0; beat < 8; beat++) {
      const t = t0 + beat * b;
      if (beat % 2 === 0) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.setValueAtTime(130, t);
        o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.25);
      } else {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuf;
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 1500;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        s.connect(f).connect(g).connect(out);
        s.start(t);
      }
    }
  }
  if (has('flute')) for (const [beat, m, len] of melody) tone(ctx, out, { f: hz(m + 12), t: t0 + beat * b, dur: len * b * 0.9, vol: 0.05, attack: 0.04 });
  if (has('cello')) for (const [beat, , root] of chords) tone(ctx, out, { f: hz(root), t: t0 + beat * b, dur: b * 1.9, vol: 0.12, type: 'sawtooth', attack: 0.05, lp: 700 });
  if (has('triangle')) for (const beat of [0, 4, 6]) tone(ctx, out, { f: 2637, t: t0 + beat * b, dur: 0.8, vol: 0.025 });
  if (has('xylophone')) {
    for (const [beat, ch] of chords) {
      [...ch, ch[0] + 12].forEach((m, i) => tone(ctx, out, { f: hz(m + 12), t: t0 + (beat + i * 0.5) * b, dur: 0.18, vol: 0.06, type: 'triangle' }));
    }
  }
  if (has('harp')) {
    for (const beat of [0, 4, 6]) {
      const ch = chords.find(c => c[0] === beat)[1];
      [...ch, ch[0] + 12, ch[1] + 12].forEach((m, i) => tone(ctx, out, { f: hz(m), t: t0 + beat * b + i * 0.045, dur: 1.2, vol: 0.05, type: 'triangle' }));
    }
  }
  if (has('tuba')) for (const [beat, , root] of chords) tone(ctx, out, { f: hz(root - 12), t: t0 + beat * b, dur: b * 0.8, vol: 0.12, type: 'square', lp: 400 });
  if (has('bells')) for (const beat of [0, 4, 6]) tone(ctx, out, { f: hz(melody.find(x => x[0] === beat)[1] + 24), t: t0 + beat * b, dur: 1.0, vol: 0.04 });
  setTimeout(() => out.disconnect(), (8 * b + 2) * 1000);
  return 8 * b + 0.5;
}

// ───────────── The stage (lesson browser) ─────────────

export function orchestraStage({ onPlay }) {
  const p = bandProgress();
  const box = el('section', 'orc-stage');
  const head = el('div', 'orc-head');
  const title = el('div', 'orc-title');
  title.append(el('div', 'ls-eyebrow', 'My Forest Orchestra'), el('div', 'orc-count', `${p.joined} of ${MUSICIANS.length} friends`));
  const play = el('button', 'ls-btn orc-play', '▶ Hear my band');
  const players = [];
  play.addEventListener('click', () => playAlong(players, onPlay?.(p.joined, box)));
  head.append(title, play);
  box.appendChild(head);

  const row = el('div', 'orc-row');
  MUSICIANS.forEach((m, i) => {
    const joined = i < p.joined;
    const slot = el('div', `orc-slot${joined ? ' joined' : ''}${i === p.joined ? ' next' : ''}`);
    const pic = musicianSvg(m, { size: 84, hidden: !joined });
    if (joined) players.push(pic);
    slot.appendChild(pic);
    slot.appendChild(el('div', 'orc-name', joined ? m.name.split(' ')[0] : i === p.joined ? 'Next friend' : '???'));
    slot.appendChild(el('div', 'orc-inst', joined ? m.plays : `at ${(i + 1) * FRIEND_EVERY} golden notes`));
    row.appendChild(slot);
  });
  box.appendChild(row);
  if (p.next) {
    const bar = el('div', 'orc-bar');
    const fill = el('div', 'orc-bar-fill');
    fill.style.width = `${(p.have / p.need) * 100}%`;
    bar.appendChild(fill);
    box.append(bar, el('div', 'orc-hint', `${p.left} more golden note${p.left === 1 ? '' : 's'} and a new friend joins your band! Golden notes are in tune, clean and smooth.`));
  } else box.appendChild(el('div', 'orc-hint', 'Your whole Forest Orchestra is here! Every golden note makes them cheer.'));
  return box;
}

/** "A new friend joined!" card for the results screen. `card.critter` is the friend's avatar. */
export function welcomeCard(m) {
  const c = el('div', 'orc-welcome');
  const pic = musicianSvg(m, { size: 96 });
  c.critter = pic;
  c.appendChild(pic);
  setTimeout(() => pic.react('hello'), 350);
  const t = el('div', 'orc-welcome-t');
  t.append(el('div', 'orc-welcome-h', `🎉 ${m.name} joined your band!`), el('div', 'orc-welcome-s', `Your golden notes brought a new friend. ${m.name.split(' ')[0]} plays ${m.plays}. Listen!`));
  c.appendChild(t);
  return c;
}
