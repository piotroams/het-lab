// Machine 1: Woordflits.
// Soorten oefening (komen erbij met het niveau):
//   flits – een woord flitst kort op, daarna kiest hij het goede plaatje   (niveau 1+)
//   raar  – vier woorden: welk woord hoort er niet bij? (dier, eten, ...)   (niveau 2+)
//   rijm  – vier woorden: welk woord rijmt niet?                           (niveau 3+)
//   duo   – twee woorden flitsen ('kat en muis'), kies het goede plaatje   (niveau 4)
//   precies – een plaatje en vier woorden die erop lijken (maan, man, mann…): welke klopt? (niveau 5+)
import { availableWords, WORDS, CURRENT_KERN } from './words.js';
import { wordHTML, splitUnits } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { rand, shuffle, pickRound } from './rounds.js';
import { SAY } from './talk.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup, tell } from './ui.js';
import { pickMode } from './levels.js';
import {
  getState, addEnergy, recordWord, getLastRound, setLastRound,
  machineLevel, recordRound,
} from './storage.js';


export const MODES = { flits: 1, raar: 2, rijm: 3, duo: 4, precies: 5 };
const SIZE = { flits: 8, raar: 6, rijm: 6, duo: 6, precies: 8 };
const TITLE = { flits: 'Woordflits', raar: 'Hoort er niet bij', rijm: 'Rijmt niet', duo: 'Dubbele flits', precies: 'Lees precies' };

// ---------- Afleiders die op het woord lijken ----------

export function similarity(a, b) {
  const ua = splitUnits(a), ub = splitUnits(b);
  let score = 0;
  for (const u of ua) if (ub.includes(u)) score += u.length > 1 ? 3 : 1;
  if (a[0] === b[0]) score += 2;
  if (a.at(-1) === b.at(-1)) score += 1;
  score -= Math.abs(a.length - b.length);
  return score;
}

function similarTo(target, pool, n, extra = () => true) {
  const ranked = pool
    .filter(w => w.word !== target.word && (!w.emoji || w.emoji !== target.emoji) && extra(w))
    .map(w => ({ w, s: similarity(target.word, w.word) + Math.random() * 1.5 }))
    .sort((x, y) => y.s - x.s)
    .slice(0, n + 3)
    .map(x => x.w);
  return shuffle(ranked).slice(0, n);
}

// ---------- 'Wie hoort er niet bij?' ----------

// Bij welke groep mag de vreemde eend uit welke groep komen? (Niet: een kip
// tussen het eten, of een pet tussen de dingen: dat zou allebei kunnen kloppen.)
const ODD_FROM = {
  dier: ['ding', 'kleren', 'vervoer', 'eten', 'natuur'],
  eten: ['ding', 'kleren', 'vervoer', 'lijf', 'kleur', 'getal'],
  lijf: ['ding', 'eten', 'vervoer', 'kleur', 'getal', 'natuur', 'dier'],
  kleren: ['eten', 'vervoer', 'dier', 'natuur', 'kleur', 'getal'],
  vervoer: ['dier', 'eten', 'kleren', 'lijf', 'natuur', 'kleur'],
  kleur: ['dier', 'eten', 'ding', 'getal', 'lijf', 'kleren', 'vervoer'],
  getal: ['dier', 'eten', 'ding', 'kleur', 'lijf', 'kleren', 'vervoer'],
};

function textPool(level) {
  return WORDS.filter(w => w.kern <= CURRENT_KERN && w.level <= level && !w.name);
}

export function makeRaar(level, used = new Set()) {
  const pool = textPool(level >= 5 ? 6 : Math.min(level, 3));
  for (const g of shuffle(Object.keys(ODD_FROM))) {
    const members = shuffle(pool.filter(w => w.group === g && !used.has(w.word))).slice(0, 3);
    if (members.length < 3) continue;
    const others = pool.filter(w => ODD_FROM[g].includes(w.group) && !used.has(w.word));
    const [odd] = similarTo(members[rand(3)], others, 1);
    if (!odd) continue;
    return { words: shuffle([...members, odd]), odd, group: g };
  }
  return null;
}

// ---------- 'Wat rijmt niet?' ----------

const VOWEL = /^(a|e|i|o|u|y|uw|aa|ee|oo|uu|ie|oe|eu|ui|au|ou|ei|ij|eeuw|ieuw|aai|ooi|oei)$/;
// Het rijmstuk: vanaf de laatste klinker. Wat hetzelfde klinkt telt als hetzelfde
// (ei = ij, au = ou, d aan het eind = t).
export function rhymeKey(word) {
  const units = splitUnits(word);
  let i = units.length - 1;
  while (i > 0 && !VOWEL.test(units[i])) i--;
  return units.slice(i).join('')
    .replace(/^ei/, 'ij').replace(/^au/, 'ou')
    .replace(/dt$|d$/, 't').replace(/b$/, 'p');
}
const vowelOf = word => splitUnits(word).find(u => VOWEL.test(u));

export function makeRijm(level, used = new Set()) {
  const pool = textPool(Math.min(level, 3))
    .filter(w => !w.compound && splitUnits(w.word).filter(u => VOWEL.test(u)).length === 1);
  const byKey = {};
  for (const w of pool) (byKey[rhymeKey(w.word)] ||= []).push(w);
  // Niet: woorden die op een stomme e eindigen (de, je, we).
  const keys = shuffle(Object.keys(byKey).filter(k => k !== 'e' && byKey[k].filter(w => !used.has(w.word)).length >= 3));
  for (const k of keys) {
    const members = shuffle(byKey[k].filter(w => !used.has(w.word))).slice(0, 3);
    const v = vowelOf(members[0].word);
    // De vreemde eend lijkt erop: zelfde klinker of zelfde beginletter, maar rijmt niet.
    const others = pool.filter(w => rhymeKey(w.word) !== k && !used.has(w.word) &&
      (vowelOf(w.word) === v || members.some(m => m.word[0] === w.word[0])));
    const [odd] = similarTo(members[rand(3)], others, 1);
    if (!odd) continue;
    return { words: shuffle([...members, odd]), odd, key: k };
  }
  return null;
}

// ---------- 'Lees precies' ----------
// Woorden die bijna hetzelfde zijn: lange/korte klank (maan/man), een dubbele
// letter erbij of eraf (kikker/kiker), een klank die erop lijkt (huis/heus),
// letters die op elkaar lijken (b/d), een letter weg (strand/stand).
const LONG_SHORT = { aa: 'a', ee: 'e', oo: 'o', uu: 'u', a: 'aa', e: 'ee', o: 'oo', u: 'uu' };
const LOOKS = {
  ui: ['eu', 'uu'], eu: ['ui', 'u'], oe: ['ou', 'o'], ou: ['oe', 'o'], ie: ['ei', 'i'], ei: ['ie', 'e'], ij: ['ie', 'i'],
  au: ['aa', 'ou'], b: ['d', 'p'], d: ['b', 't'], p: ['b'], m: ['n'], n: ['m'], ng: ['nk', 'n'], nk: ['ng', 'k'],
  sch: ['s', 'sg'], ch: ['g'], g: ['ch'], v: ['f'], f: ['v'], z: ['s'], s: ['z'], aai: ['ai', 'ooi'], ooi: ['oi', 'aai'],
  eeuw: ['euw', 'ieuw'], ij: ['ei', 'i'],
};
export function lookalikes(word) {
  const units = splitUnits(word);
  const out = new Set();
  const swap = (i, u) => out.add([...units.slice(0, i), u, ...units.slice(i + 1)].join(''));
  units.forEach((u, i) => {
    const vowels = units.filter(x => VOWEL.test(x)).length;
    const schwa = u === 'e' && vowels > 1; // de stomme e (kikker) niet verlengen
    if (LONG_SHORT[u] && !schwa && !(u.length === 1 && i === units.length - 1)) swap(i, LONG_SHORT[u]);
    (LOOKS[u] || []).forEach(x => swap(i, x));
    const next = units[i + 1];
    if (next && /^[bdfgklmnprst]$/.test(next) && units[i + 2] === next) swap(i + 1, ''); // dubbele letter eraf
    else if (next && /^[bdfklmnprst]$/.test(next) && u.length === 1 && VOWEL.test(u) && units[i + 2] && VOWEL.test(units[i + 2])) swap(i + 1, next + next); // erbij
    if (!VOWEL.test(u) && units.length > 3 && i > 0 && !VOWEL.test(units[i - 1] || '')) swap(i, ''); // letter uit een rijtje weg
  });
  out.delete(word);
  return [...out].filter(w => w.length > 1);
}

function makePrecies(pool, used) {
  for (const target of shuffle(pool.filter(w => !used.has(w.word)))) {
    const looks = shuffle(lookalikes(target.word));
    // Liefst verschillende soorten fouten: neem er drie die niet op elkaar lijken.
    if (looks.length < 3) continue;
    const words = shuffle([target, ...looks.slice(0, 3).map(word => ({ word }))]);
    return { target, odd: target, words };
  }
  return null;
}

// ---------- 'Dubbele flits' ----------

function makeDuo(pool, used) {
  const [a, b] = shuffle(pool.filter(w => !used.has(w.word)));
  if (!a || !b) return null;
  const pic = (x, y) => `${x.emoji}${y.emoji}`;
  const c = similarTo(a, pool, 1, w => w !== b)[0];
  const d = similarTo(b, pool, 1, w => w !== a && w !== c)[0];
  if (!c || !d) return null;
  return {
    a, b, text: `${a.word} en ${b.word}`, answer: pic(a, b),
    options: shuffle([pic(a, b), pic(c, b), pic(a, d), pic(c, d)]),
  };
}

// ---------- De machine ----------

export function startWoordflits(root, { onExit, session = null }) {
  const state = getState();
  const level = machineLevel('woordflits');
  const mode = pickMode('woordflits', MODES, level);
  const timers = timerGroup();
  const later = timers.later;
  let index = 0;
  let roundEnergy = 0;
  let firstTries = 0;

  // Woorden voor flits: van zijn niveau en één lager.
  const low = Math.max(1, level - 1);
  const flitsPool = availableWords(undefined, { maxLevel: level }).filter(w => w.level >= low);
  const choicesN = level >= 3 ? 4 : 3;

  let round;
  const used = new Set();
  if (mode === 'flits') {
    round = pickRound(flitsPool, state.words, getLastRound('woordflits'), SIZE.flits);
    setLastRound('woordflits', round.map(w => w.word));
  } else {
    round = [];
    const duoPool = availableWords(undefined, { maxLevel: level >= 5 ? 6 : 2 }).filter(w => w.word.length <= 7);
    const make = mode === 'raar' ? makeRaar : mode === 'rijm' ? makeRijm
      : mode === 'precies' ? () => makePrecies(flitsPool, used) : () => makeDuo(duoPool, used);
    for (let i = 0; i < SIZE[mode] * 4 && round.length < SIZE[mode]; i++) {
      const item = make(level, used);
      if (!item) continue;
      round.push(item);
      (item.words || [item.a, item.b]).forEach(w => used.add(w.word));
    }
  }

  root.innerHTML = `
    <header class="topbar">
      <button class="back-btn" id="wf-back">← Lab</button>
      <span class="mode-chip">${TITLE[mode]}</span>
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
  const phraseHTML = text => `<span class="phrase">${text.split(' ').map(wordHTML).join(' ')}</span>`;

  function drawProgress() {
    $('#wf-progress').innerHTML = round
      .map((_, i) => `<span class="dot ${i < index ? 'done' : i === index ? 'now' : ''}"></span>`)
      .join('');
  }

  // ---- flits en duo: woord flitst, dan plaatje kiezen ----

  function readyTurn() {
    drawProgress();
    stage.onclick = null;
    stage.innerHTML = '<p class="placeholder">Klaar? Kijk goed!</p>';
    if (index === 0) tell(message, mode === 'duo' ? SAY.wfDuoIntro : SAY.wfIntro);
    else message.textContent = 'Volgende!';
    choicesEl.innerHTML = '';
    choicesEl.className = 'choices';
    bliep('blij');
    // Eerste woord: even op Start tikken. Daarna gaat het vanzelf door.
    if (index > 0) return flash();
    actions.innerHTML = '<button class="btn" id="wf-start">Start</button>';
    $('#wf-start').addEventListener('click', flash);
  }

  function flash() {
    const item = round[index];
    actions.innerHTML = '';
    message.textContent = '';
    // Het woord blijft staan, ook als de plaatjes er zijn (zo kan hij rustig lezen).
    stage.innerHTML = mode === 'duo' ? phraseHTML(item.text) : wordHTML(item.word);
    if (mode === 'duo') pictureChoices(item.options.map(p => ({ key: p, pic: p })), item.answer, item);
    else {
      const pool = flitsPool.length >= 6 ? flitsPool : availableWords();
      const options = shuffle([item, ...similarTo(item, pool, choicesN - 1, w => !!w.emoji)]);
      pictureChoices(options.map(w => ({ key: w.word, pic: w.emoji })), item.word, item);
    }
  }

  function pictureChoices(options, answer, item) {
    let wrong = 0;
    bliep('denkt');
    choicesEl.className = `choices ${options.length === 4 ? 'four' : ''} ${mode === 'duo' ? 'duo' : ''}`;
    choicesEl.innerHTML = options
      .map(o => `<button class="choice" data-key="${o.key}" aria-label="${o.key}">${o.pic}</button>`)
      .join('');
    choicesEl.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.key === answer) return correct(btn, item, wrong);
        wrong += 1;
        btn.classList.add('gone');
        if (wrong === 1) {
          tell(message, SAY.tryAgain);
          bliep('denkt', 'wiggle');
        } else {
          showHint(item);
        }
      });
    });
  }

  const itemText = item => (mode === 'duo' ? item.text : item.word);

  function showHint(item) {
    stage.innerHTML = `<span class="hint-tag">Kijk, hier staat het:</span>${mode === 'duo' ? phraseHTML(item.text) : wordHTML(item.word)}`;
    stage.onclick = () => speak(itemText(item));
    tell(message, SAY.wfHint);
    bliep('blij');
    say(itemText(item));
  }

  function correct(btn, item, wrong) {
    choicesEl.classList.add('locked');
    btn.classList.add('right');
    stage.onclick = null;
    stage.innerHTML = mode === 'duo' ? phraseHTML(item.text) : wordHTML(item.word);
    sparks(stage, later);
    if (mode === 'duo') { speak(item.a.word); say('en'); say(item.b.word); } else speak(item.word);

    gain(wrong);
    if (mode === 'flits') {
      recordWord(item.word, {
        machine: 'woordflits', firstTry: wrong === 0, hint: wrong >= 2, units: splitUnits(item.word),
      });
    }

    praiseAndNext(1600);
  }

  // ---- raar en rijm: vier woorden, tik de vreemde eend ----

  function oddTurn() {
    drawProgress();
    const item = round[index];
    let wrong = 0;
    actions.innerHTML = '';
    stage.onclick = null;
    stage.innerHTML = mode === 'precies'
      ? `<span class="big-pic" aria-hidden="true">${item.target.emoji}</span>`
      : `<p class="placeholder big-q">${mode === 'raar' ? 'Welk woord hoort er niet bij?' : 'Welk woord rijmt niet?'}</p>`;
    const intro = { raar: SAY.wfRaarIntro, rijm: SAY.wfRijmIntro, precies: SAY.wfPreciesIntro }[mode];
    if (index === 0) tell(message, intro);
    else message.textContent = mode === 'precies' ? 'Welk woord staat er goed?' : 'Lees alle vier de woorden.';
    bliep('denkt');
    const longest = Math.max(...item.words.map(w => w.word.length));
    choicesEl.className = `choices words ${longest > 8 ? 'xlong' : longest > 6 ? 'long' : ''}`;
    choicesEl.innerHTML = item.words.map(w => `
      <button class="choice word-choice" data-word="${w.word}">
        ${wordHTML(w.word)}<span class="pic">${w.emoji || ''}</span>
      </button>`).join('');

    choicesEl.querySelectorAll('.choice').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.word === item.odd.word) {
          choicesEl.classList.add('locked', 'reveal');
          btn.classList.add('right');
          sparks(stage, later);
          speak(item.odd.word);
          gain(wrong);
          return praiseAndNext(2200);
        }
        wrong += 1;
        btn.classList.add('gone');
        if (wrong === 1) {
          tell(message, SAY.tryAgain);
          bliep('denkt', 'wiggle');
        } else if (mode === 'precies') {
          tell(message, SAY.wfPreciesHint);
          bliep('blij');
          say(item.target.word);
        } else if (mode === 'raar') {
          choicesEl.classList.add('reveal'); // plaatjes erbij als hint
          tell(message, SAY.wfRaarHint);
          bliep('blij');
        } else {
          tell(message, SAY.wfRijmHint);
          bliep('blij');
          item.words.forEach(w => say(w.word));
        }
      });
    });
  }

  // ---- gedeeld ----

  function gain(wrong) {
    addEnergy(1, 'woordflits');
    roundEnergy += 1;
    if (wrong === 0) firstTries += 1;
    $('#wf-energy').textContent = roundEnergy;
  }

  function praiseAndNext(ms) {
    tell(message, PRAISE[rand(PRAISE.length)], { queue: true });
    bliep('juicht', 'jump');
    later(() => {
      index += 1;
      if (index < round.length) turn();
      else endRound();
    }, ms);
  }

  function turn() {
    if (mode === 'raar' || mode === 'rijm' || mode === 'precies') oddTurn();
    else readyTurn();
  }

  function endRound() {
    recordRound('woordflits', firstTries, round.length);
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startWoordflits(root, { onExit }),
      session,
      onHome: exit,
    });
  }

  turn();
}
