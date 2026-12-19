// Zinnen voor de oefeningen die lijken op zijn leesboek. Alles in kleine letters.
// Eigen zinnen (niet uit het boek overgenomen). Elk woord moet in words.js staan:
// controleer met (await import('./js/zinnen.js')).checkZinnen()
import { wordInfo, CURRENT_KERN } from './words.js';

// ---------- Klankenlab: zin-gat ----------
// Hij leest de zin en bouwt het woord dat in het gat past. [woord] = het gat.
export const GAPS = [
  // eind groep 3: nieuwe klanken
  'het [schip] vaart op de zee.',
  'saar doet haar [schoen] aan.',
  'de [ring] van mam is mooi.',
  'de [slang] kruipt door het gras.',
  'de [haai] zwemt in de zee.',
  'de [leeuw] is de koning van het bos.',
  'er ligt [sneeuw] in de tuin.',
  'in de [nacht] slaapt tim.',
  'jet gaat naar [school].',
  'juf knipt met een [schaar].',
  'bas laat zijn [tong] zien.',
  'het [schaap] eet gras.',
  'de [kraai] zit in de boom.',
  'op het strand ligt een [schelp].',
  'het boek ligt op de [plank].',
  'ik zet het [wiel] aan de kar.',
  'de [kat] zit op het bed.',
  'de [hond] blaft naar de rat.',
  'tim eet een [koek].',
  'de [vis] zwemt in de sloot.',
  'saar heeft een [pet] op.',
  'het [vuur] is heet.',
  'wim leest een [boek].',
  'de [muis] eet kaas.',
  'de [tand] van bas is los.',
  'de [bij] zit op de bloem.',
  'bliep zit in de [doos].',
  'het [ijs] is koud.',
  'teun rijdt op de [fiets].',
  'de [trein] stopt hier.',
  'er staat een [boom] in de tuin.',
  'de [geit] eet gras.',
  'jip doet zijn [jas] aan.',
  'de [ster] is geel.',
  'loes trapt de [bal].',
  'het [paard] rent door de wei.',
  'de [slak] is traag.',
  'fien bakt een [taart].',
  'de [uil] zit in de boom.',
  'ik bel aan bij de [deur].',
  'tim trekt zijn [broek] aan.',
  'de [lamp] is aan.',
  'jet wast haar [hand].',
  'de [klok] tikt.',
  'de [zon] is heet.',
  'de [kip] legt een ei.',
  'het [spook] roept boe!',
  'saar zit op de [stoel].',
  'ik heb een [bril] op mijn neus.',
  'de [koe] geeft melk.',
  'bas slaapt in de [tent].',
  'het [strand] is warm.',
  'de [kreeft] zit in de zee.',
  'de [zeehond] zwemt in de zee.',
  'bliep zit in het [vliegtuig].',
  'de [kerstboom] is groen.',
  'bas maakt een [zeepbel].',
  'de [eekhoorn] zit in de boom.',
  'mam doet de was in de [wasmand].',
  'jip heeft zijn boek in zijn [rugzak].',
  'de [ijsbeer] is wit.',
  'de [brandweer] is er!',
].map(text => {
  const word = text.match(/\[(\w+)\]/)[1];
  return { text, word, full: text.replace(/\[|\]/g, '') };
});

export function availableGaps(maxLevel, kern = CURRENT_KERN) {
  return GAPS.filter(g => {
    const w = wordInfo(g.word);
    return w && w.level <= maxLevel && sentenceKern(g.full) <= kern;
  });
}

// ---------- Verhaaltjes: welk plaatje? ----------
// Lees de zin, kies het plaatje dat past. pic = goed, wrong = twee andere plaatjes
// die er een beetje op lijken (dan moet hij echt elk woord lezen).
// Jongens: tim bas wim teun mees jip. Meisjes: saar jet loes fien.
export const PLAATJE = [
  { text: 'de kat zit op het bed.', pic: '🐱🛏️', wrong: ['🐶🛏️', '🐱🚗'] },
  { text: 'de hond rent naar de boom.', pic: '🐶🌳', wrong: ['🐱🌳', '🐶🏠'] },
  { text: 'tim eet een peer.', pic: '👦🍐', wrong: ['👦🧀', '👧🍐'] },
  { text: 'saar zit in de boot.', pic: '👧⛵', wrong: ['👧🚌', '👦⛵'] },
  { text: 'de vis zwemt in de zee.', pic: '🐟🌊', wrong: ['🦆🌊', '🐟🌳'] },
  { text: 'de maan staat bij de ster.', pic: '🌙⭐', wrong: ['☀️⭐', '🌙☁️'] },
  { text: 'bliep pakt een bal.', pic: '🤖⚽', wrong: ['🤖📦', '👦⚽'] },
  { text: 'de muis eet kaas.', pic: '🐭🧀', wrong: ['🐭🍐', '🐱🧀'] },
  { text: 'wim fietst naar huis.', pic: '👦🚲🏠', wrong: ['👦🚗🏠', '👦🚲🌳'] },
  { text: 'jet heeft een pet en een jas.', pic: '👧🧢🧥', wrong: ['👧👒🧥', '👧🧢🧦'] },
  { text: 'de bij zit op de bloem.', pic: '🐝🌸', wrong: ['🐝🍐', '🐞🌸'] },
  { text: 'de koe eet gras in de wei.', pic: '🐄🌾', wrong: ['🐄🏠', '🐐🌾'] },
  { text: 'bas leest een boek in bed.', pic: '👦📖🛏️', wrong: ['👦📖🪑', '👦⚽🛏️'] },
  { text: 'de uil zit in de boom.', pic: '🦉🌳', wrong: ['🦉🏠', '🐦🌳'] },
  { text: 'de trein rijdt door het bos.', pic: '🚆🌲', wrong: ['🚌🌲', '🚆🌊'] },
  { text: 'teun eet een ijs op het strand.', pic: '👦🍦🏖️', wrong: ['👦🍦🏠', '👦🍪🏖️'] },
  { text: 'de slak zit op het blad.', pic: '🐌🍃', wrong: ['🐛🍃', '🐌🌸'] },
  { text: 'bliep slaapt naast de kat.', pic: '🤖💤🐱', wrong: ['🤖💤🐶', '🤖⚽🐱'] },
  { text: 'loes heeft een bril en een hoed.', pic: '👧👓👒', wrong: ['👧👓🧢', '👦👓👒'] },
  { text: 'de hond zit niet in de mand. hij zit op de stoel.', pic: '🐶🪑', wrong: ['🐶🧺', '🐱🪑'] },
];

// ---------- Verhaaltjes: klopt het? ----------
// Een plaatje met drie zinnen. Klopt de zin (true) of niet (false)?
export const KLOPT = [
  { pic: '🐱🛏️', lines: [['de kat zit op het bed.', true], ['de hond zit op het bed.', false], ['de kat zit niet op het bed.', false]] },
  { pic: '👧🍦☀️', lines: [['saar eet een ijs.', true], ['het is koud.', false], ['de zon is er.', true]] },
  { pic: '🐭🧀', lines: [['de kat eet kaas.', false], ['de muis eet kaas.', true], ['de muis eet een peer.', false]] },
  { pic: '👦🚲🌳', lines: [['bas zit op de fiets.', true], ['bas zit in de auto.', false], ['er staat een boom.', true]] },
  { pic: '🐶⚽', lines: [['de hond heeft een bal.', true], ['de hond heeft geen bal.', false], ['de kat heeft een bal.', false]] },
  { pic: '🌙⭐🏠', lines: [['de maan is er.', true], ['de zon is er.', false], ['er is een ster.', true]] },
  { pic: '🐟🌊', lines: [['de vis zwemt.', true], ['de vis zit in de boom.', false], ['de vis is in de zee.', true]] },
  { pic: '👧📖', lines: [['jet leest een boek.', true], ['jet leest niet.', false], ['jet eet een boek.', false]] },
  { pic: '🐄🌾', lines: [['de koe eet gras.', true], ['de koe zit in de boom.', false], ['de geit eet gras.', false]] },
  { pic: '👦🧥🧢', lines: [['wim heeft een jas aan.', true], ['wim heeft een pet op.', true], ['wim heeft geen jas.', false]] },
  { pic: '🚆🌲', lines: [['de trein rijdt door het bos.', true], ['de bus rijdt door het bos.', false], ['de trein vliegt.', false]] },
  { pic: '🤖💡', lines: [['bliep heeft een lamp.', true], ['bliep heeft geen lamp.', false], ['de lamp is aan.', true]] },
];

// ---------- Verhaaltjes: zinnen koppelen ----------
// Begin en eind van een zin aan elkaar koppelen (zoals een draad in een machine).
export const KOPPEL = [
  { pic: '🏖️', pairs: [['de zon', 'is heet.'], ['bas eet', 'een ijs.'], ['de vis zwemt', 'in de zee.']] },
  { pic: '🐶⚽', pairs: [['de hond', 'blaft.'], ['jip trapt', 'de bal.'], ['de bal rolt', 'naar de sloot.']] },
  { pic: '🎂', pairs: [['fien bakt', 'een taart.'], ['de taart', 'is zoet.'], ['mam zegt:', 'wat fijn!']] },
  { pic: '🐿️🌳', pairs: [['de eekhoorn zit', 'in de boom.'], ['hij eet', 'een noot.'], ['tim kijkt', 'naar de eekhoorn.']] },
  { pic: '🚲🔔', pairs: [['wim fietst', 'naar huis.'], ['zijn fiets', 'heeft een bel.'], ['de bel', 'is luid.']] },
  { pic: '🧼🫧', pairs: [['jet wast', 'haar hand.'], ['de zeep', 'ruikt fijn.'], ['er is een', 'zeepbel!']] },
  { pic: '🤖💡', pairs: [['bliep zit', 'in het lab.'], ['de lamp', 'is aan.'], ['bliep heeft', 'een bout.']] },
  { pic: '🐄🧑‍🌾', pairs: [['de koe', 'eet gras.'], ['de boer', 'heeft een geit.'], ['de geit', 'zit in het hok.']] },
];

// ---------- Verhaaltjes: op volgorde ----------
// Drie plaatjes (1, 2, 3) en drie zinnen. Welke zin hoort bij 1, bij 2, bij 3?
export const VOLGORDE = [
  { pics: ['🥚', '🐣', '🐥'], lines: ['er ligt een ei.', 'het ei gaat stuk.', 'er komt een kip uit.'] },
  { pics: ['🌱', '🌷', '💐'], lines: ['saar zet een plant in de pot.', 'de bloem is groot.', 'saar geeft de bloem aan mam.'] },
  { pics: ['🧊', '☀️', '💧'], lines: ['het ijs is hard.', 'de zon is heet.', 'het ijs smelt.'] },
  { pics: ['😴', '⏰', '🚲'], lines: ['tim slaapt.', 'de klok gaat af.', 'tim fietst weg.'] },
  { pics: ['🍞', '🫙', '😋'], lines: ['jet pakt het brood.', 'ze doet er jam op.', 'ze eet het op.'] },
  { pics: ['🔩', '🤖', '💡'], lines: ['bliep pakt een bout.', 'hij zet de bout vast.', 'de lamp is aan!'] },
  { pics: ['🐶💤', '🐶⚽', '🐶💨'], lines: ['de hond slaapt.', 'hij ziet de bal.', 'hij rent naar de bal.'] },
  { pics: ['☁️', '🌧️', '🌤️'], lines: ['er komt een wolk.', 'het is nat.', 'de zon is er weer.'] },
];

// ---------- Hulp ----------

export const sentenceWords = text => (text.toLowerCase().match(/[a-zë]+/g) || []);
export function sentenceKern(text) {
  return Math.max(...sentenceWords(text).map(t => wordInfo(t)?.kern ?? 99));
}

// Alle zinnen (voor de opnames en de controle).
export function allSentences() {
  return [
    ...GAPS.map(g => g.full),
    ...PLAATJE.map(p => p.text),
    ...KLOPT.flatMap(k => k.lines.map(([t]) => t)),
    ...KOPPEL.flatMap(k => k.pairs.flatMap(([a, b]) => [a, b, `${a} ${b}`])),
    ...VOLGORDE.flatMap(v => v.lines),
  ];
}

export function checkZinnen() {
  const problems = [];
  for (const text of allSentences()) {
    for (const t of sentenceWords(text)) {
      if (!wordInfo(t)) problems.push(`'${t}' staat niet in de woordenbank (${text})`);
    }
    if (text !== text.toLowerCase()) problems.push(`hoofdletter in: ${text}`);
  }
  for (const g of GAPS) if (!wordInfo(g.word)?.emoji) problems.push(`gat '${g.word}' heeft geen plaatje`);
  return problems.length ? [...new Set(problems)] : 'Zinnen kloppen.';
}
