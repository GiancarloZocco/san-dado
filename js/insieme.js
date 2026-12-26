// Da sole valgono poco, insieme tanto. Qui c'è tutto quello che cresce con la famiglia: i poteri, le mutazioni, e quello che una mutazione impara quando insisti.
// Niente divieti e niente punizioni: una cosa presa a caso funziona, ma la stessa cosa in mezzo alla sua famiglia vale tre volte tanto. I numeri stanno in REGOLE.insieme.
import { REGOLE } from './regole.js';
import { famDi } from './bivio.js';

const K = () => REGOLE.insieme, D = { f: 'dono' }, pi = P => P?.piano || 1, zona = P => Math.floor((pi(P) - 1) / 3);
let conta = () => ({}), fami = () => []; export const conConteggio = (f, g) => { conta = f; fami = g; }; // forme.js ci presta il suo conteggio: così non ci importiamo a vicenda
export const quante = (P, fam) => P?.doni && P.cimeli ? conta(P)[fam] || 0 : 0; // quante cose di quella famiglia hai addosso
export const grado = (P, f) => Math.max(0, Math.min(K().gradi, quante(P, famDi(f)) - 4)); // quante ne hai oltre le prime quattro
export const pieno = (P, f) => quante(P, famDi(f)) >= K().piena; // la mutazione ha imparato la sua seconda cosa

// ---------- i poteri ----------
const forza = (n, fam) => { const c = K().cresce; return Math.max(c[0], c[Math.max(1, Math.min(c.length, n)) - 1] * (K().peso[fam] ?? 1)); }; // con una cosa sola della famiglia, con due, con tre... Le famiglie che bloccano o proteggono salgono più piano
const FERMI = new Set(['brace_1', 'brina_2']); // questi cambiano una regola, non una quantità
const TETTI = { bott_2: 90, bott_5: 150, sete_tecnica: 70, sete_5: 28, eco_colpo: 130, eco_tecnica: 130, eco_mano: 130, eco_5: 150, topo_colpo: 55, topo_1: 100, topo_2: 150, topo_3: 4, topo_6: 5, topo_incanto: 4, lampo_4: 5, lampo_5: 9, piog_4: 9, brina_1: 120, brina_colpo: 3, brina_tecnica: 2, brina_mano: 3, brina_3: 3, brina_4: 4, eco_incanto: 3 };
export function vale(d, v, n) { // quanto vale un potere quando hai n cose della sua famiglia, lui compreso
  if (!d.v || !d.sp || FERMI.has(d.id)) return v;
  if (d.l < 0) return Math.max(d.id === 'sete_mano' ? 1 : 0, Math.round(v / forza(n, d.sp))); // un prezzo, o un tetto: più ne hai, più scende
  return Math.min(Math.max(v, TETTI[d.id] ?? 1e9), Math.max(1, Math.round(v * forza(n, d.sp))));
}
// Lo stesso per gli oggetti che hanno una famiglia: v è quanto valgono con quattro cose, max è il tetto. Se le famiglie sono due vale quella di cui ne hai di più
export function valeC(C, P, n) { if (!C.v) return 0; const v = typeof C.v === 'function' ? C.v() : C.v; const f = piuC(P, C.id); if (P?.doni && n == null) n = (conta(P)[f] || 0) + (P.cimeli.includes(C.id) ? 0 : 1); return Math.min(Math.max(v, C.max ?? 1e9), Math.max(1, Math.round(v * forza(n ?? 4, f)))); }
export const piuC = (P, id) => { const c = P ? conta(P) : {}, l = fami('cimelio', id); return [...l].sort((a, b) => (c[b] || 0) - (c[a] || 0))[0]; }; // la famiglia che conta di più per quell'oggetto
export const uno = s => s.replace(/(^|[^\d,])1 danni\b/g, '$11 danno').replace(/(^|[^\d,])1 monete\b/g, '$11 moneta').replace(/(^|[^\d,])1 punti vita\b/g, '$11 punto vita'); // al singolare quando è uno

// La Folata: quanta parte dei malanni arriva sugli altri. Un terzo da sola, metà con quattro cose di Vento, due terzi quando la mutazione impara
export const soffio = P => { const n = quante(P, 'vento'); return K().soffio[n >= K().piena ? 2 : n >= 4 ? 1 : 0]; };

// ---------- le mutazioni ----------
const num = (k, P) => { const [a, b, c] = K().forme[k]; return Math.max(1, Math.round(a + (b + c * grado(P, k)) * pi(P))); }; // di base, in più a ogni piano, in più a ogni piano per ogni cosa oltre la quarta
const passo = (k, P) => { const [a, c] = K().passi[k]; return Math.floor(a + c * grado(P, k)); }; // questi non guardano il piano: di base, in più per ogni cosa oltre la quarta
const zuppo = (b, i) => b.foes[i]?.hp > 0 && b.foes[i].st.bagnato > 0, grosso = b => b.vivi().sort((x, y) => b.foes[y].hp - b.foes[x].hp)[0] ?? -1, piu = (b, k) => b.vivi().filter(i => b.foes[i].st[k] > 0).sort((x, y) => b.foes[y].st[k] - b.foes[x].st[k])[0] ?? -1;
const volta = (b, k) => { if (b.f[k]) return false; b.f[k] = 1; return true; }; // una volta a turno
const al = n => (/^(8|11$)/.test(n) ? "all'" : 'al ') + n, il = n => (/^(8|11$)/.test(n) ? "l'" : 'il ') + n;

// t: cosa fa adesso. poi: cosa impara quando hai abbastanza cose della sua famiglia
export const CRESCE = {
  // ---- Fuoco ----
  brace: { t: P => `A ogni turno tutti i nemici prendono Brucia ${num('brace', P)}.`, h: { inizioTurno(b) { b.statoTutti('brucia', num('brace', b.P)); } },
    poi: { t: 'La prima Tecnica di ogni turno fa scattare subito la Brucia di tutti.', h: { tecnica(b) { if (volta(b, 'tizzone')) for (const i of b.vivi()) if (b.foes[i].st.brucia > 0) b.brucia(i); } } } },
  forno: { t: P => `Cominci ogni turno con ${num('forno', P)} Guardia. Chi ti attacca prende Brucia 2, più la Guardia che ti ha tolto, fino a ${num('fornoMax', P)}.`,
    h: { inizioTurno(b) { b.dai(num('forno', b.P)); }, ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'brucia', Math.min(num('fornoMax', b.P), 2 + g)); } },
    poi: { t: 'La Guardia che ti avanza a fine turno scalda tutti: Brucia pari a un quarto di quella che hai.', h: { fineTurno(b) { const n = Math.min(20, Math.floor(b.guardia / 4)); if (n > 0) b.statoTutti('brucia', n); } } } },
  // ---- Muffa ----
  muffa: { t: P => `A ogni turno tutti i nemici prendono Muffa ${num('muffa', P)}. La Muffa che hai addosso ti cura, invece di farti male.`,
    h: { inizioTurno(b) { b.statoTutti('muffa', num('muffa', b.P)); }, malanno: (b, v, n, k) => k === 'muffa' ? -n : n },
    poi: { t: 'Quando un nemico muore, la sua Muffa passa a un altro.', h: { ucciso(b, v, i, e) { if (!(e.st.muffa > 0) || b.fine) return; const j = b.aCaso(i); if (j >= 0 && j !== i) b.stato(j, 'muffa', e.st.muffa, 'passa'); } } } },
  penicillina: { t: P => `A ogni turno il nemico che ha più vita prende Muffa ${passo('penicillina', P) + zona(P)}. A fine turno ti curi di 1 ogni 3 Muffa che hanno addosso i nemici, fino a ${passo('guarisce', P) + zona(P)}.`,
    h: { inizioTurno(b) { const i = grosso(b); if (i >= 0) b.stato(i, 'muffa', passo('penicillina', b.P) + zona(b.P)); }, fineTurno(b) { const n = b.vivi().reduce((s, i) => s + (b.foes[i].st.muffa || 0), 0), c = Math.min(passo('guarisce', b.P) + zona(b.P), Math.floor(n / 3)); if (c > 0) b.cura(c); } },
    poi: { t: 'La prima volta che ti curi a ogni turno, chi ha già Muffa ne prende altra 2.', h: { curato(b, v, n) { if (n > 0 && !b.fine && volta(b, 'coltura')) for (const i of b.vivi()) if (b.foes[i].st.muffa > 0) b.stato(i, 'muffa', 2); } } } },
  // ---- Gelo ----
  brina: { t: P => `Chi ti attacca prende Gelo 2. Quando un nemico si Congela riprendi 1 Fiato, fino a 2 a turno, e gli altri prendono ${num('brina', P)} danni.`,
    h: { ferito(b, v, r, g, i) { if (i >= 0) b.stato(i, 'gelo', 2); }, congela(b, v, i) { if ((b.f.disgelo || 0) < 2) { b.f.disgelo = (b.f.disgelo || 0) + 1; b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } const n = num('brina', b.P); for (const j of b.vivi()) if (j !== i && !b.fine) b.colpisci(j, n, D); } },
    poi: { t: 'La Tecnica fa il doppio dei danni a chi è Congelato.', h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' && b.foes[i]?.st.congelato ? n * 2 : n } } },
  granita: { t: P => `Il primo Colpo di ogni turno dà Gelo 2. Chi ha Gelo prende ${il(passo('granita', P))}% di danni in più dai tuoi attacchi, e chi è Congelato ${il(passo('ghiaccio', P))}%.`,
    h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1 && b.foes[i]?.hp > 0) b.stato(i, 'gelo', 2); }, danno: (b, v, n, i) => b.foes[i]?.st.gelo > 0 && !b.foes[i].st.congelato ? n * (1 + passo('granita', b.P) / 100) : n, suCongelato: (b, v, n) => n * (1 + passo('ghiaccio', b.P) / 100) },
    poi: { t: 'Quando un nemico si Congela, gli schizzi danno Gelo 2 a tutti gli altri.', h: { congela(b, v, i) { if (b.g.schizza) return; b.g.schizza = 1; for (const j of b.vivi()) if (j !== i) b.stato(j, 'gelo', 2); b.g.schizza = 0; } } } },
  // ---- Guardia ----
  bottaio: { t: P => `Cominci ogni turno con ${num('bottaio', P)} Guardia.`, h: { inizioTurno(b) { b.dai(num('bottaio', b.P)); } },
    poi: { t: P => `La prima Tecnica di ogni turno fa danni in più pari alla tua Guardia, fino a ${8 * pi(P)}.`, h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' && (b.f.n_tecnica || 0) <= 1 && b.guardia > 0 ? n + b.pc(Math.min(b.guardia, 8 * pi(b.P))) : n } } },
  barile: { t: P => `A fine turno rotoli addosso a tutti: ${il(passo('barile', P))}% della tua Guardia diventa danni per ogni nemico. La Guardia ti resta. E ogni Mancina ti dà ${passo('spinta', P)} Guardia in più.`,
    h: { fineTurno(b) { const n = Math.floor(b.guardia * passo('barile', b.P) / 100); if (n > 0) { b.evento({ t: 'rotola', n }); b.tutti(n, D); } }, mano(b) { b.dai(passo('spinta', b.P)); } },
    poi: { t: 'A chi rotoli addosso dai anche Crepa 1.', h: { fineTurno(b) { if (b.guardia > 0 && !b.fine) b.statoTutti('crepa', 1); } } } },
  // ---- Sangue ----
  sete: { t: P => `Il primo Colpo e la prima Tecnica di ogni turno ti curano di metà dei danni che fanno, fino a ${num('sete', P)} a turno.`,
    h: { colpito(b, v, i, d, o) { const m = num('sete', b.P), g = b.f.vampiro || 0; if (o.f !== 'colpo' && o.f !== 'tecnica' || g >= m || (o.f === 'colpo' ? b.f.colpi || 0 : b.f.n_tecnica || 0) > 1 || d <= 0) return; const n = Math.min(m - g, Math.ceil(d / 2)); b.f.vampiro = g + n; b.cura(n); } },
    poi: { t: 'La cura che ti avanza diventa Guardia.', h: { curaPersa(b, v, n) { if (!b.fine) b.dai(n); } } } },
  sanguisuga: { t: P => `A ogni turno recuperi ${passo('sanguisuga', P) + zona(P)} punti vita. Tutta la vita che recuperi in uno scontro, un nemico a caso ne perde il doppio. Vale anche se sei già al massimo.`,
    h: { inizioTurno(b) { b.cura(passo('sanguisuga', b.P) + zona(b.P)); }, curato(b, v, n) { if (b.fine || !(n > 0)) return; const l = pieno(b.P, 'sanguisuga') ? b.vivi() : [b.aCaso()]; for (const i of l) if (i >= 0 && !b.fine) { b.evento({ t: 'succhia', i }); b.colpisci(i, n * 2, D); } } },
    poi: { t: 'La vita che recuperi la perdono tutti i nemici, non uno solo.' } },
  // ---- Fulmini ----
  lampo: { t: P => `A fine turno un fulmine da ${num('lampo', P)} danni cade su ogni nemico.`, h: { fineTurno(b) { for (const i of b.vivi()) b.fulmine(num('lampo', b.P), i); } },
    poi: { t: 'La prima Tecnica di ogni turno chiama un altro giro di fulmini, forti la metà.', h: { tecnica(b) { if (volta(b, 'temporale')) for (const i of b.vivi()) b.fulmine(Math.ceil(num('lampo', b.P) / 2), i); } } } },
  presa: { t: P => `Chi ti attacca prende un fulmine da ${num('presa', P)} danni, una volta a turno per ognuno.`,
    h: { ferito(b, v, r, g, i) { const e = b.foes[i]; if (i < 0 || !(e?.hp > 0) || b.f.presaDi?.includes(e.uid)) return; b.f.presaDi = [...(b.f.presaDi || []), e.uid]; b.fulmine(num('presa', b.P), i); if (e.hp > 0 && !b.fine && pieno(b.P, 'presa')) b.stato(i, 'debole', 1); } },
    poi: { t: 'E chi prende la scossa ha anche Debole 1.' } },
  // ---- Eco ----
  eco: { t: P => `Il primo Colpo di ogni turno si ripete, ${al(passo('eco', P))}% della forza.`, h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1) b.ripeti('colpo', i, passo('eco', b.P) / 100); } },
    poi: { t: 'Anche la prima Tecnica di ogni turno si ripete, alla stessa forza.', h: { dopoAzione(b, v, a, i) { if (a === 'tecnica' && b.f.n_tecnica === 1 && !b.fine) b.ripeti('tecnica', i, passo('eco', b.P) / 100); } } } },
  ritornello: { t: P => `La prima Mancina e il primo Incanto di ogni turno si ripetono, ${al(passo('ritornello', P))}% della forza.`, h: { dopoAzione(b, v, a, i) { if ((a === 'mano' || a === 'incanto') && b.f['n_' + a] === 1) b.ripeti(a, i, passo('ritornello', b.P) / 100); } },
    poi: { t: P => `Ogni mossa che si ripete fa ${2 + pi(P)} danni a tutti i nemici.`, h: { dopoEco(b) { if (!b.fine) b.tutti(2 + pi(b.P), D); } } } },
  // ---- Fortuna ----
  topo: { t: P => `Cominci ogni scontro con 2 topi: non scappano più e mordono con +${num('topo', P)} danni. I danni doppi escono ${il(passo('baffi', P))}% in più.`,
    h: { inizioScontro(b) { b.topi(2); }, topiFedeli: () => 1, dannoTopo: (b, v, n) => n + num('topo', b.P), critico: (b, v, n) => n + passo('baffi', b.P) / 100 },
    poi: { t: 'A ogni turno il primo danno doppio chiama un altro topo.', h: { dopoCrit(b) { if (!b.fine && volta(b, 'pantegana')) b.topi(1); } } } },
  biblioteca: { t: P => `Il terzo attacco di ogni turno fa sempre danni doppi. E ogni danno doppio ti dà ${passo('biblioteca', P)} Guardia.`,
    h: { critico: (b, v, n, i, o) => !b.inEco && (b.f.mossaAtt || 0) === 2 && b.f.att && ['colpo', 'tecnica', 'mano'].includes(o?.f) ? 1 : n, dopoCrit(b) { b.dai(passo('biblioteca', b.P)); }, dopoAzione(b, v, a) { if (a !== 'incanto') b.f.mossaAtt = (b.f.mossaAtt || 0) + 1; } },
    poi: { t: 'Il primo danno doppio di ogni turno ti ridà 1 Fiato.', h: { dopoCrit(b) { if (!b.fine && volta(b, 'capitolo')) b.respira(1); } } } },
  // ---- Pioggia ----
  pioggia: { t: P => `A ogni turno tutti i nemici prendono Bagnato 2 e ${num('nubifragio', P)} danni.`, h: { inizioTurno(b) { b.statoTutti('bagnato', 2); b.tutti(num('nubifragio', b.P), D); } },
    poi: { t: P => `A fine turno un fulmine da ${4 + 2 * pi(P)} danni cade sul nemico più Bagnato.`, h: { fineTurno(b) { const i = piu(b, 'bagnato'); if (i >= 0) b.fulmine(4 + 2 * pi(b.P), i); } } } },
  grondaia: { t: P => `Chi ti attacca prende Bagnato 2. A fine turno, per ogni nemico Bagnato, prendi ${num('grondaia', P)} Guardia e recuperi 1 punto vita.`,
    h: { inizioScontro(b) { b.statoTutti('bagnato', 1); }, ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'bagnato', 2); }, fineTurno(b) { const n = b.vivi().filter(i => zuppo(b, i)).length; if (n) { b.dai(num('grondaia', b.P) * n); b.cura(n); } } },
    poi: { t: 'Metà della Guardia che ti avanza resta anche al turno dopo.', h: { tieni: (b, v, n) => n + 0.5 } } },
  // ---- Vento ----
  vento: { t: P => `Ogni due turni il nemico con più vita prende Brucia, Muffa o Gelo, a giro. La prima mossa di ogni turno dà Folata al nemico scelto, e ogni malanno che vola fa ${num('tramontana', P)} danni a chi lo riceve.`,
    h: { inizioTurno(b) { const i = grosso(b), g = Math.floor(grado(b.P, 'vento') / 2); if (i >= 0 && b.turno % 2) b.stato(i, ...[['brucia', 2 + g + Math.ceil(pi(b.P) / 2)], ['muffa', 1 + zona(b.P)], ['gelo', 2]][((b.turno - 1) / 2) % 3]); }, dopoAzione(b, v, a, i) { if (b.f.azioni === 1) b.stato(b.ok(i), 'folata', 1); }, volati(b, v, i, a, l) { for (const j of a) if (!b.fine) b.colpisci(j, num('tramontana', b.P) * Math.min(3, l.length), D); } },
    poi: { t: 'Ogni malanno che fai volare ti cura di 1, fino a 4 a turno.', h: { volati(b, v, i, a, l) { const g = b.f.brezza || 0, n = Math.min(4 - g, l.length); if (n > 0 && !b.fine) { b.f.brezza = g + n; b.cura(n); } } } } },
  mongolfiera: { t: P => `La prima Mancina di ogni turno dà Folata e Crepa ${passo('mongolfiera', P)}. Quando fai volare almeno 3 malanni diversi, al turno dopo hai 1 Fiato in più.`,
    h: { mano(b, v, i) { if (b.f.n_mano > 1 || b.inEco) return; i = b.ok(i); b.stato(i, 'crepa', passo('mongolfiera', b.P)); b.stato(i, 'folata', 1); }, volati(b, v, i, a, l) { if (l.length >= 3 && volta(b, 'sale')) b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } },
    poi: { t: 'La prima Mancina di ogni turno è gratis.', h: { costo: (b, v, n, a) => a === 'mano' && !b.f.n_mano ? 0 : n } } },
};
for (const f in CRESCE) { const t = CRESCE[f].t; CRESCE[f].t = P => uno(t(P)); }
export const cresce = f => CRESCE[f]?.poi || null;
export const testoPoi = (f, P) => { const q = CRESCE[f]?.poi; return q ? uno(typeof q.t === 'function' ? q.t(P) : q.t) : ''; };
