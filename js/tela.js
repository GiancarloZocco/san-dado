// La tela di Madama Tempera: ogni Colpo è una pennellata sul ritratto del nemico scelto. Quando prende vita, il ritratto combatte per lei.
import { REGOLE } from './regole.js';
import { tratti } from './ruoli.js';
import { ARMI } from './armi.js';
import { INDOLI_C } from './campanile.js';
import { INDOLI_I } from './inferno.js';
import { INDOLI_P } from './paradiso.js';
import { INDOLI_R } from './riapertura.js';
import { INDOLI_K } from './coppia_testi.js';
import { INDOLI_S } from './sarta_testi.js';
import { INDOLI_L } from './lampionaio_testi.js';
import { INDOLI_Q } from './custode_testi.js';
const Q = { f: 'bestia' };
export const PIENA = 7; // con 7 pennellate è un Capolavoro
// Che carattere ha un ritratto dipende da chi è stato dipinto. f: la sua forza, c: la creatura
export const INDOLI = {
  morde: { n: 'Morde', g: 'att', t: f => `A fine turno fa ${f} danni al nemico scelto.`, fa(b, c, i, f) { b.colpisci(i, f, Q); } },
  sciame: { n: 'Fa confusione', g: 'tutti', t: f => `A fine turno fa ${Math.round(f * 0.55)} danni a tutti i nemici.`, fa(b, c, i, f) { b.tutti(Math.round(f * 0.55), Q); } },
  scudo: { n: 'Si mette davanti', g: 'guardia', t: f => `Ha più vita. A fine turno fa ${Math.round(f * 0.45)} danni e ti dà ${Math.round(f * 0.35)} Guardia.`, fa(b, c, i, f) { b.colpisci(i, Math.round(f * 0.45), Q); if (!b.fine) b.dai(Math.round(f * 0.35)); } },
  veleno: { n: 'Avvelena', g: 'muffa', t: (f, c) => `A fine turno fa ${Math.round(f * 0.5)} danni e dà Muffa ${Math.ceil(c.n * 0.6)}.`, fa(b, c, i, f) { b.colpisci(i, Math.round(f * 0.5), Q); b.stato(i, 'muffa', Math.ceil(c.n * 0.6)); } },
  scotta: { n: 'Scotta', g: 'brucia', t: (f, c) => `A fine turno fa ${Math.round(f * 0.5)} danni e dà Brucia ${c.n + 1}.`, fa(b, c, i, f) { b.colpisci(i, Math.round(f * 0.5), Q); b.stato(i, 'brucia', c.n + 1); } },
  gela: { n: 'Raffredda', g: 'gelo', t: (f, c) => `A fine turno fa ${Math.round(f * 0.6)} danni e dà Gelo ${c.n >= 5 ? 2 : 1}.`, fa(b, c, i, f) { b.colpisci(i, Math.round(f * 0.6), Q); b.stato(i, 'gelo', c.n >= 5 ? 2 : 1); } },
};
const CHI = { sciame: 'piatto coccio spumante nottola occhi feccina impresario marionetta bug bachino stellina aceto palloncino girandola riffa maestro colonia', scudo: 'creta capasone servizio torchio botte geode armatura monaco re mascherone orso autoscontro giostra carrello lapide cristallo bara', veleno: 'pumo pumone sommelier lumacone ragnetto ragna madre fungo sporina cappellaccio zucchero grisu proteo coda verme', scotta: 'salamandra fuochista forno candelotto larva capomastro cera cosa pignata fuochi lumicino', gela: 'smalto ufficiale spettro ombra stalattite goccia pesce pozzo manona' };
for (const I of [INDOLI_C, INDOLI_I]) for (const k in I) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + I[k]; // il Campanile e l'Inferno
for (const k in INDOLI_P) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + INDOLI_P[k]; // il Paradiso
for (const I of [INDOLI_K, INDOLI_S]) for (const k in I) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + I[k];
for (const k in INDOLI_L) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + INDOLI_L[k];
for (const k in INDOLI_Q) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + INDOLI_Q[k];
for (const k in INDOLI_R) CHI[k] = (CHI[k] ? CHI[k] + ' ' : '') + INDOLI_R[k]; // la Riapertura
const DI = {}; for (const k in CHI) for (const id of CHI[k].split(' ')) DI[id] = k;
export const indole = id => DI[id] || 'morde';
const L = b => 1 + 0.25 * (b.P.arma.lv || 0); // cresce con l'arma, senza arrotondare a ogni pennellata
const mole = n => 1 + n * (1 + 0.13 * (n - 1)); // più pennellate, molto più grosso
const tinta = b => ARMI[b.P.arma.id].tinta || {};
export const tetto = b => PIENA + (b.mod('telona') ? 2 : 0); // fin dove può crescere
export const forza = (b, c) => Math.max(1, Math.round(Math.max(REGOLE.ritratti.forza * L(b) * mole(c.n) * (c.n >= PIENA ? 1.3 : 1) * (c.kf || 1), (c.copia || 0) * Math.min(1, c.n / PIENA)) * (b.ha('carminio') ? 1.4 : 1) * (b.mod('foglia') ? 1.25 : 1) * (1 + 0.12 * (b.P?.suoi?.fresca || 0))));
export const vitaMax = (b, n, id, kv = 1) => Math.round(0.95 * L(b) * mole(n) * kv * (indole(id) === 'scudo' ? 1.4 : 1) * (b.ha('doratura') ? 1.5 : 1) * (1 + 0.15 * (b.P?.suoi?.cartone || 0)));
const doppia = b => !!ARMI[b.P.arma.id].due; // con il Dittico i ritratti sono due
export function prepara(b) { b.g.crea2 = null; b.g.tratti = b.ha('modella') ? 2 : 0; b.g.sog = b.foes[0]?.id || 'ratto'; const c = b.P.capolavoro; b.g.crea = c && (c.piano === b.P.piano || b.ha('vernice')) ? { ...c, vita: Math.max(c.vita, Math.ceil(c.max * 0.6)) } : null; }
export function dipingi(b, i, k = 1) {
  const e = b.foes[i]; if (b.fine || !e) return; b.g.sog = e.id; b.g.tratti = Math.min(PIENA, (b.g.tratti || 0) + k); if (tinta(b).copia) { const p = b.previsto(e); b.g.copia = p ? Math.max(b.g.copia || 0, Math.round(p[0] * p[1] * 0.35)) : b.g.copia || 0; }
  b.evento({ t: 'pennellata', id: e.id, n: b.g.tratti, i }); b.chiama('dipinto', k);
}
export function futura(b, piu = 0) { // com'è la creatura se prende vita adesso
  const v = doppia(b) ? null : b.g.crea, n0 = (b.g.tratti || 0) + piu + (b.mod('olio') ? 2 : 0) + tratti(b.P), id = b.g.sog, W = tinta(b), n = Math.min(tetto(b), (v ? v.n : 0) + n0), kf = W.f || 1, kv = W.v || 1, max = vitaMax(b, n, id, kv);
  return { id, n, vita: v ? Math.min(max, v.vita + Math.round(max * n0 / Math.max(n, n0))) : max, max, kf, kv, copia: Math.max(v?.copia || 0, b.g.copia || 0) };
}
export function anima(b, piu = 0) { // la tela si svuota e il ritratto scende; se ce n'è già uno, cresce lui
  if (b.fine || !(b.g.tratti || piu)) return; const c = futura(b, piu), v = b.g.crea; if (doppia(b) && v) { b.g.crea2 = v; b.chiama('doppiato'); } b.g.crea = c; b.g.tratti = 0; b.g.copia = 0; b.P.opere = (b.P.opere || 0) + 1;
  b.evento({ t: 'animata', c: { ...c }, f: forza(b, c) }); b.chiama('animata', c.n); if (b.mod('cornici')) b.dai(7); agisce(b, b.mod('asciuga') ? 1 : REGOLE.ritratti.subito); // appena sceso attacca subito
}
export function ritocca(b) { // le pennellate vanno dritte sulla creatura viva
  const v = b.g.crea; if (b.fine || !v || !b.g.tratti) return; const c = futura(b); b.g.crea = c; b.g.tratti = 0; b.g.copia = 0; b.evento({ t: 'ritocco', c: { ...c }, f: forza(b, c), capo: c.n >= PIENA && v.n < PIENA ? 1 : 0 }); if (c.n >= PIENA && v.n < PIENA) b.chiama('animata', c.n);
}
export function agisce(b, q = 1) { // q: a quanta forza
  const una = (c, p) => { const i = b.ok(b.tg); if (i < 0 || b.fine) return; b.evento({ t: 'creatura', id: c.id, n: c.n, i }); INDOLI[indole(c.id)].fa(b, c, i, Math.max(1, Math.round(forza(b, c) * p))); b.chiama('creatura'); };
  const c = b.g.crea, v = c && c.n >= PIENA && b.mod('luce') ? 2 : 1; for (let k = 0; k < v && c; k++) una(c, q); if (b.g.crea2) una(b.g.crea2, q * (b.mod('cerniera') ? 1.15 : 0.85));
}
export function incassa(b, r, i) { // si mette in mezzo: prende lei quello che passa la Guardia
  const c = b.g.crea; if (!c || c.vita <= 0 || r <= 0) return r; if (b.f.fissata) { b.evento({ t: 'riparo', n: 0, c: { ...c } }); return 0; }
  const q = Math.min(c.vita, r); b.g.crea = { ...c, vita: c.vita - q }; b.evento({ t: 'riparo', n: q, c: { ...b.g.crea } }); if (b.mod('crosta') && i >= 0) b.colpisci(i, b.a(4), { f: 'spine', sicuro: true });
  if (b.g.crea?.vita <= 0) { b.g.crea = null; if (b.mod('stencil')) b.g.tratti = Math.min(PIENA, (b.g.tratti || 0) + 3); b.evento({ t: 'sciolta', id: c.id, n: b.g.tratti }); b.chiama('sciolta'); if (b.g.crea2) { b.g.crea = b.g.crea2; b.g.crea2 = null; b.evento({ t: 'subentra', c: { ...b.g.crea }, f: forza(b, b.g.crea) }); } } return r - q;
}
export function rammenda(b, n) { const c = b.g.crea; if (!c || n <= 0) return; b.g.crea = { ...c, vita: Math.min(c.max, c.vita + n) }; b.evento({ t: 'rammendo', n: b.g.crea.vita - c.vita, c: { ...b.g.crea } }); }
export function conserva(b) { const c = b.g.crea; b.P.capolavoro = c && c.n >= PIENA && c.vita > 0 ? { ...c, piano: b.P.piano } : null; } // a scontro vinto: solo i Capolavori restano
export function pulisci(b) { b.g.tratti = 0; b.g.copia = 0; b.evento({ t: 'pennellata', id: b.g.sog, n: 0 }); }
