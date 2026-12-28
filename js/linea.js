// In due da due telefoni. Uno crea la stanza e dice il codice, l'altro si unisce: tutti e due hanno la partita intera, e la giocano uguale.
// Chi ha aperto (l'oste) decide l'ordine: ogni mossa ha un numero, l'altro telefono la rifà uguale e vede le stesse cose. Prima di ogni mossa si confronta
// un'impronta della partita: se non torna, l'oste manda la partita intera e ci si riallinea. Ognuno tiene davanti il suo personaggio.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { PERSONAGGI } from './personaggi.js';
import { aggancia } from './motore.js';
import { SUOI, compagno, squadra, radice, Lotta } from './due.js';
import { corto, aChi } from './indue.js';
import { guardiaA, cosaA, cella, DIR, strada } from './mappa.js';
import { NEMICI } from './nemici.js';
import { guadagna } from './livelli.js';
import { punta as puntaSu } from './forme.js';
import { nomePiano } from './luoghi.js';
import { CASA, pulito } from './porta.js';
import { caso } from './caso.js';
import { VERSIONE, REGOLE } from './regole.js';
import { esc, ico, scheda, cartaPotere } from './testi.js';
import { CAR, acceso, daMettere, metti } from './car.js';
import { scambia } from './oste.js';

export const SITO = 'feccia.giancarlo-zocco00.workers.dev';
const sigla = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const memo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { } return null; };
const POSTO = 'feccia.linea', LETTERE = 'bcdfghjkmnpqrstvwxz23456789', CODICE = new RegExp(`^[${LETTERE}]{5}$`), nuovoCodice = () => { let t = ''; while (t.length < 5) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 243) t += LETTERE[b % 27]; } return t; }; // corto, da dire a voce: niente vocali, niente lettere che si confondono coi numeri
const leggiCodice = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5);

// ================= LA STANZA =================
// Il filo tra i due telefoni. Dentro passano solo mosse, stato del gioco, consigli e chat: nessun nome, nessun account, e niente resta sul server.
function stanza({ arriva, cambia }) {
  let codice = '', io = '', ws = null, aperta = false, mia = {}, timer = 0, prove = 0, oste = false, risposta = null, chiave = memo('feccia.linea.chiave'), sentito = 0; const gente = new Map();
  if (!chiave) { chiave = sigla(32); memo('feccia.linea.chiave', chiave); }
  const spedisci = m => { if (aperta) try { ws.send(JSON.stringify(m)); } catch { } }, dico = () => { timer = 0; spedisci({ k: 'p', x: mia }); };
  function collega() {
    if (!codice || ws && ws.readyState < 2) return; let w; try { w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/stanza/${codice}?io=${io}`); } catch { ws = null; return; }
    const lento = setTimeout(() => { if (ws === w && !aperta) try { w.close(); } catch { } }, 9000); // una linea che non risponde si butta e si riprova
    w.onopen = () => { if (ws !== w) return; clearTimeout(lento); aperta = true; prove = 0; sentito = performance.now(); if (oste) spedisci({ k: 'oste', c: chiave }); dico(); cambia(); };
    w.onmessage = ({ data }) => {
      sentito = performance.now();      if (data === 'pong' || ws !== w) return; let m; try { m = JSON.parse(data); } catch { return; }
      if (m.k === 'chi') return dico(); if (m.k === 'oste') { risposta?.(m.ok); risposta = null; return; }
      if (m.k === 'p' && m.x && typeof m.x === 'object') { gente.set(m.da, { x: m.x, t: performance.now() }); return cambia(); } if (m.k === 'v') { gente.delete(m.da); return cambia(); }
      if (m.k === 'e') arriva(m.t, m.x, m.da);
    };
    w.onclose = e => { clearTimeout(lento); if (ws !== w) return; aperta = false; ws = null; gente.clear(); cambia(); if (codice) setTimeout(collega, e.code === 4000 ? 4000 : Math.min(6000, 400 * 2 ** prove++)); };
  }
  const butta = () => { const w = ws; ws = null; if (aperta) { aperta = false; gente.clear(); cambia(); } try { w?.close(); } catch { } collega(); }; // una linea morta non sempre se ne accorge: si lascia lì e se ne apre un'altra
  setInterval(() => { if (!aperta) return; const z = performance.now() - sentito; if (z > 9000) butta(); else if (z > 4000) try { ws.send('ping'); } catch { } }, 1500);
  const torna = () => { if (!codice || document.hidden) return; prove = 0; if (!aperta) return collega(); const t = performance.now(); try { ws.send('ping'); } catch { } setTimeout(() => { if (aperta && sentito < t) butta(); }, 2500); }; // si torna sul gioco dopo aver guardato altro: la linea c'è ancora davvero?
  addEventListener('online', torna); document.addEventListener('visibilitychange', torna); addEventListener('pageshow', torna);
  return {
    get codice() { return codice; }, get aperta() { return aperta; }, get io() { return io; }, get link() { return codice ? `${location.origin}/?stanza=${codice}` : ''; }, gente,
    async apri(c) { this.chiudi(); codice = c || nuovoCodice(); io = sigla(12); oste = true; const ok = new Promise(r => { risposta = r; setTimeout(() => r(null), 9000); }); collega(); const v = await ok; if (!v) { this.chiudi(); throw new Error(v == null ? 'linea' : 'altrui'); } return codice; },
    entra(c) { this.chiudi(); codice = c; io = sigla(12); oste = false; collega(); },
    chiudi() { const w = ws; codice = ''; ws = null; aperta = false; oste = false; mia = {}; gente.clear(); try { w?.close(); } catch { } },
    scheda(o) { mia = { ...mia, ...o }; for (const k in mia) if (mia[k] == null) delete mia[k]; if (!timer) timer = setTimeout(dico, 25); },
    manda: (t, x) => spedisci({ k: 'e', t, x }), cade: () => butta() // cade: per le prove
  };
}
// Da testo a pacchetto e ritorno: una partita intera sta in pochi bocconi
async function stringi(s) { let b = new TextEncoder().encode(s), z = 0; if (window.CompressionStream) try { b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); z = 1; } catch { } let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return [btoa(t), z]; }
async function allarga(d, z) { let b = Uint8Array.from(atob(d), c => c.charCodeAt(0)); if (z) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); return new TextDecoder().decode(b); }

// ================= LA CHAT =================
// È quella del tavolo dell'ospedale (feccia/chiacchiere/), con titolo e scritte da fuori: chi gioca si scrive senza uscire dal gioco. La tiene l'oste, che mette in fila i messaggi;
// l'altro lascia i suoi nella propria scheda della stanza, finché l'oste non li ha presi. Restano sui due telefoni finché la pagina è aperta.
const LUNGO = 200, TIENE = 60, FUMETTO = '<svg viewBox="0 0 12 11" aria-hidden="true"><path d="M1 1h10v7H6v1H5v1H3V8H1z"/><path class="righe" d="M3 3h6v1H3zM3 5h4v1H3z"/></svg>';
const ripulisci = t => String(t ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LUNGO);
// di: { stanza(), oste(), dillo(pacco), scheda(cose), chi(), colore(chi), suona(), cambia(), titolo, vuota, scrivi }
function chiacchiere(di) {
  const TIT = di.titolo || 'Chat del tavolo', VUOTA = di.vuota || 'Ancora niente. Qui vi scrivete tra voi: il Primario non legge.', SCRIVI = di.scrivi || 'Scrivi agli altri';
  let l = [], n = 0, attesa = [], nuovi = 0, d = null, bolla = 0, chiesto = 0, k = 0, caricata = '';
  const posto = () => 'feccia.chat.' + (di.stanza() || 'qui'), salva = () => { try { sessionStorage.setItem(posto(), JSON.stringify({ n, l })); } catch { } };
  function carica() { const p = posto(); if (caricata === p) return; caricata = p; l = []; n = 0; try { const v = JSON.parse(sessionStorage.getItem(p) || 'null'); if (v && Array.isArray(v.l)) { l = v.l.map(buono).filter(Boolean); n = l.length ? l[l.length - 1].n : 0; } } catch { } }
  const buono = m => { const t = ripulisci(m?.t); return t && Number.isFinite(m.n) ? { n: m.n, id: String(m.id || '').slice(0, 90), c: typeof m.c === 'string' ? m.c.slice(0, 12) : null, s: ripulisci(m.s).slice(0, 14) || 'Amico', t } : null; };
  const mio = m => { if (m.mio) return true; const io = di.chi(); return m.id.startsWith(io.io + ':') || !!io.chi && m.c === io.chi && m.s === io.nome; }; // chi ricarica la pagina cambia sigla, ma resta lui
  function metti(m) { l.push(m); if (l.length > TIENE) l.splice(0, l.length - TIENE); n = Math.max(n, m.n); attesa = attesa.filter(x => x.id !== m.id); }
  function arrivati(q) { // messaggi appena entrati nella lista
    salva(); if (d) return disegna(); const altri = q.filter(m => !mio(m)); if (!altri.length) return; nuovi += altri.length; di.cambia(); di.suona(); mostra(altri[altri.length - 1], altri.length);
  }

  // ---- l'oste: mette in fila
  function accetta(id, s, c, testo) { carica(); const t = ripulisci(testo); if (!t || l.some(m => m.id === id)) return null; const m = { n: n ? n + 1 : Math.floor(Date.now() / 1000), id, c: c || null, s: ripulisci(s).slice(0, 14) || 'Amico', t }; metti(m); return m; } // il primo numero viene dall'ora: se chi tiene il tavolo riapre la pagina, i nuovi vengono sempre dopo i vecchi
  const spedisci = (q, storia) => { for (let i = 0; i < q.length; i += 8) di.dillo({ p: 'chat', l: q.slice(i, i + 8), ...(storia ? { s: 1 } : {}) }); };
  const letti = {}; function legge(peer, s, c, pr) { // la scheda di un amico: i suoi messaggi, e se gliene manca qualcuno
    const q = []; for (const x of Array.isArray(pr.msg) ? pr.msg.slice(-5) : []) if (Array.isArray(x) && Number.isFinite(x[0])) { const m = accetta(`${peer}:${x[0]}`, s, c, x[1]); if (m) q.push(m); }
    if (q.length) { spedisci(q); arrivati(q); } const v = pr.cv; if (Array.isArray(v) && letti[peer] !== v[0]) { letti[peer] = v[0]; spedisci(l.filter(m => m.n > (+v[1] || 0)), true); }
  }
  // ---- l'amico: riceve, e se si accorge di essere indietro richiede
  function riceve(x) { carica(); const q = (Array.isArray(x?.l) ? x.l.slice(0, 12) : []).map(buono).filter(m => m && !l.some(y => y.n === m.n)); if (!q.length) return; const prima = n; for (const m of q) metti(m); l.sort((a, b) => a.n - b.n); if (attesa.length !== inviati) lascia(); if (prima || !x.s) return arrivati(q); salva(); if (d) return disegna(); nuovi += q.filter(m => !mio(m)).length; di.cambia(); } // appena entrato: i messaggi di prima si contano, senza suonare uno per uno
  function indietro(ultimo) { carica(); const ora = performance.now(); if (di.oste() || !(ultimo > n) || ora - chiesto < 1500) return; chiesto = ora; di.scheda({ cv: [Date.now() % 1e9 + ++k, n] }); }
  let inviati = 0; const lascia = () => { inviati = attesa.length; di.scheda({ msg: attesa.length ? attesa.map(m => [m.o, m.t]) : null }); };

  function manda(testo) {
    carica(); const t = ripulisci(testo), io = di.chi(); if (!t) return false; if (di.oste()) { const m = accetta(`${io.io}:${Date.now()}`, io.nome, io.chi, t); if (m) { spedisci([m]); arrivati([m]); } return true; }
    if (attesa.length >= 5) return false; const o = Math.max(Date.now(), (attesa[attesa.length - 1]?.o || 0) + 1); attesa.push({ id: `${io.io}:${o}`, o, t, mio: 1, s: io.nome, c: io.chi }); lascia(); disegna(); return true;
  }

  // ---- il foglio della chat
  function disegna() {
    if (!d) return; const b = d.querySelector('.detti'), basso = b.scrollHeight - b.scrollTop - b.clientHeight < 60; b.textContent = ''; let prec = '';
    for (const m of [...l, ...attesa]) { const p = document.createElement('p'), io = mio(m); p.className = (io ? 'io' : '') + (attesa.includes(m) ? ' va' : ''); if (m.s !== prec) { const s = document.createElement('b'); s.textContent = io ? 'Tu' : m.s; const c = di.colore(m.c); if (c) s.style.color = c; p.append(s); } prec = m.s; const q = document.createElement('span'); q.textContent = m.t; p.append(q); b.append(p); }
    if (!b.childNodes.length) { const p = document.createElement('p'); p.className = 'vuota'; p.textContent = VUOTA; b.append(p); } if (basso || attesa.length) b.scrollTop = b.scrollHeight;
  }
  const vv = window.visualViewport, sta = () => { if (d && vv) { d.style.top = vv.offsetTop + 'px'; d.style.height = vv.height + 'px'; d.querySelector('.detti').scrollTop = 1e6; } }; vv?.addEventListener('resize', sta); vv?.addEventListener('scroll', sta); // con la tastiera aperta resta sopra
  function chiudi() { d?.remove(); d = null; }
  function apri() {
    if (d) return chiudi(); carica(); viaBolla(); nuovi = 0; di.cambia(); d = document.createElement('div'); d.id = 'chat'; d.innerHTML = `<div role="dialog" aria-label="${TIT}"><header><b>${TIT}</b><button type="button" data-via aria-label="Chiudi la chat">×</button></header><div class="detti" role="log" aria-live="polite"></div><form><input maxlength="${LUNGO}" autocomplete="off" enterkeyhint="send" placeholder="${SCRIVI}" aria-label="Il tuo messaggio"><button class="tasto forte">Invia</button></form></div>`;
    const i = d.querySelector('input'); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-via]')) chiudi(); }); d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (manda(i.value)) i.value = ''; i.focus(); }); d.querySelector('form button').addEventListener('pointerdown', e => e.preventDefault()); // la tastiera non si chiude a ogni invio
    document.body.append(d); disegna(); sta(); d.querySelector('.detti').scrollTop = 1e6; if (matchMedia('(hover:hover) and (pointer:fine)').matches) i.focus();
  }
  addEventListener('keydown', e => { if (d?.contains(e.target)) { e.stopImmediatePropagation(); if (e.key === 'Escape') chiudi(); } }, true); // qui dentro le lettere sono lettere, non comandi

  // ---- a chat chiusa: l'ultimo messaggio passa in alto per qualche secondo
  const viaBolla = () => { clearTimeout(bolla); document.querySelector('#chatNuovo')?.remove(); };
  function mostra(m, quanti) { viaBolla(); const b = document.createElement('button'), s = document.createElement('b'), t = document.createElement('span'), c = di.colore(m.c); b.id = 'chatNuovo'; s.textContent = m.s + (quanti > 1 ? ` (${quanti})` : ''); if (c) s.style.color = c; t.textContent = m.t; b.append(s, t); b.onclick = apri; document.body.append(b); bolla = setTimeout(viaBolla, 5500); }

  return { apri, legge, riceve, indietro, get nuovi() { return nuovi; }, get aperta() { return !!d; }, get ultimo() { carica(); return n; }, tasto: () => `<button data-chat aria-label="${TIT}${nuovi ? `, ${nuovi} ${nuovi === 1 ? 'nuovo' : 'nuovi'}` : ''}">${FUMETTO}${nuovi ? `<u>${Math.min(99, nuovi)}</u>` : ''}</button>`,
    via(dimentica) { chiudi(); viaBolla(); nuovi = 0; attesa = []; inviati = 0; if (dimentica) { l = []; n = 0; salva(); } caricata = ''; } };
}

// ================= L'IMPRONTA =================
// Un numero che cambia se cambia qualcosa della partita. Fuori resta quello che è di un telefono solo: chi è davanti, le medaglie, le battute, chi hai sotto mira
const FUORI = new Set('davanti presi tro fatti avvisi arrivati frase visto parla vittorie quadri scontro _tg tg ora ultimaC detto'.split(' '));
export function riassunto(v) { // sempre nello stesso ordine, qualunque strada abbia fatto l'oggetto
  if (v === null || v === undefined || typeof v === 'function') return ''; if (typeof v === 'number') return String(Math.round(v * 1e5) / 1e5); if (typeof v !== 'object') return String(v);
  if (typeof v.toJSON === 'function') v = v.toJSON(); if (Array.isArray(v)) return '[' + v.map(riassunto).join() + ']'; let t = '{'; for (const k of Object.keys(v).sort()) if (!FUORI.has(k)) { const q = v[k] ? riassunto(v[k]) : ''; /* zero, falso, niente e una scatola vuota sono la stessa cosa: i conti per le carte li lasciano in giro */ if (q !== '' && q !== '{}') t += k + ':' + q + ';'; } return t + '}';
}
const mescolato = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0; };

// ================= CHI PUÒ FARE COSA =================
// Un'azione nuova del gioco funziona da sola se sta su un foglio aperto per tutti e due: la decide l'oste e la rifanno tutti e due. Se è solo da leggere va messa in LETTURE,
// se serve l'ok dell'altro in INSIEME, se si fa in combattimento in LOTTA. I conti che cambiano la partita usano caso(P.R) o caso(P.Rb), mai Math.random
const LOTTA = new Set(['usa', 'combo', 'lume', 'bevi', 'fine']); // in combattimento il resto si legge e basta, ognuno per conto suo
const SUE = new Set(['miraForma', 'aspetto', 'punto', 'scambia']); // cose del proprio personaggio: si fanno quando si vuole
const LETTURE = new Set('opzioni cambia mappa zaino linguetta guarda zittisci niente porte ruolo forma miao spiega leggi leggiRuolo tarocco comboInfo trofei vetrina registro appunti copiaAppunti porta portaCopia portaApri portaSi mandaLink titolo lasciato caratteristiche puntiPoi gradinoOk guidaCarOk'.split(' '));
const INSIEME = new Set(['prendi', 'rinuncia', 'scelta', 'patto', 'giu', 'strada', 'oltre', 'torna', 'mollaSi']); // le cose che valgono per tutti e due: serve l'ok dell'altro
const APRONO = new Set('opzioni mappa zaino porte ruolo forma spiega tarocco comboInfo trofei vetrina registro appunti porta titolo lasciato'.split(' ')); // queste coprirebbero una scelta aperta per tutti e due
const DUE_TOCCHI = new Set(['rinuncia', 'patto', 'ruba']);

// ================= LE DUE METÀ (quando vi dividete) =================
// Le parti in comune di una partita, in una forma che si può confrontare: le cose e le guardie del piano per posto, le caselle viste una per una
const NOSTRI = new Set([...FUORI, ...'pos sospeso gIdx gFuori R Rb fuori diviso due cerca manca nana'.split(' ')]), clona = x => JSON.parse(JSON.stringify(x));
const perPosto = l => { const r = {}; for (const o of l) { let k = `${o.x},${o.y},${o.t || ''}`; while (k in r) k += '+'; r[k] = o; } return r; };
export function comuni(P) { const r = {}; for (const k of Object.keys(P)) if (!SUOI.has(k) && !NOSTRI.has(k)) r[k] = P[k]; const q = clona(r), m = q.mappa; m.cose = perPosto(m.cose); m.guardie = perPosto(m.guardie); m.visto = Object.fromEntries(m.visto.flatMap((v, i) => v ? [[i, 1]] : [])); return q; }
export function spiana(m) { const v = new Array(m.w * m.h).fill(0); for (const i in m.visto) v[i] = 1; return { ...m, cose: Object.values(m.cose), guardie: Object.values(m.guardie), visto: v }; }
const SOMMA = /^(oro|tappi|ripensa|vite|naso|tempo|aperti|ladro|fiasca\.(n|max)|patti\.[rb]|stat\.(?!record$)\w+|mappa\.passi)$/, cosa1 = x => x && typeof x === 'object';
export function scarto(a, b, via = '') { // cosa è cambiato da a a b. I conti si sommano, il resto si riscrive
  let r = null; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k], w = via + k; let v = null; if (x === y) continue; if (!(k in b) || y === undefined) v = ['-']; else if (SOMMA.test(w) && typeof y === 'number') v = ['+', y - (x || 0)];
    else if (cosa1(x) && cosa1(y) && Array.isArray(x) === Array.isArray(y) && (!Array.isArray(x) || x.length === y.length)) v = scarto(x, y, w + '.'); else if (Array.isArray(x) && Array.isArray(y) && y.length > x.length && JSON.stringify(y.slice(0, x.length)) === JSON.stringify(x)) v = ['p', y.slice(x.length)]; else v = ['=', y];
    if (v) (r ||= {})[k] = v;
  } return r;
}
export function applica(t, d, via = '') { for (const k in d) { const v = d[k], w = via + k; if (Array.isArray(v)) { const [o, q] = v; if (o === '-') delete t[k]; else if (o === '+') t[k] = (t[k] || 0) + q; else if (o === 'p') t[k] = [...(t[k] || []), ...clona(q)]; else t[k] = w === 'stat.record' ? Math.max(t[k] || 0, q) : cosa1(q) ? clona(q) : q; } else { if (!cosa1(t[k])) t[k] = {}; applica(t[k], v, w + '.'); } } return t; }
const limita = W => { W.oro = Math.max(0, W.oro || 0); if (W.fiasca) W.fiasca.n = Math.max(0, Math.min(W.fiasca.max, W.fiasca.n)); if (W.patti) for (const k of ['r', 'b']) if (W.patti[k] != null) W.patti[k] = Math.max(0, W.patti[k]); return W; };
function versa(a, b) { for (const k of Object.keys(a)) if (!(k in b)) delete a[k]; for (const k in b) { const v = b[k], u = a[k]; if (cosa1(u) && cosa1(v) && Array.isArray(u) === Array.isArray(v)) { if (Array.isArray(u)) u.length = Math.min(u.length, v.length); versa(u, v); } else a[k] = v; } }
export function travasa(P, W) { // le cose in comune cambiano dove sono: chi le sta guardando se ne accorge
  const { mappa, ...w } = W, m = P.mappa; for (const k of Object.keys(P)) if (!SUOI.has(k) && !NOSTRI.has(k) && k !== 'mappa' && !(k in w)) delete P[k]; for (const k in w) if (cosa1(P[k]) && cosa1(w[k]) && Array.isArray(P[k]) === Array.isArray(w[k])) { if (Array.isArray(P[k])) P[k].length = Math.min(P[k].length, w[k].length); versa(P[k], w[k]); } else P[k] = w[k];
  const { cose, guardie, visto, ...r } = mappa; for (const [n, l] of [['cose', cose], ['guardie', guardie]]) { const M = perPosto(m[n]); for (const k in l) if (M[k]) versa(M[k], l[k]); else m[n].push(l[k]); } for (const i in visto) m.visto[i] = 1; for (const k in r) if (cosa1(m[k]) && cosa1(r[k])) versa(m[k], r[k]); else m[k] = r[k];
}

export function linea(T) {
  const { S, vista, el, azioni, foglio, chiudi, dici, suono, salva, DUE, passo, gira, hud, sincronizza, osteria, entra, prendiPartita, attendi, cartello, inPausa } = T;
  let fase = null, ruolo = null, io = 0, n = 0, sola = false, guida = 0, pronti = [0, 0], vuole = null, dentro = 0, locale = 0; // sola: li muove tutti e due questo telefono
  let coda = [], fermaDa = 0, attesa = null, chieste = [], fatte = new Set(), conta = Date.now(), q = [], visto = -1, altro = null, altroT = 0, ospite = null, bussa = null, intera = null, chiesto = 0, salto = false, cercando = false, mioTg = null, soloP = null, coppia = null, prontoSala = false, striscia = null, ultimaS = '', aspettaR = -9e9, bisogno = false, battito = 0, orig = {}, diario = [];
  const mioId = memo('feccia.linea.id') || (memo('feccia.linea.id', sigla(12)), memo('feccia.linea.id')) || sigla(12);
  const ST = stanza({ arriva: ricevi, cambia: () => { senti(); giro(); } });
  const on = () => fase === 'gioco', insieme = () => on() && !sola && !div, sq = () => squadra(S.P), mio = () => sq()[io], suo = () => sq()[1 - io], nome = k => corto(div ? k === io ? S.P.chi : div.chi : sq()[k].chi), presente = () => !!altro && ST.aperta;
  const lotta = () => S.stato === 'scontro' && !!S.b?.L, aperto = () => !el.foglio.hidden, comune = () => aperto() && !!S.foglio && !S.foglio.loc, libero = () => !S.occupato && !S.mov && !dentro;
  const tasti = s => [...el.foglio.querySelectorAll('[data-a]')].filter(b => b.dataset.a === s), tasto = s => tasti(s).find(b => !b.disabled), scritto = a => a.join(':');
  const nota = (...a) => { diario.push([Math.round(performance.now()), ...a]); if (diario.length > 200) diario.shift(); };

  const D0 = { ...DUE };
  // ================= LA CHAT: chi gioca si scrive senza uscire dal gioco =================
  const chiSono1 = () => on() && S.P?.due ? mio().chi : mioChi(), suona = () => suono.fx('arriva');
  const CH = chiacchiere({ stanza: () => ST.codice, oste: () => ruolo === 'oste', dillo: x => ST.manda('chat', x), scheda: x => ST.scheda(x), chi: () => ({ io: ST.io, nome: corto(chiSono1()), chi: chiSono1() }), colore: c => c && c !== chiSono1() ? '#fbc447' : '', suona, titolo: 'Chat', vuota: 'Ancora niente. Qui vi scrivete tra voi due.', scrivi: 'Scrivi un messaggio',
    cambia: () => { ultimaS = ''; disegna(); const b = el.foglio.querySelector('.linsala .linchat'); if (b) b.outerHTML = tastoChat(); } });
  const tastoChat = () => `<button class="tasto piano linchat" data-a="linChat">Chat${CH.nuovi ? ` <u>${CH.nuovi}</u>` : ''}</button>`;
  azioni.linChat = () => CH.apri();

  // Le carte si provano su una copia dello scontro, e una copia a metà lascia segni su quello vero: su un telefono sì e sull'altro no. Qui si copia fino in fondo
  const copia0 = Lotta.prototype.copia; Lotta.prototype.copia = function () { const D = copia0.call(this); if (on()) for (const b of Object.values(D.bs)) for (const o of [b.f, b.g]) for (const q in o) { const v = o[q]; if (Array.isArray(v)) o[q] = v.slice(); else if (v && Object.getPrototypeOf(v) === Object.prototype) o[q] = { ...v }; } return D; };

  // ================= IL POSTO DELLA PARTITA IN DUE =================
  // Sta per conto suo: la discesa da solo che uno ha a metà non si tocca
  const posto = () => { try { const x = JSON.parse(memo(POSTO)); return x?.P?.due && PERSONAGGI[x.P.chi] && PERSONAGGI[x.P.due.chi] ? x : null; } catch { return null; } };
  function conserva(subito) { // al posto del salvataggio di sempre, mentre si gioca in due telefoni
    if (!on()) return false; salva.scrivi(S.M, soloP && radice(soloP), subito); if (S.stato === 'finita') memo(POSTO, null); else if (div) { pubblica(subito); if (S.P && S.stato !== 'osteria' && (subito || performance.now() - (div.sv || 0) > 700)) { div.sv = performance.now(); const P = S.P; memo(POSTO, JSON.stringify({ v: 1, t: Date.now(), io, n, guida, ruolo, codice: ST.codice || posto()?.codice || '', P: (({ uno1, ...q }) => q)(componi(true)), div: { id: div.id, q: div.q, P0: div.P0, me: meta(), sua: div.sua, scontro: P.scontro, sospeso: P.sospeso, gIdx: P.gIdx, gFuori: P.gFuori } })); } } else if (S.P) memo(POSTO, JSON.stringify({ v: 1, t: Date.now(), io, n, guida, ruolo, codice: ST.codice || posto()?.codice || '', P: radice(S.P) })); return true;
  }

  // ================= LE MOSSE =================
  const impronta = () => { const s = radice(S.P).sospeso, pr = s?.due && s.pr; if (pr) s.pr = 0; try { return mescolato(riassunto(radice(S.P)) + (lotta() ? riassunto(S.b.L) : '')); } finally { if (pr) s.pr = pr; } }; // con le scelte separate ognuno guarda le sue: quale si vede qui non conta
  const piano = (nome, v) => { if (nome === 'gira') return true; const P = S.P, m = P.mappa, d = DIR[P.pos.d], x = P.pos.x + d[0] * v, y = P.pos.y + d[1] * v, k = cosaA(m, x, y), c = cella(m, x, y); return c === 1 || c === 0 && !guardiaA(m, x, y) && (!k || k.t === 'decoro'); }; // un passo qualunque: niente porte, nemici, barili o muri
  const adatto = m => { const [nome] = m.a; if (S.stato[0] !== m.s || !libero()) return false; if (nome === 'dividi') return !comune(); if (nome === 'passo' || nome === 'gira') return !comune(); if (nome === 'mollaSi' || SUE.has(nome) || LOTTA.has(nome)) return true; return comune() && conVista(m.k, () => !!tasto(scritto(m.a))); };
  function valida(k, a, x) { // lo decide l'oste, un attimo prima di farla
    const [nome, ...r] = a; if (nome === 'dividi') return insieme() && S.stato === 'esplora' && !comune() && !S.P.sospeso && !S.P.mappa.stanza && sq().every(p => p.hp > 0 && !p.daSalire?.length); if (!orig[nome] && nome !== 'passo' && nome !== 'gira') return false; if (nome === 'mollaSi') return S.stato === 'esplora' || lotta(); if (nome === 'punto') return CAR.includes(r[0]) && daMettere(sq()[k]) > 0; if (nome === 'scambia') return S.stato === 'esplora' && !comune() && !!sq()[k].zaino; if (SUE.has(nome)) return true;
    if (lotta()) { const b = S.b.L.bs[k]; if (!b || b.fine || S.b.L.fine || !LOTTA.has(nome) || S.b.L.tocca !== k) return false; if (nome === 'usa') return ['colpo', 'tecnica', 'mano', 'incanto'].includes(r[0]) && S.b.foes[x?.tg]?.hp > 0 && conMira(x.tg, () => b.puo(r[0])); if (nome === 'bevi') return b.P.fiasca.n > 0 && b.P.hp < b.P.hpMax; return true; }
    if (S.stato !== 'esplora') return false; if (nome === 'passo' || nome === 'gira') return k === guida && !comune() && Math.abs(+r[0]) === 1; if (nome === 'bevi') return !comune(); return comune() && conVista(k, () => !!tasto(scritto(a)) && !divieto(k, nome));
  }
  const conMira = (i, f) => { const D = S.b.L, t = D._tg; D._tg = i; try { return f(); } finally { D._tg = t; } };
  let negato = null; const nega = t => { negato = { t, fino: performance.now() + 2600 }; suono.fx('no'); disegna(); setTimeout(() => disegna(), 2650); }; // a foglio aperto la riga di sotto non si vede: il no si legge sulla striscia
  function divieto(k, nome) { // di chi è la scelta aperta adesso. '' se può
    const f = S.foglio, d = S.P === sq()[k]; if (nome === 'chiudi' || nome === 'perChi' || d) return ''; if (separate()) return `Queste sono di ${corto(S.P.chi)}.`;
    return f?.pr && !S.P.sospeso?.due && S.P.sospeso?.tipo === 'premio' || f?.bivio || f?.posto || el.foglio.querySelector('[data-a^="innesta"],[data-a^="tavolo"],[data-a^="osteFa"]') ? `Questa la sceglie ${corto(S.P.chi)}.` : '';
  }
  // ================= OGNUNO LE SUE SCELTE =================
  // Premi, livelli, bottega e oste: su ogni telefono si apre la pagina del proprio personaggio, e volendo si guarda quella dell'altro. Il foglio è lo stesso per tutti e due, cambia solo di chi si vedono le carte.
  // Prima di fare una mossa si mette davanti chi l'ha fatta, e dopo ognuno torna sulla sua. «uno»: un premio in due. «ognuno»: uno a testa, i livelli
  let vistaDi = 0, vistaId = null, forza = false;
  const tipoDi = o => !insieme() || !o || o.loc || lotta() ? '' : o.pr && S.P.sospeso?.due ? S.P.sospeso.ognuno ? 'ognuno' : 'uno' : o.banco ? 'banco' : o.oste ? 'oste' : '', separate = () => comune() ? tipoDi(S.foglio) : '';
  const zitto = f => { const i = S.M.imp, a = i.suoni, b = i.vibra; i.suoni = i.vibra = 0; S.zitto = 1; try { return f(); } finally { i.suoni = a; i.vibra = b; S.zitto = 0; } };
  const cePagina = k => { const s = S.P.sospeso; return !(S.foglio?.pr && s?.due) || !!s.due[sq()[k].chi]; }; // chi ha già scelto non ne ha più
  function gira1(k) { if (S.P === sq()[k] || !cePagina(k)) return; const f = forza; forza = true; try { zitto(() => orig.perChi(k)); } finally { forza = f; } }
  function laMia(o = S.foglio) { // la pagina giusta per questo telefono
    const t = tipoDi(o); if (!t || forza) return; const id = o.pr ? radice(S.P).sospeso : t; if (vistaId !== id) { vistaId = id; vistaDi = io; } if (!cePagina(vistaDi)) vistaDi = 1 - vistaDi; gira1(vistaDi);
  }
  function conVista(k, f) { // un'occhiata alla pagina di k, senza farla vedere
    if (!separate() || S.P === sq()[k]) return f(); if (!cePagina(k)) return false; const k0 = sq().indexOf(S.P), y = el.foglio.scrollTop, t = S.foglio.nato, f0 = forza; forza = true; gira1(k); try { return f(); } finally { gira1(k0); forza = f0; S.foglio.nato = t; el.foglio.scrollTop = y; }
  }
  const TESTI = { 'A chi va?': ['Ne prendete <b>una sola</b>, per uno dei due.', 'Le tue'], 'Una a testa': ['Ne prendete <b>una a testa</b>.', 'Le tue'], 'Per chi compri?': ['Ognuno ha la sua roba. Le monete sono in comune.', 'Per te'], 'Chi serve?': ['Una cosa a testa.', 'Per te'] };
  DUE.perChi = t => { const q = insieme() && !lotta() && TESTI[t]; if (!q) return D0.perChi(t); const b = (k, n) => `<button data-a="perChi:${k}" aria-pressed="${S.P === sq()[k]}">${DUE.faccia(sq()[k].chi, 34)}<b>${n}</b></button>`; return `<div class="perchi mie"><p>${q[0]}</p><div>${b(io, q[1])}${b(1 - io, `Di ${esc(nome(1 - io))}`)}</div></div>`; };
  // un'arma nuova: dove la metti si chiede prima, e solo a chi la prende. All'altro non si apre niente
  function dove(o, poi) {
    document.querySelector('#dove1')?.remove(); const P = mio(), d = document.createElement('div'), n = esc(ARMI[o.id].n), a = esc(ARMI[P.arma.id].n), z = P.zaino ? ` <b class="perdi">Lasci ${esc(ARMI[P.zaino.id].n)}.</b>` : ''; d.id = 'dove1'; d.segno = segnoFoglio();
    d.innerHTML = `<div role="dialog" aria-label="Dove la metti?"><h2>${n}: dove la metti?</h2><button data-po="mano">${ico(o.id, 48)}<b>La impugno</b><p>${a} va nello zaino.${z}</p></button><button data-po="zaino">${ico(P.arma.id, 48)}<b>Nello zaino</b><p>Resti con ${a} e questa la tieni di scorta.${z}</p></button><button class="tasto piano" data-po="">Indietro</button></div>`;
    d.onclick = e => { const b = e.target.closest('[data-po]'); if (!b && e.target !== d) return; d.remove(); if (b?.dataset.po) poi(b.dataset.po); }; document.body.append(d);
  }
  const daPosare = (nome, i) => { const o = nome === 'prendi' ? S.foglio?.pr?.opz[+i] : nome === 'acquista' ? S.P.bottega?.[+i]?.o : null; return o?.k === 'arma' && acceso(S.P) && o.zaino == null ? o : null; };
  function proposta() { // un premio in due: quello che vorrebbe l'altro si vede per intero, sopra le mie
    const v = separate() === 'uno' && vuole && vuole.k !== io && vuole.s.startsWith('prendi:') && S.P === mio() ? vuole : null, q = el.foglio.querySelector('.proposta'), p = v && sq()[v.k], o = p && S.P.sospeso.due[p.chi]?.opz[+v.s.slice(7)]; if (!o) return q?.remove(); if (q?.dataset.s === v.s) return; q?.remove();
    const d = document.createElement('div'); d.className = 'proposta'; d.dataset.s = v.s; d.innerHTML = `<p>${DUE.faccia(p.chi, 34)}<b>${esc(corto(p.chi))} vorrebbe prendere questa</b></p>${cartaPotere(p, scheda(p, o))}<div class="righe"><button class="tasto piano" data-a="linNo">Aspetta</button><button class="tasto forte" data-a="linVa">Va bene</button></div>`; el.foglio.querySelector('.perchi')?.before(d); el.foglio.scrollTop = 0;
  }

  // Ogni tocco passa di qui. Se è una cosa da leggere resta su questo telefono, se cambia la partita la decide l'oste
  function smista(nome, f, a) {
    if (/^lin[A-Z]/.test(nome)) return f(...a); if (fase === 'sala') return inSala(nome, f, a); if (!on() || dentro) return f(...a);
    const s = a.filter(x => typeof x === 'string' || typeof x === 'number'); if (S.stato === 'finita') return nome === 'finito' ? finito() : f(...a); if (S.stato === 'osteria') return f(...a); if (nome === 'molla') return uscita(); if (div) { if (div.un && nome !== 'chiudi') return; if (nome === 'passa' || nome === 'mollaSi') return; if (nome === 'passo' || nome === 'gira' || nome === 'mappa') div.vado = 0; const v = f(...a); if (S.foglio && LETTURE.has(nome)) S.foglio.legge = 1; if (S.stato === 'esplora') pubblica(); return v; } if (sola) return f(...a); if (nome === 'mollaSi') return chiedi([nome]);
    if (lotta()) {
      if (nome === 'passa' || nome === 'perChi') return faccia(+s[0]); if (SUE.has(nome)) return suaCosa(nome, s); if (!LOTTA.has(nome)) return perMe(() => f(...a)); const b = S.b.L.bs[io]; if (T.tenuto() || S.b.L.fine) return; if (b.fine) return dici('Sei a terra. Se vincete, ti rialzi.', 1800, true);
      if (nome === 'fine') return finito1(); if (S.occupato) return f(...a); // un tocco mentre qualcosa si muove: si ricorda e parte dopo, come sempre
      if (S.b !== b) return; if (S.b.L.tocca !== io) { suono.fx('no'); return dici(DUE.aspetta(b), 1500, true); } if (nome === 'usa' && !b.puo(s[0]) || nome === 'combo' && !T.combo(s[0])) return nome === 'usa' ? f(...a) : undefined; if (nome === 'bevi' && !(S.P.fiasca.n > 0 && S.P.hp < S.P.hpMax)) return;
      return chiedi([nome, ...s], { tg: b.tg });
    }
    if (nome === 'perChi' && separate()) { vistaDi = +s[0] ? 1 : 0; suono.fx('gira'); const y = el.foglio.scrollTop; laMia(); el.foglio.scrollTop = y; S.foglio.nato = 0; return disegna(); }
    if (nome === 'passa' || nome === 'perChi' && !comune()) return faccia(+s[0]); if (nome === 'gira' || nome === 'passo') return f(...a); if (LETTURE.has(nome)) return comune() && APRONO.has(nome) ? undefined : perMe(() => f(...a));
    if (nome === 'chiudi' && !comune()) return f(...a); if (SUE.has(nome)) return suaCosa(nome, s); if (nome === 'bevi') return S.P.fiasca.n && mio().hp < mio().hpMax ? chiedi([nome]) : undefined;
    if (!comune()) return perMe(() => f(...a)); // non c'è niente di aperto per tutti e due: è una cosa da guardare
    const no = divieto(io, nome); if (no) return consiglia(scritto([nome, ...s])) || nega(no); const t = tasto(scritto([nome, ...s])); if (!t) return; if (!t.dataset.ok && (DUE_TOCCHI.has(nome) || nome === 'prendi' && preziosa(s[0]))) return f(...a); // la prima volta avvisa e basta: succede solo qui
    const arma = daPosare(nome, s[0]); if (arma) return dove(arma, po => { if (tasto(scritto([nome, ...s])) && !divieto(io, nome)) chiedi([nome, ...s], { po }); }); chiedi([nome, ...s]);
  }
  // ---- quando sceglie l'altro, toccare una carta gliela consiglia. Sta nella scheda di questo telefono, legata al foglio aperto: cambiato il foglio, non vale più
  let consiglio = null, sentita = ''; const FERMA = '[data-a]:not([data-a^="leggi"]):not([data-a^="lin"]):not([data-a^="perChi"]):not([data-a="chiudi"])';
  const segnoFoglio = () => mescolato([...el.foglio.querySelectorAll(FERMA)].map(b => b.dataset.a + '|' + (b.querySelector('strong')?.textContent || '')).join()), titoloDi = b => (b?.querySelector('strong')?.textContent || b?.querySelector('b')?.textContent || b?.childNodes[0]?.textContent || b?.textContent || '').trim().slice(0, 48), altrui = k => divieto(k, 'prendi'); // altrui(k): la carta che si sceglie adesso non è per k
  function consiglia(s) { if (!presente() || !tasto(s)) return false; const f = segnoFoglio(); consiglio = consiglio?.s === s && consiglio.f === f ? null : { s, f }; suono.fx(consiglio ? 'prendi' : 'gira'); ST.scheda({ cons: consiglio }); disegna(); return true; }
  function consigli() { // i nastri sulle carte: il mio consiglio quando sceglie lui, il suo quando scelgo io. Dice che cosa scrivere sulla striscia
    const aperta = comune() && presente(); if (consiglio && (!aperta || !separate() && !altrui(io))) { consiglio = null; ST.scheda({ cons: null }); } const mioTurno = aperta && !altrui(io), c = !aperta ? null : mioTurno ? altrui(1 - io) && altro.cons : consiglio;
    const b = c && typeof c.s === 'string' && c.f === segnoFoglio() ? tasti(c.s)[0] : null; for (const q of el.foglio.querySelectorAll('.consi')) if (q !== b) { q.classList.remove('consi'); q.querySelector('.nastro')?.remove(); }
    if (!b) { if (!mioTurno) sentita = ''; else if (!c) sentita = ''; return null; } if (!b.classList.contains('consi')) { b.classList.add('consi'); const n = document.createElement('span'); n.className = 'nastro'; n.innerHTML = `${DUE.faccia(sq()[mioTurno ? 1 - io : io].chi, 24)}<span>${mioTurno ? `${esc(nome(1 - io))} te la consiglia` : 'Gliela consigli tu'}</span>`; b.prepend(n); }
    if (mioTurno) { const k = c.s + c.f; if (sentita !== k) { sentita = k; suona(); } } return { mio: !mioTurno, d: titoloDi(b) };
  }
  const suaCosa = (nome, s) => S.foglio?.di === 1 - io ? dici(`Lo decide ${nomeAltro()}.`, 1700, lotta()) : chiedi([nome, ...s]);
  // ---- chi è davanti. Durante le mosse del compagno sul palco va avanti lui, ma i comandi e le carte restano quelli di questo telefono
  const fronte = () => S.b.L.bs[io].fine === 'perso' ? 1 - io : io;
  function conDavanti(k, f) { // per un momento davanti c'è k
    const p = sq()[k] || S.P; if (lotta() && S.vis?.altro) { const k0 = S.b.k; D0.mostraDi(k); try { return f(); } finally { D0.mostraDi(k0); } } const P0 = S.P, b0 = S.b; if (p !== S.P) { S.P = p; if (lotta()) S.b = S.b.L.bs[k]; } try { return f(); } finally { S.P = P0; S.b = b0; }
  }
  const preziosa = i => { const P = S.P, o = S.foglio?.pr?.opz[+i]; if (o?.k === 'arma' && acceso(P)) return false; /* quella che lasci va nello zaino, e si chiede dopo */ return ({ arma: ARMI[P.arma?.id], mano: MANI[P.mano?.id], incanto: INCANTI[P.incanto?.id] }[o?.k]?.r || 0) > 2; }, nomeAltro = () => S.P ? nome(1 - io) : altro?.chi && PERSONAGGI[altro.chi] ? corto(altro.chi) : 'l\'altro';
  const perMe = f => { const d = S.foglio?.di ?? (lotta() ? fronte() : -1); locale++; try { return conDavanti(d, f); } finally { locale--; if (d >= 0 && S.foglio?.loc) S.foglio.di ??= d; } };
  function faccia(k) { // toccare le facce: la propria apre la Scheda, l'altra fa vedere la sua
    if (S.occupato || comune() || !sq()[k]) return; locale++; try { conDavanti(k, () => orig.zaino()); } finally { locale--; } if (S.foglio) S.foglio.di = k;
  }
  function chiedi(a, x) {
    if (ruolo === 'oste') { if (!libero()) return; return proponi(io, a, x, 0); }
    if (!ST.aperta) return dici('Sei senza linea: riprovo da solo.', 1800, lotta()); if (attesa && performance.now() - attesa.t < 2600) return; attesa = { id: ++conta, t: performance.now() }; q.push([conta, a, x || 0]); if (q.length > 8) q.shift(); ST.scheda({ q });
  }
  function proponi(k, a, x, r) { // solo l'oste
    if (!valida(k, a, x)) return ST.manda('no', { r }); const s = scritto(a);
    const st = separate(), sua = (a[0] === 'prendi' || a[0] === 'rinuncia') && (!S.P.sospeso?.due || st === 'ognuno'); // una scelta tutta sua: non deve chiedere a nessuno
    if ((INSIEME.has(a[0]) || a[0] === 'chiudi' && (st === 'banco' || st === 'oste')) && presente() && !sua && !(a[0] === 'scelta' && S.foglio?.ev == null)) { if (!vuole || vuole.s !== s || vuole.k === k || a[0] === 'prendi') { if (vuole?.s === s && vuole.k === k) return ST.manda('no', { r }); vuole = { k, s, a, x, t: performance.now(), d: conVista(k, () => titoloDi(tasto(s))) || 'Finire qui la discesa' }; suono.fx('prendi'); ST.manda('no', { r }); dilloA(); return; } }
    vuole = null; ordina(k, a, x, r);
  }
  function ordina(k, a, x, r) { const pl = (a[0] === 'passo' || a[0] === 'gira') && piano(a[0], +a[1]), m = { n: ++n, k, a, x: x || 0, r: r || 0, s: S.stato[0], h: pl ? 0 : impronta() }; API.spia?.(m.n, 1); ST.manda('m', m); if (LOTTA.has(a[0])) pronti = a[0] === 'fine' ? [0, 0] : pronti.map((p, j) => j === k ? 0 : p); esegui(m); dilloA(); }
  function esegui(m) {
    const { k, a: [nome, ...r], x } = m, p = sq()[k], P0 = S.P; if (nome === 'dividi') return dividi('d' + m.n + '.' + (ST.codice || '')); nota('fa', m.n, k, scritto(m.a), S.stato[0] + (S.occupato ? '!' : '') + (S.mov ? '~' : '') + (aperto() ? '#' : '')); aspettaR = -9e9; let v;
    const chiama = f => { const ap = S.M.appunti; if (k !== io && ap) S.M.appunti = structuredClone(ap); dentro++; try { return f(); } catch (e) { console.error(e); nota('errore', String(e)); } finally { dentro--; if (k !== io && ap) S.M.appunti = ap; } }; // la cantina impara solo da come giochi tu
    if (nome === 'mollaSi') { if (aperto()) { S.foglio = null; chiudi(); } return chiama(() => orig.mollaSi()); }
    if (SUE.has(nome)) { // sul suo telefono si vede sul foglio, sull'altro si segna e basta
      const f = S.foglio; if (k === io && f?.[nome === 'punto' ? 'punti' : 'scheda'] && (f.di ?? io) === io) { if (f.loc) locale++; try { chiama(() => conDavanti(io, () => orig[nome](...r))); } finally { if (f.loc) locale--; } }
      else { if (nome === 'miraForma') puntaSu(p, r[0]); else if (nome === 'punto') { if (metti(p, r[0])) G.riaggancia(p); } else if (nome === 'scambia') scambia(p); else p.aspetto = r[0]; T.registra(); } return; }
    if (lotta()) {
      const D = S.b.L, b = D.bs[k], tg = D._tg; if (!b || b.fine) return; if (!S.vis) sincronizza(); attore = k; D0.mostraDi(k); if (x?.tg != null) D._tg = x.tg; D.ora = k; v = chiama(() => orig[nome](...r)); if (nome === 'fine') pronti = [0, 0];
      if (S.b?.L === D && S.stato === 'scontro') { if (k !== io) D._tg = D.bs[io].ok(tg); if (S.vis) S.vis.tg = D._tg; if (!S.occupato) { attore = null; D0.mostraDi(fronte()); sincronizza(); hud(); } } return v;
      if (S.stato === 'scontro' && S.b === b) { S.b = b0; S.P = b0.P; if (k !== io) D._tg = b0.ok(tg); if (S.vis) S.vis.tg = D._tg; if (!S.occupato) sincronizza(); hud(); } return v;
    }
    if (nome === 'bevi') { S.P = p; chiama(() => orig.bevi()); if (S.P === p) S.P = P0; T.pannelloEsplora(); return; }
    if ((nome === 'passo' || nome === 'gira') && piano(nome, +r[0])) { S.P = p; const i = S.M.imp, vel = i.veloce; if (coda.length > 1) i.veloce = 2; v = chiama(() => nome === 'gira' ? gira(+r[0]) : passo(+r[0], k !== io || r[1])); i.veloce = vel; S.P = P0; return v; }
    if (nome === 'passo') { if (aperto()) { S.foglio = null; chiudi(); } if (S.P !== p) DUE.cambia(p, 1); else radice(p).davanti = k; return chiama(() => passo(+r[0], r[1])); } // qui succede qualcosa: finché non è finita, davanti c'è chi ha guidato, su tutti e due i telefoni
    const st = separate(), id = vistaId, y = el.foglio.scrollTop, nato = S.foglio?.nato, f0 = forza; if (st) { forza = true; gira1(k); }
    try {
      const t = tasto(scritto(m.a)), d = titoloDi(t); if (t && (DUE_TOCCHI.has(nome) || nome === 'prendi')) t.dataset.ok = 1; radice(S.P).davanti = sq().indexOf(S.P);
      v = chiama(() => { const q = orig[nome](...r); if (x?.po && S.foglio?.posto) orig.tieni(x.po); return q; }); if (st && k !== io && (nome === 'prendi' || nome === 'acquista')) negato = { t: `${corto(p.chi)} ha preso: ${d}`, fino: performance.now() + 3200, info: 1 };
    } finally { forza = f0; }
    if (st && !forza) { laMia(); if (separate() && k !== io && vistaId === id) { el.foglio.scrollTop = y; S.foglio.nato = nato; } } return v;
  }
  // ---- i passi: chi guida li fa subito, senza aspettare la linea; quello che trova in fondo al passo lo decide l'oste
  function muove(nome, v, auto) { // null: vai avanti come sempre. Altrimenti è già tutto fatto
    if (div) { if (div.un || div.giu) { S.passi = null; return Promise.resolve(false); } setTimeout(() => pubblica(), nome === 'gira' ? 200 : 60); return null; } if (!insieme() || dentro) return null; const no = Promise.resolve(false), ferma = () => { S.passi = null; return no; }; if (S.stato !== 'esplora' || S.occupato || comune()) return ferma(); if (io !== guida) { S.passi = null; if (performance.now() - (S.linDetto || 0) > 2500) { S.linDetto = performance.now(); dici(`Adesso guida ${nome1(guida)}. Tocca «Guido io» per cambiare.`, 2200); } return no; }
    if (!piano(nome, v)) { S.passi = null; chiedi([nome, v, auto ? 1 : 0]); return no; } if (S.P !== mio()) DUE.cambia(mio(), 1);
    if (ruolo === 'oste') { ST.manda('m', { n: ++n, k: io, a: [nome, v, auto ? 1 : 0], x: 0, r: 0, s: 'e', h: 0 }); return null; }
    if (!ST.aperta || attesa) return ferma(); fatte.add(++conta); q.push([conta, [nome, v, auto ? 1 : 0], 1]); if (q.length > 24) q.shift(); ST.scheda({ q }); return null;
  }
  const nome1 = k => nome(k);
  // ---- fine turno: lo dicono tutti e due. Chi non ha più mosse vale come se l'avesse detto
  function finito1() { if (S.occupato) return orig.fine(); if (S.b.L.tocca === io) chiedi(['fine']); }
  function giroFinito() { } // adesso si va a turni: chiude chi ha il turno

  // ================= QUELLO CHE ARRIVA =================
  function ricevi(t, x, da) {
    if (ruolo !== 'ospite' || !x || altro && da !== altro.da) return;
    if (t === 'chat') return CH.riceve(x); if (t === 'u') { if (div && String(x.id).endsWith(div.id) && (!impegnato() || div.giu)) { S.passi = null; div.un = { id: x.id, t: performance.now() }; pubblica(true, x.id); } return; } if (t === 'no') { if (attesa && attesa.id === x.r) attesa = null; return giro(); } if (t === 'z') { if (on() && S.stato !== 'finita') T.finePartita(!!x.v); return; } if (t === 'm' && Array.isArray(x.a)) { if (coda.length > 300) coda.length = 0; if (x.r && attesa?.id === x.r) attesa.t = performance.now(); coda.push(x); return giro(); }
    if (t === 's') { if (!intera || intera.v !== x.v) intera = { v: x.v, l: [], q: 0 }; if (intera.l[x.i] == null) { intera.l[x.i] = x.d; intera.q++; } if (intera.q === x.c) { const l = intera.l; intera = null; allarga(l.join(''), x.z).then(s => carica(JSON.parse(s))).catch(e => { console.error(e); chiesto = 0; }); } }
  }
  const ultima = c => Array.isArray(c?.q) && c.q.length && +c.q[c.q.length - 1][0] || 0;
  function senti() { // chi c'è nella stanza
    if (!fase) return; let c = null; const ora = performance.now();
    if (ruolo === 'oste') {
      for (const [da, { x }] of ST.gente) { if (!x.g || typeof x.id !== 'string') continue; if (!ospite && x.v) ospite = x.id; if (x.id === ospite) c = { da, ...x }; else bussa = { id: x.id, da, t: ora }; }
      if (bussa && !ST.gente.has(bussa.da)) bussa = null; if (c) { altroT = ora; if (visto < 0) visto = ultima(c); } // quello che aveva chiesto prima che arrivassi non vale più
      else if (fase === 'sala' && ospite && ora - altroT > 6000) ospite = null; // se n'è andato prima di cominciare: il posto torna libero
      if (c) CH.legge(c.da, PERSONAGGI[c.chi] ? corto(c.chi) : 'Amico', c.chi, c); const prima = altro; altro = c; if (c && div) leggiSua(c); if (c && Array.isArray(c.q)) for (const t of c.q) if (Array.isArray(t) && t[0] > visto && Array.isArray(t[1])) { visto = t[0]; chieste.push({ id: t[0], a: t[1].slice(0, 6), x: t[2], t: ora }); }
      if (c && on() && c.vuole && c.vuole !== chiesto) { chiesto = c.vuole; manca = true; } if (!!prima !== !!c || prima?.chi !== c?.chi || prima?.pr !== c?.pr) { if (fase === 'sala') rifaiSala(); if (on() && !c) vuole = null; if (on() && prima && !c) suono.fx('no'); if (on() && !prima && c) suono.fx('arriva'); }
    } else {
      for (const [da, { x }] of ST.gente) if (x.o) c = { da, ...x }; const prima = altro; altro = c; if (c) altroT = ora; if (c && c.v !== VERSIONE) return versioni(); if (c && c.ospite && c.ospite !== mioId) return piena(c); if (c) CH.indietro(c.cn); if (!c) { if (!!prima && fase === 'sala') rifaiSala(); return; }
      if (cercando) { cercando = false; if (div && c.dv === div.id) riprendi(); } if (div) leggiSua(c); if (!div && on() && c.dv && !coda.length && S.stato !== 'finita') { strano ||= ora; if (ora - strano > 2500) { strano = ora; chiediStato(); } } else strano = 0; if (fase === 'sala') { if (c.fase === 'gioco' && c.ospite === mioId) { iniziata ||= ora; if (ora - iniziata > 2500) chiediStato(); } if (!prima || prima.chi !== c.chi || prima.diff !== c.diff || prima.fase !== c.fase) rifaiSala(); }
      else if (on()) { if (guida !== c.guida && Number.isInteger(c.guida)) { guida = c.guida; } const pr = JSON.stringify(pronti); if (Array.isArray(c.pronti)) pronti = c.pronti; vuole = c.vuole2 || null; if (pr !== JSON.stringify(pronti) && lotta() && !S.occupato) hud(); if ((!prima || prima.da !== c.da) && !div) chiediStato(); if (attesa && c.visto >= attesa.id && performance.now() - attesa.t > 700 && !coda.length) attesa = null; }
    }
    disegna();
  }
  let manca = false, vinta = 0, iniziata = 0, entrato = 0, strano = 0;
  function dilloA(tutto) { // la scheda di questo telefono: quello che vale adesso, così chi rientra lo trova già
    if (!fase) return; battito = performance.now(); if (ruolo === 'oste') ST.scheda({ o: 1, dv: div?.id || null, v: VERSIONE, fase, ospite, chi: S.P?.due !== undefined && on() ? mio().chi : mioChi(), diff: S.M.diff ?? null, guida, pronti, visto, vuole2: vuole ? { k: vuole.k, s: vuole.s, d: vuole.d } : null, n, cn: CH.ultimo || null, b: Date.now() });
    else ST.scheda({ g: 1, v: VERSIONE, id: mioId, chi: mioChi(), pr: prontoSala ? 1 : null, m: fase === 'sala' ? pacchetto() : null, n, b: Date.now(), ...(tutto || {}) }); disegna();
  }
  const mioChi = () => S.M.liberi[S.M.chi] ? S.M.chi : 'garzone';
  const chiediStato = () => { const ora = performance.now(); bisogno = true; if (ora - aspettaR < 1500 || !altro) return; aspettaR = ora; nota('chiedo lo stato', n); ST.scheda({ vuole: Date.now() }); };

  // ================= IL GIRO: ogni pochi istanti =================
  function giro() {
    if (!fase) return; const ora = performance.now(); if (ora - battito > 2500) { dilloA(); senti(); if (!fase) return; } if (!on()) return; if (S.stato === 'finita') return disegna(); if (S.stato === 'osteria' && ruolo === 'oste') return; if (div) return giroDiv(ora);
    if (ruolo === 'oste') {
      if (altro && ST.gente.get(altro.da) && ora - ST.gente.get(altro.da).t > 9000) { altro = null; vuole = null; disegna(); } // la linea sembra aperta, ma dall'altra parte non c'è più nessuno
      if (sola) { if (presente() && libero() && !comune() && (S.stato === 'esplora' || lotta())) { sola = false; rimetti(); manca = true; cartello('Di nuovo in due', `Tu muovi ${aChi(mio().chi, 2)}.`); } else return; }
      if (manca && libero() && altro) { manca = false; mandaStato(); }
      while (chieste.length) { const c = chieste[0]; if (ora - c.t > 6000) { chieste.shift(); continue; } if (c.a[0] === 'pronto') { chieste.shift(); if (lotta()) { pronti[1 - io] = pronti[1 - io] ? 0 : 1; if (!S.occupato) hud(); } ST.manda('no', { r: c.id }); dilloA(); continue; } if (c.a[0] === 'linGuida') { chieste.shift(); guida = +c.a[1] ? 1 : 0; S.passi = null; ST.manda('no', { r: c.id }); dilloA(); disegna(); continue; }
        if (c.a[0] === 'linVa' || c.a[0] === 'linNo') { if (c.a[0] === 'linVa' && !libero()) break; chieste.shift(); ST.manda('no', { r: c.id }); rispondi(1 - io, c.a[0] === 'linVa'); continue; }
        if (!libero()) break; chieste.shift(); if (c.a[0] === 'passo' || c.a[0] === 'gira') { if (S.stato === 'esplora' && valida(1 - io, c.a)) ordina(1 - io, c.a, 0, c.id); else { ST.manda('no', { r: c.id }); if (c.x === 1) manca = true; } } else proponi(1 - io, c.a, c.x && typeof c.x === 'object' ? { tg: +c.x.tg | 0, ...(c.x.po === 'mano' || c.x.po === 'zaino' ? { po: c.x.po } : {}) } : 0, c.id); }
      giroFinito();
    } else if (!sola) {
      if (altro && ST.gente.get(altro.da) && ora - ST.gente.get(altro.da).t > 9000) { altro = null; disegna(); } if (attesa && ora - attesa.t > 4000) attesa = null; if (bisogno) chiediStato(); // finché non arriva si richiede
      while (coda.length) {
        const m = coda[0]; if (m.n <= n) { coda.shift(); continue; } if (salto) { coda.shift(); n = m.n; chiediStato(); continue; } if (m.n !== n + 1) { nota('salto', n, m.n); chiediStato(); break; }
        if (m.r && fatte.has(m.r)) { fatte.delete(m.r); coda.shift(); n = m.n; continue; } // l'aveva già fatto lui, camminando. Finché ne resta qualcuno in viaggio è più avanti dell'oste, e le impronte non si confrontano
        if (!adatto(m)) { fermaDa ||= ora; S.fretta = true; if (ora - fermaDa > 9000 && !document.hidden) { nota('fermo su', scritto(m.a), S.stato, S.occupato); fermaDa = ora; chiediStato(); } break; } fermaDa = 0;
        if (m.h && !fatte.size && m.h !== impronta()) { nota('non torna', m.n, scritto(m.a)); API.spia?.(m.n, 0); conti.no++; chiediStato(); break; }
        coda.shift(); n = m.n; if (m.r && attesa?.id === m.r) attesa = null; conti.si++; esegui(m); break;
      }
    }
    riposa(); disegna();
  }
  const conti = { si: 0, no: 0, stati: 0 };
  function riposa() { // finito tutto, ognuno si ritrova davanti il suo. E se ha un punto da mettere, lo mette: da solo, l'altro intanto cammina
    if (div || S.stato !== 'esplora' || !libero() || aperto() || sola || coda.length || attesa || S.P.sospeso) return; if (S.P !== mio()) { DUE.cambia(mio(), 1); T.mini(); } if (performance.now() - (S.linPunti || 0) < 700 || sq().some(p => p.daSalire?.length || p.appena?.length) || !T.chiede(mio())) return; S.linPunti = performance.now(); locale++; try { T.punti(); } finally { locale--; }
  }
  function rimetti() { if (lotta()) { inLotta(); sincronizza(); hud(); } else if (S.stato === 'esplora' && !aperto() && S.P !== mio()) DUE.cambia(mio(), 1); }

  // ================= LA PARTITA INTERA =================
  async function mandaStato(nuova, ri) {
    if (S.stato === 'finita') return ST.manda('z', { v: vinta }); if (!S.P) return; const dv = div && { id: div.id, P0: div.P0, me: div.sua, sua: meta() }, P = div ? componi(true) : radice(S.P); if (div) delete P.uno1, delete P.due.uno1; P.davanti = div ? 0 : sq().indexOf(S.P); if (lotta()) P.scontro = JSON.parse(JSON.stringify(S.b.L)); conti.stati++;
    const v = Date.now(), s = JSON.stringify({ P, n, guida, tu: 1 - io, st: S.stato, nuova: nuova ? 1 : 0, ...(dv ? { dv } : {}), ...(ri ? { ri: 1 } : {}), f: !div && comune() && !P.sospeso ? 1 : 0 }), [d, z] = await stringi(s), c = Math.ceil(d.length / 7600); nota('mando lo stato', n, s.length, d.length); for (let i = 0; i < c; i++) ST.manda('s', { v, i, c, z, d: d.slice(i * 7600, (i + 1) * 7600) });
  }
  function carica(x) {
    if (!pulito(x) || !x.P?.due || !PERSONAGGI[x.P.chi] || !PERSONAGGI[x.P.due.chi]) return nota('stato rifiutato'); if (S.stato === 'finita') return; conti.stati++; bisogno = false; nota('stato', x.n, x.st); if (div) lasciaDiv(); const R0 = on() && S.P && !x.nuova ? radice(S.P) : null, tro = R0?.tro, presi = R0?.presi;
    iniziata = 0; if (fase !== 'gioco') { soloP = S.P; fase = 'gioco'; S.M.coppia = coppia; prontoSala = false; ST.scheda({ m: null, pr: null }); } sola = false; cercando = false; const tieni = Object.fromEntries(['vittorie', 'quadri', 'cerca', 'manca', 'nana'].map(k => [k, x.P[k]]));
    io = x.tu ? 1 : 0; n = x.n; guida = x.guida; coda = coda.filter(m => m.n > n); attesa = null; fatte.clear(); fermaDa = 0; salto = !!x.f; const dentroLotta = lotta() && x.P.scontro && x.st === 'scontro' && !S.occupato; S.passi = null; S.torna = null; if (!dentroLotta) S.b = S.vis = null;
    if (x.dv?.P0?.mappa && x.dv.me?.e && x.dv.sua?.e) { if (!ridividi(x.dv)) return nota('partita rotta'); Object.assign(S.P, tieni, { tro: tro || {}, presi: presi || [] }); S.mov = null; if (aperto()) { S.foglio = null; chiudi(); } vista.att.clear(); entra(false); if (div.giu) terra(); pubblica(true); T.registra(true); return giro(); }
    prendiPartita(x.P); if (!S.P) return nota('partita rotta'); Object.assign(radice(S.P), tieni); radice(S.P).tro = tro || {}; radice(S.P).presi = presi || [];
    if (dentroLotta) { const D = Lotta.riprendi(radice(S.P).scontro, sq()), l = S.g; S.g = radice(S.P).gIdx >= 0 ? radice(S.P).mappa.guardie[radice(S.P).gIdx] : l; S.b = D.bs[io]; inLotta(); sincronizza(); hud(); } // era già lì dentro: si aggiusta senza farlo notare
    else { S.mov = null; if (aperto()) { S.foglio = null; chiudi(); } vista.att.clear(); entra(!!x.nuova); if (x.ri) { suono.fx('arriva'); cartello('Di nuovo insieme', ''); } if (x.nuova) { T.parte(); for (const o of [mio().arma, mio().mano, mio().incanto]) if (o) S.M.visti.armi[o.id] = 1; } } if (salto) { locale++; foglio(`<div class="spazio"></div><h2>Un attimo</h2><p style="font-size:18px">${esc(nomeAltro())} sta scegliendo una cosa. Appena ha finito riparti da lì.</p><div class="spazio"></div>`); locale--; }
    if (ST.codice) history.replaceState(null, '', `/?stanza=${ST.codice}`); T.registra(true); dilloA(); giro();
  }
  function inLotta() { // comincia (o ricomincia) uno scontro: ognuno guarda dal suo
    if (!insieme() || !S.b?.L) return; const D = S.b.L, b = D.bs[io]?.fine === 'perso' ? D.vivi()[0] || D.bs[io] : D.bs[io]; D.ora = S.b.k; S.b = b; S.P = b.P; pronti = [0, 0];
  }
  function dopo() { // finito lo scontro, quello che segue si fa in comune: davanti va chi ha fatto l'ultima mossa, su tutti e due i telefoni
    if (!insieme() || !S.b?.L?.fine) return; const D = S.b.L, l = D.vivi(), b = l.find(x => x.k === D.ora) || l[0] || D.bs[0]; S.b = b; S.P = b.P; radice(S.P).davanti = b.k;
  }

  // ================= RACCONTARE LE MOSSE DELL'ALTRO =================
  let ritardo = 0, attore = null;
  function regia(e, f) { const k = e.chi ?? attore; if (!insieme() || !S.b?.L || k == null) return ritardo = f(e); const P0 = S.P, b0 = S.b; S.b = S.b.L.bs[k]; S.P = S.b.P; try { return ritardo = f(e); } finally { S.P = P0; S.b = b0; } } // sul palco si muove chi la sta facendo
  DUE.mostraDi = k => { attore = null; D0.mostraDi(insieme() && S.b?.L ? fronte() : k); if (insieme() && vista.diLato) vista.lato.davanti(S.P); };
  function pannello() { // chiunque stia muovendo, sotto ci sono sempre le carte di questo telefono
    if (!insieme() || !S.b?.L || !S.vis?.altro || S.b.k === fronte()) return false; const k = S.b.k; D0.mostraDi(fronte()); try { hud(); } finally { D0.mostraDi(k); } return true;
  }
  DUE.altrui = async e => {
    if (insieme() && S.b?.L && S.vis?.altro && S.b.k !== fronte()) D0.mostraDi(fronte());
    if (insieme() && S.b?.L && e.chi != null && e.chi !== S.b.k && S.vis?.altro) { const o = S.vis.altro, p = S.b.L.bs[e.chi].P;
      if (e.t === 'azione') { o.fiato = e.fiato; T.svolta(); suono.azione(e.a, e.a === 'mano' ? p.mano.id : e.a === 'incanto' ? p.incanto?.id : p.arma.id); hud(); await attendi(ritardo || 60); return true; }
      if (e.t === 'rialzati') { o.hp = e.hp; suono.fx('rialzati'); cartello(e.s || 'Non ancora', `${corto(p.chi)} si rialza.`); hud(); await attendi(900); return true; } }
    return D0.altrui(e);
  };
  DUE.tasti = f => { if (!insieme()) return D0.tasti(f); if (S.b.L.bs[io].fine === 'perso') return `<button class="tasto piano" disabled>Sei a terra<small>se ${esc(nome(1 - io))} vince, ti rialzi</small></button>`; const q = S.vis?.ordine?.[S.vis.passo]; return S.b.L.fine || q === 'h' + io && S.b.L.tocca === io ? '' : `<button class="tasto piano" disabled>${q?.[0] === 'n' ? 'Tocca a loro' : `Tocca ${esc(aChi(suo().chi))}`}</button>`; };
  DUE.spiega = poi => insieme() ? foglio(`<div class="spazio"></div><h2>In due, da due telefoni</h2><p style="font-size:18px">Tu muovi ${esc(corto(mio().chi))}, l'altro muove ${esc(aChi(suo().chi, 2))}. </p><p style="font-size:18px">Si va <b>uno alla volta</b>, dal più svelto al più lento, voi e i nemici insieme. L'ordine è in alto, con le facce. Un eroe va veloce quanto la sua Destrezza.</p><h3>Quello che vi lasciate</h3><p>Chi gioca dopo il compagno trova qualcosa di suo, sulla prima mossa.</p>${sq().map(p => DUE.lascia(p.chi, S.b)).join('')}${DUE.dicoLega(S.P)}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`, { dopo: poi }) : D0.spiega(poi);
  DUE.modi = M => fase === 'sala' ? sala() : D0.modi(M);

  // ================= DIVISI: ognuno per conto suo, sullo stesso piano =================
  // Da divisi ogni telefono gioca da solo col suo personaggio, con il gioco di sempre (P.diviso dice chi è l'altro). Di quello che è in comune ognuno tiene il conto di cosa ha cambiato lui
  // da quando vi siete divisi (d), e lo lascia nella sua scheda: l'altro lo rimette sopra alla partita di allora (base), quindi l'ordine non conta. Quando vi ritrovate l'oste rimette insieme
  // le due metà e manda la partita intera, come fa sempre
  let div = null; const VICINO = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y), vicini = () => !!div?.px && VICINO(S.P.pos, div.px) < 2, A1 = () => esc(corto(div.chi));
  const impegnato = () => S.stato !== 'esplora' || !libero() || !!S.P.sospeso || aperto() && !S.foglio?.terra && !S.foglio?.legge, stoFacendo = () => div.giu ? 'g' : S.stato === 'scontro' ? 'l' : impegnato() && (aperto() || S.P.sospeso) ? 'f' : '';
  const suoi1 = p => { const e = {}; for (const k of Object.keys(p)) if (SUOI.has(k) && k !== 'uno' && k[0] !== '_') e[k] = p[k]; return clona(e); };
  const meta = () => ({ e: suoi1(S.P), d: scarto(div.rif, comuni(S.P)) || {}, v: div.vinte, k: div.prese, p: [S.P.pos.x, S.P.pos.y, S.P.pos.d], ...(div.giu ? { g: 1 } : {}) });
  function daSolo(W, m, alt) { // la partita di uno dei due, da solo
    const P = { ...clona(div.P0), ...clona(W) }; for (const k of Object.keys(P)) if (SUOI.has(k) || k === 'due') delete P[k]; Object.assign(P, clona(m.e)); P.mappa = spiana(P.mappa); P.pos = { x: m.p[0], y: m.p[1], d: m.p[2] }; P.diviso = alt; P.sospeso = P.scontro = P.fuori = null; P.davanti = 0; return P;
  }
  function dividi(id) { // la fanno tutti e due i telefoni, dallo stesso punto
    if (aperto()) { S.foglio = null; chiudi(); } S.passi = null; coda = []; attesa = null; vuole = null; const R = radice(S.P), J = clona(R), p = [R.pos.x, R.pos.y, R.pos.d], me = { e: suoi1(io ? J.due : J), p }, sua = { e: suoi1(io ? J : J.due), d: {}, v: [], k: 0, p }, base = comuni(J); base.mappa.visto = {};
    div = { id, P0: J, base, rif: clona(base), vinte: [], prese: 0, sua, chi: sua.e.chi, q: 0, sq: 0, u: 0, pt: 0 }; const P = daSolo(comuni(J), me, div.chi); if (io) { P.R.s ^= 0x5bd1e99; P.Rb.s ^= 0x1b873593; } div.px = { ...P.pos };
    prendiPartita(P); entra(false); suono.fx('scale'); cartello('Vi dividete', 'Ognuno va dove vuole'); if ((S.M.consigli.divisi || 0) < 2) { S.M.consigli.divisi = (S.M.consigli.divisi || 0) + 1; setTimeout(() => div && !aperto() && dici('Sulla mappa vedi dov\'è l\'altro. Per scendere, e per i boss, dovete ritrovarvi.', 5200), 2300); } pubblica(true); T.registra(true);
  }
  function ridividi(d) { // si torna a una partita divisa: dopo aver ricaricato, o quando la manda l'oste
    const base = comuni(d.P0); base.mappa.visto = {}; const rif = applica(clona(base), d.sua.d), W = applica(clona(rif), d.me.d); div = { id: d.id, P0: d.P0, base, rif, vinte: d.me.v || [], prese: d.me.k || 0, sua: d.sua, chi: d.sua.e.chi, q: d.q || 0, sq: 0, u: 0, pt: 0, giu: d.me.g ? 1 : 0, px: { x: d.sua.p[0], y: d.sua.p[1], d: d.sua.p[2] }, nuova: 1 };
    const P = daSolo(limita(W), d.me, div.chi); for (const k of ['scontro', 'sospeso', 'gIdx', 'gFuori']) if (d[k] != null) P[k] = d[k]; prendiPartita(P); return !!S.P;
  }
  function componi(rialza, capo = io) { // le due metà tornano una. capo: chi dei due resta davanti
    const m = meta(), l = io ? [div.sua, m] : [m, div.sua], W = limita(applica(applica(clona(div.base), l[0].d), l[1].d)), P = clona(radice(S.P)); for (const k of Object.keys(P)) if (SUOI.has(k) || !NOSTRI.has(k) || k === 'diviso') delete P[k];
    Object.assign(P, W, clona(l[0].e)); P.mappa = spiana(W.mappa); P.due = clona(l[1].e); P.sospeso = P.scontro = P.fuori = null; P.davanti = 0; const q = l[capo].p; P.pos = { x: q[0], y: q[1], d: q[2] };
    for (const [h, x] of [[P, l[0]], [P.due, l[1]]]) { const v = (l[0] === x ? l[1] : l[0]).v.slice(x.k || 0); if (v.length) (h.uno1 ||= []).push(...v); if (rialza && h.hp <= 0) h.hp = Math.max(1, Math.ceil(h.hpMax * REGOLE.due.rialza)); } return P;
  }
  function monta1(P) { // rimette in piedi una partita ricomposta: a chi non le aveva ancora prese, l'EXP delle vittorie dell'altro
    const v = [P.uno1, P.due.uno1]; delete P.uno1; delete P.due.uno1; prendiPartita(P); if (S.P) sq().forEach((p, i) => v[i]?.forEach(t => guadagna(p, t)));
  }
  function pubblica(subito, fin) { // la mia metà, nella scheda: dove sono, cosa sto facendo, e cosa è cambiato
    if (!div || !S.P || S.stato === 'osteria' || S.stato === 'finita') return; const p = S.P.pos, ora = performance.now(); ST.scheda({ dv: div.id, pz: [p.x, p.y, p.d], ds: stoFacendo() || null, dh: [Math.max(0, S.P.hp), S.P.hpMax], dc: div.chiamo || null, du: div.voglio || null, dk: div.sq });
    if (!subito && ora - div.pt < 450) { div.deve = 1; return; } div.pt = ora; div.deve = 0; const D = div, s = JSON.stringify(meta()); if (s === div.us && !fin) return; div.us = s; const q = ++div.q; stringi(s).then(([d, z]) => { if (div !== D || q !== D.q) return; D.pacco = [q, z, d, fin || 0]; parti(); });
  }
  function parti() { // un pacco lungo parte a pezzi
    const [q, z, d, f] = div.pacco, c = Math.ceil(d.length / 6000), D = div; D.quando = performance.now(); for (let i = 0; i < c; i++) setTimeout(() => { if (div === D && D.pacco[0] === q) ST.scheda({ dm: [q, z, d.slice(i * 6000, (i + 1) * 6000), f, i, c] }); }, i * 90);
  }
  function leggiSua(c) { // la scheda dell'altro
    if (!div || c.dv !== div.id) return; if (Array.isArray(c.pz)) { const [x, y, d] = c.pz.map(Number); if (x !== div.px.x || y !== div.px.y || d !== div.px.d) { div.px = { x, y, d }; if (S.stato === 'esplora' && S.P) { const m = S.P.mappa; if (cella(m, x, y) === 0) m.visto[y * m.w + x] = 1; T.mini(); } } }
    const g0 = div.ds; div.ds = typeof c.ds === 'string' ? c.ds : ''; div.dh = Array.isArray(c.dh) ? c.dh.map(Number) : null; div.dk = +c.dk || 0; if (div.ds === 'g' && g0 !== 'g' && !div.giu) { suono.fx('ahi'); vibra1(); }
    const i = Array.isArray(c.dc) ? c.dc.map(Number) : null; if (i && i[0] !== div.sentita) { div.sentita = i[0]; suono.fx('arriva'); vibra1(); } div.invito = i;
    if (ruolo === 'oste' && Array.isArray(c.du) && c.du[0] !== div.udito) { div.udito = c.du[0]; if (div.pronto1) inizia(1 - io, c.du[1]); } div.pronto1 = 1;
    const m = c.dm; if (Array.isArray(m) && +m[0] > div.sq && typeof m[2] === 'string') { const k = div.pezzi?.q === m[0] ? div.pezzi : div.pezzi = { q: m[0], l: [], n: 0 }; if (k.l[m[4]] == null) { k.l[m[4]] = m[2]; k.n++; } if (k.n === m[5]) { const D = div, q = m[0]; div.pezzi = null; allarga(k.l.join(''), m[1]).then(t => { const x = JSON.parse(t); if (div !== D || q <= D.sq || !pulito(x) || !x.e || !PERSONAGGI[x.e.chi] || !Array.isArray(x.p)) return; D.sq = q; D.sua = x; D.fin = m[3]; D.nuova = 1; ST.scheda({ dk: q }); giro(); }).catch(e => console.error(e)); } }
  }
  const vibra1 = () => { try { if (S.M.imp.vibra) navigator.vibrate?.(60); } catch { } };
  function fondi() { // quello che ha cambiato l'altro arriva anche qui: nemici battuti, forzieri aperti, monete, stanze viste
    div.nuova = 0; const P = S.P, mio1 = scarto(div.rif, comuni(P)) || {}, o0 = P.oro, muri = JSON.stringify(P.mappa.c); div.rif = applica(clona(div.base), div.sua.d); travasa(P, limita(applica(clona(div.rif), mio1))); if (JSON.stringify(P.mappa.c) !== muri) Object.defineProperty(P.mappa, '_luce', { value: null, enumerable: false, configurable: true, writable: true });
    const v = (div.sua.v || []).slice(div.prese); div.prese = Math.max(div.prese, div.sua.v?.length || 0); let e = 0, su = 0; for (const t of v) { const r = guadagna(P, t); e += r.exp; su += r.su; } T.mini(); T.barraAlta(); if (!div.giu) T.pannelloEsplora(); if (e) { suono.fx('oro'); dici(`${corto(div.chi)} ha vinto: +${e} EXP${P.oro > o0 ? `, +${P.oro - o0} monete` : ''}`, 2600); } if (v.length) T.registra(true); if (su && !div.giu) setTimeout(() => div && !impegnato() && T.seguito(), 900);
  }
  function giroDiv(ora) {
    if (S.stato === 'osteria' || S.stato === 'finita' || !S.P) return disegna(); chieste.length = 0; coda = coda.filter(m => m.n > n); if (altro && ST.gente.get(altro.da) && ora - ST.gente.get(altro.da).t > 9000) altro = null;
    if (ruolo === 'oste') { if (manca && altro) { manca = false; mandaStato(); } } else if (altro && !cercando && !div.un && altro.dv !== div.id) { div.strano ||= ora; if (ora - div.strano > 2200) { div.strano = ora; chiediStato(); } } else div.strano = 0; // l'oste dice un'altra cosa: vale la sua
    const st = stoFacendo(); if (st !== div.st0) { div.st0 = st; pubblica(); } if (div.deve && ora - div.pt > 450) pubblica(); if (altro && div.pacco && (altro.dk || 0) < div.pacco[0] && ora - div.quando > 3500) parti(); // non gli è arrivata: di nuovo
    if (div.nuova && !(ruolo === 'oste' && div.un) && (!impegnato() || div.giu)) fondi(); if (div.giu && div.ds === 'g' && altro) return finiti();
    if (div.chiamo && VICINO(S.P.pos, { x: div.chiamo[3], y: div.chiamo[4] }) > 1) { div.chiamo = null; pubblica(); } // te ne sei andato: non aspetti più
    if (div.un) { if (ruolo === 'oste' && div.fin === div.un.id) return unisci(); if (ora - div.un.t > 5000) div.un = null; } else if (altro && !div.giu && vicini() && !impegnato() && !S.mov && (div.ds === 'g' || div.invito) && ora - (div.prov || 0) > 1600) { div.prov = ora; ritrova(); }
    disegna();
  }
  function ritrova(lontano) { if (!div || div.un || !presente()) return; if (ruolo === 'oste') return inizia(io, lontano); div.voglio = [Date.now(), lontano ? 1 : 0]; pubblica(); }
  function inizia(k, lontano) { // solo l'oste: tutti e due fermi, e l'altro manda la sua metà com'è adesso
    if (!div || div.un || !altro || !lontano && !vicini() || impegnato() && !div.giu || div.giu && S.stato !== 'esplora') return; if (div.ds === 'l' || div.ds === 'f') return void (k === io && dici(`${corto(div.chi)} ${div.ds === 'l' ? 'sta combattendo' : 'sta scegliendo una cosa'}: un attimo.`, 1900)); S.passi = null; div.un = { id: ++div.u + '.' + div.id, t: performance.now(), k }; ST.manda('u', { id: div.un.id });
  }
  function unisci() {
    const { k } = div.un, ch = div.chiamo ? [io, div.chiamo] : div.invito ? [1 - io, div.invito] : null, giu = div.giu ? io : div.ds === 'g' ? 1 - io : -1, capo = giu >= 0 ? 1 - giu : ch ? ch[0] : k, R = componi(true, capo); lasciaDiv(); monta1(R); if (!S.P) return; guida = capo; pronti = [0, 0]; vuole = null; S.foglio = null; if (aperto()) chiudi(); entra(false); if (S.P !== mio() && !S.P.sospeso && !aperto()) DUE.cambia(mio(), 1);
    n++; dilloA(); mandaStato(0, 1); T.registra(true); suono.fx('arriva'); cartello('Di nuovo insieme', giu >= 0 ? `${corto(sq()[giu].chi)} si rialza` : ''); if (ch && giu < 0 && ch[1][1] >= 0) { let t = 0; const va = () => { const P = S.P; if (!insieme() || ++t > 12 || !P) return; const d = DIR[P.pos.d]; if (!guardiaA(P.mappa, P.pos.x + d[0], P.pos.y + d[1])) return; if (S.stato !== 'esplora' || !libero() || aperto()) return setTimeout(va, 600); ordina(capo, ['passo', 1, 0], 0, 0); }; setTimeout(va, 1500); } // eri stato chiamato per quello che c'è davanti: si comincia
  }
  const lasciaDiv = () => { div = null; ST.scheda({ dv: null, pz: null, ds: null, dh: null, dc: null, du: null, dk: null, dm: null }); };
  function finiti() { const R = componi(false); div = null; setTimeout(() => { if (!div) lasciaDiv(); }, 7000); /* la scheda dice ancora «a terra»: se siete caduti insieme, l'altro deve fare in tempo a leggerla */ monta1(R); if (S.P) { S.foglio = null; if (aperto()) chiudi(); T.finePartita(false); } }
  function terra() { foglio(`<div class="spazio"></div><div class="testa">${DUE.faccia(S.P.chi, 76)}<div><h2>Sei a terra</h2><p>${A1()} può raggiungerti: ti rialzi con un quarto della vita.</p></div></div><p style="font-size:18px">Se cade anche ${esc(aChi(div.chi, 2))}, la discesa finisce qui.</p>${tastoChat()}<div class="spazio"></div>`, { terra: 1 }); }
  // ---- quello che chiede la pagina
  const giuDiv = () => { if (!div) return false; const P = S.P; S.b = S.vis = S.g = null; P.scontro = P.sospeso = null; P.hp = 0; div.giu = 1; div.chiamo = null; entra(false); terra(); pubblica(true); T.registra(true); return true; };
  function incontra(x, y, g, k) { // un passo che finisce addosso a qualcosa, da divisi. true: ci pensa questa pagina. L'altro non sta in mezzo: nei corridoi stretti gli si passa accanto
    if (!div) return false; const la = div.px, qui = presente() && la; 
    if (qui && (div.ds === 'l' || div.ds === 'f') && x === la.x + DIR[la.d][0] && y === la.y + DIR[la.d][1] && (g || k && k.t !== 'decoro' && k.t !== 'barile')) { dici(`Ci sta già ${aChi(div.chi, 2)}.`, 1700); return true; } if (g) return davantiA(g), true; if (k && ['scale', 'porta'].includes(k.t)) return insiemeQui(k), true; return false;
  }
  const chiamaT = q => `<button class="tasto ${q}" data-a="linChiama" ${presente() && div.ds !== 'g' ? '' : 'disabled'}>Chiama ${esc(aChi(div.chi, 2))}<small>${!presente() ? 'non è in linea' : div.ds === 'g' ? 'è a terra: prima raggiungi tu' : div.ds === 'l' ? 'sta combattendo: arriva dopo' : 'arriva qui e si va insieme'}</small></button>`;
  function davantiA(g) { const boss = g.tipo === 'boss'; foglio(`<div class="spazio"></div><div class="testa">${T.inPosa(g.ids[0])}<div><h2>${esc([...new Set(g.ids)].map(id => NEMICI[id].n).join(' e '))}</h2><p>${boss ? 'Un boss si affronta in due.' : `Sono ${g.tipo === 'elite' ? 'duri, e ' : ''}forti come se foste in due. EXP e monete si dividono comunque.`}</p></div></div>${boss ? '' : '<button class="tasto forte" data-a="linSolo" autofocus>Da solo<small>il premio lo scegli tu</small></button>'}${chiamaT(boss ? 'forte' : '')}<button class="tasto piano" data-a="chiudi">Lascia stare</button><div class="spazio"></div>`, { g }); }
  function insiemeQui(k) { foglio(`<div class="spazio"></div><div class="testa">${T.ritratto('mondo', k.t === 'porta' ? k.v === 'd' ? 'ev_portarossa' : 'ev_portabianca' : 'scale', 2)}<div><h2>${k.t === 'porta' ? 'Si entra insieme' : 'Si scende insieme'}</h2><p>Prima dovete ritrovarvi.</p></div></div>${chiamaT('forte')}<button class="tasto piano" data-a="chiudi">Resto ancora</button><div class="spazio"></div>`); }
  azioni.linSolo = () => { const g = S.foglio?.g; if (!div || !g || g.fatta) return; S.foglio = null; chiudi(); T.combatti(g); pubblica(); };
  azioni.linChiama = () => { if (!div || !presente()) return; const g = S.foglio?.g, p = S.P.pos; S.foglio = null; if (aperto()) chiudi(); div.chiamo = [Date.now(), g ? g.x : -1, g ? g.y : -1, p.x, p.y]; suono.fx('prendi'); dici(`Hai chiamato ${aChi(div.chi, 2)}. Aspetta qui.`, 2400); pubblica(); };
  azioni.linAnnulla = () => { if (div) { div.chiamo = null; pubblica(); disegna(); } };
  azioni.linVado = async () => { // ci va da solo, per la strada più corta
    if (!div?.px || div.giu || impegnato()) return; if (aperto()) { S.foglio = null; chiudi(); } div.vado = 1; for (let t = 0; t < 6 && div?.vado && !impegnato(); t++) { if (vicini()) return ritrova(); const p = S.P.pos, v = strada(S.P.mappa, p.x, p.y, div.px.x, div.px.y); if (!v?.length) return ritrova(1); v.pop(); await T.cammina(v); } if (div?.vado && vicini() && !impegnato()) ritrova();
  };
  azioni.linDividi = () => { if (insieme() && S.stato === 'esplora' && !comune()) { if (aperto()) { S.foglio = null; chiudi(); } chiedi(['dividi']); } };
  function amico() { // dov'è l'altro, per disegnarlo: si sposta piano, non a scatti
    if (!div?.px || !altro) return null; const a = div.am ||= { x: div.px.x, y: div.px.y }, t = performance.now(), k = Math.min(1, (t - (a.t || t)) / 160); a.t = t; a.x += (div.px.x - a.x) * k; a.y += (div.px.y - a.y) * k; if (Math.abs(a.x - div.px.x) + Math.abs(a.y - div.px.y) > 4) { a.x = div.px.x; a.y = div.px.y; } return { t: 'amico', fig: PERSONAGGI[div.chi].fig, x: a.x, y: a.y, px: div.px };
  }
  function strisciaDiv(b, f) {
    const A = A1(), h = div.dh ? ` <em>${div.dh[0]}/${div.dh[1]}</em>` : '', puo = !div.giu && !impegnato(); if (div.un) return [`${f}<b>Vi ritrovate…</b>`, 'forte']; if (div.giu) return [`${f}<b>Sei a terra. ${A} ${div.ds === 'l' ? 'sta combattendo' : 'può raggiungerti'}</b>`, 'male']; if (div.ds === 'g') return [`${f}<b>${A} è a terra!</b>${puo ? b('linVado', 'Raggiungi', 'si') : ''}`, 'forte'];
    if (div.invito) { const g = div.invito[1] >= 0 && S.P.mappa.guardie.find(q => q.x === div.invito[1] && q.y === div.invito[2]); return [`${f}<b>${A} ti chiama${g ? `: ${esc(NEMICI[g.ids[0]].n)}` : ''}</b>${puo ? b('linVado', 'Arrivo', 'si') : ''}`, 'forte']; } if (div.chiamo) return [`${f}<b>${div.ds === 'l' ? `${A} finisce lo scontro e arriva` : `Aspetti ${esc(aChi(div.chi, 2))}`}</b>${b('linAnnulla', 'Annulla')}`, 'forte'];
    return [`${f}<b>${A}${h}${div.ds === 'l' ? ' combatte' : div.ds === 'f' ? ' sceglie' : ''}</b>${puo ? b('linVado', vicini() ? 'Tornate insieme' : 'Raggiungi') : ''}`, ''];
  }

  // ================= LA STRISCIA: chi c'è, chi guida, chi si aspetta =================
  function disegna() {
    if (!on() || S.stato === 'osteria' || S.stato === 'finita' || !S.P) { striscia?.remove(); striscia = null; ultimaS = ''; el.gioco.classList.remove('lin', 'nonguida'); return; }
    if (!striscia) { striscia = document.createElement('div'); striscia.id = 'linea'; striscia.setAttribute('role', 'status'); striscia.addEventListener('click', e => { if (e.target.closest('[data-chat]')) { suono.tocco?.(); CH.apri(); } }); el.gioco.append(striscia); } el.gioco.classList.add('lin'); el.gioco.classList.toggle('nonguida', insieme() && io !== guida);
    const A = esc(nome(1 - io)), st1 = separate(), cc = div ? null : consigli(), f = DUE.faccia(div ? div.chi : sq()[1 - io].chi, 24), b = (a, t, c = '') => `<button data-a="${a}" class="${c}">${t}</button>`; let h = '', cl = '';
    if (sola) h = `${f}<b>Muovi tu anche ${esc(aChi(suo().chi, 2))}</b>${ruolo === 'oste' && ST.codice ? `<em>${COD()}</em>` : ''}`;
    else if (!ST.aperta) { cl = 'male'; h = `<b>Sei senza linea, riprovo</b>${performance.now() - altroT > 5000 && (!div || div.giu || !impegnato()) ? b('linSola', ruolo === 'oste' ? 'Gioco io tutti e due' : 'Vado avanti io') : ''}`; }
    else if (!altro) { cl = 'male'; h = `${f}<b>${A} non è in linea${ruolo === 'oste' ? `. Codice <em>${COD()}</em>` : ''}</b>${performance.now() - altroT > 5000 && (!div || div.giu || !impegnato()) ? b('linSola', ruolo === 'oste' ? 'Muovo io' : 'Vado avanti io') : ''}`; }
    else if (bussa && ruolo === 'oste' && performance.now() - altroT > 4000) h = `<b>Un altro telefono vuole entrare</b>${b('linFai', 'Sì')}`;
    else if (div) [h, cl] = strisciaDiv(b, f);
    else if (negato && performance.now() < negato.fino && !(negato.info && (vuole || cc))) { cl = 'forte'; h = `${f}<b>${esc(negato.t)}</b>`; }
    else if (vuole) { cl = 'forte'; h = vuole.k === io ? `${f}<b>Aspetti l'ok di ${A}</b>${b('linNo', 'Annulla')}` : `${f}<b>${A}: «${esc(String(vuole.d || ''))}»</b>${b('linNo', 'Aspetta')}${b('linVa', 'Va bene', 'si')}`; }
    else if (lotta()) { const q = S.vis?.ordine?.[S.vis.passo]; if (q === 'h' + io) cl = 'mia'; h = `${f}<b>${q === 'h' + io ? 'Tocca a te' : q === 'h' + (1 - io) ? `Tocca ${esc(aChi(suo().chi))}` : q ? 'Tocca a loro' : `Con ${A}`}</b>`; }
    else if (cc) { cl = cc.mio ? '' : 'forte'; h = `${f}<b>${cc.mio ? `Hai consigliato: ` : `${A} consiglia: `}${esc(cc.d)}</b>`; }
    else if (st1) h = `${f}<b>${S.P !== mio() ? st1 === 'ognuno' && !cePagina(io) ? `Hai scelto. Adesso ${A}: tocca una carta per consigliarla` : `Di ${A}: tocca una carta per consigliarla` : st1 === 'uno' ? 'Una sola in due' : st1 === 'ognuno' ? cePagina(1 - io) ? 'Una a testa' : `${A} ha già scelto` : 'Ognuno vede le sue cose'}</b>`;
    else if (comune()) h = `${f}<b>${divieto(io, '') ? `Sceglie ${A}. Tocca una carta per consigliarla` : divieto(1 - io, '') ? 'Scegli tu' : `Decidi con ${A}`}</b>`;
    else { const dv = S.stato === 'esplora' && !S.P.mappa.stanza ? b('linDividi', 'Dividiamoci') : ''; h = io === guida ? `${f}<b>Guidi tu</b>${b(`linGuida:${1 - io}`, 'Cedi la guida')}${dv}` : `${f}<b>Guida ${A}</b>${b(`linGuida:${io}`, 'Guido io')}${dv}`; }
    if (altro && !sola && ST.aperta) h += CH.tasto(); const s = cl + h; if (s !== ultimaS) { ultimaS = s; striscia.className = cl; striscia.innerHTML = h; }
    if (comune()) for (const t of el.foglio.querySelectorAll('.voluto')) if (!vuole || t.dataset.a !== vuole.s) t.classList.remove('voluto'); if (vuole && comune() && (!st1 || !vuole.s.startsWith('prendi:') || S.P === sq()[vuole.k])) for (const t of tasti(vuole.s)) t.classList.add('voluto');
    if (!comune()) vistaId = null; proposta(); const d1 = document.querySelector('#dove1'); if (d1 && (!comune() || d1.segno !== segnoFoglio())) d1.remove();
  }
  function rispondi(k, si) { if (!vuole) return; const v = vuole; if (!si) { vuole = null; if (v.k !== k) dici(`${nome(k)}: aspetta.`, 1800); return dilloA(); } if (v.k === k) return; vuole = null; if (valida(v.k, v.a, v.x)) ordina(v.k, v.a, v.x, 0); dilloA(); }
  azioni.linVa = () => { if (ruolo === 'oste') { if (libero()) rispondi(io, true); } else chiedi(['linVa']); }; azioni.linNo = () => { if (ruolo === 'oste') rispondi(io, false); else chiedi(['linNo']); };
  azioni.linGuida = k => { if (ruolo === 'oste') { guida = +k ? 1 : 0; S.passi = null; suono.fx('gira'); dilloA(); } else chiedi(['linGuida', +k]); };
  azioni.linSola = () => { // l'altro non c'è più: da qui si va avanti come in due su un telefono solo
    if (!on() || presente()) return; if (div) { if (S.stato !== 'osteria' && impegnato() && !div.giu) return; const R = componi(true); lasciaDiv(); monta1(R); if (!S.P) return; S.foglio = null; if (aperto()) chiudi(); if (S.stato !== 'osteria') entra(false); } sola = true; bisogno = false; coda = []; attesa = null; vuole = null; pronti = [0, 0]; if (ruolo === 'ospite') { ST.chiudi(); ruolo = 'oste'; ospite = null; visto = -1; apriNuova().then(() => { history.replaceState(null, '', `/?stanza=${ST.codice}`); dilloA(); T.registra(true); }).catch(() => { }); } if (cercando) { cercando = false; riprendi(); } if (lotta() && !S.occupato) { sincronizza(); hud(); } else if (S.stato === 'esplora' && !aperto()) T.pannelloEsplora(); T.registra(true); disegna();
  };
  azioni.linFai = () => { if (bussa) { ospite = bussa.id; bussa = null; altro = null; visto = -1; senti(); dilloA(); } };

  // ================= PRIMA DI SCENDERE =================
  const COD = () => ST.codice.toUpperCase(), invito = () => `Feccia, stanza ${COD()}. Apri ${location.host}, tocca «Unisciti» e scrivi il codice.`;
  azioni.linInvita = async () => { try { if (navigator.share) await navigator.share({ text: invito() }); else window.open('https://wa.me/?text=' + encodeURIComponent(invito()), '_blank', 'noopener'); } catch { } };
  const avviso = (t, p, tasti = '') => foglio(`<div class="spazio"></div><h2>${t}</h2><p style="font-size:18px">${p}</p>${tasti || '<button class="tasto forte" data-a="linVia" autofocus>Va bene</button>'}<div class="spazio"></div>`);
  azioni.linVia = () => { lascia(); osteria(S.frase); };
  azioni.linApri = (forza) => {
    if (!CASA) return foglio(`<div class="spazio"></div><h2>Da due telefoni</h2><p style="font-size:18px">Qui dentro non si può: serve la pagina del gioco. Apri <b>${SITO}</b>: lì trovi «Crea una stanza» e «Unisciti». La tua partita ci va col codice: Impostazioni, «Porta via la partita».</p><a class="tasto forte" style="display:block;text-decoration:none" href="https://${SITO}/" target="_blank" rel="noopener">Apri il sito</a><button class="tasto piano" data-a="tornaOsteria">Indietro</button><div class="spazio"></div>`);
    const p = posto(); if (p && forza !== 'si') return foglio(`<div class="spazio"></div><h2>Ne avete una a metà</h2><p style="font-size:18px">${chiSono(p)}. Se ne cominciate un'altra, questa si chiude.</p><button class="tasto forte" data-a="linRiprendi" autofocus>Riprendete quella</button><button class="tasto piano" data-a="linApri:si">Cominciatene una nuova</button><button class="tasto piano" data-a="tornaOsteria">Indietro</button><div class="spazio"></div>`);
    apriSala();
  };
  const apriNuova = async () => { for (let k = 0; ; k++) try { return await ST.apri(); } catch (e) { if (e.message !== 'altrui' || k > 3) throw e; } }; // quel codice ce l'aveva già qualcuno: se ne prende un altro
  async function apriSala() { avviso('Creo la stanza', 'Un attimo.', ' '); try { await apriNuova(); } catch { return avviso('La stanza non si apre', 'Il collegamento non risponde. Controlla la linea e riprova tra poco.', '<button class="tasto forte" data-a="linVia" autofocus>Torna indietro</button>'); } fase = 'sala'; ruolo = 'oste'; io = 0; ospite = null; altro = null; coppia = S.M.coppia; S.M.coppia = null; dilloA(); azioni.prepara(); }
  // ---- unirsi: si scrive il codice, e basta
  azioni.linUnisci = no => { if (fase === 'sala') lascia(); if (!CASA) return azioni.linApri(); foglio(`<div class="spazio"></div><h2>Unisciti</h2><p style="font-size:18px">Scrivi il codice che vede chi ha creato la stanza.</p><input class="lincampo" maxlength="9" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Codice della stanza" placeholder="K7RMP"><p class="no" id="linNo" role="status">${no === 'no' ? 'Quel codice non va: sono cinque tra lettere e numeri.' : ''}</p><button class="tasto forte" data-a="linEntra">Entra</button><button class="tasto piano" data-a="tornaOsteria">Indietro</button><div class="spazio"></div>`); const i = el.foglio.querySelector('.lincampo'); i.oninput = () => { if (CODICE.test(leggiCodice(i.value))) azioni.linEntra(); }; i.onkeydown = e => { if (e.key === 'Enter') azioni.linEntra(); }; i.focus({ preventScroll: true }); };
  azioni.linEntra = () => { const i = el.foglio.querySelector('.lincampo'), c = leggiCodice(i?.value); if (!CODICE.test(c)) { suono.fx('no'); const p = el.foglio.querySelector('#linNo'); if (p) p.textContent = 'Sono cinque, tra lettere e numeri.'; return i?.focus(); } i.blur(); const p = posto(); if (p?.codice === c) return p.ruolo === 'oste' ? riapri(p) : rientra(p); entraSala(c); };
  function entraSala(c) { fase = 'sala'; ruolo = 'ospite'; io = 1; altro = null; coppia = S.M.coppia; S.M.coppia = null; prontoSala = false; entrato = performance.now(); ST.entra(c); dilloA(); azioni.prepara(); setTimeout(() => { if (fase === 'sala' && ruolo === 'ospite' && !altro) rifaiSala(); }, 5200); }
  function lascia() { const era = fase; div = null; bisogno = false; CH.via(); consiglio = null; if (era === 'sala') S.M.coppia = coppia; ST.chiudi(); fase = null; ruolo = null; altro = null; ospite = null; vuole = null; coda = []; chieste = []; q = []; sola = false; prontoSala = false; cercando = false; salto = false; if (location.search.includes('stanza=')) history.replaceState(null, '', location.pathname); if (era === 'gioco') { S.b = S.vis = S.g = null; S.occupato = false; S.mov = null; vista.att.clear(); S.P = soloP; soloP = null; osteria(S.frase); } el.gioco.classList.remove('ospite'); disegna(); T.registra(true); }
  const altri = () => ['garzone', ...Object.keys(S.M.liberi)].filter(x => PERSONAGGI[x]);
  function sala() {
    const c = altro?.chi, stesso = c && c === mioChi(), pr = altro?.pr;
    if (ruolo === 'oste') return `<div class="linsala"><h3>Il codice della stanza</h3><button class="lincod" data-a="linInvita" aria-label="Codice ${[...COD()].join(' ')}. Tocca per mandarlo">${COD()}<small>tocca per mandarlo</small></button><p>Chi scende con te apre Feccia, tocca «Unisciti» e lo scrive.</p><p class="${altro ? 'si' : ''}">${!altro ? 'Ancora non è entrato nessuno.' : stesso ? `È entrato, ma avete scelto tutti e due ${esc(aChi(c, 2))}: uno dei due cambia.` : pr ? `Tutto pronto: con te viene ${esc(aChi(c, 2))}. Scendete quando vuoi.` : `È entrato, e sta guardando ${esc(aChi(c, 2))}.`}</p>${altro ? tastoChat() : ''}<h3>Tu chi sei?</h3></div>`;
    if (!altro) return `<div class="linsala"><h3>Stanza ${COD()}</h3><p>${performance.now() - entrato > 5000 ? 'Qui dentro non c\'è nessuno. Controlla il codice, o chiedi se la stanza è ancora aperta.' : 'Busso. Un attimo.'}</p>${performance.now() - entrato > 5000 ? '<button class="tasto forte" data-a="linUnisci">Riscrivi il codice</button>' : ''}</div>`;
    if (altro.fase === 'gioco') return `<div class="linsala"><h3>Un attimo</h3><p>${esc(corto(c))} sta finendo una cosa: appena ha fatto si va. Intanto scegli con chi scendi.</p></div>`;
    return `<div class="linsala"><h3>${esc(corto(c))} ti aspetta</h3><p>Scegli con chi scendi${altro.diff != null && T.durezza(altro.diff) ? `: andate a ${esc(T.durezza(altro.diff))}` : ''}. Hai le tue cose, e quello che guadagni resta tuo.</p>${stesso ? `<p class="no">${altri().length > 1 ? `${esc(corto(c))} è già preso: scegline un altro.` : `Il Garzone è già preso, e tu per ora hai solo lui. Chiedi al tuo amico di scendere con un altro.`}</p>` : prontoSala ? '<p class="si">Sei pronto. Si parte appena tocca lui.</p>' : ''}${tastoChat()}</div>`;
  }
  function vestiSala() { // la schermata di sempre, con due ritocchi
    el.gioco.classList.toggle('ospite', ruolo === 'ospite'); const c = altro?.fase === 'gioco' ? null : altro?.chi, stesso = c && c === mioChi(), b = el.foglio.querySelector('[data-a="parti"]'); if (c) { const t = el.foglio.querySelector(`[data-a="scegli:chi:${c}"]`); if (t && c !== mioChi()) { t.classList.add('preso'); t.dataset.a = 'indizio:' + c; const s = t.querySelector('small'); if (s) s.textContent = 'preso'; } }
    if (b) { b.innerHTML = ruolo === 'ospite' ? prontoSala ? 'Sei pronto<small>tocca per ripensarci</small>' : 'Sono pronto<small>si parte quando siete in due</small>' : altro?.pr && !stesso ? `Scendete in due<small>con ${esc(corto(c))}</small>` : 'Scendete in due<small>quando il tuo amico è pronto</small>'; b.classList.toggle('piano', ruolo === 'oste' ? !altro?.pr || !!stesso : prontoSala); }
  }
  const rifaiSala = () => { if (fase === 'sala' && aperto() && el.foglio.querySelector('.linsala')) { S.rifa = 1; azioni.prepara(); } };
  function inSala(nome, f, a) {
    if (nome === 'parti') return ruolo === 'oste' ? comincia() : dichiara(); if (nome === 'tornaOsteria') { lascia(); return osteria(S.frase); } if (nome === 'indizio' && a[0] === altro?.chi) return dici('È già preso.', 1400);
    if (nome === 'scegli') prontoSala = false; const v = f(...a); if (nome === 'prepara') vestiSala(); if (['prepara', 'scegli', 'diffi'].includes(nome)) dilloA(); return v;
  }
  function dichiara() { if (altro?.fase !== 'sala') return suono.fx('no'); if (altro.chi === mioChi()) { suono.fx('no'); return rifaiSala(); } prontoSala = !prontoSala; suono.fx('prendi'); dilloA(); rifaiSala(); }
  function pacchetto() { const M = S.M, c = mioChi(), s = G.sceltaDi(M, c); return { c, s, x: M.mae?.[c] || null, sc: M.scaffali?.[c] || {}, d: M.dispensa, g: M.garzoni, ri: M.ricette || [] }; } // quello che serve per far nascere il tuo personaggio com'è a casa tua
  function comincia() {
    const c = altro?.chi, m = altro?.m; if (!altro || !altro.pr || c === mioChi() || !PERSONAGGI[c] || m?.c !== c || !pulito(m)) { suono.fx('no'); return rifaiSala(); }
    const M = S.M, X = G.nuovoMeta(), s = m.s || {}; Object.assign(X, { chi: c, garzoni: +m.g || 0, liberi: { [c]: 1 }, ricette: Array.isArray(m.ri) ? m.ri : [], dispensa: { ...X.dispensa, ...Object.fromEntries(Object.keys(X.dispensa).map(k => [k, Math.max(0, Math.min(9, +m.d?.[k] || 0))])) }, scelte: { [c]: s } }); X.mae = m.x ? { [c]: m.x } : {}; X.scaffali = { [c]: m.sc || {} }; for (const k of ['arma', 'mano', 'incanto']) if (s[k] && (ARMI[s[k]] || MANI[s[k]] || INCANTI[s[k]])) X.sblocchi[s[k]] = 1; if (s.tec) X.maestria[s.arma] = 1;
    M.coppia = coppia; const P = G.nuovaPartita(M, { chi: mioChi(), due: c }), Q = G.nuovaPartita(X, { chi: c, solo: 1, diff: P.diff, seme: P.seme ^ 0x5bd1e995 }), dati = {}; for (const k of SUOI) if (Q[k] !== undefined && k !== 'uno' && k !== '_h') dati[k] = Q[k]; P.due = compagno(P, dati); aggancia(P.due); P.davanti = 0;
    soloP = S.P; S.P = P; M.bossPrima = P.boss; fase = 'gioco'; io = 0; n = 0; guida = 0; pronti = [0, 0]; sola = false; vuole = null; coda = []; chieste = []; fatte.clear(); visto = ultima(altro); chiesto = altro.vuole || 0; T.parte(); for (const o of [P.arma, P.mano, P.incanto]) if (o) M.visti.armi[o.id] = 1; S.foglio = null; if (aperto()) chiudi(); history.replaceState(null, '', `/?stanza=${ST.codice}`); T.registra(true); dilloA(); mandaStato(true); entra(true);
  }

  // ================= USCIRE, FINIRE, RIPRENDERE =================
  const chiSono = p => `${esc(corto(p.P.chi))} e ${esc(corto(p.P.due.chi))}, ${esc(nomePiano(p.P).toLowerCase())}`;
  function uscita() { locale++; foglio(`<div class="spazio"></div><h2>Uscite?</h2><p style="font-size:18px">La partita in due resta salvata su tutti e due i telefoni: la riprendete quando volete. La tua discesa da solo, se ne hai una, è rimasta com'era.${div ? ' Per finirla qui prima dovete ritrovarvi.' : ''}</p><button class="tasto forte" data-a="linEsci">Esco, la riprendiamo dopo</button>${div ? '' : `<button class="tasto piano" data-a="mollaSi">Finiamola qui<small>${sola ? 'tenete i tappi guadagnati finora' : 'deve dire di sì anche l\'altro'}</small></button>`}<button class="tasto piano" data-a="chiudi">Resto</button><div class="spazio"></div>`); locale--; }
  azioni.linEsci = () => { T.registra(true); lascia(); S.foglio = null; chiudi(); osteria(S.frase); };
  function finito() { // la discesa in due è finita: si torna nella stanza, se l'altro c'è ancora
    const insiemeAncora = ST.aperta && !!altro && !sola; memo(POSTO, null); S.b = S.vis = null; S.P = soloP; soloP = null; fase = 'sala'; sola = false; vuole = null; coda = []; chieste = []; n = 0; fatte.clear(); attesa = null; prontoSala = false; S.foglio = null; chiudi(); if (!insiemeAncora) { S.M.coppia = coppia; fase = null; lascia(); return osteria(S.frase); } coppia = S.M.coppia; S.M.coppia = null; T.registra(true); dilloA(); S.stato = 'osteria'; osteria(S.frase); azioni.prepara();
  }
  azioni.linRiprendi = come => {
    const p = posto(); if (!p) return osteria(S.frase); if (come === 'butta') { memo(POSTO, null); return azioni.tornaOsteria(); }
    if (come !== 'qui' && come !== 'due') return foglio(`<div class="spazio"></div><h2>La discesa in due</h2><p style="font-size:18px">${chiSono(p)}.</p>${CASA ? `<button class="tasto forte" data-a="linRiprendi:due" autofocus>Da due telefoni<small>${p.ruolo === 'oste' ? `riapri la stanza ${esc(String(p.codice).toUpperCase())}` : `rientri nella stanza ${esc(String(p.codice).toUpperCase())}`}</small></button>` : ''}<button class="tasto ${CASA ? 'piano' : 'forte'}" data-a="linRiprendi:qui">Qui, su un telefono solo<small>li muovi tutti e due</small></button><button class="tasto piano" data-a="tornaOsteria">Indietro</button><button class="tasto piano poco" data-a="linRiprendi:butta">Buttala via</button><div class="spazio"></div>`);
    if (come === 'qui') { ruolo = 'oste'; sola = true; monta(p); riprendi(); return; } if (p.ruolo !== 'oste' && CODICE.test(p.codice)) return rientra(p); riapri(p);
  };
  function monta(p) { fase = 'gioco'; soloP = S.P; io = p.io ? 1 : 0; n = p.n || 0; guida = p.guida ? 1 : 0; pronti = [0, 0]; coda = []; chieste = []; const tieni = Object.fromEntries(['vittorie', 'quadri', 'cerca', 'manca', 'nana'].map(k => [k, p.P[k]])); if (p.div?.P0?.mappa && !sola) ridividi(p.div); else prendiPartita(p.P); if (S.P) Object.assign(radice(S.P), tieni); return !!S.P; }
  function riprendi() { S.foglio = null; if (aperto()) chiudi(); entra(false); if (div?.giu) terra(); pubblica(true); disegna(); }
  async function riapri(p) { avviso('Riapro la stanza', 'Un attimo.', ' '); try { await ST.apri(p.ruolo === 'oste' && CODICE.test(p.codice) ? p.codice : undefined); } catch { return avviso('La stanza non si apre', 'Il collegamento non risponde. Intanto puoi andare avanti su questo telefono.', '<button class="tasto forte" data-a="linRiprendi:qui">Vado avanti qui</button><button class="tasto piano" data-a="linVia">Torna indietro</button>'); } ruolo = 'oste'; ospite = null; altro = null; visto = -1; if (!monta(p)) return lascia(); altroT = performance.now(); history.replaceState(null, '', `/?stanza=${ST.codice}`); dilloA(); riprendi(); T.registra(true); }
  function rientra(p) { // era ospite: la partita buona ce l'ha chi ha aperto
    ruolo = 'ospite'; if (!monta(p)) return lascia(); cercando = true; altroT = performance.now(); ST.entra(p.codice); dilloA(); locale++; foglio(`<div class="spazio"></div><h2>Rientro</h2><p style="font-size:18px">Cerco ${esc(nome(1 - io))}. Se non torna, vai avanti tu con tutti e due.</p><button class="tasto piano" data-a="linSola">Vado avanti io</button><button class="tasto piano" data-a="linEsci">Torno all'osteria</button><div class="spazio"></div>`); locale--;
  }
  function piena() { lascia(); foglio('<div class="spazio"></div><h2>La stanza è piena</h2><p style="font-size:18px">In cantina si scende in due, e ci sono già tutti. Se quello che manca sei tu, con un altro telefono, chiedi a chi ha creato la stanza di farti entrare, poi riprova.</p><button class="tasto forte" data-a="tornaOsteria" autofocus>Va bene</button><div class="spazio"></div>'); }
  function versioni() { lascia(); foglio('<div class="spazio"></div><h2>Avete due versioni diverse</h2><p style="font-size:18px">Il gioco si è aggiornato mentre giocavate. Ricaricate la pagina tutti e due e riprendete da lì: la partita è salvata.</p><button class="tasto forte" data-a="linRicarica" autofocus>Ricarica</button><div class="spazio"></div>'); }
  azioni.linRicarica = () => location.reload();

  // ================= GLI AGGANCI PER LA PAGINA =================
  const conta1 = (p, f, vuoto = []) => { if (!insieme() || squadra(p).length < 2 || p === mio()) return f(S.M); const M = ombra ||= G.nuovoMeta(); f(M); return vuoto; }; let ombra = null; // i passi avanti dell'altro li segna il suo telefono
  const API = {
    spia: null, diviso: () => div, incontra, giu: giuDiv, vinto: g => { if (div) div.vinte.push(g.tipo); }, amico, muove, pannello, inLotta, dopo, regia, conserva, conta: conta1, insieme, fuori: () => fase, stato: () => ({ fase, ruolo, io, n, sola, guida, pronti: [...pronti], vuole, coda: coda.length, attesa, conti: { ...conti }, altro: !!altro, aperta: ST.aperta, salto, mio: S.P && S.P.due !== undefined ? S.P === mio() : null }), ST, diario, impronta: () => impronta(), testo: () => riassunto(radice(S.P)) + (lotta() ? riassunto(S.b.L) : ''),
    copia: () => JSON.parse(JSON.stringify({ P: radice(S.P), L: lotta() ? S.b.L : null })),
    foglio: o => { if (on() && !sola && (locale || lotta() || S.stato !== 'esplora')) o.loc = 1; if (on()) laMia(o); }, // un foglio aperto per leggere resta su questo telefono
    mioDi: P => insieme() ? mio() : P, caso: P => insieme() ? caso(radice(P).Rb) : Math.random(),
    fine(M, P, v, f) { vinta = v ? 1 : 0; if (!on()) return f(); const p = sq()[1 - io], c = p.chi, m0 = structuredClone(M.mae || {}), v0 = structuredClone(M.vinte || {}), r = f(); if (M.mae) { if (m0[c]) M.mae[c] = m0[c]; else delete M.mae[c]; } for (const d in M.vinte || {}) { if (v0[d]?.[c]) M.vinte[d][c] = v0[d][c]; else delete M.vinte[d][c]; } if (Array.isArray(r.maestria)) r.maestria = r.maestria.filter(x => x.chi !== c); return r; },
    menu: () => { if (salva.inProva()) return ''; const p = posto(); return `${p ? `<button class="tasto piano scorc" data-a="linRiprendi">Riprendi la discesa in due<small>${chiSono(p)}</small></button>` : ''}<button class="tasto piano linm" data-a="linApri">Crea una stanza<small>in due, da due telefoni</small></button><button class="tasto piano linm" data-a="linUnisci">Unisciti<small>alla stanza di un amico</small></button>`; },
    avvio() { // tutti i tocchi passano di qui; poi si guarda se il link porta in una stanza
      for (const k of Object.keys(azioni)) { const f = azioni[k]; orig[k] = f; azioni[k] = (...a) => smista(k, f, a); } setInterval(giro, 70); if (!CASA || salva.inProva()) return; const c = (new URLSearchParams(location.search).get('stanza') || '').toLowerCase(); if (!CODICE.test(c)) return; const p = posto();
      if (p?.codice === c) return p.ruolo === 'oste' ? riapri(p) : rientra(p); entraSala(c);
    }
  }; return API;
}
