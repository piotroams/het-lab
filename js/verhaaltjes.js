// Machine 4: Verhaaltjes. Lezen en begrijpen, zoals in zijn leesboek.
// Soorten oefening (komen erbij met het niveau):
//   verhaal  – kort verhaal + één plaatjesvraag                    (niveau 1+)
//   plaatje  – lees een zin, kies het plaatje dat past              (niveau 1+)
//   klopt    – een plaatje en drie zinnen: klopt het? 🙂 / 🙁       (niveau 2+)
//   koppel   – begin en eind van een zin aan elkaar koppelen        (niveau 3+)
//   volgorde – drie plaatjes: welke zin hoort bij 1, 2 en 3?        (niveau 4)
//   lang     – een lang verhaal lezen, dan vragen: kies het antwoord, of waar / niet waar (niveau 5+)
import { availableStories, availableLongStories, tokens, isWord, wordInfo } from './stories.js';
import { PLAATJE, KLOPT, KOPPEL, VOLGORDE, sentenceWords, sentenceKern } from './zinnen.js';
import { CURRENT_KERN } from './words.js';
import { wordHTML } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { rand, shuffle } from './rounds.js';
import { SAY } from './talk.js';
import { pickMode } from './levels.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup, tell } from './ui.js';
import {
  addEnergy, recordStory, storyReads, getLastRound, setLastRound, machineLevel, recordRound,
} from './storage.js';

export const MODES = { verhaal: 1, plaatje: 1, klopt: 2, koppel: 3, volgorde: 4, lang: 5 };
const TITLE = {
  verhaal: 'Verhaaltjes', plaatje: 'Welk plaatje?', klopt: 'Klopt het?',
  koppel: 'Zinnen koppelen', volgorde: 'Op volgorde', lang: 'Lang verhaal',
};
const SIZE = { verhaal: 2, plaatje: 4, klopt: 2, koppel: 2, volgorde: 3, lang: 1 };
const STORY_ENERGY = 2;

// Hoe moeilijk is een stukje tekst? Het moeilijkste woord telt.
function textLevel(texts) {
  const words = texts.flatMap(sentenceWords);
  return Math.max(1, ...words.map(w => wordInfo(w)?.level ?? 1));
}
const fits = (texts, level) => textLevel(texts) <= level && Math.max(...texts.map(sentenceKern)) <= CURRENT_KERN;

const itemTexts = {
  plaatje: p => [p.text],
  klopt: k => k.lines.map(([t]) => t),
  koppel: k => k.pairs.flat(),
  volgorde: v => v.lines,
};
const SOURCE = { plaatje: PLAATJE, klopt: KLOPT, koppel: KOPPEL, volgorde: VOLGORDE };

// Items kiezen: niet die van de vorige ronde, liefst van zijn eigen niveau.
function pickItems(mode, level) {
  const last = getLastRound('verhaaltjes');
  const id = x => (mode === 'verhaal' || mode === 'lang' ? x.id : itemTexts[mode](x)[0]);
  let all;
  if (mode === 'lang') {
    all = availableLongStories(level);
    const near = all.filter(s => s.level === level);
    if (near.length) all = near;
  } else if (mode === 'verhaal') {
    all = availableStories(level);
    const near = all.filter(s => s.level >= level - 1);
    if (near.length >= SIZE.verhaal) all = near;
  } else {
    all = SOURCE[mode].filter(x => fits(itemTexts[mode](x), level));
    if (mode === 'plaatje' && level === 1) all = all.filter(p => sentenceWords(p.text).length <= 6);
  }
  const fresh = all.filter(x => !last.includes(id(x)));
  const pool = fresh.length >= SIZE[mode] ? fresh : all;
  let items = shuffle(pool);
  if (mode === 'verhaal' || mode === 'lang') items = items.sort((a, b) => storyReads(a.id) - storyReads(b.id));
  items = items.slice(0, SIZE[mode]);
  setLastRound('verhaaltjes', items.map(id));
  return items;
}

// Tekst met elk woord als aantikbaar stukje (met klankclusters gekleurd).
function textHTML(text) {
  return tokens(text)
    .map(t => (isWord(t) ? `<span class="vh-word" data-say="${t.toLowerCase()}">${wordHTML(t)}</span>` : t))
    .join('');
}

export function startVerhaaltjes(root, { onExit, session = null }) {
  const timers = timerGroup();
  const later = timers.later;
  const level = machineLevel('verhaaltjes');
  let mode = pickMode('verhaaltjes', MODES, level);
  let round = pickItems(mode, level);
  if (!round.length) { mode = 'verhaal'; round = pickItems(mode, level); } // vangnet: niets van dit niveau
  let index = 0;
  let roundEnergy = 0;
  let good = 0;   // meteen goed
  let total = 0;  // aantal beurten

  const exit = () => {
    timers.stop();
    stopSpeaking();
    root.onclick = null;
    onExit();
  };

  // Een woord aantikken: Bliep zegt het. (onclick: zo is er altijd maar één.)
  // In de koppel- en volgorde-knoppen kiest een tik de zin, dus daar niet.
  root.onclick = e => {
    const w = e.target.closest('.vh-word');
    if (w && !w.closest('.kp, .vo')) speak(w.dataset.say);
  };

  const $ = sel => root.querySelector(sel);

  // Gedeelde opbouw van elk scherm.
  // dots: { n, at } – eigen stipjes (bij een lang verhaal: lezen + elke vraag).
  function frame(body, intro, dots = { n: round.length, at: index }) {
    root.innerHTML = `
      <header class="topbar">
        <button class="back-btn" id="vh-back">← Lab</button>
        <span class="mode-chip">${TITLE[mode]}</span>
        <span class="energy-chip"><span class="bolt">⚡</span><span id="vh-energy">${roundEnergy}</span></span>
      </header>
      <div class="wf-progress">
        ${Array.from({ length: dots.n }, (_, i) => `<span class="dot ${i < dots.at ? 'done' : i === dots.at ? 'now' : ''}"></span>`).join('')}
      </div>
      ${body}
      <div class="wf-bliep-row">
        <div id="vh-bliep"></div>
        <p class="wf-message" id="vh-message"></p>
      </div>
      <div class="wf-actions" id="vh-actions"></div>`;
    $('#vh-back').addEventListener('click', exit);
    const message = $('#vh-message');
    if (index === 0 && dots.at === 0) tell(message, intro.text, { spoken: intro.say || intro.text });
    else message.textContent = intro.next || 'Nog een!';
    bliep('blij');
  }

  const maxEnergy = { verhaal: SIZE.verhaal * STORY_ENERGY, plaatje: SIZE.plaatje, klopt: 6, koppel: 6, volgorde: 6, lang: 6 }[mode];
  function bliep(mood, anim) {
    const el = $('#vh-bliep');
    if (el) showBliep(el, { mood, charge: roundEnergy / maxEnergy, small: true }, anim);
  }

  function gain(n, firstTry) {
    addEnergy(n, 'verhaaltjes');
    roundEnergy += n;
    total += 1;
    if (firstTry) good += 1;
    $('#vh-energy').textContent = roundEnergy;
  }

  function praise(extra = '') {
    const p = PRAISE[rand(PRAISE.length)];
    tell($('#vh-message'), `${p}${extra}`, { spoken: p, queue: true });
    bliep('juicht', 'jump');
  }

  function next(ms = 1800) {
    later(() => {
      stopSpeaking();
      index += 1;
      if (index < round.length) show();
      else endRound();
    }, ms);
  }

  // ---------- verhaal: kort verhaal + plaatjesvraag ----------

  function showStory() {
    const story = round[index];
    const shownAt = performance.now();
    let wrong = 0;
    let answered = false;
    frame(`
      <article class="vh-story ${story.lines.length > 5 ? 'long' : ''}" id="vh-story">
        <h2 class="vh-title">${textHTML(story.title)}</h2>
        ${story.lines.map((l, i) => `<p class="vh-line" data-line="${i}">${textHTML(l)}</p>`).join('')}
      </article>
      <p class="vh-question">${textHTML(story.question)}</p>
      <div class="choices" id="vh-choices">
        ${shuffle(story.choices).map(c => `<button class="choice" data-word="${c}" aria-label="${c}">${wordInfo(c).emoji}</button>`).join('')}
      </div>`, { text: SAY.vhIntro, next: 'Nog een verhaal!' });

    $('#vh-choices').addEventListener('click', e => {
      const btn = e.target.closest('.choice');
      if (!btn || answered) return;
      if (btn.dataset.word === story.answer) {
        answered = true;
        $('#vh-choices').classList.add('locked');
        btn.classList.add('right');
        sparks($('#vh-story'), later);
        gain(STORY_ENERGY, wrong === 0);
        recordStory(story.id, { firstTry: wrong === 0, hint: wrong >= 2, ms: performance.now() - shownAt });
        praise(` +${STORY_ENERGY} ⚡`);
        const last = index === round.length - 1;
        $('#vh-actions').innerHTML = `
          <button class="btn secondary" id="vh-listen">🔊 Hoor het verhaal</button>
          <button class="btn" id="vh-next">${last ? 'Klaar!' : 'Verder ➜'}</button>`;
        $('#vh-listen').addEventListener('click', () => {
          speak(story.title);
          story.lines.forEach(l => say(l));
        });
        $('#vh-next').addEventListener('click', () => next(0));
        $('#vh-actions').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      wrong += 1;
      btn.classList.add('gone');
      if (wrong === 1) {
        tell($('#vh-message'), SAY.tryAgain);
        bliep('denkt', 'wiggle');
      } else {
        $(`.vh-line[data-line="${story.hintLine}"]`).classList.add('hint');
        tell($('#vh-message'), SAY.vhHint);
        bliep('blij');
        say(story.lines[story.hintLine]);
      }
    });
  }

  // ---------- plaatje: welk plaatje past bij de zin? ----------

  function showPlaatje() {
    const item = round[index];
    let wrong = 0;
    frame(`
      <article class="vh-story vh-sentence" id="vh-story"><p class="vh-line">${textHTML(item.text)}</p></article>
      <div class="choices scenes" id="vh-choices">
        ${shuffle([item.pic, ...item.wrong]).map(p => `<button class="choice" data-pic="${p}">${p}</button>`).join('')}
      </div>`, { text: SAY.vhPlaatjeIntro, next: 'Lees de zin.' });

    $('#vh-choices').addEventListener('click', e => {
      const btn = e.target.closest('.choice');
      if (!btn) return;
      if (btn.dataset.pic === item.pic) {
        $('#vh-choices').classList.add('locked');
        btn.classList.add('right');
        sparks($('#vh-story'), later);
        say(item.text);
        gain(1, wrong === 0);
        praise();
        return next(2600);
      }
      wrong += 1;
      btn.classList.add('gone');
      if (wrong === 1) {
        tell($('#vh-message'), SAY.tryAgain);
        bliep('denkt', 'wiggle');
      } else {
        tell($('#vh-message'), SAY.vhReadAloud);
        bliep('blij');
        say(item.text);
      }
    });
  }

  // ---------- klopt: klopt de zin bij het plaatje? ----------

  function showKlopt() {
    const card = round[index];
    let open = card.lines.length;
    frame(`
      <div class="vh-scene" id="vh-story">${card.pic}</div>
      <div class="vh-judge">
        ${shuffle(card.lines.map((l, i) => [l[0], i])).map(([text, i]) => `
          <div class="vh-judge-row" data-i="${i}">
            <p class="vh-line">${textHTML(text)}</p>
            <button class="judge yes" data-v="1" aria-label="klopt">🙂</button>
            <button class="judge no" data-v="0" aria-label="klopt niet">🙁</button>
          </div>`).join('')}
      </div>`, { text: SAY.vhKloptIntro, next: 'Kijk goed naar het plaatje.' });

    root.querySelectorAll('.vh-judge-row').forEach(row => {
      const [text, truth] = card.lines[Number(row.dataset.i)];
      let wrong = 0;
      row.addEventListener('click', e => {
        const btn = e.target.closest('.judge');
        if (!btn || row.classList.contains('done')) return;
        if ((btn.dataset.v === '1') === truth) {
          row.classList.add('done');
          btn.classList.add('right');
          gain(1, wrong === 0);
          open -= 1;
          if (open === 0) {
            sparks($('#vh-story'), later);
            praise();
            next(2000);
          } else {
            $('#vh-message').textContent = PRAISE[rand(PRAISE.length)];
            bliep('juicht', 'jump');
          }
          return;
        }
        wrong += 1;
        btn.classList.add('gone');
        tell($('#vh-message'), SAY.vhKloptHint);
        bliep('denkt', 'wiggle');
        say(text);
      });
    });
  }

  // ---------- koppel: begin en eind van een zin aan elkaar ----------

  function showKoppel() {
    const set = round[index];
    const colors = shuffle(['c1', 'c2', 'c3']);
    let picked = null;   // nummer van het gekozen begin
    let done = 0;
    const wrongs = set.pairs.map(() => 0);
    frame(`
      <div class="vh-scene small" id="vh-story">${set.pic}</div>
      <div class="vh-koppel">
        <div class="col left">
          ${set.pairs.map(([a], i) => `<button class="kp" data-i="${i}"><span>${textHTML(a)}</span><span class="plug"></span></button>`).join('')}
        </div>
        <div class="col right">
          ${shuffle(set.pairs.map(([, b], i) => [b, i])).map(([b, i]) => `<button class="kp" data-i="${i}"><span class="plug"></span><span>${textHTML(b)}</span></button>`).join('')}
        </div>
      </div>`, { text: SAY.vhKoppelIntro, next: 'Koppel de zinnen.' });

    const left = [...root.querySelectorAll('.col.left .kp')];
    const right = [...root.querySelectorAll('.col.right .kp')];
    left.forEach(btn => btn.addEventListener('click', () => {
      if (btn.classList.contains('linked')) return;
      left.forEach(b => b.classList.remove('picked'));
      right.forEach(b => b.classList.remove('pulse'));
      btn.classList.add('picked');
      picked = Number(btn.dataset.i);
    }));
    right.forEach(btn => btn.addEventListener('click', () => {
      if (btn.classList.contains('linked')) return;
      if (picked === null) {
        tell($('#vh-message'), SAY.vhKoppelFirst);
        return;
      }
      const i = Number(btn.dataset.i);
      if (i === picked) {
        const c = colors[i];
        left[i].classList.remove('picked');
        left[i].classList.add('linked', c);
        btn.classList.add('linked', c);
        btn.classList.remove('pulse');
        say(`${set.pairs[i][0]} ${set.pairs[i][1]}`);
        gain(1, wrongs[i] === 0);
        picked = null;
        done += 1;
        if (done === set.pairs.length) {
          sparks($('#vh-story'), later);
          praise();
          next(3400);
        } else {
          $('#vh-message').textContent = PRAISE[rand(PRAISE.length)];
          bliep('juicht', 'jump');
        }
        return;
      }
      wrongs[picked] += 1;
      if (wrongs[picked] === 1) {
        tell($('#vh-message'), SAY.vhKoppelTry);
        bliep('denkt', 'wiggle');
      } else {
        // Hint: het goede eind gaat zachtjes kloppen.
        right.find(b => Number(b.dataset.i) === picked).classList.add('pulse');
        tell($('#vh-message'), SAY.vhKoppelHint);
        bliep('blij');
      }
    }));
  }

  // ---------- volgorde: welke zin hoort bij plaatje 1, 2, 3? ----------

  function showVolgorde() {
    const set = round[index];
    let step = 0;
    let wrong = 0;
    frame(`
      <div class="vh-strip" id="vh-story">
        ${set.pics.map((p, i) => `<div class="panel" data-i="${i}"><span class="num">${i + 1}</span><span class="pic">${p}</span></div>`).join('')}
      </div>
      <div class="vh-order">
        ${shuffle(set.lines.map((l, i) => [l, i])).map(([l, i]) => `<button class="vo" data-i="${i}"><span class="num"></span><span>${textHTML(l)}</span></button>`).join('')}
      </div>`, { text: SAY.vhVolgordeIntro, next: 'Wat gebeurt er eerst?' });

    const mark = () => root.querySelectorAll('.panel').forEach((p, i) => p.classList.toggle('now', i === step));
    mark();
    root.querySelectorAll('.vo').forEach(btn => btn.addEventListener('click', () => {
      if (btn.classList.contains('placed')) return;
      const i = Number(btn.dataset.i);
      if (i === step) {
        btn.classList.add('placed');
        btn.classList.remove('pulse');
        btn.querySelector('.num').textContent = step + 1;
        say(set.lines[i]);
        step += 1;
        mark();
        if (step === set.lines.length) {
          gain(2, wrong === 0);
          sparks($('#vh-story'), later);
          praise(' +2 ⚡');
          next(3600);
        } else {
          $('#vh-message').textContent = step === 1 ? SAY.vhVolgorde2 : SAY.vhVolgorde3;
        }
        return;
      }
      wrong += 1;
      if (wrong === 1) {
        tell($('#vh-message'), SAY.tryAgain);
        bliep('denkt', 'wiggle');
      } else {
        root.querySelector(`.vo[data-i="${step}"]`).classList.add('pulse');
        tell($('#vh-message'), SAY.vhVolgordeHint);
        bliep('blij');
      }
    }));
  }

  // ---------- lang: lang verhaal, dan vragen ----------

  function showLang() {
    const story = round[index];
    const qs = story.questions;
    const n = qs.length + 1;
    const shownAt = performance.now();
    let allFirst = true;
    const storyHTML = `
      <article class="vh-story long lang" id="vh-story">
        <h2 class="vh-title">${textHTML(story.title)}</h2>
        ${story.lines.map((l, i) => `<p class="vh-line" data-line="${i}">${textHTML(l)}</p>`).join('')}
      </article>`;

    // Stap 1: lezen.
    frame(storyHTML, { text: SAY.vhLangIntro }, { n, at: 0 });
    $('#vh-actions').innerHTML = '<button class="btn" id="vh-read">Ik heb het gelezen ➜</button>';
    $('#vh-read').addEventListener('click', () => {
      gain(1, true);
      question(0);
    });

    // Stap 2..: de vragen. Het verhaal kan hij er weer bij pakken.
    function question(qi) {
      const q = qs[qi];
      let wrong = 0;
      const answers = q.q
        ? shuffle(q.choices).map(c => `<button class="choice vh-answer" data-a="${c}"><span class="ans">${textHTML(c)}</span></button>`).join('')
        : `<button class="choice vh-answer tf" data-a="1"><span class="ans">👍 waar</span></button>
           <button class="choice vh-answer tf" data-a="0"><span class="ans">👎 niet waar</span></button>`;
      frame(`
        <div class="vh-q-card">
          <p class="vh-q-kind">${q.q ? 'Vraag' : 'Klopt dit met het verhaal?'}</p>
          <p class="vh-question">${textHTML(q.q || q.waar)}</p>
        </div>
        <div class="vh-answers ${q.q ? '' : 'tf'}" id="vh-choices">${answers}</div>
        <button class="btn secondary small" id="vh-again">📖 Lees het verhaal nog eens</button>
        <div id="vh-peek" hidden>${storyHTML}</div>`,
      { text: '' }, { n, at: qi + 1 });
      tell($('#vh-message'), qi === 0 ? SAY.vhLangQ : (q.q ? 'Kies het goede antwoord.' : 'Waar of niet waar?'),
        { spoken: qi === 0 ? SAY.vhLangQ : (q.q ? 'Kies het goede antwoord.' : 'Waar of niet waar?') });
      $('#vh-again').addEventListener('click', () => {
        const peek = $('#vh-peek');
        peek.hidden = !peek.hidden;
        $('#vh-again').textContent = peek.hidden ? '📖 Lees het verhaal nog eens' : '📖 Verhaal weg';
        if (!peek.hidden) peek.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      const right = q.q ? q.answer : (q.ok ? '1' : '0');

      $('#vh-choices').addEventListener('click', e => {
        const btn = e.target.closest('.vh-answer');
        if (!btn || $('#vh-choices').classList.contains('locked')) return;
        if (btn.dataset.a === right) {
          $('#vh-choices').classList.add('locked');
          btn.classList.add('right');
          sparks($('.vh-q-card'), later);
          gain(1, wrong === 0);
          if (wrong) allFirst = false;
          praise(' +1 ⚡');
          const last = qi === qs.length - 1;
          if (last) recordStory(story.id, { firstTry: allFirst, hint: !allFirst, ms: performance.now() - shownAt });
          return later(() => (last ? next(0) : question(qi + 1)), 1800);
        }
        wrong += 1;
        btn.classList.add('gone');
        if (wrong === 1 && q.q) {
          tell($('#vh-message'), SAY.tryAgain);
          bliep('denkt', 'wiggle');
        } else {
          // Hint: de zin uit het verhaal waar het antwoord in staat.
          const hint = document.createElement('p');
          hint.className = 'vh-line hint vh-hint-line';
          hint.innerHTML = textHTML(story.lines[q.line]);
          $('.vh-q-card').appendChild(hint);
          tell($('#vh-message'), SAY.vhLangHint);
          bliep('blij');
          say(story.lines[q.line]);
        }
      });
    }
  }

  function show() {
    ({ lang: showLang, verhaal: showStory, plaatje: showPlaatje, klopt: showKlopt, koppel: showKoppel, volgorde: showVolgorde })[mode]();
  }

  function endRound() {
    recordRound('verhaaltjes', good, total);
    root.onclick = null;
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startVerhaaltjes(root, { onExit }),
      session,
      onHome: exit,
    });
  }

  show();
}
