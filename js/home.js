// Thuisscherm: het lab. In het midden de kapotte machine van de missie met de
// energiebalk, daaronder de vier oefenmachines (met een lampje als er vandaag
// geoefend is) en onderaan de plank met machines die al gemaakt zijn.
import { showBliep } from './bliep.js';
import { speak, say } from './speech.js';
import { tapLine, MISSION } from './talk.js';
import { getState, getName, practisedToday, missionLevel } from './storage.js';
import { currentSession, ROUNDS } from './session.js';
import { SESSION } from './talk.js';
import { MISSIONS, currentMission, missionCharge, installNextPart } from './missions.js';
import { machineSVG } from './machine-art.js';
import { meterHTML, growMeters, meterHint, missionLine } from './mission-ui.js';
import { sparks } from './ui.js';

const MACHINES = [
  { id: 'woordflits', name: 'Woordflits', icon: '⚡' },
  { id: 'klankenlab', name: 'Klankenlab', icon: '🔤' },
  { id: 'turbolijst', name: 'Turbo-lijst', icon: '🏁' },
  { id: 'verhaaltjes', name: 'Verhaaltjes', icon: '📖' },
];

// Timers van het lab: stoppen als het scherm opnieuw getekend wordt.
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

// opts:
//   message      wat Bliep eerst zegt (in het wolkje én hardop)
//   withMission  daarna vertellen hoe het met de machine staat
//   fresh        nummer van het onderdeel dat er net in is gezet
//   then         zinnen die Bliep daarna zegt
//   made         nummer van de machine die net op de plank is gezet
export function renderHome(root, opts) {
  clearTimers();
  const { onOpen, onSession, message, withMission = false, fresh = -1, then: next = [], made = -1, parentNote = '' } = opts;
  const { energyTotal } = getState();
  const m = currentMission();
  const lit = practisedToday();
  const stars = '⭐'.repeat(missionLevel());
  const ses = currentSession();
  const sesState = !ses ? 'start' : ses.finished ? 'done' : 'resume';
  const sesLabel = { start: '▶ Start de missie', resume: `▶ Ga verder (${ses?.done}/${ROUNDS})`, done: '✓ Missie van vandaag klaar' }[sesState];
  const sesLine = { start: SESSION.start, resume: SESSION.resume, done: SESSION.doneToday }[sesState];

  root.innerHTML = `
    <header class="topbar">
      <h1>Het Lab</h1>
      <span class="energy-chip" aria-label="${energyTotal} energie"><span class="bolt">⚡</span>${energyTotal}</span>
    </header>
    <section class="lab">
      <p class="bubble tail-left" id="home-bubble"></p>
      <div class="lab-row">
        <button class="bliep-btn" id="home-bliep" aria-label="Tik op Bliep"></button>
        <button class="mission-btn ${m.ready ? 'ready' : ''}" id="mission" aria-label="Missie: ${m.name}">
          ${machineSVG(m, { fresh, on: m.allDone })}
          <span class="mission-parts">🔩 ${m.done} / ${m.total}</span>
          <span class="mission-name">${m.name}</span>
          ${m.allDone ? '' : meterHTML(m)}
          <span class="mission-hint">${meterHint(m)}</span>
        </button>
      </div>
    </section>
    <button class="session-btn ${sesState}" id="session">${sesLabel}</button>
    <nav class="machines">
      ${MACHINES.map(x => `
        <button class="machine ready" data-id="${x.id}">
          <span class="light ${lit[x.id] ? 'on' : ''}" aria-hidden="true"></span>
          <span class="stars" aria-label="niveau ${stars.length}">${stars}</span>
          <span class="icon" aria-hidden="true">${x.icon}</span>
          <span class="name">${x.name}</span>
        </button>`).join('')}
    </nav>
    <button class="shelf" id="shelf" aria-label="Plank met gemaakte machines">
      ${MISSIONS.map((x, i) => `
        <span class="shelf-slot ${i < m.index ? 'made' : ''} ${i === made ? 'just-made' : ''}" title="${x.name}">${x.emoji}</span>`).join('')}
    </button>
    ${parentNote ? `<p class="parent-note">${parentNote}</p>` : ''}
  `;

  const $ = sel => root.querySelector(sel);
  const bliepEl = $('#home-bliep');
  const bubble = $('#home-bubble');
  const show = (text, mood = 'blij', anim = 'jump') => {
    bubble.textContent = text;
    bubble.parentElement.classList.toggle('long', text.length > 75);
    showBliep(bliepEl, { mood, charge: missionCharge(), small: true }, anim);
  };
  const talk = (text, mood, anim, spoken = text) => { show(text, mood, anim); speak(spoken); };
  // Na de vorige zin: wolkje pas veranderen als Bliep eraan begint.
  const after = (text, mood = 'blij') => say(text, () => show(text, mood, 'wiggle'));

  talk(message, fresh >= 0 || made >= 0 ? 'juicht' : 'blij');
  next.forEach(t => after(t));
  if (withMission) after(missionLine(m));
  if (withMission && sesState !== 'done') after(sesLine);
  growMeters(root);
  if (fresh >= 0) sparks($('#mission'), later);

  // Bliep aantikken: om en om een grapje en een leestip.
  bliepEl.addEventListener('click', () => {
    const t = tapLine();
    talk(t.text, t.mood || 'juicht', t.anim, t.say || t.text);
  });

  // De machine aantikken: onderdeel erin zetten, of uitleg.
  $('#mission').addEventListener('click', () => {
    const res = installNextPart();
    if (!res) {
      if (m.allDone) return talk(MISSION.allDone, 'juicht', 'dance');
      talk(m.done === 0 && m.have === 0 ? MISSION.intro(m) : MISSION.need(m.need), 'denkt', 'wiggle');
      return after(MISSION.how);
    }
    if (res.completed) return celebrate(root, opts, res.mission);
    const now = currentMission();
    renderHome(root, {
      ...opts, withMission: false, made: -1,
      fresh: res.part,
      message: MISSION.installed(now.total - now.done),
      then: [now.ready ? MISSION.readyMore : MISSION.need(now.need)],
    });
  });

  $('#session').addEventListener('click', () => {
    if (sesState === 'done') return talk(SESSION.doneToday, 'juicht', 'wiggle');
    clearTimers();
    onSession();
  });

  $('#shelf').addEventListener('click', () => talk(MISSION.shelf, 'blij', 'wiggle'));

  root.querySelectorAll('.machine').forEach(btn => {
    btn.addEventListener('click', () => { clearTimers(); onOpen(btn.dataset.id); });
  });
}

// De machine is af: hij komt tot leven en gaat daarna naar de plank.
function celebrate(root, opts, mission) {
  clearTimers();
  const done = { ...mission, done: mission.total };
  root.innerHTML = `
    <div class="celebrate" id="celebrate">
      <p class="big">De ${mission.name} doet het!</p>
      <div class="celebrate-art">${machineSVG(done, { on: true, fresh: mission.total - 1 })}</div>
      <div id="cel-bliep"></div>
      <button class="btn" id="cel-shelf">Op de plank! ✓</button>
    </div>`;
  showBliep(root.querySelector('#cel-bliep'), { mood: 'juicht', charge: 1 }, 'dance');
  speak(MISSION.done(mission, getName()));
  const box = root.querySelector('#celebrate');
  for (let i = 0; i < 4; i++) later(() => sparks(box, later), i * 700);

  root.querySelector('#cel-shelf').addEventListener('click', () => {
    const next = currentMission();
    renderHome(root, {
      ...opts, withMission: !next.allDone, fresh: -1,
      made: mission.index,
      message: next.allDone ? MISSION.allDone : MISSION.next(next),
      then: next.allDone ? [] : [MISSION.levelUp],
    });
  });
}
