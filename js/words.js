// De woordenbank van Het Lab. Alle woorden staan in dit ene bestand.
// Opgezet voor heel groep 3 (Veilig Leren Lezen, Kim-versie).
import { splitUnits } from './clusters.js';

// In welke kern zit hij nu op school? De machines gebruiken alleen
// woorden tot en met deze kern. (Komt later in het oudergedeelte.)
export const CURRENT_KERN = 6;

// Welke letters en klanken in welke kern nieuw zijn.
// LET OP: kern 6 is bevestigd. De rest is een SCHATTING en moet nog
// vergeleken worden met het kernoverzicht van school.
export const KERN_UNITS = {
  1: ['i', 'k', 'm', 's', 'aa', 'r', 'v', 'ee', 'n', 't'],
  2: ['oo', 'p', 'e', 'd'],
  3: ['z', 'oe', 'b', 'ie', 'h'],
  4: ['w', 'o', 'a', 'u', 'j'],
  5: ['eu', 'l', 'ij', 'uu'],
  6: ['ui', 'au', 'ei', 'f', 'g'],
  7: ['ou', 'ch', 'ng'],
  8: ['nk', 'sch'],
  9: ['uw', 'c', 'y'],
  10: ['eeuw', 'ieuw', 'aai', 'ooi', 'oei'],
  11: ['x', 'q'],
  // kern 12: geen nieuwe letters, langere woorden en zinnen.
};

// Starterset: 5 woorden per kern voor kern 1–6.
// word = het woord, emoji = het plaatje, kern = vanaf welke kern,
// sounds = de klankclusters in het woord.
export const WORDS = [
  // kern 1
  { word: 'vis',   emoji: '🐟', kern: 1, sounds: [] },
  { word: 'maan',  emoji: '🌙', kern: 1, sounds: ['aa'] },
  { word: 'kaas',  emoji: '🧀', kern: 1, sounds: ['aa'] },
  { word: 'raam',  emoji: '🪟', kern: 1, sounds: ['aa'] },
  { word: 'taart', emoji: '🎂', kern: 1, sounds: ['aa'] },
  // kern 2
  { word: 'roos',  emoji: '🌹', kern: 2, sounds: ['oo'] },
  { word: 'oor',   emoji: '👂', kern: 2, sounds: ['oo'] },
  { word: 'peer',  emoji: '🍐', kern: 2, sounds: ['ee'] },
  { word: 'pet',   emoji: '🧢', kern: 2, sounds: [] },
  { word: 'pen',   emoji: '🖊️', kern: 2, sounds: [] },
  // kern 3
  { word: 'koe',   emoji: '🐄', kern: 3, sounds: ['oe'] },
  { word: 'boot',  emoji: '⛵', kern: 3, sounds: ['oo'] },
  { word: 'boom',  emoji: '🌳', kern: 3, sounds: ['oo'] },
  { word: 'bed',   emoji: '🛏️', kern: 3, sounds: [] },
  { word: 'hoed',  emoji: '👒', kern: 3, sounds: ['oe'] },
  // kern 4
  { word: 'kat',   emoji: '🐱', kern: 4, sounds: [] },
  { word: 'hond',  emoji: '🐶', kern: 4, sounds: [] },
  { word: 'bus',   emoji: '🚌', kern: 4, sounds: [] },
  { word: 'sok',   emoji: '🧦', kern: 4, sounds: [] },
  { word: 'jas',   emoji: '🧥', kern: 4, sounds: [] },
  // kern 5
  { word: 'neus',  emoji: '👃', kern: 5, sounds: ['eu'] },
  { word: 'deur',  emoji: '🚪', kern: 5, sounds: ['eu'] },
  { word: 'vuur',  emoji: '🔥', kern: 5, sounds: ['uu'] },
  { word: 'ijs',   emoji: '🍦', kern: 5, sounds: ['ij'] },
  { word: 'lamp',  emoji: '💡', kern: 5, sounds: [] },
  // kern 6
  { word: 'muis',  emoji: '🐭', kern: 6, sounds: ['ui'] },
  { word: 'ei',    emoji: '🥚', kern: 6, sounds: ['ei'] },
  { word: 'geit',  emoji: '🐐', kern: 6, sounds: ['ei'] },
  { word: 'fiets', emoji: '🚲', kern: 6, sounds: ['ie'] },
  { word: 'auto',  emoji: '🚗', kern: 6, sounds: ['au'] },
];

// Woorden die hij nu mag krijgen.
export function availableWords(kern = CURRENT_KERN) {
  return WORDS.filter(w => w.kern <= kern);
}

// Controle voor de ontwikkelaar: klopt elke kern- en klanktag met de tabel?
// Draai in de browserconsole: (await import('./js/words.js')).checkWordBank()
export function checkWordBank() {
  const unitKern = {};
  for (const [k, units] of Object.entries(KERN_UNITS)) {
    for (const u of units) unitKern[u] = Number(k);
  }
  const problems = [];
  for (const w of WORDS) {
    const units = splitUnits(w.word);
    const needed = Math.max(...units.map(u => unitKern[u] ?? 99));
    if (needed !== w.kern) problems.push(`${w.word}: tag kern ${w.kern}, letters zeggen kern ${needed}`);
    const clusters = units.filter(u => u.length > 1).sort().join(',');
    if (clusters !== [...w.sounds].sort().join(',')) {
      problems.push(`${w.word}: sounds [${w.sounds}] maar clusters [${clusters}]`);
    }
  }
  return problems.length ? problems : 'Woordenbank klopt.';
}
