import { LEVELS, ALL_LESSONS } from './curriculum.js';

/**
 * Lesson progress in localStorage: best stars / accuracy per exercise,
 * practice counts, and lesson settings. A lesson is complete when every
 * exercise has at least one star. Any lesson can be chosen; the order is a suggestion.
 */

const KEY = 'vaw.lessons.progress.v1';
const SETTINGS_KEY = 'vaw.lessons.settings.v1';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

let progress = load(KEY, {});

const exKey = (lessonId, i) => `${lessonId}#${i}`;

export function getExercise(lessonId, i) {
  return progress[exKey(lessonId, i)] || { stars: 0, best: 0, plays: 0, last: 0 };
}

/** Record a finished run. Returns { improved, record }. */
export function recordRun(lessonId, i, accuracy, stars) {
  const prev = getExercise(lessonId, i);
  const record = {
    stars: Math.max(prev.stars, stars),
    best: Math.max(prev.best, accuracy),
    plays: prev.plays + 1,
    last: Date.now(),
  };
  progress[exKey(lessonId, i)] = record;
  save(KEY, progress);
  return { improved: stars > prev.stars || accuracy > prev.best, record };
}

export function lessonStars(lesson) {
  let got = 0;
  lesson.exercises.forEach((_, i) => { got += getExercise(lesson.id, i).stars; });
  return { got, max: lesson.exercises.length * 3 };
}

export function isLessonComplete(lesson) {
  return lesson.exercises.every((_, i) => getExercise(lesson.id, i).stars >= 1);
}

/** Every lesson can be chosen at any time; the course order is only a suggestion. */
export function isLessonUnlocked(_lessonId) {
  return true;
}

/** Lessons the child has got to in the suggested order, or has tried. */
function isLessonReached(entry, nextIdx) {
  const idx = ALL_LESSONS.indexOf(entry);
  return idx <= nextIdx || entry.lesson.exercises.some((_, i) => getExercise(entry.lesson.id, i).last > 0);
}

/** The suggested next lesson: the first one that isn't complete (or the last lesson). */
export function nextLesson() {
  for (const entry of ALL_LESSONS) {
    if (!isLessonComplete(entry.lesson)) return entry;
  }
  return ALL_LESSONS[ALL_LESSONS.length - 1];
}

export function levelProgress(level) {
  const done = level.lessons.filter(isLessonComplete).length;
  return { done, total: level.lessons.length };
}

export function overallProgress() {
  let done = 0;
  let stars = 0;
  let maxStars = 0;
  for (const level of LEVELS) {
    for (const lesson of level.lessons) {
      if (isLessonComplete(lesson)) done++;
      const s = lessonStars(lesson);
      stars += s.got;
      maxStars += s.max;
    }
  }
  return { done, total: ALL_LESSONS.length, stars, maxStars };
}

export function resetLessonProgress() {
  progress = {};
  save(KEY, progress);
}

export function getLessonSettings() {
  return {
    unlockAll: false,
    waitMode: false,    // force "wait for me" even on tempo exercises
    tempoPct: 100,
    drone: false,
    click: true,
    volume: 0.5,
    showNames: true,    // letter names under the staff
    dailyGoal: 10,      // minutes
    rewardSounds: true, // chimes for Great / Golden notes
    ...load(SETTINGS_KEY, {}),
  };
}

export function saveLessonSettings(s) {
  save(SETTINGS_KEY, s);
}

// ───────────── Daily practice: minutes, streak and today's plan ─────────────

const PRACTICE_KEY = 'vaw.lessons.practice.v1';
let practice = load(PRACTICE_KEY, { days: {}, plans: {} });

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Add practice time (ms) to today. */
export function recordPractice(ms) {
  if (!(ms > 0)) return;
  const k = todayKey();
  practice.days[k] = (practice.days[k] || 0) + ms;
  save(PRACTICE_KEY, practice);
}

export function practiceStats() {
  const goalMin = getLessonSettings().dailyGoal || 10;
  const todayMin = (practice.days[todayKey()] || 0) / 60000;
  // Streak: consecutive days with ≥ 1 minute, counting back from today
  // (or from yesterday if today hasn't started yet).
  let streak = 0;
  const d = new Date();
  if ((practice.days[todayKey(d)] || 0) < 60000) d.setDate(d.getDate() - 1);
  while ((practice.days[todayKey(d)] || 0) >= 60000) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return { todayMin, goalMin, streak };
}

/**
 * Today's practice plan (fixed for the day):
 *  1. warm-up: a bow-tone exercise (Bow Coach) on open strings
 *  2. review: two earlier exercises with the fewest stars / longest ago
 *  3. new: the next exercise of the current lesson
 */
export function todayPlan() {
  const k = todayKey();
  let plan = practice.plans[k];
  if (!plan) {
    const items = [];
    const nextIdx = ALL_LESSONS.indexOf(nextLesson());
    const reached = ALL_LESSONS.filter(e => isLessonReached(e, nextIdx));
    const bow = reached.filter(e => e.lesson.exercises.some(x => x.check === 'tone' || x.check === 'steady'));
    const warm = bow[bow.length - 1] || ALL_LESSONS[0];
    const wi = Math.max(0, warm.lesson.exercises.findIndex(x => x.check === 'tone' || x.check === 'steady'));
    items.push({ kind: 'warmup', lessonId: warm.lesson.id, ex: wi });

    const next = nextLesson();
    const done = ALL_LESSONS.filter(e => isLessonComplete(e.lesson) && e !== next && e !== warm);
    const pool = [];
    for (const e of done) {
      e.lesson.exercises.forEach((_, i) => {
        const r = getExercise(e.lesson.id, i);
        pool.push({ lessonId: e.lesson.id, ex: i, score: r.stars * 10 + (Date.now() - r.last < 86400000 ? 15 : 0) - Math.min(10, (Date.now() - r.last) / 86400000) });
      });
    }
    pool.sort((a, b) => a.score - b.score);
    const seen = new Set();
    for (const p of pool) {
      if (seen.has(p.lessonId)) continue;
      seen.add(p.lessonId);
      items.push({ kind: 'review', lessonId: p.lessonId, ex: p.ex });
      if (seen.size >= 2) break;
    }
    if (next) {
      let ni = next.lesson.exercises.findIndex((_, i) => getExercise(next.lesson.id, i).stars < 1);
      if (ni < 0) ni = 0;
      items.push({ kind: 'new', lessonId: next.lesson.id, ex: ni });
    }
    const uniq = items.filter((it, i) => items.findIndex(o => o.lessonId === it.lessonId && o.ex === it.ex) === i);
    plan = { items: uniq.map(it => ({ ...it, done: false })) };
    practice.plans = { [k]: plan }; // keep only today's plan
    save(PRACTICE_KEY, practice);
  }
  return plan.items;
}

/** Mark matching plan items done after a successful run. */
export function markPlanProgress(lessonId, ex) {
  const plan = practice.plans[todayKey()];
  if (!plan) return false;
  let changed = false;
  for (const it of plan.items) {
    if (!it.done && it.lessonId === lessonId && it.ex === ex) { it.done = true; changed = true; }
  }
  if (changed) save(PRACTICE_KEY, practice);
  return changed;
}

export function resetTodayPlan() {
  delete practice.plans[todayKey()];
  save(PRACTICE_KEY, practice);
}
