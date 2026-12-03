import { scale, arpeggio, brokenThirds, brokenOctaves, chromatic, times, eachTimes } from './generators.js';

/**
 * The lesson curriculum: five levels from first bow strokes to master.
 *
 * Level   → { id, title, subtitle, tolerance (cents), lessons }
 * Lesson  → { id, title, summary, tips[], exercises[] }
 * Exercise→ {
 *   title, notes (see notation.js), reps (times through), bpm,
 *   mode: 'hold'  – the app waits for you to play each note in tune
 *         'tempo' – notes move on with the metronome; play in time,
 *   beats (default note length), holdSec (hold-mode sustain),
 *   check: 'vibrato' | 'double' | 'harmonic'
 *          | 'tone'   – Bow Coach: the sound must come from `lane`
 *                       ('sweet' | 'tasto' | 'bridge') and be clean
 *          | 'steady' – Bow Coach: clean tone with an even bow
 *          | 'bowzones' – whole bows split into 4 zones: counts 1-2-3-4
 *                       down-bow (frog → tip), 5-6-7-8 up-bow (tip → frog);
 *                       each note is one stroke and is checked for an even
 *                       sound in every zone (always played in tempo),
 *   reading: true  – note-reading practice: names are hidden until played,
 *   meter / pickup – time signature (beats per bar) and pickup beats for the staff,
 *   minPos / maxPos (restrict hand positions), tol (cents override), tip
 * }
 */

const ex = (title, notes, opts = {}) => ({ title, notes, reps: 4, bpm: 60, mode: 'hold', ...opts });

// ─────────────────────────────── Level 1 ───────────────────────────────

const beginner = {
  id: 'beginner',
  title: 'Beginner',
  subtitle: 'Open strings, first fingers and first songs',
  tolerance: 40,
  lessons: [
    {
      id: 'b-hello',
      title: 'Hello, Violin!',
      summary: 'Meet your violin and bow, learn the names of the four strings, and make your very first sounds.',
      tips: [
        'Stand or sit tall. The violin rests on your left shoulder, held by your jaw, not squeezed.',
        'String names from low to high: G – D – A – E. Remember them with "Good Dogs Always Eat".',
        'Make a soft "bunny" bow hold: thumb bent under the stick, fingers draped over the top.',
        'It\'s fine to pluck (pizzicato) first. Use your right index finger over the fingerboard.',
      ],
      exercises: [
        ex('Say hello to each string', 'G3:2 D4:2 A4:2 E5:2', { reps: 3, holdSec: 0.6, tol: 50 }),
        ex('Find the A string', 'A4:2', { reps: 6, holdSec: 0.8, tol: 50 }),
      ],
    },
    {
      id: 'b-a-string',
      title: 'The A String',
      summary: 'Your first sound. Bow the open A string with long, even strokes.',
      tips: [
        'Hold the bow loosely, with a bent thumb opposite your middle finger.',
        'Keep the bow halfway between the bridge and the fingerboard, parallel to the bridge.',
        'Let the weight of your arm sink into the string. Don\'t press.',
      ],
      exercises: [
        ex('Long open A', 'A4:4', { reps: 8, holdSec: 2 }),
        ex('A-string rhythm', 'A4 A4 A4 A4 A4:2 A4:2 A4:4', { mode: 'tempo', reps: 4, bpm: 60 }),
      ],
    },
    {
      id: 'b-bow-highway',
      title: 'The Bow Highway',
      summary: 'Between the bridge and the fingerboard is a five-lane highway. Drive your bow in the middle lane: the sweet spot.',
      tips: [
        'Lane 1 is right next to the bridge, lane 5 is over the fingerboard. Lane 3 is the sweet spot.',
        'Keep the bow parallel to the bridge, like a train on its tracks.',
        'The Bow Coach listens to your sound and shows where your bow seems to be. Calibrate it once first!',
      ],
      exercises: [
        ex('Sweet spot on A', 'A4:4', { reps: 6, holdSec: 2, check: 'tone', lane: 'sweet' }),
        ex('Sweet spot on D', 'D4:4', { reps: 6, holdSec: 2, check: 'tone', lane: 'sweet' }),
        ex('Smooth and even', 'A4:4 D4:4', { reps: 4, holdSec: 2.5, check: 'steady' }),
      ],
    },
    {
      id: 'b-e-string',
      title: 'The E String',
      summary: 'The highest, brightest string. Lower your bow arm slightly to reach it.',
      tips: [
        'Your bow arm sits at a different height for each string: highest for E, lowest for G.',
        'The E string is thin, so use a little less weight than on A.',
      ],
      exercises: [
        ex('Long open E', 'E5:4', { reps: 8, holdSec: 2 }),
        ex('E-string rhythm', 'E5 E5 E5 E5 E5:2 E5:2 E5:4', { mode: 'tempo', reps: 4 }),
        ex('A and E', 'A4:2 E5:2', { reps: 6 }),
      ],
    },
    {
      id: 'b-d-string',
      title: 'The D String',
      summary: 'Move your bow arm up a level to the warm D string.',
      tips: ['Raise the elbow together with the hand when you move to a lower string.'],
      exercises: [
        ex('Long open D', 'D4:4', { reps: 8, holdSec: 2 }),
        ex('D-string rhythm', 'D4 D4 D4 D4 D4:2 D4:2 D4:4', { mode: 'tempo', reps: 4 }),
        ex('D and A', 'D4:2 A4:2', { reps: 6 }),
      ],
    },
    {
      id: 'b-g-string',
      title: 'The G String',
      summary: 'The lowest, darkest string. It needs the most arm weight and the slowest bow.',
      tips: ['Raise your arm the most for the G string. Avoid touching the D string by accident.'],
      exercises: [
        ex('Long open G', 'G3:4', { reps: 8, holdSec: 2 }),
        ex('G-string rhythm', 'G3 G3 G3 G3 G3:2 G3:2 G3:4', { mode: 'tempo', reps: 4 }),
        ex('G and D', 'G3:2 D4:2', { reps: 6 }),
      ],
    },
    {
      id: 'b-crossings',
      title: 'Open String Crossings',
      summary: 'Move smoothly between neighbouring strings using only your arm level.',
      tips: [
        'Prepare the new arm level just before the string change.',
        'Keep the bow speed steady through the crossing.',
      ],
      exercises: [
        ex('Open string ladder', 'G3 D4 A4 E5 E5 A4 D4 G3', { reps: 6, beats: 2 }),
        ex('Pairs in time', 'G3 G3 D4 D4 A4 A4 E5 E5 | E5 E5 A4 A4 D4 D4 G3 G3', { mode: 'tempo', reps: 4, bpm: 66 }),
        ex('Skipping strings', 'G3 A4 D4 E5 | E5 D4 A4 G3', { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'b-reading-open',
      title: 'Reading Music: Open Strings',
      summary: 'Find each open string on the staff. The letter names are hidden. Read the note, then play it!',
      tips: [
        'Open E sits in the top space of the staff. Open A is in the second space from the bottom.',
        'Open D hangs just below the staff. Open G is way down, under two little ledger lines.',
        'Stuck? After a few seconds the app shows you a hint.',
      ],
      exercises: [
        ex('A or E?', 'A4:2 E5:2 E5:2 A4:2 E5:2 A4:2 A4:2 E5:2', { reps: 2, reading: true, holdSec: 0.6 }),
        ex('D or A?', 'D4:2 A4:2 A4:2 D4:2 D4:2 A4:2 D4:2 A4:2', { reps: 2, reading: true, holdSec: 0.6 }),
        ex('All four strings', 'G3:2 E5:2 D4:2 A4:2 E5:2 G3:2 A4:2 D4:2', { reps: 2, reading: true, holdSec: 0.6 }),
      ],
    },
    {
      id: 'b-long-tones',
      title: 'Long Tones & Bow Control',
      summary: 'A beautiful tone comes from a steady bow. Hold each open string for a full bow.',
      tips: [
        'Divide the bow evenly: reach the middle exactly halfway through the note.',
        'Listen for a clear sound with no scratch or whistle.',
      ],
      exercises: [
        ex('Four slow bows', 'G3:4 D4:4 A4:4 E5:4', { reps: 3, holdSec: 4 }),
        ex('Whole-bow rhythm', 'G3:4 D4:4 A4:4 E5:4 E5:4 A4:4 D4:4 G3:4', { mode: 'tempo', reps: 2, bpm: 60 }),
      ],
    },
    {
      id: 'b-bow-zones',
      title: 'Whole Bows: 4 Bow Zones',
      summary: 'Split the bow into four zones: frog, lower middle, upper middle, tip. Count 1-2-3-4 going down-bow, one zone per count, then 5-6-7-8 coming back up.',
      tips: [
        'Before you start, find the four zones on your bow. Your teacher may mark them with little stickers or tape.',
        'Down-bow (⊓) on 1-2-3-4: from the frog to the tip. Up-bow (V) on 5-6-7-8: from the tip back to the frog.',
        'Move the same distance on every count. The orange dot shows where the string should be on the bow.',
        'Keep the sound the same from frog to tip: use a little more weight near the tip, a little less at the frog.',
      ],
      exercises: [
        ex('Open A, 8 counts', 'A4:4 A4:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 3 }),
        ex('Open D, 8 counts', 'D4:4 D4:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 3 }),
        ex('Open E and G', 'E5:4 E5:4 G3:4 G3:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
        ex('All four strings', 'G3:4 G3:4 D4:4 D4:4 A4:4 A4:4 E5:4 E5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 1 }),
      ],
    },
    {
      id: 'b-first-finger',
      title: 'First Finger',
      summary: 'Place your first finger a whole step above each open string.',
      tips: [
        'Keep your left wrist straight and your fingertips curved.',
        'Press with the fingertip just enough to stop the string.',
        'On the A string, first finger plays B. On E it plays F♯, on D it plays E, on G it plays A.',
      ],
      exercises: [
        ex('A string: A–B', 'A4 B4 A4 B4', { reps: 6, beats: 2 }),
        ex('E string: E–F♯', 'E5 F#5 E5 F#5', { reps: 6, beats: 2 }),
        ex('D string: D–E', 'D4 E4@D D4 E4@D', { reps: 6, beats: 2 }),
        ex('G string: G–A', 'G3 A3 G3 A3', { reps: 6, beats: 2 }),
      ],
    },
    {
      id: 'b-second-finger',
      title: 'Second Finger (High 2)',
      summary: 'Second finger goes right next to third finger’s spot, a whole step above first finger.',
      tips: [
        'In D and A major, second finger is "high": C♯ on A, F♯ on D, B on G, G♯ on E.',
        'Leave first finger down while you add second finger.',
      ],
      exercises: [
        ex('A string: A B C♯', 'A4 B4 C#5 B4', { reps: 6, beats: 2 }),
        ex('D string: D E F♯', 'D4 E4@D F#4 E4@D', { reps: 6, beats: 2 }),
        ex('E string: E F♯ G♯', 'E5 F#5 G#5 F#5', { reps: 4, beats: 2 }),
        ex('G string: G A B', 'G3 A3 B3 A3', { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'b-hot-cross-buns',
      title: 'First Song: Hot Cross Buns',
      summary: 'Your first melody, on the A string with fingers 0–1–2.',
      tips: ['Count steadily. Each short note gets half a beat.'],
      exercises: [
        ex('Slowly, note by note', 'C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2', { reps: 3 }),
        ex('In time', 'C#5 B4 A4:2 | C#5 B4 A4:2 | A4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 | C#5 B4 A4:2', { mode: 'tempo', reps: 3, bpm: 72 }),
      ],
    },
    {
      id: 'b-reading-a',
      title: 'Reading Music: A-String Notes',
      summary: 'A, B and C♯ on the staff. Each finger moves the note up one line or space.',
      tips: [
        'A is in a space, B is on the middle line, C♯ is in the next space up (with a sharp sign ♯).',
        'Notes going up the staff = fingers going down onto the string.',
      ],
      exercises: [
        ex('A, B, C♯', 'A4:2 B4:2 C#5:2 B4:2 A4:2 C#5:2 B4:2 A4:2', { reps: 2, reading: true, holdSec: 0.6 }),
        ex('Add open E', 'E5:2 C#5:2 A4:2 B4:2 E5:2 B4:2 C#5:2 A4:2', { reps: 2, reading: true, holdSec: 0.6 }),
      ],
    },
    {
      id: 'b-third-finger',
      title: 'Third Finger',
      summary: 'Third finger sits a half step above high second finger: D on A, G on D, C on G, A on E.',
      tips: [
        'Third finger on A (D) should match the open D string an octave higher. Listen for that ring.',
        'Keep fingers 1 and 2 down while you place 3.',
      ],
      exercises: [
        ex('A string: up to D', 'A4 B4 C#5 D5 C#5 B4', { reps: 4, beats: 2 }),
        ex('D string: up to G', 'D4 E4@D F#4 G4 F#4 E4@D', { reps: 4, beats: 2 }),
        ex('Ringing D: open D, then 3rd finger D', 'D4:2 D5:2', { reps: 6 }),
      ],
    },
    {
      id: 'b-octaves',
      title: 'Octaves with Whole Bows',
      summary: 'Play an open string for 8 counts, then the same note an octave higher with your finger for 8 counts, using all four bow zones each time.',
      tips: [
        'An octave is the same note, higher. Open D and 3rd finger D on the A string are an octave apart.',
        'When the octave is in tune, the open string underneath rings along with it. Listen for that ring!',
        '1-2-3-4 down-bow, 5-6-7-8 up-bow, just like the bow-zone lesson.',
      ],
      exercises: [
        ex('D octave: open D → 3rd finger on A', 'D4:4 D4:4 D5:4 D5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
        ex('G octave: open G → 3rd finger on D', 'G3:4 G3:4 G4:4 G4:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
        ex('A octave: open A → 3rd finger on E', 'A4:4 A4:4 A5:4 A5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
        ex('E octave: 1st finger on D → open E', 'E4@D:4 E4@D:4 E5:4 E5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
        ex('All four octaves', 'G3:4 G3:4 G4:4 G4:4 D4:4 D4:4 D5:4 D5:4 A4:4 A4:4 A5:4 A5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 1 }),
      ],
    },
    {
      id: 'b-mary-lamb',
      title: 'Mary Had a Little Lamb',
      summary: 'A classic tune for practising fingers 1, 2 and 3 on the A string.',
      tips: ['Let each finger fall from above onto the string, like a hammer.'],
      exercises: [
        ex('Slowly', 'C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4', { reps: 2 }),
        ex('In time', 'C#5 B4 A4 B4 | C#5 C#5 C#5:2 | B4 B4 B4:2 | C#5 E5 E5:2 | C#5 B4 A4 B4 | C#5 C#5 C#5 C#5 | B4 B4 C#5 B4 | A4:4', { mode: 'tempo', reps: 2, bpm: 80 }),
      ],
    },
    {
      id: 'b-d-major',
      title: 'D Major Scale',
      summary: 'Your first scale: D string and A string, fingers 0-1-2-3.',
      tips: [
        'The half steps are between 2 and 3 on each string: F♯–G and C♯–D. Keep those fingers touching.',
        'Practise slowly with a drone in your ear. Play each note four times to settle the hand.',
      ],
      exercises: [
        ex('Four on each note', eachTimes(scale('D4', 'major', 1, { up: true, down: false }), 4), { reps: 1, bpm: 80 }),
        ex('Up and down', scale('D4'), { reps: 4, beats: 2 }),
        ex('In time', scale('D4'), { mode: 'tempo', reps: 4, bpm: 72 }),
      ],
    },
    {
      id: 'b-twinkle',
      title: 'Twinkle, Twinkle, Little Star',
      summary: 'A tune that uses the A and E strings with fingers up to 2.',
      tips: ['Watch the string crossing between A and E: move the arm, not the wrist.'],
      exercises: [
        ex('Slowly', 'A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2', { reps: 2 }),
        ex('In time', 'A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | E5 E5 D5 D5 C#5 C#5 B4:2 | A4 A4 E5 E5 F#5 F#5 E5:2 | D5 D5 C#5 C#5 B4 B4 A4:2', { mode: 'tempo', reps: 2, bpm: 80 }),
      ],
    },
    {
      id: 'b-a-major',
      title: 'A Major Scale',
      summary: 'The same finger pattern, moved over to the A and E strings.',
      tips: ['Half steps fall between 2 and 3 again: C♯–D and G♯–A.'],
      exercises: [
        ex('Up and down', scale('A4'), { reps: 4, beats: 2 }),
        ex('In time', scale('A4'), { mode: 'tempo', reps: 4, bpm: 76 }),
      ],
    },
    {
      id: 'b-fourth-finger',
      title: 'Fourth Finger',
      summary: 'Your little finger plays the same note as the next open string.',
      tips: [
        'Keep the 4th finger curved. Let the hand lean towards it rather than stretching.',
        'Check it against the open string: the two should sound identical.',
      ],
      exercises: [
        ex('A string 4 = open E', 'E5@A:2 E5:2', { reps: 6 }),
        ex('D string 4 = open A', 'A4@D:2 A4:2', { reps: 6 }),
        ex('G string 4 = open D', 'D4@G:2 D4:2', { reps: 6 }),
        ex('Walk up with 4', 'A4 B4 C#5 D5 E5@A D5 C#5 B4', { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'b-ode-to-joy',
      title: 'Ode to Joy',
      summary: 'Beethoven’s famous theme in D major. The graduation piece for Level 1.',
      tips: ['Notice the dotted rhythm at the end of each phrase: long–short–long.'],
      exercises: [
        ex('Slowly', 'F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2', { reps: 2 }),
        ex('In time', 'F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | F#4:1.5 E4@D:0.5 E4@D:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4@D | D4 D4 E4@D F#4 | E4@D:1.5 D4:0.5 D4:2', { mode: 'tempo', reps: 3, bpm: 84 }),
      ],
    },
  ],
};

// ─────────────────────────────── Level 2 ───────────────────────────────

const elementary = {
  id: 'elementary',
  title: 'Elementary',
  subtitle: 'Finger patterns, all four strings, rhythm and new keys',
  tolerance: 30,
  lessons: [
    {
      id: 'e-g-major',
      title: 'G Major Scale, Two Octaves',
      summary: 'Use all four strings in one scale: from open G up to G on the E string.',
      tips: ['On the E string, second finger is LOW (G natural), touching first finger.'],
      exercises: [
        ex('One octave', scale('G3'), { reps: 4, beats: 2 }),
        ex('Two octaves', scale('G3', 'major', 2), { reps: 3 }),
        ex('Two octaves in time', scale('G3', 'major', 2), { mode: 'tempo', reps: 3, bpm: 80 }),
      ],
    },
    {
      id: 'e-low-two',
      title: 'Low Second Finger',
      summary: 'Second finger slides back to touch first finger: C on A, F on D, B♭ on G, G on E.',
      tips: [
        'Practise high and low 2 back to back. Feel the half-step difference.',
        'Low 2 should touch the side of first finger.',
      ],
      exercises: [
        ex('A string: C♯ vs C', 'B4 C#5 B4 C5', { reps: 6, beats: 2 }),
        ex('D string: F♯ vs F', 'E4@D F#4 E4@D F4', { reps: 6, beats: 2 }),
        ex('E string: G♯ vs G', 'F#5 G#5 F#5 G5', { reps: 6, beats: 2 }),
        ex('G string: B vs B♭', 'A3 B3 A3 Bb3', { reps: 6, beats: 2 }),
      ],
    },
    {
      id: 'e-c-major',
      title: 'C Major Scale',
      summary: 'Low 2 on the D and A strings, starting with third finger on the G string.',
      tips: ['C major has no sharps: every 2nd finger is low except on the G string.'],
      exercises: [
        ex('Up and down', scale('C4'), { reps: 4, beats: 2 }),
        ex('In time', scale('C4'), { mode: 'tempo', reps: 4, bpm: 84 }),
      ],
    },
    {
      id: 'e-lightly-row',
      title: 'Lightly Row',
      summary: 'A cheerful folk tune that crosses between the A and E strings.',
      tips: ['Keep the bow close to the next string to make crossings easy.'],
      exercises: [
        ex('Slowly', 'E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4', { reps: 2 }),
        ex('In time', 'E5 C#5 C#5:2 | D5 B4 B4:2 | A4 B4 C#5 D5 | E5 E5 E5:2 | E5 C#5 C#5:2 | D5 B4 B4:2 | A4 C#5 E5 E5 | C#5:4', { mode: 'tempo', reps: 3, bpm: 92 }),
      ],
    },
    {
      id: 'e-bow-lanes',
      title: 'Bow Lanes: Soft and Strong',
      summary: 'Change lanes on purpose. Near the fingerboard sounds soft and gentle, nearer the bridge sounds strong and bright.',
      tips: [
        'For a soft sound, move to lane 4 or 5 and use a lighter, faster bow.',
        'For a strong sound, move to lane 2 and use more arm weight with a slower bow.',
        'Too close to the bridge with too little weight makes a glassy whistle. Find the balance!',
      ],
      exercises: [
        ex('Soft lane (near the fingerboard)', 'A4:4', { reps: 4, holdSec: 2, check: 'tone', lane: 'tasto' }),
        ex('Strong lane (near the bridge)', 'D4:4', { reps: 4, holdSec: 2, check: 'tone', lane: 'bridge' }),
        ex('Back to the sweet spot', 'G3:4 D4:4 A4:4 E5:4', { reps: 2, holdSec: 2, check: 'tone', lane: 'sweet' }),
      ],
    },
    {
      id: 'e-reading-dg',
      title: 'Reading Music: D and G Strings',
      summary: 'Notes below the staff and on the bottom lines: the D and G string notes.',
      tips: [
        'E (D string, 1st finger) is on the bottom line. F♯ is in the first space, G on the second line.',
        'On the G string, A and B are below the staff. C sits on its own ledger line ("middle C").',
      ],
      exercises: [
        ex('D-string notes', 'D4:2 E4@D:2 F#4:2 G4:2 F#4:2 D4:2 G4:2 E4@D:2', { reps: 2, reading: true, holdSec: 0.6 }),
        ex('G-string notes', 'G3:2 A3:2 B3:2 C4:2 B3:2 G3:2 C4:2 A3:2', { reps: 2, reading: true, holdSec: 0.6 }),
      ],
    },
    {
      id: 'e-whole-bow-scales',
      title: 'Whole-Bow Scales',
      summary: 'A slow scale with a whole bow on every note: 4 counts each, alternating down-bow and up-bow, through all four zones.',
      tips: [
        'Change notes exactly at the frog and the tip, without a bump in the sound.',
        'Let each finger land just before the bow change.',
      ],
      exercises: [
        ex('D major, whole bows', 'D4:4 E4:4 F#4:4 G4:4 A4:4 B4:4 C#5:4 D5:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 1 }),
        ex('G major, whole bows', 'G3:4 A3:4 B3:4 C4:4 D4:4 E4:4 F#4:4 G4:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 1 }),
        ex('Octave check: D4 / D5 / D4', 'D4:4 D5:4 D5:4 D4:4', { mode: 'tempo', check: 'bowzones', bpm: 60, reps: 2 }),
      ],
    },
    {
      id: 'e-eighths',
      title: 'Rhythm: Eighth Notes',
      summary: 'Two notes per beat. Use shorter bow strokes in the middle of the bow.',
      tips: ['Count "1-and-2-and". Keep the bow strokes the same length.'],
      exercises: [
        ex('Open strings in eighths', times('A4:0.5', 8) + ' ' + times('E5:0.5', 8) + ' ' + times('D4:0.5', 8) + ' ' + times('G3:0.5', 8), { mode: 'tempo', reps: 2, bpm: 72 }),
        ex('D major in eighths', eachTimes(scale('D4'), 2, 0.5), { mode: 'tempo', reps: 2, bpm: 72 }),
      ],
    },
    {
      id: 'e-dotted',
      title: 'Rhythm: Dotted & Long Notes',
      summary: 'Dotted quarter + eighth, half notes and whole notes. Save bow on the short notes.',
      tips: ['A dotted note lasts one and a half beats. Use more bow for it, less for the short note after it.'],
      exercises: [
        ex('Dotted A major', 'A4:1.5 B4:0.5 C#5:1.5 D5:0.5 E5:1.5 F#5:0.5 G#5:1.5 A5:0.5 | A5:2 E5:2 C#5:2 A4:2', { mode: 'tempo', reps: 3, bpm: 72 }),
        ex('Long and short', 'G3:4 D4:2 D4 D4 A4:3 A4 E5:4', { mode: 'tempo', reps: 3, bpm: 72 }),
      ],
    },
    {
      id: 'e-arpeggios',
      title: 'First Arpeggios',
      summary: 'Arpeggios outline a chord: root, third, fifth, octave.',
      tips: ['Tune each note against the open strings: the root and fifth often match an open string.'],
      exercises: [
        ex('D major', arpeggio('D4'), { reps: 4, beats: 2 }),
        ex('A major', arpeggio('A4'), { reps: 4, beats: 2 }),
        ex('G major, two octaves', arpeggio('G3', 'major', 2), { reps: 3 }),
        ex('In time', arpeggio('G3', 'major', 2), { mode: 'tempo', reps: 3, bpm: 80 }),
      ],
    },
    {
      id: 'e-low-one',
      title: 'Low First Finger & F Major',
      summary: 'First finger moves back a half step: B♭ on A, F on E, E♭ on D.',
      tips: ['Low 1 sits close to the nut. Keep the rest of the hand in place.'],
      exercises: [
        ex('A string: B vs B♭', 'A4 B4 A4 Bb4', { reps: 6, beats: 2 }),
        ex('E string: F♯ vs F', 'E5 F#5 E5 F5', { reps: 6, beats: 2 }),
        ex('F major scale', scale('F4', 'major', 1, { flat: true }), { reps: 4, beats: 2 }),
        ex('B♭ major scale', scale('Bb3', 'major', 1, { flat: true }), { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'e-minor',
      title: 'Minor Scales',
      summary: 'Natural minor scales in A, E and D. They sound darker than major.',
      tips: ['A minor uses the same notes as C major, but starts on A.'],
      exercises: [
        ex('A minor', scale('A4', 'minor'), { reps: 4, beats: 2 }),
        ex('E minor', scale('E4', 'minor'), { reps: 4, beats: 2 }),
        ex('D minor', scale('D4', 'minor', 1, { flat: true }), { reps: 4, beats: 2 }),
        ex('A minor in time', scale('A3', 'minor', 2), { mode: 'tempo', reps: 2, bpm: 84 }),
      ],
    },
    {
      id: 'e-crossing-patterns',
      title: 'String Crossing Patterns',
      summary: 'Alternate a fingered note with the neighbouring open string. Smooth, small arm motions.',
      tips: ['Stay close to both strings. The motion comes from the arm, with a relaxed wrist.'],
      exercises: [
        ex('Rocking A–E', 'C#5 E5 B4 E5 A4 E5 B4 E5', { mode: 'tempo', reps: 4, bpm: 76, beats: 0.5 }),
        ex('Rocking D–A', 'F#4 A4 E4@D A4 D4 A4 E4@D A4', { mode: 'tempo', reps: 4, bpm: 76, beats: 0.5 }),
        ex('Across all four', 'G3 D4 A4 E5 A4 D4 | B3 D4 A4 E5 A4 D4', { mode: 'tempo', reps: 3, bpm: 72, beats: 0.5 }),
      ],
    },
    {
      id: 'e-minuet',
      title: 'Minuet in G',
      summary: 'From the Notebook for Anna Magdalena Bach. Your first classical piece.',
      tips: ['A minuet is a dance in 3: lean into beat one of every bar.'],
      exercises: [
        ex('Slowly', 'D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3', { reps: 2, meter: 3 }),
        ex('In time', 'D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 | G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 | A4:3', { mode: 'tempo', reps: 3, bpm: 96, meter: 3 }),
      ],
    },
    {
      id: 'e-amazing-grace',
      title: 'Amazing Grace',
      summary: 'A slow hymn in 3/4 that sings on the D and G strings.',
      tips: ['Connect the notes with a smooth bow change. Imagine singing it.'],
      exercises: [
        ex('In time', 'D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:2 E4@D | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | D5:3 | D5:2 B4 | D5:1.5 B4:0.5 D5:0.5 B4:0.5 | G4:2 D4 | E4@D:1.5 G4:0.5 G4:0.5 E4@D:0.5 | D4:2 D4 | G4:2 B4:0.5 G4:0.5 | B4:2 A4 | G4:3', { mode: 'tempo', reps: 2, bpm: 80, meter: 3, pickup: 1 }),
      ],
    },
    {
      id: 'e-speed',
      title: 'Speed Builder',
      summary: 'Play the same scale faster in three steps. Accuracy first, speed second.',
      tips: ['Only move to the next tempo when you get 3 stars at the current one.'],
      exercises: [
        ex('G major 2 oct · ♩=72', scale('G3', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 72 }),
        ex('G major 2 oct · ♩=88', scale('G3', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 88 }),
        ex('G major 2 oct · ♩=104', scale('G3', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 104 }),
      ],
    },
  ],
};

// ─────────────────────────────── Level 3 ───────────────────────────────

const intermediate = {
  id: 'intermediate',
  title: 'Intermediate',
  subtitle: 'Third position, shifting, vibrato and double stops',
  tolerance: 25,
  lessons: [
    {
      id: 'i-third-position',
      title: 'Third Position',
      summary: 'Move the whole hand up so first finger plays where third finger used to be.',
      tips: [
        'Your palm touches the edge of the violin body in third position: use it as a landmark.',
        'The thumb moves with the hand. Keep it relaxed and opposite first/second finger.',
      ],
      exercises: [
        ex('A string in 3rd', 'D5@A^3 E5@A^3 F#5@A^3 G5@A^3 F#5@A^3 E5@A^3', { reps: 4, beats: 2 }),
        ex('E string in 3rd', 'A5@E^3 B5@E^3 C#6@E^3 D6@E^3 C#6@E^3 B5@E^3', { reps: 4, beats: 2 }),
        ex('D string in 3rd', 'G4@D^3 A4@D^3 B4@D^3 C5@D^3 B4@D^3 A4@D^3', { reps: 4, beats: 2 }),
        ex('G string in 3rd', 'C4@G^3 D4@G^3 E4@G^3 F4@G^3 E4@G^3 D4@G^3', { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'i-shifting',
      title: 'Shifting 1st ↔ 3rd',
      summary: 'Slide the hand between positions on one finger, releasing pressure while you travel.',
      tips: [
        'Lighten the finger during the shift, then press again on arrival.',
        'Shift with the whole arm, thumb included. Don\'t stretch.',
      ],
      exercises: [
        ex('Same-finger shift on A', 'B4@A^1:2 D5@A^3:2', { reps: 8 }),
        ex('Same-finger shift on E', 'F#5@E^1:2 A5@E^3:2', { reps: 8 }),
        ex('Shift on 2nd finger', 'C#5@A^1:2 E5@A^3:2', { reps: 6 }),
        ex('Scale with a shift', 'A4 B4@A^1 C#5@A^1 D5@A^1 E5@A^3 F#5@A^3 G#5@A^3 A5@A^3 G#5@A^3 F#5@A^3 E5@A^3 D5@A^1 C#5@A^1 B4@A^1 A4', { reps: 3 }),
      ],
    },
    {
      id: 'i-second-position',
      title: 'Second Position',
      summary: 'The in-between position: first finger plays C on the A string.',
      tips: ['Second position has no landmark. Tune the first note carefully against an open string.'],
      exercises: [
        ex('C major in 2nd', 'C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2', { reps: 4, beats: 2 }),
        ex('Across strings in 2nd', 'F4@D^2 G4@D^2 A4@D^2 Bb4@D^2 C5@A^2 D5@A^2 E5@A^2 F5@A^2 E5@A^2 D5@A^2 C5@A^2 Bb4@D^2 A4@D^2 G4@D^2 F4@D^2', { reps: 3 }),
      ],
    },
    {
      id: 'i-two-octave-scales',
      title: 'Two-Octave Scales With Shifts',
      summary: 'C, D and B♭ major across two octaves, shifting up for the top notes.',
      tips: ['Plan the shift: it usually happens on the A or E string, from first to third position.'],
      exercises: [
        ex('C major, 2 octaves', scale('C4', 'major', 2), { reps: 3 }),
        ex('D major, 2 octaves', scale('D4', 'major', 2), { reps: 3 }),
        ex('B♭ major, 2 octaves', scale('Bb3', 'major', 2, { flat: true }), { reps: 3 }),
        ex('D major in time', scale('D4', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 80 }),
      ],
    },
    {
      id: 'i-vibrato',
      title: 'Vibrato Basics',
      summary: 'A gentle rocking of the finger that warms the tone. The app checks the pitch wobble.',
      tips: [
        'Start slowly: rock the finger back from the note (flat) and return to it.',
        'Keep the thumb soft. The motion comes from the wrist or forearm, not from squeezing.',
        'The app looks for a pitch wave of at least ±10 cents, centred on the note.',
      ],
      exercises: [
        ex('Vibrato on 3rd finger', 'D5:4 G4:4 A5:4', { reps: 2, holdSec: 3, check: 'vibrato' }),
        ex('Vibrato on 2nd finger', 'C#5:4 F#4:4 G#5:4', { reps: 2, holdSec: 3, check: 'vibrato' }),
        ex('Vibrato in 3rd position', 'E5@A^3:4 F#5@A^3:4 G5@A^3:4', { reps: 2, holdSec: 3, check: 'vibrato' }),
      ],
    },
    {
      id: 'i-contact-point',
      title: 'Contact Point & Dynamics',
      summary: 'Great players change contact point, weight and speed together. Play soft near the fingerboard and loud near the bridge, always with a clean tone.',
      tips: [
        'Higher notes (shorter strings) need the bow closer to the bridge.',
        'Crescendo = slowly move towards the bridge while adding weight. Diminuendo = the reverse.',
      ],
      exercises: [
        ex('Piano on fingered notes', 'B4:4 C#5:4 D5:4', { reps: 2, holdSec: 2, check: 'tone', lane: 'tasto' }),
        ex('Forte on fingered notes', 'E4@D:4 F#4:4 G4:4', { reps: 2, holdSec: 2, check: 'tone', lane: 'bridge' }),
        ex('Even long tones in 3rd position', 'D5@A^3:4 E5@A^3:4 F#5@A^3:4', { reps: 2, holdSec: 3, check: 'steady' }),
      ],
    },
    {
      id: 'i-reading-high',
      title: 'Reading High Notes',
      summary: 'Ledger lines above the staff: the notes of the E string in 3rd position and higher.',
      tips: ['Count ledger lines from the staff: A (1st ledger line above), B above it, C on the 2nd line, D above it.'],
      exercises: [
        ex('E-string high notes', 'G5:2 A5:2 B5:2 C#6:2 D6:2 B5:2 A5:2 G5:2', { reps: 2, reading: true, holdSec: 0.6 }),
        ex('Mixed jumps', 'A5:2 D6:2 B5:2 E6:2 C#6:2 A5:2 E6:2 D6:2', { reps: 2, reading: true, holdSec: 0.6 }),
      ],
    },
    {
      id: 'i-chromatic',
      title: 'Chromatic Scale',
      summary: 'Every half step from G to A on the E string. Trains fine finger placement.',
      tips: ['Slide the same finger for sharps (1–1, 2–2…), keeping the fingers close to the string.'],
      exercises: [
        ex('G string', chromatic('G3', 'D4'), { reps: 2 }),
        ex('Full first position', chromatic('G3', 'B5'), { reps: 2 }),
      ],
    },
    {
      id: 'i-double-stops',
      title: 'Double Stops',
      summary: 'Play two strings at once. Balance the bow weight evenly between them.',
      tips: [
        'Find the bow level where both strings sound equally.',
        'Pitch detection can only follow one voice, so the app accepts either note. Listen for a ringing, beat-free sound.',
      ],
      exercises: [
        ex('Open fifths', 'G3+D4:4 D4+A4:4 A4+E5:4', { reps: 3, check: 'double', holdSec: 2 }),
        ex('Fingered + open', 'B4+E5:2 C#5+E5:2 D5+E5:2 E5+E5@A:2', { reps: 3, check: 'double', holdSec: 1.5 }),
        ex('Sixths on D and A', 'F#4+D5:2 G4+E5:2 A4+F#5:2', { reps: 3, check: 'double', holdSec: 1.5 }),
      ],
    },
    {
      id: 'i-sixteenths',
      title: 'Sixteenth Notes',
      summary: 'Four notes per beat. Small, even strokes in the upper half of the bow.',
      tips: ['Lock the left fingers to the bow. Both hands must change at exactly the same time.'],
      exercises: [
        ex('Each note four times', eachTimes(scale('D4', 'major', 1), 4, 0.25), { mode: 'tempo', reps: 2, bpm: 66 }),
        ex('Running scale', scale('G3', 'major', 2, { beats: 0.25 }), { mode: 'tempo', reps: 3, bpm: 72 }),
      ],
    },
    {
      id: 'i-triplets',
      title: 'Triplets & Syncopation',
      summary: 'Three notes per beat, and accents off the beat.',
      tips: ['For syncopation, place the long note between the clicks and feel the click underneath it.'],
      exercises: [
        ex('Triplet scale', eachTimes(scale('A4', 'major', 1), 3, 1 / 3), { mode: 'tempo', reps: 2, bpm: 72 }),
        ex('Syncopation', 'A4:0.5 B4 C#5 D5:0.5 | E5:0.5 F#5 G#5 A5:0.5 | A5:0.5 G#5 F#5 E5:0.5 | D5:0.5 C#5 B4 A4:0.5', { mode: 'tempo', reps: 3, bpm: 72 }),
      ],
    },
    {
      id: 'i-arpeggios',
      title: 'Two-Octave Arpeggios',
      summary: 'Major and minor arpeggios across two octaves, with a shift at the top.',
      tips: ['Each arpeggio note is a chord tone: listen for the open strings ringing in sympathy.'],
      exercises: [
        ex('G major', arpeggio('G3', 'major', 2), { reps: 3 }),
        ex('A major', arpeggio('A3', 'major', 2), { reps: 3 }),
        ex('D minor', arpeggio('D4', 'minor', 2, { flat: true }), { reps: 3 }),
        ex('B♭ major', arpeggio('Bb3', 'major', 2, { flat: true }), { reps: 3 }),
      ],
    },
    {
      id: 'i-minor-forms',
      title: 'Harmonic & Melodic Minor',
      summary: 'The raised 7th (harmonic) and raised 6th and 7th going up (melodic).',
      tips: ['Harmonic minor has an augmented second: an extra-wide step between 6 and 7.'],
      exercises: [
        ex('A harmonic minor', scale('A3', 'harmonic', 2), { reps: 2 }),
        ex('A melodic minor', scale('A3', 'melodic', 2), { reps: 2 }),
        ex('G melodic minor', scale('G3', 'melodic', 2, { flat: true }), { reps: 2 }),
        ex('D harmonic minor', scale('D4', 'harmonic', 2, { flat: true }), { reps: 2 }),
      ],
    },
    {
      id: 'i-canon',
      title: 'Canon Theme (Pachelbel)',
      summary: 'Long, singing notes in D major. Ideal for tone, bow distribution and vibrato.',
      tips: ['Use the whole bow on every half note. Add vibrato on the long notes once it feels natural.'],
      exercises: [
        ex('Bass-line melody', 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2', { mode: 'tempo', reps: 3, bpm: 66 }),
        ex('Canon-style variation', 'D5 C#5 D5 D4 C#4 A4 E4@D F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4@D G4 F#4 E4@D', { mode: 'tempo', reps: 2, bpm: 72 }),
      ],
    },
    {
      id: 'i-greensleeves',
      title: 'Greensleeves',
      summary: 'A haunting English tune in A minor. Shape each phrase like a sentence.',
      tips: ['Use a little more bow on the high E and slightly less on the following notes.'],
      exercises: [
        ex('In time', 'A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:2 A4 | A4:1.5 G#4:0.5 A4 | B4:2 G#4 | E4@D:2 A4 | C5:2 D5 | E5:1.5 F5:0.5 E5 | D5:2 B4 | G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 | G#4:1.5 F#4:0.5 G#4 | A4:3', { mode: 'tempo', reps: 2, bpm: 96, meter: 3, pickup: 1 }),
      ],
    },
    {
      id: 'i-ode-third',
      title: 'Ode to Joy in Third Position',
      summary: 'A familiar tune in a new place: the whole melody stays in third position.',
      tips: ['Avoid open strings so the tone stays even. Your hand never leaves third position.'],
      exercises: [
        ex('In 3rd position', 'C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | C#5^3:1.5 B4^3:0.5 B4^3:2 | C#5^3 C#5^3 D5^3 E5^3 | E5^3 D5^3 C#5^3 B4^3 | A4^3 A4^3 B4^3 C#5^3 | B4^3:1.5 A4^3:0.5 A4^3:2', { mode: 'tempo', reps: 3, bpm: 84 }),
      ],
    },
  ],
};

// ─────────────────────────────── Level 4 ───────────────────────────────

const advanced = {
  id: 'advanced',
  title: 'Advanced',
  subtitle: 'High positions, three octaves, thirds, harmonics and speed',
  tolerance: 18,
  lessons: [
    {
      id: 'a-fifth-position',
      title: 'Fourth & Fifth Positions',
      summary: 'Climb higher on the E and A strings. The fingers get closer together as you go up.',
      tips: ['Bring the thumb under the neck and let the elbow swing to the right as you go higher.'],
      exercises: [
        ex('E string, 4th position', 'B5@E^4 C#6@E^4 D6@E^4 E6@E^4 D6@E^4 C#6@E^4', { reps: 4, beats: 2 }),
        ex('E string, 5th position', 'C6@E^5 D6@E^5 E6@E^5 F6@E^5 E6@E^5 D6@E^5', { reps: 4, beats: 2 }),
        ex('A string, 5th position', 'F5@A^5 G5@A^5 A5@A^5 Bb5@A^5 A5@A^5 G5@A^5', { reps: 4, beats: 2 }),
      ],
    },
    {
      id: 'a-shift-ladder',
      title: 'Shifting Ladder',
      summary: 'Shift 1 → 3 → 5 and back on one string, with the same finger.',
      tips: ['Shifts get shorter as you go higher. Hear the target note before you move.'],
      exercises: [
        ex('First finger ladder (A string)', 'B4@A^1:2 D5@A^3:2 F#5@A^5:2 D5@A^3:2', { reps: 6 }),
        ex('Second finger ladder (E string)', 'G#5@E^1:2 B5@E^3:2 D6@E^5:2 B5@E^3:2', { reps: 6 }),
        ex('Third finger ladder (D string)', 'G4@D^1:2 B4@D^3:2 D5@D^5:2 B4@D^3:2', { reps: 6 }),
      ],
    },
    {
      id: 'a-three-octave-g',
      title: 'Three-Octave G Major',
      summary: 'The essential three-octave scale, from the open G to the very top of the E string.',
      tips: ['Standard fingering: shift to 3rd on A, then 5th and 7th position on E. Keep the hand frame steady.'],
      exercises: [
        ex('Slowly', scale('G3', 'major', 3), { reps: 2 }),
        ex('In time', scale('G3', 'major', 3, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 72 }),
      ],
    },
    {
      id: 'a-three-octave-arps',
      title: 'Three-Octave Arpeggios',
      summary: 'Major and minor arpeggios through three octaves.',
      tips: ['Shift on the note before the string change so the arrival note is secure.'],
      exercises: [
        ex('G major', arpeggio('G3', 'major', 3), { reps: 2 }),
        ex('G minor', arpeggio('G3', 'minor', 3, { flat: true }), { reps: 2 }),
        ex('A major', arpeggio('A3', 'major', 3), { reps: 2 }),
      ],
    },
    {
      id: 'a-thirds',
      title: 'Broken Thirds',
      summary: 'Scales in broken thirds develop the hand frame and the ear.',
      tips: ['Think of finger pairs: 1–3, 2–4. Keep the lower finger down while you play the upper one.'],
      exercises: [
        ex('G major thirds', brokenThirds('G3', 'major', 2), { reps: 2 }),
        ex('D major thirds', brokenThirds('D4', 'major', 2), { reps: 2 }),
        ex('Thirds in time', brokenThirds('A3', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 72 }),
      ],
    },
    {
      id: 'a-harmonics',
      title: 'Natural Harmonics',
      summary: 'Touch the string lightly at its midpoint, without pressing, for a flute-like tone.',
      tips: [
        'The octave harmonic is exactly halfway along the string, where 4th position 3rd finger would be.',
        'Use a fast, light bow near the fingerboard.',
      ],
      exercises: [
        ex('Octave harmonics', 'G4@G:4 D5@D:4 A5@A:4 E6@E:4', { reps: 3, check: 'harmonic', holdSec: 1.5 }),
        ex('Open string, then harmonic', 'A4:2 A5@A:2 E5:2 E6@E:2', { reps: 4, check: 'harmonic', holdSec: 1 }),
      ],
    },
    {
      id: 'a-double-thirds',
      title: 'Double Stops: Thirds & Sixths',
      summary: 'Two fingered notes at once. Tune the lower note first, then fit the upper note to it.',
      tips: ['Thirds are fingered 1–3 or 2–4. Sixths are 1–2, 2–3 or 3–4 on neighbouring strings.'],
      exercises: [
        ex('D major thirds', 'D4+F#4:2 E4+G4:2 F#4+A4:2 G4+B4:2 A4+C#5:2 B4+D5:2', { reps: 3, check: 'double', holdSec: 1.5 }),
        ex('G major sixths', 'B3+G4:2 C4+A4:2 D4+B4:2 E4+C5:2 F#4+D5:2 G4+E5:2', { reps: 3, check: 'double', holdSec: 1.5 }),
      ],
    },
    {
      id: 'a-tone-colours',
      title: 'Tone Colours: Sul Tasto & Sul Ponticello',
      summary: 'Composers sometimes ask for special colours: sul tasto (over the fingerboard, misty) and sul ponticello (at the bridge, glassy). Control them on purpose.',
      tips: [
        'Sul tasto: light, fast bow over the fingerboard.',
        'Sul ponticello: bow very close to the bridge with light weight, bringing out the high harmonics.',
        'Then return to a rich, clean ordinario (normal) sound.',
      ],
      exercises: [
        ex('Sul tasto', 'G4:4 D5:4 A5:4', { reps: 2, holdSec: 2, check: 'tone', lane: 'tasto' }),
        ex('Sul ponticello', 'G4:4 D5:4 A5:4', { reps: 2, holdSec: 2, check: 'tone', lane: 'bridge' }),
        ex('Ordinario, even bow', 'G4:4 D5:4 A5:4', { reps: 2, holdSec: 3, check: 'steady' }),
      ],
    },
    {
      id: 'a-detache-etude',
      title: 'Détaché Étude',
      summary: 'An original study in even sixteenths, mixing scale runs and string crossings.',
      tips: ['Play at the balance point of the bow. Every note should be the same length and volume.'],
      exercises: [
        ex('Étude · ♩=72', 'G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4', { mode: 'tempo', reps: 2, bpm: 72, beats: 0.25 }),
        ex('Étude · ♩=96', 'G3 A3 B3 C4 D4 E4 F#4 G4 A4 G4 F#4 E4 D4 C4 B3 A3 | B3 D4 G4 B4 D5 B4 G4 D4 A3 D4 F#4 A4 C5 A4 F#4 D4 | G3 B3 D4 G4 B4 D5 G5 D5 B4 G4 D4 B3 G3:4', { mode: 'tempo', reps: 2, bpm: 96, beats: 0.25 }),
      ],
    },
    {
      id: 'a-vibrato-scale',
      title: 'Vibrato on Every Note',
      summary: 'Continuous vibrato through a slow scale, without stopping between notes.',
      tips: ['Keep the vibrato going through the finger change: the next finger starts vibrating as it lands.'],
      exercises: [
        ex('D major with vibrato', scale('D4', 'major', 2), { reps: 1, holdSec: 1.8, check: 'vibrato' }),
        ex('Wider, slower vibrato', 'A4@D^3:4 B4@D^3:4 C#5@A^3:4 D5@A^3:4', { reps: 2, holdSec: 2.5, check: 'vibrato' }),
      ],
    },
    {
      id: 'a-bariolage',
      title: 'Bariolage',
      summary: 'Rapid alternation between a stopped note and an open string, like a Baroque prelude.',
      tips: ['A small circular arm motion drives the crossing. The left hand only changes every few notes.'],
      exercises: [
        ex('A against open E', times('C#5 E5 A4 E5', 2) + ' ' + times('D5 E5 B4 E5', 2) + ' ' + times('C#5 E5 A4 E5', 2) + ' ' + times('B4 E5 G#4 E5', 2), { mode: 'tempo', reps: 2, bpm: 76, beats: 0.25 }),
        ex('D against open A', times('F#4 A4 D4 A4', 2) + ' ' + times('G4 A4 E4@D A4', 2) + ' ' + times('F#4 A4 D4 A4', 2) + ' ' + times('E4@D A4 C#4 A4', 2), { mode: 'tempo', reps: 2, bpm: 84, beats: 0.25 }),
      ],
    },
    {
      id: 'a-chromatic-shifts',
      title: 'Two-Octave Chromatic Scale',
      summary: 'Chromatic scale from D to D two octaves up, with shifts on the E string.',
      tips: ['Keep half steps narrow. Upper half steps are smaller than you think.'],
      exercises: [
        ex('D to D', chromatic('D4', 'D6'), { reps: 2 }),
        ex('In time', chromatic('D4', 'D6', { beats: 0.5 }), { mode: 'tempo', reps: 2, bpm: 72 }),
      ],
    },
    {
      id: 'a-three-octave-minor',
      title: 'Three-Octave Melodic Minor',
      summary: 'A melodic minor over three octaves: the scale that tests everything.',
      tips: ['Remember: raised 6 and 7 on the way up, natural on the way down.'],
      exercises: [
        ex('A melodic minor', scale('A3', 'melodic', 3), { reps: 2 }),
        ex('G melodic minor', scale('G3', 'melodic', 3, { flat: true }), { reps: 2 }),
      ],
    },
    {
      id: 'a-caprice',
      title: 'Arpeggio Caprice',
      summary: 'An original étude of broken chords through a chord progression.',
      tips: ['Prepare the chord shape in the left hand before the bow arrives.'],
      exercises: [
        ex('Chord progression', 'G3 D4 B4 G5 B4 D4 | A3 E4 C5 A5 C5 E4 | A3 D4 A4 D5 A4 D4 | G3 D4 B4 G5 D5 B4 | C4 E4 C5 G5 E5 C5 | D4 F#4 C5 A5 F#5 D5 | G3 G4 D5 B5 G5 D5 | G3:2', { mode: 'tempo', reps: 2, bpm: 80, beats: 0.5 }),
      ],
    },
  ],
};

// ─────────────────────────────── Level 5 ───────────────────────────────

const master = {
  id: 'master',
  title: 'Master',
  subtitle: 'The top of the fingerboard, precision intonation and virtuosity',
  tolerance: 12,
  lessons: [
    {
      id: 'm-seventh-position',
      title: 'Seventh Position & Beyond',
      summary: 'The highest register of the E string, up to two octaves above open E.',
      tips: [
        'Notes are very close together up here: let the fingers overlap slightly.',
        'Bow closer to the bridge so the short string speaks clearly.',
      ],
      exercises: [
        ex('7th position', 'E6@E^7 F#6@E^7 G6@E^7 A6@E^7 G6@E^7 F#6@E^7', { reps: 4 }),
        ex('Up to E7', 'E6@E G#6@E B6@E E7@E B6@E G#6@E E6@E', { reps: 3, beats: 2 }),
      ],
    },
    {
      id: 'm-three-octave-scales',
      title: 'Three-Octave Scales in Every Key',
      summary: 'Major scales from A, B♭, C and D through three octaves, with a single fingering system.',
      tips: ['Use the same shifting pattern for every key: change position on the same scale degrees.'],
      exercises: [
        ex('A major', scale('A3', 'major', 3), { reps: 1 }),
        ex('B♭ major', scale('Bb3', 'major', 3, { flat: true }), { reps: 1 }),
        ex('C major', scale('C4', 'major', 3), { reps: 1 }),
        ex('D major', scale('D4', 'major', 3), { reps: 1 }),
        ex('A major in time', scale('A3', 'major', 3, { beats: 0.25 }), { mode: 'tempo', reps: 2, bpm: 80 }),
      ],
    },
    {
      id: 'm-precision',
      title: 'Precision Intonation',
      summary: 'Pure intervals at a ±8 cent tolerance: fifths, fourths and octaves.',
      tips: ['Play with a drone or against the open strings. Pure intervals have no beating.'],
      exercises: [
        ex('Octaves against open strings', 'G3:2 G4@D:2 D4:2 D5@A:2 A4:2 A5@E:2', { reps: 3, tol: 8 }),
        ex('Fifths and fourths', 'D4:2 A4@D:2 A4:2 E5@A:2 E5:2 B5:2 B5:2 E6:2', { reps: 3, tol: 8 }),
        ex('Leading notes', 'C#5:2 D5:2 G#5:2 A5:2 F#4:2 G4:2 B3:2 C4:2', { reps: 3, tol: 8 }),
      ],
    },
    {
      id: 'm-octaves',
      title: 'Broken Octaves',
      summary: 'Octaves with 1st and 4th fingers, keeping the frame of the hand fixed as it shifts.',
      tips: ['Don\'t release the hand shape while shifting: the 1–4 frame travels as one unit.'],
      exercises: [
        ex('G major octaves', brokenOctaves('G3', 'major'), { reps: 2 }),
        ex('D major octaves', brokenOctaves('D4', 'major'), { reps: 2 }),
        ex('Double-stop octaves', 'G3+G4:2 A3+A4:2 B3+B4:2 C4+C5:2 D4+D5:2', { reps: 2, check: 'double', holdSec: 1.5 }),
      ],
    },
    {
      id: 'm-arps-advanced',
      title: 'Dominant & Diminished Arpeggios',
      summary: 'Four-note arpeggios: dominant 7th and diminished 7th through three octaves.',
      tips: ['Diminished 7ths are all minor thirds: the same finger spacing repeats all the way up.'],
      exercises: [
        ex('D dominant 7th', arpeggio('D4', 'dom7', 2), { reps: 2 }),
        ex('G diminished 7th', arpeggio('G3', 'dim7', 3, { flat: true }), { reps: 2 }),
        ex('G major in time', arpeggio('G3', 'major', 3, { beats: 1 / 3 }), { mode: 'tempo', reps: 2, bpm: 80 }),
      ],
    },
    {
      id: 'm-vibrato-high',
      title: 'Expressive Vibrato up High',
      summary: 'Narrow, fast vibrato on long notes in high positions.',
      tips: ['Up high, use a narrower vibrato: the string is shorter, so small motions move the pitch more.'],
      exercises: [
        ex('Long notes, 5th–7th position', 'D6@E^5:4 E6@E^5:4 F#6@E^7:4 G6@E^7:4 A6@E^7:4', { reps: 2, holdSec: 3, check: 'vibrato' }),
        ex('Singing on the G string', 'D4@G:4 G4@G:4 B4@G:4 D5@G:4', { reps: 2, holdSec: 3, check: 'vibrato' }),
      ],
    },
    {
      id: 'm-velocity',
      title: 'Velocity Étude',
      summary: 'Original moto-perpetuo study: continuous sixteenths across the full range.',
      tips: ['Practise in rhythms (long–short, short–long) away from the app, then return for a clean run.'],
      exercises: [
        ex('♩=96', scale('G3', 'major', 3, { beats: 0.25 }) + ' ' + arpeggio('G3', 'major', 3, { beats: 0.25 }), { mode: 'tempo', reps: 1, bpm: 96 }),
        ex('♩=120', scale('G3', 'major', 3, { beats: 0.25 }) + ' ' + arpeggio('G3', 'major', 3, { beats: 0.25 }), { mode: 'tempo', reps: 1, bpm: 120 }),
        ex('♩=132', scale('A3', 'major', 3, { beats: 0.25 }), { mode: 'tempo', reps: 2, bpm: 132 }),
      ],
    },
    {
      id: 'm-lullaby',
      title: 'Brahms Lullaby up High',
      summary: 'A simple melody played entirely in high positions on the E string. Pure, sweet tone.',
      tips: ['Stay on the E string. Shift slowly, with an expressive slide where the phrase allows.'],
      exercises: [
        ex('On the E string', 'B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 B5@E:0.5 D6@E:2 | B5@E:0.5 D6@E:0.5 G6@E F#6@E:1.5 E6@E:0.5 E6@E D6@E | A5@E:0.5 B5@E:0.5 C6@E A5@E A5@E:0.5 B5@E:0.5 C6@E:2 | A5@E:0.5 C6@E:0.5 F#6@E:0.5 E6@E:0.5 D6@E F#6@E G6@E:2', { mode: 'tempo', reps: 2, bpm: 72, meter: 3 }),
      ],
    },
    {
      id: 'm-prelude',
      title: 'Prelude in E (original)',
      summary: 'A bariolage prelude in the Baroque style, crossing three strings at speed.',
      tips: ['The open E rings throughout. Keep the bow arm relaxed and let the strings do the work.'],
      exercises: [
        ex('Prelude', times('E5 B4 G#4 B4', 2) + ' ' + times('E5 C#5 A4 C#5', 2) + ' ' + times('E5 D5@A B4 D5@A', 2) + ' ' + times('E5 B4 G#4 B4', 2) + ' ' + times('F#5 D#5 B4 D#5', 2) + ' E5:4', { mode: 'tempo', reps: 2, bpm: 100, beats: 0.25 }),
      ],
    },
    {
      id: 'm-recital',
      title: 'Master’s Recital',
      summary: 'The final exam: a three-octave scale, arpeggio, thirds and a high-position melody at ±12 cents.',
      tips: ['Warm up first. Treat it like a performance: one clean run counts.'],
      exercises: [
        ex('Three-octave D major', scale('D4', 'major', 3, { beats: 0.5 }), { mode: 'tempo', reps: 1, bpm: 84 }),
        ex('Three-octave D arpeggio', arpeggio('D4', 'major', 3, { beats: 0.5 }), { mode: 'tempo', reps: 1, bpm: 84 }),
        ex('Thirds in D', brokenThirds('D4', 'major', 2, { beats: 0.5 }), { mode: 'tempo', reps: 1, bpm: 84 }),
        ex('Cantabile', 'F#6@E^7:2 E6@E:1 D6@E:1 C#6@E:2 B5@E:2 A5@E:2 B5@E:2 C#6@E:4', { mode: 'tempo', reps: 2, bpm: 60 }),
      ],
    },
  ],
};

export const LEVELS = [beginner, elementary, intermediate, advanced, master];

// Levels 1–2 are played entirely in first position.
for (const level of [beginner, elementary]) {
  for (const lesson of level.lessons) for (const e of lesson.exercises) e.maxPos ??= 1;
}

/** Flat list of every lesson with its level, in order. */
export const ALL_LESSONS = LEVELS.flatMap(level => level.lessons.map(lesson => ({ level, lesson })));
