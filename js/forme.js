// Le trasformazioni: quattro cose della stessa famiglia e si diventa qualcos'altro, fino alla fine della discesa.
import { FORME_V } from './vie.js';
import { REGOLE } from './regole.js';
import { pesato } from './caso.js';
import { DONI } from './spiriti.js';
import { riaccendi } from './pezzi.js';
import { lancia } from './ricette.js';
import { esegui } from './codice.js';
import { FORME_K } from './coppia.js';
import { FORME_S } from './sarta.js';
import { FORME_B, CHIAVI, PRIME, rami, famDi, chiaveDi } from './bivio.js';
import { FORME_L } from './lampionaio.js';
import { FORME_M } from './meteo.js';
import { FORME_Q } from './custode.js';

const SCALINI = [4, 5, 5, 7, 9]; export const servono = P => SCALINI[Math.min(4, (P?.forme || []).filter(f => !FORME[f].di).length)]; // quante cose della stessa famiglia: 4 la prima volta, poi 5 e 5. Dalla quarta in poi è una pazzia, e costa di più
const P2 = P => 2 + 2 * (P?.piano || 1);
export const CREDITO = max => Math.max(2, Math.round(max * 0.05)); // quanta vita costa un Fiato a credito, per il Povero Diavolo
// Contano i doni dello spirito (quelli a due mani valgono per tutte e due le famiglie) e gli oggetti elencati qui.
export const FORME = {
  brace: { n: 'Tizzone', fam: 'Fuoco', g: 'brucia', col: '#ff9a2e', d: 'Adesso bruci tu.', conta: ['moccolo', 'acciarino', 'ampolla', 'polvere', 'lumino', 'ciocco', 'candelabro', 'bunsen', 'firewall'],
    t: P => `A ogni turno tutti i nemici prendono Brucia ${P2(P)}. Cresce a ogni piano.`, h: { inizioTurno(b) { b.statoTutti('brucia', P2(b.P)); } } },
  muffa: { n: 'Gorgonzola', fam: 'Muffa', g: 'muffa', col: '#a7cf55', d: 'Sei diventato un formaggio importante.', conta: ['formaggio', 'lievito', 'caglio', 'brodo', 'uovo', 'vuota', 'colino'],
    t: P => `A ogni turno tutti i nemici prendono Muffa ${1 + Math.ceil((P?.piano || 1) * 0.7)}. La Muffa che hai addosso ti cura, invece di farti male.`, h: { inizioTurno(b) { b.statoTutti('muffa', 1 + Math.ceil(b.P.piano * 0.7)); }, malanno: (b, v, n, k) => k === 'muffa' ? -n : n } },
  brina: { n: 'Pupazzo di neve', fam: 'Gelo', g: 'gelo', col: '#98c3ec', d: 'La carota è compresa.', conta: ['cubetto', 'sciarpa', 'pipa', 'bottone', 'cilindro', 'farina'],
    t: () => 'Chi ti attacca prende Gelo 2. Ogni volta che un nemico si Congela riprendi 1 Fiato.', h: { ferito(b, v, r, g, i) { if (i >= 0) b.stato(i, 'gelo', 2); }, congela(b) { b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
  bottaio: { n: 'Botte di rovere', fam: 'Guardia', g: 'guardia', col: '#c5d2d6', d: 'Ti manca solo il vino.', conta: ['scudone', 'fiasco', 'tappo', 'sughero', 'grappolo', 'rubinetto'],
    t: P => `Cominci ogni turno con ${P2(P) - 1} Guardia. Cresce a ogni piano.`, h: { inizioTurno(b) { b.dai(P2(b.P) - 1); } } },
  sete: { n: 'Vampiro', fam: 'Sangue', g: 'sangue', col: '#ff7a6a', d: 'Da oggi l\'aglio lo mangiano gli altri.', conta: ['lancetta', 'mantello', 'dente', 'nera', 'specchietto', 'cuore', 'vedova'],
    t: () => 'Il primo Colpo di ogni turno ti cura di metà dei danni che fa, fino a 6.', h: { colpito(b, v, i, d, o) { if (o.f !== 'colpo' || (b.f.colpi || 0) > 1 || d <= 0) return; const n = Math.min(6 - (b.f.vampiro || 0), Math.ceil(d / 2)); if (n > 0) { b.f.vampiro = (b.f.vampiro || 0) + n; b.cura(n); } } } },
  lampo: { n: 'Temporale', fam: 'Fulmini', g: 'lampo', col: '#ffe45c', d: 'Non toccare le maniglie.', conta: ['forchetta', 'pila', 'aquilone', 'molla', 'filo', 'feltro', 'defibrillatore'],
    t: P => `A fine turno un fulmine da ${3 * (P?.piano || 1)} danni cade su ogni nemico. Cresce a ogni piano.`, h: { fineTurno(b) { for (const i of b.vivi()) b.fulmine(3 * b.P.piano, i); } } },
  eco: { n: 'Due voci', fam: 'Eco', g: 'eco', col: '#dd9be0', d: 'E una è in ritardo. In ritardo.', conta: ['specchio', 'teschio', 'corno', 'conchiglia', 'diapason', 'grammofono', 'osso'],
    t: () => 'Il primo Colpo di ogni turno si ripete, al 70% della forza.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1) b.ripeti('colpo', i, 0.7); } } },
  topo: { n: 'Pantegana', fam: 'Fortuna', g: 'fortuna', col: '#e8c9a0', d: 'Ti crescono i baffi.', conta: ['campanaccio', 'coda', 'formaggio', 'sonaglio', 'impagliato', 'trappolina', 'talpa', 'pezza'],
    t: P => `Cominci ogni scontro con 2 topi: non scappano più e mordono con +${P?.piano || 1} ${(P?.piano || 1) === 1 ? 'danno' : 'danni'}. I danni doppi escono il 12% in più.`, h: { inizioScontro(b) { b.topi(2); }, topiFedeli: () => 1, dannoTopo: (b, v, n) => n + b.P.piano, critico: (b, v, n) => n + 0.12 } },
  // una a testa per i personaggi, con le cose che trovano solo loro
  volti: { di: 'diva', n: 'Mille volti', fam: 'Costumi', g: 'commedia', col: '#f3b0dd', d: 'Quale di queste sei tu? Tutte.', q: 3, quanto: P => P.costumi || 0, cosa: 'costumi indossati', t: () => 'A ogni turno il primo Colpo vale doppio.', h: { inizioTurno(b) { b.g.doppio = 1; } } },
  ferro: { di: 'dottore', n: 'Tutto di ferro', fam: 'Innesti', g: 'innesto', col: '#b9cdd6', d: 'Di tuo restano le sopracciglia.', q: 10, quanto: P => P.montati || 0, cosa: 'pezzi montati', t: () => 'Il Rigetto non ti fa più niente, e a ogni turno gli innesti spenti si riaccendono.', h: { inizioTurno(b) { if (b.g.spenti?.length) riaccendi(b); } } },
  mercurio: { di: 'zolfo', n: 'Mercurio vivo', fam: 'Ricette', g: 'becher', col: '#c3d6e0', d: 'Non stai fermo neanche da fermo.', q: 10, quanto: P => (P.lanciate || []).length, cosa: 'ricette lanciate', t: () => 'A ogni turno ti sgocciola una ricetta da un reagente: parte da sola su un nemico a caso.', h: { inizioTurno(b) { const i = b.aCaso(); if (i >= 0) lancia(b, i, { k: 'rgb'[Math.floor(b.caso() * 3)] }); } } },
  versione: { di: 'ctrlz', n: 'Versione 2.0', fam: 'Righe', g: 'bug', col: '#9db650', d: 'Corregge vari Bug. Ne aggiunge altri.', q: 160, quanto: P => P.righe || 0, cosa: 'righe eseguite', t: () => 'A ogni turno le ultime 2 righe del programma partono da sole.', h: { inizioTurno(b) { if (b.turno > 1 && b.g.prog?.length) esegui(b, b.ok(b.tg), { ultime: 2 }); } } },
  quadro: { di: 'tempera', n: 'Quadro finito', fam: 'Ritratti', g: 'tela', col: '#fbc447', d: 'Adesso ti appendono.', q: 16, quanto: P => P.opere || 0, cosa: 'ritratti animati', t: () => 'Cominci ogni scontro con una creatura già viva, da 3 pennellate.' },
  // le due delle porte: tre cose dalla stessa parte
  diavolo: { di: 'patto', lato: 'd', n: 'Povero Diavolo', fam: 'Patti', g: 'corna', col: '#ff5a3d', d: 'Tre rate pagate. Adesso il quarto cliente sei tu.', q: 3, quanto: P => P.cimeli.filter(c => c.startsWith('pt_')).length, cosa: 'cose del diavolo', conta: ['pt_corna', 'pt_contratto', 'pt_coda', 'pt_zoccoli', 'pt_forcone', 'pt_anima', 'pt_calice', 'pt_carbone'],
    t: P => `Quando finisci il Fiato puoi continuare pagando con la vita: ${CREDITO(P?.hpMax || 60)} punti per ogni Fiato, fino a 3 Fiato a turno. E meno vita hai, più fai male: fino al 60% in più.`, h: { danno: (b, v, n) => n * (1 + 0.6 * Math.max(0, 1 - b.P.hp / b.P.hpMax)) } },
  angelo: { di: 'patto', lato: 'a', n: 'Angelo in prova', fam: 'Grazie', g: 'aureola', col: '#ffe9a8', d: 'Contratto di sei mesi. Le ali sono in comodato.', q: 2, quanto: P => P.cimeli.filter(c => c.startsWith('gr_')).length, cosa: 'cose degli angeli', conta: ['gr_aureola', 'gr_piuma', 'gr_nuvola', 'gr_arpa', 'gr_brocca', 'gr_campanella', 'gr_lettera', 'gr_bilancia'],
    t: P => `La Guardia che ti avanza resta per il turno dopo. E se in un turno non perdi vita, a quello dopo ti curi di ${2 + (P?.piano || 1)}. Cresce a ogni piano.`, h: { tieni: () => 1, inizioTurno(b) { if (b.turno > 1 && b.P.stat.subiti === b.g.subA) b.cura(2 + b.P.piano); b.g.subA = b.P.stat.subiti; } } },
};
Object.assign(FORME, FORME_V); // il colpo unico, il minestrone, la bottega
Object.assign(FORME, FORME_K, FORME_S, FORME_M, FORME_B);
for (const f in FORME_B) FORME[FORME_B[f].ramo].conta.push(FORME_B[f].chiave); // le chiavi contano per la famiglia
Object.assign(FORME, FORME_L);
Object.assign(FORME, FORME_Q);
for (const k in FORME) FORME[k].id = k;
const perTutti = f => ['patto', 'via'].includes(FORME[f].di); // queste le può fare chiunque
const DI = {}; for (const f in FORME) for (const id of FORME[f].conta || []) (DI[id] ||= []).push(f);
export const famiglie = (k, id) => k === 'dono' || k === 'livello' ? DONI[id].duo || [DONI[id].sp] : DI[id] || [];
export function conteggio(P, senza) { // quanti pezzi di ogni famiglia; "senza" lascia fuori una mano (serve quando un attrezzo prende il posto di un altro)
  const c = {}, piu = l => { for (const f of l) c[f] = (c[f] || 0) + 1; };
  for (const d of P.doni) piu(famiglie('dono', d.id)); for (const id of P.cimeli) piu(famiglie('cimelio', id)); for (const s of ['arma', 'mano', 'incanto']) if (P[s] && s !== senza) piu(famiglie(s, P[s].id));
  return c;
}
export function trasforma(P) { // chi arriva al numero giusto si trasforma, e resta così anche se poi cambia attrezzo
  for (const f in FORME) if ((FORME[f].di === P.chi || perTutti(f)) && !P.forme.includes(f) && FORME[f].quanto(P) >= FORME[f].q) { P.forme.push(f); P.aspetto = null; (P.appena ||= []).push(f); }
  for (;;) { const n = pronte(P).map(f => strada(P, f)).find(Boolean); if (!n) break; P.forme.push(n); P.aspetto = null; (P.appena ||= []).push(n); }
  if (P.punta && chiusa(P, famDi(P.punta))) P.punta = null; raggiunge(P);
}
// ---------- le due strade ----------
export const FAM = Object.keys(PRIME); // le dieci famiglie
export const chiusa = (P, fam) => P.forme.some(f => famDi(f) === fam); // una famiglia dà una mutazione sola: presa una strada, l'altra si chiude
const pronte = P => { const c = conteggio(P); return FAM.filter(f => (c[f] || 0) >= servono(P) && !chiusa(P, f)).sort((a, b) => c[b] - c[a]); };
export const strada = (P, fam) => { const id = [...P.cimeli].reverse().find(x => CHIAVI[x] && famDi(CHIAVI[x]) === fam); return id ? CHIAVI[id] : null; }; // decide l'ultima chiave presa
export const bivio = P => P?.cimeli && pronte(P).find(f => !strada(P, f)) || null; // la famiglia che è arrivata al numero giusto senza una chiave: si sceglie la strada
export { rami, famDi, chiaveDi, CHIAVI };
// Quello che stai costruendo chiama altra roba dello stesso tipo. E se dalla Scheda punti su una mutazione, le sue cose escono molto più spesso.
export const mira = (P, l) => !!P.punta && l.includes(famDi(P.punta)) && !chiusa(P, famDi(P.punta));
export const spinta = (P, id) => { const f = CHIAVI[id]; return !f || !P.punta || famDi(f) !== famDi(P.punta) ? 1 : f === P.punta ? REGOLE.bivio.segue : 1 / REGOLE.bivio.segue; }; // la chiave della strada che vuoi esce più spesso, quella dell'altra meno
export const tira = (P, c, l) => { let w = 1; for (const f of l) if (FORME[f] && !FORME[f].di && !chiusa(P, f)) w += REGOLE.famiglia.tira * Math.min(4, c[f] || 0); return mira(P, l) ? w * 2 : w; };
export function punta(P, f) { P.punta = P.punta === f ? null : f; raggiunge(P); return P.punta; }
export const novita = (P, sp) => { let n = 0; for (const id in DONI) { const d = DONI[id]; if (d.sp === sp && !P.doni.some(x => x.id === id) && !(d.slot && P.doni.some(x => DONI[x.id].slot === d.slot))) n++; } return n; }; // quanti doni nuovi ha ancora da darti uno spirito
export function quale(P, R, tranne) { const c = conteggio(P), v = P.spiriti.filter(s => s !== tranne).map(s => [s, tira(P, c, [s]) * (novita(P, s) > 2 ? 1 : 0.12)]); return pesato(R, v.length ? v : [[P.spiriti[0], 1]]); } // lo spirito della prossima bottiglia
// All'inizio scendono cinque spiriti. Gli altri, se li conosci, ti raggiungono appena hai due cose della loro famiglia o punti sulla loro mutazione: così nessuna resta a metà per forza.
function raggiunge(P) {
  if (!P.noti || !P.spiriti) return; const c = conteggio(P);
  for (const s of P.noti) { if (P.spiriti.includes(s) || chiusa(P, s) || (c[s] || 0) < 2 && famDi(P.punta) !== s) continue; P.spiriti.push(s); (P.arrivati ||= []).push(s); }
}
