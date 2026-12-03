import { createCritter } from './critters.js';
import { svg, INK } from './svg.js';
import { STICKER_LABEL } from '../lessons/rewards-store.js';

/**
 * Stickers: each exercise earns a sticker of its string animal doing that
 * skill. It gets better as the child improves:
 *   plain (line art) → colour → shiny (gold rim, gloss) → sparkly (holographic).
 */

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export const STRING_KINDS = ['bear', 'dog', 'cat', 'bird'];
/** Side of the animal's face picture inside the 100-unit sticker. */
const FACE = 74;
const BG = { bear: '#fde3cc', dog: '#dcebff', cat: '#fff3c2', bird: '#ffe0e6' };

/** The little skill badge on a sticker, by exercise check. */
export function stickerBadge(ex) {
  if (!ex) return '♪';
  if (ex.reading) return '👀';
  return ({ bowzones: '🚂', tone: '🛣️', steady: '🎻', vibrato: '〰️', double: '♫', harmonic: '✧' })[ex.check] ?? '♪';
}

let uid = 0;

/**
 * @param {'none'|'plain'|'colour'|'shiny'|'sparkly'} level
 * @param {{ kind?: string, badge?: string, size?: number, label?: string }} o
 */
export function stickerIcon(level, { kind = 'cat', badge = '♪', size = 48, label = '' } = {}) {
  const s = svg('svg', { viewBox: '0 0 100 100', width: size, height: size, class: `stk stk-${level}`, role: 'img', 'aria-label': label || STICKER_LABEL[level] });
  if (level === 'none') {
    svg('circle', { cx: 50, cy: 50, r: 44, fill: 'rgba(255,255,255,0.5)', stroke: '#b9ae9c', 'stroke-width': 3, 'stroke-dasharray': '7 6' }, s);
    svg('text', { x: 50, y: 60, 'text-anchor': 'middle', 'font-size': 28, fill: '#b9ae9c', 'font-weight': 700 }, s, badge);
    return s;
  }
  const id = `stk${++uid}`;
  const defs = svg('defs', {}, s);
  // die-cut white border with a soft shadow
  svg('circle', { cx: 51, cy: 53, r: 47, fill: 'rgba(43,33,64,0.25)' }, s);
  let rim = '#ffffff';
  if (level === 'shiny') rim = '#ffc23d';
  if (level === 'sparkly') {
    const g = svg('linearGradient', { id: `${id}r`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff595e'].forEach((c, i) => svg('stop', { offset: `${i * 20}%`, 'stop-color': c }, g));
    const bgG = svg('linearGradient', { id: `${id}b`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    ['#ffe3f1', '#fff6c8', '#dcfce4', '#dcecff', '#efe0ff'].forEach((c, i) => svg('stop', { offset: `${i * 25}%`, 'stop-color': c }, bgG));
    rim = `url(#${id}r)`;
  }
  svg('circle', { cx: 50, cy: 50, r: 46, fill: rim, stroke: INK, 'stroke-width': 2.5 }, s);
  const bg = level === 'plain' ? '#ffffff' : level === 'sparkly' ? `url(#${id}b)` : BG[kind] ?? '#fff3c2';
  svg('circle', { cx: 50, cy: 50, r: level === 'plain' || level === 'colour' ? 41 : 39, fill: bg, stroke: level === 'plain' || level === 'colour' ? 'none' : INK, 'stroke-width': 1.5 }, s);
  const clip = svg('clipPath', { id: `${id}c` }, defs);
  svg('circle', { cx: 50, cy: 50, r: 41 }, clip);
  const face = svg('g', { 'clip-path': `url(#${id}c)` }, s);
  const pic = createCritter(kind, { size: FACE, crop: 'face', mono: level === 'plain', animated: false, mood: level === 'sparkly' ? 'proud' : 'idle' });
  // nested in the sticker's own coordinates
  pic.style.width = '';
  pic.style.height = '';
  for (const [k, v] of Object.entries({ x: 50 - FACE / 2, y: 50 - FACE / 2, width: FACE, height: FACE })) pic.setAttribute(k, v);
  face.appendChild(pic);
  if (level === 'shiny' || level === 'sparkly') {
    svg('path', { d: 'M22,34 C26,20 40,12 54,12', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.8 }, s);
  }
  if (level === 'sparkly') {
    const sp = svg('g', { class: 'stk-sparks' }, s);
    for (const [x, y, r] of [[80, 18, 7], [16, 72, 5], [86, 66, 4]]) {
      svg('path', { d: `M${x},${y - r} L${x + r * 0.3},${y - r * 0.3} L${x + r},${y} L${x + r * 0.3},${y + r * 0.3} L${x},${y + r} L${x - r * 0.3},${y + r * 0.3} L${x - r},${y} L${x - r * 0.3},${y - r * 0.3} Z`, fill: '#fff', stroke: INK, 'stroke-width': 1 }, sp);
    }
  }
  // skill badge
  svg('circle', { cx: 80, cy: 80, r: 14, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }, s);
  svg('text', { x: 80, y: 86, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: INK }, s, badge);
  return s;
}

/**
 * The sticker book: one page per level, one row per lesson, one sticker
 * per exercise. Empty slots show where a sticker will go.
 * @param {{ levels: any[], stickerOf: (lesson, i) => { level, kind, badge }, startLevel?: number }} o
 */
export function showStickerBook(o) {
  const overlay = el('div', 'tr-overlay');
  const box = el('div', 'stk-book');
  overlay.appendChild(box);
  let total = 0;
  let got = 0;
  for (const lv of o.levels) for (const l of lv.lessons) l.exercises.forEach((_, i) => { total++; if (o.stickerOf(l, i).level !== 'none') got++; });
  const head = el('div', 'stk-book-head');
  head.append(el('div', 'stk-book-title', '📒 My Sticker Book'), el('div', 'stk-book-count', `${got} of ${total} stickers`));
  const close = el('button', 'ls-btn', 'Close');
  close.addEventListener('click', () => overlay.remove());
  head.appendChild(close);
  box.appendChild(head);
  const legend = el('div', 'stk-legend');
  for (const lvl of ['plain', 'colour', 'shiny', 'sparkly']) {
    const c = el('span');
    c.append(stickerIcon(lvl, { kind: 'cat', size: 30 }), el('span', null, `${STICKER_LABEL[lvl]}${lvl === 'plain' ? ' (1★)' : lvl === 'colour' ? ' (2★)' : lvl === 'shiny' ? ' (3★)' : ' (3★ + golden notes)'}`));
    legend.appendChild(c);
  }
  box.appendChild(legend);
  const tabs = el('div', 'stk-tabs');
  const page = el('div', 'stk-page');
  box.append(tabs, page);
  const show = (li) => {
    [...tabs.children].forEach((t, i) => t.classList.toggle('active', i === li));
    page.innerHTML = '';
    for (const lesson of o.levels[li].lessons) {
      const row = el('div', 'stk-row');
      row.appendChild(el('div', 'stk-row-t', lesson.title));
      const sts = el('div', 'stk-row-s');
      lesson.exercises.forEach((ex, i) => {
        const st = o.stickerOf(lesson, i);
        const wrap = el('div', 'stk-slot');
        wrap.title = `${ex.title}: ${STICKER_LABEL[st.level]}`;
        wrap.appendChild(stickerIcon(st.level, { kind: st.kind, badge: st.badge, size: 52 }));
        sts.appendChild(wrap);
      });
      row.appendChild(sts);
      page.appendChild(row);
    }
  };
  o.levels.forEach((lv, i) => {
    const t = el('button', 'stk-tab', `${i + 1}. ${lv.title}`);
    t.addEventListener('click', () => show(i));
    tabs.appendChild(t);
  });
  show(o.startLevel ?? 0);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}
