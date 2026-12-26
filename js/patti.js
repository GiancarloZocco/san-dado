// Le porte a fine piano: la rossa (il diavolo) e la bianca (gli angeli). L'ago che le decide, le due stanzette e i fioretti.
// P.patti = { d: patti fatti col diavolo, a: doni degli angeli, r e b: a che punto sono le due porte, log: cosa le ha spostate }
import { REGOLE } from './regole.js';
import { caso, mescola, uno } from './caso.js';
import { CIMELI } from './cimeli.js';
import { DIR, cella, cosaA, guardiaA } from './mappa.js';
import { applica } from './partita.js';
import { aggancia } from './motore.js';
import { spinta } from './custode.js';

const X = REGOLE.patti, tra = (n, a, b) => Math.max(a, Math.min(b, n));
export const LATO = { d: { n: 'Porta rossa', col: '#ff5a3d', cosa: 'cose del diavolo' }, a: { n: 'Porta bianca', col: '#ffe9a8', cosa: 'cose degli angeli' } };
export function patti(P) { const q = P.patti ||= {}; q.d ??= 0; q.a ??= 0; q.r ??= X.base[0]; q.b ??= X.base[1]; q.log ||= []; return q; }
export function sposta(P, [r = 0, b = 0], perche) { // qualcosa che hai fatto sposta l'ago
  const q = patti(P); if (q.d) b = 0; if (!r && !b) return; q.r = tra(q.r + r, 0, X.tetto); q.b = tra(q.b + b, 0, X.tetto); q.log.push([r, b, perche]); if (q.log.length > 14) q.log.shift();
}
export function ago(P) { // quante probabilità ha ognuna di aprirsi, adesso. Insieme non passano mai il tetto: se una sale troppo, l'altra si stringe
  const q = patti(P), su = spinta(P), r = q.r + su, b = q.d ? 0 : q.b + su, t = r + b; if (t <= X.tetto) return [Math.round(r), Math.round(b)]; const k = Math.round(r * X.tetto / t); return [k, X.tetto - k];
}

// ---------- durante il piano ----------
export function primaDelloScontro(P) { patti(P).sub = P.stat.subiti; }
export function dopoLoScontro(P, g) { // restituisce true se l'ultimo rimasto si arrende
  const q = patti(P), pulito = P.stat.subiti === q.sub; if (g.tipo === 'boss') sposta(P, X.boss, 'Un boss battuto'); if (pulito) sposta(P, [g.tipo === 'normale' ? X.pulito : X.pulitoDuro, 0], 'Uno scontro senza un graffio'); P.puliti = (P.puliti || 0) >= 3 ? P.puliti : pulito ? (P.puliti || 0) + 1 : 0;
  if (P.hp < P.hpMax / 2) rompi(P, 'meta');
  return g.tipo === 'normale' && !g.scena && caso(P.Rb) < X.resa;
}
const libere = (P, x1, y1) => { // si arriva alle scale senza passare davanti a nessuno?
  const m = P.mappa, q = [[P.pos.x, P.pos.y]], v = new Set([P.pos.x + ',' + P.pos.y]); while (q.length) { const [x, y] = q.shift(); if (x === x1 && y === y1) return true; for (const [a, b] of DIR) { const X1 = x + a, Y1 = y + b, k = X1 + ',' + Y1; if (v.has(k) || cella(m, X1, Y1) !== 0 || guardiaA(m, X1, Y1)) continue; v.add(k); q.push([X1, Y1]); } } return false;
};
// Battuto chi sorvegliava le scale, si tira: rossa, bianca o niente. Una volta per piano
export function tiraPorta(P, ultimo) {
  const m = P.mappa; if (m.stanza || m.porta != null || P.piano >= ultimo) return null; const s = m.cose.find(c => c.t === 'scale'); if (!s || !libere(P, s.x, s.y)) return null;
  const [r, b] = ago(P), u = caso(P.Rb) * 100, v = u < r ? 'd' : u < r + b ? 'a' : ''; m.porta = v; const q = patti(P);
  if (!v) { sposta(P, X.vuoto, 'Nessuna porta all\'ultimo piano'); return null; }
  const k = piazza(P, s, v); q.r = X.base[0]; q.b = X.base[1]; q.log = []; return k;
}
function piazza(P, s, v) { // dentro un muro vicino alle scale: così non sbarra la strada a nessuno
  const m = P.mappa, muro = (x, y) => cella(m, x, y) === 1, d = new Map([[s.x + ',' + s.y, 0]]), q = [[s.x, s.y]], posti = [];
  while (q.length) { const [x, y] = q.shift(), n = d.get(x + ',' + y); if (n > 7) break; for (const [a, b] of DIR) { const x1 = x + a, y1 = y + b, k = x1 + ',' + y1; if (d.has(k)) continue; if (cella(m, x1, y1) === 0) { d.set(k, n + 1); q.push([x1, y1]); }
    else if (n > 0 && muro(x1, y1) && x1 > 0 && y1 > 0 && x1 < m.w - 1 && y1 < m.h - 1 && muro(x1 + a, y1 + b) && muro(x1 + b, y1 + a) && muro(x1 - b, y1 - a) && !cosaA(m, x, y) && !guardiaA(m, x, y)) posti.push([n + Math.hypot(x - P.pos.x, y - P.pos.y) * 0.6, x1, y1]); } }
  posti.sort((a, b) => a[0] - b[0]); let x, y; if (posti.length) { [, x, y] = posti[0]; m.c[y * m.w + x] = 0; } else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const k = cosaA(m, s.x + a, s.y + b); if (cella(m, s.x + a, s.y + b) || k && !['barile', 'decoro'].includes(k.t)) continue; if (k) k.via = 1; x = s.x + a; y = s.y + b; break; }
  if (x == null) return null; const k = { x, y, t: 'porta', v }; m.cose.push(k); m.visto[y * m.w + x] = 1; delete m._luce; return k;
}

// ---------- le due stanzette ----------
const PIANTA = ['#######', '#..K..#', '#.1.2.#', '#.....#', '#.....#', '#.....#', '###U###', '#######'];
export const STANZE = { d: { n: 'Dal Ragioniere', amb: 20, chi: 'ragioniere', musica: 'attesa' }, a: { n: 'Dal Turnista', amb: 21, chi: 'turnista', musica: 'osteria' } };
export function offerte(P, v) { // tre cose che ancora non hai. Il diavolo chiede vita massima, gli angeli un fioretto
  const l = mescola(P.Rb, Object.keys(CIMELI).filter(id => CIMELI[id].patto === v && !P.cimeli.includes(id))).slice(0, 3), boss = P.piano % 3 === 2, f = mescola(P.Rb, Object.keys(FIORETTI).filter(k => !FIORETTI[k].ok || FIORETTI[k].ok(P, boss)));
  return l.map((id, i) => v === 'd' ? { id, c: Math.max(4, Math.round(P.hpMax * CIMELI[id].c)) } : { id, f: f[i % f.length] });
}
export function entraPorta(P, k) {
  const w = PIANTA[0].length, h = PIANTA.length, m = { w, h, c: [], visto: new Array(w * h).fill(1), guardie: [], cose: [], passi: 0, stanza: k.v, amb: STANZE[k.v].amb, offerte: offerte(P, k.v), presi: 0, torce: [{ x: 1, y: 2, d: 3 }, { x: 5, y: 2, d: 1 }, { x: 2, y: 1, d: 0 }, { x: 4, y: 1, d: 0 }] };
  PIANTA.forEach((r, y) => [...r].forEach((q, x) => { m.c.push(q === '#' ? 1 : 0); if (q === 'K') m.cose.push({ x, y, t: 'custode', v: k.v }); if (q === 'U') m.cose.push({ x, y, t: 'uscita', v: k.v }); if (q > '0' && q < '3' && m.offerte[q - 1]) m.cose.push({ x, y, t: 'piede', v: k.v, i: q - 1, ic: m.offerte[q - 1].id }); }));
  m.ini = { x: 3, y: 5, d: 0 }; P.fuori = { mappa: P.mappa, pos: { ...P.pos }, porta: [k.x, k.y] }; P.mappa = m; P.pos = { ...m.ini }; return m;
}
export const chiede = (P, o) => P.hpMax - o.c >= X.minimo; // il diavolo non ti lascia mai proprio a secco
export function prendiPatto(P, i) {
  const m = P.mappa, o = m.offerte?.[i], q = patti(P); if (!o || o.preso || m.stanza === 'd' && !chiede(P, o)) return false; o.preso = 1; m.presi++;
  if (m.stanza === 'd') { P.hpMax -= o.c; P.hp = Math.min(P.hp, P.hpMax); q.d++; q.b = 0; } else { q.a++; P.fioretto = { id: o.id, k: o.f, piano: P.piano + 1 }; for (const x of m.offerte) if (x !== o) x.preso = 2; }
  for (const c of m.cose) if (c.ic && m.offerte[c.i].preso) c.ic = null; applica(P, { k: 'cimelio', id: o.id }); return true;
}
export function esciPorta(P) { // di nuovo sul piano. La porta si chiude
  const f = P.fuori, m = P.mappa; if (!f) return ''; P.mappa = f.mappa; P.pos = f.pos; P.fuori = null; delete P.mappa._luce; const k = P.mappa.cose.find(c => c.t === 'porta' && c.x === f.porta[0] && c.y === f.porta[1]); if (k) k.via = 1;
  if (m.stanza === 'd' && !m.presi) { sposta(P, [0, X.rifiuto], 'Hai detto di no al diavolo'); return patti(P).d ? 'La porta si chiude da sola. Un po\' offesa.' : 'Hai detto di no al diavolo. Più su, qualcuno prende nota.'; }
  return m.stanza === 'd' ? 'La porta si chiude. Il conto resta aperto.' : m.presi ? 'La porta si chiude piano. Il fioretto vale per tutto il prossimo piano.' : 'La porta si chiude. «Sarà per un\'altra», dice qualcuno, e stappa.';
}

// ---------- i fioretti: una regola per un piano. Se la rompi, si riprendono la cosa ----------
export const FIORETTI = {
  bere: { n: 'Non bere dalla fiaschetta', ok: P => P.fiasca.n > 0 },
  forzieri: { n: 'Non aprire nessun forziere', ok: (P, boss) => !boss },
  spese: { n: 'Non comprare niente' },
  fontane: { n: 'Non bere dalle fontane', ok: P => !P.cimeli.includes('mantice') },
  tutti: { n: 'Batti tutti, non lasciare indietro nessuno' },
  incanto: { n: 'Non usare l\'Incanto', ok: P => !!P.incanto },
  meta: { n: 'Finisci ogni scontro con almeno metà della vita' },
};
export const attivo = P => P.fioretto && P.fioretto.piano === P.piano ? P.fioretto : null;
export function rompi(P, k) {
  const f = attivo(P); if (!f || f.k !== k) return false; P.fioretto = null; P.cimeli = P.cimeli.filter(c => c !== f.id); CIMELI[f.id].tolto?.(P); const q = patti(P); q.a = Math.max(0, q.a - 1); sposta(P, [0, -X.rotto], 'Un fioretto rotto'); aggancia(P);
  (P.avvisi ||= []).push(`Fioretto rotto. Una mano scende dal soffitto e si riprende: ${CIMELI[f.id].n}.`); return true;
}
export function finePiano(P, m) { // si scende: P.piano è già quello nuovo, m è la mappa di prima
  const f = P.fioretto; if (!f || f.piano >= P.piano) return; if (f.k === 'tutti' && m?.guardie.some(g => !g.fatta)) { P.piano--; rompi(P, 'tutti'); P.piano++; return; }
  P.fioretto = null; sposta(P, [0, X.mantenuto], 'Un fioretto mantenuto'); (P.avvisi ||= []).push(`Fioretto mantenuto: ${CIMELI[f.id].n} adesso è tua per davvero.`);
}
