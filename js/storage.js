// Voortgang opslaan op dit apparaat (localStorage). Geen server, geen account.

const KEY = 'hetlab.v1';
export const DAY_GOAL = 25; // ⚡ waarmee Bliep's balk vandaag vol is

const pad = n => String(n).padStart(2, '0');
export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
const today = () => dateKey();

// Aantal dagen tussen twee datums ('2026-12-13').
export function daysBetween(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

function fresh() {
  return {
    profile: { name: '' },  // alleen op dit apparaat, nooit in de code
    energyTotal: 0,
    day: { date: today(), energy: 0 },
    dayLog: {},         // per datum: verdiende ⚡ (laatste 90 dagen)
    visits: [],         // datums waarop het lab open was (laatste 90)
    words: {},          // per woord: { seen, firstTry, hints, lastSeen, byMachine }
    sounds: {},         // per klank (bv. 'ui'): { seen, firstTry }
    turbo: {},          // per lijst: { best (ms), times: [{ ms, date }] }
    readTimes: {},      // per woord: { n, totalMs } – hoe lang hij erover leest
    stories: {},        // per verhaal: { read, firstTry, hints, totalMs }
    flashMs: 1500,      // Woordflits: hoe lang het woord zichtbaar is
    lastRounds: {},     // per machine: woorden uit de vorige ronde
    levelDrop: {},      // per machine: hoeveel niveaus lager (vangnet)
    lastModes: {},      // per machine: soort oefening van de laatste rondes
    session: null,      // de missie van vandaag: { date, order, done, energy, scores, bonus }
    timeLog: {},        // per datum: hoeveel ms er echt geoefend is
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const saved = { ...fresh(), ...JSON.parse(raw) };
    saved.profile = { ...fresh().profile, ...saved.profile };
    // Vijf nieuwe machines (dec. 2026). Wie alles al af had, begint met een lege
    // balk: oude spaar-energie telt niet, anders gaat het weer te snel.
    if (saved.mission && !saved.mission.bigLab) {
      if (saved.mission.index >= 4) {
        saved.mission.spent = saved.energyTotal;
        saved.mission.parts = 0;
        saved.mission.announce = true;
      }
      saved.mission.bigLab = true;
    }
    // Oudere versie bewaarde één lijst voor Woordflits.
    if (saved.lastRound) {
      saved.lastRounds.woordflits ||= saved.lastRound;
      delete saved.lastRound;
    }
    return saved;
  } catch {
    return fresh();
  }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* opslag vol of uit */ }
}

function rollDay() {
  if (state.day.date !== today()) state.day = { date: today(), energy: 0, machines: {} };
  state.day.machines ||= {};
}

function trimLog() {
  const keys = Object.keys(state.dayLog).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 90))) delete state.dayLog[k];
}

// ---------- Profiel en bezoeken ----------

export function getName() {
  return state.profile.name || '';
}

export function setName(name) {
  state.profile.name = name;
  save();
}

// Het lab gaat open: bezoek bijhouden. Geeft info voor Bliep's begroeting.
export function recordVisit() {
  rollDay();
  const t = today();
  const prev = state.visits.filter(d => d !== t).at(-1) || null;
  const firstEver = state.visits.length === 0;
  if (!state.visits.includes(t)) state.visits.push(t);
  state.visits = state.visits.slice(-90);
  save();

  // Hoeveel dagen op rij (vandaag meegeteld)?
  let streak = 1;
  for (let i = state.visits.length - 2; i >= 0; i--) {
    if (daysBetween(state.visits[i], state.visits[i + 1]) === 1) streak++;
    else break;
  }
  return {
    firstEver,
    daysAway: prev ? daysBetween(prev, t) : null,
    prevEnergy: prev ? state.dayLog[prev] || 0 : 0,
    todayEnergy: state.day.energy,
    streak,
  };
}

export function getState() {
  rollDay();
  return state;
}

// Energie komt er alleen bij, nooit af.
// machine: welke machine het lampje vandaag aan heeft gezet.
export function addEnergy(n = 1, machine = null) {
  rollDay();
  state.energyTotal += n;
  state.day.energy += n;
  if (machine) state.day.machines[machine] = true;
  state.dayLog[state.day.date] = state.day.energy;
  trimLog();
  save();
}

// Op welke machines is vandaag geoefend? { woordflits: true, ... }
export function practisedToday() {
  rollDay();
  return { ...state.day.machines };
}

// Missie: welke machine we nu maken, hoeveel onderdelen er al in zitten en
// hoeveel energie er al in onderdelen is gestopt. Alle energie die ooit
// verdiend is telt mee; wat nog niet gebruikt is, gaat naar het volgende onderdeel.
function mission() {
  state.mission = { index: 0, parts: 0, spent: 0, bigLab: true, ...state.mission };
  return state.mission;
}

// Eén keer vertellen dat er nieuwe machines zijn.
export function takeAnnouncement() {
  const m = mission();
  if (!m.announce) return false;
  delete m.announce;
  save();
  return true;
}

export function getMission() {
  const m = mission();
  return { ...m, available: Math.max(0, state.energyTotal - m.spent) };
}

// Een onderdeel erin zetten. Is de machine daarmee af, dan begint de volgende.
export function installPart(cost, total) {
  const m = mission();
  m.spent += cost;
  m.parts += 1;
  const completed = m.parts >= total;
  if (completed) {
    m.index += 1;
    m.parts = 0;
  }
  save();
  return { completed };
}

export function dayCharge() {
  rollDay();
  return Math.min(1, state.day.energy / DAY_GOAL);
}

// Resultaat van één woord bewaren.
// machine: 'woordflits' | 'klankenlab' | ...
// units: de klankeenheden van het woord; unitOk (optioneel): per eenheid of
// die meteen goed was. Zonder unitOk telt het woordresultaat voor elke eenheid.
export function recordWord(word, { machine, firstTry, hint, units = [], unitOk = null }) {
  const w = state.words[word] || { seen: 0, firstTry: 0, hints: 0, lastSeen: 0 };
  w.seen += 1;
  if (firstTry) w.firstTry += 1;
  if (hint) w.hints += 1;
  w.lastSeen = Date.now();
  w.lastFirstTry = !!firstTry;
  if (machine) {
    w.byMachine ||= {};
    const m = w.byMachine[machine] ||= { seen: 0, firstTry: 0 };
    m.seen += 1;
    if (firstTry) m.firstTry += 1;
  }
  state.words[word] = w;

  // Per klank: hoe vaak geoefend en hoe vaak meteen goed (voor het oudergedeelte).
  units.forEach((u, i) => {
    const key = u.toLowerCase();
    const s = state.sounds[key] ||= { seen: 0, firstTry: 0 };
    s.seen += 1;
    if (unitOk ? unitOk[i] : firstTry) s.firstTry += 1;
  });
  save();
}

export function setFlashMs(ms) { state.flashMs = ms; save(); }

// ---------- Verhaaltjes ----------

export function storyReads(id) {
  return state.stories[id]?.read ?? 0;
}

export function recordStory(id, { firstTry, hint, ms }) {
  const s = state.stories[id] ||= { read: 0, firstTry: 0, hints: 0, totalMs: 0 };
  s.read += 1;
  if (firstTry) s.firstTry += 1;
  if (hint) s.hints += 1;
  s.totalMs += ms;
  save();
}

// ---------- Turbo-lijst ----------

export function getTurboBest(listId) {
  return state.turbo[listId]?.best ?? null;
}

// Bewaart een tijd. Geeft terug of het een nieuw record is.
export function recordTurbo(listId, ms) {
  const t = state.turbo[listId] ||= { best: null, times: [] };
  const prevBest = t.best;
  const isRecord = prevBest === null || ms < prevBest;
  if (isRecord) t.best = ms;
  t.times.push({ ms, date: Date.now() });
  t.times = t.times.slice(-30);
  save();
  return { isRecord, prevBest };
}

export function turboPlays(listId) {
  return state.turbo[listId]?.times.length || 0;
}

// Hoe lang hij over elk woord deed (tijd tussen twee tikken).
export function recordReadTimes(pairs) {
  for (const [word, ms] of pairs) {
    const r = state.readTimes[word] ||= { n: 0, totalMs: 0 };
    r.n += 1;
    r.totalMs += ms;
  }
  save();
}

// Elke machine onthoudt haar eigen vorige ronde.
export function getLastRound(machine) {
  return state.lastRounds[machine] || [];
}
export function setLastRound(machine, words) {
  state.lastRounds[machine] = words;
  save();
}

// ---------- Niveaus ----------
// Het niveau volgt de missie: Lichtmachine 1, Muziekmachine 2, IJsjesmachine 3,
// Raket 4 (en als alles af is blijft het 4).
// Niveau per machine: zie MISSION_LEVEL in missions.js (hier herhaald om een kringetje te vermijden).
const LEVEL_BY_MISSION = [1, 2, 3, 4, 5, 5, 6, 6, 6];
export function missionLevel() {
  const i = mission().index;
  return LEVEL_BY_MISSION[Math.min(i, LEVEL_BY_MISSION.length - 1)];
}

// Vangnet: ging een ronde moeizaam (minder dan de helft meteen goed), dan is de
// volgende ronde van die machine één niveau lager. Gaat het weer goed (80% of
// meer), dan klimt hij terug. Dit zeggen we niet hardop.
export function machineLevel(machine) {
  const drop = state.levelDrop?.[machine] || 0;
  return Math.max(1, missionLevel() - drop);
}

export function recordRound(machine, good, total) {
  if (!total) return;
  state.lastScore = { machine, ratio: good / total };
  state.levelDrop ||= {};
  const drop = state.levelDrop[machine] || 0;
  const ratio = good / total;
  if (ratio < 0.5) state.levelDrop[machine] = Math.min(drop + 1, missionLevel() - 1);
  else if (ratio >= 0.8 && drop > 0) state.levelDrop[machine] = drop - 1;
  save();
}

// Welke soort oefening de laatste rondes was (om af te wisselen).
export function getLastModes(machine) {
  return state.lastModes?.[machine] || [];
}
export function setLastMode(machine, mode) {
  state.lastModes ||= {};
  state.lastModes[machine] = [mode, ...getLastModes(machine)].slice(0, 3);
  save();
}

// Hoe ging de laatste ronde? (Voor de bonusronde: de machine die het best ging.)
export function lastScore() {
  return state.lastScore || null;
}

// ---------- De missie van vandaag (sessie) ----------
// Geldt alleen voor vandaag; morgen begint er een nieuwe.
export function getSession() {
  const s = state.session;
  return s && s.date === today() ? s : null;
}
export function saveSession(s) {
  state.session = s;
  save();
}

// ---------- Oefentijd ----------
export function addTime(ms) {
  rollDay();
  state.timeLog ||= {};
  const d = state.day.date;
  state.timeLog[d] = (state.timeLog[d] || 0) + ms;
  const keys = Object.keys(state.timeLog).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 90))) delete state.timeLog[k];
  save();
}
export function timeToday() {
  return state.timeLog?.[today()] || 0;
}
export function energyToday() {
  rollDay();
  return state.day.energy;
}
