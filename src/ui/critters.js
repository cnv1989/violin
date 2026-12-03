/**
 * BASELINE ("before"): the app's current look, wrapped in the contract API so
 * the harness can render it next to the new designs. Do not copy its look.
 * It is honest about what the current app lacks: no body, no violin, no
 * reactions, and "proud" / "play" are just the happy bounce.
 */
import { svg, INK, CRITTER_COLORS, drawFeatures, drawInstrument } from './legacy.js';

export { INK };
export const KINDS = ['bear', 'dog', 'cat', 'bird', 'fox', 'owl', 'bunny', 'hedgehog', 'squirrel', 'deer', 'turtle', 'mouse'];
export const MOODS = ['idle', 'happy', 'curious', 'proud', 'play'];
export const REACTIONS = ['golden', 'great', 'good', 'almost', 'hello'];
export const HATS = ['hat-party', 'hat-bow', 'hat-flower', 'hat-crown', 'hat-wizard'];
export const INSTRUMENTS = ['violin', 'drum', 'flute', 'cello', 'triangle', 'xylophone', 'harp', 'tuba', 'bells'];

const MONO = { body: '#f7f4ee', belly: '#ffffff' };

function drawHat(g, id) {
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

export function createCritter(kind, opts = {}) {
  const { size = 100, crop = 'full', mono = false, mystery = false, animated = true, mood = 'idle', hat = null, instrument = null } = opts;
  const col = mono || mystery ? MONO : (CRITTER_COLORS[kind] ?? CRITTER_COLORS.bear);
  const s = svg('svg', { viewBox: crop === 'face' ? '6 6 88 88' : '0 0 104 104', width: size, height: size, class: `crit crit-${kind}${animated ? '' : ' crit-static'}${mystery ? ' crit-mystery' : ''}` });
  const g = svg('g', { class: 'crit-all' }, s);
  const back = svg('g', {}, g);
  svg('ellipse', { cx: 50, cy: 60, rx: 32, ry: 30, fill: col.body, stroke: INK, 'stroke-width': 3 }, g);
  svg('ellipse', { cx: 50, cy: 70, rx: 18, ry: 14, fill: col.belly }, g);
  const eyes = svg('g', { class: 'crit-eyes' }, g);
  for (const x of [38, 62]) {
    svg('ellipse', { cx: x, cy: 52, rx: 7, ry: 8, fill: '#fff', stroke: INK, 'stroke-width': 2 }, eyes);
    svg('circle', { cx: x + 1, cy: 54, r: 4, fill: INK }, eyes);
    svg('circle', { cx: x + 2.5, cy: 52, r: 1.4, fill: '#fff' }, eyes);
    svg('circle', { cx: x - 0.5, cy: 56, r: 0.8, fill: '#fff' }, eyes);
  }
  const happy = svg('g', { class: 'crit-eyes-happy' }, g);
  for (const x of [38, 62]) svg('path', { d: `M${x - 6},55 Q${x},46 ${x + 6},55`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, happy);
  if (!mono && !mystery) {
    svg('ellipse', { cx: 30, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
    svg('ellipse', { cx: 70, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
  }
  const front = svg('g', {}, g);
  drawFeatures(back, front, kind, mono || mystery ? { body: '#ece6da', belly: '#fff' } : col);
  svg('path', { d: 'M43,68 Q50,74 57,68', fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round', class: 'crit-mouth crit-calm' }, g);
  svg('path', { d: 'M41,67 Q50,82 59,67 Z', fill: '#c0394b', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', class: 'crit-mouth crit-big' }, g);
  svg('ellipse', { cx: 50, cy: 71, rx: 3.5, ry: 4, fill: '#c0394b', stroke: INK, 'stroke-width': 2, class: 'crit-mouth crit-oh' }, g);
  const hatG = svg('g', { class: 'crit-hat' }, g);
  if (instrument && crop !== 'face') drawInstrument(g, instrument); // the current app has no violin drawing
  const sparks = svg('g', { class: 'crit-sparks' }, s);
  for (const [x, y, r] of [[12, 22, 5], [88, 18, 6], [90, 70, 4], [8, 74, 4]]) {
    svg('path', { d: `M${x},${y - r} L${x + r * 0.3},${y - r * 0.3} L${x + r},${y} L${x + r * 0.3},${y + r * 0.3} L${x},${y + r} L${x - r * 0.3},${y + r * 0.3} L${x - r},${y} L${x - r * 0.3},${y - r * 0.3} Z`, fill: '#ffc23d', stroke: INK, 'stroke-width': 1 }, sparks);
  }
  if (mystery) {
    svg('circle', { cx: 52, cy: 56, r: 50, fill: INK, opacity: 0.55 }, s);
    svg('text', { x: 52, y: 70, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 800, fill: '#fff' }, s, '?');
  }
  s.setMood = (m) => { s.dataset.mood = MOODS.includes(m) ? m : 'idle'; };
  s.react = () => {}; // the current app has no reactions on the animal itself
  s.setHat = (id) => { hatG.innerHTML = ''; if (id) drawHat(hatG, id); };
  s.setMood(mood);
  s.setHat(hat);
  return s;
}
