// Bliep, de robot-hulp. Eigen ontwerp, getekend als SVG.
// mood: 'blij' | 'denkt' | 'juicht'
// charge: 0..1, hoe vol de energiebalk op zijn buik is.

const INK = '#0b1b33';

function mouth(mood) {
  if (mood === 'juicht') {
    return `<path d="M80 98 Q100 126 120 98 Z" fill="${INK}"/>
            <path d="M90 108 Q100 116 110 108" fill="#ff6b81"/>`;
  }
  if (mood === 'slaapt') {
    return `<path d="M94 106 Q100 110 106 106" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (mood === 'denkt') {
    // Klein, nieuwsgierig mondje (niet verdrietig).
    return `<circle cx="104" cy="106" r="5" fill="${INK}"/>`;
  }
  return `<path d="M80 100 Q100 118 120 100" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
}

function eyes(mood) {
  if (mood === 'slaapt') {
    return `<path d="M66 80 Q80 90 94 80" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <path d="M106 80 Q120 90 134 80" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <text class="zzz" x="150" y="40" font-size="22" font-weight="700" fill="#cfe8ff">z</text>
            <text class="zzz z2" x="166" y="22" font-size="16" font-weight="700" fill="#cfe8ff">z</text>`;
  }
  return `<circle cx="80" cy="78" r="17" fill="#fff"/>
          <circle cx="120" cy="78" r="17" fill="#fff"/>
          ${pupils(mood)}`;
}

function pupils(mood) {
  // Bij 'denkt' kijkt hij omhoog.
  const dy = mood === 'denkt' ? -6 : 2;
  return `<circle cx="${82}" cy="${78 + dy}" r="8" fill="${INK}"/>
          <circle cx="${122}" cy="${78 + dy}" r="8" fill="${INK}"/>`;
}

function arms(mood) {
  if (mood === 'juicht') {
    return `<path d="M58 150 L30 116" stroke="#cfe8ff" stroke-width="9" stroke-linecap="round"/>
            <circle cx="28" cy="112" r="10" fill="#ff9f43"/>
            <path d="M142 150 L170 116" stroke="#cfe8ff" stroke-width="9" stroke-linecap="round"/>
            <circle cx="172" cy="112" r="10" fill="#ff9f43"/>`;
  }
  return `<path d="M58 150 L36 176" stroke="#cfe8ff" stroke-width="9" stroke-linecap="round"/>
          <circle cx="34" cy="180" r="10" fill="#ff9f43"/>
          <path d="M142 150 L164 176" stroke="#cfe8ff" stroke-width="9" stroke-linecap="round"/>
          <circle cx="166" cy="180" r="10" fill="#ff9f43"/>`;
}

export function bliepSVG({ mood = 'blij', charge = 0.3, small = false } = {}) {
  const c = Math.max(0, Math.min(1, charge));
  const barW = 52 * c;
  return `
  <svg class="bliep${small ? ' small' : ''}" viewBox="0 0 200 225" role="img" aria-label="Robot Bliep">
    <line x1="100" y1="38" x2="100" y2="16" stroke="#cfe8ff" stroke-width="5" stroke-linecap="round"/>
    <circle class="antenna-bulb" cx="100" cy="12" r="10" fill="#ffd93d"/>
    <rect x="28" y="62" width="16" height="36" rx="6" fill="#ff9f43"/>
    <rect x="156" y="62" width="16" height="36" rx="6" fill="#ff9f43"/>
    <rect x="40" y="36" width="120" height="98" rx="30" fill="#5ad1c8" stroke="${INK}" stroke-width="5"/>
    ${eyes(mood)}
    <circle cx="60" cy="104" r="7" fill="#ff8fab" opacity="0.8"/>
    <circle cx="140" cy="104" r="7" fill="#ff8fab" opacity="0.8"/>
    ${mouth(mood)}
    ${arms(mood)}
    <rect x="56" y="140" width="88" height="70" rx="18" fill="#ff9f43" stroke="${INK}" stroke-width="5"/>
    <rect x="70" y="156" width="60" height="24" rx="6" fill="${INK}"/>
    <rect x="74" y="160" width="${barW.toFixed(1)}" height="16" rx="4" fill="#ffd93d"/>
    <path d="M104 186 L94 200 H101 L97 210 L109 195 H102 L106 186 Z" fill="${INK}"/>
  </svg>`;
}

// Zet Bliep in een element en speel eventueel een animatie af.
export function showBliep(el, opts, anim) {
  el.innerHTML = bliepSVG(opts);
  if (anim) {
    const svg = el.querySelector('svg');
    svg.classList.add({ jump: 'bliep-jump', dance: 'bliep-dance', spin: 'bliep-spin' }[anim] || 'bliep-wiggle');
  }
}
