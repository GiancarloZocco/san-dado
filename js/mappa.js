// Genera un piano: stanze e corridoi su una griglia, con guardie, forzieri, fontane e segreti.
import { REGOLE } from './regole.js';
import { osteScende } from './oste.js';
import { caso, intero, uno, mescola, pesato } from './caso.js';
import { GRUPPI, ELITE, BOSS } from './nemici.js';
import { luogo } from './luoghi.js';
import { assegna } from './scopi.js';
import { Pianta, disegna, gira } from './piante.js';

export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // nord, est, sud, ovest
const PASSO = 4;

export function generaPiano(P) {
  const R = { s: (P.seme ^ Math.imul(P.piano, 7919)) | 0 };
  for (let i = 0; i < 5; i++) caso(R);
  const zona = luogo(P), dentro = (P.piano - 1) % 3; // zona: quale posto è, non a che giro sei
  const m = dentro === 2 ? pianoBoss(P, R, zona) : pianoNormale(P, R, zona, dentro); assegna(P, m, R, zona, dentro); return m;
}

function vuoto(cols, rows) {
  const w = cols * PASSO + 1, h = rows * PASSO + 1;
  return { w, h, c: new Array(w * h).fill(1), visto: new Array(w * h).fill(0), guardie: [], cose: [], torce: [], passi: 0 };
}
const centro = n => [2 + PASSO * n.i, 2 + PASSO * n.j];
function scava(m, x, y, v = 0) { m.c[y * m.w + x] = v; }
function stanza(m, n) { const [cx, cy] = centro(n); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) scava(m, cx + x, cy + y); n.stanza = 1; }
function corridoio(m, a, b, segreto) {
  const [ax, ay] = centro(a), [bx, by] = centro(b), dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
  for (let k = 0; k <= PASSO; k++) scava(m, ax + dx * k, ay + dy * k);
  if (segreto) scava(m, ax + dx * 2, ay + dy * 2, 2);
  return [ax + dx * 2, ay + dy * 2];
}

// i premi delle guardie di un piano
function gruppo(R, zona, dentro, usati) {
  // mai due volte lo stesso gruppo, e chi si è già visto su questo piano torna di rado
  let v = GRUPPI[zona].filter(g => g[2] <= dentro).map(g => [g[0], g[1] * (g[2] === dentro ? 1.6 : 0.8) * (g[0].length < 2 ? REGOLE.piano.soli : 1) * (usati.has(g[0].join()) ? 0.02 : 1) * [...new Set(g[0])].reduce((p, id) => p * (usati.has(id) ? 0.3 : 1), 1)]);
  const g = pesato(R, v); usati.add(g.join()); for (const id of g) usati.add(id); return g.slice();
}

// Dalla pianta alle celle: corridoi, stanze, stanze lunghe e sale con le colonne
function costruisci(p) {
  const m = vuoto(p.cols, p.rows); m.forma = p.tipo; for (const e of p.a) { e.porta = corridoio(m, e.a, e.b); if (!e.fusa) continue; const [ax, ay] = centro(e.a), dx = e.b.i - e.a.i, dy = e.b.j - e.a.j; for (let k = 0; k <= PASSO; k++) for (let o = -1; o <= 1; o++) scava(m, ax + dx * k + (dy ? o : 0), ay + dy * k + (dx ? o : 0)); }
  for (const n of p.n.values()) if (n.stanza) stanza(m, n);
  for (const s of p.sale || []) { const x = 2 + PASSO * Math.min(...s.nodi.map(n => n.i)), y = 2 + PASSO * Math.min(...s.nodi.map(n => n.j)); for (let j = -1; j <= PASSO + 1; j++) for (let i = -1; i <= PASSO + 1; i++) scava(m, x + i, y + j); for (const [i, j] of [[[2, 2]], [[1, 1], [3, 1], [1, 3], [3, 3]], [[1, 2], [2, 2], [3, 2]]][s.v]) scava(m, x + i, y + j, 1); }
  return m;
}
function segreto(m, p, R) { // una stanza dietro un muro finto, se c'è posto
  for (const n of mescola(R, [...p.n.values()])) for (const [dx, dy] of mescola(R, DIR)) { const i = n.i + dx, j = n.j + dy; if (i < 0 || j < 0 || i >= p.cols || j >= p.rows || p.ha(i, j)) continue; const q = p.nodo(i, j); corridoio(m, n, q, true); const [x, y] = centro(q); m.cose.push({ x, y, t: 'forziere', segreto: 1 }); return; }
}
const coppiaDi = (P, R, zona) => { const a = P.boss?.[zona] || BOSS[zona][0]; return mescola(R, [a, uno(R, BOSS[zona].filter(x => x !== a))]); }; // in due, in fondo ce ne sono due
const affolla = (P, R, zona, ids) => P.due && ids.length < 3 && caso(R) < (ids.length === 1 ? 1 : REGOLE.due.folla) ? [...ids, uno(R, GRUPPI[zona].filter(g => g[0].length > 1).map(g => g[0][g[0].length - 1]))] : ids; // in due i gruppi sono più grossi
function pianoNormale(P, R, zona, dentro) {
  const F = REGOLE.piano, cose = dentro ? ['forziere', 'mercante', pesato(R, [['fontana', 6], ['altare', 4]]), 'altare', 'altare'] : ['forziere', pesato(R, [['fontana', 5], ['altare', 5]]), 'altare', 'altare']; if (osteScende(P, R)) cose.splice(cose.lastIndexOf('altare'), 1, 'oste'); // prende il posto di un incontro
  const p = disegna(R, { cose: mescola(R, cose), minimo: F.minimo[dentro], tutto: F.tutto[dentro], lung: intero(R, ...F.lung), tranne: P.forma }), m = costruisci(p), usati = new Set(); P.forma = p.tipo;
  for (const e of p.a) if (e.g) { const [x, y] = e.porta, el = e.g.forziere && dentro === 1; m.guardie.push({ x, y, ids: el ? uno(R, ELITE[zona]).slice() : affolla(P, R, zona, gruppo(R, zona, dentro, usati)), tipo: el ? 'elite' : 'normale', premio: { t: el ? 'modifica' : 'exp' }, ...(e.g.forziere || e.g.extra ? { ramo: 1 } : {}) }); }
  for (const n of p.n.values()) if (n.cosa) { const [x, y] = centro(n); m.cose.push({ x, y, t: n.cosa }); }
  if (P.caduto && P.caduto.piano === P.piano) { const g = m.guardie.find(g => !g.ramo) || m.guardie[0]; if (g) { g.ids = ['prima']; g.tipo = 'elite'; g.premio = { t: 'eredita' }; } } // il garzone di prima aspetta al piano dove è caduto
  const [gx, gy] = centro(p.fine); m.cose.push({ x: gx, y: gy, t: 'scale' }); const nodi = [...p.n.values()]; if (caso(R) < REGOLE.roba.segreta) segreto(m, p, R);
  arreda(m, R, zona, nodi); inizio(m, p); return m;
}
function pianoBoss(P, R, zona) { // un ingresso sorvegliato, l'atrio con chi vende e chi cura, e in fondo lui
  const p = new Pianta(R), s = uno(R, [-1, 1]), giro = uno(R, [[[0, 1], [s, 1], [s, 2]], [[0, 1], [0, 2], [s, 2]], [[0, 1], [0, 2], [0, 3]], [[0, 1], [s, 1], [2 * s, 1]]]); p.tipo = 'atrio'; const via = p.fila([[0, 0], ...giro]), atrio = via[0], sx = p.nodo(-1, 0), dx = p.nodo(1, 0), fine = p.nodo(0, -1);
  for (const n of [sx, dx, fine]) p.lega(atrio, n); p.ini = via[3]; p.fine = fine; for (const n of [atrio, sx, dx, fine, p.ini]) n.stanza = 1; if (caso(R) < 0.5) via[1].stanza = 1;
  const lib = p.liberi(via[2]), al = lib.length ? p.nodo(...uno(R, lib)) : null; if (al) { p.lega(via[2], al); al.stanza = 1; al.cosa = 'altare'; } sx.cosa = 'mercante'; dx.cosa = 'fontana'; const n = REGOLE.piano.primaDelBoss; if (n > 0) p.arco(via[1], atrio).g = {}; if (n > 1) p.arco(via[2], via[1]).g = {};
  gira(p); const m = costruisci(p), usati = new Set(), [fx, fy] = centro(fine), [ax, ay] = centro(atrio), ox = Math.sign(fx - ax), oy = Math.sign(fy - ay), [rx, ry] = centro(dx);
  for (const e of p.a) if (e.g) m.guardie.push({ x: e.porta[0], y: e.porta[1], ids: affolla(P, R, zona, gruppo(R, zona, 1, usati)), tipo: 'normale', premio: { t: 'exp' } });
  for (const q of p.n.values()) if (q.cosa) { const [x, y] = centro(q); m.cose.push({ x, y, t: q.cosa }); } m.cose.push({ x: rx + (ox || 1), y: ry + (oy || 1), t: 'arrotino' }, { x: fx + ox, y: fy + oy, t: 'scale' });
  m.guardie.push({ x: fx, y: fy, ids: P.due ? coppiaDi(P, R, zona) : [P.piano === 9 && REGOLE.difficolta[P.diff ?? 1].mente ? 'fondo' : P.boss?.[zona] || BOSS[zona][0]], tipo: 'boss', premio: { t: 'boss' } });
  if (P.caduto && P.caduto.piano === P.piano) { const [x, y] = p.arco(atrio, sx).porta; m.guardie.push({ x, y, ids: ['prima'], tipo: 'elite', premio: { t: 'eredita' } }); }
  m.boss = 1; arreda(m, R, zona, [...p.n.values()], true); inizio(m, p); return m;
}
function inizio(m, p) { const e = p.di(p.ini)[0]; partenza(m, p.ini, e.a === p.ini ? e.b : e.a); }

function arreda(m, R, zona, nodi, boss) {
  const occ = new Set([...m.cose, ...m.guardie].map(o => o.x + ',' + o.y));
  for (const n of nodi) {
    const [cx, cy] = centro(n);
    if (n.stanza) {
      for (const [ax, ay] of mescola(R, [[-1, -1], [1, -1], [-1, 1], [1, 1]])) {
        const k = (cx + ax) + ',' + (cy + ay), muro = (x, y) => cella(m, x, y) === 1; if (occ.has(k) || muro(cx + ax, cy + ay) || !muro(cx + ax * 2, cy + ay) || !muro(cx + ax, cy + ay * 2)) continue; // solo negli angoli veri
        const q = caso(R);
        if (q < 0.34) { m.cose.push({ x: cx + ax, y: cy + ay, t: 'barile', v: intero(R, 0, 1) }); occ.add(k); }
        else if (q < 0.5) { m.cose.push({ x: cx + ax, y: cy + ay, t: 'decoro', v: intero(R, 0, 2) }); occ.add(k); }
      }
    }
    // torce sui muri
    const muri = [];
    const r = n.stanza ? 1 : 0;
    for (let d = 0; d < 4; d++) for (let k = -r; k <= r; k++) {
      const [dx, dy] = DIR[d], x = cx + (dx ? dx * r : k), y = cy + (dy ? dy * r : k);
      if (m.c[y * m.w + x] === 0 && m.c[(y + dy) * m.w + x + dx] === 1) muri.push({ x, y, d });
    }
    const quante = n.stanza ? intero(R, 1, 2) : caso(R) < 0.45 ? 1 : 0;
    for (const t of mescola(R, muri).slice(0, boss ? 3 : quante)) m.torce.push(t);
  }
}
function partenza(m, a, b) {
  const [x, y] = centro(a), dx = Math.sign(b.i - a.i), dy = Math.sign(b.j - a.j);
  m.ini = { x, y, d: DIR.findIndex(q => q[0] === dx && q[1] === dy) };
}

// Mette un incontro segreto davanti a un muro: in fondo a una stanza laterale se c'è, altrimenti nella stanza di partenza.
export function apriMuro(m, ev = 'muro', tranne = [], ingresso) { // ingresso: prima prova vicino a dove si comincia, senza togliere il posto agli altri incontri
  if (m.cose.some(c => c.ev === ev)) return true;
  const altari = m.cose.filter(c => c.t === 'altare' && !c.via && !tranne.includes(c.ev)), posti = ingresso ? [null, ...altari] : [...altari, null];
  for (const c of posti) {
    const cx = c ? c.x : m.ini.x, cy = c ? c.y : m.ini.y;
    for (const [dx, dy] of DIR) { // di spalle all'ingresso: davanti si cammina, dietro c'è pietra
      const x = cx + dx, y = cy + dy;
      if (cella(m, x, y) !== 0 || cella(m, x + dx, y + dy) !== 1 || cella(m, x - dy, y + dx) !== 0 || cella(m, x + dy, y - dx) !== 0) continue;
      if (c && cella(m, cx - dx * 2, cy - dy * 2) !== 0) continue; if (cosaA(m, x, y) || guardiaA(m, x, y)) continue;
      if (c) { c.x = x; c.y = y; c.ev = ev; } else m.cose.push({ x, y, t: 'altare', ev }); delete m._luce; return true;
    }
  }
  return false;
}

export const cella = (m, x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h ? 1 : m.c[y * m.w + x];
export const cosaA = (m, x, y) => m.cose.find(o => o.x === x && o.y === y && !o.via);
export const guardiaA = (m, x, y) => m.guardie.find(g => g.x === x && g.y === y && !g.fatta);

// illumina la mappa intorno a te
export function guarda(m, x, y) {
  const segna = (a, b) => { if (a >= 0 && b >= 0 && a < m.w && b < m.h) m.visto[b * m.w + a] = 1; };
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) segna(x + dx, y + dy);
  for (const [dx, dy] of DIR) {
    let a = x, b = y;
    for (let k = 0; k < 7; k++) {
      a += dx; b += dy; segna(a, b);
      if (cella(m, a, b) !== 0) break;
      segna(a + dy, b + dx); segna(a - dy, b - dx);
      if (guardiaA(m, a, b)) break;
    }
  }
}
// strada più corta tra celle già viste, per camminare toccando la mappa
// Quando in giro non c'è più nessuno, o resta solo chi sorveglia le scale, la mappa segna la strada per arrivarci. Risponde con quanti ne restano, o null se non c'è niente di nuovo da dire
export function svelaScale(m, x0, y0) {
  const S = m.cose.find(c => c.t === 'scale'), r = m.guardie.filter(g => !g.fatta); if (!S || r.length > 1) return null;
  const via = salta => { const q = [[x0, y0]], da = new Map([[x0 + ',' + y0, null]]); while (q.length) { const [x, y] = q.shift(); if (x === S.x && y === S.y) { const l = []; let k = x + ',' + y; while (k) { l.push(k.split(',').map(Number)); k = da.get(k); } return l; } for (const [dx, dy] of DIR) { const a = x + dx, b = y + dy, k = a + ',' + b; if (da.has(k) || cella(m, a, b) !== 0 || !salta && guardiaA(m, a, b)) continue; da.set(k, x + ',' + y); q.push([a, b]); } } return null; };
  if (r.length && via(0)) return null; const l = via(1); if (!l || l.every(([x, y]) => m.visto[y * m.w + x])) return null;
  for (const [x, y] of l) for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if (a >= 0 && b >= 0 && a < m.w && b < m.h && cella(m, a, b) !== 2) m.visto[b * m.w + a] = 1; return r.length;
}
export function strada(m, x0, y0, x1, y1) {
  const q = [[x0, y0]], da = new Map([[x0 + ',' + y0, null]]);
  while (q.length) {
    const [x, y] = q.shift();
    if (x === x1 && y === y1) { const r = []; let k = x + ',' + y; while (da.get(k)) { r.push(k.split(',').map(Number)); k = da.get(k); } return r.reverse(); }
    for (const [dx, dy] of DIR) {
      const a = x + dx, b = y + dy, k = a + ',' + b;
      if (da.has(k) || cella(m, a, b) !== 0 || !m.visto[b * m.w + a]) continue;
      if (guardiaA(m, a, b) && !(a === x1 && b === y1)) continue;
      const c = cosaA(m, a, b); if (c && !['decoro', 'barile'].includes(c.t) && !(a === x1 && b === y1)) continue;
      da.set(k, x + ',' + y); q.push([a, b]);
    }
  }
  return null;
}
