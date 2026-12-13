// Machine 3: Turbo-lijst.
// Hij leest een lijst woorden hardop, tikt elk woord aan en probeert zijn eigen record te verbeteren.
import { availableTurboLists } from './words.js';
import { wordHTML } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, stopSpeaking } from './speech.js';
import { shuffle } from './rounds.js';
import { sparks, timerGroup } from './ui.js';
import {
  addEnergy, dayCharge, getTurboBest, recordTurbo, recordReadTimes,
} from './storage.js';

const MIN_MS_PER_WORD = 500;  // sneller is niet echt lezen
const ENERGY_DONE = 3;
const ENERGY_RECORD = 2;

export const seconds = ms => Math.max(1, Math.round(ms / 1000));

export function startTurbolijst(root, { onExit }) {
  const timers = timerGroup();
  const later = timers.later;

  const exit = () => {
    timers.stop();
    stopSpeaking();
    onExit();
  };

  // ---------- Lijst kiezen ----------
  function chooseList() {
    const lists = availableTurboLists();
    root.innerHTML = `
      <header class="topbar">
        <button class="back-btn" id="tl-back">← Lab</button>
        <h1>Turbo-lijst</h1>
      </header>
      <div class="wf-bliep-row">
        <div id="tl-bliep"></div>
        <p class="wf-message">Lees elk woord hardop en tik het aan. Hoe snel ben jij?</p>
      </div>
      <div class="tl-lists">
        ${lists.map(l => {
          const best = getTurboBest(l.id);
          return `
          <button class="tl-list" data-id="${l.id}">
            <span class="name">${l.name}</span>
            <span class="label">${l.label}</span>
            <span class="record">${best === null ? 'nog geen record' : `🏆 ${seconds(best)} sec`}</span>
          </button>`;
        }).join('')}
      </div>`;
    showBliep(root.querySelector('#tl-bliep'), { mood: 'blij', charge: dayCharge(), small: true });
    speak('Lees elk woord hardop en tik het aan. Kies een lijst!');
    root.querySelector('#tl-back').addEventListener('click', exit);
    root.querySelectorAll('.tl-list').forEach(btn => {
      btn.addEventListener('click', () => ready(lists.find(l => l.id === btn.dataset.id)));
    });
  }

  // ---------- Klaar voor de start ----------
  function ready(list) {
    const best = getTurboBest(list.id);
    root.innerHTML = `
      <header class="topbar">
        <button class="back-btn" id="tl-back">← Lijsten</button>
        <span class="energy-chip">${list.name}</span>
      </header>
      <div class="wf-bliep-row">
        <div id="tl-bliep"></div>
        <p class="wf-message">${best === null
          ? 'Lees de woorden hardop. Tik elk woord aan als je het gelezen hebt.'
          : `Jouw record: ${seconds(best)} seconden. Lukt het nog sneller?`}</p>
      </div>
      <div class="wf-actions"><button class="btn" id="tl-start">Start 🚀</button></div>`;
    showBliep(root.querySelector('#tl-bliep'), { mood: 'blij', charge: dayCharge(), small: true });
    speak(root.querySelector('.wf-message').textContent);
    root.querySelector('#tl-back').addEventListener('click', chooseList);
    root.querySelector('#tl-start').addEventListener('click', () => run(list));
  }

  // ---------- Lezen en tikken ----------
  function run(list) {
    const words = shuffle(list.words);
    let next = 0;
    const startedAt = performance.now();
    let lastTap = startedAt;
    const perWord = [];

    root.innerHTML = `
      <header class="topbar">
        <button class="back-btn" id="tl-back">← Stop</button>
        <span class="energy-chip">${list.name}</span>
      </header>
      <div class="tl-track"><span class="tl-rocket" id="tl-rocket">🚀</span><span class="tl-flag">🏁</span></div>
      <div class="tl-words" id="tl-words">
        ${words.map((w, i) => `<button class="tl-word" data-i="${i}" disabled>${wordHTML(w)}</button>`).join('')}
      </div>
      <div class="wf-actions"><button class="btn secondary" id="tl-help">🔊 Welk woord is dit?</button></div>`;

    const wordEls = [...root.querySelectorAll('.tl-word')];
    const rocket = root.querySelector('#tl-rocket');
    root.querySelector('#tl-back').addEventListener('click', () => { stopSpeaking(); ready(list); });
    root.querySelector('#tl-help').addEventListener('click', () => {
      if (next < words.length) speak(words[next]);
    });

    function activate() {
      wordEls.forEach((el, i) => {
        el.disabled = i !== next;
        el.classList.toggle('active', i === next);
      });
      rocket.style.left = `calc(${(next / words.length) * 100}% - ${next / words.length * 2}rem)`;
    }

    root.querySelector('#tl-words').addEventListener('click', e => {
      const el = e.target.closest('.tl-word');
      if (!el || Number(el.dataset.i) !== next) return;
      const now = performance.now();
      perWord.push([words[next], now - lastTap]);
      lastTap = now;
      el.classList.add('done');
      el.classList.remove('active');
      next += 1;
      activate();
      if (next === words.length) later(() => finish(list, now - startedAt, perWord), 400);
    });

    activate();
  }

  // ---------- Klaar! ----------
  function finish(list, ms, perWord) {
    const tooFast = ms < list.words.length * MIN_MS_PER_WORD;
    let title, text, mood = 'juicht', energy = 0;

    if (tooFast) {
      title = 'Woesh, dat ging wel héél snel!';
      text = 'Lees je elk woord hardop? Probeer het nog eens rustig.';
      mood = 'denkt';
    } else {
      recordReadTimes(perWord);
      const { isRecord, prevBest } = recordTurbo(list.id, ms);
      energy = ENERGY_DONE + (isRecord ? ENERGY_RECORD : 0);
      addEnergy(energy);
      if (isRecord && prevBest !== null) {
        title = `Nieuw record! 🏆 ${seconds(ms)} seconden`;
        text = `Je oude record was ${seconds(prevBest)} seconden.`;
      } else if (isRecord) {
        title = `Je eerste record! 🏆 ${seconds(ms)} seconden`;
        text = 'Volgende keer nog sneller?';
      } else {
        title = `Goed gelezen! ${seconds(ms)} seconden`;
        text = `Je record is ${seconds(prevBest)} seconden. Zet hem op!`;
        mood = 'blij';
      }
    }

    root.innerHTML = `
      <div class="wf-end" id="tl-end">
        <div id="tl-end-bliep"></div>
        <p class="big">${title}</p>
        <p class="wf-message">${text}</p>
        ${energy ? `<p class="tl-energy">+${energy} ⚡</p>` : ''}
        <button class="btn" id="tl-again">Nog een keer</button>
        <button class="btn secondary" id="tl-other">Andere lijst</button>
        <button class="btn secondary" id="tl-home">Terug naar het lab</button>
      </div>`;
    showBliep(root.querySelector('#tl-end-bliep'), { mood, charge: dayCharge() }, mood === 'juicht' ? 'jump' : 'wiggle');
    if (energy) sparks(root.querySelector('#tl-end'), later);
    speak(`${title} ${text}`);
    root.querySelector('#tl-again').addEventListener('click', () => ready(list));
    root.querySelector('#tl-other').addEventListener('click', chooseList);
    root.querySelector('#tl-home').addEventListener('click', exit);
  }

  chooseList();
}
