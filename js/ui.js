// Gedeelde schermonderdelen voor de machines.
import { showBliep } from './bliep.js';
import { dayCharge, getName } from './storage.js';
import { rand } from './rounds.js';
import { speak, say } from './speech.js';

// Bliep zegt iets: tekst in het element én hardop.
// queue: achter het vorige aan zeggen in plaats van het te onderbreken.
// spoken: andere tekst om hardop te zeggen (bv. zonder '+2 ⚡').
export function tell(el, text, { queue = false, spoken = text } = {}) {
  el.textContent = text;
  (queue ? say : speak)(spoken);
}

export const PRAISE = ['Goed zo!', 'Super!', 'Knap gedaan!', 'Yes, energie!', 'Top!'];

// Vonkjes over een element. `later` is de timer-functie van de machine,
// zodat alles stopt als hij het scherm verlaat.
export function sparks(container, later) {
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = i % 2 ? '✨' : '⚡';
    s.style.left = `${40 + rand(20)}%`;
    s.style.top = `${35 + rand(20)}%`;
    s.style.setProperty('--dx', `${rand(240) - 120}px`);
    s.style.setProperty('--dy', `${rand(140) - 70}px`);
    container.appendChild(s);
    later(() => s.remove(), 900);
  }
}

// Eindscherm van een ronde.
export function renderRoundEnd(root, { energy, onAgain, onHome }) {
  root.innerHTML = `
    <div class="wf-end">
      <div id="end-bliep"></div>
      <p class="big">Super! +${energy} ⚡</p>
      <p class="wf-message">Bliep heeft weer letterenergie!</p>
      <button class="btn" id="end-again">Nog een ronde</button>
      <button class="btn secondary" id="end-home">Terug naar het lab</button>
    </div>`;
  showBliep(root.querySelector('#end-bliep'), { mood: 'juicht', charge: dayCharge() }, 'jump');
  const name = getName();
  say(`Super${name ? `, ${name}` : ''}! Je hebt ${energy} energie verdiend. Bliep is blij!`);
  root.querySelector('#end-again').addEventListener('click', onAgain);
  root.querySelector('#end-home').addEventListener('click', onHome);
}

// Timers die samen gestopt kunnen worden.
export function timerGroup() {
  let alive = true;
  const timers = new Set();
  return {
    later(fn, ms) {
      const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
      timers.add(t);
    },
    stop() {
      alive = false;
      timers.forEach(clearTimeout);
    },
  };
}
