// Bliep praat. Eerst met een opname (Piper-stem, map audio/). Is er voor een
// zin geen opname, dan met de Nederlandse stem van het apparaat (Web Speech API).
// Geen van beide? Dan zegt de app niets (liever stil dan een Engelse stem).
import { speechKey, spokenPart, splitName, splitNumbers } from './speechkey.js';
import { getName } from './storage.js';

// ---------- Opnames ----------

let manifest = { lines: {}, names: {} };
const manifestReady = fetch('audio/manifest.json')
  .then(r => (r.ok ? r.json() : null))
  .then(m => { if (m) manifest = { lines: {}, names: {}, ...m }; })
  .catch(() => {});

const audio = typeof Audio !== 'undefined' ? new Audio() : null;
const fileFor = id => `audio/${id}.m4a`;

// Klein stilte-geluidje, om geluid aan te zetten bij de eerste tik (Android).
function silentWav() {
  const n = 400, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true);
  v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

export function unlockAudio() {
  if (!audio) return;
  audio.src = silentWav();
  audio.play().catch(() => {});
}

// ---------- Stem van het apparaat ----------

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
let voice = null;

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  const norm = v => v.lang.replace('_', '-').toLowerCase();
  voice = voices.find(v => norm(v) === 'nl-nl')
       || voices.find(v => norm(v).startsWith('nl'))
       || null;
}

if (supported) {
  pickVoice();
  speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

// Wacht kort tot de stemmen geladen zijn (op Android gaat dat soms traag).
export function hasDutchVoice(timeoutMs = 2000) {
  if (!supported) return Promise.resolve(false);
  if (voice) return Promise.resolve(true);
  return new Promise(resolve => {
    const done = () => { pickVoice(); resolve(!!voice); };
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, timeoutMs);
  });
}

// ---------- Afspelen, één stuk na het andere ----------

let token = 0;               // verandert bij stoppen: lopende rij houdt op
let chain = Promise.resolve();
let finishCurrent = null;    // laat het stuk dat nu speelt meteen eindigen

function playFile(id) {
  return new Promise(resolve => {
    // Vangnet: blijft een opname hangen, dan na 20 seconden toch verder.
    const guard = setTimeout(() => done(), 20000);
    const done = () => {
      clearTimeout(guard);
      audio.onended = audio.onerror = null;
      finishCurrent = null;
      resolve();
    };
    finishCurrent = done;
    audio.onended = done;
    audio.onerror = done;
    audio.src = fileFor(id);
    audio.play().catch(done);
  });
}

function playVoice(text) {
  if (!supported || !voice) return Promise.resolve();
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.85;
    // Android meldt 'klaar' niet altijd: na een ruime schatting toch verder.
    const timer = setTimeout(() => done(), 1500 + text.length * 110);
    const done = () => { clearTimeout(timer); finishCurrent = null; resolve(); };
    finishCurrent = done;
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}

// Eén stuk zin: opname als die er is, anders de stem van het apparaat.
async function playPart(text, my) {
  const line = manifest.lines[speechKey(text)];
  if (line) return playFile(line);
  // Geen opname van het hele stuk: probeer het rond getallen te knippen.
  const pieces = splitNumbers(text);
  if (pieces.length > 1 && pieces.every(p => manifest.lines[speechKey(p)])) {
    for (const p of pieces) {
      if (my !== token) return;
      await playFile(manifest.lines[speechKey(p)]);
    }
    return;
  }
  return playVoice(spokenPart(text));
}

async function playText(text, my) {
  await manifestReady;
  for (const part of splitName(text, getName())) {
    if (my !== token) return;
    if (part.name) {
      const id = manifest.names[part.text.toLowerCase()];
      await (id ? playFile(id) : playVoice(part.text));
    } else {
      await playPart(part.text, my);
    }
  }
}

// onStart: wordt aangeroepen op het moment dat deze zin begint.
function enqueue(text, onStart) {
  if (!spokenPart(text)) return;
  const my = token;
  chain = chain.then(() => {
    if (my !== token) return null;
    onStart?.();
    return playText(text, my);
  }).catch(() => {});
}

export function stopSpeaking() {
  token++;
  chain = Promise.resolve();
  if (audio) { audio.onended = audio.onerror = null; audio.pause(); }
  if (supported) speechSynthesis.cancel();
  if (finishCurrent) finishCurrent();
}

// Meteen zeggen (stopt wat er nog gezegd werd).
export function speak(text) {
  stopSpeaking();
  enqueue(text);
}

// Achter het vorige aan zeggen (in de rij).
export function say(text, onStart) {
  enqueue(text, onStart);
}

// Voor de controle-pagina: welke zinnen hebben (nog) geen opname?
export async function missingRecording(text) {
  await manifestReady;
  return splitName(text, getName())
    .filter(p => !p.name && !manifest.lines[speechKey(p.text)])
    .map(p => p.text);
}
