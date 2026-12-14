// Startscherm: Bliep slaapt, één tik zet het lab aan (en maakt geluid mogelijk).
// De eerste keer vraagt Bliep hoe hij heet. De naam blijft alleen op dit apparaat.
import { showBliep } from './bliep.js';
import { speak, unlockAudio } from './speech.js';
import { getName, setName } from './storage.js';
import { SAY } from './talk.js';

export function renderStart(root, { onAwake }) {
  root.innerHTML = `
    <div class="start">
      <h1 class="start-title">Het Lab</h1>
      <div id="start-bliep" class="start-bliep"></div>
      <p class="start-sub">Het lab slaapt nog…</p>
      <button class="btn start-btn" id="start-go">⚡ Zet het lab aan</button>
    </div>`;
  const bliepEl = root.querySelector('#start-bliep');
  showBliep(bliepEl, { mood: 'slaapt', charge: 0 });

  root.querySelector('#start-go').addEventListener('click', () => {
    unlockAudio();
    showBliep(bliepEl, { mood: 'juicht', charge: 1 }, 'jump');
    root.querySelector('.start-sub').textContent = 'Bliep wordt wakker!';
    root.querySelector('#start-go').disabled = true;
    setTimeout(() => (getName() ? onAwake() : askName(root, onAwake)), 700);
  });
}

function askName(root, onAwake) {
  root.innerHTML = `
    <div class="start">
      <p class="bubble">${SAY.askName}</p>
      <div id="name-bliep" class="start-bliep"></div>
      <form class="name-form" id="name-form">
        <input class="name-input" id="name-input" type="text" maxlength="20"
               autocomplete="off" autocapitalize="words" spellcheck="false"
               aria-label="Jouw naam" placeholder="Jouw naam">
        <button class="btn" id="name-ok" type="submit" disabled>Klaar ✓</button>
      </form>
    </div>`;
  showBliep(root.querySelector('#name-bliep'), { mood: 'blij', charge: 0.5 });
  speak(SAY.askName);

  const input = root.querySelector('#name-input');
  const ok = root.querySelector('#name-ok');
  const clean = () => input.value.replace(/[^\p{L}\s'-]/gu, '').replace(/\s+/g, ' ').trim();
  input.addEventListener('input', () => { ok.disabled = clean().length === 0; });
  root.querySelector('#name-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = clean();
    if (!name) return;
    setName(name.charAt(0).toUpperCase() + name.slice(1));
    input.blur();
    onAwake();
  });
  input.focus();
}
