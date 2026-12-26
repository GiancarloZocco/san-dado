// Le piante dei piani. Ogni piano ha una forma sua (una serpe, un anello, una croce, un pettine, un labirinto, due sale, una chiocciola), girata e specchiata a caso.
// Qui si decide dove si cammina, dove stanno le stanze e quali passaggi sono sorvegliati. Chi c'è di guardia e cosa c'è nelle stanze lo decide mappa.js.
import { caso, intero, uno, mescola, pesato } from './caso.js';

const LATI = [[0, -1], [1, 0], [0, 1], [-1, 0]], MAX = [7, 6]; // quanti nodi al massimo, per lato: di più sulla mappa del telefono non si tocca
const ch = (i, j) => i + ',' + j;
export const PASSO = 4;
export class Pianta {
  constructor(R) { this.R = R; this.n = new Map(); this.a = []; this.ini = this.fine = null; }
  nodo(i, j) { const k = ch(i, j); if (!this.n.has(k)) this.n.set(k, { i, j }); return this.n.get(k); }
  ha(i, j) { return this.n.has(ch(i, j)); }
  arco(p, q) { return this.a.find(e => e.a === p && e.b === q || e.a === q && e.b === p); }
  lega(p, q, o) { const e = this.arco(p, q) || (this.a.push({ a: p, b: q }), this.a[this.a.length - 1]); return Object.assign(e, o); }
  fila(l) { const v = l.map(([i, j]) => this.nodo(i, j)); for (let k = 0; k + 1 < v.length; k++) this.lega(v[k], v[k + 1]); return v; }
  di(n) { return this.a.filter(e => e.a === n || e.b === n); }
  limiti() { let a = 99, b = -99, c = 99, d = -99; for (const n of this.n.values()) { a = Math.min(a, n.i); b = Math.max(b, n.i); c = Math.min(c, n.j); d = Math.max(d, n.j); } return [a, b, c, d]; }
  cista(i, j) { const [a, b, c, d] = this.limiti(), w = Math.max(b, i) - Math.min(a, i) + 1, h = Math.max(d, j) - Math.min(c, j) + 1; return Math.max(w, h) <= MAX[0] && Math.min(w, h) <= MAX[1]; } // resta nei limiti?
  liberi(n) { return LATI.map(([x, y]) => [n.i + x, n.j + y]).filter(([i, j]) => !this.ha(i, j) && this.cista(i, j)); }
  sala(i, j) { // quattro nodi che diventano una sala sola
    const v = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => Object.assign(this.nodo(i + x, j + y), { stanza: 1, sala: 1 })); this.lega(v[0], v[1], { fusa: 1 }); this.lega(v[2], v[3], { fusa: 1 }); this.lega(v[0], v[2], { fusa: 1 }); this.lega(v[1], v[3], { fusa: 1 }); (this.sale ||= []).push({ nodi: v, v: intero(this.R, 0, 2) }); return v;
  }
  strada(da, a, peso = () => 1) { // la strada che costa meno, passaggio per passaggio
    const D = new Map([[da, 0]]), prima = new Map(), fatti = new Set(); while (true) { let u = null; for (const [n, d] of D) if (!fatti.has(n) && (!u || d < D.get(u))) u = n; if (!u || u === a) break; fatti.add(u); for (const e of this.di(u)) { const v = e.a === u ? e.b : e.a, d = D.get(u) + peso(e); if (!D.has(v) || d < D.get(v)) { D.set(v, d); prima.set(v, e); } } }
    if (!D.has(a)) return null; const l = []; let n = a; while (n !== da) { const e = prima.get(n); l.unshift(e); n = e.a === n ? e.b : e.a; } return l;
  }
  lontano(da) { const D = new Map([[da, 0]]), q = [da]; let u = da; while (q.length) { u = q.shift(); for (const e of this.di(u)) { const v = e.a === u ? e.b : e.a; if (!D.has(v)) { D.set(v, D.get(u) + 1); q.push(v); } } } return u; }
}

// ---------- le forme. lung: quanto deve essere lunga la strada ----------
const FORME = {
  serpe(p, lung) { // un budello che gira su sé stesso, con qualche scorciatoia
    const R = p.R; let v = null; for (let k = 0; k < 80 && !v; k++) {
      const l = [[0, 0]], pres = new Set(['0,0']); let d = intero(R, 0, 3), lim = [0, 0, 0, 0]; while (l.length < lung) {
        const [x, y] = l[l.length - 1], voti = LATI.map(([dx, dy], q) => { const i = x + dx, j = y + dy, w = Math.max(lim[1], i) - Math.min(lim[0], i) + 1, h = Math.max(lim[3], j) - Math.min(lim[2], j) + 1; return [q, pres.has(ch(i, j)) || Math.max(w, h) > MAX[0] || Math.min(w, h) > MAX[1] ? 0 : q === d ? 1 : 1.4]; }).filter(z => z[1]); if (!voti.length) break;
        d = pesato(R, voti); const i = x + LATI[d][0], j = y + LATI[d][1]; l.push([i, j]); pres.add(ch(i, j)); lim = [Math.min(lim[0], i), Math.max(lim[1], i), Math.min(lim[2], j), Math.max(lim[3], j)]; }
      const [a, b] = [l[0], l[l.length - 1]]; if (l.length === lung && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) >= 3) v = l;
    }
    const f = p.fila(v || Array.from({ length: lung }, (_, k) => [k % 2 ? 1 : 0, k >> 1])); p.ini = f[0]; p.fine = f[f.length - 1]; let n = 0;
    for (const [k, u] of f.entries()) for (const [q, w] of f.entries()) if (q > k + 3 && n < 2 && w !== p.fine && Math.abs(u.i - w.i) + Math.abs(u.j - w.j) === 1 && caso(R) < 0.4) { p.lega(u, w); n++; }
  },
  anello(p) { // si può andare a destra o a sinistra: ci si ritrova dall'altra parte
    const R = p.R, w = intero(R, 3, 4), h = intero(R, 2, 4), giro = []; for (let i = 0; i < w; i++) giro.push([i, 0]); for (let j = 1; j < h; j++) giro.push([w - 1, j]); for (let i = w - 2; i >= 0; i--) giro.push([i, h - 1]); for (let j = h - 2; j > 0; j--) giro.push([0, j]);
    const v = p.fila(giro); p.lega(v[v.length - 1], v[0]); const a = intero(R, 0, w - 1), b = intero(R, 0, w - 1); p.ini = p.nodo(a, -1); p.lega(p.ini, p.nodo(a, 0)); p.fine = p.nodo(b, h); p.lega(p.fine, p.nodo(b, h - 1));
    if (w > 2 && h > 2) { const c = p.nodo(intero(R, 1, w - 2), intero(R, 1, h - 2)); c.stanza = c.tesoro = 1; p.lega(c, uno(R, LATI.map(([x, y]) => p.n.get(ch(c.i + x, c.j + y))).filter(n => n && n !== c))); }
  },
  croce(p) { // una sala in mezzo, e strade in tutte le direzioni: le scale sono in fondo a una
    const R = p.R; p.sala(0, 0); const bracci = mescola(R, [[0, -1], [1, 0], [0, 1], [-1, 0]]).map(([x, y], k) => { const l = [[x > 0 ? 1 : x < 0 ? 0 : intero(R, 0, 1), y > 0 ? 1 : y < 0 ? 0 : intero(R, 0, 1)]], n = k === 0 ? 1 : k === 1 ? 3 : intero(R, 1, 2); let [i, j] = l[0]; for (let q = 0; q < n; q++) { i += x; j += y; if (!p.cista(i, j)) break; l.push([i, j]); } if (k === 1 && l.length > 2) { const s = uno(R, [-1, 1]), [a, b] = [i + (x ? 0 : s), j + (y ? 0 : s)]; if (p.cista(a, b) && !p.ha(a, b)) l.push([a, b]); } return p.fila(l); });
    p.ini = bracci[0][bracci[0].length - 1]; p.fine = bracci[1][bracci[1].length - 1]; for (const b of bracci.slice(2)) b[b.length - 1].punta = 1;
  },
  pettine(p) { // un corridoio lungo, con stanze di qua e di là
    const R = p.R, n = intero(R, 5, 6), s = p.fila(Array.from({ length: n }, (_, i) => [i, 0])); p.ini = s[0]; const fondo = intero(R, n - 2, n - 1); let lato = uno(R, [-1, 1]);
    for (let i = 1; i < n; i++) { lato = -lato; if (i !== fondo && caso(R) < 0.3) continue; const l = [[i, 0], [i, lato]]; if (i === fondo || caso(R) < 0.45) l.push([i, lato * 2]); const v = p.fila(l); if (i === fondo) p.fine = v[v.length - 1]; else v[v.length - 1].punta = 1; }
    const t = [...p.n.values()].filter(q => q.j && q !== p.fine); for (const a of t) { const b = p.n.get(ch(a.i + 1, a.j)); if (b && b !== p.fine && caso(R) < 0.5) { p.lega(a, b); a.punta = b.punta = 0; } }
  },
  labirinto(p) { // corridoi che si aprono dappertutto, con qualche giro
    const R = p.R, w = intero(R, 4, 5), h = w > 4 ? 3 : intero(R, 3, 4), pila = [[0, 0]], pres = new Set(['0,0']); p.nodo(0, 0); while (pila.length) { const [x, y] = pila[pila.length - 1], v = mescola(R, LATI).map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && !pres.has(ch(a, b))); if (!v.length) { pila.pop(); continue; } pres.add(ch(...v[0])); p.fila([[x, y], v[0]]); pila.push(v[0]); }
    p.ini = p.nodo(0, 0); p.fine = p.lontano(p.ini); for (const n of p.n.values()) if (p.di(n).length === 1 && n !== p.ini && n !== p.fine) n.punta = 1;
    let g = 0; for (const n of mescola(R, [...p.n.values()])) { if (g > 1) break; const v = p.n.get(ch(n.i + 1, n.j)); if (v && !p.arco(n, v) && v !== p.fine && n !== p.fine) { p.lega(n, v); n.punta = v.punta = 0; g++; } }
  },
  sale(p) { // due sale, e due strade per andare dall'una all'altra
    const R = p.R, x = 3, y = intero(R, 0, 2), su = [[1, 0], [2, 0], [x, 0]], giu = [[0, 1], [0, 2], [1, 2], [2, 2], [x, 2]]; p.sala(0, 0); p.sala(x, y); for (let j = 1; j <= y; j++) su.push([x, j]); if (!y) giu.push([x, 1]); p.fila(su); p.fila(giu);
    p.ini = p.nodo(-1, intero(R, 0, 1)); p.lega(p.ini, p.nodo(0, p.ini.j)); p.fine = p.nodo(x + 2, y + intero(R, 0, 1)); p.lega(p.fine, p.nodo(x + 1, p.fine.j));
  },
  chiocciola(p) { // si gira, si gira, e le scale sono nel mezzo
    const w = 3, h = 4, l = []; let a = 0, b = w - 1, c = 0, d = h - 1; while (a <= b && c <= d) { for (let i = a; i <= b; i++) l.push([i, c]); c++; for (let j = c; j <= d; j++) l.push([b, j]); b--; if (c <= d) for (let i = b; i >= a; i--) l.push([i, d]); d--; if (a <= b) for (let j = d; j >= c; j--) l.push([a, j]); a++; }
    const v = p.fila(l.slice(0, 11)); p.ini = v[0]; p.fine = v[v.length - 1]; if (caso(p.R) < 0.5) { const k = intero(p.R, 2, 4), u = v[k], q = v.find((n, z) => z > k + 3 && n !== p.fine && Math.abs(n.i - u.i) + Math.abs(n.j - u.j) === 1); if (q) p.lega(u, q); }
  },
};
export const NOMI = Object.keys(FORME);
const PESI = { serpe: 3, anello: 2.4, croce: 2.4, pettine: 2, labirinto: 2, sale: 2, chiocciola: 1.2 };

// ---------- dalla forma al piano ----------
// cose: che stanze speciali servono. minimo: quanti scontri ci sono per forza fino alle scale. in tutto: quanti in totale
export function disegna(R, { cose, minimo, tutto, lung = 9, tranne, forma }) {
  let p; for (let prova = 0; prova < 40; prova++) {
    const tipo = forma || pesato(R, NOMI.filter(n => n !== tranne).map(n => [n, PESI[n]])); p = new Pianta(R); FORME[tipo](p, lung); p.tipo = tipo; p.ini.stanza = p.fine.stanza = 1;
    p.minimo = -1; if (!stanzette(p, cose.slice())) continue; const s = p.strada(p.ini, p.fine); if (!s || s.length < 3) continue; sorveglia(p, minimo, tutto); if (p.minimo >= minimo) break;
  }
  if (p.minimo < 0) return disegna(R, { cose, minimo, tutto, lung, forma: 'serpe' }); apri(p); gira(p); return p;
}
function stanzette(p, cose) { // le stanze speciali stanno in fondo ai rami: prima quelli che ci sono già, poi se ne aprono di nuovi
  const R = p.R, punte = mescola(R, [...p.n.values()].filter(n => n.punta && n !== p.ini && n !== p.fine && !n.sala)), teso = [...p.n.values()].find(n => n.tesoro); if (teso) { const k = cose.indexOf('forziere'); if (k >= 0) { teso.cosa = 'forziere'; cose.splice(k, 1); } }
  for (const n of punte) { if (!cose.length) break; n.cosa = cose.shift(); n.stanza = 1; }
  const via = new Set((p.strada(p.ini, p.fine) || []).flatMap(e => [e.a, e.b])); while (cose.length) { const l = mescola(R, [...p.n.values()].filter(n => n !== p.ini && n !== p.fine && !n.cosa && p.liberi(n).length)).sort((a, b) => via.has(b) - via.has(a)); if (!l.length) return false; const h = l[Math.min(l.length - 1, Math.floor(caso(R) ** 1.5 * l.length))], [i, j] = uno(R, p.liberi(h)), n = p.nodo(i, j); n.cosa = cose.shift(); n.stanza = n.ramo = 1; p.lega(h, n); } return true;
}
function sorveglia(p, minimo, tutto) {
  const R = p.R, conto = l => l ? l.filter(e => e.g).length : 0, peso = e => (e.g ? 100 : 0) + 1, metti = (e, o) => { e.g = { ...o }; };
  for (const e of p.di(p.fine)) if (!e.fusa) metti(e, { scale: 1 }); for (const e of p.a) { const c = e.a.cosa || e.b.cosa; if (c === 'forziere') metti(e, { forziere: 1 }); }
  for (let k = 0; k < 30; k++) { const l = p.strada(p.ini, p.fine, peso); if (conto(l) >= minimo) break; let v = l.filter(e => !e.g && !e.fusa && e.a !== p.ini && e.b !== p.ini); if (!v.length) v = l.filter(e => !e.g && !e.fusa); if (!v.length) break; metti(uno(R, v), {}); }
  p.minimo = conto(p.strada(p.ini, p.fine, peso)); let n = p.a.filter(e => e.g).length; for (const e of mescola(R, p.a)) { if (n >= tutto) break; if (e.g || e.fusa || e.a === p.ini || e.b === p.ini) continue; const c = e.a.cosa || e.b.cosa; if (c && c !== 'altare') continue; metti(e, { extra: 1 }); n++; }
}
function apri(p) { // qualche nodo diventa una stanza, qualche corridoio una stanza lunga
  const R = p.R; for (const n of p.n.values()) if (!n.stanza && caso(R) < 0.5) n.stanza = 1; let k = intero(R, 1, 2); for (const e of mescola(R, p.a)) { if (!k) break; if (e.g || e.fusa || [e.a, e.b].some(n => n.cosa || n.sala || n === p.ini || n === p.fine)) continue; e.fusa = 1; e.a.stanza = e.b.stanza = 1; k--; }
}
export function gira(p) { // otto modi di guardarla: così la stessa forma non va mai dalla stessa parte
  const q = intero(p.R, 0, 7); const f = n => { let { i, j } = n; if (q & 4) [i, j] = [j, i]; if (q & 1) i = -i; if (q & 2) j = -j; n.i = i; n.j = j; }; for (const n of p.n.values()) f(n); let a = 99, c = 99; for (const n of p.n.values()) { a = Math.min(a, n.i); c = Math.min(c, n.j); } p.cols = p.rows = 0; for (const n of p.n.values()) { n.i -= a; n.j -= c; p.cols = Math.max(p.cols, n.i + 1); p.rows = Math.max(p.rows, n.j + 1); } p.n = new Map([...p.n.values()].map(n => [ch(n.i, n.j), n]));
}
