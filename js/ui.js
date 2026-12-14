// Gedeelde schermonderdelen voor de machines.
import { showBliep } from './bliep.js';
import { getName } from './storage.js';
import { ICONS, ROUNDS } from './session.js';
import { missionCharge } from './missions.js';
import { missionMoment, growMeters } from './mission-ui.js';
import { rand } from './rounds.js';
import { speak, say } from './speech.js';
import { roundEnd, SESSION } from './talk.js';

// Bliep zegt iets: tekst in het element én hardop.
// queue: achter het vorige aan zeggen in plaats van het te onderbreken.
// spoken: andere tekst om hardop te zeggen (bv. zonder '+2 ⚡').
export function tell(el, text, { queue = false, spoken = text } = {}) {
  el.textContent = text;
  (queue ? say : speak)(spoken);
}

export { PRAISE } from './talk.js';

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

// Het pad van de missie: vier rondjes, de klare lichten op.
export function pathHTML(info) {
  return `<div class="path">${info.order.map((m, i) => `
    <span class="step ${i < info.done ? 'done' : ''} ${i === info.done && !info.finished ? 'next' : ''}">${ICONS[m]}</span>`)
    .join('<span class="link"></span>')}</div>`;
}

// Onderkant van een eindscherm in de missie: pad + knoppen.
// info: wat session.finish() teruggaf. Geeft de html en een functie om de knoppen aan te zetten.
export function sessionEnd(info, session) {
  let buttons;
  if (session.bonus) buttons = '<button class="btn" id="ses-home">Terug naar het lab</button>';
  else if (info.finished) buttons = '<button class="btn" id="ses-done">Klaar! 🎉</button>';
  else {
    buttons = `<button class="btn" id="ses-next">Volgende ${ICONS[info.order[info.done]]} ➜</button>
      <button class="btn secondary small" id="ses-pause">Even pauze</button>`;
  }
  const html = `${session.bonus ? '' : `<p class="ses-round">Ronde ${info.done} van ${ROUNDS} klaar!</p>${pathHTML(info)}`}
    <div class="ses-buttons">${buttons}</div>`;
  const wire = root => {
    root.querySelector('#ses-next')?.addEventListener('click', session.next);
    root.querySelector('#ses-pause')?.addEventListener('click', session.pause);
    root.querySelector('#ses-done')?.addEventListener('click', session.complete);
    root.querySelector('#ses-home')?.addEventListener('click', session.home);
  };
  const line = session.bonus ? SESSION.bonusDone : SESSION.step(info.done);
  return { html, wire, line };
}

// Eindscherm van een ronde. session: als de ronde bij de missie van vandaag hoort.
export function renderRoundEnd(root, { energy, onAgain, onHome, session = null }) {
  if (session) return renderSessionRoundEnd(root, energy, session);
  const moment = missionMoment(energy);
  root.innerHTML = `
    <div class="wf-end">
      <div id="end-bliep"></div>
      <p class="big">Super! +${energy} ⚡</p>
      ${moment.html || '<p class="wf-message">Bliep heeft weer letterenergie!</p>'}
      <button class="btn" id="end-again">Nog een ronde</button>
      <button class="btn secondary" id="end-home">Terug naar het lab</button>
    </div>`;
  showBliep(root.querySelector('#end-bliep'), { mood: 'juicht', charge: missionCharge(), small: true }, 'jump');
  growMeters(root);
  const name = getName();
  say(roundEnd(name, energy));
  moment.lines.forEach(l => say(l));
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

// Eindscherm van een ronde in de missie: geen 'nog een ronde', maar door naar de volgende.
function renderSessionRoundEnd(root, energy, session) {
  const info = session.finish(energy);
  const gained = energy + (info.bonusEnergy || 0);
  const moment = missionMoment(gained, { inSession: !session.bonus });
  const end = sessionEnd(info, session);
  root.innerHTML = `
    <div class="wf-end session-end">
      <div id="end-bliep"></div>
      <p class="big">${session.bonus ? `Bonus! +${energy} ⚡ +${info.bonusEnergy} extra` : `Super! +${energy} ⚡`}</p>
      ${moment.html}
      ${end.html}
    </div>`;
  showBliep(root.querySelector('#end-bliep'), { mood: 'juicht', charge: missionCharge(), small: true }, 'jump');
  growMeters(root);
  say(end.line);
  moment.lines.forEach(l => say(l));
  end.wire(root);
}

// De missie van vandaag is af.
export function renderSessionDone(root, { info, minutes, canBonus, onBonus, onHome, later }) {
  root.innerHTML = `
    <div class="wf-end session-done" id="ses-done-box">
      <p class="big">Missie van vandaag klaar! 🎉</p>
      ${pathHTML(info)}
      <div id="done-bliep"></div>
      <div class="ses-stats">
        <span>⚡ <b>${info.energy}</b> energie</span>
        <span>⏱️ <b>${minutes}</b> ${minutes === 1 ? 'minuut' : 'minuten'}</span>
      </div>
      <div class="ses-buttons">
        ${canBonus ? '<button class="btn" id="ses-bonus">Bonusronde ⭐</button>' : ''}
        <button class="btn ${canBonus ? 'secondary' : ''}" id="ses-home">Terug naar het lab</button>
      </div>
    </div>`;
  showBliep(root.querySelector('#done-bliep'), { mood: 'juicht', charge: missionCharge() }, 'dance');
  const box = root.querySelector('#ses-done-box');
  for (let i = 0; i < 3; i++) later(() => sparks(box, later), i * 600);
  speak(SESSION.done(getName()));
  if (canBonus) say(SESSION.bonusOffer);
  root.querySelector('#ses-bonus')?.addEventListener('click', onBonus);
  root.querySelector('#ses-home').addEventListener('click', onHome);
}
