// Thuisscherm: het lab met Bliep en de vier machines.
import { showBliep } from './bliep.js';
import { getState, dayCharge } from './storage.js';

const MACHINES = [
  { id: 'woordflits', name: 'Woordflits', icon: '⚡', ready: true },
  { id: 'klankenlab', name: 'Klankenlab', icon: '🔤', ready: false },
  { id: 'turbolijst', name: 'Turbo-lijst', icon: '🏁', ready: false },
  { id: 'verhaaltjes', name: 'Verhaaltjes', icon: '📖', ready: false },
];

const GREETINGS = [
  'Hoi! Ik heb letterenergie nodig!',
  'Welkom in het lab, uitvinder!',
  'Zullen we een machine aanzetten?',
];

export function renderHome(root, { onOpen, parentNote = '' }) {
  const { energyTotal } = getState();
  const greeting = energyTotal === 0
    ? GREETINGS[0]
    : GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

  root.innerHTML = `
    <header class="topbar">
      <h1>Het Lab</h1>
      <span class="energy-chip" aria-label="${energyTotal} energie"><span class="bolt">⚡</span>${energyTotal}</span>
    </header>
    <div class="bliep-area">
      <p class="bubble" id="home-bubble">${greeting}</p>
      <div id="home-bliep"></div>
    </div>
    <nav class="machines">
      ${MACHINES.map(m => `
        <button class="machine ${m.ready ? 'ready' : ''}" data-id="${m.id}" data-ready="${m.ready}">
          <span class="icon" aria-hidden="true">${m.icon}</span>
          <span class="name">${m.name}</span>
          ${m.ready ? '' : '<span class="soon">🧰 binnenkort</span>'}
        </button>`).join('')}
    </nav>
    ${parentNote ? `<p class="parent-note">${parentNote}</p>` : ''}
  `;

  const bliepEl = root.querySelector('#home-bliep');
  const bubble = root.querySelector('#home-bubble');
  showBliep(bliepEl, { mood: 'blij', charge: dayCharge() });

  root.querySelectorAll('.machine').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.ready === 'true') {
        onOpen(btn.dataset.id);
      } else {
        bubble.textContent = 'Die machine bouw ik nog!';
        showBliep(bliepEl, { mood: 'blij', charge: dayCharge() }, 'wiggle');
      }
    });
  });
}
