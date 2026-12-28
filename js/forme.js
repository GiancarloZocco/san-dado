// Le trasformazioni: quattro cose della stessa famiglia e si diventa qualcos'altro, fino alla fine della discesa.
import { DONI } from './spiriti.js';
import { riaccendi } from './pezzi.js';
import { lancia } from './ricette.js';
import { esegui } from './codice.js';
import { FORME_K } from './coppia.js';
import { FORME_S } from './sarta.js';
import { FORME_L } from './lampionaio.js';
import { FORME_Q } from './custode.js';

export const QUANTE = 4, servono = P => QUANTE + (P?.forme || []).filter(f => !FORME[f].di).length; // la prima ne chiede quattro, ogni trasformazione in più ne chiede una in più
const P2 = P => 2 + 2 * (P?.piano || 1);
// Contano i doni dello spirito (quelli a due mani valgono per tutte e due le famiglie) e gli oggetti elencati qui.
export const FORME = {
  brace: { n: 'Tizzone', fam: 'Fuoco', g: 'brucia', col: '#ff9a2e', d: 'Adesso bruci tu.', conta: ['moccolo', 'acciarino', 'polvere', 'ampolla', 'candelabro'],
    t: P => `A ogni turno tutti i nemici prendono Brucia ${P2(P)}. Cresce a ogni piano.`, h: { inizioTurno(b) { b.statoTutti('brucia', P2(b.P)); } } },
  muffa: { n: 'Gorgonzola', fam: 'Muffa', g: 'muffa', col: '#a7cf55', d: 'Sei diventato un formaggio importante.', conta: ['vipera', 'lievito', 'ampolla', 'formaggio'],
    t: P => `A ogni turno tutti i nemici prendono Muffa ${1 + Math.ceil((P?.piano || 1) * 0.7)}. La Muffa che hai addosso ti cura, invece di farti male.`, h: { inizioTurno(b) { b.statoTutti('muffa', 1 + Math.ceil(b.P.piano * 0.7)); }, malanno: (b, v, n, k) => k === 'muffa' ? -n : n } },
  brina: { n: 'Pupazzo di neve', fam: 'Gelo', g: 'gelo', col: '#98c3ec', d: 'La carota è compresa.', conta: ['cubetto', 'sciarpa', 'sale'],
    t: () => 'Chi ti attacca prende Gelo 2. Ogni volta che un nemico si Congela riprendi 1 Fiato.', h: { ferito(b, v, r, g, i) { if (i >= 0) b.stato(i, 'gelo', 2); }, congela(b) { b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
  bottaio: { n: 'Botte di rovere', fam: 'Guardia', g: 'guardia', col: '#c5d2d6', d: 'Ti manca solo il vino.', conta: ['scudone', 'mantello', 'ferro', 'uovo'],
    t: P => `Cominci ogni turno con ${1 + P2(P)} Guardia. Cresce a ogni piano.`, h: { inizioTurno(b) { b.dai(1 + P2(b.P)); } } },
  sete: { n: 'Vampiro', fam: 'Sangue', g: 'sangue', col: '#ff7a6a', d: 'L\'oste si è messo una sciarpa.', conta: ['lancetta', 'fiasco', 'cuore', 'fegato', 'vedova'],
    t: () => 'Il primo Colpo di ogni turno ti cura di metà dei danni che fa, fino a 6.', h: { colpito(b, v, i, d, o) { if (o.f !== 'colpo' || (b.f.colpi || 0) > 1 || d <= 0) return; const n = Math.min(6 - (b.f.vampiro || 0), Math.ceil(d / 2)); if (n > 0) { b.f.vampiro = (b.f.vampiro || 0) + n; b.cura(n); } } } },
  lampo: { n: 'Temporale', fam: 'Fulmini', g: 'lampo', col: '#ffe45c', d: 'Non toccare le maniglie.', conta: ['forchetta', 'pila', 'defibrillatore'],
    t: P => `A fine turno un fulmine da ${3 * (P?.piano || 1)} danni cade su ogni nemico. Cresce a ogni piano.`, h: { fineTurno(b) { for (const i of b.vivi()) b.fulmine(3 * b.P.piano, i); } } },
  eco: { n: 'Due voci', fam: 'Eco', g: 'eco', col: '#dd9be0', d: 'E una è in ritardo. In ritardo.', conta: ['specchio', 'conchiglia', 'diapason', 'clessidra'],
    t: () => 'Il primo Colpo di ogni turno si ripete, al 70% della forza.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1) b.ripeti('colpo', i, 0.7); } } },
  topo: { n: 'Pantegana', fam: 'Fortuna', g: 'fortuna', col: '#e8c9a0', d: 'Ti crescono i baffi.', conta: ['dadi', 'campanaccio', 'borsello', 'sonaglio', 'impagliato'],
    t: P => `Cominci ogni scontro con 2 topi: non scappano più e mordono con +${P?.piano || 1} danni. I danni doppi escono il 12% in più.`, h: { inizioScontro(b) { b.topi(2); }, topiFedeli: () => 1, dannoTopo: (b, v, n) => n + b.P.piano, critico: (b, v, n) => n + 0.12 } },
  // una a testa per i personaggi, con le cose che trovano solo loro
  volti: { di: 'diva', n: 'Mille volti', fam: 'Costumi', g: 'commedia', col: '#f3b0dd', d: 'Quale di queste sei tu? Tutte.', q: 3, quanto: P => P.costumi || 0, cosa: 'costumi indossati', t: () => 'A ogni turno il primo Colpo vale doppio.', h: { inizioTurno(b) { b.g.doppio = 1; } } },
  ferro: { di: 'dottore', n: 'Tutto di ferro', fam: 'Innesti', g: 'innesto', col: '#b9cdd6', d: 'Di tuo restano le sopracciglia.', q: 10, quanto: P => P.montati || 0, cosa: 'pezzi montati', t: () => 'Il Rigetto non ti fa più niente, e a ogni turno gli innesti spenti si riaccendono.', h: { inizioTurno(b) { if (b.g.spenti?.length) riaccendi(b); } } },
  mercurio: { di: 'zolfo', n: 'Mercurio vivo', fam: 'Ricette', g: 'becher', col: '#c3d6e0', d: 'Non stai fermo neanche da fermo.', q: 10, quanto: P => (P.lanciate || []).length, cosa: 'ricette lanciate', t: () => 'A ogni turno ti sgocciola una ricetta da un reagente: parte da sola su un nemico a caso.', h: { inizioTurno(b) { const i = b.aCaso(); if (i >= 0) lancia(b, i, { k: 'rgb'[Math.floor(b.caso() * 3)] }); } } },
  versione: { di: 'ctrlz', n: 'Versione 2.0', fam: 'Righe', g: 'bug', col: '#9db650', d: 'Corregge vari Bug. Ne aggiunge altri.', q: 160, quanto: P => P.righe || 0, cosa: 'righe eseguite', t: () => 'A ogni turno le ultime 2 righe del programma partono da sole.', h: { inizioTurno(b) { if (b.turno > 1 && b.g.prog?.length) esegui(b, b.ok(b.tg), { ultime: 2 }); } } },
  quadro: { di: 'tempera', n: 'Quadro finito', fam: 'Ritratti', g: 'tela', col: '#fbc447', d: 'Adesso ti appendono.', q: 16, quanto: P => P.opere || 0, cosa: 'ritratti animati', t: () => 'Cominci ogni scontro con una creatura già viva, da 3 pennellate.' },
};
Object.assign(FORME, FORME_K, FORME_S, FORME_L, FORME_Q); // chi e' arrivato dopo: Cartomante, Astrologo, Sarta, Lampionaio, Custode
for (const k in FORME) FORME[k].id = k;
const DI = {}; for (const f in FORME) for (const id of FORME[f].conta || []) (DI[id] ||= []).push(f);
export const famiglie = (k, id) => k === 'dono' || k === 'livello' ? DONI[id].duo || [DONI[id].sp] : DI[id] || [];
export function conteggio(P, senza) { // quanti pezzi di ogni famiglia; "senza" lascia fuori una mano (serve quando un attrezzo prende il posto di un altro)
  const c = {}, piu = l => { for (const f of l) c[f] = (c[f] || 0) + 1; };
  for (const d of P.doni) piu(famiglie('dono', d.id)); for (const id of P.cimeli) piu(famiglie('cimelio', id)); for (const s of ['arma', 'mano', 'incanto']) if (P[s] && s !== senza) piu(famiglie(s, P[s].id));
  return c;
}
export function trasforma(P) { // chi arriva al numero giusto si trasforma, e resta così anche se poi cambia attrezzo
  for (const f in FORME) if (FORME[f].di === P.chi && !P.forme.includes(f) && FORME[f].quanto(P) >= FORME[f].q) { P.forme.push(f); (P.appena ||= []).push(f); }
  for (;;) { const c = conteggio(P), n = Object.keys(FORME).filter(f => !FORME[f].di && (c[f] || 0) >= servono(P) && !P.forme.includes(f)).sort((a, b) => c[b] - c[a])[0]; if (!n) return; P.forme.push(n); (P.appena ||= []).push(n); }
}
