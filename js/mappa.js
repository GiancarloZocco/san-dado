// Genera un piano: stanze e corridoi su una griglia, con guardie, forzieri, fontane e segreti.
import { caso, intero, uno, mescola, pesato } from './caso.js';
import { GRUPPI, ELITE, BOSS } from './nemici.js';
import { luogo } from './luoghi.js';

export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // nord, est, sud, ovest
const PASSO = 4;

export function generaPiano(P) {
  const R = { s: (P.seme ^ Math.imul(P.piano, 7919)) | 0 };
  for (let i = 0; i < 5; i++) caso(R);
  const zona = luogo(P), dentro = (P.piano - 1) % 3; // zona: quale posto è, non a che giro sei
  return dentro === 2 ? pianoBoss(P, R, zona) : pianoNormale(P, R, zona, dentro);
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
function premi(P, R, n, zona) {
  const lista = [];
  const base = [['spirito', 56], ['equip', 20], ['cimelio', 12], ['travaso', P.piano > 1 ? 12 : 0]];
  for (let k = 0; k < n; k++) lista.push(pesato(R, base));
  // almeno due spiriti e un equipaggiamento per piano
  if (n >= 3) {
    if (!lista.includes('equip')) lista[intero(R, 1, n - 1)] = 'equip';
    let s = lista.filter(x => x === 'spirito').length;
    for (let k = 0; k < n && s < 2; k++) if (lista[k] !== 'equip' && lista[k] !== 'spirito') { lista[k] = 'spirito'; s++; }
  }
  if (P.piano === 1) lista[0] = 'spirito';
  let ultimo = null;
  return lista.map(t => {
    const o = { t };
    if (t === 'spirito') { o.sp = uno(R, P.spiriti.filter(x => x !== ultimo)); ultimo = o.sp; }
    return o;
  });
}
function gruppo(R, zona, dentro, usati) {
  // mai due volte lo stesso gruppo, e chi si è già visto su questo piano torna di rado
  let v = GRUPPI[zona].filter(g => g[2] <= dentro).map(g => [g[0], g[1] * (g[2] === dentro ? 1.6 : 0.8) * (usati.has(g[0].join()) ? 0.02 : 1) * [...new Set(g[0])].reduce((p, id) => p * (usati.has(id) ? 0.3 : 1), 1)]);
  const g = pesato(R, v); usati.add(g.join()); for (const id of g) usati.add(id); return g.slice();
}

function pianoNormale(P, R, zona, dentro) {
  const cols = 3, rows = 4;
  let via = null;
  for (let prova = 0; prova < 400 && !via; prova++) {
    const v = [{ i: intero(R, 0, cols - 1), j: rows - 1 }], pres = new Set([v[0].i + ',' + v[0].j]);
    while (v.length < 9) {
      const u = v[v.length - 1]; if (u.j === 0 && v.length >= 5) break;
      const pos = DIR.map(([dx, dy]) => ({ i: u.i + dx, j: u.j + dy })).filter(n => n.i >= 0 && n.j >= 0 && n.i < cols && n.j < rows && !pres.has(n.i + ',' + n.j));
      if (!pos.length) break;
      const n = uno(R, pos); v.push(n); pres.add(n.i + ',' + n.j);
    }
    if (v[v.length - 1].j === 0 && v.length >= 5 && v.length <= 7) via = v;
  }
  if (!via) via = [{ i: 1, j: 3 }, { i: 1, j: 2 }, { i: 0, j: 2 }, { i: 0, j: 1 }, { i: 0, j: 0 }];
  const m = vuoto(cols, rows), pres = new Map(via.map(n => [n.i + ',' + n.j, n]));
  const archi = [];
  for (let k = 0; k + 1 < via.length; k++) archi.push({ a: via[k], b: via[k + 1], via: k });
  // rami laterali
  const speciali = [];
  if (dentro === 0) speciali.push('forziere', pesato(R, [['fontana', 5], ['altare', 5]]), 'altare');
  else speciali.push('forziere', 'mercante', pesato(R, [['fontana', 6], ['altare', 4]]));
  const rami = [];
  for (const n of mescola(R, via.slice(0, -1))) {
    if (rami.length >= speciali.length) break;
    const pos = mescola(R, DIR).map(([dx, dy]) => ({ i: n.i + dx, j: n.j + dy })).filter(q => q.i >= 0 && q.j >= 0 && q.i < cols && q.j < rows && !pres.has(q.i + ',' + q.j));
    if (!pos.length) continue;
    const q = pos[0]; q.cosa = speciali[rami.length]; pres.set(q.i + ',' + q.j, q); rami.push({ a: n, b: q, ramo: 1 });
  }
  // stanza segreta: solo se c'è posto
  let segreta = null;
  if (caso(R) < 0.75) {
    for (const n of mescola(R, [...pres.values()])) {
      const pos = mescola(R, DIR).map(([dx, dy]) => ({ i: n.i + dx, j: n.j + dy })).filter(q => q.i >= 0 && q.j >= 0 && q.i < cols && q.j < rows && !pres.has(q.i + ',' + q.j));
      if (pos.length) { segreta = pos[0]; pres.set(segreta.i + ',' + segreta.j, segreta); corridoio(m, n, segreta, true); const [x, y] = centro(segreta); m.cose.push({ x, y, t: 'forziere', segreto: 1 }); break; }
    }
  }
  for (const a of archi) a.porta = corridoio(m, a.a, a.b);
  for (const a of rami) a.porta = corridoio(m, a.a, a.b);
  stanza(m, via[0]); stanza(m, via[via.length - 1]);
  for (const a of rami) stanza(m, a.b);
  for (const n of via.slice(1, -1)) if (caso(R) < 0.6) stanza(m, n);

  // guardie
  const usati = new Set(), nArchi = archi.length, indici = [nArchi - 1];
  const resto = mescola(R, archi.map((_, k) => k).filter(k => k > 0 && k < nArchi - 1)).slice(0, 2);
  indici.push(...resto); if (indici.length < 3) indici.push(0);
  indici.sort((a, b) => a - b);
  const pr = premi(P, R, indici.length, zona);
  indici.forEach((k, q) => m.guardie.push({ x: archi[k].porta[0], y: archi[k].porta[1], ids: gruppo(R, zona, dentro, usati), tipo: 'normale', premio: pr[q] }));
  for (const a of rami) {
    const [x, y] = centro(a.b); m.cose.push({ x, y, t: a.b.cosa });
    if (a.b.cosa === 'forziere') {
      const el = dentro === 1;
      m.guardie.push({ x: a.porta[0], y: a.porta[1], ids: el ? uno(R, ELITE[zona]).slice() : gruppo(R, zona, dentro, usati), tipo: el ? 'elite' : 'normale', premio: el ? { t: 'modifica' } : premi(P, R, 1, zona)[0], ramo: 1 });
    }
  }
  // il garzone di prima aspetta al piano dove è caduto
  if (P.caduto && P.caduto.piano === P.piano) {
    const g = m.guardie.find(g => !g.ramo && g !== m.guardie[0]) || m.guardie[0];
    if (g) { g.ids = ['prima']; g.tipo = 'elite'; g.premio = { t: 'eredita' }; }
  }
  const [gx, gy] = centro(via[via.length - 1]); m.cose.push({ x: gx, y: gy, t: 'scale' });
  arreda(m, R, zona, [...pres.values()]);
  partenza(m, via[0], via[1]);
  return m;
}

function pianoBoss(P, R, zona) {
  const m = vuoto(3, 3), ini = { i: 1, j: 2 }, atrio = { i: 1, j: 1 }, sx = { i: 0, j: 1 }, dx = { i: 2, j: 1 }, fine = { i: 1, j: 0 };
  corridoio(m, ini, atrio); corridoio(m, atrio, sx); corridoio(m, atrio, dx); corridoio(m, atrio, fine);
  for (const n of [atrio, sx, dx, fine]) stanza(m, n);
  const [lx, ly] = centro(sx), [rx, ry] = centro(dx), [fx, fy] = centro(fine);
  m.cose.push({ x: lx, y: ly, t: 'mercante' }, { x: rx, y: ry, t: 'fontana' }, { x: rx + 1, y: ry - 1, t: 'arrotino' }, { x: fx, y: fy - 1, t: 'scale' });
  m.guardie.push({ x: fx, y: fy, ids: [P.boss?.[zona] || BOSS[zona][0]], tipo: 'boss', premio: { t: 'boss' } });
  if (P.caduto && P.caduto.piano === P.piano) { const [x, y] = [lx + 2, ly]; m.guardie.push({ x, y, ids: ['prima'], tipo: 'elite', premio: { t: 'eredita' } }); }
  m.boss = 1;
  arreda(m, R, zona, [ini, atrio, sx, dx, fine], true);
  partenza(m, ini, atrio);
  return m;
}

function arreda(m, R, zona, nodi, boss) {
  const occ = new Set([...m.cose, ...m.guardie].map(o => o.x + ',' + o.y));
  for (const n of nodi) {
    const [cx, cy] = centro(n);
    if (n.stanza) {
      for (const [ax, ay] of mescola(R, [[-1, -1], [1, -1], [-1, 1], [1, 1]])) {
        const k = (cx + ax) + ',' + (cy + ay); if (occ.has(k)) continue;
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
export function strada(m, x0, y0, x1, y1) {
  const q = [[x0, y0]], da = new Map([[x0 + ',' + y0, null]]);
  while (q.length) {
    const [x, y] = q.shift();
    if (x === x1 && y === y1) { const r = []; let k = x + ',' + y; while (da.get(k)) { r.push(k.split(',').map(Number)); k = da.get(k); } return r.reverse(); }
    for (const [dx, dy] of DIR) {
      const a = x + dx, b = y + dy, k = a + ',' + b;
      if (da.has(k) || cella(m, a, b) !== 0 || !m.visto[b * m.w + a]) continue;
      if (guardiaA(m, a, b) && !(a === x1 && b === y1)) continue;
      const c = cosaA(m, a, b); if (c && !['decoro', 'barile', 'pg', 'trappola'].includes(c.t) && !(a === x1 && b === y1)) continue;
      da.set(k, x + ',' + y); q.push([a, b]);
    }
  }
  return null;
}
