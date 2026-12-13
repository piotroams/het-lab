// Voorlezen met de Nederlandse stem van het apparaat (Web Speech API).
// Geen Nederlandse stem? Dan zegt de app niets (liever stil dan een Engelse stem).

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

// Emoji en tekens als ⚡ niet voorlezen.
function clean(text) {
  return text.replace(/[\p{Extended_Pictographic}\u{FE0F}+]/gu, '').replace(/\s+/g, ' ').trim();
}

function utter(text) {
  const u = new SpeechSynthesisUtterance(clean(text));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

// Meteen zeggen (stopt wat er nog gezegd werd).
export function speak(text) {
  if (!supported || !voice || !clean(text)) return;
  speechSynthesis.cancel();
  utter(text);
}

// Achter het vorige aan zeggen (in de rij).
export function say(text) {
  if (!supported || !voice || !clean(text)) return;
  utter(text);
}

export function stopSpeaking() {
  if (supported) speechSynthesis.cancel();
}
