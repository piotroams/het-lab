// Het Lab – start van de app en wisselen tussen schermen.
import { renderStart } from './start.js';
import { renderHome } from './home.js';
import { startWoordflits } from './woordflits.js';
import { startKlankenlab } from './klankenlab.js';
import { startTurbolijst } from './turbolijst.js';
import { startVerhaaltjes } from './verhaaltjes.js';
import { hasDutchVoice } from './speech.js';
import { greeting, backHome } from './talk.js';
import { getName, recordVisit, addTime } from './storage.js';

const screens = {
  start: document.getElementById('screen-start'),
  home: document.getElementById('screen-home'),
  woordflits: document.getElementById('screen-woordflits'),
  klankenlab: document.getElementById('screen-klankenlab'),
  turbolijst: document.getElementById('screen-turbolijst'),
  verhaaltjes: document.getElementById('screen-verhaaltjes'),
};

const MACHINES = {
  woordflits: startWoordflits,
  klankenlab: startKlankenlab,
  turbolijst: startTurbolijst,
  verhaaltjes: startVerhaaltjes,
};

let parentNote = '';
let current = 'start';

// Oefentijd: de tijd tussen twee tikken in een machine telt mee,
// maar niet als er meer dan 5 minuten niets gebeurt.
const IDLE_MS = 5 * 60 * 1000;
let lastTap = null;
document.addEventListener('pointerdown', () => {
  if (!MACHINES[current]) { lastTap = null; return; }
  const now = Date.now();
  if (lastTap && now - lastTap < IDLE_MS) addTime(now - lastTap);
  lastTap = now;
}, { capture: true });

function show(name) {
  current = name;
  lastTap = null;
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
    if (key !== name) el.innerHTML = '';
  }
  window.scrollTo(0, 0);
}

function goHome(message = backHome(getName()), withMission = true) {
  renderHome(screens.home, { onOpen: openMachine, message, withMission, parentNote });
  show('home');
}

function openMachine(id) {
  const start = MACHINES[id];
  if (!start) return;
  show(id);
  start(screens[id], { onExit: () => goHome() });
}

// Bliep wordt wakker: bezoek bijhouden en begroeten.
function wake() {
  const info = recordVisit();
  goHome(greeting(info, getName()), true);
}

renderStart(screens.start, { onAwake: wake });
show('start');

// Voor ouders: melden als er geen Nederlandse stem is.
hasDutchVoice().then(ok => {
  if (ok) return;
  parentNote = 'Voor ouders: geen Nederlandse stem gevonden op dit apparaat, dus voorlezen staat uit.';
});
