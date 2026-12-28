// Gli scontri con uno scopo: non basta stenderli, c'è qualcosa da decidere. Regola di tutti e quattro: se ci riesci guadagni di più, se non ci riesci perdi solo quel di più.
// Lo stato sta in b.scopo (dati semplici: si salva con lo scontro e si copia per le prove). I numeri sono in regole.js, sotto «scopi».
import { REGOLE } from './regole.js';
import { NEMICI, GRUPPI, ELITE } from './nemici.js';
import { caso, uno, mescola } from './caso.js';
import { gli, ico } from './testi.js';

const Q = REGOLE.scopi;
export const SCOPI = {
  capo: { n: 'Il capobranco', ico: 'regina', d: 'Se cade lui, gli altri scappano e lasciano le monete.',
    t: ['Finché i suoi sono in piedi lo coprono: ognuno gli toglie un quinto dei danni. Brucia e Muffa invece passano.', 'Se stendi il capo per primo, chi resta scappa e lascia cadere le monete. Se stendi prima i suoi il capo resta scoperto, ma quelle monete le perdi.'] },
  assalto: { n: 'L\'assalto', ico: 'campanaccio', d: `Per ${Q.assalto.turni} turni ne arrivano altri. Più ne stendi, più guadagni.`,
    t: [`Sono deboli, ma ne arrivano di continuo. Dopo ${Q.assalto.turni} turni se ne vanno da soli, e hai vinto comunque.`, `Ogni nemico steso lascia monete. A ${Q.assalto.sorso} ti riempi un sorso di fiaschetta, a ${Q.assalto.premio} scegli un premio, a ${Q.assalto.tetto} li hai finiti tutti.`] },
  rito: { n: 'Il rito', ico: 'candelabro', d: '',
    t: [`Chi sta in mezzo non attacca: chiama qualcuno, e ci mette ${Q.rito.turni} turni. Se lo congeli o lo stordisci, quel turno non conta.`, 'Se lo stendi prima, le guardie restano di sasso e ti prendi le offerte: un cimelio a scelta. Se finisce, scappano tutti e arriva qualcuno di grosso, un po\' malconcio. Se batti lui, metti mano all\'arma.'] },
  ladri: { n: 'I ladri', ico: 'borsello', d: 'Ognuno ha un sacco. Stendilo prima che scappi, ed è tuo.',
    t: ['Sopra la testa leggi che cosa si porta via, e tra quanti turni scappa.', 'Se ne vanno da soli, quindi hai già vinto: scegli tu chi fermare. Chi congeli o stordisci mentre sta scappando perde il turno.'] },
};
export const SACCHI = { oro: ['Monete', 'oro'], sorso: ['Un sorso di fiaschetta', 'fiaschetta'], roba: ['Roba da scegliere', 'parata'] };
// Chi lo fa in ogni posto: [chi comanda], [chi lo segue], [chi assalta], [chi fa il rito], [chi ruba]
const CHI = [
  { capo: ['avventore', 'lumacone', 'botte'], suoi: ['ratto', 'nottola', 'candelotto'], sciame: ['ratto', 'nottola', 'candelotto'], prete: ['candelotto', 'avventore'], ladri: ['ratto', 'nottola', 'avventore'] },
  { capo: ['talpa', 'carrello'], suoi: ['spettro', 'stalattite', 'fungo'], sciame: ['spettro', 'stalattite', 'larva'], prete: ['spettro'], ladri: ['talpa', 'spettro', 'fungo'] },
  { capo: ['armatura', 'bara'], suoi: ['ossario', 'ombra'], sciame: ['ossario', 'ombra', 'occhi'], prete: ['monaco'], ladri: ['ombra', 'ossario', 'occhi'] },
  { capo: ['tornio', 'pignata'], suoi: ['salamandra', 'galletto', 'creta'], sciame: ['salamandra', 'creta', 'galletto'], prete: ['salamandra'], ladri: ['salamandra', 'galletto', 'smalto'] },
  { capo: ['grancassa', 'cavallo', 'autoscontro'], suoi: ['pesce', 'girandola', 'zucchero'], sciame: ['palloncino', 'pesce', 'girandola'], prete: ['girandola'], ladri: ['girandola', 'pesce', 'zucchero'] },
  { capo: ['dannato', 'esattore', 'forchettone'], suoi: ['diavoletto'], sciame: ['diavoletto'], prete: ['esattore'], ladri: ['diavoletto', 'forchettone', 'esattore'] },
  { capo: ['gradino', 'cucu', 'corda'], suoi: ['campanella', 'piccione'], sciame: ['piccione', 'campanella'], prete: ['cucu'], ladri: ['piccione', 'campanella', 'corda'] },
  { capo: ['pavone', 'arpa', 'impiegato'], suoi: ['puttino', 'trombetta'], sciame: ['puttino'], prete: ['arpa'], ladri: ['puttino', 'trombetta'] },
  { capo: ['rider', 'aspira', 'fusto'], suoi: ['senzafili', 'drone', 'diretta'], sciame: ['senzafili', 'drone'], prete: ['riunione'], ladri: ['rider', 'drone', 'senzafili'] },
];
const media = id => (NEMICI[id].hp[0] + NEMICI[id].hp[1]) / 2, medie = [];
const gruppoMedio = z => medie[z] ??= (() => { let t = 0, w = 0; for (const g of GRUPPI[z]) { t += g[1] * g[0].reduce((s, id) => s + media(id), 0); w += g[1]; } return t / w; })(); // quanta vita ha di solito un gruppo di questo posto: gli scopi si misurano su questa, così pesano uguale chiunque ci sia dentro
const tre = (R, l) => { const m = mescola(R, l); return [0, 1, 2].map(i => m[i % m.length]); };

// ---------- sulla mappa ----------
function prossimo(P, R) { // un sacchetto da quattro: escono tutti prima di ricominciare, e mai lo stesso due volte di fila
  if (!P.sacchetto?.length) { P.sacchetto = mescola(R, Object.keys(SCOPI)); if (P.sacchetto[0] === P.ultimoS) P.sacchetto.push(P.sacchetto.shift()); }
  return P.ultimoS = P.sacchetto.shift();
}
export function componi(id, R, z) {
  const C = CHI[z]; if (id === 'capo') { const [a, b] = tre(R, C.suoi); return { ids: [a, uno(R, C.capo), b], scopo: id, zs: z }; }
  if (id === 'rito') { const l = tre(R, C.suoi), p = uno(R, C.prete), g = l.filter(x => x !== p); return { ids: [g[0], p, g[1] || g[0]], scopo: id, zs: z, el: uno(R, ELITE[z].filter(e => e.length < 2))[0] }; }
  return { ids: tre(R, id === 'assalto' ? C.sciame : C.ladri), scopo: id, zs: z };
}
export function assegna(P, m, R, z, dentro) {
  if (P.due || P.piano < Q.daPiano) return; const l = mescola(R, m.guardie.filter(g => g.tipo === 'normale' && g.premio.t === 'exp')).sort((a, b) => (a.ramo || 0) - (b.ramo || 0)); // il primo sta sulla strada, così lo incontri di sicuro
  for (const g of l.slice(0, dentro === 2 ? Q.boss : 1 + (caso(R) < Q.secondo ? 1 : 0))) Object.assign(g, componi(prossimo(P, R), R, z));
}
export const figure = g => !g.scopo ? [] : g.el ? [g.el] : g.scopo === 'assalto' ? CHI[g.zs].sciame : []; // chi può arrivare dopo: i modelli si preparano prima
export const motto = g => g.scopo === 'rito' ? `Fermalo entro ${Q.rito.turni} turni. Se finisce, arriva: ${NEMICI[g.el].n}.` : SCOPI[g.scopo].d;

// ---------- lo scontro ----------
const vivi = b => b.foes.filter(e => e.hp > 0), M = b => Q[b.scopo.id];
const mette = (b, id, k, o = {}, muto) => b.aggiungi(id, muto, k * gruppoMedio(b.scopo.z) / media(id), o);
export function avvia(b, s, ids) { // al posto dei soliti nemici
  const S = b.scopo = { n: 0, oro: 0, sorsi: 0, premio: '', ...s }, q = M(b);
  if (S.id === 'capo') ids.forEach((id, i) => mette(b, id, i === 1 ? q.capo : q.suoi, i === 1 ? { m: { capo: 1, tec: '' }, nome: `Capo ${NEMICI[id].n}` } : { m: { suo: 1, mor: q.danni } }, true));
  else if (S.id === 'rito') ids.forEach((id, i) => { mette(b, id, i === 1 ? q.prete : q.guardie, { m: i === 1 ? { rito: q.turni, tec: '' } : { mor: q.danni } }, true); });
  else if (S.id === 'ladri') { const t = mescola(b.P.R, q.turni), c = mescola(b.P.R, Object.keys(SACCHI)); ids.forEach((id, i) => mette(b, id, q.vita, { m: { ladro: t[i], sacco: c[i], mor: q.danni, tec: '' } }, true)); }
  else { S.tot = 0; for (const id of ids) sciame(b, id, true); }
  if (S.id === 'capo' || S.id === 'rito') b.tg = 1;
}
const sciame = (b, id, muto) => { b.scopo.tot++; return mette(b, id, M(b).vita, { m: { mor: M(b).danni, tec: '' } }, muto); };
function arrivano(b) { // fino a tre in campo, finché ce n'è
  const S = b.scopo, q = M(b); let n = 0; while (vivi(b).length < 3 && S.tot < q.tetto) { sciame(b, uno(b.P.R, CHI[S.z].sciame)); n++; } return n;
}
// Il campo è vuoto: lo scontro è finito davvero? Nell'assalto no, se ne devono arrivare altri. Nelle copie per le prove sì: basta sapere che li hai stesi
export const continua = b => b.scopo.id === 'assalto' && !b.copiato && !b.scopo.via && b.turno <= M(b).turni && arrivano(b) > 0;
export const riparo = (b, e) => e.m.capo ? 1 - M(b).copre * vivi(b).filter(x => x.m.suo).length : 1; // quanto passa di un colpo al capo
export const intento = (b, e) => e.m.rito > 0 ? 'x_rito' : e.m.ladro === 1 ? 'x_fuga' : null; // chi ha già deciso che cosa fare
const paga = (b, n) => { b.scopo.oro += n; b.P.oro += n; return n; };
function scappa(b, e, n = 0) { e.hp = 0; e.morto = true; e.guardia = 0; b.evento({ t: 'scappa', i: b.foes.indexOf(e), n: n && paga(b, n), k: e.m.sacco }); }
const monete = (b, q) => q[0] + q[1] * Math.min(3, Math.floor((b.P.piano - 1) / 3));
export function cade(b, i, e) { // qualcuno è andato giù
  const S = b.scopo, q = M(b); if (b.fine) return;
  if (e.m.capo) { S.fatto = 1; S.fuga = 0; for (const x of vivi(b)) { S.fuga++; scappa(b, x, monete(b, q.oro)); } }
  else if (S.id === 'assalto') { S.n++; b.evento({ t: 'oro', n: paga(b, monete(b, q.oro)) }); if (S.n === q.sorso) { S.sorsi = 1; b.evento({ t: 'traguardo', k: 'sorso' }); } if (S.n === q.premio) { S.premio = q.da; b.evento({ t: 'traguardo', k: 'premio' }); } if (S.n === q.tetto) b.evento({ t: 'traguardo', k: 'tutti', n: paga(b, monete(b, q.tutti)) }); }
  else if (e.m.rito) { S.fatto = 1; S.premio = q.premio; b.evento({ t: 'ritorotto', i }); vivi(b).forEach(x => { const j = b.foes.indexOf(x); b.stato(j, 'stordito', 1); b.stato(j, 'debole', 2); }); }
  else if (e.m.chiamato) { S.fatto = 2; S.premio = q.grosso; }
  else if (e.m.ladro) { S.n++; const k = e.m.sacco; if (k === 'sorso') S.sorsi = 1; else if (k === 'roba') S.premio = q.premio; b.evento({ t: 'sacco', i, k, n: k === 'oro' ? paga(b, monete(b, q.oro)) : 0 }); }
}
export function ritirata(b) { // finito il tuo ultimo turno, chi assaltava se ne va senza più attaccare
  const S = b.scopo; if (S.id !== 'assalto' || b.turno < M(b).turni) return; S.via = 1; for (const e of vivi(b)) scappa(b, e); b.vince();
}
export function giro(b, dopo) { // hanno giocato tutti: chi ha fretta conta, chi assalta chiama rinforzi
  if (b.scopo.id === 'assalto' && dopo) { arrivano(b); return; } if (!dopo) for (const e of vivi(b)) if (e.m.ladro > 1) { e.m.ladro--; }
}
export const MOSSE_S = {
  x_rito: { n: 'Porta avanti il rito', t: 'evo', dice: 'Non attacca: conta. Se lo congeli o lo stordisci, quel turno non conta.', fx(b, e, i) {
    if (!(e.m.rito > 0)) return; e.m.rito--; b.evento({ t: 'rito', i, n: e.m.rito }); if (e.m.rito > 0) return;
    const S = b.scopo; e.m.rito = 0; b.evento({ t: 'fase', s: NEMICI[S.el].n, d: 'Il rito è finito. E lui è arrivato.', fx: 'rintocco' }); for (const x of vivi(b)) scappa(b, x); b.aggiungi(S.el, false, S.ke * Q.rito.malconcio, { m: { chiamato: 1, mor: S.me * Q.rito.danni } });
  } },
  x_fuga: { n: 'Se la squaglia', t: 'sot', dice: 'Se lo lasci fare se ne va, con quello che ha nel sacco.', fx(b, e) { scappa(b, e); b.vince(); } },
};
// ---------- dopo ----------
export function esito(P, g, b) { // cosa resta in mano: [frase, premio]. Le monete le hai già raccolte
  const S = b?.scopo; if (!S) return null; let sorso = 0; if (S.sorsi) { if (P.fiasca.n < P.fiasca.max) { P.fiasca.n++; sorso = 1; } else P.oro += 12; }
  const n = S.n, s = S.id === 'capo' ? S.fuga ? `Scappati in ${S.fuga === 1 ? 'uno' : 'due'}: ${S.oro} monete per terra` : 'Branco steso' : S.id === 'assalto' ? `${n} stesi, ${S.oro} monete` : S.id === 'rito' ? S.fatto === 1 ? 'Rito fermato' : 'Steso pure quello del rito' : n === 3 ? 'Ripresi tutti i sacchi' : n ? `${n} ${n === 1 ? 'sacco ripreso' : 'sacchi ripresi'} su 3` : 'Scappati tutti, sacchi compresi';
  return { s: s + (sorso ? ', +1 sorso' : S.sorsi ? ', fiaschetta già piena: +12 monete' : ''), premio: S.premio, duro: S.fatto === 2 && S.id === 'rito' };
}

// ---------- quello che si vede ----------
const tra = n => n === 1 ? ' adesso!' : `${gli('ore', 1.5)}${n}`;
export const cartellino = (b, e) => !b.scopo || !(e.hp > 0) ? '' : e.m.capo ? ico('regina', 20) + (riparo(b, e) < 1 ? ` −${Math.round((1 - riparo(b, e)) * 100)}%` : '') : e.m.rito > 0 ? ico('candelabro', 20) + tra(e.m.rito) : e.m.ladro ? ico(SACCHI[e.m.sacco][1], 20) + tra(e.m.ladro) : ''; // sopra la testa: che cos'è e quanto manca
export const racconta = (b, e) => !b.scopo ? '' : e.m.capo ? riparo(b, e) < 1 ? `I suoi lo coprono: prende il ${Math.round((1 - riparo(b, e)) * 100)}% di danni in meno. Se cade, scappano.` : 'È rimasto scoperto.' : e.m.suo ? 'Finché è in piedi copre il capo.' : e.m.rito > 0 ? `Chiama ${NEMICI[b.scopo.el].n}: ${e.m.rito === 1 ? 'arriva alla fine di questo turno' : `gli mancano ${e.m.rito} turni`}. Se lo congeli o lo stordisci, quel turno non conta.` : e.m.ladro ? `Nel sacco: ${SACCHI[e.m.sacco][0].toLowerCase()}. ${e.m.ladro === 1 ? 'Scappa alla fine di questo turno.' : `Scappa tra ${e.m.ladro} turni.`}` : ''; // tenendolo premuto
export const addosso = (b, e) => !b.scopo ? null : e.m.capo ? 'capo' : e.m.rito > 0 ? 'rito' : e.m.sacco || null; // il segno in 3D
export function targaDi(b) { // [scritta, classe, a voce]
  const S = b.scopo, q = M(b); if (S.id === 'assalto') { const t = Math.min(b.turno, q.turni), m = S.n < q.sorso ? q.sorso : S.n < q.premio ? q.premio : q.tetto; return [`${gli('conta', 1.7)}<em>${S.n}/${m}</em>${gli('ore', 1.7)}<em>${q.turni - t + 1}</em>`, S.n >= q.premio ? 'bene' : '', `${S.n} stesi, il prossimo premio è a ${m}. Ancora ${q.turni - t + 1} turni`]; }
  if (S.id === 'capo') { const n = b.foes.filter(e => e.hp > 0 && e.m.suo).length, su = b.foes.some(e => e.hp > 0 && e.m.capo); return [`${ico('regina', 20)}<em>${su && n ? `+${n * monete(b, q.oro)}` : su ? 'scoperto' : 'giù!'}</em>${su && n ? ico('oro', 18) : ''}`, su && n ? 'bene' : '', n ? `Se il capo cade adesso, i suoi lasciano ${n * monete(b, q.oro)} monete` : 'Il capo è rimasto solo']; }
  if (S.id === 'rito') { const e = b.foes.find(e => e.hp > 0 && e.m.rito > 0); return S.fatto === 1 ? [`${ico('candelabro', 20)}<em>fermato</em>`, 'bene', 'Rito fermato: le offerte sono tue'] : e ? [`${ico('candelabro', 20)}<em>${e.m.rito === 1 ? 'ultimo turno' : `${e.m.rito} turni`}</em>`, e.m.rito === 1 ? 'presto' : '', `Il rito finisce tra ${e.m.rito}`] : [`${ico('candelabro', 20)}<em>è arrivato</em>`, 'presto', 'Il rito è finito']; }
  return [`${ico('borsello', 20)}<em>${S.n} di 3</em>`, S.n ? 'bene' : '', `${S.n} sacchi ripresi su 3`];
}
export function spiega(b) { const S = SCOPI[b.scopo.id]; return `<div class="spazio"></div><div class="testa">${ico(S.ico, 64)}<div><h2>${S.n}</h2><p>${motto({ scopo: b.scopo.id, el: b.scopo.el })}</p></div></div>${S.t.map(x => `<p style="font-size:18px">${x}</p>`).join('')}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`; }
export function scopiVista(E, T) {
  const { vista, suono, numero, attendi, cen, vibra, hudNemici } = T, W = () => vista.W / 2, H = () => vista.H;
  Object.assign(E, {
    async scappa(e, v) { const f = v.foes[e.i]; if (!f || f.hp <= 0) return; const a = vista.attore(f), [x, y] = cen(e.i); f.hp = 0; if (vista.diLato) a.fuga = 0.001; else a.morte = 0; suono.fx('fuga'); numero(x, y, e.n ? `${ico('oro', 24)}+${e.n}` : f.m?.ladro ? 'Scappato!' : 'Scappa!', e.n ? '#fbc447' : '#dff5ea', e.n ? '' : 'picc'); if (e.n) suono.fx('oro'); hudNemici(); await attendi(e.n ? 240 : 170); },
    async sacco(e) { const [x, y] = cen(e.i); suono.fx('sacco'); vibra(25); numero(x, y, e.k === 'oro' ? `${ico('oro', 24)}+${e.n}` : `${ico(SACCHI[e.k][1], 28)} Ripreso!`, '#fbc447', ''); vista.spruzzo(x, y, 18, [90, 92, 54], { v: 0.1, r: 12, su: 0.04 }); await attendi(320); },
    async traguardo(e) { suono.fx('sacco'); vibra(30); numero(W(), H() * 0.34, e.k === 'sorso' ? `${ico('fiaschetta', 28)} +1 sorso` : e.k === 'premio' ? `${ico('regina', 28)} Premio tuo!` : `Tutti giù! ${ico('oro', 24)}+${e.n}`, '#fbc447', 'crit'); hudNemici(); await attendi(420); },
    async rito(e) { const [x, y] = cen(e.i); suono.fx('rito', e.n); numero(x, y, e.n ? `Ancora ${e.n}` : 'Finito!', '#dd9be0', 'picc'); if (!vista.quieto) vista.velo = { c: [120, 50, 160], f: 0.3 + (e.n ? 0 : 0.3), t: 0, d: 420 }; hudNemici(); await attendi(360); },
    async ritorotto(e) { const [x, y] = cen(e.i); suono.fx('ritorotto'); numero(W(), H() * 0.34, 'Rito fermato!', '#fbc447', 'crit'); vista.spruzzo(x, y, 26, [91, 41, 90], { v: 0.13, r: 12 }); hudNemici(); await attendi(420); },
  });
}
export const suoniO = ({ nota, fruscio, hz, ora }) => ({
  fuga: () => { for (let i = 0; i < 5; i++) fruscio({ f: 900 - 90 * i, q: 2.5, d: 0.04, v: 0.26 - 0.04 * i, t: ora() + i * 0.06 }); nota({ w: 'triangle', f: 420, f1: 880, d: 0.22, v: 0.1 }); },
  sacco: () => { [72, 76, 79, 84].forEach((m, i) => nota({ w: 'square', f: hz(m), d: 0.09, v: 0.1, t: ora() + i * 0.05 })); fruscio({ f: 5200, q: 3, d: 0.12, v: 0.14, t: ora() + 0.08 }); },
  rito: n => { for (const m of [38, 45, 50 - (n || 0)]) nota({ w: 'triangle', f: hz(m), d: 0.7, v: 0.16, eco: 0.5 }); fruscio({ f: 260, f1: 700, q: 1.4, d: 0.6, v: 0.12 }); },
  ritorotto: () => { nota({ w: 'sawtooth', f: 300, f1: 60, d: 0.4, v: 0.16 }); fruscio({ f: 2600, f1: 500, q: 1, d: 0.3, v: 0.3 }); [67, 71, 74].forEach((m, i) => nota({ w: 'square', f: hz(m), d: 0.12, v: 0.09, t: ora() + 0.2 + i * 0.07 })); },
});
