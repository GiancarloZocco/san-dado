// Gli appunti della cantina: come giochi tu. Piccoli conteggi che restano da una discesa all'altra, nella tua partita e basta.
// Li leggono i nemici della difficoltà Feccia, per indovinare cosa stai per fare.
import { REGOLE } from './regole.js';
import { conteggio } from './forme.js';

export const MOSSE = ['colpo', 'tecnica', 'mano', 'incanto', 'bevi', 'fine'];
// s: cosa fai in ogni situazione, w: cosa fai con ogni arma, v: chi colpisci, g: quanto ti copri, h: quando bevi, z: Fiato buttato, f: da dove vengono i tuoi danni, a: armi, k: famiglie, o: mutazioni; m mosse viste, d discese viste
export const nuovi = () => ({ v1: 1, m: 0, d: 0, s: {}, w: {}, v: [0, 0, 0, 0], g: [0, 0], h: [0, 0], z: [0, 0], f: {}, a: {}, k: {}, o: {} });
const PRIMA = { colpo: 1, tecnica: 2, mano: 3, incanto: 4 };
export function arriva(b) { let n = 0; for (const e of b.foes) if (e.hp > 0 && !e.st.congelato && !e.st.stordito) { const p = b.previsto(e); if (p) n += p[0] * p[1]; } return n; } // i danni annunciati per questo turno
export function situazione(b) { // la situazione in tre cifre: quanto rischi (0 niente, 3 muori), come stai, cosa hai appena fatto
  const n = arriva(b) - b.guardia, P = b.P; return `${n <= 0 ? 0 : n >= P.hp ? 3 : n >= P.hpMax * 0.15 ? 2 : 1}${P.hp < P.hpMax * 0.35 ? 0 : 1}${PRIMA[b.f.ultima] || 0}`;
}
const piu = (o, q, k) => { const v = o[q] ||= [0, 0, 0, 0, 0, 0]; if (++v[k] > 200) for (let j = 0; j < 6; j++) v[j] >>= 1; }; // le abitudini vecchie pesano sempre meno
export function appunta(M, b, a, i) { // prima che la mossa succeda
  const A = M.appunti ||= nuovi(), P = b.P, k = MOSSE.indexOf(a); if (k < 0 || b.fine) return; if (a !== 'fine' || ['colpo', 'tecnica', 'mano', 'incanto'].some(q => b.puo(q))) { piu(A.s, P.chi + '.' + situazione(b), k); piu(A.w, P.arma.id + '.' + (PRIMA[b.f.ultima] || 0), k); } /* finire perché non puoi fare altro non è un'abitudine */ A.m++;
  if (k < 4 && i != null && b.nVivi() > 1 && b.mirata(a)) { const l = b.vivi(), e = j => b.foes[j], p = j => { const q = b.previsto(e(j)); return q ? q[0] * q[1] : 0; }; A.v[0]++; if (l.every(j => e(j).hp >= e(i).hp)) A.v[1]++; if (p(i) > 0 && l.every(j => p(j) <= p(i))) A.v[2]++; if (b.g.mirato === i) A.v[3]++; b.g.mirato = i; }
  if (a === 'bevi') { A.h[0]++; A.h[1] += Math.round(100 * P.hp / P.hpMax); }
  if (a === 'fine') { const n = arriva(b); if (n >= P.hpMax * 0.12) { A.g[0]++; if (b.guardia >= n * 0.6) A.g[1]++; } A.z[0]++; A.z[1] += b.fiato; }
}
export function chiudiAppunti(M, P) { // a fine discesa: con cosa hai fatto male, cosa portavi addosso
  const A = M.appunti ||= nuovi(), c = conteggio(P); A.d++; for (const k in P.stat) if (k.startsWith('f_')) A.f[k.slice(2)] = Math.round((A.f[k.slice(2)] || 0) * 0.85 + P.stat[k]);
  A.a[P.arma.id] = (A.a[P.arma.id] || 0) + 1; for (const k in c) if (c[k] >= 3) A.k[k] = (A.k[k] || 0) + 1; for (const f of P.forme || []) A.o[f] = (A.o[f] || 0) + 1;
}
export const quantoSa = M => { const A = M.appunti, R = REGOLE.appunti; return A ? Math.min(1, 0.6 * Math.min(1, A.m / R.mosse) + 0.4 * Math.min(1, A.d / R.discese)) : 0; }; // da 0 a 1

export function giusta(M, feccia) { // la difficoltà giusta per te, da come sono andate le discese: quella dopo l'ultima che hai vinto
  const v = M.vinte || {}, alta = Math.max(M.vittorie ? 1 : -1, ...Object.keys(v).filter(k => Object.keys(v[k]).length).map(Number)); if (alta >= 0) return Math.min(alta + 1, feccia ? 4 : 3);
  return Object.values(M.dispensa || {}).reduce((a, b) => a + b, 0) >= 8 || M.record >= 7 ? 1 : 0; // con la dispensa vuota, a Normale si arriva al secondo piano
}

// ---------- cosa ha capito, detto a parole ----------
const NOMI = { colpo: 'il Colpo', tecnica: 'la Tecnica', mano: 'la Mancina', incanto: "l'Incanto" }, DANNI = { colpo: 'i Colpi', tecnica: 'la Tecnica', mano: 'la Mancina', incanto: "l'Incanto", brucia: 'la Brucia', muffa: 'la Muffa', fulmine: 'i fulmini', topo: 'i topi', spine: 'le spine', crea: 'le creature', combo: 'le mosse combo' };
const cima = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0], su10 = x => { const n = Math.round(x * 10); return n >= 10 ? 'sempre' : n <= 0 ? 'mai' : n === 1 ? '1 volta su 10' : `${n} volte su 10`; };
export function capito(M, nomi) { // nomi: {arma(id), fam(id)} per tradurre gli id
  const A = M.appunti, o = []; if (!A || A.m < 20) return o; const ini = [0, 0, 0, 0]; for (const k in A.s) if (k.endsWith('0')) for (let j = 0; j < 4; j++) ini[j] += A.s[k][j]; const t = ini.reduce((a, b) => a + b, 0), m = ini.indexOf(Math.max(...ini));
  if (t > 8) o.push(`Cominci il turno con ${NOMI[MOSSE[m]]}, ${su10(ini[m] / t)}.`); if (A.g[0] > 4) { const x = A.g[1] / A.g[0]; o.push(x < 0.35 ? `Quando arriva una botta ti copri ${su10(x)}. Le altre te la prendi in faccia.` : x > 0.7 ? 'Quando arriva una botta ti copri quasi sempre. Quindi conviene fare altro.' : `Quando arriva una botta ti copri ${su10(x)}.`); }
  if (A.v[0] > 10) { const [n, d, p, s] = A.v; o.push(d / n > 0.65 ? 'Meni sempre il più debole.' : p / n > 0.65 ? 'Meni sempre il più pericoloso.' : s / n > 0.6 ? 'Quando scegli uno, non lo molli più.' : 'Cambi bersaglio di continuo.'); }
  if (A.h[0] > 2) o.push(`Bevi quando ti resta il ${Math.round(A.h[1] / A.h[0])}% della vita.`); if (A.z[0] > 12 && A.z[1] / A.z[0] > 0.45) o.push(`Butti via ${(A.z[1] / A.z[0]).toFixed(1).replace('.', ',')} Fiato a turno.`);
  const f = cima(A.f), tf = Object.values(A.f).reduce((a, b) => a + b, 0); if (f && DANNI[f[0]] && tf > 200) o.push(`Fai male soprattutto con ${DANNI[f[0]]}: ${Math.round(100 * f[1] / tf)} danni su 100.`);
  const w = cima(A.a), q = cima(A.k); if (w && A.d > 1) o.push(`Arma preferita: ${nomi.arma(w[0])}.`); if (q && A.d > 1) o.push(`Famiglia preferita: ${nomi.fam(q[0])}.`); return o;
}
