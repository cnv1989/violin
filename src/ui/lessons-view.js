import { LEVELS, ALL_LESSONS } from '../lessons/curriculum.js';
import { parseNotes, assignFingering, noteLabel, VIOLIN_STRINGS } from '../lessons/notation.js';
import {
  getExercise, recordRun, lessonStars, isLessonComplete, isLessonUnlocked, nextLesson,
  levelProgress, overallProgress, getLessonSettings, saveLessonSettings, resetLessonProgress,
  recordPractice, practiceStats, todayPlan, markPlanProgress,
} from '../lessons/lesson-store.js';
import { StaffView } from './staff.js';
import { BowCoach } from './bow-coach.js';
import { BowZones, judgeStroke, strokeAdvice, ZONE_NAMES } from './bow-zones.js';
import { ToneAnalyzer, toneAdvice } from '../audio/tone-analyzer.js';
import { SongSynth } from '../audio/song-synth.js';
import { midiToFrequency, getNoteInfo } from '../audio/note-utils.js';
import { PlayFx } from './play-fx.js';
import { showChest, treasureShelf } from './rewards-ui.js';
import { stickerIcon, stickerBadge, showStickerBook, STRING_KINDS } from './stickers.js';
import { playBand, playAlong, welcomeCard, MUSICIANS } from './orchestra.js';
import { createCritter } from './critters.js';
import {
  jarCount, addGolden, bestGolden, recordGolden, stickerFor, STICKER_LABEL, STICKER_RANK, HOLO_GOLDEN, claimChest,
  resetRewards, takeNewFriends, friendsJoined, equipped,
} from '../lessons/rewards-store.js';
import { TakeRecorder, saveTake, getTake } from '../lessons/recordings.js';

/**
 * Lessons tab: a graded violin course (Beginner → Master).
 * Browser: levels and lesson cards with stars and locks.
 * Player: one lesson at a time; each exercise is practised with live pitch
 * detection, either "wait for me" (hold each note in tune) or in tempo
 * with a metronome. Results give 0–3 stars and unlock the next lesson.
 */

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

const TIER_MSG = {
  golden: 'Golden note! In tune, clean and even.',
  great: 'Great! Nice and in tune.',
  good: 'Good! Now make it shine: centre the pitch, smooth bow.',
  late: 'Almost: hold it in tune for longer.',
  miss: 'Missed. Keep going!',
};
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

const ORD = ['open', '1st', '2nd', '3rd', '4th'];
const POS_NAME = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} position`;
const STAR_THRESHOLDS = [0.6, 0.8, 0.95];

function starsFor(acc) {
  return STAR_THRESHOLDS.filter(t => acc >= t - 1e-9).length;
}

function starText(n, max = 3) {
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, max - n));
}

function label(note) {
  if (note.rest) return 'Rest';
  return note.midis.map(m => noteLabel(m, note.flat)).join(' + ');
}

function describe(note, check) {
  if (note.rest) return 'Rest';
  const s = VIOLIN_STRINGS[note.string].name;
  if (check === 'harmonic' && note.offset === 12) return `Harmonic on the ${s} string: touch lightly at the midpoint`;
  if (note.finger === 0) return `Open ${s} string`;
  return `${s} string · ${ORD[note.finger]} finger · ${POS_NAME(note.position)}`;
}

// ───────────────────────── Fingerboard diagram ─────────────────────────

const FB_W = 150;
const FB_TOP = 36;
const FB_LEN = 330;
const FB_BOTTOM = 300;
const stringX = (s) => 30 + s * 30;
const semiY = (s) => FB_TOP + FB_LEN * (1 - Math.pow(2, -s / 12));

class MiniFingerboard {
  constructor(parent) {
    const ns = 'http://www.w3.org/2000/svg';
    this.ns = ns;
    this.svg = document.createElementNS(ns, 'svg');
    this.svg.setAttribute('viewBox', `0 0 ${FB_W} ${FB_BOTTOM + 4}`);
    this.svg.classList.add('ls-fb');
    const board = this._add('path', { d: `M18 ${FB_TOP} L132 ${FB_TOP} L138 ${FB_BOTTOM} L12 ${FB_BOTTOM} Z`, class: 'ls-fb-board' });
    void board;
    // Position guide lines (1st, 3rd, 5th, 7th)
    for (const [semi, name] of [[2, 'I'], [5, 'III'], [8, 'V'], [12, 'VII']]) {
      const y = semiY(semi);
      this._add('line', { x1: 16, x2: 134, y1: y, y2: y, class: 'ls-fb-pos' });
      const t = this._add('text', { x: 4, y: y + 3, class: 'ls-fb-posname' });
      t.textContent = name;
    }
    this._add('line', { x1: 16, x2: 134, y1: FB_TOP, y2: FB_TOP, class: 'ls-fb-nut' });
    VIOLIN_STRINGS.forEach((str, i) => {
      this._add('line', { x1: stringX(i), x2: stringX(i), y1: FB_TOP, y2: FB_BOTTOM, class: 'ls-fb-string', 'stroke-width': 2.4 - i * 0.45 });
      const t = this._add('text', { x: stringX(i), y: 12, class: 'ls-fb-strname' });
      t.textContent = str.name;
    });
    this.targetG = this._add('g', {});
    this.ghost = this._add('circle', { r: 7, class: 'ls-fb-ghost', cx: -50, cy: -50 });
    parent.appendChild(this.svg);
  }

  _add(tag, attrs) {
    const n = document.createElementNS(this.ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    this.svg.appendChild(n);
    return n;
  }

  _dotY(offset) {
    return offset === 0 ? FB_TOP - 11 : (semiY(offset - 1) + semiY(offset)) / 2;
  }

  setTarget(note, check) {
    this.targetG.innerHTML = '';
    this._target = note && !note.rest ? note : null;
    if (!this._target) return;
    const x = stringX(note.string);
    const harmonic = check === 'harmonic' && note.offset === 12;
    const y = harmonic ? semiY(12) : this._dotY(note.offset);
    const c = document.createElementNS(this.ns, 'circle');
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.setAttribute('r', 10);
    c.setAttribute('class', note.finger === 0 ? 'ls-fb-target open' : harmonic ? 'ls-fb-target harmonic' : 'ls-fb-target');
    const t = document.createElementNS(this.ns, 'text');
    t.setAttribute('x', x);
    t.setAttribute('y', y + 4);
    t.setAttribute('class', 'ls-fb-finger');
    t.textContent = harmonic ? '◦' : String(note.finger);
    this.targetG.append(c, t);
    // Second note of a double stop
    if (note.midis.length > 1) {
      const hi = Math.max(...note.midis);
      for (let s = note.string + 1; s < 4; s++) {
        const off = hi - VIOLIN_STRINGS[s].midi;
        if (off >= 0 && off <= 24) {
          const c2 = c.cloneNode();
          c2.setAttribute('cx', stringX(s));
          c2.setAttribute('cy', this._dotY(off));
          c2.setAttribute('class', off === 0 ? 'ls-fb-target open' : 'ls-fb-target');
          this.targetG.appendChild(c2);
          break;
        }
      }
    }
  }

  /** Show where the detected pitch lands on the target's string. */
  setDetected(freq, inTune) {
    const n = this._target;
    if (!n || !freq) { this.ghost.setAttribute('cx', -50); return; }
    const off = 12 * Math.log2(freq / midiToFrequency(VIOLIN_STRINGS[n.string].midi));
    if (off < -0.6 || off > 25) { this.ghost.setAttribute('cx', -50); return; }
    const y = off <= 0.5 ? FB_TOP - 11 : FB_TOP + FB_LEN * (1 - Math.pow(2, -(off - 0.5) / 12));
    this.ghost.setAttribute('cx', stringX(n.string));
    this.ghost.setAttribute('cy', y);
    this.ghost.setAttribute('class', inTune ? 'ls-fb-ghost good' : 'ls-fb-ghost');
  }
}

// ───────────────────────────── Main view ─────────────────────────────

export class LessonsView {
  /**
   * @param {HTMLElement} container
   * @param {{ getCtx: () => AudioContext|null, getLatencyMs?: () => number }} deps
   */
  constructor(container, deps) {
    this.container = container;
    this.deps = deps;
    this.settings = getLessonSettings();
    this.onPlayingChange = null; // (playing: boolean) => void

    this.root = el('div', 'ls-root');
    this.browserEl = el('div', 'ls-browser');
    this.playerEl = el('div', 'ls-player hidden');
    this.coachEl = el('div', 'ls-coachview hidden');
    this.root.append(this.browserEl, this.playerEl, this.coachEl);
    this.tone = new ToneAnalyzer();
    this._practiceMs = 0;
    this._lastFrame = performance.now();
    container.appendChild(this.root);

    this._run = null;      // active practice run
    this._synth = null;
    this._drone = null;
    this._demoUntil = 0;
    this._assist = {};        // per-exercise helper / challenge for this session
    this._sessionGolden = 0;  // golden notes since the app opened (better chest odds)
    this.recorder = new TakeRecorder();
    this._renderBrowser();
  }

  /** True while an exercise is being practised (pitch detection needed every frame). */
  get active() {
    return !!this._run && this._run.state !== 'done';
  }

  /** True while the free-practice Bow Coach is open. */
  get coaching() {
    return !this.coachEl.classList.contains('hidden');
  }

  get listening() {
    return !this.playerEl.classList.contains('hidden') || !this.coachEl.classList.contains('hidden');
  }

  // ───────────── Browser ─────────────

  _renderBrowser() {
    const b = this.browserEl;
    b.innerHTML = '';

    const top = el('div', 'ls-top');
    const titleBox = el('div', 'ls-top-title');
    titleBox.append(el('div', 'ls-eyebrow', 'Violin Lessons'), el('h2', 'ls-h2', 'From open strings to mastery'));
    const ov = overallProgress();
    const stats = el('div', 'ls-stats');
    stats.append(
      this._stat(`${ov.done}/${ov.total}`, 'lessons'),
      this._stat(`${ov.stars}/${ov.maxStars}`, 'stars'),
    );
    const actions = el('div', 'ls-top-actions');
    const next = nextLesson();
    const cont = el('button', 'ls-btn primary', ov.done === 0 ? 'Start first lesson' : 'Continue');
    cont.disabled = !next;
    cont.addEventListener('click', () => next && this.openLesson(next.lesson.id));
    const unlock = el('label', 'ls-check');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = this.settings.unlockAll;
    cb.addEventListener('change', () => {
      this.settings.unlockAll = cb.checked;
      saveLessonSettings(this.settings);
      this._renderBrowser();
    });
    unlock.append(cb, document.createTextNode(' Unlock all lessons'));
    actions.append(cont, unlock);
    top.append(titleBox, stats, actions);
    b.appendChild(top);
    b.appendChild(this._renderToday());
    b.appendChild(treasureShelf({
      stickerCounts: this._stickerCounts(),
      onOpenBook: () => showStickerBook({ levels: LEVELS, stickerOf: (l, i) => this._stickerOf(l, i), startLevel: Math.max(0, LEVELS.indexOf(nextLesson()?.level)) }),
      onPlayBand: (joined) => playBand(this._getSynth(), joined, this.settings.volume),
      onChange: () => this._renderBrowser(),
    }));

    LEVELS.forEach((level, li) => {
      const sec = el('section', 'ls-level');
      const head = el('div', 'ls-level-head');
      const lp = levelProgress(level);
      const h = el('div', 'ls-level-title');
      h.append(el('span', 'ls-level-num', `Level ${li + 1}`), el('span', 'ls-level-name', level.title));
      const sub = el('div', 'ls-level-sub', `${level.subtitle} · intonation target ±${level.tolerance}¢`);
      const bar = el('div', 'ls-bar');
      const fill = el('div', 'ls-bar-fill');
      fill.style.width = `${(lp.done / lp.total) * 100}%`;
      bar.appendChild(fill);
      const count = el('div', 'ls-level-count', `${lp.done}/${lp.total}`);
      head.append(h, sub, bar, count);
      sec.appendChild(head);

      const grid = el('div', 'ls-grid');
      level.lessons.forEach((lesson) => {
        const idx = ALL_LESSONS.findIndex(x => x.lesson.id === lesson.id);
        const unlocked = isLessonUnlocked(lesson.id);
        const done = isLessonComplete(lesson);
        const card = el('button', `ls-card${done ? ' done' : ''}${unlocked ? '' : ' locked'}${next?.lesson.id === lesson.id ? ' current' : ''}`);
        card.disabled = !unlocked;
        const st = lessonStars(lesson);
        const cardTop = el('div', 'ls-card-top');
        cardTop.append(el('span', 'ls-card-num', String(idx + 1)), el('span', 'ls-card-stars', unlocked ? starText(Math.round((st.got / st.max) * 3)) : '🔒'));
        card.append(
          cardTop,
          el('div', 'ls-card-title', lesson.title),
          el('div', 'ls-card-sum', lesson.summary),
          el('div', 'ls-card-meta', `${lesson.exercises.length} exercises · ${st.got}/${st.max} ★`),
        );
        card.addEventListener('click', () => this.openLesson(lesson.id));
        grid.appendChild(card);
      });
      sec.appendChild(grid);
      b.appendChild(sec);
    });

    const foot = el('div', 'ls-foot');
    const reset = el('button', 'ls-btn ghost', 'Reset lesson progress');
    reset.addEventListener('click', () => {
      if (confirm('Erase all lesson stars, stickers, band friends, treasures and progress?')) {
        resetLessonProgress();
        resetRewards();
        this._renderBrowser();
      }
    });
    foot.append(el('p', 'ls-foot-text', 'Tip: tune your violin in the Workstation tab before each session. Pitch detection works best in a quiet room with the microphone close to the violin.'), reset);
    b.appendChild(foot);
  }

  /** Sticker for an exercise: level from stars and golden notes, animal from its main string. */
  _stickerOf(lesson, i) {
    this._kindCache ??= new Map();
    const k = `${lesson.id}#${i}`;
    let kind = this._kindCache.get(k);
    const ex = lesson.exercises[i];
    if (!kind) {
      kind = 'cat';
      try {
        const notes = assignFingering(parseNotes(ex.notes, ex.beats ?? 1), ex).filter(n => !n.rest);
        const count = [0, 0, 0, 0];
        for (const n of notes) if (n.string >= 0 && n.string <= 3) count[n.string]++;
        kind = STRING_KINDS[count.indexOf(Math.max(...count))];
      } catch { /* keep the cat */ }
      this._kindCache.set(k, kind);
    }
    return { level: stickerFor(getExercise(lesson.id, i).stars, bestGolden(lesson.id, i)), kind, badge: stickerBadge(ex) };
  }

  _stickerCounts() {
    const counts = {};
    for (const { lesson } of ALL_LESSONS) {
      lesson.exercises.forEach((_, i) => {
        const g = stickerFor(getExercise(lesson.id, i).stars, bestGolden(lesson.id, i));
        counts[g] = (counts[g] || 0) + 1;
      });
    }
    return counts;
  }

  _stat(value, name) {
    const s = el('div', 'ls-stat');
    s.append(el('div', 'ls-stat-v', value), el('div', 'ls-stat-n', name));
    return s;
  }

  // ───────────── Today's practice + Bow Coach view ─────────────

  _renderToday() {
    const box = el('section', 'ls-today');
    const ps = practiceStats();
    const left = el('div', 'ls-today-left');
    left.append(el('div', 'ls-eyebrow', 'Today’s practice'));
    const goal = el('div', 'ls-goal');
    const pct = Math.min(1, ps.todayMin / ps.goalMin);
    goal.style.setProperty('--pct', `${pct * 360}deg`);
    goal.append(el('span', 'ls-goal-v', `${Math.floor(ps.todayMin)}`), el('span', 'ls-goal-n', `of ${ps.goalMin} min`));
    const streak = el('div', 'ls-streak', ps.streak > 0 ? `🔥 ${ps.streak}-day streak` : 'Start a streak today!');
    const coachBtn = el('button', 'ls-btn', '🎻 Bow Coach');
    coachBtn.addEventListener('click', () => this.openCoach());
    left.append(goal, streak, coachBtn);

    const list = el('ol', 'ls-plan');
    const kindLabel = { warmup: 'Warm-up · bow', review: 'Review', new: 'New' };
    for (const it of todayPlan()) {
      const entry = ALL_LESSONS.find(x => x.lesson.id === it.lessonId);
      if (!entry) continue;
      const ex = entry.lesson.exercises[it.ex];
      const li = el('li', `ls-plan-item${it.done ? ' done' : ''}`);
      const btn = el('button', 'ls-plan-btn');
      btn.append(
        el('span', 'ls-plan-check', it.done ? '✓' : ''),
        el('span', 'ls-plan-kind', kindLabel[it.kind]),
        el('span', 'ls-plan-title', `${entry.lesson.title}: ${ex?.title ?? ''}`),
      );
      btn.addEventListener('click', () => this.openLesson(it.lessonId, it.ex));
      li.appendChild(btn);
      list.appendChild(li);
    }
    const right = el('div', 'ls-today-right');
    right.append(el('div', 'ls-today-hint', 'A good session: warm up your bow, review something you know, then learn something new.'), list);
    box.append(left, right);
    return box;
  }

  openCoach() {
    this.browserEl.classList.add('hidden');
    this.playerEl.classList.add('hidden');
    this.coachEl.classList.remove('hidden');
    this.coachEl.innerHTML = '';
    const head = el('div', 'ls-phead');
    const back = el('button', 'ls-btn ghost', '‹ Back');
    back.addEventListener('click', () => this.closeCoach());
    const titles = el('div', 'ls-ptitles');
    titles.append(
      el('div', 'ls-eyebrow', 'Free practice'),
      el('h2', 'ls-h2', 'Bow Coach'),
      el('p', 'ls-psum', 'Play long notes on any string. The coach listens to your tone and shows which lane of the bow highway your sound comes from: bridge, sweet spot or fingerboard. It also checks for scratchy or airy sounds and an even bow.'),
    );
    head.append(back, titles);
    const tips = el('details', 'ls-tips');
    tips.open = true;
    tips.appendChild(el('summary', null, 'How to get a beautiful tone'));
    const ul = el('ul');
    for (const t of [
      'Contact point: keep the bow in the middle lane, halfway between bridge and fingerboard.',
      'Weight: let your arm’s weight sink into the string through the index finger. Don’t squeeze.',
      'Speed: the more bow speed, the further from the bridge; the more weight, the closer to it.',
      'Straight bow: the bow should stay parallel to the bridge. Watch it in a mirror!',
      'Calibrate first: play your best sound, then near the fingerboard, then near the bridge.',
    ]) ul.appendChild(el('li', null, t));
    tips.appendChild(ul);
    const stage = el('div', 'ls-coach-stage');
    this.bigCoach = new BowCoach(stage, this.tone);
    this.coachEl.append(head, tips, stage);
    this.tone.reset();
    this.onPlayingChange?.(true);
    window.scrollTo({ top: 0 });
  }

  closeCoach() {
    this._flushPractice();
    this.coachEl.classList.add('hidden');
    this.browserEl.classList.remove('hidden');
    this.onPlayingChange?.(false);
    this._renderBrowser();
  }

  _flushPractice() {
    if (this._practiceMs > 0) recordPractice(this._practiceMs);
    this._practiceMs = 0;
  }

  _confetti() {
    const layer = el('div', 'ls-confetti');
    const colors = ['#c46a2a', '#3f7cc4', '#b08a1e', '#c24848', '#228b22', '#9b7fcf'];
    for (let i = 0; i < 80; i++) {
      const c = el('i');
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = `${Math.random() * 0.6}s`;
      c.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
      c.style.setProperty('--drift', `${(Math.random() - 0.5) * 200}px`);
      layer.appendChild(c);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3600);
  }

  // ───────────── Lesson player ─────────────

  openLesson(lessonId, exIndex = null) {
    const entry = ALL_LESSONS.find(x => x.lesson.id === lessonId);
    if (!entry) return;
    this._stopRun();
    this.level = entry.level;
    this.lesson = entry.lesson;
    this.lessonIndex = ALL_LESSONS.indexOf(entry);
    if (exIndex == null) {
      exIndex = entry.lesson.exercises.findIndex((_, i) => getExercise(lessonId, i).stars < 1);
      if (exIndex < 0) exIndex = 0;
    }
    this.browserEl.classList.add('hidden');
    this.coachEl.classList.add('hidden');
    this.playerEl.classList.remove('hidden');
    this._buildPlayer();
    this.selectExercise(exIndex);
    window.scrollTo({ top: 0 });
  }

  closeLesson() {
    this._stopAudio();
    this._flushPractice();
    this._stopRun();
    this._stopDrone();
    this._synth?.stopAll();
    this.playerEl.classList.add('hidden');
    this.browserEl.classList.remove('hidden');
    this._renderBrowser();
  }

  _buildPlayer() {
    const p = this.playerEl;
    p.innerHTML = '';
    const lesson = this.lesson;

    const head = el('div', 'ls-phead');
    const back = el('button', 'ls-btn ghost', '‹ All lessons');
    back.addEventListener('click', () => this.closeLesson());
    const titles = el('div', 'ls-ptitles');
    titles.append(
      el('div', 'ls-eyebrow', `Level ${LEVELS.indexOf(this.level) + 1} · ${this.level.title} · Lesson ${this.lessonIndex + 1}`),
      el('h2', 'ls-h2', lesson.title),
      el('p', 'ls-psum', lesson.summary),
    );
    head.append(back, titles);
    p.appendChild(head);

    if (lesson.tips?.length) {
      const tips = el('details', 'ls-tips');
      tips.open = true;
      tips.appendChild(el('summary', null, 'Teacher’s tips'));
      const ul = el('ul');
      for (const t of lesson.tips) ul.appendChild(el('li', null, t));
      tips.appendChild(ul);
      p.appendChild(tips);
    }

    this.exTabs = el('div', 'ls-extabs');
    p.appendChild(this.exTabs);

    // Sheet music for the exercise
    const staffBox = el('div', 'ls-staff-box');
    const staffHead = el('div', 'ls-staff-head');
    staffHead.append(el('span', 'ls-eyebrow', 'Music'));
    this.namesCb = this._checkbox(staffHead, 'Letter names', this.settings.showNames, (v) => {
      this.settings.showNames = v;
      this._persist();
      this.staff.setShowNames(v && !this.exercise?.reading);
    });
    staffBox.appendChild(staffHead);
    this.staff = new StaffView(staffBox);
    p.appendChild(staffBox);

    const main = el('div', 'ls-main');
    // Left: target + meter + strip
    const stage = el('div', 'ls-stage');
    this.exTitle = el('div', 'ls-extitle');
    this.exInfo = el('div', 'ls-exinfo');
    const card = el('div', 'ls-target');
    this.repEl = el('div', 'ls-rep');
    this.noteEl = el('div', 'ls-note', '–');
    this.descEl = el('div', 'ls-desc', '');
    this.msgEl = el('div', 'ls-msg', 'Press Start, then play the note shown.');
    this.holdBar = el('div', 'ls-hold');
    this.holdFill = el('div', 'ls-hold-fill');
    this.holdBar.appendChild(this.holdFill);
    card.append(this.repEl, this.noteEl, this.descEl, this.holdBar, this.msgEl);

    // Tuning meter
    const meter = el('div', 'ls-meter');
    this.meterZone = el('div', 'ls-meter-zone');
    this.meterNeedle = el('div', 'ls-meter-needle');
    const ticks = el('div', 'ls-meter-ticks');
    ticks.append(el('span', null, '♭ flat'), el('span', null, 'in tune'), el('span', null, 'sharp ♯'));
    meter.append(this.meterZone, el('div', 'ls-meter-center'), this.meterNeedle);
    this.detEl = el('div', 'ls-detected', 'Listening…');

    stage.append(this.exTitle, this.exInfo, card);
    this.fx = new PlayFx(stage, {
      getSynth: () => this._getSynth(),
      getVolume: () => this.settings.volume,
      soundsOn: () => this.settings.rewardSounds !== false,
    });
    this.fx.setGolden(jarCount());
    this.zones = new BowZones(stage);
    stage.append(meter, ticks, this.detEl);
    this.coach = new BowCoach(stage, this.tone, { compact: true });

    // Right: fingerboard + Bow Coach + controls
    const side = el('div', 'ls-side');
    const fbBox = el('div', 'ls-fb-box');
    this.fb = new MiniFingerboard(fbBox);
    side.appendChild(fbBox);

    const ctl = el('div', 'ls-controls');
    this.btnStart = el('button', 'ls-btn primary big', 'Start');
    this.btnStart.addEventListener('click', () => this._toggleRun());
    this.btnListen = el('button', 'ls-btn', '▶ Listen');
    this.btnListen.addEventListener('click', () => this._listen());
    this.btnTone = el('button', 'ls-btn', '♪ Play note');
    this.btnTone.addEventListener('click', () => this._playCurrentNote());
    this.btnSkip = el('button', 'ls-btn', 'Skip note');
    this.btnSkip.addEventListener('click', () => this._skipNote());
    const row = el('div', 'ls-ctl-row');
    row.append(this.btnListen, this.btnTone, this.btnSkip);

    const opts = el('div', 'ls-opts');
    this.waitCb = this._checkbox(opts, 'Wait for me (no tempo)', this.settings.waitMode, (v) => {
      this.settings.waitMode = v;
      this._persist();
      this._prepareExercise();
    });
    this._checkbox(opts, 'Drone on the key note', this.settings.drone, (v) => {
      this.settings.drone = v;
      this._persist();
      if (v) this._startDrone(); else this._stopDrone();
    });
    this._checkbox(opts, 'Metronome click', this.settings.click, (v) => {
      this.settings.click = v;
      this._persist();
    });
    this._checkbox(opts, 'Reward sounds', this.settings.rewardSounds !== false, (v) => {
      this.settings.rewardSounds = v;
      this._persist();
    });
    const tempo = el('label', 'ls-range');
    this.tempoVal = el('span', 'ls-range-v');
    const tr = el('input');
    tr.type = 'range';
    tr.min = 50; tr.max = 150; tr.step = 5;
    tr.value = this.settings.tempoPct;
    tr.addEventListener('input', () => {
      this.settings.tempoPct = Number(tr.value);
      this._persist();
      this._updateTempoLabel();
    });
    tempo.append(el('span', null, 'Tempo'), tr, this.tempoVal);
    opts.appendChild(tempo);
    const vol = el('label', 'ls-range');
    const vr = el('input');
    vr.type = 'range';
    vr.min = 0; vr.max = 1; vr.step = 0.05;
    vr.value = this.settings.volume;
    vr.addEventListener('input', () => {
      this.settings.volume = Number(vr.value);
      this._persist();
      this._applyVolume();
    });
    vol.append(el('span', null, 'Volume'), vr, el('span', 'ls-range-v', ''));
    opts.appendChild(vol);

    ctl.append(this.btnStart, row, opts);
    side.appendChild(ctl);

    main.append(stage, side);
    p.appendChild(main);

    // Results overlay
    this.resultEl = el('div', 'ls-result hidden');
    p.appendChild(this.resultEl);
  }

  _checkbox(parent, text, checked, onChange) {
    const l = el('label', 'ls-check');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = checked;
    cb.addEventListener('change', () => onChange(cb.checked));
    l.append(cb, document.createTextNode(` ${text}`));
    parent.appendChild(l);
    return cb;
  }

  _persist() { saveLessonSettings(this.settings); }

  _renderExTabs() {
    this.exTabs.innerHTML = '';
    this.lesson.exercises.forEach((ex, i) => {
      const rec = getExercise(this.lesson.id, i);
      const b = el('button', `ls-extab${i === this.exIndex ? ' active' : ''}${rec.stars ? ' done' : ''}`);
      const st = this._stickerOf(this.lesson, i);
      const right = el('span', 'ls-extab-s');
      right.append(stickerIcon(st.level, { kind: st.kind, badge: st.badge, size: 22 }), document.createTextNode(` ${starText(rec.stars)}`));
      right.title = STICKER_LABEL[st.level];
      b.append(el('span', 'ls-extab-n', `${i + 1}. ${ex.title}`), right);
      b.addEventListener('click', () => this.selectExercise(i));
      this.exTabs.appendChild(b);
    });
  }

  selectExercise(i) {
    this._stopAudio();
    this._stopRun();
    this.exIndex = i;
    this.exercise = this.lesson.exercises[i];
    this._renderExTabs();
    this._prepareExercise();
  }

  /** Helper / challenge state for the current exercise (this session only). */
  _assistFor() {
    const k = `${this.lesson.id}#${this.exIndex}`;
    if (!this._assist[k]) this._assist[k] = { tempo: 1, tolAdd: 0, fails: 0 };
    return this._assist[k];
  }

  _tolerance() {
    return (this.exercise.tol ?? this.level.tolerance) + this._assistFor().tolAdd;
  }

  _mode() {
    if (this.exercise.check === 'bowzones') return 'tempo'; // the counting *is* the exercise
    return this.exercise.mode === 'tempo' && !this.settings.waitMode ? 'tempo' : 'hold';
  }

  _bpm() {
    return (this.exercise.bpm || 60) * this.settings.tempoPct / 100 * this._assistFor().tempo;
  }

  _updateTempoLabel() {
    if (!this.tempoVal) return;
    const bpm = Math.round(this._bpm());
    this.tempoVal.textContent = `${this.settings.tempoPct}% · ♩=${bpm}`;
  }

  _prepareExercise() {
    this._stopRun();
    const ex = this.exercise;
    this.notes = assignFingering(parseNotes(ex.notes, ex.beats ?? 1), ex);
    this.exTitle.textContent = ex.title;
    const mode = this._mode();
    this._renderExInfo();
    this._updateTempoLabel();
    this.btnSkip.classList.toggle('hidden', mode === 'tempo');
    this._prepareRest(ex, mode);
  }

  _renderExInfo() {
    const ex = this.exercise;
    const mode = this._mode();
    const rec = getExercise(this.lesson.id, this.exIndex);
    const parts = [
      mode === 'tempo' ? `In tempo · ♩=${ex.bpm}` : 'Wait mode: hold each note in tune',
      `${ex.reps} × through`,
      `±${this._tolerance()}¢`,
    ];
    if (ex.check === 'vibrato') parts.push('vibrato required');
    if (ex.check === 'double') parts.push('double stops');
    if (ex.check === 'bowzones') parts.push('4 counts down-bow, 4 counts up-bow');
    if (rec.plays) parts.push(`best ${Math.round(rec.best * 100)}%`);
    const as = this._assistFor();
    if (as.tempo < 1) parts.push(`helper: ${Math.round(as.tempo * 100)}% speed`);
    if (as.tempo > 1) parts.push(`challenge: ${Math.round(as.tempo * 100)}% speed`);
    if (as.tolAdd > 0) parts.push('helper: a little more room for tuning');
    this.exInfo.textContent = parts.join(' · ');
  }

  _prepareRest(ex, mode) {
    const bz = ex.check === 'bowzones';
    this.zones.show(bz);
    this.waitCb.disabled = bz; // whole-bow exercises are always counted
    this.waitCb.parentElement.classList.toggle('disabled', bz);
    this.zones.setProgress(null);
    this.zones.setZoneResults(null);
    if (bz) this.zones.setMessage('Use the whole bow: one zone per count, the same amount of bow on every beat.');

    // Build the run sequence (notes × reps)
    this.seq = [];
    for (let r = 0; r < ex.reps; r++) {
      this.notes.forEach((note, ni) => {
        if (mode === 'hold' && note.rest) return;
        this.seq.push({ note, rep: r, ni, result: null });
      });
    }
    this._renderStrip(0);
    const first = this.seq[0]?.note;
    this._showTarget(first, 0);
    this.msgEl.textContent = mode === 'tempo'
      ? 'Press Start. You get a one-bar count-in, then play along with the click.'
      : 'Press Start, then play each note. Hold it in tune until the bar fills.';
    this.msgEl.className = 'ls-msg';
    this.holdFill.style.width = '0%';
    this.btnStart.textContent = 'Start';
    this.resultEl.classList.add('hidden');
    this.fx.resetRun();
    this.fx.setGrowth(0, false);
    if (this.settings.drone) this._startDrone();
  }

  /** Draw the exercise on the staff and mark the current note. */
  _renderStrip(seqIdx) {
    const ex = this.exercise;
    this.staff.showNames = this.settings.showNames && !ex.reading;
    this.staff.render(this.notes, { meter: ex.meter || 4, pickup: ex.pickup || 0, check: ex.check, bowMarks: ex.check === 'bowzones' });
    this._chipRep = this.seq[seqIdx]?.rep ?? 0;
    const item = this.seq[seqIdx];
    if (item) this.staff.setCurrent(item.ni);
  }

  /** Move the "current" highlight (clearing results when a new rep starts). */
  _setCurrentChip(i) {
    const item = this.seq[i];
    if (!item) return;
    if (item.rep !== this._chipRep) {
      this._chipRep = item.rep;
      this.staff.clearResults();
      this.staff.setShowNames(this.settings.showNames && !this.exercise.reading);
    }
    this.staff.setCurrent(item.ni);
  }

  /** Colour a note on the staff by its result. */
  _colorChip(i) {
    const item = this.seq[i];
    if (!item?.result || item.rep !== this._chipRep) return;
    this.staff.setResult(item.ni, item.result);
    if (this.exercise.reading) this.staff.revealName(item.ni);
  }

  _showTarget(note, seqIdx) {
    const item = this.seq[seqIdx];
    this.repEl.textContent = item ? `Rep ${item.rep + 1} of ${this.exercise.reps} · note ${item.ni + 1} of ${this.notes.length}` : '';
    this._hintShown = false;
    this._targetShownAt = performance.now();
    const hide = this.exercise.reading && this._run && this._run.state === 'playing';
    this.noteEl.textContent = note ? (hide ? '?' : label(note)) : '–';
    this.noteEl.classList.toggle('reading', !!hide);
    this.descEl.textContent = note ? (hide ? 'Read the highlighted note on the staff and play it' : describe(note, this.exercise.check)) : '';
    this.fb.setTarget(hide ? null : note, this.exercise.check);
    this.coach?.setTarget(this.exercise.check === 'tone' ? this.exercise.lane : this.exercise.check === 'steady' ? 'sweet' : null);
    if (note && !note.rest) this.fx?.setString(note.string);
    const tol = this._tolerance();
    this.meterZone.style.left = `${50 - tol}%`;
    this.meterZone.style.width = `${tol * 2}%`;
  }

  // ───────────── Audio helpers ─────────────

  _getSynth() {
    const ctx = this.deps.getCtx();
    if (!ctx) return null;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!this._synth || this._synth.ctx !== ctx) {
      this._synth?.dispose();
      this._synth = new SongSynth(ctx);
    }
    this._applyVolume();
    return this._synth;
  }

  _applyVolume() {
    const v = this.settings.volume;
    this._synth?.setVolumes({ guide: v, click: v, backing: v });
    if (this._drone) this._drone.gain.gain.setTargetAtTime(0.09 * v, this._drone.ctx.currentTime, 0.1);
  }

  _listen() {
    const synth = this._getSynth();
    if (!synth) return;
    if (this.active) this._stopRun();
    synth.stopAll();
    const spb = 60 / this._bpm();
    let t = synth.ctx.currentTime + 0.15;
    for (const n of this.notes) {
      const dur = n.beats * spb;
      if (!n.rest) for (const m of n.midis) synth.note(m, t, dur * 0.95, 0.22);
      t += dur;
    }
    this._demoUntil = performance.now() + (t - synth.ctx.currentTime) * 1000 + 300;
    this.fx?.playAlong((t - synth.ctx.currentTime) * 1000);
    this.msgEl.textContent = 'Listen to how it should sound…';
    this.msgEl.className = 'ls-msg';
  }

  _playCurrentNote() {
    const synth = this._getSynth();
    if (!synth) return;
    const item = this.seq[this._run?.idx ?? 0];
    const n = item?.note;
    if (!n || n.rest) return;
    const t = synth.ctx.currentTime + 0.05;
    for (const m of n.midis) synth.note(m, t, 1.2, 0.25);
    this._demoUntil = performance.now() + 1500;
    this.fx?.playAlong(1300);
  }

  _startDrone() {
    this._stopDrone();
    const ctx = this.deps.getCtx();
    const first = this.notes?.find(n => !n.rest);
    if (!ctx || !first) return;
    // Pick the key note: the first note of the exercise, placed below the
    // violin's range (so the pitch detector never mistakes it for you).
    const pc = first.midi % 12;
    const root = 43 + ((pc - 7 + 12) % 12);
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(ctx.destination);
    const oscs = [root, root - 12].map((m) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = midiToFrequency(m);
      o.connect(gain);
      o.start();
      return o;
    });
    gain.gain.setTargetAtTime(0.09 * this.settings.volume, ctx.currentTime, 0.3);
    this._drone = { ctx, gain, oscs };
  }

  _stopDrone() {
    const d = this._drone;
    if (!d) return;
    this._drone = null;
    d.gain.gain.setTargetAtTime(0.0001, d.ctx.currentTime, 0.1);
    setTimeout(() => {
      for (const o of d.oscs) { try { o.stop(); } catch { /* ignore */ } }
      d.gain.disconnect();
    }, 500);
  }

  // ───────────── Practice run ─────────────

  _toggleRun() {
    if (this._run && this._run.state !== 'done') {
      this._stopRun();
      this._prepareExercise();
      return;
    }
    this._startRun();
  }

  _startRun() {
    this.resultEl.classList.add('hidden');
    // Cancel a "Listen" demo that may still be playing
    this._synth?.stopAll();
    this._demoUntil = 0;
    for (const item of this.seq) { item.result = null; item.tier = null; item.tone = []; }
    this.fx.resetRun();
    this.recorder.start(this.deps.getInputStream?.());
    const mode = this._mode();
    this._renderStrip(0);
    const run = {
      mode,
      idx: 0,
      state: 'playing',
      lastFrame: performance.now(),
      centsAll: [],
    };
    if (mode === 'tempo') {
      this._getSynth(); // creates the click synth and resumes audio
      const spb = 60 / this._bpm();
      run.spb = spb;
      run.countIn = 4;
      run.t0 = performance.now() / 1000 + 0.3 + run.countIn * spb; // song time 0 (performance clock)
      // Note start/end times (in beats → seconds)
      let beat = 0;
      for (const item of this.seq) {
        item.start = beat * spb;
        beat += item.note.beats;
        item.end = beat * spb;
        item.inTune = 0;
        item.heard = 0;
        item.frames = 0;
        item.cents = [];
        item.zoneDb = [[], [], [], []];
      }
      // Whole-bow exercises alternate down-bow / up-bow on every note
      let k = 0;
      for (const item of this.seq) if (!item.note.rest) item.bowDir = (k++ % 2 === 0) ? 'down' : 'up';
      run.zoneStats = [[], [], [], []];
      run.totalBeats = beat;
      run.clickBeat = -run.countIn;
    } else {
      this._resetHold(run);
    }
    this._run = run;
    this.btnStart.textContent = 'Stop';
    this._showTarget(this.seq[0]?.note, 0);
    this.msgEl.textContent = mode === 'tempo' ? 'Count-in…' : 'Play the note shown.';
    this.msgEl.className = 'ls-msg';
    this.onPlayingChange?.(true);
  }

  _resetHold(run) {
    run.inTuneMs = 0;
    run.wrongMs = 0;
    run.silentMs = 0;
    run.missed = false;
    run.noteStart = performance.now();
    run.window = []; // [{t, cents}] for vibrato
  }

  _stopRun() {
    if (!this._run) return;
    const wasActive = this._run.state !== 'done';
    this._run = null;
    this._synth?.stopAll();
    if (this.btnStart) this.btnStart.textContent = 'Start';
    this.recorder.cancel();
    if (wasActive) this.onPlayingChange?.(false);
  }

  _skipNote() {
    const run = this._run;
    if (!run || run.mode !== 'hold' || run.state !== 'playing') return;
    this.seq[run.idx].result = 'miss';
    this.seq[run.idx].tier = 'miss';
    this.fx.noteDone('miss');
    this._colorChip(run.idx);
    this._advanceHold();
  }

  /** Cents of `freq` from the nearest acceptable target note. */
  _centsFrom(freq, note) {
    let best = null;
    for (const m of note.midis) {
      const c = 1200 * Math.log2(freq / midiToFrequency(m));
      if (best == null || Math.abs(c) < Math.abs(best)) best = c;
    }
    return best;
  }

  _showMeter(freq, cents, inTune) {
    this.fx?.frame({ freq, cents, inTune, tone: this._lastTone });
    if (freq == null || cents == null) {
      this.meterNeedle.classList.add('idle');
      this.detEl.textContent = 'Listening…';
      this.fb.setDetected(null);
      return;
    }
    const clamped = Math.max(-50, Math.min(50, cents));
    this.meterNeedle.classList.remove('idle');
    this.meterNeedle.style.left = `${50 + clamped}%`;
    this.meterNeedle.classList.toggle('good', inTune);
    const info = getNoteInfo(freq);
    const c = Math.round(cents);
    this.detEl.textContent = info
      ? `You: ${info.name}${info.octave} · ${Math.abs(c) > 99 ? 'wrong note' : `${c > 0 ? '+' : ''}${c}¢`}`
      : 'Listening…';
    this.fb.setDetected(freq, inTune);
  }

  /**
   * Called every animation frame with the detected pitch (Hz or null) and,
   * when available, the raw time-domain samples for tone analysis.
   */
  update(freq, data = null, sampleRate = 48000) {
    const run = this._run;
    const now = performance.now();
    const frameDt = Math.min(100, now - this._lastFrame);
    this._lastFrame = now;
    const tone = data && now >= this._demoUntil ? this.tone.analyze(data, sampleRate, freq) : null;
    this._lastTone = tone;
    if (!this.coachEl.classList.contains('hidden')) this.bigCoach?.update(tone);
    if (!this.playerEl.classList.contains('hidden')) this.coach?.update(tone);
    // Count practice time while sound is coming in (lessons or Bow Coach)
    if (freq && (this.active || !this.coachEl.classList.contains('hidden'))) {
      this._practiceMs += frameDt;
      if (this._practiceMs > 5000) this._flushPractice();
    }
    if (this.playerEl.classList.contains('hidden')) return;
    if (now < this._demoUntil) {
      // Our own reference tone is playing: don't score it.
      this._showMeter(null, null, false);
      if (run) run.lastFrame = now;
      return;
    }
    if (!run || run.state !== 'playing') {
      // Idle: still show the tuning meter against the first/current target.
      const note = this.seq?.[run?.idx ?? 0]?.note;
      if (note && !note.rest && freq) {
        const cents = this._centsFrom(freq, note);
        this._showMeter(freq, cents, Math.abs(cents) <= this._tolerance());
      } else this._showMeter(null, null, false);
      return;
    }
    const dt = Math.min(100, now - run.lastFrame);
    run.lastFrame = now;
    if (run.mode === 'hold') this._updateHold(freq, dt, now);
    else this._updateTempo(freq);
  }

  _updateHold(freq, dt, now) {
    const run = this._run;
    const item = this.seq[run.idx];
    const note = item.note;
    const ex = this.exercise;
    const tol = this._tolerance();
    const vibrato = ex.check === 'vibrato';
    const holdMs = 1000 * (ex.holdSec ?? Math.max(0.35, Math.min(1.2, note.beats * 0.5)));

    let cents = null;
    let inTune = false;
    if (freq) {
      cents = this._centsFrom(freq, note);
      inTune = Math.abs(cents) <= (vibrato ? tol + 30 : tol);
    }
    this._showMeter(freq, cents, inTune);

    // Note reading: after a while, give a hint
    if (ex.reading && !this._hintShown && now - this._targetShownAt > 6000) {
      this._hintShown = true;
      this.noteEl.textContent = label(note);
      this.descEl.textContent = `Hint: ${describe(note, ex.check)}`;
      this.fb.setTarget(note, ex.check);
      run.missed = true;
    }

    // Bow Coach checks: the pitch is right, but is the tone right?
    if (inTune && (ex.check === 'tone' || ex.check === 'steady')) {
      const t = this._lastTone;
      const cleanEnough = t && t.sounding && (t.quality === 'clean' || t.quality === 'rough');
      const laneOk = ex.check === 'tone' ? t?.lane === ex.lane : t?.lane === 'sweet' || t?.lane == null;
      if (!(cleanEnough && laneOk)) {
        run.inTuneMs = Math.max(0, run.inTuneMs - dt);
        this.holdFill.style.width = `${Math.min(100, (run.inTuneMs / holdMs) * 100)}%`;
        this.msgEl.className = 'ls-msg warn';
        this.msgEl.textContent = `In tune! ${ex.check === 'tone' && cleanEnough ? `Now move your bow ${({ sweet: 'to the sweet spot (lane 3)', tasto: 'towards the fingerboard (lane 4–5)', bridge: 'towards the bridge (lane 2)' })[ex.lane]}.` : toneAdvice(t).text}`;
        return;
      }
    }

    if (!freq) {
      run.silentMs += dt;
      if (run.silentMs > 250) { run.inTuneMs = 0; run.window = []; }
      run.wrongMs = Math.max(0, run.wrongMs - dt);
    } else if (inTune) {
      run.silentMs = 0;
      run.inTuneMs += dt;
      run.wrongMs = Math.max(0, run.wrongMs - dt);
      run.window.push({ t: now, cents });
      while (run.window.length && now - run.window[0].t > holdMs) run.window.shift();
      this._sampleTone(item);
    } else {
      run.silentMs = 0;
      run.wrongMs += dt;
      run.inTuneMs = Math.max(0, run.inTuneMs - dt * 2);
      if (run.wrongMs > 350 && !run.missed) {
        run.missed = true;
      }
      if (run.wrongMs > 200) {
        const c = Math.round(cents);
        this.msgEl.className = 'ls-msg warn';
        let text;
        if (Math.abs(c) >= 100) text = `That’s ${getNoteInfo(freq)?.name ?? '?'}. Aim for ${label(note)}.`;
        else if (note.finger === 0) text = `Open string is ${c > 0 ? 'sharp' : 'flat'} (${c > 0 ? '+' : ''}${c}¢): retune it in the Workstation tab.`;
        else if (c > 0) text = `Sharp (+${c}¢): move the finger back towards the scroll.`;
        else text = `Flat (${c}¢): move the finger forward towards the bridge.`;
        this.msgEl.textContent = text;
      }
    }

    const frac = Math.min(1, run.inTuneMs / holdMs);
    this.holdFill.style.width = `${frac * 100}%`;
    this.fx.setGrowth(frac, inTune);
    this.holdFill.classList.toggle('good', frac > 0);

    if (run.inTuneMs >= holdMs) {
      if (ex.check === 'steady' && (this._lastTone?.steadiness ?? 0) < 0.55) {
        this.msgEl.className = 'ls-msg warn';
        this.msgEl.textContent = 'Nice tone! Keep the bow speed even so the volume stays steady.';
        return;
      }
      if (vibrato) {
        const cs = run.window.map(w => w.cents);
        const mean = cs.reduce((a, b) => a + b, 0) / (cs.length || 1);
        const range = cs.length ? Math.max(...cs) - Math.min(...cs) : 0;
        if (range < 20) {
          this.msgEl.className = 'ls-msg warn';
          this.msgEl.textContent = `Good pitch. Now add vibrato (wobble ${Math.round(range)}¢, aim for 20¢+)`;
          return;
        }
        if (Math.abs(mean) > tol) {
          this.msgEl.className = 'ls-msg warn';
          this.msgEl.textContent = `Vibrato is off-centre (${Math.round(mean)}¢). Rock back from the note, not past it.`;
          return;
        }
      }
      const tookMs = now - run.noteStart;
      const late = tookMs > holdMs + 5000;
      for (const w of run.window) run.centsAll.push(w.cents);
      item.result = run.missed || late ? 'late' : 'clean';
      item.tier = this._tierFor(item, run.window.map(w => w.cents), { longNote: holdMs >= 800 });
      this.msgEl.className = 'ls-msg good';
      this.msgEl.textContent = item.result !== 'clean'
        ? 'Got it. Try to find it faster next time.'
        : item.tier === 'golden' ? TIER_MSG.golden : `${item.tier === 'great' ? 'Great!' : 'Good!'} ${this._goldenTip(item) ?? ''}`;
      this._onNoteTier(item, true);
      this._colorChip(run.idx);
      this._advanceHold();
    }
  }

  /** Keep tone snapshots while a note is in tune (for Great / Golden). */
  _sampleTone(item) {
    const t = this._lastTone;
    if (!item.tone) item.tone = [];
    if (t && t.sounding && !t.tooHigh && t.quality) item.tone.push({ q: t.quality, lane: t.lane, st: t.steadiness ?? 0 });
  }

  /**
   * Good / Great / Golden for a note that passed.
   *  great:  pitch well centred, mostly clean tone
   *  golden: centred pitch, clean tone in the right lane, even bow
   * Helpers (extra tuning room) don't count towards Great / Golden.
   */
  _tierFor(item, cents, { longNote = false, inTuneShare = 1 } = {}) {
    item.checks = null;
    if (item.result === 'miss') return 'miss';
    if (item.result !== 'clean') return 'late';
    const ex = this.exercise;
    const tol = this._tolerance() - this._assistFor().tolAdd;
    if (!cents.length) return 'good';
    const avg = mean(cents);
    const dev = ex.check === 'vibrato' ? Math.abs(avg) : mean(cents.map(Math.abs));
    const tone = item.tone || [];
    let clean = null;
    let lane = null;
    let steady = null;
    if (!['double', 'harmonic'].includes(ex.check) && tone.length >= 3) {
      clean = tone.filter(t => t.q === 'clean').length / tone.length;
      const target = ex.check === 'tone' ? ex.lane : 'sweet';
      lane = tone.filter(t => t.lane === target).length / tone.length;
      if (longNote) {
        const tail = tone.slice(-Math.max(2, Math.floor(tone.length / 3))).map(t => t.st).sort((x, y) => x - y);
        steady = tail[Math.floor(tail.length / 2)];
      }
    }
    // The Golden checklist for this note (null = not measured for this note)
    item.checks = {
      pitch: dev <= tol * 0.45 && inTuneShare >= 0.75,
      clean: clean == null ? null : clean >= 0.75,
      lane: lane == null ? null : lane >= 0.6,
      steady: steady == null ? null : steady >= 0.55,
      even: item.stroke ? item.stroke.even && item.stroke.spread <= 5 : null,
    };
    item.sharp = avg > 0;
    const great = dev <= tol * 0.6 && (clean ?? 1) >= 0.6 && inTuneShare >= 0.6;
    if (!great) return 'good';
    const golden = Object.values(item.checks).every(v => v !== false);
    return golden ? 'golden' : 'great';
  }

  /** What would have made this note Golden: one short, teachable tip. */
  _goldenTip(item) {
    const c = item.checks;
    if (!c) return null;
    const ex = this.exercise;
    if (c.pitch === false) {
      return item.note.finger === 0
        ? `For Golden: the open string is a little ${item.sharp ? 'high' : 'low'}. Ask a grown-up to check the tuning.`
        : `For Golden: centre the note. It was a tiny bit ${item.sharp ? 'high, so slide your finger back a hair' : 'low, so slide your finger up a hair'}.`;
    }
    if (c.clean === false) return 'For Golden: make the sound cleaner. Let the arm’s weight sink in and keep the bow moving.';
    if (c.lane === false) {
      return ex.check === 'tone' && ex.lane !== 'sweet'
        ? `For Golden: keep the bow ${({ tasto: 'over the fingerboard', bridge: 'close to the bridge' })[ex.lane]} the whole time.`
        : 'For Golden: keep the bow in the sweet spot, halfway between the bridge and the fingerboard.';
    }
    if (c.steady === false) return 'For Golden: keep the bow speed the same, so the sound doesn’t get louder or softer.';
    if (c.even === false) return 'For Golden: use the same amount of bow in every zone.';
    return null;
  }

  /** Celebrate a finished note (golden notes bring Forest Orchestra friends). */
  _onNoteTier(item, hold) {
    const tier = item.tier;
    const sec = this.fx.noteDone(tier, { silent: !hold });
    if (tier === 'golden') {
      addGolden(1);
      this._sessionGolden++;
      const before = friendsJoined(jarCount() - 1);
      this.fx.setGolden(jarCount(), true);
      if (friendsJoined() > before && before < MUSICIANS.length) this.fx.say('Someone’s coming to hear you play!', 2200);
    }
    // Don't let our own chime be heard as the next note
    if (hold && sec > 0) this._demoUntil = performance.now() + sec * 1000 + 80;
  }

  _advanceHold() {
    const run = this._run;
    run.idx++;
    this.holdFill.style.width = '0%';
    if (run.idx >= this.seq.length) {
      this._finish();
      return;
    }
    this._resetHold(run);
    this._setCurrentChip(run.idx);
    this._showTarget(this.seq[run.idx].note, run.idx);
  }

  _updateTempo(freq) {
    const run = this._run;
    const latency = (this.deps.getLatencyMs?.() ?? 80) / 1000;
    const now = performance.now() / 1000;

    // Schedule metronome clicks a little ahead (mapping the performance
    // clock onto the audio clock)
    const synth = this._synth;
    const ctxOk = synth && synth.ctx.state === 'running';
    while (run.t0 + run.clickBeat * run.spb <= now + 0.15 && run.clickBeat <= run.totalBeats) {
      const when = run.t0 + run.clickBeat * run.spb;
      const isCount = run.clickBeat < 0;
      if (ctxOk && when >= now - 0.02 && (this.settings.click || isCount)) {
        const ctxWhen = synth.ctx.currentTime + (when - now);
        synth.click(ctxWhen, ((run.clickBeat % 4) + 4) % 4 === 0, isCount ? this.settings.volume : null);
      }
      run.clickBeat++;
    }

    const songT = now - run.t0;
    if (songT < 0) {
      const beatsLeft = Math.ceil(-songT / run.spb);
      this.msgEl.textContent = `Count-in… ${beatsLeft}`;
      this.msgEl.className = 'ls-msg';
      const first = this.seq[0]?.note;
      if (freq && first && !first.rest) {
        const c = this._centsFrom(freq, first);
        this._showMeter(freq, c, Math.abs(c) <= this._tolerance());
      } else this._showMeter(null, null, false);
      return;
    }

    // Which note is showing now (visual time)
    let vi = run.idx;
    while (vi < this.seq.length && this.seq[vi].end <= songT) vi++;
    if (vi !== run.idx && vi < this.seq.length) {
      run.idx = vi;
      this._showTarget(this.seq[vi].note, vi);
      this._setCurrentChip(vi);
    }

    // Bow-zone guide: where on the bow the string should be right now
    const bowZones = this.exercise.check === 'bowzones';
    const vis = this.seq[run.idx];
    if (bowZones && vis && !vis.note.rest && songT >= vis.start) {
      const frac = Math.min(0.999, (songT - vis.start) / (vis.end - vis.start));
      const down = vis.bowDir === 'down';
      this.zones.setProgress(down ? frac : 1 - frac, (down ? 1 : 5) + Math.floor(frac * 4), vis.bowDir);
    }

    // Score against what was heard (time shifted by input latency)
    const heardT = songT - latency;
    const tol = this._tolerance();
    let cents = null;
    let inTune = false;
    const cur = this.seq.find(it => heardT >= it.start && heardT < it.end);
    if (cur && !cur.note.rest) {
      const dur = cur.end - cur.start;
      const grace = Math.min(0.08, dur * 0.25);
      if (freq) {
        cents = this._centsFrom(freq, cur.note);
        inTune = Math.abs(cents) <= tol;
      }
      if (heardT - cur.start >= grace) {
        cur.frames++;
        if (freq) cur.heard++;
        if (inTune) { cur.inTune++; cur.cents.push(cents); this._sampleTone(cur); }
        // Loudness per bow zone (frog … tip) for the evenness check
        const t = this._lastTone;
        if (bowZones && freq && t && t.db != null) {
          const f = (heardT - cur.start) / dur;
          const zTime = Math.min(3, Math.floor(f * 4));
          const z = cur.bowDir === 'up' ? 3 - zTime : zTime;
          cur.zoneDb[z].push(t.db);
        }
      }
    }
    this._showMeter(freq, cents, inTune);
    if (cur && !cur.note.rest) {
      const prog = Math.min(1, (heardT - cur.start) / (cur.end - cur.start));
      this.holdFill.style.width = `${prog * 100}%`;
      this.holdFill.classList.toggle('good', inTune);
      this.fx.setGrowth(prog * (cur.frames ? cur.inTune / cur.frames : 0), inTune);
    }

    // Finalise notes whose (latency-shifted) window has passed
    while (run.scored == null || run.scored < this.seq.length) {
      const k = run.scored ?? 0;
      const it = this.seq[k];
      if (!it || heardT < it.end) break;
      if (it.note.rest) it.result = 'clean';
      else {
        const frac = it.frames ? it.inTune / it.frames : 0;
        const need = it.end - it.start < 0.2 ? 0.25 : 0.4;
        it.result = frac >= need ? 'clean' : frac >= need / 2 ? 'late' : 'miss';
        run.centsAll.push(...it.cents);
        this.msgEl.className = `ls-msg ${it.result === 'clean' ? 'good' : it.result === 'miss' ? 'warn' : ''}`;
        this.msgEl.textContent = it.result === 'clean' ? 'On it!' : it.result === 'late' ? 'Almost: hold it in tune for longer.' : 'Missed. Keep going!';
        if (bowZones) {
          const j = judgeStroke(it.zoneDb);
          this.zones.setZoneResults(j.results);
          j.results.forEach((r, z) => run.zoneStats[z].push(r));
          if (it.result === 'clean' && !j.even) it.result = 'late'; // in tune but uneven bow: half credit
          it.stroke = j;
          const pitchMsg = it.result === 'miss' ? 'Pitch missed. ' : '';
          this.zones.setMessage(pitchMsg + strokeAdvice(j), j.even && it.result === 'clean' ? 'good' : 'warn');
          this.msgEl.textContent = it.result === 'clean' ? 'In tune and even. Great stroke!' : `${pitchMsg}${j.even ? 'Hold the note in tune for all four counts.' : 'Even out the bow (see the zones).'}`;
        }
      }
      if (!it.note.rest) {
        const frac = it.frames ? it.inTune / it.frames : 0;
        it.tier = this._tierFor(it, it.cents, { longNote: it.end - it.start >= 1, inTuneShare: frac });
        if (it.result === 'clean' && !bowZones) this.msgEl.textContent = it.tier === 'golden' ? TIER_MSG.golden : (this._goldenTip(it) ?? TIER_MSG[it.tier]);
        this._onNoteTier(it, false);
      }
      run.scored = k + 1;
      this._colorChip(k);
    }
    if ((run.scored ?? 0) >= this.seq.length) this._finish();
  }

  _finish() {
    const run = this._run;
    if (!run) return;
    run.state = 'done';
    this.onPlayingChange?.(false);
    this.btnStart.textContent = 'Start';
    const lessonId = this.lesson.id;
    const exI = this.exIndex;
    const scored = this.seq.filter(it => !it.note.rest);
    const pts = scored.reduce((a, it) => a + (it.result === 'clean' ? 1 : it.result === 'late' ? 0.5 : 0), 0);
    const acc = scored.length ? pts / scored.length : 0;
    const stars = starsFor(acc);
    const prevRec = getExercise(lessonId, exI);
    const prevShare = bestGolden(lessonId, exI);
    const prevSt = stickerFor(prevRec.stars, prevShare);
    const wasComplete = isLessonComplete(this.lesson);
    const { improved } = recordRun(lessonId, exI, acc, stars);
    const nowComplete = isLessonComplete(this.lesson);

    // Tiers, golden share and stickers
    const count = (t) => scored.filter(it => it.tier === t).length;
    const golden = count('golden');
    const share = scored.length ? golden / scored.length : 0;
    if (stars >= 1) recordGolden(lessonId, exI, share);
    const runSt = stickerFor(stars, share);
    const bestSt = stickerFor(getExercise(lessonId, exI).stars, bestGolden(lessonId, exI));
    const newSt = STICKER_RANK[bestSt] > STICKER_RANK[prevSt];
    const look = this._stickerOf(this.lesson, exI);

    this._renderExTabs();
    this._flushPractice();
    const planDone = stars >= 1 && markPlanProgress(lessonId, exI);
    if (stars === 3 || newSt || (!wasComplete && nowComplete)) this._confetti();

    // Helper / challenge: keep the child in the "just right" zone
    const as = this._assistFor();
    let assistMsg = null;
    if (stars === 0) {
      as.fails++;
      if (as.fails >= 2) {
        as.fails = 0;
        if (run.mode === 'tempo' && as.tempo > 0.6) {
          as.tempo = Math.max(0.6, +(Math.min(1, as.tempo) - 0.15).toFixed(2));
          assistMsg = `Let’s slow it down a little, to ${Math.round(as.tempo * 100)}% speed. You’ve got this!`;
        } else if (as.tolAdd < 16) {
          as.tolAdd += 8;
          assistMsg = 'I’ll give you a little more room for tuning. Try again!';
        }
      }
    } else {
      as.fails = 0;
      if (stars === 3 && (as.tempo < 1 || as.tolAdd > 0)) {
        if (as.tempo < 1) as.tempo = Math.min(1, +(as.tempo + 0.15).toFixed(2));
        as.tolAdd = Math.max(0, as.tolAdd - 8);
        assistMsg = 'Super! Next time a little less help.';
      }
    }

    if (assistMsg) { this._renderExInfo(); this._updateTempoLabel(); }
    const cs = run.centsAll;
    const avg = mean(cs);
    const clean = scored.filter(it => it.result === 'clean').length;

    const r = this.resultEl;
    r.innerHTML = '';
    const box = el('div', 'ls-result-box');
    const stRow = el('div', `ls-result-gem stk-row-${runSt}${newSt ? ' peel' : ''}`);
    stRow.appendChild(stickerIcon(runSt, { kind: look.kind, badge: look.badge, size: 84 }));
    const stText = el('div', 'ls-result-gem-t');
    stText.append(
      el('div', 'ls-result-gem-name', runSt === 'none' ? 'Keep going!' : `${STICKER_LABEL[runSt]}${runSt === 'sparkly' ? '!!' : '!'}`),
      el('div', 'ls-result-stars', starText(stars)),
    );
    if (newSt && bestSt !== 'none') stText.appendChild(el('div', 'ls-result-new', `New ${STICKER_LABEL[bestSt].toLowerCase()} for your sticker book!`));
    stRow.appendChild(stText);
    // The string animal celebrates with the child (never sad: a try with no star gets an encouraging cheer)
    const pal = createCritter(look.kind, { size: 104, mood: stars > 0 ? 'proud' : 'happy', hat: equipped('hat')?.id ?? null });
    pal.classList.add('ls-result-pal');
    stRow.appendChild(pal);
    setTimeout(() => pal.react(runSt === 'sparkly' ? 'golden' : stars >= 3 ? 'great' : stars > 0 ? 'good' : 'almost'), 450);
    box.append(stRow, el('div', 'ls-result-acc', `${Math.round(acc * 100)}%`),
      el('div', 'ls-result-line', `${clean} of ${scored.length} notes in tune${improved ? ' · new best!' : ''}`));

    const tiers = el('div', 'ls-tiers');
    for (const [t, name] of [['golden', 'Golden'], ['great', 'Great'], ['good', 'Good']]) {
      const c = el('span', `ls-tier ${t}`);
      c.append(el('b', null, String(count(t))), el('span', null, name));
      tiers.appendChild(c);
    }
    box.appendChild(tiers);
    const checklist = this._goldenChecklist(scored);
    if (checklist) box.appendChild(checklist);
    if (this.fx.bestCombo >= 3) box.appendChild(el('div', 'ls-result-line', `Best streak: ${this.fx.bestCombo} notes in a row`));

    // Race your best
    const need = Math.ceil(HOLO_GOLDEN * scored.length);
    const prevBest = Math.round(prevShare * scored.length);
    let goal;
    if (runSt === 'sparkly') goal = 'A sparkly sticker! Beautiful tuning and a beautiful bow.';
    else if (golden > prevBest && prevBest > 0) goal = `New record: ${golden} golden notes (was ${prevBest})! ${need - golden > 0 ? `${need - golden} more for the sparkly sticker.` : ''}`;
    else if (stars >= 3) goal = `Sparkly sticker challenge: ${need} golden notes (you got ${golden}). Centre each note and keep the bow smooth in the sweet spot.`;
    else goal = golden > 0 ? `You made ${golden} golden note${golden > 1 ? 's' : ''}! Can you make ${golden + 1}?` : 'Golden notes: in tune, a clean sound and a smooth bow. Can you make one?';
    box.appendChild(el('p', 'ls-result-goal', goal));

    if (cs.length > 4) {
      const m = Math.round(avg);
      box.appendChild(el('div', 'ls-result-line', Math.abs(m) <= 3
        ? 'Tuning: right in the middle. Excellent.'
        : `Tuning: you lean a little ${m > 0 ? 'sharp (high)' : 'flat (low)'}, about ${Math.abs(m)}¢.`));
    }
    let advice;
    if (assistMsg) advice = assistMsg;
    else if (stars === 0) advice = this.exercise.check === 'bowzones'
      ? 'Good try! Keep the sound the same in every zone. Try again, you’re learning!'
      : 'Good try! Listen once more, then play it slowly. 60% earns a star.';
    else if (stars < 3) advice = 'Good work! Play it again for 3 stars.';
    else advice = runSt === 'sparkly' ? 'Perfect! Ready for a challenge?' : 'Perfect! Try a challenge below, or go for the sparkly sticker.';
    box.appendChild(el('p', 'ls-result-advice', advice));
    if (!wasComplete && nowComplete) {
      const nxt = ALL_LESSONS[this.lessonIndex + 1];
      box.appendChild(el('p', 'ls-result-unlock', nxt ? `Lesson complete! Unlocked: ${nxt.lesson.title}` : 'You have completed the entire course. Bravo, maestro!'));
    }

    if (this.exercise.check === 'bowzones' && run.zoneStats) {
      const score = run.zoneStats.map(a => a.reduce((x, z) => x + (z === 'good' ? 1 : z === 'ok' ? 0.5 : 0), 0) / (a.length || 1));
      const worst = score.indexOf(Math.min(...score));
      box.appendChild(el('div', 'ls-result-line', Math.min(...score) >= 0.8
        ? 'Bow: even through all four zones. Beautiful whole bows!'
        : `Bow: the ${ZONE_NAMES[worst]} zone needs the most work (${Math.round(score[worst] * 100)}% even).`));
    }
    if (planDone) box.appendChild(el('p', 'ls-result-unlock', '✓ Ticked off today’s practice plan'));
    const ps = practiceStats();
    box.appendChild(el('p', 'ls-result-line', `Today: ${Math.floor(ps.todayMin)} of ${ps.goalMin} minutes${ps.streak > 1 ? ` · 🔥 ${ps.streak}-day streak` : ''}`));

    // Treasure chests
    const chests = [];
    if (!wasComplete && nowComplete && claimChest(`lesson:${lessonId}`)) chests.push('You finished a whole lesson!');
    if (planDone && todayPlan().every(it => it.done) && claimChest('plan')) chests.push('You finished today’s practice!');
    // New Forest Orchestra friends (one per 50 golden notes): welcome them,
    // let the band play, and give a chest
    const newFriends = takeNewFriends(MUSICIANS.length);
    const newPlayers = [];
    for (const fi of newFriends) {
      const wc = welcomeCard(MUSICIANS[fi]);
      newPlayers.push(wc.critter);
      box.appendChild(wc);
      if (claimChest(`band:${fi}`)) chests.push(`${MUSICIANS[fi].name.split(' ')[0]} brought you a present!`);
    }
    if (newFriends.length) {
      // the new friend waves hello, then the whole band plays
      const band = () => playAlong(newPlayers, playBand(this._getSynth(), friendsJoined(), this.settings.volume));
      setTimeout(band, 1700);
      const hb = el('button', 'ls-btn orc-play', '▶ Hear your band');
      hb.addEventListener('click', band);
      box.appendChild(hb);
      this._confetti();
    }
    if (chests.length) {
      const cb = el('button', 'ls-btn chest', chests.length > 1 ? `🎁 Open your ${chests.length} treasure chests!` : '🎁 Open your treasure chest!');
      cb.addEventListener('click', async () => {
        cb.remove();
        for (const title of chests) {
          await showChest({ title, golden: this._sessionGolden, synth: this._getSynth(), onEquip: () => this.fx.applyTreasures() });
        }
        this.fx.applyTreasures();
      });
      box.appendChild(cb);
    }

    // Then vs Now
    const tvn = el('div', 'ls-tvn hidden');
    box.appendChild(tvn);
    this._renderThenNow(tvn, lessonId, exI, acc, stars);

    const btns = el('div', 'ls-result-btns');
    const again = el('button', 'ls-btn', 'Play again');
    again.addEventListener('click', () => { this._stopAudio(); this._prepareExercise(); this._startRun(); });
    btns.appendChild(again);
    if (stars === 3 && as.tempo <= 1 && as.tolAdd === 0) {
      if (run.mode === 'tempo' && as.tempo < 1.3) {
        const ch = el('button', 'ls-btn challenge', '⚡ Challenge: faster!');
        ch.addEventListener('click', () => {
          as.tempo = +(Math.max(1, as.tempo) + 0.1).toFixed(2);
          this._stopAudio(); this._prepareExercise(); this._startRun();
        });
        btns.appendChild(ch);
      }
      if (this.settings.showNames && !this.exercise.reading) {
        const ch = el('button', 'ls-btn challenge', '👀 Challenge: no letter names');
        ch.addEventListener('click', () => {
          this.settings.showNames = false;
          this._persist();
          if (this.namesCb) this.namesCb.checked = false;
          this._stopAudio(); this._prepareExercise(); this._startRun();
        });
        btns.appendChild(ch);
      }
    }
    const nextEx = this.exIndex + 1 < this.lesson.exercises.length;
    if (nextEx) {
      const n = el('button', 'ls-btn primary', 'Next exercise ›');
      n.addEventListener('click', () => { this._stopAudio(); this.selectExercise(this.exIndex + 1); });
      btns.appendChild(n);
    } else {
      const nxt = ALL_LESSONS[this.lessonIndex + 1];
      if (nxt && isLessonUnlocked(nxt.lesson.id)) {
        const n = el('button', 'ls-btn primary', 'Next lesson ›');
        n.addEventListener('click', () => { this._stopAudio(); this.openLesson(nxt.lesson.id, 0); });
        btns.appendChild(n);
      }
    }
    const close = el('button', 'ls-btn ghost', 'Close');
    close.addEventListener('click', () => { this._stopAudio(); r.classList.add('hidden'); });
    btns.appendChild(close);
    box.appendChild(btns);
    r.appendChild(box);
    r.classList.remove('hidden');
    this.msgEl.className = 'ls-msg';
    this.msgEl.textContent = 'Finished. Press Start to go again.';
  }

  /**
   * "What makes a Golden note": how often each part was right this run,
   * so the reward teaches which skill to work on next.
   */
  _goldenChecklist(scored) {
    const withChecks = scored.filter(it => it.checks);
    if (withChecks.length < 3) return null;
    const ex = this.exercise;
    const laneName = ex.check === 'tone' && ex.lane !== 'sweet'
      ? ({ tasto: 'Bow over the fingerboard', bridge: 'Bow near the bridge' })[ex.lane]
      : 'Bow in the sweet spot';
    const rows = [
      ['pitch', '🎯', 'Note right in the middle'],
      ['clean', '✨', 'Clean, ringing sound'],
      ['lane', '🛣️', laneName],
      ['steady', '〰️', 'Steady bow speed'],
      ['even', '🚂', 'Same sound in every bow zone'],
    ];
    const box = el('div', 'ls-gold');
    box.appendChild(el('div', 'ls-gold-title', 'What makes a Golden note?'));
    let worst = null;
    for (const [k, icon, name] of rows) {
      const vals = withChecks.map(it => it.checks[k]).filter(v => v != null);
      if (!vals.length) continue;
      const pct = vals.filter(Boolean).length / vals.length;
      if (!worst || pct < worst.pct) worst = { k, pct };
      const row = el('div', `ls-gold-row ${pct >= 0.7 ? 'ok' : ''}`);
      const bar = el('div', 'ls-gold-bar');
      const fill = el('div', 'ls-gold-fill');
      fill.style.width = `${Math.round(pct * 100)}%`;
      bar.appendChild(fill);
      row.append(el('span', 'ls-gold-i', icon), el('span', 'ls-gold-n', name), bar, el('span', 'ls-gold-v', pct >= 0.7 ? '✓' : `${Math.round(pct * 100)}%`));
      box.appendChild(row);
    }
    if (worst && worst.pct < 0.7) {
      const tips = {
        pitch: 'Next time: listen closely and slide your finger until the note rings right in the middle.',
        clean: 'Next time: let your arm’s weight sink into the string, and never stop the bow.',
        lane: ex.check === 'tone' && ex.lane !== 'sweet' ? `Next time: keep watching the bow; try to stay ${({ tasto: 'over the fingerboard', bridge: 'near the bridge' })[ex.lane]}.` : 'Next time: keep the bow halfway between the bridge and the fingerboard, like driving in the middle of the road.',
        steady: 'Next time: move the bow at the same speed from start to end, like a slow train.',
        even: 'Next time: count out loud and move one zone per count.',
      };
      box.appendChild(el('div', 'ls-gold-tip', tips[worst.k]));
    } else if (worst) box.appendChild(el('div', 'ls-gold-tip good', 'Every part of Golden is looking great!'));
    return box;
  }

  /** Save this take and offer "Then vs Now" when there's an older one. */
  async _renderThenNow(box, lessonId, exI, acc, stars) {
    const blob = await this.recorder.stop();
    if (!blob) return;
    const then = await getTake(lessonId, exI, 'then');
    await saveTake(lessonId, exI, blob, { acc, stars });
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    box.innerHTML = '';
    const row = el('div', 'ls-tvn-row');
    if (then && then.at < dayStart.getTime()) {
      box.appendChild(el('div', 'ls-tvn-title', '🎧 Then vs Now: hear how much you’ve grown!'));
      const d = new Date(then.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      row.append(this._playBtn(`▶ Then (${d})`, then.blob), this._playBtn('▶ Now', blob));
    } else {
      box.appendChild(el('div', 'ls-tvn-title', '🎧 I saved your playing!'));
      row.appendChild(this._playBtn('▶ Hear yourself', blob));
      box.appendChild(row);
      box.appendChild(el('div', 'ls-tvn-sub', 'Come back another day to compare Then vs Now.'));
      box.classList.remove('hidden');
      return;
    }
    box.appendChild(row);
    box.classList.remove('hidden');
  }

  _playBtn(text, blob) {
    const b = el('button', 'ls-btn tvn', text);
    b.addEventListener('click', () => {
      const playing = b.classList.contains('playing');
      this._stopAudio();
      if (playing) return;
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      a.volume = Math.min(1, 0.4 + this.settings.volume);
      this._audio = { a, url, b };
      b.classList.add('playing');
      a.addEventListener('ended', () => this._stopAudio());
      a.play().catch(() => this._stopAudio());
    });
    return b;
  }

  _stopAudio() {
    if (!this._audio) return;
    const { a, url, b } = this._audio;
    this._audio = null;
    a.pause();
    URL.revokeObjectURL(url);
    b.classList.remove('playing');
  }

  /** Pause practice when leaving the tab. */
  pause() {
    this._flushPractice();
    if (this.active) {
      this._stopRun();
      this._prepareExercise();
    }
    this._stopDrone();
  }

  resume() {
    if (this.listening && this.settings.drone) this._startDrone();
  }
}
