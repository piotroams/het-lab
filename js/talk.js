// Alles wat Bliep zegt staat in dit bestand. Zo kunnen we voor elke zin
// een opname maken (tools/collect-lines.mjs verzamelt ze via allSpoken()).
import { rand } from './rounds.js';
import { MISSIONS } from './missions.js';

const comma = name => (name ? `, ${name}` : '');

export const HELLOS = ['Goedemorgen', 'Goedemiddag', 'Goedenavond'];
function hello() {
  const h = new Date().getHours();
  return HELLOS[h < 12 ? 0 : h < 18 ? 1 : 2];
}

// info komt van recordVisit() in storage.js.
export function greeting(info, name, hi = hello()) {
  const n = comma(name);
  if (info.firstEver) return `Hoi${n}! Ik ben Bliep, jouw robot. Samen maken we het lab!`;
  if (info.todayEnergy > 0) return `Daar ben je weer${n}! Zullen we verder gaan?`;
  if (info.daysAway !== null && info.daysAway >= 4) return `${hi}${n}! Ik heb je gemist! Fijn dat je er weer bent.`;
  if (info.streak >= 2) return `${hi}${n}! Al ${info.streak} dagen op rij in het lab. Knap hoor!`;
  if (info.daysAway === 1 && info.prevEnergy > 0) {
    return `${hi}${n}! Gisteren heb je ${info.prevEnergy} energie voor mij verdiend. Dank je wel!`;
  }
  return `${hi}${n}! Zullen we samen aan het werk gaan?`;
}

// Terug in het lab na een machine.
const backHomeLines = name => [
  `Goed gewerkt${comma(name)}! Welke machine nu?`,
  'Ik voel de energie! Kies nog een machine.',
  'Bliep bliep, dat ging goed! Wat gaan we nu doen?',
];
export function backHome(name) {
  const lines = backHomeLines(name);
  return lines[rand(lines.length)];
}

// Vaste zinnen in de machines.
export const SAY = {
  askName: 'Hoi! Ik ben Bliep. Hoe heet jij?',
  tryAgain: 'Probeer nog eens!',
  wfIntro: 'Lees het woord en tik op het plaatje dat erbij hoort. Tik op Start!',
  wfHint: 'Luister maar. Welk plaatje hoort erbij?',
  wfDuoIntro: 'Nu staan er twee woorden. Zoek het plaatje met allebei!',
  wfRaarIntro: 'Drie woorden horen bij elkaar. Welk woord hoort er niet bij?',
  wfRaarHint: 'Kijk naar de plaatjes. Welke hoort er niet bij?',
  wfRijmIntro: 'Drie woorden rijmen. Welk woord rijmt niet?',
  wfRijmHint: 'Luister goed naar het eind van elk woord.',
  wfPreciesIntro: 'Welk woord hoort bij het plaatje? Lees heel precies!',
  wfPreciesHint: 'Luister maar. Welk woord hoort bij wat ik zeg?',
  klIntro: 'Luister goed en bouw het woord met de tegels!',
  klListen: 'Luister!',
  klLookIntro: 'Bouw het woord bij het plaatje. Lukt het zonder luisteren?',
  klKeyIntro: 'De sleutelklank zit in het woord. Bouw het woord!',
  klHakIntro: 'Een lang woord! Luister, en bouw het met stukjes van het woord.',
  klGapIntro: 'Lees de zin. Welk woord past in het gat? Bouw het met de tegels!',
  klHint: 'Kijk, de letters staan er al een beetje. Maak het af!',
  tlChoose: 'Lees elk woord hardop en tik het aan. Kies een lijst!',
  tlFirst: 'Lees de woorden hardop. Tik elk woord aan als je het gelezen hebt.',
  tlTooFast: 'Woesh, dat ging wel héél snel!',
  tlTooFastText: 'Lees je elk woord hardop? Probeer het nog eens rustig.',
  tlFirstRecordText: 'Volgende keer nog sneller?',
  vhIntro: 'Lees het verhaal. Weet je een woord niet? Tik erop!',
  vhLangIntro: 'Lees goed. Daarna komen er vragen!',
  vhLangQ: 'Nu de vragen! Kijk gerust nog eens in het verhaal.',
  vhLangHint: 'Kijk, dit staat er in het verhaal.',
  vhHint: 'Kijk naar de gele zin. Welk plaatje past erbij?',
  vhPlaatjeIntro: 'Lees de zin. Welk plaatje past erbij?',
  vhReadAloud: 'Luister, ik lees de zin voor.',
  vhKloptIntro: 'Klopt de zin bij het plaatje? Tik op het blije gezicht. Klopt hij niet? Tik op het sippe gezicht.',
  vhKloptHint: 'Kijk nog eens goed naar het plaatje.',
  vhKoppelIntro: 'Tik op het begin van een zin. Tik dan op het eind dat erbij past.',
  vhKoppelFirst: 'Tik eerst op een begin, links.',
  vhKoppelTry: 'Die past niet. Lees de hele zin. Klopt hij?',
  vhKoppelHint: 'Kijk, dat stukje past erbij!',
  vhVolgordeIntro: 'Wat gebeurt er eerst? Tik de zin bij plaatje één.',
  vhVolgorde2: 'En nu de zin bij plaatje twee.',
  vhVolgorde3: 'En de zin bij plaatje drie.',
  vhVolgordeHint: 'Kijk, deze zin hoort bij dit plaatje.',
};

// De missie in het lab.
export const MISSION = {
  intro: m => `De ${m.name} is kapot! Help je mee om hem te maken?`,
  how: 'Elk onderdeel kost energie. Die verdien je bij de machines hieronder!',
  shelf: 'Op deze plank komen alle machines die wij samen maken.',
  need: n => (n === 1
    ? 'Nog één energie, dan is het volgende onderdeel klaar!'
    : `Nog ${n} energie, dan is het volgende onderdeel klaar!`),
  ready: 'Er is een onderdeel klaar! Tik op de machine om het erin te zetten!',
  readyMore: 'Er is nog een onderdeel klaar! Tik nog een keer op de machine!',
  installed: left => (left === 1
    ? 'Klik! Het onderdeel zit erin. Nog één te gaan!'
    : `Klik! Het onderdeel zit erin. Nog ${left} te gaan!`),
  done: (m, name) => `Hij doet het${comma(name)}! De ${m.name} is klaar. Wat knap van jou!`,
  next: m => `Op naar de volgende missie: de ${m.name}!`,
  levelUp: 'Alle oefenmachines zijn nu een sterretje moeilijker. Jij kunt het!',
  allDone: 'Alle machines in het lab doen het! Jij bent een echte uitvinder!',
  gain: m => `Die energie gaat naar de ${m.name}!`,
  roundReady: 'Er is een onderdeel klaar! Ga terug naar het lab om het erin te zetten.',
  readyLater: 'Er is een onderdeel klaar! Na de missie zet je het erin.',
  newMachines: 'Nieuws! Er staan vijf nieuwe kapotte machines in het lab. Ze zijn groter en moeilijker. De eerste is de Robothond!',
};

// De missie van vandaag (vier rondes).
const STEP_LEFT = ['', 'Nog drie te gaan.', 'Nog twee te gaan.', 'Nog één te gaan.'];
const STEP_NUM = ['', 'één', 'twee', 'drie', 'vier'];
export const SESSION = {
  start: 'Zullen we beginnen? Tik op Start de missie!',
  resume: 'Tik op Ga verder om de missie af te maken!',
  doneToday: 'De missie van vandaag is klaar. Morgen is er een nieuwe!',
  step: n => (n >= 4 ? 'Ronde vier is klaar! De missie is af!' : `Ronde ${STEP_NUM[n]} is klaar! ${STEP_LEFT[n]}`),
  pause: 'Even pauze. Tik op Ga verder als je weer zin hebt!',
  done: name => `Missie van vandaag klaar${comma(name)}! Wat heb jij hard gewerkt!`,
  bonusOffer: 'Wil je nog een bonusronde? Die geeft drie extra energie!',
  bonusDone: 'Bonus klaar! Drie extra energie voor jou.',
};

export const PRAISE = ['Goed zo!', 'Super!', 'Knap gedaan!', 'Yes, energie!', 'Top!'];

// Zinnen met een getal (seconden of energie).
export const TURBO = {
  record: s => `Jouw record: ${s} seconden. Lukt het nog sneller?`,
  newRecord: s => `Nieuw record! ${s} seconden`,
  oldRecord: s => `Je oude record was ${s} seconden.`,
  firstRecord: s => `Je eerste record! ${s} seconden`,
  good: s => `Goed gelezen! ${s} seconden`,
  yourRecord: s => `Je record is ${s} seconden. Zet hem op!`,
};
export const roundEnd = (name, energy) =>
  `Super${comma(name)}! Je hebt ${energy} energie verdiend. Bliep is blij!`;

// Bliep aantikken: om en om een grapje en een leestip.
// say: wat Bliep hardop zegt, als dat anders moet dan de tekst. Telefoonstemmen
// spreken losse lettergroepjes (zoals 'ui') soms raar uit, dus hardop gebruiken
// we liever voorbeeldwoorden.
const JOKES = [
  { text: 'Bliep bliep! Dat kietelt!', anim: 'wiggle' },
  { text: 'Kijk, ik kan dansen!', anim: 'dance' },
  { text: 'Weet je wat ik het liefst eet? Letters! Mmm, een lekkere ui.', anim: 'jump' },
  { text: 'Ik ben een robot. Jij bent een uitvinder. Samen zijn wij een team!', anim: 'jump' },
  { text: 'Hihi, niet op mijn neus drukken!', anim: 'wiggle' },
  { text: 'Bieb... bliep... ik laad op!', anim: 'spin' },
  { text: 'Mijn antenne gloeit als ik blij ben. En nu ben ik heel blij!', anim: 'jump' },
  { text: 'Weet je wat een robot eet als ontbijt? Bouten en moeren met melk!', anim: 'dance' },
];

const TIPS = [
  { text: 'Tip: kijk naar het hele woord, niet letter voor letter.' },
  { text: 'Tip: plak de klanken aan elkaar, zoals de wagons van een trein. Niet hakken!' },
  { text: 'Tip: twee letters die samen één klank maken, zoals oe en ui, lees je in één keer. Ze hebben een streep eronder.',
    say: 'Tip: twee letters die samen één klank maken, zoals in koe en in muis, lees je in één keer. Ze hebben een streep eronder.' },
  { text: 'Tip: lees een woord twee keer. De tweede keer gaat het vast sneller!' },
  { text: 'Tip: zet je vinger onder het woord. Dan blijven je ogen op de goede plek.' },
  { text: 'Tip: kijk eerst naar het begin van het woord. Kijk dan naar het eind.' },
  { text: 'Tip: ken je al een stukje van het woord? Zoals ijs in ijsje? Dan ben je al bijna klaar!' },
  { text: 'Tip: lees het woord eerst stil in je hoofd. Zeg het dan hardop.' },
  { text: 'Tip: klopt het woord niet met de zin? Lees het dan nog eens.' },
  { text: 'Tip: bij een punt is de zin klaar. Daar mag je even ademen.' },
  { text: 'Tip: in geit en in ijs hoor je dezelfde klank. Maar je schrijft het anders: ei en ij.',
    say: 'Tip: in geit en in ijs hoor je dezelfde klank. Maar je schrijft het anders.' },
  { text: 'Tip: in auto en in kou hoor je ook dezelfde klank: au en ou.',
    say: 'Tip: in auto en in kou hoor je ook dezelfde klank. Maar je schrijft het anders.' },
  { text: 'Tip: kat heeft een korte a. Maan heeft er twee: aa. Dat is een lange klank.',
    say: 'Tip: kat heeft één a, dat klinkt kort. Maan heeft er twee, dat klinkt lang.' },
  { text: 'Pas op: ui en eu lijken op elkaar. Kijk goed: muis of neus?',
    say: 'Pas op: muis en neus lijken op elkaar. Kijk goed naar de middelste letters!' },
  { text: 'Foutjes maken mag! Daar leer je van. Ik maak ook foutjes. Bliep!' },
  { text: 'Elke dag een beetje lezen maakt je supersnel. Echt waar!' },
];

// Uit een zakje trekken: pas herhalen als alles een keer geweest is.
function bag(items) {
  let left = [];
  return () => {
    if (!left.length) left = [...items].sort(() => Math.random() - 0.5);
    return left.pop();
  };
}
const nextJoke = bag(JOKES);
const nextTip = bag(TIPS.map(t => ({ anim: 'wiggle', mood: 'denkt', ...t })));
let taps = 0;

export function tapLine() {
  taps++;
  return taps % 2 ? nextJoke() : nextTip();
}

// Alle zinnen die Bliep kan zeggen, voor de opnames.
// NAME en NUM zijn plekken waar later een naam of getal komt.
export function allSpoken(NAME, NUM) {
  const out = [];
  const add = (...xs) => out.push(...xs);
  add(...Object.values(SAY), ...PRAISE);
  add(...MISSIONS.map(MISSION.intro), ...MISSIONS.map(MISSION.next), ...MISSIONS.map(MISSION.gain));
  add(MISSION.readyLater, MISSION.newMachines, SESSION.start, SESSION.resume, SESSION.doneToday,
      SESSION.pause, SESSION.bonusOffer, SESSION.bonusDone);
  for (const k of range(1, 4)) add(SESSION.step(k));
  for (const n of [NAME, '']) add(SESSION.done(n));
  add(MISSION.levelUp, MISSION.how, MISSION.shelf, MISSION.ready, MISSION.readyMore, MISSION.allDone, MISSION.roundReady);
  for (const k of range(1, 25)) add(MISSION.need(k));
  for (const k of range(1, 6)) add(MISSION.installed(k));
  for (const n of [NAME, '']) add(...MISSIONS.map(m => MISSION.done(m, n)));
  for (const t of [...JOKES, ...TIPS]) add(t.say || t.text);
  for (const n of [NAME, '']) {
    add(...backHomeLines(n));
    for (const hi of HELLOS) {
      const base = { firstEver: false, todayEnergy: 0, daysAway: 2, streak: 1, prevEnergy: 0 };
      add(greeting({ ...base, firstEver: true }, n, hi), greeting({ ...base, todayEnergy: 1 }, n, hi),
          greeting({ ...base, daysAway: 5 }, n, hi), greeting(base, n, hi));
      for (const k of range(2, 30)) add(greeting({ ...base, streak: k }, n, hi));
      for (const k of range(1, 40)) add(greeting({ ...base, daysAway: 1, prevEnergy: k }, n, hi));
      // Grotere getallen: de zin wordt rond het getal geknipt.
      add(greeting({ ...base, streak: 999 }, n, hi).replace('999', NUM));
      add(greeting({ ...base, daysAway: 1, prevEnergy: 999 }, n, hi).replace('999', NUM));
    }
    for (const k of [...range(1, 30), NUM]) add(roundEnd(n, k));
  }
  for (const f of Object.values(TURBO)) add(f(NUM));
  return out;
}
function range(a, b) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}
