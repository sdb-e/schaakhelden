// ===== Hoofdprogramma: schermen, voortgang en het aan elkaar knopen =====
import { Board } from './board.js';
import { PuzzleEngine } from './puzzle-engine.js';
import { LEVELS } from './puzzles.js';
import { DIALOGUE, initDialogue, playVariant, playDialogue, explainLines } from './feedback.js';
import { SPRITES } from './characters.js';
import { sfx } from './sound.js';

// ---- Thema en titel per level (los van de gegenereerde puzzeldata) ----
const LEVEL_SKIN = {
  'slaan':       { title: 'Snoepjes snaaien', icon: '\u{1F36C}', theme: 'snoep' },
  'mat1':        { title: 'Mat in het park',  icon: '\u{1F333}', theme: 'park' },
  'vork':        { title: 'Vorkjes prikken',  icon: '\u{1F374}', theme: 'park' },
  'pionnenrace': { title: 'Pionnenrace',      icon: '\u{1F3C1}', theme: 'snoep' },
  'mat1-plus':   { title: 'Eenhoorn-mat',     icon: '\u{1F984}', theme: 'unicorn' },
  'redden':      { title: 'Red de stukken',   icon: '\u{1F6DF}', theme: 'unicorn' },
  'mat2':        { title: 'Spookhuis-mat',    icon: '\u{1F47B}', theme: 'spookhuis' },
};
const skin = (level) => LEVEL_SKIN[level.id] || { title: level.title, icon: level.emoji, theme: 'park' };

// De opdracht, groot en duidelijk boven het bord — zodat een kind altijd
// weet wat de bedoeling is.
const TASKS = {
  capture: 'Pak een stuk af!',
  mate1: 'Zet schaakmat in 1 zet!',
  fork: 'Val 2 stukken tegelijk aan!',
  defend: 'Red je stuk!',
  mate2: 'Zet schaakmat in 2 zetten!',
  promote: 'Ren met je pion naar de overkant!',
  default: 'Vind de beste zet!',
};

// Het schaakmat-pad: drie avonturen die je één voor één vrijspeelt.
const UNLOCKS = {
  'mat1-plus': { level: 'mat1', stars: 200, label: 'Mat in het park' },
  'mat2': { level: 'mat1-plus', stars: 200, label: 'Eenhoorn-mat' },
};

// Indeling van het keuzescherm: losse avonturen + het mat-pad.
const SECTIONS = [
  { title: 'Puzzel-avonturen', ids: ['slaan', 'vork', 'pionnenrace', 'redden'] },
  { title: 'Het schaakmat-pad', ids: ['mat1', 'mat1-plus', 'mat2'], steps: true },
];
function lockInfo(level) {
  const u = UNLOCKS[level.id];
  if (!u) return null;
  const have = solvedSet(u.level).size;
  return have >= u.stars ? null : { ...u, have };
}

// ---- Voortgang (sterren) in localStorage ----
const STORE_KEY = 'schaakhelden-progress';
const progress = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
const solvedSet = (levelId) => new Set(progress[levelId] || []);
function markSolved(levelId, idx) {
  const s = solvedSet(levelId);
  s.add(idx);
  progress[levelId] = [...s];
  localStorage.setItem(STORE_KEY, JSON.stringify(progress));
}
const totalStars = () => Object.values(progress).reduce((n, a) => n + a.length, 0);

// ---- Schermen ----
const screens = {
  menu: document.getElementById('screen-menu'),
  levels: document.getElementById('screen-levels'),
  puzzle: document.getElementById('screen-puzzle'),
};
const menuDialogueEls = {
  box: document.querySelector('.menu-dialogue'),
  portrait: document.getElementById('menu-portrait'),
  name: document.getElementById('menu-name'),
  text: document.getElementById('menu-text'),
};
const puzzleDialogueEls = {
  box: document.querySelector('#screen-puzzle .dialogue-box'),
  portrait: document.getElementById('dlg-portrait'),
  name: document.getElementById('dlg-name'),
  text: document.getElementById('dlg-text'),
};

function show(name) {
  for (const [k, el] of Object.entries(screens)) el.classList.toggle('active', k === name);
  if (name === 'levels') renderLevelGrid();
  if (name === 'menu') {
    initDialogue(menuDialogueEls);
    playVariant(DIALOGUE.menu);
  }
  if (name === 'puzzle') initDialogue(puzzleDialogueEls);
}

document.getElementById('btn-play').addEventListener('click', () => show('levels'));
document.getElementById('btn-back-menu').addEventListener('click', () => show('menu'));
document.getElementById('btn-back-levels').addEventListener('click', () => show('levels'));

// ---- Sprite-toneeltje naast het bord ----
// setStage(['a.png', 'b.png'], 'celebrate') toont 1 of 2 figuren.
// Een figuur mag ook een RIJTJE frames zijn: ['frame1.png', 'frame2.png'].
// Die wisselen dan vanzelf af (echte sprite-animatie). Nieuwe animaties
// maken = gewoon meer frames knippen en hier als array doorgeven.
const stageEl = document.getElementById('sprite-stage');
const FRAME_MS = 320;
let stageTimers = [];
function setStage(entries, mood = '', flip = false) {
  stageTimers.forEach(clearInterval);
  stageTimers = [];
  stageEl.innerHTML = '';
  entries.forEach((entry, i) => {
    const frames = Array.isArray(entry) ? entry : [entry];
    const img = document.createElement('img');
    img.className = `sprite stage-sprite ${frames[0].includes('ward') ? 'small' : ''} ${mood} ${flip ? 'flip' : ''}`;
    img.style.animationDelay = `${i * 0.12}s`;
    img.src = frames[0];
    img.alt = '';
    img.draggable = false;
    if (frames.length > 1) {
      let f = 0;
      stageTimers.push(setInterval(() => { f = (f + 1) % frames.length; img.src = frames[f]; }, FRAME_MS));
    }
    stageEl.appendChild(img);
  });
}

// ---- Levelkeuze ----
function makeLevelCard(level, stepNr) {
  const s = skin(level);
  const solved = solvedSet(level.id).size;
  const card = document.createElement('button');
  const lock = lockInfo(level);
  card.className = `level-card theme-${s.theme}${lock ? ' locked' : ''}`;
  const badge = stepNr ? `<div class="step-badge">Stap ${stepNr}</div>` : '';
  if (lock) {
    card.innerHTML = `${badge}
      <div class="level-emoji">🔒</div>
      <div class="level-name">${s.title}</div>
      <div class="level-lock">Haal ${lock.stars} ⭐ in ${lock.label}<br>(je hebt er ${lock.have})</div>`;
  } else {
    card.innerHTML = `${badge}
      <div class="level-emoji">${s.icon}</div>
      <div class="level-name">${s.title}</div>
      <div class="level-stars">⭐ ${solved} / ${level.puzzles.length}</div>`;
    card.addEventListener('click', () => startLevel(level));
  }
  return card;
}

function renderLevelGrid() {
  document.getElementById('total-stars').textContent = `⭐ ${totalStars()}`;
  const grid = document.getElementById('level-grid');
  grid.innerHTML = '';
  const byId = new Map(LEVELS.map((l) => [l.id, l]));
  for (const section of SECTIONS) {
    const h = document.createElement('h3');
    h.className = 'level-section-title';
    h.textContent = section.title;
    grid.appendChild(h);
    const cards = document.createElement('div');
    cards.className = 'level-cards';
    section.ids.forEach((id, i) => {
      const level = byId.get(id);
      if (level) cards.appendChild(makeLevelCard(level, section.steps ? i + 1 : 0));
    });
    grid.appendChild(cards);
  }
  // Levels die niet in een sectie staan (bijv. na uitbreiden) komen onderaan.
  const known = new Set(SECTIONS.flatMap((s) => s.ids));
  const rest = LEVELS.filter((l) => !known.has(l.id));
  if (rest.length) {
    const cards = document.createElement('div');
    cards.className = 'level-cards';
    rest.forEach((l) => cards.appendChild(makeLevelCard(l, 0)));
    grid.appendChild(cards);
  }
}

// ---- Puzzel spelen ----
const board = new Board(document.getElementById('board'), (from, to) => engine.tryMove(from, to));

let currentLevel = null;
let currentIdx = 0;

const engine = new PuzzleEngine(board, {
  onIntro: () => {
    setStage([SPRITES.chess]);
    const kind = currentLevel.intro;
    // De engine wacht tot de hele intro is doorgeklikt.
    return playVariant(DIALOGUE.intro[kind] || DIALOGUE.intro.default);
  },
  onOpponentMoved: (isFirst) => { if (isFirst) playVariant(DIALOGUE.opponentMoved); },
  onCorrect: () => {
    sfx.correct();
    setStage([SPRITES.chess]);
    playVariant(DIALOGUE.correctKeepGoing);
  },
  onWrong: () => {
    sfx.wrong();
    setStage([SPRITES.surprisedEleanor], 'wiggle');
    playVariant(DIALOGUE.wrong);
  },
  onSolved: ({ willRace } = {}) => {
    markSolved(currentLevel.id, currentIdx);
    sfx.solved();
    confetti();
    setStage([SPRITES.jumpUp], 'celebrate');
    const allDone = solvedSet(currentLevel.id).size === currentLevel.puzzles.length;
    if (willRace) playVariant(DIALOGUE.solvedRace);
    else playVariant(allDone ? DIALOGUE.levelDone : DIALOGUE.solved);
    renderProgressDots();
    document.getElementById('btn-next').hidden = false;
    document.getElementById('btn-explain').hidden = false;
  },
  onRaceFinished: () => {
    sfx.solved();
    confetti();
    playVariant(DIALOGUE.raceDone);
  },
});

function startLevel(level) {
  currentLevel = level;
  const s = solvedSet(level.id);
  currentIdx = level.puzzles.findIndex((_, i) => !s.has(i));
  if (currentIdx === -1) currentIdx = 0;
  // Thema van dit level op het puzzelscherm zetten.
  screens.puzzle.className = `screen active theme-${skin(level).theme}`;
  show('puzzle');
  loadPuzzle();
}

function loadPuzzle() {
  document.getElementById('puzzle-title').textContent = skin(currentLevel).title;
  document.getElementById('task-text').textContent = TASKS[currentLevel.intro] || TASKS.default;
  document.getElementById('btn-next').hidden = true;
  document.getElementById('btn-explain').hidden = true;
  renderProgressDots();
  engine.load(currentLevel.puzzles[currentIdx]);
}

function renderProgressDots() {
  const el = document.getElementById('puzzle-progress');
  const s = solvedSet(currentLevel.id);
  const puzzle = currentLevel.puzzles[currentIdx];
  el.innerHTML =
    `<span class="progress-count">⭐ ${s.size} / ${currentLevel.puzzles.length}</span>` +
    `<span class="progress-nr">puzzel ${currentIdx + 1}${puzzle.id ? ` · ${puzzle.id}` : ''}</span>`;
}

document.getElementById('btn-next').addEventListener('click', () => {
  currentIdx = (currentIdx + 1) % currentLevel.puzzles.length;
  loadPuzzle();
});

// 💡 Waarom?-knop: Eleanor legt uit hoe de puzzel in elkaar zat.
document.getElementById('btn-explain').addEventListener('click', () => {
  setStage([SPRITES.pointing]);
  playDialogue(explainLines(currentLevel.puzzles[currentIdx]));
});

document.getElementById('btn-hint').addEventListener('click', () => {
  const kind = engine.giveHint();
  if (!kind) return;
  setStage([SPRITES.pointing]);
  playVariant(kind === 'piece' ? DIALOGUE.hintPiece : DIALOGUE.hintTarget);
});

// ---- Confetti bij een goed antwoord ----
function confetti() {
  const layer = document.getElementById('confetti-layer');
  const colors = ['#f57ea8', '#5aa9e6', '#ffd166', '#8ac926', '#b388eb'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = `${Math.random() * 100}vw`;
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = `${Math.random() * 0.4}s`;
    c.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
    layer.appendChild(c);
    setTimeout(() => c.remove(), 2600);
  }
}

// ---- Geluid: klikje op elke knop + aan/uit-knop ----
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.pixel-button, .level-card:not(.locked)')) sfx.click();
});
const muteBtn = document.getElementById('btn-mute');
function renderMute() { muteBtn.textContent = sfx.isMuted() ? '🔇' : '🔊'; }
muteBtn.addEventListener('click', () => { sfx.toggleMute(); renderMute(); });
renderMute();

// Start!
show('menu');
