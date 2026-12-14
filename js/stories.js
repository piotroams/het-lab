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
    id: 'ei',
    title: 'bliep wil een ei',
    lines: ['bliep zit in het lab.', 'hij is moe.', 'hij wil een ei.', 'ik pak een ei uit de doos.', 'nu is bliep blij!'],
    question: 'wat wil bliep?',
    answer: 'ei', choices: ['ei', 'peer', 'kaas'], hintLine: 2,
  },
  {
    id: 'vis',
    title: 'de vis',
    lines: ['ik zie een vis in de sloot.', 'de vis is rood.', 'hij zwemt.', 'bliep wil de vis zien.', 'maar de vis is weg!'],
    question: 'wat is rood?',
    answer: 'vis', choices: ['vis', 'kip', 'boom'], hintLine: 1,
  },
  {
    id: 'bal',
    title: 'bliep en de bal',
    lines: ['bliep heeft een bal.', 'hij rolt de bal.', 'de bal rolt naar de deur.', 'daar zit de kat.', 'de kat pakt de bal!'],
    question: 'wie pakt de bal?',
    answer: 'kat', choices: ['kat', 'hond', 'aap'], hintLine: 4,
  },
  {
    id: 'koud',
    title: 'het is koud',
    lines: ['het is koud in het lab.', 'bliep is zo koud.', 'ik pak een jas.', 'ik doe bliep een jas aan.', 'nu is bliep warm.'],
    question: 'wat krijgt bliep?',
    answer: 'jas', choices: ['jas', 'sok', 'pet'], hintLine: 3,
  },
  {
    id: 'muis',
    title: 'de muis',
    lines: ['er zit een muis in het lab.', 'de muis is klein.', 'hij eet kaas.', 'de muis zegt: piep!', 'bliep zegt: bliep!'],
    question: 'wat eet de muis?',
    answer: 'kaas', choices: ['kaas', 'peer', 'ei'], hintLine: 2,
  },
  {
    id: 'bus',
    title: 'naar huis',
    lines: ['bliep en ik gaan naar huis.', 'wij gaan met de bus.', 'de bus is vol.', 'wij zien een boom en een koe.', 'dan zijn wij thuis.'],
    question: 'hoe gaan zij naar huis?',
    answer: 'bus', choices: ['bus', 'fiets', 'auto'], hintLine: 1,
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

export function availableStories(kern = CURRENT_KERN) {
  return STORIES.filter(s => storyKern(s) <= kern);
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
    if (s.lines.length < 3 || s.lines.length > 5) problems.push(`${s.id}: ${s.lines.length} zinnen`);
  }
  return problems.length ? problems : `Verhaaltjes kloppen (${STORIES.length}).`;
}
