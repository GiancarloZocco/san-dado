// L'ospedale San Dado: una partita in tre o in quattro, coi dadi. Si appoggia al gioco vero: stessi passi, stesse mosse, stesse figure.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { PERSONAGGI } from './personaggi.js';
import { NEMICI } from './nemici.js';
import { PEZZI, posti } from './pezzi.js';
import { GRUPPI_O } from './ospnemici.js';
import { via } from './via.js';
import { ScontroS, Lotta, resa } from './squadra.js';
import { segna } from './attesa.js';
import { genera, distanze, strada as traStanze, REP, REPARTI, D4, PASSO } from './pianta.js';
import { disegna, crepe } from './carta.js';
import { DIR, cella, guardiaA, guarda, strada } from './mappa.js';
import { aggancia } from './motore.js';
import { CIMELI } from './cimeli.js';
import { ATL } from './atlante.js';
import { disegnaSu, ambOsp } from './vista.js';
import { caso, intero, uno, mescola } from './caso.js';
import { esc, ico, gli, colora } from './testi.js';
import { SPIRITI } from './spiriti.js';
import { STAT, CHI, RAR, percento, TRAPPOLE, MEGA, PORTE, CHIAVI, CASO, NOMI, VUOTE } from './ospdati.js';
import { SEGRETI, FATTI, FINALI, SCELTE, TALENTI, ATTREZZI, MISSIONI, FUOCO, MALEDETTI, UNO, VENTI } from './ospfatti.js';
import { follia } from './follia.js';
import { eventi } from './ospeventi.js';
import { telefonata } from './telefonata.js';
import { sabota, quota, compito, SABO, cimeli } from './sabota.js';

const K = 'feccia.osp.1', AZ = ['colpo', 'tecnica', 'mano', 'incanto'], PI2 = Math.PI / 2;
const VOLTI = { eroe: [36, 2, 62], diva: [38, 2, 62], dottore: [46, 4, 64], zolfo: [48, 2, 72], ctrlz: [60, 4, 66], tempera: [62, 4, 66], cartomante: [62, 12, 66], astrologo: [58, 2, 76], sarta: [64, 8, 66], lampionaio: [62, 18, 66], custode: [64, 16, 66] }, FAC = {}, TEL = {};
const DADO = { garzone: 0, diva: 1, dottore: 2, zolfo: 3, ctrlz: 4, tempera: 5, oro: 6, rosso: 7, nero: 8, osso: 9, cartomante: 10, astrologo: 11, sarta: 12, lampionaio: 13, custode: 14 }, SEGNI = { for: 'forza', des: 'schiva', cos: 'cuore', int: 'becher', sag: 'mira', car: 'commedia', fort: 'fortuna' };
// Taratura, trovata facendo giocare qualche migliaio di partite al computer: vita e danni dei nemici secondo quanti boss sono caduti.
const TARA = { sc: [2.9, 6.1, 9.4], mo: [1.75, 2.75, 3.75], bs: [3.7, 6.9, 9.6], bm: [1.75, 2.95, 3.85], mi: [4.8, 2.8], pr: [13, 4.2], soglie: [20, 50, 90, 140, 200, 270, 350, 440] };
const PRIMO = ATL.nemici.primario;
const RIP = [[0, 0.5, 0.78, 1, 1.36], [0, 0.62, 0.84, 1, 1.18]]; // in uno o in due i nemici sono meno duri, in quattro di più

export function ospedale(T) {
  const { S, el, $, vista, suono, vibra, attendi, foglio, chiudi, azioni, dici, cartello, numero, ritratto, muovi, misura, hud, racconta, tastoFiasca, fr, COMP, osteria, scossa, mostraPremio, bottega, medaglie, regole, cammina, passo, cen } = T;
  let O = null, C = null, V = {}, VF = {}, corrente = null, memoG = {}, risposta = null;

  // ================= PICCOLI AIUTI =================
  const eroe = k => O.eroi[k], nome = P => CHI[P.chi].n, col = P => CHI[P.chi].col, giu = P => P.hp <= 0 || !!P.osp.fuori, ogni = () => O.eroi.map((_, k) => k), vivi = () => ogni().filter(k => !giu(eroe(k)));
  const lottaDi = k => O.lotte.find(l => l.L.bs[k]), corr = () => O.lotte.find(l => l.id === corrente), stz = P => O.st[P.osp.st], boss = r => O.st.find(s => s.rep === r && s.tipo === 'capo');
  const stessa = (a, b) => a.pos.x === b.pos.x && a.pos.y === b.pos.y, elenco = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  const con = () => O.insieme ? vivi().filter(k => !lottaDi(k) && stessa(eroe(k), S.P)) : [O.k]; // chi si muove insieme a chi guida
  const guardie = () => O.m.guardie, fac = (P, cls = '') => `<img class="fac ${cls}" src="${FAC[P.chi]}" alt="${esc(nome(P))}" style="--cc:${col(P)}">`;
  const passiTra = (a, b) => { const v = strada(O.m, a.x, a.y, b.x, b.y); return v ? v.length : 99; };
  function ritaglia() { // le facce, prese dalle figure intere
    if (TEL.R === vista.R) return; TEL.R = vista.R; const q = vista.R / 2;
    for (const c in CHI) { const g = CHI[c].fig, cv = document.createElement('canvas'); cv.style.display = 'none'; el.gioco.append(cv); disegnaSu(cv, 'mondo', g, 0); const [x, y, l] = VOLTI[g].map(v => v * q), f = document.createElement('canvas'); f.width = f.height = l; f.getContext('2d').drawImage(cv, x, y, l, l, 0, 0, l, l); cv.remove(); FAC[c] = f.toDataURL(); TEL[c] = f; }
  }
  function indice() { // da ogni casella alla sua stanza o al suo corridoio: si rifa' ogni volta, non si salva
    const m = O.m; C = { st: new Int16Array(m.w * m.h).fill(-1), co: new Int16Array(m.w * m.h).fill(-1) };
    for (const s of O.st) for (let y = -s.ry; y <= s.ry; y++) for (let x = -s.rx; x <= s.rx; x++) C.st[(s.cy + y) * m.w + s.cx + x] = s.i;
    for (const k of O.co) { const a = O.st[k.a], b = O.st[k.b], [dx, dy] = D4[k.d], ra = dx ? a.rx : a.ry, rb = dx ? b.rx : b.ry; for (let n = ra + 1; n < PASSO - rb; n++) C.co[(a.cy + dy * n) * m.w + a.cx + dx * n] = k.i; }
  }
  const stA = (x, y) => C.st[y * O.m.w + x], coA = (x, y) => C.co[y * O.m.w + x];
  const repDi = (x, y) => { const s = stA(x, y); if (s >= 0) return O.st[s].rep; const k = O.co[coA(x, y)]; if (!k) return 'atrio'; const a = O.st[k.a].rep, b = O.st[k.b].rep; return a === 'atrio' ? b : a; };
  const buia = () => { const m = O.m; Object.defineProperty(m, '_luce', { value: null, enumerable: false, configurable: true, writable: true }); };
  const apriCella = k => { O.m.c[k.y * O.m.w + k.x] = 0; k.ap = 1; buia(); for (const i of [k.a, k.b]) if (O.st[i].vis !== 2) O.st[i].vis = 1; };
  const chiaro = () => { if (!el.foglio.hidden) { S.foglio = null; chiudi(); } };
  // un foglio che aspetta una risposta: i tasti hanno data-a="ris:qualcosa"
  const chiedi = (html, o = {}) => new Promise(r => { risposta = v => { risposta = null; if (!o.resta) chiaro(); r(v); }; foglio(html, { ris: 1 }); });
  azioni.ris = (...a) => { a.pop(); const v = a.join(':'); risposta?.(v); };
  const diUno = k => `<b hidden data-di="${k}"></b>`; // al tavolo, questo cartello lo tocca lui
  const avviso = (html, tasto = 'Continua') => chiedi(`<div class="spazio"></div>${html}<button class="tasto forte" data-a="ris:ok" autofocus>${esc(tasto)}</button><div class="spazio"></div>`);
  const testa = (img, n, t) => `<div class="testa">${img}<div><h2>${esc(n)}</h2>${t ? `<p>${esc(t)}</p>` : ''}</div></div>`;
  const ha = f => !!O?.fatti?.[f];
  const icona = o => o.fig ? ritratto(NEMICI[o.fig] ? 'nemici' : 'mondo', o.fig, o.k || 1.4) : ico(o.ic || 'dadi', 64);

  // ================= SALVATAGGIO =================
  const spoglia = P => ({ ...P, mappa: undefined, oro: 0 });
  // Tre posti: K la partita di questo telefono, T la copia di quella giocata al tavolo di un altro, P quella che c'era prima di cominciarne una nuova.
  const POSTI = { K, T: K + '.tavolo', P: K + '.prima' }, sigla = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function registra() { if (!O || O.fase === 'fine') return; O.id ||= sigla(); try { localStorage.setItem(K, JSON.stringify({ ...O, q: Date.now(), eroi: O.eroi.map(spoglia), M: S.M, Pv: S.Pv || null })); } catch { } }
  const leggi = (da = 'K') => { try { const d = JSON.parse(localStorage.getItem(POSTI[da])); return d && d.v === 3 && d.eroi?.length ? d : null; } catch { return null; } };
  const butta = () => { try { localStorage.removeItem(K); } catch { } };
  function serba() { try { const v = localStorage.getItem(K), d = leggi(); if (d && !(d.prova && leggi('P'))) localStorage.setItem(POSTI.P, v); } catch { } } // cominciarne una nuova non cancella quella che c'era
  const copia = () => !O ? null : O.fase === 'fine' ? JSON.stringify({ id: O.id, fine: 1 }) : (O.id ||= sigla(), JSON.stringify({ ...O, eroi: O.eroi.map(spoglia), Pv: null })); // per gli amici al tavolo: ognuno se ne tiene una
  function tieniCopia(d, di) { try { if (d?.fine) { if (leggi('T')?.id === d.id) localStorage.removeItem(POSTI.T); } else if (d?.v === 3) localStorage.setItem(POSTI.T, JSON.stringify({ ...d, q: Date.now(), di, M: null, Pv: null })); } catch { } }
  const partite = () => { const l = Object.keys(POSTI).map(da => ({ da, d: leggi(da) })).filter(x => x.d).sort((a, b) => (b.d.q || 0) - (a.d.q || 0)); return l.filter((x, i) => !x.d.id || l.findIndex(y => y.d.id === x.d.id) === i); }; // la stessa partita in due posti: vale la più avanti
  const giorno = q => { if (!q) return ''; const d = new Date(q), o = new Date(), i = new Date(o - 864e5), h = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; return d.toDateString() === o.toDateString() ? `oggi alle ${h}` : d.toDateString() === i.toDateString() ? `ieri alle ${h}` : `il ${d.getDate()}/${d.getMonth() + 1} alle ${h}`; };
  function lega(P) { Object.defineProperty(P, 'oro', { get: () => O.oro, set: v => { O.oro = Math.max(0, Math.round(v)); }, enumerable: true, configurable: true }); P.mappa = O.m; }

  // ================= PARTITA NUOVA =================
  function nuova(chi, seme = Math.random() * 1e9 | 0) {
    serba();
    const g = genera(seme), R = g.R, st = g.st, M = S.M, c0 = st[0];
    O = S.O = { v: 3, id: sigla(), prova: seme === 1978 ? 1 : 0, ...g, eroi: [], k: 0, insieme: true, oro: 20, gettoni: 1, liv: 1, xp: 0, chiavi: {}, capi: {}, ordine: [], fase: 'giro', lotte: [], nl: 0, passi: chi.map(() => 6), fermo: {}, giro: 0, vinte: 0, dalCapo: 0, viste: 1, premi: [], cons: {}, orol: 0 };
    O.eroi = chi.map((c, k) => { const P = G.nuovaPartita(M, { chi: c, seme: seme + k * 77 }); lega(P); P.piano = 1; P.manca = []; P.pos = { x: c0.cx, y: c0.cy + 1, d: 0 }; P.osp = { k, car: { ...CHI[c].car }, paz: 0, st: 0, con: 1 }; P.sospeso = null; P.scontro = null; P.bottega = null; return P; }); O.oro = 20;
    const nm = {}; for (const r of REPARTI) nm[r] = mescola(R, NOMI[r]);
    const FISSI = { inizio: 'Accettazione', atrio: 'Atrio', farmacia: 'Farmacia', archivio: 'Archivio', paziente: 'Cella imbottita', letto: 'Dormitorio', snack: 'Sala d\'attesa', chiave: 'Stanza delle chiavi' };
    const SUE = { corsia: [7, 2, 3, 13, 5], mensa: [1, 0, 4, 10, 6], caldaie: [11, 9, 12, 8, 3] }, uscite1 = [], quale = rep => { const l = (SUE[rep] || []).filter(q => !uscite1.includes(q)), l1 = l.length ? l : TRAPPOLE.map((_, q) => q).filter(q => !uscite1.includes(q)), q = l1.length ? uno(R, l1) : intero(R, 0, TRAPPOLE.length - 1); uscite1.push(q); return q; }; // ogni reparto le sue, e mai due uguali finche' ce n'e'
    const trap = (d, rep) => ({ q: quale(rep), r: d < 3 ? 0 : caso(R) < 0.5 ? 0 : caso(R) < 0.72 ? 1 : 2 }), cose = O.m.cose;
    for (const s of st) {
      s.n = s.finale ? 'Direzione' : s.anti ? 'Anticamera' : s.scale ? 'Scale' : s.i === 4 ? 'Corridoio ovest' : s.i === 5 ? 'Corridoio est' : s.tipo === 'ingresso' ? 'Ingresso ' + REP[s.rep].n : s.tipo === 'capo' ? { corsia: 'Guardiola', mensa: 'Cucina grande', caldaie: 'La caldaia' }[s.rep] : FISSI[s.tipo] || nm[s.rep]?.pop() || 'Stanza';
      const cosa = o => cose.push({ x: s.cx, y: s.cy, st: s.i, ...o });
      if (s.tipo === 'lotta') O.m.guardie.push({ x: s.cx, y: s.cy, st: s.i, ids: uno(R, GRUPPI_O[s.rep]), tipo: 'normale' }); else if (s.tipo === 'capo') O.m.guardie.push({ x: s.cx, y: s.cy, st: s.i, ids: [s.finale ? 'primario' : REP[s.rep].capo], tipo: 'boss' });
      else if (s.tipo === 'mega') { s.mega = intero(R, 0, 1); cosa(s.mega ? { t: 'scale' } : { t: 'altare', ev: 'offerte' }); }
      else if (s.tipo === 'premio') cosa(caso(R) < 0.6 ? { t: 'armadietto', v: 1 } : { t: 'forziere' }); else if (s.tipo === 'paziente') cosa({ t: 'malato' }); else if (s.tipo === 'letto') cosa({ t: 'letto' }); else if (s.tipo === 'snack') cosa({ t: 'distributore' }); else if (s.tipo === 'farmacia') cosa({ t: 'mercante' }); else if (s.tipo === 'archivio') cosa({ t: 'altare', ev: 'registro' }); else if (s.tipo === 'chiave') cosa({ t: 'cosa', ic: 'chiavi', fig: { corsia: 'o_infermiera', mensa: 'o_pentola', caldaie: 'o_valvola' }[s.rep] });
      if (['inizio', 'atrio', 'ingresso'].includes(s.tipo)) s.fatto = 1;
    }
    for (const k of g.co) if (k.tr) k.tr = trap(Math.min(st[k.a].d0 ?? 9, st[k.b].d0 ?? 9), st[k.b].rep);
    E.semina(R); ultimaVolta(); O.attr = []; dai(2); O.mis = chi.map(c => ({ id: uno(O.R, Object.keys(MISSIONI).filter(m => MISSIONI[m].chi === c)), n: 0 })); O.eroi.forEach((P, k) => cose.push({ t: 'pg', k, fig: CHI[P.chi].fig, x: 0, y: 0, via: 1 }));
    c0.vis = 2; indice(); piantina(); tendi(); return O;
  }
  const scuro = () => ha('buio') || ha('morta_drago');
  function tendi() { O.m.cose = O.m.cose.filter(c => c.t !== 'trappola'); for (const k of O.co) if (k.tr && !k.trf) O.m.cose.push({ t: 'trappola', x: k.tx, y: k.ty, k: k.i, fig: TRAPPOLE[k.tr.q].fig }); trappole(); }
  function trappole() { const b = scuro(), p = S.P?.pos; for (const c of O.m.cose) if (c.t === 'trappola') c.buia = b && p && Math.abs(c.x - p.x) + Math.abs(c.y - p.y) > 1 ? 1 : 0; } // al buio si vedono solo quando ci siete davanti
  const CENTRO = [0, 1, 2, 3, 4, 5, 6, 7], VERSO = { 4: 'corsia', 5: 'mensa', 6: 'caldaie' }, LA = { corsia: 'la Corsia', mensa: 'la Mensa', caldaie: 'le Caldaie' }; // le stanze intorno all'Atrio, e dove portano
  function piantina() { // appesa in Accettazione: l'Atrio, le porte dei tre reparti e la Direzione. L'archivio non c'e', e ha i suoi motivi
    const m = O.m, su = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) m.visto[(y + b) * m.w + x + a] = 1; };
    for (const i of CENTRO) { const s = O.st[i]; for (let y = -s.ry; y <= s.ry; y++) for (let x = -s.rx; x <= s.rx; x++) su(s.cx + x, s.cy + y); }
    for (const k of O.co) { if (k.t === 'segreta' || k.t === 'finta' || !CENTRO.includes(k.a)) continue; const a = O.st[k.a], b = O.st[k.b], [dx, dy] = D4[k.d], n0 = (dx ? a.rx : a.ry) + 1, n1 = CENTRO.includes(k.b) ? PASSO - (dx ? b.rx : b.ry) : k.x == null ? n0 : (k.x - a.cx) * dx + (k.y - a.cy) * dy + 1; for (let n = n0; n < n1; n++) su(a.cx + dx * n, a.cy + dy * n); }
  }
  function ultimaVolta() { // chi e' rimasto dentro la volta scorsa si ritrova qui
    const q = S.M.osp?.primario; NEMICI.primario.n = 'Il Primario'; ATL.nemici.primario = PRIMO; if (q && ATL.nemici['matto_' + CHI[q].fig]) { O.nuovoP = q; O.segreto = 'turno'; NEMICI.primario.n = `${CHI[q].n}, il Primario`; ATL.nemici.primario = ATL.nemici['matto_' + CHI[q].fig]; }
  }
  function dividi() { // con gli amici si parte separati: ognuno nel reparto del suo boss, fino ai tre boss battuti
    O.divisi = 1; O.insieme = false;
    for (const k of O.co) if (k.gr) apriCella(k);
    O.eroi.forEach((P, i) => { const s = O.st.find(q => q.rep === REPARTI[i % REPARTI.length] && q.tipo === 'ingresso'); P.pos = { x: s.cx, y: s.cy, d: 0 }; P.osp.st = s.i; P.osp.casa = s.i; P.osp.con = 0; s.vis = 2; guarda(O.m, s.cx, s.cy); });
  }
  function attesa() { // i dati del diario di chi aspetta
    if (!O?.divisi || !aTurni()) return segna(el.sopra, null);
    const k = O.lotte.length ? O.k : O.tur?.k ?? O.k, P0 = eroe(k), s = stz(P0);
    if (O.giro?.k !== k) O.giro = { n: (O.giro?.n || 0) + 1, k, fatti: {} };
    segna(el.sopra, { id: O.id, k, n: O.giro.n, vie: sullaVia() ? O.eroi.map((P, i) => VIA.riga(i)) : null, dove: REP[s.rep]?.n ? `${nome(P0)} è nel reparto ${REP[s.rep].n}` : `${nome(P0)} è nell'Atrio`, indizi: (O.indizi || []).map(i => SEGRETI[O.segreto].ind[i]),
      eroi: O.eroi.map((P, i) => { const m = O.mis?.[i]; return { nome: nome(P), gioca: chiE1(i), vita: `${Math.max(0, P.hp)}/${P.hpMax}`, paz: P.osp.paz, comp: { o: O.comp?.[i]?.orecchio || 0, c: O.comp?.[i]?.colpi || 0, fatto: O.giro.fatti[i] || 0, libero: finito(i) ? 1 : 0, resta: 6 - (O.comp?.[i]?.tot || 0), g: O.comp?.[i]?.chiave || 0, t: O.comp?.[i]?.cate || 0, porta: O.porte?.[i]?.turni || 0, buono: O.porte?.[i]?.buono || 0, aperta: O.porte?.[i]?.co === -1 ? 1 : 0 }, trucchi: CHI[P.chi].sua === 'des' ? null : O.trucchi?.[i] ?? 1, mis: m ? compito(m) : '', ruolo: O.sab && !O.sab.detto ? (O.sab.k === i ? 'Sei il sabotatore. Arriva a pazzia 5.' : O.sab.chi.includes(i) ? 'Sei dei nostri. Uno di voi no.' : '') : '', armi: [ARMI[P.arma?.id]?.n, MANI[P.mano?.id]?.n, INCANTI[P.incanto?.id]?.n].filter(Boolean), cimeli: P.cimeli.map(c => CIMELI[c]?.n).filter(Boolean), sentito: (O.sentito?.[i] || []).slice(-12) }; }) });
  }
  function saltaAiPulsanti() { // per provare subito il pezzo in cui ci si divide
    const passa = q => q.t !== 'segreta' && q.t !== 'sigillo', via = new Set([0, 1]); for (const r of REPARTI) { const c = boss(r).i, k = O.st.find(s => s.rep === r && s.tipo === 'chiave').i; for (const i of [...traStanze(O.st, O.co, 1, c, passa), ...traStanze(O.st, O.co, 1, k, passa)]) via.add(i); }
    const m = O.m; for (const i of via) { const s = O.st[i]; s.vis = 2; s.fatto = 1; for (const g of guardie()) if (g.st === i) g.fatta = true; for (const c of m.cose) if (c.st === i) c.via = 1; for (const q of s.es) if (q >= 0 && via.has(O.co[q].a) && via.has(O.co[q].b)) { const k = O.co[q]; k.trf = 1; if (k.t !== 'aperto' && passa(k)) apriCella(k); } }
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if ((stA(x, y) >= 0 && via.has(stA(x, y))) || (coA(x, y) >= 0 && via.has(O.co[coA(x, y)].a) && via.has(O.co[coA(x, y)].b))) guarda(m, x, y);
    for (const r of REPARTI) { const s = boss(r); O.capi[r] = O.chiavi[r] = 1; O.ordine.push(r); m.cose.push({ x: s.cx, y: s.cy, st: s.i, t: 'pulsante', acc: 0 }); s.acc = 0; }
    const at = O.st[1]; for (const P of O.eroi) { P.pos = { x: at.cx, y: at.cy, d: 0 }; P.osp.st = 1; } O.oro = 80; O.vinte = 18; O.fase = 'pulsanti'; piani(); esperienza(280); O.premi = [];
    for (const P of O.eroi) { // una squadra pronta, la stessa a ogni prova: i premi di una partita normale, gia' scelti
      const prendi = (T, che) => { const l = G.preparaPremio(P, T, 0).opz, o = l.find(q => q.k === che) || [...l].sort((a, b) => (b.r || 0) - (a.r || 0))[0]; if (o) G.applica(P, o); };
      if (P.chi === 'garzone') P.arma.lv = 2; else prendi({ t: 'equip' }, 'arma'); prendi({ t: 'equip' }, 'mano'); prendi({ t: 'equip' }, 'incanto'); prendi({ t: 'cimelio' }); prendi({ t: 'boss' }); for (const i of [0, 1, 0, 1]) prendi({ t: 'spirito', sp: P.spiriti[i] }); P.sospeso = null; P.hp = P.hpMax;
    }
    O.gettoni = 3; dai(2);
  }
  const piani = () => { const n = O.ordine.length; for (const P of O.eroi) P.piano = [1, 4, 5, 7][n]; }; // la rarita' dei premi cresce coi boss caduti

  // ================= SCHERMATA D'INIZIO =================
  const VERSIONE = '31 dicembre, 12:12', NOVITA = 'La mappa a tasselli ora parte anche da un telefono solo. La porta del boss è sigillata. Chi ha finito fa i fili mentre aspetta, e i bottoni si premono insieme.';
  let scelti = ['garzone', 'diva', 'zolfo'], chi1 = 'garzone', in4 = false; // si entra in tre o in quattro
  const quanti = amici => in4 ? 4 : Math.max(3, Math.min(4, amici.length + 1));
  const chiE = c => { const q = CHI[c], C1 = PERSONAGGI[c]; return `<div class="chie" style="--cc:${q.col}"><p><b>${esc(q.n)}.</b> ${esc(C1.t)}</p><div class="scheda20">${Object.keys(STAT).map(k => `<span class="${q.sua === k ? 'propria' : ''}">${gli(SEGNI[k], 1.5)}<b>${q.car[k]}</b><small>${k === 'fort' ? 'Fort' : STAT[k].slice(0, 3)}</small></span>`).join('')}</div><p class="quantip">${gli(SEGNI.des, 1.5)}<b>${passiDa(q.car.des)} passi per turno</b> con gli amici, dalla Destrezza</p></div>`; };
  function inizio() {
    ritaglia(); const salve = partite(), d = salve[0]?.d, M = S.M, tutti = el.gioco.dataset.apri === 'ospedale', ok = c => tutti || c === 'garzone' || M.liberi[c], amici = T.TAV?.seduti() || []; scelti = [...new Set([...amici, ...scelti.filter(ok)])].slice(0, quanti(amici));
    foglio(`<div class="porta-osp"><h1>San Dado</h1><p>Un ospedale chiuso dal 1978. Dentro lavorano ancora.</p></div>
    ${salve.map((x, i) => `<button class="tasto ${i ? '' : 'forte grande'}" data-a="ospRiprendi${x.da === 'K' ? '' : ':' + x.da}">${i ? 'Oppure quella ' + (x.da === 'T' && x.d.di ? `al tavolo di ${esc(x.d.di)}` : 'di prima') : 'Riprendi'}<small>${!i && x.da === 'T' && x.d.di ? `Al tavolo di ${esc(x.d.di)}: ` : ''}${esc(elenco(x.d.eroi.map(nome)))}, ${Object.keys(x.d.capi).length} boss su 3${x.d.q ? `, ${giorno(x.d.q)}` : ''}</small></button>`).join('')}
    ${T.TAV?.riquadro() || ''}<h3>Chi entra? In tre o in quattro</h3><div class="tre">${Object.keys(CHI).map(c => { const q = CHI[c], si = scelti.includes(c); return `<button class="eroe1" data-a="ospScegli:${c}" aria-pressed="${si}" ${ok(c) ? '' : 'disabled'} style="--cc:${q.col}">${ok(c) ? `<img class="fac grande" src="${FAC[c]}" alt="">` : gli('lucchetto', 3)}<b>${ok(c) ? esc(q.n) : '???'}</b><small>${amici.includes(c) ? esc(T.TAV.nomeSedia(c)) : ok(c) ? `${gli(SEGNI[q.sua], 1.4)}${STAT[q.sua]} ${q.car[q.sua]}` : 'da trovare'}</small></button>`; }).join('')}</div>${chiE(chi1)}
    <button class="tasto ${d ? '' : 'forte'} grande" data-a="ospEntra" ${scelti.length > 2 ? '' : 'disabled'}>${scelti.length > 2 ? `Entrate in ${scelti.length > 3 ? 'quattro' : 'tre'}` : scelti.length === 2 ? 'Ne manca uno' : `Ne mancano ${3 - scelti.length}`}${scelti.length === 3 ? '<small>Tocca un altro personaggio per entrare in quattro</small>' : ''}</button>
    ${tutti ? `<div class="novita"><b>Versione del ${VERSIONE}</b><p>${NOVITA}</p></div>` : ''}${E.album(M)}${tutti ? '<button class="tasto piano" data-a="ospSalta">Prova: salta ai tre pulsanti</button><button class="tasto piano" data-a="ospMatti">Prova: parti con qualcuno che sente le voci</button>' : ''}<button class="tasto piano" data-a="ospFuori">${tutti ? 'Vai all\'osteria' : 'Indietro'}</button>`);
  }
  azioni.ospedale = () => inizio();
  azioni.ospScegli = c => { chi1 = c; const amici = T.TAV?.seduti() || []; if (amici.includes(c)) return inizio(); if (scelti.includes(c)) scelti = scelti.filter(x => x !== c); else { if (scelti.length === 4) { const q = scelti.find(x => !amici.includes(x)); scelti = scelti.filter(x => x !== q); } scelti.push(c); } in4 = scelti.length === 4; inizio(); };
  azioni.ospFuori = () => { S.foglio = null; chiudi(); osteria(); };
  azioni.ospEntra = () => { if (scelti.length < 3) return; if (!S.O) S.Pv = S.P; nuova([...scelti]); SAB.scegli(); dividi(); entra(true); };
  azioni.ospSalta = () => { if (scelti.length < 3) scelti = ['garzone', 'diva', 'zolfo']; if (!S.O) S.Pv = S.P; nuova([...scelti], 1978); SAB.scegli(); saltaAiPulsanti(); entra(false); };
  azioni.ospMatti = () => { if (scelti.length < 3) scelti = ['garzone', 'diva', 'zolfo']; if (!S.O) S.Pv = S.P; nuova([...scelti], 1978); SAB.scegli(); entra(false); F.sale(1, 1).then(() => { O.orol = F.quanto() - 1; O.indizi = []; alto(); }); };
  azioni.ospRiprendi = da => {
    da = POSTI[da] ? da : 'K'; const d = leggi(da); if (!d) return inizio(); if (da !== 'K') try { const mia = localStorage.getItem(K), m = leggi(); if (da === 'P') localStorage.removeItem(POSTI.P); if (m && m.id !== d.id || m && !m.id) localStorage.setItem(POSTI.P, mia); } catch { } // quella che c'era qui passa tra quelle di prima
    S.Pv = da === 'K' ? d.Pv : S.O ? S.Pv : S.P; O = S.O = d; delete O.M; delete O.Pv; delete O.di; for (const P of O.eroi) { delete P.oro; lega(P); aggancia(P); } O.lotte = O.lotte.filter(l => Object.keys(l.L.bs).length); O.lotte.forEach(l => { l.L = Lotta.riprendi(l.L, O.eroi); }); E.ripara(); O.attr ||= []; tendi(); indice(); piantina(); for (const r of REPARTI) if (O.chiavi[r]) segnaBoss(r); if (O.nuovoP) { NEMICI.primario.n = `${CHI[O.nuovoP].n}, il Primario`; ATL.nemici.primario = ATL.nemici['matto_' + CHI[O.nuovoP].fig]; } entra(false); };
  function entra(nuovo) {
    S.stato = 'esplora'; S.b = S.g = S.vis = null; S.occupato = false; S.ritratti = []; el.sopra.innerHTML = ''; el.alto.hidden = false; el.gioco.classList.add('osp'); vista.att.clear(); corrente = null; S.foglio = null; chiudi(); attiva(O.k); piazza(); guarda(O.m, S.P.pos.x, S.P.pos.y); alto(); pannello(); mini(); musica(); misura(); registra();
    if (O.sab && !O.sab.visto) { S.occupato = true; SAB.carte().then(() => { S.occupato = false; if (O) entra(nuovo); }); return; }
    if (nuovo) { S.occupato = true; (O.sab ? Promise.resolve() : motivi()).then(() => { S.occupato = false; if (!O) return; cartello('San Dado', 'Tre reparti, tre boss, una Direzione.'); setTimeout(() => dici('Avanti e indietro, e ti giri coi lati. Come in cantina.', 4200), 2100); }); return; }
    // rimette a posto quello che era rimasto a meta' quando la pagina si e' chiusa
    for (const P of O.eroi) if (P.osp.fuori && !guardie().some(g => g.matto === P.osp.k && !g.fatta)) { P.osp.fuori = 0; P.osp.paz = Math.min(2, P.osp.paz); P.hp = Math.max(P.hp, Math.ceil(P.hpMax / 2)); }
    if (O.lotte.length) return riprendiLotte(); if (O.fase === 'mini' && !guardie().some(g => g.mini)) return partonoMini(); if (O.fase === 'mini' && REPARTI.every(r => boss(r).acc === 2)) return apriDirezione(); if (O.fase === 'pulsanti' && !O.cons.divisi) return spiegaPulsanti(); const m5 = O.eroi.find(P => P.osp.paz >= 5 && !P.osp.fuori); if (m5) return F.passaDiLa(m5.osp.k); prossimoPremio();
  }
  function esci() { S.O = O = null; S.P = S.Pv || null; S.Pv = null; S.b = S.vis = S.g = null; vista.amica = null; el.gioco.classList.remove('osp', 'lotta', 'loro', 'in4'); el.squadra.hidden = true; el.gioco.style.removeProperty('--cc'); }
  function molla() { butta(); esci(); S.foglio = null; chiudi(); osteria('Entrati dalla porta, usciti dalla finestra. Io non ho visto niente.'); if (el.gioco.dataset.apri === 'ospedale') inizio(); }

  // ================= I TURNI, quando si gioca con gli amici =================
  // Fuori dai combattimenti tocca a uno alla volta: ha i suoi passi, che vengono dalla Destrezza, e quando ha finito lo dice lui.
  const passiDa = des => Math.min(16, 6 + Math.max(0, Math.floor((des - 24) / 4))), passiDi = P => passiDa(P.osp.car.des);
  const aTurni = () => !!O && !!T.TAV?.turni && O.fase !== 'fine', inGiro = () => aTurni() && !O.lotte.length, chiE1 = k => T.TAV?.giocatore(k) || nome(eroe(k));
  const finito = k => sullaVia() && !!O.capi[O.st[eroe(k).osp.casa].rep], puoGiocare = k => !giu(eroe(k)) && eroe(k).osp.preme == null && !finito(k), dopoDi = k => { const n = O.eroi.length; for (let i = 1; i <= n; i++) if (puoGiocare((k + i) % n)) return (k + i) % n; return k; };
  const tasche = k => ((O.comp ||= {})[k] ||= { orecchio: 0, colpi: 0 });
  const chiusa = (k, q) => q >= 0 && O.porte?.[k]?.co === q;
  function chiudiPorta(k, turni) { // una porta sulla strada di quell'eroe, chiusa solo per lui
    if (!O.eroi[k] || giu(eroe(k)) || finito(k) || O.porte?.[k]) return false; if (sullaVia()) return VIA.chiudiPorta(k, turni); const i = eroe(k).osp.st, s = O.st[i], passa = q => nota1(q) && q.t !== 'sigillo' && (q.t !== 'capo' || q.ap), altra = e => O.co[e].a === i ? O.co[e].b : O.co[e].a;
    const l = s.es.filter(e => e >= 0 && passa(O.co[e])); if (!l.length) return false; let e = null;
    if (s.rep !== 'atrio' && !O.capi[s.rep]) { const meta = O.chiavi[s.rep] ? boss(s.rep) : O.st.find(q => q.rep === s.rep && q.tipo === 'chiave'), v = traStanze(O.st, O.co, i, meta.i, passa)?.[0]; if (v) e = l.find(q => altra(q) === v.i); }
    e ??= l[Math.floor(Math.random() * l.length)]; const giro = distanze(O.st, O.co, i, q => passa(q) && q !== O.co[e])[altra(e)] >= 0; (O.porte ||= {})[k] = { co: e, turni: giro ? turni : 1, vicolo: !giro }; return true; // senza un'altra strada dura un turno solo
  }
  function primario() { let n = 0; for (const k of vivi()) { const buono = O.sab?.k === k; if (chiudiPorta(k, buono ? 1 : 2)) { n++; if (buono) { if (O.porte[k].vicolo) O.porte[k].co = -1; O.porte[k].buono = 1; } } } if (n) { suono.fx('porta'); dici('Si sente sbattere una porta.', 3000); } }
  function usa(k, che, j) { const c = tasche(k); if (che === 'chiave' && c.chiave > 0 && O.porte?.[k]) { delete O.porte[k]; c.chiave--; suono.fx('porta'); } else if (che === 'cate' && c.cate > 0 && j !== k && chiudiPorta(j, 2)) { c.cate--; suono.fx('porta'); dici('Si sente sbattere una porta.', 3000); } registra(); }
  async function pagaBussa() { // il si' detto al telefono si paga qui
    const q = O.bussa, l = vivi().filter(i => i !== O.bussaDa); O.bussa = 0; let cosa = 'Spariscono 25 monete dalla cassa.'; if (q === 'gettone') { O.gettoni = Math.max(0, O.gettoni - 1); cosa = 'Un gettone non c’è più.'; } else if (q === 'ferita' && l.length) { const i = uno(O.R, l), P = eroe(i); P.hp = Math.max(1, P.hp - 15); cosa = `${esc(nome(P))} inciampa nel buio: 15 di vita in meno.`; } else O.oro = Math.max(0, O.oro - 25);
      facce(); suono.fx("bug"); await avviso(`${testa(ritratto('nemici', 'primario', 1.5), 'Qualcuno ha detto di sì', 'Al telefono.')}<p style="font-size:18px">${cosa}</p>`, 'Chi è stato?'); return !!O; }
  const sullaVia = () => !!O && O.divisi && O.fase === 'giro';
  async function vaiVia(k, c) { // un tassello scelto sulla mappa
    if (!sullaVia() || S.occupato || S.viaOra || k !== O.k || S.stato !== 'esplora') return; const v = VIA.stato(k), t = v.t[c];
    if (!t || !v.t[v.qui].porte.includes(c) || VIA.chiusa(k, c)) return; const O1 = O; S.viaOra = true; v.mosso = 1; chiudi();
    try {
      if (t.boss && !v.aperto) { const esito = await sigillo(k, v); if (O !== O1) return; if (esito == null) { v.mosso = 0; return; } if (!esito) return; }
      if (t.sig && !t.visto) { v.frammento = 1; dici('Un pezzo di sigillo. La porta del boss si aprirà.', 3000); }
      const boss1 = !!t.boss, s = boss1 ? boss(v.rep) : O.st[t.st], nuova = boss1 || VIA.entra(k, c); suono.fx('porta');
      if (!s) { if (nuova) { const n = 8 + Math.floor(Math.random() * 14); O.oro += n; dici(`Stanza vuota. In un cassetto: ${n} monete.`, 2400); } registra(); return; }
      const P = eroe(k), g = guardie().find(q => !q.fatta && q.st === s.i), cosa1 = O.m.cose.find(q => q.st === s.i && !q.via && !['decoro', 'barile', 'pg', 'trappola'].includes(q.t)), a = g || cosa1;
      P.pos = { x: s.cx, y: a && a.x === s.cx && a.y === s.cy ? s.cy + 1 : s.cy, d: 0 }; P.osp.st = s.i; s.vis = 2; guarda(O.m, P.pos.x, P.pos.y); attiva(k); piazza(); alto(); pannello(); mini();
      if (!nuova) { registra(); return; }
      if (O.bussa && !g) { if (O.bussa === 'imboscata') { O.bussa = 0; await avviso(`${testa(ritratto('nemici', 'primario', 1.5), 'Due colpi nel muro', 'Qualcuno li aspettava.')}<p style="font-size:18px">Entrano dalla parete.</p>`, 'Difendetevi'); if (O === O1) await imboscata(uno(O.R, GRUPPI_O[s.rep]), s); return; } await pagaBussa(); if (O !== O1) return; }
      if (g) await combatti(g, 'subito');
      else if (cosa1) await tocca(cosa1);
      else { await F.parla(s); if (O !== O1) return; if (el.foglio.hidden && S.stato === 'esplora' && !O.lotte.length) { const n = 8 + Math.floor(Math.random() * 14); O.oro += n; dici(`Frugate in giro: ${n} monete.`, 2400); } }
      if (O !== O1) return; if (!O.lotte.length) P.pos = { x: s.cx, y: s.cy, d: 0 }; if (O.premi.length && el.foglio.hidden && !O.lotte.length) await prossimoPremio(); else if (el.foglio.hidden && !O.lotte.length) await calma(); registra();
    } finally { S.viaOra = false; }
  }
  async function sigillo(k, v) { // la porta del boss: col pezzo si apre, senza serve un tiro altissimo. null: ci si ripensa
    if (v.frammento) { v.aperto = 1; suono.fx('porta'); dici('Il pezzo entra nel sigillo. La porta si apre.', 2600); await attendi(900); return true; }
    const q = CHIAVI[v.rep], e = await prova({ n: 'La porta sigillata', t: 'Un sigillo caldo, che pulsa. Senza il pezzo mancante si può solo forzarlo.', fig: 'o_cassetti', ic: 'chiavi', r: 3, q: q.q, v: 'Lo forzate lo stesso', duro: 20 - 10 * Math.min(2, v.prove || 0), chi: [k], lascia: 'Meglio cercare il pezzo', bene: [['su', 'La porta del boss si apre']], male: [['giu', '8 di vita in meno e il turno perso']] });
    if (!e) return null; if (e.es >= 3) { v.aperto = 1; return true; }
    const P = eroe(k); v.prove = (v.prove || 0) + 1; P.hp = Math.max(1, P.hp - 8); facce(); suono.fx('no'); dici('Il sigillo tiene e scotta. La prossima volta cede un po’ di più.', 3400); registra(); return false;
  }
  azioni.via = (k, x) => vaiVia(+k, x);
  const suPulsanti = () => !!O && O.divisi && O.fase === 'pulsanti';
  function bottoni() { // chi preme quale bottone
    const liberi = O.m.cose.filter(q => q.t === 'pulsante' && !q.acc), l = vivi().filter(k => eroe(k).osp.preme == null), presi = [];
    return liberi.map(c => { const rep = O.st[c.st].rep, k = l.find(i => !presi.includes(i) && O.st[eroe(i).osp.casa].rep === rep) ?? l.find(i => !presi.includes(i)) ?? vivi()[0]; presi.push(k); return { c, k }; });
  }
  azioni.vp = async k => { if (!suPulsanti() || S.occupato || S.viaOra) return; const b = bottoni().find(q => q.k === +k); if (!b) return; S.viaOra = true; chiudi(); try { attiva(b.k); const s = O.st[b.c.st]; S.P.pos = { x: s.cx, y: s.cy + 1, d: 0 }; S.P.osp.st = s.i; piazza(); alto(); pannello(); mini(); await pulsante(b.c, s); } finally { S.viaOra = false; } };
  function foglioBottoni() {
    const l = bottoni(); foglio(`<h2 class="centro">I tre bottoni</h2><p class="nota centro">Vanno premuti tutti, poi succede qualcosa.</p>${vivi().map(k => { const mio = l.some(q => q.k === k); return `<div${tav() ? ` data-per="${k}" hidden` : ''}>${mio ? `<button class="tasto forte" data-a="vp:${k}" style="display:block;width:100%;margin:0 0 10px">${esc(nome(eroe(k)))}: premi il bottone</button>` : `<p class="centro">${esc(nome(eroe(k)))}: aspetta gli altri.</p>`}</div>`; }).join('')}`);
  }
  function tieniVia() { // vero: in mano c'e' la mappa a nodi, non si cammina
    if (suPulsanti() && O.cons.divisi && !O.lotte.length) { if (S.viaOra || S.occupato || S.stato !== 'esplora' || !el.foglio.hidden) return true; if (O.premi.length) prossimoPremio(); else foglioBottoni(); return true; }
    if (!sullaVia()) return false; if (S.viaOra || S.occupato || S.stato !== 'esplora' || !el.foglio.hidden) return true; const v = VIA.stato(O.k);
    if (O.lotte.length) { if (lottaDi(O.k) || !(O.passi[O.k] > 0)) return true; if (finito(O.k)) { O.passi[O.k] = 0; S.occupato = true; avanti(); return true; } if (v.mosso) { v.mosso = 0; O.passi[O.k] = 0; S.occupato = true; avanti(); } else VIA.mappa(O.k); return true; }
    if (O.premi.length) { prossimoPremio(); return true; }
    if (!O.tur || !puoGiocare(O.tur.k) || O.k !== O.tur.k) return false; if (v.mosso) { v.mosso = 0; nuovoGiro(dopoDi(O.tur.k)); } else VIA.mappa(O.k); return true;
  }
  setInterval(() => { // da soli non c'e' il tavolo a far girare i turni: li fa girare questo, passando il telefono
    if (!O || T.TAV?.ruolo || !(sullaVia() || suPulsanti()) || tieniVia() || !sullaVia() || O.lotte.length || S.stato !== 'esplora' || S.occupato || S.viaOra || !el.foglio.hidden) return;
    if (!O.tur || !O.eroi[O.tur.k]) return nuovoGiro(puoGiocare(O.k) ? O.k : dopoDi(O.k)); if (!puoGiocare(O.tur.k)) { const k = dopoDi(O.tur.k); if (k !== O.tur.k) nuovoGiro(k); return; }
    attiva(O.tur.k); piazza(); alto(); pannello(); mini();
  }, 400);
  function filo(k, n, cosa) { // un minigioco finito in tempo, dal telefono di chi aspettava
    if (cosa?.startsWith('usa:')) { const [, che, j] = cosa.split(':'); if (O && O.eroi[k]) usa(k, che, +j); return; }
    if (!O?.giro || !O.eroi[k]) return; const libero = finito(k); if (!libero && (n !== O.giro.n || k === O.giro.k || O.giro.fatti[k])) return; const c = tasche(k); if ((c.tot || 0) >= 6) return; c.tot = (c.tot || 0) + 1; O.giro.fatti[k] = 1;
    if (cosa === 'orecchio') c.orecchio = Math.min(6, c.orecchio + 3); else if (cosa === 'chiave' || cosa === 'cate') c[cosa] = Math.min(2, (c[cosa] || 0) + 1); else { const j = +cosa.split(':')[1]; c.colpi = Math.min(3, c.colpi + 1); if (c.colpi >= 3 && O.salta == null && O.eroi[j] && j !== k && j !== O.saltato && !finito(j)) { O.salta = j; c.colpi = 0; } } registra();
  }
  function nuovoGiro(k) { if (O.salta === k) { O.salta = null; O.saltato = k; dici(`Sgambetto: ${nome(eroe(k))} salta il turno.`, 3200); return nuovoGiro(dopoDi(k)); } const prima = O.tur?.k; if (prima != null && O.porte?.[prima] && --O.porte[prima].turni <= 0) delete O.porte[prima]; if (O.divisi && O.fase === 'giro' && (O.turni = (O.turni || 0) + 1) % (vivi().length * 3) === 0) primario(); const P = eroe(k), n = passiDi(P); S.passi = null; O.tur = { k, n, max: n }; attiva(k); piazza(); alto(); pannello(); mini(); registra(); suono.fx('gira'); el.sopra.querySelector('.cartello')?.remove(); cartello(`Tocca a ${chiE1(k)}`, `${nome(P)}: ${n} passi`); SAB.turno(k); }
  function tieniTurno() { // chiamato dal tavolo, più volte al secondo: rimette in mano la partita a chi ha il turno, dopo uno scontro, un premio o una prova
    attesa();
    SAB.tieni();
    if (tieniVia()) return;
    if (!inGiro() || S.stato !== 'esplora' || S.occupato || S.mov || !el.foglio.hidden || O.premi.length) return; if (!O.tur || !O.eroi[O.tur.k]) return nuovoGiro(puoGiocare(O.k) ? O.k : dopoDi(O.k)); if (!puoGiocare(O.tur.k)) { const k = dopoDi(O.tur.k); return k === O.tur.k ? undefined : nuovoGiro(k); }
    if (O.k !== O.tur.k) { attiva(O.tur.k); piazza(); alto(); pannello(); mini(); }
  }
  azioni.finegiro = () => { if (!inGiro() || !O.tur || S.occupato || S.mov || S.stato !== 'esplora' || O.premi.length) return; nuovoGiro(dopoDi(O.tur.k)); };
  const senzaPassi = () => inGiro() && O.tur && !(O.tur.n > 0);

  // ================= CHI GUIDA E DOVE SONO GLI ALTRI =================
  function attiva(k) { O.k = k; S.P = eroe(k); const p = S.P.pos; if (!S.mov) S.cam = { x: p.x, y: p.y, a: p.d * PI2 }; vista.amica = null; vista.forma = S.P.forme || []; el.gioco.style.setProperty('--cc', col(S.P)); }
  function piazza() { for (const c of O.m.cose) if (c.t === 'pg') { const P = eroe(c.k), l = lottaDi(c.k); c.x = P.pos.x; c.y = P.pos.y; c.basso = P.hp <= 0; c.via = P.osp.fuori || c.k === O.k || stessa(P, S.P) || (l && l === corr()) ? 1 : 0; } }
  azioni.chi = k => { k = +k; if (S.mov) return; const P = eroe(k); if (aTurni() && k !== O.k) return dici(`Adesso tocca a ${chiE1(O.k)}. Per passare si preme «Fine turno».`, 2400, S.stato === 'scontro'); if (S.stato === 'scontro') { const l = corr(); if (S.occupato || !l) return; if (k === O.k) return azioni.zaino(); if (l.L.bs[k] && !l.fatti[k] && l.L.bs[k].fine !== 'perso') { suono.fx('gira'); mostra(l, k); hud(); return; } return dici(giu(P) ? `${nome(P)} è a terra.` : l.L.bs[k] ? `${nome(P)} ha già fatto il suo turno.` : `${nome(P)} non è qui.`, 1500, true); }
    if (S.occupato || S.stato !== 'esplora') return; if (k === O.k) return azioni.zaino(); if (P.osp.fuori) return dici(`${nome(P)} è dalla parte del Primario.`, 2200); if (giu(P)) return dici(`${nome(P)} è a terra. Raggiungilo per rialzarlo.`, 2200); if (O.lotte.length && (lottaDi(k) || !(O.passi[k] > 0))) return dici(`${nome(P)} ha già fatto.`); S.passi = null; attiva(k); piazza(); suono.fx('gira'); alto(); pannello(); mini(); registra(); };
  azioni.catena = () => {
    if (S.occupato || S.stato !== 'esplora') return; if (O.lotte.length) return dici('Adesso no: si sta combattendo.');
    if (O.divisi) return dici('Prima ognuno fa il suo reparto. Vi ritrovate dopo i tre boss.', 3200);
    if (O.insieme) { O.insieme = false; dici('Adesso ognuno va per conto suo. Tocca una faccia per cambiare.', 3000); }
    else { O.insieme = true; for (const k of vivi()) if (stessa(eroe(k), S.P)) eroe(k).osp.con = 1; /* chi era già qui */ const lontani = vivi().filter(k => !stessa(eroe(k), S.P)), no = []; for (const k of lontani) { const P = eroe(k); if (passiTra(P.pos, S.P.pos) < 99) { P.pos = { ...S.P.pos }; P.osp.st = S.P.osp.st; P.osp.con = 1; } else no.push(nome(P)); } dici(no.length ? `${elenco(no)} non trova la strada per arrivare qui.` : lontani.length ? 'Siete di nuovo insieme.' : 'Vi muovete insieme.', 2400); if (no.length === lontani.length && no.length) O.insieme = false; }
    suono.fx('clic'); piazza(); pannello(); mini(); registra();
  };

  // ================= QUELLO CHE SI VEDE =================
  const zona = () => { const c = S.cam, r = repDi(Math.round(c.x), Math.round(c.y)); return ambOsp(r); };
  let quadri = 0; const fotogramma = () => { if (S.stato === 'esplora' && S.mov && ++quadri % 2) mini(); };
  const musica = () => { const r = repDi(S.P.pos.x, S.P.pos.y); suono.musica(O.lotte.length ? null : r === 'atrio' && O.fase === 'direzione' ? 'attesa' : r); };
  function alto() {
    if (!O) return; const s = stz(S.P); $('#pianoN').textContent = s.n; $('#zonaN').textContent = s.rep === 'atrio' ? s.i === 1 ? '' : 'Atrio' : `${REP[s.rep].n}, ${O.st.filter(q => q.rep === s.rep && q.vis === 2).length} stanze su 20`; $('#oro').innerHTML = `${F.orologio()}<button class="gett" data-a="gettoni" aria-label="Gettoni: ${O.gettoni}">${pezzoDado(DADO.osso, 'mini')}${O.gettoni}</button>` + ico('oro', 24) + O.oro; const tc = $('#oro canvas.tel'); if (tc) disegnaSu(tc, 'mondo', 'telefono', 0);
  }
  azioni.sta = () => { const f = O.eroi.find(P => P.hp < P.hpMax && P.hp > 0); dici(`${nome(S.P)} sta bene così.${f ? ` Per far bere ${nome(f)}, tocca la sua faccia.` : ''}`, 2400); };
  azioni.gettoni = () => { if (S.occupato || S.stato !== 'esplora') return; avviso(`${testa(ico('dadi', 64), 'I gettoni', `Ne avete ${O.gettoni}.`)}<p style="font-size:18px">Se in una prova il dado viene male, uno di questi lo fa ritirare. Ne danno i pazienti che fate uscire, e se ne trovano in giro.</p>`, 'Chiaro'); };
  const nota1 = k => k && k.t !== 'finta' && (k.t !== 'segreta' || (tav() ? k.nota === 1 : k.nota) || k.ap), LATI = ['davanti', 'a destra', 'dietro', 'a sinistra'];
  const uscite = i => { const d = S.P.pos.d; return [0, 1, 3, 2].filter(q => nota1(O.co[O.st[i].es[(d + q) % 4]])).map(q => LATI[q]); }; // rispetto a dove guarda
  const comeSi = (b, da) => b.vis !== 2 && b.segnata ? b.tipo === 'capo' ? 'la porta del boss' : 'la stanza segnata' : VERSO[da] && b.rep === VERSO[da] ? LA[b.rep] : VERSO[b.i] ? `${b.n}, verso ${LA[VERSO[b.i]]}` : b.anti && da === 1 ? 'la Direzione' : b.vis === 2 || CENTRO.includes(b.i) ? b.n : 'mai visto';
  function davanti() { // dove si va da questa parte
    const { x, y, d } = S.P.pos, i = stA(x, y), k = O.co[i >= 0 ? O.st[i].es[d] : coA(x, y)], tr1 = k?.tr && !k.trf && nota1(k) && O.m.cose.find(c => c.t === 'trappola' && c.k === k.i && !c.via && !c.buia) && (k.x == null || O.m.c[k.y * O.m.w + k.x] === 0) && (k.tx - x) * DIR[d][0] + (k.ty - y) * DIR[d][1] > 0 ? TRAPPOLE[k.tr.q].n : ''; if (tr1) return `Davanti: ${tr1[0].toLowerCase() + tr1.slice(1)}`; if (i >= 0) { if (nota1(k)) return `Davanti: ${comeSi(O.st[k.a === i ? k.b : k.a], i)}`; const u = uscite(i); return u.length ? `Uscite: ${elenco(u)}` : ''; }
    if (!nota1(k)) return ''; const A1 = O.st[k.a], B = O.st[k.b], q = DIR[d], v = s => (s.cx - x) * q[0] + (s.cy - y) * q[1], b = v(A1) > 0 && v(A1) >= v(B) ? A1 : v(B) > 0 ? B : null; return b ? `Davanti: ${comeSi(b, b === A1 ? B.i : A1.i)}` : '';
  }
  function scopo() {
    const s = stz(S.P), di = O.eroi.find(P => P.osp.fuori); if (di) return `Riprendetevi ${nome(di)}: è dalla parte del Primario`; if (O.fase === 'pulsanti') { const l = REPARTI.map(r => boss(r)), q = l.filter(b => b.acc === 1).length; return `Un pulsante a testa. Tenuti premuti: ${q} su 3`; }
    if (O.fase === 'mini') return 'Battete quello che è uscito dai pulsanti'; if (O.fase === 'direzione') return 'La Direzione è aperta: a nord dell\'Atrio'; if (s.rep === 'atrio') return `Boss caduti: ${O.ordine.length} su 3. Scegliete voi l'ordine`;
    return O.capi[s.rep] ? 'Qui il boss è caduto' : O.chiavi[s.rep] ? boss(s.rep).segnata ? 'Avete la chiave. Il boss è segnato sulla mappa' : 'Avete la chiave: trovate la porta del boss' : O.st.some(q => q.rep === s.rep && q.tipo === 'chiave' && q.segnata) ? 'La chiave del boss è segnata sulla mappa' : 'Cercate la chiave del boss';
  }
  function svelti() { // dove si puo' andare con un tocco, senza aprire la mappa
    const qui = O.st[S.P.osp.st], b = (j, n, forte, k = '') => `<button class="tasto${forte ? ' forte' : ''}" data-a="vai:${j}"${k ? ` data-tasto="${k}" title="Dalla tastiera: ${k.toUpperCase()}"` : ''}>${n}</button>`, l = [];
    if (O.fase === 'pulsanti') { const p = ilMio(); if (p) l.push(b(p.i, `Vai al pulsante ${{ corsia: 'della Corsia', mensa: 'della Mensa', caldaie: 'delle Caldaie' }[p.rep]}`, 1, 'b')); }
    else if (O.fase === 'direzione') l.push(qui.i === 2 || qui.i === 3 ? b(3, 'Entrate dal Primario', 1, 'b') : b(2, 'Tutti alla Direzione', 1, 'b').replace('vai:', 'raduna:'));
    else if (O.fase === 'giro') {
      if (qui.rep === 'atrio') for (const r of REPARTI.filter(r => !O.capi[r])) l.push(b(O.st.find(s => s.rep === r && s.tipo === 'ingresso').i, REP[r].n, 1));
      else { const g = meta1(), n = vicinaNuova(); if (g) l.push(b(g.i, g.i === qui.i ? g.tipo === 'capo' ? 'Affrontate il boss' : 'Prendete la chiave' : g.tipo === 'capo' ? 'Verso il boss' : 'Verso la chiave', 1, 'b')); if (n != null && n !== g?.i) l.push(b(n, 'Stanza nuova', !g, 'n')); if (O.capi[qui.rep]) l.push(b(1, 'All\'Atrio', 0)); }
    }
    return l.length ? `<div class="righe corri${l.length > 2 ? ' tre' : ''}">${l.join('')}</div>` : '';
  }
  function pannello() {
    if (!O) return; const P = S.P, T1 = O.lotte.length > 0, G2 = inGiro() && O.tur?.k === O.k ? O.tur : null, poi = G2 ? dopoDi(O.k) : 0; el.gioco.classList.remove('lotta', 'loro'); el.mini.hidden = false;
    el.sotto.innerHTML = `<div class="vita"><p class="scopo">${T1 ? `Gli altri combattono. <b>${O.passi[O.k]}</b> ${O.passi[O.k] === 1 ? 'passo' : 'passi'} e poi tocca ai nemici` : esc(scopo())}<small class="dav">${esc(davanti())}</small></p>${feriti() ? `<button class="fiaschetta campo${campoNo() ? ' spento' : ''}" data-a="campo" aria-label="${campoNo() ? 'Riposo: qui non si può' : 'Accampatevi in questa stanza'}">${ico('t_fuoco', 32)}<span>Riposo</span></button>` : ''}${P.fiasca.n && P.hp >= P.hpMax ? tastoFiasca(P).replace('data-a="bevi" disabled', 'data-a="sta" style="opacity:.5"') : tastoFiasca(P)}</div>${G2 ? `<div class="passi1${G2.n ? '' : ' zero'}"><b>${G2.n}</b><span>${G2.n === 1 ? 'passo' : 'passi'} su ${G2.max}</span><i>${Array.from({ length: G2.max }, (_, i) => `<u${i < G2.n ? ' class="si"' : ''}></u>`).join('')}</i></div>` : ''}${T1 || G2 && !G2.n ? '' : svelti()}${T1 ? `<div class="righe corri"><button class="tasto forte" data-a="corri">Corri da loro</button><button class="tasto piano" data-a="fermo">Resto qui</button></div>` : ''}<div class="pad"><button class="tasto piano" data-a="gira:-1" aria-label="Girati a sinistra">${fr('sx')}</button><button class="tasto" data-a="passo:1" data-tieni="1" aria-label="Un passo avanti">${fr('su')}</button><button class="tasto piano" data-a="gira:1" aria-label="Girati a destra">${fr('dx')}</button><button class="tasto piano" data-a="mappa">Mappa</button><button class="tasto piano" data-a="passo:-1" aria-label="Un passo indietro">${fr('giu')}</button><button class="tasto piano" data-a="zaino">Zaino</button></div>${G2 ? `<div class="fine giro${G2.n ? '' : ' ora'}"><button class="tasto forte" data-a="finegiro">Fine turno<small>${poi === O.k ? 'e ricominci tu' : `poi tocca a ${esc(chiE1(poi))}`}</small></button></div>` : ''}`; facce();
  }
  function facce() {
    if (!O) return; const n = el.squadra, lot = S.stato === 'scontro', l = lot ? corr() : null; n.hidden = false;
    el.gioco.classList.toggle('in4', O.eroi.length > 3); if (n.children.length !== O.eroi.length + 1) n.innerHTML = ogni().map(k => `<button class="pg" data-a="chi:${k}"><img class="fac" alt=""><span class="in"><b></b><span class="barra"><i class="dopo"></i><i></i><span></span></span><small></small></span></button>`).join('') + '<button class="catena" data-a="catena"></button>';
    O.eroi.forEach((P, k) => {
      const c = n.children[k], v = lot && V[k] && l?.L.bs[k] ? V[k] : P, hp = Math.max(0, v.hp), q = hp / P.hpMax, b = l?.L.bs[k], d = !lot && !O.insieme && k !== O.k && !giu(P) ? passiTra(S.P.pos, P.pos) : 0, img = c.firstChild; if (img.dataset.c !== P.chi) { img.src = FAC[P.chi]; img.dataset.c = P.chi; }
      c.style.setProperty('--cc', col(P)); c.className = 'pg' + (k === O.k ? ' on' : '') + (hp <= 0 || P.osp.fuori ? ' giu' : '') + (l && b && l.fatti[k] ? ' fatto' : '') + (l && !b && hp > 0 ? ' assente' : ''); const [B, Q, G1] = c.children[1].children; { const n1 = aTurni() ? chiE1(k) : nome(P); B.textContent = n1; B.classList.toggle('lungo', n1.length > 8); } Q.classList.toggle('poca', q < 0.34); Q.children[0].style.width = Q.children[1].style.width = q * 100 + '%'; Q.children[2].textContent = `${hp}/${P.hpMax}`;
      if (img.dataset.hp && +img.dataset.hp > hp) { c.classList.add('botta'); setTimeout(() => c.classList.remove('botta'), 420); } img.dataset.hp = hp; const g = b && v.guardia; G1.innerHTML = P.osp.fuori ? 'di là' : hp <= 0 ? 'a terra' : lot ? !b ? lottaDi(k) ? 'altrove' : 'lontano' : `${g ? `<em>${gli('guardia', 1.3)}${g}</em>` : ''}${l.fatti[k] ? 'fatto' : k === O.k ? g ? 'a te' : 'tocca a te' : 'pronto'}` : lottaDi(k) ? 'combatte' : k === O.k ? 'guida' : O.insieme && stessa(P, S.P) ? 'con te' : d > 90 ? 'lontano' : d === 0 ? 'è qui' : `${d} ${d === 1 ? 'passo' : 'passi'}`; G1.innerHTML += pips(P); c.setAttribute('aria-label', `${nome(P)}, vita ${hp} su ${P.hpMax}`);
    });
    const k = n.lastChild; k.innerHTML = `<svg viewBox="0 0 22 16" aria-hidden="true"><path fill="currentColor" d="${O.insieme ? 'M3 4h7v2H5v4h5v2H3v-2H1V6h2zM12 4h7v2h2v4h-2v2h-7v-2h5V6h-5zM7 7h8v2H7z' : 'M2 4h6v2H4v4h4v2H2v-2H0V6h2zM14 4h6v2h2v4h-2v2h-6v-2h4V6h-4z'}"/></svg><small>${O.insieme ? 'insieme' : 'divisi'}</small>`; k.classList.toggle('legata', O.insieme); k.hidden = lot;
  }
  const pips = P => P.osp.paz ? `<span class="paz"${tav() ? ` data-per="${P.osp.k}" hidden` : ''} title="Pazzia ${P.osp.paz} su 5">${[1, 2, 3, 4, 5].map(i => `<i${P.osp.paz >= i ? ' class="si"' : ''}></i>`).join('')}</span>` : '';
  const altri = () => { const s = {}; return O.eroi.map((P, i) => ({ P, i })).filter(q => q.i !== O.k && !q.P.osp.fuori && !stessa(q.P, S.P)).map(q => { const k = q.P.pos.x + ',' + q.P.pos.y, n = s[k] = (s[k] || 0) + 1; return { x: q.P.pos.x, y: q.P.pos.y, i: q.i, col: col(q.P), giu: giu(q.P), off: n - 1 }; }); };
  const tav = () => !!T.TAV?.turni, matti = (n, l = ogni()) => l.filter(k => !eroe(k).osp.fuori && eroe(k).osp.paz >= n); // al tavolo, quello che fa vedere la pazzia lo vede solo chi ce l'ha (data-per)
  function velina(cv, id, o) { // sopra la mappa, solo per chi vede i muri respirare
    let v = document.getElementById(id); const l = tav() && O.co.some(k => k.t === 'finta' || k.nota === 2) ? matti(2) : []; if (!l.length) return v?.remove(); if (!v || v.parentElement !== cv.parentElement) { v?.remove(); v = document.createElement('canvas'); v.id = id; cv.after(v); } const p = l.join(' '); if (v.dataset.per !== p) { v.dataset.per = p; T.TAV.segreti(); } crepe(v, O, o);
  }
  const perCarta = () => ({ tav: tav(), repDi, att: { x: S.cam.x, y: S.cam.y, a: S.cam.a }, altri: altri(), facce: O.eroi.map(P => TEL[P.chi]), t: vista.t });
  function mini() { // sul computer la mappa riempie lo spazio sopra i comandi
    if (!O || S.stato !== 'esplora') return; { const q = el.sotto.querySelector('.dav'); if (q) q.textContent = davanti(); } const a = innerWidth >= 900 && innerHeight >= 560, W = a ? 366 : 112, H = a ? Math.max(130, Math.floor(el.squadra.getBoundingClientRect().top - el.scena.getBoundingClientRect().top - 66)) : 96, u = a ? 11 : 7; const d = { ...perCarta(), W, H, u, ox: W / 2 - (S.cam.x + 0.5) * u, oy: H / 2 - (S.cam.y + 0.5) * u, mini: 1 }; disegna(el.miniCv, O, d); velina(el.miniCv, 'miniS', d); }
  function leggenda() { // solo quello che si vede adesso
    const l = O.st.filter(s => O.m.visto[s.cy * O.m.w + s.cx]), c = f => l.some(f), V1 = [['campanello', 'paziente', 'Un paziente'], ['borsello', 'premio', 'Roba da prendere'], ['occhio', 'scelta', 'Una scelta'], ['anestesia', 'letto', 'Un letto'], ['caffe', 'snack', 'Distributore'], ['siero', 'farmacia', 'Farmacia'], ['diploma', 'archivio', 'Archivio'], ['chiavi', 'chiave', 'La chiave del boss'], ['dadi', 'mega', 'Una cosa rara']].filter(([, t]) => c(s => s.tipo === t && !s.fatto)).map(([i, , n]) => `<span>${ico(i, 24)}${n}</span>`);
    if (guardie().some(g => !g.fatta && O.st[g.st].tipo !== 'capo' && O.m.visto[g.y * O.m.w + g.x])) V1.unshift(`<span>${gli('colpo', 1.6)}Nemici</span>`); if (O.st.some(s => s.acc != null && s.acc < 2 && O.m.visto[s.cy * O.m.w + s.cx])) V1.unshift('<span><i class="tondo"></i>Un pulsante</span>'); if (O.st.some(s => s.vis === 1 && s.segnata)) V1.push('<span><i class="tratto"></i>Segnata: toccala, e vi avvicinate</span>'); return V1.length ? `<div class="legg">${V1.join('')}</div>` : '';
  }
  function mappa() {
    if (S.stato !== 'esplora' || S.occupato) return; const m = O.m; S.foglio = null; let a = 1e3, b = 1e3, c = 0, d = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.visto[y * m.w + x] && m.c[y * m.w + x] !== 1) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
    a -= 3; b -= 5; c += 3; d += 3; const W = Math.min(innerWidth, 620) - 28, H = Math.min(innerHeight - (innerWidth < 620 ? 372 : 330), 620), u = Math.min(11, W / (c - a + 1), H / (d - b + 1)), h = Math.max(220, Math.min(H, u * (d - b + 1))), o = { W, H: h, u, ox: (W - u * (c - a + 1)) / 2 - a * u, oy: (h - u * (d - b + 1)) / 2 - b * u };
    foglio(`<h2>La mappa</h2><div class="cartaD"><canvas id="mappaG" class="cartona" aria-label="Mappa dell'ospedale"></canvas></div><p class="nota" id="mappaT">Tocca un punto già visto per andarci. La freccia rossa sei tu, e punta dove guardi.</p>${mete()}${leggenda()}<div class="piede righe"><button class="tasto" data-a="diario">Diario</button><button class="tasto piano" data-a="chiudi">Chiudi</button></div>`); const cv = $('#mappaG'); disegna(cv, O, { ...perCarta(), ...o }); velina(cv, 'mappaS', o); const icone = setTimeout(() => cv.isConnected && disegna(cv, O, { ...perCarta(), ...o }), 120); void icone;
    cv.addEventListener('click', async e => { const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * W / r.width - o.ox) / u), y = Math.floor(((e.clientY - r.top) * h / r.height - o.oy) / u); const j = stA(x, y); if (j >= 0 && O.st[j].i !== S.P.osp.st && !strada(m, S.P.pos.x, S.P.pos.y, O.st[j].cx, O.st[j].cy) && (verso(j) || (O.st[j].vis === 1 && tappa(j) != null))) return vaiA(j); let v = null; for (let g = 0; g < 4 && !v?.length; g++) for (let j = -g; j <= g && !v?.length; j++) for (let i = -g; i <= g; i++) if (Math.max(Math.abs(i), Math.abs(j)) === g && (v = strada(m, S.P.pos.x, S.P.pos.y, x + i, y + j))?.length) break; if (!v?.length) { $('#mappaT').innerHTML = '<b>Lì non sapete ancora arrivarci.</b> Tocca un punto già visto.'; suono.fx('no'); return; } const p0 = `${S.P.pos.x},${S.P.pos.y}`; chiudi(); await viaggia(v); if (O && S.stato === 'esplora' && el.foglio.hidden && !S.occupato && p0 === `${S.P.pos.x},${S.P.pos.y}`) dici('Qualcosa vi ferma subito. Provate a piedi.', 2400); });
  }
  function verso(j) { // la strada fino a una stanza: la parte gia' vista, e quella che manca fino alla porta o alla soglia
    const m = O.m, p = S.P.pos, b = O.st[j], g = j === S.P.osp.st && (m.cose.find(c => c.st === j && c.ic === 'chiavi' && !c.via) || guardie().find(q => q.st === j && !q.fatta)), dritta = strada(m, p.x, p.y, g ? g.x : b.cx, g ? g.y : b.cy); if (dritta) return { v: dritta, r: [] }; let best = null;
    for (const e of b.es) { const k = O.co[e]; if (!nota1(k)) continue; const a = O.st[k.a === j ? k.b : k.a], q = k.a === j ? (k.d + 2) % 4 : k.d, [dx, dy] = D4[q], l = []; for (let n = 0; n < PASSO - (dx ? b.rx : b.ry) + 1; n++) l.push([a.cx + dx * n, a.cy + dy * n]); for (let n = l.length - 1; n >= 0; n--) { const v = l[n][0] === p.x && l[n][1] === p.y ? [] : strada(m, p.x, p.y, ...l[n]); if (!v) continue; if (!best || v.length < best.v.length) best = { v, r: l.slice(n + 1) }; break; } }
    return best;
  }
  function tappa(j) { // la prossima stanza mai vista, sulla via piu' corta per una segnata. Gia' tutta vista: la stanza stessa
    const r = O.st[j].rep, passa = k => nota1(k) && k.t !== 'sigillo' && (k.t !== 'capo' || k.ap || O.chiavi[r] || k.a === j || k.b === j), l = traStanze(O.st, O.co, S.P.osp.st, j, passa); return l ? l.find(i => O.st[i].vis !== 2) ?? j : null;
  }
  const vicinaNuova = () => { const r = O.st[S.P.osp.st].rep; if (r === 'atrio') return null; let m = null; const passa = k => nota1(k) && (k.t !== 'capo' || k.ap) && k.t !== 'sigillo', d = distanze(O.st, O.co, S.P.osp.st, passa); for (const s of O.st) if (s.rep === r && s.vis !== 2 && d[s.i] > 0 && (!m || d[s.i] < d[m.i])) m = s; return m ? tappa(m.i) : null; };
  const meta1 = () => { const r = O.st[S.P.osp.st].rep; if (r === 'atrio' || O.capi[r]) return null; const s = O.chiavi[r] ? boss(r) : O.st.find(q => q.rep === r && q.tipo === 'chiave'); return s.segnata || s.i === S.P.osp.st ? s : null; }; // la chiave, poi il boss
  async function tintinnio(s) { // dopo un po' di stanze a vuoto si sente dov'e' la chiave
    const r = s.rep; if (r === 'atrio' || O.chiavi[r] || O.lotte.length || O.fase !== 'giro' || O.st.filter(q => q.rep === r && q.vis === 2).length < 6) return; const q = O.st.find(z => z.rep === r && z.tipo === 'chiave'); if (q.segnata || q.vis === 2) return; q.vis ||= 1; q.segnata = 1; suono.fx('oro'); mini();
    await avviso(`${testa(ico('chiavi', 64), 'Un tintinnio di chiavi', 'Lontano, ma adesso sapete da che parte.')}<p style="font-size:18px">La stanza della chiave è segnata sulla mappa. Toccala, e vi ci avvicinate una stanza alla volta.</p>`, 'Andiamo');
  }
  async function vaiA(j) {
    if (S.occupato || S.stato !== 'esplora') return; if (!verso(j)) j = tappa(j) ?? j; const q = verso(j); if (!q) return dici('Da qui non sapete ancora come arrivarci.', 2200); const O1 = O, f = q.v[q.v.length - 1] || [S.P.pos.x, S.P.pos.y]; chiudi(); if (q.v.length) await viaggia(q.v); const libero = () => O === O1 && S.stato === 'esplora' && el.foglio.hidden && !S.occupato && !O.lotte.length, p = S.P?.pos; if (!libero()) return;
    if (Math.abs(p.x - f[0]) + Math.abs(p.y - f[1]) === 1 && O.m.cose.some(c => c.t === 'pulsante' && !c.via && c.x === f[0] && c.y === f[1])) return cammina([f]); if (p.x === f[0] && p.y === f[1] && q.r.length) await cammina(q.r); if (O === O1 && O.st[j].finale && S.P?.osp.st === j && libero()) { const z = verso(j); if (z?.v.length) await cammina(z.v); } // dal Primario si va fino in fondo
  }
  const premute = () => new Set(O.eroi.filter(P => P.osp.preme != null).map(P => P.osp.preme));
  function mete() { // le stanze dove si torna sempre: un tocco e ci si va
    const qui = O.st[S.P.osp.st], t = (j, n, d, no) => `<button class="tasto" data-a="vai:${j}" ${no ? 'disabled' : ''}>${n}<small>${d}</small></button>`, l = [];
    if (O.fase === 'pulsanti') for (const r of REPARTI) { const b = boss(r); l.push(t(b.i, REP[r].n, b.acc ? 'premuto' : 'il pulsante', b.acc)); } else for (const r of REPARTI) { const j = O.st.find(s => s.rep === r && s.tipo === 'ingresso'), n = O.st.filter(s => s.rep === r && s.vis === 2).length; l.push(t(j.i, REP[r].n, O.capi[r] ? 'boss caduto' : n ? `${n} su 20` : r === 'caldaie' ? 'mai viste' : 'mai vista', qui === j)); }
    l.push(O.fase === 'direzione' ? t(qui.i === 2 || qui.i === 3 ? 3 : 2, 'Direzione', qui.i === 2 || qui.i === 3 ? 'entrate' : 'il Primario') : t(1, 'Atrio', 'al centro', qui.i === 1)); const g = O.fase === 'giro' && !O.lotte.length ? meta1() : null, n = O.fase === 'giro' && !O.lotte.length ? vicinaNuova() : null;
    return `<div class="mete">${l.join('')}</div>${g || n != null ? `<div class="righe">${g ? `<button class="tasto forte" data-a="vai:${g.i}">${g.i === S.P.osp.st ? g.tipo === 'capo' ? 'Affrontate il boss' : 'Prendete la chiave' : g.tipo === 'capo' ? 'Verso il boss' : 'Verso la chiave'}</button>` : ''}${n != null ? `<button class="tasto" data-a="vai:${n}">Una stanza nuova</button>` : ''}</div>` : ''}`;
  }
  azioni.vai = j => vaiA(+j);
  azioni.raduna = async j => { if (S.occupato || S.stato !== 'esplora') return; if (!O.insieme) azioni.catena(); await vaiA(+j); };
  const via1 = () => { const l = guardie().filter(q => !q.fatta && q.tipo === 'normale' && !q.mini && O.st[q.st].vis !== 2); if (l.length) { const q = uno(O.R, l); q.fatta = true; O.st[q.st].fatto = 1; } };
  const segnaBoss = r => { const b = boss(r); if (!O.capi[r]) { b.vis ||= 1; b.segnata = 1; } };
  const ilMio = () => { if (!O || O.fase !== 'pulsanti' || !O.cons.divisi || S.P.osp.preme != null) return null; const pr = premute(), l = REPARTI.map(r => boss(r)).filter(b => !pr.has(b.i) && !O.eroi.some((P, k) => k !== O.k && !giu(P) && P.osp.st === b.i)); return l.map(b => [b, verso(b.i)]).filter(q => q[1]).sort((a, b) => a[1].v.length - b[1].v.length)[0]?.[0] || null; }; // il pulsante libero piu' vicino
  azioni.diario = () => foglio(`${E.diario()}<div class="piede righe"><button class="tasto piano" data-a="mappa">Mappa</button><button class="tasto" data-a="chiudi">Chiudi</button></div>`);
  const succede = () => !O.lotte.length && ['giro', 'direzione'].includes(O.fase) && O.insieme && con().length > 1 && (O.quiete = (O.quiete ?? 5) - 1) < 0 && caso(O.R) < 0.34;
  function inAtrio() { const s = O.st[1]; for (const k of con()) { eroe(k).pos = { x: s.cx, y: s.cy, d: 0 }; eroe(k).osp.st = 1; } S.cam = { x: s.cx, y: s.cy, a: 0 }; S.inCo = -1; vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 700 }; piazza(); alto(); pannello(); mini(); registra(); }
  async function viaggia(v) { // vicino si cammina; lontano, per stanze gia' viste, si taglia corto
    const m = O.m, fine = v[v.length - 1], guai = v.some(([x, y]) => { if (tav() && chiusa(O.k, coA(x, y))) return true; const k = O.co[coA(x, y)]; return k?.tr && !k.trf && x === k.tx && y === k.ty; }), occupata = guardiaA(m, ...fine) || m.cose.some(c => !c.via && c.x === fine[0] && c.y === fine[1] && !['decoro', 'barile', 'pg'].includes(c.t));
    if (senzaPassi()) return void dici('Passi finiti. Premi «Fine turno».', 2200); if (v.length < (inGiro() ? 8 : 16) || guai || O.lotte.length) return cammina(v); if (S.occupato) return; /* a turni, una strada già fatta costa tre passi in tutto */ if (succede() && await E.incontro()) return O && inAtrio(); if (!O || O.lotte.length || S.stato !== 'esplora' || !el.foglio.hidden) return; const n = occupata ? v.length - 1 : v.length, p = v[n - 1], q = v[n - 2] || [S.P.pos.x, S.P.pos.y], d = DIR.findIndex(z => z[0] === p[0] - q[0] && z[1] === p[1] - q[1]);
    S.occupato = true; vista.velo = { c: [8, 6, 13], f: 1, t: -260, d: 1 }; suono.fx('passo'); await attendi(200); suono.fx('passo'); await attendi(160); const chi = con(); for (const k of chi) eroe(k).pos = { x: p[0], y: p[1], d: d < 0 ? 0 : d }; S.cam = { x: p[0], y: p[1], a: S.P.pos.d * PI2 }; vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 420 }; if (inGiro() && O.tur) O.tur.n = Math.max(1, O.tur.n - 2); await passato(p[0], p[1]);
  }

  // ================= SI CAMMINA =================
  function puo(x, y, v, c) { // prima di ogni passo: porte, e passi contati se gli altri combattono o se si gioca a turni
    if (tav() && !O.lotte.length && chiusa(O.k, coA(x, y)) && coA(S.P.pos.x, S.P.pos.y) !== coA(x, y)) { dici('Di qui non passi: per te questa porta è chiusa.', 2200, true); return false; }
    if (c === 2 && tav() && S.P.osp.paz < 2 && O.finte?.some(q => q[0] === x && q[1] === y)) c = 1; // per chi non e' matto quello e' un muro, e basta: non ci sbatte la testa
    if (senzaPassi() && !guardiaA(O.m, x, y) && !O.m.cose.some(k => !k.via && k.x === x && k.y === y && !['decoro', 'barile', 'pg'].includes(k.t))) { dici('Passi finiti. Premi «Fine turno».', 2200); return false; }
    if (O.lotte.length && !(O.passi[O.k] > 0)) { dici('Passi finiti.'); return false; } if (c === 1 && x === O.portone[0] && y === O.portone[1]) { setTimeout(() => E.portone(), 0); return false; } if (c === 1) { const i = stA(S.P.pos.x, S.P.pos.y), s = O.st[i], d = (S.P.pos.d + (v > 0 ? 0 : 2)) % 4; if (s && nota1(O.co[s.es[d]])) { setTimeout(() => accosta(s, d), 0); return false; } const u = s ? uscite(i) : []; dici(u.length ? `Di qui non si passa. Uscite: ${elenco(u)}.` : 'Di qui non si passa.', u.length ? 1800 : 900, true); }
    if (c === 2) { const i = (O.finte || []).findIndex(q => q[0] === x && q[1] === y); if (i >= 0) { O.finte.splice(i, 1); O.m.c[y * O.m.w + x] = 1; O.co = O.co.filter(k => !(k.t === 'finta' && k.x === x && k.y === y)); suono.fx('muro'); scossa(260); vibra(80); ferisci(O.k, 3); dici('Era un muro. Un muro vero.', 2600); mini(); registra(); return false; } } if (c !== 3) return true; const k = O.co.find(q => q.x === x && q.y === y); setTimeout(() => porta(k, v), 0); return false;
  }
  async function accosta(s, d) { // l'uscita e' in mezzo alla parete: chi preme avanti di lato ci scivola davanti
    if (S.occupato || S.stato !== 'esplora') return; const p = S.P.pos, x = D4[d][0] ? p.x : p.x + Math.sign(s.cx - p.x), y = D4[d][0] ? p.y + Math.sign(s.cy - p.y) : p.y; if (x === p.x && y === p.y) return; const k = O.m.cose.find(q => !q.via && q.x === x && q.y === y && !['decoro', 'barile', 'pg'].includes(q.t));
    if (k || guardiaA(O.m, x, y) || O.m.c[y * O.m.w + x] !== 0) return dici('L\'uscita è in mezzo a questa parete.', 1800, true); S.occupato = true; suono.fx('passo'); p.x = x; p.y = y; O.m.passi++; await muovi({ x, y }, 185, { passo: 1 }); guarda(O.m, x, y); await passato(x, y);
  }
  async function porta(k, v) {
    if (!k || S.occupato) return; S.passi = null; const r = O.st[k.a].rep === 'atrio' ? O.st[k.b].rep : O.st[k.a].rep;
    if (k.t === 'sigillo' && O.fase !== 'direzione') { suono.fx('no'); return void dici('La Direzione. Tre lucchetti accesi: li spengono i tre pulsanti dei boss.', 3600); }
    if (k.t === 'capo' && !O.chiavi[r] && O.male?.chiave) { const q = await chiedi(`<div class="spazio"></div>${testa(ico('m_chiave', 64), 'La chiave che apre tutto', 'Entra anche in questa serratura. Fa un rumore di cornetta.')}<div class="righe"><button class="tasto piano" data-a="ris:no">Non qui</button><button class="tasto forte" data-a="ris:si">Girate<small>Poi squilla il telefono</small></button></div><div class="spazio"></div>`); if (q !== 'si') return; O.chiavi[r] = 1; segnaBoss(r); O.orol = Math.max(O.orol, F.quanto()); }
    if (k.t === 'capo' && !O.chiavi[r]) { suono.fx('no'); return void dici(`Chiusa. La chiave è da qualche parte in ${REP[r].n}.`, 3000); }
    if (k.t === 'capo' && !k.ap) { const id = REP[r].capo, D = NEMICI[id]; (S.M.visti.regole ||= {})[id] = 1; const q = await chiedi(`<div class="spazio"></div><div class="testa">${ritratto('nemici', id, 1.6)}<div><h2>${esc(D.n)}</h2><p>${esc(D.d)}</p></div></div><p style="font-size:18px">${colora(D.regola)}</p>${E.perche(id)}<div class="righe"><button class="tasto piano" data-a="ris:no">Non ancora</button><button class="tasto forte" data-a="ris:si">Entrate</button></div><div class="spazio"></div>`); if (q !== 'si') return; }
    if (k.t === 'chiusa' && (ha('firmato') || ha('morta_drago'))) dici(ha('firmato') ? 'Siete del personale: si apre.' : 'Senza corrente non chiude più niente.'); else if (k.t === 'chiusa') { if (!(await serratura(k))) { registra(); return; } }
    conta(null, 'porta'); suono.fx('porta'); vibra(20); apriCella(k); guarda(O.m, S.P.pos.x, S.P.pos.y); mini(); registra(); await attendi(120); passo(v);
  }
  const quale = k => { if (PORTE[k.pt]) return PORTE[k.pt]; const r = O.st[k.a].rep, u = O.portev ||= [], l = PORTE.map((_, i) => i).filter(i => !PORTE[i].rep || PORTE[i].rep === r), n = l.filter(i => !u.includes(i)); k.pt = uno(O.R, n.length ? n : l.filter(i => i !== u[u.length - 1])); u.push(k.pt); return PORTE[k.pt]; }; // che porta e': si decide quando la si tocca, cosi' vale anche nelle partite gia' cominciate
  async function serratura(k) {
    const p = quale(k), pr = k.prove ||= {}, liberi = con().filter(i => pr[i] == null || O.viste - pr[i] >= 2), d = p.d === 'tel' && F.muto() || p.d === 'mon' && O.oro < 6 ? 'vita' : p.d;
    if (!liberi.length) { const q = await chiedi(`<div class="spazio"></div>${testa(ico(p.ic, 64), p.n, 'Ci avete provato tutti. Potete buttarla giù insieme: si apre di sicuro, ma fa male.')}<div class="righe"><button class="tasto piano" data-a="ris:no">Lasciate stare</button><button class="tasto forte" data-a="ris:si">Tutti insieme: −6 vita a testa</button></div><div class="spazio"></div>`); if (q !== 'si') return false; for (const i of con()) ferisci(i, 6); suono.fx('muro'); scossa(260); O.appena = 'porta'; return true; }
    const r = await prova({ n: p.n, t: p.t, ic: p.ic, r: O.ordine.length > 1 ? 1 : 0, q: p.q, q2: p.q2, v: p.v, v2: p.v2, m: p.m, chi: liberi, lascia: 'Un\'altra volta', bene: [['su', 'Si apre'], ['su', 'Con 20: un gettone']], male: [['giu', 'Resta chiusa: chi ha provato riprova dopo due stanze'], ['giu', d === 'vita' ? 'Con 1: −8 vita' : d === 'mon' ? `Con 1: −${Math.min(O.oro, 12)} monete` : 'Con 1: il telefono è più vicino']], fatto(es, i) { if (es === 1) { if (d === 'vita') ferisci(i, 8); else if (d === 'mon') O.oro -= Math.min(O.oro, 12); else F.scatta(2); return p.uno; } if (es === 2) return p.no; if (es === 4) { O.gettoni++; return p.venti; } return p.si; } });
    if (!r) return false; if (r.es < 3) { pr[r.k] = O.viste; return false; } return true;
  }
  const ferisci = (k, n) => { const P = eroe(k); n = Math.min(n, P.hp - 1); if (n > 0) { P.hp -= n; colpoFaccia(k, '-' + n, '#ff6a55'); suono.fx('ahi', n); } facce(); return Math.max(0, n); };
  const cura = (k, n) => { const P = eroe(k); n = Math.min(n, P.hpMax - P.hp); if (n > 0) { P.hp += n; colpoFaccia(k, '+' + n, '#a7cf55'); } facce(); return Math.max(0, n); };
  function colpoFaccia(k, t, c) { const n = el.squadra.children[k]; if (!n) return; const d = document.createElement('span'); d.className = 'num'; d.style.cssText = `left:50%;top:6px;color:${c};font-size:26px`; d.textContent = t; n.append(d); setTimeout(() => d.remove(), 900); if (t[0] === '-') { n.classList.remove('botta'); void n.offsetWidth; n.classList.add('botta'); setTimeout(() => n.classList.remove('botta'), 420); } }

  async function passato(x, y) { // si e' appena fatto un passo
    const P = S.P, m = O.m, s = stA(x, y), kc = O.co[coA(x, y)], q = DIR[P.pos.d]; S.occupato = true; for (const k of O.insieme ? vivi() : []) if (k !== O.k && eroe(k).osp.con && !lottaDi(k)) eroe(k).pos = { ...P.pos };
    for (const k of vivi()) eroe(k).osp.con = O.insieme && !lottaDi(k) && stessa(eroe(k), P) ? 1 : 0;
    if (O.lotte.length) O.passi[O.k]--; else if (inGiro() && O.tur) O.tur.n = Math.max(0, O.tur.n - 1); if (s >= 0) for (const k of con()) eroe(k).osp.st = s; piazza(); mini();
    const fine = v => { S.occupato = false; if (!v) S.passi = null; alto(); pannello(); mini(); registra(); return v; };
    for (const k of ogni()) if (k !== O.k && eroe(k).hp <= 0 && !eroe(k).osp.fuori && stessa(eroe(k), P) && !lottaDi(k)) { rialza(k); await attendi(300); }
    let nuovaS = null; if (s >= 0 && O.st[s].vis !== 2) { nuovaS = O.st[s]; await scoperta(nuovaS); alto(); mini(); await tintinnio(nuovaS); if (!O) return false; if (!O.lotte.length) await F.verdetto(nuovaS); if (!O || S.stato !== 'esplora') return false; if (O.premi[0]?.mis != null && !O.lotte.length) { fine(false); await prossimoPremio(); return false; } }
    
    { const ci = coA(x, y), dentro = ci >= 0 && ci !== S.inCo; S.inCo = ci; if (dentro && kc) { kc.n = (kc.n || 0) + 1; if (kc.n > 1 && succede()) { if (await E.incontro()) { if (O) inAtrio(); return false; } if (!O || S.stato !== 'esplora') return false; await prossimoPremio(); return false; } } }
    if (scuro()) trappole(); const tv = !O.lotte.length && O.co.find(k => k.tr && !k.trf && !k.vista && Math.abs(k.tx - x) + Math.abs(k.ty - y) <= 2 && (k === kc || (s >= 0 && O.st[s].es.includes(k.i)))); // chi ha l'occhio la riconosce, e nella prova ha due dadi
    if (tv) { tv.vista = -1; const v = scuro() ? null : ha('luce') ? con()[0] : con().find(k => caso(P.Rb) * 100 < percento(tv.tr.r, eroe(k).osp.car.sag) * 0.7); if (v != null) { tv.vista = 1; dici(`${nome(eroe(v))} l'ha riconosciuta: ${TRAPPOLE[tv.tr.q].n}. Nella prova avrete due dadi.`, 3000); if (tv === kc) return fine(false); } }
    if (!O.lotte.length) { // passare accanto ai nemici senza farsi sentire
      const g = guardie().find(g => !g.fatta && Math.abs(g.x - x) <= 1 && Math.abs(g.y - y) <= 1); if (g) { const px = x - q[0], py = y - q[1], era = Math.abs(g.x - px) <= 1 && Math.abs(g.y - py) <= 1; if (g.tipo === 'boss') { S.occupato = false; combatti(g); return false; } if (era && g.zitti !== O.viste && !g.matto && !(ha('camici') && O.st[g.st].rep === 'corsia')) { S.occupato = false; if (!(await diSoppiatto(g))) return false; S.occupato = true; } }
    } else { const l = vicina(); if (l) { S.occupato = true; mini(); await entraInLotta(l, O.k); return false; } if (!(O.passi[O.k] > 0)) { fine(false); S.occupato = true; await attendi(350); await avanti(); return false; } }
    if (nuovaS && !O.lotte.length && O.bussa && O.bussa !== 'imboscata' && nuovaS.rep !== 'atrio' && !(await pagaBussa())) return false;
    if (nuovaS && !O.lotte.length && O.bussa === 'imboscata' && nuovaS.rep !== 'atrio' && !guardie().some(q => !q.fatta && q.st === nuovaS.i)) { O.bussa = 0; fine(false); suono.fx('bug'); vibra([120, 90, 120]); await avviso(`${testa(ritratto('nemici', 'primario', 1.5), 'Due colpi nel muro', 'Qualcuno li aspettava.')}<p style="font-size:18px">Entrano dalla parete.</p>`, 'Difendetevi'); S.occupato = false; if (O) imboscata(uno(O.R, GRUPPI_O[nuovaS.rep] || GRUPPI_O.corsia), nuovaS); return false; }
    if (nuovaS && !O.lotte.length) { const g = guardie().some(q => !q.fatta && q.st === nuovaS.i); if (!g) { await F.parla(nuovaS); if (O.orol >= F.quanto()) { fine(false); await calma(); return false; } if (!el.foglio.hidden || S.stato !== 'esplora') return false; } }
    return fine(true);
  }
  // quando non succede altro: se l'orologio e' pieno, squilla
  async function calma() { if (!O || S.stato !== 'esplora' || O.lotte.length || !el.foglio.hidden || S.occupato || F.muto() || O.orol < F.quanto()) return; if (ha('finestra') && repDi(S.P.pos.x, S.P.pos.y) === 'corsia') return; await F.telefono(); }
  const illumina = s => { for (const e of s.es) if (e >= 0 && O.co[e].t !== 'segreta') { const o = O.st[O.co[e].a === s.i ? O.co[e].b : O.co[e].a]; o.vis ||= 1; o.luce = 1; } mini(); };
  async function scoperta(s) { // una stanza mai vista
    s.vis = 2; O.viste++; if (s.rep !== 'atrio' && !(O.primi ||= []).includes(s.rep)) O.primi.push(s.rep); conta(null, 'stanze'); conta(O.k, 'prima'); if (O.male?.torcia) illumina(s); F.scatta(1); if (O.viste === 4 && !O.cons.tel) { O.cons.tel = 1; setTimeout(() => dici('Il telefono in alto si riempie a ogni stanza nuova. Toccalo, prima che squilli.', 5200), 2600); } if (s.tipo === 'ingresso') cartello(REP[s.rep].n, { corsia: 'I letti sono rifatti. Qualcuno ci dorme ancora.', mensa: 'Il menù è fermo a un giovedì.', caldaie: 'Sotto si suda. Anche i muri.' }[s.rep]);
    else if (s.tipo === 'vuota' && !s.anti) dici(uno(O.R, VUOTE), 3400); for (const k of s.es) if (k >= 0) { const o = O.st[O.co[k].a === s.i ? O.co[k].b : O.co[k].a]; if (!o.vis && O.co[k].t !== 'segreta') o.vis = 0; } musica();
  }
  const rialza = (k, n) => { const P = eroe(k); P.hp = Math.max(1, n || (P.osp.feri ? 1 : Math.ceil(P.hpMax / 3))); P.osp.feri = 0; suono.fx('rialzati'); dici(`${nome(P)} si rialza.`, 1800); facce(); };

  // ================= MISSIONI: ognuno e' sceso per un motivo suo =================
  function conta(k, tipo, n = 1, fino) { // k null: vale per tutta la squadra
    if (n <= 0) return; for (const i of k == null ? ogni() : [+k]) { const m = O?.mis?.[i], M = m && MISSIONI[m.id]; if (!M || m.ok || M.k !== tipo) continue; m.n = Math.min(quota(m), fino ? Math.max(m.n, n) : m.n + n); if (m.n >= quota(m)) { m.ok = 1; O.premi.unshift({ mis: i }); } } }
  const segreta = () => !!O?.sab && tav(); // col sabotatore le missioni le vede solo chi le ha
  const rigaMis = k => { const m = O?.mis?.[k], M = m && MISSIONI[m.id]; return M ? `<div><p class="mis ${m.ok ? 'fatta' : ''}"${segreta() ? ` data-per="${k}" hidden` : ''}>${gli(m.ok ? 'spunta' : 'mira', 1.6)}<span><b>${esc(M.n)}</b> ${esc(compito(m))}: ${m.ok ? 'fatto' : `${m.n} su ${quota(m)}`}.</span></p></div>` : ''; };
  const motivi = () => avviso(`<p class="ora centro">Una missione a testa</p><h2 class="centro">Perché scendono</h2><div class="motivi">${O.eroi.map((P, k) => { const M = MISSIONI[O.mis[k].id]; return `<div style="--cc:${col(P)}">${fac(P)}<div><b>${esc(M.n)}</b><p>${esc(nome(P))}: ${esc(M.t[0].toLowerCase() + M.t.slice(1))}.</p></div></div>`; }).join('')}</div><p class="nota centro">Chi la compie diventa più forte. Le ritrovate nello zaino.</p>`, 'Entrate');
  async function compiuta(k) {
    const P = eroe(k), M = MISSIONI[O.mis[k].id], s = CHI[P.chi].sua; P.osp.car[s] += 8; O.gettoni++; cura(k, 15); suono.fx('trasforma'); vibra(80); alto(); facce(); registra();
    const foglio1 = `<div class="missione1" style="--cc:${col(P)}">${fac(P, 'enorme')}<p class="ora">Missione compiuta</p><h2>${esc(M.n)}</h2><p class="battuta">${esc(M.f)}</p></div><div class="cambia"><p class="su">${gli('spunta', 1.8)}<span>${STAT[s]} +8, adesso ${P.osp.car[s]}.</span></p><p class="su">${gli('spunta', 1.8)}<span>Un gettone e un po' di vita.</span></p></div>`;
    if (!segreta()) return avviso(foglio1, 'Bene');
    await chiedi(`<div class="spazio"></div><div data-per="${k}" hidden>${foglio1}<button class="tasto forte" data-a="ris:ok">Bene</button></div><div data-tranne="${k}" hidden><p class="centro" style="font-size:18px">${esc(chiE1(k))} sorride da solo. Fatti suoi.</p></div>${diUno(k)}<div class="spazio"></div>`);
  }

  // ================= DADI E PROVE =================
  const d20 = R => 1 + Math.floor(caso(R || O.R) * 20);
  const pezzoDado = (riga, cls = '') => `<span class="d20 ${cls}" style="--y:${riga}"></span>`;
  const dai = q => { // attrezzi nuovi, mai due uguali: quanti, oppure quale
    const l = typeof q === 'string' ? [q] : Array.from({ length: q }).reduce(a => { const v = Object.keys(ATTREZZI).filter(x => !O.attr.includes(x) && !a.includes(x)); return v.length ? [...a, uno(O.R, v)] : a; }, []); O.attr.push(...l); conta(null, 'borsa', O.attr.length, 1); return l.map(a => `${ATTREZZI[a].n} (${STAT[ATTREZZI[a].s]} +20)`); };
  const dalPosto = s => O.diario.reduce((n, f) => n + (FATTI[f]?.pr?.[s] || 0), 0); // quello che le scelte aggiungono alle prove
  const soglia = p => p >= 100 ? 1 : Math.max(2, Math.min(20, 23 - Math.round(p / 5))); // quanto bisogna fare almeno (due punti piu duro: passare era troppo facile)
  function vieDi(k, o, usa) { // con che cosa ci puo' provare questo personaggio; usa: l'attrezzo in mano
    const P = eroe(k), c = P.osp.car, sua = CHI[P.chi].sua, l = [], r = o.r || 0; const metti = (s, val, t, tipo, x = {}) => { const at = usa && ATTREZZI[usa].s === s; const n = v => soglia(percento(Math.min(3, r + (x.piu || 0)), v - (o.duro || 0) + dalPosto(s))); l.push({ s, val, n: n(val + (at ? 20 : 0)), t, tipo, ...x, ...(at ? { att: usa, n0: n(val) } : {}) }); };
    if (o.vie) { for (const v of o.vie(k)) if (v.solo) { if (v.solo === P.chi) l.push({ ...v, s: sua, n: 1, tipo: 'talento', tal: 1, no: P.osp.tal === O.ordine.length ? 'Talento già usato: torna col prossimo boss' : '' }); } else if (v.libera) l.push({ ...v, tipo: 'libera', n: 0 }); else metti(v.s, c[v.s], v.t, v.s === sua ? 'modo' : v.s === 'fort' ? 'caso' : 'sua', v); return l; }
    metti(o.q, c[o.q], o.v, 'sua'); if (o.q2 && o.q2 !== o.q) metti(o.q2, c[o.q2], o.v2, 'sua'); if (sua !== o.q && sua !== o.q2 && o.m?.[P.chi]) metti(sua, c[sua] * 0.6, o.m[P.chi], 'modo'); if (o.q !== 'fort') metti('fort', c.fort, CASO[(P.osp.k + r) % CASO.length], 'caso');
    if ((o.q === sua || o.q2 === sua) && P.osp.tal !== O.ordine.length) l.push({ s: sua, n: 1, t: TALENTI[P.chi], tipo: 'talento', tal: 1 }); for (const v of o.libere || []) l.push({ ...v, libera: 1, tipo: 'libera', n: 0 }); return l;
  }
  const idea = (o, k) => { const l = o.vie ? o.vie(k).filter(v => v.solo && v.solo !== eroe(k).chi).map(v => o.chi.find(i => eroe(i).chi === v.solo)).filter(i => i != null && eroe(i).osp.tal !== O.ordine.length) : []; return l.length ? `<p class="nota centro">${esc(nome(eroe(l[0])))} avrebbe un'idea tutta sua: tocca la sua faccia.</p>` : ''; };
  // o: {n, t, ic|fig, r: rarita', q, q2, v, v2, m, chi, lascia, vant, fatto(esito, k, via)}: esito 1 malissimo, 2 niente, 3 passa, 4 con venti
  async function prova(o) {
    let k = o.chi.includes(O.k) ? O.k : o.chi[0], scelta = null, usa = null; const R = RAR[o.r || 0];
    let inizio = true; const quadro = (mezzo, fondo = '') => `<div class="spazio"></div>${testa(icona(o), o.n, o.t)}${o.r ? `<p class="rarita" style="color:${R.col}">${R.n}</p>` : ''}${inizio && (o.bene || o.male) ? `<div class="esiti fuori">${o.bene ? `<span class="se">${gli('spunta', 1.4)}<span>${o.bene.map(E.pilla).join('')}</span></span>` : ''}${o.male ? `<span class="se"><i class="croce" style="--k:1.4"></i><span>${o.male.map(E.pilla).join('')}</span></span>` : ''}</div>` : ''}${mezzo}${fondo}<div class="spazio"></div>${diUno(k)}`;
    for (;;) {
      const v = vieDi(k, o, usa), servono = new Set(v.filter(x => !x.libera && !x.tal && (x.n > 1 || x.att)).map(x => x.s)), borsa = O.attr.filter(a => servono.has(ATTREZZI[a].s)); if (usa && !borsa.includes(usa)) { usa = null; continue; }
      const q = await chiedi(quadro(`${o.chi.length > 1 ? `<div class="chi3">${o.chi.map(i => `<button data-a="ris:chi:${i}" aria-pressed="${i === k}" style="--cc:${col(eroe(i))}">${fac(eroe(i))}<b>${esc(nome(eroe(i)))}</b></button>`).join('')}</div>` : `<div class="chi3 solo"><span style="--cc:${col(eroe(k))}">${fac(eroe(k))}<b>${esc(nome(eroe(k)))}</b></span></div>`}
      <div class="opz vie" style="--cc:${col(eroe(k))}">${v.map((x, i) => `<button class="via v-${x.tipo}" data-a="ris:via:${i}" ${x.no ? 'disabled' : ''}><span class="st">${gli(x.libera ? 'giro' : SEGNI[x.s], 2.2)}</span><span class="tx"><b>${esc(x.t)}</b><small>${x.no ? esc(x.no) : x.libera ? '' : x.tal ? `Solo ${esc(nome(eroe(k)))}: il suo talento, una volta per reparto` : STAT[x.s]}${x.d ? `${x.libera ? '' : '. '}${esc(x.d)}` : ''}</small></span>${x.libera ? '' : `<span class="soglia ${x.att ? 'meglio' : ''}">${pezzoDado(DADO[eroe(k).chi], 'picc')}${x.n0 > x.n ? `<s>${x.n0}${x.n0 < 20 ? '+' : ''}</s>` : ''}<b>${x.n < 2 ? 'sicuro' : x.n + (x.n < 20 ? '+' : '')}</b></span>`}${o.esiti ? o.esiti(x) : ''}</button>`).join('')}</div>${idea(o, k)}${o.nota ? `<p class="nota centro">${esc(o.nota)}</p>` : ''}${eroe(k).osp.paz >= 3 ? `<p class="nota centro"${tav() ? ` data-per="${k}"` : ''}>${esc(nome(eroe(k)))} tira due dadi: uno lo tira l'amico.</p>` : ''}${borsa.length ? `<div class="attrz">${borsa.map(a => `<button data-a="ris:att:${a}" aria-pressed="${usa === a}">${ico('a_' + a, 32)}<span><b>${esc(ATTREZZI[a].n)}</b><small>${STAT[ATTREZZI[a].s]} +20</small></span></button>`).join('')}</div>` : ''}`, o.lascia ? `<button class="tasto piano" data-a="ris:no">${esc(o.lascia)}</button>` : ''), { resta: 1 });
      if (q === 'no') { chiaro(); return null; } const [a, i] = q.split(':'); if (a === 'chi') { k = +i; continue; } if (a === 'att') { usa = usa === i ? null : i; suono.fx('clic'); continue; } scelta = v[+i]; break;
    } inizio = false;
    const P = eroe(k), due = o.vant || P.osp.paz >= 3; let n, es = 3, m = 0; if (scelta.tal) P.osp.tal = O.ordine.length; if (scelta.att) O.attr.splice(O.attr.indexOf(scelta.att), 1); const attesa = () => new Promise(r => { risposta = x => { risposta = null; r(x); }; });
    if (scelta.libera) foglio(quadro('<div class="poi"></div>')); else for (;;) {
      n = d20(P.Rb); m = 0; if (due) { m = d20(P.Rb); if (m > n) [n, m] = [m, n]; } es = scelta.n < 2 ? n === 20 && !scelta.tal ? 4 : 3 : n === 1 ? 1 : n === 20 ? 4 : n >= scelta.n ? 3 : 2;
      if (!scelta.tal) { foglio(quadro(`<div class="lancio" style="--cc:${col(P)}">${fac(P)}<div class="ruota">${pezzoDado(DADO[P.chi], 'grande gira')}<b class="cifra"></b></div><span class="serve">${scelta.att ? ico('a_' + scelta.att, 32) : ''}${scelta.n < 2 ? '' : `${gli(SEGNI[scelta.s], 1.8)} ${scelta.n}${scelta.n < 20 ? '+' : ''}`}${due ? `<span class="ruota altro"${tav() && !o.vant ? ` data-per="${k}"` : ''}>${pezzoDado(DADO.nero, 'picc')}<b class="cifra">${m}</b></span>` : ''}</span></div><p class="esito"></p><div class="poi"></div>`)); await ferma(n, es); } else foglio(quadro(`<p class="esito e4">${esc(TALENTI[P.chi].split(':')[0])}!</p><div class="poi"></div>`));
      const poi = el.foglio.querySelector('.poi'), X = el.foglio.querySelector('.esito'); if (!poi) return null; if (scelta.tal) { suono.fx('raro'); break; } X.className = 'esito e' + es; X.textContent = ['', 'Uno', 'Niente', 'Passa', n === 20 ? 'Venti!' : 'Passa'][es]; if (n === 1 || n === 20) X.insertAdjacentHTML('beforeend', `<small>${esc(uno(P.Rb, n === 1 ? UNO : VENTI))}</small>`);
      const z = es < 3 ? con().find(i => eroe(i).chi === 'ctrlz' && eroe(i).osp.tal !== O.ordine.length) : null; if (es < 3 && (O.gettoni > 0 || z != null)) { poi.innerHTML = `<div class="righe"><button class="tasto piano" data-a="ris:tieni">Va bene così</button>${z != null ? '<button class="tasto" data-a="ris:annulla">Annulla<small>Ctrl+Z: ritira gratis</small></button>' : ''}${O.gettoni > 0 ? `<button class="tasto" data-a="ris:ancora">Ritira<small>1 gettone, ne avete ${O.gettoni}</small></button>` : ''}</div>`; const w = await attesa(); if (w === 'annulla') { conta(null, 'ritira'); conta(z, 'annulla'); eroe(z).osp.tal = O.ordine.length; suono.fx('riavvolgi'); continue; } if (w === 'ancora') { conta(null, 'ritira'); O.gettoni--; alto(); continue; } } break;
    }
    if (es < 3 && !o.telefono && !o.nor) F.scatta(1); const t = o.fatto?.(es, k, scelta) || '', X = el.foglio.querySelector('.poi'); if (X) { X.innerHTML = `${t.html || (t ? `<p style="font-size:18px">${colora(t)}</p>` : '')}<button class="tasto forte" data-a="ris:ok" autofocus>Continua</button>`; facce(); await attesa(); }
    if (scelta.tal && P.chi === 'ctrlz') conta(k, 'annulla'); if (scelta.att) conta(k, 'attrezzo');
    if (!scelta.libera && !scelta.tal) { // quello che le missioni tengono d'occhio
      if (es >= 3) { conta(k, 'prova:' + scelta.s); conta(k, 'prova@' + repDi(S.P.pos.x, S.P.pos.y)); if (o.telefono) { conta(k, 'telefono'); if (scelta.s === 'car') conta(k, 'telcar'); } if (!o.vie && scelta.tipo === 'modo') conta(k, 'modo'); if (P.osp.giu1) conta(k, 'risale'); const i = stA(S.P.pos.x, S.P.pos.y), sg = P.osp.segni ||= []; if (i >= 0 && !sg.includes(i)) { sg.push(i); conta(k, 'segno'); } }
      P.osp.giu1 = n === 1 ? 1 : 0; if (n === 20) conta(k, 'venti'); if (n === 1) conta(k, 'uno');
    }
    chiaro(); alto(); facce(); registra(); return { k, es, n, via: scelta };
  }
  async function lancia(q, n, dopo) { // qui non si sceglie: decide lui
    foglio(`<div class="spazio"></div><h2 class="centro">${esc(q.n)}</h2><p class="nota centro">${esc(q.t)}</p><div class="lancio solo" style="--cc:${col(S.P)}"><div class="ruota">${pezzoDado(DADO[S.P.chi], 'grande gira')}<b class="cifra"></b></div></div><div class="poi"></div><div class="spazio"></div>`);
    await ferma(n, n === 1 ? 1 : n === 20 ? 4 : n > 9 ? 3 : 2); const X = el.foglio.querySelector('.poi'); if (!dopo || !X) return attendi(420); X.innerHTML = `${dopo()}<button class="tasto forte" data-a="ris:ok" autofocus>Continua</button>`; alto(); facce(); await new Promise(r => { risposta = x => { risposta = null; r(x); }; }); chiaro();
  }
  async function ferma(n, es) { // il dado grande rotola e si ferma
    const v = (O.tiri = (O.tiri || 0) + 1) > 6 ? 0.55 : 1; suono.fx('rotola'); await attendi(760 * v); const q = el.foglio.querySelector('.ruota'); if (!q) return; const d = q.querySelector('.d20'), b = q.querySelector('.cifra'); d.classList.remove('gira'); b.textContent = n; q.classList.add('fermo'); suono.fx('posa'); vibra(30);
    if (es === 4 || n === 20) { d.style.setProperty('--y', DADO.oro); q.classList.add('venti'); suono.fx('premione'); vibra(90); } else if (n === 1) { d.style.setProperty('--y', DADO.rosso); q.classList.add('uno'); suono.fx('no'); vibra(140); } else suono.fx(es >= 3 ? 'premio' : 'no'); await attendi((n === 20 || n === 1 ? 620 : 300) * v);
  }
  async function trappola(kc) { // si vede da lontano: ci si prova, ci si passa in mezzo pagando, o si torna indietro
    const t = TRAPPOLE[kc.tr.q], r = RAR[kc.tr.r], nera = scuro(), nota = kc.vista === 1, soldi = t.d === 'mon' && O.oro >= 6, tel = t.d === 'tel' && !F.muto(), m1 = Math.min(O.oro, r.mon), paga = Math.max(2, Math.round(r.vita * 0.6)); suono.fx(nera ? 'muro' : 'clic'); if (nera) { scossa(200); vibra(60); }
    await prova({ n: t.n, t: t.t, fig: t.fig, k: 1.5, r: kc.tr.r, q: t.q, v: t.v, m: t.m, chi: nera ? [O.k] : con(), vant: nota, nota: nota ? 'L\'avete riconosciuta: due dadi, vale il migliore.' : '', lascia: nera ? '' : 'Tornate indietro', bene: [['su', 'Passate tutti, +5 esperienza'], ['su', t.p ? 'Con 20: due gettoni' : 'Con 20: un attrezzo']], male: [['giu', soldi ? `−${m1} monete` : tel ? 'Telefono più vicino di 2' : `−${r.vita} vita a chi ci prova`], ['giu', 'Con 1: il doppio']], libere: [{ t: 'Ci passate in mezzo e basta', d: `Senza tirare: −${paga} vita a testa` }], fatto(es, k, v) {
      for (const c of O.m.cose) if (c.t === 'trappola' && c.k === kc.i) c.via = 1; kc.trf = 1; if (v?.libera) { for (const i of con()) ferisci(i, paga); return `${t.ko} Ma siete dall'altra parte.`; }
      if (es >= 3) { esperienza(5); if (es === 3) return ''; if (t.p) { O.gettoni += 2; return `${t.su}no due gettoni.`; } const a = dai(1)[0]; if (a) return `${t.su}: ${a}.`; O.gettoni++; return 'Così bene che cade un gettone dal soffitto.'; }
      const n = es === 1 ? 2 : 1; if (soldi) { const m = Math.min(O.oro, r.mon * n); O.oro -= m; return `${t.ko} ${m} monete in meno.`; } if (tel) { F.scatta(2 * n - 1); return t.ko; } ferisci(k, r.vita * n); return t.ko; } });
  }
  async function diSoppiatto(g) {
    if (O.rumore) { O.rumore = 0; dici('Vi aspettavano svegli.', 2000); combatti(g, 'loro'); return false; } const rp = O.st[g.st].rep, mio = O.male?.camice && !O.saluti?.[rp];
    if (O.camice || mio) { S.occupato = true; const q = await chiedi(`<div class="spazio"></div>${testa(ico('m_camice', 64), 'Vi scambiano per personale', '«Buonasera, dottore.»')}<div class="righe"><button class="tasto piano" data-a="ris:no">No: addosso!</button><button class="tasto forte" data-a="ris:si">Tirate dritto</button></div><div class="spazio"></div>`); S.occupato = false; if (q === 'si') { if (O.camice) O.camice = 0; else (O.saluti ||= {})[rp] = 1; g.zitti = O.viste; return true; } combatti(g); return false; }
    S.occupato = true; const r = await prova({ n: 'Non vi hanno visti', t: 'Potete girarci intorno, piano piano.', fig: g.ids[0], k: 1.6, vant: ha('buio'), r: O.ordine.length ? 1 : 0, q: 'des', v: 'In punta di piedi', m: { garzone: 'Dietro un letto, spingendolo', diva: 'A testa alta, come se niente fosse', dottore: 'Col camice: uno di loro', zolfo: 'Una nuvoletta che copre tutti', ctrlz: 'Quando si girano tutti insieme' }, chi: con(), lascia: 'No: addosso!', bene: [['su', 'Passate senza combattere']], male: [['giu', 'Si combatte, e cominciano loro']], fatto: es => es === 4 ? 'Gli passate davanti. Uno vi saluta.' : es === 3 ? 'Passate. Nessuno si gira.' : 'Un cigolio. Si girano tutti.' });
    S.occupato = false; if (r && r.es >= 3) { g.zitti = O.viste; return true; } combatti(g, r ? 'loro' : null); return false;
  }

  // ================= ACCAMPARSI: una volta per reparto, dove non c'e' piu' nessuno =================
  const feriti = () => !!O && !O.lotte.length && ['giro', 'pulsanti', 'direzione'].includes(O.fase) && con().some(k => eroe(k).hp < eroe(k).hpMax * 0.9);
  const campoNo = () => { // perche' qui no; vuoto: si puo'
    const i = stA(S.P.pos.x, S.P.pos.y), s = O.st[i], n = s && (s.rep === 'atrio' ? 'intorno all\'Atrio' : `in ${REP[s.rep].n}`); return !s ? 'Nel corridoio no: per riposare ci vuole una stanza.' : s.finale || s.anti ? 'Qui no: il Primario è dietro la porta.' : guardie().some(g => g.st === i && !g.fatta) ? 'Prima bisogna liberare la stanza.' : con().length < 2 ? 'Da soli no: uno dorme e uno fa la guardia.' : O.campi?.[s.rep] ? `Avete già riposato ${n}. Si può una volta per reparto.` : '';
  };
  const campo = () => feriti() && !campoNo() ? O.st[stA(S.P.pos.x, S.P.pos.y)] : null;
  azioni.campo = async () => {
    if (!O || S.stato !== 'esplora' || S.occupato) return; const s = campo(); if (!s) return dici(feriti() ? campoNo() : 'State bene così: nessuno ha bisogno di riposare.', 2800); S.occupato = true; S.passi = null; const chi = con(), m = {}; for (const c in FUOCO) m[c] = FUOCO[c].m;
    const e = await prova({ n: 'Accampatevi', t: 'Un fuoco piccolo in mezzo alla stanza. Gli altri dormono, uno resta sveglio. Si può fare una volta per reparto.', ic: 't_fuoco', r: Math.min(2, O.ordine.length), chi, q: 'sag', v: 'Fa la guardia', m, nor: 1, lascia: 'Meglio di no', bene: [['su', 'Chi dorme recupera un terzo della vita']], male: [['giu', 'Vi sorprendono nel sonno'], ['giu', 'Con 1: squilla anche il telefono']], fatto(es, k) {
      (O.campi ||= {})[s.rep] = 1; vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 900 }; const bene = es >= 3 || ha('sonno'); for (const i of chi) cura(i, Math.ceil(eroe(i).hpMax * (bene ? i === k && es < 4 ? 0.12 : 0.35 : es === 1 || i === k ? 0 : 0.12))); if (bene) { O.appena = 'dormito'; F.scatta(2); conta(null, 'riposo'); suono.fx('cura'); }
      return bene ? { html: `<p class="battuta" style="font-size:18px">${esc(uno(O.R, FUOCO[eroe(k).chi].t))}</p><p style="font-size:18px">${es === 4 ? 'Non passa nessuno. Dormono tutti, anche chi era di guardia.' : 'Chi ha dormito recupera un terzo della vita.'}</p>` } : `${nome(eroe(k))} chiude gli occhi un momento. Quando li riapre, non siete più soli.`;
    } });
    if (!e || e.es >= 3 || ha('sonno')) return dopoCosa(); if (e.es === 1) O.orol = Math.max(O.orol, F.quanto()); S.occupato = false; alto(); pannello(); return imboscata(uno(O.R, GRUPPI_O[s.rep] || GRUPPI_O.corsia), s);
  };

  // ================= LE COSE NELLE STANZE =================
  async function tocca(c) {
    if (S.occupato) return; S.passi = null; const s = O.st[c.st], P = S.P, chi = con(); if (O.lotte.length && c.t !== 'pulsante') return dici('Adesso no: si sta combattendo.');
    if (c.t === 'trappola') { const k = O.co[c.k]; await trappola(k); return dopoCosa(); }
    if (c.t === 'pulsante') return pulsante(c, s); if (c.t === 'scelta') return E.scelta(c, s); if (s.tipo === 'paziente') return E.paziente(c, s);
    if (c.ind) { const q = await prova({ n: 'Delle carte', t: 'Un cassetto rimasto aperto. Dentro qualcuno ha scritto qualcosa sul Primario.', fig: 'o_cassetti', r: O.ordine.length ? 1 : 0, chi, q: 'int', q2: 'sag', v: 'Le mette in ordine', v2: 'Legge fra le righe', m: { garzone: 'Svuota il cassetto per terra', diva: 'Le legge ad alta voce', dottore: 'Riconosce la calligrafia di un collega', tempera: 'Ripassa a matita le scritte sbiadite' }, lascia: 'Dopo', bene: [['su', 'Un indizio sul Primario']], male: [['giu', 'Il telefono si avvicina di 1. Potete riprovare']], fatto: es => es >= 3 ? 'Eccolo.' : 'Non si capisce niente. Forse con occhi più freschi.' }); if (q && q.es >= 3) { c.via = 1; s.fatto = 1; await E.indizio('Tra le carte di un cassetto.'); } return dopoCosa(); }
    if (c.ic === 'chiavi') { const q = CHIAVI[s.rep]; await prova({ n: q.n, t: q.t, fig: c.fig, ic: 'chiavi', k: 1.6, r: O.ordine.length ? 1 : 0, q: q.q, v: q.v, m: q.m, chi, lascia: 'Torniamo dopo', bene: [['su', 'La chiave è vostra']], male: [['giu', 'La chiave è vostra lo stesso, ma −8 vita']], fatto(es, k) { O.chiavi[s.rep] = 1; c.via = 1; s.fatto = 1; suono.fx('oro'); if (es < 3) { ferisci(k, es === 1 ? 14 : 8); return q.ko; } if (es === 4) O.gettoni++; return 'Presa.' + (es === 4 ? ' E in tasca c\'era anche un gettone.' : ''); } }); if (O.chiavi[s.rep]) { segnaBoss(s.rep); dici('La porta del boss adesso è segnata sulla mappa.', 3200); } return dopoCosa(); }
    if (s.tipo === 'mega') {
      const t = MEGA[s.mega], e = await prova({ n: t.n, t: t.t, fig: s.mega ? 'scale' : 'ev_offerte', r: 2, q: t.q, v: t.v, m: t.m, chi, lascia: 'Lasciate stare', bene: [['su', '45 monete'], ['su', 'Un cimelio a scelta'], ['su', 'Con 20: il doppio, e un gettone']], male: [['giu', t.d === 'mon' ? `−${Math.min(O.oro, RAR[2].mon)} monete` : `−${RAR[2].vita} vita a chi ci prova`]], fatto(es, k) { c.via = 1; s.fatto = 1; if (es >= 3) { const n = 45 * (es === 4 ? 2 : 1); O.oro += n; suono.fx('oro'); if (es === 4) O.gettoni++; return `Trovate ${n} monete${es === 4 ? ' e un gettone' : ''}.`; } if (t.d === 'mon') { const m = Math.min(O.oro, RAR[2].mon * (es === 1 ? 2 : 1)); O.oro -= m; return `${t.ko} ${m} monete in meno.`; } ferisci(k, RAR[2].vita * (es === 1 ? 2 : 1)); return t.ko; } });
      if (e && e.es >= 3) { esperienza(14); O.premi.unshift({ scegli: 1, T: { t: 'cimelio' }, n: 'Dietro c\'era anche questo' }); } return dopoCosa();
    }
    if (s.tipo === 'premio') { c.aperto = 1; suono.fx('forziere'); await attendi(300); c.via = 1; s.fatto = 1; const n = 8 + O.ordine.length * 5, at = dai(1)[0]; O.oro += n; O.premi.unshift({ scegli: 1, T: { t: caso(O.R) < 0.5 && !vivi().some(k => eroe(k).cimeli.includes('chiavi')) ? 'equip' : 'cimelio' }, n: `C'erano anche ${n} monete${at ? ` e un attrezzo: ${at}` : ''}` }); if (s.male) { const id = s.male; s.male = null; await E.maledetto(id); } return dopoCosa(); }
    if (s.tipo === 'letto') { if (ha('morta_caposala')) return dici('Il letto è sfatto dal 1978. Nessuno lo rifà più.', 2800); const pt = ha('sedie') ? 0.5 : 0.25, q = await chiedi(`<div class="spazio"></div>${testa(ritratto('mondo', 'letto', 2), 'Un letto rifatto', 'Le lenzuola sono calde. Non chiedetevi perché.')}<div class="opz"><button class="tasto" data-a="ris:si">Riposate<small>${pt > 0.3 ? 'Metà' : 'Un quarto'} della vita a testa. Si può fare una volta sola.</small></button><button class="tasto piano" data-a="ris:no">Più tardi</button></div><div class="spazio"></div>`); if (q === 'si') { c.via = 1; s.fatto = 1; suono.fx('cura'); vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 900 }; for (const k of chi) cura(k, Math.ceil(eroe(k).hpMax * pt)); O.appena = 'dormito'; conta(null, 'riposo'); } return dopoCosa(); }
    if (s.tipo === 'snack') { if (ha('morta_gelatina')) return dici('Vuoto. Senza la Mensa non lo riempie più nessuno.', 2800); const gr = O.male?.gettone, pr = n => gr ? 'sul conto' : `${n} monete`, no1 = n => !gr && O.oro < n ? 'disabled' : ''; for (;;) { const q = await chiedi(`<div class="spazio"></div>${testa(ritratto('mondo', 'distributore', 1.6), 'Il distributore', 'Accetta anche le lire.')}<div class="tappi" style="color:var(--oro)">${ico('oro', 32)}${O.oro} monete</div><div class="opz"><button class="tasto" data-a="ris:pan" ${no1(8)}>Panino del 1978: ${pr(8)}<small>${esc(nome(S.P))} recupera 14 punti vita</small></button><button class="tasto" data-a="ris:caf" ${no1(10)}>Caffè per tutti: ${pr(10)}<small>Nel prossimo scontro 1 Fiato in più al primo turno</small></button>${O.eroi.some(P => P.osp.paz > 0) ? `<button class="tasto" data-a="ris:cam" ${no1(35)}>Camomilla: ${pr(35)}<small>Chi crede di più al Primario ci crede un po' meno: pazzia −1</small></button>` : ''}<button class="tasto" data-a="ris:get" ${no1(18)}>Gettone: ${pr(18)}<small>Serve a ritirare un dado</small></button></div><button class="tasto piano" data-a="ris:no">Basta così</button><div class="spazio"></div>`, { resta: 1 }); if (q === 'no') break; suono.fx('oro'); if (gr) O.conto = (O.conto || 0) + 1; if (q === 'pan') { O.oro -= gr ? 0 : 8; cura(O.k, 14); } else if (q === 'caf') { O.oro -= gr ? 0 : 10; O.caffe = 1; } else if (q === 'cam') { O.oro -= gr ? 0 : 35; const P = [...O.eroi].sort((a, b) => b.osp.paz - a.osp.paz)[0]; P.osp.paz--; facce(); } else { O.oro -= gr ? 0 : 18; O.gettoni++; } alto(); } chiaro(); return dopoCosa(); }
    if (s.tipo === 'farmacia') { rifornisci(); return bottega(); }
    if (s.tipo === 'archivio') { c.via = 1; s.fatto = 1; O.premi.unshift({ scegli: 1, T: { t: 'cimelio' }, n: 'Tra le cartelle cliniche' }); esperienza(10); O.lettera = 1; O.appena = 'lettera'; await avviso(`${testa(ritratto('mondo', 'ev_registro', 2), 'L\'archivio', 'La stanza non è sulla piantina.')}<p style="font-size:18px">In fondo all'ultimo cassetto c'è una lettera, datata ottobre 1978: «L'ospedale San Dado è chiuso». Non l'ha mai letta nessuno.</p><div class="cambia"><p class="su">${gli('spunta', 1.8)}<span>Avete la lettera di chiusura. Potete leggerla al Primario, invece di combattere.</span></p></div>`, 'La prendiamo'); return dopoCosa(); }
  }
  // ---------- la farmacia: il banco e' uno, ma ognuno ha la sua roba ----------
  const rifornisci = () => { const P = S.P; if (P.bottega && P.osp.bot !== O.ordine.length) P.bottega = null; P.osp.bot = O.ordine.length; }, costa = () => ({ att: 14 + 4 * O.ordine.length, gett: 24 + 8 * O.ordine.length + 10 * (O.presi || 0) });
  const banco = () => `<div class="testa">${ritratto('mondo', 'mercante', 2)}<div><h2>La farmacia</h2><p>«La ricetta ce l'avete? No? Neanch'io la licenza.»</p></div></div><div class="chi3">${O.eroi.map((P, k) => `<button data-a="bottegaDi:${k}" aria-pressed="${k === O.k}" style="--cc:${col(P)}" ${giu(P) || !eroe(k).osp.con ? 'disabled' : ''}>${fac(P)}<b>${esc(nome(P))}</b></button>`).join('')}</div>`;
  const scaffale = () => { const c = costa(); return `<button class="tasto" data-a="ospCompra:att" ${O.oro < c.att || O.attr.length >= Object.keys(ATTREZZI).length ? 'disabled' : ''}>Un attrezzo a sorpresa: ${c.att} monete<small>Vale 20 punti in più in una prova</small></button><button class="tasto" data-a="ospCompra:gett" ${O.oro < c.gett ? 'disabled' : ''}>Un gettone: ${c.gett} monete<small>Fa ritirare un dado. Ogni volta costa di più</small></button>`; };
  azioni.bottegaDi = k => { k = +k; if (k === O.k || giu(eroe(k)) || !eroe(k).osp.con) return; attiva(k); eroe(k).osp.con = 1; rifornisci(); suono.fx('clic'); S.foglio = null; piazza(); facce(); bottega(); };
  azioni.ospCompra = q => { const c = costa()[q]; if (O.oro < c) return; const y = el.foglio.scrollTop; O.oro -= c; if (q === 'gett') { O.gettoni++; O.presi = (O.presi || 0) + 1; } else { const a = dai(1)[0]; if (a) dici(`${a}.`, 1800); } suono.fx('oro'); registra(); bottega(); el.foglio.scrollTop = y; };
  function dopoCosa() { S.occupato = false; alto(); pannello(); mini(); registra(); prossimoPremio(); }

  // ================= LIVELLI E PREMI =================
  function esperienza(n) {
    O.xp += n; while (O.liv <= TARA.soglie.length && O.xp >= TARA.soglie[O.liv - 1]) {
      O.liv++; for (const P of O.eroi) { const c = P.osp.car, s = CHI[P.chi].sua; c[s] += 4; c.fort += 2; for (const k in c) if (k !== s && k !== 'fort') c[k] += 2; P.hpMax += 6; if (!giu(P)) P.hp += 6; }
      const t = O.liv === 3 ? { t: 'equip' } : O.liv === 5 ? { t: 'cimelio' } : { t: 'spirito' }; O.premi.push({ liv: O.liv }); for (const k of ogni()) O.premi.push({ k, T: { ...t, ...(t.t === 'spirito' ? { sp: uno(O.R, eroe(k).spiriti) } : {}) }, l: O.liv });
    }
  }
  let ultimoCapo = 0;
  function nuovi(pr) { // in tre o in quattro si vede il triplo dei cimeli: quelli che un compagno ha gia', o che avete appena lasciato li', non tornano finche' ce ne sono altri
    const visti = O.offerti ||= [], presi = new Set(O.eroi.flatMap(P => P.cimeli)), l = pr.opz.filter(o => o.k === 'cimelio'), qui = new Set(l.map(o => o.id)), buono = c => !CIMELI[c].di && !presi.has(c) && !visti.includes(c) && !qui.has(c), boss = pr.t === 'boss';
    for (const o of l) { if (CIMELI[o.id].di || (!presi.has(o.id) && !visti.includes(o.id))) continue; const v = Object.keys(CIMELI).filter(buono), r = CIMELI[o.id].r || 0, a = v.filter(c => !!CIMELI[c].boss === boss && (boss || (CIMELI[c].r || 0) === r)), b = a.length ? a : (boss ? [2, 1, 0] : [0]).map(m => v.filter(c => !CIMELI[c].boss && (CIMELI[c].r || 0) >= m)).find(q => q.length) || []; if (b.length) { qui.add(o.id = uno(O.R, b)); } }
    visti.push(...l.map(o => o.id).filter(c => !visti.includes(c))); O.offerti = visti.slice(-24); return pr;
  }
  async function prossimoPremio() { // uno alla volta, e solo quando non si combatte
    if (!O || O.lotte.length || S.stato !== 'esplora') return; if (!O.talpa && O.eroi.some(P => P.cimeli.includes('talpa'))) { O.talpa = 1; for (const s of O.st) if (!s.finale && !s.anti) s.vis ||= 1; mini(); dici('La mappa si riempie da sola.', 2600); } const x = O.premi[0]; if (x?.mis != null) { O.premi.shift(); await compiuta(x.mis); return prossimoPremio(); } if (!x) { if (S.kPrima != null) { const k = S.kPrima; S.kPrima = null; if (!giu(eroe(k))) attiva(k); piazza(); alto(); pannello(); mini(); } registra(); return dopoTutto(); }
    S.kPrima ??= O.k; if (x.liv) { O.premi.shift(); suono.fx('trasforma'); vibra(80); await avviso(`<div class="livello"><p class="ora">Tutti insieme</p><h2>Livello ${x.liv}</h2><div class="cresce">${O.eroi.map(P => `<span style="--cc:${col(P)}">${fac(P)}<b>${esc(nome(P))}</b><small>${gli(SEGNI[CHI[P.chi].sua], 1.4)} ${STAT[CHI[P.chi].sua]} ${P.osp.car[CHI[P.chi].sua]}</small><small>${gli('cuore', 1.4)} ${P.hpMax} vita</small></span>`).join('')}</div></div><p class="nota centro">Crescono tutti, e ognuno sceglie un premio.</p>`, 'Scegliete'); return prossimoPremio(); }
    if (x.tavolo) { attiva(x.k); O.premi.shift(); S.P.sospeso = null; return COMP.tavolo(x.tavolo, null); }
    if (x.scegli && x.impara) { // due su tre: sotto a ognuno, chi verrebbe a trovarlo
      x.sps ||= ogni().map(k => uno(O.R, eroe(k).spiriti)); const l = vivi().filter(k => k !== x.non), q = l.length < 2 ? l[0] ?? vivi()[0] : await chiedi(`<div class="spazio"></div><p class="ora centro">Livello ${x.l}</p><h2 class="centro">${x.impara === 1 ? 'Chi impara per primo?' : 'E chi per secondo?'}</h2><div class="chi3 alte">${l.map(k => { const P = eroe(k), sp = SPIRITI[x.sps[k]]; return `<button data-a="ris:${k}" style="--cc:${col(P)}">${fac(P)}<b>${esc(nome(P))}</b><small>${P.doni.length} ${P.doni.length === 1 ? 'potere' : 'poteri'}</small>${x.T.t === 'spirito' ? `<small style="color:${sp.col}">${esc(sp.n)}</small>` : ''}</button>`; }).join('')}</div>${x.T.t === 'spirito' ? `<div class="cambia">${l.map(k => { const sp = SPIRITI[x.sps[k]]; return `<p><span style="color:${sp.col}">${gli(sp.cosa[0], 1.8)}</span><span><b>${esc(nome(eroe(k)))}.</b> ${esc(sp.cosa[1])}</span></p>`; }).join('')}</div>` : `<p class="nota centro">${x.T.t === 'equip' ? 'Un pezzo d\'equipaggiamento.' : 'Un cimelio.'}</p>`}<div class="spazio"></div>`);
      delete x.scegli; x.k = +q; if (x.T.t === 'spirito') x.T.sp = x.sps[x.k]; const y = O.premi[1]; if (x.impara === 1 && y?.impara === 2 && y.l === x.l) { y.non = x.k; y.sps = x.sps; } }
    if (x.scegli) { const q = O.divisi ? O.k : await chiedi(`<div class="spazio"></div>${testa(ico('borsello', 64), 'Chi lo prende?', x.n)}<div class="chi3 alte">${vivi().map(k => `<button data-a="ris:${k}" style="--cc:${col(eroe(k))}">${fac(eroe(k))}<b>${esc(nome(eroe(k)))}</b><small>${eroe(k).cimeli.length} ${eroe(k).cimeli.length === 1 ? 'cimelio' : 'cimeli'}</small></button>`).join('')}</div><div class="spazio"></div>`); delete x.scegli; x.k = +q; }
    attiva(x.k); piazza(); const P = S.P; if (!x.pr) { x.pr = nuovi(G.preparaPremio(P, x.T, x.T.extra || 0)); if (['equip', 'cimelio'].includes(x.T.t) && !x.impara && x.pr.opz.length > 1 && caso(O.R) < 0.45) x.pr.patto = uno(O.R, Object.keys(PATTI)); } P.sospeso = { tipo: 'premio', pr: x.pr }; registra(); mostraPremio(x.pr);
  }
  const dado7 = o => { const t = (o.k || '') + (o.id || ''); let h = 7; for (const x of t) h = (h * 31 + x.charCodeAt(0)) >>> 0; return Object.keys(STAT)[h % 7]; }, vale = (o, i) => i == null || !['dono', 'arma', 'mano', 'incanto', 'cimelio', 'modarma'].includes(o.k) ? 0 : [4, 6, 8, 10][Math.max(0, Math.min(3, o.r ?? T.rar(o) ?? 0))];
  const dote = (P, o, i) => { const v = vale(o, i), k = dado7(o); if (!v || !P.osp) return ''; const c = P.osp.car[k] + dalPosto(k), r = Math.min(2, 1 + (O.ordine.length > 1 ? 1 : 0)), a = soglia(percento(r, c)), b = soglia(percento(r, c + v)), n = x => x < 2 ? 'sempre' : x + (x < 20 ? '+' : ''); return `<p class="dote">${gli(SEGNI[k], 1.5)}<span>Nelle prove: <b>${STAT[k]} +${v}</b> <small>da ${c} a ${c + v}${b < a ? `. Nelle scelte passate con ${n(b)}, prima ${n(a)}` : ''}</small></span></p>`; };
  const PATTI = {
    pazzia: ['Pazzia +1 a chi le prende', P => F.sale(P.osp.k, 1)], vita: ['−12 di vita massima a chi le prende', P => { P.hpMax = Math.max(20, P.hpMax - 12); P.hp = Math.min(P.hp, P.hpMax); }],
    boss: ['Il prossimo boss avrà il 14% di vita in più', () => { O.conto = (O.conto || 0) + 2; }], telefono: ['Il telefono squilla subito', () => { O.orol = Math.max(O.orol, F.quanto()); }]
  };
  const patto = pr => pr.patto && PATTI[pr.patto] ? `<button class="tasto patto ${pr.due ? 'forte' : ''}" data-a="ospPatto" aria-pressed="${!!pr.due}">${pr.due ? 'Ne prendete due' : 'Prenderne due?'}<small>Il prezzo: ${esc(PATTI[pr.patto][0].toLowerCase())}</small></button>` : pr.resto ? '<p class="nota centro">La seconda. Il prezzo è già pagato.</p>' : '';
  azioni.ospPatto = () => { const pr = S.foglio?.pr; if (!pr?.patto) return; pr.due = pr.due ? 0 : 1; suono.fx(pr.due ? 'trasforma' : 'clic'); const y = el.foglio.scrollTop; mostraPremio(pr); el.foglio.scrollTop = y; };
  function preso(P, pr, o) { // vero: c'e' ancora da scegliere
    const v = vale(o, 0); if (v && P.osp) { const k = dado7(o); P.osp.car[k] += v; dici(`${nome(P)}: ${STAT[k]} ${P.osp.car[k] + dalPosto(k)} nelle prove.`, 2200); }
    if (!pr.due || !pr.patto) return false; const x = O.premi[0], q = { ...pr, opz: pr.opz.filter(z => z !== o), patto: 0, due: 0, resto: 1, titolo: 'E un\'altra' }; P.sospeso = { tipo: 'premio', pr: q }; if (x) { x.pr = q; x.dopo = pr.patto; } registra(); mostraPremio(q); return true;
  }
  const dopoPremio = () => { const x = O.premi[0]; if (x?.dopo) { O.premi.shift(); const P = eroe(x.k); return Promise.resolve(PATTI[x.dopo][1](P)).then(() => { alto(); facce(); registra(); if (O) prossimoPremio(); }); } dopoPremio0(); };
  const dopoPremio0 = () => { if (O.premi[0]?.pr) O.premi.shift(); prossimoPremio(); };
  const dopoTutto = () => calma();
  const fascia = P => { const x = O.premi[0]; return `<div class="fascia" style="--cc:${col(P)}">${fac(P)}<div><b>${esc(nome(P))}</b><small>${x?.l ? `Livello ${x.l}` : 'Prende lui'}</small></div></div>`.replace('Prende lui', ['diva', 'tempera', 'cartomante', 'sarta', 'custode'].includes(P.chi) ? 'Prende lei' : 'Prende lui'); };
  const linguette = () => `<div class="chi3">${O.eroi.map((P, k) => `<button data-a="zainoDi:${k}" aria-pressed="${k === (S.zk ?? O.k)}" style="--cc:${col(P)}">${fac(P)}<b>${esc(nome(P))}</b></button>`).join('')}</div>${O.attr.length ? `<h3>Attrezzi della squadra</h3><p class="nota">Si scelgono prima di tirare il dado. Ognuno vale per una prova.</p><div class="attrz fermi">${O.attr.map(a => `<span>${ico('a_' + a, 32)}<span><b>${esc(ATTREZZI[a].n)}</b><small>${STAT[ATTREZZI[a].s]} +20</small></span></span>`).join('')}</div>` : ''}${Object.keys(O.male || {}).map(id => `<div class="male2">${ico(MALEDETTI[id].ic, 32)}<div><b>${esc(MALEDETTI[id].n)}${MALEDETTI[id].chi ? `, addosso a ${esc(nome(eroe(O.male[id] - 1)))}` : ''}</b><p>${esc(MALEDETTI[id].da)} ${esc(MALEDETTI[id].vuole)}</p></div>${S.stato === 'esplora' ? `<button class="tasto piano" data-a="lasciaMale:${id}">Lascialo</button>` : ''}</div>`).join('')}`;
  azioni.lasciaMale = id => { if (!O?.male?.[id] || S.stato !== 'esplora') return; delete O.male[id]; suono.fx('posa'); registra(); alto(); S.foglio = null; azioni.zaino(); dici(`${MALEDETTI[id].n}: resta qui, per terra.`, 2400); };
  azioni.zainoDi = k => { const P = S.P, b = S.b; S.zk = +k; S.P = eroe(+k); S.foglio = null; azioni.zaino(); S.P = P; S.b = b; S.zk = null; };
  const schedaD20 = P => rigaMis(P.osp.k) + `<div class="scheda20">${Object.keys(STAT).map(k => `<span class="${CHI[P.chi].sua === k ? 'propria' : ''}">${gli(SEGNI[k], 1.5)}<b>${P.osp.car[k] + dalPosto(k)}</b><small>${k === 'fort' ? 'Fort' : STAT[k].slice(0, 3)}</small></span>`).join('')}</div><p class="quantip">${gli(SEGNI.des, 1.5)}<b>${passiDi(P)} passi per turno</b> con gli amici. Uno in più ogni 4 punti di Destrezza</p>`;

  // ================= COMBATTIMENTO =================
  function difficolta(g, n) {
    const r = Math.min(2, O.ordine.length), f = Math.min(6, O.dalCapo), [rh, rm] = RIP; if (g.mini) return { scala: TARA.mi[0] * (n > 1 ? 1.75 : 1), morso: TARA.mi[1] * (n > 1 ? 1.15 : 1) }; if (g.sab) { const [h, m] = SABO[Math.min(3, Math.max(1, n))]; const q = r ? 1 : 1.25; return { scala: TARA.sc[r] * h * q, morso: TARA.mo[r] * m * q }; } if (g.matto != null) return { scala: TARA.sc[r] * 0.72 * (ha('scritti') ? 0.5 : 1) * rh[Math.min(O.eroi.length, n + 1)], morso: TARA.mo[r] * 0.9 }; if (g.ids[0] === 'primario') return { scala: TARA.pr[0] * rh[n], morso: TARA.pr[1] * rm[n] };
    return g.tipo === 'boss' ? { scala: TARA.bs[r] * rh[n], morso: TARA.bm[r] * rm[n] } : { scala: TARA.sc[r] * (1 + 0.05 * f) * rh[n], morso: TARA.mo[r] * (1 + 0.03 * f) * rm[n] };
  }
  const vicini = g => vivi().filter(k => k === O.k || (!lottaDi(k) && passiTra(eroe(k).pos, S.P.pos) <= 4));
  async function combatti(g, come) { // chi e' vicino combatte, gli altri continuano a camminare
    if (g?.ids[0] === 'primario') { const q = guardie().find(z => z.sab && !z.fatta && eroe(z.matto).osp.fuori); if (q) { q.x = g.x; q.y = g.y; g = q; } } // il sabotatore si mette in mezzo
    if (S.occupato || !g) return; S.occupato = true; S.passi = null; const P = S.P, chi = vicini(g), c = { ...P.pos }, dx = g.x - c.x, dy = g.y - c.y; if (Math.abs(dx) + Math.abs(dy) === 1) c.d = DIR.findIndex(q => q[0] === dx && q[1] === dy); else if (dx || dy) { c.d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; }
    if (c.d !== P.pos.d) { P.pos.d = c.d; let a = c.d * PI2; while (a - S.cam.a > Math.PI) a -= 2 * Math.PI; while (S.cam.a - a > Math.PI) a += 2 * Math.PI; await muovi({ a }, 200); S.cam.a = c.d * PI2; }
    let M = null; if (g.ids[0] === 'primario') { if (vivi().length > chi.length && !g.detto) { g.detto = 1; S.occupato = false; await avviso(`${testa(ritratto('nemici', 'primario', 1.5), 'Siete sicuri?', 'Non ci siete tutti.')}<p style="font-size:18px">Tocca la catena vicino alle facce per chiamare gli altri, oppure vai avanti così.</p>`, 'Capito'); return; } if (O.sab) O.sab.qui = chi.includes(O.sab.k); M = await E.davanti(g); if (!M || !O) return; } else if (g.tipo === 'boss') M = E.mod(g.ids[0]);
    const zitti = chi.some(k => eroe(k).cimeli.includes('feltro')); if (zitti) dici('Pantofole di feltro: non vi hanno sentito arrivare.', 2200); const ini = zitti ? 'mia' : come === 'subito' ? null : come === 'loro' || M?.prima ? 'loro' : M ? null : await iniziativa(g, chi); for (const id of g.ids) S.M.visti.nemici[id] = S.M.visti.nemici[id] || 0;
    if (g.sab && !g.pot) { await SAB.duello(g, chi); if (!O) return; }
    const l = nuovaLotta(g, chi, c, ini === 'loro' && O.male?.torcia ? null : ini, M); await apri(l, true); if (O && g.ids[0] === 'primario' && SAB.tentabile()) { S.occupato = true; if (await SAB.tenta() && O) traditore(l); S.occupato = false; registra(); if (!O) return; } if (O && ini === 'loro' && !O.male?.torcia && corr() === l) { S.occupato = true; await turnoNemici(l); if (O) await avanti(true); } else if (O && corr() === l && el.foglio.hidden) { await comeGioca(); if (O && corr() === l && el.foglio.hidden) await F.consiglio(O.k); }
  }
  function potere(L, k, g) { // il potere scelto, e la spinta di chi ha lavorato alla sua missione (al sabotatore rimasto segreto conta la pazzia)
    const b = L.bs[k]; if (!b) return; const piu = () => { b.g.lungo = (b.g.lungo || 0) + 1; b.fiato++; }, m = O.mis?.[k], lui = O.sab?.k === k, paz = eroe(k).osp.paz;
    const quanto = lui ? Math.min(1, paz / 5) : !m ? 0 : m.ok ? 1 : Math.min(1, m.n / quota(m)); b.g.slancio = quanto; if (lui ? paz >= 4 : m?.ok) piu();
    const p = (g.sab ? g.pot : O.potere)?.[k]; if (p === 'fiato') piu(); else if (p === 'pugno') b.g.pugno = 1; else if (p === 'riparo') b.g.riparo = 1; else if (p === 'cura') b.P.hp = b.P.hpMax;
  }
  const grosso = g => !!g && (g.sab || g.ids[0] === 'primario');
  function nuovaLotta(g, chi, c, ini, M) {
    const d = difficolta(g, chi.length); if (M) { d.scala *= M.hp; d.morso *= M.morso; } if (g.sab) d.scala *= 1.2; else if (g.ids[0] === 'primario') { d.scala *= 1.3; d.morso *= 1.15; } /* i poteri rendono i giocatori piu' forti: il boss si adegua */ const terzo = O.male?.campanella && (O.suoni = (O.suoni || 0) + 1) % 3 === 0 && g.tipo === 'normale' && g.ids.length < 3; const L = Lotta.nuova(chi.map(k => [k, eroe(k)]), [...g.ids, ...(M?.extra || []), ...(terzo ? [uno(O.R, g.ids)] : [])], { tipo: g.tipo, ...d, sorpresa: ini, ...(M?.dritto ? { senzaRib: 1 } : {}) }), e0 = L.foes[0]; if (g.sab) { const c = eroe(g.matto).chi, a = Object.values(ARMI).filter(a => a.r === 3); e0.sab = (a.find(a => a.di === c) || a.find(a => !a.di)).n; if (cimeli(L)) dici('Immagina il Pendolo storto e il Contratto con la Feccia.', 3200); L.vivi()[0].pianifica(e0); } if (M) { if (M.dorme) e0.dorme = M.dorme; if (M.cieco) e0.cieco = 1; if (M.scoperto) L.scoperto = 1; for (const e of L.foes.slice(1)) { e.max = e.hp = Math.round(e.hp * 0.75); } }
    if (O.male?.campanella) { const e = L.foes[L.foes.length - 1]; e.dorme = Math.max(e.dorme || 0, 1); } if (g.mini && ha('lenzuolo')) for (const e of L.foes) e.dorme = Math.max(e.dorme || 0, 1); if (g.nm) e0.nome = g.nm; if (ha('morta_gelatina') && g.tipo === 'normale') for (const e of L.foes) e.st.debole = 1; for (const k of chi) { const b = L.bs[k], P = eroe(k); if (O.caffe) b.fiato++; if (P.osp.offeso) { P.osp.offeso = 0; b.fiato = Math.max(1, b.fiato - 1); } if (M?.servizio) b.fiato = Math.max(1, b.fiato - 1); } O.caffe = 0;
    if (ha('aspira') && g.tipo === 'normale' && O.st[g.st]?.rep === 'caldaie') for (const e of L.foes) e.st.debole = Math.max(e.st.debole || 0, 1);
    if (O.pasto) { const q = O.pasto; O.pasto = null; for (const k of chi) { const b = L.bs[k]; if (q.forza) { b.st.forzaFissa = (b.st.forzaFissa || 0) + q.forza; b.st.forza = (b.st.forza || 0) + q.forza; } if (q.guardia) b.guardia += Math.round(q.guardia * d.morso / 1.75); if (q.fiato) b.fiato += q.fiato; } for (const e of L.foes) { if (q.gelo) e.dorme = Math.max(e.dorme || 0, 1); if (q.brucia) e.st.brucia = (e.st.brucia || 0) + Math.round(q.brucia * d.scala / 2.9); if (q.botto) e.hp = Math.max(1, Math.round(e.hp * (1 - q.botto))); } setTimeout(() => dici('Quello che vi eravate preparati fa effetto.', 2600), 900); }
    if (grosso(g)) { for (const k of chi) potere(L, k, g); const su = g.sab && g.pot?.[g.matto]; if (su === 'squillo') e0.squillo = 1; if (su === 'vita') e0.rialzo = 1; if (su === 'pesante') { L.morso *= 1.3; for (const b of L.vivi()) b.morso *= 1.3; } setTimeout(() => dici('Chi ha lavorato alla sua missione entra più forte.', 3200), 600); }
    if (M && ha('venti') && !O.venti) { O.venti = 1; for (const k of chi) L.bs[k].g.venti = 1; }
    const l = { id: ++O.nl, g: guardie().indexOf(g), cam: c, L, fatti: {} }; for (const k of chi) { eroe(k).pos = { ...c }; eroe(k).osp.st = stA(g.x, g.y) >= 0 ? stA(g.x, g.y) : eroe(k).osp.st; }
    O.lotte.push(l); O.passi = ogni().map(k => passiDi(eroe(k))); O.fermo = {}; return l;
  }
  function imboscata(ids, s) { const P = S.P, q = DIR[P.pos.d], g = { x: P.pos.x + q[0], y: P.pos.y + q[1], st: s.i, ids, tipo: 'normale' }; guardie().push(g); return combatti(g, 'subito'); }
  async function iniziativa(g, chi) { // chi comincia: un dado a testa
    const k = chi.reduce((a, b) => eroe(b).osp.car.des > eroe(a).osp.car.des ? b : a, chi[0]), P = eroe(k); let a = d20(P.Rb), b = d20(O.R); const rep = O.st[g.st].rep, sicuri = (ha('acqua') && rep === 'mensa') || (ha('nomi') && rep === 'corsia'); if (!ha('tappati')) a = Math.max(a, d20(P.Rb)); if (ha('bussano')) a = Math.max(a, d20(P.Rb)); if (sicuri && b > a) [a, b] = [b, a]; const noi = a >= b, d = document.createElement('div'); d.className = 'inizi';
    d.innerHTML = `<div><span class="ruota">${pezzoDado(DADO[P.chi], 'media gira')}<b class="cifra"></b></span><small>Voi</small></div><p></p><div><span class="ruota">${pezzoDado(DADO.nero, 'media gira')}<b class="cifra chiara"></b></span><small>Loro</small></div>`; const v = (O.inizi = (O.inizi || 0) + 1) > 3 ? 0.6 : 1; el.sopra.append(d); suono.fx('rotola'); await attendi(520 * v); const q = d.querySelectorAll('.ruota'); q.forEach((r, i) => { r.firstChild.classList.remove('gira'); r.lastChild.textContent = i ? b : a; r.classList.add('fermo'); }); suono.fx('posa'); d.children[1].textContent = noi ? 'Cominciate voi' : 'Cominciano loro'; d.children[1].className = noi ? 'si' : 'no'; await attendi(820 * v); d.remove(); return noi ? null : 'loro';
  }
  const visF = l => l.L.foes.map(e => ({ ...e, st: { ...e.st } })), visE = (l, k) => { const b = l.L.bs[k], P = eroe(k); return { acc: COMP.suo(P)?.stato(b), tg: b.tg, hp: P.hp, hpMax: P.hpMax, guardia: b.guardia, fiato: b.fiato, st: { ...b.st }, topi: b.g.topi, foes: VF[l.id] }; };
  function sincronizza() { const l = corr(); if (!l) return; VF = { [l.id]: visF(l) }; for (const k in l.L.bs) V[k] = visE(l, k); const p = S.vis?.tg; S.vis = V[O.k]; S.scatto = p !== S.vis?.tg; l.L.foes.forEach(e => { const a = vista.attore(e); if (e.hp <= 0 && a.morte < 0) a.morte = 1; }); }
  const sposta = (l, k) => { O.k = k; S.P = eroe(k); S.b = l.L.bs[k]; vista.amica = null; vista.forma = S.P.forme || []; el.gioco.style.setProperty('--cc', col(S.P)); };
  let cambio = 0; const premuto = () => { if (performance.now() - cambio > 420) return fine(); };
  function mostra(l, k) { if (k !== O.k) cambio = performance.now(); sposta(l, k); S.b.tg = S.b.ok(S.b.tg); sincronizza(); el.sotto.classList.remove('entra'); void el.sotto.offsetWidth; el.sotto.classList.add('entra'); piazza(); alto(); }
  const prossimo = (l, capo) => { const v = [...(capo ? [] : [O.k]), ...ogni()].filter(k => l.L.bs[k] && l.L.bs[k].fine !== 'perso' && !l.fatti[k]); return v[0]; };
  function scena1(l) { // monta la scena di uno scontro
    const g = guardie()[l.g], c = l.cam; corrente = l.id; S.stato = 'scontro'; S.g = g; S.cam = { x: c.x, y: c.y, a: c.d * PI2 }; S.mov = null; S.arena = vista.arena(O.m, c.x, c.y, c.d); el.gioco.classList.add('lotta'); el.riga.classList.remove('su'); el.mini.hidden = true; el.sopra.innerHTML = ''; vista.att.clear(); vista.part = []; memoG = {}; const r = Math.min(2, O.ordine.length); const re = repDi(g.x, g.y); void r; suono.musica(g.ids[0] === 'primario' || g.matto != null ? 'primario' : g.tipo === 'boss' || g.mini ? { corsia: 'bossC', mensa: 'bossM', caldaie: 'bossK' }[re] || 'bossC' : re === 'atrio' ? 'corsia' : re, true);
  }
  async function apri(l, nuovo) {
    scena1(l); l.L.ev.splice(0); mostra(l, prossimo(l) ?? +Object.keys(l.L.bs)[0]); S.occupato = true; hud(); misura(); const g = S.g, D = NEMICI[g.ids[0]];
    if (nuovo) { suono.fx(g.tipo === 'boss' || g.mini ? 'boss' : 'incontro'); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.7, t: 0, d: 220 }; if (g.tipo === 'boss' || g.mini) cartello(l.L.foes[0].nome || D.n, D.d); await attendi(g.tipo === 'boss' || g.mini ? 1500 : 320); if (corr() !== l) return; }
    S.occupato = false; hud(); registra(); if (nuovo && l.L.vivi()[0]?.nVivi() > 1) S.M.consigli.mira = (S.M.consigli.mira || 0) + 1; if (nuovo) regole([...new Set(g.ids)].filter(id => NEMICI[id].regola && !S.M.visti.regole?.[id]));
  }
  async function comeGioca() { // la lezione di ogni personaggio, la prima volta che combatte
    if (!S.M.consigli.osp && corr()) { S.M.consigli.osp = 1; T.registra(true); S.occupato = true; const q = (i, b, t) => `<p><span class="seg1">${i}</span><span><b>${b}</b> ${t}</span></p>`; await avviso(`<h2 class="centro">Come si combatte</h2><div class="giu1">${q(gli('fiato', 2.6), 'Il Fiato.', 'Ogni mossa ne costa: i rombi azzurri. Finché ne hai, puoi colpire ancora nello stesso turno.')}${q(gli('tutti', 2.6), 'I turni.', 'Fate un turno a testa, poi tocca a loro. Il tasto in basso passa al prossimo.')}${q(gli('mira', 2.6), 'I numeri.', 'Quello grande è il danno di un tiro normale. Quelli piccoli, dal dado peggiore al migliore. Con uno si manca.')}${q(gli('att', 2.6), 'I nemici.', 'Sopra ognuno c\'è quanto sta per fare, e la faccia di chi vuole colpire.')}</div><p class="nota centro">Tieni premuta una mossa per leggere che cosa fa.</p>`, 'Ho capito'); if (O && corr()) { S.occupato = false; hud(); } return; }
    const c = S.P.chi, mio = COMP.suo(S.P); if (!mio?.guida || S.M.consigli[c] || !corr()) return; S.M.consigli[c] = 1; T.registra(true); S.occupato = true; const [t, h] = mio.guida();
    await avviso(`<p class="ora centro">Tocca a ${esc(nome(S.P))}</p><h2 class="centro">${t}</h2><div>${h}</div><p class="nota centro">Tieni premuta una mossa per leggere che cosa fa.</p>`, 'Ho capito'); if (O && corr()) { S.occupato = false; hud(); }
  }
  async function riprendiLotte() {
    const l = O.lotte.find(q => q.L.bs[O.k]) || O.lotte[0]; await apri(l, false); if (!O || corr() !== l) return; S.occupato = true; for (const q of O.lotte.slice()) for (const k in q.L.bs) if (!q.L.vinto && (q.L.bs[k].fine === 'perso' || eroe(k).hp <= 0)) { await caduto(q, +k); if (!O || !O.lotte.length) return; }
    for (const q of O.lotte.slice()) if (q.L.vinto) { if (corr() !== q) await cambiaLotta(q); await vinta(q, true); if (!O || !O.lotte.length) return; } const c = corr(); if (!c || S.stato !== 'scontro' || prossimo(c) == null) return avanti(); mostra(c, prossimo(c)); S.occupato = false; hud();
  }
  async function cambiaLotta(l, k) { vista.velo = { c: [8, 6, 13], f: 1, t: 0, d: 260 }; scena1(l); mostra(l, k ?? prossimo(l) ?? +Object.keys(l.L.bs)[0]); hud(); misura(); if (O.lotte.length > 1) cartello(nome(S.P), stz(S.P).n); await attendi(420); }

  async function dopo() { // dopo ogni mossa
    const l = corr(), b = S.b; if (!l) return; F.dopoColpo(b); const uc = S.P.stat?.uccisi || 0; conta(O.k, 'finale', uc - (S.P.osp.uc || 0)); S.P.osp.uc = uc; sincronizza(); medaglie(G.contaImprese(S.M, S.P)); if (l.L.vinto) return vinta(l); if (b.fine === 'perso') { await caduto(l, O.k); return O && avanti(); }
    S.occupato = false; S.fretta = false; hud(); registra(); if (!AZ.some(a => b.vivi().some(i => b.puo(a, i)))) { S.occupato = true; hud(); await attendi(300); if (corr() === l && S.b === b) return fine(); }
  }
  async function fine() { // questo ha finito: tocca a un altro, o a loro
    const l = corr(), b = S.b, k = O.k; if (!l) return; S.occupato = true; S.fretta = false; suono.fx('fineturno'); l.fatti[k] = 1; F.amico(b, k); if (!b.fine) l.L.fineEroe(k); if (!(await racconta())) return; sincronizza(); if (l.L.vinto) return vinta(l); if (b.fine === 'perso') await caduto(l, k); if (O) await avanti();
  }
  const scrittaFine = () => { const l = corr(); if (!l) return 'Fine turno'; const k = ogni().filter(i => i !== O.k && l.L.bs[i] && l.L.bs[i].fine !== 'perso' && !l.fatti[i])[0]; if (aTurni()) return `Fine turno<small>${k == null ? 'poi tocca ai nemici' : `poi tocca a ${esc(chiE1(k))}`}</small>`; return k == null ? 'Fine turno' : `Tocca a ${esc(nome(eroe(k)))}`; };
  async function barcolla() { // il Primario a meta' vita: e' il momento di dirgli quello che sapete. true: la partita e' finita
    const l = corr(), e = l && guardie()[l.g]?.ids[0] === 'primario' && l.L.foes.find(f => f.id === 'primario'); if (!e || O.mezza || e.hp <= 0 || e.hp * 2 >= e.max) return false; const chi = l.L.vivi().map(b => +b.k); if (!chi.length) return false; O.mezza = 1; S.occupato = true; sincronizza(); hud(); await attendi(500); const r = await E.mezza(chi); if (!O || !r || O.fase === 'fine') return true;
    if (r.hp) e.hp = Math.max(1, Math.round(e.hp * r.hp)); if (r.dorme) e.dorme = (e.dorme || 0) + r.dorme; if (r.dritto) { l.L.senzaRib = 1; l.L.rib = 0; } if (r.scoperto) l.L.scoperto = 1; if (r.hp || r.dorme) { suono.fx('crit'); scossa(260); } sincronizza(); registra(); return false;
  }
  async function avanti(capo) { // chi viene adesso; capo: si ricomincia dal primo
    if (!O || !O.lotte.length) return; if (await barcolla()) return; const qui = corr(), ord = [...(qui && S.stato === 'scontro' ? [qui] : []), ...O.lotte.filter(l => l !== qui || S.stato !== 'scontro')];
    for (const l of ord) { const k = prossimo(l, capo); if (k == null) continue; if (l === qui && S.stato === 'scontro') mostra(l, k); else await cambiaLotta(l, k); S.occupato = false; S.fretta = false; hud(); registra(); await comeGioca(); if (O && corr() === l) await F.consiglio(k); return; }
    for (const k of ogni()) if (!giu(eroe(k)) && !lottaDi(k) && O.passi[k] > 0 && !O.fermo[k]) return cammini(k);
    for (const l of O.lotte.slice()) { if (!O.lotte.includes(l)) continue; await turnoNemici(l); if (!O || !O.lotte.length) return; }
    O.giro++; O.passi = ogni().map(k => passiDi(eroe(k))); for (const l of O.lotte) l.fatti = {}; registra(); return avanti(true);
  }
  function traditore(l) { // il Tradimento: colpisce la meta', e il Primario si ingrossa perche' ci siano i 5 turni
    const b = l.L.bs[O.sab.k], e = l.L.foes.find(f => f.id === 'primario'); if (b) b.g.tradimento = 1; if (e) { const piu = Math.round(e.max * 0.25); e.max += piu; e.hp += piu; } sincronizza();
  }
  async function matura(l) { // dopo 5 turni il traditore si alza e prende il posto del Primario
    const s = O.sab, t = s?.tradito, k = s?.k; if (!t || s.asceso || !(l.L.bs[k] || l.giu?.[k])) return true; const e = l.L.foes.find(f => f.id === 'primario' && f.hp > 0); if (!e) return true;
    if (++t.turni < 5) { dici(`Tradimento: ancora ${5 - t.turni} turni.`, 2200); return true; }
    s.asceso = 1; const P = eroe(k), chi = CHI[P.chi]; delete l.L.bs[k]; delete V[k]; if (l.giu) delete l.giu[k]; delete l.fatti[k]; P.osp.fuori = 1; P.osp.con = 0;
    O.nuovoP = P.chi; NEMICI.primario.n = `${chi.n}, il Primario`; if (ATL.nemici['matto_' + chi.fig]) ATL.nemici.primario = ATL.nemici['matto_' + chi.fig]; e.asceso = 1; e.sab = t.arma; suono.fx('boss'); scossa(600);
    await avviso(`<div class="follia" style="--cc:${col(P)}">${fac(P, 'enorme')}</div><h2 class="centro">${esc(nome(P))} è il Primario</h2><p class="centro" style="font-size:18px">Il vecchio se n'è andato. Usa le sue mosse e ${esc(t.arma)}. Però si fa male facile: subisce la metà in più.</p>`, 'Addosso');
    if (!O) return false; if (!l.L.vivi().length) { await perso(guardie()[l.g]); return false; }
    if (O.k === k) sposta(l, +l.L.vivi()[0].k); for (const f of l.L.foes) if (f.hp > 0) l.L.vivi()[0].pianifica(f); sincronizza(); facce(); registra(); return true;
  }
  async function turnoNemici(l) {
    if (corr() !== l || S.stato !== 'scontro') await cambiaLotta(l, +Object.keys(l.L.bs)[0]); S.occupato = true; if (!(await matura(l)) || !O) return; el.gioco.classList.add('loro'); hud(); await attendi(180); await SAB.mossa(l.L); if (!O) return; l.L.nemici(); const ok = await racconta(); el.gioco.classList.remove('loro'); if (!ok || !O) return; sincronizza(); for (const k in l.L.bs) if (l.L.bs[k].fine === 'perso') { await caduto(l, +k); if (!O) return; } if (O.lotte.includes(l) && l.L.vinto) await vinta(l, true); else if (O.lotte.includes(l)) { l.fatti = {}; if (l.giu) await resistono(l); }
  }
  const spiegaGiu = P => { const q = (c, n) => `<span class="segni1">${[0, 1, 2].map(i => `<i class="${i < n ? c : ''}"></i>`).join('')}</span>`; return avviso(`${testa(fac(P, 'grande'), 'A terra, ma non è finita', `${nome(P)} tira un dado a ogni giro, senza che tu faccia niente.`)}<div class="giu1"><p>${q('si', 3)}<span><b>Da 10 in su</b>, un segno verde. Con tre si rialza e torna a combattere.</span></p><p>${q('no', 3)}<span><b>Sotto il 10</b>, un segno rosso. Con tre resta a terra fino alla fine dello scontro.</span></p><p>${pezzoDado(DADO.oro, 'picc')}<span><b>Venti:</b> si rialza subito.</span></p><p>${pezzoDado(DADO.rosso, 'picc')}<span><b>Uno:</b> vale due segni rossi.</span></p></div><p class="nota centro">Se vincete prima, si rialza comunque.</p>`, 'Forza'); };
  async function resistono(l) { // chi e' a terra tira da solo, una volta a giro: tre buoni e si rialza, tre cattivi e resta li'. Venti: su subito. Uno: vale doppio
    for (const k of Object.keys(l.giu)) {
      const P = eroe(k), q = l.giu[k]; if (P.hp > 0 || P.osp.fuori || l.L.bs[k]) { delete l.giu[k]; continue; } if (q.ora) { q.ora = 0; continue; } if (q.no > 2) continue; if (!O.cons.giu) { O.cons.giu = 1; S.occupato = true; await spiegaGiu(P); if (!O || !O.lotte.includes(l)) return; } const n = d20(P.Rb); if (n === 20) q.si = 3; else if (n > 9) q.si++; else q.no += n === 1 ? 2 : 1; const su = q.si > 2, giu1 = q.no > 2, file = (x, c) => `<span>${[0, 1, 2].map(i => `<i class="${i < x ? c : ''}"></i>`).join('')}</span>`;
      const d = document.createElement('div'); d.className = 'resiste'; d.style.setProperty('--cc', col(P)); d.innerHTML = `${fac(P)}<div class="ruota">${pezzoDado(DADO[P.chi], 'media gira')}<b class="cifra"></b></div><div class="segni">${file(q.si - (n > 9 ? n === 20 ? 3 : 1 : 0), 'si')}${file(q.no - (n > 9 ? 0 : n === 1 ? 2 : 1), 'no')}</div><p></p>`; el.sopra.append(d); suono.fx('rotola'); await attendi(620);
      const r = d.querySelector('.ruota'); r.firstChild.classList.remove('gira'); r.lastChild.textContent = n; r.classList.add('fermo'); if (n === 20 || n === 1) { r.firstChild.style.setProperty('--y', n === 20 ? DADO.oro : DADO.rosso); vibra(110); } d.querySelector('.segni').innerHTML = file(q.si, 'si') + file(q.no, 'no'); d.lastChild.textContent = su ? 'Si rialza!' : giu1 ? 'Resta a terra' : n > 9 ? 'Resiste' : 'Cede'; d.lastChild.className = su || n > 9 ? 'si' : 'no'; suono.fx(su ? 'premione' : n > 9 ? 'posa' : 'no'); await attendi(su || giu1 ? 1200 : 850); d.remove(); if (!O || !O.lotte.includes(l)) return;
      if (n === 20) conta(k, 'venti'); if (n === 1) conta(k, 'uno'); if (giu1) P.osp.feri = 1; if (su) { delete l.giu[k]; P.osp.feri = 0; P.hp = Math.max(1, Math.ceil(P.hpMax / (n === 20 ? 2 : 4))); l.L.entra(+k, P); if (grosso(guardie()[l.g])) potere(l.L, +k, guardie()[l.g]); l.fatti[k] = 0; l.L.ev.splice(0); sincronizza(); suono.fx('rialzati'); } facce(); registra();
    }
  }
  function cammini(k) { // chi e' lontano fa i suoi passi mentre gli altri combattono
    lascia(); attiva(k); piazza(); S.occupato = false; alto(); pannello(); mini(); registra(); if (!O.cons.corri) { O.cons.corri = 1; dici(`Tu sei lontano: hai ${O.passi[k]} passi, poi tocca ai nemici.`, 3600); }
  }
  const lascia = () => { S.stato = 'esplora'; S.b = S.vis = S.arena = S.g = null; corrente = null; vista.amica = null; vista.att.clear(); el.sopra.innerHTML = ''; el.gioco.classList.remove('lotta', 'loro'); el.mini.hidden = false; };
  const vicina = () => O.lotte.find(l => passiTra(S.P.pos, l.cam) <= 3);
  async function entraInLotta(l, k) { const P = eroe(k); P.pos = { ...l.cam }; l.L.entra(k, P); if (grosso(guardie()[l.g])) potere(l.L, k, guardie()[l.g]); l.fatti[k] = 0; O.passi[k] = 0; suono.fx('arriva'); await cambiaLotta(l, k); l.L.ev.splice(0); sincronizza(); cartello(nome(P), 'Arriva a dare una mano.'); S.occupato = false; hud(); registra(); }
  azioni.fermo = async () => { if (S.occupato) return; O.passi[O.k] = 0; O.fermo[O.k] = 1; S.occupato = true; await avanti(); };
  azioni.corri = async () => {
    if (S.occupato) return; const l = O.lotte.map(q => [q, strada(O.m, S.P.pos.x, S.P.pos.y, q.cam.x, q.cam.y)]).filter(q => q[1]?.length).sort((a, b) => a[1].length - b[1].length)[0]; if (!l) return dici('Da qui non sai come arrivarci.'); await cammina(l[1]);
  };
  async function caduto(l, k) { // uno e' a terra
    const P = eroe(k); P.hp = 0; l.L.esce(k); const g = guardie()[l.g], finita = !l.L.vivi().length; if (!finita) (l.giu ||= {})[k] = { si: 0, no: 0, ora: 1 }; if (finita) { O.lotte = O.lotte.filter(q => q !== l); g.resto = l.L.foes.filter(e => e.hp > 0).map(e => e.id); if (g.resto.length) g.ids = g.resto; } registra(); suono.fx('sconfitta'); V[k] && (V[k].hp = 0); facce(); cartello(nome(P), 'È a terra.'); await attendi(1200); if (l.L.vivi().length) { if (O.k === k) mostra(l, prossimo(l) ?? +Object.keys(l.L.bs)[0]); return; }
    if (O.divisi && finita) { const s = O.st[P.osp.casa]; P.hp = Math.ceil(P.hpMax / 2); P.pos = { x: s.cx, y: s.cy, d: 0 }; P.osp.st = s.i; O.oro = Math.max(0, O.oro - 10); dici(`${nome(P)} si risveglia all'ingresso del reparto. Mancano 10 monete.`, 3600); }
    if (!vivi().length) return perso(g); if (corr() == null || corrente === l.id) lascia(); if (!O.lotte.length) { attiva(vivi()[0]); piazza(); S.occupato = false; alto(); pannello(); mini(); musica(); dici(`${nome(P)} è rimasto là. Andate a prenderlo.`, 3600); registra(); }
  }
  async function vinta(l, inFila) { // scontro vinto
    const g = guardie()[l.g], b = S.b, chi = Object.keys(l.L.bs).map(Number); S.occupato = true; hud(); await attendi(240); if (!O || S.b !== b) return; suono.fx('vinto'); const rep = O.st[g.st].rep, capo = g.tipo === 'boss', oro0 = O.oro; let oro = 0;
    for (const k of chi) { const P = eroe(k); if (P.hp <= 0) P.hp = 1; O.oro = oro0; const r = G.dopoScontro(P, { ...g, premio: null }); oro = Math.max(oro, r.oro); P.hp = Math.min(P.hpMax, P.hp + (ha('sbarra') ? 0 : ha('carbone') ? 11 : 6)); medaglie(G.contaImprese(S.M, P)); if (capo) medaglie(G.maestria(S.M, P)); }
    oro = Math.round(oro * 0.6); // la borsa e' in comune: con le monete della cantina si comprerebbe tutto
    const alzati = []; for (const k of ogni()) if (giu(eroe(k)) && !eroe(k).osp.fuori && stessa(eroe(k), { pos: l.cam })) { rialza(k); alzati.push(k); } O.oro = oro0 + oro; g.fatta = true; O.vinte++; O.ultimo = g.matto != null ? O.ultimo : g.ids[0]; F.scatta(1); if (!capo && !g.mini) O.dalCapo++; O.lotte = O.lotte.filter(q => q !== l); esperienza(capo ? 40 : 14);
    for (const k of chi) if (eroe(k).chi === 'dottore') { const ids = pezziDi(eroe(k), g.ids); if (ids.length) O.premi.push({ k, tavolo: ids }); }
    dici(`+${oro} monete, +${capo ? 40 : 14} esperienza${ha('sbarra') ? '' : `, +${ha('carbone') ? 11 : 6} vita a testa`}`, 2400); await attendi(capo ? 900 : 420); if (!O) return; if (g.ids[0] === 'primario') return finale('dimessi'); const s = O.st[g.st]; s.fatto = 1; if (capo && s.tipo === 'capo') capoCaduto(s, rep); if (g.mini) { const c = O.m.cose.find(q => q.t === 'pulsante' && q.st === g.st); if (c) { c.acc = 2; s.acc = 2; } }
    if (O.lotte.length) { if (g.matto != null) { await F.torna(g); if (!O) return; } if (!inFila) return avanti(); return; } lascia(); if (giu(S.P)) attiva(vivi()[0]); else attiva(O.k); for (const k of vivi()) eroe(k).osp.con = O.insieme && stessa(eroe(k), S.P) ? 1 : 0; piazza(); S.occupato = false; guarda(O.m, S.P.pos.x, S.P.pos.y); alto(); pannello(); mini(); musica(); misura(); registra(); if (g.matto != null) await F.torna(g); if (capo) await E.caduto(rep); if (alzati.length && !O.fatti.filo && caso(O.R) < 0.5) { const k = alzati[0]; await avviso(`${testa(ritratto('nemici', 'primario', 1.3), 'Mentre era a terra', `${nome(eroe(k))} ha sentito qualcuno sedersi accanto.`)}<p style="font-size:18px" class="battuta">«Riposi, riposi. Ci penso io, a lei.»</p>`, 'Chi era?'); await F.sale(k, 1); if (!O || S.stato !== 'esplora') return; }
    if (O.fase === 'mini' && REPARTI.every(r => boss(r).acc === 2)) return apriDirezione(); if (O.fase === 'pulsanti' && !O.cons.divisi) return spiegaPulsanti(); prossimoPremio();
  }
  const ALIAS = { camice: 'spettro', barella: 'armatura', inserviente: 'prima', minestrone: 'occhi', sugo: 'cera', macedonia: 'fungo', fuochista: 'capomastro' }, pezziDi = (P, ids) => [...new Set(ids.map(i => PEZZI[i] ? i : ALIAS[i]))].filter(i => i && PEZZI[i] && !P.innesti.includes(i) && !(P.rifiutati || []).includes(i)).slice(0, 2);
  function capoCaduto(s, rep) {
    O.capi[rep] = 1; O.ordine.push(rep); O.dalCapo = 0; O.presi = 0; piani(); E.aggiungi({ corsia: 'morta_caposala', mensa: 'morta_gelatina', caldaie: 'morta_drago' }[rep]); O.appena = 'boss'; O.dormono = 0; O.conto = 0; s.acc = 0; O.m.cose.push({ x: s.cx, y: s.cy, st: s.i, t: 'pulsante', acc: 0 }); O.gettoni++; O.premi.push({ scegli: 1, T: { t: 'boss' }, n: `Il tesoro del boss: ${NEMICI[REP[rep].capo].n}` }); if (O.ordine.length === 3) O.fase = 'pulsanti';
  }

  // ================= I TRE PULSANTI =================
  async function spiegaPulsanti() {
    O.cons.divisi = 1; let su = 0; for (const k of vivi()) su += cura(k, Math.ceil(eroe(k).hpMax * 0.75) - eroe(k).hp); await avviso(`${testa(ritratto('mondo', 'pulsante', 2), 'Tre pulsanti', 'Ne avete lasciato uno in ogni stanza dei boss.')}<p style="font-size:18px">Da qui vi dividete: uno a testa. Chi arriva al suo lo tiene premuto e aspetta gli altri. Quando sono premuti tutti e tre, succede qualcosa.${vivi().length > 3 ? ' Chi resta senza pulsante accompagna un altro, e combatte con lui.' : ''}</p><p>Ognuno ha il suo tasto «Vai al pulsante». Per cambiare personaggio tocca la sua faccia.</p>${su ? '<div class="cambia"><p class="su">' + gli('spunta', 1.8) + '<span>Prima vi fasciate: adesso avete tutti almeno tre quarti della vita.</span></p></div>' : ''}`, 'Dividiamoci'); O.insieme = false; for (const P of O.eroi) P.osp.con = 0; pannello(); registra(); prossimoPremio();
  }
  async function pulsante(c, s) {
    if (O.fase === 'giro') return dici('Non succede niente: ce n\'è uno per ogni boss, e vanno tenuti premuti tutti e tre.', 3600); if (O.fase !== 'pulsanti') return dici('Ha già fatto il suo dovere.'); if (c.acc) return dici('È già premuto.');
    c.acc = s.acc = 1; c.k = O.k; S.P.osp.preme = s.i; S.P.pos.d = S.P.pos.d; suono.fx('clic'); vibra(60); scossa(160); registra(); const l = O.m.cose.filter(q => q.t === 'pulsante' && !q.acc); mini();
    if (l.length) { dici(`${nome(S.P)} tiene premuto. ${l.length === 1 ? 'Ne manca uno' : 'Ne mancano due'}.`, 2600); const k = vivi().find(i => eroe(i).osp.preme == null); if (k != null) { S.occupato = true; await attendi(1300); S.occupato = false; O.insieme = false; attiva(k); piazza(); alto(); pannello(); mini(); } return; }
    S.occupato = true; O.fase = 'mini'; cartello('Clac', 'Tutti e tre insieme.'); suono.fx('boss'); scossa(600); await attendi(1500); S.occupato = false; await avviso(`${testa(ritratto('nemici', 'tirocinante', 1.6), 'Non eravate soli', 'Da ogni pulsante esce qualcosa.')}<p style="font-size:18px">${vivi().length > 3 ? 'Uno per stanza: chi non teneva un pulsante aiuta il più vicino.' : 'Uno a testa: nessuno può aiutare gli altri.'} Fate un turno ciascuno, nelle tre stanze, poi tocca a loro.</p>`, 'Fatevi sotto');
    return partonoMini();
  }
  async function partonoMini() {
    S.occupato = true; const bott = O.m.cose.filter(z => z.t === 'pulsante'), con4 = {}; for (const k of vivi()) if (!bott.some(q => q.k === k)) { const q = [...bott].sort((a, b) => passiTra(eroe(k).pos, eroe(a.k).pos) - passiTra(eroe(k).pos, eroe(b.k).pos))[0]; if (q) (con4[q.k] ||= []).push(k); } for (const q of bott) { const st = O.st[q.st], P = eroe(q.k), g = { x: q.x, y: q.y, st: q.st, ids: [REP[st.rep].mini], tipo: 'normale', mini: 1 }; guardie().push(g); nuovaLotta(g, [q.k, ...(con4[q.k] || [])], { ...P.pos }); P.osp.preme = null; } O.passi = ogni().map(() => 0); const l0 = O.lotte[0]; await apri(l0, true);
  }
  function apriDirezione() { O.fase = 'direzione'; O.divisi = 0; const k = O.co.find(q => q.t === 'sigillo'); if (k) { O.m.c[k.y * O.m.w + k.x] = 0; k.ap = 1; buia(); } O.insieme = true; suono.fx('porta'); scossa(500); for (const k of ogni()) if (!eroe(k).osp.fuori) { eroe(k).osp.feri = 0; cura(k, Math.ceil(eroe(k).hpMax / 2)); } avviso(`${testa(ritratto('nemici', 'primario', 1.4), 'La Direzione è aperta', 'A nord dell\'Atrio. Il Primario vi aspetta dal 1978.')}<p style="font-size:18px">Tocca la catena vicino alle facce per ritrovarvi tutti insieme.</p><div class="cambia"><p class="su">${gli('spunta', 1.8)}<span>Vi sedete un momento: metà della vita a testa, e chi era a terra si rialza.</span></p></div>`, 'Andiamo').then(() => { O.insieme = false; pannello(); registra(); prossimoPremio(); }); }

  // ================= COME VA A FINIRE =================
  async function perso(g) { if (g?.matto != null) SAB.batte(g.matto); const tr = SAB.asceso(); if (tr) SAB.batte(O.sab.k); S.occupato = true; suono.musica(null); vista.velo = { c: [60, 5, 15], f: 1, t: -900, d: 1 }; const suoi = tr || g?.matto != null || O.eroi.every(P => P.osp.fuori); cartello(suoi ? 'Convinti' : 'Ricoverati', suoi ? 'Uno alla volta.' : 'Tutti quanti.'); await attendi(2100); finale(suoi ? 'suoi' : 'ricoverati'); }
  function finale(come) {
    if (SAB.vince(come)) come = 'sabotatore';
    const D = FINALI[come], o = O, A1 = S.M.osp ||= { finali: {}, partite: 0 }, nuovo = !A1.finali[come]; A1.finali[come] = (A1.finali[come] || 0) + 1; A1.partite++; if (come === 'primario') A1.primario = o.eroi[o.nuovo ?? 0].chi; else if (D.buono && come !== 'fuga') A1.primario = null; if (come === 'ricoverati') A1.ricoverati = o.eroi.map(nome);
    butta(); lascia(); O.fase = 'fine'; S.stato = 'finita'; S.occupato = false; suono.musica(D.buono ? 'osteria' : null); suono.fx(D.buono ? 'vinto' : 'sconfitta'); vista.velo = null; el.alto.hidden = true; el.squadra.hidden = true; el.mini.hidden = true; const G1 = E.segreto();
    foglio(`<div class="spazio"></div>${nuovo ? '<p class="ora">Finale nuovo</p>' : ''}<h2 class="gran">${esc(D.n)}</h2><p style="font-size:18px">${esc(D.t)}</p><div class="chi3 solo">${o.eroi.map((P, k) => `<span style="--cc:${col(P)}">${come === 'primario' && k === o.nuovo ? `<span class="camice1">${fac(P)}</span>` : fac(P)}<b>${esc(nome(P))}</b>${P.osp.paz ? F.pip(P.osp.paz) : ''}</span>`).join('')}</div>${o.diario.length ? `<h3>Che cosa avete combinato</h3><div class="fatti1">${o.diario.map(id => `<span>${esc(FATTI[id].n)}</span>`).join('')}</div>` : ''}
    <div class="conti"><span>Livello</span><span>${o.liv}</span><span>Stanze viste</span><span>${o.viste} su ${o.st.length}</span><span>Scontri vinti</span><span>${o.vinte}</span><span>Boss</span><span>${o.ordine.length} su 3</span><span>Telefonate</span><span>${o.chiamate || 0}</span><span>Missioni</span><span>${(o.mis || []).filter(m => m.ok).length} su ${o.eroi.length}</span><span>Pazienti usciti</span><span>${o.liberati || 0}</span><span>Indizi sul Primario</span><span>${o.indizi.length} su 3</span></div>${o.indizi.length < 2 ? `<p class="nota">Stavolta il Primario era un altro: a ogni partita cambia, e cambiano le stanze, le scelte e le voci.</p>` : `<p class="nota">${esc(G1.n)}. La prossima volta sarà un altro.</p>`}${E.album(S.M)}<button class="tasto forte" data-a="ospFinito" autofocus>Fine</button><div class="spazio"></div>`);
  }
  azioni.ospFinito = () => { esci(); S.foglio = null; chiudi(); T.registra(true); osteria(); if (el.gioco.dataset.apri === 'ospedale') inizio(); };

  // ================= COME SI RACCONTA =================
  const TUTTI = new Set('amicoNo '.concat('ferita manca muore fonde stato congelato immune guardia cura paga tuoStato resisti nemico ahi schivi riflesso malanno segno salta arriva rinasce sana guardiaN intento turno fase rialzati nemico1 nemico20 ribalta interessi').split(' '));
  const zitto = e => e.chi != null && e.chi !== O.k && !TUTTI.has(e.t), vis = e => V[e.chi] || S.vis, di = e => corr()?.L.bs[e.chi] || S.b;
  const colonna = k => { const n = el.squadra.children[k], r = el.scena.getBoundingClientRect(); if (!n) return vista.W / 2; const q = n.getBoundingClientRect(); return (q.left + q.width / 2 - r.left) / vista.px; }, largo = e => e.chi != null ? colonna(e.chi) * 2 : vista.W, basso = e => vista.H * (['ahi', 'cura', 'paga', 'guardia', 'malanno', 'tuoStato', 'schivi', 'riflesso', 'resisti', 'fiato'].includes(e.t) ? 1.12 : 1);
  const mira = (r, m) => { const l = corr(); if (!r || !l || r.ber == null) return ''; const q4 = tav() ? vedenti(l) : null, dd = (q4 ? q4.length : S.P.osp.paz >= 4) && r.m?.d20 ? `<span class="ruota vd"${q4 ? ` data-per="${q4.join(' ')}"` : ''}>${pezzoDado(r.m.d20 === 20 ? DADO.rosso : r.m.d20 === 1 ? DADO.oro : DADO.nero, 'mini')}<b class="cifra">${r.m.d20}</b></span>` : ''; return dd + mira0(r, m, l); }, mira0 = (r, m, l) => { if (m?.tutti && Object.keys(l.L.bs).length > 1) return gli('tutti', 1.8); const P = eroe(r.ber); return Object.keys(l.L.bs).length > 1 && P ? `<img class="fac mini" src="${FAC[P.chi]}" alt="contro ${esc(nome(P))}" style="--cc:${col(P)}">` : ''; };
  const vedenti = l => matti(4, Object.keys(l?.L.bs || {}).map(Number)); // chi, in questo scontro, vede dietro il paravento
  const nascosto = e => !!NEMICI[e.id].paravento && (tav() || S.P.osp.paz < 4) && !corr()?.L.scoperto, velato = (e, si, no) => { const l = nascosto(e) && tav() ? vedenti(corr()) : []; return l.length ? `<div data-per="${l.join(' ')}">${si()}</div><div data-tranne="${l.join(' ')}" hidden>${no}</div>` : no; };
  const forbice = a => { const q = memoG[[corrente, O.k, a].join()]; return q?.forb ? ` <small class="forb">${q.forb}</small>` : ''; }; // dal dado peggiore al migliore
  function gamma(b, a, i, m) { // quanto fa di solito questa mossa
    if (!(b instanceof ScontroS)) return m.d; const kk = [corrente, O.k, a].join(), key = [i, b.turno, b.f.azioni, b.foes.map(e => e.hp + '/' + (e.st.crepa || 0) + '/' + (e.st.congelato || 0)).join('_'), JSON.stringify(b.st), b.L.rib, m.d].join('|'), q = memoG[kk]; if (q && (q.key === key || S.occupato)) return q.v; let v = m.d; let forb = ''; try { const g = b.gamma(a, i, m); if (g) { v = g[2]; if (g[0] !== g[1]) forb = `${g[0]}-${g[1]}`; } } catch (e) { console.error(e); } memoG[kk] = { key, v, forb }; return v;
  }
  function dadino(n, riga, x, y, cls = '') { const d = document.createElement('div'); d.className = 'dadino ' + cls; d.style.cssText = `left:${x * vista.px}px;top:${y * vista.px}px`; d.innerHTML = `${pezzoDado(riga, 'gira')}<b class="cifra"></b>`; el.sopra.append(d); return d; }
  const grido = (t, s, cls) => { const d = document.createElement('div'); d.className = 'grido ' + cls; d.innerHTML = `${pezzoDado(cls === 'oro' ? DADO.oro : DADO.rosso, 'grande')}<b class="cifra">${s}</b><strong>${esc(t)}</strong>`; el.sopra.append(d); setTimeout(() => d.remove(), 1150); };
  const ritratto0 = COMP.storie.creatura;
  Object.assign(COMP.storie, {
    async creatura(e, ...a) { if (S.O) { const [x, y] = cen(e.i); numero(x, y - 34, 'attacca il ritratto', '#ff9d7a', 'picc'); await attendi(140); } return ritratto0(e, ...a); },
    async d20(e, v, W, H) {
      const P = eroe(e.chi), n = e.n, buono = e.rib ? 21 - n : n; if (n === 20) conta(e.chi, 'venti'); if (n === 1) conta(e.chi, 'uno'); if (e.altro) { const q = dadino(e.altro, DADO.nero, Math.max(30, Math.min(vista.W - 40, colonna(e.chi))) + 30, H * 0.8); setTimeout(() => { q.firstChild.classList.remove('gira'); q.lastChild.textContent = e.altro; q.classList.add('fermo', 'scarto'); }, 330); setTimeout(() => q.remove(), 1100); } const x = Math.max(30, Math.min(vista.W - 16, colonna(e.chi))), d = dadino(n, DADO[P.chi], x, H * 0.86); const v1 = (O.colpi = (O.colpi || 0) + 1) > 15 ? 0.55 : 1; suono.fx('dado'); await attendi(330 * v1); d.firstChild.classList.remove('gira'); d.lastChild.textContent = n; d.classList.add('fermo');
      if (buono === 20) { d.remove(); suono.fx('raro'); vibra(80); if (!vista.quieto) vista.velo = { c: [255, 226, 140], f: 0.5, t: 0, d: 380 }; grido('Critico!', n, 'oro'); await attendi(560); } else if (buono === 1) { d.remove(); suono.fx('bug'); vibra(140); grido('Fallimento totale', n, 'rosso'); scossa(260); await attendi(760); } else { const peggio = e.altro && (e.rib ? e.altro < n : e.altro > n); numero(x, H * 0.86 + 22, `${e.rib ? `capovolto: vale ${buono} · ` : e.altro ? peggio ? 'svantaggio · ' : 'vantaggio · ' : ''}danni ${resa(buono, e.a, P.chi)}%`, e.rib || peggio ? '#ff9d7a' : '#e8e0d0', 'picc'); await attendi(110); setTimeout(() => d.classList.add('via'), 520); setTimeout(() => d.remove(), 760); }
    },
    async fallito() { await attendi(60); },
    async preso(e) { const [x, y] = cen(e.i); numero(x, y - 30, 'preso lo stesso!', '#fbc447', 'picc'); await attendi(160); },
    async amico(e, v, W, H) { const [x, y] = cen(e.i), t = tav(), fa = () => suono.fx('sussurro'); if (T.TAV?.sussurra) T.TAV.sussurra(e.chi, 0, 0, fa); else fa(); numero(x, y - 26, t ? `<span data-per="${e.chi}">l'amico</span>` : 'l\'amico', '#dd9be0', 'picc'); if (t) T.TAV.segreti(); await attendi(200); },
    async amicoNo(e) { const t = tav(); if (V[e.a]) V[e.a].hp = e.hp; suono.fx('ahi', e.n); numero(colonna(e.a), vista.H * 0.9, '-' + e.n + (t ? `<span data-per="${e.chi}"> l'amico!</span>` : ''), '#dd9be0'); if (t) T.TAV.segreti(); dici(t ? `Qualcosa colpisce ${chiE1(e.a)}. Lì non c'era nessuno.` : `L'amico di ${nome(eroe(e.chi))} ha sbagliato persona.`, 1800, true); facce(); await attendi(420); },
    async nemico1(e, v, W, H) { const [x, y] = cen(e.i), d = dadino(1, DADO.rosso, x, y - 14); d.firstChild.classList.remove('gira'); d.lastChild.textContent = 1; d.classList.add('fermo'); suono.fx('vuoto'); numero(x, y + 12, 'il suo dado fa uno: niente', '#98c3ec', 'picc'); await attendi(620); d.remove(); },
    async nemico20(e, v, W, H) { const [x, y] = cen(e.i), d = dadino(20, DADO.nero, x, y - 14); d.firstChild.classList.remove('gira'); d.lastChild.textContent = 20; d.classList.add('fermo', 'chiaro'); suono.fx('crit'); numero(x, y + 12, 'fa venti!', '#ff8f7a', 'picc'); await attendi(420); setTimeout(() => d.remove(), 300); },
    async ribalta() { S.fretta = false; suono.fx('boss'); scossa(600); await avviso(`${testa(ritratto('nemici', 'primario', 1.5), 'Gira il tavolo', '«Da adesso si gioca con le mie regole.»')}<p style="font-size:18px">I dadi valgono al contrario: l'1 è un critico, il 20 è un fallimento.</p>`, 'Bara'); },
  });
  const A = { S, el, vista, suono, vibra, attendi, chiedi, avviso, diUno, testa, icona, prova, eroe, nome, fac, col, vivi, con, ferisci, cura, dici, cartello, scossa, ritratto, T, facce, dai: q => dai(q), trappole: () => trappole(), segnaBoss: r => segnaBoss(r), inAtrio: () => inAtrio(), via1: () => via1(), ferisciTutti: n => { for (const i of con()) ferisci(i, n); }, conta: (k, t, n) => conta(k, t, n), lancia: (q, n, f) => lancia(q, n, f), illumina: s => illumina(s), alto: () => alto(), pannello: () => pannello(), mini: () => mini(), piazza, attiva, registra, combatti, imboscata, prossimoPremio, dopoCosa, esperienza, finale, figura: P => CHI[P.chi].fig, get O() { return O; } };
  const VIA = via({ tav: () => !!T.TAV?.turni, get O() { return O; }, eroe, vivi, guardie, chiE1, esc, foglio });
  const F = follia(A), E = eventi(A), SAB = sabota(A); A.F = F; A.E = E; A.SAB = SAB; Object.assign(A, { pezzoDado, d20: () => 1 + Math.floor(Math.random() * 20), DADO }); A.TEL = telefonata(A); A.rispondi = v => risposta?.(v);
  // tenere premuta la freccia in avanti: si continua a camminare finche' non succede qualcosa
  let tengo = 0; el.sotto.addEventListener('pointerdown', e => { if (!S.O || !e.target.closest('[data-tieni]')) return; const io = ++tengo; setTimeout(async () => { while (tengo === io && S.O && S.stato === 'esplora' && el.foglio.hidden) { if (S.occupato || S.mov) { await new Promise(r => setTimeout(r, 16)); continue; } if (!(await passo(1, true))) break; } }, 260); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) addEventListener(n, () => { tengo++; });

  return { FAC, copia, tieniCopia, get haCopia() { return !!leggi('T'); }, tieniTurno, filo, get passiOra() { return inGiro() && O.tur && O.k === O.tur.k && el.foglio.hidden ? O.tur.n : null; }, banco, scaffale, inizio, zona, fotogramma, musica, alto, pannello, mini, mappa, puo, passato, combatti, tocca, facce, sincronizza, nascosto, velato, mira, gamma, forbice, dote, patto, preso, scrittaFine, dopo, fine: premuto, zitto, vis, di, largo, basso, registra, molla, dopoPremio, fascia, linguette, schedaD20, esci, leggi, nuova, entra, saltaAiPulsanti, get O() { return O; }, get C() { return C; }, attiva, avanti, prova, esperienza, prossimoPremio, finale, TARA, F, E, calma };
}
