// Una discesa: piani, premi, bottega, eventi. E quello che resta tra una discesa e l'altra.
import { caso, intero, uno, mescola, pesato, semeNuovo } from './caso.js';
import { ARMI, MANI, INCANTI, modiDi } from './armi.js';
import { DONI, SPIRITI } from './spiriti.js';
import { NEMICI, BOSS } from './nemici.js';
import { CIMELI } from './cimeli.js';
import { Scontro, aggancia, valore } from './motore.js';
import { generaPiano, guarda } from './mappa.js';
import { PERSONAGGI, diClasse } from './personaggi.js';
import { Lotta, compagno, squadra, radice, SUOI } from './due.js';
import { IMPRESE, SCALE, impresaDi } from './imprese.js';
import { scegliEvento } from './eventi.js';
import { FORME, trasforma, famiglie, conteggio, tira, mira, quale, spinta } from './forme.js';
import { nascondi } from './sblocchi.js';
import { PEZZI } from './pezzi.js';
import { luogo, LUOGHI, FINE } from './luoghi.js';
import { REGOLE } from './regole.js';
import { guadagna, aggiungiExp, offriLivello, tocca, laSua } from './livelli.js';
import { chiudiAppunti } from './appunti.js';
import { SCAFFALI, ruoliDi, delRuolo, trovabile } from './ruoli.js';
import { patti, primaDelloScontro, dopoLoScontro, tiraPorta, finePiano, rompi } from './patti.js';
import { FONTI_M, PESI_M } from './meteo.js';
import { TETTO, stato as statoMae, quantaXp, daiXp } from './maestria.js';
import { forzierePieno, svela } from './custode.js';
import { acceso, puntaSu, DANNO, U, sconto } from './car.js';
import { graffio } from './personaggi.js';
import { tuttaNana, inforna } from './armi_sue.js';
import { versa, lancia, REAGENTI, prepara as stufa } from './ricette.js';
import { scrivi, esegui, prepara as avvia, mostra as provaCodice } from './codice.js';
import { dipingi, agisce, anima, ritocca, rammenda, forza } from './tela.js';
import { cala, inMano, carteIn, cade, unisci, prossime, crescita, scrivi as stella } from './coppia.js';
import { cuci, abito, strappo, strappa } from './sarta.js';
import { allaLuce, alBuio, metti as lume, punta } from './lampionaio.js';
import { gira, chiudi, totChiuse, chiusi } from './custode.js';
import { nelloZaino, mitica } from './oste.js';
import { esito } from './scopi.js';

Object.assign(U, { graffio, tuttaNana, stufa, inforna, avvia, provaCodice, strappa, versa, lancia, REAGENTI, scrivi, esegui, dipingi, agisce, anima, ritocca, rammenda, forza, cala, inMano, carteIn, cade, unisci, prossime, crescita, stella, cuci, abito, strappo, allaLuce, alBuio, lume, punta, gira, chiudi, totChiuse, chiusi }); // le mosse di ognuno, per i cambi della Tecnica e le mitiche
export { serveExp, grande, aLivelli, livelloTipico } from './livelli.js';

export const PIANI = 12; // gli ultimi tre solo per chi se li è guadagnati (vedi oltre in luoghi.js)
export const zona = P => Math.floor((P.piano - 1) / 3);

const NOMI = 'Pasquale Mimmo Cosimo Rocco Vito Tonino Gaetano Nunzio Carmela Assunta Filomena Concetta Ciro Oronzo Donato Saverio Immacolata Teodoro Ubaldo Ernesto Fulgenzio Santina Genoveffa Pancrazio Leopoldo Armando Iolanda Ersilia Calogero Gerardo Peppino Angiolina Quirino Romualdo Ettore Gina Ofelia Settimio Ottavia Primo Secondo Terzo Uccio Ninetta Clotilde Osvaldo Adalgisa Egidio Ines Ruggero'.split(' ');

// ---------- quello che resta ----------
export const DISPENSA = {
  vita: { n: 'Pane e cipolla', t: n => `+${n * REGOLE.dispensa.vita} vita massima.`, c: REGOLE.prezzi.vita },
  fiasca: { n: 'Fiaschetta più grande', t: n => `${n + 1} sorsi per ogni discesa.`, c: REGOLE.prezzi.fiasca },
  ripensa: { n: 'Ripensamenti', t: n => `${n === 1 ? 'Una volta' : n + ' volte'} a discesa puoi cambiare le scelte di un premio o di un livello.`, c: REGOLE.prezzi.ripensa },
  vite: { n: 'Seconda occasione', t: n => `${n === 1 ? 'Una volta' : n + ' volte'} a discesa, se muori, ti rialzi con il ${REGOLE.dispensa.vite * 100}% della vita.`, c: REGOLE.prezzi.vite },
  naso: { n: 'Naso fino', t: n => `I doni Rari ed Epici escono più spesso (livello ${n}).`, c: REGOLE.prezzi.naso },
  borsa: { n: 'Mancia anticipata', t: n => `Parti con ${n * 30} monete.`, c: REGOLE.prezzi.borsa },
};
export const DI_BASE = ['falcetto', 'mazzuolo', 'cavatappi', 'coperchio', 'maschere', 'carezza', 'pistoni', 'siero', 'becher', 'annusa', 'terminale', 'annulla', 'pennello', 'cornice', 'portachiavi', 'forcina', 'pertica', 'fiammiferi', 'mazzo', 'mescola', 'astrolabio', 'oroscopo', 'forbici', 'rammendo']; // quello che si ha dal primo giorno
export const APRE_SPIRITI = { sete: 3, pioggia: 4, topo: 5, vento: 6, eco: 7 }; // piano da raggiungere
export const IMPOSTAZIONI = { musica: 3, suoni: 3, veloce: 0, vibra: 0, testo: 'chiaro', grande: 0, disegni: 2, luci: 1, lume: 1, effetti: 1, crt: 0, fps: 60, lato: 1, comandi: 1, v: 2 };
export function nuovoMeta() {
  return { v: 1, tappi: 0, garzoni: 0, vittorie: 0, record: 0, uccisi: 0, sblocchi: {}, imprese: {}, maestria: {}, mae: {}, scelte: {}, spiriti: ['brace', 'muffa', 'brina', 'bottaio', 'lampo'],
    dispensa: { vita: 0, fiasca: 0, ripensa: 0, vite: 0, naso: 0, borsa: 0 }, visti: { nemici: {}, doni: {}, cimeli: {}, armi: { falcetto: 1, mazzuolo: 1, cavatappi: 1 } },
    riserva: 0, riservaScelta: 0, diff: null, vinte: {}, scaffali: {}, ruoli: {}, chi: 'garzone', liberi: {}, caduto: null, consigli: {}, imp: { ...IMPOSTAZIONI } };
}

// ---------- attrezzi sbloccati e missioni ----------
export const sbloccato = (M, id) => DI_BASE.includes(id) || !!M.sblocchi[id];
const ATTREZZI = { arma: ARMI, mano: MANI, incanto: INCANTI };
// Cosa può portarsi giù un personaggio: solo roba della sua classe, e solo se è già sua.
export const sceglibili = (M, chi, slot) => Object.keys(ATTREZZI[slot]).filter(id => diClasse(chi, ATTREZZI[slot][id]) && !((ATTREZZI[slot][id].r || 0) > 3) && sbloccato(M, id) && !(PERSONAGGI[chi].arma && id === 'coperchio'));
export function sceltaDi(M, chi) { // l'ultima scelta fatta, ripulita da quello che non vale
  const C = PERSONAGGI[chi], s = M.scelte[chi] || {}, ok = (slot, id) => id && sceglibili(M, chi, slot).includes(id) ? id : null;
  const arma = ok('arma', s.arma) || C.arma || 'falcetto'; return { arma, tec: s.tec && M.maestria[arma] ? 1 : 0, mano: ok('mano', s.mano) || C.mano || 'coperchio', incanto: ok('incanto', s.incanto) };
}
// Raccoglie i passi avanti fatti nello scontro. Restituisce le cose appena sbloccate.
export function contaImprese(M, P) {
  const nuovi = []; for (const [id, v, passo] of (P.fatti || []).splice(0)) {
    const q = IMPRESE[id]; if (!q || sbloccato(M, id)) continue; if (q.passi) { nuovi.push(...avanza(M, id, passo, v)); continue; } M.imprese[id] = q.max ? Math.max(M.imprese[id] || 0, v) : (M.imprese[id] || 0) + v;
    if (M.imprese[id] >= q.n) { M.sblocchi[id] = 1; nuovi.push({ id }); }
  }
  return nuovi;
}
// Le missioni a tappe delle armi leggendarie: ogni tappa ha il suo conto, e resta da una discesa all'altra.
export const fatto = (M, id, k) => Math.min(IMPRESE[id].passi[k].n, M.imprese[id + '.' + k] || 0);
export function avanza(M, id, k, v) {
  const q = IMPRESE[id].passi[k]; if (!q || sbloccato(M, id)) return []; const prima = fatto(M, id, k), c = id + '.' + k; if (prima >= q.n) return [];
  M.imprese[c] = q.max ? Math.max(M.imprese[c] || 0, v) : (M.imprese[c] || 0) + v; if (fatto(M, id, k) < q.n) return [];
  if (IMPRESE[id].passi.every((x, j) => fatto(M, id, j) >= x.n)) { M.sblocchi[id] = 1; return [{ id }]; } return [{ id, passo: k }];
}
export const quanto = (M, id) => { const q = impresaDi(id); return q.passi ? q.passi.filter((x, k) => fatto(M, id, k) >= x.n).length : Math.min(q.n, M.imprese[id] || 0); }; // a che punto è una missione
export function alleScale(M, P) { // le cose comuni si tengono portandole fino alle scale
  const nuovi = []; for (const o of [P.arma, P.mano, P.incanto, P.zaino]) if (o && !mitica(o.id) && impresaDi(o.id) === SCALE && !sbloccato(M, o.id)) { M.sblocchi[o.id] = 1; nuovi.push({ id: o.id }); } return nuovi;
}
export function maestria(M, P) { const id = P.arma.id; if (P.chi === 'garzone') { (M.bossCon ||= {})[id] = 1; P.fatti?.push(['primo', Object.keys(M.bossCon).length, 2]); } if (M.maestria[id] || !ARMI[id].tecnica2) return []; M.maestria[id] = 1; return [{ id, tec: 1 }]; } // un boss battuto con quell'arma

// ---------- inizio ----------
export function nuovaPartita(M, o = {}) {
  const seme = o.seme ?? semeNuovo(), R = { s: seme };
  const chi = o.chi || (M.liberi?.[M.chi] ? M.chi : 'garzone'), C = PERSONAGGI[chi];
  const d = M.dispensa, hp = (C.hp || 60) + d.vita * REGOLE.dispensa.vita, S = sceltaDi(M, chi);
  if (o.arma) { S.arma = o.arma; S.tec = o.tec || 0; }
  const P = {
    v: 1, seme, chi, vittorie: M.vittorie || 0, quadri: M.quadri || 0, cerca: M.liberi?.diva ? 0 : 1, nana: 0, manca: Object.keys(PERSONAGGI).filter(id => id !== 'garzone' && !M.liberi?.[id]), ...(C.inizio?.(M) || {}), R: { s: seme ^ 0x51ed27 }, Rb: { s: seme ^ 0x2f6b1 }, nome: C.arma ? C.n : uno(R, NOMI), poi: C.arma ? '' : uno({ s: seme ^ 0x3b9d11 }, NOMI), numero: M.garzoni + 1, diff: o.diff ?? M.diff ?? 1,
    piano: 1, liv: 1, exp: 0, ruolo: null, mae: statoMae(M, chi).l, suoi: { ...(M.scaffali?.[chi] || {}) }, hp, hpMax: hp, oro: d.borsa * 30, arma: { id: S.arma, lv: 0, mod: [], ...(S.tec ? { tec: 1 } : {}) }, mano: { id: S.mano, lv: 0 }, incanto: S.incanto ? { id: S.incanto, lv: 0 } : null, fatti: [], forme: [],
    doni: [], cimeli: [], fiasca: { n: 1 + d.fiasca, max: 1 + d.fiasca }, ripensa: d.ripensa, vite: d.vite, naso: d.naso, tappi: 0,
    spiriti: scegliSpiriti(R, M.spiriti, C), noti: M.spiriti.slice(), caduto: M.caduto, stat: { uccisi: 0, danni: 0, record: 0, subiti: 0, scontri: 0 }, tempo: 0,
  };
  const Rk = { s: seme ^ 0x3c6e7 }; P.boss = BOSS.map(l => pesato(Rk, l.map(id => [id, !M.visti?.nemici?.[id] ? 3 : M.bossPrima?.includes(id) ? 0.35 : 1]))); // chi non hai mai battuto esce più spesso, quello dell'ultima volta quasi mai
  for (const id in P.suoi) SCAFFALI[chi]?.[id]?.inizio?.(P, P.suoi[id]);
  if (o.due) { // in due: il secondo porta la sua roba, il resto è in comune
    const Q = nuovaPartita(M, { ...o, due: null, solo: 1, chi: o.due, arma: null, tec: 0, seme: seme ^ 0x15a4e35 }), a = C.spiriti || {}, b = PERSONAGGI[o.due].spiriti || {}; delete Q.mappa; P.due = compagno(P, Q); P.davanti = 0; P.manca = []; P.cerca = 0; P.caduto = null; P.fiasca.n += REGOLE.due.fiasca; P.fiasca.max += REGOLE.due.fiasca;
    P.spiriti = scegliSpiriti(R, M.spiriti, { spiriti: Object.fromEntries(M.spiriti.map(s => [s, ((a[s] ?? 1) + (b[s] ?? 1)) / 2])) }); aggancia(P.due);
  }
  aggancia(P); if (!o.solo) entraPiano(P);
  return P;
}
function scegliSpiriti(R, lista, C) { // cinque per discesa; ogni personaggio ha i suoi preferiti
  if (!C.spiriti) return mescola(R, lista).slice(0, 5); const v = lista.map(s => [s, C.spiriti[s] ?? PESI_M[C.id]?.[s] ?? 1]), out = [];
  while (out.length < 5 && v.length) { const s = pesato(R, v); out.push(s); v.splice(v.findIndex(x => x[0] === s), 1); } return out;
}
export function entraPiano(P) {
  patti(P); finePiano(P, P.mappa); P.fuori = null; P.banco = null; P.mappa = generaPiano(P); svela(P);
  P.pos = { ...P.mappa.ini };
  P.sospeso = null; P.scontro = null; for (const p of squadra(P)) p.bottega = null; P.scavo = 0;
  for (const c of P.mappa.cose) if (c.t === 'altare') c.ev = scegliEvento(P); // così da lontano si vede già che incontro è
  nascondi(P); // chi si è fatto trovare
  if (P.cimeli.includes('talpa')) P.mappa.visto.fill(1);
  guarda(P.mappa, P.pos.x, P.pos.y);
}
// Taratura: vita e danni dei nemici piano per piano, trovata facendo giocare migliaia di partite a un bot.
export const TARA = REGOLE.tara;
// Ogni nemico è misurato per un giro di tre piani (il suo z): se lo incontri più in fondo, cresce. [vita, danni]
const CRESCIUTI = { 1: { 2: { normale: [1.28, 1.15], elite: [1.38, 1.07], boss: [1.4, 0.94] } }, 2: { 2: { normale: [1.1, 1.06], elite: [1.3, 1.24], boss: [1.06, 1.06] } } };
export const durezza = P => REGOLE.difficolta[P.diff ?? 1]; // la difficoltà scelta per questa discesa
export const difficolta = (P, tipo = 'normale', z = zona(P)) => {
  const r = P.riserva || 0, D = durezza(P), t = TARA[tipo], k = P.piano - 1, [a, b] = CRESCIUTI[z]?.[zona(P)]?.[tipo] || [1, 1], N = acceso(P) ? (radice(P).due || P.diviso ? REGOLE.car.due : REGOLE.car.nemici)[Math.min(3, zona(P))] : [1, 1];
  return { scala: (t.hp[k] || TARA.elite.hp[k]) * (1 + 0.14 * r) * a * (tipo === 'boss' ? D.boss : D.hp) * N[0], morso: (t.mo[k] || TARA.elite.mo[k]) * (1 + 0.1 * r) * b * D.mo * N[1] };
};
export function iniziaScontro(P, g, sorpresa) {
  primaDelloScontro(P); const { scala, morso } = difficolta(P, g.tipo, g.scena || g.teatro || NEMICI[g.ids[0]].cresce || g.ids[0] === 'prima' ? null : NEMICI[g.ids[0]].z); // chi compare ovunque, o in una stanza segreta, ha già la sua misura
  let k = 1, f = 1;
  if (g.ids[0] === 'prima') { k = [1, 1.35, 1.7, 2.05][zona(P)]; f = [1, 1.1, 1.2, 1.3][zona(P)]; } // cresce con il piano in cui sei caduto
  const cr = NEMICI[g.ids[0]].cresce; if (cr) { k = cr[0][Math.min(2, zona(P))]; f = cr[1][Math.min(2, zona(P))]; } // chi può comparire a piani diversi
  if (squadra(P).some(p => p.cimeli.includes('feltro'))) sorpresa = 'mia';
  if (P.cartello && g.tipo === 'boss') { k *= 0.8; P.cartello = 0; } // il suo nome era già su una fossa
  const L = g.scena || g.teatro ? {} : LUOGHI[luogo(P)]; // la regola del posto. Nelle stanze segrete non vale
  const T = REGOLE.posti[L.id]?.[g.tipo]; if (T) { k *= T[0]; f *= T[1]; }
  const N = REGOLE.due.nemici[g.tipo]?.[zona(P)] || [1, 1], due = !!radice(P).due; if (due || P.diviso) { k *= g.tipo === 'boss' && g.ids.length < 2 ? N[0] * 1.7 : N[0]; f *= N[1]; const q = REGOLE.due.duri[[...g.ids].sort().join('+')]; if (q) { k *= q; f *= (1 + q) / 2; } }
  const opz = { tipo: g.tipo, scala: scala * k, morso: morso * f, sorpresa, furia: durezza(P).furia, mente: durezza(P).mente, calore: L.caldo ? 1 : null, banda: L.banda, stal: L.stal, campana: L.campana, vento: L.vento, rata: L.rata, bilancia: L.bilancia, nuovo: L.nuovo }; if (g.scopo && !due) { opz.scopo = { id: g.scopo, z: g.zs }; if (g.el) { const D = difficolta(P, 'elite', NEMICI[g.el].z), t = REGOLE.posti[L.id]?.elite || [1, 1]; Object.assign(opz.scopo, { el: g.el, ke: D.scala * t[0] / opz.scala, me: D.morso * t[1] / opz.morso }); } }
  if (due) return Lotta.nuova(squadra(P), g.ids, opz).bs[radice(P).davanti]; return Scontro.nuovo(P, g.ids, opz);
}
export function monete(P, n) { // con i bonus
  const l = P._h.oro; let x = n; if (l) for (const h of l) x = h.fn(P, h.v, x);
  x = Math.round(x); P.oro += x; return x;
}
function riposa(P, t) { // quello che uno scontro vinto fa a ognuno: chi era a terra si rialza, i cimeli curano, un boss rimette in piedi
  if (P.hp <= 0) P.hp = Math.ceil(P.hpMax * REGOLE.due.rialza);
  let cura = 0;
  for (const c of P.cimeli) {
    const d = CIMELI[c]; if (d.cresce) { P.hpMax += d.cresce; P.hp += d.cresce; }
    if (d.dopoP) { const v = Math.min(Math.ceil(P.hpMax * d.dopoP), P.hpMax - P.hp); P.hp += v; cura += v; }
    if (d.dopo) { const v = d.dopo > 0 ? Math.min(d.dopo, P.hpMax - P.hp) : Math.max(d.dopo, 1 - P.hp); P.hp += v; cura += v; }
  }
  for (const id of P.innesti || []) if (PEZZI[id].dopo) { const v = Math.min(PEZZI[id].dopo, P.hpMax - P.hp); P.hp += v; cura += v; }
  if (t === 'boss') { const v = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.4)); P.hp += v; cura += v; }
  return cura;
}
export function dopoScontro(P, g, b) { // b: lo scontro appena vinto, se aveva uno scopo
  const z = zona(P), t = g.tipo;
  P.stat.scontri++; if (t === 'elite' && g.premio?.t !== 'libera') P.stat.duri = (P.stat.duri || 0) + 1; if (t === 'elite' || t === 'normale') P.ultimi = [...new Set([...g.ids, ...(P.ultimi || [])])].slice(0, 6);
  const [da, a, giro] = REGOLE.oro[t] || REGOLE.oro.normale, oro = monete(P, intero(P.Rb, da, a) + z * giro);
  const scopo = g.scopo ? esito(P, g, b) : null; if (scopo?.premio) g.premio = { t: scopo.premio };
  const tappi = scopo?.duro ? REGOLE.tappi.elite : t === 'boss' ? REGOLE.tappi.boss[z] : t === 'elite' ? REGOLE.tappi.elite : 0;
  P.tappi += tappi;
  const A = radice(P).due ? squadra(P).find(p => p !== P) : null; if (A) riposa(A, t); const cura = riposa(P, t); if (t === 'boss') P.fiasca.n = P.fiasca.max;
  g.fatta = true; const resa = dopoLoScontro(P, g);
  const E = guadagna(P, t, scopo ? REGOLE.scopi.exp : 1); if (A) E.altro = guadagna(A, t); return { oro, tappi, cura, resa, scopo, ...E };
}
export const porta = P => tiraPorta(P, PIANI); // battuto chi sorveglia le scale: si apre qualcosa?

// ---------- premi ----------
const quanti = P => Math.max(1, 3 + (P.cimeli.includes('tappo') ? 1 : 0) - (P.cimeli.includes('pendolo') ? 1 : 0));
export function rarita(P, extra = 0) {
  const z = zona(P), n = ((P.naso || 0) + extra) * REGOLE.rarita.presto[Math.min(3, z)] + z * 1.2;
  return pesato(P.Rb, [[0, Math.max(10, 72 - n * 9)], [1, 23 + n * 5], [2, 5 + n * 4]].filter(x => x[0] <= TETTO(P)));
}
export const FONTI = {
  brucia: ['brace_colpo', 'brace_tecnica', 'brace_mano', 'brace_3', 'duo_corto', 'duo_stufa', 'moccolo', 'acciarino'],
  muffa: ['muffa_colpo', 'muffa_tecnica', 'muffa_incanto', 'muffa_1', 'duo_compost', 'duo_contagio', 'vipera'],
  gelo: ['brina_colpo', 'brina_tecnica', 'brina_mano', 'brina_incanto', 'brina_3', 'duo_pozzo'],
  fulmine: ['lampo_colpo', 'lampo_tecnica', 'lampo_incanto', 'lampo_1', 'lampo_3', 'duo_tuono', 'defibrillatore'],
  eco: ['eco_colpo', 'eco_tecnica', 'eco_mano'], ...FONTI_M,
};
export function serveOk(P, d) {
  if (!d.serve) return true;
  const f = FONTI[d.serve];
  return P.doni.some(x => f.includes(x.id)) || f.includes(P.mano?.id) || f.includes(P.incanto?.id) || f.includes(P.arma?.id);
}
export const conta = (P, sp) => P.doni.filter(x => DONI[x.id].sp === sp).length;
// Cosa può darti adesso uno spirito: [scelta, peso]. "nuovi": solo cose che non prendono il posto di altre
export function candidati(P, sp, extra, nuovi) {
  const ho = new Set(P.doni.map(d => d.id)), voci = [];
  for (const id in DONI) {
    const d = DONI[id];
    if (ho.has(id)) continue;
    if (d.duo) { if (!nuovi && (P.mae ?? 3) > 1 && d.duo.includes(sp) && d.duo.every(s => conta(P, s) >= 1) && serveOk(P, d)) voci.push([{ k: 'dono', id, r: 3 }, 1.1 + extra * 0.5]); continue; }
    if (d.sp !== sp || d.slot === 'incanto' && !P.incanto || !serveOk(P, d)) continue;
    if (d.leg) { if (!nuovi && TETTO(P) > 2 && zona(P) > 0 && conta(P, sp) >= 2) voci.push([{ k: 'dono', id, r: 3 }, 0.6 + extra * 0.5]); continue; }
    const r = rarita(P, extra), v = d.slot && P.doni.find(x => DONI[x.id].slot === d.slot);
    if (v) { if (!nuovi && r > (v.r || 0)) voci.push([{ k: 'dono', id, r, sost: v.id }, 0.4]); } else voci.push([{ k: 'dono', id, r }, d.slot ? 2.2 : 1.2]);
  }
  return voci;
}
export function offriDoni(P, sp, n, extra = 0) { // prima le cose nuove. Un rimpiazzo e un potenziamento al massimo, e solo ogni tanto
  const R = P.Rb, out = []; let cambi = 0;
  const pesca = v => { while (out.length < n && v.length) { const o = pesato(R, v); v.splice(v.findIndex(x => x[0] === o), 1); if (o.sost && cambi++) continue; out.push(o); } };
  pesca(candidati(P, sp, extra));
  if (out.length < n) pesca(cimeliDi(P, id => famiglie('cimelio', id).includes(sp)).slice(0, 1)); // finiti i doni, ti dà un oggetto della sua famiglia
  if (out.length < n) { const c = conteggio(P); pesca(P.spiriti.filter(s => s !== sp).flatMap(s => candidati(P, s, extra, 1).map(([o, w]) => [o, w * tira(P, c, [s])]))); } // poi lascia parlare gli altri
  const l = offriLivelli(P, 1, sp)[0]; if (l && (out.length < n || out.length > 1 && P.piano > 1 && caso(R) < 0.2)) { if (out.length >= n) out.pop(); out.push(l); }
  if (out.length < n) pesca(cimeliDi(P, () => 1).filter(x => !out.some(o => o.id === x[0].id)));
  while (out.length < n) out.push({ k: 'oro', n: 25 });
  return out;
}
export function offriLivelli(P, n, sp) { // quelli dello spirito che hai davanti, se ce ne sono
  const v = P.doni.filter(d => DONI[d.id].v && !(d.id === 'sete_mano' && (d.l || 0) >= 2) && !(d.id === 'muffa_4' && DONI.muffa_4.v[d.r || 0] - (d.l || 0) <= 0) && valore(d, P) !== valore({ ...d, l: (d.l || 0) + 1 }, P)), suoi = v.filter(d => DONI[d.id].sp === sp);
  return mescola(P.Rb, suoi.length >= n ? suoi : v).slice(0, n).map(d => ({ k: 'livello', id: d.id }));
}
// Un attrezzo a caso: più spesso della classe di chi scende, più di rado se è raro.
export const raro = (P, r) => (r || 0) > TETTO(P) ? 1e-6 : REGOLE.rarita.pesi[Math.min(3, zona(P))][r || 0]; // quello che la maestria non ha ancora aperto non esce
// // quanto pesa una cosa comune, rara, epica o leggendaria: all'inizio quasi solo comuni
function attrezzo(P, slot, tranne = []) {
  const T = ATTREZZI[slot], chi = P.chi || 'garzone', gusti = PERSONAGGI[chi].gusti || {}, z = zona(P);
  const v = Object.keys(T).filter(x => !tranne.includes(x) && x !== 'coperchio' && (T[x].r || 0) <= TETTO(P) && trovabile(P, T[x], x)).map(x => [x, (gusti[T[x].tipo] ?? 1) * (delRuolo(P, x) ? REGOLE.ascesa.peso : 1) * (raro(P, T[x].r) + (T[x].r > 1 ? 0.1 * z : 0)) * (mira(P, famiglie(slot, x)) ? 1.8 : 1)]);
  return pesato(P.Rb, v);
}
export function armaNuova(P, tranne = []) {
  const id = attrezzo(P, 'arma', [P.arma.id, ...tranne]), z = zona(P), a = { id, lv: z }; if (ARMI[id].tecnica2 && caso(P.Rb) < 0.3) a.tec = 1; // ogni tanto monta già la seconda Tecnica
  const k = z + (caso(P.Rb) < 0.35 ? 1 : 0);
  return { k: 'arma', ...a, mod: mescola(P.Rb, modiDi(a)).slice(0, k) };
}
export function offriEquip(P, n) {
  const z = zona(P);
  const a = armaNuova(P);
  const out = [a,
    { k: 'mano', id: attrezzo(P, 'mano', [P.mano?.id]), lv: z },
    { k: 'incanto', id: attrezzo(P, 'incanto', [P.incanto?.id]), lv: z }];
  if (n > 3) out.push(armaNuova(P, [a.id]));
  if (P.punta && !out.some(o => mira(P, famiglie(o.k, o.id)))) { // se punti su una mutazione, fra gli attrezzi ce n'è sempre uno che serve
    for (const [j, slot] of mescola(P.Rb, [[1, 'mano'], [2, 'incanto']])) { const T = ATTREZZI[slot], v = Object.keys(T).filter(x => x !== P[slot]?.id && x !== 'coperchio' && (T[x].r || 0) <= TETTO(P) && trovabile(P, T[x], x) && mira(P, famiglie(slot, x))).map(x => [x, raro(P, T[x].r)]); if (v.length) { out[j].id = pesato(P.Rb, v); break; } }
  }
  if (n >= 3) return out; const suo = P.punta && out.find(o => mira(P, famiglie(o.k, o.id))), l = mescola(P.Rb, out); return suo ? mescola(P.Rb, [suo, ...l.filter(o => o !== suo).slice(0, n - 1)]) : l.slice(0, n);
}
export const cimeliDi = (P, va, boss) => mescola(P.Rb, Object.keys(CIMELI).filter(id => !P.cimeli.includes(id) && !CIMELI[id].di && !!CIMELI[id].boss === !!boss && (boss || (CIMELI[id].r || 0) <= TETTO(P)) && va(id))).map(id => [{ k: 'cimelio', id }, raro(P, CIMELI[id].r) * (mira(P, famiglie('cimelio', id)) ? 1.8 : 1) * (DANNO[id]?.[puntaSu(P)] ? REGOLE.car.suoi : 1) * spinta(P, id) * (delRuolo(P, id) ? REGOLE.ascesa.peso : 1)]);
export function offriCimeli(P, n, boss) {
  let v = cimeliDi(P, () => 1, boss); if (!v.length) v = cimeliDi(P, () => 1);
  const o = [], prendi = l => { const x = pesato(P.Rb, l); o.push(x); v.splice(v.findIndex(q => q[0] === x), 1); }; const piu = !P.punta && n > 1 && !boss ? laSua(P) : null, suoi = P.punta || piu ? v.filter(([x]) => { const l = famiglie('cimelio', x.id); return P.punta ? mira(P, l) : l.includes(piu); }) : []; if (suoi.length) prendi(suoi); // uno che serve alla mutazione che insegui c'è sempre
  while (o.length < n && v.length) prendi(v); if (suoi.length) o.push(o.shift());
  while (o.length < n) o.push({ k: 'oro', n: 40 });
  return o;
}
export function offriModifiche(P, n) {
  const lib = modiDi(P.arma).filter(m => !P.arma.mod.includes(m));
  const o = mescola(P.Rb, lib).slice(0, n - 1).map(id => ({ k: 'modarma', id }));
  o.push({ k: 'affila' });
  return o;
}
// premio: {t, sp}. Restituisce {t, sp, titolo, opz}
export function preparaPremio(P, premio, extra = 0) {
  const n = quanti(P), p = { t: premio.t, sp: premio.sp, extra };
  if (p.t === 'sali') { p.liv = premio.liv; p.v = premio.v; if (tocca(P, p.liv)) { p.t = 'ascesa'; p.opz = ruoliDi(P.chi).map(id => ({ k: 'ruolo', id })); } else p.opz = offriLivello(P, n, p.liv); }
  else if (p.t === 'spirito') p.opz = offriDoni(P, p.sp, n, extra);
  else if (p.t === 'equip') p.opz = offriEquip(P, n);
  else if (p.t === 'cimelio') p.opz = offriCimeli(P, n);
  else if (p.t === 'boss') p.opz = offriCimeli(P, n, true);
  else if (p.t === 'modifica') p.opz = offriModifiche(P, n);
  else if (p.t === 'costume') { p.opz = mescola(P.Rb, Object.keys(CIMELI).filter(c => CIMELI[c].di === P.chi && !P.cimeli.includes(c) && (!P.ruolo || delRuolo(P, c)))).slice(0, n).map(id => ({ k: 'cimelio', id })); while (p.opz.length < 2) p.opz.push({ k: 'oro', n: 40 }); }
  else if (p.t === 'eredita') {
    const c = P.caduto || {}; const a = c.arma ? { k: 'arma', id: c.arma.id, lv: Math.max(c.arma.lv || 0, zona(P)), mod: c.arma.mod.slice(), ...(c.arma.tec ? { tec: 1 } : {}), eredita: c.nome } : armaNuova(P);
    const lib = modiDi(a).filter(m => !a.mod.includes(m)); if (lib.length) a.mod.push(uno(P.Rb, lib));
    p.opz = [a, ...offriCimeli(P, Math.max(1, n - 1))];
  } else { p.opz = offriLivelli(P, n); if (p.opz.length < n) p.opz.push({ k: 'oro', n: 30 }); }
  return p;
}
export function applica(P, o) {
  if (o.k === 'ruolo') P.ruolo = o.id;
  else if (o.k === 'dono') { if (o.sost) P.doni = P.doni.filter(d => d.id !== o.sost); P.doni.push({ id: o.id, r: o.r, l: 0 }); }
  else if (o.k === 'livello') { const d = P.doni.find(x => x.id === o.id); if (d) d.l = (d.l || 0) + 1; }
  else if (o.k === 'arma' && o.zaino) nelloZaino(P, o);
  else if (o.k === 'arma') { if (acceso(P) && !o.butta) nelloZaino(P, P.arma); P.arma = { id: o.id, lv: o.lv, mod: o.mod.slice(), ...(o.tec ? { tec: 1 } : {}) }; if (o.eredita) P.fatti?.push(['primo', 1, 1]); }
  else if (o.k === 'mano') P.mano = { id: o.id, lv: o.lv };
  else if (o.k === 'incanto') P.incanto = { id: o.id, lv: o.lv };
  else if (o.k === 'cimelio') { if (CIMELI[o.id].costume) { P.cimeli = P.cimeli.filter(c => !CIMELI[c].costume); P.costumi = (P.costumi || 0) + 1; } P.cimeli.push(o.id); CIMELI[o.id].preso?.(P); if (o.id === 'talpa') P.mappa.visto.fill(1); }
  else if (o.k === 'modarma') P.arma.mod.push(o.id);
  else if (o.k === 'affila') P.arma.lv = (P.arma.lv || 0) + 1;
  else if (o.k === 'oro') P.oro += o.n;
  else if (o.k === 'cura') P.hp = Math.min(P.hpMax, P.hp + Math.ceil(P.hpMax * o.n));
  else if (o.k === 'sorso') P.fiasca.n = Math.min(P.fiasca.max, P.fiasca.n + 1);
  const fam = ['dono', 'livello', 'cimelio', 'mano', 'incanto'].includes(o.k) ? famiglie(o.k, o.id).filter(f => FORME[f] && !FORME[f].di) : []; if (fam.length) P.ultimaFam = fam; // su cosa stai insistendo
  trasforma(P); aggancia(P);
}
export const riaggancia = P => aggancia(P);
export const VAL_SALTO = 12; // monete se rinunci a un premio
export function bevi(P, b) {
  if (P.fiasca.n <= 0 || P.hp >= P.hpMax || b?.contra('tappo')) return 0;
  P.fiasca.n--; const n = Math.ceil(P.hpMax * durezza(P).sorso), brocca = P.cimeli.includes('gr_brocca'); rompi(P, 'bere');
  if (b) { if (brocca) b.dai(12); return b.cura(n); }
  const v = Math.min(n, P.hpMax - P.hp); P.hp += v; return v;
}

// ---------- il contrabbandiere ----------
export function apriBottega(P) {
  if (P.bottega) return P.bottega; const z = zona(P), R = REGOLE.roba, m = R.prezzo + R.prezzoGiro * z, caro = n => Math.round(n * m), l = [];
  const d = offriDoni(P, quale(P, P.Rb), 1, 1)[0]; l.push({ o: d, c: caro([48, 62, 85, 110][d.r || 0] || 50) });
  for (const o of offriCimeli(P, R.bancone)) l.push({ o, c: caro(58) });
  l.push({ o: uno(P.Rb, offriEquip(P, 3)), c: caro(42 + z * 8) });
  l.push({ o: { k: 'cura', n: 0.35 }, c: 26 + z * 6 }); if (P.fiasca.n < P.fiasca.max) l.push({ o: { k: 'sorso' }, c: 22 + z * 6 });
  return (P.bottega = l);
}
// Un forziere: sempre monete. A volte un cimelio, se no un po' di EXP. Quello nascosto il cimelio ce l'ha sempre
export function apriForziere(P, segreto) {
  const R = REGOLE.roba, n = monete(P, 10 + zona(P) * 4 + (segreto ? 15 : 0)); P.aperti = (P.aperti || 0) + 1; if (segreto || P.aperti === 1 || caso(P.Rb) < (forzierePieno(P) ?? R.forziere)) return { n, opz: offriCimeli(P, P.cimeli.includes('chiavi') ? 3 : 2) };
  return { n, ...aggiungiExp(P, R.expForziere + Math.round(REGOLE.exp.piano * (P.piano - 1))) };
}
export const prezzo = (P, v) => Math.round(v.c * sconto(P) * (P.cimeli.includes('bilancia') ? 0.7 : 1) * (1 + REGOLE.patti.ladro * (P.ladro || 0)));

// ---------- fine ----------
export function chiudiPartita(M, P, vinta) {
  const piani = vinta ? P.piano : P.piano - 1, ce = vinta || !!P.giaVinta; // battuto il boss del nono piano la vittoria è tua, anche se poi vai avanti e cadi
  const T = REGOLE.tappi, D = durezza(P), S = squadra(P), k = n => Math.round(n * D.tappi * (S.length > 1 ? REGOLE.due.tappi : 1)), g = { quanti: piani, piani: k(piani * T.piano), extra: k(P.tappi), vittoria: ce ? k(T.vittoria + (vinta && P.piano >= PIANI ? T.finale : 0)) : 0, diff: P.diff ?? 1 };
  g.tot = g.piani + g.extra + g.vittoria; chiudiAppunti(M, P);
  M.tappi += g.tot; M.garzoni++; g.nuovi = avanza(M, 'primo', 0, M.garzoni); M.uccisi += P.stat.uccisi; M.record = Math.max(M.record, P.piano);
  const nuovi = [];
  for (const s in APRE_SPIRITI) if (!M.spiriti.includes(s) && (ce || P.piano >= APRE_SPIRITI[s])) { M.spiriti.push(s); nuovi.push(s); }
  if (ce) { M.vittorie++; const v = ((M.vinte ||= {})[g.diff] ||= {}); g.prima = S.some(p => !v[p.chi]); for (const p of S) v[p.chi] = (v[p.chi] || 0) + 1; M.caduto = null; if (S.length > 1) { const c = S.map(p => p.chi).sort().join('+'); (M.coppie ||= {})[c] = (M.coppie[c] || 0) + 1; } } // con chi hai vinto, a ogni difficoltà
  if (!vinta && S.length < 2 && !PERSONAGGI[P.chi]?.arma) M.caduto = { nome: P.nome, piano: P.piano, arma: { ...P.arma, mod: P.arma.mod.slice() } };
  g.spiriti = nuovi;
  const xp = quantaXp(P, piani, ce); g.maestria = S.map(p => daiXp(M, p.chi, xp)); // l'esperienza dei personaggi, uguale per tutti e due se erano in due
  for (const p of S) if (p.ruolo) { const q = ((M.ruoli ||= {})[p.ruolo] ||= { n: 0, v: 0 }); q.n++; if (ce) q.v++; } // con quali ruoli è sceso, e con quali ha vinto
  return g;
}
// Lo scaffale di un personaggio: prezzo del prossimo livello (null se è già al massimo) e acquisto
export const prezzoScaffale = (M, chi, id) => REGOLE.prezzi.scaffale[M.scaffali?.[chi]?.[id] || 0] ?? null;
export function compraScaffale(M, chi, id) { const c = prezzoScaffale(M, chi, id); if (c == null || M.tappi < c) return false; M.tappi -= c; const s = ((M.scaffali ||= {})[chi] ||= {}); s[id] = (s[id] || 0) + 1; return true; }
