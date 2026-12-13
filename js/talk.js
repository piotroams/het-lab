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

// Bliep aantikken: een grapje, een tip of een dansje.
const TAPS = [
  { text: 'Bliep bliep! Dat kietelt!', anim: 'wiggle' },
  { text: 'Kijk, ik kan dansen!', anim: 'dance' },
  { text: 'Weet je wat ik het liefst eet? Letters! Mmm, een lekkere ui.', anim: 'jump' },
  { text: 'Tip: kijk naar het hele woord, niet letter voor letter.', anim: 'wiggle' },
  { text: 'Ik ben een robot. Jij bent een uitvinder. Samen zijn wij een team!', anim: 'jump' },
  { text: 'Hihi, niet op mijn neus drukken!', anim: 'wiggle' },
  { text: 'Bieb... bliep... ik laad op!', anim: 'spin' },
  { text: 'Pas op: ui en eu lijken een beetje op elkaar. Goed kijken!', anim: 'wiggle' },
  { text: 'Mijn antenne gloeit als ik blij ben. En nu ben ik heel blij!', anim: 'jump' },
  { text: 'Weet je wat een robot eet als ontbijt? Bouten en moeren met melk!', anim: 'dance' },
];
let lastTap = -1;
export function tapLine() {
  let i;
  do { i = rand(TAPS.length); } while (i === lastTap && TAPS.length > 1);
  lastTap = i;
  return TAPS[i];
}
