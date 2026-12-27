// Il programma di Ctrl+Z: ogni Colpo scrive una riga, la Tecnica le fa partire tutte in fila. Il programma resta, e ogni tanto una riga ha un Bug.
import { ARMI } from './armi.js';
const T = { f: 'tecnica' };
const N = (b, n) => b ? Math.max(1, Math.round(b.a(n) * (b.g.fr || 1))) : n; // la forza di una riga: cresce con l'arma
// p: quanto spesso capita. g: il segno nel pannello. c: come si legge nel terminale
export const RIGHE = {
  colpisci: { c: 'colpisci(nemico)', g: 'att', p: 3, t: b => `${N(b, 6)} danni al nemico scelto.`, fa(b, i) { b.colpisci(i, N(b, 6), T); } },
  proteggi: { c: 'proteggi(me)', g: 'guardia', p: 2.4, t: b => `Prendi ${N(b, 5)} Guardia.`, fa(b) { b.dai(N(b, 5)); } },
  tutti: { c: 'per ogni nemico: ahia()', g: 'tutti', p: 1.2, t: b => `${N(b, 4)} danni a tutti i nemici.`, fa(b) { b.tutti(N(b, 4), T); } },
  scalda: { c: 'surriscalda(nemico)', g: 'brucia', p: 1, t: b => `${N(b, 3)} danni e Brucia ${N(b, 3)}.`, fa(b, i) { b.colpisci(i, N(b, 3), T); b.stato(i, 'brucia', N(b, 3)); } },
  fulmine: { c: 'fulmine(a_caso)', g: 'lampo', p: 1, t: b => `Un fulmine da ${N(b, 8)} danni su un nemico a caso.`, fa(b) { b.fulmine(N(b, 8)); } },
  ripeti: { c: 'ripeti(riga_sopra)', g: 'giro', p: 0.9, t: () => 'La riga sopra parte altre 2 volte.' },
  finisci: { c: 'se ferito: finisci()', g: 'sangue', p: 0.9, t: b => `${N(b, 3)} danni. Se il nemico è sotto metà vita, ${N(b, 12)}.`, fa(b, i) { const e = b.foes[i]; b.colpisci(i, N(b, e.hp * 2 < e.max ? 12 : 3), T); } },
  ruba: { c: 'ruba(vita)', g: 'cuore', p: 0.8, t: b => `${N(b, 3)} danni, e ti curi di 1.`, fa(b, i) { b.colpisci(i, N(b, 3), T); b.cura(1); } },
  sabota: { c: 'sabota(nemico)', g: 'debole', p: 0.8, t: () => 'Debole 1 e Crepa 1 al nemico scelto.', fa(b, i) { b.stato(i, 'debole', 1); b.stato(i, 'crepa', 1); } },
  conta: { c: 'danni++', g: 'conta', p: 0.9, t: b => `${N(b, 3)} danni, e ${N(b, 2)} in più ogni volta che riparte in questo scontro.`, fa(b, i) { const k = b.g.conta || 0; b.g.conta = Math.min(8, k + 1); b.colpisci(i, N(b, 3) + N(b, 2) * k, T); } },
  incolla: { c: v => `incolla(attacco: ${v})`, g: 'incolla', p: 0, t: (b, v) => v > 0 ? `${Math.round(v * (b?.g.fr || 1))} danni al nemico scelto: è un attacco copiato.` : 'Fa i danni di un attacco copiato.', fa(b, i, v) { b.colpisci(i, Math.round(v * (b.g.fr || 1)), T); if (b.mod('cifrata')) b.dai(b.a(4)); } },
};
export const pezzi = l => { const [k, v] = l.split(':'); return [k, v === '?' ? '?' : v ? +v : 0]; };
export const testo = l => { const [k, v] = pezzi(l), c = RIGHE[k].c; return typeof c === 'function' ? c(v) : c; };
// Quando una riga ha un Bug succede una di queste cose al posto suo. Una sola è inutile.
export const BUG = {
  giro: { n: 'Ciclo infinito', t: 'la riga parte 4 volte', fa(b, i, l, j) { for (let k = 0; k < 4 && !b.fine; k++) fai(b, i, l, j); } },
  enorme: { n: 'Numero troppo grande', t: 'una botta enorme a un nemico a caso', fa(b) { const j = b.aCaso(); if (j >= 0) b.colpisci(j, N(b, 24), T); } },
  blu: { n: 'Schermata blu', t: 'Gelo 2 a tutti i nemici', fa(b) { b.statoTutti('gelo', 2); } },
  zero: { n: 'Diviso per zero', t: 'Crepa 3 a tutti i nemici', fa(b) { b.statoTutti('crepa', 3); } },
  nullo: { n: 'Nemico non trovato', t: 'non succede niente', fa() {} },
};
const VOTI = Object.keys(RIGHE).filter(k => RIGHE[k].p), SOMMA = VOTI.reduce((s, k) => s + RIGHE[k].p, 0);
function pesca(b, prima) { for (let q = 0; q < 4; q++) { let x = b.caso() * SOMMA, k = VOTI[0]; for (const v of VOTI) { x -= RIGHE[v].p; if (x < 0) { k = v; break; } } if (k !== 'ripeti' && k !== prima || q === 3) return k === 'ripeti' && prima === 'ripeti' ? 'colpisci' : k; if (k === 'ripeti' && prima && !['ripeti', 'sabota'].includes(prima)) return k; } return 'colpisci'; }
export const largo = b => ARMI[b.P.arma.id].codice ? (ARMI[b.P.arma.id].capienza || 5) + (b.mod('schermo') || b.mod('macro') || b.mod('capiente') || b.mod('contesto') ? 2 : 0) + (b.ha('ram') ? 2 : 0) : 3;
export const rischio = b => b.senzaBug || b.f.papera ? 0 : (0.08 * (b.mod('allucina') || ARMI[b.P.arma.id].sciame ? 3 : 1) + 0.03 * (b.P.suoi?.bug || 0)) * (b.P.ruolo === 'acchiappabug' ? 2 : 1);
const nota = b => ({ prog: b.g.prog, poi: b.g.poi });
export function prepara(b, vuoto) {
  const l = vuoto ? [] : ['colpisci']; for (let k = 0; k < (b.ha('forum') ? 2 : 0); k++) l.push(pesca(b, l[l.length - 1]));
  const p = []; for (let k = 0; k < 3; k++) p.push(pesca(b, p[k - 1] || l[l.length - 1])); b.g.prog = l; b.g.poi = p; b.g.conta = 0; b.g.fr = 1;
}
export function scrivi(b, l) { // la prossima riga (o una precisa) entra in fondo; se il programma è pieno cade la più vecchia
  if (b.fine) return; const r = l || b.g.poi[0]; if (!l) b.g.poi = [...b.g.poi.slice(1), pesca(b, b.g.poi[b.g.poi.length - 1])];
  let p = [...b.g.prog, r]; if (p.length > largo(b)) p = b.ha('commento') ? [p[0], ...p.slice(2)] : p.slice(1);
  b.g.prog = p; b.evento({ t: 'scritta', ...nota(b), k: r }); b.chiama('scritta', r);
}
export function salta(b) { b.g.poi = [...b.g.poi.slice(1), pesca(b, b.g.poi[b.g.poi.length - 1])]; b.evento({ t: 'scritta', ...nota(b) }); } // via la prossima, avanti un'altra
export function svuota(b, tieni = 0) { b.g.prog = tieni ? b.g.prog.slice(-tieni) : []; b.evento({ t: 'scritta', ...nota(b) }); }
export function riscrivi(b) { const l = []; for (let k = 0; k < b.g.prog.length; k++) l.push(pesca(b, l[k - 1])); b.g.prog = l; b.evento({ t: 'scritta', ...nota(b) }); }
function fai(b, i, l, j) { // l'effetto di una riga, senza Bug
  const [k, v] = pezzi(l[j]), t = b.ok(i); if (t < 0) return;
  if (k !== 'ripeti') return RIGHE[k].fa(b, t, v);
  let q = j - 1; while (q >= 0 && l[q] === 'ripeti') q--; if (q < 0) return; for (let z = 0; z < 2 && !b.fine; z++) { b.evento({ t: 'riga', j: q, k: l[q], rip: 1 }); fai(b, i, l, q); }
}
export function esegui(b, i, o = {}) { // le righe partono dalla prima all'ultima. In eco solo le ultime due
  const n = b.inEco ? 2 : o.ultime || 99, da = Math.max(0, b.g.prog.length - n), l = b.g.prog, f0 = b.g.fr || 1; if (!l.length || b.fine) return;
  b.evento({ t: 'avvia' });
  for (let j = da; j < l.length && !b.fine; j++) {
    b.g.fr = f0 * (o.forza || 1) * (j === 0 && b.ha('commento') ? 2 : 1);
    const volte = o.doppie && b.caso() < o.doppie ? 2 : 1;
    for (let z = 0; z < volte && !b.fine; z++) {
      b.evento({ t: 'riga', j, k: l[j] }); b.P.righe = (b.P.righe || 0) + 1; b.chiama('riga', l[j]);
      if (rischio(b) && b.caso() < rischio(b)) { const v = Object.keys(BUG).filter(k => k !== 'nullo' || !(b.mod('allucina') || ARMI[b.P.arma.id].sciame || b.P.suoi?.bug > 1)), k = v[Math.floor(b.caso() * v.length)]; b.evento({ t: 'bug', k, n: BUG[k].n }); b.chiama('bug', k); BUG[k].fa(b, i, l, j); if (!(b.ha('test') || ARMI[b.P.arma.id].sciame) || b.fine) continue; }
      fai(b, i, l, j);
    }
  }
  b.g.fr = f0; b.evento({ t: 'finito' }); if (!o.ultime) b.chiama('eseguito', l.length - da);
}
export function mostra(b, i, o = {}) { // i numeri per la carta: lo prova su una copia, senza Bug
  if (!b.g.prog?.length) return { s: 'vuoto' }; const q = b.copia(); q.senzaBug = 1; q.senzaCrit = 1; q.ev = []; const g0 = q.guardia, c0 = q.P.hp; for (let k = 0; k < (o.volte || 1) && !q.fine; k++) esegui(q, i, o);
  let d = 0; for (const e of q.ev) if (e.t === 'ferita' && e.i === i && (e.f === 'tecnica' || e.f === 'fulmine')) d += e.n + e.g; const g = q.guardia - g0;
  return { d: d || undefined, tot: 1, gv: g > 0 ? g : 0, s: !d && !g ? 'pronto' : '' };
}
