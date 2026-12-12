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

export function speak(text) {
  if (!supported || !voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (supported) speechSynthesis.cancel();
}
