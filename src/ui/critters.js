/**
 * Shared critter drawings in the ThinkaMaJigger house style: one navy
 * outline, white eyes with a navy pupil and two shine dots, rosy cheeks.
 * Used by the live string animals, the stickers and the Forest Orchestra.
 * Everything is drawn in a 100×100 box, body centred at (50, 60).
 */

const NS = 'http://www.w3.org/2000/svg';
export const INK = '#2B2140';

export function svg(tag, attrs = {}, parent = null, text = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}

export const CRITTER_COLORS = {
  bear: { body: '#c98b5a', belly: '#f1d2b0' },
  dog: { body: '#8fb6e8', belly: '#e3eefc' },
  cat: { body: '#f2c84b', belly: '#fff1c4' },
  bird: { body: '#ff8a8a', belly: '#ffe0e0' },
  fox: { body: '#ff8a3d', belly: '#fff4ea' },
  owl: { body: '#a47551', belly: '#ecd6b8' },
  bunny: { body: '#e9e4f2', belly: '#ffffff' },
  hedgehog: { body: '#d9b48f', belly: '#f6e6d2' },
  squirrel: { body: '#c86b3c', belly: '#f3d3b5' },
  deer: { body: '#d4a373', belly: '#faedcd' },
  turtle: { body: '#7bc96f', belly: '#e9f5c9' },
  mouse: { body: '#b8b8c8', belly: '#ececf3' },
};

const MONO = { body: '#f7f4ee', belly: '#ffffff' };

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/**
 * Ears, tails and other things behind the body go in `back`; noses, beaks
 * and muzzles go in `front` (drawn after the eyes).
 */
export function drawFeatures(back, front, kind, { body, belly }) {
  const dark = shade(body, -0.25);
  const ink = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' };
  const fine = { stroke: INK, 'stroke-width': 1.5 };
  const nose = (w = 4, h = 3) => svg('ellipse', { cx: 50, cy: 62, rx: w, ry: h, fill: INK }, front);
  const whiskers = () => {
    for (const sgn of [-1, 1]) {
      svg('line', { x1: 50 + sgn * 10, y1: 64, x2: 50 + sgn * 24, y2: 61, ...fine }, front);
      svg('line', { x1: 50 + sgn * 10, y1: 66, x2: 50 + sgn * 24, y2: 68, ...fine }, front);
    }
  };
  switch (kind) {
    case 'bear':
      for (const x of [26, 74]) {
        svg('circle', { cx: x, cy: 34, r: 11, fill: body, ...ink }, back);
        svg('circle', { cx: x, cy: 34, r: 5, fill: belly }, back);
      }
      nose();
      break;
    case 'dog':
      svg('path', { d: 'M24,36 C10,40 12,66 22,70 C28,62 30,48 30,40 Z', fill: dark, ...ink }, back);
      svg('path', { d: 'M76,36 C90,40 88,66 78,70 C72,62 70,48 70,40 Z', fill: dark, ...ink }, back);
      nose(4.5, 3.2);
      break;
    case 'cat':
      svg('path', { d: 'M24,44 L28,18 L44,34 Z', fill: body, ...ink }, back);
      svg('path', { d: 'M76,44 L72,18 L56,34 Z', fill: body, ...ink }, back);
      svg('path', { d: 'M47,61 L53,61 L50,64 Z', fill: '#ff8fa3', stroke: INK, 'stroke-width': 1.5 }, front);
      whiskers();
      break;
    case 'bird':
      svg('path', { d: 'M44,32 C40,18 48,14 50,26 C52,12 62,16 56,32 Z', fill: dark, ...ink }, back);
      svg('path', { d: 'M44,62 L56,62 L50,70 Z', fill: '#ffb703', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, front);
      break;
    case 'fox':
      svg('path', { d: 'M22,46 L24,14 L46,34 Z', fill: body, ...ink }, back);
      svg('path', { d: 'M78,46 L76,14 L54,34 Z', fill: body, ...ink }, back);
      svg('path', { d: 'M24,18 L25,26 L31,24 Z M76,18 L75,26 L69,24 Z', fill: INK }, back);
      svg('path', { d: 'M30,62 C38,78 62,78 70,62 C62,66 38,66 30,62 Z', fill: belly, stroke: INK, 'stroke-width': 2 }, front);
      nose();
      break;
    case 'owl':
      svg('path', { d: 'M22,40 L24,22 L38,32 Z', fill: dark, ...ink }, back);
      svg('path', { d: 'M78,40 L76,22 L62,32 Z', fill: dark, ...ink }, back);
      svg('path', { d: 'M45,60 L55,60 L50,70 Z', fill: '#ffb703', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, front);
      break;
    case 'bunny':
      for (const [x, r] of [[36, -10], [64, 10]]) {
        svg('ellipse', { cx: x, cy: 18, rx: 8, ry: 20, fill: body, ...ink, transform: `rotate(${r} ${x} 36)` }, back);
        svg('ellipse', { cx: x, cy: 18, rx: 3.5, ry: 13, fill: '#ffb3c6', transform: `rotate(${r} ${x} 36)` }, back);
      }
      svg('path', { d: 'M47,61 L53,61 L50,64 Z', fill: '#ff8fa3', stroke: INK, 'stroke-width': 1.5 }, front);
      svg('rect', { x: 46.5, y: 70, width: 7, height: 6, rx: 1, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }, front);
      break;
    case 'hedgehog':
      svg('path', { d: 'M14,62 L12,46 L22,42 L20,28 L32,30 L34,18 L46,24 L52,12 L60,24 L70,18 L72,30 L84,30 L80,42 L90,46 L86,62 Z', fill: shade(body, -0.45), ...ink }, back);
      nose(4, 3.5);
      break;
    case 'squirrel':
      svg('path', { d: 'M76,86 C100,84 104,50 92,34 C86,26 74,30 80,42 C88,56 84,72 70,78 Z', fill: dark, ...ink }, back);
      svg('path', { d: 'M26,42 L28,22 L32,16 L34,22 L42,34 Z', fill: body, ...ink }, back);
      svg('path', { d: 'M74,42 L72,22 L68,16 L66,22 L58,34 Z', fill: body, ...ink }, back);
      nose(3.5, 2.6);
      break;
    case 'deer':
      svg('path', { d: 'M36,34 L30,14 M30,22 L22,16 M33,26 L38,18 M64,34 L70,14 M70,22 L78,16 M67,26 L62,18', fill: 'none', stroke: '#8a5a2b', 'stroke-width': 4, 'stroke-linecap': 'round' }, back);
      svg('ellipse', { cx: 18, cy: 44, rx: 12, ry: 6, fill: body, ...ink, transform: 'rotate(-20 18 44)' }, back);
      svg('ellipse', { cx: 82, cy: 44, rx: 12, ry: 6, fill: body, ...ink, transform: 'rotate(20 82 44)' }, back);
      nose(4.5, 3.4);
      break;
    case 'turtle':
      svg('ellipse', { cx: 50, cy: 86, rx: 40, ry: 14, fill: '#6b8f3a', ...ink }, back);
      svg('path', { d: 'M24,84 L36,76 L50,82 L64,76 L76,84', fill: 'none', stroke: INK, 'stroke-width': 2 }, back);
      svg('circle', { cx: 46, cy: 61, r: 1.4, fill: INK }, front);
      svg('circle', { cx: 54, cy: 61, r: 1.4, fill: INK }, front);
      break;
    case 'mouse':
      for (const x of [22, 78]) {
        svg('circle', { cx: x, cy: 34, r: 15, fill: body, ...ink }, back);
        svg('circle', { cx: x, cy: 34, r: 8, fill: '#ffb3c6' }, back);
      }
      svg('ellipse', { cx: 50, cy: 62, rx: 4, ry: 3, fill: '#ff8fa3', stroke: INK, 'stroke-width': 1.5 }, front);
      whiskers();
      break;
    default:
      nose();
  }
}

/** A complete, calm, smiling critter face into group `g`. */
export function critterFace(g, kind, { mono = false, smile = 'calm' } = {}) {
  const col = mono ? MONO : (CRITTER_COLORS[kind] ?? CRITTER_COLORS.bear);
  const back = svg('g', {}, g);
  svg('ellipse', { cx: 50, cy: 60, rx: 32, ry: 30, fill: col.body, stroke: INK, 'stroke-width': 3 }, g);
  svg('ellipse', { cx: 50, cy: 70, rx: 18, ry: 14, fill: col.belly }, g);
  for (const x of [38, 62]) {
    svg('ellipse', { cx: x, cy: 52, rx: 7, ry: 8, fill: '#fff', stroke: INK, 'stroke-width': 2 }, g);
    svg('circle', { cx: x + 1, cy: 54, r: 4, fill: INK }, g);
    svg('circle', { cx: x + 2.5, cy: 52, r: 1.4, fill: '#fff' }, g);
    svg('circle', { cx: x - 0.5, cy: 56, r: 0.8, fill: '#fff' }, g);
  }
  if (!mono) {
    svg('ellipse', { cx: 30, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
    svg('ellipse', { cx: 70, cy: 64, rx: 5, ry: 3, fill: '#FF7E9D', opacity: 0.7 }, g);
  }
  const front = svg('g', {}, g);
  drawFeatures(back, front, kind, mono ? { body: '#ece6da', belly: '#fff' } : col);
  if (smile === 'big') svg('path', { d: 'M41,67 Q50,82 59,67 Z', fill: '#c0394b', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  else svg('path', { d: 'M43,68 Q50,74 57,68', fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
  return g;
}

/** Small instruments for the Forest Orchestra, drawn around (78, 78). */
export function drawInstrument(g, name) {
  const ink = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' };
  switch (name) {
    case 'drum':
      svg('ellipse', { cx: 78, cy: 92, rx: 17, ry: 6, fill: '#e05a47', ...ink }, g);
      svg('rect', { x: 61, y: 78, width: 34, height: 14, fill: '#e05a47', ...ink }, g);
      svg('ellipse', { cx: 78, cy: 78, rx: 17, ry: 6, fill: '#fff8ec', ...ink }, g);
      svg('line', { x1: 64, y1: 66, x2: 74, y2: 76, ...ink }, g);
      break;
    case 'flute':
      svg('rect', { x: 52, y: 70, width: 48, height: 6, rx: 3, fill: '#d9dde6', ...ink, transform: 'rotate(-12 76 73)' }, g);
      for (const x of [64, 72, 80, 88]) svg('circle', { cx: x, cy: 73 - (x - 76) * 0.21, r: 1.3, fill: INK }, g);
      break;
    case 'cello':
      svg('path', { d: 'M78,58 C70,58 70,66 74,70 C66,74 66,90 78,92 C90,90 90,74 82,70 C86,66 86,58 78,58 Z', fill: '#b5651d', ...ink }, g);
      svg('line', { x1: 78, y1: 40, x2: 78, y2: 86, stroke: INK, 'stroke-width': 3 }, g);
      break;
    case 'triangle':
      svg('path', { d: 'M78,62 L94,92 L62,92 Z', fill: 'none', stroke: '#9aa5b8', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      svg('path', { d: 'M78,62 L94,92 L62,92 Z', fill: 'none', stroke: INK, 'stroke-width': 1.2 }, g);
      break;
    case 'xylophone':
      ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'].forEach((c, i) => {
        svg('rect', { x: 58 + i * 8, y: 76 - i * 2, width: 7, height: 18 - i * 2, rx: 1.5, fill: c, ...ink, 'stroke-width': 1.5 }, g);
      });
      break;
    case 'harp':
      svg('path', { d: 'M64,94 L64,60 C74,56 88,64 94,94 Z', fill: 'none', stroke: '#d4a017', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      for (const x of [70, 76, 82, 88]) svg('line', { x1: x, y1: 62 + (x - 64) * 0.4, x2: x, y2: 94, stroke: INK, 'stroke-width': 1 }, g);
      break;
    case 'tuba':
      svg('path', { d: 'M70,94 L70,72 C70,64 86,64 86,72 L86,84', fill: 'none', stroke: '#e0a400', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      svg('ellipse', { cx: 86, cy: 62, rx: 10, ry: 4, fill: '#ffd85a', ...ink }, g);
      svg('path', { d: 'M80,64 L84,84 L88,84 L92,64', fill: '#ffd85a', ...ink }, g);
      break;
    case 'bells':
      for (const [x, y, c] of [[68, 84, '#ffc23d'], [86, 80, '#ffd85a']]) {
        svg('path', { d: `M${x - 7},${y} C${x - 7},${y - 12} ${x + 7},${y - 12} ${x + 7},${y} L${x + 9},${y + 4} L${x - 9},${y + 4} Z`, fill: c, ...ink }, g);
        svg('line', { x1: x, y1: y - 10, x2: x, y2: y - 18, ...ink }, g);
        svg('circle', { cx: x, cy: y + 6, r: 2, fill: INK }, g);
      }
      break;
    default:
  }
}
