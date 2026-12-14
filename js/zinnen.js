// Zinnen voor de oefeningen die lijken op zijn leesboek. Alles in kleine letters.
// Eigen zinnen (niet uit het boek overgenomen). Elk woord moet in words.js staan:
// controleer met (await import('./js/zinnen.js')).checkZinnen()
import { wordInfo, CURRENT_KERN } from './words.js';

// ---------- Klankenlab: zin-gat ----------
// Hij leest de zin en bouwt het woord dat in het gat past. [woord] = het gat.
export const GAPS = [
  'ik zet het [wiel] aan de kar.',
  'de [kat] zit op het bed.',
  'de [hond] blaft naar de rat.',
  'tim eet een [koek].',
  'de [vis] zwemt in de sloot.',
  'saar heeft een [pet] op.',
  'het [vuur] is heet.',
  'wim leest een [boek].',
  'de [muis] eet kaas.',
  'de [tand] van bas is los.',
  'de [bij] zit op de bloem.',
  'bliep zit in de [doos].',
  'het [ijs] is koud.',
  'teun rijdt op de [fiets].',
  'de [trein] stopt hier.',
  'er staat een [boom] in de tuin.',
  'de [geit] eet gras.',
  'jip doet zijn [jas] aan.',
  'de [ster] is geel.',
  'loes trapt de [bal].',
  'het [paard] rent door de wei.',
  'de [slak] is traag.',
  'fien bakt een [taart].',
  'de [uil] zit in de boom.',
  'ik bel aan bij de [deur].',
  'tim trekt zijn [broek] aan.',
  'de [lamp] is aan.',
  'jet wast haar [hand].',
  'de [klok] tikt.',
  'de [zon] is heet.',
  'de [kip] legt een ei.',
  'het [spook] roept boe!',
  'saar zit op de [stoel].',
  'ik heb een [bril] op mijn neus.',
  'de [koe] geeft melk.',
  'bas slaapt in de [tent].',
  'het [strand] is warm.',
  'de [kreeft] zit in de zee.',
  'de [zeehond] zwemt in de zee.',
  'bliep zit in het [vliegtuig].',
  'de [kerstboom] is groen.',
  'bas maakt een [zeepbel].',
  'de [eekhoorn] zit in de boom.',
  'mam doet de was in de [wasmand].',
  'jip heeft zijn boek in zijn [rugzak].',
  'de [ijsbeer] is wit.',
  'de [brandweer] is er!',
].map(text => {
  const word = text.match(/\[(\w+)\]/)[1];
  return { text, word, full: text.replace(/\[|\]/g, '') };
});

export function availableGaps(maxLevel, kern = CURRENT_KERN) {
  return GAPS.filter(g => {
    const w = wordInfo(g.word);
    return w && w.level <= maxLevel && sentenceKern(g.full) <= kern;
  });
}

// ---------- Hulp ----------

export const sentenceWords = text => (text.toLowerCase().match(/[a-zë]+/g) || []);
export function sentenceKern(text) {
  return Math.max(...sentenceWords(text).map(t => wordInfo(t)?.kern ?? 99));
}

// Alle zinnen (voor de opnames en de controle).
export function allSentences() {
  return GAPS.map(g => g.full);
}

export function checkZinnen() {
  const problems = [];
  for (const text of allSentences()) {
    for (const t of sentenceWords(text)) {
      if (!wordInfo(t)) problems.push(`'${t}' staat niet in de woordenbank (${text})`);
    }
    if (text !== text.toLowerCase()) problems.push(`hoofdletter in: ${text}`);
  }
  for (const g of GAPS) if (!wordInfo(g.word)?.emoji) problems.push(`gat '${g.word}' heeft geen plaatje`);
  return problems.length ? [...new Set(problems)] : 'Zinnen kloppen.';
}
