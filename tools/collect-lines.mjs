// Verzamelt alles wat Bliep kan zeggen in tools/lines.json.
// Gebruik (in de projectmap): node tools/collect-lines.mjs
// Daarna: tools/make_audio.py maakt de opnames.
import { readFileSync, writeFileSync } from 'node:fs';
import { allSpoken } from '../js/talk.js';
import { WORDS } from '../js/words.js';
import { STORIES, LONG_STORIES, tokens, isWord } from '../js/stories.js';
import { allSentences } from '../js/zinnen.js';
import { TURBO_LISTS } from '../js/words.js';
import { NAME, NUM, splitName, speechKey, spokenPart } from '../js/speechkey.js';

const dir = new URL('.', import.meta.url);
const lines = new Map(); // sleutel → tekst om in te spreken

function addPart(text) {
  const say = spokenPart(text);
  if (!say) return;
  const key = speechKey(say);
  if (!lines.has(key)) lines.set(key, say);
}

function addSentence(text) {
  for (const part of splitName(text, NAME)) {
    if (part.name) continue;
    if (part.text.includes(NUM)) part.text.split(NUM).forEach(addPart);
    else addPart(part.text);
  }
}

allSpoken(NAME, NUM).forEach(addSentence);
for (let n = 0; n <= 200; n++) addPart(String(n));     // losse getallen
WORDS.forEach(w => addPart(w.word));                     // woordenbank
for (const s of STORIES) {                               // verhaaltjes
  [s.title, ...s.lines].forEach(addPart);
  for (const t of tokens([s.title, ...s.lines, s.question].join(' '))) {
    if (isWord(t)) addPart(t.toLowerCase());
  }
}

for (const s of LONG_STORIES) [s.title, ...s.lines].forEach(addPart); // lange verhalen (hint leest de zin voor)

allSentences().forEach(addPart);                         // zinnen (zin-gat, klopt, ...)
for (const l of TURBO_LISTS) l.words.filter(w => w.includes(' ')).forEach(addPart);

// Namen: een lange lijst gangbare voornamen. Het lab weet alleen op het
// apparaat zelf welke naam gebruikt wordt.
const names = readFileSync(new URL('names.txt', dir), 'utf8')
  .split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));

// Wanneer kwam elke zin erbij? Dan kan de luisterpagina alleen het nieuwe laten horen.
let since = {};
try {
  const prev = JSON.parse(readFileSync(new URL('lines.json', dir), 'utf8'));
  since = Object.fromEntries(prev.lines.map(l => [l.key, l.since || 'eerder']));
} catch { /* eerste keer */ }
const today = new Date().toISOString().slice(0, 10);

const out = {
  lines: [...lines].map(([key, text]) => ({ key, text, since: since[key] || today })),
  names: [...new Set(names)],
};
writeFileSync(new URL('lines.json', dir), JSON.stringify(out, null, 1) + '\n');
console.log(`${out.lines.length} zinnen en woorden, ${out.names.length} namen → tools/lines.json`);
