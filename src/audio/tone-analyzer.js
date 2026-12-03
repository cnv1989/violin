/**
 * Tone analyzer for bowing feedback ("Bow Coach").
 *
 * The microphone can't see the bow, but where the bow touches the string
 * (its *contact point*) and how much weight it uses change the sound in
 * well-known ways:
 *
 *   near the fingerboard (sul tasto) → few upper harmonics: soft, flute-like
 *   the sweet spot                   → balanced harmonics: full, clear
 *   near the bridge (sul ponticello) → strong upper harmonics: bright, glassy
 *   too much weight / too slow       → noise between harmonics: scratchy
 *   too little weight / too fast     → weak, breathy, unstable: airy
 *
 * For every frame we measure the harmonics of the detected note
 * (Goertzel filters at k·f0), and derive:
 *   brightness  – energy-weighted harmonic centroid (in harmonic numbers)
 *   harmonicity – share of the signal that is harmonic (1 = pure, 0 = noise)
 *   steadiness  – how even the loudness is over the last second
 * Brightness is then mapped onto the "bow highway" between bridge and
 * fingerboard using per-player calibration (or sensible defaults).
 */

const CAL_KEY = 'vaw.bowcoach.calibration.v1';
export const DEFAULT_CAL = { tasto: 1.5, sweet: 2.4, bridge: 3.8, clean: 0.75, calibrated: false };

export function loadCalibration() {
  try {
    const raw = localStorage.getItem(CAL_KEY);
    return raw ? { ...DEFAULT_CAL, ...JSON.parse(raw) } : { ...DEFAULT_CAL };
  } catch {
    return { ...DEFAULT_CAL };
  }
}

export function saveCalibration(cal) {
  try { localStorage.setItem(CAL_KEY, JSON.stringify(cal)); } catch { /* ignore */ }
}

const N = 2048;
let hann = null;

function goertzelPower(x, offset, n, freq, sampleRate) {
  const w = (2 * Math.PI * freq) / sampleRate;
  const coeff = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < n; i++) {
    const s0 = x[offset + i] * hann[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return s1 * s1 + s2 * s2 - coeff * s1 * s2;
}

export class ToneAnalyzer {
  constructor() {
    this.cal = loadCalibration();
    this._levels = []; // [{t, rms}]
    this._smooth = null;
    this.reset();
  }

  reset() {
    this._levels = [];
    this._smooth = null;
    this.last = null;
  }

  setCalibration(cal) {
    this.cal = { ...cal };
    saveCalibration(this.cal);
  }

  /**
   * Analyse one frame.
   * @param {Float32Array} data  time-domain samples (most recent last)
   * @param {number} sampleRate
   * @param {number|null} f0     detected pitch (Hz) or null
   * @returns {object|null} analysis (also stored as this.last)
   */
  analyze(data, sampleRate, f0) {
    const now = performance.now();
    if (!data || data.length < N) return (this.last = null);
    if (!hann) {
      hann = new Float32Array(N);
      for (let i = 0; i < N; i++) hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
    }
    const off = data.length - N;
    let sumSq = 0;
    let winSq = 0;
    for (let i = 0; i < N; i++) {
      const v = data[off + i];
      sumSq += v * v;
      const wv = v * hann[i];
      winSq += wv * wv;
    }
    const rms = Math.sqrt(sumSq / N);
    const db = 20 * Math.log10(rms + 1e-9);

    // Loudness history for steadiness (only while a note is sounding)
    if (f0 && db > -55) this._levels.push({ t: now, rms });
    else if (!f0) this._levels = [];
    while (this._levels.length && now - this._levels[0].t > 1200) this._levels.shift();

    if (!f0 || db < -55 || f0 > 1400) {
      this.last = { sounding: !!f0 && db >= -55, tooHigh: !!f0 && f0 > 1400, db, rms };
      return this.last;
    }

    // Harmonic energies up to ~7 kHz (for harmonicity); brightness uses the
    // first 8 harmonics only, so it's comparable from note to note.
    const kMax = Math.max(3, Math.min(40, Math.floor(Math.min(7000, 0.45 * sampleRate) / f0)));
    const kBright = Math.min(8, kMax);
    let harmE = 0;
    let brightE = 0;
    let num = 0;
    for (let k = 1; k <= kMax; k++) {
      const p = goertzelPower(data, off, N, f0 * k, sampleRate);
      const e = (3 * p) / N; // energy of a windowed sinusoid at that frequency
      harmE += e;
      if (k <= kBright) { brightE += e; num += k * e; }
    }
    const harmonicity = Math.max(0, Math.min(1, harmE / (winSq + 1e-12)));
    const brightness = brightE > 0 ? num / brightE : 1;

    // Steadiness: coefficient of variation of loudness over ~1 s
    let steadiness = null;
    if (this._levels.length > 20 && now - this._levels[0].t > 700) {
      const vals = this._levels.map(l => l.rms);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
      steadiness = Math.max(0, Math.min(1, 1 - (sd / (mean + 1e-9)) / 0.35));
    }

    // Smooth the brightness/harmonicity a little so the needle doesn't jitter
    const s = this._smooth;
    const a = 0.25;
    this._smooth = s
      ? { brightness: s.brightness + a * (brightness - s.brightness), harmonicity: s.harmonicity + a * (harmonicity - s.harmonicity) }
      : { brightness, harmonicity };

    const lanePos = this.lanePosition(this._smooth.brightness);
    const h = this._smooth.harmonicity;
    let quality = 'clean';
    // Thresholds scale with how clean the player's best calibrated tone was
    // (rooms, mics and violins differ).
    const ref = Math.max(0.5, Math.min(0.95, this.cal.clean ?? 0.75));
    if (h < ref * 0.55) quality = db > -32 ? 'scratchy' : 'airy';
    else if (h < ref * 0.8) quality = 'rough';

    const lane = lanePos < 0.3 ? 'bridge' : lanePos > 0.7 ? 'tasto' : 'sweet';
    this.last = {
      sounding: true,
      db, rms, f0,
      brightness: this._smooth.brightness,
      harmonicity: h,
      steadiness,
      lanePos,   // 0 = at the bridge … 1 = over the fingerboard
      lane,      // 'bridge' | 'sweet' | 'tasto'
      quality,   // 'clean' | 'rough' | 'scratchy' | 'airy'
    };
    return this.last;
  }

  /** Map brightness to 0 (bridge) … 1 (fingerboard) using the calibration. */
  lanePosition(b) {
    const { tasto, sweet, bridge } = this.cal;
    let p;
    if (b >= sweet) p = 0.5 - 0.35 * (b - sweet) / Math.max(0.2, bridge - sweet);
    else p = 0.5 + 0.35 * (sweet - b) / Math.max(0.2, sweet - tasto);
    return Math.max(0.04, Math.min(0.96, p));
  }
}

/** Short, kid-friendly advice for a tone analysis. */
export function toneAdvice(t) {
  if (!t || !t.sounding) return { text: 'Play a long note so I can listen to your bow.', mood: '' };
  if (t.tooHigh) return { text: 'This note is too high for the Bow Coach to judge.', mood: '' };
  if (t.quality === 'scratchy') return { text: 'Scratchy! Use a little less weight, or a bit more bow speed.', mood: 'bad' };
  if (t.quality === 'airy') return { text: 'Airy and whispery. Sink more arm weight into the string.', mood: 'bad' };
  if (t.lane === 'bridge') return { text: 'Very bright and glassy: the bow is drifting towards the bridge.', mood: 'warn' };
  if (t.lane === 'tasto') return { text: 'Soft and flutey: the bow is drifting over the fingerboard.', mood: 'warn' };
  if (t.steadiness != null && t.steadiness < 0.45) return { text: 'Good spot! Now keep the bow speed even so the sound stays steady.', mood: 'warn' };
  if (t.quality === 'rough') return { text: 'Nearly there. Keep the bow straight, parallel to the bridge.', mood: 'warn' };
  return { text: 'Beautiful tone! Right in the sweet spot.', mood: 'good' };
}
