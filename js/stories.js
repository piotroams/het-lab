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

// ---------- Lange verhalen (niveau 5 en 6, eind groep 3) ----------
// Eerst het hele verhaal lezen, dan vragen. Twee soorten vraag:
//   { q, choices, answer, line }  – kies het goede antwoord (answer = het goede, staat ook in choices)
//   { waar, ok, line }            – klopt deze zin met het verhaal? (ok: true of false)
// line: welke zin uit het verhaal het antwoord geeft (telt vanaf 0), voor de hint.
export const LONG_STORIES = [
  {
    id: 'sneeuw', level: 5,
    title: 'sneeuw!',
    lines: ['het is nacht.', 'bliep kijkt uit het raam.', 'er valt sneeuw!', 'in de ochtend is de tuin wit.',
      'tim en bliep gaan naar buiten.', 'ze maken een sneeuwpop.', 'de sneeuwpop krijgt een wortel als neus.',
      'bliep vindt het koud, maar ook leuk.'],
    questions: [
      { q: 'wat valt er in de nacht?', choices: ['sneeuw', 'regen', 'blad'], answer: 'sneeuw', line: 2 },
      { waar: 'tim en bliep blijven binnen.', ok: false, line: 4 },
      { q: 'wat is de neus van de sneeuwpop?', choices: ['een wortel', 'een tomaat', 'een knop'], answer: 'een wortel', line: 6 },
      { waar: 'bliep vindt de sneeuw leuk.', ok: true, line: 7 },
    ],
  },
  {
    id: 'schip', level: 5,
    title: 'het schip van opa',
    lines: ['opa heeft een groot schip.', 'het schip ligt in de haven.', 'jet en bliep gaan mee op het schip.',
      'het waait hard op zee.', 'jet ziet een meeuw en een haai!', 'de haai zwemt snel weg.',
      'opa lacht en zegt: wees maar niet bang.', 'dan gaan ze terug naar huis.'],
    questions: [
      { q: 'van wie is het schip?', choices: ['van opa', 'van jet', 'van mam'], answer: 'van opa', line: 0 },
      { waar: 'het waait niet op zee.', ok: false, line: 3 },
      { q: 'wat ziet jet?', choices: ['een meeuw en een haai', 'een vis en een kreeft', 'een eend en een zwaan'], answer: 'een meeuw en een haai', line: 4 },
      { waar: 'de haai zwemt weg.', ok: true, line: 5 },
    ],
  },
  {
    id: 'school', level: 5,
    title: 'bliep gaat naar school',
    lines: ['vandaag gaat bliep mee naar school.', 'hij zit naast jip in de klas.', 'de juf leest een boek voor.',
      'daarna gaan ze tekenen.', 'jip tekent een slang.', 'bliep tekent een robot met een lamp.',
      'de juf zegt: wat mooi!', 'bliep is zo blij dat hij piept.'],
    questions: [
      { q: 'naast wie zit bliep?', choices: ['naast jip', 'naast de juf', 'naast bas'], answer: 'naast jip', line: 1 },
      { waar: 'de juf leest een boek voor.', ok: true, line: 2 },
      { q: 'wat tekent jip?', choices: ['een slang', 'een schip', 'een leeuw'], answer: 'een slang', line: 4 },
      { waar: 'bliep tekent een haai.', ok: false, line: 5 },
    ],
  },
  {
    id: 'kraai', level: 5,
    title: 'de kraai en de ring',
    lines: ['loes legt haar ring op de bank.', 'dan komt er een kraai.', 'de kraai pakt de ring en vliegt weg!',
      'loes is boos.', 'bliep zoekt de ring in de tuin.', 'hij kijkt in de boom.',
      'daar ligt de ring, in een nest.', 'loes krijgt haar ring weer terug.'],
    questions: [
      { q: 'waar legt loes de ring?', choices: ['op de bank', 'in de tuin', 'op de plank'], answer: 'op de bank', line: 0 },
      { waar: 'een meeuw pakt de ring.', ok: false, line: 2 },
      { q: 'waar is de ring?', choices: ['in een nest', 'in een kooi', 'in een schoen'], answer: 'in een nest', line: 6 },
      { waar: 'loes krijgt de ring terug.', ok: true, line: 7 },
    ],
  },
  {
    id: 'dieren', level: 6,
    title: 'naar de dieren',
    lines: ['opa en oma gaan met de kinderen naar de dieren.', 'eerst zien ze een olifant.',
      'de olifant drinkt water met zijn slurf.', 'dan zien ze een tijger.', 'de tijger slaapt.',
      'bij het water ligt een krokodil.', 'de papegaai roept: hallo!', 'iedereen moet lachen.',
      'als laatste eten ze een ijsje.'],
    questions: [
      { q: 'wat zien ze eerst?', choices: ['een olifant', 'een tijger', 'een zebra'], answer: 'een olifant', line: 1 },
      { waar: 'de tijger slaapt.', ok: true, line: 4 },
      { q: 'wat roept de papegaai?', choices: ['hallo!', 'dag!', 'help!'], answer: 'hallo!', line: 6 },
      { waar: 'de krokodil ligt in de boom.', ok: false, line: 5 },
      { q: 'wat eten ze als laatste?', choices: ['een ijsje', 'een appel', 'een pannenkoek'], answer: 'een ijsje', line: 8 },
    ],
  },
  {
    id: 'jarig', level: 6,
    title: 'het feest van saar',
    lines: ['saar is jarig.', 'ze wordt zeven jaar.', 'mama bakt een taart met aardbeien.',
      'er komen tien kinderen op het feest.', 'ze spelen buiten in de tuin.', 'bas geeft saar een ballon.',
      'fien geeft haar een boek over dieren.', 'saar zegt: dank je wel!'],
    questions: [
      { q: 'hoe oud wordt saar?', choices: ['zeven jaar', 'zes jaar', 'acht jaar'], answer: 'zeven jaar', line: 1 },
      { waar: 'papa bakt de taart.', ok: false, line: 2 },
      { q: 'wat geeft bas?', choices: ['een ballon', 'een boek', 'een pop'], answer: 'een ballon', line: 5 },
      { waar: 'de kinderen spelen buiten.', ok: true, line: 4 },
    ],
  },
  {
    id: 'regenboog', level: 6,
    title: 'de regenboog',
    lines: ['het is zaterdag.', 'tim wil fietsen, maar het regent.', 'hij kijkt boos naar buiten.',
      'dan komt de zon weer.', 'kijk! roept tim. een regenboog!', 'hij is rood, geel, groen en blauw.',
      'tim pakt snel zijn fiets.', 'nu kan hij toch nog fietsen.'],
    questions: [
      { q: 'wat wil tim doen?', choices: ['fietsen', 'zwemmen', 'lezen'], answer: 'fietsen', line: 1 },
      { waar: 'tim is blij met de regen.', ok: false, line: 2 },
      { q: 'wat ziet tim?', choices: ['een regenboog', 'een vliegtuig', 'een raket'], answer: 'een regenboog', line: 4 },
      { waar: 'tim kan toch nog fietsen.', ok: true, line: 7 },
    ],
  },
  {
    id: 'ziek', level: 6,
    title: 'bliep doet het niet',
    lines: ['op een ochtend doet bliep niets.', 'zijn lampje is uit.', 'wim schrikt.',
      'hij pakt een hamer en een sleutel.', 'hij kijkt in de buik van bliep.', 'daar zit een los draadje!',
      'wim zet het draadje vast.', 'piep! zegt bliep. ik doe het weer!'],
    questions: [
      { q: 'wat is er met het lampje?', choices: ['het is uit', 'het is rood', 'het is weg'], answer: 'het is uit', line: 1 },
      { waar: 'wim pakt een schaar.', ok: false, line: 3 },
      { q: 'wat zit er los?', choices: ['een draadje', 'een wiel', 'een knop'], answer: 'een draadje', line: 5 },
      { waar: 'bliep doet het weer.', ok: true, line: 7 },
    ],
  },
];

export function availableLongStories(level = 6, kern = CURRENT_KERN) {
  return LONG_STORIES.filter(s => s.level <= level && storyKern(s) <= kern);
}

function longStoryTexts(s) {
  return [s.title, ...s.lines, ...s.questions.flatMap(q => (q.waar ? [q.waar] : [q.q, ...q.choices]))];
}

// Een zin opdelen in woorden en leestekens: 'Hij is moe.' -> ['Hij', ' ', 'is', ' ', 'moe', '.']
export function tokens(text) {
  return text.match(/[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+/g) || [];
}
export const isWord = t => /^[A-Za-zÀ-ÿ]+$/.test(t);

function storyWords(story) {
  const texts = story.questions ? longStoryTexts(story) : [story.title, ...story.lines, story.question];
  return texts.flatMap(tokens).filter(isWord).map(w => w.toLowerCase());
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
  for (const s of LONG_STORIES) {
    for (const w of storyWords(s)) {
      if (!bank.has(w)) problems.push(`${s.id}: '${w}' staat niet in de woordenbank`);
    }
    if (s.lines.length < 7 || s.lines.length > 10) problems.push(`${s.id}: ${s.lines.length} zinnen`);
    s.questions.forEach((q, i) => {
      if (!s.lines[q.line]) problems.push(`${s.id} vraag ${i + 1}: line bestaat niet`);
      if (q.q && !q.choices.includes(q.answer)) problems.push(`${s.id} vraag ${i + 1}: antwoord staat niet bij de keuzes`);
      if (!q.q && typeof q.ok !== 'boolean') problems.push(`${s.id} vraag ${i + 1}: ok ontbreekt`);
    });
  }
  return problems.length ? problems : `Verhaaltjes kloppen (${STORIES.length} kort, ${LONG_STORIES.length} lang).`;
}
