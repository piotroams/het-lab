// Machine 1: Woordflits.
// Een woord flitst kort op, daarna kiest hij het goede plaatje.
import { availableWords, CURRENT_KERN } from './words.js';
import { wordHTML, splitUnits } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, stopSpeaking } from './speech.js';
import {
  getState, addEnergy, dayCharge, recordWord, setFlashMs, setLastRound,
} from './storage.js';

const ROUND_SIZE = 8;
const CHOICES = 3;
const FLASH_MIN = 1000;
const FLASH_MAX = 2000;
const FLASH_STEP = 200;
const PRAISE = ['Goed zo!', 'Super!', 'Knap gelezen!', 'Yes, energie!', 'Top!'];

const rand = n => Math.floor(Math.random() * n);
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Woorden kiezen voor een ronde ----------

function weight(w, stats) {
  const s = stats[w.word];
  if (!s) return 1.5;                 // nog nooit gezien
  if (s.lastFirstTry === false) return 3; // vorige keer lastig: vaker terug
  return 1;
}

function weightedTake(group, stats) {
  const total = group.reduce((sum, w) => sum + weight(w, stats), 0);
  let r = Math.random() * total;
  for (let i = 0; i < group.length; i++) {
    r -= weight(group[i], stats);
    if (r <= 0) return group.splice(i, 1)[0];
  }
  return group.pop();
}

// Ongeveer 1 op de 3 woorden uit de huidige kern, de rest verdeeld over
// alle eerdere kernen. Woorden uit de vorige ronde alleen als het niet anders kan.
export function pickRound(pool, stats, lastRound, n = ROUND_SIZE, current = CURRENT_KERN) {
  n = Math.min(n, pool.length);
  const byKern = {};
  for (const w of pool) (byKern[w.kern] ||= []).push(w);
  const notLast = group => {
    const fresh = group.filter(w => !lastRound.includes(w.word));
    return fresh.length ? fresh : group;
  };

  const chosen = [];
  const take = kern => {
    const group = byKern[kern];
    if (!group || !group.length) return false;
    const candidates = notLast(group);
    const w = weightedTake(candidates, stats);
    byKern[kern] = group.filter(x => x !== w);
    chosen.push(w);
    return true;
  };

  const earlier = Object.keys(byKern).map(Number).filter(k => k !== current);
  // Liever iets minder nieuwe woorden dan een woord uit de vorige ronde herhalen.
  const freshCurrent = (byKern[current] || []).filter(w => !lastRound.includes(w.word)).length;
  const currentShare = earlier.length ? Math.min(Math.round(n / 3), Math.max(1, freshCurrent)) : n;
  for (let i = 0; i < currentShare && take(current); i++);

  let order = shuffle(earlier);
  while (chosen.length < n) {
    const before = chosen.length;
    for (const k of order) {
      if (chosen.length >= n) break;
      take(k);
    }
    if (chosen.length === before) {
      // Eerdere kernen zijn op: vul aan met wat er nog is.
      if (!take(current)) break;
    }
    order = shuffle(earlier);
  }
  return shuffle(chosen);
}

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
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };

  const round = pickRound(pool, state.words, state.lastRound || []);
  setLastRound(round.map(w => w.word));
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
    alive = false;
    timers.forEach(clearTimeout);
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

  function sparks() {
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = i % 2 ? '✨' : '⚡';
      s.style.left = `${40 + rand(20)}%`;
      s.style.top = `${35 + rand(20)}%`;
      s.style.setProperty('--dx', `${rand(240) - 120}px`);
      s.style.setProperty('--dy', `${rand(140) - 70}px`);
      stage.appendChild(s);
      later(() => s.remove(), 900);
    }
  }

  function readyTurn() {
    drawProgress();
    stage.innerHTML = '<p class="placeholder">Klaar? Kijk goed!</p>';
    message.textContent = index === 0 ? 'Het woord flitst maar heel even.' : 'Volgende woord!';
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
            message.textContent = 'Probeer nog eens!';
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
    message.textContent = 'Lees het woord. Welk plaatje hoort erbij?';
    bliep('blij');
    speak(target.word);
  }

  function correct(btn, target, wrong) {
    choicesEl.classList.add('locked');
    btn.classList.add('right');
    stage.onclick = null;
    stage.innerHTML = wordHTML(target.word);
    sparks();
    speak(target.word);

    addEnergy(1);
    roundEnergy += 1;
    $('#wf-energy').textContent = roundEnergy;
    recordWord(target.word, { firstTry: wrong === 0, hint: wrong >= 2 });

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

    message.textContent = PRAISE[rand(PRAISE.length)];
    bliep('juicht', 'jump');

    later(() => {
      index += 1;
      if (index < round.length) readyTurn();
      else endRound();
    }, 1600);
  }

  function endRound() {
    root.innerHTML = `
      <div class="wf-end">
        <div id="wf-end-bliep"></div>
        <p class="big">Super! +${roundEnergy} ⚡</p>
        <p class="wf-message">Bliep heeft weer letterenergie!</p>
        <button class="btn" id="wf-again">Nog een ronde</button>
        <button class="btn secondary" id="wf-home">Terug naar het lab</button>
      </div>`;
    showBliep(root.querySelector('#wf-end-bliep'), { mood: 'juicht', charge: dayCharge() }, 'jump');
    root.querySelector('#wf-again').addEventListener('click', () => startWoordflits(root, { onExit }));
    root.querySelector('#wf-home').addEventListener('click', exit);
  }

  readyTurn();
}
