// De woordenbank van Het Lab. Alle woorden staan in dit ene bestand.
// Opgezet voor heel groep 3 (Veilig Leren Lezen, Kim-versie).
import { splitUnits } from './clusters.js';

// In welke kern zit hij nu op school? De machines gebruiken alleen
// woorden tot en met deze kern. (Komt later in het oudergedeelte.)
export const CURRENT_KERN = 6;

// Welke letters en klanken in welke kern nieuw zijn.
// Bron start + kern 1–4 en 6: overzicht voor ouders (babyhelp.nl), kern 6
// klopt met wat school aangeeft. Kern 5 is afgeleid (de letters die nog over
// zijn). Kern 7 en verder is een SCHATTING; nog controleren met school.
export const KERN_UNITS = {
  1: ['i', 'k', 'm', 's',            // start
      'p', 'aa', 'r', 'e', 'v'],     // kern 1
  2: ['n', 't', 'ee', 'b', 'oo'],
  3: ['d', 'oe', 'z', 'ij', 'h'],
  4: ['w', 'o', 'a', 'u', 'j'],
  5: ['l', 'ie', 'eu', 'uu', 'ou'],  // afgeleid
  6: ['g', 'au', 'ui', 'f', 'ei'],
  7: ['ch', 'ng'],                   // schatting vanaf hier
  8: ['nk', 'sch'],
  9: ['uw', 'c', 'y'],
  10: ['eeuw', 'ieuw', 'aai', 'ooi', 'oei'],
  11: ['x', 'q'],
  // kern 12: geen nieuwe letters, langere woorden en zinnen.
};

// Starterset: minstens 5 woorden per kern voor kern 1–6.
// word = het woord, emoji = het plaatje, kern = vanaf welke kern,
// sounds = de klankclusters in het woord.
export const WORDS = [
  // kern 1 (met start)
  { word: 'vis',   emoji: '🐟', kern: 1, sounds: [] },
  { word: 'kaas',  emoji: '🧀', kern: 1, sounds: ['aa'] },
  { word: 'raam',  emoji: '🪟', kern: 1, sounds: ['aa'] },
  { word: 'aap',   emoji: '🐒', kern: 1, sounds: ['aa'] },
  { word: 'kip',   emoji: '🐔', kern: 1, sounds: [] },
  // kern 2
  { word: 'maan',  emoji: '🌙', kern: 2, sounds: ['aa'] },
  { word: 'taart', emoji: '🎂', kern: 2, sounds: ['aa'] },
  { word: 'roos',  emoji: '🌹', kern: 2, sounds: ['oo'] },
  { word: 'oor',   emoji: '👂', kern: 2, sounds: ['oo'] },
  { word: 'peer',  emoji: '🍐', kern: 2, sounds: ['ee'] },
  { word: 'pet',   emoji: '🧢', kern: 2, sounds: [] },
  { word: 'pen',   emoji: '🖊️', kern: 2, sounds: [] },
  { word: 'boot',  emoji: '⛵', kern: 2, sounds: ['oo'] },
  { word: 'boom',  emoji: '🌳', kern: 2, sounds: ['oo'] },
  // kern 3
  { word: 'koe',   emoji: '🐄', kern: 3, sounds: ['oe'] },
  { word: 'bed',   emoji: '🛏️', kern: 3, sounds: [] },
  { word: 'hoed',  emoji: '👒', kern: 3, sounds: ['oe'] },
  { word: 'ijs',   emoji: '🍦', kern: 3, sounds: ['ij'] },
  { word: 'zeep',  emoji: '🧼', kern: 3, sounds: ['ee'] },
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
  { word: 'lamp',  emoji: '💡', kern: 5, sounds: [] },
  { word: 'bel',   emoji: '🔔', kern: 5, sounds: [] },
  // kern 6
  { word: 'muis',  emoji: '🐭', kern: 6, sounds: ['ui'] },
  { word: 'ei',    emoji: '🥚', kern: 6, sounds: ['ei'] },
  { word: 'geit',  emoji: '🐐', kern: 6, sounds: ['ei'] },
  { word: 'fiets', emoji: '🚲', kern: 6, sounds: ['ie'] },
  { word: 'auto',  emoji: '🚗', kern: 6, sounds: ['au'] },

  // ---- Leeswoorden zonder plaatje (voor Turbo-lijst en later Verhaaltjes) ----
  // kern 1
  { word: 'ik',    emoji: null, kern: 1, sounds: [] },
  { word: 'is',    emoji: null, kern: 1, sounds: [] },
  { word: 'maar',  emoji: null, kern: 1, sounds: ['aa'] },
  { word: 'ver',   emoji: null, kern: 1, sounds: [] },
  { word: 'rem',   emoji: null, kern: 1, sounds: [] },
  // kern 2
  { word: 'en',    emoji: null, kern: 2, sounds: [] },
  { word: 'een',   emoji: null, kern: 2, sounds: ['ee'] },
  { word: 'nee',   emoji: null, kern: 2, sounds: ['ee'] },
  { word: 'ook',   emoji: null, kern: 2, sounds: ['oo'] },
  { word: 'ster',  emoji: null, kern: 2, sounds: [] },
  // kern 3
  { word: 'de',    emoji: null, kern: 3, sounds: [] },
  { word: 'het',   emoji: null, kern: 3, sounds: [] },
  { word: 'hij',   emoji: null, kern: 3, sounds: ['ij'] },
  { word: 'zij',   emoji: null, kern: 3, sounds: ['ij'] },
  { word: 'kijk',  emoji: null, kern: 3, sounds: ['ij'] },
  { word: 'mijn',  emoji: null, kern: 3, sounds: ['ij'] },
  // kern 4
  { word: 'wat',   emoji: null, kern: 4, sounds: [] },
  { word: 'nu',    emoji: null, kern: 4, sounds: [] },
  { word: 'ja',    emoji: null, kern: 4, sounds: [] },
  { word: 'op',    emoji: null, kern: 4, sounds: [] },
  { word: 'dat',   emoji: null, kern: 4, sounds: [] },
  { word: 'wij',   emoji: null, kern: 4, sounds: ['ij'] },
  // kern 5
  { word: 'niet',  emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'leuk',  emoji: null, kern: 5, sounds: ['eu'] },
  { word: 'hier',  emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'loop',  emoji: null, kern: 5, sounds: ['oo'] },
  { word: 'kou',   emoji: null, kern: 5, sounds: ['ou'] },
  // kern 6
  { word: 'goed',  emoji: null, kern: 6, sounds: ['oe'] },
  { word: 'gaan',  emoji: null, kern: 6, sounds: ['aa'] },
  { word: 'uit',   emoji: null, kern: 6, sounds: ['ui'] },
  { word: 'fijn',  emoji: null, kern: 6, sounds: ['ij'] },
  { word: 'mag',   emoji: null, kern: 6, sounds: [] },
  { word: 'nog',   emoji: null, kern: 6, sounds: [] },

  // ---- Woorden uit de Verhaaltjes ----
  // met plaatje
  { word: 'doos',  emoji: '📦', kern: 3, sounds: ['oo'] },
  { word: 'bal',   emoji: '⚽', kern: 5, sounds: [] },
  { word: 'huis',  emoji: '🏠', kern: 6, sounds: ['ui'] },
  // zonder plaatje
  { word: 'er',    emoji: null, kern: 1, sounds: [] },
  { word: 'in',    emoji: null, kern: 2, sounds: [] },
  { word: 'naar',  emoji: null, kern: 2, sounds: ['aa'] },
  { word: 'aan',   emoji: null, kern: 2, sounds: ['aa'] },
  { word: 'eet',   emoji: null, kern: 2, sounds: ['ee'] },
  { word: 'met',   emoji: null, kern: 2, sounds: [] },
  { word: 'zit',   emoji: null, kern: 3, sounds: [] },
  { word: 'moe',   emoji: null, kern: 3, sounds: ['oe'] },
  { word: 'rood',  emoji: null, kern: 3, sounds: ['oo'] },
  { word: 'daar',  emoji: null, kern: 3, sounds: ['aa'] },
  { word: 'zijn',  emoji: null, kern: 3, sounds: ['ij'] },
  { word: 'hoe',   emoji: null, kern: 3, sounds: ['oe'] },
  { word: 'doe',   emoji: null, kern: 3, sounds: ['oe'] },
  { word: 'pak',   emoji: null, kern: 4, sounds: [] },
  { word: 'pakt',  emoji: null, kern: 4, sounds: [] },
  { word: 'zwemt', emoji: null, kern: 4, sounds: [] },
  { word: 'zo',    emoji: null, kern: 4, sounds: [] },
  { word: 'warm',  emoji: null, kern: 4, sounds: [] },
  { word: 'dan',   emoji: null, kern: 4, sounds: [] },
  { word: 'bliep', emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'wil',   emoji: null, kern: 5, sounds: [] },
  { word: 'lab',   emoji: null, kern: 5, sounds: [] },
  { word: 'blij',  emoji: null, kern: 5, sounds: ['ij'] },
  { word: 'zie',   emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'ziet',  emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'zien',  emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'sloot', emoji: null, kern: 5, sounds: ['oo'] },
  { word: 'rolt',  emoji: null, kern: 5, sounds: [] },
  { word: 'wie',   emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'koud',  emoji: null, kern: 5, sounds: ['ou'] },
  { word: 'piep',  emoji: null, kern: 5, sounds: ['ie'] },
  { word: 'vol',   emoji: null, kern: 5, sounds: [] },
  { word: 'weg',   emoji: null, kern: 6, sounds: [] },
  { word: 'heeft', emoji: null, kern: 6, sounds: ['ee'] },
  { word: 'krijgt', emoji: null, kern: 6, sounds: ['ij'] },
  { word: 'klein', emoji: null, kern: 6, sounds: ['ei'] },
  { word: 'zegt',  emoji: null, kern: 6, sounds: [] },
  { word: 'thuis', emoji: null, kern: 6, sounds: ['ui'] },
];

// Turbo-lijst: vaste lijsten van 10 woorden, zodat records eerlijk te vergelijken zijn.
// kern = de hoogste kern in de lijst; de lijst verschijnt zodra hij zover is.
export const TURBO_LISTS = [
  { id: 'lijst1', name: 'Lijst 1', label: 'kern 1–2', kern: 2,
    words: ['ik', 'is', 'vis', 'maar', 'rem', 'en', 'een', 'ook', 'roos', 'maan'] },
  { id: 'lijst2', name: 'Lijst 2', label: 'kern 3–4', kern: 4,
    words: ['de', 'hij', 'zij', 'kijk', 'mijn', 'wat', 'nu', 'op', 'kat', 'hond'] },
  { id: 'lijst3', name: 'Lijst 3', label: 'kern 5–6', kern: 6,
    words: ['niet', 'leuk', 'hier', 'kou', 'goed', 'uit', 'fijn', 'muis', 'geit', 'deur'] },
  { id: 'lijst4', name: 'Lijst 4', label: 'alles door elkaar', kern: 6,
    words: ['ik', 'een', 'de', 'ja', 'niet', 'goed', 'boom', 'jas', 'neus', 'ei'] },
];

export function availableTurboLists(kern = CURRENT_KERN) {
  return TURBO_LISTS.filter(l => l.kern <= kern);
}

// Woorden die hij nu mag krijgen. Standaard alleen woorden met een plaatje.
export function availableWords(kern = CURRENT_KERN, { needsPicture = true } = {}) {
  return WORDS.filter(w => w.kern <= kern && (!needsPicture || w.emoji));
}

// In welke kern elke letter/klank nieuw is: { i: 1, ..., ui: 6 }.
function unitKernMap() {
  const map = {};
  for (const [k, units] of Object.entries(KERN_UNITS)) {
    for (const u of units) map[u] = Number(k);
  }
  return map;
}

// Alle letters en klanken die hij kent tot en met een kern.
export function knownUnits(kern = CURRENT_KERN) {
  return Object.entries(unitKernMap()).filter(([, k]) => k <= kern).map(([u]) => u);
}

// Controle voor de ontwikkelaar: klopt elke kern- en klanktag met de tabel?
// Draai in de browserconsole: (await import('./js/words.js')).checkWordBank()
export function checkWordBank() {
  const unitKern = unitKernMap();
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
  const seen = new Set();
  for (const w of WORDS) {
    if (seen.has(w.word)) problems.push(`${w.word}: staat er dubbel in`);
    seen.add(w.word);
  }
  for (const list of TURBO_LISTS) {
    if (list.words.length !== 10) problems.push(`${list.id}: ${list.words.length} woorden in plaats van 10`);
    for (const word of list.words) {
      const w = WORDS.find(x => x.word === word);
      if (!w) problems.push(`${list.id}: '${word}' staat niet in de woordenbank`);
      else if (w.kern > list.kern) problems.push(`${list.id}: '${word}' is kern ${w.kern}, lijst is kern ${list.kern}`);
    }
  }
  return problems.length ? problems : 'Woordenbank klopt.';
}
