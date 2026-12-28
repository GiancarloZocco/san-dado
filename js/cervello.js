// Il cervello della difficoltà Feccia. Prima di scegliere, un nemico prova le sue mosse «in testa»: copia lo scontro, fa giocare il tuo turno come lo giocheresti tu
// (lo sa dagli appunti di appunti.js), poi tiene la mossa che ti lascia messo peggio. E mentre giochi, se non fai quello che si aspettava, può cambiare idea.
import { NEMICI } from './nemici.js';
import './fondo.js';
import { situazione } from './appunti.js';
import { REGOLE } from './regole.js';
import { caso, pesato } from './caso.js';
import { CONTRO, armano, carte, usaContro } from './contro.js';
import { FORTI } from './forti.js';
import { SCELTE_C, FERMI_C } from './campanile.js';
import { SCELTE_I, FERMI_I } from './inferno.js';
import { SCELTE_P, FERMI_P } from './paradiso.js';
import { SCELTE_R, FERMI_R } from './riapertura.js';
import { SCELTE_K } from './coppia_testi.js';
import { SCELTE_S } from './sarta_testi.js';
import { SCELTE_L } from './lampionaio_testi.js';
import { conosci, chiusa } from './custode.js';
import { SCELTE_Q } from './custode_testi.js';
import { MOSSE_S, intento } from './scopi.js';

let A = null; // gli appunti di chi sta giocando
export const impara = a => { A = a || null; }, sa = () => A;
const AZ = ['colpo', 'tecnica', 'mano', 'incanto'];
const posto = b => b.nVivi() < 3, meta = (b, e) => e.hp * 2 < e.max, ferito = q => b => b.foes.some(x => x.hp > 0 && x.hp < x.max * q);
// Le mosse che ognuno può scegliere quando vuole. Quelle che non ci sono (i cambi di fase, i colpi caricati, le reazioni) restano legate alla loro regola.
// [mossa, condizione]
const SCELTE = {
  ratto: 'morde arraffa', nottola: 'graffia stride', botte: 'rotola chiude morde', lumacone: 'bava schiaccia', candelotto: 'cola testata', avventore: 'boccale brinda', garzone: 'spinta alza', ragna: ['tela', 'morso', ['depone', posto]], madre: 'schiaffo corrode onda ribolle',
  spumante: 'frizza stappa', cacio: 'dondola zuccata', ufficiale: 'notifica timbra sigilli pignora', sommelier: ['annusa', 'sputa', 'rotea', ['tagliere', posto], ['sciabola', (b, e) => e.m.fase]], torchio: 'stringe mosto vinacce',
  fungo: ['spora', 'testata', ['cura', ferito(0.7)]], talpa: 'piccone scava', geode: 'chela cristalli', stalattite: 'cade dondola risale', spettro: 'ripete lamento', cappellaccio: ['pestata', 'nube', ['semina', posto]], capomastro: 'piccone miccia urla', cecita: ['spegne', 'artigli', 'fiuta', 'scava', ['frana', meta]],
  ghiro: 'graffia incisivi', carrello: 'travolge raccoglie', grisu: 'soffoca nebbia', proteo: 'frusta melma inghiotte', coda: 'sferza', cristallo: 'raggio schegge abbaglia risuona', colonia: 'nugolo morso buio succhia stormo',
  armatura: 'fendente muro affondo', monaco: ['litania', 'frusta', ['balsamo', ferito(0.7)]], mascherone: 'morde inspira', ossario: 'ossa femore', ombra: 'trafigge avvolge', occhi: 'fissa lacrime sbatte', boia: 'ceppo mannaia affila', cera: 'lama giro canta', feccina: 'schizza sporca',
  re: ['scettro', 'decreto', 'marea', ['versa', posto], ['brindisi', (b, e) => (e.m.fase || 1) > 1]], lumicino: 'vampa cera', bara: 'inghiotte cade sbatte', verme: 'morde tira rosicchia', becchino: 'palata misura doppia terra', giudice: 'martello sentenza arringa camera',
  pozzo: ['sputa', 'secchio', 'monete', ['gorgo', meta]], manona: 'schiaffo afferra', impresario: ['uncino', 'fischi', 'pomodori', 'buio', 'clausola', ['comparse', posto], ['tamburi', (b, e) => (e.m.fase || 1) > 2]], marionetta: 'ceffone inchino',
  paziente: ['uno', 'due', 'tre', 'ricuce', ['scossa', (b, e) => (e.m.fase || 1) > 1]], critico: ['stronca', 'sbadiglia', 'stelle', 'visto', ['giuria', posto], ['appunti', (b, e) => (e.m.fase || 1) > 1]], stellina: 'punge brilla', bug: ['crash', 'ciclo', 'perdita', ['copia', posto], ['carica', (b, e) => (e.m.fase || 1) > 1]], bachino: 'morde salta si',
  cosa: ['rosso', 'giallo', 'blu', ['figlia', posto], ['gonfia', (b, e) => (e.m.fase || 1) > 1]], goccia: 'schizza scotta', piatto: 'plana posate', creta: ['manata', 'schiaccia', ['rimpasta', (b, e) => !e.m.cotto && e.hp < e.max * 0.8]], smalto: 'smalta schizzo cola', salamandra: ['lingua', 'codata', ['brace', ferito(0.8)]],
  fuochista: 'carbone palata soffia brace', servizio: ['apparecchia', 'te', 'gomiti', 'vassoio', ['solleva', (b, e) => (e.m.fase || 1) > 1], ['cocci', (b, e) => (e.m.fase || 1) > 2]], pumone: 'radici polline fiorisce', forno: ['vampata', 'pinze', 'tizzoni', ['fumo', (b, e) => (e.m.fase || 1) > 1]], galletto: 'becca speroni canta',
  zucchero: ['stecco', 'appiccica', ['addolcisce', ferito(0.8)]], pesce: 'schizza bolle', orso: 'abbraccio stringe sbottona', grancassa: 'tum mazza', cavallo: 'scalcia rincorsa', girandola: 'scintille fischia', rosone: 'ruota acceca cade', autoscontro: 'scontro retro', pugnometro: 'pugno gettone doppio ride',
  maestro: ['bacchetta', 'ottoni', 'piatti', 'crescendo'], fuochi: 'petardi razzo bengala', prima: 'colpo raffica para rimpianto',
};
Object.assign(SCELTE, SCELTE_C, SCELTE_I); // il Campanile e l'Inferno
Object.assign(SCELTE, SCELTE_P); // il Paradiso
Object.assign(SCELTE, SCELTE_K, SCELTE_S);
Object.assign(SCELTE, SCELTE_L);
Object.assign(SCELTE, SCELTE_Q);
Object.assign(SCELTE, SCELTE_R); // la Riapertura
for (const k in SCELTE) if (typeof SCELTE[k] === 'string') SCELTE[k] = SCELTE[k].split(' ');
conosci(NEMICI, SCELTE); // la Custode deve sapere chi può fare cosa
const SUE = {}; for (const k in SCELTE) SUE[k] = SCELTE[k].map(x => typeof x === 'string' ? x : x[0]);
const DOPO = { garzone: { alza: 'mazzata' }, capomastro: { miccia: 'dinamite' }, mascherone: { inspira: 'soffio' } }; // chi carica in ordine: dopo questa viene quella
// Le mosse imparate guardando te: a questa difficoltà le sanno fare tutti, anche il ratto. Sono le risposte a come giochi: se ti copri sempre cercano il punto scoperto, se meni e basta ti aspettano al varco.
const forze = {}, forzaDi = id => forze[id] ??= (() => { const v = Object.values(NEMICI[id].mosse).filter(m => m.t === 'att' && typeof m.d === 'number').map(m => m.d * (typeof m.x === 'number' ? m.x : 1)); if (!v.length) return 6; const min = Math.min(...v); return Math.min(v.reduce((a, c) => a + c, 0) / v.length, min * 1.35); })();
const scudo = (b, e, q) => { const n = Math.max(2, Math.round(e.max * q)); e.guardia += n; b.evento({ t: 'guardiaN', i: b.foes.indexOf(e), n, tot: e.guardia }); }, soli = (b, e) => !b.foes.some(x => x !== e && x.hp > 0);
const tuoi = b => ['brucia', 'muffa', 'debole', 'crepa', 'buio'].filter(k => b.st[k] > 0); // prima ti sporcano, poi ne approfittano
export const IMPARATE = {
  x_buca: { n: 'Trova il punto scoperto', t: 'buca', perf: 1, d: (b, e) => forzaDi(e.id) * 0.62 }, // la Guardia non la ferma
  x_varco: { n: 'Ti aspetta al varco', t: 'dif', dice: 'Si copre parecchio.', fx: (b, e) => scudo(b, e, NEMICI[e.id].boss ? 0.04 : 0.1) },
  x_scarta: { n: 'Sa dove colpirai', t: 'sot', dice: 'Picchia piano, e schiva il primo colpo dopo.', d: (b, e) => forzaDi(e.id) * 0.5, fx: (b, e) => b.potenzia(e, 'schiva', 1) },
  x_copre: { n: 'Copre il compagno', t: 'dif', dice: 'Dà tanta Guardia al compagno messo peggio.', fx(b, e) { const v = b.foes.filter(x => x !== e && x.hp > 0).sort((p, q) => p.hp - q.hp)[0]; if (v) scudo(b, v, NEMICI[v.id].boss ? 0.06 : 0.14); } },
  x_forte: { n: (b, e) => FORTI[e?.id]?.[0] || 'Quella che teneva da parte', t: 'forte', dice: 'Se hai malanni addosso fa un quarto di danni in più per ognuno, e te li porta via.', d: (b, e) => (FORTI[e.id]?.[1] || 14) * (1 + 0.25 * tuoi(b).length), fx(b, e) { for (const k of tuoi(b)) b.st[k] = 0; const f = FORTI[e.id]; e.m.pronta = b.turno + REGOLE.feccia.riposo; if (f?.[2]) b.prendi(f[2], f[3]); } }, // una sola, e la tiene da parte
  x_finta: { n: 'Fa una finta', t: 'mal', dice: 'Picchia piano, ma resti Debole.', d: (b, e) => forzaDi(e.id) * 0.45, fx(b) { b.prendi('debole', 1); } },
};
IMPARATE.x_maniglia = { n: 'Scuote la maniglia', t: 'att', dice: 'Gli hai chiuso tutto: fa quello che può.', d: (b, e) => forzaDi(e.id) * 0.5 };
Object.assign(IMPARATE, MOSSE_S);
for (const k in NEMICI) Object.setPrototypeOf(NEMICI[k].mosse, IMPARATE);
const IMPARA = ['x_buca', 'x_varco', 'x_scarta', 'x_copre', 'x_finta'];
const NON_IMPARA = new Set(['larva', 'pepita', 'aceto', 'lapide', 'pumo', 'giostra', 'capasone', 'riffa', 'pignata', 'trappola', 'palloncino', 'ghiro', 'fondo']); // questi vivono della loro regola
for (const k of [...FERMI_C, ...FERMI_I]) NON_IMPARA.add(k);
for (const k of FERMI_P) NON_IMPARA.add(k);
for (const k of FERMI_R) NON_IMPARA.add(k);
const imparate = (b, e) => NON_IMPARA.has(e.id) || !SCELTE[e.id] ? [] : ['x_buca', 'x_varco', 'x_scarta', ...(soli(b, e) ? [] : ['x_copre']), ...(b.st.debole > 0 ? [] : ['x_finta'])];
const LENTE = new Set(['sot', 'car', 'evo', 'cur', 'dif', 'pot']); // due di queste di fila no

// ---------- come giochi tu ----------
const BASE = [4, 3, 2.2, 1.6, 0.3, 0.9]; // quando non sa ancora niente di te
function pesi(b) { // quanto è probabile ognuna delle tue mosse, adesso: colpo, tecnica, mano, incanto, bevi, fine
  const P = b.P, q = situazione(b), w = BASE.slice(), metti = (v, forza) => { if (!v) return; let t = 0; for (const x of v) t += x; const k = Math.min(1, forza / Math.max(1, t)); for (let j = 0; j < 6; j++) w[j] += v[j] * k; };
  if (!b.f.azioni && b.g.prime) [...b.g.prime].slice(-3).reverse().forEach((c, k) => { w['ctmi'.indexOf(c)] += [22, 13, 7][k]; }); /* quello che hai appena fatto conta più di tutto */ if (q[0] > 1) w[2] *= 2; metti(A?.w?.[P.arma.id + '.' + q[2]], 20); metti(A?.s?.[P.chi + '.' + q], 60);
  let si = 0; for (let j = 0; j < 4; j++) if (!b.vivi().some(i => b.puo(AZ[j], i))) w[j] = 0; else si++;
  if (P.fiasca.n < 1 || P.hp > P.hpMax * 0.6) w[4] = 0; if (!si) { w[4] = 0; w[5] = 1; } return w;
}
export function aspetta(b) { // la prima mossa che si aspetta da te in questo turno, e quanto ne è sicuro
  const w = pesi(b).slice(0, 4), t = w.reduce((a, c) => a + c, 0), j = w.indexOf(Math.max(...w)); return t > 0 ? { a: AZ[j], p: w[j] / t } : null;
}
function mira(b, R) { // chi colpisci di solito
  const l = b.vivi(); if (l.length < 2) return l[0] ?? 0; const v = A?.v || [0, 0, 0, 0], n = v[0] || 0, e = i => b.foes[i], p = i => { const q = b.previsto(e(i)); return q ? q[0] * q[1] : 0; };
  const t = pesato(R, [['debole', 2 + (n ? v[1] / n * 8 : 1)], ['forte', 1 + (n ? v[2] / n * 6 : 1)], ['stesso', 1 + (n ? v[3] / n * 6 : 1)]]);
  if (t === 'stesso' && e(b.tg)?.hp > 0) return b.tg; return t === 'forte' ? l.reduce((m, i) => p(i) > p(m) ? i : m) : l.reduce((m, i) => e(i).hp < e(m).hp ? i : m);
}
function tuoTurno(b, R) { // gioca il tuo turno come lo giocheresti tu
  for (let n = 0; n < 9 && !b.fine; n++) { const j = pesato(R, pesi(b).map((w, k) => [k, w])); if (j === 5) return; if (j === 4) { b.cura(Math.ceil(b.P.hpMax * REGOLE.difficolta[b.P.diff ?? 1].sorso)); b.f.bevuto = 1; continue; } let i = mira(b, R); if (!b.puo(AZ[j], i)) i = b.vivi().find(q => b.puo(AZ[j], q)) ?? i; if (!b.usa(AZ[j], i)) return; }
}

// ---------- quanto gli conviene ----------
const MALI = { debole: 3, crepa: 1.6, appiccico: 4, brucia: 0.9, muffa: 1.7, buio: 1 };
function conviene(b, prima) { // quanto è contento lui di come è finita: più alto, peggio per te
  if (b.fine === 'perso') return 400; if (b.fine === 'vinto') return -200; let v = (prima.hp - b.P.hp) / b.P.hpMax * 100; if (b.P.hp < b.P.hpMax * 0.2) v += 12; for (const k in MALI) v += Math.min(9, b.st[k] || 0) * MALI[k];
  let vita = 0; for (const e of b.foes) if (e.hp > 0) vita += e.hp / Math.max(1, e.max) * (NEMICI[e.id].boss ? 70 : NEMICI[e.id].elite ? 45 : 26) + 5 + (e.st.forza || 0) / Math.max(1, b.morso) * 2.4 + Math.min(1, e.guardia / Math.max(1, e.max) * 2) * 4; return v + vita;
}
function prova(b, i, k, n, giri, inizio) { // «se faccio questa, come va a finire?»
  let tot = 0; for (let s = 0; s < n; s++) { const c = b.copia(), e = c.foes[i], R = { s: (b.P.R.s ^ Math.imul(b.turno * 31 + s + 1, 0x2f6b1)) | 0 }; for (let q = 0; q < 3; q++) caso(R); c.P.fiasca = { ...b.P.fiasca }; c.P.R = { s: R.s ^ 0x51ed27 }; if (k) { e.int = k; e.m.ult = k; }
    for (let g = 0; g < giri && !c.fine; g++) { tuoTurno(c, R); if (!c.fine) c.fineTurno(); } tot += conviene(c, inizio); }
  return tot / n;
}
// Quante mosse hanno: poche ai primi piani, fino a quattro in fondo, come le tue. Quali, le scelgono a inizio scontro: quella che ti fa più male, quella forte, e poi il resto
const zona = b => Math.min(3, Math.floor(((b.P.piano || 1) - 1) / 3)), OFFESA = new Set(['att', 'mal', 'car']);
export const mano = e => e.m.mano ? e.m.mano.split(' ') : [];
function pesca(b, e) {
  if (e.m.mano != null || !SUE[e.id]) return; const D = NEMICI[e.id]; if (D.boss || NON_IMPARA.has(e.id)) { if (!D.legge) e.m.mano = ''; return; }
  const n = REGOLE.feccia.mosse[D.elite ? 1 : 0][zona(b)] - (D.elite ? 1 : 0), M = D.mosse, i = b.foes.indexOf(e), inizio = { hp: b.P.hp }, V = {}, voto = k => V[k] ??= prova(b, i, k, 8, 1, inizio) + b.caso() * 5, meglio = l => l.reduce((m, k) => voto(k) > voto(m) ? k : m), sue = SUE[e.id], o = sue.filter(k => OFFESA.has(M[k].t) && k !== DOPO[e.id]);
  const h = [meglio(o.length ? o : sue)]; if (FORTI[e.id]) h.push('x_forte'); while (h.length < n) { const l = [...sue, ...IMPARA].filter(k => !h.includes(k) && (k !== 'x_copre' || !soli(b, e))); if (!l.length) break; const T = h.map(k => M[k].t); for (const k of l) { voto(k); if (!T.includes(M[k].t)) V[k] += 3; } h.push(meglio(l)); for (const k of l) if (!T.includes(M[k].t)) V[k] -= 3; }
  e.m.mano = h.join(' '); e.m.pronta = b.turno + 1; // al primo turno la mossa forte non c'è ancora
}
function libere(b, e) { // le mosse che ha in mano e che adesso si possono fare
  const l = [...(SCELTE[e.id] || NEMICI[e.id].libere?.(b, e) || []).map(x => typeof x === 'string' ? x : x[1](b, e) ? x[0] : null).filter(Boolean), ...imparate(b, e)]; if (!e.m.mano || !SUE[e.id]) return l;
  const h = mano(e), q = l.filter(k => h.includes(k)); if (h.includes('x_forte') && b.turno >= (e.m.pronta || 0) && !b.foes.some(x => x !== e && x.hp > 0 && x.int === 'x_forte')) q.push('x_forte'); /* uno alla volta */ return q.length ? q : l.slice(0, 1);
}
function possibili(b, e) { // le mosse fra cui può scegliere adesso
  const M = NEMICI[e.id].mosse, l = libere(b, e).filter(k => !chiusa(e, k)), q = l.filter(k => !(k === e.m.ult2 && (k === e.m.ult3 || LENTE.has(M[k].t)))); return q.length ? q : l;
}
// La mossa forte si tira al momento giusto: quando la maggior parte del colpo andrebbe a segno. Se aspetta da tanto, o sta per cadere, si accontenta
const botta = (b, e, k) => { const m = NEMICI[e.id].mosse[k]; if (m.d == null || m.t === 'car') return 0; const x = typeof m.x === 'function' ? m.x(b, e) : m.x || 1, d = typeof m.d === 'function' ? m.d(b, e) : m.d; return b.dannoDi(e, d) * x / b.P.hpMax * 100; };
const serve = (b, e, k) => { const Z = REGOLE.feccia.pazienza, q = Math.max(0.25, Z[0] - Z[1] * (b.turno - Math.max(1, e.m.pronta || 1)) - (e.hp * 2 < e.max ? 0.35 : 0)); return Math.max(2, (botta(b, e, 'x_forte') - botta(b, e, k)) * q); };
// All'inizio del tuo turno: uno alla volta, ognuno sceglie sapendo cosa hanno scelto gli altri
export function pensa(b) {
  const inizio = { hp: b.P.hp }; for (const e of b.foes) {
    if (e.hp <= 0) continue; pesca(b, e); if (e.st.congelato || e.st.stordito || b.scopo && intento(b, e)) continue; const D = NEMICI[e.id], dopo = DOPO[e.id], i = b.foes.indexOf(e); let k = e.int, l = possibili(b, e);
    if (dopo) { const d = dopo[e.m.fatto]; if (d) { decidi(b, e, d); continue; } if (Object.values(dopo).includes(k)) k = null; } if (!l.length || k && !k.startsWith('x_') && !(SUE[e.id] || l).includes(k)) continue; /* questa è legata alla sua regola */ if (l.length < 2) { decidi(b, e, l[0]); continue; }
    const n = D.boss ? 16 : D.elite ? 12 : 9; let m = null, mv = -1e9; for (const x of l) if (x !== 'x_forte') { const v = prova(b, i, x, n, 2, inizio) + b.caso() * 2; if (v > mv) { mv = v; m = x; } }
    if (l.includes('x_forte') && (!m || prova(b, i, 'x_forte', n, 2, inizio) - mv >= serve(b, e, m))) m = 'x_forte'; decidi(b, e, m);
  }
  for (const e of b.foes) if (e.hp > 0) NEMICI[e.id].scelta?.(b, e); trama(b); attendi(b);
}
const lettore = b => b.foes.find(e => e.hp > 0 && NEMICI[e.id].legge); // chi legge tutto il turno, non solo l'inizio
function attendi(b) { const q = aspetta(b); b.attesa = !q ? null : q.p >= (lettore(b) ? 0.3 : REGOLE.feccia.sicuri) ? { a: q.a, f: 0 } : { a: null, f: 0 }; b.evento({ t: 'attesa', q: b.attesa }); }
export function prossima(b) { if (lettore(b) && !b.fine) attendi(b); } // dopo ogni mossa si aspetta già quella dopo
// La prima mossa di ogni turno: se è quella che si aspettavano si coprono, se no restano di sasso
export function giudica(b, a) {
  const q = b.attesa; if (!b.f.azioni) b.g.prime = ((b.g.prime || '') + 'ctmi'[AZ.indexOf(a)]).slice(-6); if (!q || q.f) return; const ok = q.a === a; b.attesa = { ...q, f: !q.a ? 3 : ok ? 1 : 2 }; b.evento({ t: 'attesa', q: b.attesa }); if (!q.a) return; if (!b.f.azioni) { // la prima mossa del turno: se li sorprendi ne approfitti, se ci prendono sempre te la fanno pagare
    const P = b.P, L = REGOLE.feccia.letto[Math.min(3, zona(b))]; if (!ok) { P.letto = Math.max(0, (P.letto || 0) - 2); b.respira(1); } else { P.letto = Math.min(L + 2, (P.letto || 0) + 1); if (P.letto >= L && b.fiato > 0) { b.fiato--; b.evento({ t: 'perdifiato', tot: b.fiato, letto: 1 }); } } }
  const F = REGOLE.feccia; for (const e of b.foes) { if (e.hp <= 0) continue; const D = NEMICI[e.id]; const i = b.foes.indexOf(e); if (ok) scudo(b, e, D.legge ? F.scudo[3] : D.boss ? F.scudo[2] : D.elite ? F.scudo[1] : F.scudo[0]); else if (!D.legge) b.stato(i, 'debole', 1); D.sorpresa?.(b, e, i, ok); }
}
function decidi(b, e, k) { if (e.int === k || chiusa(e, k)) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k }); }
// Mentre giochi: dopo ogni tua mossa, uno di loro può ripensarci. Una volta a turno per ciascuno, e solo se gli conviene parecchio
export function ripensa(b) {
  if (b.fine || b.f.ripensato >= (zona(b) ? 2 : 1)) return; const inizio = { hp: b.P.hp }; let m = null;
  for (const e of b.foes) {
    if (e.hp <= 0 || e.st.congelato || e.st.stordito || b.scopo && intento(b, e) || e.m.cambiato === b.turno || !libere(b, e).includes(e.int)) continue; const l = possibili(b, e).filter(k => k !== e.int && NEMICI[e.id].mosse[k].t !== 'car'), i = b.foes.indexOf(e); if (!l.length) continue;
    const ora = prova(b, i, null, 8, 1, inizio); for (const k of l) { const v = prova(b, i, k, 8, 1, inizio) - ora; if (v > (k === 'x_forte' ? Math.max(4, serve(b, e, e.int)) : 6) && (!m || v > m.v)) m = { e, k, v }; }
  }
  if (!m || b.caso() > 0.8) return; b.f.ripensato = (b.f.ripensato || 0) + 1; m.e.m.cambiato = b.turno; m.e.int = m.k; m.e.m.ult = m.k; NEMICI[m.e.id].scelta?.(b, m.e); b.evento({ t: 'intento', i: b.foes.indexOf(m.e), k: m.k, s: m.k === 'x_forte' ? 'Adesso!' : 'Ci ripensa', fx: m.k === 'x_forte' ? 'letto' : 'ripensa' });
}
// ---------- le contromosse: quali si portano, e quando le usano ----------
function provaC(b, q, n, inizio) { // «se la uso adesso, come ti va il turno?» Sempre con gli stessi dadi, così si confrontano
  let tot = 0; for (let s = 0; s < n; s++) { const c = b.copia(), R = { s: (b.P.R.s ^ Math.imul(b.turno * 37 + s + 1, 0x3c6ef)) | 0 }; for (let k = 0; k < 3; k++) caso(R); c.P.fiasca = { ...b.P.fiasca }; c.P.R = { s: R.s ^ 0x51ed27 }; if (q) usaContro(c, q); if (!c.fine) tuoTurno(c, R); if (!c.fine) c.fineTurno(); tot += conviene(c, inizio); }
  return tot / n;
}
export function prepara(b) { // a inizio scontro si scelgono quelle che ti darebbero più fastidio, per come sei armato
  const inizio = { hp: b.P.hp }, base = provaC(b, null, 10, inizio); armano(b, q => CONTRO[q.id].subito ? 5 : provaC(b, { i: b.foes.indexOf(q.e), id: q.id, a: q.a }, 10, inizio) - base);
}
const rango = e => { const D = NEMICI[e.id]; return D.legge ? 3 : D.boss ? 2 : D.elite ? 1 : 0; }; export const grado = rango;
export function trama(b, a) { // a: la mossa che hai appena fatto; niente: il tuo turno comincia adesso
  const F = REGOLE.contro; if (b.fine || !a && b.turno < 2 || (b.f.contro || 0) >= (lettore(b) ? 2 : 1)) return; /* al primo turno prima guardano che cosa fai */ const l = [], inizio = { hp: b.P.hp };
  b.foes.forEach((e, i) => { if (e.hp <= 0 || e.st.congelato || e.st.stordito || rango(e) === 2 && b.turno - (e.m.giocata ?? -9) < 2) return; for (const [id, n] of carte(e)) { const C = CONTRO[id]; if (n < 1 || C.ora && !C.ora(b, e, a) || !C.subito && b.contro?.some(c => c.id === id)) continue; for (const x of C.quali?.(b) || [null]) l.push({ i, id, a: x }); } });
  if (!l.length) return; const n = a ? 10 : 16, base = provaC(b, null, n, inizio); let m = null; for (const q of l) { const v = (provaC(b, q, n, inizio) - base) * (CONTRO[q.id].comune ? 0.6 : 1); /* quelle che andrebbero bene sempre devono valere di più */ if (!m || v > m.v) m = { ...q, v }; }
  const e = b.foes[m.i]; if (m.v >= Math.max(2.5, F.soglia[rango(e)] * F.cala ** (b.turno - 1)) * (e.hp < e.max * 0.35 ? 0.6 : 1)) usaContro(b, m);
}
