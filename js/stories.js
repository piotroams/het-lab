// Alles in kleine letters, net als in zijn leesboek (ook namen).
// Verhaaltjes: korte verhalen over Bliep en het lab, met één plaatjesvraag.
// Elk woord in een verhaal moet ook in de woordenbank (words.js) staan.
// Vooral korte woorden van één klankgroep; tweelettergrepige woorden komen later in groep 3.
import { WORDS, CURRENT_KERN, wordInfo } from './words.js';
export { wordInfo };

// lines: de zinnen. question: de vraag. answer + choices: woorden met een plaatje.
// hintLine: welke zin het antwoord geeft (telt vanaf 0).
export const STORIES = [
  {
    id: 'ei', level: 1,
    title: 'bliep wil een ei',
    lines: ['bliep zit in het lab.', 'hij is moe.', 'hij wil een ei.', 'ik pak een ei uit de doos.', 'nu is bliep blij!'],
    question: 'wat wil bliep?',
    answer: 'ei', choices: ['ei', 'peer', 'kaas'], hintLine: 2,
  },
  {
    id: 'vis', level: 1,
    title: 'de vis',
    lines: ['ik zie een vis in de sloot.', 'de vis is rood.', 'hij zwemt.', 'bliep wil de vis zien.', 'maar de vis is weg!'],
    question: 'wat is rood?',
    answer: 'vis', choices: ['vis', 'kip', 'boom'], hintLine: 1,
  },
  {
    id: 'bal', level: 1,
    title: 'bliep en de bal',
    lines: ['bliep heeft een bal.', 'hij rolt de bal.', 'de bal rolt naar de deur.', 'daar zit de kat.', 'de kat pakt de bal!'],
    question: 'wie pakt de bal?',
    answer: 'kat', choices: ['kat', 'hond', 'aap'], hintLine: 4,
  },
  {
    id: 'koud', level: 1,
    title: 'het is koud',
    lines: ['het is koud in het lab.', 'bliep is zo koud.', 'ik pak een jas.', 'ik doe bliep een jas aan.', 'nu is bliep warm.'],
    question: 'wat krijgt bliep?',
    answer: 'jas', choices: ['jas', 'sok', 'pet'], hintLine: 3,
  },
  {
    id: 'muis', level: 1,
    title: 'de muis',
    lines: ['er zit een muis in het lab.', 'de muis is klein.', 'hij eet kaas.', 'de muis zegt: piep!', 'bliep zegt: bliep!'],
    question: 'wat eet de muis?',
    answer: 'kaas', choices: ['kaas', 'peer', 'ei'], hintLine: 2,
  },
  {
    id: 'bus', level: 1,
    title: 'naar huis',
    lines: ['bliep en ik gaan naar huis.', 'wij gaan met de bus.', 'de bus is vol.', 'wij zien een boom en een koe.', 'dan zijn wij thuis.'],
    question: 'hoe gaan zij naar huis?',
    answer: 'bus', choices: ['bus', 'fiets', 'auto'], hintLine: 1,
  },
  // ---- langere verhalen voor hogere niveaus ----
  {
    id: 'trom', level: 2,
    title: 'de trom',
    lines: ['bliep vindt een trom in het lab.', 'hij slaat op de trom.', 'boem! boem!', 'de kat rent weg.', 'bliep zegt: kom maar, kat.', 'de kat komt weer.'],
    question: 'wat vindt bliep?',
    answer: 'trom', choices: ['trom', 'bel', 'klok'], hintLine: 0,
  },
  {
    id: 'smelt', level: 2,
    title: 'het ijs is weg',
    lines: ['bliep heeft een ijs.', 'de zon is heet.', 'het ijs smelt.', 'drup, drup, drup!', 'nu is het ijs weg.', 'maar tim geeft bliep een koek.'],
    question: 'wat krijgt bliep van tim?',
    answer: 'koek', choices: ['koek', 'ijs', 'peer'], hintLine: 5,
  },
  {
    id: 'strand', level: 3,
    title: 'op het strand',
    lines: ['saar en bas gaan naar het strand.', 'de zon is heet.', 'bas maakt een berg van zand.', 'saar zoekt in het zand.', 'zij vindt een krab!', 'de krab kruipt weg.', 'dan eet bas een ijs.'],
    question: 'wat vindt saar?',
    answer: 'krab', choices: ['krab', 'vis', 'slak'], hintLine: 4,
  },
  {
    id: 'uil', level: 3,
    title: 'de uil',
    lines: ['het is laat in het bos.', 'de maan is er.', 'een uil zit in de boom.', 'hij kijkt en kijkt.', 'daar loopt een muis!', 'de muis is snel.', 'hij is weg in een gat.'],
    question: 'wie zit in de boom?',
    answer: 'uil', choices: ['uil', 'mus', 'kat'], hintLine: 2,
  },
  {
    id: 'lek', level: 3,
    title: 'de fiets van jip',
    lines: ['jip heeft een fiets.', 'de fiets is rood.', 'maar het wiel is lek.', 'pap pakt de pomp.', 'nu is het wiel goed.', 'jip fietst naar het park.', 'wat fijn!'],
    question: 'wat is er lek?',
    answer: 'wiel', choices: ['wiel', 'bel', 'deur'], hintLine: 2,
  },
  {
    id: 'speeltuin', level: 4,
    title: 'bliep in de speeltuin',
    lines: ['bliep gaat naar de speeltuin.', 'hij zit op de wip.', 'op en neer, op en neer!', 'dan ziet hij een eekhoorn.', 'de eekhoorn pakt een noot.', 'hij rent de boom in.', 'bliep zegt: dag eekhoorn!'],
    question: 'wat pakt de eekhoorn?',
    answer: 'noot', choices: ['noot', 'peer', 'koek'], hintLine: 4,
  },
  {
    id: 'kampvuur', level: 4,
    title: 'het kampvuur',
    lines: ['teun en fien zijn in het bos.', 'er staat een tent bij de boom.', 'pap maakt een kampvuur.', 'het vuur is heet en geel.', 'fien ziet een uil in de boom.', 'dan gaan zij de tent in.'],
    question: 'wat staat er bij de boom?',
    answer: 'tent', choices: ['tent', 'huis', 'boot'], hintLine: 1,
  },
];

// Een zin opdelen in woorden en leestekens: 'Hij is moe.' -> ['Hij', ' ', 'is', ' ', 'moe', '.']
export function tokens(text) {
  return text.match(/[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+/g) || [];
}
export const isWord = t => /^[A-Za-zÀ-ÿ]+$/.test(t);

function storyWords(story) {
  return [story.title, ...story.lines, story.question]
    .flatMap(tokens).filter(isWord).map(w => w.toLowerCase());
}

// Kern van een verhaal: de hoogste kern van al zijn woorden.
export function storyKern(story) {
  const kernOf = Object.fromEntries(WORDS.map(w => [w.word, w.kern]));
  return Math.max(...storyWords(story).map(w => kernOf[w] ?? 99));
}

export function availableStories(level = 4, kern = CURRENT_KERN) {
  return STORIES.filter(s => s.level <= level && storyKern(s) <= kern);
}


// Controle voor de ontwikkelaar:
// (await import('./js/stories.js')).checkStories()
export function checkStories() {
  const problems = [];
  const bank = new Set(WORDS.map(w => w.word));
  for (const s of STORIES) {
    for (const w of storyWords(s)) {
      if (!bank.has(w)) problems.push(`${s.id}: '${w}' staat niet in de woordenbank`);
    }
    for (const c of s.choices) {
      if (!wordInfo(c)?.emoji) problems.push(`${s.id}: keuze '${c}' heeft geen plaatje`);
    }
    if (!s.choices.includes(s.answer)) problems.push(`${s.id}: antwoord staat niet bij de keuzes`);
    if (!s.lines[s.hintLine]) problems.push(`${s.id}: hintLine bestaat niet`);
    if (s.lines.length < 3 || s.lines.length > 7) problems.push(`${s.id}: ${s.lines.length} zinnen`);
  }
  return problems.length ? problems : `Verhaaltjes kloppen (${STORIES.length}).`;
}
