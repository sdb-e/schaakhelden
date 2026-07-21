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
};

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
