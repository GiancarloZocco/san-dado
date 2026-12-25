// La pianta dell'ospedale: tre reparti da venti stanze intorno all'Atrio, diversi a ogni partita.
import { caso, intero, uno, mescola, pesato } from './caso.js';
export const PASSO = 5, GW = 13, GH = 10, D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], cx = g => 4 + g * PASSO; // celle: 0 libera, 1 muro, 2 muro crepato, 3 porta chiusa
export const REP = {
  corsia: { n: 'Corsia', x0: 0, y0: 0, in: [4, 2], capo: 'caposala', mini: 'tirocinante' },
  mensa: { n: 'Mensa', x0: 8, y0: 0, in: [8, 2], capo: 'gelatina', mini: 'budino' },
  caldaie: { n: 'Caldaie', x0: 4, y0: 5, in: [6, 5], capo: 'drago', mini: 'draghetto' },
  atrio: { n: 'San Dado' }
};
export const REPARTI = ['corsia', 'mensa', 'caldaie'];

// quante stanze ci sono fra una stanza e tutte le altre. passa(k) dice se da quel passaggio si puo' andare
export function distanze(st, co, da, passa) {
  const d = new Array(st.length).fill(-1), q = [da]; d[da] = 0;
  for (let i = 0; i < q.length; i++) { const s = st[q[i]]; for (const k of s.es) { if (k < 0 || (passa && !passa(co[k]))) continue; const b = co[k].a === s.i ? co[k].b : co[k].a; if (d[b] < 0) { d[b] = d[q[i]] + 1; q.push(b); } } }
  return d;
}
export function strada(st, co, da, a, passa) { // le stanze da attraversare, partenza esclusa
  const d = distanze(st, co, a, passa); if (d[da] < 0) return null; const v = []; let s = st[da];
  while (s.i !== a) { let n = null; for (const k of s.es) { if (k < 0 || (passa && !passa(co[k]))) continue; const b = co[k].a === s.i ? co[k].b : co[k].a; if (d[b] === d[s.i] - 1) { n = st[b]; break; } } s = n; v.push(n.i); }
  return v;
}

const LATO = 5, QUANTE = 20;
function reparto(R, q) { // una rete di stanze: il capo in fondo a un ramo, la chiave da un'altra parte
  let meglio = null;
  for (let giro = 0; giro < 160; giro++) {
    const m = new Map(), ord = [], archi = [], dentro = (x, y) => x >= q.x0 && x < q.x0 + LATO && y >= q.y0 && y < q.y0 + LATO, id = (x, y) => y * 100 + x;
    const metti = (x, y) => { const s = { i: ord.length, gx: x, gy: y, es: [-1, -1, -1, -1] }; m.set(id(x, y), s); ord.push(s); return s; };
    const liberi = s => [0, 1, 2, 3].filter(d => { const x = s.gx + D4[d][0], y = s.gy + D4[d][1]; return dentro(x, y) && !m.has(id(x, y)); });
    const lega = (a, d, b, extra) => { const k = archi.length; archi.push({ a: a.i, b: b.i, d, extra }); a.es[d] = k; b.es[(d + 2) % 4] = k; };
    metti(...q.in);
    while (ord.length < QUANTE) { const ult = ord[ord.length - 1], c = ord.filter(s => liberi(s).length); if (!c.length) break; const s = liberi(ult).length && caso(R) < 0.7 ? ult : uno(R, c), d = uno(R, liberi(s)); lega(s, d, metti(s.gx + D4[d][0], s.gy + D4[d][1])); }
    if (ord.length < QUANTE) continue;
    const gr = s => s.es.filter(k => k >= 0).length, d0 = distanze(ord, archi, 0), foglie = ord.filter(s => s.i && gr(s) === 1 && d0[s.i] >= 6); if (!foglie.length) continue;
    const capo = foglie.sort((a, b) => d0[b.i] - d0[a.i])[0];
    for (const s of ord) for (const d of [1, 2]) { const o = m.get(id(s.gx + D4[d][0], s.gy + D4[d][1])); if (o && s.es[d] < 0 && s !== capo && o !== capo && caso(R) < 0.2) lega(s, d, o, 1); }
    const dA = distanze(ord, archi, 0), dB = distanze(ord, archi, capo.i); let ch = null; // la chiave: lontana sia dall'ingresso sia dal capo
    for (const s of ord) { if (!s.i || s === capo || dA[s.i] < 4 || dB[s.i] < 4) continue; const l = dA[s.i] + dB[s.i], v = -Math.max(0, 12 - l, l - 16) * 3 + (gr(s) === 1 ? 1.5 : 0) + caso(R) * 2; if (!ch || v > ch.v) ch = { s, v }; }
    if (!ch) continue; const lungo = dA[ch.s.i] + dB[ch.s.i]; if (!meglio || ch.v > meglio.v) meglio = { ord, archi, capo, chiave: ch.s, lungo, dA, v: ch.v }; if (ch.v > 1.5 && giro > 3) break;
  }
  return meglio;
}

const TIPI = ['lotta', 'lotta', 'lotta', 'lotta', 'lotta', 'lotta', 'prova', 'prova', 'mega', 'premio', 'premio', 'paziente', 'paziente', 'letto', 'snack', 'prova', 'vuota'];
export function genera(seme) {
  const R = { s: seme }, st = [], co = [], min = {};
  const nuova = (gx, gy, rep, tipo, o = {}) => { const s = { i: st.length, gx, gy, rep, tipo, es: [-1, -1, -1, -1], rx: 1, ry: 1, vis: 0, ...o }; st.push(s); return s; };
  const lega = (a, d, b, o = {}) => { const k = { i: co.length, a: a.i, b: b.i, d, t: 'aperto', ...o }; co.push(k); a.es[d] = k.i; b.es[(d + 2) % 4] = k.i; return k; };
  const acc = nuova(6, 3, 'atrio', 'inizio', { rx: 2 }), atr = nuova(6, 2, 'atrio', 'atrio', { rx: 2, ry: 2 }), ant = nuova(6, 1, 'atrio', 'vuota', { anti: 1 }), dir = nuova(6, 0, 'atrio', 'capo', { rx: 2, ry: 2, finale: 1 });
  const ov = nuova(5, 2, 'atrio', 'prova'), es = nuova(7, 2, 'atrio', 'prova'), sc = nuova(6, 4, 'atrio', 'prova', { scale: 1 }), far = nuova(7, 3, 'atrio', 'farmacia'), arc = nuova(5, 3, 'atrio', 'archivio');
  lega(acc, 0, atr); lega(atr, 0, ant, { t: 'sigillo' }); lega(ant, 0, dir); lega(atr, 3, ov); lega(atr, 1, es); lega(acc, 2, sc); lega(acc, 1, far, { t: 'porta' }); lega(acc, 3, arc, { t: 'segreta' });
  for (const id of REPARTI) {
    const q = REP[id], r = reparto(R, q), base = st.length; min[id] = r.lungo;
    for (const s of r.ord) nuova(s.gx, s.gy, id, s === r.capo ? 'capo' : s === r.chiave ? 'chiave' : s.i ? '' : 'ingresso', { d0: r.dA[s.i] });
    for (const k of r.archi) lega(st[base + k.a], k.d, st[base + k.b], { t: st[base + k.a].tipo === 'capo' || st[base + k.b].tipo === 'capo' ? 'capo' : 'aperto' });
    if (id === 'corsia') lega(ov, 3, st[base], { t: 'porta', gr: 1 }); else if (id === 'mensa') lega(es, 1, st[base], { t: 'porta', gr: 1 }); else lega(sc, 2, st[base], { t: 'porta', gr: 1 });
    // che cosa c'e' in ogni stanza: si prova a mescolare finche' il giro ha un buon ritmo
    const lib = st.slice(base).filter(s => !s.tipo), gr = s => s.es.filter(k => k >= 0).length, vicini = s => s.es.filter(k => k >= 0).map(k => st[co[k].a === s.i ? co[k].b : co[k].a]); let best = null;
    for (let n = 0; n < 700; n++) {
      const T = mescola(R, TIPI); lib.forEach((s, i) => { s.tipo = T[i]; }); let p = 0;
      for (const s of lib) { const v = vicini(s); if (s.tipo === 'vuota') p += v.filter(o => o.tipo === 'vuota' || o.tipo === 'ingresso').length * 30 + (gr(s) === 1 ? 12 : 0); if (s.tipo === 'lotta') p += v.filter(o => o.tipo === 'lotta').length * 1.6; if ((s.tipo === 'premio' || s.tipo === 'paziente') && gr(s) > 1) p += 1.5; if (s.tipo === 'letto' && s.d0 < 5) p += 5; if (gr(s) === 1 && (s.tipo === 'lotta' || s.tipo === 'prova')) p += 1.5; if (s.tipo === 'mega' && s.d0 < 3) p += 4; if ((s.tipo === 'snack' || s.tipo === 'letto' || s.tipo === 'mega') && v.some(o => o.tipo === s.tipo)) p += 3; }
      if (!best || p < best.p) best = { p, T }; if (p < 7) break;
    }
    lib.forEach((s, i) => { s.tipo = best.T[i]; }); for (const s of lib) if (s.tipo === 'vuota' && vicini(s).some(o => o.tipo === 'vuota' || o.tipo === 'ingresso')) s.tipo = 'prova'; // mai due stanze vuote di fila
    // passaggi segreti: scorciatoie fra stanze vicine sulla carta e lontane a piedi
    const seg = []; for (const s of st.slice(base)) for (const d of [1, 2]) { const o = st.slice(base).find(z => z.gx === s.gx + D4[d][0] && z.gy === s.gy + D4[d][1]); if (!o || s.es[d] >= 0 || s.tipo === 'capo' || o.tipo === 'capo' || (['vuota', 'ingresso'].includes(s.tipo) && ['vuota', 'ingresso'].includes(o.tipo))) continue; const l = distanze(st, co, s.i, k => k.t !== 'segreta')[o.i]; if (l >= 5) seg.push([s, d, o]); }
    for (const [s, d, o] of mescola(R, seg).slice(0, 2)) if (s.es[d] < 0 && o.es[(d + 2) % 4] < 0) lega(s, d, o, { t: 'segreta' });
    // porte, buio e trappole nei corridoi
    for (const k of co) { const a = st[k.a], b = st[k.b]; if (a.rep !== id || b.rep !== id || k.t !== 'aperto') continue; const x = caso(R); k.t = x < 0.34 ? 'porta' : x < 0.46 ? 'chiusa' : 'aperto'; if (k.t === 'aperto' && caso(R) < 0.34) k.buio = 1; if (Math.min(a.d0, b.d0) > 0 && k.t !== 'chiusa' && caso(R) < (k.buio ? 0.5 : 0.24)) k.tr = 1; }
    for (const s of st.slice(base)) { const g = s.tipo === 'capo'; s.rx = g || caso(R) < 0.4 ? 2 : 1; s.ry = g || caso(R) < 0.34 ? 2 : 1; }
  }
  for (const s of st) for (const d of [1, 2]) { const o = st.find(z => z.gx === s.gx + D4[d][0] && z.gy === s.gy + D4[d][1]), k = d === 1 ? 'rx' : 'ry'; if (o && s[k] + o[k] > 3) (o.tipo === 'capo' || o.tipo === 'atrio' ? s : o)[k] = 1; } // fra due stanze resta sempre un muro
  // dalla carta alle caselle
  const w = GW * PASSO + 4, h = GH * PASSO + 4, c = new Array(w * h).fill(1), muriFissi = {}, torce = [], prof = distanze(st, co, acc.i);
  for (const s of st) { s.cx = cx(s.gx); s.cy = cx(s.gy); for (let y = -s.ry; y <= s.ry; y++) for (let x = -s.rx; x <= s.rx; x++) c[(s.cy + y) * w + s.cx + x] = 0; }
  for (const k of co) {
    const a = st[k.a], b = st[k.b], [dx, dy] = D4[k.d], ra = dx ? a.rx : a.ry, rb = dx ? b.rx : b.ry; for (let n = ra + 1; n < PASSO - rb; n++) c[(a.cy + dy * n) * w + a.cx + dx * n] = 0;
    if (k.t !== 'aperto') { const n = prof[a.i] <= prof[b.i] ? ra + 1 : PASSO - rb - 1; k.x = a.cx + dx * n; k.y = a.cy + dy * n; c[k.y * w + k.x] = k.t === 'segreta' ? 2 : 3; if (k.t !== 'segreta') for (let f = 0; f < 4; f++) muriFissi[`${k.x},${k.y},${f}`] = k.t === 'porta' ? 'portaosp' : k.t === 'sigillo' ? 'sigillo' : 'portachiusa'; }
  }
  for (const k of co) { if (!k.tr) continue; const a = st[k.a], b = st[k.b], [dx, dy] = D4[k.d], ra = dx ? a.rx : a.ry, rb = dx ? b.rx : b.ry, l = []; for (let n = ra + 1; n < PASSO - rb; n++) { const x = a.cx + dx * n, y = a.cy + dy * n; if (x !== k.x || y !== k.y) l.push([x, y]); } if (!l.length) { delete k.tr; continue; } [k.tx, k.ty] = l[l.length >> 1]; }
  const fodera = (s, l) => { let n = 0; const m = (x, y, f) => { if (c[y * w + x] === 1 && !muriFissi[`${x},${y},${f}`]) muriFissi[`${x},${y},${f}`] = l[n % l.length]; n++; }; for (let x = -s.rx; x <= s.rx; x++) { m(s.cx + x, s.cy - s.ry - 1, 2); m(s.cx + x, s.cy + s.ry + 1, 0); } for (let y = -s.ry; y <= s.ry; y++) { m(s.cx + s.rx + 1, s.cy + y, 3); m(s.cx - s.rx - 1, s.cy + y, 1); } };
  const cose = [], ANG = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const s of st) {
    if (s.tipo === 'paziente') fodera(s, ['imbottita']); else if (s.tipo === 'farmacia') fodera(s, ['barattoli', 'ampolle']); else if (s.tipo === 'archivio') fodera(s, ['lavagna', 'tavolato', 'tavolato']); else if (s.finale) fodera(s, ['quadri', 'sipario', 'quadri']);
    else if (s.tipo === 'capo') fodera(s, s.rep === 'corsia' ? ['osp', 'finestra', 'imbottita'] : s.rep === 'mensa' ? ['piastrelle', 'barattoli', 'piastrelle'] : ['caldaia', 'mattoni2']); else if (s.tipo === 'letto') fodera(s, ['osp', 'finestra']);
    const buia = s.es.some(k => k >= 0 && co[k].buio) && s.tipo !== 'capo' && s.d0 > 1, l = mescola(R, [0, 1, 2, 3]).slice(0, buia ? 1 : s.rx + s.ry > 2 ? 4 : 2);
    for (const q of l) { const [a, b] = ANG[q], o = caso(R) < 0.5; torce.push({ x: s.cx + a * s.rx, y: s.cy + b * s.ry, d: o ? (a > 0 ? 1 : 3) : (b > 0 ? 2 : 0) }); }
    if (s.rx + s.ry > 2 && !s.finale && s.i) { const n = s.tipo === 'capo' ? 2 : 1 + (caso(R) < 0.5); for (const q of mescola(R, [0, 1, 2, 3]).slice(0, n)) { const [a, b] = ANG[q], A = s.rep === 'corsia' ? ['letto', 'armadietto', 'letto'] : s.rep === 'mensa' ? ['barile0', 'decoro1', 'barile1'] : s.rep === 'caldaie' ? ['barile1', 'barile0', 'armadietto'] : ['armadietto', 'decoro1']; { const v = uno(R, A), t = v.startsWith('barile') ? 'barile' : v.startsWith('decoro') ? 'decoro' : 'arredo'; cose.push({ x: s.cx + a * s.rx, y: s.cy + b * s.ry, t, v: t === 'arredo' ? v : +v.slice(-1) }); } } }
  }
  return { R, st, co, min, seme, m: { w, h, c, visto: new Array(w * h).fill(0), passi: 0, guardie: [], cose, torce, muriFissi, lume: 'lampada' } };
}
