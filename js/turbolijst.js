// Machine 3: Turbo-lijst.
// Hij leest een lijst woorden hardop, tikt elk woord aan en probeert zijn eigen record te verbeteren.
import { availableTurboLists } from './words.js';
import { wordHTML } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { SAY, TURBO } from './talk.js';
import { missionCharge } from './missions.js';
import { missionMoment, growMeters } from './mission-ui.js';
import { shuffle } from './rounds.js';
import { sparks, timerGroup, sessionEnd } from './ui.js';
import {
  addEnergy, getTurboBest, recordTurbo, recordReadTimes, missionLevel, turboPlays,
} from './storage.js';

// Een zinnetje als losse woorden (met klankclusters gekleurd).
const itemHTML = item => (item.includes(' ') ? item.split(' ').map(wordHTML).join(' ') : wordHTML(item));
const wordCount = list => list.words.reduce((n, w) => n + w.split(' ').length, 0);

const MIN_MS_PER_WORD = 500;  // sneller is niet echt lezen
const ENERGY_DONE = 3;
const ENERGY_RECORD = 2;

export const seconds = ms => Math.max(1, Math.round(ms / 1000));

// De lijsten van zijn niveau; zijn het er minder dan vier, dan ook die van één niveau lager.
function nearLists(level) {
  const all = availableTurboLists(level);
  const mine = all.filter(l => l.level === level);
  return mine.length >= 4 ? mine : all.filter(l => l.level >= level - 1);
}

export function startTurbolijst(root, { onExit, session = null }) {
  const timers = timerGroup();
  const later = timers.later;

  const exit = () => {
    timers.stop();
    stopSpeaking();
    onExit();
  };

  // ---------- Lijst kiezen ----------
  function chooseList() {
    // De lijsten van zijn niveau en één lager; de nieuwste bovenaan.
    const level = missionLevel();
    const lists = nearLists(level)
      .sort((a, b) => b.level - a.level);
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
            <span class="stars">${'⭐'.repeat(l.level)}</span>
            <span class="name">${l.name}</span>
            <span class="label">${l.words.length} ${l.words[0].includes(" ") ? "zinnen" : "woorden"}</span>
            <span class="record">${best === null ? 'nog geen record' : `🏆 ${seconds(best)} sec`}</span>
          </button>`;
        }).join('')}
      </div>`;
    showBliep(root.querySelector('#tl-bliep'), { mood: 'blij', charge: missionCharge(), small: true });
    speak(SAY.tlChoose);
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
        <button class="back-btn" id="tl-back">${session ? '← Lab' : '← Lijsten'}</button>
        <span class="energy-chip">${list.name}</span>
      </header>
      <div class="wf-bliep-row">
        <div id="tl-bliep"></div>
        <p class="wf-message">${best === null
          ? SAY.tlFirst
          : TURBO.record(seconds(best))}</p>
      </div>
      <div class="wf-actions"><button class="btn" id="tl-start">Start 🚀</button></div>`;
    showBliep(root.querySelector('#tl-bliep'), { mood: 'blij', charge: missionCharge(), small: true });
    speak(root.querySelector('.wf-message').textContent);
    root.querySelector('#tl-back').addEventListener('click', session ? exit : chooseList);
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
      <div class="tl-words ${words.length > 10 ? 'many' : ''} ${Math.max(...words.map(w => w.length)) > 9 && !words[0].includes(' ') ? 'xlong' : ''} ${words.some(w => w.length > 24) ? 'long-sent' : ''}" id="tl-words">
        ${words.map((w, i) => `<button class="tl-word ${w.includes(' ') ? 'sentence' : ''}" data-i="${i}" disabled>${itemHTML(w)}</button>`).join('')}
      </div>
      <div class="wf-actions"><button class="btn secondary" id="tl-help">🔊 ${words[0].includes(" ") ? "Lees voor" : "Welk woord is dit?"}</button></div>`;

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
    const tooFast = ms < wordCount(list) * MIN_MS_PER_WORD;
    let title, text, mood = 'juicht', energy = 0, trophy = false;

    if (tooFast) {
      title = SAY.tlTooFast;
      text = SAY.tlTooFastText;
      mood = 'denkt';
    } else {
      recordReadTimes(perWord);
      const { isRecord, prevBest } = recordTurbo(list.id, ms);
      energy = ENERGY_DONE + (isRecord ? ENERGY_RECORD : 0);
      addEnergy(energy, 'turbolijst');
      trophy = isRecord;
      if (isRecord && prevBest !== null) {
        title = TURBO.newRecord(seconds(ms));
        text = TURBO.oldRecord(seconds(prevBest));
      } else if (isRecord) {
        title = TURBO.firstRecord(seconds(ms));
        text = SAY.tlFirstRecordText;
      } else {
        title = TURBO.good(seconds(ms));
        text = TURBO.yourRecord(seconds(prevBest));
        mood = 'blij';
      }
    }

    const moment = energy ? missionMoment(energy, { inSession: !!session && !session.bonus }) : { html: '', lines: [] };
    // In de missie: geen keuzemenu, maar door naar de volgende ronde (of nog eens als het te snel ging).
    const end = session && energy ? sessionEnd(session.finish(energy), session) : null;
    const buttons = end ? end.html
      : session ? '<button class="btn" id="tl-again">Nog een keer</button>'
      : `<div class="btn-row">
          <button class="btn" id="tl-again">Nog een keer</button>
          <button class="btn secondary" id="tl-other">Andere lijst</button>
        </div>
        <button class="btn secondary" id="tl-home">Terug naar het lab</button>`;
    root.innerHTML = `
      <div class="wf-end" id="tl-end">
        <div id="tl-end-bliep"></div>
        <p class="big">${trophy ? '🏆 ' : ''}${title}</p>
        <p class="wf-message">${text}</p>
        ${moment.html || (energy ? `<p class="tl-energy">+${energy} ⚡</p>` : '')}
        ${buttons}
      </div>`;
    showBliep(root.querySelector('#tl-end-bliep'), { mood, charge: missionCharge(), small: true }, mood === 'juicht' ? 'jump' : 'wiggle');
    if (energy) sparks(root.querySelector('#tl-end'), later);
    speak(title);
    say(text);
    if (end) say(end.line);
    moment.lines.forEach(l => say(l));
    growMeters(root);
    if (end) return end.wire(root);
    root.querySelector('#tl-again').addEventListener('click', () => ready(list));
    root.querySelector('#tl-other')?.addEventListener('click', chooseList);
    root.querySelector('#tl-home')?.addEventListener('click', exit);
  }

  // In de missie kiest Bliep: een lijst van zijn niveau die hij het minst gedaan heeft.
  function pickList() {
    const level = missionLevel();
    const lists = nearLists(level);
    const top = lists.filter(l => l.level === Math.max(...lists.map(x => x.level)));
    const pool = Math.random() < 0.7 ? top : lists;
    const least = Math.min(...pool.map(l => turboPlays(l.id)));
    const fewest = pool.filter(l => turboPlays(l.id) === least);
    return fewest[Math.floor(Math.random() * fewest.length)];
  }

  if (session) ready(pickList());
  else chooseList();
}
