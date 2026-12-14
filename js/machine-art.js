// Tekeningen van de missie-machines. Eigen ontwerp, als SVG, in dezelfde
// stijl als Bliep. Een onderdeel dat er nog niet in zit, is een stippellijn.
const INK = '#0b1b33';
const GREY = '#7f93b3';
const DASH = 'stroke="#cfe0ff" stroke-width="3" stroke-dasharray="7 6" fill="none"';

// Lichtmachine: lamp, draad, knop. on = de machine doet het (lamp gloeit).
function licht(done, on) {
  const body = on ? '#ff9f43' : GREY;
  const has = i => done > i;
  const lamp = has(0)
    ? `<g>
         ${on ? '<circle cx="100" cy="52" r="46" fill="#ffd93d" opacity="0.35" class="glow"/>' : ''}
         <circle cx="100" cy="52" r="30" fill="${on ? '#ffe98a' : '#dfe8f5'}" stroke="${INK}" stroke-width="4"/>
         <path d="M90 58 Q100 40 110 58" fill="none" stroke="${on ? '#e8590c' : GREY}" stroke-width="3"/>
         <rect x="87" y="80" width="26" height="14" rx="3" fill="#b8c6dc" stroke="${INK}" stroke-width="3"/>
       </g>`
    : `<circle cx="100" cy="52" r="30" ${DASH}/><text x="100" y="62" text-anchor="middle" font-size="26" font-weight="700" fill="#cfe0ff">?</text>`;
  const draad = has(1)
    ? `<path d="M150 136 C182 112 150 86 112 104" fill="none" stroke="${on ? '#5ad1c8' : '#9fb4da'}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M150 136 C182 112 150 86 112 104" ${DASH}/>`;
  const knop = has(2)
    ? `<rect x="48" y="146" width="36" height="22" rx="6" fill="#13294b" stroke="${INK}" stroke-width="3"/>
       <circle cx="${on ? 74 : 58}" cy="157" r="8" fill="${on ? '#5ad1c8' : '#e5ecf7'}" stroke="${INK}" stroke-width="2"/>`
    : `<rect x="48" y="146" width="36" height="22" rx="6" ${DASH}/>`;
  return `
    <rect x="93" y="92" width="14" height="44" fill="${body}" stroke="${INK}" stroke-width="4"/>
    <rect x="30" y="132" width="140" height="50" rx="12" fill="${body}" stroke="${INK}" stroke-width="4"/>
    <circle cx="126" cy="157" r="9" fill="#e5ecf7" stroke="${INK}" stroke-width="3"/>
    <circle cx="150" cy="157" r="9" fill="#e5ecf7" stroke="${INK}" stroke-width="3"/>
    ${on ? '' : `<path d="M112 140 l6 10 l-7 6 l6 10" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`}
    ${draad}${knop}${lamp}`;
}

const ART = { licht };

// Machine tekenen. Voor een missie zonder tekening: groot emoji-plaatje.
export function machineSVG(mission, { on = false } = {}) {
  const draw = ART[mission.id];
  const inner = draw
    ? draw(mission.done, on)
    : `<text x="100" y="125" text-anchor="middle" font-size="90" opacity="${on ? 1 : 0.45}">${mission.emoji}</text>`;
  return `<svg class="mission-art ${on ? 'on' : 'broken'}" viewBox="0 0 200 190" role="img"
               aria-label="${mission.name}${on ? '' : ', kapot'}">${inner}</svg>`;
}
