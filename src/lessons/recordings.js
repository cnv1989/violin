/**
 * "Then vs Now": recordings of practice runs, kept in IndexedDB.
 *
 * For every exercise we keep the very first recorded take ("then") and the
 * most recent one ("now"), so a child can hear how much they've improved.
 */

const DB_NAME = 'vaw-recordings';
const STORE = 'takes';
let dbp = null;

function db() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no indexedDB')); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}

function tx(mode, fn) {
  return db().then(d => new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(out instanceof IDBRequest ? out.result : out);
    t.onerror = () => reject(t.error);
  }));
}

const key = (lessonId, ex, which) => `${lessonId}#${ex}#${which}`;

/** Save a take. The first ever take is kept as "then"; every take becomes "now". */
export async function saveTake(lessonId, ex, blob, info = {}) {
  if (!blob || !blob.size) return;
  const rec = { blob, type: blob.type, at: Date.now(), ...info };
  try {
    const first = await getTake(lessonId, ex, 'then');
    await tx('readwrite', (s) => {
      if (!first) s.put(rec, key(lessonId, ex, 'then'));
      s.put(rec, key(lessonId, ex, 'now'));
    });
  } catch { /* storage unavailable: ignore */ }
}

export async function getTake(lessonId, ex, which) {
  try {
    return await tx('readonly', s => s.get(key(lessonId, ex, which))) || null;
  } catch {
    return null;
  }
}

/** Records the microphone while an exercise is played. */
export class TakeRecorder {
  constructor() {
    this.rec = null;
  }

  static supported() {
    return typeof MediaRecorder !== 'undefined';
  }

  start(stream) {
    this.cancel();
    if (!stream || !TakeRecorder.supported() || !stream.active) return false;
    try {
      const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = types.find(t => MediaRecorder.isTypeSupported?.(t));
      this.rec = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 48000 } : undefined);
      const chunks = [];
      this.rec._chunks = chunks;
      this.rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
      this.rec.start(1000);
      return true;
    } catch {
      this.rec = null;
      return false;
    }
  }

  /** Stop and resolve with the recorded Blob (or null). */
  stop() {
    const rec = this.rec;
    this.rec = null;
    if (!rec || rec.state === 'inactive') return Promise.resolve(null);
    return new Promise((resolve) => {
      const chunks = rec._chunks;
      rec.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) : null);
      try { rec.stop(); } catch { resolve(null); }
    });
  }

  cancel() {
    if (this.rec && this.rec.state !== 'inactive') {
      this.rec.onstop = null;
      try { this.rec.stop(); } catch { /* ignore */ }
    }
    this.rec = null;
  }
}
