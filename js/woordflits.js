// Machine 1: Woordflits.
// Een woord flitst kort op, daarna kiest hij het goede plaatje.
import { availableWords } from './words.js';
import { wordHTML, splitUnits } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { rand, shuffle, pickRound } from './rounds.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup, tell } from './ui.js';
import {
  getState, addEnergy, recordWord, setFlashMs, getLastRound, setLastRound,
} from './storage.js';

const ROUND_SIZE = 8;
const CHOICES = 3;
const FLASH_MIN = 1000;
const FLASH_MAX = 2000;
const FLASH_STEP = 200;

// ---------- Afleiders die op het woord lijken ----------

function similarity(a, b) {
  const ua = splitUnits(a), ub = splitUnits(b);
  let score = 0;
  for (const u of ua) if (ub.includes(u)) score += u.length > 1 ? 3 : 1;
  if (a[0] === b[0]) score += 2;
  if (a.at(-1) === b.at(-1)) score += 1;
  score -= Math.abs(a.length - b.length);
  return score;
}

function pickDistractors(target, pool) {
  const ranked = pool
    .filter(w => w.word !== target.word && w.emoji !== target.emoji)
    .map(w => ({ w, s: similarity(target.word, w.word) + Math.random() * 1.5 }))
    .sort((x, y) => y.s - x.s)
    .slice(0, 5)
    .map(x => x.w);
  return shuffle(ranked).slice(0, CHOICES - 1);
}

// ---------- De machine ----------

export function startWoordflits(root, { onExit }) {
  const pool = availableWords();
  const state = getState();
  let flashMs = state.flashMs || 1500;
  let streak = 0;
  const timers = timerGroup();
  const later = timers.later;

  const round = pickRound(pool, state.words, getLastRound('woordflits'), ROUND_SIZE);
  setLastRound('woordflits', round.map(w => w.word));
  let index = 0;
  let roundEnergy = 0;

  root.innerHTML = `
    <header class="topbar">
      <button class="back-btn" id="wf-back">← Lab</button>
      <span class="energy-chip"><span class="bolt">⚡</span><span id="wf-energy">0</span></span>
    </header>
    <div class="wf-progress" id="wf-progress"></div>
    <div class="wf-stage" id="wf-stage"></div>
    <div class="wf-bliep-row">
      <div id="wf-bliep"></div>
      <p class="wf-message" id="wf-message"></p>
    </div>
    <div class="choices" id="wf-choices"></div>
    <div class="wf-actions" id="wf-actions"></div>
  `;
  const $ = id => root.querySelector(id);
  const stage = $('#wf-stage');
  const message = $('#wf-message');
  const choicesEl = $('#wf-choices');
  const actions = $('#wf-actions');
  const bliepEl = $('#wf-bliep');

  const exit = () => {
    timers.stop();
    stopSpeaking();
    onExit();
  };
  $('#wf-back').addEventListener('click', exit);

  const bliep = (mood, anim) => showBliep(bliepEl, { mood, charge: roundEnergy / round.length, small: true }, anim);

  function drawProgress() {
    $('#wf-progress').innerHTML = round
      .map((_, i) => `<span class="dot ${i < index ? 'done' : i === index ? 'now' : ''}"></span>`)
      .join('');
  }

  function readyTurn() {
    drawProgress();
    stage.innerHTML = '<p class="placeholder">Klaar? Kijk goed!</p>';
    if (index === 0) tell(message, 'Het woord flitst maar heel even. Tik op Start!');
    else message.textContent = 'Volgende woord!';
    choicesEl.innerHTML = '';
    bliep('blij');
    actions.innerHTML = '<button class="btn" id="wf-start">Start</button>';
    $('#wf-start').addEventListener('click', flash);
  }

  function flash() {
    const target = round[index];
    actions.innerHTML = '';
    message.textContent = '';
    stage.innerHTML = wordHTML(target.word);
    later(() => {
      stage.innerHTML = '<p class="placeholder">Welk plaatje was het?</p>';
      showChoices(target);
    }, flashMs);
  }

  function showChoices(target) {
    const options = shuffle([target, ...pickDistractors(target, pool)]);
    let wrong = 0;
    bliep('denkt');
    choicesEl.classList.remove('locked');
    choicesEl.innerHTML = options
      .map(w => `<button class="choice" data-word="${w.word}" aria-label="${w.word}">${w.emoji}</button>`)
      .join('');

    choicesEl.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.word === target.word) {
          correct(btn, target, wrong);
        } else {
          wrong += 1;
          btn.classList.add('gone');
          if (wrong === 1) {
            tell(message, 'Probeer nog eens!');
            bliep('denkt', 'wiggle');
          } else {
            showHint(target);
          }
        }
      });
    });
  }

  function showHint(target) {
    stage.innerHTML = `<span class="hint-tag">Kijk, hier staat het:</span>${wordHTML(target.word)}`;
    stage.onclick = () => speak(target.word);
    tell(message, 'Kijk, hier staat het woord. Welk plaatje hoort erbij?');
    bliep('blij');
    say(target.word);
  }

  function correct(btn, target, wrong) {
    choicesEl.classList.add('locked');
    btn.classList.add('right');
    stage.onclick = null;
    stage.innerHTML = wordHTML(target.word);
    sparks(stage, later);
    speak(target.word);

    addEnergy(1);
    roundEnergy += 1;
    $('#wf-energy').textContent = roundEnergy;
    recordWord(target.word, {
      machine: 'woordflits', firstTry: wrong === 0, hint: wrong >= 2, units: splitUnits(target.word),
    });

    // Flitstijd past zich rustig aan.
    if (wrong === 0) {
      streak += 1;
      if (streak >= 3) {
        flashMs = Math.max(FLASH_MIN, flashMs - FLASH_STEP);
        streak = 0;
      }
    } else {
      streak = 0;
      if (wrong >= 2) flashMs = Math.min(FLASH_MAX, flashMs + FLASH_STEP);
    }
    setFlashMs(flashMs);

    tell(message, PRAISE[rand(PRAISE.length)], { queue: true });
    bliep('juicht', 'jump');

    later(() => {
      index += 1;
      if (index < round.length) readyTurn();
      else endRound();
    }, 1600);
  }

  function endRound() {
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startWoordflits(root, { onExit }),
      onHome: exit,
    });
  }

  readyTurn();
}
