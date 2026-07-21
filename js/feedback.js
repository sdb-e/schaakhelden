// ===== Dialogen van Eleanor & Ward, uitgetypt in 16-bit stijl =====
// Elke regel: { who: 'eleanor'|'ward', text: '...' }
// Een "variant" is een rijtje regels; we kiezen steeds willekeurig een variant.

import { PORTRAITS } from './characters.js';
import { sfx } from './sound.js';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const E = (text) => ({ who: 'eleanor', text });
const W = (text) => ({ who: 'ward', text });

export const DIALOGUE = {
  menu: [
    [W('Eleanor, mag ik ook schaken?'), E('Tuurlijk Ward! Druk maar op Spelen!')],
    [W('Ik heb de stukken al klaargezet!'), E('Goed zo! Welk avontuur kiezen we?')],
    [E('Zullen we een puzzel doen?'), W('Jaaa! Ik ben al aan het denken...')],
    [W('Ik heb een pion in mijn zak gestopt.'), E('Ward! Die hebben we nodig, terugleggen!')],
    [W('Welk stuk is het sterkst?'), E('De dame! Die mag alle kanten op.')],
    [W('Mag het paard echt springen?'), E('Jep! Als enige over andere stukken heen!')],
    [E('Weet je hoe de toren loopt?'), W('Recht vooruit! Broem broem!'), E('Torens zeggen geen broem, gekkie.')],
    [W('Ik heb geoefend! Kijk maar!'), E('Laat maar zien dan, kleine kampioen.')],
    [W('Als ik win, krijg ik dan een koekje?'), E('We spelen voor sterren, niet voor koekjes!')],
    [E('Klaar voor een nieuw avontuur?'), W('Ik was al klaar toen jij het vroeg!')],
  ],

  intro: {
    capture: [
      [W('Psst... er staat een stuk in gevaar!'), E('Kun jij het pakken? Hap hap!')],
      [W('Ik zie iets lekkers staan...'), E('Sla dat stuk maar snel!')],
      [W('Oeps, ik heb iets laten slingeren.'), E('Dan pakken wij het af! Zoek maar!')],
      [E('Kijk goed: welk stuk kan je zomaar slaan?'), W('Gratis! Net als proefjes bij de bakker!')],
      [W('Ik geef nooit zomaar stukken weg hoor...'), E('Nu wel! Kijk maar goed rond.')],
    ],
    mate1: [
      [W('Kan de koning nog weg?'), E('Niet als jij de goede zet vindt! Mat in één!')],
      [E('Eén superzet en het is schaakmat!'), W('Jij kan dat! Ik heb het gezien!')],
      [W('Mijn koning heeft zich verstopt...'), E('Niet goed genoeg! Eén zet en hij is mat!')],
      [E('Zoek de zet waarna de koning nergens meer heen kan.'), W('Vastgeplakt! Hihi!')],
      [W('Schaakmat betekent: de koning is erbij!'), E('Precies! En jij kan dat in één zet!')],
    ],
    fork: [
      [W('Een vorkje? Gaan we eten?'), E('Nee gekkie, we prikken twee stukken tegelijk!')],
      [E('Zoek de zet die twee dingen tegelijk aanvalt!'), W('Prik prik!')],
      [W('Twee tegelijk? Dat is toch vals?'), E('Nee hoor, dat is juist heel slim!')],
      [E('Eén zet, twee stukken in gevaar. Zie jij hem?'), W('Net als twee snoepjes in één hand!')],
    ],
    defend: [
      [W('Oei oei, jouw stuk is in gevaar!'), E('Snel, we moeten het redden!')],
      [E('Pas op, hier dreigt iets...'), W('Red je stuk! Je kan het!')],
      [W('Help! Er is een stuk in nood!'), E('Rustig blijven en goed kijken.')],
      [E('Soms moet je verdedigen in plaats van aanvallen.'), W('Als een schildpad! In je schildje!')],
    ],
    mate2: [
      [W('Deze is moeilijk hoor...'), E('Twee zetten vooruit denken. Wij kunnen dat!')],
      [E('Puzzel voor kampioenen: mat in twee!'), W('Spannend!')],
      [W('Twee zetten? Dat zijn er heel veel!'), E('Eerst de ene, dan de andere. Stap voor stap!')],
      [E('Denk eerst: wat doet de tegenstander terug?'), W('Ik zou gewoon weglopen!')],
    ],
    promote: [
      [E('Als een pion de overkant haalt, wordt hij een DAME!'), W('Rennen pionnetje, rennen!')],
      [W('Waarom rent die pion zo hard?'), E('Aan de overkant mag hij een dame worden!')],
      [E('Kijk of jouw pion de race kan winnen!'), W('Klaar voor de start... af!')],
      [W('Kan de koning hem nog pakken?'), E('Niet als hij te ver weg staat. Tel maar mee!')],
    ],
    default: [[E('Vind de beste zet!')]],
  },

  opponentMoved: [
    [W('Ik doe deze zet... nu jij weer!')],
    [W('Hihi, kijk wat ik doe! Jouw beurt!')],
    [W('En... hop! Wat doe jij nu?')],
    [W('Tada! Dit is mijn plannetje!')],
    [W('Zag je dat? Nu mag jij!')],
    [W('Mijn beurt is klaar. Jouw beurt!')],
    [W('Kijk naar de gele pijl, die deed ik!')],
  ],

  correctKeepGoing: [
    [E('Goed zo! En nu nog eentje...')],
    [W('Yes! Je bent er bijna!')],
    [E('Knap hoor! Volgende zet...')],
    [W('Oooo die was goed! Nog een!')],
    [E('Precies goed! Denk verder...')],
    [W('Au au au, je bent te sterk voor mij!')],
  ],

  wrong: [
    [W('Oeps! Dat was m niet...'), E('Probeer nog eens, jij vindt m wel!')],
    [E('Bijna! Kijk nog eens goed rond.')],
    [W('Hmm, die werkt niet...'), E('Niet opgeven! Nog een keer!')],
    [W('Hihi, daar trap ik niet in!'), E('Probeer een andere zet, je kan het!')],
    [E('Foutjes maken mag hoor.'), W('Daar leer je van, zegt papa altijd!')],
    [W('Mijn stukken lachen je uit... grapje!'), E('Kom op, nog een keertje proberen!')],
  ],

  hintPiece: [
    [E('Psst... kijk eens goed naar dit stuk!')],
    [W('Ik verklap iets: dit stuk gaat iets doen!')],
    [E('Het gele stuk wil heel graag bewegen...')],
    [W('Ssst... ik zou naar het glimmende stuk kijken!')],
  ],

  hintTarget: [
    [E('Oke oke... het moet naar dit veld!'), W('Sssst! Niet doorvertellen!')],
    [E('Van hier... naar daar! Meer zeg ik niet.')],
    [W('Daar moet-ie heen! Ik heb het verklapt, hihi!')],
  ],

  solved: [
    [W('JAAA! Gelukt!'), E('Je krijgt een ster! Wat knap!')],
    [E('Hoera! Puzzel klaar!'), W('Ik wist dat je het kon!')],
    [W('Wauw wauw wauw!'), E('Weer een ster erbij!')],
    [W('Dat was mijn beste puzzel en je hebt hem!'), E('Op naar de volgende ster!')],
    [E('Superslim opgelost!'), W('Mag ik nu een high five? ✋')],
    [W('Jippie! Sterrenregen!'), E('Je wordt steeds beter, echt waar.')],
    [E('Die had ik zelf niet eens gezien!'), W('Echt waar? Wauw!')],
    [W('Kampioen! Kampioen!'), E('Sssst Ward... maar ja, kampioen!')],
  ],

  levelDone: [
    [E('Alle puzzels van dit avontuur klaar!'), W('Jij bent een echte schaakheld!')],
    [W('ALLES opgelost?! Dat is super veel!'), E('Tijd voor een nieuw avontuur!')],
    [E('Het hele avontuur is af. Wat knap!'), W('Feestje! Met taart! Toch?')],
  ],

  // Als de oplossing een pionnenrace inluidt: eerst dit, dan speelt het
  // spel de race vanzelf uit, en daarna raceDone.
  solvedRace: [
    [E('Goed zo! En kijk nu wat jouw pion gaat doen...')],
    [W('Yes! En nu... RENNEN pionnetje!')],
  ],
  raceDone: [
    [W('WOW! Hij is een DAME geworden!'), E('Niemand kon hem meer inhalen. Ster verdiend!')],
    [E('Zie je? De overkant gehaald: een dame!'), W('Die pion is nu de baas van het bord!')],
  ],
};

// ===== Eleanor legt uit waarom de puzzel werkt (💡 Waarom?-knop) =====
// Gebaseerd op de Lichess-thema's die bij elke puzzel horen.
const THEME_EXPLAIN = {
  hangingPiece: 'Er stond een stuk helemaal alleen, zonder beschermer. Dat mag je gratis pakken!',
  fork: 'Dit was een vorkje: één zet die twee stukken tegelijk aanvalt. Er kan er maar één ontsnappen!',
  pin: 'Een stuk zat vastgeplakt: als het beweegt, staat er iets belangrijkers achter in gevaar.',
  skewer: 'Een spiesje! Het grote stuk moest opzij, en daarachter stond nog iets lekkers.',
  mateIn1: 'De koning kon nergens meer heen en niemand kon helpen: schaakmat in één zet!',
  mateIn2: 'Twee zetten vooruit gedacht: eerst de val opzetten, dan klapt hij dicht. Mat!',
  backRankMate: 'De koning zat opgesloten achter zijn eigen pionnen. De achterste rij was de val!',
  smotheredMate: 'De koning werd ingesloten door zijn eigen stukken, en het paard maakte het af!',
  doubleCheck: 'Dubbel schaak: twee stukken vielen tegelijk aan. Wegrennen is dan de enige optie!',
  promotion: 'De pion haalde de overkant en werd een dame. Van klein naar de sterkste!',
  advancedPawn: 'Die pion was al zó ver: niemand kon hem nog inhalen op weg naar de overkant.',
  discoveredAttack: 'Een aftrekaanval: één stuk stapte opzij, en daarachter kwam een aanval tevoorschijn!',
  deflection: 'De bewaker werd weggelokt. Toen hij weg was, kon jij toeslaan!',
  attraction: 'De koning werd naar een gevaarlijk veld gelokt... en toen zat hij in de val.',
  capturingDefender: 'Eerst de beschermer uitschakelen, dan het stuk pakken dat hij bewaakte.',
  trappedPiece: 'Dat stuk kon geen kant meer op. Opgesloten! En toen kon jij het pakken.',
  exposedKing: 'De koning stond te bloot, zonder pionnen om zich te verstoppen. Daar profiteerde jij van!',
  sacrifice: 'Je gaf iets weg... maar kreeg er iets veel beters voor terug. Slim ruilen!',
  defensiveMove: 'Soms is verdedigen de beste zet: eerst je eigen stuk in veiligheid brengen.',
  endgame: 'In het eindspel doen kleine dingen er heel veel toe: elke pion telt!',
  zugzwang: 'De tegenstander MOEST een zet doen, maar elke zet maakte het erger. Gemeen hè?',
  quietMove: 'Geen slaan, geen schaak: een stille zet die stiekem alles klaarzet.',
  xRayAttack: 'Je stuk keek dwars door een ander stuk heen naar het doel erachter!',
  interference: 'Er kwam een stuk tussen twee helpers in staan, zodat ze elkaar niet meer konden redden.',
};

/** Bouw Eleanors uitleg voor deze puzzel (max 3 thema-uitlegjes). */
export function explainLines(puzzle) {
  const lines = [];
  for (const t of (puzzle.themes || '').split(' ')) {
    if (THEME_EXPLAIN[t]) lines.push(E(THEME_EXPLAIN[t]));
    if (lines.length >= 3) break;
  }
  if (lines.length === 0) {
    lines.push(E('Deze puzzel draaide om goed kijken: welke zet levert het meeste op?'));
  }
  lines.push(W('Ooooh! Nu snap ik het ook!'));
  return lines;
}

// ---- Dialoogbox met typmachine-effect ----
// Elke volgende zin komt pas na een tik op de dialoogbox (zoals in Stardew).
// Tikken tijdens het typen maakt de zin meteen af.
let els = null;           // { box, portrait, name, text }
let runToken = 0;         // om een lopende dialoog te kunnen afbreken
let skipTyping = false;   // tik tijdens typen -> zin meteen compleet
let clickResolver = null; // wachter op de volgende tik

export function initDialogue(elements) {
  els = elements;
  if (!elements.box.dataset.clickable) {
    elements.box.dataset.clickable = '1';
    elements.box.addEventListener('pointerdown', () => {
      if (clickResolver) {
        const r = clickResolver;
        clickResolver = null;
        r();
      } else {
        skipTyping = true;
      }
    });
  }
}

const NAMES = { eleanor: 'Eleanor', ward: 'Ward' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function typeLine(line, token) {
  els.box.classList.remove('more');
  els.portrait.src = PORTRAITS[line.who];
  els.portrait.classList.add('speaking'); // portret wiebelt tijdens het praten
  els.name.textContent = NAMES[line.who];
  els.box.dataset.who = line.who;
  els.text.textContent = '';
  skipTyping = false;
  const isQuestion = line.text.trim().endsWith('?');
  let i = 0, typed = 0;
  try {
    for (const ch of line.text) {
      if (token !== runToken) return;
      if (skipTyping) { els.text.textContent = line.text; return; }
      els.text.textContent += ch;
      typed++;
      // Brabbel-lettergreepje om de paar letters; bij een vraag gaat het
      // laatste "woordje" omhoog, net als echt vragen stellen.
      if (ch !== ' ' && i++ % 3 === 0) {
        sfx.blip(line.who, { rise: isQuestion && typed > line.text.length - 4 });
      }
      await sleep(ch === ' ' ? 14 : 30);
    }
  } finally {
    els.portrait.classList.remove('speaking');
  }
}

/**
 * Speel een rijtje dialoogregels af (breekt een eerdere dialoog af).
 * Belooft pas klaar te zijn als alle zinnen gelezen (doorgeklikt) zijn.
 */
export async function playDialogue(lines) {
  if (!els) return;
  const token = ++runToken;
  // Laat een eventuele oude wachter los zodat die netjes stopt.
  if (clickResolver) { const r = clickResolver; clickResolver = null; r(); }
  for (const [i, line] of lines.entries()) {
    if (token !== runToken) return;
    await typeLine(line, token);
    if (token !== runToken) return;
    if (i < lines.length - 1) {
      els.box.classList.add('more');
      await new Promise((r) => { clickResolver = r; });
      if (token !== runToken) return;
    }
  }
  els.box.classList.remove('more');
}

/** Kies een willekeurige variant en speel die af (geeft de belofte terug). */
export function playVariant(variants) {
  return playDialogue(pick(variants));
}
