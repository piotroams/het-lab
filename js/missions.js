// De missies: kapotte machines in het lab die we samen maken.
// Elk onderdeel kost energie (cost). Energie verdien je bij de oefenmachines.
import { getMission, installPart } from './storage.js';

export const MISSIONS = [
  { id: 'licht', name: 'Lichtmachine', emoji: '💡', cost: 10, parts: ['lamp', 'draad', 'knop'] },
  { id: 'muziek', name: 'Muziekmachine', emoji: '🎵', cost: 12, parts: ['toeter', 'trommel', 'snaren', 'knop'] },
  { id: 'ijsjes', name: 'IJsjesmachine', emoji: '🍦', cost: 12, parts: ['bak', 'kraan', 'hoorntje', 'koeler'] },
  { id: 'raket', name: 'Raket', emoji: '🚀', cost: 15, parts: ['neus', 'vin', 'vin', 'raam', 'motor', 'vlam'] },
];

// De missie van nu.
// have: energie in de balk (0..cost); ready: er is een onderdeel klaar.
// allDone: alle machines zijn gemaakt (dan blijft de Raket staan, aan).
export function currentMission() {
  const { index, parts, available } = getMission();
  const allDone = index >= MISSIONS.length;
  const m = MISSIONS[Math.min(index, MISSIONS.length - 1)];
  const total = m.parts.length;
  const done = allDone ? total : parts;
  const have = allDone ? m.cost : Math.min(available, m.cost);
  return { ...m, index, done, total, have, need: m.cost - have, ready: !allDone && available >= m.cost, allDone };
}

// Hoe vol Bliep's buik is: hetzelfde als de balk van de machine.
export function missionCharge() {
  const m = currentMission();
  return m.have / m.cost;
}

// Onderdeel erin zetten (alleen als er een klaar is).
export function installNextPart() {
  const m = currentMission();
  if (!m.ready) return null;
  return { ...installPart(m.cost, m.total), mission: m, part: m.done };
}
