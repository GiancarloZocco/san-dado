// Musica ed effetti, tutti generati al momento: onde quadre, triangoli e rumore, come le vecchie console.
import { BRANI_C } from './campanile.js';
import { BRANI_I } from './inferno.js';
import { BRANI_P } from './paradiso.js';
import { BRANI_R } from './riapertura.js';
import { BRANI_K, suoniK } from './coppia_vista.js';
import { BRANI_S, suoniS } from './sarta_vista.js';
import { suoniB, suoniM } from './meteo_vista.js';
import { suoniO } from './scopi.js';
import { BRANI_L, suoniL } from './lampionaio_vista.js';
import { suoniC } from './maestria_vista.js';
import { BRANI_Q, suoniQ } from './custode_vista.js';
let cx = null, usc, busM, busE, busL, eco, rum, imp = { musica: 3, suoni: 3 }, vuole = null, brano = null, passo = 0, prossimo = 0, orologio = 0, lotta = false, impulsi = {};
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const hz = m => 440 * 2 ** ((m - 69) / 12);

export function prepara(c) { // anche per le prove, con un contesto finto
  cx = c; const comp = cx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.release.value = 0.18;
  usc = cx.createGain(); usc.gain.value = 0.85; usc.connect(comp); comp.connect(cx.destination);
  busM = cx.createGain(); busE = cx.createGain(); busL = cx.createGain(); busL.gain.value = 0; busL.connect(busM); busM.connect(usc); busE.connect(usc);
  const n = cx.sampleRate; rum = cx.createBuffer(1, n * 2, n); const d = rum.getChannelData(0); let s = 1234567; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
  const ir = cx.createBuffer(2, n * 1.6, n); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let lp = 0; for (let i = 0; i < q.length; i++) { s = (s * 16807) % 2147483647; const r = s / 1073741823.5 - 1, f = i / q.length; lp += (r - lp) * (0.55 - 0.45 * f); q[i] = lp * (1 - f) ** 2.6; } }
  eco = cx.createConvolver(); eco.buffer = ir; const ge = cx.createGain(); ge.gain.value = 0.55; eco.connect(ge); ge.connect(usc);
  for (const w of [0.125, 0.25, 0.5]) { const N = 28, re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) { re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * w) * (1 - k / N * 0.55); } impulsi[w] = cx.createPeriodicWave(re, im, { disableNormalization: false }); }
  livelli();
}
const VOL = [0, 0.22, 0.55, 1, 1.45, 2]; // da 0 (muto) a 5
function livelli() { if (!cx) return; const t = cx.currentTime; busM.gain.setTargetAtTime(0.58 * VOL[imp.musica], t, 0.05); busE.gain.setTargetAtTime(1.9 * VOL[imp.suoni], t, 0.03); }
function sveglia() {
  if (!cx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { prepara(new C({ latencyHint: 'interactive' })); } catch { return; } if (vuole) avvia(vuole[0], vuole[1]); }
  if (cx.state === 'suspended') cx.resume().catch(() => { });
}
if (typeof document !== 'undefined') for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) document.addEventListener(e, sveglia, { passive: true, capture: true });
export function imposta(i) { imp = i; livelli(); }
export function pausa(si) { if (!cx) return; if (si) cx.suspend().catch(() => { }); else cx.resume().catch(() => { }); }

// ---------- strumenti ----------
function nota(o) { // {w onda, f frequenza, f1 arrivo, d durata, v volume, a attacco, t inizio, eco, bus, vib}
  const t = o.t ?? cx.currentTime, q = cx.createOscillator(), g = cx.createGain(), d = o.d || 0.12, a = o.a ?? 0.004;
  if (typeof o.w === 'number') q.setPeriodicWave(impulsi[o.w]); else q.type = o.w || 'triangle';
  q.frequency.setValueAtTime(o.f, t); if (o.f1) q.frequency.exponentialRampToValueAtTime(Math.max(18, o.f1), t + (o.df || d));
  if (o.vib) { const l = cx.createOscillator(), lg = cx.createGain(); l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.f * 0.008, t + Math.min(0.3, d * 0.6)); l.connect(lg); lg.connect(q.frequency); l.start(t); l.stop(t + d + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + a); if (o.tieni) g.gain.setValueAtTime(o.v * 0.75, t + Math.max(a, d * 0.7)); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  let u = q; if (o.lp) { const f = cx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; q.connect(f); u = f; } u.connect(g); g.connect(o.bus || busE); if (o.eco) { const s = cx.createGain(); s.gain.value = o.eco; g.connect(s); s.connect(eco); }
  q.start(t); q.stop(t + d + 0.03);
}
function fruscio(o) { // {f, f1, q, d, v, tipo, t, bus, eco, a}
  const t = o.t ?? cx.currentTime, s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(), d = o.d || 0.1; s.buffer = rum; s.loop = true; f.type = o.tipo || 'bandpass'; f.Q.value = o.q ?? 0.8; f.frequency.setValueAtTime(o.f, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + d);
  const banda = (o.tipo || 'bandpass') === 'bandpass' ? Math.min(1, Math.max(o.f, o.f1 || 0) / (o.q ?? 0.8) / 22050) : 0.5, v = o.v * Math.min(3.6, 0.8 / Math.sqrt(banda)); // un filtro stretto toglie energia: la restituisco
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.003)); g.gain.exponentialRampToValueAtTime(v * 0.04, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.02); s.connect(f); f.connect(g); g.connect(o.bus || busE); if (o.eco) { const e = cx.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(eco); }
  s.start(t, (t * 7.13) % 1.5); s.stop(t + d + 0.03);
}

// ---------- brani ----------
// Accordi: fondamentale e intervalli. Le melodie sono in sedicesimi (osteria: ottavi in tre quarti).
const ACC = { Dm: ['D', [0, 3, 7]], Bb: ['Bb', [0, 4, 7]], A: ['A', [0, 4, 7]], A7: ['A', [0, 4, 10]], F: ['F', [0, 4, 7]], Gm: ['G', [0, 3, 7]], Em: ['E', [0, 3, 7]], C: ['C', [0, 4, 7]], D: ['D', [0, 4, 7]], Am: ['A', [0, 3, 7]], B: ['B', [0, 4, 7]], Cm: ['C', [0, 3, 7]], Ab: ['Ab', [0, 4, 7]], Fm: ['F', [0, 3, 7]], G: ['G', [0, 4, 7]], G7: ['G', [0, 4, 10]], D7: ['D', [0, 4, 10]], C7: ['C', [0, 4, 10]] };
const B = {
  osteria: { bpm: 144, tre: 1, acc: 'Dm Dm Gm Dm A7 A7 Dm Dm Gm Gm Dm Dm A7 A7 Dm A7'.split(' '), tema: `A4 - D5 - E5 F5|E5 - D5 - A4 -|Bb4 - D5 - G5 F5|E5 F5 D5 - - .|C#5 - E5 - G5 F5|E5 - C#5 - A4 -|D5 - F5 - E5 D5|D5 - - - A4 .|Bb4 - Bb4 D5 G5 -|A5 - G5 - F5 E5|F5 - A5 - F5 -|E5 D5 D5 - - .|C#5 D5 E5 - A4 -|G5 F5 E5 - C#5 -|D5 - - - - -|. . A4 Bb4 B4 C#5` },
  cantine: { bpm: 104, acc: 'Dm Dm Bb A Dm F Gm A'.split(' '), basso: '1..1..5.1...8...', goccia: ['....5.....3.....', '..8.......5...3.', '......3......8..', '...5....1.......'], tema: `D4 . D4 F4 . D4 . A4 . G4 F4 . E4 . F4 .|D4 . D4 F4 . D4 . C5 . Bb4 A4 . G4 . A4 .|Bb4 . Bb4 D5 . Bb4 . F4 . G4 A4 . Bb4 . C5 .|C#5 . A4 . E4 . A4 . C#5 . D5 . E5 . C#5 .|D5 . A4 D5 . A4 . F5 . E5 D5 . A4 . D5 .|C5 . A4 C5 . F4 . C5 . A4 F4 . A4 . C5 .|Bb4 . G4 Bb4 . D5 . G5 . F5 D5 . Bb4 . G4 .|A4 . C#5 . E5 . G5 . F5 . E5 . C#5 . A4 .`, perc: ['k..hs..hk.k.s..h', 'k..hs..hk.k.s.sh'] },
  grotte: { bpm: 98, acc: 'Em Em F Em C D Am B'.split(' '), basso: '1.......5...1...', goccia: ['8...........5...', '.....3......8...', '..5.......3.....', '.......8.....1..'], acqua: 1, tema: `E4 . . E4 F4 . E4 . B4 . A4 . G4 . F4 .|E4 . . E4 F4 . G4 . A4 . G4 . F4 . E4 .|F4 . A4 . C5 . A4 . F4 . C5 . B4 . A4 .|E4 . . B4 . . E5 . D5 . B4 . G4 . E4 .|G4 . E4 G4 . C5 . E5 . D5 C5 . B4 . G4 .|A4 . F#4 A4 . D5 . F#5 . E5 D5 . A4 . F#4 .|E5 . C5 . A4 . C5 . E5 . D5 . C5 . B4 .|B4 . D#5 . F#5 . D#5 . B4 . A4 . F#4 . D#4 .`, perc: ['k.t.s..tk.kts.t.', 'k.t.s..tk.ktsttt'] },
  fosse: { bpm: 90, acc: 'Cm Ab Fm G Cm Ab Fm G'.split(' '), basso: '1.......1...5...', goccia: ['8.......5.......', '3.......8.......', '5.......3.......', '8.......7.......'], organo: 1, tema: `C4 . G4 . Eb5 . D5 . C5 . B4 . C5 . G4 .|C5 . Ab4 . Eb4 . Ab4 . C5 . Eb5 . D5 . C5 .|F4 . Ab4 . C5 . F5 . Eb5 . C5 . Ab4 . F4 .|G4 . B4 . D5 . F5 . Eb5 . D5 . B4 . G4 .|Eb5 . . Eb5 D5 . C5 . G4 . C5 . D5 . Eb5 .|F5 . . Eb5 C5 . Ab4 . C5 . Eb5 . F5 . G5 .|Ab5 . G5 . F5 . Eb5 . F5 . C5 . Ab4 . C5 .|D5 . B4 . G4 . B4 . D5 . F5 . Eb5 . D5 .`, perc: ['k.hks.hkk.hks.hk', 'k.hks.hkk.kks.ss'] },
};
// il valzer del teatrino
B.teatro = { bpm: 184, tre: 1, boss: 1, acc: 'Cm Cm G7 G7 G7 G7 Cm Cm Fm Fm Cm Cm D7 G7 Cm G7'.split(' '), tema: `G4 - C5 - Eb5 D5|C5 - G4 - Eb4 -|F4 - B4 - D5 C5|B4 - - - G4 -|G4 - B4 - F5 Eb5|D5 - B4 - Ab4 -|G4 - C5 - Eb5 G5|G5 - - - Eb5 F5|Ab5 - G5 F5 Eb5 F5|C5 - F5 - Ab5 -|G5 - F#5 G5 Eb5 C5|G4 - C5 - Eb5 -|F#5 - D5 - A4 C5|B4 - D5 - G5 F5|Eb5 D5 C5 - G4 -|C5 - . G4 Ab4 B4` };
// la sala operatoria: un passo storto, un cuore e un monitor che fa bip
B.sala = { bpm: 116, boss: 1, monitor: 1, acc: 'Am Am F Em Am D B Em'.split(' '), basso: '1.1.....5.5...3.', goccia: ['....8.......5...', '..5.......8.....', '......3.....8...', '...8......5.....'], tema: `A4 . . C5 . . E5 . D#5 . E5 . C5 . A4 .|A4 . . C5 . . E5 . F5 . E5 . D#5 . E5 .|F5 . E5 . C5 . A4 . C5 . A4 . F4 . A4 .|E5 . D5 . B4 . G4 . B4 . G4 . E4 . G4 .|A4 . C5 . E5 . A5 . G#5 . A5 . E5 . C5 .|F#5 . E5 . D5 . A4 . D5 . F#5 . A5 . F#5 .|D#5 . F#5 . B4 . D#5 . F#5 . A5 . F#5 . D#5 .|E5 . B4 . G4 . B4 . E5 . D#5 . D5 . C#5 .`, perc: ['k.k.s..tk.k.s..h', 'k.k.s..tk.kts.ss'] };
// la galleria: un minuetto molto elegante che ti guarda dall'alto in basso
B.galleria = { bpm: 176, tre: 1, boss: 1, acc: 'Dm Dm A7 A7 A7 A7 Dm Dm Gm Gm F F Bb A7 Dm A7'.split(' '), tema: `D5 - F5 E5 D5 C#5|D5 - A4 - - -|C#5 - E5 D5 C#5 B4|C#5 - A4 - - -|G5 - F5 E5 F5 G5|E5 - C#5 - A4 -|F5 E5 D5 - F5 A5|A5 - - - . .|Bb5 - A5 G5 F5 E5|D5 - G5 - Bb5 -|A5 - G5 F5 E5 F5|C5 - F5 - A5 -|D5 - F5 - Bb5 A5|G5 F5 E5 D5 C#5 E5|D5 - A4 - F4 -|C#5 D5 E5 F5 G5 A5` };
// la stanza dei server: un ritornello quadrato che gira come una ventola, e non si ferma mai
B.server = { bpm: 148, boss: 1, monitor: 1, acc: 'Em Em C D Em G Am B'.split(' '), basso: '1.1.1.1.1.1.5.3.', goccia: ['8...8...5...5...', '..3...3...8...8.', '5...5...3...3...', '..8...8...5...3.'], tema: `E5 . B4 . E5 . G5 F#5 E5 . B4 . D5 . E5 .|E5 . B4 . E5 . G5 A5 B5 . A5 . G5 . F#5 .|C5 . G4 . C5 . E5 D5 C5 . G4 . B4 . C5 .|D5 . A4 . D5 . F#5 E5 D5 . F#5 . A5 . F#5 .|E5 . G5 . B5 . B5 . A5 G5 F#5 . E5 . B4 .|D5 . B4 . G4 . B4 D5 G5 . D5 . B4 . G4 .|A4 . C5 . E5 . A5 . G5 F#5 E5 . C5 . A4 .|B4 . D#5 . F#5 . B5 . A5 . F#5 . D#5 . B4 .`, perc: ['k.hkk.hsk.hkk.hs', 'k.hkk.hsk.sskkss'] };
// il laboratorio: tutto bolle, e il tema sale di un gradino alla volta come una provetta sul fuoco
B.lab = { bpm: 138, boss: 1, acqua: 1, acc: 'Dm Dm Bb A7 Dm Gm A7 Dm'.split(' '), basso: '1..1..5.1..1..5.', goccia: ['8..5..3.....8...', '...5....8..3....', '3.....8...5.....', '..8..5....3...8.'], tema: `D4 . F4 . A4 . D5 . C#5 . D5 . A4 . F4 .|E4 . G4 . Bb4 . D5 . C#5 . Bb4 . G4 . E4 .|F4 . Bb4 . D5 . F5 . E5 . D5 . Bb4 . F4 .|E4 . A4 . C#5 . E5 . G5 . E5 . C#5 . A4 .|D5 . . D5 A4 . D5 . F5 . E5 . D5 . A4 .|Bb4 . . Bb4 G4 . Bb4 . D5 . C5 . Bb4 . G4 .|A4 . C#5 . E5 . G5 . F5 E5 D5 C#5 Bb4 A4 G4 E4|D5 . A4 . F4 . D4 . D5 . . . D5 . . .`, perc: ['k..hs..kk..hs.t.', 'k..hs..kk.tst.ss'] };
// la fornace: un'incudine che non si ferma e una melodia che sa di sud, di fuoco e di guaio
B.fornace = { bpm: 108, brace: 1, acc: 'A Bb A Gm A Bb Gm A7'.split(' '), basso: '1..1..5.1..1.3..', goccia: ['....8.......5...', '..5.....8.......', '....3.......8...', '......8...5.....'], tema: `A4 . Bb4 A4 . C#5 . E5 . D5 C#5 . Bb4 . A4 .|Bb4 . D5 Bb4 . F5 . D5 . F5 D5 . A4 . Bb4 .|E5 . C#5 E5 . F5 . E5 . D5 C#5 . E5 . C#5 .|G4 . Bb4 G4 . D5 . G5 . F5 D5 . Bb4 . G4 .|A4 . C#5 E5 . A5 . G5 . F5 E5 . C#5 . E5 .|F5 . D5 F5 . Bb5 . A5 . G5 F5 . D5 . F5 .|G5 . F5 . D5 . Bb4 . D5 . Bb4 . G4 . Bb4 .|C#5 . E5 . G5 . F5 . E5 . D5 . C#5 . Bb4 .`, perc: ['k..mk..ms..mk.h.', 'k..mk..ms..mk.ss'] };
// la festa: la marcia di una banda di paese che si sente da lontano, e che non c'è
B.festa = { bpm: 126, banda: 1, acc: 'F Dm Gm C7 F Dm A7 Dm'.split(' '), basso: '1.......5.......', goccia: ['....8.......5...', '..5.....8.......', '....3.......8...', '......8...5.....'], tema: `C5 . . C5 F5 . . F5 A5 . G5 F5 C5 . . .|D5 . . D5 F5 . . A5 A5 . G5 F5 D5 . . .|Bb4 . D5 . G5 . F5 . E5 . D5 . Bb4 . C5 .|E5 . . E5 G5 . Bb5 . A5 . G5 . E5 . C5 .|A5 . . A5 C6 . . A5 F5 . A5 . C5 . F5 .|D5 . F5 . A5 . F5 . D5 . C#5 . D5 . A4 .|C#5 . . C#5 E5 . . G5 F5 . E5 . C#5 . A4 .|D5 . A4 . F4 . A4 . D5 . . . C5 . D5 E5`, perc: ['k.r.s.r.k.rrs.r.', 'k.r.s.r.krrrsrrr'] };
Object.assign(B, BRANI_C, BRANI_I); // il Campanile e l'Inferno
Object.assign(B, BRANI_P); // il Paradiso
Object.assign(B, BRANI_K, BRANI_S);
Object.assign(B, BRANI_L);
Object.assign(B, BRANI_Q);
Object.assign(B, BRANI_R); // la Riapertura
for (const k in B) { B[k].id = k; B[k].t = B[k].tema.split('|').map(b => b.trim().split(/\s+/)); }
B.boss1 = { ...B.cantine, id: 'boss1', bpm: 132, boss: 1 }; B.boss2 = { ...B.grotte, id: 'boss2', bpm: 126, boss: 1, acqua: 0 }; B.boss3 = { ...B.fosse, id: 'boss3', bpm: 128, boss: 1 }; B.boss4 = { ...B.fornace, id: 'boss4', bpm: 138, boss: 1 }; B.boss5 = { ...B.festa, id: 'boss5', bpm: 152, boss: 1 };
B.attesa = { id: 'attesa', bpm: 60, attesa: 1 };
const fond = (a, ott) => midi(ACC[a][0] + ott);
const grado = (a, c, ott) => { const [, i] = ACC[a], r = fond(a, ott); return c === '1' ? r : c === '3' ? r + i[1] : c === '5' ? r + i[2] : c === '8' ? r + 12 : c === '7' ? r + 11 : r; };

function tempo(b) { return b.tre ? 60 / b.bpm / 2 : 60 / b.bpm / 4; } // durata di un passo
function suonaPasso(b, p, t) {
  const s = tempo(b);
  if (b.attesa) { if (p % 16 === 0) { nota({ w: 'sine', f: 55, f1: 42, d: 0.35, v: 0.5, t, bus: busM }); nota({ w: 'sine', f: 52, f1: 40, d: 0.4, v: 0.35, t: t + 0.32, bus: busM }); } if (p % 64 === 0) { nota({ w: 0.5, f: hz(38), d: 7, v: 0.07, a: 2, t, bus: busM, lp: 420, eco: 0.5, tieni: 1 }); nota({ w: 0.5, f: hz(39 + (p % 128 ? 5 : 0)), d: 7, v: 0.05, a: 3, t, bus: busM, lp: 500, eco: 0.6, tieni: 1 }); } if (p % 32 === 20) nota({ w: 'sine', f: hz(86), d: 1.2, v: 0.04, t, bus: busM, eco: 1 }); return; }
  if (b.tre) { // valzer dell'osteria
    const bar = Math.floor(p / 6) % 16, q = p % 6, a = b.acc[bar], N = b.t[bar][q];
    if (q === 0) { const fb = hz(grado(a, bar % 2 ? '5' : '1', 2)); nota({ w: 'triangle', f: fb, d: s * 2.2, v: 0.34, t, bus: busM }); nota({ w: 0.5, f: fb * 2, d: s * 1.6, v: 0.06, t, bus: busM, lp: 1300 }); }
    if (q === 2 || q === 4) for (const i of ACC[a][1]) nota({ w: 0.25, f: hz(fond(a, 3) + i + (fond(a, 3) + i < 55 ? 12 : 0)), d: s * 0.9, v: 0.055, t: t + Math.random() * 0.004, bus: busM, lp: 2200 });
    if (N && N !== '.' && N !== '-') { let l = 1; while (q + l < 6 && b.t[bar][q + l] === '-') l++; const f = hz(midi(N)); nota({ w: 0.25, f, d: s * l * 0.98, v: 0.15, a: 0.012, t, bus: busM, vib: l > 1, lp: 3200, eco: 0.18, tieni: 1 }); nota({ w: 0.5, f: f * 1.006, d: s * l * 0.95, v: 0.055, a: 0.02, t, bus: busM, lp: 2200, tieni: 1 }); if (b.boss && Math.floor(p / 96) % 2) nota({ w: 'sine', f: f * 2, d: 0.5, v: 0.075, t, bus: busM, eco: 0.7 }); }
    if (b.boss) { // piatti, cassa e un carillon che non dovrebbe esserci
      if (q === 0) { nota({ w: 'sine', f: 150, f1: 46, df: 0.09, d: 0.2, v: 0.5, t, bus: busM }); fruscio({ f: 900, d: 0.03, v: 0.22, t, bus: busM }); }
      if (q === 2 || q === 4) fruscio({ f: 6200, tipo: 'highpass', q: 0.4, d: 0.05, v: 0.14, t, bus: busM });
      if (bar % 4 === 3 && q >= 2) fruscio({ f: 1900, q: 0.6, d: 0.07, v: 0.12 + q * 0.03, t, bus: busM });
      const T = ACC[a][1]; nota({ w: 0.125, f: hz(fond(a, 4) + T[[0, 1, 2, 1, 2, 1][q]] + (q === 4 ? 12 : 0)), d: s * 0.7, v: 0.05, t, bus: busM, eco: 0.15 });
      if (q === 3) nota({ w: 'triangle', f: hz(grado(a, '5', 2)), d: s * 1.6, v: 0.16, t, bus: busM });
    }
    return;
  }
  const bar = Math.floor(p / 16) % 8, q = p % 16, a = b.acc[bar], giro = Math.floor(p / 128) % 2;
  if (b.monitor && q % 8 === 0) nota({ w: 'sine', f: bar % 4 === 3 && q ? 1180 : 1480, d: 0.09, v: 0.05, t, bus: busM, tieni: 1 });
  // strato di base: basso e gocce
  const c = b.basso[q]; if (c !== '.') { const fb = hz(grado(a, c, 2)), db = s * (b.organo ? 6 : 2.6); nota({ w: 'triangle', f: fb, d: db, v: 0.3, t, bus: busM }); nota({ w: 0.25, f: fb * 2, d: db * 0.8, v: 0.085, t, bus: busM, lp: 1500 }); }
  const g = b.goccia[bar % 4][q]; if (g !== '.') { if (b.acqua) nota({ w: 'sine', f: hz(grado(a, g, 5)), f1: hz(grado(a, g, 5)) * 1.02, d: 0.5, v: 0.17, t, bus: busM, eco: 1.1 }); else if (b.organo) { nota({ w: 'sine', f: hz(grado(a, g, 4)), d: 1.6, v: 0.17, t, bus: busM, eco: 0.8 }); nota({ w: 'sine', f: hz(grado(a, g, 4)) * 2.76, d: 0.7, v: 0.035, t, bus: busM, eco: 0.8 }); } else nota({ w: 0.125, f: hz(grado(a, g, 4)), d: 0.32, v: 0.12, t, bus: busM, eco: 0.6, lp: 3000 }); }
  if (q === 0) for (const i of ACC[a][1]) nota({ w: b.organo ? 0.5 : 'triangle', f: hz(fond(a, 3) + i), d: s * 15.5, v: b.organo ? 0.036 : 0.045, a: 0.35, t, bus: busM, lp: b.organo ? 900 : 1200, eco: 0.35, tieni: 1 });
  if (b.acqua && q === 7 && bar % 3 === 1) nota({ w: 'sine', f: 1400, f1: 700, d: 0.09, v: 0.06, t, bus: busM, eco: 1.4 });
  if (b.brace && Math.random() < 0.34) fruscio({ f: 1800 + 3400 * Math.random(), q: 5, d: 0.012 + 0.02 * Math.random(), v: 0.05 + 0.09 * Math.random(), t: t + Math.random() * s, bus: busM }); // la brace che scoppietta
  if (b.banda) { // zum-pa: gli ottoni in levare, e ogni tanto i piatti
    if (q % 4 === 2) for (const i of ACC[a][1]) nota({ w: 0.25, f: hz(fond(a, 3) + i + (fond(a, 3) + i < 55 ? 12 : 0)), d: s * 1.2, v: 0.055, a: 0.008, t: t + Math.random() * 0.005, bus: busM, lp: lotta || b.boss ? 2300 : 1100, eco: lotta || b.boss ? 0.12 : 0.5 });
    if (q === 0 && bar % 4 === 0) fruscio({ f: 5200, tipo: 'highpass', q: 0.4, d: 0.7, v: 0.07, t, bus: busM, eco: 0.4 });
  }
  if (b.campane && (q === 0 || (q === 8 && bar % 2) || (bar % 4 === 3 && q === 12))) { const f = hz(grado(a, q === 8 ? '5' : q === 12 ? '3' : '1', 4)); for (const [k, v] of [[0.5, 0.05], [1, 0.1], [1.19, 0.035], [2.01, 0.045], [2.74, 0.022]]) nota({ w: 'sine', f: f * k, d: 2.6 / Math.sqrt(k), v: v * (q ? 0.7 : 1), t, bus: busM, eco: 0.5 }); } // la campana lontana
  if (b.club) { // cassa dritta, accordi in levare e un tappeto che respira: la stessa canzone, vent'anni dopo
    const C = b.club; if (q % 4 === 0) nota({ w: 'sine', f: 120, f1: 44, df: 0.07, d: 0.19, v: 0.2 + 0.22 * C, t, bus: busM }); if (q % 4 === 2) fruscio({ f: 9000, tipo: 'highpass', q: 0.4, d: 0.05, v: 0.05 + 0.05 * C, t, bus: busM }); if (C > 0.7 && q % 8 === 4) fruscio({ f: 1700, q: 0.7, d: 0.11, v: 0.13, t, bus: busM, eco: 0.25 });
    if ([3, 6, 11, 14].includes(q)) for (const i of ACC[a][1]) nota({ w: C > 0.9 ? 'triangle' : 0.5, f: hz(fond(a, 4) + i), d: s * 1.3, v: C > 0.9 ? 0.075 : 0.035, a: 0.005, t, bus: busM, lp: 2600, eco: 0.35 }); if (C > 0.9 && q % 4 === 2) nota({ w: 'sine', f: hz(grado(a, '1', 1)), d: s * 1.7, v: 0.3, t, bus: busM });
  }
  if (!lotta && !b.boss) return;
  // strato di combattimento: percussioni, arpeggio, tema
  const u = busL, P = b.perc[bar % 4 === 3 ? 1 : 0][q];
  if (P === 'k') { nota({ w: 'sine', f: 170, f1: 52, df: 0.08, d: 0.17, v: 0.5, t, bus: u }); fruscio({ f: 1100, d: 0.025, v: 0.3, t, bus: u }); }
  if (P === 's') { fruscio({ f: 1900, q: 0.5, d: 0.13, v: 0.34, t, bus: u, eco: 0.12 }); nota({ w: 'triangle', f: 210, f1: 120, d: 0.09, v: 0.3, t, bus: u }); }
  if (P === 'm') { nota({ w: 'triangle', f: 1870, f1: 1840, d: 0.16, v: 0.11, t, bus: u, eco: 0.22 }); nota({ w: 'sine', f: 2960, d: 0.09, v: 0.06, t, bus: u, eco: 0.22 }); fruscio({ f: 3400, q: 3, d: 0.018, v: 0.3, t, bus: u }); }
  if (P === 'r') fruscio({ f: 2500, q: 0.7, d: 0.05, v: 0.13, t: t + Math.random() * 0.006, bus: u });
  if (P === 't') nota({ w: 'sine', f: 190, f1: 90, d: 0.16, v: 0.4, t, bus: u });
  if (P === 'h' || (b.boss && q % 2 === 0 && P === '.')) fruscio({ f: 8200, tipo: 'highpass', q: 0.4, d: 0.035, v: 0.1, t, bus: u });
  if (q % 2 === 0) { const ci = '1131'[q / 2 % 4]; nota({ w: 0.25, f: hz(grado(a, ci === '3' ? '5' : '1', 2)), d: s * 1.6, v: 0.2, t, bus: u, lp: 1500 }); }
  { const T = ACC[a][1], o = [0, 1, 2, 3, 2, 1, 3, 2][q % 8], n = fond(a, 4) + (o === 3 ? 12 : T[o]); if (b.boss || q % 2 === 0) nota({ w: 0.125, f: hz(n), d: s * 0.85, v: 0.06, t, bus: u, eco: 0.1 }); }
  const N = b.t[bar][q]; if (N && N !== '.') { let l = 1; while (q + l < 16 && b.t[bar][q + l] === '.' && l < 3) l++; const m = midi(N); nota({ w: giro ? 0.5 : 0.25, f: hz(m), d: s * l * 0.92, v: 0.17, a: 0.005, t, bus: u, eco: 0.16, lp: 4000 }); if (b.boss) nota({ w: 0.25, f: hz(m - 12), d: s * l * 0.9, v: 0.09, t, bus: u, lp: 2400 }); }
}
function avvia(nome, lot) {
  if (!cx) return; const b = B[nome]; clearInterval(orologio); brano = b || null; if (!b) return; passo = 0; prossimo = cx.currentTime + 0.08;
  orologio = setInterval(() => { if (!brano || cx.state !== 'running') return; if (prossimo < cx.currentTime - 0.3) prossimo = cx.currentTime + 0.05; while (prossimo < cx.currentTime + 0.16) { if (imp.musica) suonaPasso(brano, passo, prossimo); passo++; prossimo += tempo(brano); } }, 40);
  strato(lot, true);
}
function strato(l, subito) { lotta = l; if (busL) busL.gain.setTargetAtTime(l || brano?.boss ? 1 : 0, cx.currentTime, subito ? 0.02 : l ? 0.12 : 0.5); }
export function musica(nome, lot = false) {
  vuole = nome ? [nome, lot] : null; if (!cx) return;
  if (!nome) { clearInterval(orologio); brano = null; return; }
  if (brano?.id === nome) return strato(lot);
  avvia(nome, lot);
}
// per le prove: scrive un brano dentro un contesto non in tempo reale
export function scriviBrano(nome, sec, lot) { const b = B[nome]; lotta = lot; busL.gain.value = lot || b.boss ? 1 : 0; for (let t = 0.05, p = 0; t < sec; t += tempo(b), p++) suonaPasso(b, p, t); }

// ---------- effetti ----------
const ora = () => cx.currentTime;
const arp = (l, w, d, v, st = 0.06, o = {}) => l.forEach((m, i) => nota({ w, f: hz(m), d, v, t: ora() + i * st, eco: 0.35, ...o }));
const FX = {
  errore: () => { for (const [m, d] of [[69, 0], [62, 0.11]]) nota({ w: 'triangle', f: hz(m), d: 0.16, v: 0.2, t: ora() + d, eco: 0.2 }); },
  versione: () => { [67, 74, 79].forEach((m, i) => nota({ w: 'sine', f: hz(m), d: 0.14, v: 0.12, t: ora() + i * 0.045, eco: 0.35 })); },
  ...suoniQ({ nota, fruscio, hz, ora }),
  ...suoniL({ nota, fruscio, hz, ora }),
  ...suoniK({ nota, fruscio, hz, ora }), ...suoniS({ nota, fruscio, hz, ora }), ...suoniB({ nota, fruscio, hz, ora }), ...suoniM({ nota, fruscio, hz, ora }), ...suoniO({ nota, fruscio, hz, ora }), ...suoniC({ nota, fruscio, hz, ora }),
  piatto: p => { const k = p ? 1 + 0.06 * Math.min(4, Math.abs(p)) * (p > 0 ? -1 : 1) : 1.5; for (const [q, v] of [[1, 0.09], [2.4, 0.05], [3.9, 0.025]]) nota({ w: 'sine', f: 620 * k * q, d: 0.22 / Math.sqrt(q), v, eco: 0.2 }); },
  luce: () => { [72, 76, 79, 84, 88].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.7, v: 0.11, t: ora() + i * 0.05, eco: 0.6 })); fruscio({ f: 2400, f1: 7000, tipo: 'highpass', q: 0.4, d: 0.6, a: 0.12, v: 0.12 }); },
  scotta: () => { [84, 79, 75, 70].forEach((m, i) => nota({ w: 0.25, f: hz(m), d: 0.3, v: 0.11, t: ora() + i * 0.06, eco: 0.3, lp: 3000 })); fruscio({ f: 900, f1: 3200, q: 0.6, d: 0.4, v: 0.34, t: ora() + 0.08 }); },
  refolo: () => fruscio({ f: 420, f1: 900, q: 1.6, d: 0.34, a: 0.12, v: 0.1 }), corda: () => { fruscio({ f: 520, f1: 1300, q: 5, d: 0.2, v: 0.26 }); nota({ w: 'sawtooth', f: 90, f1: 150, d: 0.18, v: 0.08, lp: 900 }); },
  folata: () => { fruscio({ f: 500, f1: 2400, q: 1.1, d: 0.42, a: 0.1, v: 0.32 }); fruscio({ f: 2600, f1: 380, q: 1.3, d: 0.5, v: 0.2, t: ora() + 0.24, eco: 0.2 }); },
  campanellina: () => { for (const [k, v] of [[1, 0.13], [2.02, 0.07], [2.9, 0.04]]) nota({ w: 'sine', f: 988 * k, d: 0.5 / k, v, eco: 0.4 }); },
  ripensa: () => { nota({ w: 0.25, f: 880, f1: 520, d: 0.09, v: 0.13 }); nota({ w: 0.25, f: 520, f1: 990, d: 0.12, v: 0.13, t: ora() + 0.1, eco: 0.3 }); }, letto: () => { nota({ w: 'sawtooth', f: 220, f1: 110, d: 0.16, v: 0.1, lp: 900 }); nota({ w: 'sawtooth', f: 233, f1: 117, d: 0.16, v: 0.08, lp: 900 }); },
  contro: () => { fruscio({ f: 2600, f1: 700, d: 0.09, v: 0.3 }); nota({ w: 'sawtooth', f: 311, f1: 233, d: 0.2, v: 0.13, lp: 1400, t: ora() + 0.07 }); nota({ w: 'sawtooth', f: 220, f1: 165, d: 0.34, v: 0.15, lp: 1100, t: ora() + 0.2, eco: 0.3 }); }, scattaC: () => { nota({ w: 0.25, f: 620, f1: 310, d: 0.1, v: 0.12 }); },
  muta: () => { fruscio({ f: 160, f1: 1100, q: 1.4, d: 0.24, v: 0.34, tipo: 'lowpass' }); for (let i = 0; i < 4; i++) nota({ w: 'sine', f: 90 + 60 * Math.random(), f1: 40, d: 0.12, v: 0.3, t: ora() + i * 0.05 }); },
  cupo: () => { [[31, 0], [38, 0.1], [37, 0.42], [31, 0.8]].forEach(([m, t]) => nota({ w: 'sawtooth', f: hz(m), d: t > 0.7 ? 1.1 : 0.34, v: 0.17, lp: 620, t: ora() + t, eco: 0.35 })); fruscio({ f: 90, f1: 380, q: 0.8, d: 0.9, v: 0.34, tipo: 'lowpass' }); for (let i = 0; i < 6; i++) fruscio({ f: 2200 + 900 * Math.random(), q: 3, d: 0.03, v: 0.14, t: ora() + 0.15 + i * 0.11 * Math.random() * 2 }); },
  miao: () => { const p = 0.94 + Math.random() * 0.14; nota({ w: 0.25, f: 590 * p, f1: 900 * p, df: 0.12, d: 0.17, v: 0.13, a: 0.03, lp: 2700, tieni: 1 }); nota({ w: 0.25, f: 900 * p, f1: 440 * p, d: 0.32, v: 0.14, a: 0.01, t: ora() + 0.13, lp: 2200, eco: 0.15 }); },
  fusa: () => { for (let i = 0; i < 22; i++) { const v = Math.max(0.1, Math.sin(i / 21 * Math.PI)); fruscio({ f: 210, tipo: 'lowpass', d: 0.03, v: 0.3 * v, t: ora() + i * 0.041 }); nota({ w: 'triangle', f: 58 + 6 * v, d: 0.032, v: 0.3 * v, t: ora() + i * 0.041 }); } },
  trasforma: () => { [48, 55, 60, 63, 67, 72, 75, 79, 84].forEach((m, i) => nota({ w: 0.25, f: hz(m), d: i > 6 ? 0.9 : 0.16, v: 0.13, t: ora() + i * 0.065, eco: 0.5, lp: 3200 })); fruscio({ f: 300, f1: 4200, q: 0.6, d: 0.75, v: 0.28 }); nota({ w: 'sine', f: 60, f1: 34, d: 0.9, v: 0.5, t: ora() + 0.55 }); },
  sega: () => { for (let i = 0; i < 5; i++) fruscio({ f: i % 2 ? 1500 : 2300, f1: i % 2 ? 2300 : 1500, q: 2.2, d: 0.11, v: 0.26, t: ora() + i * 0.12 }); },
  trapano: () => { nota({ w: 'sawtooth', f: 160, f1: 520, d: 0.42, v: 0.09, a: 0.05, lp: 2600, tieni: 1 }); nota({ w: 0.125, f: 640, f1: 1500, d: 0.42, v: 0.05, a: 0.05, tieni: 1 }); fruscio({ f: 2600, q: 3, d: 0.4, v: 0.12 }); },
  pennello: () => { fruscio({ f: 900, f1: 2600, q: 0.7, d: 0.16, a: 0.02, v: 0.3 }); fruscio({ f: 420, f1: 240, q: 1.6, d: 0.07, v: 0.22, t: ora() + 0.11 }); },
  anima: () => { [[60, 0], [64, 0.06], [67, 0.12], [71, 0.18], [74, 0.24]].forEach(([m, t]) => nota({ w: 'triangle', f: hz(m), d: 0.24, v: 0.15, t: ora() + t, eco: 0.4 })); for (let i = 0; i < 3; i++) nota({ w: 'sine', f: 190 + i * 70, f1: 420 + i * 90, d: 0.08, v: 0.2, t: ora() + 0.05 + i * 0.09 }); },
  capolavoro: () => { [[60, 0], [64, 0.08], [67, 0.16], [72, 0.24], [76, 0.32], [79, 0.4], [84, 0.5]].forEach(([m, t]) => { nota({ w: 0.25, f: hz(m), d: t > 0.4 ? 0.9 : 0.2, v: 0.13, t: ora() + t, eco: 0.45, lp: 3600 }); if (t > 0.4) nota({ w: 'triangle', f: hz(m - 12), d: 0.9, v: 0.18, t: ora() + t }); }); },
  balzo: () => { nota({ w: 'sine', f: 260, f1: 620, d: 0.13, v: 0.2 }); fruscio({ f: 600, f1: 1900, q: 1.2, d: 0.13, v: 0.2 }); },
  sciolta: () => { for (let i = 0; i < 5; i++) nota({ w: 'sine', f: 520 - i * 80, f1: 260 - i * 40, d: 0.13, v: 0.18, t: ora() + i * 0.07 }); fruscio({ f: 900, f1: 200, q: 0.8, d: 0.4, v: 0.26 }); },
  gomma: () => { for (let i = 0; i < 4; i++) fruscio({ f: i % 2 ? 1300 : 900, f1: i % 2 ? 900 : 1300, q: 2.4, d: 0.075, v: 0.3, t: ora() + i * 0.085 }); },
  cornice: () => { fruscio({ f: 260, f1: 120, q: 1, d: 0.3, v: 0.34 }); nota({ w: 'triangle', f: 190, f1: 90, d: 0.16, v: 0.34, t: ora() + 0.16 }); nota({ w: 'triangle', f: 1250, d: 0.2, v: 0.09, t: ora() + 0.2, eco: 0.5 }); },
  tasti: () => { for (let i = 0; i < 3; i++) { const t = ora() + i * (0.035 + Math.random() * 0.02); fruscio({ f: 2600 + 900 * Math.random(), q: 4, d: 0.018, v: 0.4, t }); fruscio({ f: 700 + 250 * Math.random(), q: 2, d: 0.03, v: 0.26, t: t + 0.004 }); } },
  tic: () => { nota({ w: 0.25, f: 880 + 220 * Math.floor(Math.random() * 4), d: 0.035, v: 0.07 }); },
  avvio: () => { nota({ w: 0.25, f: 440, d: 0.05, v: 0.09 }); nota({ w: 0.25, f: 660, d: 0.07, v: 0.09, t: ora() + 0.05 }); },
  bug: () => { for (let i = 0; i < 9; i++) { const t = ora() + i * 0.042; nota({ w: [0.125, 0.5, 'sawtooth'][i % 3], f: 90 + 1700 * Math.random(), d: 0.034, v: 0.13, t }); if (i % 2) fruscio({ f: 1500 + 5000 * Math.random(), q: 0.7, d: 0.03, v: 0.24, t }); } nota({ w: 0.5, f: 130, f1: 60, d: 0.3, v: 0.16, t: ora() + 0.36 }); },
  riavvolgi: () => { for (let i = 0; i < 8; i++) nota({ w: 0.25, f: 1500 - i * 130, f1: 1700 - i * 130, d: 0.04, v: 0.09, t: ora() + i * 0.04 }); fruscio({ f: 4200, f1: 700, q: 1.4, d: 0.36, v: 0.2 }); nota({ w: 'triangle', f: 520, d: 0.2, v: 0.14, t: ora() + 0.34, eco: 0.3 }); },
  salva: () => { for (let i = 0; i < 5; i++) nota({ w: 0.5, f: i % 2 ? 72 : 96, d: 0.05, v: 0.2, t: ora() + i * 0.07 }); nota({ w: 0.25, f: 1320, d: 0.12, v: 0.09, t: ora() + 0.4, eco: 0.2 }); },
  usb: () => { nota({ w: 'sine', f: 520, d: 0.13, v: 0.24 }); nota({ w: 'sine', f: 784, d: 0.26, v: 0.24, t: ora() + 0.12, eco: 0.3 }); },
  cestino: () => { for (let i = 0; i < 9; i++) fruscio({ f: 1300 + 3400 * Math.random(), q: 1.6, d: 0.035, v: 0.34, t: ora() + i * 0.028 * (0.6 + Math.random()) }); nota({ w: 'triangle', f: 190, f1: 120, d: 0.1, v: 0.28, t: ora() + 0.28 }); },
  riavvio: () => { [[62, 0], [69, 0.16], [66, 0.32], [74, 0.48]].forEach(([m, t]) => { nota({ w: 'sine', f: hz(m), d: 0.7, v: 0.16, t: ora() + t, eco: 0.6 }); nota({ w: 0.25, f: hz(m + 12), d: 0.3, v: 0.04, t: ora() + t, eco: 0.6 }); }); },
  versa: () => { for (let i = 0; i < 4; i++) nota({ w: 'sine', f: 330 + i * 95 + Math.random() * 40, f1: 560 + i * 130, d: 0.06, v: 0.2, t: ora() + i * 0.048 }); fruscio({ f: 1500, f1: 2600, q: 3, d: 0.17, v: 0.07 }); },
  lancio: () => { fruscio({ f: 700, f1: 2900, q: 1.5, d: 0.14, v: 0.28 }); for (let i = 0; i < 6; i++) fruscio({ f: 4200 + 3000 * Math.random(), q: 7, d: 0.03, v: 0.34, t: ora() + 0.13 + i * 0.018 }); nota({ w: 'triangle', f: 2700, f1: 2100, d: 0.09, v: 0.12, t: ora() + 0.13, eco: 0.3 }); },
  vapore: () => { fruscio({ f: 5200, f1: 7600, tipo: 'highpass', q: 0.4, d: 0.6, a: 0.03, v: 0.26, eco: 0.2 }); nota({ w: 'sine', f: 1900, f1: 2700, d: 0.45, v: 0.07, a: 0.06, tieni: 1 }); },
  spegne: () => { nota({ w: 0.5, f: 420, f1: 70, d: 0.3, v: 0.13 }); fruscio({ f: 1800, f1: 300, d: 0.2, v: 0.15 }); }, riaccende: () => { nota({ w: 0.25, f: 160, f1: 660, d: 0.2, v: 0.13 }); nota({ w: 'triangle', f: 990, d: 0.18, v: 0.1, t: ora() + 0.14, eco: 0.3 }); },
  rigetto: () => { nota({ w: 'sine', f: 82, f1: 48, d: 0.14, v: 0.45 }); nota({ w: 'sine', f: 74, f1: 42, d: 0.18, v: 0.4, t: ora() + 0.16 }); nota({ w: 'sine', f: 190, f1: 310, d: 0.12, v: 0.12, t: ora() + 0.06 }); },
  livello: () => arp([62, 66, 69, 74, 78, 81, 86], 0.2, 0.55, 0.1, 0.07),
  raro: () => { [79, 84, 88, 91, 96].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.3, v: 0.11, t: ora() + i * 0.05, eco: 0.55 })); },
  zampa: () => { fruscio({ f: 800, f1: 2400, q: 1.4, d: 0.09, v: 0.26 }); nota({ w: 'sine', f: 520, f1: 820, d: 0.07, v: 0.14 }); },
  graffio: () => { for (let i = 0; i < 3; i++) fruscio({ f: 2300, f1: 5600, q: 1.8, d: 0.065, v: 0.36, t: ora() + i * 0.034 }); },
  tragedia: () => { [[67, 0], [63, 0.07], [60, 0.14], [48, 0.21]].forEach(([m, t]) => nota({ w: 0.5, f: hz(m), d: t > 0.2 ? 0.7 : 0.2, v: 0.15, t: ora() + t, eco: 0.5, lp: 2400 })); fruscio({ f: 1400, f1: 260, q: 0.7, d: 0.3, v: 0.2 }); },
  commedia: () => { [[67, 0], [72, 0.06], [76, 0.12], [79, 0.18], [84, 0.24]].forEach(([m, t]) => nota({ w: 0.25, f: hz(m), d: t > 0.2 ? 0.45 : 0.14, v: 0.13, t: ora() + t, eco: 0.35 })); fruscio({ f: 500, f1: 2600, q: 0.8, d: 0.22, v: 0.16 }); },
  applausi: () => { for (let i = 0; i < 64; i++) { const t = Math.random() * 1.7, v = Math.min(1, t * 4) * (1 - t / 1.9); fruscio({ f: 850 + 1900 * Math.random(), q: 1.5, d: 0.024, v: 0.34 * v, t: ora() + t, eco: 0.12 }); } },
  // la Festa
  banda: () => { for (let i = 0; i < 4; i++) fruscio({ f: 2400, q: 0.8, d: 0.03, v: 0.1 + i * 0.05, t: ora() + i * 0.035 }); nota({ w: 'triangle', f: 1320, d: 0.09, v: 0.09, t: ora() + 0.15, eco: 0.2 }); },
  atempo: n => { const m = [72, 77, 81][Math.min(2, n || 0)]; nota({ w: 0.25, f: hz(m), d: 0.09, v: 0.15, lp: 3400 }); nota({ w: 0.25, f: hz(m + 5), d: 0.2, v: 0.15, t: ora() + 0.085, lp: 3600, eco: 0.25 }); fruscio({ f: 5400, tipo: 'highpass', q: 0.4, d: 0.12, v: 0.12, t: ora() + 0.085 }); },
  stecca: () => { nota({ w: 'sawtooth', f: 233, f1: 180, d: 0.34, v: 0.12, lp: 1500 }); nota({ w: 'sawtooth', f: 247, f1: 172, d: 0.34, v: 0.12, lp: 1500 }); nota({ w: 0.25, f: 700, f1: 610, d: 0.16, v: 0.08 }); },
  scoppia: () => { fruscio({ f: 2600, f1: 700, q: 0.4, d: 0.07, v: 0.8 }); nota({ w: 'triangle', f: 640, f1: 90, d: 0.09, v: 0.5 }); for (let i = 0; i < 6; i++) fruscio({ f: 3000 + 3000 * Math.random(), q: 5, d: 0.025, v: 0.16, t: ora() + 0.09 + Math.random() * 0.35 }); },
  gonfia: () => { nota({ w: 'sine', f: 330, f1: 760, d: 0.26, v: 0.18, a: 0.04, tieni: 1 }); nota({ w: 0.25, f: 900, f1: 1250, d: 0.09, v: 0.06, t: ora() + 0.17 }); fruscio({ f: 700, f1: 1700, q: 1, d: 0.24, a: 0.05, v: 0.2 }); },
  splash: () => { fruscio({ f: 1500, f1: 320, q: 0.5, d: 0.34, v: 0.5 }); for (let i = 0; i < 7; i++) nota({ w: 'sine', f: 500 + 900 * Math.random(), f1: 900 + 900 * Math.random(), d: 0.05, v: 0.13, t: ora() + 0.06 + i * 0.045 }); },
  luce: () => { fruscio({ f: 4200, q: 5, d: 0.02, v: 0.34 }); nota({ w: 0.25, f: 988, d: 0.07, v: 0.08 }); nota({ w: 0.25, f: 1318, d: 0.14, v: 0.08, t: ora() + 0.07, eco: 0.3 }); },
  campana: () => { for (const [k, v] of [[1, 0.26], [2.01, 0.14], [2.76, 0.1], [4.07, 0.05]]) nota({ w: 'sine', f: 880 * k, d: 1.4 / k, v, eco: 0.35 }); fruscio({ f: 3600, q: 2, d: 0.03, v: 0.4 }); },
  biglietto: () => { fruscio({ f: 1700, f1: 3600, q: 1.2, d: 0.1, v: 0.3 }); fruscio({ f: 3200, f1: 1500, q: 1.2, d: 0.08, v: 0.26, t: ora() + 0.11 }); nota({ w: 'triangle', f: 1568, d: 0.16, v: 0.12, t: ora() + 0.2, eco: 0.3 }); },
  giro: () => { [65, 69, 72, 77, 76, 72, 69, 65].forEach((m, i) => nota({ w: 'triangle', f: hz(m + 12), d: 0.09, v: 0.13, t: ora() + i * 0.055, eco: 0.25 })); },
  miccia: () => { for (let i = 0; i < 9; i++) fruscio({ f: 5200 + 2600 * Math.random(), q: 3, d: 0.02, v: 0.22, t: ora() + i * 0.022 }); nota({ w: 0.125, f: 240, d: 0.04, v: 0.1 }); },
  fischio: () => { nota({ w: 'sine', f: 620, f1: 2700, d: 0.62, v: 0.13, a: 0.05, tieni: 1, eco: 0.35 }); fruscio({ f: 1800, f1: 6200, q: 4, d: 0.6, a: 0.05, v: 0.12 }); },
  botto: () => { nota({ w: 'sine', f: 130, f1: 26, d: 1.1, v: 0.75 }); fruscio({ f: 900, f1: 90, q: 0.4, d: 0.8, v: 0.8, eco: 0.5 }); for (let i = 0; i < 34; i++) fruscio({ f: 2200 + 5200 * Math.random(), q: 4, d: 0.025, v: 0.24 * Math.random(), t: ora() + 0.22 + Math.random() * 1.2, eco: 0.2 }); },
  cade: () => { for (let i = 0; i < 4; i++) { const t = ora() + [0, 0.09, 0.15, 0.27][i]; nota({ w: 'triangle', f: 260 - i * 34, f1: 110, d: 0.08, v: 0.34, t }); fruscio({ f: 900, q: 1, d: 0.04, v: 0.26, t }); } },
  schianto: () => { fruscio({ f: 2400, f1: 500, q: 0.4, d: 0.34, v: 0.7, eco: 0.15 }); nota({ w: 'sawtooth', f: 180, f1: 48, d: 0.3, v: 0.3, lp: 900 }); for (let i = 0; i < 5; i++) nota({ w: 'triangle', f: 900 + 1900 * Math.random(), d: 0.12, v: 0.07, t: ora() + 0.05 + Math.random() * 0.3 }); },
  gallo: () => { const q = [[520, 900, 0.13], [880, 760, 0.1], [860, 1180, 0.22], [1160, 1080, 0.3], [1060, 480, 0.26]]; let t = ora(); for (const [f, f1, d] of q) { nota({ w: 'sawtooth', f, f1, d: d + 0.03, v: 0.12, t, lp: 2600, tieni: 1, eco: 0.35 }); nota({ w: 0.25, f: f * 1.01, f1: f1 * 1.01, d: d + 0.02, v: 0.06, t, lp: 3200, tieni: 1 }); t += d; } },
  cricchia: () => { for (let i = 0; i < 3; i++) fruscio({ f: 1500 + 1300 * Math.random(), q: 7, d: 0.022, v: 0.26, t: ora() + i * 0.03 }); nota({ w: 'triangle', f: 330, f1: 290, d: 0.05, v: 0.1 }); },
  cricchia2: () => { for (let i = 0; i < 6; i++) fruscio({ f: 700 + 1500 * Math.random(), q: 6, d: 0.03, v: 0.4, t: ora() + i * 0.035 }); nota({ w: 'sawtooth', f: 116, f1: 92, d: 0.22, v: 0.13, lp: 700 }); },
  crollo: () => { fruscio({ f: 2600, f1: 500, q: 1.2, d: 0.2, v: 0.2 }); const t = ora() + 0.2; nota({ w: 'sine', f: 120, f1: 30, d: 0.5, v: 0.6, t }); fruscio({ f: 1300, f1: 120, q: 0.4, d: 0.45, v: 0.6, t, eco: 0.4 }); for (let i = 0; i < 7; i++) fruscio({ f: 900 + 2200 * Math.random(), q: 4, d: 0.03, v: 0.4, t: t + 0.05 + i * 0.05 * Math.random() * 1.6 }); },
  rintocco1: n => { const k = 1 + 0.12 * ((n || 1) - 1); for (const [q, v] of [[1, 0.17], [2.02, 0.07], [2.74, 0.05]]) nota({ w: 'sine', f: 196 * k * q, d: 0.9 / q, v, eco: 0.5 }); fruscio({ f: 1400, q: 2, d: 0.03, v: 0.24 }); },
  rintocco: () => { for (const [q, v] of [[0.5, 0.3], [1, 0.34], [1.19, 0.14], [2.02, 0.16], [2.74, 0.1], [4.1, 0.05]]) nota({ w: 'sine', f: 147 * q, d: 3.2 / Math.sqrt(q), v, eco: 0.7 }); fruscio({ f: 900, f1: 300, q: 0.8, d: 0.09, v: 0.6 }); nota({ w: 'sine', f: 60, f1: 36, d: 0.7, v: 0.4 }); },
  russa: () => { fruscio({ f: 260, f1: 520, q: 5, d: 0.34, a: 0.1, v: 0.34 }); for (let i = 0; i < 6; i++) nota({ w: 'sawtooth', f: 74 + i * 3, d: 0.035, v: 0.12, t: ora() + 0.05 + i * 0.045, lp: 600 }); },
  ringhio: () => { for (let i = 0; i < 12; i++) nota({ w: 'sawtooth', f: 88 + 26 * Math.random() + i * 3, d: 0.05, v: 0.2, t: ora() + i * 0.036, lp: 1100 }); fruscio({ f: 500, f1: 1400, q: 1.1, d: 0.42, a: 0.06, v: 0.4 }); nota({ w: 'sawtooth', f: 240, f1: 130, d: 0.3, v: 0.12, t: ora() + 0.3, lp: 1500 }); },
  sasso: () => { nota({ w: 'triangle', f: 300, f1: 130, d: 0.07, v: 0.4 }); fruscio({ f: 1200, q: 2, d: 0.03, v: 0.4 }); for (let i = 1; i < 4; i++) { const t = ora() + 0.08 * i; nota({ w: 'triangle', f: 260 - i * 30, f1: 120, d: 0.04, v: 0.22 / i, t }); fruscio({ f: 1500, q: 3, d: 0.02, v: 0.24 / i, t }); } },
  pipistrelli: () => { for (let i = 0; i < 26; i++) { const t = ora() + i * 0.032 * (0.6 + 0.8 * Math.random()); fruscio({ f: 700 + 700 * Math.random(), q: 1.4, d: 0.028, v: 0.26, t }); if (i % 3 === 0) nota({ w: 'sine', f: 3400 + 1500 * Math.random(), f1: 2500 + 900 * Math.random(), d: 0.05, v: 0.06, t }); } },
  scava: () => { for (let i = 0; i < 2; i++) { const t = ora() + i * 0.17; fruscio({ f: 1900, f1: 700, q: 1.2, d: 0.1, v: 0.36, t }); fruscio({ f: 420, f1: 200, q: 0.8, d: 0.12, v: 0.3, t: t + 0.09 }); } },
  vampa: () => { fruscio({ f: 240, f1: 1500, q: 0.5, d: 0.34, a: 0.12, v: 0.42 }); fruscio({ f: 1500, f1: 160, q: 0.5, d: 0.8, v: 0.5, t: ora() + 0.3, eco: 0.3 }); nota({ w: 'sine', f: 110, f1: 32, d: 0.9, v: 0.5, t: ora() + 0.26 }); for (let i = 0; i < 9; i++) fruscio({ f: 2200 + 3600 * Math.random(), q: 5, d: 0.02, v: 0.2, t: ora() + 0.35 + Math.random() * 0.8 }); },
  caldo: n => { nota({ w: 0.25, f: 300 + 55 * (n || 1), f1: 330 + 60 * (n || 1), d: 0.08, v: 0.09 }); if (n >= 5) nota({ w: 0.25, f: 700, d: 0.09, v: 0.1, t: ora() + 0.1 }); },
  fresco: () => { fruscio({ f: 5200, f1: 7400, tipo: 'highpass', q: 0.4, d: 0.2, a: 0.02, v: 0.16 }); nota({ w: 'sine', f: 620, f1: 380, d: 0.12, v: 0.11 }); },
  cotto: () => { fruscio({ f: 900, f1: 3000, q: 0.7, d: 0.4, a: 0.05, v: 0.3 }); nota({ w: 'triangle', f: 640, f1: 610, d: 0.3, v: 0.2, t: ora() + 0.24, eco: 0.3 }); nota({ w: 'triangle', f: 1610, d: 0.16, v: 0.08, t: ora() + 0.24, eco: 0.3 }); },
  apre: () => { for (let i = 0; i < 3; i++) nota({ w: 'triangle', f: 330 + i * 120, f1: 520 + i * 150, d: 0.08, v: 0.2, t: ora() + i * 0.055 }); fruscio({ f: 700, f1: 1900, q: 1, d: 0.2, v: 0.2 }); },
  coccio: () => { for (let i = 0; i < 5; i++) { const t = ora() + i * 0.03 * (0.6 + Math.random()); fruscio({ f: 3200 + 2600 * Math.random(), q: 6, d: 0.025, v: 0.42, t }); nota({ w: 'triangle', f: 1500 + 1500 * Math.random(), d: 0.05, v: 0.08, t }); } },
  scatta: () => { fruscio({ f: 3800, q: 2, d: 0.03, v: 0.5 }); nota({ w: 'triangle', f: 900, f1: 240, d: 0.09, v: 0.35 }); nota({ w: 0.25, f: 1900, d: 0.05, v: 0.12, t: ora() + 0.02 }); fruscio({ f: 500, d: 0.08, v: 0.32, t: ora() + 0.03 }); },
  vite: () => { for (let i = 0; i < 4; i++) fruscio({ f: 420 + 90 * i, f1: 300 + 80 * i, q: 9, d: 0.07, v: 0.4, t: ora() + i * 0.07 }); nota({ w: 'sawtooth', f: 70, f1: 98, d: 0.3, v: 0.08, lp: 500 }); },
  timbro: () => { nota({ w: 'sine', f: 150, f1: 60, d: 0.12, v: 0.55 }); fruscio({ f: 700, f1: 200, q: 0.8, d: 0.07, v: 0.45 }); },
  passo: () => { const p = Math.random() * 60; fruscio({ f: 260 + p, q: 1.2, d: 0.07, v: 0.24 }); nota({ w: 'sine', f: 90 + p * 0.3, f1: 50, d: 0.07, v: 0.22 }); },
  gira: () => fruscio({ f: 700, f1: 380, d: 0.09, v: 0.06 }),
  no: () => { nota({ w: 0.5, f: 120, f1: 88, d: 0.12, v: 0.14 }); },
  muro: () => { fruscio({ f: 420, f1: 90, q: 0.5, d: 0.9, v: 0.32, eco: 0.4 }); for (let i = 0; i < 6; i++) fruscio({ f: 500 + 700 * Math.random(), d: 0.07, v: 0.3, t: ora() + 0.06 + i * 0.09 * Math.random() * 2 }); },
  rompi: () => { for (let i = 0; i < 5; i++) fruscio({ f: 900 + 900 * Math.random(), q: 2, d: 0.05, v: 0.4, t: ora() + i * 0.022 }); nota({ w: 'triangle', f: 170, f1: 70, d: 0.12, v: 0.35 }); },
  oro: () => { nota({ w: 0.25, f: hz(83), d: 0.07, v: 0.12 }); nota({ w: 0.25, f: hz(88), d: 0.24, v: 0.12, t: ora() + 0.065, eco: 0.2 }); },
  forziere: () => { fruscio({ f: 500, f1: 1100, q: 6, d: 0.28, v: 0.18 }); arp([62, 65, 69, 74, 77, 81], 0.25, 0.22, 0.1, 0.055, {}); },
  premio: () => arp([69, 74, 77, 81], 0.125, 0.4, 0.09, 0.07), premione: () => arp([62, 69, 74, 77, 81, 86, 89], 0.25, 0.6, 0.1, 0.085),
  prendi: () => { arp([74, 81, 86], 0.25, 0.26, 0.1, 0.045); nota({ w: 'triangle', f: hz(50), d: 0.3, v: 0.3 }); },
  colpito: n => { const k = Math.min(1, (n || 5) / 30); fruscio({ f: 1500 - 700 * k, f1: 300, q: 0.7, d: 0.09 + 0.08 * k, v: 0.38 + 0.25 * k }); nota({ w: 0.5, f: 210 - 70 * k, f1: 55, d: 0.1 + 0.08 * k, v: 0.24 + 0.16 * k }); },
  crit: () => { fruscio({ f: 2600, f1: 250, q: 0.6, d: 0.26, v: 0.7, eco: 0.3 }); nota({ w: 0.5, f: 330, f1: 45, d: 0.26, v: 0.4 }); nota({ w: 0.125, f: 1500, f1: 2600, d: 0.12, v: 0.12 }); },
  para: () => { nota({ w: 0.125, f: 720, f1: 610, d: 0.08, v: 0.13 }); nota({ w: 'triangle', f: 1240, d: 0.13, v: 0.1, eco: 0.2 }); fruscio({ f: 3200, d: 0.03, v: 0.2 }); },
  vuoto: () => fruscio({ f: 600, f1: 2600, q: 1.5, d: 0.13, v: 0.2 }),
  morte: () => { nota({ w: 0.5, f: 300, f1: 40, d: 0.34, v: 0.26 }); fruscio({ f: 900, f1: 120, d: 0.32, v: 0.4, eco: 0.3 }); },
  mortone: () => { for (let i = 0; i < 9; i++) { fruscio({ f: 300 + 900 * Math.random(), f1: 70, d: 0.4, v: 0.26, t: ora() + i * 0.13, eco: 0.4 }); nota({ w: 0.5, f: 200 - i * 14, f1: 30, d: 0.3, v: 0.16, t: ora() + i * 0.13 }); } },
  fulmine: () => { for (let i = 0; i < 4; i++) fruscio({ f: 5200, tipo: 'highpass', d: 0.03 + 0.03 * Math.random(), v: 0.32, t: ora() + i * 0.022 }); nota({ w: 'sawtooth', f: 1400, f1: 90, d: 0.12, v: 0.13 }); },
  congela: () => { arp([93, 98, 105, 100], 'sine', 0.35, 0.1, 0.035, { eco: 0.8 }); fruscio({ f: 6000, tipo: 'highpass', d: 0.2, v: 0.12 }); },
  st_brucia: () => fruscio({ f: 700, f1: 2400, q: 0.6, d: 0.22, v: 0.24 }), st_muffa: () => { for (let i = 0; i < 3; i++) nota({ w: 'sine', f: 220 + 90 * i, f1: 420 + 120 * i, d: 0.07, v: 0.14, t: ora() + i * 0.05 }); }, st_gelo: () => nota({ w: 'sine', f: 2100, f1: 2500, d: 0.16, v: 0.08, eco: 0.7 }), st_crepa: () => { fruscio({ f: 2200, q: 3, d: 0.04, v: 0.35 }); fruscio({ f: 1500, q: 3, d: 0.05, v: 0.3, t: ora() + 0.05 }); }, st_debito: () => { fruscio({ f: 3400, q: 4, d: 0.05, v: 0.2 }); fruscio({ f: 2800, q: 4, d: 0.08, v: 0.2, t: ora() + 0.07 }); },
  stato: () => fruscio({ f: 1300, f1: 500, q: 1, d: 0.13, v: 0.22 }),
  guardia: () => { nota({ w: 'triangle', f: 340, f1: 300, d: 0.12, v: 0.22 }); nota({ w: 0.125, f: 680, d: 0.09, v: 0.06, eco: 0.2 }); },
  cura: () => arp([72, 76, 79, 84], 'sine', 0.28, 0.13, 0.05), fiato: () => fruscio({ f: 500, f1: 1500, q: 0.8, d: 0.25, a: 0.09, v: 0.16 }),
  malanno: () => { nota({ w: 0.25, f: hz(58), d: 0.16, v: 0.12 }); nota({ w: 0.25, f: hz(57), d: 0.28, v: 0.12, t: ora() + 0.09 }); },
  topo: () => { nota({ w: 'sine', f: 2300, f1: 3100, d: 0.05, v: 0.1 }); nota({ w: 'sine', f: 2900, f1: 2100, d: 0.06, v: 0.1, t: ora() + 0.05 }); },
  dado: () => { for (let i = 0; i < 5; i++) fruscio({ f: 2400 + 900 * Math.random(), q: 5, d: 0.025, v: 0.42, t: ora() + i * 0.05 * (1 + i * 0.12) }); },
  carica: () => nota({ w: 0.25, f: 110, f1: 440, d: 0.32, v: 0.16 }), ricarica: () => { fruscio({ f: 1600, q: 3, d: 0.04, v: 0.4 }); fruscio({ f: 900, q: 3, d: 0.06, v: 0.45, t: ora() + 0.11 }); },
  stappa: () => { nota({ w: 'sine', f: 260, f1: 1150, d: 0.075, v: 0.6 }); fruscio({ f: 1400, d: 0.05, v: 0.45, t: ora() + 0.05 }); fruscio({ f: 5200, tipo: 'highpass', d: 0.35, v: 0.07, t: ora() + 0.08 }); },
  eco: () => { for (let i = 0; i < 3; i++) nota({ w: 0.25, f: hz(74 - i * 2), d: 0.18, v: 0.11 / (1 + i), t: ora() + i * 0.09, eco: 0.6 }); },
  ahi: n => { const k = Math.min(1, (n || 6) / 25); nota({ w: 'sine', f: 190, f1: 44, d: 0.24 + 0.1 * k, v: 0.42 + 0.12 * k }); fruscio({ f: 900, f1: 190, d: 0.16 + 0.1 * k, v: 0.24 + 0.14 * k }); },
  specchio: () => arp([88, 95, 100, 107], 'triangle', 0.25, 0.12, 0.025, { eco: 0.6 }),
  incontro: () => { arp([50, 56, 62, 68], 0.5, 0.2, 0.17, 0.045); fruscio({ f: 300, f1: 1800, d: 0.2, v: 0.25 }); },
  boss: () => { for (const m of [38, 39, 45, 50]) nota({ w: 'sawtooth', f: hz(m), d: 1.5, v: 0.1, a: 0.02, lp: 1300, eco: 0.5, tieni: 1 }); nota({ w: 'sine', f: 90, f1: 28, d: 1.1, v: 0.4 }); fruscio({ f: 200, f1: 60, d: 1, v: 0.22, eco: 0.4 }); },
  vinto: () => { [[62, 0], [66, 0.09], [69, 0.18], [74, 0.27]].forEach(([m, t]) => nota({ w: 0.25, f: hz(m + 5), d: t > 0.2 ? 0.5 : 0.12, v: 0.13, t: ora() + t, eco: 0.3 })); },
  sconfitta: () => [62, 61, 57, 53, 50].forEach((m, i) => nota({ w: 0.25, f: hz(m), d: i === 4 ? 1.7 : 0.36, v: 0.1, t: ora() + i * 0.28, eco: 0.6, vib: i === 4, tieni: 1 })),
  rialzati: () => arp([50, 57, 62, 66, 69, 74, 78], 0.25, 0.7, 0.12, 0.07), scale: () => { for (let i = 0; i < 5; i++) { fruscio({ f: 300 - i * 25, q: 1.2, d: 0.08, v: 0.3, t: ora() + i * 0.13 }); nota({ w: 'sine', f: 95 - i * 8, f1: 45, d: 0.08, v: 0.25, t: ora() + i * 0.13 }); } },
  scoppio: () => { fruscio({ f: 1400, f1: 70, q: 0.4, d: 0.55, v: 0.5, eco: 0.3 }); nota({ w: 'sine', f: 160, f1: 26, d: 0.5, v: 0.5 }); },
  arriva: () => { nota({ w: 'sine', f: 130, f1: 420, d: 0.14, v: 0.28 }); fruscio({ f: 600, f1: 1500, q: 2, d: 0.13, v: 0.2 }); }, fineturno: () => { nota({ w: 'triangle', f: 196, d: 0.07, v: 0.24 }); nota({ w: 'triangle', f: 147, d: 0.12, v: 0.24, t: ora() + 0.07 }); },
};
export function fx(n, v) { if (!cx || !imp.suoni || cx.state !== 'running') return; const f = FX[n] || (n.startsWith('st_') ? FX.stato : null); try { f?.(v); } catch { } }
export const tocco = () => { if (cx && imp.suoni && cx.state === 'running') nota({ w: 0.25, f: 620, f1: 540, d: 0.035, v: 0.05 }); };
const ARM = {
  falcetto: () => fruscio({ f: 900, f1: 3800, q: 1.6, d: 0.1, v: 0.3 }), mazzuolo: () => fruscio({ f: 260, f1: 900, q: 1, d: 0.2, v: 0.4 }), cavatappi: () => { for (let i = 0; i < 3; i++) nota({ w: 'sawtooth', f: 520 + i * 160, f1: 700 + i * 160, d: 0.045, v: 0.07, t: ora() + i * 0.04 }); },
  balestra: () => { nota({ w: 'sine', f: 300, f1: 1000, d: 0.05, v: 0.45 }); fruscio({ f: 2400, d: 0.06, v: 0.25 }); }, registro: () => { fruscio({ f: 3600, q: 5, d: 0.06, v: 0.22 }); fruscio({ f: 3000, q: 5, d: 0.09, v: 0.22, t: ora() + 0.07 }); }, nocche: () => fruscio({ f: 1200, f1: 500, q: 1, d: 0.05, v: 0.28 }), scudone: () => fruscio({ f: 180, f1: 420, q: 1, d: 0.14, v: 0.45 }), lancetta: () => fruscio({ f: 3000, f1: 6500, q: 2.5, d: 0.08, v: 0.24 }),
  maschere: () => { nota({ w: 0.25, f: 420, f1: 610, d: 0.09, v: 0.16, lp: 2200 }); fruscio({ f: 700, f1: 2300, q: 1.2, d: 0.12, v: 0.24 }); }, pugnale: () => { fruscio({ f: 3000, f1: 6200, q: 2.4, d: 0.07, v: 0.26 }); nota({ w: 'triangle', f: 2100, f1: 1700, d: 0.05, v: 0.12 }); }, bacchetta: () => { for (let i = 0; i < 2; i++) nota({ w: 'triangle', f: 1500 + i * 250, d: 0.035, v: 0.3, t: ora() + i * 0.075 }); }, candelabro: () => fruscio({ f: 420, f1: 1900, q: 0.7, d: 0.2, v: 0.28 }),
  pistoni: () => { for (let i = 0; i < 2; i++) { fruscio({ f: 700, f1: 240, q: 0.9, d: 0.06, v: 0.34, t: ora() + i * 0.07 }); nota({ w: 'triangle', f: 150, f1: 70, d: 0.06, v: 0.3, t: ora() + i * 0.07 }); } fruscio({ f: 5200, tipo: 'highpass', d: 0.16, v: 0.08, t: ora() + 0.12 }); }, bisturi: () => { fruscio({ f: 4200, f1: 7800, q: 3, d: 0.07, v: 0.24 }); nota({ w: 'triangle', f: 2600, f1: 2200, d: 0.08, v: 0.08 }); }, trapano: () => { nota({ w: 'sawtooth', f: 240, f1: 620, d: 0.22, v: 0.08, lp: 2800, tieni: 1 }); fruscio({ f: 3000, q: 3, d: 0.2, v: 0.14 }); }, defibrillatore: () => { nota({ w: 0.25, f: 300, f1: 1500, d: 0.16, v: 0.12 }); for (let i = 0; i < 3; i++) fruscio({ f: 5200, tipo: 'highpass', d: 0.03, v: 0.3, t: ora() + 0.14 + i * 0.03 }); nota({ w: 'sine', f: 110, f1: 40, d: 0.2, v: 0.45, t: ora() + 0.16 }); },
  pennello: () => { fruscio({ f: 700, f1: 2300, q: 0.8, d: 0.14, a: 0.02, v: 0.3 }); },
  spatola: () => { fruscio({ f: 1900, f1: 900, q: 1.6, d: 0.15, v: 0.32 }); nota({ w: 'triangle', f: 900, f1: 760, d: 0.07, v: 0.12 }); nota({ w: 'sine', f: 170, f1: 90, d: 0.1, v: 0.26, t: ora() + 0.09 }); },
  bomboletta: () => { fruscio({ f: 5400, f1: 4600, tipo: 'highpass', q: 0.5, d: 0.3, a: 0.02, v: 0.24 }); for (let i = 0; i < 2; i++) fruscio({ f: 2600, q: 7, d: 0.016, v: 0.4, t: ora() + i * 0.05 }); },
  cavalletto: () => { for (let i = 0; i < 2; i++) fruscio({ f: 700 + i * 300, f1: 2500, q: 0.8, d: 0.11, a: 0.015, v: 0.28, t: ora() + i * 0.1 }); nota({ w: 'triangle', f: 1040, d: 0.2, v: 0.07, eco: 0.5 }); },
  terminale: () => { fruscio({ f: 1900, q: 1.4, d: 0.05, v: 0.36 }); for (let i = 0; i < 3; i++) fruscio({ f: 3000 + 900 * Math.random(), q: 4, d: 0.018, v: 0.34, t: ora() + 0.03 + i * 0.03 }); nota({ w: 'triangle', f: 240, f1: 170, d: 0.05, v: 0.2 }); },
  mouse: () => { for (let i = 0; i < 2; i++) { fruscio({ f: 3400, q: 6, d: 0.012, v: 0.6, t: ora() + i * 0.1 }); fruscio({ f: 2100, q: 6, d: 0.014, v: 0.46, t: ora() + i * 0.1 + 0.03 }); } },
  chiavetta: () => { fruscio({ f: 1500, q: 3, d: 0.03, v: 0.5 }); nota({ w: 'triangle', f: 420, f1: 330, d: 0.05, v: 0.24 }); fruscio({ f: 900, q: 3, d: 0.03, v: 0.36, t: ora() + 0.07 }); },
  assistente: () => { [76, 83, 88].forEach((m, i) => nota({ w: 'sine', f: hz(m), d: 0.16, v: 0.13, t: ora() + i * 0.045, eco: 0.5 })); fruscio({ f: 5200, tipo: 'highpass', d: 0.1, v: 0.06 }); },
  becher: () => { nota({ w: 'triangle', f: 1750, f1: 1500, d: 0.07, v: 0.16, eco: 0.2 }); fruscio({ f: 900, f1: 2100, q: 1.3, d: 0.11, v: 0.24 }); },
  contagocce: () => { nota({ w: 'sine', f: 900, f1: 1500, d: 0.05, v: 0.24 }); nota({ w: 'sine', f: 620, f1: 340, d: 0.07, v: 0.2, t: ora() + 0.06, eco: 0.5 }); },
  pentola: () => { nota({ w: 'triangle', f: 310, f1: 250, d: 0.16, v: 0.26 }); nota({ w: 0.125, f: 930, d: 0.09, v: 0.06, eco: 0.3 }); fruscio({ f: 5600, tipo: 'highpass', d: 0.12, v: 0.09, t: ora() + 0.04 }); },
  gemelli: () => { for (let i = 0; i < 2; i++) { nota({ w: 'triangle', f: 1750 + i * 420, f1: 1500 + i * 400, d: 0.07, v: 0.15, t: ora() + i * 0.075, eco: 0.25 }); fruscio({ f: 900 + i * 300, f1: 2100, q: 1.3, d: 0.09, v: 0.2, t: ora() + i * 0.075 }); } },
  campanaccio: () => { nota({ w: 'triangle', f: 880, d: 0.6, v: 0.2, eco: 0.4 }); nota({ w: 'sine', f: 2420, d: 0.35, v: 0.09, eco: 0.4 }); }, dadi: () => { },
  scopa: () => { for (let i = 0; i < 2; i++) fruscio({ f: 1500, f1: 3400, q: 0.7, d: 0.13, a: 0.02, v: 0.3, t: ora() + i * 0.09 }); }, rabdomante: () => { fruscio({ f: 900, f1: 1700, q: 1, d: 0.09, v: 0.24 }); [74, 79, 86].forEach((m, i) => nota({ w: 'sine', f: hz(m), d: 0.16, v: 0.13, t: ora() + i * 0.05, eco: 0.4 })); },
  cassetta: () => { nota({ w: 'triangle', f: 980, f1: 720, d: 0.08, v: 0.2 }); fruscio({ f: 2600, q: 3, d: 0.05, v: 0.34 }); nota({ w: 'triangle', f: 1480, f1: 1300, d: 0.1, v: 0.12, t: ora() + 0.05 }); }, primo: () => { fruscio({ f: 1200, f1: 3600, q: 0.7, d: 0.16, a: 0.02, v: 0.3 }); for (let i = 0; i < 3; i++) nota({ w: 'sine', f: 330 + i * 90, f1: 250 + i * 80, d: 0.26, v: 0.1, t: ora() + 0.05 + i * 0.05, eco: 0.6 }); },
  cucite: () => { nota({ w: 0.25, f: 420, f1: 640, d: 0.07, v: 0.15, lp: 2200 }); nota({ w: 0.25, f: 640, f1: 420, d: 0.08, v: 0.13, lp: 2200, t: ora() + 0.08 }); fruscio({ f: 700, f1: 2300, q: 1.2, d: 0.12, v: 0.22 }); }, piuma: () => { fruscio({ f: 2600, f1: 5200, q: 1.4, d: 0.12, a: 0.03, v: 0.2 }); nota({ w: 'triangle', f: 2200, d: 0.05, v: 0.12, t: ora() + 0.06 }); nota({ w: 'triangle', f: 2600, d: 0.05, v: 0.1, t: ora() + 0.11 }); },
  tremaschere: () => { nota({ w: 0.25, f: 480, f1: 700, d: 0.09, v: 0.15, lp: 2400 }); fruscio({ f: 800, f1: 2500, q: 1.2, d: 0.13, v: 0.24 }); }, porcellana: () => { fruscio({ f: 700, f1: 2300, q: 1.2, d: 0.12, v: 0.2 }); [79, 83, 88].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.24, v: 0.11, t: ora() + i * 0.035, eco: 0.5 })); },
  flebo: () => { nota({ w: 'triangle', f: 1250, f1: 1050, d: 0.09, v: 0.18 }); nota({ w: 'sine', f: 760, f1: 380, d: 0.09, v: 0.24, t: ora() + 0.07 }); }, vapore: () => { for (let i = 0; i < 3; i++) { fruscio({ f: 700, f1: 240, q: 0.9, d: 0.05, v: 0.34, t: ora() + i * 0.055 }); nota({ w: 'triangle', f: 150, f1: 70, d: 0.05, v: 0.3, t: ora() + i * 0.055 }); } fruscio({ f: 4600, tipo: 'highpass', d: 0.26, v: 0.12, t: ora() + 0.14 }); }, braccio: () => { nota({ w: 'triangle', f: 180, f1: 80, d: 0.14, v: 0.4 }); fruscio({ f: 420, f1: 200, q: 0.8, d: 0.14, v: 0.34 }); fruscio({ f: 1600, q: 2, d: 0.05, v: 0.2, t: ora() + 0.07 }); },
  beuta: () => { nota({ w: 'triangle', f: 1750, f1: 1500, d: 0.07, v: 0.16, eco: 0.2 }); for (let i = 0; i < 3; i++) nota({ w: 'sine', f: 520 + i * 160, f1: 900 + i * 160, d: 0.05, v: 0.14, t: ora() + 0.05 + i * 0.04 }); }, alambicco: () => { nota({ w: 'triangle', f: 700, f1: 620, d: 0.14, v: 0.16, eco: 0.3 }); nota({ w: 'sine', f: 1300, f1: 700, d: 0.06, v: 0.2, t: ora() + 0.1 }); }, athanor: () => { fruscio({ f: 500, f1: 1700, q: 0.7, d: 0.24, a: 0.03, v: 0.32 }); nota({ w: 'triangle', f: 330, f1: 440, d: 0.2, v: 0.16, eco: 0.4 }); },
  portatile: () => { for (let i = 0; i < 5; i++) fruscio({ f: 3000 + 900 * Math.random(), q: 4, d: 0.016, v: 0.34, t: ora() + i * 0.028 }); nota({ w: 'sine', f: hz(88), d: 0.08, v: 0.1, t: ora() + 0.15 }); }, rack: () => { nota({ w: 'sawtooth', f: 120, f1: 160, d: 0.22, v: 0.06, lp: 900, tieni: 1 }); for (let i = 0; i < 3; i++) nota({ w: 0.25, f: 1400 + 300 * (i % 2), d: 0.03, v: 0.08, t: ora() + i * 0.05 }); }, falena: () => { for (let i = 0; i < 5; i++) fruscio({ f: 900 + 300 * (i % 2), q: 2.4, d: 0.025, v: 0.26, t: ora() + i * 0.035 }); nota({ w: 'triangle', f: 1600, f1: 1450, d: 0.07, v: 0.12 }); },
  carboncino: () => { for (let i = 0; i < 3; i++) fruscio({ f: 2400 + i * 300, f1: 3200, q: 1.6, d: 0.05, a: 0.01, v: 0.3, t: ora() + i * 0.055 }); }, dittico: () => { for (let i = 0; i < 2; i++) { fruscio({ f: 700, f1: 2300, q: 0.8, d: 0.12, a: 0.02, v: 0.26, t: ora() + i * 0.11 }); nota({ w: 'triangle', f: 420 - i * 70, d: 0.05, v: 0.16, t: ora() + i * 0.11 }); } }, ignoto: () => { fruscio({ f: 700, f1: 3000, q: 0.8, d: 0.18, a: 0.02, v: 0.28 }); [76, 81, 88].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.2, v: 0.09, t: ora() + i * 0.045, eco: 0.5 })); },
};
export function azione(a, id) { if (!cx || !imp.suoni || cx.state !== 'running') return; if (a === 'incanto') arp([81, 88, 93], 0.125, 0.3, 0.08, 0.04, { eco: 0.7 }); else if (a === 'mano') fruscio({ f: 500, f1: 900, q: 1, d: 0.07, v: 0.16 }); else ARM[id]?.(); }
export function nemico(t, boss) { if (!cx || !imp.suoni || cx.state !== 'running') return; const b = boss ? 0.55 : 1, r = 0.9 + Math.random() * 0.25; if (t === 'att') nota({ w: 'sawtooth', f: 190 * b * r, f1: 85 * b, d: 0.17, v: 0.16, lp: 1100 }); else if (t === 'mal') { nota({ w: 0.25, f: 330 * b * r, f1: 210 * b, d: 0.2, v: 0.12 }); nota({ w: 0.25, f: 350 * b * r, f1: 220 * b, d: 0.2, v: 0.08 }); } else if (t === 'car') nota({ w: 'sawtooth', f: 60 * b, f1: 240 * b, d: 0.4, v: 0.16, lp: 900 }); else if (t === 'dif') FX.guardia(); else nota({ w: 0.5, f: 150 * b * r, f1: 260 * b, d: 0.18, v: 0.12, lp: 1300 }); }
