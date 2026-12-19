// Het Lab – start van de app en wisselen tussen schermen.
import { renderStart } from './start.js';
import { renderHome } from './home.js';
import { startWoordflits } from './woordflits.js';
import { startKlankenlab } from './klankenlab.js';
import { startTurbolijst } from './turbolijst.js';
import { startVerhaaltjes } from './verhaaltjes.js';
import { hasDutchVoice } from './speech.js';
import { greeting, backHome, SESSION, MISSION } from './talk.js';
import { getName, recordVisit, addTime, addEnergy, timeToday, takeAnnouncement } from './storage.js';
import { startSession, currentSession, finishRound, bonusMachine, finishBonus } from './session.js';
import { renderSessionDone, timerGroup } from './ui.js';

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

function goHome(message = backHome(getName()), withMission = true, then = []) {
  renderHome(screens.home, { onOpen: openMachine, onSession: runSession, message, withMission, parentNote, then });
  show('home');
}

function openMachine(id, session = null) {
  const start = MACHINES[id];
  if (!start) return;
  show(id);
  start(screens[id], { onExit: session ? session.pause : () => goHome(), session });
}

// ---------- De missie van vandaag ----------
const BONUS_ENERGY = 3;

function controls(bonus = false) {
  return {
    bonus,
    finish: energy => {
      if (!bonus) return finishRound(current, energy);
      addEnergy(BONUS_ENERGY);
      finishBonus(energy + BONUS_ENERGY);
      return { ...currentSession(), bonusEnergy: BONUS_ENERGY };
    },
    next: () => runSession(),
    pause: () => (bonus ? goHome() : goHome(SESSION.pause, false)),
    complete: () => sessionDone(),
    home: () => goHome(),
  };
}

// Alleen om te testen (in de console): een ronde van de missie meteen afronden.
window.__hetlab = { controls };

// Start of ga verder met de missie: open de volgende machine.
function runSession() {
  const s = currentSession() || startSession();
  if (s.finished) return sessionDone();
  openMachine(s.order[s.done], controls());
}

function sessionDone() {
  const info = currentSession();
  if (!info) return goHome();
  const timers = timerGroup();
  const minutes = Math.max(1, Math.round(timeToday() / 60000));
  show('home');
  renderSessionDone(screens.home, {
    info, minutes, later: timers.later,
    canBonus: !info.bonus,
    onBonus: () => { timers.stop(); openMachine(bonusMachine(), controls(true)); },
    onHome: () => { timers.stop(); goHome(); },
  });
}

// Bliep wordt wakker: bezoek bijhouden en begroeten.
function wake() {
  const info = recordVisit();
  goHome(greeting(info, getName()), true, takeAnnouncement() ? [MISSION.newMachines] : []);
}

renderStart(screens.start, { onAwake: wake });
show('start');

// Voor ouders: melden als er geen Nederlandse stem is.
hasDutchVoice().then(ok => {
  if (ok) return;
  parentNote = 'Voor ouders: geen Nederlandse stem gevonden op dit apparaat, dus voorlezen staat uit.';
});
