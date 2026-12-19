// Splitst een woord in klankeenheden: 'muis' -> ['m', 'ui', 's'].
// Klankclusters zijn één eenheid en worden samen gemarkeerd.

// Langste eerst, zodat 'eeuw' niet als 'ee' + 'uw' wordt gelezen.
// Nu bekend (kern 1–6): aa ee oo uu ie oe eu ui au ou ei ij.
// De rest is voor latere kernen van groep 3.
export const CLUSTERS = [
  'ieuw', 'eeuw',
  'sch', 'aai', 'ooi', 'oei',
  'aa', 'ee', 'oo', 'uu', 'ie', 'oe', 'eu', 'ui', 'au', 'ou', 'ei', 'ij',
  'uw', 'ch', 'ng', 'nk',
];

// Woorden met lettergrepen (uit de woordenbank): een klank loopt nooit over de
// grens van een lettergreep heen (pan-nen-koek: n + k, niet nk).
const SYLLABLES = new Map();
export function registerSyllables(word, syllables) {
  if (syllables.length > 1) SYLLABLES.set(word, syllables);
}

export function splitUnits(word) {
  const bare = word.toLowerCase().replace(/[^a-zë]+$/, ''); // 'pannenkoek.' → 'pannenkoek'
  const syl = SYLLABLES.get(bare);
  if (syl) {
    let at = 0;
    const units = syl.flatMap(s => {
      const part = word.slice(at, at + s.length);
      at += s.length;
      return splitPart(part);
    });
    return at < word.length ? [...units, ...splitPart(word.slice(at))] : units;
  }
  return splitPart(word);
}

function splitPart(word) {
  const units = [];
  let i = 0;
  const w = word.toLowerCase();
  while (i < w.length) {
    const hit = CLUSTERS.find(c => w.startsWith(c, i));
    if (hit) {
      units.push(word.slice(i, i + hit.length));
      i += hit.length;
    } else {
      units.push(word[i]);
      i += 1;
    }
  }
  return units;
}

export function isCluster(unit) {
  return unit.length > 1;
}

// HTML voor een woord, met clusters als één gekleurde eenheid.
export function wordHTML(word) {
  const inner = splitUnits(word)
    .map(u => (isCluster(u) ? `<span class="cl">${u}</span>` : u))
    .join('');
  return `<span class="word" lang="nl">${inner}</span>`;
}
