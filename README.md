# Violin Audio Workstation

A browser and Android app for violin and other bowed strings. It has three tabs:

- **Workstation**: tuner, tuning presets, scale display, scale trainer, metronome, fingerboard and a multi-device mixer.
- **Lessons**: a step-by-step violin course for kids and beginners, from the first open string to master level. It shows sheet music, listens to your pitch and your bow tone (Bow Coach), and gives each exercise up to three stars.
- **Song Play**: a Rocksmith-style play-along game. Notes fly toward you on a 3D highway: colours are strings, numbers are fingers. The app listens through the microphone and scores pitch and timing.

## Lessons

A step-by-step violin course for kids and beginners, all the way to master level: 78 lessons with about 210 exercises in five levels. Every lesson is open: pick any one. The course order is a suggestion, and **Continue** goes to the next lesson you haven't finished.

| Level | Intonation target | What you learn |
| --- | --- | --- |
| **1 Beginner** | ±40¢ | Hello Violin (string names: "Good Dogs Always Eat"), each open string, the Bow Highway (sweet spot), whole bows in 4 bow zones, octaves with whole bows, string crossings, reading open strings and A-string notes, fingers 1–4, D and A major, first tunes (Hot Cross Buns, Mary Had a Little Lamb, Twinkle, Ode to Joy) |
| **2 Elementary** | ±30¢ | Whole-bow scales, two-octave G major, low 1 and low 2 finger patterns, bow lanes for soft and strong sound, reading D- and G-string notes, C/F/B♭ major, minor scales, eighth and dotted rhythms, arpeggios, Minuet in G, Amazing Grace, speed builder |
| **3 Intermediate** | ±25¢ | 2nd and 3rd position, shifting, contact point and dynamics, reading ledger lines, vibrato, chromatic scale, double stops, sixteenths and triplets, harmonic and melodic minor, Canon, Greensleeves |
| **4 Advanced** | ±18¢ | 4th and 5th position, three-octave scales and arpeggios, broken thirds, harmonics, sul tasto and sul ponticello tone colours, thirds and sixths, détaché and bariolage études |
| **5 Master** | ±12¢ | 7th position and above, three-octave scales in several keys, ±8¢ precision drills, octaves, a fast étude at ♩=132, and a final recital |

Levels 1–2 are fingered entirely in first position.

How practice works:

- **Sheet music.** Every exercise is shown on a treble staff, with the letter name and string under each note and the finger number above it. Accidentals, ledger lines, 8va for very high notes, time signatures and pickups are all drawn. The current note is highlighted, and played notes turn green, yellow or red.
- **Note reading.** Reading lessons hide the letter names and finger numbers. The child reads the note from the staff and plays it. After 6 seconds a hint appears.
- **Feedback on each note.** A fingerboard diagram shows where to put the finger and where your pitch actually lands. A tuning meter shows sharp or flat, with advice such as "move the finger back towards the scroll".
- **Wait mode** waits until you hold each note in tune. **Tempo mode** gives a one-bar count-in, then moves on with the metronome.
- **Stars.** 60% clean notes earns ★, 80% earns ★★, 95% earns ★★★, with confetti for three stars and for finishing a lesson.
- **Today's practice.** Each day the app suggests a bow warm-up, two review exercises (the ones with the fewest stars or practised longest ago) and the next new exercise. It also shows minutes practised against a daily goal (10 minutes) and your streak of practice days.
- **Extras.** **Listen** plays the exercise, **Play note** plays the current note, and an optional drone sounds the key note. Tempo can be set from 50% to 150%.

### Whole bows in 4 bow zones

A bow-distribution exercise that is common in violin teaching. The bow is split into four zones: frog, lower middle, upper middle and tip. Counts **1-2-3-4** are a down-bow (⊓) from the frog to the tip, one zone per count. Counts **5-6-7-8** are an up-bow (V) back to the frog.

- **Lessons:** *Whole Bows: 4 Bow Zones* (open strings), *Octaves with Whole Bows* (open string, then the same note an octave higher with a finger: D, G, A and E) and *Whole-Bow Scales*.
- **Bow-zone guide:** an animated bow follows the metronome. A big count shows 1–8 and the direction, a dot marks where the string should be on the bow, and the staff shows ⊓ and V bow marks.
- **Scoring:** each note is one stroke. It scores fully only if it is in tune **and** the sound is equally strong in all four zones. The loudness in each zone is measured and the zones turn green, yellow or red. The app then says what went wrong, for example "the sound faded at the tip" or "too heavy at the frog". The result names the zone that needs the most work.
- **Limit:** the microphone can't tell where along the bow the hair is. The guide shows where it *should* be, and evenness is judged from the sound.

### Making practice fun

While a child plays, the lesson reacts straight away:

- **A string animal**: Bruno the Bear (G), Dot the Dog (D), Ava the Cat (A) and Eli the Bird (E). A full-body character (drawn in `src/ui/critters.js`) that is always a little alive: it dances when the note is in tune, tilts its head with a curious "ooh" when it drifts, cheers every good note (a big sparkly jump for a Golden one), and picks up its violin to play along when the app demonstrates a tune.
- **A balloon** inflates while the note is held in tune and pops with sparkles on a Golden note.
- **A sound ribbon** is smooth and wide for an even bow, wobbles when the pitch drifts, and turns jagged when the tone gets scratchy.
- **Good / Great / Golden** for every note. Golden means in tune, a clean tone in the sweet spot, and an even bow. A **combo counter** counts in-tune notes in a row.
- **The Forest Orchestra.** Golden notes bring forest friends to hear the child play: every 50 brings a new musician (Fern the Fox on drums, Oliver the Owl on flute, Bea the Bunny on cello, and five more). Each friend who joins adds a new part to the band's celebration tune and brings a treasure chest. The player shows how close the next friend is, and the friends live on a stage on the lessons page ("▶ Hear my band").
- **A sticker book.** Each exercise earns a sticker of its string animal, with a small badge for the skill (🚂 bow zones, 🛣️ bow lanes, 👀 reading…). The sticker improves with the playing: plain (1★) → colour (2★) → shiny (3★) → **sparkly** (3★ plus 70% Golden notes). Perfection is a bonus, never a gate. The results screen sets a "race your best" goal, such as "Can you make 7 golden notes?".
- **Helper and challenge**: after two tries with no stars, the exercise quietly slows down or allows a little more tuning room. After 3 stars, challenges appear: faster, or no letter names.
- **Treasure chests**: earned for finishing a lesson and for finishing today's practice plan. They hold balloons, ribbons and hats for the animals, and more Golden notes give better odds of rare ones. The treasures show on the "My treasures" shelf.
- **Then vs Now**: every run is recorded on the device. The first take and the latest take are kept, so on a later day the child can hear how much they've improved.
- **The rewards teach too:**
  - *Why not Golden?* After every Good or Great note, the message names the one thing that was missing, for example "For Golden: keep the bow in the sweet spot" or "it was a tiny bit high, slide your finger back a hair". The results screen shows a **Golden checklist** (note in the middle, clean sound, bow lane, steady bow speed, even bow zones) with how often each part was right, plus one tip for the weakest part.
  - *Treasure riddles.* Every chest opens with a riddle that reviews a Music Card already collected. Cards that were missed or asked longest ago come back first, so this works as spaced review. A right answer adds 3 golden notes. A wrong answer gets "Good try! The answer is…" and the chest opens anyway.
  - *Music Cards.* Every chest also holds a new card. There are 28 short, true facts about the violin, reading music, bowing, the science of sound, and famous violinists and makers. Each card has a 🔊 "Read to me" button for children who can't read yet. Cards are kept in an album on the "My treasures" shelf.
  - *The string animals* introduce their string the first time they appear, for example "I'm Bruno! G is the lowest, thickest string."
- Reward chimes are short, high and quiet, and scoring pauses while one plays. They can be turned off under "Reward sounds".

### Bow Coach

The microphone can't see the bow, but where the bow touches the string and how much weight it uses change the sound in predictable ways. The Bow Coach (`src/audio/tone-analyzer.js`) measures the harmonics of each note you play and works out:

- **Contact point, from brightness.** Strong upper harmonics mean the bow is near the bridge (bright, glassy). Weak upper harmonics mean it's over the fingerboard (soft, flutey). The result is shown as the bow's lane on a five-lane "bow highway" between the bridge and the fingerboard.
- **Clean tone, from harmonicity.** Noise between the harmonics means *scratchy* (too much weight or too slow a bow) or *airy* (too little weight).
- **Even bow, from steadiness.** Steady loudness over about a second means an even bow speed.

It's an estimate from the sound, not a measurement of the bow. **Calibrate** once on your own violin: play your best tone, then near the fingerboard, then near the bridge. Bow lessons (Bow Highway, Bow Lanes, Contact Point, Tone Colours) only count a note when the pitch is in tune *and* the tone comes from the right lane. The **🎻 Bow Coach** button opens it for free practice.

Lessons are written in a compact note notation (`src/lessons/curriculum.js`). Scales and arpeggios are generated (`src/lessons/generators.js`). Fingerings are worked out by a small dynamic-programming solver that can be pinned to a string or position (`src/lessons/notation.js`). The staff is drawn in `src/ui/staff.js`. Progress is saved in the browser.

## Song Play

| Mode | What it does |
| --- | --- |
| **Learn a Song** | Dynamic difficulty. Each phrase starts with only its key notes and gains notes (levels 0–5) as you play it accurately. Mastered phrases turn purple. With Master Mode on, their notes fade out so you play from memory. Mastery goes up to 110%. |
| **Score Attack** | Easy / Medium / Hard / Master. Streak multiplier up to ×4, Perfect/Early/Late/Sharp/Flat feedback, and strikes (three misses in a row). Medals from bronze to platinum. |
| **Riff Repeater** | Loop any range of phrases at 25–125% speed, at a fixed or dynamic level. Speed Trainer adds 5% after each loop played with at least 90% accuracy. |

Also included:

- A tuning check before each song.
- Guide melody, backing chords or drone, and a click track.
- A latency offset and pitch tolerance setting.
- Per-phrase results, with a one-tap jump into Riff Repeater on the weakest phrase.

### Songs

- **251 built-in songs** in 12 genres: Beginner, Folk, World, Celtic, Old-Time, Bluegrass, Classical, Rock & Metal, Blues & Jazz, Hymns, Holiday, Technique. Every melody is either public domain or an original riff written for this app. They are simplified single-line arrangements written in ABC notation (`src/songs/library/`).
- **Find Online**: live search of [The Session](https://thesession.org) (about 23,000 traditional tunes). Results are fetched at runtime and are not bundled. Contains information from The Session, made available under the [ODbL](https://opendatacommons.org/licenses/odbl/).
- **Import**:
  - MIDI files (`.mid`) of any song you own. You pick the melody track.
  - ABC notation pasted in or loaded from a file (for example from abcnotation.com).

Every song is arranged automatically for the selected instrument (violin, viola, cello, bass, fiddle tunings and more). Strings, fingers and positions are chosen by dynamic programming, and songs are transposed by octaves to fit the instrument's range.

## Audio input on phones

- The built-in mic works out of the box. Tap **Enable microphone** if the browser asks.
- **Wired headset (TRRS) mics, USB-C/OTG audio interfaces and USB mics** appear in the Song Play **Input** picker. The app switches to them automatically when they are plugged in, and back to the built-in mic when they are unplugged.
- For USB interfaces, choose **Left / In 1** or **Right / In 2** to pick the channel your instrument is on. Use the boost slider for quiet line-level signals.
- On touch devices, input monitoring through the speaker starts muted to avoid feedback. Use headphones if you want the guide melody or backing.
- Bluetooth mics work but add a lot of delay, so wired or USB is recommended.

## Install as a web app (PWA)

The app is published to GitHub Pages at **https://lgkeroack.github.io/violin/**. Every push to `main` that changes the web app redeploys it (`.github/workflows/pages.yml`).

- **Android (Chrome):** open the link and tap **Install app** in the tab bar, or use Chrome's menu → *Add to Home screen*.
- **iPhone/iPad (Safari):** tap Share → *Add to Home Screen*.
- **Desktop (Chrome/Edge):** use the install icon in the address bar.

The installed app opens full screen, works offline after the first load (a service worker caches it), and updates itself. When a new version has downloaded, a banner offers **Reload**. If you dismiss it, the update applies the next time the app starts.

The microphone, wired headsets and USB audio interfaces work in the browser the same way they do in the APK. *Find Online* still needs an internet connection.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Android app

A prebuilt, signed APK is in [`releases/`](releases/). To install it, copy it to the phone, open it, and allow installs from that source.

### Automatic updates (no new APK needed)

The app updates itself over the air using the open-source [`@capgo/capacitor-updater`](https://github.com/Cap-go/capacitor-updater) plugin, self-hosted on GitHub Releases. No account or third-party service is involved, and update statistics reporting is turned off.

1. Every push to `main` that changes the web app runs the **Live web update** workflow (`.github/workflows/web-update.yml`).
2. The workflow builds the app, zips it, and publishes `bundle-<version>.zip` and `update.json` to the [`web-latest`](https://github.com/lgkeroack/violin/releases/tag/web-latest) release.
3. On launch, and when you come back to it after 30+ minutes, the app checks `update.json`. If there's a newer version it downloads it in the background and verifies its SHA-256 checksum.
4. A banner offers **Restart now**. Otherwise the update applies the next time the app restarts.
5. If an update fails to start, the app rolls back to the previous version automatically.

The tab bar shows the running version (`v1.2.<build> · app 1.2.0`).

Native changes still need a new APK: new permissions, native plugins, or the launcher icon. To ship one, bump `versionName`/`versionCode` in `android/app/build.gradle` and sign it with the same key so it installs over the old one. If the web app starts depending on that new native code, also raise `android/min-native-version`. Older installs then show a "download the latest APK" message instead of loading an update they can't run.

To build it yourself (requires the Android SDK and JDK 21):

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleRelease   # signed if android/keystore.properties exists
./gradlew assembleDebug     # debug-signed APK
```

`android/keystore.properties` (not committed) looks like this:

```
storeFile=/path/to/release.jks
storePassword=…
keyAlias=…
keyPassword=…
```

The **Android APK** GitHub Actions workflow (`.github/workflows/android.yml`) runs when you trigger it manually or push a `v*` tag, and uploads the APK as a build artifact. To get release-signed builds, set these repository secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Without them, the workflow builds a debug APK.
