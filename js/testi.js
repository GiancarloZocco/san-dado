// Parole del gioco: spiegazioni, colori dei termini, battute, schede degli oggetti.
import { RUOLI } from './ruoli.js';
import { ATL } from './atlante.js';
import { ARMI, MANI, INCANTI, tecnicaDi } from './armi.js';
import { DONI, SPIRITI, SLOT, RARITA } from './spiriti.js';
import { CIMELI, spiega as diCimelio } from './cimeli.js';
import { Scontro, aggancia, valore } from './motore.js';
import { PERSONAGGI } from './personaggi.js';
import { FORME, servono, famiglie, conteggio, chiusa, famDi, CHIAVI } from './forme.js';
import { GLOSSARIO_C } from './campanile.js';
import { GLOSSARIO_I } from './inferno.js';
import { GLOSSARIO_P } from './paradiso.js';
import { GLOSSARIO_R } from './riapertura.js';
import { GLOSSARIO_K } from './coppia_testi.js';
import { GLOSSARIO_S } from './sarta_testi.js';
import { GLOSSARIO_L } from './lampionaio_testi.js';
import { GLOSSARIO_M } from './meteo.js';
import { GLOSSARIO_Q } from './custode_testi.js';
import { vale, valeC, piuC, testoPoi, pieno } from './insieme.js';
import { REGOLE } from './regole.js';

import { righeCar } from './car_vista.js';
import { acceso, DANNO, carArma } from './car.js';
import { DOTI } from './doti.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ico = (n, s = 32) => { const i = ATL.icone[n] ?? 0; return `<i class="ico" style="--c:${i % 10};--r:${i / 10 | 0};--s:${s}px"></i>`; };
export const gli = (n, k = 2) => `<i class="gli" style="--i:${ATL.glifi[n] ?? 0};--k:${k}"></i>`;

// I cinque tipi di potere: ognuno ha un colore e un disegno, uguali ovunque (premi, bottega, zaino, tasti dello scontro).
export const TIPI = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto', sempre: 'Sempre attivo', arma: 'Arma', roba: '' };
export const tip = (n, k = 2) => `<i class="tip" style="--i:${ATL.tipi[n] ?? 0};--k:${k}"></i>`;
export function tessera(tipo, P, og) { // il quadrato colorato: l'oggetto che hai in mano, oppure il disegno del tipo
  const o = og || (tipo === 'mano' ? P?.mano?.id : tipo === 'incanto' ? P?.incanto?.id : null); return `<span class="tess">${o ? ico(o, 40) : tip(tipo, 2.5)}</span>`;
}
export const mossaDi = (P, tipo) => { const d = tipo === 'colpo' ? ARMI[P?.arma?.id]?.colpo : tipo === 'tecnica' ? P?.arma && tecnicaDi(P.arma) : tipo === 'mano' ? MANI[P?.mano?.id]?.usa1 : tipo === 'incanto' ? INCANTI[P?.incanto?.id]?.usa1 : null; return d ? d.n : ''; };

export const GLOSSARIO = {
  brucia: ['Brucia', 'A fine turno fa quel danno, poi si dimezza.'],
  muffa: ['Muffa', 'A fine turno fa quel danno e non cala mai. Se il nemico muore, passa a un altro a caso. Su di te cala di 1 a turno.'],
  gelo: ['Gelo', 'Ogni 2 punti, il nemico fa 1 danno in meno. A 5 punti si Congela e salta il turno (ai boss ne servono di più).'],
  crepa: ['Crepa', 'Chi ce l\'ha subisce quel danno in più a ogni colpo. Su di te cala di 1 a turno.'],
  debole: ['Debole', 'Fa il 25-30% di danni in meno. Cala di 1 a turno.'],
  forza: ['Forza', 'Fa quel danno in più a ogni colpo.'],
  schiva: ['Schiva', 'Il prossimo colpo va a vuoto. Usa un colpo leggero per toglierla.'],
  debito: ['Debito', 'Cresce ogni turno. Quando riscuoti, diventa danno.'],
  spine: ['Spine', 'Chi lo attacca si fa male.'],
  appiccico: ['Appiccicoso', 'Al prossimo turno hai quel Fiato in meno.'],
  buio: ['Buio', 'Non vedi le intenzioni dei nemici.'],
  congelato: ['Congelato', 'Salta la prossima azione.'],
  stordito: ['Stordito', 'Salta la prossima azione.'],
  topi: ['Topi', 'A fine turno ogni topo morde un nemico a caso. Se perdi vita, uno scappa.'],
  guardia: ['Guardia', 'Ferma i danni al posto della vita. All\'inizio del tuo turno si azzera.'],
  fiato: ['Fiato', 'Lo spendi per le mosse. Torna pieno a ogni turno.'],
  contrattacco: ['Contrattacco', 'Chi ti attacca in questo turno prende quel danno.'],
  specchio: ['Riflesso', 'Il prossimo colpo torna indietro.'],
  canna: ['In canna', 'Tappi pronti da sparare.'],
  bolle: ['Bollicine', 'Ogni colpo ne aggiunge una. Più ce ne sono, più forte stappa.'],
  tesa: ['Tesa', 'La prima mossa che la colpisce la fa scattare addosso a te.'],
  vite: ['Giri di vite', 'Al quinto giro il Torchio pressa.'],
  giri: ['Giri', 'I colpi che dà a ogni turno. Crescono di uno alla volta.'],
  pezzi: ['Pezzi', 'Quanti pezzi del servizio sono ancora interi. Metà di loro ti colpisce a ogni turno.'],
  petali: ['Petali', 'Ogni petalo chiuso gli toglie danni. Un colpo diretto ne apre uno.'],
  vapore: ['Pressione', 'A 2 sta per sfiatare. Se la colpisci in quel momento, si sfoga subito e ti fa poco.'],
  aria: ['Aria', 'A 4 scoppia addosso a te. Se lo buchi prima, scoppia addosso ai suoi compagni.'],
  record: ['Record', 'Il colpo più forte che ha preso. Se lo batti con un colpo solo, salta il turno.'],
  sonno: ['Sonno', 'Ogni tuo colpo ne toglie uno. A zero si sveglia, di pessimo umore.'],
  carico: ['Carico', 'Più sassi porta, più fa male. Ogni colpo ne fa cadere uno.'],
  gemma: ['Cristalli', 'Finché ne ha, prende metà danni. Ogni tipo di mossa rompe il suo.'],
  fossa: ['Fossa', 'A 4 ti ci butta dentro, e perdi metà della vita che hai. La Tecnica gli fa cadere la pala.'],
  legge: ['Leggi rispettate', 'A 3 il Giudice perde la testa: Debole e tanta Crepa. Se ne infrangi una si ricomincia.'],
  ore: ['Conto alla rovescia', 'Cala di uno a ogni turno. Quando finisce, succede.'],
  miccia: ['Miccia', 'Quando arriva a zero, parte il botto. Cala di uno a ogni turno, e ogni volta che gli fai abbastanza danni.'],
};
Object.assign(GLOSSARIO, GLOSSARIO_C, GLOSSARIO_I); // il Campanile e l'Inferno
Object.assign(GLOSSARIO, GLOSSARIO_P); // il Paradiso
Object.assign(GLOSSARIO, GLOSSARIO_K, GLOSSARIO_S);
Object.assign(GLOSSARIO, GLOSSARIO_L, GLOSSARIO_M);
Object.assign(GLOSSARIO, GLOSSARIO_Q);
Object.assign(GLOSSARIO, GLOSSARIO_R); // la Riapertura
export const INTENTI = { att: ['att', 'Attacca'], buca: ['sangue', 'Attacca, e la Guardia non lo ferma'], forte: ['forte', 'Tira la mossa forte'], dif: ['dif', 'Si difende'], pot: ['pot', 'Si rinforza'], mal: ['mal', 'Ti dà un malanno'], evo: ['evo', 'Chiama aiuto'], car: ['car', 'Prepara un colpo grosso'], cur: ['cur', 'Si cura'], sot: ['sot', 'Si nasconde'], dono: ['fortuna', 'Ti fa un regalo'] };
// Le parole che contano: colore, simbolo e numero restano attaccati, così si leggono in un'occhiata.
const REG = [
  [/\b(Brucia|Muffa|Gelo|Crepa|Debole|Forza|Bagnat[oi]|Folata)( \d+)?\b/g, (m, w, n) => chip(w.toLowerCase().replace('bagnati', 'bagnato'), w + (n || ''), w.toLowerCase().replace('bagnati', 'bagnato'))],
  [/\b(Bruciano|Congel\w+)\b/g, (m, w) => chip(w[0] === 'B' ? 'brucia' : 'gelo', w)],
  [/([+]?\d+ )?\b(Guardia|Fiato)\b/g, (m, n, w) => chip(w.toLowerCase(), (n || '') + w, w.toLowerCase())],
  [/\b(\d+ )?(fulmin[ei])\b/g, (m, n, w) => chip('lampo', (n || '') + w, 'lampo')],
  [/\b(si ripetono|si ripete)\b/gi, (m, w) => chip('eco', w, 'eco')],
  [/\b(\d+ )?(punt[oi] vita)\b/g, (m, n, w) => chip('sangue', (n || '') + w)], [/([+]\d+ )?\b(vita massima)\b/g, (m, n, w) => chip('sangue', (n || '') + w, 'cuore')], [/\b(cur[ai]) (di \d+)\b/g, (m, v, n) => `${v} ${chip('sangue', n)}`],
  [/\b(\d+ )?(monet[ea])\b/g, (m, n, w) => chip('oro', (n || '') + w)], [/\b(danni doppi)\b/g, (m, w) => chip('oro', w)],
  [/([+]?\d+%? )(dann[oi])\b/g, (m, n, w) => chip('danni', n + w)],
  [/\b(Tragedia|Commedia)\b/g, (m, w) => chip(w.toLowerCase(), w, w.toLowerCase())],
  [/\b(Colpo|Tecnica|Mancina|Incanto)\b(?! di scena)/g, (m, w) => chip({ Colpo: 'colpo', Tecnica: 'tecnica', Mancina: 'mano', Incanto: 'incanto' }[w], w)],
];
const chip = (k, t, g) => `<i class="k k-${k}">${g && ATL.glifi[g] != null ? gli(g, 1.45) : ''}${t}</i>`;
export function colora(s) { let h = esc(s); for (const [r, f] of REG) h = h.replace(r, f); return h.replace(/In cambio (.*)$/, '<span class="male">In cambio $1</span>'); }

// uno scontro finto, per leggere i numeri giusti fuori dal combattimento
export function finto(P, over = {}) {
  const P2 = { ...P.uno, ...P, ...over }; aggancia(P2);
  const b = new Scontro(P2); b.f = { colpi: 0, azioni: 0, su: {}, dadi: [] }; b.g = { azioni: 0, colpi: 0, topi: 0, eco: [], canna: 4, carica: 0, mano: 0 };
  return b;
}
const costo = (b, a) => { const d = b.def(a), c = typeof d.c === 'function' ? d.c(b) : d.c; return c ? `${c} Fiato` : 'gratis'; };
export const riga = (tipo, d, b, a) => `<span class="mv t-${tipo}">${tip(tipo, 1.25)}<span><b>${esc(d.n)}</b> <small>${costo(b, a)}${d.uno ? ', un nemico' : ''}</small><br>${colora(d.t(b))}</span></span>`;
export function schedaArma(P, a, breve) {
  const d = ARMI[a.id], b = finto(P, { arma: a });
  return `${breve ? '' : `<p class="stile">${esc(d.stile)}</p>`}${riga('colpo', d.colpo, b, 'colpo')}${breve === 'colpo' ? '' : riga('tecnica', tecnicaDi(a), b, 'tecnica')}` + (breve ? '' : righeCar(P, a)) + a.mod.map(m => `<p class="modi"><b>${esc(d.mod[m].n)}</b> ${colora(d.mod[m].t)}</p>`).join('');
}
// Le quattro righe di un personaggio con mosse tutte sue
export function schedaChi(C) {
  const b = finto({ chi: C.id, arma: { id: C.arma, lv: 0, mod: [] }, mano: { id: C.mano, lv: 0 }, incanto: null, doni: [], cimeli: [], hp: 60, hpMax: 60, oro: 0, R: { s: 1 }, stat: {} }), A = ARMI[C.arma];
  return `${riga('colpo', A.colpo, b, 'colpo')}${riga('tecnica', A.tecnica, b, 'tecnica')}${riga('mano', MANI[C.mano].usa1, b, 'mano')}<span class="mv t-sempre">${tip('sempre', 1.25)}<span><b>${esc(C.sempre.n)}</b> <small>sempre</small><br>${colora(C.sempre.t(b))}</span></span>`;
}
const LIVELLO = l => l ? ` +${l}` : '';
const ramo = d => (d.duo || [d.sp]).map(s => `<i class="k" style="color:${SPIRITI[s].col}">${gli(SPIRITI[s].cosa[0], 1.45)}${SPIRITI[s].ramo}</i>`).join(' ');
// Tutto quello che serve a disegnare la carta di un oggetto o di un dono.
export function scheda(P, o) { const s = scheda0(P, o); if (['dono', 'livello', 'arma', 'mano', 'incanto', 'cimelio'].includes(o.k)) s.fam = chipFam(P, o.k, o.id, o.sost); if (o.ruolo) s.tua = `Da ${RUOLI[o.ruolo].n}`; else if (o.classe) s.tua = TUA[o.classe]; return s; }
const TUA = { arma: 'Arma della tua classe', affila: 'La tua arma, più forte', modifica: 'Per la tua arma', mancina: 'Mancina della tua classe', suo: 'Solo tuo', sinergia: 'In sinergia con te' }; // perché quella scelta è della tua classe
const perde = (P, o) => { const mie = famiglie('dono', o.id), f = famiglie('dono', o.sost).filter(x => !mie.includes(x) && !P.forme.includes(x)); return f.length ? `: un pezzo di ${esc(FORME[f[0]].n)} in meno` : ''; }; // quanto costa alla mutazione che stai costruendo
const COSA_E = { colpo: 'Potenzia il Colpo', tecnica: 'Potenzia la Tecnica', mano: 'Potenzia la Mancina', incanto: 'Potenzia l\'Incanto', sempre: 'Potere' }; // la prima riga di una scelta dice che cosa stai prendendo
const lasci = (n, t, r) => `${r > 2 ? `<b class="perdi">${gli('stella', 1.2)} Lasci una leggendaria</b> ` : ''}Al posto di ${esc(n)}${t ? `: ${colora(t)}` : ''}`;
// Perché una mossa è spenta: per arma o Mancina, prima e seconda Tecnica
const SERVE = { sipario: 'Prima un Colpo', radice: 'Il programma è vuoto', lame: 'Il vestito è vuoto', caratello: 'Il caratello è vuoto', tavolino: 'Prima un Colpo', pezzoluna: 'La marea è bassa', barattolo: 'Il barattolo è vuoto', batacchio: 'Prima bussa', eclissi: ['Servono 2 morsi d\'ombra', 'Serve un morso d\'ombra'], effemeridi: ['Prima scrivi una stella'], segnata: ['Nessuna carta in giro'], ultima: ['', 'Nessuna carta in giro'], catenaccio: ['', 'Nessuna mossa chiusa'], candelabro: ['È già tutto acceso'], porcellana: ['Servono 3 applausi', 'Servono 2 applausi'], balestra: ['La canna è piena'], borsello: 'Servono 5 monete', cavatappi: ['Serve Crepa su di lui', 'Serve Crepa su di lui'], dadi: ['Prima tira i dadi'], lancetta: ['', 'Prima un po\' di sangue'], nocche: ['Prima un Colpo', 'Prima un Colpo'], registro: ['Nessuno ti deve niente', 'Nessuno ti deve niente'], scopa: ['Non c\'è sporco', 'Non c\'è sporco'], scudone: ['Ti serve Guardia', 'Ti serve Guardia'], pertica: ['Nessuno alla luce'], fissativo: 'Serve la creatura', ignoto: ['Serve la creatura', 'Serve la creatura'], pentola: ['Il becher è vuoto', 'Servono 2 reagenti'], annulla: 'Niente da annullare' };
const TUTTE = { sarta: 'Il vestito è vuoto', tempera: 'Prima dipingi', zolfo: 'Il becher è vuoto' };
export function percheNo(b, a) {
  const P = b.P, id = a === 'mano' ? P.mano?.id : a === 'tecnica' ? P.arma?.id : null, x = SERVE[id], t = Array.isArray(x) ? x[P.arma.tec ? 1 : 0] : x;
  if (a === 'mano' && ['fiasco', 'pesciolino'].includes(id) && !(b.g.mano > 1)) return 'Sei già al massimo'; if (a === 'mano' && b.g.mano > 1) return 'Finita, per ora';
  return t || (a === 'tecnica' || id === 'colino' || id === 'scorta' ? TUTTE[P.chi] : '') || 'Adesso non serve';
}
// Un potere da solo vale poco: quattro tappe, con una, quattro, sette e dieci cose della sua famiglia. Accese quelle già raggiunte
const TAPPE = [1, 4, REGOLE.insieme.piena, REGOLE.insieme.cresce.length], quanteCon = (P, o) => (conteggio(P)[DONI[o.id].sp] || 0) + (P.doni.some(d => d.id === o.id) ? 0 : 1) - (o.sost && DONI[o.sost].sp === DONI[o.id].sp ? 1 : 0);
export const adesso = (P, id, r = 0, l = 0) => { const v = valore({ id, r, l }); return P?.doni && DONI[id].sp ? vale(DONI[id], v, quanteCon(P, { id })) : v; }; // quanto vale, o varrebbe, addosso a lui
function gradini(f, vale, t, n, nuova) { // n: quante ne avresti prendendolo. 0 quando non c'è nessuno, come nel taccuino
  const l = TAPPE.map(k => [k, vale(k)]); if (!f || l.every(x => x[1] === l[0][1])) return ''; const F = FORME[f], u = t(987).includes('987%') ? '%' : '';
  return `<span class="gradini" style="--f:${F.col}" aria-label="Con ${l.map(([k, x]) => `${k} cose di ${F.fam}: ${x}${u}`).join(', con ')}"><i>${gli(F.g, 1.45)}${n ? `${nuova ? 'Ne avresti' : 'Ne hai'} ${n}` : F.fam}</i>${l.map(([k, x]) => `<b class="${n >= k ? 'si' : ''}">${x}${u}<small>con ${k}</small></b>`).join('')}</span>`;
}
export const quantaPara = (m, b) => m?.g && b ? Math.round(m.g * (b.scala || 1)) : 0; // la Guardia che un nemico sta per prendere
export const lezione = (f, P) => { const t = testoPoi(f, P); return t ? `<p class="impara${pieno(P, f) ? ' si' : ''}"><b>${pieno(P, f) ? 'Ha imparato:' : `Con ${REGOLE.insieme.piena} cose di ${FORME[f].fam}:`}</b> ${colora(t)}</p>` : ''; }; // la seconda cosa che impara una mutazione
function scheda0(P, o) { // {tipo, og, eti, su, nome, rar, testo, nota}: rar è la rarità, da 0 a 3; se manca, la cosa non ne ha una
  if (o.k === 'dono') {
    const d = DONI[o.id], v0 = valore({ id: o.id, r: o.r, l: o.l || 0 }), n = P?.doni && d.sp ? quanteCon(P, o) : 0, v = n ? vale(d, v0, n) : v0, tipo = d.slot || 'sempre';
    return { tipo, eti: COSA_E[tipo], su: d.slot ? mossaDi(P, d.slot) : 'sempre attivo', nome: d.n, rar: o.r || 0, testo: `<p>${colora(d.t(v))}</p>`, ramo: ramo(d), duo: !!d.duo, coda: gradini(d.sp, k => vale(d, v0, k), d.t, n, n && !P.doni.some(x => x.id === o.id)), nota: o.sost ? `Prende il posto di ${esc(DONI[o.sost].n)}${perde(P, o)}` : '' };
  }
  if (o.k === 'livello') { const q = P.doni.find(x => x.id === o.id), d = DONI[o.id], a = valore(q, P), b = valore({ ...q, l: (q.l || 0) + 1 }, P), tipo = d.slot || 'sempre'; return { tipo, eti: 'Migliora quello che hai', su: d.slot ? `${TIPI[tipo]}, ${mossaDi(P, d.slot)}` : 'sempre attivo', nome: `${d.n} +${(q.l || 0) + 1}`, rar: q.r || 0, ramo: ramo(d), testo: `<p>${colora(d.t(b))}</p>`, nota: `Passa da ${a} a ${b}` }; }
  if (o.k === 'arma') return { tipo: 'arma', og: o.id, eti: o.eredita ? `Arma di ${esc(o.eredita)}` : 'Cambi arma', su: '', nome: ARMI[o.id].n + LIVELLO(o.lv), rar: ARMI[o.id].r || 0, testo: schedaArma(P, o), nota: lasci(ARMI[P.arma.id].n, `${ARMI[P.arma.id].colpo.n} e ${tecnicaDi(P.arma).n}`, ARMI[P.arma.id].r) };
  if (o.k === 'mano') { const b = finto(P, { mano: { id: o.id, lv: o.lv } }), d = MANI[o.id]; return { tipo: 'mano', og: o.id, eti: 'Cambi Mancina', su: costo(b, 'mano'), nome: d.n + LIVELLO(o.lv), rar: d.r || 0, testo: `<p>${colora(d.usa1.t(b))}</p>`, nota: lasci(MANI[P.mano.id].n, MANI[P.mano.id].usa1.t(finto(P)), MANI[P.mano.id].r) }; }
  if (o.k === 'incanto') { const b = finto(P, { incanto: { id: o.id, lv: o.lv } }), d = INCANTI[o.id]; return { tipo: 'incanto', og: o.id, eti: P.incanto ? 'Cambi Incanto' : 'Il tuo primo Incanto', su: `gratis, ogni ${d.ric} turni`, nome: d.n + LIVELLO(o.lv), rar: d.r || 0, testo: `<p>${colora(d.usa1.t(b))}</p>`, nota: P.incanto ? lasci(INCANTI[P.incanto.id].n, INCANTI[P.incanto.id].usa1.t(finto(P)), INCANTI[P.incanto.id].r) : '' }; }
  if (o.k === 'cimelio') { const d = CIMELI[o.id]; const v = d.costume && P?.cimeli?.find(c => c !== o.id && CIMELI[c].costume); return { tipo: 'sempre', og: o.id, eti: d.patto ? (d.patto === 'd' ? 'Cosa del diavolo' : 'Dono degli angeli') : d.di ? 'Oggetto solo tuo' : d.boss ? 'Oggetto del boss' : 'Oggetto', su: 'sempre attivo', nome: d.n, rar: d.r || 0, testo: `<p>${colora(diCimelio(o.id, P))}</p>${P && acceso(P) && DANNO[o.id] ? Object.entries(DANNO[o.id]).map(([k, n]) => `<p class="dacar${carArma(P) === k ? ' mia' : ''}" style="--d:${DOTI[k].col}">${gli('c_' + k, 1.5)}+${n} ${DOTI[k].n}${carArma(P) === k ? ', quella della tua arma' : ''}</p>`).join('') : ''}`, coda: d.v ? gradini(piuC(P?.doni ? P : null, o.id), k => valeC(d, null, k), d.t, P?.doni ? (conteggio(P)[piuC(P, o.id)] || 0) + (P.cimeli.includes(o.id) ? 0 : 1) : 0, !P?.cimeli?.includes(o.id)) : '', nota: v ? `Prende il posto di ${esc(CIMELI[v].n)}` : CHIAVI[o.id] && !(P && chiusa(P, famDi(CHIAVI[o.id]))) ? `Chiave: con ${P ? servono(P) : 4} cose di ${FORME[famDi(CHIAVI[o.id])].fam} diventi ${esc(FORME[CHIAVI[o.id]].n)}` : '' }; }
  if (o.k === 'modarma') { const m = ARMI[P.arma.id].mod[o.id]; return { tipo: 'arma', og: P.arma.id, eti: 'Modifica la tua arma', su: ARMI[P.arma.id].n, nome: m.n, testo: `<p>${colora(m.t)}</p>` }; }
  if (o.k === 'affila') return { tipo: 'arma', og: 'affila', eti: 'Potenzia la tua arma', su: `${ARMI[P.arma.id].n} +${(P.arma.lv || 0) + 1}`, nome: 'Affilata a dovere', testo: `<p>${colora('La tua arma fa il 25% di danni in più.')}</p>` };
  if (o.k === 'oro') return { tipo: 'roba', og: 'oro', nome: `${o.n} monete`, testo: '<p>Suonano bene.</p>' };
  if (o.k === 'cura') return { tipo: 'roba', og: 'vita', nome: 'Minestra calda', testo: `<p>${colora(`Recuperi ${Math.ceil(P.hpMax * o.n)} punti vita.`)}</p>` };
  return { tipo: 'roba', og: 'fiaschetta', nome: 'Rabbocco', testo: '<p>Un sorso in più nella fiaschetta.</p>' };
}
// A che punto si è con una famiglia: simbolo, nome e quattro caselle. "qui" segna quella che si riempirebbe adesso.
export function chipFam(P, k, id, sost) {
  const l = famiglie(k, id); if (!l.length) return ''; const c = P ? conteggio(P, ['arma', 'mano', 'incanto'].includes(k) ? k : null) : {}, nuovo = P && k !== 'livello' && !(k === 'dono' && P.doni.some(d => d.id === id)) && !(k === 'cimelio' && P.cimeli.includes(id));
  const Q = servono(P);
  return `<span class="fams">${l.map(f => { const F = FORME[f], N = F.di ? F.q : Q, q = Math.min(N, c[f] || 0), si = P?.forme && (P.forme.includes(f) || chiusa(P, f)), sua = sost && famiglie('dono', sost).includes(f); return `<span class="fam${si ? ' piena' : ''}" style="--f:${F.col}">${gli(F.g, 1.35)}${P && !si && k !== 'livello' ? `<i class="pip" aria-label="${F.fam}: ne hai ${q}${nuovo && !sua ? `, con questa ${Math.min(N, q + 1)}` : ''}. Ti trasformi con ${N}">${Array.from({ length: N }, (_, j) => j).map(j => `<b${j < q ? ' class="si"' : j === q && nuovo && !sua ? ' class="qui"' : ''}></b>`).join('')}</i>` : F.fam}</span>`; }).join('')}</span>`;
}
export function chipSua(P) { // la trasformazione personale: a che punto è
  const F = Object.values(FORME).find(f => f.di === P.chi); if (!F || P.forme.includes(F.id)) return ''; return `<span class="sua" style="--f:${F.col}">${gli(F.g, 1.35)}${esc(F.n)}: ${Math.min(F.q, F.quanto(P) + 1)} su ${F.q}</span>`;
}
export const stelle = r => `<span class="ste">${gli('stella', 1).repeat(r + 1)}</span>`;
// La carta: in alto la fascia della rarità, poi tipo e mossa, nome, effetto. "attr" la rende un bottone.
export function cartaPotere(P, s, { attr = '', coda = '', ramo: conRamo = false } = {}) {
  const T = attr ? 'button' : 'div', r = s.rar;
  return `<${T} class="potere t-${s.tipo} ${r == null ? 'liscia' : 'r' + r}" ${attr}>${s.tua ? `<span class="tua">${gli('stella', 1.2)}${s.tua}</span>` : ''}${r == null ? '' : `<span class="fas">${stelle(r)}${RARITA[r]}${s.fam || ''}</span>`}${tessera(s.tipo, P, s.og)}<span class="corpo">${s.eti ? `<span class="eti"><b>${s.eti}</b>${s.su ? `<i>${esc(s.su)}</i>` : ''}</span>` : ''}<strong>${esc(s.nome)}</strong>${conRamo && s.ramo ? `<span class="ramo">${s.ramo}</span>` : ''}${s.testo}${s.nota ? `<small class="nota">${s.nota}</small>` : ''}${s.coda || ''}${coda}</span></${T}>`;
}
export const PREMI = { spirito: ['Una bottiglia trema', 'caso'], equip: ['Roba nuova', 'parata'], cimelio: ['Un cimelio', 'moneta'], travaso: ['Travaso', 'travaso'], modifica: ["Metti mano all'arma", 'affila'], eredita: ['Quello che ti spettava', 'teschio'], costume: ['Roba tua', 'arlecchino'], boss: ['Il tesoro del boss', 'corona'], sali: ['Livello', 'moneta'] }; // "exp" non c'è: gli scontri normali non danno un premio da scegliere

export const GUIDA = [
  ['att', 'Sopra ogni nemico vedi cosa farà nel suo turno, con i danni già contati.'],
  ['mira', 'Se i nemici sono più di uno, tocca quello che vuoi colpire. La cornice gialla segna il bersaglio.'],
  ['fiato', 'Hai 3 punti di Fiato a turno: spendili per colpire, difenderti o usare la Tecnica.'],
  ['guardia', 'La Mancina si usa una volta per turno e di solito ti copre.'],
];
