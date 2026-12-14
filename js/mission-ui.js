// De energiebalk van de missie-machine: in het lab en op het eindscherm.
import { currentMission } from './missions.js';
import { machineSVG } from './machine-art.js';
import { MISSION } from './talk.js';

// Balk. from: waar de balk begint (dan groeit hij naar de echte stand).
export function meterHTML(m, from = m.have) {
  const pct = v => Math.round((Math.max(0, Math.min(v, m.cost)) / m.cost) * 100);
  return `
    <span class="meter-row">
      <span class="meter ${m.ready ? 'full' : ''}" role="progressbar" aria-valuemin="0"
           aria-valuemax="${m.cost}" aria-valuenow="${m.have}" aria-label="Energie voor het volgende onderdeel">
        <span class="meter-fill" style="width:${pct(from)}%" data-to="${pct(m.have)}%"></span>
      </span>
      <span class="meter-label">⚡ ${m.have}/${m.cost}</span>
    </span>`;
}

// Balken laten groeien naar hun echte stand.
export function growMeters(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.querySelectorAll('.meter-fill[data-to]').forEach(el => { el.style.width = el.dataset.to; });
  }));
}

// Wat er onder de balk staat.
export function meterHint(m) {
  if (m.allDone) return 'Alle machines doen het! 🎉';
  if (m.ready) return '🔩 Klaar! Tik op de machine';
  return `Nog ${m.need} ⚡ tot het volgende onderdeel`;
}

// Wat Bliep zegt over de missie (in het lab).
export function missionLine(m) {
  if (m.allDone) return MISSION.allDone;
  if (m.ready) return MISSION.ready;
  if (m.done === 0 && m.have === 0) return MISSION.intro(m);
  return MISSION.need(m.need);
}

// Missie-moment op het eindscherm van een ronde: de energie stroomt erin.
// Geeft html en de zinnen die Bliep erbij zegt.
export function missionMoment(gain, { inSession = false } = {}) {
  const m = currentMission();
  if (m.allDone) return { html: '', lines: [] };
  const html = `
    <div class="moment ${m.ready ? 'ready' : ''}">
      <div class="moment-art">${machineSVG(m)}</div>
      <div class="moment-info">
        <p class="moment-title">+${gain} ⚡ voor de ${m.name}</p>
        ${meterHTML(m, m.have - gain)}
        <p class="moment-hint">${m.ready ? '🔩 Er is een onderdeel klaar!' : `Nog ${m.need} ⚡ voor het volgende onderdeel`}</p>
      </div>
    </div>`;
  const lines = m.ready
    ? [inSession ? MISSION.readyLater : MISSION.roundReady]
    : [MISSION.gain(m), MISSION.need(m.need)];
  return { html, lines };
}
