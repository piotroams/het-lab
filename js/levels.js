// Welke soort oefening een machine deze ronde doet.
// modes: { soort: vanaf welk niveau }. Afwisselen: niet twee keer hetzelfde
// achter elkaar (als er keus is); de nieuwste soort komt iets vaker.
import { getLastModes, setLastMode } from './storage.js';

export function pickMode(machine, modes, level) {
  const open = Object.entries(modes).filter(([, from]) => from <= level);
  // Alleen om te testen (in de console): window.__forceMode = 'rijm'
  const forced = typeof window !== 'undefined' && window.__forceMode;
  let mode;
  if (forced && modes[forced]) mode = forced;
  else {
    const last = getLastModes(machine)[0];
    const choices = open.length > 1 ? open.filter(([m]) => m !== last) : open;
    const newest = Math.max(...open.map(([, from]) => from));
    const bag = choices.flatMap(([m, from]) => (from === newest && open.length > 1 ? [m, m] : [m]));
    mode = bag[Math.floor(Math.random() * bag.length)];
  }
  setLastMode(machine, mode);
  return mode;
}
