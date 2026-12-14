// Wat Bliep zegt: begroetingen en reacties als je hem aantikt.
import { rand } from './rounds.js';

const comma = name => (name ? `, ${name}` : '');

function hello() {
  const h = new Date().getHours();
  if (h < 12) return 'Goedemorgen';
  if (h < 18) return 'Goedemiddag';
  return 'Goedenavond';
}

// info komt van recordVisit() in storage.js.
export function greeting(info, name) {
  const n = comma(name);
  if (info.firstEver) return `Hoi${n}! Ik ben Bliep, jouw robot. Samen maken we het lab!`;
  if (info.todayEnergy > 0) return `Daar ben je weer${n}! Zullen we verder gaan?`;
  if (info.daysAway !== null && info.daysAway >= 4) return `${hello()}${n}! Ik heb je gemist! Fijn dat je er weer bent.`;
  if (info.streak >= 2) return `${hello()}${n}! Al ${info.streak} dagen op rij in het lab. Knap hoor!`;
  if (info.daysAway === 1 && info.prevEnergy > 0) {
    return `${hello()}${n}! Gisteren heb je ${info.prevEnergy} energie voor mij verdiend. Dank je wel!`;
  }
  return `${hello()}${n}! Zullen we samen aan het werk gaan?`;
}

// Terug in het lab na een machine.
export function backHome(name) {
  const lines = [
    `Goed gewerkt${comma(name)}! Welke machine nu?`,
    'Ik voel de energie! Kies nog een machine.',
    'Bliep bliep, dat ging goed! Wat gaan we nu doen?',
  ];
  return lines[rand(lines.length)];
}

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
