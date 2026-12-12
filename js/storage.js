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
    words: {},          // per woord: { seen, firstTry, hints, lastSeen }
    flashMs: 1500,      // Woordflits: hoe lang het woord zichtbaar is
    lastRound: [],      // woorden uit de vorige Woordflits-ronde
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    return { ...fresh(), ...JSON.parse(raw) };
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

export function recordWord(word, { firstTry, hint }) {
  const w = state.words[word] || { seen: 0, firstTry: 0, hints: 0, lastSeen: 0 };
  w.seen += 1;
  if (firstTry) w.firstTry += 1;
  if (hint) w.hints += 1;
  w.lastSeen = Date.now();
  w.lastFirstTry = !!firstTry;
  state.words[word] = w;
  save();
}

export function setFlashMs(ms) { state.flashMs = ms; save(); }
export function setLastRound(words) { state.lastRound = words; save(); }
