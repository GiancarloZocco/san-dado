// I modelli 3D della scheda personaggio. Sono nuvole di punti: a ogni fotogramma si girano, si illuminano e diventano la stessa pixel art del resto del gioco.
import { ATL } from './atlante.js';
import { MODELLI } from './modelli.js';
export const COLORI = ATL.pal.map(h => { const n = parseInt(String(h).replace('#', ''), 16); return (0xff000000 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; });
export const RAMPE = { pietra: 0, legno: 1, vino: 2, musco: 3, acqua: 4, blu: 5, viola: 6, fuoco: 7, osso: 8, carne: 9, ferro: 10, topo: 11, rosa: 12, nero: 13 };
export const LUCIDO = 16, LUCENTE = 32, CHIARO = 64, SCURO = 128, ACCESO = { giallo: 15, arancio: 31, rosso: 47, ciano: 63, verde: 79, bianco: 95, viola: 111, crema: 127 }; // come sono scritti i materiali: rampa, più lucido, chiaro o scuro; oppure un colore che non prende ombra
const pacchi = {}, pronti = {};
async function apri(n) { // un pacchetto è un'immagine: tre strisce con posizioni, direzioni e materiali
  const im = new Image(); im.src = `m/${n}.png`; await im.decode(); const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data; return { d, n: w * h / 3 };
}
const pacco = n => pacchi[n] ||= apri(n).catch(() => new Promise(r => setTimeout(r, 600)).then(() => apri(n))).catch(e => { delete pacchi[n]; throw e; }); // se non arriva ci riprova
export async function carica(nomi) { // legge i modelli che servono, una volta sola; se un pacchetto non arriva, gli altri si vedono lo stesso
  await Promise.allSettled([...new Set(nomi)].filter(n => MODELLI[n] && !pronti[n]).map(async n => {
    const [pk, da, N, x0, y0, z0, sx, sy, sz, fitto = 0.0125] = MODELLI[n], { d, n: T } = await pacco(pk), p = new Float32Array(N * 3), q = new Uint16Array(N), m = new Uint8Array(N), o = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = (da + i) * 4, b = a + T * 4, c = b + T * 4, l = d[b + 2]; p[i * 3] = x0 + sx * (d[a] << 3 | l & 7) / 2047; p[i * 3 + 1] = y0 + sy * (d[a + 1] << 3 | l >> 3 & 7) / 2047; p[i * 3 + 2] = z0 + sz * (d[a + 2] << 2 | l >> 6) / 1023; q[i] = (d[b] >> 2) << 6 | d[b + 1] >> 2; m[i] = d[c]; o[i] = 0.4 + 0.6 * d[c + 1] / 255; }
    pronti[n] = { nome: n, N, p, q, m, o, fitto };
  }));
}
export const modello = n => pronti[n];
export const esiste = n => !!MODELLI[n];
// Le 4096 direzioni possibili di un punto
const DIR = new Float32Array(4096 * 3); for (let i = 0; i < 4096; i++) { let x = ((i >> 6) * 4 + 2) / 255 * 2 - 1, y = ((i & 63) * 4 + 2) / 255 * 2 - 1, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; } const l = Math.hypot(x, y, z); DIR[i * 3] = x / l; DIR[i * 3 + 1] = y / l; DIR[i * 3 + 2] = z / l; }
export const direzione = q => [DIR[q * 3], DIR[q * 3 + 1], DIR[q * 3 + 2]];
// Matrici 3x4, per righe
export const M = {
  una: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  per(a, b) { const r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return r; },
  posa(x, y, z, { gx = 0, gy = 0, gz = 0, k = 1, kx = k, ky = k, kz = k } = {}) { // gira attorno a z, poi x, poi y, e sposta
    const a = Math.cos(gz), b = Math.sin(gz), c = Math.cos(gx), d = Math.sin(gx), e = Math.cos(gy), f = Math.sin(gy);
    const R = [e * a + f * d * b, -e * b + f * d * a, f * c, c * b, c * a, -d, -f * a + e * d * b, f * b + e * d * a, e * c]; return [R[0] * kx, R[1] * ky, R[2] * kz, x, R[3] * kx, R[4] * ky, R[5] * kz, y, R[6] * kx, R[7] * ky, R[8] * kz, z];
  },
  punto: (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]],
};
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.42), LX = -0.4657, LY = 0.6706, LZ = 0.5774, CP = Math.cos(0.16), SP = Math.sin(0.16);
export class Tela3D {
  constructor(canvas, W, H, S, giu = -0.27) { // S: quanti pixel vale un'unità; giu: l'altezza del bordo basso
    Object.assign(this, { canvas, W, H, S, giu }); canvas.width = W; canvas.height = H; this.x = canvas.getContext('2d'); this.img = this.x.createImageData(W, H); this.px = new Uint32Array(this.img.data.buffer);
    const n = W * H * 4; this.zb = new Float32Array(n); this.mb = new Uint8Array(n); this.pb = new Uint8Array(n); this.lb = new Float32Array(n); this.dz = new Float32Array(W * H); this.dm = new Int16Array(W * H); this.dl = new Float32Array(W * H); this.dp = new Uint8Array(W * H); this.tav = new Float32Array(4096 * 5);
  }
  vista(giro) { const c = Math.cos(giro), s = Math.sin(giro); return [c, 0, s, 0, SP * s, CP, -SP * c, 0.9 - 0.9 * CP, -CP * s, SP, CP * c, -0.9 * SP]; } // giro attorno all'asse, poi la camera un po' dall'alto
  dove(V, x, y, z) { const q = M.punto(V, x, y, z), f = 1 / (1 - q[2] * 0.09); return [this.W / 2 + q[0] * this.S * f, this.H - (q[1] - this.giu) * this.S * f, q[2]]; }
  comincia() { this.zb.fill(-9); this.pb.fill(0); }
  punti(m, A, V, id, { mat = m.m, luce = 0, spettro = 0, tinta = -1, vetro = -1 } = {}) { // un modello: A dove sta, V da dove si guarda
    const R = M.per(V, A), { zb, mb, lb, pb, tav } = this, W2 = this.W * 2, H2 = this.H * 2, S = this.S * 2, cx = W2 / 2, giu = this.giu, { p, q, o, N } = m, k = 1 / Math.hypot(R[0], R[4], R[8]), k1 = 1 / Math.hypot(R[1], R[5], R[9]), k2 = 1 / Math.hypot(R[2], R[6], R[10]);
    for (let i = 0; i < 4096; i++) { const a = DIR[i * 3] * k, b = DIR[i * 3 + 1] * k1, c = DIR[i * 3 + 2] * k2; let nx = R[0] * a + R[1] * b + R[2] * c, ny = R[4] * a + R[5] * b + R[6] * c, nz = R[8] * a + R[9] * b + R[10] * c, j = i * 5; tav[j] = nz; if (nz < -0.2) continue; const df = nx * LX + ny * LY + nz * LZ, u = 1 - (nz > 0 ? nz : 0), rim = u > 0.2 ? Math.pow(u, 2.2) * Math.max(0, nx * 0.82 + ny * 0.3 - nz * 0.2) : 0, rx = 2 * df * nz - LZ; tav[j + 1] = 0.26 + 0.1 * ny + 0.34 * rim; tav[j + 2] = df > 0 ? 0.66 * df : 0; tav[j + 3] = rx > 0.5 ? 0.4 * Math.pow(rx, 14) : 0; tav[j + 4] = rx > 0.6 ? 0.75 * Math.pow(rx, 26) : 0; }
    const g = Math.max(2, Math.min(5, Math.round(m.fitto * S / Math.min(k, k1, k2) * 1.35))), meno = g >> 1;
    for (let i = 0; i < N; i++) {
      const j = q[i] * 5; if (tav[j] < -0.12) continue; const a = p[i * 3], b = p[i * 3 + 1], c = p[i * 3 + 2], z = R[8] * a + R[9] * b + R[10] * c + R[11], f = S / (1 - z * 0.09), X = (cx + (R[0] * a + R[1] * b + R[2] * c + R[3]) * f | 0) - meno, Y = (H2 - (R[4] * a + R[5] * b + R[6] * c + R[7] - giu) * f | 0) - meno;
      if (X < 0 || Y < 0 || X + g > W2 || Y + g > H2) continue; if (spettro && ((X >> 1) + (Y >> 1)) % spettro) continue; let t = mat[i], l; if (t === 255) continue; if (vetro >= 0 && (t & 15) === vetro && tav[j] > 0.34) { if (tav[j + 4] < 0.22) continue; t = 95; } /* il vetro: si vedono il bordo e il riflesso, in mezzo si passa con lo sguardo */ if (tinta >= 0 && (t & 15) !== 15) t = tinta | t & 192;
      if ((t & 15) === 15) l = 0; else { l = (tav[j + 1] + tav[j + 2] * 0.9) * o[i] + tav[j + 2] * 0.1; if (t & 48) l += t & 32 ? tav[j + 4] : tav[j + 3]; l = l * 6.1 - 0.35 + luce; if (t & 64) l += 0.95; if (t & 128) l -= 0.95; }
      for (let y = 0, r = Y * W2 + X; y < g; y++, r += W2) for (let x = 0; x < g; x++) { const e = r + x; if (z > zb[e]) { zb[e] = z; mb[e] = t; lb[e] = l; pb[e] = id; } }
    }
  }
  finisci(sfondo) { // da quattro campioni a un pixel, poi bordi e tavolozza
    const { W, H, zb, mb, lb, pb, dz, dm, dl, dp, px } = this, W2 = W * 2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, a = j * 2 * W2 + i * 2, b = a + 1, c = a + W2, d = c + 1, A = pb[a], B = pb[b], C = pb[c], D = pb[d], n = (A ? 1 : 0) + (B ? 1 : 0) + (C ? 1 : 0) + (D ? 1 : 0); if (n < 2) { dm[k] = -1; dz[k] = -9; dp[k] = 0; continue; }
      let e = -1, meglio = -9; for (const u of [a, b, c, d]) { if (!pb[u]) continue; let v = zb[u] * 0.2; const m = mb[u]; for (const w of [a, b, c, d]) if (w !== u && pb[w] && mb[w] === m) v += 1; if ((m & 15) === 15) v += 1; if (v > meglio) { meglio = v; e = u; } }
      const m = mb[e]; let z = 0, l = 0, q = 0; for (const u of [a, b, c, d]) if (pb[u] && mb[u] === m) { z += zb[u]; l += lb[u]; q++; } dm[k] = m; dz[k] = z / q; dl[k] = l / q; dp[k] = pb[e]; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, m = dm[k]; if (m < 0) { const v = i > 0 && dm[k - 1] >= 0 || i < W - 1 && dm[k + 1] >= 0 || j > 0 && dm[k - W] >= 0 || j < H - 1 && dm[k + W] >= 0; px[k] = v ? COLORI[93] : sfondo ? sfondo[k] : 0; continue; }
      if ((m & 15) === 15) { px[k] = COLORI[85 + (m >> 4)]; continue; } let l = dl[k] + BAY[(j & 3) * 4 + (i & 3)]; const z = dz[k] + 0.11; if (i > 0 && dm[k - 1] >= 0 && dz[k - 1] > z || i < W - 1 && dm[k + 1] >= 0 && dz[k + 1] > z || j > 0 && dm[k - W] >= 0 && dz[k - W] > z || j < H - 1 && dm[k + W] >= 0 && dz[k + W] > z) l -= 1.15; const L = l < 0 ? 0 : l > 5 ? 5 : l | 0; px[k] = COLORI[1 + (m & 15) * 6 + L]; }
  }
  macchia(x, y, z, c, r = 1) { // un granello: scintilla, fiocco, fumo
    x |= 0; y |= 0; for (let j = y; j < y + r; j++) for (let i = x; i < x + r; i++) if (i >= 0 && j >= 0 && i < this.W && j < this.H) { const k = j * this.W + i; if (z >= this.dz[k]) this.px[k] = COLORI[c]; }
  }
  mostra() { this.x.putImageData(this.img, 0, 0); }
  sotto(x, y) { x |= 0; y |= 0; for (let r = 0; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < this.W && b < this.H && this.dp[b * this.W + a] > 1) return this.dp[b * this.W + a]; } return this.dp[Math.max(0, Math.min(this.H - 1, y)) * this.W + Math.max(0, Math.min(this.W - 1, x))] || 0; }
}
