/**
 * Critter avatars in the ThinkaMaJigger house style.
 *
 * Twelve animals on ONE puppet rig (the same thinking as the shows' Hazel,
 * Miko and Rocket rigs, ported to plain DOM + SVG): flat bold fills, one navy
 * outline at one weight, finer lines for details inside a shape, the shared
 * eyes (white, big navy pupil, two shine dots) and the shared blush.
 *
 * Every animal is drawn in the same 200 x 200 space, facing the viewer:
 *
 *   svg.crit.crit-<kind>            data-mood, data-inst, data-react
 *     ellipse.crit-shadow
 *     circle.crit-ring              golden-note ring (reaction only)
 *     g.crit-hop                    one-shot reactions (jump, hop)
 *       g.crit-bounce               mood loop (breathing, bop, groove)
 *         g.crit-tail
 *         feet, g.crit-body
 *         g.crit-inst-b             instrument parts behind the head
 *         g.crit-nod                one-shot head reactions (nod)
 *           g.crit-head             mood pose + sway
 *             g.crit-ear-l / -r, head, markings
 *             g.crit-face           g.crit-eyes > g.crit-pupils, happy eyes, mouths
 *             g.crit-hat
 *         g.crit-inst-f             instrument parts in front
 *         g.crit-arm-l / -r         rotate at the shoulder; may hold a g.crit-held-*
 *     g.crit-fx                     sparkles, notes, a heart
 *
 * JavaScript only builds the drawing and toggles attributes; every pose and
 * every movement lives in critters.css. Pivots are set inline as
 * transform-origin (in drawing units) so the CSS can stay generic.
 */

const NS = 'http://www.w3.org/2000/svg';

export const INK = '#2B2140';
export const KINDS = ['bear', 'dog', 'cat', 'bird', 'fox', 'owl', 'bunny', 'hedgehog', 'squirrel', 'deer', 'turtle', 'mouse'];
export const MOODS = ['idle', 'happy', 'curious', 'proud', 'play'];
export const REACTIONS = ['golden', 'great', 'good', 'almost', 'hello'];
export const HATS = ['hat-party', 'hat-bow', 'hat-flower', 'hat-crown', 'hat-wizard'];
export const INSTRUMENTS = ['violin', 'drum', 'flute', 'cello', 'triangle', 'xylophone', 'harp', 'tuba', 'bells'];

/** Sample times (ms) for the harness filmstrips: the telling moments of each loop and reaction. */
export const SHOWCASE = {
  moods: {
    idle: [0, 1800, 3600, 4400, 5103, 5540, 7200, 8300],
    happy: [0, 190, 375, 560, 750, 940, 1125, 1310],
    curious: [0, 450, 900, 1350, 1800, 2250, 2700, 3150],
    proud: [0, 500, 1000, 1500, 2000, 2500, 3000, 3500],
    play: [0, 150, 300, 450, 600, 750, 900, 1050],
  },
  reactions: {
    golden: [0, 130, 300, 460, 620, 800, 980, 1150],
    great: [0, 100, 220, 340, 460, 600, 720, 840],
    good: [0, 100, 160, 240, 320, 400, 480, 660],
    almost: [0, 140, 280, 360, 500, 640, 780, 920],
    hello: [0, 160, 300, 400, 560, 740, 920, 1160],
  },
};

const BLUSH = '#FF7E9D';
const MOUTH = '#7A2E3A';
const TONGUE = '#FF8FA8';
const GOLD = '#FFC83D';
const BEAK = '#FFC23D';
const BEAK_LOW = '#F2A20C';
const REACT_MS = { golden: 1400, great: 1000, good: 800, almost: 1100, hello: 1400 };

/* ------------------------------------------------------------------ helpers */

function node(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
const group = (parent, cls, pivot, transform) =>
  node('g', { class: cls, transform, style: pivot ? `transform-origin:${pivot[0]}px ${pivot[1]}px` : null }, parent);

/** Mirror a path (absolute M/L/C/Q/Z coordinate pairs only) around the middle, x = 100. */
const flip = (d) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => `${+(200 - x).toFixed(2)} ${y}`);
const LEFT = { d: (d) => d, x: (x) => x };
const RIGHT = { d: flip, x: (x) => 200 - x };
const both = (d) => `${d} ${flip(d)}`;

const viewBox = ([x, y, side]) => `${+x.toFixed(2)} ${+y.toFixed(2)} ${+side.toFixed(2)} ${+side.toFixed(2)}`;
const circlePath = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
function starPath(cx, cy, R, r, n = 5) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const q = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)} `;
  }
  return `${d}Z`;
}
const sparklePath = (x, y, r) => {
  const k = r * 0.2;
  return `M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`;
};
const notePath = (x, y) => `M${x + 4.6} ${y} a4.6 3.7 0 1 1 -9.2 0 a4.6 3.7 0 1 1 9.2 0 v-17 q8 1.5 8.5 9 q-3.5 -4 -8.5 -4 Z`;
const heartPath = (x, y, s) => `M${x} ${y + s * 0.9} C${x - s * 1.5} ${y - s * 0.1} ${x - s * 0.75} ${y - s * 1.25} ${x} ${y - s * 0.35} C${x + s * 0.75} ${y - s * 1.25} ${x + s * 1.5} ${y - s * 0.1} ${x} ${y + s * 0.9} Z`;

/**
 * The pen: every shape goes through it, so the three looks (colour, mono
 * line art, mystery silhouette) and the two line weights stay consistent.
 */
function makePen(mode, lw, fw) {
  const myst = mode === 'mystery';
  const mono = mode === 'mono';
  const ink = myst ? '#43348C' : INK;
  const tone = (c) => (myst ? '#6C5BC0' : mono ? (c === INK ? INK : '#FFFFFF') : c);
  const lineTone = (c) => (myst ? '#6C5BC0' : mono ? (c === INK ? INK : '#CBC4DA') : c);
  // mono: a soft line round each patch that has no outline (tummy, muzzle, inner ear), like a colouring book
  const patch = (c) => (mono && c !== INK && c !== '#FFFFFF' ? { stroke: '#CBC4DA', 'stroke-width': fw * 0.7 } : null);
  const stroke = (w) => (w ? { stroke: ink, 'stroke-width': w === 1 ? lw : fw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } : null);
  return {
    mode, ink, lw, fw, tone,
    /** A filled path. w: 1 = the outline weight, 2 = the fine weight, 0 = no outline. */
    p: (parent, d, fill, w = 0, cls) => node('path', { d, fill: tone(fill), class: cls, ...(stroke(w) || patch(fill)) }, parent),
    e: (parent, cx, cy, rx, ry, fill, w = 0, cls) => node('ellipse', { cx, cy, rx, ry, fill: tone(fill), class: cls, ...(stroke(w) || patch(fill)) }, parent),
    /** A detail line in a colour (fur marks, whiskers, strings). */
    l: (parent, d, colour, width, cls) => node('path', { d, fill: 'none', stroke: lineTone(colour), 'stroke-width': width ?? fw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: cls }, parent),
    /** A rod: a thick coloured line with the ink outline round it (bows, antlers, thin tails). */
    rod(parent, d, colour, width) {
      node('path', { d, fill: 'none', stroke: ink, 'stroke-width': width + fw * 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
      node('path', { d, fill: 'none', stroke: tone(colour), 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    },
  };
}

/* --------------------------------------------------------- the shared body */

const HEAD = 'M100 38 C134 38 156 58 156 88 C156 114 132 130 100 130 C68 130 44 114 44 88 C44 58 66 38 100 38 Z';
const BODY = 'M100 116 C123 116 137 140 136 161 C135 179 121 187 100 187 C79 187 65 179 64 161 C63 140 77 116 100 116 Z';
const BODY_BIG = 'M100 116 C126 116 141 140 140 162 C139 180 123 188 100 188 C77 188 61 180 60 162 C59 140 74 116 100 116 Z';
const ARM = 'M63.5 138 C63.5 129 78.5 129 78.5 138 L80 163 C80 175 62 175 62 163 Z';
const WING = 'M64 135 C69 128 81.5 131 81 141 C80.5 158 74 169 60 176 C57 162 58 146 64 135 Z';
const SHOULDER = [71, 139];
const HAND = [71, 169];   // the paw, with the arm hanging straight down
const NECK = [100, 126];
const FEET = [100, 196];
const FLOOR = 198;

/* ------------------------------------------------------------ the animals */
/* Each animal: s = size on the shared stage, k = tempo, o = phase (s), ob = beat offset when the band plays,
   col = palette, pts = the points a face crop must keep in view (left side; mirrored), and its own parts. */

const KIND = {
  bear: {
    s: 1.06, k: 1.12, o: -1.3, ob: 0,
    col: { main: '#C98B5A', dark: '#A56A3C', belly: '#F6DFBD', inner: '#F6DFBD', foot: '#A56A3C' },
    pts: [[44, 40]], face: 'snout', nose: [9, 6.8], muzzle: [25, 17], body: BODY_BIG,
    earPivot: [62, 58],
    ear(P, g, m, c) { P.e(g, m.x(59), 50, 15.5, 15.5, c.main, 1); P.e(g, m.x(60), 51.5, 7.5, 7.5, c.inner); },
    tailPivot: [128, 172],
    tail(P, g, c) { P.e(g, 131, 170, 8.5, 8.5, c.main, 1); },
  },
  dog: {
    s: 1.04, k: 0.94, o: -2.1, ob: -0.3,
    col: { main: '#8FB8EC', dark: '#5E8FD6', belly: '#EEF5FF', inner: '#5E8FD6', foot: '#5E8FD6' },
    pts: [[36, 60]], face: 'snout', nose: [8.5, 6.5], muzzle: [23, 16], earFront: true, earFlop: true,
    earPivot: [60, 48],
    ear(P, g, m, c) { P.p(g, m.d('M64 44 C46 40 33 58 35 82 C36 97 45 104 51 97 C57 88 56 68 68 56 Z'), c.dark, 1); },
    marks(P, g, c) { P.e(g, 121, 87, 17, 18, '#B9D5F7'); },
    tailPivot: [124, 174],
    tail(P, g, c) { P.rod(g, 'M124 174 C142 176 154 164 152 146', c.dark, 9); },
  },
  cat: {
    s: 1.04, k: 1, o: 0, ob: 0,
    col: { main: '#F6C445', dark: '#DC9A1E', belly: '#FFF3CC', inner: '#FF9EB5', nose: '#F58BA6' },
    pts: [[56, 12]], face: 'cat', muzzle: [21, 13.5], whiskers: true,
    earPivot: [70, 52],
    ear(P, g, m, c) { P.p(g, m.d('M49 68 L56 13 Q78 22 95 43 Z'), c.main, 1); P.p(g, m.d('M58 55 L61 27 Q72 33 83 45 Z'), c.inner); },
    marks(P, g, c, tiny) { if (!tiny) P.l(g, 'M100 44.5 L100 54 M87 46.5 L89 55 M113 46.5 L111 55', c.dark, P.fw * 1.15); },
    tailPivot: [122, 176],
    tail(P, g, c) {
      P.rod(g, 'M122 177 C150 189 176 172 169 147 C166 135 154 136 153 145', c.main, 10);
      P.l(g, 'M169.6 150 C167.5 136 154 135.5 153 145', c.dark, 10);
    },
  },
  bird: {
    s: 0.98, k: 0.86, o: -0.7, ob: -0.6,
    col: { main: '#FF8A8A', dark: '#E8606E', belly: '#FFE4DC', foot: '#FFB23D' },
    pts: [[90, 12]], face: 'beak', wings: true, oneCrest: true,
    earPivot: [100, 42],
    ear(P, g, m, c) { P.p(g, 'M90 44 C82 30 86 16 96 13 C99 19 100 24 100 29 C103 19 110 11 119 12 C121 24 116 36 108 44 Z', c.dark, 1); },
    tailPivot: [124, 174],
    tail(P, g, c) { P.p(g, 'M120 170 C134 160 150 153 159 155 C158 161 154 166 149 168 C155 168 161 170 163 175 C157 179 151 180 145 180 C149 183 152 187 152 191 C140 193 128 189 120 183 Z', c.dark, 1); },
  },
  fox: {
    s: 1.02, k: 0.97, o: -2.9, ob: 0,
    col: { main: '#F5843C', dark: '#C95F22', belly: '#FFF4E3', inner: '#FFF4E3', foot: '#5A3A2E', tip: '#5A3A2E' },
    pts: [[50, 7]], face: 'snout', nose: [7.5, 5.8],
    earPivot: [70, 52],
    ear(P, g, m, c) {
      P.p(g, m.d('M47 68 L50 8 Q76 20 96 44 Z'), c.main, 1);
      P.p(g, m.d('M57 56 L57 28 Q70 34 83 46 Z'), c.inner);
      P.p(g, m.d('M52 12 L51.5 27 Q57 22 63 17.5 Z'), c.tip);
    },
    marks(P, g, c) { P.p(g, 'M47.5 97 C62 91 82 97 100 105 C118 97 138 91 152.5 97 C149 115 128 127 100 127 C72 127 51 115 47.5 97 Z', c.belly); },
    tailPivot: [122, 174],
    tail(P, g, c) {
      P.p(g, 'M118 176 C150 192 184 172 180 138 C178 124 167 118 160 126 C166 144 152 158 122 160 Z', c.main, 1);
      P.p(g, 'M177.5 142 C177 128 168 121 162.5 127 C165 135 170 139 177.5 142 Z', c.belly);
    },
  },
  owl: {
    s: 1.02, k: 1.18, o: -1.7, ob: -0.3,
    col: { main: '#A9774F', dark: '#84563A', belly: '#F3DDBA', disc: '#FBEBD0', foot: '#FFB23D' },
    pts: [[46, 22]], face: 'beak', wings: true, eye: { dx: 22, r: 1.18 },
    earPivot: [66, 52],
    ear(P, g, m, c) { P.p(g, m.d('M51 64 L46 23 Q70 28 90 44 Z'), c.dark, 1); },
    marks(P, g, c) { P.p(g, 'M100 65 C90 49 53 51 51 84 C49 110 76 123 100 113 C124 123 151 110 149 84 C147 51 110 49 100 65 Z', c.disc); },
    bodyMarks(P, g, c) { P.l(g, 'M90 150 Q94 154 98 150 M102 150 Q106 154 110 150 M96 161 Q100 165 104 161', '#DDBE93', P.fw); },
  },
  bunny: {
    s: 0.98, k: 0.9, o: -3.4, ob: -0.6,
    col: { main: '#EFE8F8', dark: '#CFC2E6', belly: '#FFFFFF', inner: '#FFB3C6', nose: '#F58BA6' },
    pts: [[70, 0]], face: 'cat', teeth: true, whiskers: true,
    earPivot: [74, 50],
    ear(P, g, m, c) { P.p(g, m.d('M60 58 C50 30 56 4 70 0 C84 4 90 30 87 52 Z'), c.main, 1); P.p(g, m.d('M66.5 50 C61 30 64 13 70 10 C77 13 80 30 80 46 Z'), c.inner); },
    tailPivot: [128, 172],
    tail(P, g, c) { P.e(g, 132, 170, 10, 10, c.belly, 1); },
  },
  hedgehog: {
    s: 1.02, k: 1.06, o: -0.4, ob: -0.9,
    col: { main: '#F0D2AE', dark: '#8A6A50', belly: '#FBEEDC', inner: '#E8B48E', spike: '#8A6A50', foot: '#D9B48F' },
    pts: [[30, 108], [28, 84], [44, 36], [64, 22], [90, 13]], face: 'snout', nose: [7, 6], muzzle: [20, 13],
    earPivot: [60, 62],
    ear(P, g, m, c) { P.e(g, m.x(57), 60, 9.5, 9.5, c.main, 1); P.e(g, m.x(57.5), 61, 4.5, 4.5, c.inner); },
    crown(P, g, c) { P.p(g, 'M46 124 L30 108 L43 100 L28 84 L43 76 L32 58 L49 54 L44 36 L62 38 L64 22 L80 30 L90 13 L100 28 L110 13 L120 30 L136 22 L138 38 L156 36 L151 54 L168 58 L157 76 L172 84 L157 100 L170 108 L154 124 Z', c.spike, 1); },
    marks(P, g, c) { P.p(g, 'M68 48 L79 58 L89.5 47 L100 58 L110.5 47 L121 58 L132 48 C122 41.5 110 40.5 100 40.5 C90 40.5 78 41.5 68 48 Z', c.spike); },
    back(P, g, c) { P.p(g, 'M68 128 L52 138 L64 148 L49 160 L63 168 L54 182 L72 186 L128 186 L146 182 L137 168 L151 160 L136 148 L148 138 L132 128 Z', c.spike, 1); },
  },
  squirrel: {
    s: 1.01, k: 0.84, o: -2.3, ob: -0.15,
    col: { main: '#D9773F', dark: '#A8502A', belly: '#FBE3C8', inner: '#F7B79A', foot: '#A8502A' },
    pts: [[50, 9]], face: 'snout', nose: [6, 4.8], muzzle: [20, 13], teeth: true,
    earPivot: [70, 52],
    ear(P, g, m, c) { P.p(g, m.d('M51 66 L55 28 L50 10 L62 20 Q80 28 94 44 Z'), c.main, 1); P.p(g, m.d('M60 54 L62 33 Q72 37 82 46 Z'), c.inner); },
    tailPivot: [122, 176],
    tail(P, g, c) {
      P.p(g, 'M116 178 C152 194 190 170 186 122 C184 96 162 84 149 98 C142 108 150 120 161 115 C166 134 156 152 122 160 Z', c.main, 1);
      P.l(g, 'M138 172 C160 168 174 150 175 128 M170 104 C164 99 158 100 155 105', '#F4A572', P.fw * 1.3);
    },
  },
  deer: {
    s: 1.03, k: 1.03, o: -1.1, ob: -0.45,
    col: { main: '#DBA873', dark: '#B37E4C', belly: '#FBEFD5', inner: '#FFC9B0', antler: '#A9713C' },
    pts: [[66, 12], [56, 20], [28, 40]], face: 'snout', nose: [7.5, 5.8], muzzle: [21, 14],
    earPivot: [56, 62],
    ear(P, g, m, c) { P.p(g, m.d('M52 70 C38 62 28 50 28 38 C42 38 56 46 64 58 Z'), c.main, 1); P.p(g, m.d('M49 62 C41 56 36 50 35 44.5 C43 46 51 51 56 57 Z'), c.inner); },
    crown(P, g, c) { P.rod(g, both('M80 46 L70 16 M74 28 L59 22 M77 37 L88 26'), c.antler, 4.2); },
    marks(P, g, c, tiny) { if (!tiny) P.p(g, circlePath(100, 49, 3.4) + circlePath(86, 53, 2.8) + circlePath(114, 53, 2.8), c.belly); },
    tailPivot: [126, 170],
    tail(P, g, c) { P.p(g, 'M124 166 Q142 156 139 174 Q132 178 124 176 Z', c.belly, 1); },
    bodyMarks(P, g, c) { P.p(g, circlePath(76, 150, 2.6) + circlePath(124, 150, 2.6) + circlePath(121, 161, 2), c.belly); },
  },
  turtle: {
    s: 1.02, k: 1.25, o: -3.1, ob: -0.75,
    col: { main: '#86D072', dark: '#4E9A52', belly: '#F6ECA9', shell: '#4E9A52', shellLine: '#3B7F45' },
    pts: [[44, 40]], face: 'wide', body: BODY_BIG,
    faceBack(P, g, c) { P.p(g, 'M52 146 C54 126 76 116 100 116 C124 116 146 126 148 146 Z', c.shell, 1); P.l(g, 'M62 140 L70 130 M138 140 L130 130', c.shellLine, P.fw); },
    marks(P, g, c, tiny) { if (!tiny) P.p(g, circlePath(100, 48, 3.2) + circlePath(88, 52, 2.4) + circlePath(112, 52, 2.4), c.dark); },
    back(P, g, c) {
      P.e(g, 100, 154, 53, 41, c.shell, 1);
      P.l(g, 'M52 144 L64 136 M148 144 L136 136 M49 160 L61 163 M151 160 L139 163 M56 176 L66 172 M144 176 L134 172', c.shellLine, P.fw);
    },
    bodyMarks(P, g, c) { P.l(g, 'M100 138 L100 178 M83 152 L117 152 M84 166 L116 166', '#D9C877', P.fw); },
    tailPivot: [130, 180],
    tail(P, g, c) { P.p(g, 'M128 174 L150 184 L130 190 Z', c.main, 1); },
  },
  mouse: {
    s: 0.96, k: 0.8, o: -1.9, ob: -1.05,
    col: { main: '#BDBBD2', dark: '#9896B4', belly: '#F2F1F9', inner: '#FFB3C6', nose: '#F58BA6', foot: '#F2A7B8' },
    pts: [[30, 44], [44, 28]], face: 'cat', muzzle: [20, 13], whiskers: true, teeth: true,
    earPivot: [60, 58],
    ear(P, g, m, c) { P.e(g, m.x(52), 50, 22, 22, c.main, 1); P.e(g, m.x(53), 51.5, 12.5, 12.5, c.inner); },
    tailPivot: [124, 178],
    tail(P, g, c) { P.rod(g, 'M124 178 C150 188 174 172 166 150 C162 140 150 143 153 152', '#F2A7B8', 3.6); },
  },
};

/* ------------------------------------------------------------------- face */

function drawFace(P, g, K, c, tiny) {
  const colour = P.mode === 'colour';
  const eye = { dx: 21, y: 86, r: 1, ...K.eye };
  const ex = [100 - eye.dx, 100 + eye.dx];
  const r = eye.r * (tiny ? 1.12 : 1);
  const face = group(g, 'crit-face');

  if (colour) P.p(face, circlePath(62, 102, 7.5) + circlePath(138, 102, 7.5), BLUSH, 0, 'crit-blush');
  if (K.muzzle) P.e(face, 100, 106, K.muzzle[0], K.muzzle[1], c.belly);

  // eyes: open (they blink and look about), happy arcs, or softly shut
  const eyes = group(face, 'crit-eyes', [100, eye.y]);
  for (const x of ex) P.e(eyes, x, eye.y, 10 * r, 12 * r, '#FFFFFF', 2);
  const pupils = group(eyes, 'crit-pupils');
  for (const x of ex) {
    P.e(pupils, x, eye.y + 1, 7 * r, 7 * r, INK);
    P.e(pupils, x + 2.8 * r, eye.y - 2.4 * r, 2.7 * r, 2.7 * r, '#FFFFFF');
    if (!tiny) P.e(pupils, x - 2.4 * r, eye.y + 4 * r, 1.25 * r, 1.25 * r, '#FFFFFF');
  }
  const a = 9.5 * r;
  P.l(face, ex.map((x) => `M${x - a} ${eye.y + 4} Q${x} ${eye.y - 10 * r} ${x + a} ${eye.y + 4}`).join(' '), INK, P.lw, 'crit-eye-happy');
  P.l(face, ex.map((x) => `M${x - a} ${eye.y - 1} Q${x} ${eye.y + 9 * r} ${x + a} ${eye.y - 1}`).join(' '), INK, P.lw, 'crit-eye-shut');

  const mouthPivot = [100, 104];
  if (K.face === 'beak') {
    P.p(face, 'M94 101.5 L106 101.5 L100 109.5 Z', BEAK_LOW, 2, 'crit-m-smile');
    const open = group(face, 'crit-m-open');
    P.p(open, 'M91.5 100 L108.5 100 L100 116 Z', MOUTH, 2);
    P.p(open, 'M94.5 108 L105.5 108 L100 117.5 Z', BEAK_LOW, 2);
    P.p(face, 'M94 104.5 L106 104.5 L100 113 Z', BEAK_LOW, 2, 'crit-m-oh');
    P.p(face, 'M90 97.5 Q100 91.5 110 97.5 L100 108.5 Z', BEAK, 2);
    return;
  }
  if (K.face === 'wide') {
    P.p(face, circlePath(95.5, 98.5, 1.6) + circlePath(104.5, 98.5, 1.6), INK);
    P.l(group(face, 'crit-m-smile', mouthPivot), 'M84 103.5 Q100 117 116 103.5', INK, P.fw * 1.15);
    const open = group(face, 'crit-m-open');
    P.p(open, 'M85 103.5 Q100 107 115 103.5 Q112 121 100 121 Q88 121 85 103.5 Z', MOUTH, 2);
    P.e(open, 100, 117, 6, 3, TONGUE);
    P.e(face, 100, 109, 4.6, 5.4, MOUTH, 2, 'crit-m-oh');
    return;
  }
  const snout = K.face === 'snout';
  const ny = snout ? 98.5 : 98;        // nose
  const my = snout ? 106.5 : 105;      // where the smile hangs from
  if (K.whiskers && !tiny) P.l(face, both('M70 107 L54 106 M70 112 L56 114.5'), P.mode === 'colour' ? c.dark : INK, P.fw * 0.85);
  const smile = group(face, 'crit-m-smile', mouthPivot);
  P.l(smile, `M100 ${ny + 3} L100 ${my} M100 ${my} Q94 ${my + 6.5} 88 ${my + 1.5} M100 ${my} Q106 ${my + 6.5} 112 ${my + 1.5}`, INK, P.fw);
  if (K.teeth) P.p(smile, `M96 ${my + 1.2} L104 ${my + 1.2} L104 ${my + 7} Q100 ${my + 8.6} 96 ${my + 7} Z M100 ${my + 1.2} L100 ${my + 7.6}`, '#FFFFFF', 2);
  const open = group(face, 'crit-m-open');
  P.p(open, `M88.5 ${my} Q100 ${my + 3.4} 111.5 ${my} Q110 ${my + 15.5} 100 ${my + 15.5} Q90 ${my + 15.5} 88.5 ${my} Z`, MOUTH, 2);
  P.e(open, 100, my + 12, 5.6, 3, TONGUE);
  P.e(face, 100, my + 5.5, 4.6, 5.6, MOUTH, 2, 'crit-m-oh');
  if (snout) {
    P.e(face, 100, ny, K.nose[0], K.nose[1], INK, 0);
    if (!tiny && P.mode !== 'mystery') P.e(face, 97.4, ny - 1.8, K.nose[0] * 0.36, K.nose[1] * 0.3, '#FFFFFF').setAttribute('opacity', 0.55);
  } else {
    P.p(face, 'M95 96.4 Q100 94.2 105 96.4 Q103.4 101.2 100 102.4 Q96.6 101.2 95 96.4 Z', c.nose, 2);
  }
}

/* ------------------------------------------------------------------- hats */

const HAT = {
  'hat-party': {
    top: [[103, 6]],
    draw(P, g) {
      P.p(g, 'M81 50 L103 15 L123 47 Q102 56 81 50 Z', '#3BC4B5', 1);
      P.l(g, 'M93 33.5 L112 30.5 M88 44 L118 40', '#FFE08A', P.fw * 1.5);
      P.e(g, 103, 14.5, 6.5, 6.5, '#FF7E9D', 1);
    },
  },
  'hat-bow': {
    top: [[94, 28], [138, 28]],
    draw(P, g) {
      P.p(g, 'M116 43 C106 29 91 29 90 39 C89 49 96 57 103 55 C109 53 113 48 116 43 Z M116 43 C126 29 141 29 142 39 C143 49 136 57 129 55 C123 53 119 48 116 43 Z', '#FF6A8E', 1);
      P.e(g, 116, 43, 6.2, 6.2, '#FF9DB6', 1);
    },
  },
  'hat-flower': {
    top: [[132, 30], [150, 44]],
    draw(P, g) {
      let d = '';
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; d += circlePath(+(132 + Math.cos(a) * 9.5).toFixed(1), +(50 + Math.sin(a) * 9.5).toFixed(1), 7.6); }
      P.p(g, d, '#FFB3C7', 2);
      P.e(g, 132, 50, 6.4, 6.4, '#FFD95A', 2);
    },
  },
  'hat-crown': {
    top: [[72, 20], [100, 13]],
    draw(P, g) {
      P.p(g, 'M76 48 L72 22 L87 33 L100 15 L113 33 L128 22 L124 48 Q100 54 76 48 Z', GOLD, 1);
      P.e(g, 100, 38.5, 4.4, 4.4, '#FF6A8E', 2);
      P.p(g, circlePath(85, 41, 2.4) + circlePath(115, 41, 2.4), '#3BC4B5');
    },
  },
  'hat-wizard': {
    top: [[113, 6], [66, 46]],
    draw(P, g) {
      P.p(g, 'M67 50 Q100 36 133 50 Q100 61 67 50 Z', '#5B4BC4', 1);
      P.p(g, 'M82 47 C85 30 93 17 113 9 C108 21 115 33 119 47 Q100 41 82 47 Z', '#7565DE', 1);
      P.p(g, starPath(100, 31.5, 6.4, 2.8), GOLD);
    },
  },
};

/* ------------------------------------------------------------ instruments */
/* back / front are drawn on the body (behind / in front of the head);
   heldL / heldR ride on the paws: `rot` turns the drawing (made for a paw at HAND, arm hanging straight down)
   so it points the right way once the arm is in its playing pose (set in critters.css). */

const WOOD = '#D9853B';
const WOOD_DARK = '#5A3A2A';
const BRASS = '#F2B93B';
const STICK = '#EBCB95';
const STEEL = '#C9D2E0';
const bow = (len) => (P, g, x, y) => P.rod(g, `M${x - 8} ${y} L${x + len} ${y}`, '#F6E3B4', 2.2);
/** A violin-family body lying along +x from the tail end: used for the violin and, bigger, the cello. */
function drawFiddle(P, g, transform, k, wood) {
  const v = node('g', { transform: `${transform} scale(${k})` }, g);
  P.e(v, 65, 0, 5, 5, wood, 2);
  P.p(v, 'M-8 0 C-8 -11 2 -14 9 -11 C12.5 -9.5 14.5 -9 17 -9.5 C20 -10 22 -12 27 -12 C33 -12 38 -7 38 0 C38 7 33 12 27 12 C22 12 20 10 17 9.5 C14.5 9 12.5 9.5 9 11 C2 14 -8 11 -8 0 Z', wood, 1);
  // tailpiece, bridge, and the fingerboard running up the neck
  P.p(v, 'M-5 -2.4 L3 -1.5 L3 1.5 L-5 2.4 Z M22 -2.8 L62 -2.5 L62 2.5 L22 2.8 Z', WOOD_DARK, 2);
  P.l(v, 'M9.5 -6.5 L9.5 6.5', INK, (P.fw * 0.9) / k);
  return v;
}
const INSTRUMENT = {
  violin: {
    armRBack: true, // one paw holds the neck from behind...
    armLBack: true, // ...and the bow arm stays under the chin
    back(P, g) { drawFiddle(P, g, 'translate(108 133.5) rotate(6)', 1.12, WOOD); },
    heldL: { rot: 6, draw: bow(58) },
  },
  cello: {
    armRBack: true,
    back(P, g) {
      const v = drawFiddle(P, g, 'translate(114.8 178.3) rotate(-57)', 1.42, '#C06A2B');
      P.l(v, 'M-8 0 L-13.5 0', INK, P.fw / 1.42);
    },
    heldL: { rot: 16.7, draw: bow(60) },
  },
  drum: {
    front(P, g) {
      P.p(g, 'M75 169 L75 185 Q100 197 125 185 L125 169 Z', '#E5533D', 1);
      P.l(g, 'M79 176 L87 188.5 L95.5 178 L104.5 191 L113 178 L121 188.5', '#FFD98A', P.fw);
      P.e(g, 100, 169, 25, 7.5, '#FFF6E0', 1);
    },
    heldL: { rot: -21, swing: true, draw(P, g, x, y) { P.rod(g, `M${x - 5} ${y} L${x + 33} ${y}`, STICK, 2.8); P.e(g, x + 35, y, 4, 4, '#FFD95A', 2); } },
    heldR: { rot: 21, swing: true, draw(P, g, x, y) { P.rod(g, `M${x + 5} ${y} L${x - 33} ${y}`, STICK, 2.8); P.e(g, x - 35, y, 4, 4, '#FFD95A', 2); } },
  },
  flute: {
    front(P, g) {
      P.rod(g, 'M60 116 L163 107.5', '#DCE3EE', 5);
      P.l(g, 'M92 113.4 L92.1 113.4 M106 112.2 L106.1 112.2 M150 108.6 L150.1 108.6', INK, 2.6);
    },
  },
  triangle: {
    heldL: { rot: -95, swing: true, draw(P, g, x, y) { P.l(g, `M${x} ${y - 2} L${x} ${y + 9}`, INK, P.fw); P.rod(g, `M${x} ${y + 9} L${x + 18} ${y + 39} L${x - 18} ${y + 39} L${x - 5} ${y + 17.5}`, STEEL, 3.4); } },
    heldR: { rot: -58, swing: true, draw(P, g, x, y) { P.rod(g, `M${x + 3} ${y} L${x - 46} ${y + 10}`, STEEL, 2.2); } },
  },
  xylophone: {
    front(P, g) {
      P.l(g, 'M63 173 L137 176 M63 189 L137 186', INK, P.fw * 1.5);
      ['#FF595E', '#FFCA3A', '#8AC926', '#3FA7E0', '#9B6BD6'].forEach((col, i) => {
        const x = 67 + i * 13.6, t = 165 + i * 2, b = 197 - i * 2;
        P.p(g, `M${x + 2} ${t} L${x + 9} ${t} Q${x + 11} ${t} ${x + 11} ${t + 2} L${x + 11} ${b - 2} Q${x + 11} ${b} ${x + 9} ${b} L${x + 2} ${b} Q${x} ${b} ${x} ${b - 2} L${x} ${t + 2} Q${x} ${t} ${x + 2} ${t} Z`, col, 2);
      });
    },
    heldL: { rot: 0, draw(P, g, x, y) { P.l(g, `M${x} ${y - 6} L${x} ${y + 11}`, INK, P.fw * 1.1); P.e(g, x, y + 13, 4.4, 4.4, '#FF7E9D', 2); } },
    heldR: { rot: 0, draw(P, g, x, y) { P.l(g, `M${x} ${y - 6} L${x} ${y + 11}`, INK, P.fw * 1.1); P.e(g, x, y + 13, 4.4, 4.4, '#3BC4B5', 2); } },
  },
  harp: {
    front(P, g) {
      P.l(g, 'M158 110 L158 187 M150 114 L150 187 M142 121 L142 177 M134 127 L134 162 M126 131 L126 147', '#8A6A3C', 1.5);
      P.rod(g, 'M166 190 L166 102 C150 104 140 125 118 133 L148 190 Z', '#F0B429', 4.6);
    },
  },
  tuba: {
    back(P, g) {
      P.rod(g, 'M101 124 C90 140 84 160 104 173 C126 187 160 172 165 134', BRASS, 7.5);
      P.rod(g, 'M113 151 C123 143 135 148 133 158 C131 166 119 168 114 162', BRASS, 4.6);
      P.p(g, 'M151 100 C158 112 160 124 158 137 L172 137 C170 124 174 112 185 100 Z', BRASS, 1);
      P.e(g, 168, 99, 19, 7.5, '#FFE08A', 1);
      P.e(g, 168, 99.6, 11, 3.6, '#C98A1B');
    },
  },
  bells: {
    heldL: { rot: -104, swing: true, draw: drawBell },
    heldR: { rot: 104, swing: true, draw: drawBell },
  },
};
function drawBell(P, g, x, y) {
  P.l(g, `M${x} ${y - 2} L${x} ${y + 8}`, INK, P.fw * 1.2);
  P.e(g, x, y + 29.5, 3.4, 3.4, '#C98A1B', 2);
  P.p(g, `M${x} ${y + 6} C${x - 9} ${y + 6} ${x - 10} ${y + 18} ${x - 13} ${y + 27} L${x + 13} ${y + 27} C${x + 10} ${y + 18} ${x + 9} ${y + 6} ${x} ${y + 6} Z`, GOLD, 1);
}

/* ---------------------------------------------------------- the critter */

/**
 * @param {string} kind one of KINDS
 * @param {{size?: number, crop?: 'full'|'face', mono?: boolean, mystery?: boolean, animated?: boolean,
 *          mood?: string, hat?: string|null, instrument?: string|null}} [opts]
 * @returns {SVGSVGElement} with setMood(mood), react(name) and setHat(id | null)
 */
export function createCritter(kind, opts = {}) {
  if (!KIND[kind]) kind = 'bear';
  const { size = 100, crop = 'full', mono = false, mystery = false, animated = true, mood = 'idle', hat = null, instrument = null } = opts;
  const K = KIND[kind];
  const c = K.col;
  const face = crop === 'face';
  const mode = mystery ? 'mystery' : mono ? 'mono' : 'colour';
  const inst = !face && INSTRUMENT[instrument] ? instrument : null;
  const tiny = face && size < 36;

  // The view: the full stage (small animals stand on the same floor, just smaller) or a square round the head.
  const fullBox = [100 - 100 / K.s, FLOOR - FLOOR / K.s, 200 / K.s];
  const faceBox = (hatId) => {
    const pts = [...K.pts, ...((HAT[hatId] && HAT[hatId].top) || [])];
    const bottom = K.faceBack ? 144 : 133.5;
    const top = Math.min(35, ...pts.map((p) => p[1])) - 2.5;
    const cy = (top + bottom) / 2;
    let r = Math.hypot(56, 88 - cy) + 2;
    for (const [x, y] of pts) r = Math.max(r, Math.hypot(Math.abs(100 - x), y - cy) + 2.5);
    const side = Math.max(bottom - top, (2 * r) / 1.075);
    return [100 - side / 2, cy - side / 2, side];
  };
  const box0 = face ? faceBox(hat) : fullBox;

  // One outline weight on screen for the whole family, a little bolder (optically) when drawn small.
  const unit = box0[2] / size;
  const px = face ? Math.min(3.4, Math.max(1.25, size * 0.036)) : Math.min(3.6, Math.max(1.8, size * 0.0225));
  const lw = +(px * unit).toFixed(2);
  const P = makePen(mode, lw, +(lw * 0.64).toFixed(2));

  const svg = node('svg', {
    viewBox: viewBox(box0), width: size, height: size, role: 'img', 'aria-label': mystery ? 'a mystery friend' : kind,
    class: `crit crit-${kind}${face ? ' crit-face-crop' : ''}${animated ? '' : ' crit-static'}${mystery ? ' crit-mystery' : ''}${mono ? ' crit-mono' : ''}${K.earFlop ? ' crit-flop' : ''}`,
    style: `--crit-k:${K.k};--crit-o:${K.o}s;--crit-ob:${K.ob}s`,
  });
  if (inst) svg.setAttribute('data-inst', inst);

  let root = svg;
  let bounce = svg;
  const rig = [];
  const part = (parent, cls, pivot) => { const g = group(parent, cls, pivot); rig.push(g); return g; };

  if (!face) {
    node('ellipse', { class: 'crit-shadow', cx: 100, cy: 194.5, rx: 48, ry: 5, fill: INK, opacity: 0.13, style: 'transform-origin:100px 194.5px' }, svg);
    if (!mystery) node('circle', { class: 'crit-ring', cx: 100, cy: 96, r: 62, fill: 'none', stroke: GOLD, 'stroke-width': lw * 1.6, style: 'transform-origin:100px 96px' }, svg);
    root = group(svg, 'crit-hop', FEET);
    bounce = part(root, 'crit-bounce', FEET);
  }

  // behind the body: tail, shell or spikes, feet
  if (!face) {
    if (K.tail) K.tail(P, part(bounce, 'crit-tail', K.tailPivot), c);
    if (K.back) K.back(P, bounce, c);
    const foot = c.foot || c.main;
    P.e(bounce, 82, 188.5, 16.5, 7.5, foot, 1);
    P.e(bounce, 118, 188.5, 16.5, 7.5, foot, 1);
    const body = part(bounce, 'crit-body', [100, 188]);
    P.p(body, K.body || BODY, c.main, 1);
    P.e(body, 100, 161, K.body ? 25 : 22, 22, c.belly);
    if (K.bodyMarks) K.bodyMarks(P, body, c);
    if (mode === 'colour') P.p(body, starPath(100, 156, 11, 4.9), GOLD, 2, 'crit-star');
  } else if (K.faceBack) {
    K.faceBack(P, svg, c);
  }
  const I = inst ? INSTRUMENT[inst] : null;
  const armFill = K.wings ? c.dark : c.main;
  function drawArm(side, m, held) {
    const arm = part(bounce, `crit-arm-${side}`, [m.x(SHOULDER[0]), SHOULDER[1]]);
    const hand = [m.x(HAND[0]), HAND[1]];
    const hold = () => {
      const turn = node('g', { transform: `rotate(${held.rot} ${hand[0]} ${hand[1]})` }, arm);
      held.draw(P, held.swing ? part(turn, `crit-held-${side}`, hand) : turn, hand[0], hand[1]);
    };
    if (held && K.wings) hold();                       // a wing tip folds over what it holds
    P.p(arm, m.d(K.wings ? WING : ARM), armFill, 1);
    if (held && !K.wings) { hold(); P.e(arm, hand[0], hand[1] - 4, 9, 8.2, armFill, 1); } // a paw closes round it
  }
  if (I && I.armRBack) drawArm('r', RIGHT, I.heldR);
  if (I && I.back) I.back(P, group(bounce, 'crit-inst-b', [135, 150]));
  if (I && I.armLBack) drawArm('l', LEFT, I.heldL);

  // head
  const nod = face ? svg : group(bounce, 'crit-nod', NECK);
  const head = part(nod, 'crit-head', NECK);
  if (K.ear && !K.earFront) drawEars(head);
  if (K.crown) K.crown(P, head, c);
  P.p(head, HEAD, c.main, 1);
  if (K.marks) K.marks(P, head, c, tiny);
  if (mystery) {
    // who could it be? a friendly "?" where the face will be
    node('path', { class: 'crit-q', d: `M88.5 80 C88.5 63 113.5 63 113.5 80 C113.5 91 100 90 100 101.5 M100 114.4 L100 114.6`, fill: 'none', stroke: '#FFF3C4', 'stroke-width': lw * (face ? 1.75 : 2.3), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'transform-origin:100px 90px' }, head);
  } else {
    drawFace(P, head, K, c, tiny);
  }
  if (K.ear && K.earFront) drawEars(head);
  const hatG = group(head, 'crit-hat');

  function drawEars(parent) {
    if (K.oneCrest) { K.ear(P, part(parent, 'crit-ear-l', K.earPivot), LEFT, c); return; }
    K.ear(P, part(parent, 'crit-ear-l', K.earPivot), LEFT, c);
    K.ear(P, part(parent, 'crit-ear-r', [200 - K.earPivot[0], K.earPivot[1]]), RIGHT, c);
  }

  // in front: instrument, arms (they can hold things), effects
  if (!face) {
    if (I && I.front) I.front(P, group(bounce, 'crit-inst-f'));
    if (!(I && I.armLBack)) drawArm('l', LEFT, I && I.heldL);
    if (!(I && I.armRBack)) drawArm('r', RIGHT, I && I.heldR);
    const fx = group(svg, 'crit-fx');
    if (mystery) {
      for (const [x, y, r] of [[30, 64, 9], [170, 50, 6.5]]) node('path', { class: 'crit-twinkle', d: sparklePath(x, y, r), fill: '#FFE48A', style: `transform-origin:${x}px ${y}px` }, fx);
    } else {
      [[28, 66, 9.5], [172, 56, 11], [18, 118, 6.5], [184, 112, 7.5], [46, 24, 7], [160, 25, 8]].forEach(([x, y, r], i) => {
        const dx = x - 100, dy = y - 86, n = Math.hypot(dx, dy);
        node('path', { class: `crit-sp crit-sp${i + 1}`, d: sparklePath(x, y, r), fill: P.tone(GOLD), stroke: INK, 'stroke-width': P.fw * 0.85, 'stroke-linejoin': 'round', style: `transform-origin:${x}px ${y}px;--crit-dx:${(dx / n).toFixed(2)};--crit-dy:${(dy / n).toFixed(2)}` }, fx);
      });
      [[172, 62, '#FF7E9D'], [30, 80, '#3BC4B5']].forEach(([x, y, col], i) => {
        node('path', { class: `crit-note crit-note${i + 1}`, d: notePath(x, y), fill: P.tone(col), stroke: INK, 'stroke-width': P.fw * 0.85, 'stroke-linejoin': 'round', style: `transform-origin:${x}px ${y}px` }, fx);
      });
      node('path', { class: 'crit-heart', d: heartPath(170, 44, 9), fill: P.tone(BLUSH), stroke: INK, 'stroke-width': P.fw, 'stroke-linejoin': 'round', style: 'transform-origin:170px 44px' }, fx);
    }
  }
  const pupils = svg.querySelector('.crit-pupils');
  if (pupils) rig.push(pupils);

  /* ------------------------------------------------------------ behaviour */

  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /**
   * Make a change of state (mood, reaction) without a snap: remember where every rig part is,
   * change, then let each part ease from where it was into whatever its new pose or loop is doing.
   */
  function change(fn) {
    if (!animated || !svg.isConnected || calm() || typeof head.animate !== 'function') { fn(); return; }
    const before = rig.map((n) => getComputedStyle(n).transform);
    fn();
    rig.forEach((n, i) => {
      if (getComputedStyle(n).transform === before[i]) return;
      try { n.animate([{ transform: before[i], offset: 0 }], { duration: 280, easing: 'ease-out' }); } catch { /* older engines: the pose simply changes */ }
    });
  }

  let current = null;
  svg.setMood = (m) => {
    const next = MOODS.includes(m) ? m : 'idle';
    if (next === current) return;
    const set = () => svg.setAttribute('data-mood', next);
    if (current === null) set(); else change(set);
    current = next;
  };

  let timer = 0;
  svg.react = (name) => {
    if (!animated || !REACTIONS.includes(name)) return;
    clearTimeout(timer);
    change(() => {
      svg.removeAttribute('data-react');
      void svg.getBoundingClientRect(); // restart-safe: let the old run end before the new one begins
      svg.setAttribute('data-react', name);
    });
    timer = setTimeout(() => change(() => svg.removeAttribute('data-react')), REACT_MS[name]);
  };

  svg.setHat = (id) => {
    while (hatG.firstChild) hatG.removeChild(hatG.firstChild);
    const h = HAT[id];
    if (h) h.draw(P, hatG);
    if (face) svg.setAttribute('viewBox', viewBox(faceBox(h ? id : null)));
  };

  svg.setMood(mood);
  svg.setHat(hat);
  return svg;
}
