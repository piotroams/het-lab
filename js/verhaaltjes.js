// Machine 4: Verhaaltjes.
// Hij leest een kort verhaal en beantwoordt één vraag met een plaatje.
import { availableStories, tokens, isWord, wordInfo } from './stories.js';
import { wordHTML } from './clusters.js';
import { showBliep } from './bliep.js';
import { speak, say, stopSpeaking } from './speech.js';
import { rand, shuffle } from './rounds.js';
import { PRAISE, sparks, renderRoundEnd, timerGroup, tell } from './ui.js';
import {
  addEnergy, recordStory, storyReads, getLastRound, setLastRound,
} from './storage.js';

const ROUND_SIZE = 2;
const ENERGY = 2;

// Verhalen die hij het minst gelezen heeft eerst; niet die van de vorige ronde.
function pickStories() {
  const last = getLastRound('verhaaltjes');
  const all = availableStories();
  const fresh = all.filter(s => !last.includes(s.id));
  const pool = fresh.length >= ROUND_SIZE ? fresh : all;
  const ordered = shuffle(pool).sort((a, b) => storyReads(a.id) - storyReads(b.id));
  return ordered.slice(0, ROUND_SIZE);
}

// Tekst met elk woord als aantikbaar stukje (met klankclusters gekleurd).
function textHTML(text) {
  return tokens(text)
    .map(t => (isWord(t) ? `<span class="vh-word" data-say="${t.toLowerCase()}">${wordHTML(t)}</span>` : t))
    .join('');
}

export function startVerhaaltjes(root, { onExit }) {
  const timers = timerGroup();
  const later = timers.later;
  const round = pickStories();
  setLastRound('verhaaltjes', round.map(s => s.id));
  let index = 0;
  let roundEnergy = 0;

  const exit = () => {
    timers.stop();
    stopSpeaking();
    root.onclick = null;
    onExit();
  };

  function showStory() {
    const story = round[index];
    const shownAt = performance.now();
    let wrong = 0;
    let answered = false;

    root.innerHTML = `
      <header class="topbar">
        <button class="back-btn" id="vh-back">← Lab</button>
        <span class="energy-chip"><span class="bolt">⚡</span><span id="vh-energy">${roundEnergy}</span></span>
      </header>
      <div class="wf-progress">
        ${round.map((_, i) => `<span class="dot ${i < index ? 'done' : i === index ? 'now' : ''}"></span>`).join('')}
      </div>
      <article class="vh-story" id="vh-story">
        <h2 class="vh-title">${textHTML(story.title)}</h2>
        ${story.lines.map((l, i) => `<p class="vh-line" data-line="${i}">${textHTML(l)}</p>`).join('')}
      </article>
      <p class="vh-question">${textHTML(story.question)}</p>
      <div class="choices" id="vh-choices">
        ${shuffle(story.choices).map(c => `<button class="choice" data-word="${c}" aria-label="${c}">${wordInfo(c).emoji}</button>`).join('')}
      </div>
      <div class="wf-bliep-row">
        <div id="vh-bliep"></div>
        <p class="wf-message" id="vh-message">${index === 0 ? 'Lees het verhaal. Weet je een woord niet? Tik erop!' : 'Nog een verhaal!'}</p>
      </div>
      <div class="wf-actions" id="vh-actions"></div>`;

    const $ = id => root.querySelector(id);
    const message = $('#vh-message');
    const choicesEl = $('#vh-choices');
    const bliep = (mood, anim) =>
      showBliep($('#vh-bliep'), { mood, charge: roundEnergy / (round.length * ENERGY), small: true }, anim);
    bliep('blij');
    if (index === 0) speak(message.textContent);
    $('#vh-back').addEventListener('click', exit);

    // Een woord aantikken: Bliep zegt het. (onclick: zo is er altijd maar één.)
    root.onclick = e => {
      const w = e.target.closest('.vh-word');
      if (w) speak(w.dataset.say);
    };

    choicesEl.addEventListener('click', e => {
      const btn = e.target.closest('.choice');
      if (!btn || answered) return;
      if (btn.dataset.word === story.answer) {
        answered = true;
        correct(btn);
        return;
      }
      wrong += 1;
      btn.classList.add('gone');
      if (wrong === 1) {
        tell(message, 'Probeer nog eens!');
        bliep('denkt', 'wiggle');
      } else {
        const line = root.querySelector(`.vh-line[data-line="${story.hintLine}"]`);
        line.classList.add('hint');
        tell(message, 'Kijk naar de gele zin. Welk plaatje past erbij?');
        bliep('blij');
        say(story.lines[story.hintLine]);
      }
    });

    function correct(btn) {
      choicesEl.classList.add('locked');
      btn.classList.add('right');
      sparks($('#vh-story'), later);
      addEnergy(ENERGY);
      roundEnergy += ENERGY;
      $('#vh-energy').textContent = roundEnergy;
      recordStory(story.id, { firstTry: wrong === 0, hint: wrong >= 2, ms: performance.now() - shownAt });
      const praise = PRAISE[rand(PRAISE.length)];
      tell(message, `${praise} +${ENERGY} ⚡`, { spoken: praise });
      bliep('juicht', 'jump');

      const last = index === round.length - 1;
      $('#vh-actions').innerHTML = `
        <button class="btn secondary" id="vh-listen">🔊 Hoor het verhaal</button>
        <button class="btn" id="vh-next">${last ? 'Klaar!' : 'Verder ➜'}</button>`;
      $('#vh-listen').addEventListener('click', () => speak([story.title, ...story.lines].join(' ')));
      $('#vh-next').addEventListener('click', () => {
        stopSpeaking();
        index += 1;
        if (index < round.length) showStory();
        else endRound();
      });
      $('#vh-actions').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function endRound() {
    renderRoundEnd(root, {
      energy: roundEnergy,
      onAgain: () => startVerhaaltjes(root, { onExit }),
      onHome: exit,
    });
  }

  showStory();
}
