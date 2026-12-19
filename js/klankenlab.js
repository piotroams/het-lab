// Machine 2: Klankenlab.
// Hij bouwt een woord met lettertegels. Klankclusters zijn één tegel.
// Soorten oefening (komen erbij met het niveau):
//   bouw    – hij hoort het woord en ziet het plaatje            (niveau 1+;
//             op niveau 4 eerst alleen het plaatje, langere woorden)
//   sleutel – plaatje + de klank die erin zit (zoals in zijn boek) (niveau 2+)
//   zingat  – een zin met een gat: bouw het woord dat erin past    (niveau 3+)
//   hak     – een lang woord bouwen met lettergreep-tegels (ko-nijn) (niveau 5+)
import { availableWords, knownUnits, wordInfo } from './words.js';
import { availableGaps } from './zinnen.js';
import { pickMode } from './levels.js';
import { wordHTML } from './clusters.js';
import { splitUnits, isCluster } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { rand, shuffle, pickRound } from './rounds.js';
import { SAY } from './talk.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup, tell } from './ui.js';
import {
  getState, addEnergy, recordWord, getLastRound, setLastRound, machineLevel, recordRound,
} from './storage.js';

const ROUND_SIZE = 6;
export const MODES = { bouw: 1, sleutel: 2, zingat: 3, hak: 5 };
const TITLE = { bouw: 'Klankenlab', sleutel: 'Sleutelklank', zingat: 'Zin met een gat', hak: 'Hakken' };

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

// Hak het woord: twee extra lettergrepen die op een echte lijken (ko → koo, nijn → nein).
export function extraSyllables(syllables, n = 2) {
  // Wat hetzelfde klinkt telt niet als fout (schild/schilt, ei/ij).
  const norm = x => x.replace(/d$/, 't').replace(/b$/, 'p').replace(/ei/g, 'ij').replace(/au/g, 'ou');
  const real = new Set(syllables.map(norm));
  const out = [];
  for (const syl of shuffle(syllables)) {
    const us = splitUnits(syl);
    for (const i of shuffle(us.map((_, k) => k))) {
      const alt = LOOKALIKE[us[i]];
      if (!alt) continue;
      const v = [...us.slice(0, i), shuffle(alt)[0], ...us.slice(i + 1)].join('');
      if (!real.has(norm(v)) && !out.includes(v)) { out.push(v); break; }
    }
    if (out.length >= n) break;
  }
  return out;
}

// Twee extra tegels die op de klanken van het woord lijken.
// Alleen letters die hij al kent, en niet een klank die al in het woord zit.
export function extraTiles(units, known = knownUnits(), EXTRA_TILES = 2) {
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

export function startKlankenlab(root, { onExit, session = null }) {
  const state = getState();
  const level = machineLevel('klankenlab');
  const mode = pickMode('klankenlab', MODES, level);
  const timers = timerGroup();
  const later = timers.later;
  const extras = level >= 3 ? 3 : 2;
  const listenFirst = (mode === 'bouw' && level < 4) || mode === 'hak'; // anders eerst zelf proberen
  const hak = mode === 'hak';

  // Woorden van zijn niveau en één lager (als dat er genoeg zijn).
  const near = list => {
    const close = list.filter(w => w.level >= level - 1);
    return close.length >= ROUND_SIZE ? close : list;
  };
  let round, gaps = null;
  const last = getLastRound('klankenlab');
  if (mode === 'zingat') {
    const all = availableGaps(Math.min(level, 5)).filter(g => wordInfo(g.word).syllables.length === 1 || wordInfo(g.word).compound);
    const fresh = all.filter(g => !last.includes(g.word));
    gaps = shuffle(fresh.length >= 5 ? fresh : all)
      .slice(0, 5);
    round = gaps.map(g => wordInfo(g.word));
  } else {
    // Lange woorden (meer lettergrepen) alleen bij 'hak': met losse letters worden dat te veel tegels.
    let pool = availableWords(undefined, { maxLevel: hak ? level : Math.min(level, 5) });
    if (hak) pool = pool.filter(w => w.syllables.length >= 2);
    else pool = pool.filter(w => w.compound || w.syllables.length === 1 || /je$/.test(w.word));
    if (mode === 'sleutel') pool = pool.filter(w => w.sounds.length);
    round = pickRound(near(pool), state.words, last, ROUND_SIZE);
  }
  setLastRound('klankenlab', round.map(w => w.word));
  let firstTries = 0;
  let index = 0;
  let roundEnergy = 0;

  root.innerHTML = `
    <header class="topbar">
      <button class="back-btn" id="kl-back">← Lab</button>
      <span class="mode-chip">${TITLE[mode]}</span>
      <span class="energy-chip"><span class="bolt">⚡</span><span id="kl-energy">0</span></span>
    </header>
    <div class="wf-progress" id="kl-progress"></div>
    <div class="kl-card ${mode}" id="kl-card">
      <span class="kl-emoji" id="kl-emoji"></span>
      <span class="kl-key" id="kl-key" hidden></span>
      <p class="kl-sentence" id="kl-sentence" hidden></p>
      <button class="btn secondary kl-listen" id="kl-listen">🔊 ${listenFirst ? 'Nog eens' : 'Hoor het'}</button>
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
    units = hak ? target.syllables : splitUnits(target.word);
    // Elke tegel heeft een eigen id, ook als dezelfde letter twee keer voorkomt.
    const extra = hak ? extraSyllables(units, units.length > 2 ? 2 : 3) : extraTiles(units, undefined, extras);
    tiles = shuffle([...units, ...extra]).map((unit, id) => ({ id, unit }));
    slots = units.map(() => null); // per vakje: id van de tegel, of null
    checks = 0;
    hintOn = false;
    firstUnitOk = null;
    locked = false;

    drawProgress();
    $('#kl-emoji').textContent = target.emoji;
    slotsEl.classList.toggle('many', !hak && units.length >= 6);
    tilesEl.classList.toggle('many', !hak && tiles.length > 8);
    slotsEl.classList.toggle('syl', hak);
    tilesEl.classList.toggle('syl', hak);
    if (mode === 'sleutel') {
      const key = shuffle(target.sounds)[0];
      $('#kl-key').hidden = false;
      $('#kl-key').innerHTML = `🔑 <span class="cl">${key}</span>`;
    }
    if (mode === 'zingat') drawSentence(false);
    const intro = { bouw: listenFirst ? SAY.klIntro : SAY.klLookIntro, sleutel: SAY.klKeyIntro, zingat: SAY.klGapIntro, hak: SAY.klHakIntro }[mode];
    if (index === 0) tell(message, intro);
    else if (listenFirst) tell(message, SAY.klListen);
    else message.textContent = mode === 'zingat' ? 'Welk woord past in de zin?' : 'Kijk naar het plaatje.';
    bliep('blij');
    draw();
    if (listenFirst) say(target.word);
  }

  // Zin met een gat (of, als het woord af is, de hele zin).
  function drawSentence(filled) {
    const g = gaps[index];
    const el = $('#kl-sentence');
    el.hidden = false;
    el.innerHTML = g.text.split(/(\[\w+\])/).map(part => {
      if (!part.startsWith('[')) return part.split(/(\s+)/).map(t => (/[a-z]/.test(t) ? wordHTML(t.replace(/[.!?]/g, '')) + t.replace(/[^.!?]/g, '') : t)).join('');
      return filled ? `<span class="gap filled">${wordHTML(g.word)}</span>` : '<span class="gap">?</span>';
    }).join('');
  }

  $('#kl-listen').addEventListener('click', () => speak(mode === 'zingat' ? gaps[index].full : target.word));

  function tileHTML(t, where) {
    const cls = ['tile', !hak && isCluster(t.unit) ? 'cluster' : '', where === 'slot' ? 'placed' : ''];
    if (hintOn && where === 'tray' && units.includes(t.unit) && neededCount(t.unit) > 0) cls.push('pulse');
    const label = hak ? wordHTML(t.unit) : t.unit; // lettergreep: klanken gekleurd zoals altijd
    return `<button class="${cls.join(' ')}" data-id="${t.id}" aria-label="${t.unit}">${label}</button>`;
  }

  // Hoeveel van deze klank moet nog in een leeg vakje?
  function neededCount(unit) {
    return units.filter((u, i) => u === unit && slots[i] === null).length;
  }

  function draw() {
    // Samengesteld woord: een klein gaatje tussen de twee delen (kerst | boom).
    const join = !target.compound ? -1 : hak ? target.partSyllables[0] : splitUnits(target.parts[0]).length;
    slotsEl.innerHTML = units.map((u, i) => {
      const t = slots[i] === null ? null : tiles[slots[i]];
      const part = i === join ? ' part2' : '';
      if (t) return `<div class="slot filled${part}" data-slot="${i}">${tileHTML(t, 'slot')}</div>`;
      const ghost = hintOn ? `<span class="ghost">${u}</span>` : '';
      return `<div class="slot${part}" data-slot="${i}">${ghost}</div>`;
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
      tell(message, SAY.tryAgain);
      bliep('denkt', 'wiggle');
    } else {
      hintOn = true;
      tell(message, SAY.klHint);
      bliep('blij');
      say(target.word);
    }
    later(() => {
      draw();
      locked = false;
    }, 450);
  }

  function success() {
    slotsEl.classList.add('done');
    sparks(card, later);
    if (mode === 'zingat') { drawSentence(true); speak(gaps[index].full); } else speak(target.word);
    if (checks === 0) firstTries += 1;

    addEnergy(1, 'klankenlab');
    roundEnergy += 1;
    $('#kl-energy').textContent = roundEnergy;
    recordWord(target.word, {
      machine: 'klankenlab',
      firstTry: checks === 0,
      hint: hintOn,
      units: hak ? [] : units, // lettergrepen tellen niet mee als klank
      unitOk: firstUnitOk,
    });

    tell(message, PRAISE[rand(PRAISE.length)], { queue: true });
    bliep('juicht', 'jump');

    later(() => {
      slotsEl.classList.remove('done');
      index += 1;
      if (index < round.length) startWord();
      else endRound();
    }, mode === 'zingat' ? 2600 : 1800);
  }

  function endRound() {
    recordRound('klankenlab', firstTries, round.length);
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startKlankenlab(root, { onExit }),
      session,
      onHome: exit,
    });
  }

  startWord();
}
