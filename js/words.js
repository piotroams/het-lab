// De woordenbank van Het Lab. Alle woorden staan in dit ene bestand.
// Opgezet voor heel groep 3 (Veilig Leren Lezen, Kim-versie).
//
// Elk woord krijgt automatisch:
//   kern   – vanaf welke kern hij het kan lezen (uit de letters, zie KERN_UNITS)
//   sounds – de klankclusters erin (aa, ui, ...)
//   level  – hoe moeilijk: 1 = kort (vis, muis), 2 = 4 klanken (fiets, slak),
//            3 = 5+ klanken (plant, strik), 4 = samengesteld (zee+hond)
// Zo kunnen de tags nooit verkeerd zijn.
import { splitUnits, registerSyllables } from './clusters.js';

// In welke kern zit hij nu op school? De machines gebruiken alleen
// woorden tot en met deze kern. (Komt later in het oudergedeelte.)
export const CURRENT_KERN = 12; // eind groep 3 (besloten 19-12-2026)

// Welke letters en klanken in welke kern nieuw zijn.
// Bron start + kern 1–4 en 6: overzicht voor ouders (babyhelp.nl), kern 6
// klopt met wat school aangeeft. Kern 5 is afgeleid (de letters die nog over
// zijn). Kern 7 en verder is een SCHATTING; nog controleren met school.
export const KERN_UNITS = {
  1: ['i', 'k', 'm', 's',            // start
      'p', 'aa', 'r', 'e', 'v'],     // kern 1
  2: ['n', 't', 'ee', 'b', 'oo'],
  3: ['d', 'oe', 'z', 'ij', 'h'],
  4: ['w', 'o', 'a', 'u', 'j'],
  5: ['l', 'ie', 'eu', 'uu', 'ou'],  // afgeleid
  6: ['g', 'au', 'ui', 'f', 'ei'],
  7: ['ch', 'ng'],                   // schatting vanaf hier
  8: ['nk', 'sch'],
  9: ['uw', 'c', 'y'],
  10: ['eeuw', 'ieuw', 'aai', 'ooi', 'oei'],
  11: ['x', 'q'],
  // kern 12: geen nieuwe letters, langere woorden en zinnen.
};

// De woorden per groep. Schrijfwijze: woord + plaatje, of alleen het woord.
// Een + in het woord: samengesteld woord (zee+hond), dat telt als niveau 4.
// Een - in het woord: grens tussen lettergrepen (ko-nijn). Elk woord met meer
// klinkers moet zo gehakt zijn; checkWordBank controleert dat.
// Niveau 5: nieuwe klanken (ch, ng, nk, sch, eeuw, aai, ...) en verkleinwoorden.
// Niveau 6: woorden met meer lettergrepen (to-maat, kik-ker, o-li-fant).
// De groep (dier, eten, ...) gebruikt Woordflits voor 'wat hoort er niet bij?'.
const BANK = {
  dier: `
    vis🐟 kip🐔 aap🐒 koe🐄 kat🐱 hond🐶 muis🐭 geit🐐 bij🐝 mier🐜 rat🐀 uil🦉
    vos🦊 beer🐻 haan🐓 duif🕊️ eend🦆 tor🪲 mus🐦 os🐂
    wolf🐺 zwaan🦢 slak🐌 spin🕷️ vlieg🪰 hert🦌 paard🐴 worm🪱 draak🐉
    kreeft🦞 ham-ster🐹 krab🦀
    zee+hond🦭 ijs+beer🐻‍❄️ wal+vis🐋 eek+hoorn🐿️
    poes bok vlo
    slang🐍 haai🦈 leeuw🦁 schaap🐑 kraai🐦‍⬛
    ko-nijn🐰 ka-meel🐪 tij-ger🐯 o-li-fant🐘 kro-ko-dil🐊 pa-pe-gaai🦜 ze-bra🦓
    pan-da🐼 dol-fijn🐬 kui-ken🐥 kik-ker🐸 e-zel🫏 var-ken🐷 kan-ga-roe🦘
    fla-min-go🦩 vlin-der🦋 schild+pad🐢
    meeuw vo-gel`,
  eten: `
    kaas🧀 peer🍐 ei🥚 ijs🍦 soep🍲 koek🍪 ui🧅 noot🥜 sla🥬 thee🍵 sap🧃 vla🍮
    taart🎂 brood🍞 melk🥛 druif🍇 friet🍟 snoep🍬 kers🍒 vlees🥩
    worst🌭
    thee+pot🫖 melk+fles🍼
    jam room zout sui-ker
    to-maat🍅 ba-naan🍌 ap-pel🍎 bo-ter🧈 wor-tel🥕 cit-roen🍋 pop-corn🍿
    pan-nen-koek🥞 a-na-nas🍍 ki-wi🥝 me-loen🍈 pa-pri-ka🫑 kom-kom-mer🥒 aard+bei🍓`,
  lijf: `
    oor👂 neus👃 oog👁️ voet🦶 been🦵 duim👍 arm💪
    hand✋ tand🦷 mond👄
    buik teen kin heup haar lip nek rug
    tong👅`,
  kleren: `
    pet🧢 sok🧦 jas🧥 hoed👒 rok👗 das🧣 tas👜
    broek👖 bril👓 laars👢 kroon👑 want🧤 helm⛑️
    strik🎀
    rug+zak🎒
    jurk muts riem
    schoen👟 ring💍`,
  ding: `
    bed🛏️ deur🚪 raam🪟 bel🔔 doos📦 pen🖊️ zeep🧼 huis🏠 bal⚽ boek📖 mes🔪 pot🍯 bout🔩
    lamp💡 klok🕰️ stoel🪑 vork🍴 kaars🕯️ tent⛺ trom🥁 vlag🚩 brief✉️ draad🧵 kaart🗺️
    kwast🖌️ krant📰 zwaard🗡️
    zeep+bel🫧 muis+val🪤 bloem+pot🪴 deur+bel🛎️ was+mand🧺 ijs+blok🧊
    knop kast lijm doek hok kom vaas mand hek
    schaar✂️ plank🪵 boei🛟 school🏫
    bal-lon🎈 le-pel🥄 ha-mer🔨 kof-fer🧳 sleu-tel🔑 pi-a-no🎹 gi-taar🎸
    te-le-foon📱 ca-me-ra📷 pa-ra-plu☂️ ro-bot🤖
    kooi bank`,
  vervoer: `
    bus🚌 boot⛵ kar🛒 wiel🛞
    fiets🚲 au-to🚗 trein🚆 step🛴 tram🚋
    vlieg+tuig✈️ brand+weer🚒
    schip🚢 ra-ket🚀 mo-tor🏍️ trac-tor🚜 ta-xi🚕 he-li-kop-ter🚁`,
  natuur: `
    maan🌙 boom🌳 roos🌹 vuur🔥 zon☀️ zee🌊 bos🌲
    ster⭐ wolk☁️ blad🍃 bloem🌸 berg⛰️ tulp🌷
    plant🌱 struik🌿 strand🏖️
    kerst+boom🎄 kamp+vuur🏕️ vuur+werk🎆 voet+stap👣
    tak gras zand beuk
    nacht🌃 sneeuw❄️ schelp🐚 re-gen🌧️ on-weer⛈️ re-gen+boog🌈 ei-land🏝️
    lucht hooi`,
  feest: `
    feest🎉 spook👻
    kerst+man🎅 speel+tuin🛝
    sneeuw+pop⛄ kas-teel🏰 ko-ning🤴 prin-ses👸
    o-ma👵 o-pa👴 meis-je👧`,
  kleur: `rood geel groen blauw wit zwart bruin paars grijs`,
  getal: `twee drie vier vijf zes tien elf twaalf`,
  naam: `bliep tim bas saar jet wim loes fien teun mees jip`,
  // Kleine woorden en werkwoorden voor zinnen en de Turbo-lijst.
  woord: `
    ik is maar ver rem er en een nee ook in naar aan eet met
    de het hij zij kijk mijn zit moe daar zijn hoe doe
    wat nu ja op dat wij pak pakt zwemt zo warm dan
    niet leuk hier loop kou wil lab blij zie ziet zien sloot rolt wie koud piep vol
    goed gaan uit fijn mag nog weg heeft krijgt klein zegt thuis
    jij je ze we haar hun ons die dit mij hem
    bij van voor naast om door af mee toe al waar toen of dus heel wel weer net pas
    dag top
    ligt loopt rent vliegt slaapt kijkt leest maakt maak bouwt bouw vouwt vouw heb kan gaat ga
    doet doen roept speelt valt helpt zoekt vindt haalt geeft staat sta huilt fietst plakt
    knipt veegt wast bakt kookt roert giet zet legt trapt blaft piept kust poetst kamt
    wijst neemt past smelt brandt werkt rijdt stopt landt vaart hijst bijt pikt voert lust
    bel belt raakt hoort ruikt voelt
    boos nat groot lief vies raar mal snel hoog laag leeg dik dun kort zwaar heet zoet zuur
    stout sterk ziek
    staart dorst storm
    hut kok reus pop wip loep lees
    hel kaal kraan sap
    hoek bloed baan stal pijn lijn mis grap zoen trap stap kap rond band kant
    keer veer meer leer buis boer
    los tuin wei traag trekt tikt boe mam pap was
    geen luid stuk komt hard vast slaat boem kruipt drup laat gat lek pomp park neer
    lach lacht licht acht zacht echt recht bocht pech kracht toch dicht
    bang lang ding zingt zing jong eng gang hangt springt ging
    dank drinkt drink denk pink stinkt zinkt vonk inkt klinkt
    schep schrijft schat schuur schudt
    duwt ruw nieuw schreeuwt
    draait waait zaait saai taai maait
    mooi nooit gooit groeit bloeit roeit gloeit zei
    vriend broer zus juf klas eens
    lo-pen spe-len ma-ken ko-men e-ten sla-pen le-zen zwem-men fiet-sen schrij-ven
    te-ke-nen zin-gen sprin-gen dan-sen rij-den val-len kij-ken gin-gen heb-ben
    wil-len kun-nen moe-ten wa-ren za-ten be-gint ver-telt
    wa-ter bo-ven on-der ach-ter al-les sa-men mor-gen van-daag la-ter an-ders
    zon-nig vro-lijk bui-ten bin-nen ze-ven ne-gen och-tend a-vond
    va-der moe-der mees-ter ma-ma pa-pa vrien-den kin-de-ren ie-der-een ie-mand
    waar-om om-dat wan-neer eer-ste ge-luk
    huis-je boom-pje kat-je vis-je boek-je beer-tje bal-le-tje
    als wees nest eerst slurf moet jaar oud wordt niets schrikt help
    blij-ven ha-ven te-rug daar-na te-kent die-ren hal-lo la-chen laat-ste ijs-je
    ja-rig aard-bei-en o-ver za-ter-dag re-gent lamp-je draad-je`,
};


// In welke kern elke letter/klank nieuw is: { i: 1, ..., ui: 6 }.
function unitKernMap() {
  const map = {};
  for (const [k, units] of Object.entries(KERN_UNITS)) {
    for (const u of units) map[u] = Number(k);
  }
  return map;
}
const UNIT_KERN = unitKernMap();
const VOWELS = /^(a|e|i|o|u|y|uw|aa|ee|oo|uu|ie|oe|eu|ui|au|ou|ei|ij|eeuw|ieuw|aai|ooi|oei)$/;
export const isVowelUnit = u => VOWELS.test(u);

function makeWord(raw, group) {
  const m = raw.match(/^([a-zë+-]+)(.*)$/);
  const parts = m[1].split('+').map(p => p.replace(/-/g, ''));
  const word = parts.join('');
  const syllables = m[1].split(/[+-]/);
  registerSyllables(word, syllables);
  const units = splitUnits(word);
  const kern = Math.max(...units.map(u => UNIT_KERN[u] ?? 99));
  const compound = parts.length > 1;
  const small = !compound && syllables.length === 2 && /(je|tje|pje)$/.test(word); // verkleinwoord
  let level = compound ? 4 : units.length <= 3 ? 1 : units.length === 4 ? 2 : 3;
  if (syllables.length > parts.length) level = small ? 5 : 6; // meer lettergrepen
  if (kern >= 7) level = Math.max(level, 5);                    // nieuwe klanken
  return {
    syllables,
    partSyllables: m[1].split('+').map(x => x.split('-').length), // per deel: hoeveel lettergrepen
    word,
    emoji: m[2] || null,
    group: ['woord', 'naam'].includes(group) ? null : group,
    name: group === 'naam',
    kern,
    sounds: units.filter(u => u.length > 1),
    level,
    compound,
    parts,
  };
}

export const WORDS = [];
const seen = new Set();
for (const [group, text] of Object.entries(BANK)) {
  for (const raw of text.trim().split(/\s+/)) {
    const w = makeWord(raw, group);
    if (seen.has(w.word)) continue; // dubbel? de eerste (met groep) telt
    seen.add(w.word);
    WORDS.push(w);
  }
}
const BY_WORD = new Map(WORDS.map(w => [w.word, w]));
export const wordInfo = word => BY_WORD.get(word.toLowerCase());

// Turbo-lijst: vaste lijsten, zodat records eerlijk te vergelijken zijn.
// level = vanaf welk machine-niveau de lijst verschijnt.
// Een item met een spatie is een zinnetje (in de zinnen-lijst).
export const TURBO_LISTS = [
  { id: 'lijst1', name: 'Lijst 1', level: 1,
    words: ['ik', 'is', 'vis', 'maar', 'rem', 'en', 'een', 'ook', 'roos', 'maan'] },
  { id: 'lijst2', name: 'Lijst 2', level: 1,
    words: ['de', 'hij', 'zij', 'kijk', 'mijn', 'wat', 'nu', 'op', 'kat', 'hond'] },
  { id: 'lijst3', name: 'Lijst 3', level: 1,
    words: ['niet', 'leuk', 'hier', 'kou', 'goed', 'uit', 'fijn', 'muis', 'geit', 'deur'] },
  { id: 'lijst4', name: 'Lijst 4', level: 1,
    words: ['ik', 'een', 'de', 'ja', 'niet', 'goed', 'boom', 'jas', 'neus', 'ei'] },
  // niveau 2: vier klanken, twee medeklinkers naast elkaar
  { id: 'lijst5', name: 'Lijst 5', level: 2,
    words: ['fiets', 'slak', 'bloem', 'trein', 'kaars', 'brood', 'wolk', 'tand', 'zwaan', 'klok', 'friet', 'stoel'] },
  { id: 'lijst6', name: 'Lijst 6', level: 2,
    words: ['hand', 'melk', 'broek', 'druif', 'paard', 'spin', 'tent', 'ster', 'bril', 'vlag', 'trom', 'blad'] },
  { id: 'lijst7', name: 'Lijst 7', level: 2,
    words: ['loopt', 'zoekt', 'pakt', 'helpt', 'rent', 'staat', 'geeft', 'leest', 'wolf', 'berg', 'snoep', 'kroon'] },
  // niveau 3: vijf of meer klanken
  { id: 'lijst8', name: 'Lijst 8', level: 3,
    words: ['plant', 'strik', 'krant', 'worst', 'kwast', 'strand', 'zwaard', 'kreeft', 'struik', 'staart', 'storm', 'dorst', 'zwart', 'twaalf', 'sterk'] },
  { id: 'lijst9', name: 'Lijst 9', level: 3,
    words: ['vliegt', 'slaapt', 'speelt', 'bouwt', 'fietst', 'brandt', 'poetst', 'knipt', 'plakt', 'blaft', 'trapt', 'werkt', 'kijkt', 'maakt', 'roept'] },
  { id: 'lijst10', name: 'Lijst 10', level: 3,
    words: ['plant', 'kwast', 'staat', 'groen', 'blauw', 'trein', 'zwaan', 'struik', 'vliegt', 'grijs', 'paars', 'bloem', 'krant', 'sterk', 'stoel'] },
  // niveau 4: samengestelde woorden, en een lijst met zinnetjes
  { id: 'lijst11', name: 'Lijst 11', level: 4,
    words: ['zeehond', 'ijsbeer', 'walvis', 'vliegtuig', 'kerstboom', 'zeepbel', 'rugzak', 'muisval', 'bloempot', 'deurbel', 'wasmand', 'ijsblok', 'kampvuur', 'theepot', 'speeltuin'] },
  { id: 'lijst12', name: 'Lijst 12', level: 4,
    words: ['brandweer', 'vuurwerk', 'kerstman', 'voetstap', 'melkfles', 'eekhoorn', 'hamster', 'zeehond', 'strand', 'kreeft', 'vliegtuig', 'struik', 'deurbel', 'twaalf', 'speeltuin'] },
  { id: 'zinnen1', name: 'Zinnen', level: 4,
    words: ['de kat zit op het bed.', 'wim eet een koek.', 'het vuur is heet.', 'de zeehond zwemt in de zee.', 'saar bouwt een hut.', 'bliep wil een ijs.'] },
  // niveau 5: nieuwe klanken (sch, ng, nk, aai, eeuw, ...) en verkleinwoorden
  { id: 'lijst13', name: 'Lijst 13', level: 5,
    words: ['schip', 'schoen', 'school', 'schaap', 'schaar', 'schelp', 'ring', 'slang', 'tong', 'bang', 'lang', 'ding', 'plank', 'drinkt', 'pink'] },
  { id: 'lijst14', name: 'Lijst 14', level: 5,
    words: ['haai', 'kraai', 'draait', 'waait', 'mooi', 'nooit', 'gooit', 'groeit', 'bloeit', 'leeuw', 'sneeuw', 'nieuw', 'meeuw', 'lacht', 'nacht'] },
  { id: 'lijst15', name: 'Lijst 15', level: 5,
    words: ['licht', 'acht', 'zacht', 'echt', 'bocht', 'kracht', 'springt', 'zingt', 'klinkt', 'stinkt', 'huisje', 'boompje', 'katje', 'visje', 'meisje'] },
  { id: 'zinnen2', name: 'Zinnen 2', level: 5,
    words: ['het schip vaart op zee.', 'de haai zwemt in de zee.', 'jet gaat naar school.', 'er ligt sneeuw in de tuin.', 'de slang is lang.', 'de leeuw is de koning van het bos.'] },
  // niveau 6: woorden met meer lettergrepen
  { id: 'lijst16', name: 'Lijst 16', level: 6,
    words: ['tomaat', 'konijn', 'banaan', 'appel', 'boter', 'wortel', 'kikker', 'ezel', 'varken', 'tijger', 'zebra', 'panda', 'dolfijn', 'kuiken', 'vlinder'] },
  { id: 'lijst17', name: 'Lijst 17', level: 6,
    words: ['lopen', 'spelen', 'maken', 'komen', 'eten', 'slapen', 'lezen', 'zwemmen', 'fietsen', 'schrijven', 'tekenen', 'zingen', 'springen', 'dansen', 'vallen'] },
  { id: 'lijst18', name: 'Lijst 18', level: 6,
    words: ['olifant', 'krokodil', 'papegaai', 'pannenkoek', 'ananas', 'komkommer', 'telefoon', 'paraplu', 'helikopter', 'kinderen', 'iedereen', 'kangaroe', 'piano', 'camera', 'flamingo'] },
  { id: 'zinnen3', name: 'Zinnen 3', level: 6,
    words: ['de kikker springt in het water.', 'opa en oma komen vandaag.', 'wij gaan samen naar buiten.', 'de olifant is groot en grijs.', 'mama bakt een pannenkoek.', 'het konijn eet een wortel.'] },
];

export function availableTurboLists(level = 1, kern = CURRENT_KERN) {
  return TURBO_LISTS.filter(l => l.level <= level && l.words.every(x => itemKern(x) <= kern));
}

function itemKern(text) {
  return Math.max(...text.split(/[^a-zë]+/).filter(Boolean).map(t => wordInfo(t)?.kern ?? 99));
}

// Woorden die hij nu mag krijgen. Standaard alleen woorden met een plaatje.
// maxLevel: alleen woorden tot dit niveau.
export function availableWords(kern = CURRENT_KERN, { needsPicture = true, maxLevel = 6 } = {}) {
  return WORDS.filter(w => w.kern <= kern && (!needsPicture || w.emoji) && w.level <= maxLevel && !w.name);
}

// Alle letters en klanken die hij kent tot en met een kern.
export function knownUnits(kern = CURRENT_KERN) {
  return Object.entries(UNIT_KERN).filter(([, k]) => k <= kern).map(([u]) => u);
}

// Controle voor de ontwikkelaar: draai in de browserconsole of met node:
// (await import('./js/words.js')).checkWordBank()
export function checkWordBank() {
  const problems = [];
  const emojis = new Map();
  for (const w of WORDS) {
    if (w.emoji) {
      if (emojis.has(w.emoji)) problems.push(`${w.word}: zelfde plaatje als ${emojis.get(w.emoji)}`);
      emojis.set(w.emoji, w.word);
    }
    const vowels = splitUnits(w.word).filter(isVowelUnit).length;
    if (vowels !== w.syllables.length) problems.push(`${w.word}: ${vowels} klinkers maar ${w.syllables.length} lettergrepen (${w.syllables.join('-')})`);
    if (w.kern > 12) problems.push(`${w.word}: onbekende letters`);
  }
  for (const list of TURBO_LISTS) {
    for (const item of list.words) {
      for (const t of item.split(/[^a-zë]+/).filter(Boolean)) {
        if (!wordInfo(t)) problems.push(`${list.id}: '${t}' staat niet in de woordenbank`);
      }
    }
  }
  return problems.length ? problems : `Woordenbank klopt (${WORDS.length} woorden, ${emojis.size} met plaatje).`;
}
