// Hoe een zin wordt opgezocht bij de opnames. Gedeeld door de app en door
// tools/collect-lines.mjs, zodat beide precies dezelfde sleutel gebruiken.

// Plekken in een zin waar een naam of een getal komt.
export const NAME = '{naam}';
export const NUM = '{getal}';

// Emoji, ⚡ en + niet voorlezen; spaties netjes.
export function cleanText(text) {
  return String(text).replace(/[\p{Extended_Pictographic}\u{FE0F}+]/gu, '').replace(/\s+/g, ' ').trim();
}

// Wat hardop gezegd wordt van een stukje zin (leestekens vooraan weg).
export function spokenPart(text) {
  return cleanText(text).replace(/^[\s!?.,:;]+/, '').trim();
}

// Sleutel om de opname te vinden.
export function speechKey(text) {
  return spokenPart(text).toLowerCase();
}

// Een zin in stukken knippen rond de naam: [{ text, name: true|false }].
// Alleen als heel woord: 'Sam' niet vinden in 'Samen'.
export function splitName(text, name) {
  if (!name) return [{ text, name: false }];
  const safe = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(?<![\\p{L}])${safe}(?![\\p{L}])`, 'u'));
  if (parts.length === 1) return [{ text, name: false }];
  const out = [];
  parts.forEach((part, i) => {
    if (i > 0) out.push({ text: name, name: true });
    if (spokenPart(part)) out.push({ text: part, name: false });
  });
  return out;
}

// Een stuk zin knippen rond getallen: 'Al 3 dagen' → ['Al', '3', 'dagen'].
export function splitNumbers(text, num = /(\d+)/) {
  return text.split(num).filter(p => spokenPart(p));
}
