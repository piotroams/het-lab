// Machine 2: Klankenlab.
// Hij hoort een woord en bouwt het met lettertegels. Klankclusters zijn één tegel.
import { availableWords, knownUnits } from './words.js';
import { splitUnits, isCluster } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, stopSpeaking } from './speech.js';
import { rand, shuffle, pickRound } from './rounds.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup } from './ui.js';
import { getState, addEnergy, recordWord, getLastRound, setLastRound } from './storage.js';

const ROUND_SIZE = 6;
const EXTRA_TILES = 2;

// Letters en klanken die kinderen vaak verwisselen.
const LOOKALIKE = {
  b: ['d', 'p'], d: ['b', 't'], p: ['b', 'd'], t: ['d'], m: ['n'], n: ['m'],
  f: ['v'], v: ['f', 'w'], w: ['v'], g: ['k'], k: ['g'], s: ['z'], z: ['s'],
  h: ['k'], r: ['l'], l: ['r'], j: ['ij'],
  i: ['ie', 'e'], e: ['ee', 'i'], a: ['aa', 'o'], o: ['oo', 'a'], u: ['uu', 'eu'],
  aa: ['a', 'oo'], ee: ['e', 'ie'], oo: ['o', 'oe'], uu: ['u', 'ui'],
  ie: ['ee', 'ei'], oe: ['oo', 'ou'], eu: ['ui', 'uu'], ui: ['eu', 'uu'],
  ei: ['ij', 'ie'], ij: ['ei'], au: ['ou'], ou: ['au', 'oe'],
};

// Twee extra tegels die op de klanken van het woord lijken.
// Alleen letters die hij al kent, en niet een klank die al in het woord zit.
export function extraTiles(units, known = knownUnits()) {
  const inWord = new Set(units.map(u => u.toLowerCase()));
  const ok = u => known.includes(u) && !inWord.has(u);
  const picked = [];
  const lookalikes = shuffle([...new Set(units.flatMap(u => LOOKALIKE[u.toLowerCase()] || []))]);
  for (const u of lookalikes) {
    if (picked.length < EXTRA_TILES && ok(u)) picked.push(u);
  }
  // Te weinig? Vul aan met willekeurige bekende klanken van dezelfde soort.
  const fill = shuffle(known.filter(u => ok(u) && !picked.includes(u)));
  for (const u of fill) {
    if (picked.length >= EXTRA_TILES) break;
    picked.push(u);
  }
  return picked;
}

export function startKlankenlab(root, { onExit }) {
  const pool = availableWords();
  const state = getState();
  const timers = timerGroup();
  const later = timers.later;

  const round = pickRound(pool, state.words, getLastRound('klankenlab'), ROUND_SIZE);
  setLastRound('klankenlab', round.map(w => w.word));
  let index = 0;
  let roundEnergy = 0;

  root.innerHTML = `
    <header class="topbar">
      <button class="back-btn" id="kl-back">← Lab</button>
      <span class="energy-chip"><span class="bolt">⚡</span><span id="kl-energy">0</span></span>
    </header>
    <div class="wf-progress" id="kl-progress"></div>
    <div class="kl-card" id="kl-card">
      <span class="kl-emoji" id="kl-emoji"></span>
      <button class="btn secondary kl-listen" id="kl-listen">🔊 Nog eens</button>
    </div>
    <div class="slots" id="kl-slots"></div>
    <div class="wf-bliep-row">
      <div id="kl-bliep"></div>
      <p class="wf-message" id="kl-message"></p>
    </div>
    <div class="tiles" id="kl-tiles"></div>
  `;
  const $ = id => root.querySelector(id);
  const card = $('#kl-card');
  const slotsEl = $('#kl-slots');
  const tilesEl = $('#kl-tiles');
  const message = $('#kl-message');
  const bliepEl = $('#kl-bliep');

  const exit = () => {
    timers.stop();
    stopSpeaking();
    onExit();
  };
  $('#kl-back').addEventListener('click', exit);

  const bliep = (mood, anim) =>
    showBliep(bliepEl, { mood, charge: roundEnergy / round.length, small: true }, anim);

  // Toestand van het huidige woord.
  let target, units, tiles, slots, checks, hintOn, firstUnitOk, locked;

  function drawProgress() {
    $('#kl-progress').innerHTML = round
      .map((_, i) => `<span class="dot ${i < index ? 'done' : i === index ? 'now' : ''}"></span>`)
      .join('');
  }

  function startWord() {
    target = round[index];
    units = splitUnits(target.word);
    // Elke tegel heeft een eigen id, ook als dezelfde letter twee keer voorkomt.
    tiles = shuffle([...units, ...extraTiles(units)]).map((unit, id) => ({ id, unit }));
    slots = units.map(() => null); // per vakje: id van de tegel, of null
    checks = 0;
    hintOn = false;
    firstUnitOk = null;
    locked = false;

    drawProgress();
    $('#kl-emoji').textContent = target.emoji;
    message.textContent = index === 0 ? 'Luister goed en bouw het woord!' : 'Luister: welk woord is dit?';
    bliep('blij');
    draw();
    later(() => speak(target.word), 300);
  }

  $('#kl-listen').addEventListener('click', () => speak(target.word));

  function tileHTML(t, where) {
    const cls = ['tile', isCluster(t.unit) ? 'cluster' : '', where === 'slot' ? 'placed' : ''];
    if (hintOn && where === 'tray' && units.includes(t.unit) && neededCount(t.unit) > 0) cls.push('pulse');
    return `<button class="${cls.join(' ')}" data-id="${t.id}" aria-label="${t.unit}">${t.unit}</button>`;
  }

  // Hoeveel van deze klank moet nog in een leeg vakje?
  function neededCount(unit) {
    return units.filter((u, i) => u === unit && slots[i] === null).length;
  }

  function draw() {
    slotsEl.innerHTML = units.map((u, i) => {
      const t = slots[i] === null ? null : tiles[slots[i]];
      if (t) return `<div class="slot filled" data-slot="${i}">${tileHTML(t, 'slot')}</div>`;
      const ghost = hintOn ? `<span class="ghost">${u}</span>` : '';
      return `<div class="slot" data-slot="${i}">${ghost}</div>`;
    }).join('');

    const inSlots = new Set(slots.filter(s => s !== null));
    tilesEl.innerHTML = tiles
      .map(t => (inSlots.has(t.id) ? `<span class="tile-space ${isCluster(t.unit) ? 'cluster' : ''}"></span>` : tileHTML(t, 'tray')))
      .join('');
  }

  // Tegel uit de bak: naar het eerste lege vakje.
  tilesEl.addEventListener('click', e => {
    const btn = e.target.closest('.tile');
    if (!btn || locked) return;
    const free = slots.indexOf(null);
    if (free === -1) return;
    slots[free] = Number(btn.dataset.id);
    draw();
    if (!slots.includes(null)) {
      locked = true;
      later(check, 350);
    }
  });

  // Tegel in een vakje: terug naar de bak.
  slotsEl.addEventListener('click', e => {
    const slot = e.target.closest('.slot.filled');
    if (!slot || locked) return;
    slots[Number(slot.dataset.slot)] = null;
    draw();
  });

  function check() {
    const okPerSlot = slots.map((id, i) => tiles[id].unit === units[i]);
    if (firstUnitOk === null) firstUnitOk = okPerSlot;

    if (okPerSlot.every(Boolean)) {
      success();
      return;
    }

    checks += 1;
    // Alleen de verkeerde tegels gaan terug; de goede blijven staan.
    okPerSlot.forEach((ok, i) => { if (!ok) slots[i] = null; });
    if (checks === 1) {
      message.textContent = 'Probeer nog eens!';
      bliep('denkt', 'wiggle');
    } else {
      hintOn = true;
      message.textContent = 'Kijk, de letters staan er al een beetje. Maak het af!';
      bliep('blij');
      speak(target.word);
    }
    later(() => {
      draw();
      locked = false;
    }, 450);
  }

  function success() {
    slotsEl.classList.add('done');
    sparks(card, later);
    speak(target.word);

    addEnergy(1);
    roundEnergy += 1;
    $('#kl-energy').textContent = roundEnergy;
    recordWord(target.word, {
      machine: 'klankenlab',
      firstTry: checks === 0,
      hint: hintOn,
      units,
      unitOk: firstUnitOk,
    });

    message.textContent = PRAISE[rand(PRAISE.length)];
    bliep('juicht', 'jump');

    later(() => {
      slotsEl.classList.remove('done');
      index += 1;
      if (index < round.length) startWord();
      else endRound();
    }, 1800);
  }

  function endRound() {
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startKlankenlab(root, { onExit }),
      onHome: exit,
    });
  }

  startWord();
}
