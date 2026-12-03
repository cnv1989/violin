import { LEVELS, ALL_LESSONS } from './curriculum.js';

/**
 * Lesson progress in localStorage: best stars / accuracy per exercise,
 * practice counts, and lesson settings. A lesson is complete when every
 * exercise has at least one star; completing a lesson unlocks the next one.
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

export function isLessonUnlocked(lessonId) {
  if (getLessonSettings().unlockAll) return true;
  const idx = ALL_LESSONS.findIndex(x => x.lesson.id === lessonId);
  if (idx <= 0) return true;
  return isLessonComplete(ALL_LESSONS[idx - 1].lesson);
}

/** The first unlocked lesson that isn't complete (or the last lesson). */
export function nextLesson() {
  for (const entry of ALL_LESSONS) {
    if (!isLessonComplete(entry.lesson)) return isLessonUnlocked(entry.lesson.id) ? entry : null;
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
    ...load(SETTINGS_KEY, {}),
  };
}

export function saveLessonSettings(s) {
  save(SETTINGS_KEY, s);
}
