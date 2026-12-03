/**
 * Music Cards: short, true facts a child collects from treasure chests.
 * Each card has a riddle (asked later as a review before a chest opens).
 * Cards come roughly in the order a beginner meets the ideas.
 *
 * cat: 'violin' (the instrument) | 'reading' (sheet music) | 'bowing'
 *      | 'sound' (the science of sound) | 'people' (violinists and makers)
 */

export const CARD_CATS = {
  violin: { name: 'My violin', color: '#ff8a3d' },
  reading: { name: 'Reading music', color: '#7b5cff' },
  bowing: { name: 'Bowing', color: '#2ec4b6' },
  sound: { name: 'Sound science', color: '#4d9de0' },
  people: { name: 'Famous people', color: '#ff6a8e' },
};

export const MUSIC_CARDS = [
  {
    id: 'strings', cat: 'violin', title: 'Four strings',
    text: 'The violin has four strings: G, D, A and E, from the lowest to the highest. A trick to remember them: Good Dogs Always Eat!',
    q: 'Which violin string is the lowest?', options: ['G', 'E', 'A'],
  },
  {
    id: 'bow-signs', cat: 'bowing', title: 'Bow signs',
    text: 'This sign ⊓ means down-bow: pull the bow from the frog towards the tip. This sign V means up-bow: push it from the tip back to the frog.',
    q: 'Which sign means down-bow?', options: ['⊓', 'V'],
  },
  {
    id: 'bow-hair', cat: 'bowing', title: 'The bow’s hair',
    text: 'Bow hair is usually horse hair from a horse’s tail: about 150 to 200 hairs in one bow!',
    q: 'What is bow hair usually made of?', options: ['Horse hair', 'Spaghetti', 'Feathers'],
  },
  {
    id: 'rosin', cat: 'bowing', title: 'Rosin',
    text: 'Rosin is made from the sticky sap of pine trees. It helps the bow hair grip the string. Without rosin, the bow slides and makes almost no sound.',
    q: 'What does rosin help the bow do?', options: ['Grip the string', 'Shine in the dark', 'Stay cold'],
  },
  {
    id: 'bridge', cat: 'violin', title: 'The bridge',
    text: 'The bridge holds the strings up. It is not glued! The strings press it down onto the violin, and it passes their wiggles into the wooden body.',
    q: 'What holds the bridge in place?', options: ['The strings pressing down', 'Glue', 'Tiny nails'],
  },
  {
    id: 'scroll', cat: 'violin', title: 'Scroll and pegs',
    text: 'The curly top of the violin is called the scroll. Just below it are the pegs. Turning a peg makes its string tighter (higher) or looser (lower).',
    q: 'What are the pegs for?', options: ['Tuning the strings', 'Hanging up the bow', 'Holding the chin rest'],
  },
  {
    id: 'f-holes', cat: 'violin', title: 'F-holes',
    text: 'The two holes in the top of the violin are shaped like a curly letter f. They let the sound out of the hollow body.',
    q: 'Which letter do the sound holes look like?', options: ['f', 'o', 'x'],
  },
  {
    id: 'sound-post', cat: 'violin', title: 'The sound post',
    text: 'Inside the violin, under the bridge, stands a small wooden stick called the sound post. In French it is called “l’âme”: the soul!',
    q: 'What is the sound post called in French?', options: ['The soul', 'The nose', 'The tail'],
  },
  {
    id: 'staff', cat: 'reading', title: 'The staff',
    text: 'Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them. The higher the note on the staff, the higher it sounds.',
    q: 'How many lines does the staff have?', options: ['5', '4', '10'],
  },
  {
    id: 'clef', cat: 'reading', title: 'The treble clef',
    text: 'Violin music uses the treble clef. It is also called the G clef, because its curl wraps around the line where G lives.',
    q: 'Which note does the treble clef curl around?', options: ['G', 'C', 'E'],
  },
  {
    id: 'pizzicato', cat: 'bowing', title: 'Pizzicato',
    text: 'Pizzicato means plucking the string with your finger instead of bowing. It is Italian for “pinched”.',
    q: 'What do you do when the music says pizzicato?', options: ['Pluck the string', 'Bow very fast', 'Sing'],
  },
  {
    id: 'a440', cat: 'sound', title: 'A = 440',
    text: 'Sound is wiggling air. When your A string is in tune, it wiggles 440 times every second! That is why tuners say “A = 440”.',
    q: 'How many times a second does an in-tune A string vibrate?', options: ['440', '4', '40,000'],
  },
  {
    id: 'note-lengths', cat: 'reading', title: 'Long and short notes',
    text: 'In 4/4 time, a whole note lasts 4 beats, a half note lasts 2 beats and a quarter note lasts 1 beat. The note’s shape tells you how long to play.',
    q: 'How many beats is a half note in 4/4 time?', options: ['2', '1', '4'],
  },
  {
    id: 'rests', cat: 'reading', title: 'Rests',
    text: 'A rest means: be silent. Rests are part of the music too, so you count them just like notes.',
    q: 'What do you do at a rest?', options: ['Stay silent and count', 'Play extra loud', 'Stop for good'],
  },
  {
    id: 'sweet-spot', cat: 'bowing', title: 'The sweet spot',
    text: 'The best sound usually comes from bowing about halfway between the bridge and the fingerboard. That is the sweet spot on the Bow Road!',
    q: 'Where is the sweet spot?', options: ['Between the bridge and the fingerboard', 'On the scroll', 'On the chin rest'],
  },
  {
    id: 'fifths', cat: 'sound', title: 'Tuned in fifths',
    text: 'Each violin string is five notes above the one before it: G, A, B, C, D. Count them on your fingers! Musicians call that a fifth.',
    q: 'How far apart are the violin’s strings?', options: ['A fifth', 'An octave', 'One note'],
  },
  {
    id: 'octave', cat: 'sound', title: 'Octaves',
    text: 'Two notes an octave apart have the same name, like low A and high A. The high one vibrates exactly twice as fast as the low one!',
    q: 'How much faster does a note one octave higher vibrate?', options: ['Twice as fast', 'The same speed', 'Ten times as fast'],
  },
  {
    id: 'sharp-flat', cat: 'reading', title: 'Sharps and flats',
    text: 'A sharp (♯) makes a note a little higher. A flat (♭) makes it a little lower. For a sharp, your finger moves a little closer to the bridge.',
    q: 'Which sign makes a note higher?', options: ['♯ sharp', '♭ flat'],
  },
  {
    id: 'ponticello', cat: 'bowing', title: 'Sul ponticello',
    text: 'Italian for “on the little bridge”. Bowing very close to the bridge makes a bright, glassy, whistly sound. Composers sometimes ask for it on purpose!',
    q: 'What does bowing near the bridge sound like?', options: ['Bright and glassy', 'Soft and flutey', 'Like a drum'],
  },
  {
    id: 'tasto', cat: 'bowing', title: 'Sul tasto',
    text: 'Italian for “on the fingerboard”. Bowing over the end of the fingerboard makes a soft, flutey, dreamy sound.',
    q: 'What does bowing over the fingerboard sound like?', options: ['Soft and flutey', 'Bright and glassy', 'Like a drum'],
  },
  {
    id: 'family', cat: 'violin', title: 'The violin family',
    text: 'The violin has bigger cousins: the viola, the cello and the double bass. The bigger the instrument, the lower its sound.',
    q: 'Which member of the violin family is the biggest?', options: ['Double bass', 'Viola', 'Violin'],
  },
  {
    id: 'slow-practice', cat: 'bowing', title: 'Slow is a superpower',
    text: 'Great violinists practise slowly so they can play fast. Slow practice gives your fingers and bow time to learn exactly the right spot.',
    q: 'Why do great violinists practise slowly?', options: ['So their fingers learn the right spot', 'Because they are sleepy', 'To finish sooner'],
  },
  {
    id: 'stradivari', cat: 'people', title: 'Antonio Stradivari',
    text: 'Stradivari made violins in the town of Cremona, in Italy, about 300 years ago. Hundreds of his instruments are still played today!',
    q: 'Where did Stradivari make his violins?', options: ['Cremona, Italy', 'Paris, France', 'London, England'],
  },
  {
    id: 'twinkle', cat: 'people', title: 'Mozart and Twinkle',
    text: 'The tune of “Twinkle, Twinkle, Little Star” comes from an old French song. Mozart wrote twelve variations on it: twelve new ways to play the same tune!',
    q: 'Who wrote twelve variations on the Twinkle tune?', options: ['Mozart', 'Vivaldi', 'Stradivari'],
  },
  {
    id: 'leopold', cat: 'people', title: 'Mozart’s dad',
    text: 'Mozart’s father, Leopold, wrote a famous book about how to play the violin. It came out in 1756, the same year Wolfgang Mozart was born!',
    q: 'Who wrote a violin book in the year Mozart was born?', options: ['His father, Leopold', 'His sister', 'His teacher'],
  },
  {
    id: 'vibrato', cat: 'sound', title: 'Vibrato',
    text: 'Vibrato is a gentle rocking of the finger that makes the pitch wobble a tiny bit up and down. It makes the note shimmer, a bit like a singer’s voice.',
    q: 'What makes vibrato?', options: ['Rocking the finger', 'Shaking the violin', 'Bowing faster'],
  },
  {
    id: 'vivaldi', cat: 'people', title: 'Antonio Vivaldi',
    text: 'Vivaldi was a violinist and teacher in Venice, Italy. He wrote “The Four Seasons”, where the violins paint birdsong, thunderstorms and slippery ice.',
    q: 'Which famous music did Vivaldi write?', options: ['The Four Seasons', 'The Nutcracker', 'Twinkle, Twinkle'],
  },
  {
    id: 'paganini', cat: 'people', title: 'Niccolò Paganini',
    text: 'Paganini was a superstar violinist about 200 years ago. His 24 Caprices are still some of the hardest violin pieces ever written.',
    q: 'How many Caprices did Paganini write?', options: ['24', '3', '100'],
  },
];

/** Answer is always the first option (options are shuffled for display). */
export const cardAnswer = (card) => card.options[0];
export const findCard = (id) => MUSIC_CARDS.find(c => c.id === id) || null;
