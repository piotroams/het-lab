// De missies: kapotte machines in het lab die we samen maken.
// Elk onderdeel kost energie (dat komt in de volgende stap).
import { getMission } from './storage.js';

export const MISSIONS = [
  { id: 'licht', name: 'Lichtmachine', emoji: '💡', parts: ['lamp', 'draad', 'knop'] },
  { id: 'muziek', name: 'Muziekmachine', emoji: '🎵', parts: ['toeter', 'trommel', 'snaar', 'knop'] },
  { id: 'ijsjes', name: 'IJsjesmachine', emoji: '🍦', parts: ['bak', 'kraan', 'hoorn', 'koeler'] },
  { id: 'raket', name: 'Raket', emoji: '🚀', parts: ['neus', 'vin', 'vin', 'raam', 'motor', 'vlam'] },
];

// De missie van nu, met hoeveel onderdelen er al in zitten.
export function currentMission() {
  const { index, parts } = getMission();
  const m = MISSIONS[Math.min(index, MISSIONS.length - 1)];
  return { ...m, index, done: parts, total: m.parts.length };
}
