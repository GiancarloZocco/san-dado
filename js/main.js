// Il gioco vero e proprio: schermate, comandi, racconto dei combattimenti.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI, tecnicaDi } from './armi.js';
import { PERSONAGGI, FAMIGLIE, diClasse } from './personaggi.js';
import { VOCI, OSTE } from './voci.js';
import { SBLOCCHI, avvisoDi } from './sblocchi.js';
import { sulTavolo, monta, posti } from './pezzi.js';
import { compagni } from './compagni.js';
import { mestieri, nomeRuolo } from './mestieri.js';
import { RUOLI, grado } from './ruoli.js';
import { impresaDi as impresa1, SCALE } from './imprese.js';
import { DONI, SPIRITI, SLOT, RARITA } from './spiriti.js';
import { CIMELI, spiega as diCimelio } from './cimeli.js';
import { punta as puntaSu, FORME, servono, conteggio, trasforma, FAM, chiusa, strada as versoDove, bivio as aBivio, rami, famDi, chiaveDi } from './forme.js';
import { NEMICI, GRUPPI, BOSS } from './nemici.js';
import { LUOGHI, BIVIO, SEGUITO, luogo, posto, alBivio, prendiStrada, scelte, oltre, vaiOltre, ASCENSORE, FINE, nomePiano, inSu } from './luoghi.js';
import { EVENTI, scegliEvento } from './eventi.js';
import { Scontro, aggancia, valore, nomeMossa, mossaDi, CALDO, peggiore } from './motore.js';
import { DIR, cella, cosaA, guardiaA, guarda, strada, svelaScale } from './mappa.js';
import { ATL } from './atlante.js';
import { Vista, carica, disegnaSu, AMB } from './vista.js';
import { conosci, esc, ico, gli, tip, colora, scheda, chipFam, chipSua, lezione, quantaPara, percheNo, schedaArma, schedaChi, riga, stelle, cartaPotere, tessera, finto, TIPI, GLOSSARIO, INTENTI, PREMI, GUIDA } from './testi.js';
import { palco as metti3d, vivo3d, figura as corpo3d } from './scheda3d.js';
import { REGOLE, VERSIONE } from './regole.js';
import { patti, ago, sposta, attivo, rompi, STANZE, FIORETTI, chiede, entraPorta, prendiPatto, esciPorta } from './patti.js';
import { anteprima } from './anteprima.js';
import { DOTI, forte, migliore, riesce, tenta, sbaglia, BANCO, RUBA, FONTE, MOLA } from './doti.js';
import { appunta, quantoSa, giusta } from './appunti.js';
import { impara } from './cervello.js';
import { taccuino } from './taccuino.js';
import { porta, CASA } from './porta.js';
import { rossa, costoRata } from './inferno.js';
import { avviso } from './contro.js';
import { attiva, attive, intoccabile } from './tecniche.js';
import { cartaDi, fili } from './coppia_vista.js';
import { SEMI } from './coppia.js';
import { mostrata } from './stile.js';
import { Cammina } from './cammina.js';
import { SUE } from './armi_sue.js';
import { PEZZI } from './pezzi.js';
import { Lotta, svelti, velNemico, velEroe, compagno, davanti as chiDavanti, legame } from './due.js';
import { inDue, squadra, radice, altro, coppiaDi, corto, aChi } from './indue.js';
import * as salva from './salva.js';
import * as suono from './suono.js';
import { PESI, TRABOCCA, luceLoro, luceTua } from './paradiso.js';
import { vale as valeV } from './riapertura.js';
import { portaVento } from './meteo.js';
import { maestriaVista } from './maestria_vista.js';
import { conLei } from './custode.js';
import { chiuseHtml, portePiu } from './custode_vista.js';
import { stato as maeDi } from './maestria.js';
import { gamma } from './vista.js';
import { Lato, precarica } from './lato.js';
import { numeri } from './numeri.js';
import { trofei } from './trofei.js';
import { linea } from './linea.js';
import { carVista } from './car_vista.js';
import { acceso, daMettere } from './car.js';
import { mitica, FUSIONI } from './oste.js';
import * as SCO from './scopi.js';
const ATTO9 = { turno: [[190, 240, 255], 'soffione'], sipario: [[190, 30, 50], 'applausi'], opera: [[255, 200, 90], 'scoppio'], radice: [[120, 255, 120], 'riavvolgi'], fuori: [[255, 160, 210], 'pennello'], arcano: [[190, 140, 255], 'uniti'], centro: [[255, 225, 120], 'eclissi'], lame: [[230, 235, 245], 'forbici'], giorno: [[255, 245, 190], 'luce'], casasua: [[60, 30, 80], 'schianto'] }; // il colore del lampo e il suono di ogni mitica

const $ = s => document.querySelector(s), el = { gioco: $('#gioco'), alto: $('#alto'), scena: $('#scena'), cv: $('#cv'), sopra: $('#sopra'), mini: $('#mini'), miniCv: $('#miniCv'), riga: $('#riga'), sotto: $('#sotto'), foglio: $('#foglio') };
const S = { stato: 'carica', M: null, P: null, b: null, g: null, vis: null, cam: { x: 0, y: 0, a: 0 }, mov: null, occupato: false, fretta: false, tg: 0, ritratti: [], passi: null };
const vista = new Vista(el.cv); vista.lato = new Lato(vista); vista.passeggia = new Cammina(vista.lato, vista); // la vista di lato, e la passeggiata in 3D
const calmo = matchMedia('(prefers-reduced-motion: reduce)'); vista.calmo = calmo.matches; calmo.addEventListener?.('change', () => { vista.calmo = calmo.matches; });
const attendi = ms => new Promise(r => setTimeout(r, ms * ([1, 0.5, 0.2][S.M?.imp.veloce] || 1) * (S.fretta ? 0.25 : 1)));
const AZ = ['colpo', 'tecnica', 'mano', 'incanto'];

// ================= ASPETTO =================
const GAMMA = [0.82, 1, 1.22, 1.5], ZOOM = [1, 1.12, 1.25];
let lenta = false; // se il telefono fatica, per questa volta si torna ai pixel grossi
async function vesti(passo) { // mette in pratica le impostazioni
  const i = S.M.imp; let R = i.disegni === 1 || (lenta && !i.scelto) ? 1 : 2;
  try { await carica(R, passo); } catch (e) { if (R === 1) throw e; lenta = true; R = 1; await carica(R, passo); }
  vista.veste({ R, morbide: !!i.luci, gamma: GAMMA[i.lume] ?? 1, pieni: !!i.effetti });
  const c = el.gioco.classList; c.toggle('hd', R === 2); c.toggle('pixel', i.testo === 'pixel'); c.toggle('crt', !!i.crt); c.toggle('cmd1', i.comandi === 1); c.toggle('cmd2', i.comandi === 2); el.gioco.style.setProperty('--zt', ZOOM[i.grande] || 1); suono.imposta(i);
}
const vibra = ms => { if (S.M.imp.vibra) try { navigator.vibrate?.(ms); } catch { } };

// ================= AVVIO =================
async function avvia(caldo = {}) {
  const d = salva.leggi(); if (caldo.M && (caldo.t || 0) > (d.t || 0)) { d.M = caldo.M; d.P = caldo.P; salva.completa(d); }
  S.M = d.M;
  try { await Promise.all([vesti(f => { $('#caricaB').style.width = f * 100 + '%'; }), document.fonts?.load('20px Pixel'), document.fonts?.load('40px Jacquard'), document.fonts?.load('16px Chiaro')]); }
  catch (e) { $('#caricaT').textContent = 'Non riesco ad accendere le candele. Ricarica la pagina.'; console.error(e); return; }
  prendiPartita(d.P);
  const adotta = n => { S.M = n.M; prendiPartita(n.P); vesti(); };
  let aperto = false; const cerca = salva.nuvola((n, usa) => {
    if (!aperto) { adotta(n); usa(); return; } // non è ancora comparso niente: si parte direttamente da quella
    if (S.stato === 'osteria' && el.foglio.hidden && !salva.inProva()) { adotta(n); usa(); osteria(); return; }
    const chiedi = () => { // sta già giocando: decide lui, appena è libero
      if (S.occupato || S.mov || !el.foglio.hidden || salva.inProva()) return void setTimeout(chiedi, 700);
      const Q = n.P ? `${n.P.due ? corto(n.P.chi) + ' e ' + corto(n.P.due.chi) : n.P.nome}, piano −${n.P.piano}` : `${n.M.tappi} tappi, nessuna discesa aperta`;
      foglio(`<div class="spazio"></div><h2>Due partite</h2><p style="font-size:18px">Online c'è una partita più recente, fatta da un altro dispositivo: ${esc(Q)}. Quale tieni?</p><button class="tasto forte" data-a="online" autofocus>Quella online</button><button class="tasto piano" data-a="questa">Questa qui</button><div class="spazio"></div>`);
      azioni.online = () => { adotta(n); usa(); S.foglio = null; chiudi(); S.stato = 'osteria'; vista.att.clear(); el.sopra.innerHTML = ''; osteria(); registra(true); };
      azioni.questa = () => { usa(); S.foglio = null; chiudi(); registra(true); };
    }; chiedi();
  });
  if (!d.t && window.claude?.use) { $('#caricaT').textContent = 'Cerco la tua partita…'; await Promise.race([cerca, new Promise(r => setTimeout(r, 1600))]); }
  aperto = true; $('#bOpz').innerHTML = ico('ingranaggio', 32);
  misura(); if (caldo.dentro && S.P) entra(false); else osteria(); requestAnimationFrame(giro);
  LIN.avvio(); const c = $('#carica'); c.style.opacity = 0; setTimeout(() => c.remove(), 350);
}
function prendiPartita(P) {
  S.P = null; if (!P) return;
  P.fatti ||= []; P.forme ||= []; P.noti ||= S.M.spiriti.slice(); P.manca = Object.keys(PERSONAGGI).filter(id => id !== 'garzone' && !S.M.liberi[id]); P.vittorie = S.M.vittorie || 0; P.quadri ??= S.M.quadri || 0; P.cerca = S.M.liberi.diva ? 0 : 1;
  if (P.due) { P.due = compagno(P, P.due); P.due.fatti ||= []; P.due.forme ||= []; P.manca = []; P.cerca = 0; } else if (P.diviso) { P.manca = []; P.cerca = 0; } for (const p of squadra(P)) G.aLivelli(p);
  try { for (const p of squadra(P)) aggancia(p); S.P = chiDavanti(P); } catch (e) { console.error(e); S.P = null; }
}
const registra = subito => { if ((S.P?.quadri || 0) > (S.M.quadri || 0)) S.M.quadri = S.P.quadri; TRO.guarda(); conosci(S.M.tro?.c?.forme); if (!LIN.conserva(subito)) salva.scrivi(S.M, S.stato === 'finita' ? null : radice(S.P), subito); }; // una discesa finita non si riprende
function misura() { const r = el.scena.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; vista.misura(r.width, r.height); if (S.stato === 'scontro' && S.vis) { for (const a of vista.att.values()) a.x = 0; vista.disponi(S.vis.foes); hudNemici(); } }
new ResizeObserver(() => { misura(); if (S.stato === 'esplora' && S.P) mini(); }).observe(el.scena);

let prec = 0, viste = 0, lente = 0;
function giro(t) {
  requestAnimationFrame(giro); const i = S.M.imp, passato = t - prec; if (passato < (i.fps === 30 || vista.diLato && vista.lato.leggero > 1 ? 28 : 14)) return; // sugli schermi a 120 ne basta uno su due: più regolare, e il telefono scalda la metà
  if (vista.R === 2 && !vista.diLato && !vista.tre && !i.scelto && i.fps !== 30 && viste < 500 && passato < 400) { viste++; if (passato > 34) lente++; if (viste > 90 && lente > viste * 0.45) { viste = 500; lenta = true; vesti(); dici('Il telefono faticava: sono tornato ai pixel grossi.', 3200); } }
  const dt = Math.min(60, passato || 16); prec = t; vista.t += dt;
  if (document.hidden || !vista.W) return;
  if (S.mov) { const m = S.mov; m.t += dt; const f = Math.min(1, m.t / m.ms), q = m.lin ? f : f * f * (3 - 2 * f); for (const k in m.a) S.cam[k] = m.da[k] + (m.a[k] - m.da[k]) * q; S.salto = m.passo ? Math.sin(f * Math.PI) * vista.H * 0.008 : 0; if (f >= 1) { S.mov = null; S.salto = 0; m.r(); } }
  const vivi = () => { if (S.ritratti.length && (vista.t / 200 | 0) !== S.rt) { S.rt = vista.t / 200 | 0; S.ritratti = S.ritratti.filter(r => r.c.isConnected); const beata = performance.now() < (S.beata || 0) || S.rt % 31 === 0; for (const r of S.ritratti) disegnaSu(r.c, r.f, r.n, r.n === 'nana' && beata ? 4 : vista.calmo ? 0 : S.rt % (r.fr || 4), r.q); } };
  if (vivo3d() && !S.mov && !(S.stato === 'osteria' && el.foglio.hidden)) return vivi(); // davanti c'è il personaggio in 3D: la scena dietro riposa
  const c = S.cam, back = S.stato === 'osteria' ? 0 : 0.32;
  const scena = S.stato === 'scontro' && scenaDi(S.g), m = S.stato === 'osteria' ? taverna : scena ? scena.m : S.stato === 'scontro' && S.arena || S.P?.mappa; if (!m) return;
  vista.zona = S.stato === 'osteria' ? 3 : scena ? scena.zona : S.P.mappa.amb ?? posto(S.P).amb;
  const lotta = S.stato === 'scontro';
  const osc = S.stato === 'osteria' && !vista.calmo ? Math.sin(vista.t * 0.0006) * 0.04 : 0;
  if (vista.diLato && !(lotta && S.vis)) vista.diLato = false; if (vista.diLato || vista.tre) lentoLato(passato); if (vista.passeggia.on && (pesaL || !S.M.imp.lato)) vista.passeggia.on = false;
  if (vista.diLato && !vista.lato.disegna(S.vis, inMira(), dt, { buio: S.vis.st?.buio > 0 })) dagliOcchi(); if (!vista.diLato) vista.mondo(m, c.x + 0.5 - Math.sin(c.a) * back, c.y + 0.5 + Math.cos(c.a) * back, c.a + osc, { amico: S.stato === 'esplora' && m === S.P?.mappa ? LIN.amico() : null, salto: S.salto || 0, senza: S.g, buio: scena ? 0 : lotta ? 0.16 : 0, oriz: lotta ? 0.42 : 0.47, premio: iconaPremio, lanterna: S.vis?.st?.buio > 0 && lotta ? 0.55 : undefined, piatto: lotta && !!S.vis && !S.entra3 });
  if (lotta && S.vis && !vista.diLato) { vista.nemici(S.vis.foes, inMira(), dt); vista.appesa(S.vis.stal, S.vis.foes, dt); }
  vista.inLotta = lotta && !!S.vis; if (!lotta) vista.amica = null; vista.mostra(dt);
  vivi();
}
// Lo scontro visto di lato: si prepara mentre lo schermo lampeggia. Se i modelli non arrivano o il telefono non ce la fa, si guarda dai propri occhi come sempre.
let rigaL = 0, frenaL = 0, medioL = 0, pesaL = 0;
function dagliOcchi() { vista.diLato = false; for (const a of vista.att.values()) { a.x = 0; a.va = 0; } if (S.stato === 'scontro' && S.vis) { vista.disponi(S.vis.foes); hudNemici(); } }
function lentoLato(ms) { // il telefono sta al passo? Se no si toglie peso un po' alla volta, e solo all'ultimo si torna a guardare dagli occhi
  const L = vista.lato; if (ms > 400 || pesaL || S.M.imp.lato === 2) return; rigaL++; if (ms > 60) frenaL++; if (ms > (S.M.imp.fps === 30 || L.leggero > 1 ? 45 : 24)) medioL++; if (rigaL < 70) return;
  if (medioL > rigaL * 0.35 && L.leggero < 2) { L.leggero++; if (AMB[vista.zona]?.stile > 2) L.taglia = Math.max(0.5, (L.taglia || 1) * 0.75); } else if (medioL > rigaL * 0.6 && AMB[vista.zona]?.stile > 2 && (L.taglia || 1) > 0.5) L.taglia = Math.max(0.5, (L.taglia || 1) * 0.75);
  else if (frenaL > rigaL * 0.6 && !S.M.imp.latoSi) { pesaL = 1; dagliOcchi(); dici('Il telefono faticava: guardo dai tuoi occhi. Si cambia dalle Impostazioni.', 4200); } rigaL = frenaL = medioL = 0;
}
vista.lato.tornato = async () => { if (S.stato !== 'scontro' || !S.vis || !S.M.imp.lato || pesaL) return; const b = S.b; await mettiDiLato(); if (S.vis && S.b === b && vista.diLato) hudNemici(); }; // la scheda grafica è tornata: si riprende da dov'era
async function mettiDiLato() {
  const b = S.b, g = S.g, P = S.P; vista.diLato = false; if (!S.M.imp.lato || pesaL) return; const SC = scenaDi(g), zona = SC ? SC.zona : P.mappa.amb ?? posto(P).amb, l = squadra(P);
  try { const ok = await Promise.race([vista.lato.prepara(P, S.vis.foes, zona, (P.piano * 131 + (g.x + 9) * 17 + (g.y + 9) * 7) | 0, l), new Promise(r => setTimeout(r, 4500, false))]); if (!ok || S.b !== b && !b.L || S.stato !== 'scontro') return; } catch (e) { console.error(e); return; }
  vista.lato.davanti(S.P); l.forEach((p, i) => { vista.lato.eroi[i].giu = (b.L ? b.L.bs[i].P.hp : p.hp) <= 0; }); vista.diLato = true; for (const a of vista.att.values()) a.x = 0; vista.disponi(S.vis.foes);
}
const DIRETTI = ['colpo', 'tecnica', 'mano', 'incanto'], FINE_MOSSA = ['azione', 'nemico', 'turno', 'fineTurno'];
function regia(e) { // cosa si vede sul palco per ogni cosa che succede. Risponde con quanto aspettare, se serve
  const L = vista.lato, l = squadra(S.P); L.davanti(S.P); const k = e.chi != null && S.b?.L ? e.chi : L.ora;
  switch (e.t) {
    case 'azione': { const q = [], id = e.a === 'mano' ? S.P.mano.id : e.a === 'incanto' ? S.P.incanto?.id : S.P.arma.id; for (const x of S.b.ev) { if (FINE_MOSSA.includes(x.t)) break; if ((x.t === 'ferita' && DIRETTI.includes(x.f) || x.t === 'manca') && x.i >= 0) q.push(x.i); } return L.agisci(e.a, id, q, q.length); }
    case 'ferita': { const d = DIRETTI.includes(e.f); L.segue(e.i, d); if (e.n > 0) L.schegge(e.i, d ? 5 + Math.min(12, e.n * 0.4 | 0) : 4, e.f === 'stato' ? [89, 23, 22] : e.f === 'fulmine' ? [85, 90] : [15, 16, 87, 92]); else if (e.g) L.schegge(e.i, 6, [90, 85, 35]); break; }
    case 'manca': L.segue(e.i, 1); break; case 'muore': case 'fonde': L.schegge(e.i, 34, [14, 15, 16, 92, 5, 4]); break; case 'stappa': case 'spezza': case 'schianto': case 'scoppio': L.schegge(e.i, 20, [90, 92, 54, 10]); break; case 'congelato': L.schegge(e.i, 18, [88, 35, 90]); break;
    case 'nemico': L.attacca(e.i, e.tipo); return ['att', 'buca', 'forte', 'mal'].includes(e.tipo) ? 270 : 230;
    case 'ahi': L.preso(k, e.n); break; case 'malanno': { const io = L.eroi[k]?.io; if (io) io.lampo = 0.08; break; } case 'schivi': L.schiva(k); break; case 'riflesso': case 'guardia': L.scudo(k, e.t === 'riflesso'); break; case 'cura': L.cura(k); break; case 'fiato': L.cura(k, [88, 90, 35]); break;
    case 'creatura': L.balza('crea', e.i, 480 * [1, 0.6, 0.35][S.M.imp.veloce]); break; case 'aterra': if (L.eroi[e.chi]) L.eroi[e.chi].giu = true; break; case 'rialzati': if (L.eroi[k]) { L.eroi[k].giu = false; L.cura(k, [90, 85, 92]); } break;
  }
  return 0;
}
function ritratto(f, n, s = 2, q) { // q: la gamma di un ritratto dipinto
  const A = ATL[f][n], id = 'r' + (S.rid = (S.rid || 0) + 1); queueMicrotask(() => { const c = document.getElementById(id); if (!c) return; disegnaSu(c, f, n, 0, q); S.ritratti.push({ c, f, n, q, fr: Math.min(4, A[4]) }); }); return `<canvas class="rit" id="${id}" width="${A[2]}" height="${A[3]}" style="width:${A[2] * s}px;height:${A[3] * s}px"></canvas>`; }
// Il ritratto di un personaggio: d'argento a maestria 2, d'oro a maestria 3
const metallo = chi => [, , 'argento', 'oro'][maeDi(S.M, chi).l], volto = (chi, s, P) => { const k = metallo(chi); if (P && mitica(P.arma?.id)) return ritratto('mondo', P.arma.id, s * 0.72); /* con una mitica addosso è lei che si vede */ return ritratto('mondo', (PERSONAGGI[chi] || PERSONAGGI.garzone).fig, s, k && gamma(k)); };
const iconaPremio = g => g.scopo ? SCO.SCOPI[g.scopo].ico : g.premio ? g.premio.t === 'spirito' ? 'b_' + g.premio.sp : PREMI[g.premio.t]?.[1] : null;

// ================= MESSAGGI =================
let rigaT = 0;
function dici(s, ms = 1700, alto) { el.riga.textContent = s; el.riga.classList.add('su'); el.riga.classList.toggle('inalto', !!alto); clearTimeout(rigaT); rigaT = setTimeout(() => { el.riga.classList.remove('su'); rigaT = setTimeout(() => { el.riga.textContent = ''; }, 500); }, ms); }
function cartello(t, s) { const d = document.createElement('div'); d.className = 'cartello'; d.innerHTML = esc(t) + (s ? `<small>${esc(s)}</small>` : ''); el.sopra.append(d); setTimeout(() => d.remove(), 2000); }
const DA = { muffa: 'muffa', brucia: 'brucia', fulmine: 'lampo', topo: 'topi', crollo: 'stalattite', campana: 'rintocco', forno: 'brucia', scoppio: 'aria', garzoni: 'att', falena: 'bug' }; // i danni che non vengono dalla tua mossa portano il loro segno
const NUM = numeri({ S, vista, el, cen: i => cen(i), gli, segni: DA, sotto: i => sottoVita(i) }), numero = (...a) => NUM.numero(...a);

// Missione compiuta: compare in alto appena non c'è niente di aperto sopra, e se ne va da sola
const meda = []; let medaT = 0;
function medaglie(l) { if (!l.length) return; for (const x of l) { meda.push(x); if (S.P && x.passo == null && !x.tro) (S.P.presi ||= []).push(x); } registra(true); mostraMeda(); }
function mostraMeda() {
  clearTimeout(medaT); if (!meda.length) return; const lotta = S.stato === 'scontro';
  if (!el.foglio.hidden || S.occupato || $('.medaglia') || !(lotta || S.stato === 'esplora' || meda[0].tro && S.stato === 'osteria')) { medaT = setTimeout(mostraMeda, 300); return; }
  const x = meda.shift(), A = ARMI[x.id] || MANI[x.id] || INCANTI[x.id], T = x.tro ? x.ids || [x.tro] : null, d = document.createElement('div'); d.className = 'medaglia' + (lotta ? ' corta' : ''); d.setAttribute('role', 'status'); d.x = x; d.t0 = performance.now();
  if (T) while (meda[0]?.tro) T.push(meda.shift().tro); if (T) x.ids = T; // i trofei arrivati insieme stanno in un avviso solo
  d.innerHTML = T ? TRO.scritta(T, lotta) : x.passo != null ? `${ico(x.id, lotta ? 32 : 48)}<div><b>Tappa ${G.quanto(S.M, x.id)} di 3</b><span>${esc(A.n)}${lotta ? '' : `: ${esc(impresa1(x.id).passi[x.passo].t.replace(/\.$/, '').toLowerCase())}, fatto`}.</span></div>` : `${ico(x.id, lotta ? 32 : 48)}<div><b>${x.tec ? 'Tecnica imparata' : 'Missione compiuta'}</b><span>${x.tec ? `${esc(ARMI[x.id].tecnica2.n)}, con ${esc(A.n)}` : esc(A.n)}${lotta ? '' : ': da ora puoi sceglierl' + (x.tec ? 'a' : 'o') + ' prima di scendere'}.</span></div>`;
  el.gioco.append(d); suono.fx('premione'); setTimeout(() => { d.remove(); mostraMeda(); }, lotta ? 3600 : 4200);
}
// ================= FOGLI =================
function foglio(html, o = {}) { el.gioco.classList.add('sf'); el.foglio.classList.toggle('f3d', !!o.f3d); for (const e of [el.gioco, el.foglio]) e.classList.toggle('vivo', !!o.vivo); const q = $('.medaglia'); if (q) { q.remove(); if (performance.now() - q.t0 < 1500) meda.unshift(q.x); mostraMeda(); } el.foglio.innerHTML = html; el.foglio.hidden = false; el.foglio.scrollTop = 0; S.foglio = o; LIN.foglio(o); o.nato = performance.now(); const f = el.foglio.querySelector('[autofocus]'); f?.focus({ preventScroll: true }); }
function chiudi() { el.gioco.classList.remove('sf', 'vivo'); el.foglio.classList.remove('vivo', 'f3d'); el.foglio.hidden = true; el.foglio.innerHTML = ''; const f = S.foglio; S.foglio = null; f?.dopo?.(); }
const azioni = {};
el.gioco.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [a, ...r] = t.dataset.a.split(':'); if (/^(prendi|scelta|strada|ramo|acquista)$/.test(a) && performance.now() - (S.foglio?.nato || 0) < 380) return; /* un foglio appena aperto non si prende un tocco dato prima */ if (azioni[a]) { suono.tocco(); azioni[a](...r, t); } });

// ================= OSTERIA =================
const taverna = (() => { const w = 9, h = 9, c = new Array(81).fill(1); for (let y = 2; y < 8; y++) for (let x = 2; x < 7; x++) c[y * w + x] = 0; const mf = {}; for (let x = 2; x < 7; x++) mf[x + ',1,0'] = x === 4 ? 'porta' : x % 2 ? 'osteria' : 'bottiglieo'; mf['4,1,2'] = mf['4,1,0']; for (let x = 2; x < 7; x++) mf[x + ',1,2'] = mf[x + ',1,0']; for (let y = 2; y < 8; y++) { mf['1,' + y + ',1'] = y % 2 ? 'bottio' : 'osteria'; mf['7,' + y + ',3'] = y % 2 ? 'osteria' : 'bottio'; }
  return { w, h, c, visto: new Array(81).fill(1), guardie: [], cose: [{ x: 4, y: 3, t: 'oste' }, { x: 2, y: 3, t: 'barile', v: 0 }, { x: 6, y: 3, t: 'barile', v: 0 }, { x: 6, y: 4, t: 'barile', v: 1 }, { x: 2, y: 4, t: 'decoro', v: 1 }], torce: [{ x: 3, y: 2, d: 0 }, { x: 5, y: 2, d: 0 }, { x: 2, y: 5, d: 3 }, { x: 6, y: 5, d: 1 }], muriFissi: mf }; })();
// Il teatrino dietro il muro: platea stretta, palco in fondo, lei appesa ai fili
const palco = (() => { const w = 7, h = 8, c = new Array(w * h).fill(1); for (let y = 2; y < 7; y++) for (let x = 1; x < 6; x++) c[y * w + x] = 0; const mf = {}, F = ['sipario', 'fondalea', 'fondaleb', 'fondalec', 'sipario']; for (let x = 1; x < 6; x++) mf[x + ',1,2'] = mf[x + ',1,0'] = F[x - 1];
  return { w, h, c, visto: new Array(w * h).fill(1), guardie: [], cose: [{ x: 1.78, y: 1.6, t: 'fili' }], torce: [{ x: 1, y: 3, d: 3 }, { x: 5, y: 3, d: 1 }, { x: 1, y: 5, d: 3 }, { x: 5, y: 5, d: 1 }], muriFissi: mf }; })();
// La sala operatoria: piastrelle, barattoli, il tavolo in fondo con il dottore legato
const stanzone = (muri, cose, torce) => { const w = 7, h = 8, c = new Array(w * h).fill(1); for (let y = 2; y < 7; y++) for (let x = 1; x < 6; x++) c[y * w + x] = 0; const mf = {}; for (let x = 1; x < 6; x++) mf[x + ',1,2'] = mf[x + ',1,0'] = muri[x - 1]; return { w, h, c, visto: new Array(w * h).fill(1), guardie: [], cose, torce, muriFissi: mf }; };
const SCENE = {
  teatro: { m: palco, zona: 4, musica: 'teatro', tende: 1, fx: 'applausi' },
  lab: { m: stanzone(['ampolle', 'lavagna', 'lavagna', 'ampolle', 'ampolle'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'alambicco' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 6, musica: 'lab', fx: 'scoppio' },
  galleria: { m: stanzone(['quadri', 'galleria', 'quadri', 'quadri', 'galleria'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'tela' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 8, musica: 'galleria', fx: 'cornice' },
  server: { m: stanzone(['server', 'schermi', 'schermi', 'server', 'server'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'server' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 7, musica: 'server', fx: 'bug' },
  bisca: { m: stanzone(['bottiglieo', 'osteria', 'osteria', 'osteria', 'bottiglieo'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'tavolino' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 15, musica: 'bisca', fx: 'carte' },
  stoffe: { m: stanzone(['stoffe', 'sipario', 'stoffe', 'sipario', 'stoffe'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'macchina' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 17, musica: 'stoffe', fx: 'cucito' },
  pozzofondo: { m: stanzone(['roccia', 'roccia2', 'roccia', 'roccia2', 'roccia'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'fondopozzo' }], [{ x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 16, musica: 'pozzofondo', fx: 'cadente' },
  viabuia: { m: stanzone(['mattoni', 'mattoni3', 'mattoni', 'mattoni2', 'mattoni4'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'viaspenta' }], [{ x: 2, y: 2, d: 0 }]), zona: 31, musica: 'viabuia', fx: 'lume' },
  corridoione: { m: stanzone(['porta', 'porta', 'porta', 'porta', 'porta'], [{ x: 1.95, y: 1.9, t: 'altare', ev: 'portachiusa' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 32, musica: 'corridoione', fx: 'mandata' },
  sala: { m: stanzone(['barattoli', 'piastrelle', 'piastrelle', 'piastrelle', 'barattoli'], [{ x: 1.95, y: 1.85, t: 'lettino' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 5, musica: 'sala', fx: 'sega' },
};
const scenaDi = g => g && SCENE[g.scena || (g.teatro ? 'teatro' : '')];
// chi c'è stasera all'osteria: due davanti ai lati dell'oste, gli altri dietro
const POSTI = [[4.9, 3.05], [3.1, 3.05], [4.66, 2.05], [3.34, 2.05]];
function osteria(frase) {
  S.stato = 'osteria'; S.b = S.g = S.vis = null; S.cam = { x: 4, y: 5, a: 0 }; el.alto.hidden = true; el.mini.hidden = true; el.riga.classList.remove('su'); if (!el.foglio.hidden) { S.foglio = null; chiudi(); }
  const M = S.M, P = S.P; TRO.guarda(); suono.musica('osteria'); const scegli = l => l[Math.random() * l.length | 0];
  const amici = Object.keys(PERSONAGGI).filter(id => M.liberi[id] && VOCI[id]).sort(() => Math.random() - 0.5); taverna.cose = taverna.cose.filter(c => !c.amico); amici.slice(0, 4).forEach((id, k) => taverna.cose.push({ x: POSTI[k][0], y: POSTI[k][1], t: id, amico: 1 }));
  const persi = Object.keys(VOCI).filter(id => !M.liberi[id] && VOCI[id].indizi && (!SBLOCCHI[id]?.dopo || M.vittorie)); if (!frase) { S.parla = null; if (M.garzoni === 0) frase = OSTE.primo; else if (S.frase) frase = S.frase; else if (amici.length && Math.random() < 0.5) frase = scegli(VOCI[S.parla = amici[0]].osteria); else if (persi.length && M.garzoni > 1 && Math.random() < 0.45) frase = scegli(VOCI[scegli(persi)].indizi); else frase = scegli(OSTE.caso); } S.frase = frase;
  el.sopra.innerHTML = `<div class="titolo"><h1 data-a="titolo">Feccia</h1><p>${salva.inProva() ? 'Stanza di prova' : 'Nove piani di cantina. Qualcuno dice che non finisce lì.'}</p></div><div class="fumetto">${S.parla && VOCI[S.parla].osteria.includes(frase) ? `<b>${esc(PERSONAGGI[S.parla].n)}</b> ` : ''}${esc(frase)}</div>`;
  const grande = largo(), C0 = P ? null : G.sceltaDi(M, M.liberi?.[M.chi] ? M.chi : 'garzone'), chi0 = P ? P.chi : M.liberi?.[M.chi] ? M.chi : 'garzone';
  el.sotto.innerHTML = `${grande ? `<div class="palco oste"><div class="qui"></div><p class="ora">${P ? squadra(P).length > 1 ? `${squadra(P).map(p => esc(corto(p.chi))).join(' e ')} ti aspettano al ${nomePiano(P).toLowerCase()}` : `${esc(P.nome)} ti aspetta al ${nomePiano(P).toLowerCase()}` : `Scende ${esc(PERSONAGGI[chi0].n.replace(/^(Il|La) /, x => x.toLowerCase()))}`}</p></div>` : ''}<div class="vita"><span class="tappi">${ico('tappo', 32)}<span>${M.tappi} tappi</span></span><span class="nota" style="margin-left:auto">${M.vittorie ? `Vittorie: ${M.vittorie}` : M.record ? `Piano più basso: −${M.record}` : 'Garzone numero 1'}</span><button class="tondo" data-a="opzioni" aria-label="Opzioni">${ico('ingranaggio', 32)}</button></div>
  <div class="menu">${P ? `<button class="tasto forte grande" data-a="riprendi" autofocus>Riprendi la discesa<small>${esc(squadra(P).length > 1 ? squadra(P).map(p => corto(p.chi)).join(' e ') : P.nome)}, ${nomePiano(P).toLowerCase()}, ${esc(G.durezza(P).n)}</small></button>` : `<button class="tasto forte grande" data-a="scendi" autofocus>Scendi in cantina<small>scegli difficoltà e personaggio</small></button>`}
  <button class="tasto piano" data-a="vetrina">${ico('scudone', 32)}Vetrina<small>le armi trovate</small></button><button class="tasto piano" data-a="dispensa">${ico('brodo', 32)}Dispensa<small>spendi i tappi</small></button><button class="tasto piano" data-a="registro">${ico('registro', 32)}Registro<small>chi hai visto</small></button><button class="tasto piano" data-a="trofei">${ico('coppao', 32)}Trofei<small>${TRO.quota()}</small></button>${salva.inProva() ? '<button class="tasto piano scorc" data-a="prova">Scorciatoie e uscita</button>' : LIN.menu() + PORTA.tasto()}</div>`;
  misura(); if (grande) metti3d($('#sotto .palco .qui'), P || { chi: chi0, arma: { id: C0.arma, lv: 0, mod: [] }, mano: { id: C0.mano, lv: 0 }, incanto: C0.incanto ? { id: C0.incanto, lv: 0 } : null, doni: [], cimeli: [], forme: [], numero: M.garzoni + 1 }, { quieto: vista.quieto, giro: -0.35, nome: 'Chi scende' });
}
let colpetti = []; // cinque tocchi sul titolo aprono la stanza di prova
azioni.titolo = async () => { const t = performance.now(); colpetti = colpetti.filter(x => t - x < 2600); colpetti.push(t); if (colpetti.length < 5) return; colpetti = []; (await import('./prova.js')).apri(window.gioco, salva); };
const parti = () => { const c = coppiaDi(S.M); S.P = G.nuovaPartita(S.M, c ? { chi: c[0], due: c[1] } : {}); S.M.bossPrima = S.P.boss; TRO.parte(); for (const p of squadra(S.P)) for (const o of [p.arma, p.mano, p.incanto]) if (o) S.M.visti.armi[o.id] = 1; registra(true); S.foglio = null; if (!el.foglio.hidden) chiudi(); entra(true); };
azioni.scendi = () => { const M = S.M; if (!M.garzoni && !Object.keys(M.liberi).length) azioni.primaVolta(); else azioni.prepara(); };
// ----- la difficoltà: si sceglie prima di scendere, e vale per tutta la discesa -----
const apertaDiff = k => REGOLE.difficolta[k].id !== 'feccia' || TAC.aperta(), perTe = () => giusta(S.M, TAC.aperta()), diffOra = () => REGOLE.difficolta[S.M.diff != null && apertaDiff(S.M.diff) ? S.M.diff : S.M.garzoni ? 1 : 0];
const DICE = {
  facile: () => 'I nemici hanno meno vita e picchiano piano. La fiaschetta ridà di più. Porti su meno tappi.', normale: () => 'La cantina com\'è. Chi scende senza guardare cosa prende, di solito non risale.',
  difficile: () => 'Nemici più grossi e più cattivi. Qui le scelte contano sul serio. Tappi: quasi una volta e mezza.', aceto: () => 'La fiaschetta è piena d\'aceto: ti cura la metà. E dopo il quarto turno i nemici si infuriano, ogni turno di più. Tappi doppi.',
  feccia: () => 'Non sono più grossi: sono più furbi. Sanno come giochi, tengono da parte la mossa forte, e i più cattivi hanno contromosse per bloccarti. In fondo c\'è uno che si ricorda le mosse di tutti. Tappi tripli.',
};
const selettore = () => { const M = S.M, mia = perTe(), ora = M.diff = REGOLE.difficolta.indexOf(diffOra()), sa = Math.round(100 * quantoSa(M)); return `<div class="diffi" role="group" aria-label="Difficoltà">${REGOLE.difficolta.map((D, k) => { const ok = apertaDiff(k), v = Object.values(M.vinte?.[k] || {}).reduce((a, b) => a + b, 0); return `<button data-a="${ok ? 'diffi:' + k : 'appunti'}" aria-pressed="${k === ora}" class="d-${D.id}${ok ? '' : ' chiusa'}${k === mia ? ' tua' : ''}">${k === mia ? '<u>per te</u>' : ''}${ico('d_' + D.id, 48)}<b>${esc(D.n)}</b>${ok ? v ? `<small>${gli('record', 1.3)}${v}</small>` : '' : `<small>${sa}%</small>`}</button>`; }).join('')}</div><p class="nota" id="diceD">${DICE[diffOra().id]()}</p>${TAC.aperta() ? '<button class="tasto piano sapere" data-a="appunti">Cosa ha capito di te la cantina</button>' : ''}`; };
azioni.diffi = k => { S.M.diff = +k; registra(); for (const b of el.foglio.querySelectorAll('.diffi button')) b.setAttribute('aria-pressed', b.dataset.a === 'diffi:' + k); $('#diceD').textContent = DICE[REGOLE.difficolta[+k].id](); suono.fx('prendi'); for (const q of el.foglio.querySelectorAll('.aDiff')) q.textContent = REGOLE.difficolta[+k].n; };
azioni.primaVolta = () => foglio(`<div class="spazio"></div><h2>Quanto la vuoi cattiva?</h2><p style="font-size:18px">Si cambia a ogni discesa. Finché la dispensa è vuota, Facile non è per niente facile.</p>${selettore()}${PORTA.avviso()}<div class="righe chiudi"><button class="tasto piano" data-a="tornaOsteria">Indietro</button><button class="tasto forte" data-a="parti" autofocus>Scendi<small>a <span class="aDiff">${esc(diffOra().n)}</span></small></button></div>`);
azioni.parti = parti;
azioni.riprendi = () => entra(false);
// ----- prima di scendere: chi, con che arma, che Tecnica, che mancina, che incanto -----
azioni.prepara = () => {
  const M = S.M, chi = M.liberi[M.chi] ? M.chi : 'garzone', C = PERSONAGGI[chi], s = G.sceltaDi(M, chi), y = el.foglio.scrollTop;
  const P0 = { chi, arma: { id: s.arma, lv: 0, mod: [], ...(s.tec ? { tec: 1 } : {}) }, mano: { id: s.mano, lv: 0 }, incanto: s.incanto ? { id: s.incanto, lv: 0 } : null, doni: [], cimeli: [], oro: 0, hp: 60, hpMax: 60, numero: M.garzoni + 1, R: { s: 1 }, stat: {}, note: M.ricette || [] }, b = finto(P0), A = ARMI[s.arma];
  const fila = (slot, sel, vuoto) => { const T = { arma: ARMI, mano: MANI, incanto: INCANTI }[slot], ids = G.sceglibili(M, chi, slot).sort((a, b) => !!T[b].di - !!T[a].di); return `<div class="fila">${vuoto ? `<button data-a="scegli:${slot}:" aria-pressed="${!sel}" class="niente">Nessuno</button>` : ''}${ids.map(k => `<button data-a="scegli:${slot}:${k}" aria-pressed="${k === sel}" aria-label="${esc(T[k].n)}, ${RARITA[T[k].r || 0].toLowerCase()}" class="r${T[k].r || 0}">${stelle(T[k].r || 0)}${ico(k, 48)}</button>`).join('')}</div>`; };
  const tec = (k, d) => { const no = k && !M.maestria[s.arma]; return `<button class="tecn t-tecnica" data-a="scegli:tec:${k}" aria-pressed="${s.tec === k}" ${no ? 'disabled' : ''}>${no ? gli('lucchetto', 1.6) : tip('tecnica', 1.25)}<span><b>${esc(d.n)}</b><br>${no ? 'Batti un boss con quest\'arma per impararla.' : colora(d.t(b))}</span></button>`; };
  foglio(`<h2>Quanto la vuoi cattiva?</h2>${selettore()}${PORTA.avviso()}<h2>Chi scende?</h2>${DUE.modi(M)}${DUE.posti(M)}<div class="chi">${Object.values(PERSONAGGI).map(q => { const ok = q.id === 'garzone' || M.liberi[q.id]; return `<button data-a="${ok ? 'scegli:chi:' : 'indizio:'}${q.id}" aria-pressed="${q.id === chi}" class="${ok ? 'm' + maeDi(M, q.id).l : 'chiusa'}${coppiaDi(M)?.includes(q.id) && q.id !== chi ? ' insieme' : ''}">${ok ? volto(q.id, 1.25) : ritratto('mondo', q.fig, 1.25)}<b>${ok ? esc(q.n) : '???'}</b><small>${ok ? '' : 'Da trovare'}</small></button>`; }).join('')}</div>
  <div class="palco piccolo"><div class="qui"></div></div>
  <p class="nota" id="dice">«${esc(C.q)}» ${esc(C.t)}${C.classe ? ` <b>${esc(C.dice)}.</b>` : ''}</p>
  ${MAE.quadro(M, chi)}
  ${MEST.tuoi(chi)}
  <h3 class="t-arma">Arma</h3>${fila('arma', s.arma)}<div class="dett"><b class="nm">${esc(A.n)}</b><p class="stile">${esc(A.stile)}</p>${riga('colpo', A.colpo, b, 'colpo')}</div>
  <h3>Tecnica</h3><div class="opz">${tec(0, A.tecnica)}${A.tecnica2 ? tec(1, A.tecnica2) : ''}</div>
  <h3>Mancina</h3>${fila('mano', s.mano)}<div class="dett"><b class="nm">${esc(MANI[s.mano].n)}</b>${riga('mano', MANI[s.mano].usa1, b, 'mano')}</div>
  <h3>Incanto</h3>${fila('incanto', s.incanto, 1)}${s.incanto ? `<div class="dett"><b class="nm">${esc(INCANTI[s.incanto].n)}</b>${riga('incanto', INCANTI[s.incanto].usa1, b, 'incanto')}</div>` : '<p class="nota">Senza incanto parti lo stesso: laggiù se ne trovano. Per averne uno dall\'inizio, guarda le missioni in vetrina.</p>'}
  ${C.sempre ? `<h3>Solo suo</h3><div class="dett"><b class="nm">${esc(C.sempre.n)}</b><span class="mv t-sempre">${ico(C.sempre.og, 32)}<span>${colora(C.sempre.t(b))}</span></span></div>` : ''}
  <div class="righe chiudi"><button class="tasto piano" data-a="tornaOsteria">Indietro</button><button class="tasto forte" data-a="parti">Scendi<small>a <span class="aDiff">${esc(diffOra().n)}</span></small></button></div>`);
  el.foglio.scrollTop = S.rifa ? y : 0; S.rifa = 0;
  metti3d($('.palco .qui'), { ...P0, ...(C.inizio?.(M) || {}) }, { quieto: vista.quieto, nome: `${C.n} con ${A.n}`, riserva: ritratto('mondo', C.fig, 2.4), tocca: q => { if (q?.k === 'arma') corpo3d().mostra('arma', q.id); } });
};
azioni.indizio = id => { $('#dice').innerHTML = `<b>Da trovare.</b> ${esc(PERSONAGGI[id].dove)}`; };
azioni.scegli = (slot, id) => {
  const M = S.M; if (slot === 'chi') { if (id !== 'garzone' && !M.liberi[id]) return; if (!DUE.scegliChi(M, id)) M.chi = id; else S.rifa = 1; } else { const chi = M.liberi[M.chi] ? M.chi : 'garzone', s = G.sceltaDi(M, chi); if (slot === 'tec') s.tec = +id; else { s[slot] = id || null; if (slot === 'arma') s.tec = 0; } M.scelte[chi] = s; }
  registra(); S.rifa = slot !== 'chi' || S.rifa; azioni.prepara();
};
// ----- la vetrina: tutto quello che si è trovato, e cosa manca per tenerlo -----
const tappe = id => `<div class="tappe"><b>Missione in tre tappe.</b> <span>Va avanti da una discesa all'altra.</span>${impresa1(id).passi.map((x, k) => { const f = G.fatto(S.M, id, k), si = f >= x.n; return `<div class="${si ? 'si' : ''}">${gli(si ? 'spunta' : 'bandiera', 1.6)}<div>${esc(x.t)}<div class="prog"><i style="width:${f / x.n * 100}%"></i><span>${f} su ${x.n}</span></div></div></div>`; }).join('')}</div>`;
azioni.vetrina = (cap = 'arma', sel) => {
  const M = S.M, V = M.visti.armi, T = { arma: ARMI, mano: MANI, incanto: INCANTI }, N = { arma: 'Armi', mano: 'Mancine', incanto: 'Incanti' }; if (!T[cap]) cap = 'arma'; if (typeof sel !== 'string') sel = null;
  const lista = Object.keys(T[cap]).filter(k => !T[cap][k].di || M.liberi[T[cap][k].di]).sort((a, b) => (T[cap][a].r || 0) - (T[cap][b].r || 0)), noto = k => V[k] || !mitica(k) && G.sbloccato(M, k), vere = lista.filter(k => !mitica(k)), mie = vere.filter(k => G.sbloccato(M, k)).length, coppia = k => FUSIONI[k].da.map(x => esc(ARMI[x].n)), nasce = k => V[k] ? coppia(k).join(' e ') : FUSIONI[k].da.some(x => V[x]) ? `${esc(ARMI[FUSIONI[k].da.find(x => V[x])].n)} e un'altra arma sua` : 'due armi sue che stanno bene insieme';
  let det = '<p class="nota">Quelli con la spunta sono tuoi: li scegli prima di scendere. Tocca un attrezzo per vedere cosa fa e come tenerlo.</p>';
  if (sel && T[cap][sel]) {
    const d = T[cap][sel], mio = G.sbloccato(M, sel), q = impresaDi(sel), fatto = G.quanto(M, sel), chi = Object.values(PERSONAGGI).filter(p => (p.id === 'garzone' || M.liberi[p.id]) && diClasse(p.id, d)).map(p => p.n);
    if (mitica(sel) && !noto(sel)) det = `<p class="nota">È mitica, del ${esc(PERSONAGGI[d.di].n)}. Non si trova: la fonde l'oste, quando scende in cantina, da ${nasce(sel)}.</p>`;
    else if (!noto(sel) && q.passi) det = `<div class="voce">${ico(sel, 64)}<div><b>${esc(d.n)}</b><p>${esc(d.stile)}</p><p class="nota">${RARITA[d.r]}, solo per ${esc(PERSONAGGI[d.di].n[0].toLowerCase() + PERSONAGGI[d.di].n.slice(1))}. Puoi trovarla laggiù, oppure guadagnartela.</p></div></div>${tappe(sel)}`;
    else if (!noto(sel)) det = `<p class="nota">Non l'hai ancora trovato. ${['È comune: prima o poi salta fuori.', 'È raro.', 'È epico: esce più spesso in fondo.', 'È leggendario. Buona fortuna.'][d.r || 0]}</p>`;
    else {
      const P0 = { chi: d.di || 'garzone', arma: { id: cap === 'arma' ? sel : d.di ? PERSONAGGI[d.di].arma : 'falcetto', lv: 0, mod: [] }, mano: { id: cap === 'mano' ? sel : 'coperchio', lv: 0 }, incanto: { id: cap === 'incanto' ? sel : 'sale', lv: 0 }, doni: [], cimeli: [], oro: 0, hp: 60, hpMax: 60, numero: M.garzoni + 1, R: { s: 1 }, stat: {} }, b = finto(P0);
      det = cartaPotere(P0, { tipo: cap, og: sel, eti: FAMIGLIE[d.tipo], su: '', fam: chipFam(null, cap, sel), nome: d.n, rar: d.r || 0, testo: cap === 'arma' ? schedaArma(P0, P0.arma) + (d.tecnica2 ? M.maestria[sel] ? riga('tecnica', d.tecnica2, b, 'tecnica') : `<p class="nota chius">${gli('lucchetto', 1.5)} Seconda Tecnica: batti un boss con quest'arma.</p>` : '') : `<p>${colora(d.usa1.t(b))}</p>` })
        + (mitica(sel) ? `<div class="impresa fatta">${gli('stella', 2)}<div><b>Nasce dall'oste.</b> Portagli insieme ${nasce(sel)}.</div></div>` : `<div class="impresa ${mio ? 'fatta' : ''}">${gli(mio ? 'spunta' : 'bandiera', 2)}<div>${mio ? '<b>È tuo.</b> Lo scegli prima di scendere.' : q.passi ? tappe(sel) : `<b>Missione.</b> ${esc(q.t)}${q.n > 1 ? `<div class="prog"><i style="width:${fatto / q.n * 100}%"></i><span>${fatto} su ${q.n}</span></div>` : ''}`}${chi.length ? `<small>Per ${esc(chi.map(n => n[0].toLowerCase() + n.slice(1)).join(' e '))}</small>` : ''}</div></div>`);
    }
  }
  foglio(`<h2>La vetrina</h2><div class="righe tre">${Object.keys(N).map(k => `<button class="tasto ${k === cap ? '' : 'piano'}" data-a="vetrina:${k}">${N[k]}</button>`).join('')}</div><p class="nota">${vere.filter(noto).length} su ${vere.length} trovati, ${mie} ${mie === 1 ? 'tuo' : 'tuoi'}.</p>${det.startsWith('<p') ? `<div class="dett">${det}</div>` : `<div class="espo">${det}</div>`}
  <div class="griglia grandi">${lista.map(k => `<button data-a="vetrina:${cap}:${k}" class="${noto(k) ? '' : 'ignoto'} r${T[cap][k].r || 0}" aria-pressed="${k === sel}" aria-label="${noto(k) ? esc(T[cap][k].n) : 'Non ancora trovato'}">${stelle(T[cap][k].r || 0)}${ico(k, 48)}${noto(k) ? gli(mitica(k) ? 'stella' : G.sbloccato(M, k) ? 'spunta' : 'bandiera', 1.6) : ''}</button>`).join('')}</div><div class="piede"><button class="tasto piano" data-a="${S.stato === 'osteria' ? 'tornaOsteria' : 'chiudi'}">Indietro</button></div>`);
};
azioni.tornaOsteria = () => { S.foglio = null; chiudi(); osteria(S.frase); };
azioni.registro = (cap, sel) => {
  if (!['nemici', 'doni', 'cimeli'].includes(cap)) cap = 'nemici'; // dal pulsante dell'osteria arriva il pulsante stesso
  const V = S.M.visti, L = { nemici: Object.keys(NEMICI), doni: Object.keys(DONI), cimeli: Object.keys(CIMELI).filter(k => !CIMELI[k].di || CIMELI[k].patto || S.M.liberi[CIMELI[k].di]) }, N = { nemici: 'Nemici', doni: 'Doni', cimeli: 'Cimeli' }, lista = L[cap], visti = lista.filter(k => V[cap][k]).length;
  if (typeof sel !== 'string') sel = null; let det = '<p class="nota">Qui resta scritto tutto quello che incontri. Tocca una casella già scoperta per rileggerla.</p>';
  if (sel && V[cap][sel]) {
    if (cap === 'nemici') { const n = NEMICI[sel]; det = `<div class="testa">${inPosa(sel)}<div><h3>${esc(n.n)}</h3><p>${esc(n.d)}</p>${n.regola ? `<p>${colora(n.regola)}</p>` : ''}<p>Battuto ${V.nemici[sel]} ${V.nemici[sel] === 1 ? 'volta' : 'volte'}.</p></div></div>`; }
    else if (cap === 'doni') { const d = DONI[sel]; det = cartaPotere(null, scheda(null, { k: 'dono', id: sel, r: d.leg || d.duo ? 3 : 0 }), { ramo: true }); }
    else det = cartaPotere(null, scheda(null, { k: 'cimelio', id: sel }));
  }
  const pic = k => cap === 'nemici' ? null : cap === 'doni' ? 'b_' + (DONI[k].sp || DONI[k].duo[0]) : k;
  foglio(`<h2>Il registro</h2><div class="righe tre">${Object.keys(N).map(k => `<button class="tasto ${k === cap ? '' : 'piano'}" data-a="registro:${k}">${N[k]}</button>`).join('')}</div><p class="nota">${visti} su ${lista.length} scoperti</p><div class="dett">${det}</div>
  <div class="griglia">${lista.map(k => { const v = V[cap][k]; return `<button data-a="registro:${cap}:${k}" class="${v ? '' : 'ignoto'} ${cap === 'doni' ? 't-' + (DONI[k].slot || 'sempre') : cap === 'cimeli' ? 't-sempre' : ''}" ${v ? '' : 'disabled'} aria-pressed="${k === sel}" aria-label="${v ? esc((NEMICI[k] || DONI[k] || CIMELI[k]).n) : 'Non ancora scoperto'}">${cap === 'nemici' ? `<canvas width="${ATL.nemici[k][2]}" height="${ATL.nemici[k][3]}" data-n="${k}" style="max-width:48px;max-height:48px"></canvas>` : ico(pic(k), 32)}</button>`; }).join('')}</div>${S.stato === 'osteria' ? '<button class="tasto piano" data-a="appunti">Cosa ha capito di te la cantina</button>' : ''}<div class="piede"><button class="tasto piano" data-a="${S.stato === 'osteria' ? 'tornaOsteria' : 'chiudi'}">Indietro</button></div>`);
  el.foglio.querySelectorAll('canvas[data-n]').forEach(c => disegnaSu(c, 'nemici', c.dataset.n, 0));
};
azioni.chiudi = () => chiudi();
const SCELTE = [
  ['Testo', [['testo', 'Carattere delle descrizioni', [['chiaro', 'Chiaro'], ['pixel', 'Pixel']]], ['grande', 'Grandezza', [[0, 'Normale'], [1, 'Grande'], [2, 'Enorme']]]]],
  ['Grafica', [['disegni', 'Disegni', [[2, 'Definiti'], [1, 'Pixel grossi']]], ['luci', 'Luci', [[1, 'Sfumate'], [0, 'A puntini']]], ['lume', 'Luminosità', [[0, 'Bassa'], [1, 'Media'], [2, 'Alta'], [3, 'Massima']]], ['effetti', 'Effetti e scossoni', [[1, 'Pieni'], [0, 'Pochi']]], ['crt', 'Schermo da sala giochi', [[0, 'No'], [1, 'Sì']]], ['fps', 'Batteria', [[60, 'Più fluido'], [30, 'Risparmia']]]]],
  ['Audio', [['musica', 'Musica', 'vol'], ['suoni', 'Effetti sonori', 'vol']]],
  ['Gioco', [['lato', 'Come vedi gli scontri', [[1, 'Di lato'], [0, 'Dai tuoi occhi']]], ['comandi', 'Tasti delle mosse', [[0, 'Grandi'], [1, 'Compatti'], [2, 'Minimi']]], ['veloce', 'Scontri', [[0, 'Normali'], [1, 'Veloci'], [2, 'Lampo']]], ['vibra', 'Vibrazione', [[0, 'No'], [1, 'Sì']]]]],
];
azioni.opzioni = da => { // in alto resta la scena vera, così ogni scelta si vede subito
  if (typeof da === 'string') S.da = da; else if (da) S.da = null; const i = S.M.imp, M = S.M, y = $('.pann')?.scrollTop || 0, fuori = S.stato === 'osteria';
  const riga = ([k, n, v]) => k === 'vibra' && !navigator.vibrate ? '' : `<div class="imp" role="group" aria-label="${n}"><span>${n}</span>${v === 'vol' ? `<div class="vol">${[0, 1, 2, 3, 4, 5].map(q => `<button data-a="cambia:${k}:${q}" aria-pressed="${i[k] === q}" class="${q && q <= i[k] ? 'pieno' : ''}" aria-label="${q ? `Volume ${q} su 5` : 'Muto'}">${q ? `<i style="height:${4 + q * 5}px"></i>` : 'No'}</button>`).join('')}</div>` : `<div class="seg">${v.map(([q, t]) => `<button data-a="cambia:${k}:${q}" aria-pressed="${String(i[k]) === String(q) || (k === 'disegni' && q === vista.R)}">${t}</button>`).join('')}</div>`}</div>`;
  const prova = { tipo: 'colpo', eti: 'Colpo', su: S.P ? ARMI[S.P.arma.id].colpo.n : 'Fendente', nome: 'Lama rovente', rar: 1, testo: `<p>${colora('Dà Brucia 3 al nemico.')}</p>` };
  foglio(`<div class="vetrina"><h2>Impostazioni</h2><p class="nota">Versione del ${VERSIONE}</p></div><div class="pann">${SCELTE.map(([t, r]) => `<h3>${t}</h3>${r.map(riga).join('')}${t === 'Testo' ? `<p class="nota">Le carte le leggerai così:</p>${cartaPotere(S.P, prova)}` : ''}`).join('')}
  ${salva.inProva() ? '' : '<h3>Partita</h3><button class="tasto piano" data-a="porta:opzioni">Porta via la partita<small>un codice per riprenderla ovunque</small></button>'}
  <h3 class="condividi">Condividi</h3><p class="nota condividi">Manda il link a chi vuoi: ognuno gioca la sua partita.</p><div class="condividi">${CASA ? '<button class="tasto piano" data-a="mandaLink">Manda il link</button>' : '<claude-share></claude-share>'}</div>
  ${fuori ? '' : salva.inProva() ? '<button class="tasto forte" data-a="prova">Cambia personaggio o nemico</button>' : '<button class="tasto forte" data-a="molla">Abbandona la discesa</button>'}<div class="piede"><button class="tasto piano" data-a="${fuori ? 'tornaOsteria' : S.da === 'zaino' ? 'zaino' : 'chiudi'}">Indietro</button></div></div>`, { vivo: 1 });
  $('.pann').scrollTop = y;
};
azioni.cambia = async (k, v) => { const i = S.M.imp; i[k] = k === 'testo' ? v : +v; if (k === 'disegni') { i.scelto = 1; const h = $('.vetrina h2'); if (+v === 2 && h) h.textContent = 'Carico i disegni…'; } if (k === 'vibra') vibra(40); await vesti(); if (k === 'lato') { i.latoSi = +v; pesaL = rigaL = frenaL = 0; /* l'hai scelto tu: il gioco non ti cambia più la vista */ if (S.stato === 'scontro' && S.vis) { if (i.lato) await mettiDiLato(); else dagliOcchi(); hud(); } } registra(); if (S.foglio?.vivo) azioni.opzioni(); if (k === 'suoni') suono.fx('colpito', 12); };
azioni.molla = () => foglio(`<div class="spazio"></div><h2>Torni su?</h2><p>${esc(S.P.nome)} ${S.P.giaVinta ? 'risale con la bottiglia. La cantina l\'hai svuotata: conta come vittoria.' : 'lascia tutto e risale. Tieni i tappi guadagnati finora, ma la discesa finisce qui.'}</p><div class="righe"><button class="tasto piano" data-a="chiudi">No, resto</button><button class="tasto forte" data-a="mollaSi">Sì, torno su</button></div><div class="spazio"></div>`);
azioni.mollaSi = () => finePartita(!!S.P?.giaVinta, 1);

// ================= ESPLORAZIONE =================
function entra(nuova) {
  const P = S.P; S.stato = 'esplora'; S.b = S.g = S.vis = null; S.occupato = false; el.sopra.innerHTML = ''; el.alto.hidden = false; S.cam = { x: P.pos.x, y: P.pos.y, a: P.pos.d * Math.PI / 2 }; vista.att.clear();
  if (!el.foglio.hidden) { S.foglio = null; chiudi(); }
  barraAlta(); pannelloEsplora(); mini(); musicaPiano(); misura();
  if (nuova) { const L = posto(P); if (P.piano > 1 && P.piano % 3 === 1) cartello(L.n, L.d); else cartello(nomePiano(P), L.piani ? L.d : L.n); if (P.piano === 1 && !S.M.consigli.passi) { S.M.consigli.passi = 1; setTimeout(() => dici('Usa le frecce, oppure tocca la scena. Ogni scontro dà monete ed EXP, e a ogni livello scegli una ricompensa. Le scale sono sempre in alto sulla mappa.', 6200), 1500); } }
  if (S.M.imp.lato) precarica(P.mappa.guardie.filter(g => !g.fatta).flatMap(g => [...g.ids, ...SCO.figure(g)])).then(() => S.P === P && S.stato === 'esplora' && vista.lato.vesti(squadra(P))).catch(() => { });
  if (S.M.imp.lato && !pesaL && AMB[P.mappa.amb ?? posto(P).amb]?.stile > 1) vista.passeggia.prepara(P.mappa.guardie.flatMap(g => g.ids).concat(Object.values(AMB[posto(P).amb].cose || {}).map(q => q[0]), P.diviso ? [P.diviso] : [])).catch(() => { }); else vista.passeggia.on = false;
  const av = nuova && avvisoDi(P.mappa); if (av) setTimeout(() => dici(av, 4200), 1700);
  if (P.scontro) return riprendiScontro();
  if (P.sospeso) { const s = P.sospeso; if (s.tipo === 'premio') mostraPremio(s.pr); else if (s.tipo === 'evento') mostraEvento(s.ev, s.x, s.y); else if (s.tipo === 'pezzi') COMP.tavolo(s.ids, s.poi); else P.sospeso = null; } else seguito();
}
const musicaPiano = () => suono.musica(S.P.mappa.stanza ? STANZE[S.P.mappa.stanza].musica : S.P.mappa.boss && S.P.mappa.guardie.some(g => g.tipo === 'boss' && !g.fatta) ? 'attesa' : posto(S.P).musica);
function barraAlta() { const P = S.P; CARV.tacca(); $('#pianoN').textContent = nomePiano(P); $('#zonaN').innerHTML = (P.ruolo ? `<button data-a="ruolo" aria-label="${esc(nomeRuolo(P))}">${ico('r_' + P.ruolo, 32)}</button>` : '') + (P.forme || []).map(f => `<button data-a="forma:${f}" aria-label="${esc(FORME[f].n)}">${ico('f_' + f, 32)}</button>`).join('') || (P.ruolo ? '' : esc(P.mappa.stanza ? STANZE[P.mappa.stanza].n : posto(P).n)); vista.forma = P.forme || []; $('#oro').innerHTML = ico('oro', 24) + P.oro; $('#bZaino').innerHTML = ico(LIN.mioDi(P).arma.id, 32); }
const barraVita = (hp, max, gd, nome) => `<div class="barra" role="img" aria-label="Vita ${hp} su ${max}${gd ? `, Guardia ${gd}` : ''}"><i class="dopo" style="width:${hp / max * 100}%"></i><i style="width:${hp / max * 100}%"></i><span>${nome ? `<b class="chie">${esc(nome)}</b>` : ''}${hp} / ${max}</span>${gd ? `<div class="guard">${gli('guardia', 3)}<em>${gd}</em></div>` : ''}</div>`;
const tastoFiasca = P => `<button class="fiaschetta" data-a="bevi" ${P.fiasca.n && P.hp < P.hpMax && !S.b?.contra('tappo') ? '' : 'disabled'} aria-label="Bevi dalla fiaschetta: recuperi il ${Math.round(G.durezza(P).sorso * 100)}% della vita. Sorsi rimasti: ${P.fiasca.n}">${ico('fiaschetta', 32)}${P.fiasca.n}</button>`;
// Livello ed EXP, sotto la vita. Dopo uno scontro parte da com'era prima e si riempie davanti a te
const barraEsp = P => { const q = S.espPrima || P, n = G.serveExp(q.liv); return `<div class="esp" role="img" aria-label="Livello ${P.liv}, EXP ${Math.round(P.exp)} su ${G.serveExp(P.liv)}"><b>Livello ${q.liv}</b><span><i style="width:${q.exp / n * 100}%"></i></span><em>${Math.round(q.exp)}/${n}</em></div>`; };
function riempiEsp(su) { const P = S.P, e = $('.esp'); S.espPrima = null; if (e) requestAnimationFrame(() => requestAnimationFrame(() => { const n = G.serveExp(P.liv); e.classList.toggle('su', su); e.querySelector('i').style.width = su ? '100%' : P.exp / n * 100 + '%'; if (!su) e.querySelector('em').textContent = `${Math.round(P.exp)}/${n}`; })); }
const FR = { su: 'M7 1h2v2h2v2h2v2h2v3h-4v5H5v-5H1V7h2V5h2V3h2z', sx: 'M6 1h3v3h4v2h2v8h-3V8H9v3H6V9H4V7H2V5h2V3h2z', dx: 'M10 1H7v3H3v2H1v8h3V8h3v3h3V9h2V7h2V5h-2V3h-2z', giu: 'M7 15h2v-2h2v-2h2V9h2V6h-4V1H5v5H1v3h2v2h2v2h2z' };
const fr = k => `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="${FR[k]}"/></svg>`;
// Nana: seduta sul bordo del pannello quando è con te
const conNana = P => P.chi === 'diva' || (P.nana && !P.mappa.cose.some(k => k.ev === 'muro' && !k.via));
azioni.miao = () => { suono.fx('miao'); S.beata = performance.now() + 1500; };
// Le due porte: quante probabilità ha ognuna di aprirsi quando batti chi sorveglia le scale
const segno = n => (n > 0 ? '+' : '−') + Math.abs(n) + '%';
const righaPorte = P => { const [r, b] = ago(P), f = attivo(P), q = patti(P); return `<button class="ago" data-a="porte" aria-label="Porta rossa ${r} per cento, porta bianca ${b} per cento. Tocca per sapere come si muovono"><b class="r">${gli('corna', 1.5)}${r}%</b><span><i class="r" style="width:${r}%"></i><i class="b" style="width:${b}%"></i></span><b class="b">${q.d ? 'chiusa' : b + '%'}${gli('aureola', 1.5)}</b></button>${f ? `<p class="fiore">${ico(f.id, 32)}<span><b>Fioretto.</b> ${esc(FIORETTI[f.k].n)}</span></p>` : ''}`; };
const chipAgo = (P, a) => { if (!a) return ''; const b = patti(P).d ? 0 : a[1]; return a[0] || b ? `<span class="spo">${a[0] ? `<i class="r">${gli('corna', 1.2)}${segno(a[0])}</i>` : ''}${b ? `<i class="b">${gli('aureola', 1.2)}${segno(b)}</i>` : ''}</span>` : ''; };
const chipDote = k => `<span class="dote" style="--d:${DOTI[k].col}">${gli('c_' + k, 1.4)}${DOTI[k].n} <em>riesce ${riesce(S.P, k)}%</em></span>`;
const avvisi = () => { const l = S.P?.avvisi; if (!l?.length || S.stato !== 'esplora') return; if (!el.foglio.hidden) { setTimeout(avvisi, 500); return; } const x = l.shift(); registra(); suono.fx(/rotto/.test(x) ? 'ahi' : 'raro'); dici(x, 4200); pannelloEsplora(); if (l.length) setTimeout(avvisi, 4300); };
azioni.porte = () => {
  const P = S.P, q = patti(P), [r, b] = ago(P), f = P.fioretto, giri = q.log.slice(-7).reverse();
  foglio(`<h2>Le porte</h2><p>Batti chi sorveglia le scale, e può aprirsi una porta. Una sola: quale, lo decide quello che fai.</p><div class="due"><div class="r">${ritratto('mondo', 'ev_portarossa', 1.5)}<b>${r}%</b><small>Rossa</small></div><div class="b">${ritratto('mondo', 'ev_portabianca', 1.5)}<b>${b}%</b><small>${q.d ? 'Chiusa' : 'Bianca'}</small></div></div>
  ${f ? `<p class="fiore">${ico(f.id, 32)}<span><b>Fioretto${f.piano > P.piano ? ' per il prossimo piano' : ''}.</b> ${esc(FIORETTI[f.k].n)}. Se lo rompi si riprendono ${esc(CIMELI[f.id].n)}.</span></p>` : ''}
  ${portePiu(P)}${giri.length ? `<h3>Cosa le ha mosse</h3><div class="giri">${giri.map(([a, c, t]) => `<div><span>${esc(t)}</span>${chipAgo(P, [a, c])}</div>`).join('')}</div>` : ''}
  <h3 class="r">Dietro la rossa</h3><p>C'è il Ragioniere: tre cose molto forti, da pagare in vita massima. Sale se vinci uno scontro senza un graffio, se rubi, se finisci chi si arrende.</p>
  <h3 class="b">Dietro la bianca</h3><p>${q.d ? 'Hai firmato con il diavolo: per questa discesa gli angeli non aprono più.' : 'C\'è il Turnista: una cosa forte, gratis. In cambio fai un fioretto, cioè una regola che vale per un piano. Sale se aiuti, liberi, risparmi, fai l\'elemosina, e se dici di no al diavolo. Dopo un patto col diavolo non si apre più.'}</p>
  <p class="nota">Con tre patti del diavolo, o due regali degli angeli, ti trasformi. E battuto il boss del nono piano, chi ha firmato almeno un patto può scendere ancora. Per gli altri c'è sempre l'ascensore.</p><div class="piede"><button class="tasto piano" data-a="chiudi">Chiudi</button></div>`);
};
function libereLeScale(giri = 0) { // le prime volte: battuto chi le sorveglia, dice dove andare
  const P = S.P, k = P?.mappa.cose.find(c => c.t === 'scale'); if (!k || S.stato !== 'esplora' || (S.M.consigli.scale || 0) > 1 || S.dette === P.piano || giri > 400 || !strada(P.mappa, P.pos.x, P.pos.y, k.x, k.y)?.length) return; if (!el.foglio.hidden || S.occupato) { setTimeout(() => libereLeScale(giri + 1), 450); return; }
  S.dette = P.piano; S.M.consigli.scale = (S.M.consigli.scale || 0) + 1; registra(); setTimeout(() => dici('Le scale sono libere. Apri la mappa e tocca il punto chiaro: ci vai da solo.', 4600), 700);
}
function annunciaPorta(k, giri = 0) { // aspetta che si chiudano premi e livelli, poi lo dice
  if (!k || S.stato !== 'esplora' || k.via || giri > 400) return; if (!el.foglio.hidden || S.occupato) { setTimeout(() => annunciaPorta(k, giri + 1), 450); return; }
  const d = k.v === 'd', prima = !S.M.consigli['porta' + k.v]; S.M.consigli['porta' + k.v] = 1; registra(); suono.fx(d ? 'cupo' : 'raro'); if (!vista.quieto) vista.velo = { c: d ? [120, 14, 20] : [255, 250, 225], f: 0.55, t: 0, d: 700 }; vibra(60); mini(); cartello(d ? 'Una porta rossa' : 'Una porta bianca', 'vicino alle scale');
  if (prima) setTimeout(() => dici(d ? 'Dietro c\'è qualcuno che vende cose fortissime. Non accetta monete.' : 'Dietro c\'è qualcuno che regala. In cambio vuole un fioretto.', 4200), 2100);
}
// dentro: chi vende, chi regala
const PAROLE = { d: ['«Si accomodi. Qui il tempo si fattura a parte.»', '«Firma, sigla, firma. Poi ne parliamo.»', '«Ancora lei! Le ho tenuto il solito tasso.»', '«La vita massima è un concetto superato.»'], a: ['«Oh! Un cliente! Cioè, un\'anima. Cioè, buonasera.»', '«Dalle botti evapora sempre un po\' di vino. Qualcuno dovrà pur berlo.»', '«Prendine una. UNA. Le ho contate. Due volte, perché la prima ballavano.»', '«Non dovrei stare qui. Non dovresti neanche tu. Salute.»'] };
function mostraPatto(solo) {
  const P = S.P, m = P.mappa, d = m.stanza === 'd', l = m.offerte.map((o, i) => [o, i]).filter(([o, i]) => !o.preso && (solo == null || i === solo)); for (const [o] of l) segna({ k: 'cimelio', id: o.id }); m.parla ??= Math.random() * PAROLE[m.stanza].length | 0;
  const detto = m.presi ? d ? '«Un piacere fare affari con lei. Per me, intendo.»' : '«Ecco. Adesso però il fioretto lo fai davvero, eh.»' : PAROLE[m.stanza][m.parla];
  foglio(`<div class="spazio"></div><div class="testa patto ${m.stanza}">${ritratto('mondo', STANZE[m.stanza].chi, 1.6)}<div><h2>${d ? 'Il Ragioniere' : 'Il Turnista'}</h2><p>${esc(detto)}</p></div></div>${d && l.length ? `<p class="nota">Hai ${P.hpMax} di vita massima. Quella che lasci qui non torna.</p>` : ''}${l.length && !(m.presi && !d) ? DUE.perChi(d ? 'Chi firma?' : 'Chi la prende?') : ''}<div class="opz">${l.map(([o, i]) => { const q = scheda(P, { k: 'cimelio', id: o.id }), no = d && !chiede(P, o); if (!d) q.nota = `Fioretto per il prossimo piano: ${FIORETTI[o.f].n[0].toLowerCase() + FIORETTI[o.f].n.slice(1)}`; return cartaPotere(P, q, { attr: `data-a="patto:${i}" ${no ? 'disabled' : ''}`, coda: d ? `<span class="prezzo vita">${gli('cuore', 1.8)}−${o.c} vita massima</span>` : '' }); }).join('') || `<p>${d ? '«Ho finito tutto. Torni quando ha altra vita da buttare.»' : m.presi ? 'Il resto è sparito nella nuvola.' : '«Per te non ho più niente, bello.»'}</p>`}</div><div class="righe"><button class="tasto piano" data-a="chiudi">Resto un attimo</button><button class="tasto ${m.presi ? 'forte' : 'piano'}" data-a="esciPorta">${!m.presi && d ? 'No, grazie' : 'Esci'}${!m.presi && d && !patti(P).d ? `<small>${chipAgo(P, [0, REGOLE.patti.rifiuto])}</small>` : ''}</button></div><div class="spazio"></div>`, { patto: solo, angolo: 1 });
}
azioni.patto = i => { // si tocca due volte: firmare per sbaglio, no
  const P = S.P, q = $(`[data-a="patto:${i}"]`), d = P.mappa.stanza === 'd'; if (q && !q.dataset.ok) { for (const x of el.foglio.querySelectorAll('[data-ok]')) { delete x.dataset.ok; x.querySelector('.sicuro')?.remove(); } q.dataset.ok = 1; q.insertAdjacentHTML('beforeend', `<span class="sicuro">${d ? 'Tocca ancora per firmare' : 'Tocca ancora per prenderla'}</span>`); suono.fx('prendi'); return; }
  if (!prendiPatto(P, +i)) { suono.fx('no'); return; } suono.fx(d ? 'cupo' : 'premione'); vibra(60); registra(true); barraAlta(); pannelloEsplora(); if (P.appena?.length) return annunciaForme(() => mostraPatto()); mostraPatto();
};
azioni.esciPorta = async () => { const P = S.P; if (!P?.fuori || S.occupato) return; S.foglio = null; chiudi(); const t = esciPorta(P); await soglia(P); if (S.P === P) dici(t, 3400); };
async function soglia(P) { // si passa di là
  S.occupato = true; const c = P.mappa.stanza === 'a' ? [255, 250, 225] : [20, 4, 8]; suono.fx('scale'); vista.velo = { c, f: 1, t: 0, su: 260, d: 2000 }; await attendi(300); if (S.P !== P) return; registra(true); entra(false); vista.velo = { c, f: 1, t: 0, d: 520 };
}
function pannelloEsplora() {
  const P = S.P;
  el.sotto.innerHTML = `<div class="vita con">${DUE.facce()}${barraVita(P.hp, P.hpMax)}${tastoFiasca(P)}${conNana(P) ? `<button class="nana sola" data-a="miao" aria-label="Nana">${COMP.micia()}</button>` : COMP.suo(P)?.esplora?.(P) || ''}</div>${barraEsp(P)}${P.mappa.stanza ? `<button class="tasto esciP ${P.mappa.stanza}" data-a="esciPorta">Esci dalla porta</button>` : righaPorte(P)}<div class="pad"><button class="tasto piano" data-a="gira:-1" aria-label="Girati a sinistra">${fr('sx')}</button><button class="tasto" data-a="passo:1" aria-label="Avanti">${fr('su')}</button><button class="tasto piano" data-a="gira:1" aria-label="Girati a destra">${fr('dx')}</button><button class="tasto piano" data-a="mappa">Mappa</button><button class="tasto piano" data-a="passo:-1" aria-label="Indietro">${fr('giu')}</button><button class="tasto piano" data-a="zaino">Scheda</button></div><p class="tastiera">Da tastiera: frecce per muoverti, M mappa, I scheda, F fiaschetta.</p>`;
  el.mini.hidden = false;
}
const muovi = (a, ms, o) => new Promise(r => { S.mov = { da: { ...S.cam }, a, t: 0, ms: ms * [1, 0.7, 0.5][S.M.imp.veloce], r, ...o }; });
async function gira(v) {
  const l0 = LIN.muove('gira', v); if (l0) return l0;
  if (S.occupato || S.stato !== 'esplora') return; S.occupato = true; const P = S.P; P.pos.d = (P.pos.d + v + 4) % 4; suono.fx('gira');
  await muovi({ a: S.cam.a + v * Math.PI / 2 }, 170); S.cam.a = P.pos.d * Math.PI / 2; mini(); S.occupato = false;
}
async function passo(v, auto) {
  const l0 = LIN.muove('passo', v, auto); if (l0) return l0;
  if (S.occupato || S.stato !== 'esplora') return false; const P = S.P, m = P.mappa, q = DIR[P.pos.d], x = P.pos.x + q[0] * v, y = P.pos.y + q[1] * v; S.occupato = true;
  const c = cella(m, x, y), lib = async () => { S.occupato = false; };
  if (c === 2) { m.c[y * m.w + x] = 0; delete m._luce; Object.defineProperty(m, '_luce', { value: null, enumerable: false, configurable: true, writable: true }); vista.scossa = 260; vista.spruzzo(vista.W / 2, vista.H * 0.5, 60, [2, 3, 4, 5], { v: 0.12, r: 60, vita: 800 }); suono.fx('muro'); dici('Il muro era finto!'); TRO.segna('finto'); guarda(m, P.pos.x, P.pos.y); mini(); registra(); await attendi(420); await lib(); return true; }
  if (c === 1) { suono.fx('no'); if (!auto) { dici(v > 0 ? 'Di qui non si passa.' : 'Dietro c\'è il muro.', 900); TRO.segna('muro'); } await muovi({ x: P.pos.x + q[0] * v * 0.08, y: P.pos.y + q[1] * v * 0.08 }, 60); await muovi({ x: P.pos.x, y: P.pos.y }, 70); await lib(); return false; }
  const g = guardiaA(m, x, y); if (P.diviso && LIN.incontra(x, y, v > 0 && g, v > 0 && cosaA(m, x, y))) { await lib(); return false; }
  if (g) { if (v < 0) { await lib(); dici('Alle tue spalle c\'è qualcuno.'); return false; } S.occupato = false; combatti(g); return false; }
  const k = cosaA(m, x, y);
  if (k && k.t !== 'decoro' && k.t !== 'barile') { S.occupato = false; if (v > 0 || k.t === 'uscita') tocca(k); return false; }
  suono.fx('passo'); P.pos.x = x; P.pos.y = y; m.passi++;
  await muovi({ x, y }, auto ? 135 : 185, { passo: 1, lin: auto });
  if (k?.t === 'barile') { k.via = 1; suono.fx('rompi'); vista.spruzzo(...vista.tu(0.75), 26, [9, 10, 11, 12], { v: 0.1, r: 30 }); if (LIN.caso(P) < 0.6) { const n = G.monete(P, 2 + (LIN.caso(P) * 4 | 0)); suono.fx('oro'); dici(`Dentro c'erano ${n} monete.`); barraAlta(); } }
  guarda(m, x, y); mini(); registra(); S.occupato = false; return true;
}
azioni.gira = v => { S.passi = null; gira(+v); };
azioni.passo = v => { S.passi = null; passo(+v); };
azioni.bevi = () => {
  const P = S.P; if (S.occupato && S.stato === 'scontro') return; if (attivo(P)?.k === 'bere' && P.fiasca.n && P.hp < P.hpMax && !(performance.now() - (S.sete || -9e9) < 6000)) { S.sete = performance.now(); suono.fx('no'); return dici('Hai fatto un fioretto: non bere. Tocca ancora per berlo lo stesso.', 3200, S.stato === 'scontro'); } if (S.stato === 'scontro' && P.fiasca.n && P.hp < P.hpMax) appunta(S.M, S.b, 'bevi'); const n = G.bevi(P, S.stato === 'scontro' ? S.b : null); if (!n) return; TRO.bevuto(); suono.fx('cura');
  if (S.stato === 'scontro') { S.b.ev.length = 0; numero(...vista.tu(0.8), '+' + n, '#a7cf55'); sincronizza(); hud(); salvaScontro(); } else { pannelloEsplora(); dici(`Un sorso: +${n} punti vita.`); registra(); setTimeout(avvisi, 1200); }
};
async function cammina(vie) { // segue una strada toccata sulla mappa
  S.passi = vie; while (S.passi?.length && S.stato === 'esplora') { const [x, y] = S.passi[0], P = S.P, d = DIR.findIndex(q => q[0] === x - P.pos.x && q[1] === y - P.pos.y); if (d < 0) break; if (d !== P.pos.d) { const v = (d - P.pos.d + 4) % 4; await gira(v === 3 ? -1 : 1); continue; } if (!S.passi) break; S.passi.shift(); if (!(await passo(1, true))) break; }
  S.passi = null;
}
function tocca(k) {
  const P = S.P;
  if (k.t === 'porta') { entraPorta(P, k); soglia(P); return; } if (k.t === 'uscita') return azioni.esciPorta(); if (k.t === 'custode') return mostraPatto(); if (k.t === 'piede') return mostraPatto(P.mappa.offerte[k.i].preso ? undefined : k.i);
  if (k.t === 'forziere') {
    if (attivo(P)?.k === 'forzieri' && !k.sicuro) { k.sicuro = 1; suono.fx('no'); return dici('Hai fatto un fioretto: niente forzieri. Tocca ancora per aprirlo lo stesso.', 3200); } rompi(P, 'forzieri');
    k.aperto = 1; suono.fx('forziere'); const e0 = { liv: P.liv, exp: P.exp }, r = G.apriForziere(P, k.segreto), pr = r.opz && { t: 'cimelio', opz: r.opz, titolo: k.segreto ? 'Il forziere nascosto' : 'Nel forziere', nota: `C'erano anche ${r.n} monete.`, fisso: 1 }; barraAlta();
    if (pr) sospendi(pr, p => ({ t: 'cimelio', opz: pari(p, pr.opz) })); else S.espPrima = e0; S.occupato = true; registra();
    setTimeout(() => { if (S.P !== P || S.stato !== 'esplora') return; k.via = 1; S.occupato = false; registra(); if (pr) return mostraPremio(pr); suono.fx('oro'); dici(`Nel forziere: ${r.n} monete e ${r.exp} EXP.`, 2600); pannelloEsplora(); mini(); riempiEsp(r.su > 0); if (r.su) { S.occupato = true; attendi(620).then(() => { if (S.P !== P || S.stato !== 'esplora') return; S.occupato = false; seguito(); }); } }, 450);
  } else if (k.t === 'fontana') {
    const secca = P.cimeli.includes('mantice'), beve = p => p.cimeli.includes('mantice') ? 0 : Math.min(p.hpMax - p.hp, Math.ceil(p.hpMax * 0.35)), n = squadra(P).reduce((s, p) => s + beve(p), 0);
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'fontana', 2)}<div><h2>Una fontana</h2><p>L'acqua è fresca. Non chiederti da dove arriva.</p></div></div><div class="opz"><button class="carta" data-a="fontana:vita" ${(secca && squadra(P).length < 2) || !n ? 'disabled' : ''}>${ico('vita', 48)}<b>${squadra(P).length > 1 ? 'Bevete' : 'Bevi'}</b><p>${squadra(P).length > 1 ? squadra(P).map(p => `${esc(corto(p.chi))} +${beve(p)}`).join(', ') + ' punti vita.' : secca ? 'Il Mantice l\'ha prosciugata.' : `Recuperi ${n} punti vita.`}</p></button><button class="carta" data-a="fontana:fiasca" ${P.fiasca.n >= P.fiasca.max ? 'disabled' : ''}>${ico('fiaschetta', 48)}<b>Riempi la fiaschetta</b><p>${P.fiasca.n >= P.fiasca.max ? 'È già piena.' : 'Un sorso da tenere per dopo.'}</p></button>${secca ? '' : FONTE.map((x, i) => migliore(P, FONTE) === x ? `<button class="tasto dotato" data-a="fonte:${i}">${chipDote(x.car)}${esc(x.n)}<small>${esc(x.e)}</small></button>` : '').join('')}</div>${attivo(P)?.k === 'fontane' ? '<p class="nota male">Hai fatto un fioretto: niente fontane. Se bevi, si riprendono il regalo.</p>' : ''}<button class="tasto piano" data-a="chiudi">Più tardi</button><div class="spazio"></div>`, { cosa: k });
  } else if (k.t === 'mercante') bottega(); else if (k.t === 'oste') CARV.oste(k);
  else if (k.t === 'arrotino') {
    const c = Math.round(35 * (P.cimeli.includes('bilancia') ? 0.7 : 1)), io = migliore(P, MOLA);
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'arrotino', 2)}<div><h2>L'arrotino</h2><p>Non c'è nessuno, ma la mola gira. Sul banco c'è scritto: ${c} monete.</p></div></div>${io ? `<button class="tasto dotato" data-a="arrota:0">${chipDote(io.car)}${esc(io.n)}<small>${esc(io.e)}</small></button>` : ''}<div class="righe"><button class="tasto piano" data-a="chiudi">Lascia stare</button><button class="tasto forte" data-a="arrota:${c}" ${P.oro < c ? 'disabled' : ''}>Paga ${c} monete</button></div><div class="spazio"></div>`, { cosa: k });
  } else if (k.t === 'altare') { if (!k.ev || !EVENTI[k.ev]) k.ev = scegliEvento(P); P.sospeso = { tipo: 'evento', ev: k.ev, x: k.x, y: k.y }; registra(); mostraEvento(k.ev, k.x, k.y); }
  else if (k.t === 'scale') {
    const r = P.mappa.guardie.filter(g => !g.fatta).length, f = P.mappa.cose.filter(c => c.t === 'forziere' && !c.via && !c.segreto).length;
    const aperta = P.mappa.cose.find(c => c.t === 'porta' && !c.via); if (alBivio(P)) return bivio(r); if (P.piano === FINE) return traguardo(aperta);
    const poi = luogo({ strada: P.strada, piano: P.piano + 1 }), asc = poi === ASCENSORE, altrove = poi !== luogo(P) ? `<small>${esc(LUOGHI[poi].n)}</small>` : '';
    foglio(`<div class="spazio"></div><div class="testa">${asc ? ritratto('mondo', 'ev_ascensore', 2) : ritratto('mondo', 'scale', 2)}<div><h2>${asc ? 'L\'ascensore' : 'Le scale'}</h2><p>${r ? `Su questo piano ${r === 1 ? 'resta un gruppo di nemici, con la sua EXP' : `restano ${r} gruppi di nemici, con la loro EXP`}${f ? ', e almeno un forziere' : ''}.` : 'Qui non c\'è più nessuno da disturbare.'}${aperta ? ` E lì vicino c'è una porta ${aperta.v === 'd' ? 'rossa' : 'bianca'} ancora aperta.` : ''}</p></div></div>${r && attivo(P)?.k === 'tutti' ? '<p class="nota male">Hai fatto un fioretto: batterli tutti. Se scendi adesso si riprendono il regalo.</p>' : ''}<div class="righe"><button class="tasto piano" data-a="chiudi">Resto ancora</button><button class="tasto forte" data-a="giu">${asc ? 'Vai' : inSu(poi) ? 'Sali' : 'Scendi'} al ${nomePiano(P, P.piano + 1).toLowerCase()}${altrove}</button></div><div class="spazio"></div>`);
  }
}
// Battuto il boss del nono piano la cantina è svuotata: si torna su con la bottiglia, o si va avanti
function traguardo(aperta) {
  const P = S.P, o = oltre(P), L = LUOGHI[o.l];
  foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'scale', 2)}<div><h2>La cantina è svuotata</h2><p>La bottiglia è lì, impolverata. La vittoria ormai è tua, qualunque cosa succeda.</p></div></div><p style="font-size:18px">${o.si ? `Però le scale vanno avanti. Ancora tre piani, ${o.su ? 'verso l\'alto' : 'verso il basso'}, e nessuno è mai tornato a raccontarli.` : o.su ? 'Le scale salgono ancora, fino a una porta bianca. È chiusa.' : 'Le scale scendono ancora, fino a un cancello di ferro. È chiuso, e scotta.'}${aperta ? ` Lì vicino c'è una porta ${aperta.v === 'd' ? 'rossa' : 'bianca'} ancora aperta.` : ''}${LUOGHI[ASCENSORE] ? ' Accanto c\'è un ascensore, con la pellicola ancora sui tasti: 1994, 2010, Oggi.' : ''}</p>
  <div class="opz"><button class="tasto forte" data-a="torna">Torna su con la bottiglia<small>finisce qui, da vincitore</small></button><button class="tasto ${o.si ? 'oltre ' + (o.su ? 'a' : 'd') : 'piano'}" data-a="oltre" ${o.si ? '' : 'disabled'}>${o.su ? 'Sali ancora' : 'Scendi ancora'}<small>${o.si ? `${esc(L.n)}. Se cadi lì, la vittoria resta tua` : !o.c ? 'C\'è un biglietto: «Torno subito»' : o.su ? 'Sul campanello c\'è scritto: «Solo su raccomandazione». Serve un dono degli angeli' : 'Il cartello dice: «Solo clienti». Serve almeno un patto col diavolo'}</small></button>${LUOGHI[ASCENSORE] ? `<button class="tasto oltre r" data-a="oltre:${ASCENSORE}">Prendi l'ascensore<small>${esc(LUOGHI[ASCENSORE].n)}. Tre piani che ieri non c'erano. Anche qui la vittoria resta tua</small></button>` : ''}</div><button class="tasto piano" data-a="chiudi">Resto ancora</button><div class="spazio"></div>`);
}
azioni.torna = () => { if (!S.P?.giaVinta) return; S.foglio = null; chiudi(); finePartita(true); };
azioni.oltre = l => { const P = S.P, su = +l === ASCENSORE; if (P.piano !== FINE || !P.giaVinta || !su && !oltre(P).si) return; vaiOltre(P, su ? ASCENSORE : undefined); suono.fx(su ? 'versione' : 'cupo'); azioni.giu(); };
// Finite le Cantine le scale si dividono: una strada per discesa
function bivio(resta) {
  const V = S.M.visti.nemici, noto = l => GRUPPI[l].some(g => g[0].some(id => V[id] != null));
  foglio(`<div class="spazio"></div><h2>Il bivio</h2><p>${S.P.piano === 3 ? 'Qui' : 'Sotto la Fornace'} le scale si dividono. Ne scegli una: l'altra resta per la prossima discesa.${resta ? ` Su questo piano ${resta === 1 ? 'resta ancora un gruppo di nemici, con la sua EXP' : `restano ancora ${resta} gruppi di nemici, con la loro EXP`}.` : ''}</p>
  <div class="bivio">${scelte(S.P).map(l => { const L = LUOGHI[l], q = l === 3 ? null : SEGUITO[l] && S.P.piano === 3 ? SEGUITO[l] : l, F = LUOGHI[q], B = q && (S.P.boss?.[q] || BOSS[q][0]), chi = q && (V[B] != null ? esc(NEMICI[B].n) : 'qualcuno che non hai mai visto'); return `<button data-a="strada:${l}"><span class="veduta"><canvas data-l="${l}" aria-hidden="true"></canvas><b>${esc(L.n)}</b>${noto(l) ? '' : '<u>Da scoprire</u>'}</span><span class="dice">${esc(L.d)}</span>${L.breve ? `<span class="caldo">${gli(L.breve[0], 1.8)}<span>${esc(L.breve[1])}</span></span>` : ''}<span class="poi">${!q ? 'Da lì si scende nelle Grotte o nelle Fosse: lo scegli più giù.' : S.P.piano === 6 ? `In fondo c'è ${chi}.` : `Da lì si ${F.su ? `sale ${F.su}. In cima` : `scende ${F.giu}. In fondo`} c'è ${chi}.`}${S.P.piano === 3 && (l === 3 || LUOGHI[7]) ? ` ${l === 3 ? 'Con un patto in tasca, ancora più giù.' : 'Con un dono in tasca, ancora più su.'}` : ''}</span></button>`; }).join('')}</div>
  <button class="tasto piano" data-a="chiudi">Resto ancora</button><div class="spazio"></div>`);
  el.foglio.querySelectorAll('.veduta canvas').forEach(c => { const L = LUOGHI[+c.dataset.l], q = c.parentElement; vista.scorcio(c, L.amb, L.chi, q.clientWidth, q.clientHeight); });
}
azioni.strada = l => { if (!scelte(S.P)?.includes(+l)) return; prendiStrada(S.P, +l); azioni.giu(); };
azioni.fonte = i => { const P = S.P, k = S.foglio.cosa, ok = tenta(P, FONTE[+i].car), t = ok ? FONTE[+i].fa(P) : sbaglia(P, FONTE[+i].car).s + ' E l\'acqua, intanto, è finita.'; k.via = 1; rompi(P, 'fontane'); suono.fx(ok ? 'cura' : 'no'); registra(); chiudi(); pannelloEsplora(); mini(); dici(t, 4200); avvisi(); };
azioni.fontana = q => { const P = S.P, k = S.foglio.cosa; rompi(P, 'fontane'); if (q === 'vita') { let t = 0; for (const p of squadra(P)) if (!p.cimeli.includes('mantice')) { const n = Math.min(p.hpMax - p.hp, Math.ceil(p.hpMax * 0.35)); p.hp += n; t += n; } dici(`+${t} punti vita${squadra(P).length > 1 ? ' in due' : ''}.`); } else { P.fiasca.n++; dici('Fiaschetta riempita.'); } k.via = 1; suono.fx('cura'); registra(); chiudi(); pannelloEsplora(); mini(); avvisi(); };
azioni.arrota = c => { const P = S.P, io = !+c && migliore(P, MOLA); if (io && !tenta(P, io.car)) { S.foglio.cosa.via = 1; S.foglio = null; const t = sbaglia(P, io.car).s; suono.fx('no'); registra(); chiudi(); barraAlta(); pannelloEsplora(); mini(); return dici(t + ' La mola si ferma.', 4200); } P.oro -= +c; if (+c) rompi(P, 'spese'); S.foglio.cosa.via = 1; suono.fx('oro'); S.foglio = null; chiudi(); barraAlta(); premia({ t: 'modifica' }); };
azioni.giu = async () => { S.foglio = null; chiudi(); const P = S.P; S.occupato = true; const nuovi = G.alleScale(S.M, LIN.mioDi(P)); if (nuovi.length) setTimeout(() => medaglie(nuovi), 1900); suono.fx('scale'); vista.velo = { c: [8, 6, 13], f: 1, t: 0, su: 380, d: 2000 }; await muovi({ x: P.pos.x + DIR[P.pos.d][0] * 0.55, y: P.pos.y + DIR[P.pos.d][1] * 0.55 }, 420); P.piano++; G.entraPiano(P); registra(true); entra(true); setTimeout(avvisi, 2300); vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 500 }; };

// mappa
const COLM = { forziere: '#fbc447', fontana: '#7df9ff', mercante: '#9db650', oste: '#f2ba90', arrotino: '#c98a4b', altare: '#cc86c6', scale: '#fffbe6', porta: '#ff2a1d', custode: '#cc86c6', piede: '#fbc447', uscita: '#fffbe6' };
function disegnaMappa(cv, k, F) { // F: solo una finestra intorno a te, larga e alta così (sul telefono i piani grandi non ci stanno)
  const P = S.P, m = P.mappa, W = F ? Math.min(F[0], m.w) : m.w, H = F ? Math.min(F[1], m.h) : m.h; cv.width = W * k; cv.height = H * k; const x = cv.getContext('2d'); x.fillStyle = '#0a060e'; x.fillRect(0, 0, cv.width, cv.height);
  if (F) x.translate(-k * Math.max(0, Math.min(m.w - W, P.pos.x - (W >> 1))), -k * Math.max(0, Math.min(m.h - H, P.pos.y - (H >> 1))));
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { if (!m.visto[j * m.w + i]) continue; const c = m.c[j * m.w + i]; x.fillStyle = c === 0 ? '#6b4a50' : c === 2 && (conLei(P) || P.cimeli.includes('talpa')) ? '#8a6a3a' : '#241830'; x.fillRect(i * k, j * k, k, k); }
  const v = o => m.visto[o.y * m.w + o.x], q = Math.max(2, Math.round(k * 0.66)), of = (k - q) / 2 | 0;
  for (const c of m.cose) if (!c.via && v(c) && COLM[c.t]) { x.fillStyle = c.t === 'porta' && c.v === 'a' ? '#fff' : COLM[c.t]; x.fillRect(c.x * k + of, c.y * k + of, q, q); }
  for (const g of m.guardie) if (!g.fatta && v(g)) { x.fillStyle = g.tipo === 'boss' ? '#ff4a3d' : g.tipo === 'elite' ? '#ff9a2e' : '#de6350'; const s = g.tipo === 'boss' ? k + 2 : q; x.fillRect(g.x * k + (k - s) / 2 | 0, g.y * k + (k - s) / 2 | 0, s, s); if (g.scopo) { const c = Math.max(2, Math.round(s * 0.42)); x.fillStyle = '#fff6d8'; x.fillRect(g.x * k + (k - c) / 2 | 0, g.y * k + (k - c) / 2 | 0, c, c); } }
  const am = P.diviso && LIN.amico()?.px; if (am) { const s = k + 4; x.fillStyle = '#0a060e'; x.fillRect(am.x * k + (k - s) / 2 - 1, am.y * k + (k - s) / 2 - 1, s + 2, s + 2); x.fillStyle = '#7dffb0'; x.fillRect(am.x * k + (k - s) / 2, am.y * k + (k - s) / 2, s, s); }
  const [dx, dy] = DIR[P.pos.d], cx = P.pos.x * k + k / 2, cy = P.pos.y * k + k / 2; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx + dx * k * 0.6, cy + dy * k * 0.6); x.lineTo(cx - dx * k * 0.45 - dy * k * 0.45, cy - dy * k * 0.45 + dx * k * 0.45); x.lineTo(cx - dx * k * 0.45 + dy * k * 0.45, cy - dy * k * 0.45 - dx * k * 0.45); x.fill();
}
const largo = () => innerWidth >= 900 && innerHeight >= 560;
function mini() { const m = S.P.mappa, g = largo() ? Math.max(6, Math.min(19, 336 / m.w, (innerHeight - 400) / m.h)) : 5.6, F = largo() ? null : [17, 15]; disegnaMappa(el.miniCv, largo() ? 14 : 7, F); el.miniCv.style.width = (F ? Math.min(F[0], m.w) : m.w) * g + 'px'; el.miniCv.style.height = (F ? Math.min(F[1], m.h) : m.h) * g + 'px'; }
azioni.mappa = () => {
  if (S.stato !== 'esplora') return; const m = S.P.mappa, k = Math.floor(Math.min((Math.min(innerWidth, 620) - 40) / m.w, (innerHeight - 260) / m.h));
  const L = [['#de6350', 'Nemici'], ['#ff9a2e', 'Nemico duro'], ['#fbc447', 'Forziere'], ['#7df9ff', 'Fontana'], ['#9db650', 'Mercante'], ['#cc86c6', 'Incontro'], ['#fffbe6', 'Scale'], ...(S.P.diviso ? [['#7dffb0', corto(S.P.diviso)]] : []), ...(m.c.some((c, i) => c === 2 && m.visto[i]) && (conLei(S.P) || S.P.cimeli.includes('talpa')) ? [['#8a6a3a', 'Muro finto']] : []), ...(m.cose.some(c => c.t === 'porta' && !c.via) ? [[m.cose.find(c => c.t === 'porta' && !c.via).v === 'd' ? '#ff2a1d' : '#ffffff', 'Porta']] : [])];
  const con = m.guardie.filter(g => g.scopo && !g.fatta && m.visto[g.y * m.w + g.x]), sk = Math.max(16, Math.min(28, k * 1.5));
  foglio(`<h2>${nomePiano(S.P)}</h2><div class="mappaG"><canvas id="mappaG" aria-label="Mappa del piano"></canvas>${con.map(g => `<span style="left:${(g.x + 0.5) * k}px;top:${(g.y + 0.5) * k}px">${ico(SCO.SCOPI[g.scopo].ico, sk)}</span>`).join('')}</div>${con.length ? `<div class="scopi">${con.map(g => `<p>${ico(SCO.SCOPI[g.scopo].ico, 32)}<span><b>${SCO.SCOPI[g.scopo].n}</b> ${esc(SCO.motto(g))}</span></p>`).join('')}</div>` : ''}<p class="nota">Tocca un punto già visto: ci vai da solo. Le scale sono sempre sorvegliate.</p><p class="nota">${L.map(([c, n]) => `<span style="white-space:nowrap"><b style="display:inline-block;width:11px;height:11px;background:${c}"></b> ${n}</span>`).join(' ')}</p><div class="piede"><button class="tasto piano" data-a="chiudi">Chiudi</button></div>`);
  const cv = $('#mappaG'); disegnaMappa(cv, k); cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * m.w | 0, y = (e.clientY - r.top) / r.height * m.h | 0; let v = null; for (const [a, b] of [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if ((v = strada(m, S.P.pos.x, S.P.pos.y, a, b))?.length) break; if (v?.length) { chiudi(); cammina(v); } });
};
el.mini.addEventListener('click', e => { e.stopPropagation(); azioni.mappa(); });
$('#bOpz').addEventListener('click', e => { if (S.occupato && S.stato === 'scontro') return; suono.tocco(); azioni.opzioni(e.currentTarget); });
$('#bZaino').addEventListener('click', () => { if (S.occupato && S.stato === 'scontro') return; suono.tocco(); azioni.zaino(); });

// zaino
const ORDINE = ['colpo', 'tecnica', 'mano', 'incanto', 'sempre'];
const cartaDono = (P, d) => { const D = DONI[d.id], q = scheda(P, { k: 'dono', id: d.id, r: d.r || 0, l: d.l || 0 }); q.testo = `<p>${colora(D.t(valore(d, P)))}</p>${D.s ? `<p class="segno">${esc(D.s)}</p>` : ''}`; if (d.l) q.nome += ' +' + d.l; return cartaPotere(P, q, { attr: `data-a="guarda:dono:${d.id}"` }); };
// Le mutazioni: a che punto è ogni famiglia, cosa ce l'ha portata, e cosa può portarcela ancora
function mutazioni(P) {
  const c = conteggio(P), Q = servono(P), sua = Object.keys(FORME).filter(f => FORME[f].di === P.chi || FORME[f].di === 'via' || FORME[f].di === 'patto' && (FORME[f].quanto(P) || P.forme.includes(f))), fatte = P.forme.filter(f => !FORME[f].di), aperte = FAM.filter(f => !chiusa(P, f)).sort((a, b) => (famDi(P.punta) === b) - (famDi(P.punta) === a) || (c[b] || 0) - (c[a] || 0));
  const riga = f => { const F = FORME[f], si = P.forme.includes(f), q = F.di ? F.q : Q, n = Math.min(q, F.di ? F.quanto(P) : c[f] || 0), doni = P.doni.filter(d => (DONI[d.id].duo || [DONI[d.id].sp]).includes(famDi(f))), T = { ...CIMELI, ...ARMI, ...MANI, ...INCANTI }, ho = [P.arma?.id, P.mano?.id, P.incanto?.id, ...P.cimeli], cose = (FORME[famDi(f)].conta || []).filter(id => !T[id].di || T[id].patto || T[id].di === P.chi), noto = id => F.di === 'via' || ho.includes(id) || S.M.visti.armi[id] || S.M.visti.cimeli[id];
    return `<div class="muta ${si ? 'fatta' : P.punta === f ? 'mira' : n ? '' : 'vuota'}" style="--f:${F.col}"><button data-a="${si ? `guarda:forma:${f}` : 'niente'}" ${si ? '' : 'tabindex="-1"'}>${ico('f_' + f, 64)}</button><div><b>${esc(F.n)}</b> <span class="quanti">${si ? F.di ? 'fatta' : `${c[famDi(f)] || 0} cose` : `${n} su ${q}${F.di ? ' ' + F.cosa : ''}`}</span>${si || F.di ? '' : `<i class="tacche">${Array.from({ length: q }, (_, j) => `<b${j < n ? ' class="si"' : ''}></b>`).join('')}</i>`}${F.come ? `<p class="come">${esc(F.come)}</p>` : ''}<p>${colora(F.t(P))}</p>${F.di === 'via' ? '<p class="manca">Non cresce con altre cose: ne bastano tre.</p>' : F.di ? '' : lezione(f, P)}${doni.length ? `<p class="segno">${doni.map(d => esc(DONI[d.id].n)).join(', ')}</p>` : ''}${cose.length ? `<div class="porta" aria-label="Oggetti che contano">${cose.map(id => `<span class="${ho.includes(id) ? 'mio' : noto(id) ? '' : 'mai'}" title="${noto(id) ? esc(T[id].n) : 'Da trovare'}">${ico(id, 32)}</span>`).join('')}</div>` : ''}${si && P.forme.length > 1 ? `<button class="tasto punta" data-a="aspetto:${f}" aria-pressed="${mostrata(P) === f}">${mostrata(P) === f ? 'È quella che si vede' : 'Fai vedere questa'}</button>` : ''}${F.di && (si || F.di !== 'via') ? '' : `<button class="tasto punta" data-a="miraForma:${f}" aria-pressed="${P.punta === f}">${P.punta === f ? 'Ci stai puntando' : si ? 'Insisti su questa' : 'Punta su questa'}</button>${P.punta === f ? `<p class="manca">A ogni livello una delle scelte sarà ${si ? 'della sua famiglia, e lei cresce' : 'sua'}.</p>` : ''}`}</div></div>`; };
  // una famiglia ancora aperta: a che punto è, e le due strade che può prendere. Decide l'oggetto chiave
  const famiglia = f => { const F = FORME[f], n = Math.min(Q, c[f] || 0), T = { ...CIMELI, ...ARMI, ...MANI, ...INCANTI }, ho = [P.arma?.id, P.mano?.id, P.incanto?.id, ...P.cimeli], due = rami(f), chiavi = due.map(chiaveDi), va = versoDove(P, f), doni = P.doni.filter(d => (DONI[d.id].duo || [DONI[d.id].sp]).includes(f)), noto = id => ho.includes(id) || S.M.visti.armi[id] || S.M.visti.cimeli[id], cose = F.conta.filter(id => !chiavi.includes(id) && (!T[id].di || T[id].patto || T[id].di === P.chi));
    return `<div class="muta strade ${famDi(P.punta) === f ? 'mira' : n ? '' : 'vuota'}" style="--f:${F.col}"><div class="capo"><b>${gli(F.g, 1.8)} ${esc(F.fam)}</b> <span class="quanti">${n} su ${Q}</span><i class="tacche">${Array.from({ length: Q }, (_, j) => `<b${j < n ? ' class="si"' : ''}></b>`).join('')}</i>${doni.length ? `<p class="segno">${doni.map(d => esc(DONI[d.id].n)).join(', ')}</p>` : ''}${P.spiriti.includes(f) ? '' : `<p class="manca">${esc(SPIRITI[f].n)} ${P.noti?.includes(f) ? `non è sces${lei(f) ? 'a' : 'o'} con te. Con 2 cose sue, o se ci punti, ti raggiunge.` : `non sa ancora chi sei: si fa vivo quando arrivi al piano −${G.APRE_SPIRITI[f] || 1}.`}</p>`}${cose.length ? `<div class="porta" aria-label="Oggetti che contano">${cose.map(id => `<span class="${ho.includes(id) ? 'mio' : noto(id) ? '' : 'mai'}" title="${noto(id) ? esc(T[id].n) : 'Da trovare'}">${ico(id, 32)}</span>`).join('')}</div>` : ''}</div>
      ${due.map((r, j) => { const R = FORME[r], k = chiaveDi(r), mio = ho.includes(k); return `<div class="stradina ${va === r ? 'va' : ''}" style="--f:${R.col}">${ico('f_' + r, 64)}<div><b>${esc(R.n)}</b>${va === r ? ' <span class="quanti">vai qui</span>' : ''}<p>${colora(R.t(P))}</p>${lezione(r, P)}<p class="chiave ${mio ? 'mia' : ''}">${ico(k, 32)}<span>${mio ? 'Hai' : 'Ci porta'}: <b>${esc(CIMELI[k].n)}</b></span></p><button class="tasto punta" data-a="miraForma:${r}" aria-pressed="${P.punta === r}">${P.punta === r ? 'Ci stai puntando' : 'Punta su questa'}</button>${P.punta === r ? '<p class="manca">A ogni livello una delle scelte sarà di questa famiglia, e la sua chiave esce più spesso.</p>' : ''}</div></div>`; }).join('')}</div>`; };
  return `<p class="nota">${fatte.length ? `La prossima mutazione vuole ${Q} cose della stessa famiglia.` : `Con ${Q} cose della stessa famiglia ti trasformi.`} Resti così fino alla fine della discesa. Le altre che trovi fanno crescere i suoi poteri e la mutazione. Le strade sono due: decide l'oggetto chiave, e se non ce l'hai scegli tu.${P.forme.length > 1 ? ' Addosso se ne vede una alla volta: scegli tu quale.' : ''}</p>${[...sua.filter(f => FORME[f].di !== 'via' || P.forme.includes(f)), ...fatte].map(riga).join('')}${aperte.map(famiglia).join('')}${sua.filter(f => FORME[f].di === 'via' && !P.forme.includes(f)).map(riga).join('')}`;
}
const descrivi = (P, q) => { // il cartellino di quello che si tocca sul modello
  const b = finto(P), A = q.k === 'arma' ? ARMI[q.id] : q.k === 'mano' ? MANI[q.id] : q.k === 'incanto' ? INCANTI[q.id] : null; if (A) return [ico(q.id, 48), A.n, q.k === 'arma' ? `<p>${esc(A.stile)}</p>` : `<p><b>${esc(A.usa1.n)}.</b> ${colora(A.usa1.t(b))}</p>`];
  if (q.k === 'cimelio') return [ico(q.id, 48), CIMELI[q.id].n, `<p>${colora(diCimelio(q.id, P))}</p>`]; if (q.k === 'pezzo') return [ico('pz_' + q.id, 48), PEZZI[q.id].n, `<p>${colora(PEZZI[q.id].t)}</p>`]; if (q.k === 'ruolo') return [ico('r_' + q.id, 48), RUOLI[q.id].n, `<p>${colora(RUOLI[q.id].t(grado(P)))}</p>`]; if (q.k === 'forma') return [ico('f_' + q.id, 48), FORME[q.id].n, `<p>${colora(FORME[q.id].t(P))}</p>`];
  if (q.k === 'dono') { const D = DONI[q.id], d = P.doni.find(x => x.id === q.id); return [tip(D.slot || 'sempre', 2.4), D.n, `${D.s ? `<p class="segno">${esc(D.s)}</p>` : ''}<p>${d ? colora(D.t(valore(d, P))) : ''}</p>`]; } if (q.k === 'nana') return [ico('carezza', 48), 'Nana', '<p>A fine turno graffia, ruba o fa le fusa. Nessuno può farle male.</p>']; return null;
};
function cartellino(q) { const c = $('.cart'); if (!c) return; const v = q && descrivi(S.P, q); if (q?.k === 'nana') suono.fx('miao'); else suono.tocco(); if (!v) { c.hidden = true; return; } corpo3d()?.mostra(q.k, q.id); c.classList.remove('aiuto'); c.innerHTML = `${v[0]}<div><b>${esc(v[1])}</b>${v[2]}</div>`; c.hidden = false; }
azioni.zittisci = () => { $('.cart').hidden = true; };
azioni.guarda = (k, id) => { corpo3d()?.mostra(k, id); };
azioni.niente = () => {};
azioni.aspetto = f => { const P = S.P, y = $('.dentro').scrollTop; P.aspetto = f; suono.fx('trasforma'); registra(); azioni.linguetta('forme'); $('.dentro').scrollTop = y; vesti3d(P); };
azioni.miraForma = f => { const P = S.P, q = $('.dentro'); puntaSu(P, f); suono.fx(P.punta ? 'raro' : 'prendi'); registra(true); const n = P.arrivati?.shift(); if (n) mini(); azioni.linguetta('forme'); q.querySelector(`[data-a="miraForma:${f}"]`)?.closest('.stradina, .muta').scrollIntoView({ block: 'nearest' }); if (n) dici(`${SPIRITI[n].n} ti ha sentito: scende con te anche ${lei(n) ? 'lei' : 'lui'}.`, 3200); };
azioni.linguetta = k => { S.lingua = k; for (const b of el.foglio.querySelectorAll('.lingue button')) b.setAttribute('aria-pressed', b.dataset.a.endsWith(':' + k)); const q = $('.dentro'); q.innerHTML = lingua(S.P, k); q.scrollTop = 0; };
function lingua(P, k) {
  const missione = id => { if (G.sbloccato(S.M, id) || mitica(id)) return ''; const q = impresaDi(id); return q.passi ? '' : `<p class="miss">${gli('bandiera', 1.5)} ${esc(q.t)}${q.n > 1 ? ` <b>${G.quanto(S.M, id)}/${q.n}</b>` : ''}</p>`; }, b = finto(P), piu = n => n ? ' +' + n : '', M1 = MANI[P.mano.id], I1 = P.incanto && INCANTI[P.incanto.id], tocca = (t, id) => ({ attr: `data-a="guarda:${t}:${id}"` });
  if (k === 'mosse') { const L = Object.keys(SUE).find(id => SUE[id].di === P.chi && impresa1(id).passi), manca = L && !G.sbloccato(S.M, L), mest = MEST.scheda(P); return `${CARV.quadro(P)}${P.ruolo ? '' : mest}<div class="opz">${P.ruolo ? mest : ''}${cartaPotere(P, { tipo: 'arma', og: P.arma.id, rar: ARMI[P.arma.id].r || 0, fam: chipFam(P, 'arma', P.arma.id), eti: 'Arma', nome: ARMI[P.arma.id].n + piu(P.arma.lv), testo: schedaArma(P, P.arma) + missione(P.arma.id) }, tocca('arma', P.arma.id))}${cartaPotere(P, { tipo: 'mano', og: P.mano.id, rar: M1.r || 0, fam: chipFam(P, 'mano', P.mano.id), eti: 'Mancina', su: M1.usa1.n, nome: M1.n + piu(P.mano.lv), testo: `<p>${colora(M1.usa1.t(b))}</p>${missione(P.mano.id)}` }, tocca('mano', P.mano.id))}${I1 ? cartaPotere(P, { tipo: 'incanto', og: P.incanto.id, rar: I1.r || 0, fam: chipFam(P, 'incanto', P.incanto.id), eti: 'Incanto', su: I1.usa1.n, nome: I1.n + piu(P.incanto.lv), testo: `<p>${colora(I1.usa1.t(b))}</p>${missione(P.incanto.id)}` }, tocca('incanto', P.incanto.id)) : ''}${COMP.suo(P) ? cartaPotere(P, { tipo: 'sempre', eti: 'Solo tuo', ...COMP.suo(P).zaino(P, b) }) : ''}</div>${manca ? `<h3>La tua arma leggendaria</h3><div class="voce">${ico(L, 48)}<div><b>${esc(SUE[L].n)}</b><p>${esc(SUE[L].stile)}</p></div></div>${tappe(L)}` : ''}${CARV.zaino(P)}${MAE.mie(P)}${MAE.quadro(S.M, P.chi)}`; }
  if (k === 'doni') { const doni = [...P.doni].sort((x, y) => ORDINE.indexOf(DONI[x.id].slot || 'sempre') - ORDINE.indexOf(DONI[y.id].slot || 'sempre')); return `${doni.length ? `<p class="nota">Il colore è quello della mossa che potenziano. Addosso si vedono solo i segni più forti.</p><div class="opz">${doni.map(d => cartaDono(P, d)).join('')}</div>` : '<p class="nota">Ancora nessuno. Si prendono battendo i nemici con una bottiglia sopra la testa.</p>'}<h3>Spiriti di questa discesa</h3><div>${P.spiriti.map(q => `<div class="voce">${ico('b_' + q, 32)}<div><b style="color:${SPIRITI[q].col}">${esc(SPIRITI[q].n)}</b><p>${esc(SPIRITI[q].cosa[1])}</p></div></div>`).join('')}</div><details><summary class="nota" style="padding:8px 0">Cosa vogliono dire le parole</summary>${Object.entries(GLOSSARIO).map(([g, [n, t]]) => `<div class="voce">${ATL.glifi[g] != null ? gli(g, 2) : ''}<div><b>${n}</b><p>${t}</p></div></div>`).join('')}</details>`; }
  if (k === 'cimeli') return P.cimeli.length ? `<p class="nota">Funzionano tutti, sempre. Addosso si vede solo quello che ti cambia davvero.</p><div class="opz">${P.cimeli.map(c => cartaPotere(P, scheda(P, { k: 'cimelio', id: c }), tocca('cimelio', c))).join('')}</div>` : '<p class="nota">Ancora nessuno. Si trovano nei forzieri, dal contrabbandiere e addosso ai nemici duri.</p>';
  return mutazioni(P);
}
const vesti3d = P => { const C1 = PERSONAGGI[P.chi] || PERSONAGGI.garzone, f = mostrata(P); metti3d($('.palco .qui'), P, { quieto: vista.quieto, giro: -0.35, tocca: cartellino, nome: `${P.nome}${f ? ', ' + FORME[f].n : ''}, con ${ARMI[P.arma.id].n}.`, riserva: ritratto('mondo', C1.fig, 2.4) }); };
azioni.zaino = () => {
  const P = S.P; if (!P) return; if (!['mosse', 'doni', 'cimeli', 'forme'].includes(S.lingua)) S.lingua = 'mosse'; const n = { mosse: '', doni: P.doni.length, cimeli: P.cimeli.length, forme: P.forme.length }, N = { mosse: 'Mosse', doni: 'Doni', cimeli: 'Cimeli', forme: 'Mutazioni' };
  foglio(`<div class="palco"><div class="qui"></div><div class="chie"><h2>${esc(P.nome)}</h2>${P.ruolo ? `<p><i style="color:${RUOLI[P.ruolo].col}">${esc(nomeRuolo(P))}</i></p>` : ''}<p>${P.forme.length ? P.forme.map(f => `<i style="color:${FORME[f].col}">${esc(FORME[f].n)}</i>`).join(' e ') : `${VOCI[P.chi]?.numero || 'Garzone'} numero ${P.numero}`}</p></div><div class="lati"><span class="liv">Liv ${P.liv}</span><span class="k-sangue">${gli('cuore', 1.6)}${P.hp}/${P.hpMax}</span><span>${gli('att', 1.6)}${P.stat.uccisi}</span><span>${gli('forza', 1.6)}${P.stat.record}</span></div><button class="cart" data-a="zittisci" hidden></button></div>
  ${DUE.perChi('')}<div class="lingue">${Object.keys(N).map(k => `<button data-a="linguetta:${k}" aria-pressed="${k === S.lingua}">${N[k]}${n[k] ? `<small>${n[k]}</small>` : ''}</button>`).join('')}</div><div class="dentro">${lingua(P, S.lingua)}</div>
  <div class="righe chiudi"><button class="tasto piano" data-a="opzioni:zaino">Impostazioni</button><button class="tasto" data-a="chiudi" autofocus>Chiudi</button></div>`, { f3d: 1, scheda: 1 });
  if (!S.M.consigli.gira) { S.M.consigli.gira = 1; const c = $('.cart'); c.classList.add('aiuto'); c.innerHTML = '<div><p>Trascina per girarti, tocca per leggere.</p></div>'; c.hidden = false; }
  vesti3d(P);
};

// ================= PREMI =================
function premia(premio) { const P = S.P, pr = G.preparaPremio(P, premio, premio.extra || 0); sospendi(pr, p => G.preparaPremio(p, premio, premio.extra || 0)); registra(); mostraPremio(pr); }
function sospendi(pr, fai) { // in due un premio è per uno dei due: ognuno ha le sue scelte, e se ne prende una sola
  const P = S.P, o = altro(P); P.sospeso = { tipo: 'premio', pr }; if (!o || !fai) return; const q = fai(o); for (const k of ['titolo', 'nota', 'fisso', 'ev', 'esito']) if (pr[k] !== undefined) q[k] = pr[k]; P.sospeso.due = { [P.chi]: pr, [o.chi]: q };
}
const pari = (p, l) => { const v = l.filter(o => o.k !== 'cimelio' || !p.cimeli.includes(o.id)); return v.length ? v.map(o => ({ ...o })) : [{ k: 'oro', n: 40 }]; }; // le stesse cose, tolte quelle che ha già
const impresaDi = id => { const q = impresa1(id), o = ARMI[id] || MANI[id] || INCANTI[id]; return q === SCALE && o ? { ...q, t: `Arriva alle scale di un piano portando con te: ${o.n}.` } : q; }; // la missione dice di quale oggetto parla
const segna = o => { const V = S.M.visti; if (o.k === 'dono') V.doni[o.id] = 1; else if (o.k === 'cimelio') V.cimeli[o.id] = 1; else if (['arma', 'mano', 'incanto'].includes(o.k)) V.armi[o.id] = 1; };
function mostraPremio(pr) {
  if (pr.t === 'ascesa') return MEST.scegli(pr);
  const P = S.P, sp = pr.t === 'spirito' ? SPIRITI[pr.sp] : null; pr.opz.forEach(segna); const alta = Math.max(...pr.opz.map(o => o.k === 'livello' ? 0 : scheda(P, o).rar ?? 0)); const liv = pr.t === 'sali'; suono.fx(liv ? 'livello' : pr.t === 'boss' || alta === 3 ? 'premione' : 'premio'); if (liv) vibra(40); if (alta >= 2 && pr.t !== 'boss' && !S.zitto) setTimeout(() => suono.fx('raro'), 180);
  const sua = sp && VOCI[P.chi]?.spiriti?.[pr.sp], voci = sp ? (sua ? [sua, ...sp.dice] : sp.dice) : []; if (sp && pr.frase == null) pr.frase = sua && Math.random() < 0.4 ? 0 : Math.random() * voci.length | 0;
  const M = S.M, aiuto = (M.consigli.tipi || 0) < 4 && pr.opz.some(o => o.k === 'dono'); if (aiuto && !S.zitto) M.consigli.tipi = (M.consigli.tipi || 0) + 1; if (liv && !pr.visto) { pr.visto = 1; M.consigli.livello = (M.consigli.livello || 0) + 1; }
  const socio = altro(P), dopo = !socio ? '' : socio.daSalire?.length ? ` Poi sceglie anche ${aChi(socio.chi, 2)}.` : S.torna && S.torna !== P.chi ? ' È la seconda scelta: una a testa.' : '';
  const L = REGOLE.livello, testa = liv ? `<div class="testa salito${G.grande(pr.liv) ? ' grande' : ''}">${volto(P.chi || 'garzone', 1.35, P)}<div><p class="ora">${socio ? esc(DUE.corto(P.chi)) + ', sali di livello' : 'Sali di livello'}</p><h2>Livello ${pr.liv}</h2><p>Vita massima +${L.vita}${pr.v > L.vita ? `, e recuperi ${pr.v} punti vita` : ''}.${dopo}</p></div></div>${G.grande(pr.liv) ? '<p class="cosa" style="--sp:#fbc447">' + gli('stella', 2) + '<span>Livello speciale: le cose rare escono molto di più.</span></p>' : (M.consigli.livello || 0) < 3 ? `<p class="nota">Una delle scelte è sempre fatta per la tua classe.${REGOLE.ascesa.livello < 90 && !P.ruolo ? ` Al livello ${REGOLE.ascesa.livello} scegli un ruolo.` : ` Ogni ${L.grande} livelli escono cose più rare.`}</p>` : ''}${MEST.cresciuto(P, pr.liv)}` : sp ? `<div class="spirito" style="--sp:${sp.col};--sp2:${sp.col2}">${ritratto('mondo', 'sp_' + pr.sp, 2)}<div><h2>${esc(sp.n)}</h2><p>«${esc(voci[pr.frase] || sp.dice[0])}»</p></div></div><p class="cosa" style="--sp:${sp.col}">${gli(sp.cosa[0], 2)}<span>${esc(sp.cosa[1])}</span></p>` : `<div class="testa">${ico(pr.t === 'costume' ? pr.opz[0].id || 'moneta' : PREMI[pr.t]?.[1] || 'moneta', 64)}<div><h2>${esc(pr.titolo || PREMI[pr.t][0])}</h2><p>${esc(pr.nota || (pr.t === 'boss' ? 'Forti, ma con un prezzo. Tocca quello che vuoi.' : 'Tocca quello che vuoi.'))}</p></div></div>`;
  const esito = pr.ev ? `<div class="testa">${ritratto('mondo', 'ev_' + pr.ev, 1.5)}<div><h2>${esc(EVENTI[pr.ev].n)}</h2></div></div><p style="font-size:18px">${colora(pr.esito)}</p>` : '';
  foglio(`<div class="spazio"></div>${esito}${esito && !sp ? '' : testa}${P.sospeso?.due && (!P.sospeso.ognuno || altro(P) && P.sospeso.due[altro(P).chi]) ? DUE.perChi(P.sospeso.ognuno ? 'Una a testa' : 'A chi va?') : ''}<div class="opz">${pr.opz.map((o, i) => { const q = scheda(P, o), attr = `data-a="prendi:${i}"`; return cartaPotere(P, q, { attr }); }).join('')}</div>${aiuto ? '<p class="nota centro">Il colore dice quale mossa diventa più forte.</p>' : ''}
  <div class="righe">${P.ripensa > 0 && !pr.fisso ? `<button class="tasto piano" data-a="ripensa">Cambia le scelte (${P.ripensa})</button>` : ''}<button class="tasto piano poco" data-a="rinuncia">Non prendere niente</button></div><div class="spazio"></div>`, { pr });
}
azioni.prendi = i => { const P = S.P, pr = S.foglio.pr; if (pr.opz[+i].k === 'arma' && acceso(P)) return CARV.posto(pr.opz[+i], o => { G.applica(P, o); suono.fx('prendi'); fattoPremio(); }, () => mostraPremio(pr)); const o = pr.opz[+i], vecchia = { arma: ARMI[P.arma?.id], mano: MANI[P.mano?.id], incanto: INCANTI[P.incanto?.id] }[o.k], q = $(`[data-a="prendi:${i}"]`); if (vecchia?.r > 2 && q && !q.dataset.ok) { q.dataset.ok = 1; suono.fx('no'); return dici(`Così lasci ${vecchia.n}, che è leggendaria. Tocca ancora per prenderla lo stesso.`, 4200, true); } G.applica(P, o); suono.fx('prendi'); fattoPremio(o.k === 'ruolo' && o.id); if (['arma', 'mano', 'incanto'].includes(o.k) && !G.sbloccato(S.M, o.id)) setTimeout(() => dici(`Missione: ${impresaDi(o.id).t}`, 3600), 350); };
azioni.leggi = i => { const e = $(`[data-a="leggi:${i}"]`), si = e.parentElement.classList.toggle('si'); e.textContent = si ? 'Chiudi' : 'Leggi le mosse'; e.setAttribute('aria-expanded', si); };
azioni.rinuncia = () => { const q = $('[data-a="rinuncia"]'); if (q && !q.dataset.ok) { q.dataset.ok = 1; q.classList.remove('poco'); q.textContent = `Sicuro? Prendi ${G.VAL_SALTO} monete e basta`; suono.fx('no'); return; } // si tocca due volte: per sbaglio non succede
  S.P.oro += G.VAL_SALTO; suono.fx('oro'); fattoPremio(); };
azioni.ripensa = () => { const P = S.P, pr = S.foglio.pr; P.ripensa--; const n = G.preparaPremio(P, { t: pr.t, sp: pr.sp, liv: pr.liv, v: pr.v }, pr.extra || 0); if (pr.ev) { n.ev = pr.ev; n.esito = pr.esito; } if (P.sospeso?.due) { P.sospeso.due[P.chi] = n; P.sospeso.pr = n; } else P.sospeso = { tipo: 'premio', pr: n }; registra(); mostraPremio(n); };
function fattoPremio(ruolo) {
  const s = S.P.sospeso, ruoli = s?.ruoli || []; if (ruolo) ruoli.push([S.P.chi, ruolo]);
  if (s?.ognuno) { delete s.due[S.P.chi]; s.ruoli = ruoli; const o = altro(S.P); if (o && s.due[o.chi]) { s.pr = s.due[o.chi]; S.foglio = null; DUE.cambia(o, 1); registra(true); return mostraPremio(s.pr); } } // da due telefoni si sale insieme: ognuno sceglie la sua, e si va avanti quando avete scelto tutti e due
  S.P.sospeso = null; S.foglio = null; chiudi(); registra(true); barraAlta(); pannelloEsplora(); mini(); const poi = () => { const q = ruoli.shift(), p = q && squadra(S.P).find(x => x.chi === q[0]); if (!p) return annunciaForme(seguito); if (p !== S.P) DUE.cambia(p, 1); MEST.diventa(q[1], poi); }; poi();
}
function seguito() { // i livelli saliti si scelgono uno alla volta, quando non c'è altro in sospeso
  let P = S.P; if (!P || P.sospeso || S.stato !== 'esplora') return; const o = altro(P); if (aBivio(P) || aBivio(o)) return annunciaForme(seguito); if (!P.daSalire?.length && !LIN.insieme()) { const q = [P, o].find(p => p && !p.daSalire?.length && CARV.chiede(p)); if (q) { if (q !== P) { S.torna ??= P.chi; DUE.cambia(q, 1); } return CARV.punti(seguito); } } // in due, prima uno e poi l'altro. Da due telefoni ognuno li mette sul suo
  const su = LIN.insieme() ? squadra(P).filter(p => p.daSalire?.length) : []; if (su.length > 1) { const due = {}; for (const p of su) due[p.chi] = G.preparaPremio(p, { t: 'sali', ...p.daSalire.shift() }); P.sospeso = { tipo: 'premio', pr: due[P.chi], due, ognuno: 1 }; registra(true); return mostraPremio(due[P.chi]); }
  if (!P.daSalire?.length) { if (o?.daSalire?.length) { S.torna ??= P.chi; DUE.cambia(o, 1); P = S.P; } else { if (S.torna && S.torna !== P.chi && o) DUE.cambia(o, 1); S.torna = null; return; } } const pr = G.preparaPremio(P, { t: 'sali', ...P.daSalire.shift() }); P.sospeso = { tipo: 'premio', pr }; registra(true); mostraPremio(pr);
}
const lei = s => /^(La|Nonna|Comare|L'Eco)/.test(SPIRITI[s].n), arrivi = P => { const s = P?.arrivati?.shift(); if (!s) return; registra(true); mini(); setTimeout(() => { suono.fx('raro'); dici(`${SPIRITI[s].n} ti ha sentito: da adesso scende con te anche ${lei(s) ? 'lei' : 'lui'}.`, 4200); }, 500); }; // uno spirito che non c'era ti raggiunge
const consiglia = P => { if (!P || S.M.consigli.punta || P.arrivati?.length || Math.max(0, ...Object.values(conteggio(P))) < 2) return; S.M.consigli.punta = 1; registra(); setTimeout(() => dici('Nella Scheda, sotto Mutazioni, puoi puntare su una: a ogni livello una delle scelte sarà sua.', 5200), 700); }; // la prima volta che una mutazione comincia a prendere forma
// Quattro cose di Fuoco e nessuna chiave: si sceglie qui che strada prendere, prendendo l'oggetto che ci porta
function mostraBivio(poi) {
  const P = S.P, f = aBivio(P), n = ['Quattro', 'Cinque', 'Cinque', 'Sette', 'Nove'][Math.min(4, P.forme.filter(x => !FORME[x].di).length)]; registra(true); suono.fx('raro'); vibra(40);
  foglio(`<div class="spazio"></div><div class="testa"><div><p class="ora">${n} cose della famiglia ${FORME[f].fam}</p><h2>Un bivio</h2><p>Ti stai trasformando. In cosa, lo decide l'oggetto che prendi adesso.</p></div></div><div class="bivi">${rami(f).map(r => { const R = FORME[r], k = chiaveDi(r); return `<button class="bivia" style="--f:${R.col}" data-a="ramo:${r}">${ico('f_' + r, 96)}<span><strong>${esc(R.n)}</strong><em>${esc(R.d)}</em><span>${colora(R.t(P))}</span></span><span class="chiave">${ico(k, 48)}<span>Prendi <b>${esc(CIMELI[k].n)}</b>. ${colora(diCimelio(k, P))}</span></span></button>`; }).join('')}</div><p class="nota centro">L'altra strada si chiude, per questa discesa.</p><div class="spazio"></div>`, { bivio: 1, poi });
}
azioni.ramo = r => { const P = S.P, poi = S.foglio?.poi; if (!S.foglio?.bivio || aBivio(P) !== famDi(r)) return; S.M.visti.cimeli[chiaveDi(r)] = 1; G.applica(P, { k: 'cimelio', id: chiaveDi(r) }); S.foglio = null; chiudi(); annunciaForme(poi); };
function annunciaForme(poi) {
  if (!S.P?.appena?.length && aBivio(S.P)) return mostraBivio(poi), true;
  if (!S.P?.appena?.length && (altro(S.P)?.appena?.length || aBivio(altro(S.P)))) { S.torna ??= S.P.chi; DUE.cambia(altro(S.P), 1); if (!S.P.appena?.length && aBivio(S.P)) return mostraBivio(poi), true; } // "Ti trasformi": una alla volta
  const P = S.P, f = P?.appena?.shift(); if (!f) { arrivi(P); consiglia(P); poi?.(); return false; } const F = FORME[f], suo = !!F.di; registra(true); barraAlta(); vista.forma = P.forme; suono.fx('trasforma'); vibra(80); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.9, t: 0, d: 500 };
  foglio(`<div class="spazio"></div><div class="forma" style="--f:${F.col}"><p class="ora">${suo ? `${F.q} ${F.cosa}` : `${['Quattro', 'Cinque', 'Cinque', 'Sette', 'Nove'][P.forme.filter(x => !FORME[x].di).indexOf(f)] || 'Nove'} cose della famiglia ${F.fam}`}</p><div class="palco medio"><div class="qui"></div></div><p class="ora">Ti trasformi</p><h2>${esc(F.n)}</h2><p>${esc(F.d)}</p></div><div class="dett potente" style="--f:${F.col}"><p>${colora(F.t(P))}</p>${suo ? '' : lezione(f, P)}</div><p class="nota centro">Resti così fino alla fine della discesa.${suo ? '' : ` Ogni altra cosa di ${F.fam} ti fa crescere. Per la prossima mutazione servono ${servono(P)} cose della stessa famiglia.`}</p><button class="tasto forte" data-a="chiudi" autofocus>Fico</button><div class="spazio"></div>`, { dopo: () => annunciaForme(poi) }); metti3d($('.palco .qui'), P, { quieto: vista.quieto, presenta: 1, nome: `Sei diventato: ${F.n}`, riserva: `<span class="faccia">${ico('f_' + f, 160)}</span>` }); return true;
}
azioni.forma = f => { const F = FORME[f]; if (S.occupato || !F) return; foglio(`<div class="spazio"></div><div class="forma" style="--f:${F.col}"><span class="faccia">${ico('f_' + f, 128)}</span><h2>${esc(F.n)}</h2><p>${esc(F.d)}</p></div><div class="dett potente" style="--f:${F.col}"><p>${colora(F.t(S.P))}</p></div><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`); };

// bottega
function bottega() {
  const P = S.P; if (LIN.insieme()) for (const p of squadra(P)) G.apriBottega(p); /* ognuno guarda la sua: le due borse si riempiono insieme, sempre nello stesso ordine */ const l = G.apriBottega(P); l.forEach(v => segna(v.o));
  foglio(`<div class="testa">${ritratto('mondo', 'mercante', 2)}<div><h2>Il contrabbandiere</h2><p>«Roba onesta. Più o meno.»</p></div></div>${DUE.perChi('Per chi compri?')}<div class="tappi" style="color:var(--oro)">${ico('oro', 32)}${P.oro} monete</div>${P.banco?.detto ? `<p class="detto">${esc(P.banco.detto)}</p>` : ''}${P.banco?.usato ? '' : `<div class="opz suoB">${BANCO.map((x, i) => migliore(P, BANCO) === x ? `<button class="tasto dotato" data-a="banco:${i}">${chipDote(x.car)}${esc(x.n)}<small>${esc(x.e)}</small>${chipAgo(P, x.ago)}</button>` : '').join('')}</div>`}<div class="opz">${l.map((v, i) => { if (v.preso) return ''; const c = G.prezzo(P, v), no = P.oro < c || (v.o.k === 'cura' && P.hp >= P.hpMax) || (v.o.k === 'sorso' && P.fiasca.n >= P.fiasca.max); return cartaPotere(P, scheda(P, v.o), { attr: `data-a="acquista:${i}" ${no ? 'disabled' : ''}`, coda: `<span class="prezzo">${ico('oro', 24)}${c}</span>` }); }).join('') || '<p>«Mi hai svuotato la borsa, garzone.»</p>'}</div><div class="opz mosseB"><button class="tasto piano ruba" data-a="ruba">${esc(RUBA.n)}${chipDote(RUBA.car)}<small>${esc(RUBA.e)}</small>${chipAgo(P, RUBA.ago)}</button></div>${attivo(P)?.k === 'spese' ? '<p class="nota male">Hai fatto un fioretto: non comprare niente. Se paghi, si riprendono il regalo.</p>' : ''}<div class="piede"><button class="tasto piano" data-a="chiudi">Vai via</button></div>`, { banco: 1, dopo: () => { barraAlta(); pannelloEsplora(); mini(); } });
}
azioni.acquista = i => { const P = S.P, v = P.bottega[+i], c = G.prezzo(P, v); if (P.oro < c || v.preso) return; if (v.o.k === 'arma' && acceso(P) && v.o.zaino == null) return CARV.posto(v.o, o => { v.o = { zaino: 0, ...o }; bottega(); azioni.acquista(i); }, () => bottega()); P.oro -= c; v.preso = 1; rompi(P, 'spese'); G.applica(P, v.o); TRO.segna('spesa'); suono.fx('oro'); registra(true); avvisi(); const y = el.foglio.scrollTop; if (P.appena?.length) { annunciaForme(() => bottega()); return; } bottega(); el.foglio.scrollTop = y; arrivi(P); };

azioni.banco = i => { // una mossa per visita, con quello che sai fare meglio
  const P = S.P, x = BANCO[+i]; if (!x || P.banco?.usato || !forte(P, x.car)) return; const ok = tenta(P, x.car), t = ok ? x.fa(P, G) : sbaglia(P, x.car).s + ' Lui ha visto tutto, e alza i prezzi.'; if (!ok) for (const v of P.bottega) v.c = Math.round(v.c * 1.15); P.banco = { ...P.banco, usato: 1, detto: t }; if (x.ago) sposta(P, x.ago, 'Il contrabbandiere'); suono.fx(ok ? 'prendi' : 'no'); registra(true); barraAlta(); const y = el.foglio.scrollTop; if (P.appena?.length) return annunciaForme(() => bottega()); bottega(); el.foglio.scrollTop = y;
};
azioni.ruba = () => {
  const P = S.P, q = $('[data-a="ruba"]'); if (q && !q.dataset.ok) { q.dataset.ok = 1; q.insertAdjacentHTML('beforeend', '<span class="sicuro">Tocca ancora per farlo davvero</span>'); suono.fx('no'); return; }
  const ok = tenta(P, RUBA.car), t = ok ? RUBA.fa(P, G) : RUBA.male(P); if (ok) { sposta(P, RUBA.ago, 'Hai derubato un mercante'); TRO.segna('ladro'); } const k = P.mappa.cose.find(c => c.t === 'mercante' && !c.via); if (k) k.via = 1; suono.fx(ok ? 'oro' : 'ahi'); vibra(40); registra(true); S.foglio = null; chiudi(); barraAlta(); pannelloEsplora(); mini(); const poi = () => dici(t, 4600); if (P.appena?.length) annunciaForme(poi); else poi();
};

// incontri
const vale = (x, P) => typeof x === 'function' ? x(P) : x;
const perche = (t, P) => { const n = +(/(\d+) monete/.exec(t) || [])[1]; return n && P.oro < n ? `Hai solo ${P.oro} monete` : /prossimo boss/.test(t) && P.cartello ? 'Il prossimo boss è già sistemato' : /fiasc|bere/i.test(t) ? P.fiasca.n ? 'La fiaschetta è già piena' : 'La fiaschetta è vuota' : /due doni/.test(t) && !P.doni.some(d => DONI[d.id].v) ? 'Non hai doni da migliorare' : /tre spiriti/i.test(t) ? 'Servono doni di tre spiriti diversi' : /un dono a caso/.test(t) ? 'I tuoi doni sono già al massimo' : /Lascia un cimelio/.test(t) ? 'Non hai cimeli da lasciare' : /Mancina/.test(t) ? 'La Mancina è già al massimo' : /vita|sangue/.test(t) ? 'Non hai abbastanza vita' : /met. di quello che hai/.test(t) ? 'Hai troppo poche monete' : /arma/.test(t) ? 'La tua arma è già al massimo' : 'Adesso non puoi'; }; // una scelta spenta dice sempre il motivo
function mostraEvento(id, x, y, detto) { // detto: com'è andata la scelta di prima, per gli incontri che continuano
  const E = EVENTI[id], P = S.P;
  foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'ev_' + id, 2)}<div><h2>${esc(E.n)}</h2></div></div><p style="font-size:18px">${detto ? colora(detto) : esc(vale(E.t, P))}</p>${detto ? '' : DUE.perChi('Chi se ne occupa?')}<div class="opz">${E.s.map((s, i) => [s, i]).filter(([s]) => !s.se || s.se(P)).sort((a, b) => !!b[0].car - !!a[0].car).map(([s, i], k, l) => { const e = s.e ? vale(s.e, P) : ''; return `<button class="tasto ${s.car ? 'dotato' : k === l.length - 1 ? 'piano' : ''}" data-a="scelta:${i}" ${s.puo && !s.puo(P) ? 'disabled' : ''}>${s.car ? chipDote(s.car) : ''}${esc(s.n)}${e ? `<small>${esc(e)}</small>` : ''}${s.puo && !s.puo(P) ? `<small class="male">${perche(s.n + ' ' + e, P)}</small>` : ''}${e && P.hp < P.hpMax * 0.45 && /nemico duro|qualcosa di grosso/.test(e) ? `<small class="male">Attento: ti restano ${P.hp} punti vita</small>` : ''}${chipAgo(P, s.ago)}</button>`; }).join('')}</div><div class="spazio"></div>`, { ev: id, x, y });
}
azioni.scelta = i => {
  const P = S.P, { ev, x, y } = S.foglio, hp0 = P.hp, r = EVENTI[ev].s[+i].fa(P, P.Rb), k = cosaA(P.mappa, x, y); if (k && !r.resta) k.via = 1; P.sospeso = null; if (r.scontro?.scena === 'teatro') suono.fx('muro'); suono.fx(P.hp < hp0 ? 'ahi' : r.storto ? 'no' : 'prendi'); trasforma(P); aggancia(P);
  if (r.premio) { const pr = G.preparaPremio(P, r.premio, r.premio.extra || 0); pr.ev = ev; pr.esito = r.s; sospendi(pr, p => G.preparaPremio(p, r.premio, r.premio.extra || 0)); } else if (r.ancora) P.sospeso = { tipo: 'evento', ev, x, y }; registra(true); barraAlta(); pannelloEsplora(); mini();
  if (r.ancora) return mostraEvento(ev, x, y, r.s); if (r.premio && !P.appena?.length) return mostraPremio(P.sospeso.pr);
  foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'ev_' + ev, 2)}<div><h2>${esc(EVENTI[ev].n)}</h2></div></div><p style="font-size:18px">${colora(r.s)}</p><button class="tasto forte" data-a="chiudi" autofocus>${r.scontro ? 'Preparati' : 'Continua'}</button><div class="spazio"></div>`, { dopo: () => { if (P.sospeso) mostraPremio(P.sospeso.pr); else if (r.scontro) combatti({ ...r.scontro, x: -9, y: -9 }); else { if (P.nana === 1 && ev === 'gatto') dici('Nana ti segue.', 2600); annunciaForme(seguito); } } });
};

// ================= COMBATTIMENTO =================
const CARV = carVista({ S, el, azioni, foglio, chiudi: () => chiudi(), ritratto, suono, vibra, G, registra: x => registra(x), aggiorna: () => { barraAlta(); if (S.stato === 'esplora') { pannelloEsplora(); mini(); } }, dici, seguito: () => seguito(), metti3d, vista, squadra, corto, perChi: t => DUE.perChi(t), linea: () => LIN });
const TRO = trofei({ S, azioni, foglio, esc, ico, prova: () => salva.inProva() ? salva.quellaVera()?.M || S.M : null, avviso: l => medaglie(l) });
const MEST = mestieri({ S, G, vista, foglio, ritratto, volto, suono, azioni, vibra, el, numero, registra: x => registra(x), metti3d });
const PORTA = porta({ S, G, foglio, suono, azioni, salva, misura, nomePiano, adotta: n => { S.M = n.M; prendiPartita(n.P); vesti(); S.foglio = null; chiudi(); S.frase = ''; osteria('«Bentornato. Il conto è rimasto aperto.»'); registra(true); } }); salva.quandoSo(() => PORTA.mostra());
const TAC = taccuino({ S, G, vista, foglio, suono, azioni, dici, targa, salva, numero, el, cen: i => cen(i), hud: () => hud(), hudNemici: () => hudNemici(), attendi, vibra });
let DUE; // in due: si riempie qui sotto
const MAE = maestriaVista({ S, azioni, foglio, suono, dici: (...a) => dici(...a), hud: () => hud() });
const COMP = compagni({ dici: (...a) => dici(...a), hudNemici: () => hudNemici(), S, vista, foglio, ritratto, suono, numero, attendi, vibra, el, azioni, hud: () => hud(), cen: i => cen(i), scossa: ms => scossa(ms) });
DUE = inDue({ oste: k => CARV.oste(k), S, vista, suono, numero, attendi, vibra, azioni, foglio, cartello, dici, el, COMP, ritratto, sincronizza: () => sincronizza(), hud: () => hud(), barraAlta, pannelloEsplora, registra: x => registra(x), mostraPremio, mostraEvento, bottega, mostraPatto, zaino: () => azioni.zaino(), prepara: () => azioni.prepara() });
const LIN = linea({ chiede: p => CARV.chiede(p), punti: () => CARV.punti(), cammina, combatti: g => combatti(g), seguito: () => seguito(), barraAlta: () => barraAlta(), inPosa: id => inPosa(id), ritratto, S, vista, el, azioni, foglio, chiudi, dici, suono, salva, DUE, passo, gira, osteria, entra, prendiPartita, attendi, cartello, pannelloEsplora, mini, finePartita, hud: () => hud(), sincronizza: () => sincronizza(), registra: x => registra(x), tenuto: () => tenuto, combo: id => MAE.combo(id), svolta: () => NUM.svolta(), parte: () => TRO.parte(), durezza: k => REGOLE.difficolta[k]?.n }); // in due da due telefoni
const stesso = b => S.b === b || !!b?.L && S.b?.L === b.L; // è ancora questo scontro? In due, chi sta davanti può cambiare
function combatti(g) {
  const P = S.P; S.passi = null; S.g = g; impara(S.M.appunti); S.b = G.iniziaScontro(P, g); if (g.x >= 0) P.gIdx = P.mappa.guardie.indexOf(g); else { P.gIdx = -1; P.gFuori = { ids: g.ids, tipo: g.tipo, premio: g.premio, teatro: g.teatro, scena: g.scena }; }
  for (const id of g.ids) S.M.visti.nemici[id] = S.M.visti.nemici[id] || 0;
  TRO.scontro(P, true); apriScontro(true);
}
function riprendiScontro() { const P = S.P; S.g = P.gIdx >= 0 ? P.mappa.guardie[P.gIdx] : { ...P.gFuori, x: -9, y: -9 }; if (P.due) { const D = Lotta.riprendi(P.scontro, squadra(P)); D.ora = radice(P).davanti; S.b = D.bs[D.ora]; if (S.b.fine === 'perso' && D.vivi()[0]) { S.b = D.vivi()[0]; D.ora = radice(P).davanti = S.b.k; S.P = S.b.P; } } else { S.b = new Scontro(P, P.scontro); TAC.sveglia(S.b); } apriScontro(false); }
const salvaScontro = () => { S.P.scontro = JSON.parse(JSON.stringify(S.b.L || S.b)); registra(); };
async function apriScontro(nuovo) { LIN.inLotta(); S.loro = 0; S.coda = null; if (S.b.L) S.b.L.ora = S.b.k;
  const b = S.b, g = S.g; S.stato = 'scontro'; const SC = scenaDi(g); S.arena = SC ? null : vista.arena(S.P.mappa, S.P.pos.x, S.P.pos.y, S.P.pos.d); S.occupato = true; el.riga.classList.remove('su'); el.mini.hidden = true; el.sopra.innerHTML = ''; vista.att.clear(); vista.part = []; vista.stal = null;
  const ini = b.ev.splice(0); sincronizza(); if (S.M.imp.lato && !pesaL) vista.velo = { c: [14, 9, 20], f: 1, t: 0, su: 110, d: 6000 }; S.entra3 = 1; await mettiDiLato(); S.entra3 = 0; vista.velo = null; if (S.b !== b || S.stato !== 'scontro') return; suono.musica(SC ? SC.musica : posto(S.P)[g.tipo === 'boss' ? 'boss' : 'musica'], true);
  if (SC) { S.cam = { x: 3, y: 3.5, a: 0 }; if (nuovo) { const t = document.createElement('div'); t.className = SC.tende ? 'tende' : 'sfuma'; t.innerHTML = '<i></i><i></i>'; el.scena.append(t); setTimeout(() => t.remove(), 1700); suono.fx(SC.fx); } }
  hud(); misura(); TAC.chip(b.attesa, b); if (!nuovo) TAC.targhe(b);
  if (nuovo) { const f = b.foes[0], D = NEMICI[f.id]; if (SC) await attendi(1050); suono.fx(g.tipo === 'boss' ? 'boss' : 'incontro'); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.7, t: 0, d: 220 }; if (g.scopo) cartello(SCO.SCOPI[g.scopo].n, SCO.motto(g)); else if (g.tipo !== 'normale') cartello(f.nome || D.n, b.L?.doppio ? `e ${NEMICI[b.foes[1].id].n}. Insieme.` : g.tipo === 'boss' ? D.d : b.foes.length > 1 ? 'Sono in due.' : D.d); await attendi(g.scopo ? 1750 : g.tipo === 'normale' ? 380 : 1500); if (!stesso(b)) return; }
  for (const e of ini) if (e.t === 'dici' || e.t === 'contro' && !e.via) await mostraEv(e);
  S.occupato = false; hud(); if (nuovo && b.nVivi() > 1) S.M.consigli.mira = (S.M.consigli.mira || 0) + 1; salvaScontro();
  if (b.L?.passo < 0) { S.occupato = true; b.L.avanti(); if (!await racconta()) return; await dopo(); if (!stesso(b) || S.b.fine) return; } // in due comincia il più svelto: eroe o nemico
  if (nuovo && !b.L && !b.fine && S.M.consigli.lotta) { const l = svelti(b).filter(e => !(b.scopo && SCO.intento(b, e))); if (l.length) { S.occupato = true; b.dici(l.length > 1 ? 'Sono più svelti di te.' : `${l[0].nome || NEMICI[l[0].id].n}: più svelto di te.`); b.prima(l); if (!await racconta()) return; await dopo(); if (!stesso(b) || S.b.fine) return; } }
  if (b.L && !(S.M.consigli.due > 0)) { S.M.consigli.due = 1; S.M.consigli.lotta = 1; DUE.spiega(); return; } if (b.L?.doppio && nuovo && !S.M.consigli.doppio) { S.M.consigli.doppio = 1; DUE.spiegaDoppio(); return; }
  const mio = COMP.suo(S.P); if (mio?.guida && !S.M.consigli[S.P.chi]) { S.M.consigli[S.P.chi] = S.M.consigli.lotta = 1; const [t, h, k] = mio.guida(); foglio(`<div class="spazio"></div><h2>${t}</h2><div>${h}</div><button class="tasto forte" data-a="chiudi" autofocus>${k}</button><div class="spazio"></div>`); } else if (!S.M.consigli.lotta) { S.M.consigli.lotta = 1; guidaScontro(); } else if (nuovo) { const lor = () => { if (b.mente && S.M.visti.regole?.feccia !== 3) { (S.M.visti.regole ||= {}).feccia = 3; return TAC.spiega(lor, b); } regole([...new Set(g.ids)].filter(id => NEMICI[id].regola && (!S.M.visti.regole?.[id] || id === 'fondo'))); }; const q = b.calore != null ? 'calore' : b.banda ? 'banda' : b.stal ? 'stal' : b.campana ? 'campana' : b.vento ? 'vento' : b.rata ? 'rata' : b.bilancia ? 'bilancia' : b.ver ? 'ver' : ''; if (q && !S.M.visti.regole?.[q]) { (S.M.visti.regole ||= {})[q] = 1; spiegaLuogo(lor); } else lor(); }
}
function spiegaLuogo(dopo) { // la regola del posto: il calore, la banda, la stalattite, la campana
  const L = posto(S.P); if (!L.regola) return; const [t, ...r] = L.regola;
  const b = S.b, d = !b || b.ver ? '' : b.bilancia ? `Adesso la luce farebbe ${luceLoro(b)} danni a loro, o ${luceTua(b)} a te.` : b.calore != null ? `Adesso il forno farebbe ${Math.round(5 * b.morso)} danni a te e ${Math.round(4.5 * b.scala)} a loro.` : b.stal ? (l => `Adesso farebbe ${Math.round(6 * b.morso)} danni a te e ${[...new Set([Math.min(...l), Math.max(...l)])].join(' o ')} a loro.`)(b.foes.filter(e => e.hp > 0).map(e => Math.round(Math.max(5 * b.scala, e.max * 0.035)))) : b.campana ? `Adesso a te toglierebbe ${Math.round(S.P.hpMax * 0.2)} punti vita.` : ''; // i numeri veri di questo scontro
  foglio(`<div class="spazio"></div><div class="testa">${gli(L.breve[0], 6)}<div><h2>${esc(t)}</h2></div></div>${[...r, ...(d ? [d] : [])].map(x => `<p style="font-size:18px">${colora(x)}</p>`).join('')}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`, { dopo });
}
azioni.ver = azioni.bilancia = azioni.rata = azioni.vento = azioni.calore = azioni.banda = azioni.stal = azioni.campana = () => { if (!S.occupato && S.stato === 'scontro') spiegaLuogo(); };
function regole(ids) { // la prima volta che incontri chi ha una regola sua, te la spiega
  if (!ids.length) return; for (const id of ids) (S.M.visti.regole ||= {})[id] = 1; registra();
  foglio(`<div class="spazio"></div>${ids.map(id => { const D = NEMICI[id]; return `<div class="testa">${inPosa(id)}<div><h2>${esc(D.n)}</h2><p>${esc(D.d)}</p></div></div><p style="font-size:18px">${colora(D.regola)}</p>${id === 'fondo' ? TAC.confida() : ''}`; }).join('')}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`);
}
function guidaScontro() { foglio(`<div class="spazio"></div><h2>Primo scontro</h2><div class="quattro">${AZ.map(a => `<span class="t-${a}">${tessera(a)}${TIPI[a]}</span>`).join('')}</div><p>Quattro mosse, quattro colori. I poteri che troverai hanno il colore della mossa che potenziano.</p><div>${GUIDA.map(([k, t]) => `<div class="voce">${gli(k, 3)}<div><p style="font-size:18px">${colora(t)}</p></div></div>`).join('')}<div class="voce">${gli('pot', 3)}<div><p style="font-size:18px">Tieni premuta una mossa, o un nemico, per leggere i dettagli.</p></div></div></div><button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`); }
function sincronizza() {
  const b = S.b, P = S.P; S.scatto = S.vis?.tg !== b.tg; S.vis = { k: b.k, ordine: b.L?.ordine, passo: b.L?.passo, altro: DUE.vis(b), acc: COMP.suo(P)?.stato(b), tg: b.tg, hp: P.hp, hpMax: P.hpMax, guardia: b.guardia, fiato: b.fiato, calore: b.calore, banda: b.banda, stal: b.stal, campana: b.campana, vento: b.vento && { n: b.vento.n, k: b.f.azioni || 0 }, rata: b.rata, bilancia: b.bilancia, ver: b.ver, st: { ...b.st }, topi: b.g.topi, foes: b.foes.map(e => ({ ...e, st: { ...e.st }, so: SCO.addosso(b, e), tec: b.mente ? Object.fromEntries(attive(e).map(k => [k, attiva(e, k)])) : null })) };
  b.foes.forEach(e => { const a = vista.attore(e); if (e.hp <= 0 && a.morte < 0 && !(a.fuga > 0)) a.morte = 1; });
}
const statiHtml = (st, k, via) => Object.entries(st).filter(([n, v]) => v > 0 && ATL.glifi[n] != null && n !== 'forzaFissa' && !via?.[n]).map(([n, v]) => `<span title="${GLOSSARIO[n]?.[0] || ''}">${gli(n, k)}${['acceso', 'congelato', 'stordito', 'buio', 'tesa', 'folata', 'malora', 'vuoto'].includes(n) ? '' : v}</span>`).join('') + (st.contrattacco > 0 ? `<span>${gli('spine', k)}${st.contrattacco}</span>` : '') + (st.specchio > 0 ? `<span>${gli('eco' in ATL.glifi ? 'eco' : 'schiva', k)}</span>` : '');
// Chi è sotto mira, per come lo si vede adesso: -1 se c'è un nemico solo o se il bersaglio è appena caduto.
function inMira() { const v = S.vis; let n = 0; for (const e of v.foes) if (e.hp > 0) n++; return n > 1 && v.foes[v.tg]?.hp > 0 ? v.tg : -1; }
const figura = e => e.fig || e.id; // chi si apre o si cuoce cambia disegno
const inPosa = id => ritratto('nemici', id, Math.min(2, 164 / ATL.nemici[id][2])); // il ritratto nelle schede lascia sempre posto al nome
function hudCalore() { // il termometro della Fornace, in alto a sinistra
  const n = S.vis?.calore; let c = $('#calore'); if (n == null) return void c?.remove();
  if (!c) { c = document.createElement('button'); c.id = 'calore'; c.dataset.a = 'calore'; el.sopra.append(c); }
  const mangia = S.vis.foes.some(e => e.hp > 0 && NEMICI[e.id].mangia), av = mangia ? n >= CALDO ? 'ti inforna!' : '' : n >= CALDO - 1 ? 'si apre!' : '';
  c.className = av ? 'presto' : ''; c.setAttribute('aria-label', `Calore ${n} su ${CALDO}${av ? ', ' + av : ''}`);
  c.innerHTML = gli('brucia', 1.7) + Array.from({ length: CALDO }, (_, k) => `<b class="${k < n ? 'su' : ''}"></b>`).join('') + (av ? `<em>${av}</em>` : '');
}
function hudBanda() { // la mossa che chiama la banda della Festa, nello stesso posto del termometro
  const B = S.vis?.banda; let c = $('#banda'); if (!B?.fr.length) return void c?.remove(); if (!c) { c = document.createElement('button'); c.id = 'banda'; c.dataset.a = 'banda'; el.sopra.append(c); }
  c.className = B.f === 1 ? 'si' : B.f === 2 ? 'no' : ''; c.setAttribute('aria-label', `La banda chiama: ${B.fr.map(a => TIPI[a]).join(', ')}${B.f === 1 ? '. Fatto' : B.f === 2 ? '. Stecca' : ''}`);
  c.innerHTML = gli('nota', 1.7) + B.fr.map((a, k) => { const ora = k === B.p && !B.f; return `<b class="t-${a}${k < B.p ? ' fatta' : ora ? ' ora' : ''}">${k < B.p ? gli('spunta', 1.45) : tip(a, 1.125)}${ora || B.fr.length === 1 ? `<span>${TIPI[a]}</span>` : ''}</b>`; }).join('');
}
function targa(id, html, classe, voce) { // le targhe in alto a sinistra: un tocco spiega la regola del posto
  let c = $('#' + id); if (!html) return void c?.remove(); if (!c) { c = document.createElement('button'); c.id = id; c.className = 'targa'; c.dataset.a = id; el.sopra.append(c); }
  c.className = 'targa ' + classe; c.setAttribute('aria-label', voce); if (c.innerHTML !== html) c.innerHTML = html; $('#gioco').style.setProperty('--targa', Math.max(...[...document.querySelectorAll('.targa')].map(x => x.offsetWidth)) + 16 + 'px');
}
const chiama = e => esc(e.nome || NEMICI[e.id].n);
function hudStal() { // sopra chi sta la stalattite
  const q = S.vis?.stal, e = q && S.vis.foes[q.i]; if (!q || q.i == null) return targa('stal', q ? gli('stalattite', 1.7) + '<em>…</em>' : '', '', 'La stalattite è caduta');
  targa('stal', gli('stalattite', 1.7) + `<em>${e ? 'sul nemico' : 'su di te!'}</em>`, e ? 'bene' : 'presto', e ? `La stalattite sta per cadere su ${chiama(e)}` : 'La stalattite sta per cadere su di te');
}
const peggioOra = () => { const v = S.vis; return v?.campana ? peggiore(Math.min(v.hp > 0 ? v.hp / v.hpMax : 2, v.altro?.hp > 0 ? v.altro.hp / v.altro.hpMax : 2), v.foes) : null; };
function hudCampana() { // quanti rintocchi ha già suonato, e a chi tocca
  const v = S.vis, q = v?.campana; if (!q) return targa('campana', ''); const k = peggioOra(), e = v.foes[k];
  targa('campana', gli('rintocco', 1.7) + [1, 2, 3].map(n => `<b class="${n <= q.n ? 'su' : ''}"></b>`).join('') + `<em>${e ? 'al nemico' : 'a te!'}</em>`, q.n < 3 ? '' : e ? 'bene' : 'presto', `Rintocco ${q.n} di 3, tocca a ${e ? chiama(e) : 'te'}`);
}
function hudVento() { // quale mossa prenderà la folata
  const q = S.vis?.vento; if (!q) return targa('vento', ''); const m = q.n - q.k, ord = ['', 'prima', 'seconda', 'terza'][q.n];
  targa('vento', gli('vento', 1.7) + `<em>${m === 1 ? 'questa mossa!' : m > 1 ? `${q.n}ª mossa` : 'passato'}</em>`, m === 1 ? 'bene' : '', m > 0 ? `Il vento prende la ${ord} mossa del turno${m === 1 ? ': è questa' : ''}` : 'La folata è già passata');
}
function hudRata() { // quale mossa si paga con la vita
  const q = S.b?.rata; if (!S.vis?.rata || !q?.a) return targa('rata', ''); const n = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina' }[q.a], c = costoRata(S.b);
  targa('rata', gli('corna', 1.7) + `<em>${q.f ? 'pagata' : `${n} −${c}`}</em>`, q.f ? '' : 'presto', q.f ? 'La rata di questo turno è pagata' : `In rosso: ${n}. Costa ${c} punti vita invece del Fiato, e vale la metà in più`);
}
function hudBilancia() { // da che parte pende
  const q = S.vis?.bilancia; if (!q) return targa('bilancia', ''); const p = q.p, n = Math.abs(p), t = n >= TRABOCCA, d = p > 0 ? 'botte' : 'riparo';
  targa('bilancia', gli('bilancia', 1.7) + `<em>${p ? `${d} +${n}` : 'in pari'}</em>`, p ? t ? 'presto' : '' : 'bene', p ? `La bilancia pende di ${n} dalla parte ${p > 0 ? 'delle botte' : 'del riparo'}${t ? ': se finisci così la luce scotta te' : ''}` : 'La bilancia è in pari: se finisci così la luce scotta loro');
}
function hudVer() { // chi non hai ancora toccato in questo turno: a fine turno si aggiorna
  const b = S.b; if (!S.vis?.ver || !b?.ver) return targa('ver', ''); const n = b.foes.filter(e => e.hp > 0 && e.m.tocco !== b.turno && e.m.nato !== b.turno).length;
  targa('ver', gli('ver', 1.7) + `<em>${n ? `${n} da toccare` : 'tutti toccati'}</em>`, n ? 'presto' : 'bene', n ? `${n === 1 ? 'Un nemico non è stato toccato' : `${n} nemici non sono stati toccati`}: a fine turno si aggiorna, e prende Forza` : 'Li hai toccati tutti: nessuno si aggiorna');
}
const sottoVita = i => { const e = S.vis.foes[i], giu = (vista.diLato ? vista.attore(e).ty : vista.suolo) * vista.px, n = S.vis.foes.filter(x => x.hp > 0).length, righe = Math.max(2, Math.ceil(Object.values(e.st).filter(x => x > 0).length / (n > 2 ? 2 : n > 1 ? 3 : 4))); return Math.min(giu + 25, Math.max(giu + 9, el.scena.clientHeight - 10 - righe * 18)); }; // la vita sta ai piedi, e malanni e numeri stanno sotto: il nemico resta libero
function hudNemici() {
  const v = S.vis, b = S.b; if (!v || !b) return; vista.disponi(v.foes); const px = vista.px, LS = el.scena.clientWidth, tg = inMira(), piu = v.foes.filter(e => e.hp > 0).length > 1; let h = '';
  const alto = Math.min(...v.foes.filter(e => e.hp > 0).map(e => (vista.attore(e).ty - ATL.nemici[figura(e)][3] * vista.quanto(e)) * px)); // la figura più alta: se arriva in cima, il consiglio non ci sta
  if (piu && !b.mente && !S.occupato && v.calore == null && !v.banda && !v.stal && !v.campana && !v.vento && !v.rata && !v.bilancia && !v.ver && (S.M.consigli.mira || 0) < 7 && alto > 66) h += `<p class="sugg">${gli('mira', 1.6)}Tocca il nemico che vuoi colpire</p>`;
  const mir = v.foes[v.tg]?.hp > 0 ? v.tg : v.foes.findIndex(e => e.hp > 0), sof = !S.occupato && !b.fine && mir >= 0 && portaVento(S.P) ? b.daSoffiare(mir) : null;
  const peg = peggioOra(), dove = []; v.foes.forEach((e, i) => {
    if (e.hp <= 0) return; const a = vista.attore(e), A = ATL.nemici[figura(e)], D = NEMICI[e.id], q0 = vista.quanto(e), alt = A[3] * q0 * px + (e.so === 'capo' && vista.diLato ? 0.42 * (a.pxu || 0) * px : 0), giu = a.ty * px, w = vista.diLato ? Math.min(Math.max(A[2] * q0 * px * 0.92, v.foes.length > 2 ? 72 : 84), LS * [0.6, 0.6, 0.31, 0.236][Math.min(3, v.foes.length)]) : Math.min(Math.max(A[2] * q0 * px * 0.92, 96), v.foes.length > 2 ? LS / v.foes.length - 2 : LS), top = Math.max(b.foes[i]?.hp > 0 && (b.scopo && b.scopo.id !== 'assalto' || D.segno?.(b, { ...b.foes[i], ...e })) ? 50 : 26, giu - alt), base = sottoVita(i), bordo = w / 2 + (e.guardia ? 8 : 3), cx = Math.max(bordo, Math.min(LS - w / 2 - 3, a.tx * px)); // la barra resta tutta dentro lo schermo
    let q = ''; const r = b.foes[i], cs = r && r.uid === e.uid && r.hp > 0 && SCO.cartellino(b, r), sg = r && r.hp > 0 && D.segno?.(b, { ...r, ...e }), salta = e.st.congelato || e.st.stordito;
    if (salta) q = `<div class="int male">${gli('stop', 2)}</div>`;
    else if (v.st.buio > 0) q = `<div class="int male">${gli('ign', 2)}</div>`;
    else if (e.int) { const m = mossaDi(e), p = r && r.hp > 0 ? b.previsto({ ...r, int: e.int, imp: e.imp, st: e.st }) : null; if (m) q = `<div class="int ${e.int === 'passa' ? 'passa' : e.imp ? 'data' : ''} ${m.t === 'mal' ? 'male' : ''} ${p && p[0] * p[1] >= 18 ? 'forte' : ''}" aria-label="${esc(INTENTI[m.t]?.[1] || '')}${m.t === 'dif' && quantaPara(m, b) ? ` ${quantaPara(m, b)}` : ''}${p ? p[0] > 0 ? ' ' + p[0] + (p[1] > 1 ? ' per ' + p[1] : '') : ', ma non ti fa niente' : ''}">${gli(INTENTI[m.t]?.[0] || 'att', 2)}${p && p[0] > 0 ? p[0] + (p[1] > 1 ? `<small>x${p[1]}</small>` : '') : p ? '0' : m.t === 'dif' && quantaPara(m, b) || ''}${e.int === 'passa' ? '<small>passa la mossa</small>' : DUE.mira(e, i)}</div>`; }
    const te = TAC.accese(e); if (te) q = q ? q.replace(/^(<div class="int[^>]*>)/, `$1${te}`) : `<div class="int">${te}</div>`;
    const ma = `<div class="stati">${i === peg ? `<span class="peg" title="Se suona la campana, tocca a lui">${gli('rintocco', 1.8)}</span>` : ''}${statiHtml(e.st, 1.8, SEMI)}${sof?.per[i]?.length && piu ? `<span class="arriva" title="Se soffi adesso, gli arrivano questi">${gli('folata', 1.6)}${sof.per[i].slice(0, 4).map(([k, n]) => `${gli(k, 1.4)}+${n}`).join('')}</span>` : ''}${TAC.segni(b, b.foes[i])}</div>`;
    dove[i] = [cx, base - 25, top]; h += `<div class="foe${piu ? ' piu' : ''}${piu && e.tec?.provoca ? ' provoca' : ''}${i === tg ? ' scelto' + (S.scatto ? ' scatto' : '') : ''}" data-a="nemico:${i}" role="button" aria-pressed="${i === tg}" style="left:${cx}px;top:${top}px;width:${w}px;height:${base - top}px">${q.replace('class="int', 'style="top:-29px" class="int')}${cs || sg ? `<div class="cartn${cs ? ' sco' : ''}">${cs || esc(sg)}</div>` : ''}${cartaDi(e)}<div class="barra" role="img" aria-label="${esc(e.nome || D.n)}: vita ${e.hp} su ${e.max}"><i class="dopo" style="width:${e.hp / e.max * 100}%"></i><i style="width:${e.hp / e.max * 100}%"></i><span>${e.hp}</span>${e.guardia ? `<div class="guard">${gli('guardia', 3)}<em>${e.guardia}</em></div>` : ''}</div>${ma}</div>`;
  });
  S.scatto = false; let c = $('#nemiciHud'); if (!c) { c = document.createElement('div'); c.id = 'nemiciHud'; el.sopra.prepend(c); } c.className = v.foes.filter(e => e.hp > 0).length > 2 ? 'folla' : ''; c.innerHTML = fili(v.foes, dove, { tutte: S.P.forme?.includes('settebello') || b.f.filo && !S.loro, uniti: b.f.uniti && !S.loro, tira: S.filo > performance.now() }) + h; hudCalore(); hudBanda(); hudStal(); hudCampana(); hudBilancia(); hudVer(); hudVento(); hudRata(); hudScopo();
}
function hudScopo() { // che cosa c'è in ballo, sotto alle altre targhe
  const b = S.b, q = b?.scopo && !b.fine && S.stato === 'scontro' ? SCO.targaDi(b) : null; targa('scopo', q ? q[0] : '', ...(q ? [q[1], q[2]] : [])); const c = q && $('#scopo'); if (!c) return;
  let y = 6; for (const x of el.sopra.querySelectorAll('.targa,#calore,#banda,#stal,#campana')) if (x !== c && x.offsetLeft < 60 && x.offsetTop < 110) y = Math.max(y, x.offsetTop + x.offsetHeight + 7); c.style.top = y + 'px';
}
azioni.scopo = () => { if (!S.occupato && S.stato === 'scontro' && S.b?.scopo) foglio(SCO.spiega(S.b)); };
function carta(a) {
  const b = S.b, P = S.P, d = b.def(a), NOM = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };
  if (!d) return `<div class="mossa t-incanto vuota">${tessera('incanto')}<span class="eti">Incanto</span><b>Nessuno</b><div class="val">Cercalo più giù</div></div>`;
  const i = b.verso(a), suo = PERSONAGGI[P.chi].carta, ro = !!b.rata && rossa(b, a), vx = b.ver?.[a] || 0, m0 = (() => { if (i < 0) return {}; if (ro) b.f.rossa = 1; if (vx > 1) b.f.ver = valeV(vx); const q = d.m(b.vista ? b.vista(a, i) : b, i); b.f.rossa = 0; b.f.ver = 0; return q; })(), m = i >= 0 && suo?.(b, a, i, m0) || m0, c = b.costo(a), ok = b.puo(a) && !S.occupato, deve = !ok ? 0 : ro ? costoRata(b) : b.credito(a), ric = a === 'incanto' ? b.inc : a === 'mano' ? b.g.manoRic || 0 : 0;
if (ok && P.chi === 'cartomante' && a !== 'tecnica' && i >= 0 && m.d > 0 && !m.tutti && !b.fine) { const q = anteprima(b, a, i), n = q ? q.nemici.filter(e => e.d > 0).length : 0; if (n && !q.caso) { m.d = q.uguali ? q.nemici[0].d : q.tot; m.x = 1; if (q.uguali) m.tutti = 1; else if (n > 1) m.tot = 1; } } /* col filo un Colpo ne prende più di uno: la carta dice il totale, come la Tecnica */   if (b.mente && ok && i >= 0 && m.d > 0 && attiva(b.foes[i], 'barriera')) { const q = anteprima(b, a, i), e = q?.nemici.find(x => x.i === i); if (e && !m.tutti) { m.d = e.d; m.x = 1; } } const vuoto = i >= 0 ? b.manca(a, i) : ''; const mira = b.nVivi() > 1 && b.mirata(a) ? gli('mira', 1.45).replace('gli"', 'gli mi"') : ''; let v = ''; if (vuoto) v += `<span>${esc(vuoto)}</span>`; else if (m.d === 0 && i >= 0 && NEMICI[b.foes[i].id].cura?.(b.foes[i]) === a) v += '<span class="male">lo cura</span>'; else if (m.d === 0 && i >= 0 && TAC.ferma(b, i)) v += TAC.ferma(b, i); else if (m.d != null) v += `<span class="d">${gli('att', 1.5)} ${m.d}${m.x > 1 ? 'x' + m.x : ''}${m.tutti ? ' a tutti' : m.caso ? ' a caso' : m.tot ? ' in tutto' : ''}</span>`; if (m.gl) v += `<span class="gg">${m.gl.map(k => gli(k, 1.6)).join('')}</span>`; if (m.ms) v += m.ms.map(([k, n]) => `<span class="ms">${gli(k, 1.5)}${n}</span>`).join(''); if (m.cr) v += `<span class="d">${gli(m.cr[0], 1.5)} ${m.cr[1]}</span><span>${gli('cuore', 1.5)} ${m.cr[2]}</span>`; if (m.g || m.gv) v += `<span class="g">${gli('guardia', 1.5)} ${m.gv || Math.floor(b.modifica('guardia', m.g) * (b.contro && b.contra('bulloni') ? 0.5 : 1) * (ro ? 1.5 : 1) * valeV(vx))}</span>`; const av = !vuoto && avviso(b, a); if (av) v = av === 'a vuoto' ? `<span class="male">${av}</span>` : `<span class="male">${av}</span>` + v; if (m.s && !vuoto) v += `<span>${esc(a === 'mano' && vx > 1 ? m.s.replace(/cura (\d+)/, (_, n) => 'cura ' + Math.floor(n * valeV(vx))) : m.s)}${m.tutti && m.d == null ? ' a tutti' : ''}</span>`; if (ric > 0) v = `<span>Tra ${ric} ${ric === 1 ? 'turno' : 'turni'}</span>`; else if (!S.occupato && !vuoto && !b.fine && (!b.L || b.mioTurno) && !b.puo(a)) v = `<span class="manca">${c > b.fiato ? b.fiato ? `Serve ${c} Fiato` : 'Fiato finito' : b.una(d, a) && b.f['u_' + a] ? a === 'incanto' ? 'Già usato' : 'Già usata' : percheNo(b, a)}</span>`;
  if (a === 'tecnica' && ok && !b.fine) { // la Tecnica fa più cose insieme: sulla carta ci sono tutte
    const q = anteprima(b, a, i), st = q ? Object.entries(q.st).filter(([k]) => !q.soffio || k !== 'folata' && !q.soffio.l.some(x => x[0] === k)).slice(0, 3) : []; if (q && !q.crea && (q.tot || q.para || q.g > 0 || st.length || q.cura)) v = `${q.tot ? `<span class="d">${gli('att', 1.5)} ${q.uguali ? `${q.nemici[0].d} a tutti` : `${q.caso ? 'circa ' : ''}${q.tot}${q.nemici.filter(e => e.d).length > 1 ? ' in tutto' : ''}`}</span>` : ''}${q.para ? `<span class="para">${q.para} li para</span>` : ''}${m.poi ? `<span class="poi">${esc(m.poi)}</span>` : ''}${q.g > 0 ? `<span class="g">${gli('guardia', 1.5)} ${q.g}</span>` : ''}${q.cura ? `<span>${gli('cuore', 1.4)} +${q.cura}</span>` : ''}${q.fiato ? `<span>${gli('fiato', 1.4)} +${q.fiato}</span>` : ''}${st.map(([k, n]) => `<span class="ms">${k === 'congelato' ? gli('gelo', 1.4) + 'fermo' : k === 'stordito' ? gli(k, 1.4) + 'fermo' : gli(k, 1.4) + n}</span>`).join('')}${m.s && !/^(e |cura|Gelo|Muffa|Brucia|Debole|in tutto|pronto)/.test(m.s) && !q.tot ? `<span>${esc(m.s)}</span>` : ''}`;
  }
  if (ok && i >= 0 && !b.fine && !vuoto && portaVento(P, a)) { const s = (anteprima(b, a, i) || {}).soffio; if (s) v += `<span class="soff">${gli('folata', 1.4)}${s.l.map(([k, n]) => gli(k, 1.3) + n).join(' ')}</span>`; } // il vento: prima di soffiare si vede che cosa vola
  S.valori ||= {}; if (i < 0) v = S.valori[a] || v; else S.valori[a] = v; // quando cade l'ultimo nemico le carte non cambiano altezza
  let mu = false; if (ok && m.d && !(a === 'colpo' && P.arma.id === 'dadi')) { const q = b.copia(); q.senzaCrit = 1; const n0 = q.nVivi(); q.usa(a, i); mu = q.fine === 'vinto' || q.foes[i].hp <= 0 || q.nVivi() < n0; }
  const miei = [...new Set(P.doni.filter(x => DONI[x.id].slot === a).map(x => DONI[x.id].sp))];
  const due = a === 'colpo' && (b.g.doppio || b.g.testa), B = S.vis.banda, nota = B && !B.f && B.fr[B.p] === a, W0 = S.vis.vento, pari = ok && S.vis.bilancia?.p && S.vis.bilancia.p + (PESI[a] || 0) === 0, folata = ok && W0 && W0.n === W0.k + 1 && (m.d != null || m.g || m.gv); // la mossa chiamata dalla banda, o presa dal vento
  return `<button class="mossa t-${a} ${ok ? '' : 'no'} ${mu ? 'uccide' : ''} ${deve ? 'rate' : ''} ${due || nota || folata || pari || vx > 1 ? 'doppio' : ''}" data-a="usa:${a}" data-m="${a}" aria-disabled="${!ok}" aria-label="${NOM[a]}: ${esc(d.n)}, costa ${c} Fiato${nota ? ', la chiama la banda' : ''}${mira ? ', sul nemico scelto' : ''}${mu ? ', uccide' : ''}">${tessera(a, P, d.fig?.(b)).replace(/<\/span>$/, mira + '</span>')}<span class="eti">${NOM[a]}${due ? `<u>${{ 3: 'triplo', 4: 'x4' }[ARMI[b.P.arma.id].per?.(b)] || 'doppio'}</u>` : ''}${folata && !due ? '<u>vento</u>' : ''}${pari && !due ? '<u>pari</u>' : ''}${vx > 1 ? `<u>v${vx}</u>` : ''}${ro && ok ? '<u class="rossa">rata</u>' : ''}${nota ? `<u>${B.p ? 'ora' : 'bis'}</u>` : ''}${nota || ro && ok ? '' : miei.map(s => gli(SPIRITI[s].cosa[0], 1.3)).join('')}</span><b>${esc(i >= 0 && m.n || d.n)}</b><div class="val">${v}</div><span class="costo">${deve ? `<em>${gli('cuore', 1.3)}−${deve}</em>` : c ? gli('fiato', 1.3).repeat(c) : ''}</span></button>`;
}
function hudFila() { // in due: chi muove adesso e chi viene dopo, dal più svelto
  let c = $('#fila'); const h = S.stato === 'scontro' ? DUE.fila() : ''; if (!h) return void c?.remove(); if (!c) { c = document.createElement('div'); c.id = 'fila'; c.setAttribute('role', 'img'); el.sopra.append(c); } if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; }
}
function hud() {
  if (LIN.pannello()) return;
  const v = S.vis, b = S.b, P = S.P; if (S.stato !== 'scontro' || !v) return; hudNemici(); hudFila(); $('#oro').innerHTML = ico('oro', 24) + P.oro;
  const max = Math.max(3, v.fiato), arma = P.arma.id;
  const st = { ...v.st }; if (v.topi) st.topi = v.topi; if (arma === 'balestra') st.canna = b.g.canna;
  const mio = COMP.suo(P), acc = mio ? mio.html(v.acc, b) : '';
  el.sotto.innerHTML = `${largo() ? `<div id="davanti">${davanti()}</div>` : ''}<div class="vita">${DUE.facce()}${barraVita(Math.max(0, v.hp), v.hpMax, v.guardia, altro(P) ? DUE.corto(P.chi) : '')}${tastoFiasca(P)}</div><div class="tuoi ${P.chi === 'diva' ? 'con' : ''}"><span class="fiati" role="img" aria-label="Fiato ${v.fiato}">${Array.from({ length: max }, (_, k) => gli('fiato', 2.2).replace('class="gli"', `class="gli${k < v.fiato ? '' : ' vuoto'}"`)).join('')}</span>${statiHtml(st, 1.9)}${MEST.pescata(P, b)}${DUE.lasciato(b)}${acc}</div>${MAE.riga(b)}<div class="mosse">${AZ.map(carta).join('')}</div><div class="fine">${DUE.tasti(!b.fine && !AZ.some(a => b.puo(a) && !b.credito(a) && !(b.rata && rossa(b, a)))) || `<button class="tasto forte${!S.occupato && !b.fine && !AZ.some(a => b.puo(a) && !b.credito(a) && !(b.rata && rossa(b, a))) ? ' ora' : ''}" data-a="fine" ${S.occupato ? 'aria-disabled="true"' : ''}>${S.loro ? 'Tocca a loro' : 'Fine turno'}</button>`}</div><p class="tastiera">Da tastiera: 1-4 le mosse, frecce per il bersaglio, spazio per finire il turno.</p>`;
  if (!S.occupato && !(S.M.consigli.combo > 1) && el.sotto.querySelector('.combo .ora')) { S.M.consigli.combo = (S.M.consigli.combo || 0) + 1; dici('La mossa combo è pronta: toccala quando vuoi. Non costa Fiato.', 2800); }
}
function davanti() { // solo su schermi larghi: chi hai scelto, che regola ha e cosa sta per fare
  const v = S.vis, b = S.b, i = v.foes[v.tg]?.hp > 0 ? v.tg : v.foes.findIndex(e => e.hp > 0), e = v.foes[i], r = b.foes[i]; if (!e || !r) return ''; const D = NEMICI[e.id], m = !(v.st.buio > 0) && mossaDi(e), p = m && r.hp > 0 ? b.previsto({ ...r, int: e.int, imp: e.imp, st: e.st }) : null, t = m && INTENTI[m.t];
  const st = Object.entries(e.st).filter(([k, q]) => q > 0 && GLOSSARIO[k] && ATL.glifi[k] != null).slice(0, 4);
  return `<h2>${esc(e.nome || D.n)}</h2><p class="d">${esc(D.d)}</p>${D.regola ? `<p class="r">${colora(D.regola)}</p>` : ''}${immuni(D)}${chiuseHtml(b, r)}${m ? `<div class="v">${gli(t[0], 2.5)}<p><b>${esc(nomeMossa(m, b, r))}</b>${t[1]}${p && p[0] ? `: ${p[0]} danni${p[1] > 1 ? `, ${p[1]} volte` : ''}` : ''}${quantaPara(m, b) ? `${p && p[0] ? ', e prende' : ': prende'} ${quantaPara(m, b)} Guardia` : ''}.${m.dice ? ' ' + colora(m.dice) : ''}</p></div>` : `<div class="v">${gli(v.st.buio > 0 ? 'ign' : 'ore', 2.5)}<p><b>…</b>${v.st.buio > 0 ? 'Sei al buio: non vedi cosa sta per fare.' : 'Si sta muovendo.'}</p></div>`}${st.map(([k, q]) => `<div class="v">${gli(k, 2.5)}<p><b>${GLOSSARIO[k][0]}${['acceso', 'congelato', 'stordito', 'tesa'].includes(k) ? '' : ' ' + q}</b>${GLOSSARIO[k][1]}</p></div>`).join('')}`;
}
azioni.spiega = () => { const b = S.b; if (tenuto || (S.stato === 'scontro' && (S.occupato || !b))) return; COMP.suo(S.P)?.spiega(b); };
function punta(i) { // sceglie chi colpire
  const b = S.b; if (!b || b.fine || !(b.foes[i]?.hp > 0)) return false; if (b.mente && intoccabile(b, i)) { if (!S.occupato) { suono.fx('no'); dici(TAC.perche(b, i), 2000, true); } return true; } if (i === b.tg) return false;
  b.tg = S.vis.tg = i; S.scatto = true; S.M.consigli.mira = 99; vibra(12); hud(); return true;
}
azioni.nemico = i => { // un tocco sceglie, tenere premuto spiega
  i = +i; const b = S.b; if (tenuto || !b) return; if (S.occupato) { S.fretta = true; punta(i); return; }
  if (punta(i)) return; if (b.nVivi() < 2) infoNemico(i); else dici('Tieni premuto per sapere chi è.', 1500, true);
};
const coda = a => { if (S.occupato && !S.loro && performance.now() - (S.via || 0) > 160) S.coda = [a, performance.now()]; }; // la mossa toccata un attimo prima parte appena tocca a te
azioni.usa = async a => {
  const b = S.b; if (tenuto || !b) return; if (S.occupato || b.fine) { S.fretta = true; coda(a); return; }
  if (b.L && !b.mioTurno) { suono.fx('no'); return dici(DUE.aspetta(b), 1500, true); }
  if (!b.puo(a)) { suono.fx('no'); const d = b.def(a); dici(!d ? 'Non hai un Incanto.' : b.manca(a) ? `${b.manca(a)}${b.vivi().some(j => !b.manca(a, j)) ? ': tocca un altro nemico' : ''}.` : b.costo(a) > b.fiato ? 'Non hai abbastanza Fiato.' : a === 'incanto' && b.inc > 0 ? 'Si sta ricaricando.' : a === 'mano' && b.g.manoRic > 0 ? 'Si sta ricaricando.' : b.una(d, a) && b.f['u_' + a] ? 'Una volta per turno, e l\'hai già usata.' : 'Adesso non serve.', 1300, true); return; }
  S.occupato = true; S.fretta = false; S.via = performance.now(); appunta(S.M, b, a, b.tg); if (b.L) b.L.ora = b.k; b.usa(a, b.tg); if (a === 'incanto') rompi(S.P, 'incanto'); if (await racconta()) await dopo();
};
azioni.combo = async id => { // la mossa combo: non costa niente e non chiude il turno
  const b = S.b; if (tenuto || !b || S.occupato || b.fine) return; if (!MAE.combo(id)) return;
  S.occupato = true; S.fretta = false; S.via = performance.now(); if (b.L) b.L.ora = b.k; b.combo(id); if (await racconta()) await dopo();
};
azioni.fine = async () => { const b = S.b; if (!b) return; if (S.occupato || b.fine) { S.fretta = true; coda('fine'); return; } if (b.L && !b.mioTurno) return; S.occupato = true; S.fretta = false; S.coda = null; suono.fx('fineturno'); appunta(S.M, b, 'fine'); if (b.L) b.L.ora = b.k; b.fineTurno(); S.loro = b.L ? 0 : 1; const q = $('[data-a="fine"]'); if (q) { q.textContent = b.L ? '…' : 'Tocca a loro'; q.classList.remove('ora'); q.setAttribute('aria-disabled', 'true'); } if (await racconta()) { await dopo(); if (stesso(b) && !S.b.fine && (!S.b.L || S.b.mioTurno) && (S.M.consigli.turno || 0) < 12) { S.M.consigli.turno = (S.M.consigli.turno || 0) + 1; numero(...vista.tu(0.86), 'Tocca a te', '#fbc447', 'picc'); } } };
async function dopo() {
  LIN.dopo();
  const D = S.b.L; if (D && S.b.fine === 'perso' && D.vivi()[0]) { S.b = D.vivi()[0]; S.P = S.b.P; D.ora = radice(S.P).davanti = S.b.k; }
  const b = S.b; sincronizza(); S.occupato = false; S.fretta = false; for (const p of squadra(S.P)) medaglie(LIN.conta(p, M => G.contaImprese(M, p)));
  if (b.fine === 'vinto') return vittoria(); if (b.fine === 'perso') return sconfitta();
  if (b.L && !LIN.insieme() && b.L.tocca >= 0 && b.L.tocca !== b.k) { DUE.cambia(b.L.bs[b.L.tocca].P, 1); return dopo1(); } dopo1();
}
function dopo1() {
  const b = S.b; hud(); salvaScontro(); const c = S.coda; S.coda = null; if (c && !S.loro && performance.now() - c[1] < 1500) { if (c[0] === 'fine') azioni.fine(); else if (b.puo(c[0])) azioni.usa(c[0]); }
}
async function racconta() { // se intanto hai lasciato lo scontro, il racconto si ferma lì
  const b = S.b; hud(); while (b.ev.length && stesso(b)) try { const e = b.ev.shift(); TRO.evento(e); await mostraEv(e); } catch (e) { if (stesso(b)) throw e; } if (b.L && stesso(b)) DUE.mostraDi(b.k); return stesso(b);
}
const cen = i => { const e = S.vis.foes[i]; if (!e) return [vista.W / 2, vista.H / 2]; const a = vista.attore(e), A = ATL.nemici[figura(e)]; return [a.x || a.tx, (a.y || a.ty) - A[3] * vista.quanto(e) * 0.5]; };
const GENERE = { tecnica: 'chiusa', mano: 'chiusa', incanto: 'chiuso' };
const COLF = { fuoco: [85, 86, 48], veleno: [22, 23, 89], ghiaccio: [88, 35, 90], sangue: [15, 16, 87], luce: [90, 85, 92], pietra: [3, 4, 5], viola: [91, 41, 42], festa: [85, 87, 88, 89, 91, 90] };
async function mostraEv(e) {
  const aspetta = vista.diLato ? LIN.regia(e, regia) : 0; if (S.b?.L && (await DUE.mio(e) || await DUE.altrui(e))) return; const v = S.vis, W = vista.W, H = vista.H, f = e.i >= 0 ? v.foes[e.i] : null, a = f ? vista.attore(f) : null;
  switch (e.t) {
    case 'azione': NUM.svolta(); v.fiato = e.fiato; { const id = e.a === 'mano' ? S.P.mano.id : e.a === 'incanto' ? S.P.incanto?.id : S.P.arma.id; suono.azione(e.a, id); if (e.a === 'incanto' && !vista.quieto) vista.velo = { c: [150, 80, 173], f: 0.35, t: 0, d: 240 }; } S.mossa = e.a; await attendi(aspetta || 60); break;
    case 'ferita': { if (!f) break; f.hp = e.hp; f.guardia = e.gd; const [x, y] = cen(e.i); a.lampo = 90; if (e.curato) { hudNemici(); await attendi(90); break; } a.scossa = 220;
      if (e.f === 'forno') { vista.spruzzo(x, y + 10, 14, COLF.fuoco, { su: 0.06, r: 26 }); suono.fx('colpito', e.n); }
      else if (e.f === 'stato') { const q = f.st.brucia ? COLF.fuoco : COLF.veleno; vista.spruzzo(x, y + 6, 10, q, { su: 0.04, r: 26 }); suono.fx('stato'); }
      else { if (e.f === 'colpo' || e.f === 'tecnica' || e.f === 'mano') vista.taglio(x, y, 17 + Math.min(14, e.n * 0.5), S.P.arma.id === 'lancetta' ? 1 : 0); vista.spruzzo(x, y, 6 + Math.min(20, e.n * 0.7), e.g && !e.n ? COLF.pietra : COLF.sangue, { v: 0.08, r: 12 }); suono.fx(e.g && !e.n ? 'para' : e.crit ? 'crit' : 'colpito', e.n); }
      if (e.k === 'sorte') S.filo = performance.now() + 220; NUM.danno(e);
      if (e.n >= 20 || e.crit) scossa(Math.min(320, 120 + e.n * 4)); hudNemici(); await attendi(e.f === 'topo' || e.f === 'fulmine' ? 95 : e.f === 'stato' ? 170 : 130); break; }
    case 'moneta': suono.fx('oro'); numero(W / 2, H * 0.6, e.si ? 'Testa!' : 'Croce', e.si ? '#fbc447' : '#a89a99', e.si ? 'crit' : ''); await attendi(380); break;
    case 'manca': { const [x, y] = cen(e.i); numero(x, y, 'schiva', '#98c3ec', 'picc'); if (f) f.st.schiva--; suono.fx('vuoto'); hudNemici(); await attendi(170); break; }
    case 'muore': if (a) { a.morte = 0; f.hp = 0; const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, [14, 15, 16, 92], { v: 0.11, r: 24, vita: 700 }); suono.fx(NEMICI[f.id].boss ? 'mortone' : 'morte'); S.M.visti.nemici[f.id] = (S.M.visti.nemici[f.id] || 0) + 1; if (NEMICI[f.id].boss) { scossa(700); vista.velo = { c: [255, 251, 230], f: 0.9, t: 0, d: 700 }; } hudNemici(); await attendi(NEMICI[f.id].boss ? 1100 : 210); } break;
    case 'fonde': if (a) { a.morte = 0; f.hp = 0; const [x, y] = cen(e.i); vista.spruzzo(x, y, 30, f.id === 'larva' ? COLF.luce : f.id === 'palloncino' ? COLF.festa : COLF.sangue, { v: 0.12, r: 14 }); suono.fx({ larva: 'scoppio', palloncino: 'scoppia' }[f.id] || 'stappa'); hudNemici(); await attendi(200); } break;
    case 'stato': { if (!f) break; f.st[e.k] = e.tot; const [x, y] = cen(e.i), C = { brucia: COLF.fuoco, muffa: COLF.veleno, gelo: COLF.ghiaccio, crepa: COLF.pietra, bagnato: [88, 24, 25], folata: [90, 88, 28], debito: [9, 10, 90] }[e.k] || COLF.viola; vista.spruzzo(x, y, 9, C, { su: 0.03, r: 24 }); suono.fx('st_' + e.k); NUM.malanno(e.i, e.k, e.n); hudNemici(); await attendi(e.come === 'passa' ? 35 : 70); break; }
    case 'congelato': if (f) { f.st.gelo = 0; f.st.congelato = 1; const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, COLF.ghiaccio, { v: 0.1, r: 30 }); suono.fx('congela'); numero(x, y - 16, 'Congelato!', '#98c3ec', 'picc'); hudNemici(); await attendi(260); } break;
    case 'immune': { const [x, y] = cen(e.i); numero(x, y + 30, `${gli(e.k, 2)} immune`, '#fffbe6', ''); await attendi(360); break; }
    case 'mitica': { // tutti gli altri tremano: due giri di saette, dai poli dell'armatura a ogni nemico
      const da = vista.diLato && vista.lato.scarica(); if (e.id !== 'vivo') { const A = ATTO9[e.id] || [[200, 200, 200], 'botto']; suono.fx(A[1]); vista.mitica(e.id, S.vis.foes.map((f, i) => f.hp > 0 ? cen(i) : null).filter(Boolean), da?.da); await attendi(vista.quieto ? 150 : 300); scossa(420); if (!vista.quieto) vista.velo = { c: A[0], f: 0.4, t: 0, d: 240 }; await attendi(vista.quieto ? 60 : 160); break; }
      suono.fx('fulmine'); scossa(420); if (!vista.quieto) vista.velo = { c: [180, 245, 255], f: 0.5, t: 0, d: 260 };
      for (let g = 0; g < (vista.quieto ? 1 : 2); g++) { S.vis.foes.forEach((f, i) => { if (!(f.hp > 0)) return; const [x, y] = cen(i); if (da) for (const [a, b] of da.da) vista.saetta(a, b, x, y, da.cols); else vista.saetta(W / 2, H, x, y, [90, 88]); vista.spruzzo(x, y, 14, [90, 88, 85], { v: 0.12, r: 14 }); }); await attendi(150); } break; }
    case 'fulmine': { const [x, y] = cen(e.i); vista.fulmineA(x, y); suono.fx('fulmine'); if (!vista.quieto) vista.velo = { c: [255, 240, 170], f: 0.22, t: 0, d: 100 }; await attendi(50); break; }
    case 'guardia': v.guardia = e.tot; suono.fx('guardia'); numero(...vista.tu(0.86), gli('guardia', 2) + '+' + e.n, '#c5d2d6', 'picc'); hud(); await attendi(70); break;
    case 'cura': v.hp = e.hp; suono.fx('cura'); numero(...vista.tu(0.8, -20), '+' + e.n, '#a7cf55'); hud(); await attendi(120); break;
    case 'paga': v.hp = e.hp; numero(...vista.tu(0.82, 20), '-' + e.n, '#e8705a', 'picc'); hud(); await attendi(60); break;
    case 'fiato': v.fiato = e.tot; suono.fx('fiato'); numero(...vista.tu(0.84), gli('fiato', 2) + '+' + e.n, '#98c3ec', 'picc'); hud(); await attendi(90); break;
    case 'tuoStato': v.st[e.k] = e.tot; suono.fx(e.k === 'forza' ? 'fiato' : 'malanno'); numero(...vista.tu(0.78), `${gli(e.k, 2)} ${GLOSSARIO[e.k]?.[0] || ''} ${e.n}`, e.k === 'forza' ? '#ffb25e' : '#dd9be0', 'picc'); hud(); await attendi(190); break;
    case 'resisti': numero(...vista.tu(0.78), 'Nella bottiglia!', '#a7cf55', 'picc'); await attendi(200); break;
    case 'topi': v.topi = e.n; suono.fx('topo'); hud(); await attendi(70); break;
    case 'morso': suono.fx('topo'); await attendi(25); break;
    case 'dado': { suono.fx('dado'); numero(W / 2, H * 0.62, e.n + (e.k > 1 ? ` x${e.k}!` : ''), e.k > 1 ? '#fbc447' : '#fffbe6', e.k > 1 ? 'crit' : ''); await attendi(330); break; }
    case 'carica': suono.fx('carica'); numero(...vista.tu(0.7), 'x' + (1 + e.n), '#ffb25e'); await attendi(200); break;
    case 'ricarica': suono.fx('ricarica'); await attendi(180); break;
    case 'stappa': { const [x, y] = cen(e.i); if (f) f.st.crepa = 0; vista.spruzzo(x, y, 30, [90, 92, 54], { v: 0.13, r: 8, su: 0.05 }); suono.fx('stappa'); await attendi(90); break; }
    case 'interessi': S.b.foes.forEach((q, i) => { if (v.foes[i]) v.foes[i].st.debito = q.st.debito; }); suono.fx('st_debito'); hudNemici(); await attendi(120); break;
    case 'eco': if (e.come === 'bis') { suono.fx('eco'); numero(W / 2, H * 0.6, `${gli('nota', 2)} Bis!`, '#fbc447', ''); await attendi(230); break; } suono.fx('eco'); numero(W / 2, H * 0.6, 'Eco!', '#dd9be0', 'picc'); if (!vista.quieto) vista.velo = { c: [147, 80, 173], f: 0.25, t: 0, d: 160 }; await attendi(210); break;
    case 'oro': suono.fx('oro'); numero(...vista.tu(0.7), ico('oro', 24) + (e.n > 0 ? '+' : '') + e.n, '#fbc447', 'picc'); await attendi(110); break;
    case 'fineTurno': NUM.svolta(); for (const q of v.foes) if (q.st) { if (q.st.debole > 1e9) q.st.debole = 0; } await attendi(90); break;
    case 'nemico': NUM.svolta(); if (a) { if (['att', 'mal', 'buca', 'forte'].includes(e.tipo)) { a.affondo = 260; a.posa = 330; } else a.posa = 260; f.int = null; hudNemici(); dici(`${f.nome || NEMICI[f.id].n}: ${e.n}`, 900, true); suono.nemico(e.tipo === 'buca' || e.tipo === 'forte' ? 'att' : e.tipo, NEMICI[f.id].boss); await attendi(aspetta || 230); } break;
    case 'ahi': v.hp = e.hp; v.guardia = e.gd; if (e.n > 0) { vibra(18 + Math.min(60, e.n * 2)); vista.velo = { c: [200, 30, 40], f: Math.min(0.6, 0.22 + e.n * 0.012) * (vista.quieto ? 0.45 : 1), t: 0, d: 240 }; scossa(120 + Math.min(260, e.n * 9)); suono.fx('ahi', e.n); numero(...vista.tu(0.8), '-' + e.n, '#ff6a55', e.n >= 18 ? 'crit' : ''); } else { suono.fx('para'); numero(...vista.tu(0.82), 'parato', '#c5d2d6', 'picc'); } hud(); await attendi(210); break;
    case 'schivi': v.st.schiva = Math.max(0, (v.st.schiva || 0) - 1); suono.fx('vuoto'); numero(...vista.tu(0.8), 'schivato!', '#98c3ec', 'picc'); await attendi(190); break;
    case 'riflesso': suono.fx('specchio'); numero(...vista.tu(0.8), 'riflesso!', '#98c3ec'); v.st.specchio = 0; await attendi(200); break;
    case 'malanno': v.hp = e.hp; suono.fx('stato'); vista.velo = { c: e.k === 'brucia' ? [236, 138, 38] : [95, 138, 63], f: 0.3, t: 0, d: 220 }; numero(...vista.tu(0.8), gli(e.k, 2) + '-' + e.n, e.k === 'brucia' ? '#ff9a2e' : '#a7cf55'); hud(); await attendi(280); break;
    case 'calore': { const p = v.calore || 0; v.calore = e.n; if (e.n > p) suono.fx('caldo', e.n); else if (e.n) suono.fx('fresco'); hudNemici(); await attendi(e.n >= CALDO - 1 && e.n > p ? 190 : 90); break; }
    case 'forno': v.calore = CALDO; hudCalore(); suono.fx('vampa'); numero(W / 2, H * 0.34, 'Il forno si apre!', '#ffb25e', 'crit'); vista.fiammata(); if (!vista.quieto) vista.velo = { c: [255, 130, 40], f: 0.62, t: 0, d: 700 }; scossa(420); vibra(60); await attendi(520); break;
    case 'figura': if (f) { f.fig = e.fig; a.lampo = 110; a.nasce = 0.45; const [x, y] = cen(e.i); if (e.fx) suono.fx(e.fx); if (e.s) { numero(x, y - 18, esc(e.s), '#fbc447', ''); vista.spruzzo(x, y, 24, COLF.fuoco, { v: 0.08, r: 26, su: 0.03 }); vibra(20); } hudNemici(); await attendi(e.s ? 380 : 120); } break;
    case 'segno': { if (!f) break; f.st[e.k] = e.tot; if (e.fx) suono.fx(e.fx); if (e.posa && a) a.posa = 330; if (e.s) { const [x, y] = cen(e.i); numero(x, y - 16, `${gli(e.k, 2)} ${esc(e.s)}`, '#fbc447', ''); vibra(20); } hudNemici(); await attendi(e.s ? 340 : 24); break; }
    case 'banda': v.banda = e.b; hudBanda(); if (e.b.fr.length) suono.fx('banda'); await attendi(60); break;
    case 'tempo': v.banda = e.b; hudBanda(); if (e.ok) suono.fx('atempo', e.b.p - 1); await attendi(30); break;
    case 'stal': v.stal = { i: e.i }; hudStal(); suono.fx(e.i < 0 ? 'cricchia2' : 'cricchia'); await attendi(e.nuova ? 150 : 90); break;
    case 'crollo': { const [x, y] = vista.crolla(e.i, v.foes); v.stal = { i: null }; hudStal(); suono.fx('crollo'); await attendi(215); vista.spruzzo(x, y, 30, [2, 3, 4, 5, 6], { v: 0.12, r: e.i < 0 ? 90 : 26, su: 0.03 }); scossa(260); break; }
    case 'rata': v.rata = { a: e.a }; hudRata(); break;
    case 'vento': v.vento = { n: e.n, k: 0 }; hudVento(); suono.fx('refolo'); await attendi(110); break;
    case 'raffica': suono.fx('folata'); if (!vista.quieto) vista.velo = { c: [190, 215, 255], f: 0.34, t: 0, d: 460 }; for (const [k, q] of v.foes.entries()) if (q.hp > 0) { const [x, y] = cen(k); vista.spruzzo(x - 20, y, 12, [34, 35, 36, 90], { v: 0.16, r: 24 }); } hudVento(); await attendi(170); break;
    case 'spazza': v.guardia = e.tot; suono.fx(e.beve ? 'cura' : 'folata'); numero(...vista.tu(0.8), `${e.beve ? '' : gli('vento', 2)} ${gli('guardia', 2)}−${e.n}`, '#c5d2d6', 'picc'); hud(); await attendi(260); break;
    case 'suona': { suono.fx('rintocco'); const [x, y] = e.i < 0 ? [W / 2, H * 0.36] : cen(e.i); numero(x, y - 14, 'Don!', '#fbc447', 'crit'); if (!vista.quieto) vista.velo = { c: e.i < 0 ? [190, 60, 60] : [255, 214, 120], f: 0.42, t: 0, d: 620 }; scossa(e.i < 0 ? 420 : 220); vibra(e.i < 0 ? 70 : 25); await attendi(380); break; }
    case 'ver': v.ver = e.v; if (e.n) suono.fx('versione'); hud(); await attendi(e.n ? 90 : 10); break;
    case 'aggiornato': if (f) { const [x, y] = cen(e.i); a.scossa = 160; suono.fx('versione'); numero(x, y - 18, `${gli('ver', 2)} Aggiornato`, '#8fe0ff', ''); await attendi(260); } break;
    case 'aspirata': v.guardia = e.tot; suono.fx('no'); numero(...vista.tu(0.86), gli('guardia', 2) + '−' + e.n, '#c5d2d6', 'picc'); hud(); await attendi(160); break;
    case 'bilancia': v.bilancia = { p: e.p }; hudBilancia(); suono.fx('piatto', e.p); await attendi(60); break;
    case 'pesata': suono.fx(e.p ? 'scotta' : 'luce'); if (!vista.quieto) vista.velo = { c: e.p ? [255, 150, 110] : [255, 250, 215], f: e.p ? 0.5 : 0.62, t: 0, d: 700 }; numero(W / 2, H * 0.34, e.p ? e.p > 0 ? 'Troppe botte' : 'Troppo riparo' : 'In pari!', e.p ? '#ff9d7a' : '#fff7c2', 'crit'); vibra(e.p ? 60 : 25); await attendi(420); break;
    case 'campana': v.campana = { n: e.n }; hudNemici(); suono.fx('rintocco1', e.n); await attendi(e.n === 3 ? 260 : 110); break;
    case 'rintocco': suono.fx('rintocco'); if (!vista.quieto) vista.velo = { c: [120, 70, 190], f: 0.6, t: 0, d: 900 }; numero(W / 2, H * 0.36, 'Don!', '#e0b8ff', 'crit'); numero(W / 2, H * 0.36 + 22, e.i < 0 ? 'si prende un pezzo di te' : `si prende un pezzo di ${esc(v.foes[e.i]?.nome || NEMICI[v.foes[e.i]?.id]?.n || 'lui')}`, '#e0b8ff', 'picc'); scossa(420); vibra(70); await attendi(560); break;
    case 'veglia': if (f) { f.hp = e.hp; const [x, y] = cen(e.i); suono.fx('luce'); numero(x, y - 14, 'resta acceso!', '#ffb25e', 'picc'); vista.spruzzo(x, y, 14, COLF.fuoco, { su: 0.05, r: 24 }); hudNemici(); await attendi(330); } break;
    case 'chiusa': suono.fx('scatta'); numero(...vista.tu(0.76), `${TIPI[e.a]}: ${GENERE[e.a]} nella bara`, '#ff8f7a', 'picc'); hud(); await attendi(420); break;
    case 'spezza': if (f) { f.max = e.max; const [x, y] = cen(e.i); suono.fx('stappa'); numero(x, y - 14, 'Si spezza!', '#fbc447', ''); vista.spruzzo(x, y, 26, COLF.sangue, { v: 0.11, r: 10 }); hudNemici(); await attendi(380); } break;
    case 'multa': suono.fx('timbro'); if (a) a.posa = 420; numero(W / 2, H * 0.36, `Multa! −${e.n ?? ''}`, '#ff8f7a', 'crit'); scossa(200); await attendi(420); break;
    case 'applauso': suono.fx('applausi'); numero(W / 2, H * 0.3, 'Applauso!', '#fbc447', 'crit'); vista.coriandoli(70); await attendi(420); break;
    case 'scoppio': if (f) { const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, COLF.festa, { v: 0.15, r: 10 }); suono.fx('scoppia'); await attendi(120); } break;
    case 'schianto': if (f) { const [x, y] = cen(e.i); a.scossa = 320; suono.fx('schianto'); numero(x, y - 16, 'Si schianta!', '#fbc447', ''); vista.spruzzo(x, y + 12, 24, [85, 88, 90, 3, 4], { v: 0.12, r: 18 }); scossa(260); await attendi(380); } break;
    case 'botto': suono.fx('botto'); if (!vista.quieto) vista.velo = { c: [255, 240, 190], f: 0.9, t: 0, d: 800 }; for (let k = 0; k < 5; k++) vista.spruzzo(W * (0.12 + 0.19 * k), H * (0.16 + 0.14 * (k % 2)), 26, [COLF.festa[k], 90], { v: 0.13, r: 3, g: 0.00006, vita: 1100 }); scossa(700); vibra(120); await attendi(620); break;
    case 'alba': suono.fx('gallo'); if (!vista.quieto) vista.velo = { c: [255, 214, 150], f: 0.55, t: 0, d: 900 }; numero(W / 2, H * 0.4, 'Tutto da capo', '#ffe9b0', ''); v.guardia = 0; v.st = { ...e.st }; e.foes.forEach((st, i) => { if (v.foes[i]) { v.foes[i].st = { ...st }; v.foes[i].guardia = 0; } }); hud(); await attendi(620); break;
    case 'sigilli': suono.fx('timbro'); scossa(160); numero(...vista.tu(0.86, 0, 0.3), 'Mancina sigillata', '#ff8f7a', 'picc'); hud(); await attendi(320); break;
    case 'salta': { const [x, y] = cen(e.i); if (f) { f.st.congelato = f.st.stordito = 0; } numero(x, y, 'salta il turno', '#98c3ec', 'picc'); hudNemici(); await attendi(240); break; }
    case 'arriva': { const q = e.foe || S.b.foes[e.i]; v.foes[e.i] = { ...q, st: { ...q.st } }; } suono.fx('arriva'); hudNemici(); await attendi(240); break;
    case 'rinasce': if (f) { f.hp = e.hp; f.st = {}; a.nasce = 0; suono.fx('arriva'); const [x, y] = cen(e.i); numero(x, y, 'si rimonta!', '#ecdfb9', 'picc'); hudNemici(); await attendi(320); } break;
    case 'sana': if (f) { f.hp = e.hp; const [x, y] = cen(e.i); vista.spruzzo(x, y, 14, COLF.veleno, { su: 0.05, r: 26 }); numero(x, y - 10, '+' + e.n, '#a7cf55'); suono.fx('cura'); hudNemici(); await attendi(200); } break;
    case 'guardiaN': if (f) { f.guardia = e.tot; const [x, y] = cen(e.i); numero(x, y, gli('guardia', 2) + '+' + e.n, '#c5d2d6', 'picc'); suono.fx('guardia'); hudNemici(); await attendi(140); } break;
    case 'intento': if (f) { f.int = e.k; f.imp = S.b.foes[e.i]?.imp; f.ber = S.b.foes[e.i]?.ber; if (e.fx) suono.fx(e.fx); if (e.s) { const [x, y] = cen(e.i); a.scossa = 200; numero(x, y - 16, esc(e.s), '#fbc447', ''); hudNemici(); await attendi(330); } } break;
    case 'passo': v.ordine = e.l; v.passo = e.p; S.loro = e.q[0] === 'n' ? 1 : 0; hudFila(); if (S.loro) hud(); await attendi(S.loro ? 160 : 40); break;
    case 'turno': { S.loro = 0; const r = S.b; v.fiato = e.fiato; v.guardia = e.gd; r.foes.forEach((q, i) => { if (v.foes[i] && v.foes[i].uid === q.uid) { v.foes[i].st = { ...q.st }; v.foes[i].guardia = q.guardia; v.foes[i].int = q.int; v.foes[i].imp = q.imp; v.foes[i].ber = q.ber; } }); v.st = { ...r.st }; hud(); await attendi(40); break; }
    case 'fase': if (e.s) { cartello(e.s, e.d); if (e.fx) suono.fx(e.fx); suono.fx('boss'); scossa(400); await attendi(1300); break; } cartello(e.n === 2 ? 'Trabocca' : "L'ultimo giro", e.n === 2 ? 'Re Feccia si arrabbia.' : 'Re Feccia non ha più niente da perdere.'); suono.fx('boss'); scossa(500); await attendi(1300); break;
    case 'rialzati': v.hp = e.hp; suono.fx('rialzati'); vista.velo = { c: [255, 251, 230], f: 1, t: 0, d: 700 }; cartello(e.s || 'Non ancora', 'Ti rialzi.'); hud(); await attendi(1300); break;
    case 'dici': dici(e.s, 1500, true); await attendi(500); break;
    case 'contro': case 'contrato': case 'perdifiato': await TAC.contro(e, S.b); break;
    case 'tecnicaN': case 'tecnicaS': case 'tecnicaV': case 'tiepido': await TAC.tecnica(e, S.b); break;
    case 'attesa': { const ms = TAC.evento(e, S.b); if (ms) await attendi(ms); break; }
    case 'carta': suono.fx('prendi'); hud(); { const t = $('.tarocco'); t?.classList.add('gira'); } await attendi(300); break;
    case 'colonia': suono.fx('miao'); numero(...vista.tu(0.7), 'Arriva la colonia!', '#ff9a86', ''); await attendi(320); break;
    default: await COMP.storie[e.t]?.(e, v, W, H);
  }
}
const scossa = ms => { if (!vista.quieto) vista.scossa = Math.max(vista.scossa, ms); };
async function vittoria() {
  const P = S.P, g = S.g, b = S.b; S.occupato = true; hud(); await attendi(260); if (!stesso(b)) return; S.espPrima = { liv: P.liv, exp: P.exp }; TRO.vinto(P, g, b); const r = G.dopoScontro(P, g, b); LIN.vinto(g); P.scontro = null; suono.fx('vinto'); if (g.ids[0] === 'prima') { S.M.caduto = null; P.caduto = null; }
  const SC = scenaDi(g); if (g.tipo === 'boss' || SC) for (const p of squadra(P)) medaglie(LIN.conta(p, M => G.maestria(M, p))); if (SC) S.cam = { x: P.pos.x, y: P.pos.y, a: P.pos.d * Math.PI / 2 };
  $('#oro').innerHTML = ico('oro', 24) + P.oro; dici(`${r.scopo ? r.scopo.s + '. ' : ''}+${r.exp} EXP, +${r.oro} monete${r.tappi ? `, +${r.tappi} tappi` : ''}${r.cura > 0 ? `, +${r.cura} vita` : ''}`, r.scopo ? 3400 : 2200); await attendi(g.tipo === 'boss' ? 900 : 480); if (!stesso(b)) return;
  if (g.tipo === 'boss' && P.piano >= FINE) { P.battuto = g.ids[0]; P.giaVinta = 1; if (P.piano >= G.PIANI) { S.espPrima = null; registra(true); return finePartita(true); } }
  S.stato = 'esplora'; S.arena = S.b = S.vis = null; S.g = null; S.occupato = false; vista.att.clear(); $('#nemiciHud')?.remove(); for (const x of el.sopra.querySelectorAll('.targa,#calore,#banda,#stal,#campana')) x.remove(); barraAlta(); pannelloEsplora(); guarda(P.mappa, P.pos.x, P.pos.y); mini(); musicaPiano(); misura(); riempiEsp(r.su > 0); annunciaPorta(G.porta(P)); const resta = svelaScale(P.mappa, P.pos.x, P.pos.y); if (resta != null) setTimeout(() => { if (S.P === P && S.stato === 'esplora') dici(resta ? 'Ne resta uno solo, e sorveglia le scale. Te l\'ho segnato sulla mappa.' : 'Qui non c\'è più nessuno. Le scale sono segnate sulla mappa.', 4600); }, 2600); libereLeScale(); mini(); if (P.avvisi?.length) setTimeout(avvisi, 900);
  if (g.premio?.t === 'diva') return libera('diva'); if (g.premio?.t === 'libera') return libera(g.premio.chi);
  const medico = squadra(P).find(p => p.chi === 'dottore'), ids = medico ? sulTavolo(medico, g.ids) : []; if (ids.length) { if (medico !== S.P) { S.torna = S.P.chi; DUE.cambia(medico, 1); } P.sospeso = { tipo: 'pezzi', ids, poi: g.premio }; registra(true); return COMP.tavolo(ids, g.premio); }
  if (g.premio && g.premio.t !== 'exp') return premia(g.premio); if (r.resa) { P.sospeso = { tipo: 'evento', ev: 'resa', x: -9, y: -9 }; registra(true); S.occupato = true; await attendi(520); if (S.P !== P || S.stato !== 'esplora') return; S.occupato = false; return mostraEvento('resa', -9, -9); } registra(true); if (!r.su && !r.altro?.su) return; S.occupato = true; await attendi(620); if (S.P !== P || S.stato !== 'esplora') return; S.occupato = false; seguito(); // la barra si riempie, poi scegli
}
azioni.innesta = (k, via) => { // il dottore si monta un pezzo, o lo lascia lì
  const P = S.P, { ids, poi } = S.tavolo; if (k && P.innesti.length >= posti(P) && typeof via !== 'string') return COMP.togli(k);
  if (k) { monta(P, k, via); trasforma(P); aggancia(P); suono.fx('trapano'); } else P.rifiutati = [...new Set([...(P.rifiutati || []), ...ids])];
  P.sospeso = null; S.foglio = null; chiudi(); barraAlta(); pannelloEsplora(); registra(true); const avanti = () => { if (poi && poi.t !== 'exp') premia(poi); else seguito(); }; if (P.appena?.length) annunciaForme(avanti); else avanti();
};
function libera(chi) { // qualcuno è salvo: da adesso si può scendere con lui
  const P = S.P, M = S.M, L = VOCI[chi].libera, C = PERSONAGGI[chi]; M.liberi[chi] = 1; for (const id in C.libera) M.visti.armi[id] = 1; P.manca = P.manca.filter(x => x !== chi); if (chi === 'diva') { P.cerca = 0; P.nana = 0; } const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.4)); P.hp += n;
  const pr = G.preparaPremio(P, { t: 'cimelio' }, 0); [pr.titolo, pr.nota] = L.premio; P.sospeso = { tipo: 'premio', pr }; registra(true); pannelloEsplora(); suono.musica('osteria'); suono.fx(L.fx);
  foglio(`<div class="spazio"></div><div class="libera">${ritratto('mondo', L.fig, L.k || 3)}</div><h2 class="centro">${esc(L.t)}</h2><p style="font-size:18px">${esc(L.p)}</p><p style="font-size:18px" class="battuta">«${esc(L.b)}»</p><p class="nota">Recuperi ${n} punti vita. ${esc(L.n)}</p><button class="tasto forte" data-a="chiudi" autofocus>${esc(L.ok)}</button><div class="spazio"></div>`, { dopo: () => { musicaPiano(); mostraPremio(pr); } });
}
async function sconfitta() { if (S.P.diviso) { S.occupato = true; hud(); suono.fx('sconfitta'); const b = S.b; await attendi(700); if (S.b === b) LIN.giu(); return; } if (vista.diLato) for (const q of vista.lato.eroi) q.giu = true; const b = S.b, due = squadra(S.P).length > 1; S.occupato = true; hud(); suono.musica(null); suono.fx('sconfitta'); vista.velo = { c: [30, 4, 10], f: 0.9, t: 0, su: 800, d: 2400 }; cartello(...(due ? ['Fine', 'Restate quaggiù tutti e due.'] : VOCI[S.P.chi]?.cade || ['Fine', `${S.P.nome} resta quaggiù.`])); await attendi(2100); if (stesso(b)) finePartita(false); }
function consiglioDiff(P, r, vinta) { // a fine discesa: se era troppo facile o troppo dura, dillo
  const t = perTe(), D = REGOLE.difficolta, b = x => `<b>${esc(D[x].n)}</b>`; if (S.M.diff !== r.diff) return '';
  if (vinta && t > r.diff) return `<p class="consiglio">${ico('d_' + D[t].id, 48)}<span>${P.stat.subiti < P.hpMax * 3 ? `In ${P.piano > 9 ? 'dodici' : 'nove'} piani hai perso ${P.stat.subiti} punti vita: ti sta stretta. ` : ''}La prossima falla a ${b(t)}, che paga anche di più.</span></p>`;
  if (!vinta && t < r.diff && P.piano < 4) return `<p class="consiglio">${ico('d_' + D[t].id, 48)}<span>A ${b(t)} si arriva più giù. Con i tappi riempi la dispensa, e poi ci riprovi.</span></p>`; return '';
}
function finePartita(vinta, molla = 0) { // molla: è risalito da solo, non è morto
  const P = S.P, M = S.M, l = luogo(P), r = LIN.fine(M, P, vinta, () => G.chiudiPartita(M, P, vinta)), nome = P.nome, piano = P.piano, fin = vinta ? P.battuto || S.g?.ids[0] || 're' : ''; if (vinta) (M.finali ||= {})[l] = (M.finali[l] || 0) + 1; TRO.fine(P, vinta || !!P.giaVinta); S.P = null; S.stato = 'finita'; meda.length = 0; $('.medaglia')?.remove(); S.b = S.vis = null; S.occupato = false; registra(true); suono.musica(vinta ? 'osteria' : null); vista.velo = null;
  const armi = `${ico(P.arma.id, 48)}${ico(P.mano.id, 48)}${P.incanto ? ico(P.incanto.id, 48) : ''}`;
  const due = squadra(P).length > 1, suo = VOCI[P.chi], L = vinta ? OSTE.dopo[fin] || (fin === 'cecita' ? (suo || OSTE).grotte.dice : suo ? suo.vinta : OSTE.vinto) : molla ? OSTE.molla : suo ? suo.persa : OSTE.morto, fr0 = L[Math.random() * L.length | 0]; S.frase = typeof fr0 === 'function' ? fr0(nome) : fr0; S.parla = null;
  S.P = P; el.alto.hidden = true; if (r.maestria.some(x => x.dopo.l > x.prima.l)) setTimeout(() => suono.fx('premione'), 900);
  foglio(`<div class="spazio"></div>${OSTE.fini[fin] ? `<h2>${esc(OSTE.titoli[fin])}</h2><p style="font-size:18px">${esc(suo ? suo.fini[fin] : OSTE.fini[fin](nome))}</p>` : fin === 'cecita' ? `<h2>Hai trovato il fondo</h2><p style="font-size:18px">${esc(suo ? suo.grotte.fine : OSTE.grotte.fine(nome))}</p>` : vinta ? `<h2>Hai svuotato la cantina</h2><p style="font-size:18px">Re Feccia è uno scolo nel pavimento. ${suo ? esc(suo.trionfo) : `${esc(nome)} risale nove piani con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto.`}</p>` : molla ? `<h2>${due ? `${squadra(P).map(p => esc(corto(p.chi))).join(' e ')} tornano su` : `${esc(suo ? corto(P.chi) : nome)} torna su`}</h2><p style="font-size:18px">La discesa finisce qui, al ${nomePiano(P).toLowerCase()}. I tappi fin qui ${due ? 'restano a tutti e due' : 'sono tuoi'}. ${due ? '' : 'L\'arma è rimasta giù: se ci torni, dovrai riprendertela.'}</p>` : due ? `<h2>${squadra(P).map(p => esc(corto(p.chi))).join(' e ')} non tornano su</h2><p style="font-size:18px">È finita al ${nomePiano(P).toLowerCase()}. Almeno non erano soli.</p>` : suo ? `<h2>${esc(suo.fine[0])}</h2><p style="font-size:18px">${esc(suo.fine[1](piano))}</p>` : `<h2>${esc(nome)} non torna su</h2><p style="font-size:18px">È finita al ${nomePiano(P).toLowerCase()}. La sua arma è rimasta lì: se ci torni, dovrai riprendertela.</p>`}${!vinta && P.giaVinta ? '<p class="consiglio">' + ico('d_' + REGOLE.difficolta[r.diff].id, 48) + '<span>La cantina però era già svuotata: <b>la vittoria resta tua</b>.</span></p>' : ''}
  <div class="palco medio"><div class="qui"></div></div>${MAE.fine(r.maestria, volto, r.maestria?.[0]?.n ? `${r.quanti ? `${r.quanti} ${r.quanti > 1 ? 'piani superati' : 'piano superato'}` : 'Per esserci sceso'}${r.vittoria ? ', cantina svuotata' : ''}, a ${esc(REGOLE.difficolta[r.diff].n)}` : '')}<div class="conti">${P.ruolo ? `<span>Ruolo</span><span>${esc(nomeRuolo(P))}</span>` : ''}<span>Livello raggiunto</span><span>${P.liv}</span><span>Nemici battuti</span><span>${P.stat.uccisi}</span><span>Colpo più forte</span><span>${P.stat.record}</span><span>Doni raccolti</span><span>${P.doni.length}</span><span>Difficoltà</span><span>${esc(REGOLE.difficolta[r.diff].n)}</span><span>Piani superati: ${r.quanti}</span><span>+${r.piani} tappi</span><span>Boss e nemici duri</span><span>+${r.extra} tappi</span>${r.vittoria ? `<span>Vittoria</span><span>+${r.vittoria} tappi</span>` : ''}<span class="tot">Totale</span><span class="tot">${r.tot} tappi</span></div>
  ${TRO.presi(P)}${P.presi?.length ? `<h3>Da ora li scegli prima di scendere</h3><div class="presi">${P.presi.map(x => `<span>${ico(x.id, 32)}${esc(x.tec ? ARMI[x.id].tecnica2.n : (ARMI[x.id] || MANI[x.id] || INCANTI[x.id]).n)}</span>`).join('')}</div>` : ''}${r.nuovi?.length && r.nuovi[0].passo == null ? `<p>Missione compiuta: da ora puoi scegliere <b>${esc(ARMI[r.nuovi[0].id].n)}</b>.</p>` : ''}${r.spiriti.length ? `<p>Nuovo spirito in cantina: ${r.spiriti.map(s => `<b style="color:${SPIRITI[s].col}">${esc(SPIRITI[s].n)}</b> (${SPIRITI[s].ramo})`).join(', ')}.</p>` : ''}${vinta && r.prima && r.diff > 1 ? `<p>Prima vittoria a <b>${esc(REGOLE.difficolta[r.diff].n)}</b> con ${esc((PERSONAGGI[P.chi] || PERSONAGGI.garzone).n.replace(/^(Il|La) /, x => x.toLowerCase()))}.</p>` : ''}
  ${consiglioDiff(P, r, vinta)}<button class="tasto forte" data-a="finito" autofocus>Torna all'osteria</button><div class="spazio"></div>`);
  metti3d($('.palco .qui'), P, { quieto: vista.quieto, nome: `${nome}, com'era alla fine`, riserva: armi });
}
azioni.finito = () => { S.P = null; S.foglio = null; registra(true); chiudi(); osteria(S.frase); };

// dettagli
const immuni = D => D.immune ? `<p class="r">${colora(D.immune.map(k => GLOSSARIO[k][0]).join(' e '))} non gli fa niente: è immune.</p>` : '';
function infoNemico(i) {
  const b = S.b, e = b.foes[i]; if (!e || e.hp <= 0) return; const D = NEMICI[e.id], m = mossaDi(e), p = b.previsto(e), st = Object.entries(e.st).filter(([k, v]) => v > 0 && GLOSSARIO[k]);
  foglio(`<div class="spazio"></div><div class="testa">${inPosa(figura(e))}<div><h2>${esc(e.nome || D.n)}</h2><p>${esc(D.d)}</p></div></div>${b.scopo ? `<p style="color:var(--oro)">${SCO.racconta(b, e)}</p>` : ''}${D.regola ? `<p>${colora(D.regola)}</p>` : ''}${immuni(D)}${chiuseHtml(b, e)}<p>Vita ${e.hp} su ${e.max}${e.guardia ? `, Guardia ${e.guardia}` : ''}. Velocità ${velNemico(e.id, S.P.piano)}, la tua ${velEroe(S.P)}.</p>${m && !(b.st.buio > 0) ? `<div class="voce">${gli(INTENTI[m.t][0], 2.5)}<div><b>${b.mente ? 'Adesso: ' : ''}${esc(nomeMossa(m, b, e))}</b><p>${INTENTI[m.t][1]}${p && p[0] ? `: ${p[0]} danni${p[1] > 1 ? `, ${p[1]} volte` : ''}` : ''}${quantaPara(m, b) ? `${p && p[0] ? ', e prende' : ': prende'} ${quantaPara(m, b)} Guardia` : ''}.${DUE.suChi(e)}${m.dice ? ' ' + colora(m.dice) : ''}</p></div></div>` : ''}${st.map(([k, v]) => `<div class="voce">${gli(k, 2.5)}<div><b>${GLOSSARIO[k][0]} ${['congelato', 'stordito', 'tesa'].includes(k) ? '' : v}</b><p>${GLOSSARIO[k][1]}</p></div></div>`).join('')}${TAC.mosse(b, e)}<button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`);
}
function adesso(a) { // cosa succede se la usi in questo momento, un nemico alla volta e con i numeri veri
  const b = S.b, i = b.verso(a), puo = i >= 0 && b.puo(a, i), b1 = puo ? b : b.copia(); if (!puo) b1.fiato = 12; const q = i >= 0 ? anteprima(b1, a, i) : null, suo = a === 'tecnica' ? COMP.suo(S.P)?.dettaglio?.(b) || '' : ''; if (!q) return suo;
  const mali = st => Object.entries(st).map(([k, n]) => `${gli(k === 'congelato' ? 'gelo' : k, 1.5)} ${GLOSSARIO[k]?.[0] || k}${['acceso', 'congelato', 'stordito'].includes(k) ? '' : ' ' + n}`), righe = q.nemici.map(e => { const l = [e.vuoto ? e.d ? 'schiva il primo colpo' : '<b>lo schiva</b>' : '', e.max > e.min ? `circa <b>${e.min}-${e.max} danni</b>` : e.d ? `<b>${e.d} danni</b>${e.volte > 1 ? ` in ${e.volte} colpi` : ''}` : '', e.para ? `${gli('guardia', 1.5)} ${e.d ? 'altri ' : ''}${e.para} li para la sua Guardia` : '', ...mali(e.st), e.muore ? '<b class="ko">lo stende</b>' : '', e.via ? '<b class="ko">scappa</b>' : ''].filter(Boolean); return l.length ? `<li><i>${esc(b.foes[e.i].nome || NEMICI[b.foes[e.i].id].n)}</i><span>${l.join(', ')}</span></li>` : ''; }).join('');
  const tu = [q.g > 0 ? `${gli('guardia', 1.5)} ${q.g} Guardia` : '', q.cura ? `${gli('cuore', 1.5)} +${q.cura} vita` : '', q.persa ? `−${q.persa} vita` : '', q.fiato ? `${gli('fiato', 1.5)} +${q.fiato} Fiato` : '', q.oro > 0 ? `+${q.oro} monete` : '', q.crea ? `una creatura: ${q.crea.f} danni e ${q.crea.vita} vita` : '', puo ? q.resta ? `poi ti ${q.resta === 1 ? 'resta' : 'restano'} ${q.resta} Fiato` : 'poi hai finito il Fiato' : ''].filter(Boolean).join(', ');
  return `${righe || tu ? `<div class="adesso"><h3>${puo ? 'Se la usi adesso' : 'Appena hai il Fiato'}</h3><ul>${righe}${tu ? `<li><i>Tu</i><span>${tu}</span></li>` : ''}</ul>${q.caso ? `<p class="nota">Una parte va su nemici a caso: in tutto sono circa ${q.tot} danni.</p>` : ''}${S.P.chi === 'ctrlz' && a === 'tecnica' ? '<p class="nota">Se a una riga scappa un Bug, i numeri cambiano. Quasi sempre in meglio.</p>' : ''}</div>` : ''}${suo}`;
}
function infoMossa(a) {
  const b = S.b, P = S.P, d = b.def(a); if (!d) return; const id = a === 'mano' ? P.mano.id : a === 'incanto' ? P.incanto.id : P.arma.id, miei = P.doni.filter(x => DONI[x.id].slot === a), c = b.costo(a);
  foglio(`<div class="spazio"></div>${cartaPotere(P, { tipo: a, og: a === 'mano' || a === 'incanto' ? id : null, eti: TIPI[a], su: (c ? c + ' Fiato' : 'gratis') + (b.mirata(a) ? ', sul nemico scelto' : ''), nome: d.n, testo: `<p>${colora(d.t(b))}</p>` })}${adesso(a)}${a === 'colpo' || a === 'tecnica' ? P.arma.mod.map(m => `<div class="voce"><div><b>${esc(ARMI[P.arma.id].mod[m].n)}</b><p>${colora(ARMI[P.arma.id].mod[m].t)}</p></div></div>`).join('') : ''}${miei.length ? `<h3>Doni che la potenziano</h3><div class="opz">${miei.map(x => cartaDono(P, x)).join('')}</div>` : ''}<button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`);
}

// ================= COMANDI =================
let tenuto = false, tt = 0, giu = null;
function premuto(dove, cosa, spiega) { // tenere premuto una mossa o un nemico apre la spiegazione
  dove.addEventListener('pointerdown', e => { const c = e.target.closest(cosa); tenuto = false; clearTimeout(tt); if (c) tt = setTimeout(() => { tenuto = true; spiega(c); }, 420); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) dove.addEventListener(n, () => { clearTimeout(tt); setTimeout(() => { tenuto = false; }, 60); });
}
premuto(el.sotto, '[data-m]', c => infoMossa(c.dataset.m));
premuto(el.sopra, '.foe', c => { if (S.stato === 'scontro' && !S.occupato) infoNemico(+c.dataset.a.split(':')[1]); });
document.addEventListener('contextmenu', e => { if (e.target.closest('#gioco')) e.preventDefault(); });
el.scena.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY, t: performance.now() }; });
el.scena.addEventListener('pointerup', e => {
  if (!giu || S.stato !== 'esplora' || !el.foglio.hidden || e.target.closest('#mini')) { if (S.stato === 'scontro' && S.occupato) S.fretta = true; giu = null; return; }
  const dx = e.clientX - giu.x, dy = e.clientY - giu.y, r = el.scena.getBoundingClientRect(), u = (e.clientX - r.left) / r.width; giu = null; S.passi = null;
  if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) return void gira(dx > 0 ? -1 : 1);
  if (Math.abs(dy) > 34) return void passo(dy < 0 ? 1 : -1);
  if (u < 0.24) gira(-1); else if (u > 0.76) gira(1); else passo(1);
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
  if (!el.foglio.hidden) { if (k === 'escape' && el.foglio.querySelector('[data-a="chiudi"]')) { azioni.chiudi(); e.preventDefault(); } else if (/^[1-4]$/.test(k)) { el.foglio.querySelectorAll('.opz button')[+k - 1]?.click(); } return; }
  if (S.stato === 'esplora') { const m = { arrowup: () => passo(1), w: () => passo(1), arrowdown: () => passo(-1), s: () => passo(-1), arrowleft: () => gira(-1), a: () => gira(-1), arrowright: () => gira(1), d: () => gira(1), m: azioni.mappa, i: azioni.zaino, f: azioni.bevi }[k]; if (m) { e.preventDefault(); S.passi = null; m(); } }
  else if (S.stato === 'scontro') { if (/^[1-4]$/.test(k)) azioni.usa(AZ[+k - 1]); else if (k === ' ' || k === 'e') { e.preventDefault(); azioni.fine(); } else if (k === 'arrowleft' || k === 'arrowright') { const v = S.b.vivi(), q = v.indexOf(S.b.tg); if (v.length) punta(v[(q + (k === 'arrowright' ? 1 : v.length - 1)) % v.length]); } else if (k === 'f') azioni.bevi(); else if (k === 'l') azioni.lume?.(); else if (k === 'q') azioni.passa(1 - (radice(S.P).davanti || 0)); }
});
document.addEventListener('visibilitychange', () => { suono.pausa(document.hidden); if (document.hidden && S.M) registra(true); });
// Quando esce una versione nuova mentre la pagina è aperta, si riparte da qui.
window.claude?.hot?.snapshot?.(() => salva.inProva() ? { ...salva.quellaVera(), t: Date.now() } : ({ t: Date.now(), M: S.M, P: S.stato === 'finita' ? null : radice(S.P), dentro: S.stato === 'esplora' || S.stato === 'scontro' }));
window.gioco = { LIN, S, G, vista, azioni, apriCosa: tocca, combatti, entra, libera, COMP, foglio, prendiPartita, osteria, annunciaForme, barraAlta, cartellino, finePartita, mostraPremio }; // comodo per le prove
if (window.claude?.hot?.ready) window.claude.hot.ready(d => avvia(d || {})); else avvia(window.claude?.hot?.data || {});
