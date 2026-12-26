// La maestria: ogni personaggio ha la sua esperienza, che prende solo a fine discesa. Tre livelli, che valgono dalla discesa dopo.
// Uno: gli oggetti epici e i ruoli. Due: ritratto d'argento, i doni doppi e la sua mossa combo. Tre: ritratto d'oro, le leggendarie, e la sua combo più forte.
// La combo è una sola a testa, legata a quello che sa fare lui, e va guadagnata: si accende quando l'impresa è riuscita, non costa Fiato, e si usa una volta a scontro.
import { REGOLE } from './regole.js';
import { accesi, riaccendi } from './pezzi.js';
import { esegui, largo } from './codice.js';
import { graffio } from './personaggi.js';
import { unisci } from './coppia.js';
import { agisce } from './tela.js';
import { metti } from './lampionaio.js';
import { COMBO_Q } from './custode.js';
const K = () => REGOLE.maestria, D = { f: 'combo' };
const F = b => (b?.P?.mae ?? 3) > 2 ? K().forte : 1, piu = b => F(b) > 1, A = (b, n) => Math.round((b ? b.a(n) : n) * F(b));
export const TETTO = P => (P.mae ?? 3) > 2 ? 3 : (P.mae ?? 3) > 0 ? 2 : 1; // la rarità più alta che si trova: 1 rari, 2 epici, 3 leggendari
// i cinque elementi di Zolfo: contano solo quelli che mettono le sue ricette, e su che nemico
const ELEMENTI = [['brucia', 'f'], ['lampo', 'l'], ['gelo', 'g'], ['muffa', 'm'], ['crepa', 'c']], EL = Object.fromEntries(ELEMENTI);
export function elemento(b, i, k) { const e = b.foes[i], c = EL[k]; if (!e || !c || !b.f.ricetta) return; const q = 'el' + e.uid, s = b.g[q] || ''; if (!s.includes(c)) b.g[q] = s + c; }
const suoi = (b, i) => b.g['el' + b.foes[i]?.uid] || '', pieno = b => { const t = b.ok(b.tg), v = b.vivi(); return v.length ? v.reduce((m, i) => suoi(b, i).length > suoi(b, m).length ? i : m, t) : -1; }; // il nemico che ne ha di più, e a parità quello scelto
const diverse = l => new Set((l || []).map(x => String(x).split(':')[0])).size;

// ---------- la combo di ognuno: q quanto serve, conta a che punto sei, segni cosa hai già fatto, h quello che tiene il conto ----------
export const COMBO = {
  garzone: { n: 'Straordinari', g: 'fiato', col: '#ffb45c', q: 4, serve: 'Colpo, Tecnica, Mancina e Incanto nello stesso turno', conta: b => ['colpo', 'tecnica', 'mano', 'incanto'].filter(a => b.f['n_' + a] > 0).length, segni: b => [['att', b.f.n_colpo], ['stella', b.f.n_tecnica], ['guardia', b.f.n_mano], ['lampo', b.f.n_incanto]],
    t: b => `Il turno ricomincia: riprendi ${K().straord[0]} Fiato, e Mancina e Incanto sono di nuovo pronti.${piu(b) ? ` Fino a fine turno i tuoi attacchi fanno +${K().straord[1]}% danni.` : ''}`, usa(b) { for (const a of ['colpo', 'tecnica', 'mano', 'incanto']) { b.f['n_' + a] = 0; b.f['u_' + a] = 0; } b.inc = 0; b.g.manoRic = 0; if (piu(b)) b.f.straord = 1; b.respira(K().straord[0]); }, h: { danno: (b, v, n) => b.f.straord ? n * (1 + K().straord[1] / 100) : n } },
  diva: { n: 'Sette vite', g: 'graffio', col: '#ff9ac0', q: 5, serve: 'Nana che graffia, ruba o fa le fusa cinque volte di fila, senza che tu perda vita', conta: b => b.g.subQ === b.P.stat.subiti ? b.g.nanaQ || 0 : 0,
    t: b => `Nana graffia ${piu(b) ? 10 : 7} volte, su nemici a caso.`, usa(b) { for (let k = piu(b) ? 10 : 7; k > 0 && !b.fine; k--) { const j = b.aCaso(); if (j < 0) break; b.evento({ t: 'nana', k: 'graffia', i: j }); b.colpisci(j, graffio(b, j), { f: 'gatta' }); } }, h: { nanaHa(b) { b.g.nanaQ = (b.g.subQ === b.P.stat.subiti ? b.g.nanaQ || 0 : 0) + 1; b.g.subQ = b.P.stat.subiti; } } },
  dottore: { n: 'Tutto acceso', g: 'innesto', col: '#c8e65a', q: 3, serve: 'tre innesti diversi che lavorano nello stesso turno', conta: b => b.f.scatti || 0,
    t: b => `Per ogni innesto acceso ${A(b, 5)} danni a tutti i nemici e ${A(b, 4)} Guardia. Prima, quelli spenti si riaccendono.${b ? ` Adesso ne hai ${accesi(b).length}.` : ''}`, usa(b) { riaccendi(b); const n = Math.max(1, accesi(b).length); b.tutti(A(b, 5) * n, D); if (!b.fine) b.dai(A(b, 4) * n); }, h: {} },
  zolfo: { n: 'Vuoto', g: 'vuoto', col: '#b388ff', q: 5, serve: 'i cinque elementi delle sue ricette sullo stesso nemico: Fuoco, Fulmine, Gelo, Muffa e Crepa', conta: b => { const i = pieno(b); return i < 0 ? 0 : suoi(b, i).length; }, segni: b => { const i = pieno(b), s = i < 0 ? '' : suoi(b, i); return ELEMENTI.map(([k, c]) => [k, s.includes(c)]); },
    t: b => `Si apre sul nemico che ha preso i cinque elementi: ${A(b, K().vuoto[0])} danni subito, poi per ${piu(b) ? 3 : 2} turni non si difende più. Prende l'${K().vuoto[1]}% di danni in più, e la sua Guardia ne ferma solo il ${100 - K().vuoto[1]}%.`, usa(b) { const i = pieno(b); if (i < 0) return; b.stato(i, 'vuoto', piu(b) ? 3 : 2, 'passa'); b.colpisci(i, A(b, K().vuoto[0]), D); }, h: {} },
  ctrlz: { n: 'Compila al primo colpo', g: 'giri', col: '#7fd6ff', q: b => b ? largo(b) : 5, serve: 'lanciare un programma pieno, con le righe tutte diverse, senza che esca un Bug', conta: b => b.g.perfetto ? largo(b) : Math.min(largo(b) - 1, diverse(b.g.prog)),
    t: b => `Quel programma riparte da solo altre ${piu(b) ? 'tre' : 'due'} volte, e senza Bug.`, usa(b, i) { const p = b.g.prog || [], l = (b.g.perfetto || '').split('|').filter(Boolean), scrivi = x => { b.g.prog = x; b.evento({ t: 'scritta', prog: x, poi: b.g.poi }); }, s0 = b.senzaBug; b.senzaBug = 1; for (let k = piu(b) ? 3 : 2; k > 0 && !b.fine; k--) { scrivi(l.slice()); esegui(b, b.ok(i)); } b.senzaBug = s0; if (!b.fine) scrivi(p); },
    h: { bug(b) { b.f.bugQ = 1; }, eseguito(b) { const l = b.g.prog || []; if (!b.g.co_sua && !b.f.bugQ && l.length >= largo(b) && diverse(l) === l.length) b.g.perfetto = l.join('|'); b.f.bugQ = 0; } } },
  tempera: { n: 'Vernissage', g: 'tela', col: '#d79aff', q: 7, serve: 'un Capolavoro in un turno solo: sette pennellate, e nasce', conta: b => b.g.capoQ ? 7 : Math.min(6, b.f.dipQ || 0),
    t: b => `Il Capolavoro si mette in posa: agisce subito altre 3 volte${piu(b) ? `, con ${Math.round((F(b) - 1) * 100)}% di forza in più` : ''}. Se non c'è già più, ${A(b, 12)} danni a tutti i nemici.`, usa(b) { if (!b.g.crea) return void b.tutti(A(b, 12), D); for (let k = 0; k < 3 && !b.fine; k++) agisce(b, F(b)); }, h: { dipinto(b, v, k) { b.f.dipQ = (b.f.dipQ || 0) + k; }, animata(b, v, n) { if (n >= 7 && (b.f.dipQ || 0) >= 7) b.g.capoQ = 1; } } },
  cartomante: { n: 'Poker', g: 'carta', col: '#ffd76a', q: 4, serve: 'quattro carte uguali sullo stesso nemico', conta: b => Math.min(4, b.g.pokerQ || 0),
    t: b => `Tutti i nemici prendono la stessa carta, e fino a fine turno sentono tutto per intero. Poi ${A(b, 8)} danni e Crepa ${piu(b) ? 3 : 2} a ognuno.`, usa(b, i) { unisci(b, i); if (!b.fine) b.tutti(A(b, 8), D); if (!b.fine) b.statoTutti('crepa', piu(b) ? 3 : 2); }, h: { calata(b, v, i, s, n) { if (n > (b.g.pokerQ || 0)) b.g.pokerQ = n; } } },
  astrologo: { n: 'Tempesta', g: 'folata', col: '#8fe0ff', q: 3, serve: 'tre turni di fila con la previsione avverata', conta: b => b.turno - (b.g.avvT ?? -9) > 1 ? 0 : b.g.filaQ || 0,
    t: b => `Era previsto. Su tutti i nemici arriva il tempo intero: Brucia ${A(b, 5)}, Bagnato 3, un fulmine da ${A(b, 10)} danni e Gelo ${piu(b) ? 4 : 3}. Poi una Folata sul nemico scelto.`, usa(b, i) { b.statoTutti('brucia', A(b, 5)); b.statoTutti('bagnato', 3); for (const j of b.vivi()) if (!b.fine) b.fulmine(A(b, 10), j); if (b.fine) return; b.statoTutti('gelo', piu(b) ? 4 : 3); b.stato(b.ok(i), 'folata', 1); }, h: { avverata(b) { if (b.g.avvT === b.turno) return; b.g.filaQ = (b.turno - (b.g.avvT ?? -9) === 1 ? b.g.filaQ || 0 : 0) + 1; b.g.avvT = b.turno; } } },
  sarta: { n: 'Sfilata', g: 'forbici', col: '#ff8f7a', q: 4, serve: 'toppe di tutti e quattro i colori cucite nello stesso scontro', conta: b => (b.g.colori || '').length, segni: b => [['toppar', 'r'], ['toppav', 'v'], ['toppab', 'b'], ['toppao', 'o']].map(([g, c]) => [g, (b.g.colori || '').includes(c)]),
    t: b => `Per ogni toppa che hai addosso ${A(b, 4)} danni a tutti i nemici e ${A(b, 3)} Guardia. Il vestito resta intero.${b?.P?.abito != null ? ` Adesso ne hai ${b.P.abito.length}.` : ''}`, usa(b) { const n = Math.max(1, (b.P.abito || '').length); b.tutti(A(b, 4) * n, D); if (!b.fine) b.dai(A(b, 3) * n); }, h: { toppa(b, v, c) { if (!(b.g.colori || '').includes(c)) b.g.colori = (b.g.colori || '') + c; } } },
  lampionaio: { n: 'Mezzogiorno', g: 'acceso', col: '#ffe9a8', q: 5, serve: 'accendere o spegnere cinque volte nello stesso turno', conta: b => b.f.luciQ || 0,
    t: b => `Tutti i nemici finiscono alla luce, e prendono ${A(b, 13)} danni e Brucia ${A(b, 5)}.`, usa(b) { for (const i of b.vivi()) metti(b, i, 'acceso'); b.tutti(A(b, 13), D); if (!b.fine) b.statoTutti('brucia', A(b, 5)); }, h: { cambialuce(b) { b.f.luciQ = (b.f.luciQ || 0) + 1; } } },
};
Object.assign(COMBO, COMBO_Q);
// ---------- a che punto è: la pagina e i bot leggono da qui ----------
export const quanto = (C, b) => typeof C.q === 'function' ? C.q(b) : C.q;
export function pronte(b) { // la sua, se ce l'ha già e non l'ha usata: [{id, n, g, col, ora, q, pronta, t, serve, segni}]
  const C = COMBO[b.P.chi]; if (b.fine || !C || (b.P.mae ?? 3) < 2 || b.g.co_sua) return []; const n = C.conta(b), q = quanto(C, b);
  return [{ id: 'sua', n: C.n, g: C.g, col: C.col, ora: Math.min(q, n), q, pronta: n >= q, t: C.t(b), serve: C.serve, segni: C.segni?.(b) }];
}
export function usaCombo(b, id) { // la mossa vera e propria
  const c = pronte(b).find(x => x.id === id), i = b.ok(b.tg); if (!c?.pronta || i < 0) return false; b.tg = i;
  b.evento({ t: 'combo', id, n: c.n, col: c.col, g: c.g, i }); b.g.co_sua = 1; COMBO[b.P.chi].usa(b, i);
  if (!b.fine) b.chiama('comboFatta', id, i); b.tg = b.ok(b.tg); return true;
}
// Quello che tiene il conto della combo
export const TIENE = chi => ({ h: { ...(COMBO[chi]?.h || {}) } });

// ---------- l'esperienza: si prende solo a fine discesa, comunque vada, e conta fin dove sei arrivato ----------
export const PREMI_MAE = [
  ['Oggetti epici', 'I ruoli, dal livello 5 della discesa'],
  ['Ritratto d\'argento', 'La sua mossa combo', 'Doni doppi, di due spiriti insieme'],
  ['Ritratto d\'oro', 'Armi e doni leggendari', 'La sua combo più forte'],
];
const livelloDi = x => K().livelli.filter(q => x >= q).length;
export const stato = (M, chi) => { const x = M.mae?.[chi]?.x || 0, l = livelloDi(x), da = l ? K().livelli[l - 1] : 0, a = K().livelli[l] ?? null; return { x, l, da, a, q: a == null ? 1 : (x - da) / (a - da) }; }; // quanta ne ha, che livello è, e quanta parte manca al prossimo
export function quantaXp(P, quanti, vinta) { // piani superati, se la cantina è svuotata, e la difficoltà
  if (!quanti && !(P.stat?.uccisi > 0)) return 0; const X = K().xp; let n = X.scendi; for (let k = 1; k <= quanti; k++) n += X.piano + X.sale * k; return Math.round((n + (vinta ? X.vittoria : 0)) * X.diff[P.diff ?? 1]);
}
export function daiXp(M, chi, n) { const prima = stato(M, chi); (M.mae ||= {})[chi] = { x: prima.x + n, l: livelloDi(prima.x + n) }; return { chi, n, prima, dopo: stato(M, chi) }; }
const PRIME = [120, 450, 1100]; // le soglie della prima versione, quando il livello non si salvava
export function eredita(M, ARMI) { // chi giocava già da prima, e chi aveva la maestria a prove: quello che aveva se lo tiene
  const L = K().livelli, vecchia = M.mae; if (vecchia) { for (const chi in vecchia) { const m = vecchia[chi], l = m.l ?? PRIME.filter(q => m.x >= q).length; vecchia[chi] = { x: Math.max(m.x || 0, l ? L[l - 1] : 0), l }; } return; } // un livello preso non si perde, anche se le soglie si alzano
  M.mae = {}; if (!(M.garzoni > 0 || M.record > 0)) return; const vinto = chi => Object.values(M.vinte || {}).some(v => v[chi] > 0), leg = chi => Object.keys(M.sblocchi || {}).some(id => ARMI[id]?.di === chi && ARMI[id].r > 2);
  for (const chi of Object.keys(COMBO)) if (chi === 'garzone' || M.liberi?.[chi]) { const l = vinto(chi) || leg(chi) ? 3 : (M.record || 0) >= 4 ? 1 : 0; if (l) M.mae[chi] = { x: L[l - 1], l }; }
}
