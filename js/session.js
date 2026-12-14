// De missie van vandaag: Bliep kiest 4 rondes, elke machine één keer.
// Rustig begin (Woordflits of Klankenlab), Turbo-lijst in het midden,
// Verhaaltjes als laatste (dan is hij warm). Daarna mag er een bonusronde.
import { dateKey, getSession, saveSession, lastScore } from './storage.js';

export const ROUNDS = 4;
export const ICONS = { woordflits: '⚡', klankenlab: '🔤', turbolijst: '🏁', verhaaltjes: '📖' };

export function startSession() {
  const first = Math.random() < 0.5 ? 'woordflits' : 'klankenlab';
  const second = first === 'woordflits' ? 'klankenlab' : 'woordflits';
  const s = {
    date: dateKey(), order: [first, 'turbolijst', second, 'verhaaltjes'],
    done: 0, energy: 0, scores: {}, bonus: false,
  };
  saveSession(s);
  return s;
}

// null = vandaag nog niet begonnen; anders { ...sessie, finished }
export function currentSession() {
  const s = getSession();
  return s ? { ...s, finished: s.done >= ROUNDS } : null;
}

// Een ronde van de missie is klaar.
export function finishRound(machine, energy) {
  const s = getSession();
  if (!s) return null;
  const score = lastScore();
  s.scores[machine] = score && score.machine === machine ? score.ratio : 0.6;
  s.done += 1;
  s.energy += energy;
  saveSession(s);
  return { ...s, finished: s.done >= ROUNDS };
}

// De bonusronde: de machine die vandaag het best ging.
export function bonusMachine() {
  const s = getSession();
  if (!s) return 'woordflits';
  return Object.entries(s.scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'woordflits';
}

export function finishBonus(energy) {
  const s = getSession();
  if (!s) return;
  s.bonus = true;
  s.energy += energy;
  saveSession(s);
}
