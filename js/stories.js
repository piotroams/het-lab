// Verhaaltjes: korte verhalen over Bliep en het lab, met één plaatjesvraag.
// Elk woord in een verhaal moet ook in de woordenbank (words.js) staan.
// Vooral korte woorden van één klankgroep; tweelettergrepige woorden komen later in groep 3.
import { WORDS, CURRENT_KERN } from './words.js';

// lines: de zinnen. question: de vraag. answer + choices: woorden met een plaatje.
// hintLine: welke zin het antwoord geeft (telt vanaf 0).
export const STORIES = [
  {
    id: 'ei',
    title: 'Bliep wil een ei',
    lines: ['Bliep zit in het lab.', 'Hij is moe.', 'Hij wil een ei.', 'Ik pak een ei uit de doos.', 'Nu is Bliep blij!'],
    question: 'Wat wil Bliep?',
    answer: 'ei', choices: ['ei', 'peer', 'kaas'], hintLine: 2,
  },
  {
    id: 'vis',
    title: 'De vis',
    lines: ['Ik zie een vis in de sloot.', 'De vis is rood.', 'Hij zwemt.', 'Bliep wil de vis zien.', 'Maar de vis is weg!'],
    question: 'Wat is rood?',
    answer: 'vis', choices: ['vis', 'kip', 'boom'], hintLine: 1,
  },
  {
    id: 'bal',
    title: 'Bliep en de bal',
    lines: ['Bliep heeft een bal.', 'Hij rolt de bal.', 'De bal rolt naar de deur.', 'Daar zit de kat.', 'De kat pakt de bal!'],
    question: 'Wie pakt de bal?',
    answer: 'kat', choices: ['kat', 'hond', 'aap'], hintLine: 4,
  },
  {
    id: 'koud',
    title: 'Het is koud',
    lines: ['Het is koud in het lab.', 'Bliep is zo koud.', 'Ik pak een jas.', 'Ik doe Bliep een jas aan.', 'Nu is Bliep warm.'],
    question: 'Wat krijgt Bliep?',
    answer: 'jas', choices: ['jas', 'sok', 'pet'], hintLine: 3,
  },
  {
    id: 'muis',
    title: 'De muis',
    lines: ['Er zit een muis in het lab.', 'De muis is klein.', 'Hij eet kaas.', 'De muis zegt: piep!', 'Bliep zegt: bliep!'],
    question: 'Wat eet de muis?',
    answer: 'kaas', choices: ['kaas', 'peer', 'ei'], hintLine: 2,
  },
  {
    id: 'bus',
    title: 'Naar huis',
    lines: ['Bliep en ik gaan naar huis.', 'Wij gaan met de bus.', 'De bus is vol.', 'Wij zien een boom en een koe.', 'Dan zijn wij thuis.'],
    question: 'Hoe gaan zij naar huis?',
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

export const wordInfo = word => WORDS.find(w => w.word === word);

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
