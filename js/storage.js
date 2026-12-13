// Voortgang opslaan op dit apparaat (localStorage). Geen server, geen account.

const KEY = 'hetlab.v1';
export const DAY_GOAL = 25; // ⚡ waarmee Bliep's balk vandaag vol is

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function fresh() {
  return {
    energyTotal: 0,
    day: { date: today(), energy: 0 },
    words: {},          // per woord: { seen, firstTry, hints, lastSeen, byMachine }
    sounds: {},         // per klank (bv. 'ui'): { seen, firstTry }
    turbo: {},          // per lijst: { best (ms), times: [{ ms, date }] }
    readTimes: {},      // per woord: { n, totalMs } – hoe lang hij erover leest
    stories: {},        // per verhaal: { read, firstTry, hints, totalMs }
    flashMs: 1500,      // Woordflits: hoe lang het woord zichtbaar is
    lastRounds: {},     // per machine: woorden uit de vorige ronde
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const saved = { ...fresh(), ...JSON.parse(raw) };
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
  if (state.day.date !== today()) state.day = { date: today(), energy: 0 };
}

export function getState() {
  rollDay();
  return state;
}

// Energie komt er alleen bij, nooit af.
export function addEnergy(n = 1) {
  rollDay();
  state.energyTotal += n;
  state.day.energy += n;
  save();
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
