/**
 * LITTLE MUSICIANS: chibi critter avatars for the violin practice app.
 *
 * One shared puppet rig for all 12 animals: a big head (about 60 % of the
 * height) on a small body with stubby arms, built around HOLDING AND PLAYING
 * an instrument. Drawn flat in the ThinkaMaJigger house style: bold fills,
 * one navy outline at one weight, finer lines inside shapes, the shared eyes
 * (white, navy pupil, two shine dots) and blush.
 *
 * Everything is drawn in a 120 x 120 box (feet on y = 113, head centre
 * 60,49). All motion is CSS (critters.css): this file only builds the SVG
 * and toggles data attributes.
 *
 * Rig (class names; see critters.css for the joints):
 *   svg.crit.crit-<kind>[data-mood][data-ins][data-react]
 *     .crit-shadow
 *     .crit-all   (one-shot reactions: jumps)   > .crit-hop (mood loop: bounce / breathing)
 *        .crit-tail > .crit-taill
 *        .crit-body (torso, belly, feet)
 *        [prop: instruments that stand on their own: drum, cello, xylophone, harp]
 *        .crit-head (pose) > .crit-headl (loop) > .crit-ear-l/-r, skull, marks, .crit-eyes > .crit-eye-l/-r, .crit-arc-l/-r,
 *                                                  .crit-smile / .crit-open / .crit-oh, .crit-hat
 *        .crit-arm.crit-arm-f (pose) > .crit-arml (loop) > arm, .crit-held-f > .crit-heldl (held item), grip
 *        [front prop: tuba]
 *        .crit-arm.crit-arm-n (pose) > .crit-arml (loop) > .crit-held-n > .crit-heldl (bow, stick ...), arm
 *     .crit-fx: .crit-spark (stars), .crit-note (notes)
 * The far arm (the viewer's right) is built inside a mirror group, so one pose
 * angle means the same thing for both arms (positive = outwards and up). It is
 * drawn in front of the head like the near arm, except when it holds a violin:
 * then it goes behind the head, so the violin tucks under the chin.
 */

export const INK = '#2B2140';
export const KINDS = ['bear', 'dog', 'cat', 'bird', 'fox', 'owl', 'bunny', 'hedgehog', 'squirrel', 'deer', 'turtle', 'mouse'];
export const MOODS = ['idle', 'happy', 'curious', 'proud', 'play'];
export const REACTIONS = ['golden', 'great', 'good', 'almost', 'hello'];
export const HATS = ['hat-party', 'hat-bow', 'hat-flower', 'hat-crown', 'hat-wizard'];
export const INSTRUMENTS = ['violin', 'drum', 'flute', 'cello', 'triangle', 'xylophone', 'harp', 'tuba', 'bells'];

/** Sample times (ms) for the harness filmstrips: the telling moments of each loop / reaction. */
export const SHOWCASE = {
  moods: {
    idle: [0, 900, 1340, 1800, 2700, 3290, 3470, 3660],
    happy: [0, 150, 300, 450, 600, 750, 900, 1350],
    curious: [0, 450, 900, 1500, 1900, 2200, 2370, 2680],
    proud: [0, 300, 600, 900, 1200, 1500, 1800, 2400],
    play: [0, 150, 300, 450, 600, 750, 900, 1050],
  },
  reactions: {
    golden: [0, 130, 330, 520, 700, 880, 1040, 1300],
    great: [0, 90, 220, 340, 460, 580, 720, 900],
    good: [0, 80, 220, 320, 430, 540, 650, 780],
    almost: [0, 120, 260, 400, 540, 680, 820, 1000],
    hello: [0, 160, 330, 500, 670, 840, 1010, 1480],
  },
};

const REACT_MS = { golden: 1300, great: 900, good: 800, almost: 1000, hello: 1400 };

const NS = 'http://www.w3.org/2000/svg';
const BLUSH = '#FF7E9D';
const BERRY = '#8E2F45';
const TONGUE = '#FF8FA8';
const GOLD = '#FFC93D';
const PINK = '#FFA9BE';
const BEAK = '#FFB52E';
const WOOD = '#DE8B3A';
const STICK = '#F7E0AE';
const SILVER = '#C9D8E6';
const MIRROR = 'translate(120 0) scale(-1 1)';

/** An ellipse as a path (every shape is a <path>, so the CSS is uniform). */
const E = (cx, cy, rx, ry = rx) => `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0Z`;
/** Scale every number in a path string. */
const scalePath = (d, s) => d.replace(/-?\d+(\.\d+)?/g, (v) => String(+(v * s).toFixed(2)));

/** Colouring-book tone for the "plain" (mono) version. */
function tone(hex) {
  if (hex === 'none' || hex === INK) return hex;
  const n = parseInt(hex.slice(1), 16);
  const L = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return L > 0.8 ? '#FFFFFF' : L > 0.5 ? '#FFFBF1' : '#F1E7D4';
}

function pen(mono, lw, fw) {
  const col = (c) => (mono ? tone(c) : c);
  const mk = (p, tag, at, cls) => {
    const n = document.createElementNS(NS, tag);
    if (cls) n.setAttribute('class', cls);
    for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]);
    if (p) p.appendChild(n);
    return n;
  };
  const P = {
    lw, fw, mk, col,
    g: (p, cls, tf) => mk(p, 'g', { transform: tf }, cls),
    /** filled shape with the outline */
    o: (p, d, fill, cls) => mk(p, 'path', { d, fill: col(fill), stroke: INK, 'stroke-width': lw, 'stroke-linejoin': 'round' }, cls),
    /** filled detail with the fine outline */
    f: (p, d, fill, cls, w = fw) => mk(p, 'path', { d, fill: col(fill), stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }, cls),
    /** flat fill, no outline (a marking inside a shape) */
    n: (p, d, fill, cls) => mk(p, 'path', { d, fill: col(fill) }, cls),
    /** a detail line */
    l: (p, d, w = fw, stroke = INK, cls = '') => mk(p, 'path', { d, fill: 'none', stroke: col(stroke), 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, `crit-ln ${cls}`),
    /** an outlined tube (tails, brass): a wide ink stroke under a coloured one */
    t: (p, d, w, colour) => {
      mk(p, 'path', { d, fill: 'none', stroke: INK, 'stroke-width': w + 2 * lw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, 'crit-tubeo');
      return mk(p, 'path', { d, fill: 'none', stroke: col(colour), 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, 'crit-tube');
    },
  };
  return P;
}

const HEAD = 'M60,22 C80,22 93,33 93,50 C93,66 80,76 60,76 C40,76 27,66 27,50 C27,33 40,22 60,22Z';
const HEAD_CAT = 'M60,22 C80,22 93,33 93,49 C93,52.5 92.4,55.5 91.3,58.2 L96.5,62.6 L89.2,63.8 C83.5,71.5 73,76 60,76 C47,76 36.5,71.5 30.8,63.8 L23.5,62.6 L28.7,58.2 C27.6,55.5 27,52.5 27,49 C27,33 40,22 60,22Z';
const HEAD_FOX = 'M60,22 C79,22 92,33 92.6,48 C92.7,51 92.3,53.5 91.6,56 L99.5,61 L90.2,64.6 C85,71.2 74,76.5 60,76.5 C46,76.5 35,71.2 29.8,64.6 L20.5,61 L28.4,56 C27.7,53.5 27.3,51 27.4,48 C28,33 41,22 60,22Z';

/**
 * Per-kind look. m / d / l = main, dark and light fur; p = inner ear.
 * s = overall size (about the feet); k = tempo (loop durations x k); o = phase offset (s);
 * ep = ear joint; tp = tail joint; fb = face-crop box [centre x, centre y, size];
 * hat = [x, y, tilt, scale] where hats sit.
 */
const KIND = {
  bear: { m: '#C98B5B', d: '#A56A3E', l: '#F7E1C3', p: '#F7E1C3', s: 1, k: 1.14, o: -0.9, bw: 1.1, ep: [41, 33], tp: [46, 100], fb: [60, 46.5, 77], tie: '#2EC4B6', hat: [60, 26.5, 6, 1] },
  dog: { m: '#8FBAF0', d: '#5B8FD8', l: '#F0F6FF', p: '#F0F6FF', s: 0.97, k: 0.95, o: -1.7, ep: [38, 27], tp: [47, 99], fb: [60, 47.5, 80], tie: '#FF7A59', hat: [60, 26.5, 6, 1] },
  cat: { m: '#F8CA4B', d: '#E59E22', l: '#FFF5D2', p: PINK, s: 0.97, k: 1, o: 0, ep: [43, 31], tp: [48, 103], fb: [60, 44, 85], tie: '#7B5CFF', hat: [60, 27, 6, 1], head: HEAD_CAT },
  bird: { m: '#FF8D8D', d: '#EA6474', l: '#FFE9E0', p: PINK, s: 0.93, k: 0.84, o: -0.4, ep: [60, 25], tp: [47, 104], fb: [60, 42.5, 75], tie: '#2EC4B6', hat: [66, 27.5, 14, 0.95], arm: 'wing', feet: BEAK },
  fox: { m: '#FF8A3C', d: '#DB5F1E', l: '#FFF6EA', p: '#5A3440', s: 0.97, k: 0.92, o: -2.3, ep: [42, 31], tp: [48, 103], fb: [60, 42, 90], tie: '#2EC4B6', hat: [60, 27, 6, 1], head: HEAD_FOX, rim: true },
  owl: { m: '#A97B5C', d: '#7E563E', l: '#F5E4C8', p: '#F5E4C8', s: 0.95, k: 1.2, o: -0.3, ep: [40, 32], tp: [47, 104], fb: [60, 43.5, 84], tie: '#FF6A6A', hat: [60, 26.5, 6, 1], arm: 'wing', feet: BEAK, eye: 1.14 },
  bunny: { m: '#EEE7F8', d: '#CFC2E8', l: '#FFFFFF', p: PINK, s: 0.94, k: 0.9, o: -2.9, ep: [45, 33], tp: [46, 101], fb: [60, 40.5, 82], tie: '#FF8FB3', hat: [60, 27, 6, 1] },
  hedgehog: { m: '#F3D5B0', d: '#8B6349', l: '#FDF0DE', p: '#E9B58E', s: 0.94, k: 1.06, o: -3.4, ep: [37, 33], tp: [60, 100], fb: [60, 43.5, 85], tie: '#5BB8F0', hat: [60, 27.5, 6, 1], rim: true },
  squirrel: { m: '#D8703E', d: '#AC4F28', l: '#FCE3C8', p: '#FCE3C8', s: 0.94, k: 0.8, o: -0.6, ep: [43, 31], tp: [48, 104], fb: [60, 43, 88], tie: '#3FBF8F', hat: [60, 27, 6, 1] },
  deer: { m: '#DDA873', d: '#B37E4B', l: '#FDF1DA', p: PINK, s: 0.95, k: 1.04, o: -1.9, ep: [38, 34], tp: [46, 101], fb: [60, 42.5, 95], tie: '#FF8FB3', hat: [60, 27, 6, 1] },
  turtle: { m: '#86D17A', d: '#4FA356', l: '#EDF8CC', p: '#EDF8CC', s: 0.96, k: 1.3, o: -2.6, ep: [40, 30], tp: [46, 107], fb: [60, 49, 72], tie: '#FF9F45', hat: [60, 26.5, 6, 1] },
  mouse: { m: '#C4C2D8', d: '#9D9ABA', l: '#F5F3FA', p: PINK, s: 0.9, k: 0.78, o: -1.4, ep: [39, 35], tp: [47, 104], fb: [60, 44, 90], tie: '#7B5CFF', hat: [60, 26.5, 6, 1] },
};

/* ---------- head parts ---------- */

/** The left ear (the right one is mirrored). */
function drawEar(P, g, kind, K) {
  switch (kind) {
    case 'bear': P.o(g, E(36.5, 28.5, 9.6), K.m); P.n(g, E(36.5, 29, 4.8), K.l); break;
    case 'dog': P.o(g, 'M38.5,24.5 C28.5,23 20.6,31 20,45 C19.7,54.5 23,61.5 28,61.5 C33,61.5 35.2,54.5 35.6,46.5 C36,38.5 38.2,32.5 41.8,28Z', K.d); break;
    case 'cat': P.o(g, 'M31,41 C29.5,29 31.5,17 35,9.8 C36,7.8 38,7.8 39.4,9.2 C45.5,14.5 51.5,20.5 57,27Z', K.m); P.n(g, 'M35.6,31 C35,24.5 36,19 37.6,15 C41.5,18.5 45,22 48.5,26Z', K.p); break;
    case 'fox': P.o(g, 'M29.5,43 C27,30 28.5,16 32.5,6.5 C33.5,4.5 35.8,4.5 37.2,6 C44.5,13 51.5,20 57.5,27.5Z', K.m); P.n(g, 'M34,33 C33,25.5 33.8,18.5 35.6,12.5 C40,17 44.5,22 48.5,27.5Z', K.p); break;
    case 'owl': P.o(g, 'M31.5,41 C29,31.5 28.6,22.5 30.2,14 C30.5,12.6 31.8,12.2 33,12.8 C39.5,16.5 45.5,21.5 51,28Z', K.d); break;
    case 'bunny': P.o(g, 'M39,36 C33.5,24 33.5,9.5 40.5,3.5 C41.8,2.4 43.6,2.6 44.6,4 C50,11.5 52.5,24 51.5,34Z', K.m); P.n(g, 'M41.6,31 C38.6,22 38.9,12.5 42,8.6 C45.5,13 47.5,22 47,30.5Z', K.p); break;
    case 'hedgehog': P.o(g, E(34.5, 33.5, 5.6), K.m); P.n(g, E(34.5, 34, 2.6), K.p); break;
    case 'squirrel': P.o(g, 'M32.5,40 C30.5,30 31.2,20 33.5,13 L35.5,5.5 L39.5,11.5 C45.5,16.5 51.5,22 56,27.5Z', K.m); P.n(g, 'M36,31 C35.5,25 36.2,19.5 37.6,15.5 C41.5,19 45,22.5 48,26Z', K.l); break;
    case 'deer': P.o(g, 'M37,37.5 C28.5,38 20,33 15.5,24.5 C15,23.2 15.8,22 17,22 C26.5,21.5 35.5,25.5 41.5,32.5Z', K.m); P.n(g, 'M34.5,34 C29,33.5 23.5,30.5 20,26 C26,26 31.5,28.5 35.5,32Z', K.p); break;
    case 'mouse': P.o(g, E(31.5, 27.5, 13), K.m); P.n(g, E(31.5, 28, 7.8), K.p); break;
    default:
  }
}

/** Things behind the skull that are not a pair of ears. */
function drawBackHead(P, g, kind, K) {
  if (kind === 'hedgehog') {
    P.o(g, 'M27,60 L19,53 L26,47 L19,39 L28,35 L24,25 L34,25 L33,14.5 L43,19 L46,8.5 L55,16 L61,6.5 L67,16 L75,9 L78,19.5 L88,15.5 L87,26 L97,26.5 L92.5,35.5 L101,40 L94.5,47 L101.5,53.5 L93,60Z', K.d);
  } else if (kind === 'deer') {
    P.t(g, 'M48,27 C46,21 45.5,15 47,8.5 M46.2,17.5 C43,16 40.8,13.5 40,10 M72,27 C74,21 74.5,15 73,8.5 M73.8,17.5 C77,16 79.2,13.5 80,10', 2.6, '#A9743F');
  }
}

/** Markings on the skull (under the face). */
function drawMarks(P, g, kind, K) {
  switch (kind) {
    case 'bear': P.n(g, E(60, 62.5, 12, 8.8), K.l); break;
    case 'dog': P.n(g, E(74.6, 52, 12, 13), K.d); P.n(g, E(60, 62.5, 11.5, 8.6), K.l); break;
    case 'cat': P.l(g, 'M60,25.5 v5.5 M52.6,26.6 l1.2,5 M67.4,26.6 l-1.2,5', 2.6, K.d); P.n(g, E(60, 63.2, 10, 6.4), K.l); break;
    case 'bird': P.n(g, E(60, 63, 18, 10.5), K.l); break;
    case 'fox': P.n(g, 'M27.4,50 C35,53 42,62.5 60,57.5 C78,62.5 85,53 92.6,50 L91.6,56 L99.5,61 L90.2,64.6 C85,71.2 74,76.5 60,76.5 C46,76.5 35,71.2 29.8,64.6 L20.5,61 L28.4,56Z', K.l); break;
    case 'owl': P.n(g, `${E(45.4, 52.4, 14, 14.4)}${E(74.6, 52.4, 14, 14.4)}`, K.l); P.n(g, 'M52,23.2 Q60,21.5 68,23.2 L60,32Z', K.d); break;
    case 'bunny': P.n(g, E(60, 63.2, 10.5, 6.6), K.l); break;
    case 'hedgehog': P.n(g, 'M31.5,39.5 C36.5,29 47,22 60,22 C73,22 83.5,29 88.5,39.5 L82,35 L78,40.5 L72,33.5 L66.5,39 L60,32.5 L53.5,39 L48,33.5 L42,40.5 L38,35Z', K.d); P.n(g, E(60, 62.5, 11, 8.2), K.l); break;
    case 'squirrel': P.n(g, E(60, 63.5, 14, 7.6), K.l); break;
    case 'deer': P.n(g, `${E(52.5, 29.5, 1.9)}${E(60, 26.8, 2.1)}${E(67.5, 29.5, 1.9)}`, K.l); P.n(g, E(60, 63, 11.5, 8.2), K.l); break;
    case 'turtle': P.n(g, `${E(49.5, 28.5, 2.6, 1.9)}${E(60, 26, 3, 2.1)}${E(70.5, 28.5, 2.6, 1.9)}`, K.d); break;
    case 'mouse': P.n(g, E(60, 63.2, 9.6, 6.2), K.l); break;
    default:
  }
}

const FACE = {
  bear: { nose: 'big', mouth: 'smile', my: 63.2 },
  dog: { nose: 'big', mouth: 'smile', my: 63.2 },
  cat: { nose: 'pink', mouth: 'w', my: 63.4, whisk: true },
  bird: { mouth: 'beak' },
  fox: { nose: 'mid', mouth: 'smile', my: 63.6 },
  owl: { mouth: 'beak' },
  bunny: { nose: 'pink', mouth: 'w', my: 63.4, teeth: true },
  hedgehog: { nose: 'big', mouth: 'smile', my: 63.2 },
  squirrel: { nose: 'mid', mouth: 'w', my: 63.6, teeth: true },
  deer: { nose: 'big', mouth: 'smile', my: 63.4 },
  turtle: { mouth: 'wide', my: 62.5 },
  mouse: { nose: 'pink', mouth: 'w', my: 63.4, whisk: true },
};

/** Blush, the shared eyes (open + happy arcs), nose and the three mouths. */
function drawFace(P, g, kind, K, mono) {
  const F = FACE[kind];
  const es = K.eye || 1;
  const ex = 14.4, ey = 52.4;
  if (!mono) P.n(g, `${E(60 - 24, 62.6, 5, 3.2)}${E(60 + 24, 62.6, 5, 3.2)}`, BLUSH, 'crit-blush');
  const eyes = P.g(g, 'crit-eyes');
  for (const [side, sx] of [['l', -1], ['r', 1]]) {
    const cx = 60 + sx * ex;
    const eye = P.g(eyes, `crit-eye crit-eye-${side}`);
    eye.style.transformOrigin = `${cx}px ${ey}px`;
    P.f(eye, E(cx, ey, 7.5 * es, 8.6 * es), '#FFFFFF');
    const r = 4.7 * es;
    const pupil = P.mk(eye, 'path', { d: `${E(cx, ey + 0.5, r)}${E(cx + r * 0.38, ey + 0.5 - r * 0.42, r * 0.36)}${E(cx - r * 0.34, ey + 0.5 + r * 0.44, r * 0.17)}`, fill: INK, 'fill-rule': 'evenodd' }, 'crit-pupil');
    pupil.style.transformOrigin = `${cx}px ${ey}px`;
    P.l(g, `M${cx - 7 * es},${ey + 2.4} Q${cx},${ey - 8 * es} ${cx + 7 * es},${ey + 2.4}`, P.lw * 0.9, INK, `crit-arc crit-arc-${side}`);
  }
  if (F.mouth === 'beak') {
    P.f(g, 'M55.4,61.5 Q60,64.2 64.6,61.5 Q64.2,69 60,70 Q55.8,69 55.4,61.5Z', BERRY, 'crit-open crit-oh', P.fw * 1.15);
    P.f(g, 'M53.6,58 Q60,54.6 66.4,58 Q63.6,63.6 60,65.2 Q56.4,63.6 53.6,58Z', BEAK, 'crit-beak', P.fw * 1.15);
    return;
  }
  const my = F.my;
  if (F.nose === 'big') P.n(g, E(60, 58.4, 4.4, 3.2), INK);
  else if (F.nose === 'mid') P.n(g, E(60, 59, 3.6, 2.7), INK);
  else if (F.nose === 'pink') P.f(g, 'M57.4,58.4 Q60,57.4 62.6,58.4 Q61.6,61.3 60,61.8 Q58.4,61.3 57.4,58.4Z', TONGUE);
  else P.n(g, `${E(57.5, 59.2, 0.95)}${E(62.5, 59.2, 0.95)}`, INK);
  if (F.whisk) P.l(g, 'M35.5,58.8 l-6.5,-1.3 M35.5,62.4 l-6.5,1 M84.5,58.8 l6.5,-1.3 M84.5,62.4 l6.5,1', P.fw * 0.8, INK, 'crit-whisk');
  const smile = {
    smile: `M60,${my - 3} V${my - 0.4} M54.6,${my - 0.8} Q60,${my + 5} 65.4,${my - 0.8}`,
    w: `M60,${my - 2.2} V${my} M54,${my - 0.8} Q57,${my + 3.4} 60,${my} Q63,${my + 3.4} 66,${my - 0.8}`,
    wide: `M52,${my - 0.5} Q60,${my + 6.5} 68,${my - 0.5}`,
  }[F.mouth];
  P.l(g, smile, P.fw, INK, 'crit-smile');
  if (F.teeth) P.f(g, `M57.7,${my + 1.3} h4.6 v3.2 q-2.3,1.3 -4.6,0Z M60,${my + 1.3} v3.6`, '#FFFFFF', 'crit-smile crit-teeth', P.fw * 0.8);
  P.f(g, `M53.4,${my - 1} Q60,${my + 1.6} 66.6,${my - 1} Q66.2,${my + 8.2} 60,${my + 8.2} Q53.8,${my + 8.2} 53.4,${my - 1}Z`, BERRY, 'crit-open');
  P.n(g, `M56.4,${my + 5.9} Q60,${my + 2.8} 63.6,${my + 5.9} Q62.6,${my + 7.4} 60,${my + 7.4} Q57.4,${my + 7.4} 56.4,${my + 5.9}Z`, TONGUE, 'crit-open crit-tongue');
  P.f(g, E(60, my + 2.6, 2.5, 3), BERRY, 'crit-oh');
}

/* ---------- body parts ---------- */

function drawTail(P, g, kind, K) {
  switch (kind) {
    case 'bear': P.o(g, E(41, 99, 6.6), K.m); break;
    case 'dog': P.o(g, 'M47,102 C39.5,101 32.5,96 30,87.5 C29.3,85 32.4,83.2 34.2,85.2 C38.2,90 43.5,93 49,94.5Z', K.m); break;
    case 'cat': P.t(g, 'M48,103 C38,108.5 25.5,104.5 24,92.5 C23.3,86.5 26.5,82.5 30,84.5', 4.6, K.m); break;
    case 'bird': P.o(g, 'M48.5,96 C40,91 27,92.5 25.5,100 C24.5,106 31,112.5 40,112 C45,111.5 48.5,108 49,104Z', K.d); P.l(g, 'M45,100 C39,99 33,99.5 29.5,101.5 M45.5,105 C40,105.5 35,106.5 32,108.5', P.fw * 0.8); break;
    case 'fox':
      P.o(g, 'M49,105 C37,111.5 20,105 17,90 C15,80 17,72 21,67.5 C24,74 30,78.5 36,84.5 C42,90.5 47.5,97 49,105Z', K.m);
      P.o(g, 'M21,67.5 C17,72 15.2,79 16.2,86.5 C19,83 21.5,84.5 24.5,81.5 C27,79 30,81 32.5,81 C28,76.5 23.5,72.5 21,67.5Z', K.l);
      break;
    case 'owl': P.o(g, 'M48,98 C40,95 29.5,98 29,104 C28.6,109.5 36,113 43,112 C46.5,111.5 48.5,108.5 48.5,105Z', K.d); P.l(g, 'M44.5,102 C39,101.5 34.5,103 32.5,105.5', P.fw * 0.8); break;
    case 'bunny': P.o(g, E(41.5, 101, 6.4), '#FFFFFF'); break;
    case 'hedgehog': P.o(g, 'M46,78 L32.5,80 L38,87 L28.5,91.5 L36.5,97 L30.5,104.5 L44,104 L76,104 L89.5,104.5 L83.5,97 L91.5,91.5 L82,87 L87.5,80 L74,78Z', K.d); break;
    case 'squirrel':
      if (P.faceOnly) { P.o(g, 'M36,73 C26,78 14,71 14,58 C14,49 21,45 27.5,47.5 C32.5,49.5 33,56.5 29,59.5 C32,62 34.5,67 36,73Z', K.m); break; }
      P.o(g, 'M49,105.5 C33,114 7.5,104 7.5,78 C7.5,59 15.5,45.5 25.5,46 C33,46.5 34.5,56.5 28.5,60 C24,62.5 22.5,68.5 24,75 C27,87.5 41,95.5 49,105.5Z', K.m);
      P.l(g, 'M15.5,84 C13.5,72 16,61 22.5,54.5', 2.8, K.d);
      break;
    case 'deer': P.o(g, 'M47,97.5 C40.5,96.5 36,99.5 36.3,104.5 C40,106.2 45,105.2 48,103Z', K.l); break;
    case 'turtle': P.o(g, 'M47,102 C41,101.5 35,103.5 33,107.5 C37.5,110.5 43,110.5 47.5,109Z', K.m); break;
    case 'mouse': P.t(g, 'M47,104.5 C36,110 23.5,106.5 23,96.5 C22.7,90 30,88.5 31.5,94', 2.2, '#F4AEBF'); break;
    default:
  }
}

function drawBody(P, g, kind, K) {
  const w = 20 * (K.bw || 1);
  if (kind === 'turtle') {
    P.o(g, E(60, 88, 30, 23), '#6FA349');
    P.l(g, 'M32.5,84 l7,3 M32,95 l7.5,-2 M87.5,84 l-7,3 M88,95 l-7.5,-2 M39,104.5 l4.5,-4.5 M81,104.5 l-4.5,-4.5 M36,74 l6,5 M84,74 l-6,5', 2, '#4C7D33');
  }
  P.o(g, `M60,70 C${60 + w * 0.6},70 ${60 + w},80 ${60 + w},93 C${60 + w},103 ${60 + w * 0.58},108 60,108 C${60 - w * 0.58},108 ${60 - w},103 ${60 - w},93 C${60 - w},80 ${60 - w * 0.6},70 60,70Z`, K.m);
  P.n(g, E(60, 93.5, w * 0.6, 11.5), K.l);
  if (kind === 'turtle') P.l(g, 'M49.5,90 H70.5 M51,98.5 H69 M60,82.5 V104.5', 1.5, '#C9DE95');
  if (kind === 'owl' || kind === 'bird') P.l(g, 'M54,89.5 q3,3 6,0 q3,3 6,0 M57,95.5 q3,3 6,0', 1.7, K.d);
  if (K.tie) {
    P.f(g, 'M60,79.8 L50.6,75.6 Q48.8,80.6 50.6,85.8 L60,81.6 L69.4,85.8 Q71.2,80.6 69.4,75.6Z', K.tie, 'crit-tie', P.lw * 0.8);
    P.f(g, E(60, 80.7, 2.5, 2.9), K.tie, 'crit-tie', P.lw * 0.8);
  }
  const fc = K.feet || K.m;
  P.o(g, E(50.4, 108.6, 8, 4.6), fc);
  P.o(g, E(69.6, 108.6, 8, 4.6), fc);
}

const ARM = 'M39.7,80.5 a4.8,4.8 0 0 1 9.6,0 v13 a4.8,4.8 0 0 1 -9.6,0Z';
const WING = 'M39.4,80.3 C39.4,75.6 50.2,75.6 50.2,80.6 C50.5,88 48.6,94 44.6,99 C41,94 39.1,88 39.4,80.3Z';

/* ---------- hats (origin = where the hat meets the head, y up is negative) ---------- */

function drawHat(P, g, id) {
  switch (id) {
    case 'hat-party':
      P.o(g, 'M-9.5,0.5 Q0,4.5 9.5,0.5 L0.6,-19Z', '#7B5CFF');
      P.l(g, 'M-5.6,-6.5 Q0,-4 6,-7.6 M-2.4,-13 Q0.6,-12 3.2,-13.6', 2.2, GOLD);
      P.f(g, E(0.6, -20, 3.3), '#FF6A8E');
      break;
    case 'hat-bow':
      P.o(g, 'M0,-3.5 C-5,-10.5 -13.5,-11.5 -14,-5 C-14.4,0 -8,3.2 0,-1Z M0,-3.5 C5,-10.5 13.5,-11.5 14,-5 C14.4,0 8,3.2 0,-1Z', '#FF6A8E');
      P.o(g, E(0, -2.6, 3.4, 3.8), '#FF4D78');
      break;
    case 'hat-flower': {
      let d = '';
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; d += E(+(13 + Math.cos(a) * 5.4).toFixed(2), +(-1.5 + Math.sin(a) * 5.4).toFixed(2), 4.1); }
      P.f(g, d, '#FFFFFF', null, P.lw * 0.8);
      P.f(g, E(13, -1.5, 3.4), GOLD, null, P.lw * 0.8);
      break;
    }
    case 'hat-crown':
      P.o(g, 'M-11.5,1 Q0,4.5 11.5,1 L13,-11.5 L6.4,-6 L0,-14.5 L-6.4,-6 L-13,-11.5Z', GOLD);
      P.n(g, `${E(0, -3, 2)}${E(-7, -2, 1.4)}${E(7, -2, 1.4)}`, '#FF5C8A');
      break;
    case 'hat-wizard':
      P.o(g, 'M-15.5,1.5 Q0,6.5 15.5,1.5 L8.4,-1.8 Q5.5,-12 6.5,-21.5 Q-2.5,-13.5 -8,-1.6Z', '#5546B8');
      P.l(g, 'M-7.6,-1.4 Q0,2 8,-1.6', 2.2, GOLD);
      P.n(g, 'M1.5,-13.2 l1.2,2.3 l2.5,0.4 l-1.8,1.8 l0.4,2.5 l-2.3,-1.2 l-2.3,1.2 l0.4,-2.5 l-1.8,-1.8 l2.5,-0.4Z', GOLD);
      break;
    default:
  }
}
/** Hats are drawn a little larger than their reference size so they read as a treasure. */
const HAT_SCALE = 1.3;
const HAT_TOP = { 'hat-party': 24.5, 'hat-bow': 12, 'hat-flower': 12, 'hat-crown': 16, 'hat-wizard': 23.5 };

/* ---------- instruments ---------- */

/** Violin (s = 1) or cello (s = 1.5): origin at the grip on the neck, body towards -x. */
function fiddle(P, g, s, wood) {
  P.o(g, scalePath('M-26,0 C-26,-5.5 -23.5,-7.3 -20.5,-7.3 C-17.5,-7.3 -16.8,-4.9 -15,-4.9 C-13.2,-4.9 -12.6,-6.1 -10.2,-6.1 C-7,-6.1 -5,-3.6 -5,0 C-5,3.6 -7,6.1 -10.2,6.1 C-12.6,6.1 -13.2,4.9 -15,4.9 C-16.8,4.9 -17.5,7.3 -20.5,7.3 C-23.5,7.3 -26,5.5 -26,0Z', s), wood);
  P.n(g, scalePath('M-14.5,-1.5 H6 V1.5 H-14.5Z M-25,0 L-20,-1.8 V1.8Z', s), INK);
  P.f(g, E(7.6 * s, 0, 2.7 * s), wood, null, P.lw * 0.75);
  P.l(g, scalePath('M-19.8,-4.3 q1.8,1.2 3.6,0 M-19.8,4.3 q1.8,-1.2 3.6,0', s), P.fw * 0.85);
}
const bow = (P, g) => { P.f(g, 'M-5,-1.9 H40 C42.6,-1.9 42.6,1.9 40,1.9 H-5 C-7.6,1.9 -7.6,-1.9 -5,-1.9Z', '#F2C98A', null, P.lw * 0.66); };
/** A stick held at the origin: plain (a beater), with a club tip (drum stick) or with a coloured ball (mallet). */
const stick = (P, g, len, { ball = null, club = false, colour = STICK } = {}) => {
  const d = club
    ? `M-3,-1.9 H${len - 2.5} Q${len - 0.5},-1.9 ${len + 0.3},-2.7 A3,3 0 1 1 ${len + 0.3},2.7 Q${len - 0.5},1.9 ${len - 2.5},1.9 H-3 C-5.4,1.9 -5.4,-1.9 -3,-1.9Z`
    : `M-3,-1.8 H${len} C${len + 2.4},-1.8 ${len + 2.4},1.8 ${len},1.8 H-3 C-5.4,1.8 -5.4,-1.8 -3,-1.8Z`;
  P.f(g, d, colour, null, P.lw * 0.62);
  if (ball) P.f(g, E(len + 0.6, 0, 3.1), ball, null, P.lw * 0.62);
};

/**
 * Draw an instrument into the rig's slots:
 * prop (stands in front of the body), far / near (held in a hand, origin = the hand), front (in front of the head).
 */
function drawInstrument(P, id, slot, K) {
  switch (id) {
    case 'violin':
      fiddle(P, P.g(slot.far(), null, 'translate(4.3 0)'), 1.3, WOOD);
      bow(P, slot.near());
      break;
    case 'cello': {
      const g = P.g(slot.prop(), null, 'translate(89.9 69) rotate(-55)');
      P.l(g, 'M-49,0 H-54.8', P.lw);
      fiddle(P, g, 1.9, '#C8622E');
      bow(P, slot.near());
      break;
    }
    case 'drum': {
      const g = slot.prop();
      P.o(g, 'M43.5,99.5 V107.5 C43.5,113 76.5,113 76.5,107.5 V99.5Z', '#EC5151');
      P.l(g, 'M45.2,104 L50.5,109.6 L56,104.6 L61.5,110 L67,104.6 L72.5,109.6 L75,105.6', 1.7, '#FFE08A');
      P.o(g, E(60, 99.5, 16.5, 5), '#FFF6E0');
      stick(P, slot.near(), 16.4, { club: true });
      stick(P, slot.far(), 16.4, { club: true });
      break;
    }
    case 'flute': {
      const g = slot.near();
      P.f(g, 'M-19.5,-2.1 H19.5 C22.3,-2.1 22.3,2.1 19.5,2.1 H-19.5 C-22.3,2.1 -22.3,-2.1 -19.5,-2.1Z', '#BFE6F2', null, P.lw * 0.75);
      P.n(g, `${E(-14, 0, 1)}${E(-9.5, 0, 1)}${E(-5, 0, 1)}${E(6, 0, 1)}${E(10.5, 0, 1)}`, INK);
      break;
    }
    case 'triangle': {
      const g = slot.far();
      P.l(g, 'M0,0 V5', P.fw);
      P.t(g, 'M0,5.5 L-8.6,20.5 H8.6 L3.4,11.5', 2.2, SILVER);
      stick(P, slot.near(), 15, { colour: SILVER });
      break;
    }
    case 'xylophone': {
      const g = slot.prop();
      P.o(g, 'M36.5,102 L83.5,103.5 L82.5,109 L37.5,110Z', '#B9793F');
      ['#FF6A6A', '#FFB52E', '#FFE066', '#5FD08A', '#5BB8F0'].forEach((c, i) => {
        const x = 42 + i * 9;
        P.f(g, `M${x - 3.6},${97 + i} h7.2 v${15.4 - i * 1.6} h-7.2Z`, c, null, P.lw * 0.72);
      });
      stick(P, slot.near(), 13.5, { ball: '#FF6A8E' });
      stick(P, slot.far(), 13.5, { ball: '#FF6A8E' });
      break;
    }
    case 'harp': {
      const g = slot.prop();
      P.l(g, 'M81.5,75 V85 M85.5,73 V93 M89.5,71 V101 M93.5,69 V104.5', 1.3);
      P.mk(g, 'path', { d: 'M71.5,74 C76,61 87,68 91.5,60.5 C94.5,55 102,55.2 102.6,61.5 L100.5,111 L85.5,111Z M78,76.5 C83.5,70 90,73 95.6,65.5 L95.6,105 L89,105Z', fill: P.col('#F6BC42'), 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': P.lw, 'stroke-linejoin': 'round' });
      break;
    }
    case 'tuba': {
      const g = slot.front();
      P.t(g, 'M57.5,91 C54.5,83 57.5,74 60,68.5', 1.8, GOLD);
      P.t(g, 'M91,84 C93,97 86,106.5 72,106.5 C60,106.5 53,99 55,91 C56.5,85 64,83 69,87 C73,90.5 71,96.5 66,96.5', 4.2, GOLD);
      const b = P.g(g, 'crit-bell');
      P.o(b, 'M86.2,88 C86.8,81 85.5,76 84,72.5 C90,65.5 106,65 113,72 C107,76 96.8,81 95.8,88Z', GOLD);
      P.o(b, E(98.5, 70.8, 14.6, 5), '#FFE48F');
      P.n(b, E(98.5, 71.3, 9.6, 2.5), '#C98A1B');
      P.o(g, E(83.5, 98, 4.7), K.m, 'crit-paw');
      break;
    }
    case 'bells':
      for (const g of [slot.near(), slot.far()]) {
        P.l(g, 'M-2.5,0 H4', P.lw * 1.1);
        P.n(g, E(19.6, 0, 2.5), INK);
        P.o(g, 'M3.6,-2.6 C7.5,-3.2 11.5,-6 16,-10.5 C18.6,-6.5 18.6,6.5 16,10.5 C11.5,6 7.5,3.2 3.6,2.6Z', GOLD);
      }
      break;
    default:
  }
}

/* ---------- effects ---------- */

const star = (r) => `M0,${-r} C${r * 0.16},${-r * 0.4} ${r * 0.4},${-r * 0.16} ${r},0 C${r * 0.4},${r * 0.16} ${r * 0.16},${r * 0.4} 0,${r} C${-r * 0.16},${r * 0.4} ${-r * 0.4},${r * 0.16} ${-r},0 C${-r * 0.4},${-r * 0.16} ${-r * 0.16},${-r * 0.4} 0,${-r}Z`;
const NOTE = 'M-0.6,-17 L8,-14.4 V-8 L2.2,-9.7 V-0.9 A4.4,3.5 0 1 1 -0.6,-4.2Z';

function drawFx(P, g, stars, notes) {
  stars.forEach(([x, y, r], i) => {
    const s = P.f(g, star(r), GOLD, `crit-spark crit-spark-${i + 1}`, P.fw * 0.8);
    s.style.setProperty('--x', `${x}px`);
    s.style.setProperty('--y', `${y}px`);
  });
  notes.forEach(([x, y, c], i) => {
    const n = P.f(g, NOTE, c, `crit-note crit-note-${i + 1}`, P.fw * 0.8);
    n.style.setProperty('--x', `${x}px`);
    n.style.setProperty('--y', `${y}px`);
  });
}

/* ---------- the critter ---------- */

export function createCritter(kind, opts = {}) {
  if (!KIND[kind]) kind = 'bear';
  const { size = 100, crop = 'full', mono = false, mystery = false, animated = true, mood = 'idle', hat = null, instrument = null } = opts;
  const K = KIND[kind];
  const isFace = crop === 'face';
  const ins = !isFace && INSTRUMENTS.includes(instrument) ? instrument : null;

  // one outline weight: 3 units in the 120 box; a little heavier for tiny face crops so it survives at 22 px
  const fbox = K.fb[2];
  const lw = isFace ? Math.min(Math.max(fbox * 0.042, (1.2 * fbox) / size), fbox * 0.07) : Math.max(2.4, 125 / size) / K.s;
  const P = pen(mono, +lw.toFixed(2), +(lw * 0.6).toFixed(2));
  P.faceOnly = isFace;

  const cls = ['crit', `crit-${kind}`, isFace ? 'crit-face' : 'crit-full', animated ? '' : 'crit-static', mono ? 'crit-mono' : '', mystery ? 'crit-mystery' : ''].filter(Boolean).join(' ');
  const svg = P.mk(null, 'svg', { viewBox: '9 11 102 102', width: size, height: size, class: cls, role: 'img', 'aria-label': mystery ? 'a mystery friend' : kind });
  svg.style.setProperty('--crit-k', String(K.k));
  svg.style.setProperty('--crit-o', `${K.o}s`);
  if (ins) svg.dataset.ins = ins;

  const stage = P.g(svg, 'crit-stage');
  let hop = stage;
  let slotNear = null;
  if (!isFace) {
    if (K.s !== 1) stage.setAttribute('transform', `translate(60 113) scale(${K.s}) translate(-60 -113)`);
    const sh = P.n(stage, E(60, 113.4, 25, 3.3), INK, 'crit-shadow');
    sh.setAttribute('opacity', '0.14');
    hop = P.g(P.g(stage, 'crit-all'), 'crit-hop');
  }

  const origin = (el, [x, y]) => { el.style.transformOrigin = `${x}px ${y}px`; return el; };
  const tail = () => { const t = origin(P.g(origin(P.g(hop, 'crit-tail'), K.tp), 'crit-taill'), K.tp); drawTail(P, t, kind, K); };

  if (!isFace) {
    tail();
    drawBody(P, P.g(hop, 'crit-body'), kind, K);
  } else if (kind === 'squirrel') {
    tail(); // her tail is half her look: keep it peeking in behind the face
  }

  // instrument slots are created on demand, in drawing order
  let propG = null, farHeld = null, nearHeld = null, frontG = null, farArm = null, nearArm = null, farSide = null;
  if (!isFace) {
    propG = P.g(hop, 'crit-prop');
    const armPath = K.arm === 'wing' ? WING : ARM;
    const armFill = K.arm === 'wing' ? K.d : K.m;
    // far arm (the viewer's right), mirrored
    farSide = P.g(hop, null, MIRROR);
    farArm = P.g(P.g(farSide, 'crit-arm crit-arm-f'), 'crit-arml crit-arml-f');
    P.o(farArm, armPath, armFill, 'crit-armp');
    farHeld = P.g(P.g(P.g(farArm, null, 'translate(44.5 93.5)'), 'crit-held crit-held-f'), 'crit-heldl crit-heldl-f');
    slotNear = { armPath, armFill };
  }

  // head
  const headl = P.g(P.g(hop, 'crit-head'), 'crit-headl');
  drawBackHead(P, headl, kind, K);
  const ears = () => {
    if (kind === 'bird') { drawBird(); return; }
    if (kind === 'turtle') return;
    drawEar(P, origin(P.g(headl, 'crit-ear crit-ear-l'), K.ep), kind, K);
    drawEar(P, origin(P.g(P.g(headl, null, MIRROR), 'crit-ear crit-ear-r'), K.ep), kind, K);
  };
  const drawBird = () => { P.o(origin(P.g(headl, 'crit-ear crit-ear-r'), K.ep), 'M53.5,26 C49.5,16 53.5,9 57.6,15.5 C58.5,7.5 65.5,7 64.2,16.2 C68.5,11.5 72.5,17.5 66.8,26Z', K.d); };
  if (kind !== 'dog') ears();
  P.o(headl, K.head || HEAD, K.m, 'crit-skull');
  drawMarks(P, headl, kind, K);
  if (K.rim) P.mk(headl, 'path', { d: K.head || HEAD, fill: 'none', stroke: INK, 'stroke-width': P.lw, 'stroke-linejoin': 'round' }, 'crit-rim');
  if (!mystery) drawFace(P, P.g(headl, 'crit-facef'), kind, K, mono);
  if (kind === 'dog') ears();
  const hatG = P.g(P.g(headl, null, `translate(${K.hat[0]} ${K.hat[1]}) rotate(${K.hat[2]}) scale(${K.hat[3] * HAT_SCALE})`), 'crit-hat');

  if (!isFace) {
    // both arms go in front of the head, so raised paws match; only a violin arm stays behind, to tuck the violin under the chin
    if (ins !== 'violin') hop.appendChild(farSide);
    frontG = P.g(hop, 'crit-front');
    nearArm = P.g(P.g(hop, 'crit-arm crit-arm-n'), 'crit-arml crit-arml-n');
    nearHeld = P.g(P.g(P.g(nearArm, null, 'translate(44.5 93.5)'), 'crit-held crit-held-n'), 'crit-heldl crit-heldl-n');
    P.o(nearArm, slotNear.armPath, slotNear.armFill);
    if (ins) {
      let usedFar = false;
      drawInstrument(P, ins, { prop: () => propG, front: () => frontG, near: () => nearHeld, far: () => { usedFar = true; return farHeld; } }, K);
      if (usedFar) P.o(farArm, E(44.5, 93.2, 4.9), K.arm === 'wing' ? K.d : K.m, 'crit-grip');
    }
    for (const g of [propG, frontG, farHeld.parentNode.parentNode, nearHeld.parentNode.parentNode]) if (!g.querySelector('path')) g.remove();
  }

  // effects and the mystery mark sit outside the bouncing group
  const fx = P.g(stage, 'crit-fx');
  if (mystery) {
    const q = P.g(P.g(fx, null, isFace ? 'translate(60 50)' : 'translate(60 49)'), 'crit-q');
    P.l(q, 'M-7.5,-8 C-7.5,-17.5 7.5,-17.5 7.5,-8.5 C7.5,-2.5 0,-3 0,3.5', 6, '#FFFFFF', 'crit-qm');
    P.n(q, E(0, 11.5, 3.5), '#FFFFFF', 'crit-qd');
    P.n(P.g(fx, null, isFace ? `translate(${K.fb[0] + K.fb[2] * 0.36} ${K.fb[1] - K.fb[2] * 0.3})` : 'translate(96 24)'), star(6), '#FFE08A', 'crit-qs');
  } else if (isFace) {
    const [cx, cy, s] = K.fb;
    drawFx(P, fx, [[cx - s * 0.4, cy - s * 0.33, s * 0.075], [cx + s * 0.41, cy - s * 0.2, s * 0.09], [cx + s * 0.36, cy + s * 0.36, s * 0.06]], []);
  } else {
    drawFx(P, fx, [[16, 31, 7.5], [103, 21, 9], [107, 58, 6.5], [12, 66, 5.5], [101, 91, 5.5]], [[103, 41, '#FF7E9D'], [111, 58, '#5BB8F0']]);
  }

  /* ----- API ----- */
  let hatId = null;
  const frame = () => {
    if (!isFace) return;
    // the face crop: a square on the head; it grows upwards to keep a hat in the picture
    let [cx, cy, s] = K.fb;
    if (hatId) {
      const top = Math.min(cy - s / 2, K.hat[1] - HAT_TOP[hatId] * K.hat[3] * HAT_SCALE - 3);
      const bottom = cy + s / 2;
      s = Math.max(s, bottom - top);
      cy = bottom - s / 2;
    }
    svg.setAttribute('viewBox', `0 0 ${s} ${s}`);
    stage.setAttribute('transform', `translate(${+(s / 2 - cx).toFixed(2)} ${+(s / 2 - cy).toFixed(2)})`);
  };
  // Mood changes. The pose (CSS variables) eases over by itself, but a loop that is cut off mid-swing would
  // snap back. So the leftover offset of each looping joint is handed to a short additive animation that
  // eases it away on top of the new mood's loop. Without additive animations the loop simply restarts.
  const canBlend = animated && typeof svg.animate === 'function' && typeof DOMMatrix === 'function';
  const loopParts = canBlend ? [...svg.querySelectorAll('.crit-hop, .crit-headl, .crit-taill, .crit-arml, .crit-heldl, .crit-bell')] : [];
  const matrixOf = (el) => { const t = getComputedStyle(el).transform; return new DOMMatrix(t === 'none' ? '' : t); };
  const isStill = (m) => Math.abs(m.a - 1) + Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.d - 1) < 0.004 && Math.abs(m.e) + Math.abs(m.f) < 0.08;
  svg.setMood = (m) => {
    const next = MOODS.includes(m) ? m : 'idle';
    if (svg.dataset.mood === next) return;
    let before = null;
    try {
      if (canBlend && svg.dataset.mood && svg.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) before = loopParts.map(matrixOf);
    } catch { before = null; }
    svg.dataset.mood = next;
    if (!before) return;
    loopParts.forEach((el, i) => {
      try {
        const left = matrixOf(el).inverse().multiply(before[i]); // what the old loop leaves behind, seen from the new one
        if (isStill(left)) return;
        const a = el.animate([{ transform: left.toString() }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.3, 0, 0.3, 1)', composite: 'add' });
        if (a.effect.composite !== 'add') a.cancel();
      } catch { /* no blending */ }
    });
  };
  svg.setHat = (id) => {
    hatId = HATS.includes(id) ? id : null;
    hatG.textContent = '';
    if (hatId) drawHat(P, hatG, hatId);
    frame();
  };
  let timer = 0;
  svg.react = (name) => {
    if (!REACTIONS.includes(name)) return;
    clearTimeout(timer);
    delete svg.dataset.react;
    void svg.getBoundingClientRect(); // restart-safe: let the old animation go before the new one starts
    svg.dataset.react = name;
    timer = setTimeout(() => { delete svg.dataset.react; }, REACT_MS[name] + 40);
  };
  svg.setMood(mood);
  svg.setHat(hat);
  return svg;
}
