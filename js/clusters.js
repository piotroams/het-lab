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

export function splitUnits(word) {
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
