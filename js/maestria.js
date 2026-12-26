// La maestria: ogni personaggio ha tre livelli, che restano da una discesa all'altra e valgono dalla discesa dopo.
// Uno: gli oggetti epici e i ruoli. Due: i doni doppi, la sua mossa combo, Malora e Temporale. Tre: le leggendarie, Vuoto e Tempesta, e la sua combo più forte.
// Una combo non costa Fiato e non occupa una mossa: si accende da sola quando la condizione c'è, e poi decidi tu quando usarla.
import { REGOLE } from './regole.js';
import { accesi, riaccendi } from './pezzi.js';
import { lancia, RICETTE } from './ricette.js';
import { esegui } from './codice.js';
import { malanni } from './vie.js';
import { inMano } from './coppia.js';
const K = () => REGOLE.maestria, D = { f: 'combo' };
const F = b => (b?.P?.mae ?? 3) > 2 ? K().forte : 1, A = (b, n) => Math.round((b ? b.a(n) : n) * F(b)), una = (n, s, p) => n === 1 ? s : p;
export const TETTO = P => (P.mae ?? 3) > 2 ? 3 : (P.mae ?? 3) > 0 ? 2 : 1; // la rarità più alta che si trova: 1 rari, 2 epici, 3 leggendari
const conta = (k, n = 1) => b => { b.g[k] = (b.g[k] || 0) + n; };

// ---------- la combo di ognuno: q quanto serve, conta a che punto sei, h quello che tiene il conto ----------
export const COMBO = {
  garzone: { n: 'Straordinari', g: 'fiato', col: '#ffb45c', q: 10, serve: 'dieci mosse nello stesso scontro', conta: b => b.g.azioni || 0,
    t: b => `Riprendi ${F(b) > 1 ? 3 : 2} Fiato, e fino a fine turno i tuoi attacchi fanno +${K().straord}% danni.`, usa(b) { b.f.straord = 1; b.respira(F(b) > 1 ? 3 : 2); }, h: { danno: (b, v, n) => b.f.straord ? n * (1 + K().straord / 100) : n } },
  diva: { n: 'Gran finale', g: 'commedia', col: '#ff9ac0', q: 5, serve: 'cinque mosse di fila, ognuna diversa da quella prima', conta: b => b.g.varie || 0,
    t: b => `${A(b, 11)} danni e Debole 2 a tutti i nemici, e ti curi di ${A(b, 4)}.`, usa(b) { b.tutti(A(b, 11), D); if (b.fine) return; b.statoTutti('debole', 2); b.cura(A(b, 4)); }, h: { dopoAzione(b, v, a) { b.g.varie = a !== b.g.prec ? (b.g.varie || 0) + 1 : 1; b.g.prec = a; } } },
  dottore: { n: 'Tutto acceso', g: 'innesto', col: '#c8e65a', q: 4, serve: 'gli innesti che scattano 4 volte nello stesso turno', conta: b => b.f.scatti || 0,
    t: b => `Per ogni innesto acceso ${A(b, 4)} danni a tutti i nemici e ${A(b, 3)} Guardia. Quelli spenti si riaccendono.${b ? ` Adesso ne hai ${accesi(b).length}.` : ''}`, usa(b) { riaccendi(b); const n = Math.max(1, accesi(b).length); b.tutti(A(b, 4) * n, D); if (!b.fine) b.dai(A(b, 3) * n); }, h: {} },
  zolfo: { n: 'Reazione a catena', g: 'becher', col: '#ffe45c', q: 3, serve: 'tre ricette diverse nello stesso scontro', conta: b => (b.g.fatte || []).length,
    t: b => `Rilanci le ultime tre ricette, tutte insieme, al ${Math.round(K().catena * F(b) * 100)}% della forza.${b?.g?.fatte?.length ? ` Adesso: ${b.g.fatte.slice(-3).map(k => RICETTE[k]?.n).filter(Boolean).join(', ')}.` : ''}`, usa(b) { const f = b.g.forte || 1; for (const k of b.g.fatte.slice(-3)) if (!b.fine) { b.g.forte = K().catena * F(b); lancia(b, b.ok(b.tg), { k }); } b.g.forte = f; },
    h: { lanciata(b, v, k) { b.g.fatte = [...(b.g.fatte || []).filter(x => x !== k), k]; } } },
  ctrlz: { n: 'Ricorsione', g: 'giri', col: '#7fd6ff', q: 8, serve: 'otto righe eseguite nello stesso scontro', conta: b => b.g.righeQ || 0,
    t: b => `Le ultime quattro righe che hai scritto ripartono tutte${F(b) > 1 ? `, con ${Math.round((F(b) - 1) * 100)}% di forza in più` : ''}. Il programma che stai scrivendo resta com'è.`, usa(b, i) { const p = b.g.prog || [], l = (b.g.ricorda || []).slice(-4); if (!l.length) return; const scrivi = x => { b.g.prog = x; b.evento({ t: 'scritta', prog: x, poi: b.g.poi }); }; scrivi(l); esegui(b, i, { forza: F(b), ultime: 4 }); if (!b.fine) scrivi(p); },
    h: { scritta(b, v, r) { b.g.ricorda = [...(b.g.ricorda || []), r].slice(-4); }, riga: conta('righeQ') } },
  tempera: { n: 'Vernissage', g: 'tela', col: '#d79aff', q: 2, serve: 'due creature nate dalla tela nello stesso scontro', conta: b => b.g.nate || 0,
    t: b => `Per ogni creatura nata in questo scontro, fino a 4: ${A(b, 6)} danni a tutti i nemici e ${A(b, 4)} Guardia.`, usa(b) { const n = Math.min(4, b.g.nate || 1); b.tutti(A(b, 6) * n, D); if (!b.fine) b.dai(A(b, 4) * n); }, h: { animata: conta('nate') } },
  cartomante: { n: 'Poker', g: 'carta', col: '#ffd76a', q: 3, serve: 'tre coppie di carte nello stesso scontro', conta: b => b.g.coppieQ || 0,
    t: b => `${A(b, 10)} danni e Crepa ${F(b) > 1 ? 3 : 2} a tutti i nemici. Se hanno tutti la stessa carta, il doppio dei danni.`, usa(b) { const c = b.vivi().map(i => inMano(b.foes[i])), pari = c.length > 1 && c[0] != null && c.every(x => x === c[0]); b.tutti(A(b, 10) * (pari ? 2 : 1), D); if (!b.fine) b.statoTutti('crepa', F(b) > 1 ? 3 : 2); }, h: { coppia: conta('coppieQ') } },
  astrologo: { n: 'Congiunzione', g: 'cadente', col: '#a9b8ff', q: 3, serve: 'tre previsioni avverate nello stesso scontro', conta: b => b.g.avverate || 0,
    t: b => `${A(b, 20)} danni al nemico scelto, la metà agli altri, e riprendi 1 Fiato.`, usa(b, i) { const n = A(b, 20); for (const j of b.vivi()) b.colpisci(j, j === i ? n : Math.round(n / 2), D); if (!b.fine) b.respira(1); }, h: {} },
  sarta: { n: 'Sfilata', g: 'forbici', col: '#ff8f7a', q: 3, serve: 'toppe di tre colori diversi cucite nello stesso scontro', conta: b => (b.g.colori || '').length,
    t: b => `Per ogni toppa che hai addosso ${A(b, 3)} danni a tutti i nemici e ${A(b, 2)} Guardia. Il vestito resta intero.${b?.P?.abito != null ? ` Adesso ne hai ${b.P.abito.length}.` : ''}`, usa(b) { const n = Math.max(1, (b.P.abito || '').length); b.tutti(A(b, 3) * n, D); if (!b.fine) b.dai(A(b, 2) * n); }, h: { toppa(b, v, c) { if (!(b.g.colori || '').includes(c)) b.g.colori = (b.g.colori || '') + c; } } },
  lampionaio: { n: 'Mezzogiorno', g: 'acceso', col: '#ffe9a8', q: 4, serve: 'passare 4 volte dalla luce all\'ombra, o al contrario', conta: b => b.g.girate || 0,
    t: b => `${A(b, 11)} danni e Brucia ${A(b, 4)} a tutti i nemici.`, usa(b) { b.tutti(A(b, 11), D); if (!b.fine) b.statoTutti('brucia', A(b, 4)); }, h: { cambialuce(b, v, i, come) { if (b.g.lumeQ && come !== b.g.lumeQ) b.g.girate = (b.g.girate || 0) + 1; b.g.lumeQ = come; } } },
};
// ---------- le due di tutti, a due gradini: la usi piccola subito, o aspetti la grande ----------
const fresco = (b, k) => b.g['me_' + k] != null && b.g['me_' + k] >= b.turno - 1, qui = (b, k) => b.vivi().some(i => b.foes[i].st[k] > 0);
export const TEMPI = [['brucia', 'Fuoco', b => qui(b, 'brucia') || fresco(b, 'brucia')], ['lampo', 'Fulmine', b => fresco(b, 'lampo')], ['gelo', 'Gelo', b => qui(b, 'gelo') || qui(b, 'congelato') || fresco(b, 'gelo')], ['bagnato', 'Pioggia', b => qui(b, 'bagnato')], ['folata', 'Vento', b => fresco(b, 'folata')]];
const maltempo = b => TEMPI.filter(x => x[2](b));
export const SCALE = {
  malanni: { gradini: [{ q: 3, liv: 2, n: 'Malora', g: 'malora', col: '#c9a0dc', t: b => `Il nemico scelto prende ${b ? b.a(K().malora[0]) : K().malora[0]} danni, e per 2 turni il ${K().malora[1]}% di danni in più.`, usa(b, i) { b.colpisci(i, b.a(K().malora[0]), D); b.foes[i].hp > 0 && b.stato(i, 'malora', 2, 'passa'); } },
    { q: 5, liv: 3, n: 'Vuoto', g: 'vuoto', col: '#b388ff', t: b => `Il nemico scelto prende ${b ? b.a(K().vuoto[0]) : K().vuoto[0]} danni subito. Poi per 2 turni non si difende più: ${K().vuoto[1]}% di danni in più, e la sua Guardia ne ferma solo il ${100 - K().vuoto[1]}%.`, usa(b, i) { b.foes[i].st.malora = 0; b.stato(i, 'vuoto', 2, 'passa'); b.colpisci(i, b.a(K().vuoto[0]), D); } }],
    serve: 'malanni diversi sullo stesso nemico', dove: 'Una volta per nemico.', conta: b => malanni(b.foes[b.ok(b.tg)]), usata: b => !!b.foes[b.ok(b.tg)]?.m.combo, segna: (b, i) => { b.foes[i].m.combo = 1; } },
  meteo: { gradini: [{ q: 3, liv: 2, n: 'Temporale', g: 'lampo', col: '#fbc64a', t: b => `Un fulmine da ${b ? b.a(K().temporale) : K().temporale} danni su ogni nemico, e Bagnato 2 a tutti.`, usa(b) { b.statoTutti('bagnato', 2); for (const i of b.vivi()) if (!b.fine) b.fulmine(b.a(K().temporale), i); } },
    { q: 5, liv: 3, n: 'Tempesta', g: 'folata', col: '#8fe0ff', t: b => `${b ? b.a(K().tempesta[0]) : K().tempesta[0]} danni a tutti i nemici, poi ${K().tempesta[1]} fulmini da ${b ? b.a(K().tempesta[2]) : K().tempesta[2]} su ognuno. Chi resta in piedi salta il turno.`, usa(b) { b.statoTutti('bagnato', 3); b.tutti(b.a(K().tempesta[0]), D); for (let k = 0; k < K().tempesta[1]; k++) for (const i of b.vivi()) if (!b.fine) b.fulmine(b.a(K().tempesta[2]), i); for (const i of b.vivi()) b.stordisci(i); } }],
    serve: 'tempi diversi in campo: Fuoco, Fulmine, Gelo, Pioggia, Vento', dove: 'Una volta a scontro. Un tempo vale nel turno in cui lo usi e in quello dopo.', conta: b => maltempo(b).length, usata: b => !!b.g.co_meteo, segna: b => { b.g.co_meteo = 1; } },
};
// ---------- a che punto sono: la pagina e i bot leggono da qui ----------
export function pronte(b) { // [{id, n, g, col, ora, q, pronta, t, serve}]
  const o = [], mae = b.P.mae ?? 3, C = COMBO[b.P.chi]; if (b.fine) return o;
  if (C && mae > 1 && !b.g.co_sua) { const n = C.conta(b); o.push({ id: 'sua', n: C.n, g: C.g, col: C.col, ora: Math.min(C.q, n), q: C.q, pronta: n >= C.q, t: C.t(b), serve: C.serve, dove: 'Una volta a scontro.' }); }
  for (const id in SCALE) { const X = SCALE[id], gr = X.gradini.filter(x => x.liv <= mae); if (!gr.length || X.usata(b)) continue; const n = X.conta(b), ora = gr.filter(x => n >= x.q).pop(), poi = gr.find(x => n < x.q), m = ora || poi; o.push({ id, n: m.n, g: m.g, col: m.col, ora: Math.min(n, (poi || m).q), q: (poi || m).q, pronta: !!ora, poi: ora && poi ? poi.n : '', t: m.t(b), serve: `${m.q} ${X.serve}`, dove: X.dove }); }
  return o;
}
export function usaCombo(b, id) { // la mossa vera e propria
  const c = pronte(b).find(x => x.id === id), i = b.ok(b.tg); if (!c?.pronta || i < 0) return false; b.tg = i;
  b.evento({ t: 'combo', id, n: c.n, col: c.col, g: c.g, i }); b.f.combo = 1;
  if (id === 'sua') { b.g.co_sua = 1; COMBO[b.P.chi].usa(b, i); } else { const X = SCALE[id], n = X.conta(b), g = X.gradini.filter(x => x.liv <= (b.P.mae ?? 3) && n >= x.q).pop(); X.segna(b, i); g.usa(b, i); }
  b.impresa('@mae', 0, 'usata'); if (!b.fine) b.chiama('comboFatta', id, i); b.tg = b.ok(b.tg); return true;
}
// Quello che tiene il conto, sempre acceso: serve anche a chi la combo la sta ancora imparando
export const TIENE = chi => ({ h: { ...(COMBO[chi]?.h || {}) } });
export const IMPARA = { h: { dopoAzione(b) { const C = COMBO[b.P.chi]; if (C && !b.g.maeOk && C.conta(b) >= C.q) { b.g.maeOk = 1; b.impresa('@mae', 1, 'combo'); } } } };

// ---------- i tre livelli ----------
export const PREMI_MAE = [
  ['Oggetti epici', 'I ruoli, dal livello 5'],
  ['La sua mossa combo', 'Doni doppi, di due spiriti insieme', 'Malora e Temporale'],
  ['Armi e doni leggendari', 'Vuoto e Tempesta', 'La sua combo più forte'],
];
export function prova(chi, l) { // cosa bisogna fare per il prossimo livello
  const C = COMBO[chi]; return [{ k: 'terzo', n: 1, t: 'Batti il boss del terzo piano.' }, { k: 'combo', n: K().scontri, t: `${C ? C.serve[0].toUpperCase() + C.serve.slice(1) : ''}, per ${K().scontri} scontri.` }, { k: 'boss', n: K().boss, t: `Batti ${K().boss} boss. Oppure vinci una discesa, e vale subito.` }][l];
}
export const stato = (M, chi) => ({ l: 0, n: 0, ...(M.mae?.[chi] || {}) });
export function avanzaMae(M, chi, k, v = 1) { // un passo avanti. Restituisce il livello appena raggiunto, per la medaglia
  const s = stato(M, chi), p = prova(chi, s.l); if (!p) return []; const vale = p.k === k ? v : k === 'vinta' && p.k === 'boss' ? p.n : 0; if (!vale) return [];
  s.n += vale; const su = s.n >= p.n; if (su) { s.l++; s.n = 0; } (M.mae ||= {})[chi] = s; return su ? [{ mae: s.l, chi }] : [];
}
export function eredita(M, ARMI) { // chi giocava già da prima: quello che aveva se lo tiene
  M.mae = {}; if (!(M.garzoni > 0 || M.record > 0)) return; const vinto = chi => Object.values(M.vinte || {}).some(v => v[chi] > 0), leg = chi => Object.keys(M.sblocchi || {}).some(id => ARMI[id]?.di === chi && ARMI[id].r > 2);
  for (const chi of Object.keys(COMBO)) if (chi === 'garzone' || M.liberi?.[chi]) { const l = vinto(chi) || leg(chi) ? 3 : (M.record || 0) >= 4 ? 1 : 0; if (l) M.mae[chi] = { l, n: 0 }; }
}
