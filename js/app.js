// Het Lab – start van de app en wisselen tussen schermen.
import { renderHome } from './home.js';

const screens = {
  home: document.getElementById('screen-home'),
  woordflits: document.getElementById('screen-woordflits'),
};

function show(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
    if (key !== name) el.innerHTML = '';
  }
  window.scrollTo(0, 0);
}

function goHome() {
  renderHome(screens.home, { onOpen: openMachine });
  show('home');
}

function openMachine(id) {
  // Machines komen in de volgende stappen.
  console.log('open', id);
}

goHome();
