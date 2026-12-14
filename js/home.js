// Thuisscherm: het lab. In het midden de kapotte machine van de missie,
// daaronder de vier oefenmachines (met een lampje als er vandaag geoefend is)
// en onderaan de plank met machines die al gemaakt zijn.
import { showBliep } from './bliep.js';
import { speak, say } from './speech.js';
import { tapLine, MISSION } from './talk.js';
import { getState, dayCharge, practisedToday } from './storage.js';
import { MISSIONS, currentMission } from './missions.js';
import { machineSVG } from './machine-art.js';

const MACHINES = [
  { id: 'woordflits', name: 'Woordflits', icon: '⚡' },
  { id: 'klankenlab', name: 'Klankenlab', icon: '🔤' },
  { id: 'turbolijst', name: 'Turbo-lijst', icon: '🏁' },
  { id: 'verhaaltjes', name: 'Verhaaltjes', icon: '📖' },
];

// message: wat Bliep zegt (in het wolkje én hardop).
// withMission: daarna ook vertellen over de kapotte machine.
export function renderHome(root, { onOpen, message, withMission = false, parentNote = '' }) {
  const { energyTotal } = getState();
  const mission = currentMission();
  const lit = practisedToday();

  root.innerHTML = `
    <header class="topbar">
      <h1>Het Lab</h1>
      <span class="energy-chip" aria-label="${energyTotal} energie"><span class="bolt">⚡</span>${energyTotal}</span>
    </header>
    <section class="lab">
      <p class="bubble tail-left" id="home-bubble"></p>
      <div class="lab-row">
        <button class="bliep-btn" id="home-bliep" aria-label="Tik op Bliep"></button>
        <button class="mission-btn" id="mission" aria-label="Missie: ${mission.name}">
          ${machineSVG(mission)}
          <span class="mission-name">${mission.name}</span>
          <span class="mission-parts">🔩 ${mission.done} / ${mission.total}</span>
        </button>
      </div>
    </section>
    <nav class="machines">
      ${MACHINES.map(m => `
        <button class="machine ready" data-id="${m.id}">
          <span class="light ${lit[m.id] ? 'on' : ''}" aria-hidden="true"></span>
          <span class="icon" aria-hidden="true">${m.icon}</span>
          <span class="name">${m.name}</span>
        </button>`).join('')}
    </nav>
    <button class="shelf" id="shelf" aria-label="Plank met gemaakte machines">
      ${MISSIONS.map((m, i) => `
        <span class="shelf-slot ${i < mission.index ? 'made' : ''}" title="${m.name}">${m.emoji}</span>`).join('')}
    </button>
    ${parentNote ? `<p class="parent-note">${parentNote}</p>` : ''}
  `;

  const $ = sel => root.querySelector(sel);
  const bliepEl = $('#home-bliep');
  const bubble = $('#home-bubble');
  const show = (text, mood = 'blij', anim = 'jump') => {
    bubble.textContent = text;
    bubble.parentElement.classList.toggle('long', text.length > 75);
    showBliep(bliepEl, { mood, charge: dayCharge(), small: true }, anim);
  };
  const talk = (text, mood, anim, spoken = text) => { show(text, mood, anim); speak(spoken); };
  // Na de vorige zin: wolkje pas veranderen als Bliep eraan begint.
  const then = (text, mood = 'blij') => say(text, () => show(text, mood, 'wiggle'));

  talk(message);
  if (withMission) then(MISSION.intro(mission));

  // Bliep aantikken: om en om een grapje en een leestip.
  bliepEl.addEventListener('click', () => {
    const t = tapLine();
    talk(t.text, t.mood || 'juicht', t.anim, t.say || t.text);
  });

  // De kapotte machine aantikken: Bliep legt de missie uit.
  $('#mission').addEventListener('click', () => {
    talk(MISSION.intro(mission), 'denkt', 'wiggle');
    then(MISSION.how);
  });

  $('#shelf').addEventListener('click', () => talk(MISSION.shelf, 'blij', 'wiggle'));

  root.querySelectorAll('.machine').forEach(btn => {
    btn.addEventListener('click', () => onOpen(btn.dataset.id));
  });
}
