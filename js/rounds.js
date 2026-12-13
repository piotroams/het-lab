// Gedeelde logica: woorden kiezen voor een ronde, schudden, toeval.
import { CURRENT_KERN } from './words.js';

export const rand = n => Math.floor(Math.random() * n);

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function weight(w, stats) {
  const s = stats[w.word];
  if (!s) return 1.5;                     // nog nooit gezien
  if (s.lastFirstTry === false) return 3; // vorige keer lastig: vaker terug
  return 1;
}

function weightedTake(group, stats) {
  const total = group.reduce((sum, w) => sum + weight(w, stats), 0);
  let r = Math.random() * total;
  for (let i = 0; i < group.length; i++) {
    r -= weight(group[i], stats);
    if (r <= 0) return group.splice(i, 1)[0];
  }
  return group.pop();
}

// Ongeveer 1 op de 3 woorden uit de huidige kern, de rest verdeeld over
// alle eerdere kernen. Woorden uit de vorige ronde alleen als het niet anders kan.
export function pickRound(pool, stats, lastRound, n, current = CURRENT_KERN) {
  n = Math.min(n, pool.length);
  const byKern = {};
  for (const w of pool) (byKern[w.kern] ||= []).push(w);
  const notLast = group => {
    const fresh = group.filter(w => !lastRound.includes(w.word));
    return fresh.length ? fresh : group;
  };

  const chosen = [];
  const take = kern => {
    const group = byKern[kern];
    if (!group || !group.length) return false;
    const w = weightedTake(notLast(group), stats);
    byKern[kern] = group.filter(x => x !== w);
    chosen.push(w);
    return true;
  };

  const earlier = Object.keys(byKern).map(Number).filter(k => k !== current);
  // Liever iets minder nieuwe woorden dan een woord uit de vorige ronde herhalen.
  const freshCurrent = (byKern[current] || []).filter(w => !lastRound.includes(w.word)).length;
  const currentShare = earlier.length ? Math.min(Math.round(n / 3), Math.max(1, freshCurrent)) : n;
  for (let i = 0; i < currentShare && take(current); i++);

  let order = shuffle(earlier);
  while (chosen.length < n) {
    const before = chosen.length;
    for (const k of order) {
      if (chosen.length >= n) break;
      take(k);
    }
    if (chosen.length === before) {
      // Eerdere kernen zijn op: vul aan met wat er nog is.
      if (!take(current)) break;
    }
    order = shuffle(earlier);
  }
  return shuffle(chosen);
}
