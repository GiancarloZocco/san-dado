// La visuale: corridoi in prima persona a bassa risoluzione, con luci e nebbia fatte
// sulla tavolozza (come nei giochi di trent'anni fa), e i nemici in combattimento.
import { ATL } from './atlante.js';
import { DIR, cella } from './mappa.js';
import { NEMICI } from './nemici.js';
import { MURI_C, MURI_QUI } from './campanile.js';
import { MURI_I, MURI_QUI as MURI_INF } from './inferno.js';
import { MURI_P, MURI_QUI as MURI_PAR } from './paradiso.js';
import { MURI_R, MURI_QUI as MURI_RI } from './riapertura.js';
import { STANZE_K } from './coppia_vista.js';
import { STANZE_S } from './sarta_vista.js';
import { STANZE_L, alone } from './lampionaio_vista.js';
import { STANZE_Q } from './custode_vista.js';

export const PAL = ATL.pal.map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
export const IDX = {}; ATL.pal.forEach((h, i) => { IDX[h] = i; });
const LUCE_DA = 85, LUCE_A = 92, OMBRE = 6; // OMBRE: gradini tra luce fredda e luce calda
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47), LISCIO = new Array(16).fill(0);
const ANGOLO = 0.2, OMBRA = Float32Array.from({ length: 64 }, (_, k) => { const f = k / 63; return 1 - 0.3 * Math.max(0, 1 - f / 0.13) - 0.34 * Math.max(0, 1 - (1 - f) / 0.1); }); // il muro è più scuro dove tocca il soffitto, il pavimento e gli angoli
export const AMB = [
  { muri: [['mattoni', 'mattoni3', 'mattoni', 'mattoni4'], 'mattoni', 'mattoni', 'mattoni2', 'botti', 'bottiglie'], crepa: 'crepa', pav: 'pavc', sof: 'sofc', neb: [14, 8, 18], cald: [1.1, 0.98, 0.84], polv: [255, 214, 150] },
  { muri: ['roccia', 'roccia', 'roccia', 'roccia', 'puntelli', 'roccia2'], crepa: 'crepag', pav: 'pavg', sof: 'sofg', neb: [6, 13, 20], cald: [1.08, 0.98, 0.88], polv: [150, 235, 200] },
  { muri: ['fossa', 'fossa', 'fossa', 'teschi', 'nicchia', 'fossa'], crepa: 'crepaf', pav: 'pavf', sof: 'soff', neb: [10, 6, 18], cald: [1.08, 0.96, 0.9], polv: [214, 150, 255] },
  { muri: ['osteria', 'osteria', 'bottiglieo', 'osteria', 'bottio', 'porta'], crepa: 'osteria', pav: 'sofc', sof: 'sofc', neb: [22, 10, 12], cald: [1.12, 0.98, 0.8], polv: [255, 214, 150] },
  { muri: ['palchetti', 'palchetti', 'palchetti', 'palchetti', 'palchetti', 'palchetti'], crepa: 'sipario', pav: 'tavolato', sof: 'sofc', neb: [26, 6, 14], cald: [1.12, 0.98, 0.84], polv: [255, 224, 170] }, // il teatrino
  { muri: ['piastrelle', 'piastrelle', 'piastrelle', 'barattoli', 'barattoli', 'piastrelle'], crepa: 'piastrelle', pav: 'pavs', sof: 'soff', neb: [6, 16, 18], cald: [1.04, 1.02, 0.92], polv: [200, 255, 230] }, // la sala operatoria
  { muri: ['ampolle', 'lavagna', 'lavagna', 'ampolle', 'ampolle', 'lavagna'], crepa: 'ampolle', pav: 'tavolato', sof: 'soff', neb: [16, 8, 24], cald: [1.08, 0.98, 0.94], polv: [190, 255, 150] }, // il laboratorio
  { muri: ['server', 'schermi', 'server', 'server', 'schermi', 'server'], crepa: 'server', pav: 'griglia', sof: 'soff', neb: [4, 14, 16], cald: [1.0, 1.04, 0.98], polv: [140, 255, 170] }, // la stanza dei server
  { muri: ['quadri', 'galleria', 'quadri', 'galleria', 'quadri', 'galleria'], crepa: 'galleria', pav: 'parquet', sof: 'sofc', neb: [20, 12, 16], cald: [1.1, 1.0, 0.88], polv: [255, 232, 180] }, // la galleria
  { muri: ['refrattari', 'refrattari', 'refrattari', 'scaffali', 'bocca', 'refrattari'], crepa: 'crepafo', pav: 'cotto', sof: 'sofo', neb: [24, 9, 6], cald: [1.14, 0.96, 0.8], polv: [255, 170, 90], cose: { barile0: ['giara0', 0.54], barile1: ['giara1', 0.54], decoro0: ['cocci', 0.24], decoro1: ['legna', 0.28], decoro2: ['pumetto', 0.4] } }, // la fornace
  { muri: ['assiti', 'assiti', 'assiti', 'tendone', 'luminaria', 'banco'], crepa: 'crepafe', pav: 'chianche', sof: 'cielo', neb: [15, 11, 36], cald: [1.1, 0.98, 0.94], polv: [255, 170, 210], cose: { barile0: ['cassetta', 0.42], barile1: ['sacco', 0.46], decoro0: ['coriandoli', 0.2], decoro1: ['peluche', 0.36], decoro2: ['mazzetto', 0.78] } }, // la festa
];
AMB[20] = { muri: ['dannata', 'dannata', 'dannata2', 'dannata', 'dannata2', 'dannata2'], crepa: 'dannata', pav: 'cotto', sof: 'soff', neb: [30, 5, 8], cald: [1.16, 0.92, 0.8], polv: [255, 120, 60] }; // dal Ragioniere, dietro la porta rossa
AMB[21] = { muri: ['nuvole', 'nuvole', 'nuvole2', 'nuvole2', 'nuvole', 'nuvole2'], crepa: 'nuvole', pav: 'nubi', sof: 'celeste', neb: [96, 116, 140], cald: [1.06, 1.04, 0.98], polv: [255, 250, 220] }; // dal Turnista, dietro la porta bianca
AMB[MURI_QUI] = MURI_C; // il Campanile
AMB[MURI_INF] = MURI_I; // l'Inferno
AMB[MURI_PAR] = MURI_P; // il Paradiso
MURI_RI.forEach((k, i) => { AMB[k] = MURI_R[i]; }); // la Riapertura, un piano per volta
AMB[21].chiaro = AMB[MURI_PAR].chiaro = 1; // posti bianchi: niente scintille scure
Object.assign(AMB, STANZE_K, STANZE_S);
Object.assign(AMB, STANZE_L);
Object.assign(AMB, STANZE_Q);
export const figuraDi = e => e.fig || e.id; // chi si apre, si cuoce o si trasforma cambia disegno
// Due serie di disegni: la 1 a pixel grossi, la 2 al doppio della definizione (stesse posizioni, raddoppiate).
const serie = {}; let G = null, colori = [], LIV = 16;
const hash = (a, b, c = 0) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

async function foglio(urls) { // un disegno alto è spezzato in più immagini: qui si riattaccano, una striscia alla volta (i telefoni non reggono tele enormi)
  const m = new Map(); PAL.forEach((p, i) => { if (i) m.set(p[0] << 16 | p[1] << 8 | p[2], i); });
  const ims = await Promise.all(urls.map(async u => { const im = new Image(); im.src = u; await im.decode(); return im; })), w = ims[0].width, h = ims.reduce((n, im) => n + im.height, 0), a = new Uint8Array(w * h), c = document.createElement('canvas'), F = 1024; let i = 0;
  c.width = w; c.height = Math.min(F, h); const x = c.getContext('2d', { willReadFrequently: true });
  for (const im of ims) for (let y = 0; y < im.height; y += F) {
    const r = Math.min(F, im.height - y); x.clearRect(0, 0, w, c.height); x.drawImage(im, 0, y, w, r, 0, 0, w, r); const d = x.getImageData(0, 0, w, r).data; let uk = -1, ui = 0;
    for (let j = 0; j < d.length; i++, j += 4) { if (d[j + 3] < 128) continue; const k = d[j] << 16 | d[j + 1] << 8 | d[j + 2]; if (k !== uk) { uk = k; ui = m.get(k) ?? vicino(d[j], d[j + 1], d[j + 2]); } a[i] = ui; }
  }
  return { a, w, h };
}
function vicino(r, g, b, spento) { let m = 1e9, k = 1; for (let i = 1; i < PAL.length; i++) { if (spento && i >= LUCE_DA && i <= LUCE_A) continue; const p = PAL[i], d = (p[0] - r) ** 2 * 0.9 + (p[1] - g) ** 2 * 1.4 + (p[2] - b) ** 2 * 0.7; if (d < m) { m = d; k = i; } } return k; }
// versioni rimpicciolite dei muri, per le superfici lontane: senza, i pavimenti sfarfallano
function piccole(t, n) {
  const liv = [t], memo = new Map();
  while (n > 16) {
    const m = n >> 1, u = new Uint8Array(m * m);
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      let r = 0, g = 0, b = 0, acceso = 0; for (let q = 0; q < 4; q++) { const c = t[(y * 2 + (q >> 1)) * n + x * 2 + (q & 1)], p = PAL[c]; r += p[0]; g += p[1]; b += p[2]; if (c >= LUCE_DA && c <= LUCE_A) acceso = c; }
      const k = (r >> 4) << 16 | (g >> 4) << 8 | b >> 4; let v = acceso && hash(x, y, 3) < 0.5 ? acceso : memo.get(k); if (!v) memo.set(k, v = vicino(r / 4, g / 4, b / 4, true)); u[y * m + x] = v;
    }
    liv.push(u); t = u; n = m;
  }
  return liv;
}
export async function carica(R, passo) {
  if (serie[R]) return serie[R];
  const base = R === 2 ? 'img2/' : 'img/', nomi = ['nemici', 'mondo', 'muri', 'icone'], g = { R, T: 64 * R, f: {}, muri: {} }; let fatti = 0;
  await Promise.all(nomi.map(async n => { g.f[n] = await foglio(Array.from({ length: ATL.parti?.[n] || 1 }, (_, k) => `${base}${n}${k ? k + 1 : ''}.png`)); passo?.(++fatti / nomi.length); }));
  const T = g.T, F = g.f.muri;
  for (const k in ATL.muri) { const i = ATL.muri[k], t = new Uint8Array(T * T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) t[y * T + x] = F.a[((i >> 3) * T + y) * F.w + (i & 7) * T + x]; g.muri[k] = piccole(t, T); }
  return serie[R] = g;
}
function tinte(morbide, gamma) { // quanto resta di ogni colore a ogni livello di luce
  LIV = morbide ? 56 : 16;
  colori = AMB.map(z => Array.from({ length: OMBRE }, (_, w) => {
    const m = new Uint32Array(LIV * 128), c = w / (OMBRE - 1), q = [0.95, 0.98, 1.06].map((v, i) => v + (z.cald[i] - v) * c), luce = v => 255 * Math.pow(Math.min(255, Math.max(0, v)) / 255, 1 / gamma) | 0;
    for (let l = 0; l < LIV; l++) for (let i = 0; i < PAL.length; i++) {
      const p = PAL[i]; let r, g, b;
      if (i >= LUCE_DA && i <= LUCE_A) [r, g, b] = p;
      else {
        const f = Math.pow(l / (LIV - 1), 1.05), fr = 1 - f;
        r = z.neb[0] * fr + p[0] * f * q[0]; g = z.neb[1] * fr + p[1] * f * q[1]; b = z.neb[2] * fr + p[2] * f * q[2];
        if (!morbide && l < LIV - 1) { const s = PAL[vicino(r, g, b)]; r = r * 0.35 + s[0] * 0.65; g = g * 0.35 + s[1] * 0.65; b = b * 0.35 + s[2] * 0.65; }
      }
      m[l * 128 + i] = 0xff000000 | luce(b) << 16 | luce(g) << 8 | luce(r);
    }
    return m;
  }));
}
// I ritratti che prendono vita sono gli stessi nemici, ridipinti con pochi colori: a ogni carattere la sua gamma, dal più scuro al più chiaro.
const GAMME = { argento: ['14121e', '2b3040', '4a5363', '76828f', 'aab6b8', 'fffbe6'], oro: ['26091c', '7a2a14', 'bb4c16', 'fbc447', 'ffe45c', 'fffbe6'], fondo: ['0a060e', '1b1230', '232038', '432460', '9350ad', 'e8ff9a'], morde: ['432430', '7f1b38', 'b5323f', 'ff9a2e', 'ffe45c', 'fffbe6'], sciame: ['1b1230', '5f2f8a', '9350ad', 'cc86c6', 'f3b0a0', 'fffbe6'], scudo: ['1b1230', '232c68', '3f63b5', '5c88cf', '98c3ec', 'fffbe6'], veleno: ['1b1230', '1c3a2e', '5f8a3f', '9db650', 'ffe45c', 'fffbe6'], scotta: ['1b1230', '7f1b38', 'bb4c16', 'ff9a2e', 'ffe45c', 'fffbe6'], gela: ['1b1230', '232c68', '2f7f86', '7df9ff', 'c3e6f5', 'fffbe6'] }, tele = {};
export function gamma(k) { // da ogni colore della tavolozza al colore dipinto
  if (tele[k]) return tele[k]; const g = GAMME[k].map(h => vicino(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16))), m = new Uint8Array(PAL.length);
  PAL.forEach((p, i) => { const l = (p[0] * 0.35 + p[1] * 0.5 + p[2] * 0.15) / 255; m[i] = i ? g[Math.min(5, Math.floor(Math.pow(l, 0.8) * 6.2))] : 0; }); return tele[k] = m;
}
// Le lampadine del Rosone, del colore della mossa che lo cura: 1 Colpo, 2 Tecnica, 3 Mancina.
const CRISTALLI = Array.from({ length: 16 }, (_, k) => { // il Cuore di Cristallo: ogni cristallo rotto diventa ardesia
  const m = new Uint8Array(PAL.length); for (let i = 0; i < m.length; i++) m[i] = i;
  [[87, 13], [86, 43], [89, 19], [88, 31]].forEach(([c, da], j) => { if (k >> j & 1) return; m[c] = 62; [61, 61, 62, 62, 63, 64].forEach((q, n) => { m[da + n] = q; }); }); return m;
});
const LUCI = [87, 86, 89].map(n => { const m = new Uint8Array(PAL.length); for (let i = 0; i < m.length; i++) m[i] = i === 90 || i === 92 || i === 85 ? n : i; return m; });
const crudi = PAL.map(p => 0xff000000 | p[2] << 16 | p[1] << 8 | p[0]);
export const muro = k => G?.muri[k]?.find(t => t.length === 4096); // la trama di un muro, 64 per 64
export const tintaDi = e => (e.id === 'fondo' && e.fig ? gamma('fondo') : e.id === 'cristallo' ? CRISTALLI[(e.st?.cri || 0) & 15] : LUCI[(e.st?.luce || 0) - 1]) || null;
export const ALONE = typeof document === 'undefined' ? null : (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,170,80,1)'); g.addColorStop(0.25, 'rgba(255,130,50,.5)'); g.addColorStop(0.6, 'rgba(220,80,40,.14)'); g.addColorStop(1, 'rgba(200,60,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return c; })();

export class Vista {
  // W e H sono le misure "logiche" (sempre a pixel grossi); la tela vera ne ha R volte tante
  constructor(canvas) { this.cv = canvas; this.cx = canvas.getContext('2d', { alpha: false }); this.W = 0; this.H = 0; this.R = 1; this.t = 0; this.part = []; this.lampi = []; this.tagli = []; this.aloni = []; this.scossa = 0; this.velo = null; this.zona = 0; this.att = new Map(); this.calmo = false; this.morbide = true; this.pieni = true; this.punti = LISCIO; }
  get quieto() { return this.calmo || !this.pieni; }
  veste(o) { // {R definizione, morbide, gamma, pieni}: va chiamata dopo aver caricato i disegni
    G = serie[o.R]; this.R = o.R; this.gamma = o.gamma; if (this.lato) this.lato.set = null; this.morbide = o.morbide; this.pieni = o.pieni; this.punti = o.morbide ? LISCIO : BAY; tinte(o.morbide, o.gamma); this.BW = 0; if (this.mis) this.misura(...this.mis);
  }
  misura(cw, ch) {
    this.mis = [cw, ch]; const R = this.R, dpr = Math.min(4, window.devicePixelRatio || 1), k = Math.max(1, Math.round(cw * dpr / (cw > 620 ? 268 : 184)));
    const W = Math.ceil(cw * dpr / k), H = Math.ceil(ch * dpr / k);
    this.cv.style.width = W * k / dpr + 'px'; this.cv.style.height = H * k / dpr + 'px'; this.px = k / dpr;
    if (W === this.W && H === this.H && this.BW === W * R) return;
    this.W = W; this.H = H; this.BW = this.cv.width = W * R; this.BH = this.cv.height = H * R; this.im = this.cx.createImageData(this.BW, this.BH); this.b = new Uint32Array(this.im.data.buffer); this.z = new Float32Array(this.BW);
  }
  // luce delle torce, che non passa i muri
  luci(m) {
    if (m._luce) return m._luce;
    const L = new Float32Array(m.w * m.h);
    const sorg = m.torce.map(t => [t.x, t.y, 1]).concat(m.cose.filter(c => c.t === 'fontana' || c.t === 'mercante' || c.t === 'oste' || c.t === 'scale').map(c => [c.x, c.y, 0.55]));
    for (const [sx, sy, f] of sorg) {
      const q = [[sx, sy, 0]], v = new Set([sy * m.w + sx]);
      while (q.length) { const [x, y, d] = q.shift(); L[y * m.w + x] = Math.min(1.15, L[y * m.w + x] + f * 0.8 / (1 + d * d * 0.7)); if (d < 4) for (const [dx, dy] of DIR) { const a = x + dx, b = y + dy, k = b * m.w + a; if (!v.has(k) && cella(m, a, b) === 0) { v.add(k); q.push([a, b, d + 1]); } } }
    }
    const V = new Float32Array((m.w + 1) * (m.h + 1));
    for (let y = 0; y <= m.h; y++) for (let x = 0; x <= m.w; x++) { let s = 0, n = 0; for (const [a, b] of [[x, y], [x - 1, y], [x, y - 1], [x - 1, y - 1]]) if (cella(m, a, b) === 0) { s += L[b * m.w + a]; n++; } V[y * (m.w + 1) + x] = n ? s / n * (1 - 0.07 * (4 - n)) : 0; } // negli angoli la luce arriva meno
    Object.defineProperty(m, '_luce', { value: V, enumerable: false, configurable: true, writable: true });
    return V;
  }
  muroDi(m, x, y, f) { return this.trama(this.nomeMuro(m, x, y, f)); }
  // la trama di un muro o del pavimento. Un posto può ridipingerla: il 2010 usa le stesse assi di Oggi, ma bianche, con il pavimento viola
  trama(n) {
    const t = AMB[this.zona].tinta; if (!t) return G.muri[n]; n = t.al?.[n] || n; const k = `${n}~${this.zona}`; if (G.muri[k]) return G.muri[k];
    const g = (t[n] || t.muro).map(h => vicino(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), true)), m = PAL.map((p, i) => i && p[0] > p[2] + 12 && p[0] > p[1] * 1.08 && !(i >= LUCE_DA && i <= LUCE_A) ? g[Math.min(g.length - 1, Math.floor(Math.pow((p[0] * 0.35 + p[1] * 0.5 + p[2] * 0.15) / 255, 0.7) * g.length))] : i);
    return G.muri[k] = G.muri[n].map(l => l.map(i => m[i]));
  }
  nomeMuro(m, x, y, f) {
    const z = AMB[this.zona]; if (m.c[y * m.w + x] === 2) return z.crepa;
    const h = hash(x, y, f + 7), k = m.muriFissi?.[x + ',' + y + ',' + f]; if (k) return k;
    const q = z.muri[h < 0.68 ? 0 : h < 0.8 ? 3 : h < 0.9 ? 4 : 5]; return Array.isArray(q) ? q[Math.floor(hash(y, x, f + 3) * q.length)] : q; // un posto può averne due che si danno il cambio
  }
  // disegna il mondo visto da (px,py) guardando verso l'angolo ang (0 = nord, in senso orario)
  mondo(m, px, py, ang, o = {}) {
    if (this.passeggia && AMB[this.zona].stile > 1 && !o.piatto && this.passeggia.disegna(m, px, py, ang, o)) { this.tre = true; return; } this.tre = false; // gli ultimi due piani della Riapertura si girano in 3D
    const { BW: W, BH: H, b, z, R } = this, zona = AMB[this.zona], cm = colori[this.zona], V = this.luci(m), w1 = m.w + 1, T = G.T, ML = LIV - 1, KL = ML / 15, BY = this.punti, OM = OMBRE - 1;
    const dx = Math.sin(ang), dy = -Math.cos(ang), fov = 0.78 * Math.min(1.25, Math.max(0.85, W / H * 1.02)), rx = -dy * fov, ry = dx * fov;
    const proj = W / 2 / fov, hor = Math.round(H * (o.oriz ?? 0.47) + (o.salto || 0) * R), buio = o.buio || 0;
    const tr = 0.93 + 0.07 * Math.sin(this.t * 0.011) * Math.sin(this.t * 0.0047 + 1), lant = (o.lanterna ?? 0.92) * (0.97 + 0.03 * Math.sin(this.t * 0.013));
    const lu = (x, y) => { let X = x | 0, Y = y | 0; if (X < 0) X = 0; if (Y < 0) Y = 0; if (X >= m.w) X = m.w - 1; if (Y >= m.h) Y = m.h - 1; const fx = x - X, fy = y - Y, i = Y * w1 + X; return ((V[i] * (1 - fx) + V[i + 1] * fx) * (1 - fy) + (V[i + w1] * (1 - fx) + V[i + w1 + 1] * fx) * fy) * tr; };
    const caldo = (t, d) => { const w = t * 8.5 - 0.7 + d; return w <= 0 ? 0 : w >= OM ? OM : w + 0.5 | 0; };
    const pav = this.trama(zona.pav), sof = this.trama(zona.sof); this.aloni.length = 0;
    // pavimento e soffitto
    for (let y = 0; y < H; y++) {
      const giu = y >= hor, p = giu ? y - hor + 0.5 : hor - y - 0.5; if (p <= 0) continue;
      const d = 0.5 * proj / p, lb = Math.max(0, lant - d * 0.17 - buio), i0 = y * W; if (d > 11) { b.fill(cm[0][1], i0, i0 + W); continue; }
      let fx = px + d * (dx - rx), fy = py + d * (dy - ry); const sx = 2 * d * rx / W, sy = 2 * d * ry / W, by = (y & 3) << 2, gr = d * 2 * fov / W * T;
      const lv = gr < 1.5 ? 0 : gr < 3 ? 1 : gr < 6 ? 2 : 3, serieT = giu ? pav : sof, tex = serieT[Math.min(lv, serieT.length - 1)], n = T >> Math.min(lv, serieT.length - 1), n1 = n - 1, kk = giu ? 0.94 : 0.62;
      let t0 = lu(fx, fy);
      for (let x = 0; x < W; x += 4) { // la luce si calcola ogni 4 punti
        const t1 = lu(fx + sx * 4, fy + sy * 4), dt = (t1 - t0) / 4, e = Math.min(W, x + 4); let t = t0;
        for (let q = x; q < e; q++) {
          const L = lb + t, dd = BY[by | q & 3]; let l = (L > 1 ? ML : L * ML) + dd; l = l < 0 ? 0 : l > ML ? ML : l;
          b[i0 + q] = cm[caldo(t, dd)][(l * kk | 0) * 128 + tex[((fy * n) & n1) * n + ((fx * n) & n1)]]; fx += sx; fy += sy; t += dt;
        }
        t0 = t1;
      }
    }
    // muri
    for (let x = 0; x < W; x++) {
      const c = 2 * (x + 0.5) / W - 1, ax = dx + rx * c, ay = dy + ry * c; let X = Math.floor(px), Y = Math.floor(py);
      const ddx = Math.abs(1 / (ax || 1e-9)), ddy = Math.abs(1 / (ay || 1e-9)), stx = ax < 0 ? -1 : 1, sty = ay < 0 ? -1 : 1;
      let sx = (ax < 0 ? px - X : X + 1 - px) * ddx, sy = (ay < 0 ? py - Y : Y + 1 - py) * ddy, lato = 0, n = 0;
      do { if (sx < sy) { sx += ddx; X += stx; lato = 0; } else { sy += ddy; Y += sty; lato = 1; } } while (cella(m, X, Y) === 0 && ++n < 40);
      const d = Math.max(0.05, lato ? sy - ddy : sx - ddx); z[x] = d;
      let u = lato ? px + d * ax : py + d * ay; u -= Math.floor(u); if ((!lato && ax < 0) || (lato && ay > 0)) u = 1 - u;
      const S = this.muroDi(m, X, Y, lato ? (ay > 0 ? 0 : 2) : (ax > 0 ? 3 : 1)), h = proj / d, gr = T / h, lv = Math.min(S.length - 1, gr < 1.6 ? 0 : gr < 3.2 ? 1 : gr < 6.4 ? 2 : 3), tex = S[lv], N = T >> lv, tu = u * N | 0, y0 = hor - h / 2, a = Math.max(0, Math.ceil(y0)), e = Math.min(H, Math.ceil(hor + h / 2));
      const t = lu(px + (d - 0.04) * ax, py + (d - 0.04) * ay), fr = lato ? px + d * ax - Math.floor(px + d * ax) : py + d * ay - Math.floor(py + d * ay), ang = Math.max(cella(m, lato ? X - 1 : X - stx, lato ? Y - sty : Y - 1) !== 0 ? ANGOLO - fr : 0, cella(m, lato ? X + 1 : X - stx, lato ? Y - sty : Y + 1) !== 0 ? ANGOLO - 1 + fr : 0, 0) / ANGOLO, L = (Math.max(0, lant - d * 0.17 - buio) * (lato ? 1 : 0.84) + t * (lato ? 1 : 0.9)) * (1 - 0.34 * ang * ang), l0 = (L > 1 ? 1 : L) * ML, mp = cm[caldo(t, 0)];
      let v = (a - y0) / h * N; const dv = N / h, kv = 63 / N; let i = a * W + x;
      for (let y = a; y < e; y++) { let l = l0 * OMBRA[v * kv & 63] + BY[(y & 3) << 2 | x & 3]; l = l < 0 ? 0 : l > ML ? ML : l | 0; b[i] = mp[l * 128 + tex[(v & (N - 1)) * N + tu]]; v += dv; i += W; }
    }
    // figure
    const S = [];
    const metti = (f, nome, x, y, alt, op = {}) => { const ox = x - px, oy = y - py, d = ox * dx + oy * dy; if (d < 0.18 || d > 11) return; const s = (ox * rx + oy * ry) / (fov * fov); S.push({ f, nome, d, s, x, y, alt, ...op }); };
    for (const t of m.torce) { const q = DIR[t.d]; metti('mondo', 'torcia', t.x + 0.5 + q[0] * 0.4, t.y + 0.5 + q[1] * 0.4, 0.5, { su: 0.34, luce: 1, vel: 110, alone: 1 }); }
    for (const c of o.amico ? [...m.cose, o.amico] : m.cose) { if (c.via) continue; const [n, alt, op] = this.aspetto(c); if (n) metti('mondo', n, c.x + 0.5, c.y + 0.5, alt, op); if (c.ic) metti('icone', c.ic, c.x + 0.5, c.y + 0.5, 0.36, { su: 0.44 + 0.02 * Math.sin(this.t * 0.004 + c.x), luce: 1, icona: 1, avanti: 0.05 }); }
    for (const g of m.guardie) {
      if (g.fatta || g === o.senza) continue;
      const lx = rx / fov, ly = ry / fov, boss = g.tipo === 'boss', posti = this.schiera(g, boss);
      posti.forEach(([id, off, dopo, alt], k) => metti('nemici', id, g.x + 0.5 + lx * off + dx * dopo, g.y + 0.5 + ly * off + dy * dopo, alt, { su: NEMICI[id].alta ? (id === 'stalattite' ? 0.06 : 0.14) : 0, vel: 210, fase: k * 97 + g.x * 31, nem: 1 }));
      if (o.premio && !boss) { const ic = o.premio(g); if (ic) metti('icone', ic, g.x + 0.5, g.y + 0.5, 0.24, { su: 0.74 + 0.02 * Math.sin(this.t * 0.004 + g.x), luce: 1, icona: 1, avanti: 0.3 }); }
    }
    S.sort((p, q) => q.d - p.d);
    for (const s of S) {
      let fr = 0, A, sx, sy, sw, sh, F = G.f[s.f];
      if (s.f === 'icone') { const i = ATL.icone[s.nome]; sx = i % 10 * 32; sy = (i / 10 | 0) * 32; sw = sh = 32; }
      else { A = ATL[s.f][s.nome]; if (!A) continue; const nf = s.nem ? 4 : A[4]; fr = s.fr ?? (nf > 1 ? ((this.calmo ? 0 : this.t) / (s.vel || 180) + (s.fase || 0) | 0) % nf : 0); sx = A[0] + fr * A[2]; sy = A[1]; sw = A[2]; sh = A[3]; }
      sx *= R; sy *= R; sw *= R; sh *= R;
      const d = Math.max(0.2, s.d - (s.avanti || 0)), hh = proj / d * s.alt, ww = hh * sw / sh, cx = W / 2 + s.s / s.d * (W / 2), base = hor + proj / d * (0.5 - (s.su || 0)), x0 = Math.round(cx - ww / 2), y0 = Math.round(base - hh);
      const t = lu(s.x, s.y), L = s.luce ? 1 : Math.max(0, lant - s.d * 0.155 - buio) + t, mp = cm[s.icona ? 0 : caldo(t, 0)], l0 = (L > 1 ? 1 : L) * ML;
      const xa = Math.max(0, x0), xb = Math.min(W, Math.round(x0 + ww)), ya = Math.max(0, y0), yb = Math.min(H, Math.round(y0 + hh)), kx = sw / ww, ky = sh / hh;
      for (let x = xa; x < xb; x++) { if (z[x] < s.d - 0.05) continue; const u = sx + Math.min(sw - 1, (x - x0) * kx | 0); for (let y = ya; y < yb; y++) { const c = F.a[(sy + Math.min(sh - 1, (y - y0) * ky | 0)) * F.w + u]; if (!c) continue; let l = l0 + BY[(y & 3) << 2 | x & 3] * 0.6; l = l < 0 ? 0 : l > ML ? ML : l | 0; b[y * W + x] = mp[l * 128 + c]; } }
      if (s.alone && cx > -40 && cx < W + 40 && z[Math.max(0, Math.min(W - 1, cx | 0))] > s.d - 0.05) this.aloni.push([cx, y0 + hh * 0.3, hh * 1.5, (0.3 + 0.05 * Math.sin(this.t * 0.017 + s.x * 5)) * Math.max(0, 1 - s.d / 9)]);
    }
    if (this.pieni && !this.calmo) this.polvere(px, py, dx, dy, rx, ry, fov, proj, hor, lant - buio, lu, zona.polv);
  }
  // metà larghezza della parte disegnata di un nemico, rispetto all'altezza del suo riquadro
  mezza(id) {
    const M = G.mezze ||= {}; if (M[id]) return M[id]; const A = ATL.nemici[id], F = G.f.nemici, R = G.R, w = A[2] * R, h = A[3] * R; let m = 1;
    for (let f = 0; f < Math.min(4, A[4]); f++) for (let y = 0; y < h; y += R) { const i = (A[1] * R + y) * F.w + A[0] * R + f * w; for (let x = 0; x < w; x++) if (F.a[i + x]) { m = Math.max(m, w / 2 - x); break; } for (let x = w - 1; x >= 0; x--) if (F.a[i + x]) { m = Math.max(m, x + 1 - w / 2); break; } }
    return M[id] = m / h;
  }
  // Dove sta ogni nemico di un gruppo dentro la sua casella: [chi, di lato, più indietro, altezza]. Nessuno tocca i muri, che sono a mezzo passo.
  schiera(g, boss) {
    const L = 0.455, ids = g.ids.slice(0, 3), n = ids.length, alt = ids.map(id => Math.min(boss ? 1.02 : 0.98, ATL.nemici[id][3] / 78)), m = ids.map((id, k) => alt[k] * this.mezza(id));
    if (boss) return ids.map((id, k) => [id, n === 1 ? 0 : (k - (n - 1) / 2) * 0.7, 0, alt[k]]);
    if (n === 1) { const k = Math.min(1, L / m[0]); return [[ids[0], 0, 0, alt[0] * k]]; }
    if (n === 2) { const k = Math.min(1, 2 * L / (1.6 * (m[0] + m[1]))); return [[ids[0], k * m[0] - L, 0.1, alt[0] * k], [ids[1], L - k * m[1], -0.1, alt[1] * k]]; }
    const lato = Math.max(m[0], m[2]), k = Math.min(1, L / (lato + 0.42 * (lato + m[1]))); return [[ids[0], k * m[0] - L, 0.16, alt[0] * k], [ids[1], 0, -0.2, alt[1] * k], [ids[2], L - k * m[2], 0.16, alt[2] * k]];
  }
  // In combattimento il posto si allarga di una casella per lato: così nessuno finisce incastrato in un muro.
  arena(m, x, y, d) {
    const c = m.c.slice(), [dx, dy] = DIR[d], aperte = new Set();
    for (const a of [0, 1]) for (const l of [-1, 1]) { const X = x + dx * a - dy * l, Y = y + dy * a + dx * l; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || c[Y * m.w + X] !== 1) continue; c[Y * m.w + X] = 0; aperte.add(X + ',' + Y); }
    if (!aperte.size) return m; const torce = m.torce.map(t => { const [a, b] = DIR[t.d]; return aperte.has(t.x + a + ',' + (t.y + b)) ? { ...t, x: t.x + a, y: t.y + b } : t; });
    return { ...m, c, torce };
  }
  polvere(px, py, dx, dy, rx, ry, fov, proj, hor, lant, lu, [r, g, bl]) { // granelli sospesi, fermi nel mondo, che si accendono vicino alla luce
    const { BW: W, BH: H, b, z, R, t } = this;
    for (let k = 0; k < 46; k++) {
      const m = 5, wrap = v => ((v % m) + m) % m - m / 2, ox = wrap(hash(k, 1) * m + t * 0.00004 * (hash(k, 4) - 0.5) * 6 - px), oy = wrap(hash(k, 2) * m + t * 0.00004 * (hash(k, 5) - 0.5) * 6 - py), d = ox * dx + oy * dy; if (d < 0.22 || d > 2.4) continue;
      const X = W / 2 + (ox * rx + oy * ry) / (fov * fov) / d * (W / 2) | 0, h = 0.12 + 0.8 * hash(k, 3) + 0.03 * Math.sin(t * 0.0009 + k), Y = hor + proj / d * (0.5 - h) | 0; if (X < 0 || Y < 0 || X >= W || Y >= H || z[X] < d) continue;
      const f = Math.min(0.75, (Math.max(0, lant * 0.35 - d * 0.1) + lu(px + ox, py + oy) * 0.75) * (0.55 + 0.45 * Math.sin(t * 0.0016 + k * 2.1))); if (f < 0.06) continue;
      const s = d < 0.8 ? R : 1; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const q = (Y + j) * W + X + i; if (X + i >= W || Y + j >= H) continue; const c = b[q]; b[q] = 0xff000000 | Math.min(255, (c >> 16 & 255) + bl * f) << 16 | Math.min(255, (c >> 8 & 255) + g * f) << 8 | Math.min(255, (c & 255) + r * f); }
    }
  }
  aspetto(c) {
    if (c.t === 'amico') return [c.fig || 'eroe', 0.84, { vel: 280 }];
    const suo = AMB[this.zona].cose?.[c.t + (c.v || 0)]; if (suo) return [...suo, {}];
    const T = { forziere: ['forziere', 0.6, { fr: c.aperto ? 1 : 0 }], fontana: ['fontana', 0.86, { vel: 140 }], mercante: ['mercante', 0.92, { vel: 260 }], arrotino: ['arrotino', 0.8, { vel: 90 }], scale: ['scale', 0.98, { vel: 150 }], barile: ['barile' + (c.v || 0), 0.5, {}], decoro: ['decoro' + (c.v || 0), [0.24, 0.34, 0.34][c.v || 0], {}], oste: ['oste', 0.86, { vel: 260 }], diva: ['diva', 0.86, { vel: 280 }], dottore: ['dottore', 0.88, { vel: 260 }], lettino: ['ev_lettino', 0.98, { vel: 260, luce: 1 }], fili: ['diva_fili', 0.84, { vel: 320, su: 0.3, luce: 1 }] };
    if (c.t === 'porta' || c.t === 'uscita') return ['ev_porta' + (c.v === 'd' ? 'rossa' : 'bianca'), 1, { vel: 200, luce: 1 }]; if (c.t === 'custode') return [c.v === 'd' ? 'ragioniere' : 'turnista', 0.94, { vel: 260, luce: 1 }]; if (c.t === 'piede') return [c.v === 'd' ? 'piede' : 'piedeb', 0.44, { luce: 1 }];
    if (c.t === 'altare') return ['ev_' + (c.ev || 'pozzo'), { papere: 0.6, lago: 0.62, fossa: 0.8 }[c.ev] || 0.9, { vel: 240 }];
    return T[c.t] || [];
  }

  // ---------- combattimento ----------
  sfarfalla() { // lo schermo che si rompe: fasce che scappano di lato e colori scambiati
    const { BW: W, BH: H, b, R } = this, q = this.t / 55 | 0, riga = new Uint32Array(W);
    for (let y = 0; y < H;) {
      const h = Math.min(H - y, R * (2 + (hash(y, q, 1) * 13 | 0))), k = hash(y, q, 2);
      if (k < 0.5) { const s = ((hash(y, q, 3) - 0.5) * 46 | 0) * R, scambia = k < 0.16; for (let j = 0; j < h; j++) { const o = (y + j) * W; riga.set(b.subarray(o, o + W)); for (let x = 0; x < W; x++) { const c = riga[((x + s) % W + W) % W]; b[o + x] = scambia ? 0xff000000 | (c & 0xff) << 16 | (c >> 8 & 0xff) | (c >> 16 & 0xff) << 8 : c; } } }
      y += h;
    }
  }
  attore(e) { let a = this.att.get(e.uid); if (!a) { a = { id: e.id, x: 0, y: 0, tx: 0, ty: 0, lampo: 0, scossa: 0, affondo: 0, morte: -1, nasce: 0, posa: 0, fase: hash(e.uid, 3) * 900 | 0 }; this.att.set(e.uid, a); } return a; }
  // dove compaiono i numeri che riguardano te: in basso se guardi dai tuoi occhi, addosso al personaggio se la scena è di lato
  tu(q, dx = 0, fx = 0.5) { if (!this.diLato) return this.tuo = [this.W * fx + dx, this.H * q]; const [x, y] = this.lato.testa(), y1 = this.lato.mio()[1]; return this.tuo = [x + 4 + dx * 0.6, y - 6 + (q - 0.62) / 0.28 * (y1 - y + 8)]; } // «tuo»: l'ultimo punto dato, così i numeri sanno che parlano di te
  get suolo() { return this.H - Math.min(this.H * 0.28, Math.max(this.H * 0.1, 106 / this.px)); } // dai tuoi occhi: dove poggiano i nemici. Sotto resta il posto per vita, malanni e numeri
  quanto(e) { if (this.diLato) return this.lato.altezza(e) / ATL.nemici[figuraDi(e)][3]; const A = ATL.nemici[figuraDi(e)], k = (this.suolo - 9) / A[3]; return e.id === 'fondo' && e.fig ? Math.min(k, Math.max(1, 124 / Math.max(A[3], A[2] * 0.85))) : Math.min(1, k, this.coppia && NEMICI[e.id].boss ? this.W * 0.54 / A[2] : 1); } // sugli schermi bassi i giganti si rimpiccioliscono, invece di perdere la testa
  disponi(foes) {
    if (this.diLato) return this.lato.disponi(foes);
    const { W, H } = this, vivi = foes.filter(e => e.hp > 0 || this.att.get(e.uid)?.morte >= 0), n = foes.length, base = Math.round(this.suolo);
    const grossi = foes.map((e, i) => NEMICI[e.id].boss && (e.hp > 0 || this.att.get(e.uid)?.morte >= 0 && this.att.get(e.uid).morte < 1) ? i : -1).filter(i => i >= 0), boss = grossi[0] ?? foes.findIndex(e => NEMICI[e.id].boss || (NEMICI[e.id].centro && n > 1)); this.coppia = grossi.length > 1; let altri = 0; // due boss insieme si stringono; quando ne resta uno torna grande
    foes.forEach((e, i) => {
      const a = this.attore(e); let q, giu = 0;
      if (this.coppia) { const j = grossi.indexOf(i); q = j >= 0 ? (n > 2 && foes.filter(x => x.hp > 0).length > 2 ? [0.2, 0.8] : [0.265, 0.735])[j] ?? 0.5 : [0.5, 0.1, 0.9][altri++] ?? 0.5; if (j < 0) giu = 6; }
      else if (boss >= 0) { if (i === boss) q = 0.5; else { const k = i > boss ? i - 1 : i; q = k % 2 ? 0.84 : 0.16; giu = 5; } }
      else q = n === 1 ? 0.5 : n === 2 ? [0.29, 0.71][i] : n === 4 ? [0.135, 0.38, 0.625, 0.87][i] : [0.18, 0.5, 0.82][i] ?? 0.5;
      a.tx = Math.round(W * q); a.ty = base + giu - (NEMICI[e.id].alta ? Math.round(H * (e.id === 'stalattite' ? 0.13 : 0.1)) : 0) - (n === 3 && i === 1 && boss < 0 ? 4 : 0);
      if (!a.x) { a.x = a.tx; a.y = a.ty; }
    });
    return vivi;
  }
  figura(f, nome, fr, cx, base, o = {}) {
    const A = ATL[f][nome]; if (!A) return; const F = G.f[f], R = this.R, w = A[2] * R, h = A[3] * R, sy = A[1] * R, W = this.BW, H = this.BH, b = this.b, cm = colori[this.zona][0], ML = LIV - 1, BY = this.punti;
    const k = o.scala || 1, ww = Math.round(w * k), hh = Math.round(h * k * (o.sy || 1)), x0 = Math.round(cx * R - ww / 2), y0 = Math.round(base * R - hh), sx = A[0] * R + fr * w, l0 = (o.luce ?? 1) * ML;
    const bianco = crudi[90], rosso = crudi[87];
    for (let y = Math.max(0, y0); y < Math.min(H, y0 + hh); y++) { const v = (sy + Math.min(h - 1, (y - y0) * h / hh | 0)) * F.w; for (let x = Math.max(0, x0); x < Math.min(W, x0 + ww); x++) { let u = Math.min(w - 1, (x - x0) * w / ww | 0), c = F.a[v + sx + (o.specchio ? w - 1 - u : u)]; if (!c) continue; if (o.tinta) c = o.tinta[c];
      if (o.sciolto) { const q = hash(x - x0 >> R, y - y0 >> R, 5); if (q < o.sciolto) continue; if (q < o.sciolto + 0.12) { b[y * W + x] = crudi[o.col || 86]; continue; } }
      if (o.lampo) { b[y * W + x] = o.lampo === 2 ? rosso : bianco; continue; }
      let l = l0 + BY[(y & 3) << 2 | x & 3] * 0.5; l = l < 0 ? 0 : l > ML ? ML : l | 0; b[y * W + x] = cm[l * 128 + c]; } }
    return [x0 / R, y0 / R, ww / R, hh / R];
  }
  ombra(cx, y, r) { const { BW: W, BH: H, b, R, morbide } = this, n = 3 * R; cx *= R; y *= R; r *= R; for (let j = -n; j <= n; j++) { const s = Math.round(r * Math.sqrt(1 - (j / (n + 0.6 * R)) ** 2)); for (let i = -s; i <= s; i++) { const x = cx + i | 0, q = y + j | 0; if (x < 0 || q < 0 || x >= W || q >= H || (!morbide && (x + q) & 1 && Math.abs(i) > s - 5)) continue; const k = q * W + x, c = b[k]; b[k] = 0xff000000 | (c >> 1 & 0x7f7f7f); } } }
  nemici(foes, tg, dt) {
    this.disponi(foes);
    const ord = foes.map((e, i) => [e, i]).sort((p, q) => (NEMICI[q[0].id].boss ? 1 : 0) - (NEMICI[p[0].id].boss ? 1 : 0) || this.attore(p[0]).ty - this.attore(q[0]).ty);
    for (const [e, i] of ord) {
      const a = this.attore(e); if (a.morte >= 1) continue;
      a.x += (a.tx - a.x) * Math.min(1, dt / 90); a.y += (a.ty - a.y) * Math.min(1, dt / 90);
      if (a.morte >= 0) a.morte = Math.min(1, a.morte + dt / 520); if (a.nasce < 1) a.nasce = Math.min(1, a.nasce + dt / 260);
      for (const k of ['lampo', 'scossa', 'affondo', 'posa']) if (a[k] > 0) a[k] = Math.max(0, a[k] - dt);
      const A = ATL.nemici[figuraDi(e)], af = a.affondo > 0 ? Math.sin(Math.min(1, a.affondo / 260) * Math.PI) : 0, gelato = e.st?.congelato;
      const fr = a.posa > 0 ? 4 : gelato || this.calmo ? 0 : ((this.t + a.fase) / 210 | 0) % 4;
      const sx = a.scossa > 0 ? Math.round(Math.sin(a.scossa * 0.09) * 3 * a.scossa / 220) : 0;
      this.ombra(Math.round(a.x), Math.round(NEMICI[e.id].alta ? this.suolo : a.y) - 1, A[2] * 0.36 * this.quanto(e));
      if (e.st?.acceso > 0 && a.morte < 0) alone(this, a.x, NEMICI[e.id].alta ? this.suolo : a.y, A[2] * this.quanto(e), A[3] * this.quanto(e)); // il lampione che ha acceso il Lampionaio
      a.box = this.figura('nemici', figuraDi(e), fr, a.x + sx, a.y + af * 9, { scala: (1 + af * 0.14) * this.quanto(e), sy: a.nasce < 1 ? 0.3 + 0.7 * a.nasce : 1, luce: a.morte >= 0 ? 0.8 : (e.st?.ombra > 0 ? 0.52 : e.st?.acceso > 0 ? 1.08 : 1) * (tg >= 0 && i !== tg ? 0.76 : 0.97), lampo: a.lampo > 0 ? 1 : 0, sciolto: a.morte >= 0 ? a.morte : 0, specchio: NEMICI[e.id].gemella && a.tx < this.W / 2, tinta: tintaDi(e) }) || a.box;
      if (gelato && a.box && a.morte < 0) this.brina(a.box);
    }
  }
  // La stalattite delle Grotte: sta appesa sopra chi la prenderà. Se sei tu, la vedi enorme, in cima agli occhi.
  appesa(q, foes, dt) {
    const s = this.stal ||= {}, { W, H } = this; if (s.cade > 0) { // sta cadendo
      s.cade = Math.max(0, s.cade - dt); const f = 1 - s.cade / 210; this.figura('mondo', 'stalt', 0, s.x, s.y + (s.giu - s.y) * f * f, { scala: s.s, luce: s.i < 0 ? 0.55 : 0.95 }); if (!s.cade) s.via = 1; return;
    }
    if (!q || q.i == null) return; const e = foes[q.i], a = e && this.attore(e), k = e ? 1 : 2.3, testa = e ? a.ty - ATL.nemici[figuraDi(e)][3] * this.quanto(e) : 0, tx = e ? a.tx : W / 2, ty = e ? Math.max(H * 0.1, Math.min(74, testa + 3)) : H * 0.2;
    if (s.via !== 0) { s.x = tx; s.y = -6; s.s = k; s.via = 0; } s.i = q.i; const l = Math.min(1, dt / 80); s.x += (tx - s.x) * l; s.y += (ty - s.y) * l; s.s += (k - s.s) * l;
    const balla = this.calmo ? 0 : Math.sin(this.t * 0.011) * Math.max(0, Math.sin(this.t * 0.0023)) * 1.3; this.figura('mondo', 'stalt', 0, s.x + balla, s.y, { scala: s.s, luce: e ? 0.9 : 0.5 });
    if (!this.calmo && Math.random() < dt / 260) this.part.push({ x: s.x + (Math.random() - 0.5) * 10 * s.s, y: Math.max(2, s.y - 14 * s.s * Math.random()), vx: 0, vy: 0.02, g: 0.0002, vita: 620, t: 0, c: [3, 4, 5][Math.random() * 3 | 0], s: 1 });
  }
  crolla(i, foes) { if (this.diLato) return this.lato.crolla(i); const s = this.stal ||= {}, e = foes[i]; s.cade = 210; s.i = i; s.giu = e ? this.attore(e).ty - 6 : this.H * 1.7; return e ? [this.attore(e).tx, s.giu - ATL.nemici[figuraDi(e)][3] * this.quanto(e) * 0.6] : [this.W / 2, this.suolo]; }
  // Una veduta ferma di un altro posto, con chi ci abita: serve per le carte del bivio.
  scorcio(cv, amb, ids, cw, ch) {
    const v = new Vista(cv), w = 5, h = 8, c = new Array(w * h).fill(1), [, , , a, b] = AMB[amb].muri; for (let y = 1; y < 7; y++) c[y * w + 2] = 0; c[3 * w + 1] = c[3 * w + 3] = 0;
    Object.assign(v, { R: this.R, morbide: this.morbide, pieni: this.pieni, punti: this.punti, calmo: true, zona: amb, t: 700 }); v.misura(cw, ch);
    const mf = {}; for (const [y, k] of [[5, a], [4, b], [2, b], [1, a]]) { mf['1,' + y + ',1'] = k; mf['3,' + y + ',3'] = y === 4 ? a : k; } mf['2,0,2'] = b;
    v.mondo({ w, h, c, visto: [], torce: [{ x: 2, y: 2, d: 3 }, { x: 2, y: 5, d: 1 }, { x: 2, y: 4, d: 1 }], cose: [], guardie: ids.length ? [{ x: 2, y: 3, ids, tipo: 'normale' }] : [], muriFissi: mf }, 2.42, 4.86, -0.06, { lanterna: 1.02, oriz: 0.42 }); v.mostra(0);
  }
  coriandoli(n = 60) { for (let k = 0; k < n; k++) this.part.push({ x: Math.random() * this.W, y: -4 - Math.random() * 26, vx: (Math.random() - 0.5) * 0.03, vy: 0.03 + Math.random() * 0.05, g: 0.00002, vita: 1500 + Math.random() * 900, t: 0, c: [85, 87, 88, 89, 91, 90][Math.random() * 6 | 0], s: Math.random() < 0.5 ? 2 : 1 }); }
  fiammata() { const { W, H } = this; for (let k = 0; k < 9; k++) this.spruzzo(W * (k + 0.5) / 9, H + 2, 15, [85, 86, 48, 92], { r: W / 8, su: 0.13, v: 0.05, g: -0.00002, vita: 950, s: 3 }); }
  // Nana salta addosso a qualcuno: parte dal pannello, colpisce, torna giù
  salta(x, y, ms) { if (this.diLato) return this.lato.balza('nana', this.lato.vicino(x), ms); this.gatta = { t: 0, d: ms, x, y }; }
  // il ritratto che ha preso vita: sta in basso a destra, attacca saltando, e si scioglie
  compagna(dt) {
    const q = this.amica; if (!q || !ATL.nemici[q.id]) return; q.t = (q.t || 0) + dt; for (const k of ['lampo', 'scossa']) if (q[k] > 0) q[k] = Math.max(0, q[k] - dt); if (q.via > 0) q.via = Math.max(0, q.via - dt); if (q.morte >= 0) { q.morte += dt / 460; if (q.morte >= 1) { this.amica = null; return; } } q.nasce = Math.min(1, (q.nasce ?? 0) + dt / 320);
    const A = ATL.nemici[q.id], k = Math.min(1, 62 / Math.max(A[2], A[3] * 0.9)) * (0.5 + 0.06 * Math.min(9, q.n)), w = A[2] * k, x0 = this.W - w * 0.42 - 3, y0 = this.H * 1.0, tinta = gamma(q.g), fr = this.calmo ? 0 : (q.t / 230 | 0) % 4, sx = q.scossa > 0 ? Math.sin(q.scossa * 0.09) * 3 : 0;
    if (q.salto) { const s = q.salto; s.t += dt; const f = s.t / s.d; if (f >= 1) q.salto = null; else { const a = f < 0.45 ? f / 0.45 : f < 0.62 ? 1 : 1 - (f - 0.62) / 0.38, e = a * a * (3 - 2 * a); this.figura('nemici', q.id, f > 0.3 && f < 0.7 ? 4 : 0, x0 + (s.x + 14 - x0) * e, y0 + (s.y + 26 - y0) * e - Math.sin(a * Math.PI) * this.H * 0.1, { scala: k * (1 - 0.18 * e), luce: 1, tinta }); return; } }
    this.figura('nemici', q.id, fr, x0 + sx, y0, { scala: k, sy: 0.25 + 0.75 * q.nasce, luce: 1, tinta, lampo: q.lampo > 0 ? 1 : 0, sciolto: q.morte >= 0 ? q.morte : 0, col: 90 });
  }
  pennella(x, y, cols) { this.tagli.push({ x, y, r: 17, t: 0, tipo: 3, a: Math.random() * 0.8 - 0.4, cols }); }
  gattina(dt) {
    const g = this.gatta; if (!g) return; g.t += dt; const f = g.t / g.d; if (f >= 1) { this.gatta = null; return; }
    const a = f < 0.45 ? f / 0.45 : f < 0.62 ? 1 : 1 - (f - 0.62) / 0.38, q = a * a * (3 - 2 * a), x0 = this.W * 0.8, y0 = this.H * 1.12;
    this.figura('mondo', 'nana_salto', f < 0.42 ? 0 : 1, x0 + (g.x + 12 - x0) * q, y0 + (g.y + 24 - y0) * q - Math.sin(a * Math.PI) * this.H * 0.1, { scala: 1.12 - 0.3 * q, luce: 1 });
  }
  artigli(x, y) { for (let k = -1; k <= 1; k++) this.tagli.push({ x: x + k * 7, y, r: 15, t: k * -18 - 18, tipo: 2, a: 0 }); }
  brina([x0, y0, w, h]) { const { BW: W, BH: H, b, R } = this; x0 *= R; y0 *= R; w *= R; h *= R; for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) { if (hash(x >> R, y >> R, 9) > 0.35) continue; const k = y * W + x, c = b[k]; b[k] = 0xff000000 | ((c & 0xfefefe) >> 1) + 0x7a5a3a; } }
  punto(x, y, c) { const R = this.R, W = this.BW; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; c = crudi[c]; if (R === 1) { this.b[(y | 0) * W + (x | 0)] = c; return; } const k = (y * R | 0) * W + (x * R | 0), b = this.b; b[k] = c; if (x * R + 1 < W) b[k + 1] = c; if (y * R + 1 < this.BH) { b[k + W] = c; if (x * R + 1 < W) b[k + W + 1] = c; } }

  // ---------- effetti ----------
  spruzzo(x, y, n, cols, o = {}) { if (this.quieto) n = Math.min(n, 5); for (let k = 0; k < n; k++) { const a = o.ang != null ? o.ang + (Math.random() - 0.5) * (o.apri || 1) : Math.random() * 6.283, v = (o.v || 0.06) * (0.4 + Math.random()); this.part.push({ x: x + (Math.random() - 0.5) * (o.r || 4), y: y + (Math.random() - 0.5) * (o.r || 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.su || 0), g: o.g ?? 0.00018, vita: (o.vita || 520) * (0.5 + Math.random() * 0.7), t: 0, c: cols[Math.random() * cols.length | 0], s: o.s || (Math.random() < 0.3 ? 2 : 1) }); } if (this.part.length > 500) this.part.splice(0, this.part.length - 500); }
  fulmineA(x, y, cols = [90, 85]) { const p = []; let X = x + (Math.random() - 0.5) * 50, Y = 0; while (Y < y) { p.push([X, Y]); Y += 6 + Math.random() * 8; X += (x - X) * 0.25 + (Math.random() - 0.5) * 16; } p.push([x, y]); this.lampi.push({ p, t: 0, cols }); this.spruzzo(x, y, 12, cols, { v: 0.09 }); }
  saetta(x0, y0, x1, y1, cols = [90, 85]) { const n = Math.max(4, Math.hypot(x1 - x0, y1 - y0) / 12 | 0), p = [[x0, y0]]; for (let i = 1; i < n; i++) { const f = i / n, s = 9 * Math.sin(f * Math.PI) + 2; p.push([x0 + (x1 - x0) * f + (Math.random() - 0.5) * s * 2, y0 + (y1 - y0) * f + (Math.random() - 0.5) * s * 2]); } p.push([x1, y1]); this.lampi.push({ p, t: 0, cols }); }
  // le mitiche: per un attimo la scena è loro. pts: dove stanno i nemici
  mitica(id, pts, da) { (this.atti ||= []).push({ id, pts, da, t: 0, d: this.quieto ? 420 : 760, s: Math.random() * 99 | 0 }); }
  atto(a) {
    const W = this.W, H = this.H, f = a.t / a.d, r = (k, l) => 1 + k * 6 + Math.max(0, Math.min(5, l | 0)), sale = f < 0.32 ? f / 0.32 : f < 0.62 ? 1 : 1 - (f - 0.62) / 0.38, e = sale * sale * (3 - 2 * sale), P = (x, y, c) => this.punto(x | 0, y | 0, c), h = (i, j) => hash(i, j, a.s);
    const palla = (x, y, R, c) => { for (let j = -R | 0; j <= R; j++) for (let i = -R | 0; i <= R; i++) if (i * i + j * j <= R * R) P(x + i, y + j, typeof c === 'function' ? c(i / R, j / R) : c); };
    switch (a.id) {
      case 'sipario': { const q = H * e; for (let x = 0; x < W; x++) { const o = 5 * Math.sin(x * 0.21), l = 2.6 + 1.9 * Math.sin(x * 0.42 + 0.6 * Math.sin(x * 0.05)); for (let y = 0; y < q + o; y++) P(x, y, y > q + o - 4 ? r(7, 4) : y > q + o - 6 ? r(7, 2) : r(2, l)); } break; }
      case 'casasua': { const q = W / 2 * e | 0; for (let y = 0; y < H; y++) { const fe = Math.abs(y / H - 0.22) < 0.035 || Math.abs(y / H - 0.72) < 0.035; for (let x = 0; x < q; x++) { const v = q - x, asse = v % 17 < 1.2, c = fe ? r(10, v % 22 < 3 ? 5 : 2) : asse ? r(1, 0) : r(1, v < 3 ? 4 : 2 + (hash(v / 17 | 0, y / 9 | 0, 3) > 0.7 ? 1 : 0)); P(x, y, c); P(W - 1 - x, y, c); } } if (e < 1) for (let k = 0; k < 7; k++) { const x = W / 2 + (h(k, 1) - 0.5) * (W - 2 * q) * 0.7, y = H * (0.15 + 0.6 * h(k, 2)); if (x > q + 5 && x < W - q - 5) for (const g of [-3, 3]) palla(x + g, y, 1.6, [85, 87, 91][k % 3]); } break; }
      case 'giorno': { const [cx, cy] = a.da?.[0] || [W * 0.2, H * 0.3]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const an = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy) / W, v = e * (1.25 - d * 0.7) * (0.55 + 0.45 * Math.sin(an * 13 + a.t * 0.004)); if (v > (((x & 3) * 5 + (y & 3) * 7) % 16) / 16 + 0.12) P(x, y, v > 0.95 ? 90 : v > 0.6 ? 92 : 85); } break; }
      case 'radice': { for (let x = 2; x < W; x += 5) { const v = 0.1 + 0.22 * h(x, 1), y0 = H - ((a.t * v + h(x, 2) * H * 1.5) % (H * 1.6)), n = (18 + 40 * h(x, 3)) * e; for (let k = 0; k < n; k++) { const r3 = (y0 + k) / 4 | 0; if (((y0 + k) | 0) % 4 === 3) continue; for (let g = 0; g < 3; g++) if (h(x * 7 + g, r3 * 3 + (((y0 + k) | 0) % 4)) > 0.42) P(x + g, y0 + k, k < 5 ? 90 : k < n * 0.5 ? 89 : 21); } } for (let k = 0; k < 5; k++) { const y = H * h(k, a.t / 70 | 0) | 0, al = 1 + 3 * h(k + 9, a.t / 70 | 0) | 0; if (e > 0.3) for (let g = 0; g < al; g++) for (let x = g & 1; x < W; x += 2) P(x, y + g, g ? 89 : 88); } break; }
      case 'fuori': a.pts.forEach(([x, y], i) => { for (let k = 0; k < 9; k++) { const t = Math.min(1, Math.max(0, f * 2.2 - k * 0.07)), an = h(i, k) * 6.28, d = (6 + 20 * h(k, i + 9)) * t; if (t > 0 && f < 0.6 + 0.4 * h(k, 7)) palla(x + Math.cos(an) * d, y + Math.sin(an) * d * 1.2, (3 + 6 * h(k, 5)) * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.62), [87, 86, 85, 89, 88, 91][(k + i) % 6]); } }); break;
      case 'opera': a.pts.forEach(([x, y], i) => [87, 85, 88, 89].forEach((c, k) => { const t = (f * 1.7 - k * 0.17 - i * 0.05) / 0.8; if (t < 0 || t > 1) return; const R = 5 + 24 * t; for (let q = 0; q < 6.28; q += 0.045) for (let g = 0; g < 4 * (1 - t) + 1; g++) P(x + Math.cos(q) * (R - g), y + Math.sin(q) * (R - g), g ? c : 90); })); break;
      case 'arcano': a.pts.forEach(([x, y], i) => { const t = f * 1.25 - i * 0.08; if (t < 0 || t > 1) return; const g = Math.cos(t * 9.4), w = Math.max(1, 11 * Math.abs(g)) | 0, hh = 17; const yy = y - 6 * Math.sin(t * Math.PI); for (let j = -hh; j <= hh; j++) for (let k = -w; k <= w; k++) { const bo = Math.abs(k) > w - 2 || Math.abs(j) > hh - 2, X = k / w * 11, o = Math.abs(j) + 0.045 * X * X; P(x + k, yy + j, bo ? r(7, 4) : g < 0 ? (((k + j) >> 1) & 1 ? r(6, 3) : r(6, 1)) : o < 6 && Math.abs(X) < 9.5 ? (Math.hypot(X, j) < 2 ? 79 : Math.hypot(X, j) < 4.4 ? 91 : 90) : r(8, 5)); } }); break;
      case 'centro': a.pts.forEach(([x, y], i) => { const t = (f * 1.5 - i * 0.1) / 0.62; if (t < 0) return; if (t < 1) { const X = x - (1 - t) * 70, Y = y - (1 - t * t) * (y + 24), ra = [2, 4, 7, 6, 3][i % 5]; for (let k = 1; k < 7; k++) palla(X - 6 * k, Y - 8 * k, 7 - k * 0.9, k % 2 ? 86 : 85); palla(X, Y, 11, (u, v) => r(ra, 3.4 - 2.4 * u - 1.6 * v + (Math.sin(v * 7) > 0.6 ? 1 : 0))); } else if (t < 1.6) { const R = 10 + 60 * (t - 1); for (let q = 0; q < 14; q++) { const an = h(q, i) * 6.28, d = R * (0.5 + 0.7 * h(i, q)); palla(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7 - 10 * (t - 1), 3.2 * (1.6 - t), q % 2 ? 85 : 86); } for (let q = 0; q < 6.28; q += 0.05) { P(x + Math.cos(q) * R, y + Math.sin(q) * R * 0.6, 90); P(x + Math.cos(q) * (R - 1), y + Math.sin(q) * (R - 1) * 0.6, 85); } } }); break;
      case 'lame': a.pts.forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const t = f * 2.4 - k * 0.3 - i * 0.12; if (t < 0 || t > 1) continue; const an = -0.9 + 0.62 * k + h(i, k) * 0.4, L = 34, da = Math.max(0, t * 1.8 - 0.8), q1 = Math.min(1, t * 1.8); for (let q = da; q < q1; q += 0.012) { const u = (q * 2 - 1) * L, sp = 2.2 * Math.sin(q * Math.PI); for (let g = -sp; g <= sp; g++) P(x + Math.cos(an) * u - Math.sin(an) * g, y + Math.sin(an) * u + Math.cos(an) * g, Math.abs(g) < 1 ? 90 : k === 3 ? 87 : r(10, 5)); } } }); break;
      case 'turno': for (let k = 0; k < 9; k++) { const t = f * 1.6 - k * 0.07; if (t < 0 || t > 1.1) continue; const X = -14 + (W + 30) * t, Y = H * (0.2 + 0.62 * h(k, 3)) + 5 * Math.sin(t * 9 + k), R = 6 + 3 * h(k, 4); for (let q = 1; q < 9; q++) palla(X - q * 4, Y + Math.sin(q + t * 20) * 1.6, R * (1 - q / 9), q % 2 ? 88 : r(5, 5)); palla(X, Y, R, 90); for (const g of [-0.36, 0.36]) palla(X + g * R + 1, Y - 1, 1.5, 79); palla(X + 1, Y + R * 0.42, 1.4, 79); } break;
    }
  }
  taglio(x, y, r, tipo = 0) { this.tagli.push({ x, y, r, t: 0, tipo, a: -0.9 + Math.random() * 0.5 }); }
  effetti(dt) {
    for (const p of this.part) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = p.t / p.vita; if (f > 1) continue; for (let i = 0; i < (f > 0.7 ? 1 : p.s); i++) for (let j = 0; j < (f > 0.7 ? 1 : p.s); j++) this.punto(p.x + i, p.y + j, p.c); }
    this.part = this.part.filter(p => p.t < p.vita);
    for (const l of this.lampi) { l.t += dt; if (l.t > 170 || (l.t > 60 && l.t < 90)) continue; for (let k = 0; k + 1 < l.p.length; k++) { const [a, b] = l.p[k], [c, d] = l.p[k + 1], n = Math.max(1, Math.abs(d - b), Math.abs(c - a)); for (let i = 0; i <= n; i++) { const x = a + (c - a) * i / n, y = b + (d - b) * i / n; this.punto(x - 1, y, l.cols[1]); this.punto(x + 1, y, l.cols[1]); this.punto(x, y, l.cols[0]); } } }
    this.lampi = this.lampi.filter(l => l.t < 180);
    if (this.atti?.length) { for (const a of this.atti) { a.t += dt; if (a.t < a.d) this.atto(a); } this.atti = this.atti.filter(a => a.t < a.d); }
    for (const s of this.tagli) { s.t += dt; const f = s.t / 170; if (f > 1 || f < 0) continue; if (s.tipo === 3) { const n = Math.min(1, f * 1.7), ca = Math.cos(s.a), sa = Math.sin(s.a); for (let q = 0; q < n; q += 0.012) { const l = 5 * Math.sin(Math.min(1, q * 1.4 + 0.1) * Math.PI) + 1.5; for (let k = -l; k <= l; k++) { if (f > 0.55 && hash(q * 90 | 0, k | 0, 4) < (f - 0.55) * 2.4) continue; const u = (q * 2 - 1) * s.r, v = k * 0.8 + Math.sin(q * 5) * 3; this.punto(s.x + u * ca - v * sa, s.y + u * sa + v * ca, s.cols[((k + l) / (2 * l + 1) * s.cols.length) | 0] ?? s.cols[0]); } } continue; } if (s.tipo === 2) { for (let q = Math.max(0, f * 2 - 1); q < Math.min(1, f * 1.8); q += 0.03) { const l = 2.4 * Math.sin(q * Math.PI); for (let k = 0; k < l; k++) this.punto(s.x + s.r * (0.45 - q * 0.9) + k, s.y + s.r * (q * 2 - 1), k < 1 ? 90 : 92); } continue; } const da = s.a - 1.5 + 2.6 * Math.max(0, f - 0.35), a1 = s.a - 1.5 + 2.6 * Math.min(1, f * 1.6); for (let q = da; q < a1; q += 0.5 / s.r) { const sp = 3.2 * Math.sin((q - s.a + 1.5) / 2.6 * Math.PI); for (let k = 0; k < sp; k++) this.punto(s.x + Math.cos(q) * (s.r - k), s.y + Math.sin(q) * (s.r - k) * 0.8, k < 1 ? 90 : s.tipo === 1 ? 86 : 92); } }
    this.tagli = this.tagli.filter(s => s.t < 175);
  }
  vela() { // lampo di colore su tutta la scena
    // con "su" il colore sale in su millisecondi e resta fino a d; se no parte pieno e svanisce
    const v = this.velo; if (!v) return; if (v.t >= v.d) { this.velo = null; return; } const f = Math.max(0, Math.min(1, v.su ? v.t / v.su : 1 - v.t / v.d)) * v.f, { b } = this, [r, g, bl] = v.c;
    const F = Math.round(f * 256), G = 256 - F; for (let i = 0; i < b.length; i++) { const c = b[i]; b[i] = 0xff000000 | ((c >> 16 & 255) * G + bl * F) >> 8 << 16 | ((c >> 8 & 255) * G + g * F) >> 8 << 8 | ((c & 255) * G + r * F) >> 8; }
  }
  scia(dt) { // chi si è trasformato lascia il segno sui bordi della scena
    if (this.quieto || !this.forma?.length) return; const { W, H } = this, Q = { brace: [[85, 86, 48], 1, -0.03], muffa: [[22, 23, 89], 1, -0.016], brina: [[88, 35, 90], 0, 0.012], bottaio: [[9, 10, 11], 1, -0.02], sete: [[15, 16, 87], 0, 0.03], lampo: [[90, 85, 92], 1, -0.05], eco: [[91, 41, 42], 1, -0.018], topo: [[67, 68, 69], 1, -0.012],
      pioggia: [[24, 25, 88], 0, 0.09], vento: [[90, 88, 86], 1, -0.03], grondaia: [[64, 65, 88], 0, 0.06], mongolfiera: [[16, 85, 53], 1, -0.02],
      forno: [[5, 86, 85], 1, -0.022], penicillina: [[28, 29, 22], 1, -0.014], granita: [[48, 90, 24], 0, 0.014], barile: [[10, 11, 9], 0, 0.034], sanguisuga: [[15, 87, 14], 0, 0.02], presa: [[85, 88, 90], 1, -0.055], ritornello: [[91, 40, 90], 1, -0.02], biblioteca: [[54, 53, 52], 1, -0.012] };
    for (const f of this.forma) { const q = Q[f]; if (!q || Math.random() > dt / 85) continue; const lato = Math.random() < 0.5, x = (lato ? 0 : W) + (lato ? 1 : -1) * Math.random() ** 1.7 * W * 0.3; this.part.push({ x, y: q[1] ? H - 1 : 0, vx: (Math.random() - 0.5) * 0.01, vy: q[2] * (0.6 + Math.random() * 0.8), g: 0, vita: 1500 + Math.random() * 900, t: 0, c: AMB[this.zona].chiaro && q[0][0] < 80 ? 91 : q[0][Math.random() * q[0].length | 0], s: Math.random() < 0.4 ? 2 : 1 }); }
  }
  mostraLato(dt) { // sotto la scena in 3D, sopra gli effetti di sempre
    const { cx, BW: W, BH: H, b, R } = this, vivi = this.part.length || this.lampi.length || this.tagli.length || this.atti?.length || !this.diLato && this.forma?.length; if (vivi || this.sporco) { b.fill(0); if (!this.diLato) this.scia(dt); this.effetti(dt); } /* negli scontri la mutazione si vede già addosso: niente scia sui bordi */ const s = this.strato ||= document.createElement('canvas'); if (s.width !== W || s.height !== H) { s.width = W; s.height = H; }
    if (vivi || this.sporco) s.getContext('2d').putImageData(this.im, 0, 0); this.sporco = !!vivi; // se non c'è niente da disegnare sopra, non si copia niente
    const lc = this.lato.cv, fine = this.lato.stile > 0, cw = fine ? lc.width : W, ch = fine ? lc.height : H; if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; } cx.setTransform(cw / W, 0, 0, ch / H, 0, 0);
    cx.imageSmoothingEnabled = false; cx.drawImage(lc, 0, 0, W, H); if (this.pieni) { cx.globalCompositeOperation = 'lighter'; for (const [x, y, r, f] of this.aloni) { cx.globalAlpha = f; cx.drawImage(ALONE, (x - r) * R, (y - r) * R, r * 2 * R, r * 2 * R); } cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
    if (this.tre && !this.diLato) for (const [n, x, y, q, f] of this.passeggia.icone) { cx.globalAlpha = f; cx.drawImage(tesseraDi(n), (x - q / 2) * R, (y - q / 2) * R, q * R, q * R); cx.globalAlpha = 1; }
    if (vivi) cx.drawImage(s, 0, 0); const v = this.velo; if (v) { v.t += dt; if (v.t >= v.d) this.velo = null; else { cx.globalAlpha = Math.max(0, Math.min(1, v.su ? v.t / v.su : 1 - v.t / v.d)) * v.f; cx.fillStyle = `rgb(${v.c})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; } }
    if (this.guasto > 0) { this.guasto -= dt; if (!this.quieto) { const q = this.t / 55 | 0; for (let y = 0; y < H;) { const h = Math.min(H - y, R * (2 + (hash(y, q, 1) * 13 | 0))); if (hash(y, q, 2) < 0.5) cx.drawImage(this.cv, 0, y, W, h, ((hash(y, q, 3) - 0.5) * 46 | 0) * R, y, W, h); y += h; } } }
  }
  mostra(dt) {
    if (this.diLato || this.tre) this.mostraLato(dt); else this.mostraOcchi(dt); const liscia = (this.diLato || this.tre) && AMB[this.zona].stile > 2 ? 'auto' : ''; if (this.cv.style.imageRendering !== liscia) this.cv.style.imageRendering = liscia;
    if (this.scossa > 0 && !this.quieto) { this.scossa = Math.max(0, this.scossa - dt); const q = this.scossa / 220 * this.px * 2.2; this.cv.style.transform = `translate(${(Math.random() - 0.5) * 2 * q}px,${(Math.random() - 0.5) * 2 * q}px)`; } else if (this.cv.style.transform) this.cv.style.transform = '';
  }
  mostraOcchi(dt) {
    if (this.cv.width !== this.BW || this.cv.height !== this.BH) { this.cv.width = this.BW; this.cv.height = this.BH; }
    this.scia(dt);
    if (this.inLotta) this.compagna(dt); this.gattina(dt); this.effetti(dt); if (this.velo) { this.velo.t += dt; this.vela(); }
    if (this.guasto > 0) { this.guasto -= dt; if (!this.quieto) this.sfarfalla(); }
    const cx = this.cx; cx.putImageData(this.im, 0, 0);
    if (this.pieni && this.morbide && this.aloni.length) { cx.globalCompositeOperation = 'lighter'; for (const [x, y, r, f] of this.aloni) { cx.globalAlpha = f; cx.drawImage(ALONE, x - r, y - r, r * 2, r * 2); } cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  }
}
export function disegnaSu(cv, f, nome, fr, tinta) { // un ritratto dentro i menu
  const A = ATL[f][nome], F = G?.f[f]; if (!A || !F || !cv.isConnected) return; const R = G.R, w = A[2] * R, h = A[3] * R, sx = A[0] * R + fr * w, sy = A[1] * R; if (cv.width !== w) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d'), im = x.createImageData(w, h), b = new Uint32Array(im.data.buffer);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = F.a[(sy + j) * F.w + sx + i]; b[j * w + i] = c ? crudi[tinta ? tinta[c] : c] : 0; } x.putImageData(im, 0, 0);
}
const tessere = {}; function tesseraDi(n) { // un'icona su una tela sua, per metterla sopra la scena in 3D
  if (tessere[n]) return tessere[n]; const F = G.f.icone, i = ATL.icone[n], q = 32 * G.R, c = document.createElement('canvas'); c.width = c.height = q; const x = c.getContext('2d'), im = x.createImageData(q, q), b = new Uint32Array(im.data.buffer), X = i % 10 * q, Y = (i / 10 | 0) * q; for (let j = 0; j < q; j++) for (let k = 0; k < q; k++) { const a = F.a[(Y + j) * F.w + X + k]; if (a) b[j * q + k] = crudi[a]; } x.putImageData(im, 0, 0); return tessere[n] = c;
}
