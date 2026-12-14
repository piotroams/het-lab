// Het Lab – start van de app en wisselen tussen schermen.
import { renderStart } from './start.js';
import { renderHome } from './home.js';
import { startWoordflits } from './woordflits.js';
import { startKlankenlab } from './klankenlab.js';
import { startTurbolijst } from './turbolijst.js';
import { startVerhaaltjes } from './verhaaltjes.js';
import { hasDutchVoice } from './speech.js';
import { greeting, backHome } from './talk.js';
import { getName, recordVisit } from './storage.js';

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

function show(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
    if (key !== name) el.innerHTML = '';
  }
  window.scrollTo(0, 0);
}

function goHome(message = backHome(getName()), withMission = false) {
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
