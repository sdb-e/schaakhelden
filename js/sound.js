// ===== Retro-geluidjes via WebAudio (geen audiobestanden nodig) =====
// Alle piepjes worden live gemaakt met oscillators, zoals op oude consoles.

const MUTE_KEY = 'schaakhelden-mute';
let ctx = null;
let master = null;
let muted = localStorage.getItem(MUTE_KEY) === '1';

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16; // bescheiden volume
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
// Browsers staan geluid pas toe na een aanraking — dan starten we de context.
document.addEventListener('pointerdown', ensure, { capture: true });

function tone({ freq = 440, dur = 0.08, type = 'square', vol = 1, slide = 0, delay = 0 }) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Klinker-formanten (mondholte-frequenties) voor a, e, i, o, u.
const VOWELS = [[850, 1600], [500, 2100], [350, 2700], [550, 900], [380, 950]];

export const sfx = {
  // Grappig kinder-gebrabbel: per "lettergreep" een klinkerklankje met een
  // vrolijke toonzwiep, zoals pratende figuurtjes in oude games.
  // Ward (4) brabbelt hoger en drukker dan Eleanor (7).
  blip(who, { rise = false } = {}) {
    if (muted || !ctx || ctx.state !== 'running') return;
    const t0 = ctx.currentTime;
    const child = who === 'ward';
    const f0 = (child ? 400 : 310) * (0.88 + Math.random() * 0.3);
    const dur = 0.07 + Math.random() * 0.05;

    // "stembandjes"
    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(f0, t0);
    // toonzwiepje: omhoog bij een vraag, anders willekeurig omhoog/omlaag
    const target = rise ? f0 * 1.6 : f0 * (0.8 + Math.random() * 0.55);
    src.frequency.exponentialRampToValueAtTime(target, t0 + dur);

    // volume-envelop (zachte aanzet, snel weg)
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(2.2, t0 + 0.018);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    env.connect(master);

    // "mondholte": twee bandfilters op een willekeurige klinker
    const [F1, F2] = VOWELS[(Math.random() * VOWELS.length) | 0];
    const scale = child ? 1.25 : 1.1; // kinderstemmen hebben hogere formanten
    for (const [freq, q, g] of [[F1, 5, 1], [F2, 9, 0.5]]) {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq * scale;
      f.Q.value = q;
      const fg = ctx.createGain();
      fg.gain.value = g;
      src.connect(f);
      f.connect(fg);
      fg.connect(env);
    }
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  },
  click() { tone({ freq: 700, dur: 0.03, type: 'square', vol: 0.35 }); },
  move() { tone({ freq: 185, dur: 0.07, type: 'triangle', vol: 0.9, slide: -60 }); },
  capture() {
    tone({ freq: 270, dur: 0.06, type: 'square', vol: 0.8 });
    tone({ freq: 150, dur: 0.09, type: 'square', vol: 0.8, delay: 0.06 });
  },
  correct() {
    tone({ freq: 523, dur: 0.09 });
    tone({ freq: 659, dur: 0.12, delay: 0.09 });
  },
  wrong() { tone({ freq: 200, dur: 0.25, type: 'sawtooth', vol: 0.5, slide: -90 }); },
  solved() { [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, dur: 0.12, delay: i * 0.11 })); },

  isMuted: () => muted,
  toggleMute() {
    muted = !muted;
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    return muted;
  },
};
