// Il gioco vero e proprio: schermate, comandi, racconto dei combattimenti.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI, tecnicaDi } from './armi.js';
import { PERSONAGGI, FAMIGLIE, diClasse } from './personaggi.js';
import { VOCI, OSTE } from './voci.js';
import { SBLOCCHI, avvisoDi } from './sblocchi.js';
import { sulTavolo, monta, posti } from './pezzi.js';
import { compagni } from './compagni.js';
import { impresaDi, SCALE } from './imprese.js';
import { DONI, SPIRITI, SLOT, RARITA } from './spiriti.js';
import { CIMELI } from './cimeli.js';
import { FORME, servono, conteggio, trasforma } from './forme.js';
import { NEMICI, GRUPPI, BOSS } from './nemici.js';
import { LUOGHI, BIVIO, SEGUITO, luogo, posto, alBivio, prendiStrada } from './luoghi.js';
import { EVENTI, scegliEvento } from './eventi.js';
import { Scontro, aggancia, valore, nomeMossa, CALDO } from './motore.js';
import { DIR, cella, cosaA, guardiaA, guarda, strada } from './mappa.js';
import { ATL } from './atlante.js';
import { Vista, carica, disegnaSu } from './vista.js';
import { esc, ico, gli, tip, colora, scheda, chipFam, chipSua, schedaArma, schedaChi, riga, stelle, cartaPotere, tessera, finto, TIPI, GLOSSARIO, INTENTI, PREMI, GUIDA } from './testi.js';
import * as salva from './salva.js';
import * as suono from './suono.js';
import { ospedale } from './ospedale.js';
import { tavolo } from './tavolo.js';

const $ = s => document.querySelector(s), el = { gioco: $('#gioco'), alto: $('#alto'), scena: $('#scena'), cv: $('#cv'), sopra: $('#sopra'), mini: $('#mini'), miniCv: $('#miniCv'), riga: $('#riga'), sotto: $('#sotto'), foglio: $('#foglio'), squadra: $('#squadra') };
const S = { stato: 'carica', M: null, P: null, b: null, g: null, vis: null, cam: { x: 0, y: 0, a: 0 }, mov: null, occupato: false, fretta: false, tg: 0, ritratti: [], passi: null };
const vista = new Vista(el.cv);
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
  const c = el.gioco.classList; c.toggle('hd', R === 2); c.toggle('pixel', i.testo === 'pixel'); c.toggle('crt', !!i.crt); el.gioco.style.setProperty('--zt', ZOOM[i.grande] || 1); suono.imposta(i);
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
      const Q = n.P ? `${n.P.nome}, piano −${n.P.piano}` : `${n.M.tappi} tappi, nessuna discesa aperta`;
      foglio(`<div class="spazio"></div><h2>Due partite</h2><p style="font-size:18px">Online c'è una partita più recente, fatta da un altro dispositivo: ${esc(Q)}. Quale tieni?</p><button class="tasto forte" data-a="online" autofocus>Quella online</button><button class="tasto piano" data-a="questa">Questa qui</button><div class="spazio"></div>`);
      azioni.online = () => { adotta(n); usa(); S.foglio = null; chiudi(); S.stato = 'osteria'; vista.att.clear(); el.sopra.innerHTML = ''; osteria(); registra(true); };
      azioni.questa = () => { usa(); S.foglio = null; chiudi(); registra(true); };
    }; chiedi();
  });
  if (!d.t && window.claude?.use) { $('#caricaT').textContent = 'Cerco la tua partita…'; await Promise.race([cerca, new Promise(r => setTimeout(r, 1600))]); }
  aperto = true; $('#bZaino').innerHTML = ico('chiavi', 32); $('#bOpz').innerHTML = ico('ingranaggio', 32);
  misura(); if (caldo.dentro && S.P && !caldo.osp) entra(false); else { osteria(); if (el.gioco.dataset.apri === 'ospedale') OSP.inizio(); } requestAnimationFrame(giro);
  const c = $('#carica'); c.style.opacity = 0; setTimeout(() => c.remove(), 350);
}
function prendiPartita(P) {
  S.P = null; if (!P) return;
  P.fatti ||= []; P.forme ||= []; P.manca = Object.keys(PERSONAGGI).filter(id => id !== 'garzone' && !S.M.liberi[id]); P.vittorie = S.M.vittorie || 0; P.quadri ??= S.M.quadri || 0; P.cerca = S.M.liberi.diva ? 0 : 1;
  try { aggancia(P); S.P = P; } catch (e) { console.error(e); S.P = null; }
}
const registra = subito => { if (S.O) return OSP.registra(); if ((S.P?.quadri || 0) > (S.M.quadri || 0)) S.M.quadri = S.P.quadri; salva.scrivi(S.M, S.stato === 'finita' ? null : S.P, subito); }; // una discesa finita non si riprende
function misura() { if (S.specchio) return TAV.misura(); const r = el.scena.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; vista.misura(r.width, r.height); if (S.stato === 'scontro' && S.vis) { for (const a of vista.att.values()) a.x = 0; vista.disponi(S.vis.foes); hudNemici(); } }
new ResizeObserver(() => { misura(); if (S.stato === 'esplora' && S.P) mini(); }).observe(el.scena);

let prec = 0, viste = 0, lente = 0;
function giro(t) {
  requestAnimationFrame(giro); const i = S.M.imp, passato = t - prec; if (i.fps === 30 && passato < 28) return;
  if (vista.R === 2 && !i.scelto && i.fps !== 30 && viste < 500 && passato < 400) { viste++; if (passato > 34) lente++; if (viste > 90 && lente > viste * 0.45) { viste = 500; lenta = true; vesti(); dici('Il telefono faticava: sono tornato ai pixel grossi.', 3200); } }
  const dt = Math.min(60, passato || 16); prec = t; vista.t += dt;
  if (document.hidden || !vista.W) return; if (S.specchio) return void TAV.disegna(dt); TAV.spia();
  if (S.mov) { const m = S.mov; m.t += dt; const f = Math.min(1, m.t / m.ms), q = m.lin ? f : f * f * (3 - 2 * f); for (const k in m.a) S.cam[k] = m.da[k] + (m.a[k] - m.da[k]) * q; S.salto = m.passo ? Math.sin(f * Math.PI) * vista.H * 0.008 : 0; if (f >= 1) { S.mov = null; S.salto = 0; m.r(); } }
  const c = S.cam, back = S.stato === 'osteria' ? 0 : 0.32;
  const scena = S.stato === 'scontro' && scenaDi(S.g), m = S.stato === 'osteria' ? taverna : scena ? scena.m : S.stato === 'scontro' && S.arena || S.P?.mappa; if (!m) return;
  vista.zona = S.stato === 'osteria' ? 3 : scena ? scena.zona : S.O ? OSP.zona() : posto(S.P).amb;
  const lotta = S.stato === 'scontro';
  const osc = S.stato === 'osteria' && !vista.calmo ? Math.sin(vista.t * 0.0006) * 0.04 : 0;
  vista.mondo(m, c.x + 0.5 - Math.sin(c.a) * back, c.y + 0.5 + Math.cos(c.a) * back, c.a + osc, { salto: S.salto || 0, senza: S.g, buio: scena ? 0 : lotta ? 0.16 : 0, oriz: lotta ? 0.42 : 0.47, premio: iconaPremio, lanterna: S.vis?.st?.buio > 0 && lotta ? 0.55 : undefined });
  if (lotta && S.vis) vista.nemici(S.vis.foes, inMira(), dt);
  if (S.O) OSP.fotogramma(dt); vista.inLotta = lotta && !!S.vis; if (!lotta) vista.amica = null; vista.mostra(dt);
  if (S.ritratti.length && (vista.t / 200 | 0) !== S.rt) { S.rt = vista.t / 200 | 0; S.ritratti = S.ritratti.filter(r => r.c.isConnected); const beata = performance.now() < (S.beata || 0) || S.rt % 31 === 0; for (const r of S.ritratti) disegnaSu(r.c, r.f, r.n, r.n === 'nana' && beata ? 4 : vista.calmo ? 0 : S.rt % (r.fr || 4), r.q); }
}
function ritratto(f, n, s = 2, q) { // q: la gamma di un ritratto dipinto
  const A = ATL[f][n], id = 'r' + (S.rid = (S.rid || 0) + 1); queueMicrotask(() => { const c = document.getElementById(id); if (!c) return; disegnaSu(c, f, n, 0, q); S.ritratti.push({ c, f, n, q, fr: Math.min(4, A[4]) }); }); return `<canvas class="rit" id="${id}" width="${A[2]}" height="${A[3]}" style="width:${A[2] * s}px;height:${A[3] * s}px"></canvas>`; }
const iconaPremio = g => g.premio ? g.premio.t === 'spirito' ? 'b_' + g.premio.sp : PREMI[g.premio.t]?.[1] : null;

// ================= MESSAGGI =================
let rigaT = 0;
function dici(s, ms = 1700, alto) { el.riga.textContent = s; el.riga.classList.add('su'); el.riga.classList.toggle('inalto', !!alto); clearTimeout(rigaT); rigaT = setTimeout(() => el.riga.classList.remove('su'), ms); }
function cartello(t, s) { const d = document.createElement('div'); d.className = 'cartello'; d.innerHTML = esc(t) + (s ? `<small>${esc(s)}</small>` : ''); el.sopra.append(d); setTimeout(() => d.remove(), 2000); }
let nUlt = [];
function numero(x, y, t, col, cls = '') {
  const ora = performance.now(); nUlt = nUlt.filter(u => ora - u.t < 640); const k = nUlt.filter(u => Math.abs(u.x - x) < 22 && Math.abs(u.y - y) < 15).length; nUlt.push({ x, y, t: ora }); // se si accavallano, si spargono
  if (k) { x += [0, 15, -15, 24, -24, 6][k % 6]; y -= [0, 6, 10, -5, 1, 15][k % 6]; }
  const d = document.createElement('span'); d.className = 'num ' + cls; d.style.cssText = `left:${x * vista.px}px;top:${Math.max(24, y * vista.px)}px;color:${col}`; d.innerHTML = t; el.sopra.append(d); const m = d.offsetWidth / 2 + 3, L = el.scena.clientWidth; if (m * 2 < L) d.style.left = Math.max(m, Math.min(L - m, x * vista.px)) + 'px'; /* mai fuori dai bordi */ setTimeout(() => d.remove(), 900); }

// Missione compiuta: compare in alto appena non c'è niente di aperto sopra, e se ne va da sola
const meda = []; let medaT = 0;
function medaglie(l) { if (!l.length) return; for (const x of l) { meda.push(x); if (S.P) (S.P.presi ||= []).push(x); } registra(true); mostraMeda(); }
function mostraMeda() {
  clearTimeout(medaT); if (!meda.length) return; const lotta = S.stato === 'scontro';
  if (!el.foglio.hidden || S.occupato || $('.medaglia') || !(lotta || S.stato === 'esplora')) { medaT = setTimeout(mostraMeda, 300); return; }
  const x = meda.shift(), A = ARMI[x.id] || MANI[x.id] || INCANTI[x.id], d = document.createElement('div'); d.className = 'medaglia' + (lotta ? ' corta' : ''); d.setAttribute('role', 'status'); d.x = x; d.t0 = performance.now();
  d.innerHTML = `${ico(x.id, lotta ? 32 : 48)}<div><b>${x.tec ? 'Tecnica imparata' : 'Missione compiuta'}</b><span>${x.tec ? `${esc(ARMI[x.id].tecnica2.n)}, con ${esc(A.n)}` : esc(A.n)}${lotta ? '' : ': da ora puoi sceglierl' + (x.tec ? 'a' : 'o') + ' prima di scendere'}.</span></div>`;
  el.gioco.append(d); suono.fx('premione'); setTimeout(() => { d.remove(); mostraMeda(); }, lotta ? 2600 : 4200);
}
// ================= FOGLI =================
function foglio(html, o = {}) { S.nf = (S.nf || 0) + 1; el.gioco.classList.add('sf'); for (const e of [el.gioco, el.foglio]) e.classList.toggle('vivo', !!o.vivo); const q = $('.medaglia'); if (q) { q.remove(); if (performance.now() - q.t0 < 1500) meda.unshift(q.x); mostraMeda(); } el.foglio.innerHTML = html; el.foglio.hidden = false; el.foglio.scrollTop = 0; S.foglio = o; const f = el.foglio.querySelector('[autofocus]'); f?.focus({ preventScroll: true }); }
function chiudi() { el.gioco.classList.remove('sf', 'vivo'); el.foglio.classList.remove('vivo'); el.foglio.hidden = true; el.foglio.innerHTML = ''; const f = S.foglio; S.foglio = null; f?.dopo?.(); }
const azioni = {};
el.gioco.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [a, ...r] = t.dataset.a.split(':'); if (azioni[a]) { suono.tocco(); azioni[a](...r, t); } });

// ================= OSTERIA =================
const taverna = (() => { const w = 9, h = 9, c = new Array(81).fill(1); for (let y = 2; y < 8; y++) for (let x = 2; x < 7; x++) c[y * w + x] = 0; const mf = {}; for (let x = 2; x < 7; x++) mf[x + ',1,0'] = x === 4 ? 'porta' : x % 2 ? 'osteria' : 'bottiglie'; mf['4,1,2'] = mf['4,1,0']; for (let x = 2; x < 7; x++) mf[x + ',1,2'] = mf[x + ',1,0']; for (let y = 2; y < 8; y++) { mf['1,' + y + ',1'] = y % 2 ? 'botti' : 'osteria'; mf['7,' + y + ',3'] = y % 2 ? 'osteria' : 'botti'; }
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
  sala: { m: stanzone(['barattoli', 'piastrelle', 'piastrelle', 'piastrelle', 'barattoli'], [{ x: 1.95, y: 1.85, t: 'lettino' }], [{ x: 2, y: 2, d: 0 }, { x: 4, y: 2, d: 0 }, { x: 1, y: 4, d: 3 }, { x: 5, y: 4, d: 1 }]), zona: 5, musica: 'sala', fx: 'sega' },
};
const scenaDi = g => g && SCENE[g.scena || (g.teatro ? 'teatro' : '')];
// chi c'è stasera all'osteria: due davanti ai lati dell'oste, gli altri dietro
const POSTI = [[4.9, 3.05], [3.1, 3.05], [4.66, 2.05], [3.34, 2.05]];
function osteria(frase) {
  S.stato = 'osteria'; S.b = S.g = S.vis = null; S.cam = { x: 4, y: 5, a: 0 }; el.alto.hidden = true; el.mini.hidden = true; el.riga.classList.remove('su'); if (!el.foglio.hidden) { S.foglio = null; chiudi(); }
  const M = S.M, P = S.P; suono.musica('osteria'); const scegli = l => l[Math.random() * l.length | 0];
  const amici = Object.keys(PERSONAGGI).filter(id => M.liberi[id] && VOCI[id]).sort(() => Math.random() - 0.5); taverna.cose = taverna.cose.filter(c => !c.amico); amici.slice(0, 4).forEach((id, k) => taverna.cose.push({ x: POSTI[k][0], y: POSTI[k][1], t: id, amico: 1 }));
  const persi = Object.keys(VOCI).filter(id => !M.liberi[id] && VOCI[id].indizi && (!SBLOCCHI[id]?.dopo || M.vittorie)); if (!frase) { S.parla = null; if (M.garzoni === 0) frase = OSTE.primo; else if (S.frase) frase = S.frase; else if (amici.length && Math.random() < 0.5) frase = scegli(VOCI[S.parla = amici[0]].osteria); else if (persi.length && M.garzoni > 1 && Math.random() < 0.45) frase = scegli(VOCI[scegli(persi)].indizi); else frase = scegli(OSTE.caso); } S.frase = frase;
  el.sopra.innerHTML = `<div class="titolo"><h1 data-a="titolo">Feccia</h1><p>${salva.inProva() ? 'Stanza di prova' : 'Nove piani di cantina. Nessuno torna su con il vino.'}</p></div><div class="fumetto">${S.parla && VOCI[S.parla].osteria.includes(frase) ? `<b>${esc(PERSONAGGI[S.parla].n)}</b> ` : ''}${esc(frase)}</div>`;
  el.sotto.innerHTML = `<div class="vita"><span class="tappi">${ico('tappo', 32)}<span>${M.tappi} tappi</span></span><span class="nota" style="margin-left:auto">${M.vittorie ? `Vittorie: ${M.vittorie}` : M.record ? `Piano più basso: −${M.record}` : 'Garzone numero 1'}</span><button class="tondo" data-a="opzioni" aria-label="Opzioni">${ico('ingranaggio', 32)}</button></div>
  <div class="menu">${P ? `<button class="tasto forte grande" data-a="riprendi" autofocus>Riprendi la discesa<small>${esc(P.nome)}, piano −${P.piano}</small></button>` : `<button class="tasto forte grande" data-a="scendi" autofocus>Scendi in cantina${M.riservaScelta ? `<small>Riserva ${M.riservaScelta}</small>` : ''}</button>`}
  <button class="tasto grande" data-a="ospedale">Ospedale San Dado<small>In tre o in quattro, con un dado da venti</small></button>
  <button class="tasto piano" data-a="vetrina">${ico('scudone', 32)}Vetrina</button><button class="tasto piano" data-a="dispensa">${ico('brodo', 32)}Dispensa</button><button class="tasto piano" data-a="registro">${ico('registro', 32)}Registro</button>${salva.inProva() ? '<button class="tasto piano scorc" data-a="prova">Scorciatoie e uscita</button>' : ''}</div>`;
  misura();
}
let colpetti = []; // cinque tocchi sul titolo aprono la stanza di prova
azioni.titolo = async () => { const t = performance.now(); colpetti = colpetti.filter(x => t - x < 2600); colpetti.push(t); if (colpetti.length < 5) return; colpetti = []; (await import('./prova.js')).apri(window.gioco, salva); };
const parti = () => { S.P = G.nuovaPartita(S.M); S.M.bossPrima = S.P.boss; for (const o of [S.P.arma, S.P.mano, S.P.incanto]) if (o) S.M.visti.armi[o.id] = 1; registra(true); S.foglio = null; if (!el.foglio.hidden) chiudi(); entra(true); };
azioni.scendi = () => { const M = S.M; if (!M.garzoni && !Object.keys(M.liberi).length) parti(); else azioni.prepara(); };
azioni.parti = parti;
azioni.riprendi = () => entra(false);
// ----- prima di scendere: chi, con che arma, che Tecnica, che mancina, che incanto -----
azioni.prepara = () => {
  const M = S.M, chi = M.liberi[M.chi] ? M.chi : 'garzone', C = PERSONAGGI[chi], s = G.sceltaDi(M, chi), y = el.foglio.scrollTop;
  const P0 = { chi, arma: { id: s.arma, lv: 0, mod: [], ...(s.tec ? { tec: 1 } : {}) }, mano: { id: s.mano, lv: 0 }, incanto: s.incanto ? { id: s.incanto, lv: 0 } : null, doni: [], cimeli: [], oro: 0, hp: 60, hpMax: 60, R: { s: 1 }, stat: {}, note: M.ricette || [] }, b = finto(P0), A = ARMI[s.arma];
  const fila = (slot, sel, vuoto) => { const T = { arma: ARMI, mano: MANI, incanto: INCANTI }[slot], ids = G.sceglibili(M, chi, slot).sort((a, b) => !!T[b].di - !!T[a].di); return `<div class="fila">${vuoto ? `<button data-a="scegli:${slot}:" aria-pressed="${!sel}" class="niente">Nessuno</button>` : ''}${ids.map(k => `<button data-a="scegli:${slot}:${k}" aria-pressed="${k === sel}" aria-label="${esc(T[k].n)}, ${RARITA[T[k].r || 0].toLowerCase()}" class="r${T[k].r || 0}">${stelle(T[k].r || 0)}${ico(k, 48)}</button>`).join('')}</div>`; };
  const tec = (k, d) => { const no = k && !M.maestria[s.arma]; return `<button class="tecn t-tecnica" data-a="scegli:tec:${k}" aria-pressed="${s.tec === k}" ${no ? 'disabled' : ''}>${no ? gli('lucchetto', 1.6) : tip('tecnica', 1.25)}<span><b>${esc(d.n)}</b><br>${no ? 'Batti un boss con quest\'arma per impararla.' : colora(d.t(b))}</span></button>`; };
  foglio(`<h2>Chi scende?</h2><div class="chi">${Object.values(PERSONAGGI).map(q => { const ok = q.id === 'garzone' || M.liberi[q.id]; return `<button data-a="${ok ? 'scegli:chi:' : 'indizio:'}${q.id}" aria-pressed="${q.id === chi}" class="${ok ? '' : 'chiusa'}">${ritratto('mondo', q.fig, 1.25)}<b>${ok ? esc(q.n) : '???'}</b><small>${ok ? '' : 'Da trovare'}</small></button>`; }).join('')}</div>
  <p class="nota" id="dice">«${esc(C.q)}» ${esc(C.t)}${C.classe ? ` <b>${esc(C.dice)}.</b>` : ''}</p>
  <h3 class="t-arma">Arma</h3>${fila('arma', s.arma)}<div class="dett"><b class="nm">${esc(A.n)}</b><p class="stile">${esc(A.stile)}</p>${riga('colpo', A.colpo, b, 'colpo')}</div>
  <h3>Tecnica</h3><div class="opz">${tec(0, A.tecnica)}${A.tecnica2 ? tec(1, A.tecnica2) : ''}</div>
  <h3>Mancina</h3>${fila('mano', s.mano)}<div class="dett"><b class="nm">${esc(MANI[s.mano].n)}</b>${riga('mano', MANI[s.mano].usa1, b, 'mano')}</div>
  <h3>Incanto</h3>${fila('incanto', s.incanto, 1)}${s.incanto ? `<div class="dett"><b class="nm">${esc(INCANTI[s.incanto].n)}</b>${riga('incanto', INCANTI[s.incanto].usa1, b, 'incanto')}</div>` : '<p class="nota">Senza incanto parti lo stesso: laggiù se ne trovano. Per averne uno dall\'inizio, guarda le missioni in vetrina.</p>'}
  ${C.sempre ? `<h3>Solo suo</h3><div class="dett"><b class="nm">${esc(C.sempre.n)}</b><span class="mv t-sempre">${ico(C.sempre.og, 32)}<span>${colora(C.sempre.t(b))}</span></span></div>` : ''}
  <div class="righe chiudi"><button class="tasto piano" data-a="tornaOsteria">Indietro</button><button class="tasto forte" data-a="parti">Scendi</button></div>`);
  el.foglio.scrollTop = S.rifa ? y : 0; S.rifa = 0;
};
azioni.indizio = id => { $('#dice').innerHTML = `<b>Da trovare.</b> ${esc(PERSONAGGI[id].dove)}`; };
azioni.scegli = (slot, id) => {
  const M = S.M; if (slot === 'chi') { if (id !== 'garzone' && !M.liberi[id]) return; M.chi = id; } else { const chi = M.liberi[M.chi] ? M.chi : 'garzone', s = G.sceltaDi(M, chi); if (slot === 'tec') s.tec = +id; else { s[slot] = id || null; if (slot === 'arma') s.tec = 0; } M.scelte[chi] = s; }
  registra(); S.rifa = slot !== 'chi'; azioni.prepara();
};
// ----- la vetrina: tutto quello che si è trovato, e cosa manca per tenerlo -----
azioni.vetrina = (cap = 'arma', sel) => {
  const M = S.M, V = M.visti.armi, T = { arma: ARMI, mano: MANI, incanto: INCANTI }, N = { arma: 'Armi', mano: 'Mancine', incanto: 'Incanti' }; if (!T[cap]) cap = 'arma'; if (typeof sel !== 'string') sel = null;
  const lista = Object.keys(T[cap]).filter(k => !T[cap][k].di || M.liberi[T[cap][k].di]).sort((a, b) => (T[cap][a].r || 0) - (T[cap][b].r || 0)), noto = k => V[k] || G.sbloccato(M, k), mie = lista.filter(k => G.sbloccato(M, k)).length;
  let det = '<p class="nota">Tocca un attrezzo per vedere cosa fa e come tenerlo.</p>';
  if (sel && T[cap][sel]) {
    const d = T[cap][sel], mio = G.sbloccato(M, sel), q = impresaDi(sel), fatto = Math.min(q.n, M.imprese[sel] || 0), chi = Object.values(PERSONAGGI).filter(p => (p.id === 'garzone' || M.liberi[p.id]) && diClasse(p.id, d)).map(p => p.n);
    if (!noto(sel)) det = `<p class="nota">Non l'hai ancora trovato. ${['È comune: prima o poi salta fuori.', 'È raro.', 'È epico: esce più spesso in fondo.', 'È leggendario. Buona fortuna.'][d.r || 0]}</p>`;
    else {
      const P0 = { chi: d.di || 'garzone', arma: { id: cap === 'arma' ? sel : d.di ? PERSONAGGI[d.di].arma : 'falcetto', lv: 0, mod: [] }, mano: { id: cap === 'mano' ? sel : 'coperchio', lv: 0 }, incanto: { id: cap === 'incanto' ? sel : 'sale', lv: 0 }, doni: [], cimeli: [], oro: 0, hp: 60, hpMax: 60, R: { s: 1 }, stat: {} }, b = finto(P0);
      det = cartaPotere(P0, { tipo: cap, og: sel, eti: FAMIGLIE[d.tipo], su: '', fam: chipFam(null, cap, sel), nome: d.n, rar: d.r || 0, testo: cap === 'arma' ? schedaArma(P0, P0.arma) + (d.tecnica2 ? M.maestria[sel] ? riga('tecnica', d.tecnica2, b, 'tecnica') : `<p class="nota chius">${gli('lucchetto', 1.5)} Seconda Tecnica: batti un boss con quest'arma.</p>` : '') : `<p>${colora(d.usa1.t(b))}</p>` })
        + `<div class="impresa ${mio ? 'fatta' : ''}">${gli(mio ? 'spunta' : 'bandiera', 2)}<div>${mio ? '<b>È tuo.</b> Lo scegli prima di scendere.' : `<b>Missione.</b> ${esc(q.t)}${q.n > 1 ? `<div class="prog"><i style="width:${fatto / q.n * 100}%"></i><span>${fatto} su ${q.n}</span></div>` : ''}`}${chi.length ? `<small>Per ${esc(chi.map(n => n[0].toLowerCase() + n.slice(1)).join(' e '))}</small>` : ''}</div></div>`;
    }
  }
  foglio(`<h2>La vetrina</h2><div class="righe tre">${Object.keys(N).map(k => `<button class="tasto ${k === cap ? '' : 'piano'}" data-a="vetrina:${k}">${N[k]}</button>`).join('')}</div><p class="nota">${lista.filter(noto).length} su ${lista.length} trovati, ${mie} ${mie === 1 ? 'tuo' : 'tuoi'}.</p>${det.startsWith('<p') ? `<div class="dett">${det}</div>` : `<div class="espo">${det}</div>`}
  <div class="griglia grandi">${lista.map(k => `<button data-a="vetrina:${cap}:${k}" class="${noto(k) ? '' : 'ignoto'} r${T[cap][k].r || 0}" aria-pressed="${k === sel}" aria-label="${noto(k) ? esc(T[cap][k].n) : 'Non ancora trovato'}">${stelle(T[cap][k].r || 0)}${ico(k, 48)}${noto(k) ? gli(G.sbloccato(M, k) ? 'spunta' : 'bandiera', 1.6) : ''}</button>`).join('')}</div><div class="piede"><button class="tasto piano" data-a="${S.stato === 'osteria' ? 'tornaOsteria' : 'chiudi'}">Indietro</button></div>`);
};
azioni.tornaOsteria = () => { S.foglio = null; chiudi(); osteria(S.frase); };
azioni.dispensa = () => {
  const M = S.M, I = { vita: 'vita', fiasca: 'fiaschetta', ripensa: 'dadi', vite: 'osso', naso: 'lente', borsa: 'oro' };
  foglio(`<div class="testa"><div><h2>La dispensa</h2><p>Quello che compri qui resta, garzone dopo garzone.</p></div></div><div class="tappi">${ico('tappo', 32)}${M.tappi} tappi</div>
  <div class="opz">${Object.entries(G.DISPENSA).map(([k, d]) => { const l = M.dispensa[k], max = l >= d.c.length, c = d.c[l]; return `<button class="carta" data-a="compra:${k}" ${max || M.tappi < c ? 'disabled' : ''}>${ico(I[k], 48)}<b>${esc(d.n)}</b><small>Livello ${l} di ${d.c.length}</small><p>${colora(d.t(max ? l : l + 1))}</p>${max ? '<span class="prezzo">Al massimo</span>' : `<span class="prezzo" style="${M.tappi < c ? 'opacity:.55' : ''}">${ico('tappo', 24)}${c} tappi</span>`}</button>`; }).join('')}</div><p class="nota">I tappi si guadagnano scendendo: 2 per ogni piano superato, di più per i boss.</p><div class="piede"><button class="tasto piano" data-a="tornaOsteria">Indietro</button></div>`);
};
azioni.compra = k => { const d = G.DISPENSA[k], l = S.M.dispensa[k], c = d.c[l]; if (c == null || S.M.tappi < c) return; S.M.tappi -= c; S.M.dispensa[k]++; suono.fx('premio'); registra(true); const y = el.foglio.scrollTop; azioni.dispensa(); el.foglio.scrollTop = y; };
azioni.registro = (cap = 'nemici', sel) => {
  const V = S.M.visti, L = { nemici: Object.keys(NEMICI), doni: Object.keys(DONI), cimeli: Object.keys(CIMELI).filter(k => !CIMELI[k].di || S.M.liberi[CIMELI[k].di]) }, N = { nemici: 'Nemici', doni: 'Doni', cimeli: 'Cimeli' }, lista = L[cap], visti = lista.filter(k => V[cap][k]).length;
  if (typeof sel !== 'string') sel = null; let det = '<p class="nota">Tocca una casella già scoperta per leggere.</p>';
  if (sel && V[cap][sel]) {
    if (cap === 'nemici') { const n = NEMICI[sel]; det = `<div class="testa">${inPosa(sel)}<div><h3>${esc(n.n)}</h3><p>${esc(n.d)}</p>${n.regola ? `<p>${colora(n.regola)}</p>` : ''}<p>Battuto ${V.nemici[sel]} ${V.nemici[sel] === 1 ? 'volta' : 'volte'}.</p></div></div>`; }
    else if (cap === 'doni') { const d = DONI[sel]; det = cartaPotere(null, scheda(null, { k: 'dono', id: sel, r: d.leg || d.duo ? 3 : 0 }), { ramo: true }); }
    else det = cartaPotere(null, scheda(null, { k: 'cimelio', id: sel }));
  }
  const pic = k => cap === 'nemici' ? null : cap === 'doni' ? 'b_' + (DONI[k].sp || DONI[k].duo[0]) : k;
  foglio(`<h2>Il registro</h2><div class="righe tre">${Object.keys(N).map(k => `<button class="tasto ${k === cap ? '' : 'piano'}" data-a="registro:${k}">${N[k]}</button>`).join('')}</div><p class="nota">${visti} su ${lista.length} scoperti</p><div class="dett">${det}</div>
  <div class="griglia">${lista.map(k => { const v = V[cap][k]; return `<button data-a="registro:${cap}:${k}" class="${v ? '' : 'ignoto'} ${cap === 'doni' ? 't-' + (DONI[k].slot || 'sempre') : cap === 'cimeli' ? 't-sempre' : ''}" ${v ? '' : 'disabled'} aria-pressed="${k === sel}" aria-label="${v ? esc((NEMICI[k] || DONI[k] || CIMELI[k]).n) : 'Non ancora scoperto'}">${cap === 'nemici' ? `<canvas width="${ATL.nemici[k][2]}" height="${ATL.nemici[k][3]}" data-n="${k}" style="max-width:48px;max-height:48px"></canvas>` : ico(pic(k), 32)}</button>`; }).join('')}</div><div class="piede"><button class="tasto piano" data-a="${S.stato === 'osteria' ? 'tornaOsteria' : 'chiudi'}">Indietro</button></div>`);
  el.foglio.querySelectorAll('canvas[data-n]').forEach(c => disegnaSu(c, 'nemici', c.dataset.n, 0));
};
azioni.chiudi = () => chiudi();
const SCELTE = [
  ['Testo', [['testo', 'Carattere delle descrizioni', [['chiaro', 'Chiaro'], ['pixel', 'Pixel']]], ['grande', 'Grandezza', [[0, 'Normale'], [1, 'Grande'], [2, 'Enorme']]]]],
  ['Grafica', [['disegni', 'Disegni', [[2, 'Definiti'], [1, 'Pixel grossi']]], ['luci', 'Luci', [[1, 'Sfumate'], [0, 'A puntini']]], ['lume', 'Luminosità', [[0, 'Bassa'], [1, 'Media'], [2, 'Alta'], [3, 'Massima']]], ['effetti', 'Effetti e scossoni', [[1, 'Pieni'], [0, 'Pochi']]], ['crt', 'Schermo da sala giochi', [[0, 'No'], [1, 'Sì']]], ['fps', 'Batteria', [[60, 'Più fluido'], [30, 'Risparmia']]]]],
  ['Audio', [['musica', 'Musica', 'vol'], ['suoni', 'Effetti sonori', 'vol']]],
  ['Gioco', [['veloce', 'Scontri', [[0, 'Normali'], [1, 'Veloci'], [2, 'Lampo']]], ['vibra', 'Vibrazione', [[0, 'No'], [1, 'Sì']]]]],
];
azioni.opzioni = da => { // in alto resta la scena vera, così ogni scelta si vede subito
  if (typeof da === 'string') S.da = da; else if (da) S.da = null; const i = S.M.imp, M = S.M, y = $('.pann')?.scrollTop || 0, fuori = S.stato === 'osteria';
  const riga = ([k, n, v]) => k === 'vibra' && !navigator.vibrate ? '' : `<div class="imp" role="group" aria-label="${n}"><span>${n}</span>${v === 'vol' ? `<div class="vol">${[0, 1, 2, 3, 4, 5].map(q => `<button data-a="cambia:${k}:${q}" aria-pressed="${i[k] === q}" class="${q && q <= i[k] ? 'pieno' : ''}" aria-label="${q ? `Volume ${q} su 5` : 'Muto'}">${q ? `<i style="height:${4 + q * 5}px"></i>` : 'No'}</button>`).join('')}</div>` : `<div class="seg">${v.map(([q, t]) => `<button data-a="cambia:${k}:${q}" aria-pressed="${String(i[k]) === String(q) || (k === 'disegni' && q === vista.R)}">${t}</button>`).join('')}</div>`}</div>`;
  const prova = { tipo: 'colpo', eti: 'Colpo', su: S.P ? ARMI[S.P.arma.id].colpo.n : 'Fendente', nome: 'Lama rovente', rar: 1, testo: `<p>${colora('Dà Brucia 3 al nemico.')}</p>` };
  foglio(`<div class="vetrina"><h2>Impostazioni</h2></div><div class="pann">${SCELTE.map(([t, r]) => `<h3>${t}</h3>${r.map(riga).join('')}${t === 'Testo' ? cartaPotere(S.P, prova) : ''}`).join('')}
  ${M.riserva && fuori ? `<h3>Riserva</h3><p class="nota">Dopo una vittoria puoi rendere la cantina più cattiva: nemici più duri, più tappi alla fine.</p><div class="seg">${Array.from({ length: M.riserva + 1 }, (_, k) => `<button data-a="riserva:${k}" aria-pressed="${k === M.riservaScelta}">${k || 'Base'}</button>`).join('')}</div>` : ''}
  <h3 class="condividi">Condividi</h3><p class="nota condividi">Manda il link a chi vuoi: ognuno gioca la sua partita.</p><div class="condividi"><claude-share></claude-share></div>
  ${fuori ? '' : '<button class="tasto forte" data-a="molla">Abbandona la discesa</button>'}<div class="piede"><button class="tasto piano" data-a="${fuori ? 'tornaOsteria' : S.da === 'zaino' ? 'zaino' : 'chiudi'}">Indietro</button></div></div>`, { vivo: 1 });
  $('.pann').scrollTop = y;
};
azioni.cambia = async (k, v) => { const i = S.M.imp; i[k] = k === 'testo' ? v : +v; if (k === 'disegni') { i.scelto = 1; const h = $('.vetrina h2'); if (+v === 2 && h) h.textContent = 'Carico i disegni…'; } if (k === 'vibra') vibra(40); await vesti(); registra(); if (S.foglio?.vivo) azioni.opzioni(); if (k === 'suoni') suono.fx('colpito', 12); };
azioni.riserva = k => { S.M.riservaScelta = +k; registra(true); azioni.opzioni(); };
azioni.molla = () => foglio(`<div class="spazio"></div><h2>Torni su?</h2><p>${esc(S.P.nome)} lascia tutto e risale. Tieni i tappi guadagnati finora, ma la discesa finisce qui.</p><div class="righe"><button class="tasto piano" data-a="chiudi">No, resto</button><button class="tasto forte" data-a="mollaSi">Sì, torno su</button></div><div class="spazio"></div>`);
azioni.mollaSi = () => S.O ? OSP.molla() : finePartita(false);

// ================= ESPLORAZIONE =================
function entra(nuova) {
  const P = S.P; S.stato = 'esplora'; S.b = S.g = S.vis = null; S.occupato = false; el.sopra.innerHTML = ''; el.alto.hidden = false; S.cam = { x: P.pos.x, y: P.pos.y, a: P.pos.d * Math.PI / 2 }; vista.att.clear();
  if (!el.foglio.hidden) { S.foglio = null; chiudi(); }
  barraAlta(); pannelloEsplora(); mini(); musicaPiano(); misura();
  if (nuova) { const L = posto(P); if (P.piano > 1 && P.piano % 3 === 1) cartello(L.n, L.d); else cartello(`Piano −${P.piano}`, L.n); if (P.piano === 1 && !S.M.consigli.passi) { S.M.consigli.passi = 1; setTimeout(() => dici('Usa le frecce, oppure tocca la scena. Le bottiglie sopra i nemici sono il premio.', 4600), 1500); } }
  const av = nuova && avvisoDi(P.mappa); if (av) setTimeout(() => dici(av, 4200), 1700);
  if (P.scontro) return riprendiScontro();
  if (P.sospeso) { const s = P.sospeso; if (s.tipo === 'premio') mostraPremio(s.pr); else if (s.tipo === 'evento') mostraEvento(s.ev, s.x, s.y); else if (s.tipo === 'pezzi') COMP.tavolo(s.ids, s.poi); else P.sospeso = null; }
}
const musicaPiano = () => S.O ? OSP.musica() : suono.musica(S.P.mappa.boss && S.P.mappa.guardie.some(g => g.tipo === 'boss' && !g.fatta) ? 'attesa' : posto(S.P).musica);
function barraAlta() { if (S.O) return OSP.alto(); const P = S.P; $('#pianoN').textContent = `Piano −${P.piano}`; $('#zonaN').innerHTML = (P.forme || []).map(f => `<button data-a="forma:${f}" aria-label="${esc(FORME[f].n)}">${ico('f_' + f, 32)}</button>`).join('') || esc(posto(P).n); vista.forma = P.forme || []; $('#oro').innerHTML = ico('oro', 24) + P.oro; }
const barraVita = (hp, max, gd) => `<div class="barra" role="img" aria-label="Vita ${hp} su ${max}${gd ? `, Guardia ${gd}` : ''}"><i class="dopo" style="width:${hp / max * 100}%"></i><i style="width:${hp / max * 100}%"></i><span>${hp} / ${max}</span>${gd ? `<div class="guard">${gli('guardia', 3)}<em>${gd}</em></div>` : ''}</div>`;
const tastoFiasca = P => `<button class="fiaschetta" data-a="bevi" ${P.fiasca.n && P.hp < P.hpMax ? '' : 'disabled'} aria-label="Bevi dalla fiaschetta: recuperi il 30% della vita. Sorsi rimasti: ${P.fiasca.n}">${ico('fiaschetta', 32)}${P.fiasca.n}</button>`;
const FR = { su: 'M7 1h2v2h2v2h2v2h2v3h-4v5H5v-5H1V7h2V5h2V3h2z', sx: 'M6 1h3v3h4v2h2v8h-3V8H9v3H6V9H4V7H2V5h2V3h2z', dx: 'M10 1H7v3H3v2H1v8h3V8h3v3h3V9h2V7h2V5h-2V3h-2z', giu: 'M7 15h2v-2h2v-2h2V9h2V6h-4V1H5v5H1v3h2v2h2v2h2z' };
const fr = k => `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="${FR[k]}"/></svg>`;
// Nana: seduta sul bordo del pannello quando è con te
const conNana = P => P.chi === 'diva' || (P.nana && !P.mappa.cose.some(k => k.ev === 'muro' && !k.via));
azioni.miao = () => { suono.fx('miao'); S.beata = performance.now() + 1500; };
function pannelloEsplora() {
  if (S.O) return OSP.pannello(); const P = S.P;
  el.sotto.innerHTML = `<div class="vita con">${barraVita(P.hp, P.hpMax)}${tastoFiasca(P)}${conNana(P) ? `<button class="nana sola" data-a="miao" aria-label="Nana">${COMP.micia()}</button>` : COMP.suo(P)?.esplora?.(P) || ''}</div><div class="pad"><button class="tasto piano" data-a="gira:-1" aria-label="Girati a sinistra">${fr('sx')}</button><button class="tasto" data-a="passo:1" aria-label="Avanti">${fr('su')}</button><button class="tasto piano" data-a="gira:1" aria-label="Girati a destra">${fr('dx')}</button><button class="tasto piano" data-a="mappa">Mappa</button><button class="tasto piano" data-a="passo:-1" aria-label="Indietro">${fr('giu')}</button><button class="tasto piano" data-a="zaino">Zaino</button></div><p class="tastiera">Da tastiera: frecce per muoverti, M mappa, I zaino, F fiaschetta.</p>`;
  el.mini.hidden = false;
}
const muovi = (a, ms, o) => new Promise(r => { S.mov = { da: { ...S.cam }, a, t: 0, ms: ms * [1, 0.7, 0.5][S.M.imp.veloce], r, ...o }; });
async function gira(v) {
  if (S.occupato || S.stato !== 'esplora') return; S.occupato = true; const P = S.P; P.pos.d = (P.pos.d + v + 4) % 4; suono.fx('gira');
  await muovi({ a: S.cam.a + v * Math.PI / 2 }, 170); S.cam.a = P.pos.d * Math.PI / 2; mini(); S.occupato = false;
}
async function passo(v, auto) {
  if (S.occupato || S.stato !== 'esplora') return false; const P = S.P, m = P.mappa, q = DIR[P.pos.d], x = P.pos.x + q[0] * v, y = P.pos.y + q[1] * v; S.occupato = true;
  const c = cella(m, x, y), lib = async () => { S.occupato = false; }; if (S.O && !OSP.puo(x, y, v, c)) { await lib(); return false; }
  if (c === 2) { m.c[y * m.w + x] = 0; delete m._luce; Object.defineProperty(m, '_luce', { value: null, enumerable: false, configurable: true, writable: true }); vista.scossa = 260; vista.spruzzo(vista.W / 2, vista.H * 0.5, 60, [2, 3, 4, 5], { v: 0.12, r: 60, vita: 800 }); suono.fx('muro'); dici('Il muro era finto!'); guarda(m, P.pos.x, P.pos.y); mini(); registra(); await attendi(420); await lib(); return true; }
  if (c === 1) { suono.fx('no'); await muovi({ x: P.pos.x + q[0] * v * 0.08, y: P.pos.y + q[1] * v * 0.08 }, 60); await muovi({ x: P.pos.x, y: P.pos.y }, 70); await lib(); return false; }
  const g = guardiaA(m, x, y);
  if (g) { if (v < 0) { await lib(); dici('Alle tue spalle c\'è qualcuno.'); return false; } S.occupato = false; if (S.O) OSP.combatti(g); else combatti(g); return false; }
  const k = cosaA(m, x, y);
  if (k && k.t !== 'decoro' && k.t !== 'barile' && k.t !== 'pg') { S.occupato = false; if (v > 0) S.O ? OSP.tocca(k) : tocca(k); return false; }
  suono.fx('passo'); P.pos.x = x; P.pos.y = y; m.passi++;
  await muovi({ x, y }, auto ? 135 : 185, { passo: 1, lin: auto });
  if (k?.t === 'barile') { k.via = 1; suono.fx('rompi'); vista.spruzzo(vista.W / 2, vista.H * 0.75, 26, [9, 10, 11, 12], { v: 0.1, r: 30 }); if (Math.random() < 0.6) { const n = G.monete(P, 2 + (Math.random() * 4 | 0)); suono.fx('oro'); dici(`Dentro c'erano ${n} monete.`); barraAlta(); } }
  guarda(m, x, y); if (S.O) return OSP.passato(x, y); mini(); registra(); S.occupato = false; return true;
}
azioni.gira = v => { S.passi = null; gira(+v); };
azioni.passo = v => { S.passi = null; passo(+v); };
azioni.bevi = () => {
  const P = S.P; if (S.occupato && S.stato === 'scontro') return; const n = G.bevi(P, S.stato === 'scontro' ? S.b : null); if (!n) return; suono.fx('cura');
  if (S.stato === 'scontro') { S.b.ev.length = 0; numero(vista.W / 2, vista.H * 0.8, '+' + n, '#a7cf55'); sincronizza(); hud(); salvaScontro(); } else { pannelloEsplora(); dici(`Un sorso: +${n} punti vita.`); registra(); }
};
async function cammina(vie) { // segue una strada toccata sulla mappa
  S.passi = vie; while (S.passi?.length && S.stato === 'esplora') { const [x, y] = S.passi[0], P = S.P, d = DIR.findIndex(q => q[0] === x - P.pos.x && q[1] === y - P.pos.y); if (d < 0) break; if (d !== P.pos.d) { const v = (d - P.pos.d + 4) % 4; await gira(v === 3 ? -1 : 1); continue; } if (!S.passi) break; S.passi.shift(); if (!(await passo(1, true))) break; }
  S.passi = null;
}
function tocca(k) {
  const P = S.P;
  if (k.t === 'forziere') {
    k.aperto = 1; suono.fx('forziere'); const n = G.monete(P, 10 + G.zona(P) * 4 + (k.segreto ? 15 : 0)), due = P.cimeli.includes('chiavi') ? 2 : 1; barraAlta();
    const opz = G.offriCimeli(P, due), pr = { t: 'cimelio', opz, titolo: k.segreto ? 'Il forziere nascosto' : 'Nel forziere', nota: `C'erano anche ${n} monete.`, fisso: 1 };
    P.sospeso = { tipo: 'premio', pr }; S.occupato = true; registra(); setTimeout(() => { if (S.P !== P || S.stato !== 'esplora') return; k.via = 1; S.occupato = false; registra(); mostraPremio(pr); }, 450);
  } else if (k.t === 'fontana') {
    const secca = P.cimeli.includes('mantice'), n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.35));
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'fontana', 2)}<div><h2>Una fontana</h2><p>L'acqua è fresca. Non chiederti da dove arriva.</p></div></div><div class="opz"><button class="carta" data-a="fontana:vita" ${secca || !n ? 'disabled' : ''}>${ico('vita', 48)}<b>Bevi</b><p>${secca ? 'Il Mantice l\'ha prosciugata.' : `Recuperi ${n} punti vita.`}</p></button><button class="carta" data-a="fontana:fiasca" ${P.fiasca.n >= P.fiasca.max ? 'disabled' : ''}>${ico('fiaschetta', 48)}<b>Riempi la fiaschetta</b><p>${P.fiasca.n >= P.fiasca.max ? 'È già piena.' : 'Un sorso da tenere per dopo.'}</p></button></div><button class="tasto piano" data-a="chiudi">Più tardi</button><div class="spazio"></div>`, { cosa: k });
  } else if (k.t === 'mercante') bottega();
  else if (k.t === 'arrotino') {
    const c = Math.round(35 * (P.cimeli.includes('bilancia') ? 0.7 : 1));
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'arrotino', 2)}<div><h2>L'arrotino</h2><p>Non c'è nessuno, ma la mola gira. Sul banco c'è scritto: ${c} monete.</p></div></div><div class="righe"><button class="tasto piano" data-a="chiudi">Lascia stare</button><button class="tasto forte" data-a="arrota:${c}" ${P.oro < c ? 'disabled' : ''}>Paga ${c} monete</button></div><div class="spazio"></div>`, { cosa: k });
  } else if (k.t === 'altare') { if (!k.ev || !EVENTI[k.ev]) k.ev = scegliEvento(P); P.sospeso = { tipo: 'evento', ev: k.ev, x: k.x, y: k.y }; registra(); mostraEvento(k.ev, k.x, k.y); }
  else if (k.t === 'scale') {
    const r = P.mappa.guardie.filter(g => !g.fatta).length, f = P.mappa.cose.filter(c => c.t === 'forziere' && !c.via && !c.segreto).length;
    if (alBivio(P)) return bivio(r);
    const poi = luogo({ ...P, piano: P.piano + 1 }), altrove = poi !== luogo(P) ? `<small>${esc(LUOGHI[poi].n)}</small>` : '';
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'scale', 2)}<div><h2>Le scale</h2><p>${r ? `Su questo piano ${r === 1 ? 'resta un gruppo di nemici, con il suo premio' : `restano ${r} gruppi di nemici, con i loro premi`}${f ? ', e almeno un forziere' : ''}.` : 'Qui non c\'è più nessuno da disturbare.'}</p></div></div><div class="righe"><button class="tasto piano" data-a="chiudi">Resto ancora</button><button class="tasto forte" data-a="giu">Scendi al piano −${P.piano + 1}${altrove}</button></div><div class="spazio"></div>`);
  }
}
// Finite le Cantine le scale si dividono: una strada per discesa
function bivio(resta) {
  const V = S.M.visti.nemici, noto = l => GRUPPI[l].some(g => g[0].some(id => V[id] != null));
  foglio(`<div class="spazio"></div><h2>Il bivio</h2><p>Qui le scale si dividono. Ne scegli una: l'altra resta per la prossima discesa.${resta ? ` Su questo piano ${resta === 1 ? 'resta ancora un gruppo di nemici, con il suo premio' : `restano ancora ${resta} gruppi di nemici, con i loro premi`}.` : ''}</p>
  <div class="bivio">${BIVIO.map(l => { const L = LUOGHI[l], F = LUOGHI[SEGUITO[l]], B = S.P.boss?.[SEGUITO[l]] || BOSS[SEGUITO[l]][0]; return `<button data-a="strada:${l}"><span class="veduta"><canvas data-l="${l}" aria-hidden="true"></canvas><b>${esc(L.n)}</b>${noto(l) ? '' : '<u>Da scoprire</u>'}</span><span class="dice">${esc(L.d)}</span>${L.breve ? `<span class="caldo">${gli(L.breve[0], 1.8)}<span>${esc(L.breve[1])}</span></span>` : ''}<span class="poi">Da lì si scende ${F.giu}. In fondo c'è ${V[B] != null ? esc(NEMICI[B].n) : 'qualcuno che non hai mai visto'}.</span></button>`; }).join('')}</div>
  <button class="tasto piano" data-a="chiudi">Resto ancora</button><div class="spazio"></div>`);
  el.foglio.querySelectorAll('.veduta canvas').forEach(c => { const L = LUOGHI[+c.dataset.l], q = c.parentElement; vista.scorcio(c, L.amb, L.chi, q.clientWidth, q.clientHeight); });
}
azioni.strada = l => { if (!alBivio(S.P) || !BIVIO.includes(+l)) return; prendiStrada(S.P, +l); azioni.giu(); };
azioni.fontana = q => { const P = S.P, k = S.foglio.cosa; if (q === 'vita') { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.35)); P.hp += n; dici(`+${n} punti vita.`); } else { P.fiasca.n++; dici('Fiaschetta riempita.'); } k.via = 1; suono.fx('cura'); registra(); chiudi(); pannelloEsplora(); mini(); };
azioni.arrota = c => { const P = S.P; P.oro -= +c; S.foglio.cosa.via = 1; suono.fx('oro'); S.foglio = null; chiudi(); barraAlta(); premia({ t: 'modifica' }); };
azioni.giu = async () => { S.foglio = null; chiudi(); const P = S.P; S.occupato = true; const nuovi = G.alleScale(S.M, P); if (nuovi.length) setTimeout(() => medaglie(nuovi), 1900); suono.fx('scale'); vista.velo = { c: [8, 6, 13], f: 1, t: -400, d: 1 }; await muovi({ x: P.pos.x + DIR[P.pos.d][0] * 0.55, y: P.pos.y + DIR[P.pos.d][1] * 0.55 }, 420); P.piano++; G.entraPiano(P); P.tappi += 0; registra(true); entra(true); vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 500 }; };

// mappa
const COLM = { forziere: '#fbc447', fontana: '#7df9ff', mercante: '#9db650', arrotino: '#c98a4b', altare: '#cc86c6', scale: '#fffbe6' };
function disegnaMappa(cv, k) {
  const P = S.P, m = P.mappa; cv.width = m.w * k; cv.height = m.h * k; const x = cv.getContext('2d'); x.fillStyle = '#0a060e'; x.fillRect(0, 0, cv.width, cv.height);
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { if (!m.visto[j * m.w + i]) continue; const c = m.c[j * m.w + i]; x.fillStyle = c === 0 ? '#6b4a50' : c === 2 && P.cimeli.includes('talpa') ? '#8a6a3a' : '#241830'; x.fillRect(i * k, j * k, k, k); }
  const v = o => m.visto[o.y * m.w + o.x], q = Math.max(2, Math.round(k * 0.66)), of = (k - q) / 2 | 0;
  for (const c of m.cose) if (!c.via && v(c) && COLM[c.t]) { x.fillStyle = COLM[c.t]; x.fillRect(c.x * k + of, c.y * k + of, q, q); }
  for (const g of m.guardie) if (!g.fatta && v(g)) { x.fillStyle = g.tipo === 'boss' ? '#ff4a3d' : g.tipo === 'elite' ? '#ff9a2e' : '#de6350'; const s = g.tipo === 'boss' ? k + 2 : q; x.fillRect(g.x * k + (k - s) / 2 | 0, g.y * k + (k - s) / 2 | 0, s, s); }
  const [dx, dy] = DIR[P.pos.d], cx = P.pos.x * k + k / 2, cy = P.pos.y * k + k / 2; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx + dx * k * 0.6, cy + dy * k * 0.6); x.lineTo(cx - dx * k * 0.45 - dy * k * 0.45, cy - dy * k * 0.45 + dx * k * 0.45); x.lineTo(cx - dx * k * 0.45 + dy * k * 0.45, cy - dy * k * 0.45 - dx * k * 0.45); x.fill();
}
const largo = () => innerWidth >= 900 && innerHeight >= 560;
function mini() { if (S.O) return OSP.mini(); const m = S.P.mappa, g = largo() ? Math.max(6, Math.min(19, 336 / m.w, (innerHeight - 400) / m.h)) : 5.6; disegnaMappa(el.miniCv, largo() ? 14 : 7); el.miniCv.style.width = m.w * g + 'px'; el.miniCv.style.height = m.h * g + 'px'; }
azioni.mappa = () => {
  if (S.O) return OSP.mappa(); if (S.stato !== 'esplora') return; const m = S.P.mappa, k = Math.floor(Math.min((Math.min(innerWidth, 620) - 40) / m.w, (innerHeight - 260) / m.h));
  const L = [['#de6350', 'Nemici'], ['#ff9a2e', 'Nemico duro'], ['#fbc447', 'Forziere'], ['#7df9ff', 'Fontana'], ['#9db650', 'Mercante'], ['#cc86c6', 'Incontro'], ['#fffbe6', 'Scale']];
  foglio(`<h2>Piano −${S.P.piano}</h2><canvas id="mappaG" aria-label="Mappa del piano"></canvas><p class="nota">Tocca un punto già visto per andarci. ${L.map(([c, n]) => `<span style="white-space:nowrap"><b style="display:inline-block;width:11px;height:11px;background:${c}"></b> ${n}</span>`).join(' ')}</p><div class="piede"><button class="tasto piano" data-a="chiudi">Chiudi</button></div>`);
  const cv = $('#mappaG'); disegnaMappa(cv, k); cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * m.w | 0, y = (e.clientY - r.top) / r.height * m.h | 0; let v = null; for (const [a, b] of [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if ((v = strada(m, S.P.pos.x, S.P.pos.y, a, b))?.length) break; if (v?.length) { chiudi(); cammina(v); } });
};
el.mini.addEventListener('click', e => { e.stopPropagation(); azioni.mappa(); });
$('#bOpz').addEventListener('click', e => { if (S.occupato && S.stato === 'scontro') return; suono.tocco(); azioni.opzioni(e.currentTarget); });
$('#bZaino').addEventListener('click', () => { if (S.occupato && S.stato === 'scontro') return; suono.tocco(); azioni.zaino(); });

// zaino
const ORDINE = ['colpo', 'tecnica', 'mano', 'incanto', 'sempre'];
const cartaDono = (P, d) => { const D = DONI[d.id], q = scheda(P, { k: 'dono', id: d.id, r: d.r || 0 }); q.testo = `<p>${colora(D.t(valore(d)))}</p>`; if (d.l) q.nome += ' +' + d.l; return cartaPotere(P, q); };
function trasf(P) { // a che punto sono le trasformazioni
  const c = conteggio(P); for (const f in FORME) if (FORME[f].di === P.chi) c[f] = FORME[f].quanto(P) || 0.1; const l = Object.keys(FORME).filter(f => c[f] || P.forme?.includes(f)).sort((a, b) => (P.forme.includes(b) - P.forme.includes(a)) || (c[b] || 0) - (c[a] || 0)); if (!l.length) return '';
  return `<h3>Trasformazioni</h3><p class="nota">${P.forme.length ? 'Per la prossima servono' : 'Con'} ${servono(P)} cose della stessa famiglia${P.forme.length ? '.' : ' ti trasformi, e il potere resta fino alla fine della discesa.'}</p><div>${l.map(f => { const F = FORME[f], si = P.forme.includes(f), Q = F.di ? F.q : servono(P), q = Math.min(Q, Math.floor(c[f] || 0)); return `<div class="voce ${si ? '' : 'spenta'}">${ico('f_' + f, 48)}<div><b style="color:${F.col}">${esc(F.n)}</b> <span class="quanti">${si ? 'fatta' : `${F.cosa || F.fam} ${q} su ${Q}`}</span><p>${colora(F.t(P))}</p></div></div>`; }).join('')}</div>`;
}
azioni.zaino = () => {
  const P = S.P; if (!P) return; const C1 = PERSONAGGI[P.chi] || PERSONAGGI.garzone, missione = id => { if (G.sbloccato(S.M, id)) return ''; const q = impresaDi(id); return `<p class="miss">${gli('bandiera', 1.5)} ${esc(q.t)}${q.n > 1 ? ` <b>${Math.min(q.n, S.M.imprese[id] || 0)}/${q.n}</b>` : ''}</p>`; }, b = finto(P), piu = n => n ? ' +' + n : '', M1 = MANI[P.mano.id], I1 = P.incanto && INCANTI[P.incanto.id];
  const doni = [...P.doni].sort((x, y) => ORDINE.indexOf(DONI[x.id].slot || 'sempre') - ORDINE.indexOf(DONI[y.id].slot || 'sempre'));
  foglio(`${S.O ? OSP.linguette() : ''}<div class="testa"><div><h2>${esc(P.nome)}</h2>${S.O ? OSP.schedaD20(P) : ''}<p>${VOCI[P.chi]?.numero || 'Garzone'} numero ${P.numero}. ${P.stat.uccisi} nemici battuti, colpo più forte ${P.stat.record}.</p></div></div>
  <div class="opz">${cartaPotere(P, { tipo: 'arma', og: P.arma.id, rar: ARMI[P.arma.id].r || 0, fam: chipFam(P, 'arma', P.arma.id), eti: 'Arma', nome: ARMI[P.arma.id].n + piu(P.arma.lv), testo: schedaArma(P, P.arma) + missione(P.arma.id) })}${cartaPotere(P, { tipo: 'mano', og: P.mano.id, rar: M1.r || 0, fam: chipFam(P, 'mano', P.mano.id), eti: 'Mancina', su: M1.usa1.n, nome: M1.n + piu(P.mano.lv), testo: `<p>${colora(M1.usa1.t(b))}</p>${missione(P.mano.id)}` })}${I1 ? cartaPotere(P, { tipo: 'incanto', og: P.incanto.id, rar: I1.r || 0, fam: chipFam(P, 'incanto', P.incanto.id), eti: 'Incanto', su: I1.usa1.n, nome: I1.n + piu(P.incanto.lv), testo: `<p>${colora(I1.usa1.t(b))}</p>${missione(P.incanto.id)}` }) : ''}${COMP.suo(P) ? cartaPotere(P, { tipo: 'sempre', eti: 'Solo tuo', ...COMP.suo(P).zaino(P, b) }) : ''}</div>
  <h3>Doni degli spiriti</h3>${doni.length ? `<p class="nota">Il colore è quello della mossa che potenziano.</p><div class="opz">${doni.map(d => cartaDono(P, d)).join('')}</div>` : '<p class="nota">Ancora nessuno. Si prendono battendo i nemici con una bottiglia sopra la testa.</p>'}
  <h3>Cimeli</h3>${P.cimeli.length ? `<div class="opz">${P.cimeli.map(c => cartaPotere(P, scheda(P, { k: 'cimelio', id: c }))).join('')}</div>` : '<p class="nota">Ancora nessuno.</p>'}
  ${trasf(P)}<h3>Spiriti di questa discesa</h3><div>${P.spiriti.map(s => `<div class="voce">${ico('b_' + s, 32)}<div><b style="color:${SPIRITI[s].col}">${esc(SPIRITI[s].n)}</b><p>${esc(SPIRITI[s].cosa[1])}</p></div></div>`).join('')}</div>
  <details><summary class="nota" style="padding:8px 0">Cosa vogliono dire le parole</summary>${Object.entries(GLOSSARIO).map(([k, [n, t]]) => `<div class="voce">${ATL.glifi[k] != null ? gli(k, 2) : ''}<div><b>${n}</b><p>${t}</p></div></div>`).join('')}</details>
  <div class="righe chiudi"><button class="tasto piano" data-a="opzioni:zaino">Impostazioni</button><button class="tasto" data-a="chiudi">Chiudi</button></div>`);
};

// ================= PREMI =================
function premia(premio) { const P = S.P; const pr = G.preparaPremio(P, premio, premio.extra || 0); P.sospeso = { tipo: 'premio', pr }; registra(); mostraPremio(pr); }
const segna = o => { const V = S.M.visti; if (o.k === 'dono') V.doni[o.id] = 1; else if (o.k === 'cimelio') V.cimeli[o.id] = 1; else if (['arma', 'mano', 'incanto'].includes(o.k)) V.armi[o.id] = 1; };
function mostraPremio(pr) {
  const P = S.P, sp = pr.t === 'spirito' ? SPIRITI[pr.sp] : null; pr.opz.forEach(segna); const alta = Math.max(...pr.opz.map(o => o.k === 'livello' ? 0 : scheda(P, o).rar ?? 0)); suono.fx(pr.t === 'boss' || alta === 3 ? 'premione' : 'premio'); if (alta >= 2 && pr.t !== 'boss') setTimeout(() => suono.fx('raro'), 180);
  const sua = sp && VOCI[P.chi]?.spiriti?.[pr.sp], voci = sp ? (sua ? [sua, ...sp.dice] : sp.dice) : []; if (sp && pr.frase == null) pr.frase = sua && Math.random() < 0.4 ? 0 : Math.random() * voci.length | 0;
  const M = S.M, aiuto = (M.consigli.tipi || 0) < 4 && pr.opz.some(o => o.k === 'dono'); if (aiuto) M.consigli.tipi = (M.consigli.tipi || 0) + 1;
  const testa = sp ? `<div class="spirito" style="--sp:${sp.col};--sp2:${sp.col2}">${ritratto('mondo', 'sp_' + pr.sp, 2)}<div><h2>${esc(sp.n)}</h2><p>«${esc(voci[pr.frase] || sp.dice[0])}»</p></div></div><p class="cosa" style="--sp:${sp.col}">${gli(sp.cosa[0], 2)}<span>${esc(sp.cosa[1])}</span></p>` : `<div class="testa">${ico(pr.t === 'costume' ? pr.opz[0].id || 'filo' : PREMI[pr.t]?.[1] || 'filo', 64)}<div><h2>${esc(pr.titolo || PREMI[pr.t][0])}</h2><p>${esc(pr.nota || (pr.t === 'boss' ? 'Forti, ma con un prezzo. Scegline uno.' : 'Scegline uno.'))}</p></div></div>`;
  foglio(`<div class="spazio"></div>${S.O ? OSP.fascia(P) : ''}${testa}<div class="opz">${pr.opz.map((o, i) => cartaPotere(P, scheda(P, o), { attr: `data-a="prendi:${i}"` }) + (S.O ? OSP.dote(P, o, i) : '')).join('')}</div>${S.O ? OSP.patto(pr) : ''}${aiuto ? '<p class="nota centro">Il colore dice quale mossa diventa più forte.</p>' : ''}
  <div class="righe">${P.ripensa > 0 && !pr.fisso ? `<button class="tasto piano" data-a="ripensa">Cambia le scelte (${P.ripensa})</button>` : ''}<button class="tasto piano" data-a="rinuncia">Lascia: +${G.VAL_SALTO} monete</button></div><div class="spazio"></div>`, { pr });
}
azioni.prendi = i => { const P = S.P, pr = S.foglio.pr, o = pr.opz[+i]; G.applica(P, o); suono.fx('prendi'); if (S.O && OSP.preso(P, pr, o)) return; fattoPremio(); if (!S.O && ['arma', 'mano', 'incanto'].includes(o.k) && !G.sbloccato(S.M, o.id)) setTimeout(() => dici(`Missione: ${impresaDi(o.id).t}`, 3600), 350); };
azioni.rinuncia = () => { S.P.oro += G.VAL_SALTO; suono.fx('oro'); fattoPremio(); };
azioni.ripensa = () => { const P = S.P, pr = S.foglio.pr; P.ripensa--; const n = G.preparaPremio(P, { t: pr.t, sp: pr.sp }, pr.extra || 0); P.sospeso = { tipo: 'premio', pr: n }; registra(); mostraPremio(n); };
function fattoPremio() { S.P.sospeso = null; S.foglio = null; chiudi(); registra(true); barraAlta(); pannelloEsplora(); mini(); annunciaForme(() => { if (S.O) OSP.dopoPremio(); }); }
function annunciaForme(poi) { // "Ti trasformi": una alla volta
  const P = S.P, f = P?.appena?.shift(); if (!f) { poi?.(); return false; } const F = FORME[f], suo = !!F.di; registra(true); barraAlta(); vista.forma = P.forme; suono.fx('trasforma'); vibra(80); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.9, t: 0, d: 500 };
  foglio(`<div class="spazio"></div><div class="forma" style="--f:${F.col}"><p class="ora">${suo ? `${F.q} ${F.cosa}` : `${['Quattro', 'Cinque', 'Sei', 'Sette', 'Otto'][P.forme.filter(x => !FORME[x].di).indexOf(f)] || 'Tante'} cose della famiglia ${F.fam}`}</p><span class="faccia">${ico('f_' + f, 160)}</span><p class="ora">Ti trasformi</p><h2>${esc(F.n)}</h2><p>${esc(F.d)}</p></div><div class="dett potente" style="--f:${F.col}"><p>${colora(F.t(P))}</p></div><p class="nota centro">Resti così fino alla fine della discesa.${suo ? '' : ` Per la prossima trasformazione servono ${servono(P)} cose della stessa famiglia.`}</p><button class="tasto forte" data-a="chiudi" autofocus>Fico</button><div class="spazio"></div>`, { dopo: () => annunciaForme(poi) }); return true;
}
azioni.forma = f => { const F = FORME[f]; if (S.occupato || !F) return; foglio(`<div class="spazio"></div><div class="forma" style="--f:${F.col}"><span class="faccia">${ico('f_' + f, 128)}</span><h2>${esc(F.n)}</h2><p>${esc(F.d)}</p></div><div class="dett potente" style="--f:${F.col}"><p>${colora(F.t(S.P))}</p></div><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`); };

// bottega
function bottega() {
  const P = S.P, l = G.apriBottega(P); l.forEach(v => segna(v.o));
  foglio(`${S.O ? OSP.banco() : `<div class="testa">${ritratto('mondo', 'mercante', 2)}<div><h2>Il contrabbandiere</h2><p>«Roba onesta. Più o meno.»</p></div></div>`}<div class="tappi" style="color:var(--oro)">${ico('oro', 32)}${P.oro} monete</div><div class="opz">${l.map((v, i) => { if (v.preso) return ''; const c = G.prezzo(P, v), no = P.oro < c || (v.o.k === 'cura' && P.hp >= P.hpMax) || (v.o.k === 'sorso' && P.fiasca.n >= P.fiasca.max); return cartaPotere(P, scheda(P, v.o), { attr: `data-a="acquista:${i}" ${no ? 'disabled' : ''}`, coda: `<span class="prezzo">${ico('oro', 24)}${c}</span>` }); }).join('') || '<p>«Mi hai svuotato la borsa, garzone.»</p>'}${S.O ? OSP.scaffale() : ''}</div><div class="piede"><button class="tasto piano" data-a="chiudi">Vai via</button></div>`, { dopo: () => { barraAlta(); pannelloEsplora(); mini(); } });
}
azioni.acquista = i => { const P = S.P, v = P.bottega[+i], c = G.prezzo(P, v); if (P.oro < c || v.preso) return; P.oro -= c; v.preso = 1; G.applica(P, v.o); suono.fx('oro'); registra(true); const y = el.foglio.scrollTop; if (P.appena?.length) { annunciaForme(() => bottega()); return; } bottega(); el.foglio.scrollTop = y; };

// incontri
const vale = (x, P) => typeof x === 'function' ? x(P) : x;
function mostraEvento(id, x, y) {
  const E = EVENTI[id], P = S.P;
  foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'ev_' + id, 2)}<div><h2>${esc(E.n)}</h2></div></div><p style="font-size:18px">${esc(vale(E.t, P))}</p><div class="opz">${E.s.map((s, i) => s.se && !s.se(P) ? '' : `<button class="tasto ${i === E.s.length - 1 ? 'piano' : ''}" data-a="scelta:${i}" ${s.puo && !s.puo(P) ? 'disabled' : ''}>${esc(s.n)}${s.e ? `<small>${esc(vale(s.e, P))}</small>` : ''}</button>`).join('')}</div><div class="spazio"></div>`, { ev: id, x, y });
}
azioni.scelta = i => {
  const P = S.P, { ev, x, y } = S.foglio, hp0 = P.hp, r = EVENTI[ev].s[+i].fa(P, P.Rb), k = cosaA(P.mappa, x, y); if (k && !r.resta) k.via = 1; P.sospeso = null; if (r.scontro?.scena === 'teatro') suono.fx('muro'); suono.fx(P.hp < hp0 ? 'ahi' : 'prendi'); trasforma(P); aggancia(P);
  if (r.premio) { const pr = G.preparaPremio(P, r.premio, r.premio.extra || 0); P.sospeso = { tipo: 'premio', pr }; } registra(true); barraAlta(); pannelloEsplora(); mini();
  foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'ev_' + ev, 2)}<div><h2>${esc(EVENTI[ev].n)}</h2></div></div><p style="font-size:18px">${colora(r.s)}</p><button class="tasto forte" data-a="chiudi" autofocus>${r.scontro ? 'Preparati' : 'Continua'}</button><div class="spazio"></div>`, { dopo: () => { if (P.sospeso) mostraPremio(P.sospeso.pr); else if (r.scontro) combatti({ ...r.scontro, x: -9, y: -9 }); else if (P.nana === 1 && ev === 'gatto') dici('Nana ti segue.', 2600); else annunciaForme(); } });
};

// ================= COMBATTIMENTO =================
const COMP = compagni({ dici: (...a) => dici(...a), hudNemici: () => hudNemici(), S, vista, foglio, ritratto, suono, numero, attendi, vibra, el, azioni, hud: () => hud(), cen: i => cen(i), scossa: ms => scossa(ms) });
function combatti(g) {
  const P = S.P; S.passi = null; S.g = g; S.b = G.iniziaScontro(P, g); if (g.x >= 0) P.gIdx = P.mappa.guardie.indexOf(g); else { P.gIdx = -1; P.gFuori = { ids: g.ids, tipo: g.tipo, premio: g.premio, teatro: g.teatro, scena: g.scena }; }
  for (const id of g.ids) S.M.visti.nemici[id] = S.M.visti.nemici[id] || 0;
  apriScontro(true);
}
function riprendiScontro() { const P = S.P; S.g = P.gIdx >= 0 ? P.mappa.guardie[P.gIdx] : { ...P.gFuori, x: -9, y: -9 }; S.b = new Scontro(P, P.scontro); apriScontro(false); }
const salvaScontro = () => { if (S.O) return OSP.registra(); S.P.scontro = JSON.parse(JSON.stringify(S.b)); registra(); };
async function apriScontro(nuovo) {
  const b = S.b, g = S.g; S.stato = 'scontro'; const SC = scenaDi(g); S.arena = SC ? null : vista.arena(S.P.mappa, S.P.pos.x, S.P.pos.y, S.P.pos.d); S.occupato = true; el.riga.classList.remove('su'); el.mini.hidden = true; el.sopra.innerHTML = ''; vista.att.clear(); vista.part = [];
  const ini = b.ev.splice(0); sincronizza(); suono.musica(SC ? SC.musica : posto(S.P)[g.tipo === 'boss' ? 'boss' : 'musica'], true);
  if (SC) { S.cam = { x: 3, y: 3.5, a: 0 }; if (nuovo) { const t = document.createElement('div'); t.className = SC.tende ? 'tende' : 'sfuma'; t.innerHTML = '<i></i><i></i>'; el.scena.append(t); setTimeout(() => t.remove(), 1700); suono.fx(SC.fx); } }
  hud(); misura();
  if (nuovo) { const f = b.foes[0], D = NEMICI[f.id]; if (SC) await attendi(1050); suono.fx(g.tipo === 'boss' ? 'boss' : 'incontro'); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.7, t: 0, d: 220 }; if (g.tipo !== 'normale') cartello(f.nome || D.n, g.tipo === 'boss' ? D.d : b.foes.length > 1 ? 'Sono in due.' : D.d); await attendi(g.tipo === 'normale' ? 380 : 1500); if (S.b !== b) return; }
  for (const e of ini) if (['dici', 'guardia', 'topi', 'stato'].includes(e.t) && e.t === 'dici') await mostraEv(e);
  S.occupato = false; hud(); if (nuovo && b.nVivi() > 1) S.M.consigli.mira = (S.M.consigli.mira || 0) + 1; salvaScontro();
  const mio = COMP.suo(S.P); if (mio?.guida && !S.M.consigli[S.P.chi]) { S.M.consigli[S.P.chi] = S.M.consigli.lotta = 1; const [t, h, k] = mio.guida(); foglio(`<div class="spazio"></div><h2>${t}</h2><div>${h}</div><button class="tasto forte" data-a="chiudi" autofocus>${k}</button><div class="spazio"></div>`); } else if (!S.M.consigli.lotta) { S.M.consigli.lotta = 1; guidaScontro(); } else if (nuovo) { const lor = () => regole([...new Set(g.ids)].filter(id => NEMICI[id].regola && !S.M.visti.regole?.[id])); const q = b.calore != null ? 'calore' : b.banda ? 'banda' : ''; if (q && !S.M.visti.regole?.[q]) { (S.M.visti.regole ||= {})[q] = 1; spiegaLuogo(lor); } else lor(); }
}
function spiegaLuogo(dopo) { // la regola del posto: il calore della Fornace, la banda della Festa
  const L = posto(S.P); if (!L.regola) return; const [t, ...r] = L.regola;
  foglio(`<div class="spazio"></div><div class="testa">${gli(L.breve[0], 6)}<div><h2>${esc(t)}</h2></div></div>${r.map(x => `<p style="font-size:18px">${colora(x)}</p>`).join('')}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`, { dopo });
}
azioni.calore = azioni.banda = () => { if (!S.occupato && S.stato === 'scontro') spiegaLuogo(); };
function regole(ids) { // la prima volta che incontri chi ha una regola sua, te la spiega
  if (!ids.length) return; for (const id of ids) (S.M.visti.regole ||= {})[id] = 1; registra();
  foglio(`<div class="spazio"></div>${ids.map(id => { const D = NEMICI[id]; return `<div class="testa">${inPosa(id)}<div><h2>${esc(D.n)}</h2><p>${esc(D.d)}</p></div></div><p style="font-size:18px">${colora(D.regola)}</p>`; }).join('')}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`);
}
function guidaScontro() { foglio(`<div class="spazio"></div><h2>Primo scontro</h2><div class="quattro">${AZ.map(a => `<span class="t-${a}">${tessera(a)}${TIPI[a]}</span>`).join('')}</div><p>Quattro mosse, quattro colori. I poteri che troverai hanno il colore della mossa che potenziano.</p><div>${GUIDA.map(([k, t]) => `<div class="voce">${gli(k, 3)}<div><p style="font-size:18px">${colora(t)}</p></div></div>`).join('')}<div class="voce">${gli('pot', 3)}<div><p style="font-size:18px">Tieni premuta una mossa, o un nemico, per leggere i dettagli.</p></div></div></div><button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`); }
function sincronizza() {
  if (S.O) return OSP.sincronizza(); const b = S.b, P = S.P; S.scatto = S.vis?.tg !== b.tg; S.vis = { acc: COMP.suo(P)?.stato(b), tg: b.tg, hp: P.hp, hpMax: P.hpMax, guardia: b.guardia, fiato: b.fiato, calore: b.calore, banda: b.banda, st: { ...b.st }, topi: b.g.topi, foes: b.foes.map(e => ({ ...e, st: { ...e.st } })) };
  b.foes.forEach(e => { const a = vista.attore(e); if (e.hp <= 0 && a.morte < 0) a.morte = 1; });
}
const statiHtml = (st, k) => Object.entries(st).filter(([n, v]) => v > 0 && ATL.glifi[n] != null && n !== 'forzaFissa').map(([n, v]) => `<span title="${GLOSSARIO[n]?.[0] || ''}">${gli(n, k)}${['acceso', 'congelato', 'stordito', 'buio', 'tesa'].includes(n) ? '' : v}</span>`).join('') + (st.contrattacco > 0 ? `<span>${gli('spine', k)}${st.contrattacco}</span>` : '') + (st.specchio > 0 ? `<span>${gli('eco' in ATL.glifi ? 'eco' : 'schiva', k)}</span>` : '');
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
function hudNemici() {
  const v = S.vis, b = S.b; if (!v || !b) return; vista.disponi(v.foes); const px = vista.px, LS = el.scena.clientWidth, tg = inMira(), piu = v.foes.filter(e => e.hp > 0).length > 1; let h = '';
  const alto = Math.min(...v.foes.filter(e => e.hp > 0).map(e => (vista.attore(e).ty - ATL.nemici[figura(e)][3] * vista.quanto(e)) * px)); // la figura più alta: se arriva in cima, il consiglio non ci sta
  if (piu && !S.occupato && v.calore == null && !v.banda && (S.M.consigli.mira || 0) < 7 && alto > 66) h += `<p class="sugg">${gli('mira', 1.6)}Tocca il nemico che vuoi colpire</p>`;
  v.foes.forEach((e, i) => {
    if (e.hp <= 0) return; const a = vista.attore(e), A = ATL.nemici[figura(e)], D = NEMICI[e.id], q0 = vista.quanto(e), alt = A[3] * q0 * px, giu = a.ty * px, w = Math.min(Math.max(A[2] * q0 * px * 0.92, 96), v.foes.length > 2 ? LS / v.foes.length - 2 : LS), top = Math.max(26, giu - alt), base = Math.min(Math.min(vista.H * px, el.scena.clientHeight) - 10, vista.H * 0.9 * px + 48), bordo = w / 2 + (e.guardia ? 8 : 3), cx = Math.max(bordo, Math.min(LS - w / 2 - 3, a.tx * px)); // la barra resta tutta dentro lo schermo
    let q = ''; const r = b.foes[i], sg = r && r.hp > 0 && D.segno?.(b, { ...r, ...e }), salta = e.st.congelato || e.st.stordito;
    if (salta) q = `<div class="int male">${gli('stop', 2)}</div>`;
    else { const vera = () => { let q = ''; const m = D.mosse[e.int], p = r && r.hp > 0 ? b.previsto({ ...r, int: e.int, st: e.st }) : null; if (m) q = `<div class="int ${m.t === 'mal' ? 'male' : ''} ${p && p[0] * p[1] >= 18 ? 'forte' : ''}" aria-label="${esc(INTENTI[m.t]?.[1] || '')}${p ? ' ' + p[0] + (p[1] > 1 ? ' per ' + p[1] : '') : ''}">${S.O ? OSP.mira(r, m) : ''}${gli(INTENTI[m.t]?.[0] || 'att', 2)}${p && p[0] > 0 ? p[0] + (p[1] > 1 ? `<small>x${p[1]}</small>` : '') : ''}</div>`; return q; }, cop = () => `<div class="int male">${S.O ? OSP.mira(r) : ''}${gli('ign', 2)}</div>`; q = v.st.buio > 0 ? cop() : S.O && OSP.nascosto(e) ? OSP.velato(e, () => e.int ? vera() : '', cop()) : e.int ? vera() : ''; }
    h += `<div class="foe${piu ? ' piu' : ''}${i === tg ? ' scelto' + (S.scatto ? ' scatto' : '') : ''}" data-a="nemico:${i}" role="button" aria-pressed="${i === tg}" style="left:${cx}px;top:${top}px;width:${w}px;height:${base - top}px">${q.replace(/class="int/g, 'style="top:-29px" class="int')}${sg ? `<div class="cart">${esc(sg)}</div>` : ''}<div class="stati">${statiHtml(e.st, 1.8)}</div><div class="barra" role="img" aria-label="${esc(e.nome || D.n)}: vita ${e.hp} su ${e.max}"><i class="dopo" style="width:${e.hp / e.max * 100}%"></i><i style="width:${e.hp / e.max * 100}%"></i><span>${e.hp}</span>${e.guardia ? `<div class="guard">${gli('guardia', 3)}<em>${e.guardia}</em></div>` : ''}</div></div>`;
  });
  S.scatto = false; let c = $('#nemiciHud'); if (!c) { c = document.createElement('div'); c.id = 'nemiciHud'; el.sopra.prepend(c); } c.innerHTML = h; hudCalore(); hudBanda();
}
function carta(a) {
  const b = S.b, P = S.P, d = b.def(a), NOM = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };
  if (!d) return `<div class="mossa t-incanto vuota">${tessera('incanto')}<span class="eti">Incanto</span><b>Nessuno</b><div class="val">Cercalo più giù</div></div>`;
  const i = b.ok(b.tg), suo = PERSONAGGI[P.chi].carta, m0 = i >= 0 ? d.m(b, i) : {}, m = i >= 0 && suo?.(b, a, i, m0) || m0, c = b.costo(a), ok = b.puo(a) && !S.occupato, ric = a === 'incanto' ? b.inc : a === 'mano' ? b.g.manoRic || 0 : 0;
  const vuoto = i >= 0 ? b.manca(a, i) : ''; const mira = b.nVivi() > 1 && b.mirata(a) ? gli('mira', 1.45).replace('gli"', 'gli mi"') : ''; let v = ''; if (vuoto) v += `<span>${esc(vuoto)}</span>`; else if (m.d === 0 && i >= 0 && NEMICI[b.foes[i].id].cura?.(b.foes[i]) === a) v += '<span class="male">lo cura</span>'; else if (m.d != null) v += `<span class="d">${gli('att', 1.5)} ${S.O ? OSP.gamma(b, a, i, m) : m.d}${m.x > 1 ? 'x' + m.x : ''}${m.tutti ? ' a tutti' : m.caso ? ' a caso' : m.tot ? ' in tutto' : ''}${S.O ? OSP.forbice(a) : ''}</span>`; if (m.gl) v += `<span class="gg">${m.gl.map(k => gli(k, 1.6)).join('')}</span>`; if (m.cr) v += `<span class="d">${gli(m.cr[0], 1.5)} ${m.cr[1]}</span><span>${gli('cuore', 1.5)} ${m.cr[2]}</span>`; if (m.g || m.gv) v += `<span class="g">${gli('guardia', 1.5)} ${m.gv || Math.floor(b.modifica('guardia', m.g))}</span>`; if (m.s && !vuoto) v += `<span>${esc(m.s)}${m.tutti && m.d == null ? ' a tutti' : ''}</span>`; if (ric > 0) v = `<span>Pronto tra ${ric} ${ric === 1 ? 'turno' : 'turni'}</span>`;
  S.valori ||= {}; if (i < 0) v = S.valori[a] || v; else S.valori[a] = v; // quando cade l'ultimo nemico le carte non cambiano altezza
  let mu = false; if (ok && m.d && !(a === 'colpo' && P.arma.id === 'dadi')) { const q = b.copia(); q.senzaCrit = 1; const n0 = q.nVivi(); q.usa(a, i); mu = q.fine === 'vinto' || q.foes[i].hp <= 0 || q.nVivi() < n0; }
  const miei = [...new Set(P.doni.filter(x => DONI[x.id].slot === a).map(x => DONI[x.id].sp))];
  const due = a === 'colpo' && (b.g.doppio || b.g.testa), B = S.vis.banda, nota = B && !B.f && B.fr[B.p] === a; // la mossa chiamata dalla banda
  return `<button class="mossa t-${a} ${ok || (S.O && b.puo(a)) ? '' : 'no'} ${mu ? 'uccide' : ''} ${due || nota ? 'doppio' : ''}" data-a="usa:${a}" data-m="${a}" aria-disabled="${!ok}" aria-label="${NOM[a]}: ${esc(d.n)}, costa ${c} Fiato${nota ? ', la chiama la banda' : ''}${mira ? ', sul nemico scelto' : ''}${mu ? ', uccide' : ''}">${tessera(a, P, d.fig?.(b)).replace(/<\/span>$/, mira + '</span>')}<span class="eti">${NOM[a]}${due ? '<u>doppio</u>' : ''}${nota ? `<u>${B.p ? 'ora' : 'bis'}</u>` : ''}${nota ? '' : miei.map(s => gli(SPIRITI[s].cosa[0], 1.3)).join('')}</span><b>${esc(i >= 0 && m.n || d.n)}</b><div class="val">${v}</div><span class="costo">${c ? gli('fiato', 1.3).repeat(c) : ''}</span></button>`;
}
function hud() {
  const v = S.vis, b = S.b, P = S.P; if (S.stato !== 'scontro' || !v) return; hudNemici(); $('#oro').innerHTML = ico('oro', 24) + P.oro;
  const max = Math.max(3, v.fiato), arma = P.arma.id;
  const st = { ...v.st }; if (v.topi) st.topi = v.topi; if (arma === 'balestra') st.canna = b.g.canna;
  const mio = COMP.suo(P), acc = mio ? mio.html(v.acc, b) : ''; if (S.O) OSP.facce();
  el.sotto.innerHTML = `<div class="vita">${barraVita(Math.max(0, v.hp), v.hpMax, v.guardia)}${tastoFiasca(P)}</div><div class="tuoi ${P.chi === 'diva' ? 'con' : ''}"><span class="fiati" role="img" aria-label="Fiato ${v.fiato}">${Array.from({ length: max }, (_, k) => gli('fiato', 2.2).replace('class="gli"', `class="gli${k < v.fiato ? '' : ' vuoto'}"`)).join('')}</span>${statiHtml(st, 1.9)}${acc}</div><div class="mosse">${AZ.map(carta).join('')}</div><div class="fine"><button class="tasto forte" data-a="fine" ${S.occupato ? 'aria-disabled="true"' : ''}>${S.O ? OSP.scrittaFine() : 'Fine turno'}</button></div><p class="tastiera">Da tastiera: 1-4 le mosse, frecce per il bersaglio, spazio per finire il turno.</p>`;
}
azioni.spiega = () => { const b = S.b; if (tenuto || (S.stato === 'scontro' && (S.occupato || !b))) return; COMP.suo(S.P)?.spiega(b); };
function punta(i) { // sceglie chi colpire
  const b = S.b; if (!b || b.fine || !(b.foes[i]?.hp > 0) || i === b.tg) return false;
  b.tg = S.vis.tg = i; S.scatto = true; S.M.consigli.mira = 99; vibra(12); hud(); return true;
}
azioni.nemico = i => { // un tocco sceglie, tenere premuto spiega
  i = +i; const b = S.b; if (tenuto || !b) return; if (S.occupato) { S.fretta = true; punta(i); return; }
  if (punta(i)) return; if (S.O) dici(b.nVivi() < 2 ? 'C\'è solo questo: le mosse vanno già qui. Tieni premuto per sapere chi è.' : 'È già il bersaglio. Tieni premuto per sapere chi è.', 2000, true); else if (b.nVivi() < 2) infoNemico(i); else dici('Tieni premuto per sapere chi è.', 1500, true);
};
azioni.usa = async a => {
  const b = S.b; if (tenuto) return; if (S.occupato || b.fine) { S.fretta = true; return; }
  if (!b.puo(a)) { suono.fx('no'); const d = b.def(a); dici(!d ? 'Non hai un Incanto.' : b.manca(a) ? `${b.manca(a)}${b.vivi().some(j => !b.manca(a, j)) ? ': tocca un altro nemico' : ''}.` : b.costo(a) > b.fiato ? 'Non hai abbastanza Fiato.' : a === 'incanto' && b.inc > 0 ? 'Si sta ricaricando.' : a === 'mano' && b.g.manoRic > 0 ? 'Si sta ricaricando.' : b.una(d, a) && b.f['u_' + a] ? 'Una volta per turno.' : 'Adesso non serve.', 1300, true); return; }
  S.occupato = true; S.fretta = false; b.usa(a, b.tg); if (await racconta()) await dopo();
};
azioni.fine = async () => { const b = S.b; if (S.occupato || b.fine) { S.fretta = true; return; } if (S.O) return OSP.fine(); S.occupato = true; S.fretta = false; suono.fx('fineturno'); b.fineTurno(); if (await racconta()) await dopo(); };
async function dopo() {
  if (S.O) return OSP.dopo(); const b = S.b; sincronizza(); S.occupato = false; S.fretta = false; medaglie(G.contaImprese(S.M, S.P));
  if (b.fine === 'vinto') return vittoria(); if (b.fine === 'perso') return sconfitta();
  hud(); salvaScontro();
}
async function racconta() { // se intanto hai lasciato lo scontro, il racconto si ferma lì
  const b = S.b; hud(); while (b.ev.length && S.b === b) try { await mostraEv(b.ev.shift()); } catch (e) { if (S.b === b) throw e; } return S.b === b;
}
const cen = i => { const e = S.vis.foes[i]; if (!e) return [vista.W / 2, vista.H / 2]; const a = vista.attore(e), A = ATL.nemici[figura(e)]; return [a.x || a.tx, (a.y || a.ty) - A[3] * vista.quanto(e) * 0.5]; };
const COLF = { fuoco: [85, 86, 48], veleno: [22, 23, 89], ghiaccio: [88, 35, 90], sangue: [15, 16, 87], luce: [90, 85, 92], pietra: [3, 4, 5], viola: [91, 41, 42], festa: [85, 87, 88, 89, 91, 90] };
async function mostraEv(e) {
  if (S.O && OSP.zitto(e)) return;
  const v = S.O ? OSP.vis(e) : S.vis, W = S.O ? OSP.largo(e) : vista.W, H = S.O ? OSP.basso(e) : vista.H, f = e.i >= 0 ? v.foes[e.i] : null, a = f ? vista.attore(f) : null;
  switch (e.t) {
    case 'azione': v.fiato = e.fiato; { const id = e.a === 'mano' ? S.P.mano.id : e.a === 'incanto' ? S.P.incanto?.id : S.P.arma.id; suono.azione(e.a, id); if (e.a === 'incanto' && !vista.quieto) vista.velo = { c: [150, 80, 173], f: 0.35, t: 0, d: 240 }; } S.mossa = e.a; await attendi(60); break;
    case 'totale': { const [x, y] = cen(e.i); numero(x, y - 34, `${e.n} in tutto`, '#fbc447', 'tot'); await attendi(260); } break;
    case 'ferita': { if (!f) break; f.hp = e.hp; f.guardia = e.gd; const [x, y] = cen(e.i); a.lampo = 90; if (e.curato) { hudNemici(); await attendi(90); break; } a.scossa = 220;
      if (e.f === 'forno') { vista.spruzzo(x, y + 10, 14, COLF.fuoco, { su: 0.06, r: 26 }); suono.fx('colpito', e.n); }
      else if (e.f === 'stato') { const q = f.st.brucia ? COLF.fuoco : COLF.veleno; vista.spruzzo(x, y + 6, 10, q, { su: 0.04, r: 26 }); suono.fx('stato'); }
      else { if (e.f === 'colpo' || e.f === 'tecnica' || e.f === 'mano') vista.taglio(x, y, 17 + Math.min(14, e.n * 0.5), S.P.arma.id === 'lancetta' ? 1 : 0); vista.spruzzo(x, y, 6 + Math.min(20, e.n * 0.7), e.g && !e.n ? COLF.pietra : COLF.sangue, { v: 0.08, r: 12 }); suono.fx(e.g && !e.n ? 'para' : e.crit ? 'crit' : 'colpito', e.n); }
      if (e.n > 0 || !e.g) numero(x + (Math.random() - 0.5) * 18, y - 8, e.n + (e.crit ? '!' : ''), e.f === 'stato' ? '#a7cf55' : e.f === 'fulmine' ? '#ffe45c' : '#fffbe6', e.crit ? 'crit' : e.f === 'topo' ? 'picc' : ''); else numero(x, y - 8, 'parato', '#aab6b8', 'picc');
      if (e.n >= 20 || e.crit) scossa(Math.min(320, 120 + e.n * 4)); hudNemici(); await attendi(e.f === 'topo' || e.f === 'fulmine' ? 95 : e.f === 'stato' ? 170 : 130); break; }
    case 'moneta': suono.fx('oro'); numero(W / 2, H * 0.6, e.si ? 'Testa!' : 'Croce', e.si ? '#fbc447' : '#a89a99', e.si ? 'crit' : ''); await attendi(380); break;
    case 'manca': { const [x, y] = cen(e.i); numero(x, y, 'schiva', '#98c3ec', 'picc'); if (f) f.st.schiva--; suono.fx('vuoto'); hudNemici(); await attendi(170); break; }
    case 'muore': if (a) { a.morte = 0; f.hp = 0; const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, [14, 15, 16, 92], { v: 0.11, r: 24, vita: 700 }); suono.fx(NEMICI[f.id].boss ? 'mortone' : 'morte'); S.M.visti.nemici[f.id] = (S.M.visti.nemici[f.id] || 0) + 1; if (NEMICI[f.id].boss) { scossa(700); vista.velo = { c: [255, 251, 230], f: 0.9, t: 0, d: 700 }; } hudNemici(); await attendi(NEMICI[f.id].boss ? 1100 : 210); } break;
    case 'fonde': if (a) { a.morte = 0; f.hp = 0; const [x, y] = cen(e.i); vista.spruzzo(x, y, 30, f.id === 'larva' ? COLF.luce : f.id === 'palloncino' ? COLF.festa : COLF.sangue, { v: 0.12, r: 14 }); suono.fx({ larva: 'scoppio', palloncino: 'scoppia' }[f.id] || 'stappa'); hudNemici(); await attendi(200); } break;
    case 'stato': { if (!f) break; f.st[e.k] = e.tot; const [x, y] = cen(e.i), C = { brucia: COLF.fuoco, muffa: COLF.veleno, gelo: COLF.ghiaccio, crepa: COLF.pietra, debito: [9, 10, 90] }[e.k] || COLF.viola; vista.spruzzo(x, y, 9, C, { su: 0.03, r: 24 }); suono.fx('st_' + e.k); numero(x + (Math.random() - 0.5) * 34, y + 6, gli(e.k, 2) + (e.n > 0 ? '+' + e.n : e.n), '#ecdfb9', 'picc'); hudNemici(); await attendi(70); break; }
    case 'congelato': if (f) { f.st.gelo = 0; f.st.congelato = 1; const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, COLF.ghiaccio, { v: 0.1, r: 30 }); suono.fx('congela'); numero(x, y - 16, 'Congelato!', '#98c3ec', 'picc'); hudNemici(); await attendi(260); } break;
    case 'immune': { const [x, y] = cen(e.i); numero(x, y, 'immune', '#a89a99', 'picc'); await attendi(110); break; }
    case 'fulmine': { const [x, y] = cen(e.i); vista.fulmineA(x, y); suono.fx('fulmine'); if (!vista.quieto) vista.velo = { c: [255, 240, 170], f: 0.22, t: 0, d: 100 }; await attendi(50); break; }
    case 'guardia': v.guardia = e.tot; suono.fx('guardia'); numero(W / 2, H * 0.86, gli('guardia', 2) + '+' + e.n, '#c5d2d6', 'picc'); hud(); await attendi(70); break;
    case 'cura': v.hp = e.hp; suono.fx('cura'); numero(W / 2 - 20, H * 0.8, '+' + e.n, '#a7cf55'); hud(); await attendi(120); break;
    case 'paga': v.hp = e.hp; numero(W / 2 + 20, H * 0.82, '-' + e.n, '#e8705a', 'picc'); hud(); await attendi(60); break;
    case 'fiato': v.fiato = e.tot; suono.fx('fiato'); numero(W / 2, H * 0.84, gli('fiato', 2) + '+' + e.n, '#98c3ec', 'picc'); hud(); await attendi(90); break;
    case 'tuoStato': v.st[e.k] = e.tot; suono.fx(e.k === 'forza' ? 'fiato' : 'malanno'); numero(W / 2, H * 0.78, `${gli(e.k, 2)} ${GLOSSARIO[e.k]?.[0] || ''} ${e.n}`, e.k === 'forza' ? '#ffb25e' : '#dd9be0', 'picc'); hud(); await attendi(190); break;
    case 'resisti': numero(W / 2, H * 0.78, 'Nella bottiglia!', '#a7cf55', 'picc'); await attendi(200); break;
    case 'topi': v.topi = e.n; suono.fx('topo'); hud(); await attendi(70); break;
    case 'morso': suono.fx('topo'); await attendi(25); break;
    case 'dado': { suono.fx('dado'); numero(W / 2, H * 0.62, e.n + (e.k > 1 ? ` x${e.k}!` : ''), e.k > 1 ? '#fbc447' : '#fffbe6', e.k > 1 ? 'crit' : ''); await attendi(330); break; }
    case 'carica': suono.fx('carica'); numero(W / 2, H * 0.7, 'x' + (1 + e.n), '#ffb25e'); await attendi(200); break;
    case 'ricarica': suono.fx('ricarica'); await attendi(180); break;
    case 'stappa': { const [x, y] = cen(e.i); if (f) f.st.crepa = 0; vista.spruzzo(x, y, 30, [90, 92, 54], { v: 0.13, r: 8, su: 0.05 }); suono.fx('stappa'); await attendi(90); break; }
    case 'interessi': S.b.foes.forEach((q, i) => { if (v.foes[i]) v.foes[i].st.debito = q.st.debito; }); suono.fx('st_debito'); hudNemici(); await attendi(120); break;
    case 'eco': if (e.come === 'bis') { suono.fx('eco'); numero(W / 2, H * 0.6, `${gli('nota', 2)} Bis!`, '#fbc447', ''); await attendi(230); break; } suono.fx('eco'); numero(W / 2, H * 0.6, 'Eco!', '#dd9be0', 'picc'); if (!vista.quieto) vista.velo = { c: [147, 80, 173], f: 0.25, t: 0, d: 160 }; await attendi(210); break;
    case 'oro': suono.fx('oro'); numero(W / 2, H * 0.7, ico('oro', 24) + (e.n > 0 ? '+' : '') + e.n, '#fbc447', 'picc'); await attendi(110); break;
    case 'fineTurno': for (const q of v.foes) if (q.st) { if (q.st.debole > 1e9) q.st.debole = 0; } await attendi(90); break;
    case 'nemico': if (a) { if (e.tipo === 'att' || e.tipo === 'mal') { a.affondo = 260; a.posa = 330; } else a.posa = 260; f.int = null; hudNemici(); dici(`${f.nome || NEMICI[f.id].n}: ${e.n}`, 900, true); suono.nemico(e.tipo, NEMICI[f.id].boss); await attendi(230); } break;
    case 'ahi': v.hp = e.hp; v.guardia = e.gd; if (e.n > 0) { vibra(18 + Math.min(60, e.n * 2)); vista.velo = { c: [200, 30, 40], f: Math.min(0.6, 0.22 + e.n * 0.012) * (vista.quieto ? 0.45 : 1), t: 0, d: 240 }; scossa(120 + Math.min(260, e.n * 9)); suono.fx('ahi', e.n); numero(W / 2 + (Math.random() - 0.5) * 40, H * 0.8, '-' + e.n, '#ff6a55', e.n >= 18 ? 'crit' : ''); } else { suono.fx('para'); numero(W / 2, H * 0.82, 'parato', '#c5d2d6', 'picc'); } hud(); await attendi(210); break;
    case 'schivi': v.st.schiva = Math.max(0, (v.st.schiva || 0) - 1); suono.fx('vuoto'); numero(W / 2, H * 0.8, 'schivato!', '#98c3ec', 'picc'); await attendi(190); break;
    case 'riflesso': suono.fx('specchio'); numero(W / 2, H * 0.8, 'riflesso!', '#98c3ec'); v.st.specchio = 0; await attendi(200); break;
    case 'malanno': v.hp = e.hp; suono.fx('stato'); vista.velo = { c: e.k === 'brucia' ? [236, 138, 38] : [95, 138, 63], f: 0.3, t: 0, d: 220 }; numero(W / 2, H * 0.8, gli(e.k, 2) + '-' + e.n, e.k === 'brucia' ? '#ff9a2e' : '#a7cf55'); hud(); await attendi(280); break;
    case 'calore': { const p = v.calore || 0; v.calore = e.n; if (e.n > p) suono.fx('caldo', e.n); else if (e.n) suono.fx('fresco'); hudNemici(); await attendi(e.n >= CALDO - 1 && e.n > p ? 190 : 90); break; }
    case 'forno': v.calore = CALDO; hudCalore(); suono.fx('vampa'); numero(W / 2, H * 0.34, 'Il forno si apre!', '#ffb25e', 'crit'); vista.fiammata(); if (!vista.quieto) vista.velo = { c: [255, 130, 40], f: 0.62, t: 0, d: 700 }; scossa(420); vibra(60); await attendi(520); break;
    case 'figura': if (f) { f.fig = e.fig; a.lampo = 110; a.nasce = 0.45; const [x, y] = cen(e.i); if (e.fx) suono.fx(e.fx); if (e.s) { numero(x, y - 18, esc(e.s), '#fbc447', ''); vista.spruzzo(x, y, 24, COLF.fuoco, { v: 0.08, r: 26, su: 0.03 }); vibra(20); } hudNemici(); await attendi(e.s ? 380 : 120); } break;
    case 'segno': { if (!f) break; f.st[e.k] = e.tot; if (e.fx) suono.fx(e.fx); if (e.posa && a) a.posa = 330; if (e.s) { const [x, y] = cen(e.i); numero(x, y - 16, `${gli(e.k, 2)} ${esc(e.s)}`, '#fbc447', ''); vibra(20); } hudNemici(); await attendi(e.s ? 340 : 24); break; }
    case 'banda': v.banda = e.b; hudBanda(); if (e.b.fr.length) suono.fx('banda'); await attendi(60); break;
    case 'tempo': v.banda = e.b; hudBanda(); if (e.ok) suono.fx('atempo', e.b.p - 1); await attendi(30); break;
    case 'applauso': suono.fx('applausi'); numero(W / 2, H * 0.3, 'Applauso!', '#fbc447', 'crit'); vista.coriandoli(70); await attendi(420); break;
    case 'scoppio': if (f) { const [x, y] = cen(e.i); vista.spruzzo(x, y, 34, COLF.festa, { v: 0.15, r: 10 }); suono.fx('scoppia'); await attendi(120); } break;
    case 'schianto': if (f) { const [x, y] = cen(e.i); a.scossa = 320; suono.fx('schianto'); numero(x, y - 16, 'Si schianta!', '#fbc447', ''); vista.spruzzo(x, y + 12, 24, [85, 88, 90, 3, 4], { v: 0.12, r: 18 }); scossa(260); await attendi(380); } break;
    case 'botto': suono.fx('botto'); if (!vista.quieto) vista.velo = { c: [255, 240, 190], f: 0.9, t: 0, d: 800 }; for (let k = 0; k < 5; k++) vista.spruzzo(W * (0.12 + 0.19 * k), H * (0.16 + 0.14 * (k % 2)), 26, [COLF.festa[k], 90], { v: 0.13, r: 3, g: 0.00006, vita: 1100 }); scossa(700); vibra(120); await attendi(620); break;
    case 'alba': suono.fx('gallo'); if (!vista.quieto) vista.velo = { c: [255, 214, 150], f: 0.55, t: 0, d: 900 }; numero(W / 2, H * 0.4, 'Tutto da capo', '#ffe9b0', ''); v.guardia = 0; v.st = { ...e.st }; e.foes.forEach((st, i) => { if (v.foes[i]) { v.foes[i].st = { ...st }; v.foes[i].guardia = 0; } }); hud(); await attendi(620); break;
    case 'sigilli': suono.fx('timbro'); scossa(160); numero(W * 0.3, H * 0.86, 'Mancina sigillata', '#ff8f7a', 'picc'); hud(); await attendi(320); break;
    case 'salta': { const [x, y] = cen(e.i); if (f) { f.st.congelato = f.st.stordito = 0; } numero(x, y, 'salta il turno', '#98c3ec', 'picc'); hudNemici(); await attendi(240); break; }
    case 'arriva': v.foes[e.i] = { ...S.b.foes[e.i], st: { ...S.b.foes[e.i].st } }; suono.fx('arriva'); hudNemici(); await attendi(240); break;
    case 'rinasce': if (f) { f.hp = e.hp; f.st = {}; a.nasce = 0; suono.fx('arriva'); const [x, y] = cen(e.i); numero(x, y, 'si rimonta!', '#ecdfb9', 'picc'); hudNemici(); await attendi(320); } break;
    case 'sana': if (f) { f.hp = e.hp; const [x, y] = cen(e.i); vista.spruzzo(x, y, 14, COLF.veleno, { su: 0.05, r: 26 }); numero(x, y - 10, '+' + e.n, '#a7cf55'); suono.fx('cura'); hudNemici(); await attendi(200); } break;
    case 'guardiaN': if (f) { f.guardia = e.tot; const [x, y] = cen(e.i); numero(x, y, gli('guardia', 2) + '+' + e.n, '#c5d2d6', 'picc'); suono.fx('guardia'); hudNemici(); await attendi(140); } break;
    case 'intento': if (f) { f.int = e.k; if (e.fx) suono.fx(e.fx); if (e.s) { const [x, y] = cen(e.i); a.scossa = 200; numero(x, y - 16, esc(e.s), '#fbc447', ''); hudNemici(); await attendi(330); } } break;
    case 'turno': { const r = S.O ? OSP.di(e) : S.b; v.fiato = e.fiato; v.guardia = e.gd; r.foes.forEach((q, i) => { if (v.foes[i] && v.foes[i].uid === q.uid) { v.foes[i].st = { ...q.st }; v.foes[i].guardia = q.guardia; v.foes[i].int = q.int; } }); v.st = { ...r.st }; hud(); await attendi(40); break; }
    case 'fase': if (e.s) { cartello(e.s, e.d); if (e.fx) suono.fx(e.fx); suono.fx('boss'); scossa(400); await attendi(1300); break; } cartello(e.n === 2 ? 'Trabocca' : "L'ultimo giro", e.n === 2 ? 'Re Feccia si arrabbia.' : 'Re Feccia non ha più niente da perdere.'); suono.fx('boss'); scossa(500); await attendi(1300); break;
    case 'rialzati': v.hp = e.hp; suono.fx('rialzati'); vista.velo = { c: [255, 251, 230], f: 1, t: 0, d: 700 }; cartello(e.s || 'Non ancora', 'Ti rialzi.'); hud(); await attendi(1300); break;
    case 'dici': dici(e.s, 1500, true); await attendi(500); break;
    default: await COMP.storie[e.t]?.(e, v, S.O ? vista.W : W, vista.H);
  }
}
const scossa = ms => { if (!vista.quieto) vista.scossa = Math.max(vista.scossa, ms); };
async function vittoria() {
  const P = S.P, g = S.g, b = S.b; S.occupato = true; hud(); await attendi(260); if (S.b !== b) return; const r = G.dopoScontro(P, g); P.scontro = null; suono.fx('vinto'); if (g.ids[0] === 'prima') { S.M.caduto = null; P.caduto = null; }
  const SC = scenaDi(g); if (g.tipo === 'boss' || SC) medaglie(G.maestria(S.M, P)); if (SC) S.cam = { x: P.pos.x, y: P.pos.y, a: P.pos.d * Math.PI / 2 };
  dici(`+${r.oro} monete${r.tappi ? `, +${r.tappi} tappi` : ''}${r.cura > 0 ? `, +${r.cura} vita` : ''}`, 2200); await attendi(g.tipo === 'boss' ? 900 : 480); if (S.b !== b) return;
  if (P.piano >= G.PIANI && g.tipo === 'boss') { registra(true); return finePartita(true); }
  S.stato = 'esplora'; S.arena = S.b = S.vis = null; S.g = null; S.occupato = false; vista.att.clear(); $('#nemiciHud')?.remove(); barraAlta(); pannelloEsplora(); guarda(P.mappa, P.pos.x, P.pos.y); mini(); musicaPiano(); misura(); void b;
  if (g.premio?.t === 'diva') return libera('diva'); if (g.premio?.t === 'libera') return libera(g.premio.chi);
  const ids = P.chi === 'dottore' ? sulTavolo(P, g.ids) : []; if (ids.length) { P.sospeso = { tipo: 'pezzi', ids, poi: g.premio }; registra(true); return COMP.tavolo(ids, g.premio); }
  if (g.premio) premia(g.premio); else registra(true);
}
azioni.innesta = (k, via) => { // il dottore si monta un pezzo, o lo lascia lì
  const P = S.P, { ids, poi } = S.tavolo; if (k && P.innesti.length >= posti(P) && typeof via !== 'string') return COMP.togli(k);
  if (k) { monta(P, k, via); trasforma(P); aggancia(P); suono.fx('trapano'); } else P.rifiutati = [...new Set([...(P.rifiutati || []), ...ids])];
  P.sospeso = null; S.foglio = null; chiudi(); barraAlta(); pannelloEsplora(); registra(true); const avanti = () => { if (S.O) OSP.dopoPremio(); else if (poi) premia(poi); }; if (P.appena?.length) annunciaForme(avanti); else avanti();
};
function libera(chi) { // qualcuno è salvo: da adesso si può scendere con lui
  const P = S.P, M = S.M, L = VOCI[chi].libera, C = PERSONAGGI[chi]; M.liberi[chi] = 1; for (const id in C.libera) M.visti.armi[id] = 1; P.manca = P.manca.filter(x => x !== chi); if (chi === 'diva') { P.cerca = 0; P.nana = 0; } const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.4)); P.hp += n;
  const pr = G.preparaPremio(P, { t: 'cimelio' }, 0); [pr.titolo, pr.nota] = L.premio; P.sospeso = { tipo: 'premio', pr }; registra(true); pannelloEsplora(); suono.musica('osteria'); suono.fx(L.fx);
  foglio(`<div class="spazio"></div><div class="libera">${ritratto('mondo', L.fig, L.k || 3)}</div><h2 class="centro">${esc(L.t)}</h2><p style="font-size:18px">${esc(L.p)}</p><p style="font-size:18px" class="battuta">«${esc(L.b)}»</p><p class="nota">Recuperi ${n} punti vita. ${esc(L.n)}</p><button class="tasto forte" data-a="chiudi" autofocus>${esc(L.ok)}</button><div class="spazio"></div>`, { dopo: () => { musicaPiano(); mostraPremio(pr); } });
}
async function sconfitta() { if (S.O) return; const b = S.b; S.occupato = true; hud(); suono.musica(null); suono.fx('sconfitta'); vista.velo = { c: [60, 5, 15], f: 1, t: -900, d: 1 }; cartello(...(VOCI[S.P.chi]?.cade || ['Fine', `${S.P.nome} resta quaggiù.`])); await attendi(2100); if (S.b === b) finePartita(false); }
function finePartita(vinta) {
  const P = S.P, M = S.M, l = luogo(P), r = G.chiudiPartita(M, P, vinta), nome = P.nome, piano = P.piano; if (vinta) (M.finali ||= {})[l] = (M.finali[l] || 0) + 1; S.P = null; S.stato = 'finita'; meda.length = 0; $('.medaglia')?.remove(); S.b = S.vis = null; S.occupato = false; registra(true); suono.musica(vinta ? 'osteria' : null); vista.velo = null;
  const armi = `${ico(P.arma.id, 48)}${ico(P.mano.id, 48)}${P.incanto ? ico(P.incanto.id, 48) : ''}`;
  const suo = VOCI[P.chi], L = vinta ? (l === 1 ? (suo || OSTE).grotte.dice : suo ? suo.vinta : OSTE.vinto) : suo ? suo.persa : OSTE.morto, fr0 = L[Math.random() * L.length | 0]; S.frase = typeof fr0 === 'function' ? fr0(nome) : fr0; S.parla = null;
  S.P = P; el.alto.hidden = true;
  foglio(`<div class="spazio"></div>${vinta && l === 1 ? `<h2>Hai trovato il fondo</h2><p style="font-size:18px">${esc(suo ? suo.grotte.fine : OSTE.grotte.fine(nome))}</p>` : vinta ? `<h2>Hai svuotato la cantina</h2><p style="font-size:18px">Re Feccia è uno scolo nel pavimento. ${suo ? esc(suo.trionfo) : `${esc(nome)} risale nove piani con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto.`}</p>` : suo ? `<h2>${esc(suo.fine[0])}</h2><p style="font-size:18px">${esc(suo.fine[1](piano))}</p>` : `<h2>${esc(nome)} non torna su</h2><p style="font-size:18px">È finita al piano −${piano}. La sua arma è rimasta lì: se ci torni, dovrai riprendertela.</p>`}
  <div>${armi}</div><div class="conti"><span>Nemici battuti</span><span>${P.stat.uccisi}</span><span>Colpo più forte</span><span>${P.stat.record}</span><span>Doni raccolti</span><span>${P.doni.length}</span><span>Piani superati</span><span>+${r.piani} tappi</span><span>Boss e nemici duri</span><span>+${r.extra} tappi</span>${r.vittoria ? `<span>Vittoria</span><span>+${r.vittoria} tappi</span>` : ''}<span class="tot">Totale</span><span class="tot">${r.tot} tappi</span></div>
  ${P.presi?.length ? `<h3>Da ora li scegli prima di scendere</h3><div class="presi">${P.presi.map(x => `<span>${ico(x.id, 32)}${esc(x.tec ? ARMI[x.id].tecnica2.n : (ARMI[x.id] || MANI[x.id] || INCANTI[x.id]).n)}</span>`).join('')}</div>` : ''}${r.spiriti.length ? `<p>Nuovo spirito in cantina: ${r.spiriti.map(s => `<b style="color:${SPIRITI[s].col}">${esc(SPIRITI[s].n)}</b> (${SPIRITI[s].ramo})`).join(', ')}.</p>` : ''}${r.riserva ? `<p>Hai sbloccato la <b>Riserva ${r.riserva}</b>: la trovi nelle opzioni.</p>` : ''}
  <button class="tasto forte" data-a="finito" autofocus>Torna all'osteria</button><div class="spazio"></div>`);
}
azioni.finito = () => { S.P = null; S.foglio = null; registra(true); chiudi(); osteria(S.frase); };

// dettagli
function infoNemico(i) {
  const b = S.b, e = b.foes[i]; if (!e || e.hp <= 0) return; const D = NEMICI[e.id], m = D.mosse[e.int], p = b.previsto(e), st = Object.entries(e.st).filter(([k, v]) => v > 0 && GLOSSARIO[k]);
  foglio(`<div class="spazio"></div><div class="testa">${inPosa(figura(e))}<div><h2>${esc(e.nome || D.n)}</h2><p>${esc(D.d)}</p></div></div>${D.regola ? `<p>${colora(D.regola)}</p>` : ''}<p>Vita ${e.hp} su ${e.max}${e.guardia ? `, Guardia ${e.guardia}` : ''}.</p>${m && !(b.st.buio > 0) ? (S.O && OSP.nascosto(e) ? OSP.velato(e, () => `<div class="voce">${gli(INTENTI[m.t][0], 2.5)}<div><b>${esc(nomeMossa(m, b, e))}</b><p>${INTENTI[m.t][1]}${p && p[0] ? `: ${p[0]} danni${p[1] > 1 ? `, ${p[1]} volte` : ''}` : ''}.</p></div></div>`, '<p class="nota">Che cosa sta per fare non si vede.</p>') : `<div class="voce">${gli(INTENTI[m.t][0], 2.5)}<div><b>${esc(nomeMossa(m, b, e))}</b><p>${INTENTI[m.t][1]}${p && p[0] ? `: ${p[0]} danni${p[1] > 1 ? `, ${p[1]} volte` : ''}` : ''}.</p></div></div>`) : ''}${st.map(([k, v]) => `<div class="voce">${gli(k, 2.5)}<div><b>${GLOSSARIO[k][0]} ${['acceso', 'congelato', 'stordito', 'tesa'].includes(k) ? '' : v}</b><p>${GLOSSARIO[k][1]}</p></div></div>`).join('')}<button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`);
}
function infoMossa(a) {
  const b = S.b, P = S.P, d = b.def(a); if (!d) return; const id = a === 'mano' ? P.mano.id : a === 'incanto' ? P.incanto.id : P.arma.id, miei = P.doni.filter(x => DONI[x.id].slot === a), c = b.costo(a);
  foglio(`<div class="spazio"></div>${cartaPotere(P, { tipo: a, og: a === 'mano' || a === 'incanto' ? id : null, eti: TIPI[a], su: (c ? c + ' Fiato' : 'gratis') + (b.mirata(a) ? ', sul nemico scelto' : ''), nome: d.n, testo: `<p>${colora(d.t(b))}</p>` })}${a === 'colpo' || a === 'tecnica' ? P.arma.mod.map(m => `<div class="voce"><div><b>${esc(ARMI[P.arma.id].mod[m].n)}</b><p>${colora(ARMI[P.arma.id].mod[m].t)}</p></div></div>`).join('') : ''}${miei.length ? `<h3>Doni che la potenziano</h3><div class="opz">${miei.map(x => cartaDono(P, x)).join('')}</div>` : ''}<button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`);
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
  if (!el.foglio.hidden) { if (k === 'escape' && el.foglio.querySelector('[data-a="chiudi"]')) { chiudi(); e.preventDefault(); } else if (/^[1-4]$/.test(k)) { el.foglio.querySelectorAll('.opz button')[+k - 1]?.click(); } return; }
  if (S.stato === 'esplora') { const m = { arrowup: () => passo(1), w: () => passo(1), arrowdown: () => passo(-1), s: () => passo(-1), arrowleft: () => gira(-1), a: () => gira(-1), arrowright: () => gira(1), d: () => gira(1), m: azioni.mappa, i: azioni.zaino, f: azioni.bevi, r: S.O && azioni.campo, n: S.O && (() => el.sotto.querySelector('[data-tasto="n"]')?.click()), b: S.O && (() => el.sotto.querySelector('[data-tasto="b"]')?.click()) }[k]; if (m) { e.preventDefault(); S.passi = null; m(); } }
  else if (S.stato === 'scontro') { if (/^[1-4]$/.test(k)) azioni.usa(AZ[+k - 1]); else if (k === ' ' || k === 'e') { e.preventDefault(); azioni.fine(); } else if (k === 'arrowleft' || k === 'arrowright') { const v = S.b.vivi(), q = v.indexOf(S.b.tg); if (v.length) punta(v[(q + (k === 'arrowright' ? 1 : v.length - 1)) % v.length]); } else if (k === 'f') azioni.bevi(); }
});
document.addEventListener('visibilitychange', () => { suono.pausa(document.hidden); if (document.hidden && S.M) registra(true); });
// Quando esce una versione nuova mentre la pagina è aperta, si riparte da qui.
window.claude?.hot?.snapshot?.(() => S.O ? { t: Date.now(), M: S.M, P: S.Pv, osp: 1 } : salva.inProva() ? { ...salva.quellaVera(), t: Date.now() } : ({ t: Date.now(), M: S.M, P: S.stato === 'finita' ? null : S.P, dentro: S.stato === 'esplora' || S.stato === 'scontro' }));
const TAV = tavolo({ S, el, vista, suono, azioni, foglio, chiudi, dici, inMira, iconaPremio, infoMossa, infoNemico, vesti, misura, get OSP() { return OSP; } });
const OSP = ospedale({ TAV, S, el, $, vista, suono, vibra, attendi, foglio, chiudi, azioni, dici, cartello, numero, ritratto, muovi, misura, hud, hudNemici, racconta, barraVita, tastoFiasca, fr, COMP, osteria, scossa, mostraPremio, annunciaForme, bottega, conNana, medaglie, regole, cammina, passo, cen, salva, registra, rar: o => { try { return scheda(S.P, o).rar; } catch { return 0; } } });
TAV.collega();
window.gioco = { TAV, OSP, S, G, vista, azioni, combatti, entra, libera, COMP, foglio, prendiPartita, osteria }; // comodo per le prove
if (window.claude?.hot?.ready) window.claude.hot.ready(d => avvia(d || {})); else avvia(window.claude?.hot?.data || {});
