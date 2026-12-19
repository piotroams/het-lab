// Tekeningen van de missie-machines. Eigen ontwerp, als SVG, in dezelfde
// stijl als Bliep. Een onderdeel dat er nog niet in zit, is een stippellijn.
// Een onderdeel dat er net in gezet is (fresh), valt met een animatie op zijn plek.
const INK = '#0b1b33';
const GREY = '#7f93b3';
const DASH = 'stroke="#cfe0ff" stroke-width="3" stroke-dasharray="7 6" fill="none"';
const S = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;

// Eén onderdeel: getekend als het erin zit, anders een stippel-vorm.
function part(i, done, fresh, drawn, dashed) {
  if (i >= done) return `<g class="slot">${dashed}</g>`;
  return `<g class="part ${i === fresh ? 'part-in' : ''}">${drawn}</g>`;
}
const q = (x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="18" font-weight="700" fill="#cfe0ff">?</text>`;

// ---------- Lichtmachine: lamp, draad, knop ----------
function licht(done, on, fresh) {
  const body = on ? '#ff9f43' : GREY;
  const lampDrawn = `
    ${on ? '<circle cx="100" cy="52" r="46" fill="#ffd93d" opacity="0.35" class="glow"/>' : ''}
    <circle cx="100" cy="52" r="30" fill="${on ? '#ffe98a' : '#fff4c2'}" ${S}/>
    <path d="M90 58 Q100 40 110 58" fill="none" stroke="${on ? '#e8590c' : '#c9a227'}" stroke-width="3"/>
    <rect x="87" y="80" width="26" height="14" rx="3" fill="#b8c6dc" ${S}/>`;
  const draad = `<path d="M150 136 C182 112 150 86 112 104" fill="none" stroke="#5ad1c8" stroke-width="7" stroke-linecap="round"/>`;
  const knop = `<rect x="48" y="146" width="36" height="22" rx="6" fill="#13294b" ${S}/>
                <circle cx="${on ? 74 : 58}" cy="157" r="8" fill="#5ad1c8" stroke="${INK}" stroke-width="2"/>`;
  return `
    <rect x="93" y="92" width="14" height="44" fill="${body}" ${S}/>
    <rect x="30" y="132" width="140" height="50" rx="12" fill="${body}" ${S}/>
    <circle cx="126" cy="157" r="9" fill="#e5ecf7" ${S}/>
    <circle cx="150" cy="157" r="9" fill="#e5ecf7" ${S}/>
    ${on ? '' : `<path d="M112 140 l6 10 l-7 6 l6 10" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`}
    ${part(1, done, fresh, draad, `<path d="M150 136 C182 112 150 86 112 104" ${DASH}/>`)}
    ${part(2, done, fresh, knop, `<rect x="48" y="146" width="36" height="22" rx="6" ${DASH}/>`)}
    ${part(0, done, fresh, lampDrawn, `<circle cx="100" cy="52" r="30" ${DASH}/>${q(100, 59)}`)}`;
}

// ---------- Muziekmachine: toeter, trommel, snaren, knop ----------
function muziek(done, on, fresh) {
  const body = on ? '#b197fc' : GREY;
  const horn = 'M74 92 L62 56 L38 40 L86 40 L78 56 L88 92 Z';
  const notes = on
    ? `<text class="note" x="30" y="30" font-size="26" fill="#ffd93d">♪</text>
       <text class="note n2" x="166" y="34" font-size="26" fill="#5ad1c8">♫</text>` : '';
  return `
    ${notes}
    <rect x="36" y="90" width="128" height="90" rx="14" fill="${body}" ${S}/>
    <circle cx="104" cy="138" r="24" fill="#13294b" ${S}/>
    <circle cx="104" cy="138" r="10" fill="${on ? '#5ad1c8' : '#3c5e96'}"/>
    ${part(0, done, fresh, `<path d="${horn}" fill="#ffd93d" ${S}/>`, `<path d="${horn}" ${DASH}/>${q(62, 70)}`)}
    ${part(1, done, fresh, `
      <rect x="120" y="62" width="40" height="28" fill="#ff6b81" ${S}/>
      <ellipse cx="140" cy="62" rx="20" ry="7" fill="#fff4c2" ${S}/>
      <path d="M120 70 L160 86 M160 70 L120 86" stroke="#fff" stroke-width="2.5"/>`,
      `<rect x="120" y="58" width="40" height="32" rx="6" ${DASH}/>${q(140, 80)}`)}
    ${part(2, done, fresh, `
      <rect x="46" y="104" width="26" height="64" rx="5" fill="#c68a4e" ${S}/>
      <path d="M53 110 V162 M59 110 V162 M65 110 V162" stroke="#fff4c2" stroke-width="2"/>`,
      `<rect x="46" y="104" width="26" height="64" rx="5" ${DASH}/>`)}
    ${part(3, done, fresh, `
      <circle cx="146" cy="160" r="11" fill="#e5ecf7" ${S}/>
      <path d="M146 160 L146 151" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      `<circle cx="146" cy="160" r="11" ${DASH}/>`)}`;
}

// ---------- IJsjesmachine: bak, kraan, hoorntje, koeler ----------
function ijsjes(done, on, fresh) {
  const body = on ? '#f783ac' : GREY;
  const bak = 'M62 70 L72 30 L128 30 L138 70 Z';
  return `
    <rect x="44" y="150" width="112" height="30" rx="8" fill="${body}" ${S}/>
    <rect x="56" y="70" width="88" height="82" rx="10" fill="${body}" ${S}/>
    <rect x="80" y="110" width="40" height="40" rx="5" fill="#13294b" ${S}/>
    <circle cx="74" cy="88" r="7" fill="${on ? '#ffd93d' : '#3c5e96'}" ${S}/>
    ${part(0, done, fresh, `
      <path d="${bak}" fill="#e5ecf7" ${S}/>
      <path d="M72 36 Q100 22 128 36 L126 44 Q100 32 74 44 Z" fill="${on ? '#ff8fab' : '#fff4c2'}"/>`,
      `<path d="${bak}" ${DASH}/>${q(100, 56)}`)}
    ${part(1, done, fresh, `<rect x="92" y="110" width="16" height="12" rx="3" fill="#b8c6dc" ${S}/>`,
      `<rect x="92" y="110" width="16" height="12" rx="3" ${DASH}/>`)}
    ${part(2, done, fresh, `
      ${on ? `<circle cx="100" cy="128" r="9" fill="#ff8fab" ${S}/>` : ''}
      <path d="M91 132 L109 132 L100 150 Z" fill="#e8a75d" ${S}/>`,
      `<path d="M91 132 L109 132 L100 150 Z" ${DASH}/>`)}
    ${part(3, done, fresh, `
      <circle cx="124" cy="88" r="12" fill="#a5d8ff" ${S}/>
      <path d="M124 79 V97 M116 84 L132 92 M132 84 L116 92" stroke="#fff" stroke-width="2.5"/>`,
      `<circle cx="124" cy="88" r="12" ${DASH}/>`)}`;
}

// ---------- Raket: neus, vin, vin, raam, motor, vlam ----------
function raket(done, on, fresh) {
  const body = on ? '#e5ecf7' : GREY;
  const stars = on
    ? `<text class="note" x="30" y="40" font-size="20" fill="#ffd93d">★</text>
       <text class="note n2" x="160" y="70" font-size="16" fill="#ffd93d">★</text>` : '';
  const neus = 'M80 52 Q100 4 120 52 Z';
  const vinL = 'M80 112 L54 150 L80 142 Z';
  const vinR = 'M120 112 L146 150 L120 142 Z';
  const vlam = 'M88 164 Q100 196 112 164 Z';
  return `
    ${stars}
    <rect x="80" y="50" width="40" height="100" rx="8" fill="${body}" ${S}/>
    ${part(0, done, fresh, `<path d="${neus}" fill="#ff6b81" ${S}/>`, `<path d="${neus}" ${DASH}/>${q(100, 42)}`)}
    ${part(1, done, fresh, `<path d="${vinL}" fill="#5ad1c8" ${S}/>`, `<path d="${vinL}" ${DASH}/>`)}
    ${part(2, done, fresh, `<path d="${vinR}" fill="#5ad1c8" ${S}/>`, `<path d="${vinR}" ${DASH}/>`)}
    ${part(3, done, fresh, `<circle cx="100" cy="86" r="12" fill="#a5d8ff" ${S}/>`, `<circle cx="100" cy="86" r="12" ${DASH}/>`)}
    ${part(4, done, fresh, `<rect x="84" y="148" width="32" height="16" rx="3" fill="#3c5e96" ${S}/>`,
      `<rect x="84" y="148" width="32" height="16" rx="3" ${DASH}/>`)}
    ${part(5, done, fresh, `<path class="${on ? 'flame' : ''}" d="${vlam}" fill="#ff9f43" ${S}/>`, `<path d="${vlam}" ${DASH}/>`)}`;
}


// ---------- Nieuwe machines (eind groep 3) ----------
// Een onderdeel als lijst van vormen; %A wordt de kleur (erin) of de stippellijn (nog niet).
function P(i, done, fresh, fill, shapes, extra = '') {
  const drawn = shapes.map(x => x.replace('%A', `fill="${fill}" ${S}`)).join('') + extra;
  const dashed = shapes.map(x => x.replace('%A', DASH)).join('');
  return part(i, done, fresh, drawn, dashed);
}

// Robothond: kop, oor, staart, poten, neus, batterij
function robothond(done, on, fresh) {
  const body = on ? '#5ad1c8' : GREY;
  return `
    <rect x="46" y="88" width="104" height="52" rx="22" fill="${body}" ${S}/>
    ${P(3, done, fresh, '#3c5e96', ['<rect x="58" y="134" width="14" height="34" rx="5" %A/>', '<rect x="82" y="134" width="14" height="34" rx="5" %A/>',
        '<rect x="110" y="134" width="14" height="34" rx="5" %A/>', '<rect x="132" y="134" width="14" height="34" rx="5" %A/>'])}
    ${P(2, done, fresh, '#ff9f43', ['<path d="M48 104 Q24 90 30 62 Q40 74 54 96 Z" %A/>'])}
    ${P(0, done, fresh, body, ['<rect x="118" y="46" width="56" height="48" rx="14" %A/>'],
        `<circle cx="150" cy="66" r="7" fill="${on ? '#ffd93d' : '#e5ecf7'}" ${S}/>`)}
    ${done <= 0 ? q(146, 76) : ''}
    ${P(1, done, fresh, '#ff6b81', ['<path d="M124 50 L128 22 L146 48 Z" %A/>'])}
    ${P(4, done, fresh, '#0b1b33', ['<circle cx="176" cy="80" r="7" %A/>'])}
    ${P(5, done, fresh, '#ffd93d', ['<rect x="78" y="100" width="40" height="24" rx="5" %A/>'],
        `<path d="M100 104 l-6 9 h8 l-6 9" fill="none" stroke="${INK}" stroke-width="2.5"/>`)}`;
}

// Onderzeeër: toren, periscoop, raam, raam, schroef, lamp
function onderzeeer(done, on, fresh) {
  const body = on ? '#ffd93d' : GREY;
  const bubbles = on ? `<circle class="note" cx="40" cy="70" r="6" fill="none" stroke="#a5d8ff" stroke-width="3"/>
    <circle class="note n2" cx="58" cy="50" r="9" fill="none" stroke="#a5d8ff" stroke-width="3"/>` : '';
  return `
    ${bubbles}
    <ellipse cx="104" cy="126" rx="70" ry="34" fill="${body}" ${S}/>
    ${P(0, done, fresh, body, ['<rect x="86" y="72" width="40" height="28" rx="8" %A/>'])}
    ${done <= 0 ? q(106, 93) : ''}
    ${P(1, done, fresh, '#b8c6dc', ['<path d="M112 74 V44 H132 V54 H122 V74 Z" %A/>'])}
    ${P(2, done, fresh, '#a5d8ff', ['<circle cx="80" cy="126" r="12" %A/>'])}
    ${P(3, done, fresh, '#a5d8ff', ['<circle cx="116" cy="126" r="12" %A/>'])}
    ${P(4, done, fresh, '#ff6b81', ['<path d="M34 126 L16 108 L16 144 Z" %A/>'])}
    ${P(5, done, fresh, on ? '#fff4c2' : '#e5ecf7', ['<circle cx="168" cy="120" r="8" %A/>'])}`;
}

// Weermachine: zon, wolk, regen, antenne, scherm, thermometer, molentje
function weer(done, on, fresh) {
  const body = on ? '#74c0fc' : GREY;
  return `
    <rect x="40" y="112" width="120" height="68" rx="12" fill="${body}" ${S}/>
    ${P(0, done, fresh, '#ffd93d', ['<circle cx="62" cy="50" r="20" %A/>'])}
    ${done <= 0 ? q(62, 57) : ''}
    ${P(1, done, fresh, '#e5ecf7', ['<path d="M100 64 Q100 40 122 44 Q132 26 150 40 Q172 38 168 64 Z" %A/>'])}
    ${P(2, done, fresh, '#4dabf7', ['<path d="M112 72 l-5 12 h6 Z" %A/>', '<path d="M134 72 l-5 12 h6 Z" %A/>', '<path d="M156 72 l-5 12 h6 Z" %A/>'])}
    ${P(3, done, fresh, '#ff6b81', ['<path d="M98 112 V92 h4 V112 Z" %A/>', '<circle cx="100" cy="88" r="6" %A/>'])}
    ${P(4, done, fresh, '#13294b', ['<rect x="54" y="124" width="62" height="38" rx="6" %A/>'],
        on ? '<text x="85" y="150" text-anchor="middle" font-size="20">☀️</text>' : '')}
    ${P(5, done, fresh, '#fff4c2', ['<rect x="130" y="120" width="14" height="50" rx="7" %A/>'],
        `<rect x="134" y="140" width="6" height="26" fill="#ff6b81"/>`)}
    ${P(6, done, fresh, '#5ad1c8', ['<rect x="25" y="84" width="6" height="28" rx="2" %A/>', '<path d="M28 84 L26 60 L42 74 Z" %A/>',
        '<path d="M28 84 L52 86 L38 98 Z" %A/>', '<path d="M28 84 L8 76 L12 94 Z" %A/>'])}`;
}

// Treinbaan: schoorsteen, raam, wielen, wagon, wagonwielen, lamp, haak
function trein(done, on, fresh) {
  const body = on ? '#ff6b81' : GREY;
  const smoke = on ? `<circle class="note" cx="50" cy="56" r="9" fill="#e5ecf7"/><circle class="note n2" cx="64" cy="40" r="12" fill="#e5ecf7"/>` : '';
  return `
    ${smoke}
    <path d="M8 178 H192" stroke="${INK}" stroke-width="4"/>
    <rect x="24" y="104" width="76" height="56" rx="8" fill="${body}" ${S}/>
    ${P(0, done, fresh, '#3c5e96', ['<rect x="40" y="76" width="18" height="30" rx="3" %A/>'])}
    ${done <= 0 ? q(49, 96) : ''}
    ${P(1, done, fresh, '#a5d8ff', ['<rect x="68" y="112" width="24" height="20" rx="4" %A/>'])}
    ${P(2, done, fresh, '#13294b', ['<circle cx="44" cy="164" r="11" %A/>', '<circle cx="80" cy="164" r="11" %A/>'])}
    ${P(3, done, fresh, '#ffd93d', ['<rect x="116" y="116" width="70" height="44" rx="6" %A/>'])}
    ${P(4, done, fresh, '#13294b', ['<circle cx="134" cy="164" r="10" %A/>', '<circle cx="168" cy="164" r="10" %A/>'])}
    ${P(5, done, fresh, on ? '#fff4c2' : '#e5ecf7', ['<circle cx="24" cy="128" r="7" %A/>'])}
    ${P(6, done, fresh, '#b8c6dc', ['<rect x="98" y="142" width="20" height="8" rx="3" %A/>'])}`;
}

// Tijdmachine: klok, zandloper, antenne, antenne, hendel, knop, knop, scherm
function tijd(done, on, fresh) {
  const body = on ? '#b197fc' : GREY;
  return `
    <rect x="40" y="62" width="120" height="118" rx="16" fill="${body}" ${S}/>
    ${P(0, done, fresh, '#fff4c2', ['<circle cx="100" cy="108" r="30" %A/>'],
        `<path d="M100 108 V88 M100 108 L114 116" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`)}
    ${done <= 0 ? q(100, 115) : ''}
    ${P(1, done, fresh, '#ffd93d', ['<path d="M88 22 H112 L100 42 L112 62 H88 L100 42 Z" %A/>'])}
    ${P(2, done, fresh, '#5ad1c8', ['<path d="M56 62 L44 30 L48 28 L60 62 Z" %A/>', '<circle cx="45" cy="27" r="7" %A/>'])}
    ${P(3, done, fresh, '#5ad1c8', ['<path d="M144 62 L156 30 L152 28 L140 62 Z" %A/>', '<circle cx="155" cy="27" r="7" %A/>'])}
    ${P(4, done, fresh, '#ff6b81', ['<path d="M158 120 L180 92 L184 96 L162 124 Z" %A/>', '<circle cx="182" cy="92" r="7" %A/>'])}
    ${P(5, done, fresh, '#ff9f43', ['<circle cx="62" cy="160" r="9" %A/>'])}
    ${P(6, done, fresh, '#5ad1c8', ['<circle cx="86" cy="160" r="9" %A/>'])}
    ${P(7, done, fresh, '#13294b', ['<rect x="106" y="150" width="42" height="20" rx="4" %A/>'],
        on ? '<text x="127" y="165" text-anchor="middle" font-size="12" fill="#5ad1c8" font-weight="700">2099</text>' : '')}`;
}

const ART = { licht, muziek, ijsjes, raket, robothond, onderzeeer, weer, trein, tijd };

// Machine tekenen. on: de machine doet het. fresh: nummer van het onderdeel
// dat er net in is gezet (dat valt op zijn plek).
export function machineSVG(mission, { on = false, fresh = -1, done = mission.done } = {}) {
  const draw = ART[mission.id];
  const inner = draw
    ? draw(done, on, fresh)
    : `<text x="100" y="125" text-anchor="middle" font-size="90" opacity="${on ? 1 : 0.45}">${mission.emoji}</text>`;
  return `<svg class="mission-art ${on ? 'on' : 'broken'}" viewBox="0 0 200 190" role="img"
               aria-label="${mission.name}${on ? '' : ', kapot'}">${inner}</svg>`;
}
