// Thuisscherm: het lab met Bliep en de vier machines.
import { showBliep } from './bliep.js';
import { speak } from './speech.js';
import { tapLine } from './talk.js';
import { getState, dayCharge } from './storage.js';

const MACHINES = [
  { id: 'woordflits', name: 'Woordflits', icon: '⚡' },
  { id: 'klankenlab', name: 'Klankenlab', icon: '🔤' },
  { id: 'turbolijst', name: 'Turbo-lijst', icon: '🏁' },
  { id: 'verhaaltjes', name: 'Verhaaltjes', icon: '📖' },
];

// message: wat Bliep zegt (in het wolkje én hardop).
export function renderHome(root, { onOpen, message, parentNote = '' }) {
  const { energyTotal } = getState();

  root.innerHTML = `
    <header class="topbar">
      <h1>Het Lab</h1>
      <span class="energy-chip" aria-label="${energyTotal} energie"><span class="bolt">⚡</span>${energyTotal}</span>
    </header>
    <div class="bliep-area">
      <p class="bubble" id="home-bubble"></p>
      <button class="bliep-btn" id="home-bliep" aria-label="Tik op Bliep"></button>
    </div>
    <nav class="machines">
      ${MACHINES.map(m => `
        <button class="machine ready" data-id="${m.id}">
          <span class="icon" aria-hidden="true">${m.icon}</span>
          <span class="name">${m.name}</span>
        </button>`).join('')}
    </nav>
    ${parentNote ? `<p class="parent-note">${parentNote}</p>` : ''}
  `;

  const bliepEl = root.querySelector('#home-bliep');
  const bubble = root.querySelector('#home-bubble');
  const talk = (text, mood = 'blij', anim = 'jump', spoken = text) => {
    bubble.textContent = text;
    bubble.parentElement.classList.toggle('long', text.length > 75);
    showBliep(bliepEl, { mood, charge: dayCharge() }, anim);
    speak(spoken);
  };
  talk(message);

  // Bliep aantikken: om en om een grapje en een leestip.
  bliepEl.addEventListener('click', () => {
    const t = tapLine();
    talk(t.text, t.mood || 'juicht', t.anim, t.say || t.text);
  });

  root.querySelectorAll('.machine').forEach(btn => {
    btn.addEventListener('click', () => onOpen(btn.dataset.id));
  });
}
