import {
  TREASURES, ownedTreasures, equipped, equip, openChest, jarCount, GEM_LABEL,
  ownedCards, giveCard, pickRiddle, recordRiddle,
} from '../lessons/rewards-store.js';
import { MUSIC_CARDS, CARD_CATS, cardAnswer } from '../lessons/music-cards.js';
import { balloonPath, drawHat, chime } from './play-fx.js';

/** Gem icons, the treasure chest and the "My treasures" shelf. */

const NS = 'http://www.w3.org/2000/svg';
const INK = '#2B2140';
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

const GEM_COLORS = {
  none: ['#e2dace', '#cfc6b8'],
  bronze: ['#e09a5c', '#b8692f'],
  silver: ['#e6ebf2', '#a9b3c2'],
  gold: ['#ffd85a', '#e0a400'],
  diamond: ['#b9f2ff', '#5cc8f0'],
};

/** A small gem icon (bronze / silver / gold / diamond, or an empty socket). */
export function gemIcon(gem, size = 22) {
  const [light, dark] = GEM_COLORS[gem] ?? GEM_COLORS.none;
  const s = svg('svg', { viewBox: '0 0 40 40', width: size, height: size, class: `gem gem-${gem}`, role: 'img', 'aria-label': GEM_LABEL[gem] });
  if (gem === 'none') {
    svg('path', { d: 'M10,8 L30,8 L37,17 L20,36 L3,17 Z', fill: 'none', stroke: dark, 'stroke-width': 2.5, 'stroke-dasharray': '3 3', 'stroke-linejoin': 'round' }, s);
    return s;
  }
  svg('path', { d: 'M10,8 L30,8 L37,17 L20,36 L3,17 Z', fill: dark, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, s);
  svg('path', { d: 'M10,8 L30,8 L37,17 L3,17 Z', fill: light }, s);
  svg('path', { d: 'M13,17 L20,36 L27,17 Z', fill: light, opacity: 0.6 }, s);
  svg('path', { d: 'M10,8 L30,8 L37,17 L20,36 L3,17 Z M3,17 L37,17 M13,17 L17,8 M27,17 L23,8 M13,17 L20,36 L27,17', fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, s);
  if (gem === 'diamond') {
    svg('path', { d: 'M34,2 l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 l4,-1.5 Z', fill: '#fff', stroke: INK, 'stroke-width': 1 }, s);
  }
  return s;
}

/** Picture of a treasure item. */
export function treasureIcon(t, size = 56) {
  const s = svg('svg', { viewBox: '0 0 100 100', width: size, height: size, class: 'tr-icon' });
  if (!t) {
    svg('circle', { cx: 50, cy: 50, r: 34, fill: '#e2dace', stroke: '#c8bfb0', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, s);
    svg('text', { x: 50, y: 62, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: '#a99f90' }, s, '?');
    return s;
  }
  if (t.kind === 'balloon') {
    const g = svg('g', { transform: 'translate(10 0) scale(0.8)' }, s);
    svg('path', { d: balloonPath(t.shape), fill: t.color, stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
    svg('path', { d: 'M50,92 Q46,104 52,112 Q56,120 50,124', fill: 'none', stroke: INK, 'stroke-width': 2 }, g);
  } else if (t.kind === 'ribbon') {
    const stops = {
      'ribbon-rainbow': ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'],
      'ribbon-candy': ['#ff6a8e', '#ffd1dc', '#ff6a8e', '#ffd1dc', '#ff6a8e'],
      'ribbon-ocean': ['#1982c4', '#2ec4b6', '#5cc8f0', '#2ec4b6', '#1982c4'],
    }[t.id];
    const id = `rg${Math.random().toString(36).slice(2, 7)}`;
    const grad = svg('linearGradient', { id }, svg('defs', {}, s));
    stops.forEach((c, i) => svg('stop', { offset: `${(i / (stops.length - 1)) * 100}%`, 'stop-color': c }, grad));
    svg('path', { d: 'M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40', fill: 'none', stroke: INK, 'stroke-width': 18, 'stroke-linecap': 'round' }, s);
    svg('path', { d: 'M8,60 C25,30 40,30 50,50 C60,70 75,70 92,40', fill: 'none', stroke: `url(#${id})`, 'stroke-width': 12, 'stroke-linecap': 'round' }, s);
  } else {
    const g = svg('g', { transform: 'translate(0 22)' }, s);
    drawHat(g, t.id);
  }
  return s;
}

/** Read text aloud (for children who can't read yet). */
export function speak(text) {
  try {
    const sy = window.speechSynthesis;
    if (!sy) return false;
    sy.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/⊓/g, 'down-bow sign').replace(/♯/g, 'sharp').replace(/♭/g, 'flat'));
    u.rate = 0.92;
    u.pitch = 1.1;
    sy.speak(u);
    return true;
  } catch {
    return false;
  }
}
const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** A Music Card (big, readable, with "Read to me"). */
export function cardView(card, { isNew = false } = {}) {
  const cat = CARD_CATS[card.cat];
  const c = el('div', `mc-card${isNew ? ' new' : ''}`);
  c.style.setProperty('--mc', cat.color);
  const band = el('div', 'mc-band');
  band.append(el('span', null, cat.name), el('span', 'mc-num', `#${MUSIC_CARDS.indexOf(card) + 1}`));
  c.append(band, el('div', 'mc-title', card.title), el('p', 'mc-text', card.text));
  if (canSpeak()) {
    const r = el('button', 'ls-btn mc-read', '🔊 Read to me');
    r.addEventListener('click', () => speak(`${card.title}. ${card.text}`));
    c.appendChild(r);
  }
  return c;
}

/** Open a card on its own, e.g. from the album. */
export function showCard(card) {
  const overlay = el('div', 'tr-overlay');
  const box = el('div', 'tr-box mc-box');
  box.appendChild(cardView(card));
  const ok = el('button', 'ls-btn primary', 'Close');
  ok.addEventListener('click', () => { window.speechSynthesis?.cancel(); overlay.remove(); });
  const btns = el('div', 'tr-btns');
  btns.appendChild(ok);
  box.appendChild(btns);
  overlay.appendChild(box);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) ok.click(); });
  document.body.appendChild(overlay);
}

/**
 * A treasure chest. First a riddle reviews something already learned
 * (right: +3 golden notes; a miss gets a warm "good try" and the answer,
 * and the chest opens anyway). Then the child taps the chest: a treasure
 * plus a new Music Card. Resolves when closed.
 * @param {{ title: string, golden?: number, synth?: any, onEquip?: () => void }} o
 */
export function showChest(o) {
  return new Promise((resolve) => {
    const overlay = el('div', 'tr-overlay');
    const box = el('div', 'tr-box');
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    const close = () => { window.speechSynthesis?.cancel(); overlay.remove(); resolve(); };

    // 1. Treasure riddle
    const riddle = pickRiddle();
    const answer = cardAnswer(riddle);
    box.append(el('div', 'tr-title', o.title), el('div', 'tr-sub', 'Answer the treasure riddle to open the chest!'));
    const q = el('div', 'tr-riddle');
    const qText = el('div', 'tr-q', riddle.q);
    q.appendChild(qText);
    if (canSpeak()) {
      const r = el('button', 'tr-say', '🔊');
      r.title = 'Read it to me';
      r.addEventListener('click', () => speak(`${riddle.q} ${riddle.options.join('? ')}?`));
      q.appendChild(r);
    }
    const opts = el('div', 'tr-opts');
    for (const opt of shuffle(riddle.options)) {
      const b = el('button', 'tr-opt', opt);
      b.addEventListener('click', () => {
        const right = opt === answer;
        recordRiddle(riddle.id, right);
        for (const x of opts.children) {
          x.disabled = true;
          if (x.textContent === answer) x.classList.add('right');
        }
        if (!right) b.classList.add('tried');
        const fb = el('div', `tr-fb ${right ? 'right' : ''}`, right
          ? 'Yes! ✨ +3 golden notes for remembering!'
          : `Good try! The answer is: ${answer}.`);
        q.appendChild(fb);
        if (right) chime(o.synth, [96, 100, 103], { vol: 0.12 });
        speak(right ? 'Yes! Well remembered!' : `Good try! The answer is ${answer}.`);
        setTimeout(() => showTheChest(), right ? 1100 : 2200);
      });
      opts.appendChild(b);
    }
    q.appendChild(opts);
    box.appendChild(q);

    // 2. The chest
    function showTheChest() {
      box.innerHTML = '';
      box.append(el('div', 'tr-title', o.title), el('div', 'tr-sub', 'Tap the chest to open it!'));
      const chest = el('button', 'tr-chest');
      chest.setAttribute('aria-label', 'Open the treasure chest');
      const s = svg('svg', { viewBox: '0 0 120 100' });
      const glow = svg('circle', { cx: 60, cy: 50, r: 46, class: 'tr-glow' }, s);
      glow.setAttribute('fill', '#ffe58a');
      svg('rect', { x: 18, y: 46, width: 84, height: 44, rx: 6, fill: '#c98b5a', stroke: INK, 'stroke-width': 3.5 }, s);
      svg('rect', { x: 18, y: 60, width: 84, height: 8, fill: '#ffc23d', stroke: INK, 'stroke-width': 2.5 }, s);
      const lid = svg('g', { class: 'tr-lid' }, s);
      svg('path', { d: 'M18,48 L18,34 C18,18 102,18 102,34 L102,48 Z', fill: '#d99a68', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, lid);
      svg('rect', { x: 54, y: 40, width: 12, height: 14, rx: 2, fill: '#ffc23d', stroke: INK, 'stroke-width': 2.5 }, s);
      chest.appendChild(s);
      box.appendChild(chest);
      const reveal = el('div', 'tr-reveal hidden');
      box.appendChild(reveal);
      const btns = el('div', 'tr-btns');
      box.appendChild(btns);

      let opened = false;
      chest.addEventListener('click', () => {
        if (opened) return;
        opened = true;
        chest.classList.add('open');
        chime(o.synth, [84, 88, 91, 96, 100, 103], { gap: 0.06, vol: 0.12 });
        const res = openChest(o.golden ?? 0);
        const card = giveCard();
        setTimeout(() => {
          reveal.classList.remove('hidden');
          chest.classList.add('small');
          const row = el('div', 'tr-reveal-row');
          if (res.item) {
            const t = res.item;
            const it = el('div', 'tr-got');
            it.append(treasureIcon(t, 72), el('div', 'tr-name', t.name), el('div', 'tr-kind', t.rare ? '✨ Rare treasure!' : `A new ${t.kind}!`));
            row.appendChild(it);
          } else {
            const it = el('div', 'tr-got');
            it.append(el('div', 'tr-name', `+${res.bonus} golden notes!`), el('div', 'tr-kind', 'You have every treasure!'));
            row.appendChild(it);
          }
          reveal.appendChild(row);
          if (card) {
            reveal.append(el('div', 'tr-kind', '📖 And a new Music Card!'), cardView(card, { isNew: true }));
          }
          if (res.item && equipped(res.item.kind)?.id !== res.item.id) {
            const wear = el('button', 'ls-btn primary', `Use the ${res.item.kind}!`);
            wear.addEventListener('click', () => { equip(res.item.id); o.onEquip?.(); close(); });
            btns.appendChild(wear);
          }
          const ok = el('button', 'ls-btn', 'Yay!');
          ok.addEventListener('click', () => { o.onEquip?.(); close(); });
          btns.appendChild(ok);
        }, 550);
      });
    }
  });
}

/** The "My treasures" shelf for the lesson browser. */
export function treasureShelf(gemCounts, onChange) {
  const box = el('section', 'tr-shelf');
  const head = el('div', 'tr-shelf-head');
  const jar = el('div', 'tr-shelf-jar');
  jar.append(el('span', 'tr-shelf-jar-n', String(jarCount())), el('span', null, 'golden notes in the jar'));
  const gems = el('div', 'tr-shelf-gems');
  for (const g of ['diamond', 'gold', 'silver', 'bronze']) {
    const c = el('span', 'tr-shelf-gem');
    c.append(gemIcon(g, 26), el('b', null, String(gemCounts[g] || 0)));
    c.title = GEM_LABEL[g];
    gems.appendChild(c);
  }
  head.append(el('div', 'ls-eyebrow', 'My treasures'), jar, gems);
  box.appendChild(head);

  const grid = el('div', 'tr-grid');
  const owned = ownedTreasures();
  for (const t of owned) {
    const on = equipped(t.kind)?.id === t.id;
    const b = el('button', `tr-item${on ? ' on' : ''}`);
    b.title = on ? `${t.name} (tap to take off)` : `${t.name} (tap to use)`;
    b.append(treasureIcon(t, 48), el('span', null, t.name));
    b.addEventListener('click', () => { equip(t.id); onChange?.(); });
    grid.appendChild(b);
  }
  const left = TREASURES.length - owned.length;
  for (let i = 0; i < Math.min(left, 4); i++) {
    const b = el('div', 'tr-item locked');
    b.append(treasureIcon(null, 48), el('span', null, '???'));
    grid.appendChild(b);
  }
  box.appendChild(grid);

  // Music Card album
  const cards = ownedCards();
  const ah = el('div', 'tr-album-head');
  ah.append(el('div', 'ls-eyebrow', `Music Cards · ${cards.length} of ${MUSIC_CARDS.length}`));
  box.appendChild(ah);
  const album = el('div', 'mc-album');
  for (const c of MUSIC_CARDS) {
    const have = cards.includes(c);
    const b = el(have ? 'button' : 'div', `mc-mini${have ? '' : ' locked'}`);
    if (have) {
      b.style.setProperty('--mc', CARD_CATS[c.cat].color);
      b.append(el('span', 'mc-mini-cat', CARD_CATS[c.cat].name), el('span', 'mc-mini-t', c.title));
      b.addEventListener('click', () => showCard(c));
    } else b.append(el('span', 'mc-mini-t', '?'));
    album.appendChild(b);
  }
  box.appendChild(album);
  box.appendChild(el('p', 'tr-hint', owned.length
    ? 'Tap a treasure to use it, or a card to read it again. Win chests by finishing a lesson, today’s practice, or filling your Golden Note jar. Every chest has a riddle and a new Music Card!'
    : 'Win a treasure chest by finishing a lesson, today’s practice, or filling your Golden Note jar. Every chest has a riddle and a new Music Card to collect!'));
  return box;
}
