// La Cartomante e L'Astrologo: come funzionano, le loro armi, le mancine, i ruoli e il legame. Le parole stanno in coppia_testi.js, quello che si vede in coppia_vista.js.
// Lei: ogni Colpo dà una carta a un nemico, e chi ha la stessa carta ha la stessa sorte (quello che prende uno, lo sentono gli altri). La Tecnica unisce tutti.
// Lui: a ogni turno fa una previsione. Se si avvera si accende una stella, che resta per tutta la discesa: comincia piano, e poi non lo fermi più.
import { REGOLE } from './regole.js';
import { uno, mescola } from './caso.js';

const C = { f: 'colpo' }, T = { f: 'tecnica' }, M = { f: 'mano' }, D = { f: 'dono' }, STELLA = { f: 'stella' }, SORTE = { f: 'stato', k: 'sorte', perf: true };
const A = (b, n) => b ? b.a(n) : Math.round(n), Q = (b, n) => b ? b.m(n) : Math.round(n), K = () => REGOLE.coppia;
const N = (r, k, g) => { const [a, b] = REGOLE.ruoli[r][k]; return Math.floor(a + b * g); };
const mia = b => ARMI_K[b.P.arma.id] || {}, capo = (b, e) => b.tipo === 'boss' && b.foes.every(x => x === e || x.max <= e.max); // (qui non si importano armi.js e nemici.js: loro importano questo)

// ================= LE CARTE =================
// Quattro semi. n: quante volte di fila quel nemico ha preso lo stesso seme (2 è una coppia, 3 un tris: l'effetto si moltiplica)
export const SEMI = {
  coppe: { n: 'Coppe', g: 'coppe', t: b => `${A(b, 3)} Guardia per te`, fa: (b, i, n) => b.dai(b.a(3) * n) },
  denari: { n: 'Denari', g: 'denari', t: () => 'Debole 1', fa: (b, i, n) => b.stato(i, 'debole', n) },
  spade: { n: 'Spade', g: 'spade', t: () => 'Crepa 1', fa: (b, i, n) => b.stato(i, 'crepa', n) },
  bastoni: { n: 'Bastoni', g: 'bastoni', t: b => `${A(b, 4)} danni in più`, fa: (b, i, n) => b.colpisci(i, b.a(4) * n, D) },
};
const SEME = { c: 'coppe', d: 'denari', s: 'spade', b: 'bastoni' }, S4 = Object.keys(SEMI);
export const inMano = e => S4.find(s => e?.st[s] > 0) || null; // che carta ha un nemico
export const carteIn = b => b.vivi().reduce((n, i) => n + (inMano(b.foes[i]) ? b.foes[i].st[inMano(b.foes[i])] : 0), 0);
const riempi = b => { while ((b.g.mazzo || '').length < 5) b.g.mazzo = (b.g.mazzo || '') + mescola(b.P.R, ['c', 'd', 's', 'b']).join(''); };
export const prossime = b => [...(b.g.mazzo || '')].map(x => SEME[x]); // le carte che arrivano, dalla prima
export const quale = b => mia(b).segnata ? b.g.segno : prossime(b)[0];
export const legati = (b, i) => { if (b.f.filo) return b.vivi().filter(j => j !== i); /* dopo la Tecnica: tutti, anche se poi cambi carta a qualcuno */ const s = inMano(b.foes[i]); return !s ? [] : b.vivi().filter(j => j !== i && (b.P.forme?.includes('settebello') ? inMano(b.foes[j]) : b.foes[j].st[s] > 0)); }; // chi ha la stessa sorte di i
export const quanto = b => b.f.uniti ? 1 : b.ha('ventaglio') ? K().largo : K().meta; // quanta parte ne sentono
function metti(b, i, s, n = 1) { const e = b.foes[i], prima = inMano(e); if (prima && prima !== s) b.segna(e, prima, 0); b.segna(e, s, Math.min(9, (prima === s ? e.st[s] : 0) + n)); return e.st[s]; }
export function cala(b, i, s, volte = 1) { // dà una carta: s il seme, se no la prossima del mazzo
  const e = b.foes[i]; if (b.fine || !e || e.hp <= 0) return; riempi(b);
  if (!s) { s = quale(b); if (!mia(b).segnata) { b.g.mazzo = b.g.mazzo.slice(1); riempi(b); } }
  const n = metti(b, i, s), k = Math.min(3, n); b.P.calate = (b.P.calate || 0) + 1; b.f.calate = (b.f.calate || 0) + 1;
  b.evento({ t: 'calata', i, s, n, resto: prossime(b) }); b.chiama('calata', i, s, n);
  for (let v = 0; v < volte && !b.fine; v++) SEMI[s].fa(b, i, k); if (n > 1 && !b.fine) { b.P.coppie = (b.P.coppie || 0) + 1; b.chiama('coppia', i, n); }
}
export function unisci(b, i) { // la mossa grossa: tutti pescano la stessa carta, e fino a fine turno sentono tutto per intero
  if (b.fine) return; riempi(b); let s = inMano(b.foes[i]); if (!s) { s = quale(b); } b.f.uniti = b.f.filo = 1; b.evento({ t: 'uniti', s, i }); const v = b.vivi();
  for (const j of v) if (!(b.foes[j].st[s] > 0)) metti(b, j, s); b.chiama('uniti', v.length, i); if (!b.fine) SEMI[s].fa(b, b.ok(i), 1); /* una volta sola, su chi hai scelto: ci pensa il filo a farlo arrivare agli altri */
}
const FILO = b => `Due nemici con la stessa carta sono legati: il ${Math.round((b?.ha?.('ventaglio') ? K().largo : K().meta) * 100)}% di quello che prende uno arriva anche all'altro.`;
export const CARTE_H = { // valgono con qualsiasi arma
  inizioScontro(b) { riempi(b); if (b.ha('tappetino')) for (const i of b.vivi()) metti(b, i, SEME[b.g.mazzo[i % b.g.mazzo.length]]); },
  colpo(b, v, i) { if (mia(b).carte || b.f.att !== 'colpo' || b.inEco || b.fine) return; cala(b, b.foes[i]?.hp > 0 ? i : b.ok(i)); },
  ferisce(b, v, i, d, o) { // un danno a uno: lo sentono gli altri. Se è rimasto solo, se ne prende un altro po' lui
    if (o.k === 'sorte' || d <= 0 || !inMano(b.foes[i])) return; const l = legati(b, i), q = quanto(b);
    if (l.length) for (const j of l) { const n = Math.floor(d * q); if (n > 0 && !b.fine) b.colpisci(j, n, SORTE); }
    else if (b.nVivi() === 1 && b.foes[i].hp > 0) { const n = Math.floor(d * q * K().solo); if (n > 0) b.colpisci(i, n, SORTE); }
  },
  ammalato(b, v, i, k, n) { if (['brucia', 'muffa', 'gelo', 'crepa', 'debole'].includes(k)) for (const j of legati(b, i)) b.stato(j, k, Math.max(1, Math.floor(n * quanto(b))), 'passa'); },
  coppia(b) { if (b.ha('orecchino')) b.cura(2); }, calata(b, v, i, s) { if (s === 'denari' && b.ha('gettone')) { b.P.oro += 2; b.evento({ t: 'oro', n: 2 }); } },
};
// che cosa farà la prossima carta su di lui, per la carta della mossa: il seme e il suo effetto
const cosa = (b, i, m) => { const s = quale(b), k = Math.min(3, (b.foes[i]?.st[s] || 0) + 1); return { ...m, gl: gl(b), ...(s === 'coppe' ? { g: (m.g || 0) + b.a(3) * k } : s === 'bastoni' ? { d: (m.d || 0) + b.stima(i, b.a(4) * k, 'dono') } : { ms: [[SEMI[s] ? s === 'denari' ? 'debole' : 'crepa' : 'carta', k]] }), s: [m.s, fara(b, i)].filter(Boolean).join(', ') }; };
const gl = b => [SEMI[quale(b)]?.g || 'coppe'], fara = (b, i) => { const s = quale(b), n = b.foes[i]?.st[s] || 0; return n ? n > 1 ? 'tris!' : 'coppia!' : b.vivi().some(j => j !== i && b.foes[j].st[s] > 0) ? 'lo lega' : ''; };
const UNICA = d => ({ // «La stessa sorte»: la mossa grossa che hanno quasi tutte le sue armi
  n: 'La stessa sorte', uno: 1, c: b => b.mod('lesta') ? 0 : 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(d), 'tecnica'), poi: b.nVivi() > 1 ? 'li lega tutti' : 'poi +50%' }),
  t: b => `Lega insieme tutti i nemici, fino a fine turno: quello che fai a uno lo prendono tutti, per intero, anche se poi gli cambi carta. Usala una volta, poi picchia di Colpo. Prendono tutti la carta di quello scelto, e lui ${A(b, d)} danni. Se è rimasto uno solo, fino a fine turno prende metà danni in più.`,
  usa(b, i) { if (!b.inEco) unisci(b, i); if (!b.fine) b.colpisci(b.ok(i), b.a(d), T); },
});

// ================= LE STELLE =================
const splende = P => K().stella * (P?.due ? K().due : 1); // in due gli scontri durano meno, e ogni stella vale il doppio
export const crescita = P => 1 + (P.stelle || 0) * splende(P); // quanto fa male in più, per tutta la discesa
export const DISEGNI = [ // le costellazioni che vede solo lui
  { q: 15, n: 'Il Fiasco Minore', t: P => `Cominci ogni scontro con ${4 + 2 * zona(P)} Guardia.` },
  { q: 40, n: 'Il Carretto', t: () => 'La prima Tecnica di ogni scontro costa 1 Fiato in meno.' },
  { q: 75, n: 'Il Fiasco Maggiore', t: () => 'La prima previsione di ogni scontro accende due stelle.' },
];
const zona = P => Math.floor(((P?.piano || 1) - 1) / 3), vede = (P, k) => (P.stelle || 0) >= DISEGNI[k].q;
const paga = (b, a) => b.def(a) && b.puo(a, b.ok(b.tg)), usate = b => ['colpo', 'tecnica', 'mano', 'incanto'].filter(a => b.f['n_' + a] > 0).length;
// Le previsioni. n: come si legge in breve, t: per intero, se: può uscire?, si: si è avverata?
const mortiQui = b => b.foes.filter(e => e.hp <= 0).length; // in due conta anche chi l'ha steso il compagno
export const PREVISIONI = {
  colpi: { n: '3 Colpi', g: 'att', t: 'Darai tre Colpi in questo turno.', se: b => b.fiato >= 3 * Math.max(1, b.costo('colpo')), si: b => (b.f.n_colpo || 0) >= 3 },
  prima: { n: 'Tecnica per prima', g: 'stella', t: 'Comincerai con la Tecnica.', se: b => paga(b, 'tecnica'), si: b => b.f.primaMossa === 'tecnica' },
  mano: { n: 'Mancina', g: 'guardia', t: 'Userai la Mancina.', se: b => paga(b, 'mano'), si: b => b.f.n_mano > 0 },
  varie: { n: '3 mosse diverse', g: 'giro', t: 'Farai tre mosse diverse.', se: b => paga(b, 'tecnica') && paga(b, 'mano') && b.costo('tecnica') + b.costo('mano') + b.costo('colpo') <= b.fiato, si: b => usate(b) >= 3 },
  incanto: { n: 'Incanto', g: 'lampo', t: 'Userai l\'Incanto.', se: b => paga(b, 'incanto'), si: b => b.f.n_incanto > 0 },
  due: { n: 'Due bersagli', g: 'tutti', t: 'Darai un Colpo a due nemici diversi.', se: b => b.nVivi() > 1 && b.fiato >= 2, si: b => Object.keys(b.f.su || {}).length > 1 },
  cade: { n: 'Uno cade', g: 'fossa', t: 'Un nemico cadrà in questo turno.', se: b => b.vivi().some(i => b.foes[i].hp <= Math.max(b.foes[i].max * 0.34, b.stima(i, b.a(9), 'colpo') * 1.5)), si: b => mortiQui(b) > (b.f.morti0 || 0) },
  avanza: { n: 'Avanza 1 Fiato', g: 'fiato', t: 'Finirai il turno con almeno 1 Fiato da parte.', fine: 1, se: b => b.turno > 1 && b.fiato > 2, si: b => b.fiato > 0 },
};
const quante = b => b.P.ruolo === 'oroscopista' ? 2 : 1;
export function prevedi(b, tieni) { // tieni: cambia solo quella ancora da avverare
  const gia = tieni ? (b.g.prev || []).filter(p => p.si) : [], evita = new Set([...gia.map(p => p.k), ...(b.g.prev || []).map(p => p.k)]); let v = Object.keys(PREVISIONI).filter(k => PREVISIONI[k].se(b) && !evita.has(k) && !PREVISIONI[k].si(b)); if (!v.length) v = ['colpi'];
  const out = []; for (let n = tieni ? 1 : quante(b); n > 0 && v.length; n--) { const k = uno(b.P.R, v); out.push({ k, si: 0 }); v = v.filter(x => x !== k); } b.g.prev = [...gia, ...out]; b.evento({ t: 'previsione', prev: b.g.prev });
}
export function accendi(b, n = 1) { // una stella in più, per sempre (per questa discesa)
  const P = b.P, prima = P.stelle || 0; P.stelle = prima + n; const nuova = DISEGNI.find(d => prima < d.q && P.stelle >= d.q); b.evento({ t: 'stella', n, tot: P.stelle, nuova: nuova?.n });
  if (b.ha('berretto')) { const k = Math.floor(P.stelle / 10) - Math.floor(prima / 10); if (k > 0) { P.hpMax += 2 * k; b.cura(2 * k); } } b.chiama('accesa', n);
}
export function verifica(b, fine, chi = b) { // chi: di chi si guardano le mosse. Con Ctrl+Z valgono anche le sue
  if (!b.g.prev || b.contro && b.contra('nuvole')) return; for (const p of b.g.prev) { const X = PREVISIONI[p.k]; if (p.si || X.fine && !fine || !X.si(chi)) continue; b.g.prev = b.g.prev.map(q => q === p ? { ...p, si: 1 } : q); const prima = !b.g.avverate; b.g.avverate = (b.g.avverate || 0) + 1; b.P.avverate = (b.P.avverate || 0) + 1; b.evento({ t: 'avverata', k: p.k, prev: b.g.prev }); accendi(b, 1 + (prima && b.ha('almanacco') ? 1 : 0) + (prima && vede(b.P, 2) ? 1 : 0)); b.chiama('avverata', p.k); }
}
export const cade = (b, i, n) => { if (b.fine || i < 0 || !(b.foes[i]?.hp > 0)) return; b.evento({ t: 'cadente', i }); b.colpisci(i, Math.round(n * crescita(b.P)), STELLA); b.chiama('caduta', i); }; // una stella cadente
export const STELLE_H = {
  inizioScontro(b) { if (vede(b.P, 0)) b.dai(4 + 2 * zona(b.P)); if (b.ha('meteorite') && b.P.stelle) b.tutti(Math.max(1, Math.round(b.P.stelle / 8)), D); },
  inizioTurno(b) { b.f.morti0 = mortiQui(b); prevedi(b); }, dopoAzione(b, v, a) { b.f.primaMossa ||= a; verifica(b); }, vinto(b) { b.f.primaMossa ||= b.f.att; verifica(b, 1); }, fineTurno: b => verifica(b, 1),
  danno: (b, v, n) => n * crescita(b.P), costo: (b, v, n, a) => a === 'tecnica' && n > 0 && vede(b.P, 1) && !b.g.primaTec ? n - 1 : n, tecnica(b) { b.g.primaTec = 1; },
  avverata(b) { if (b.ha('lentina') && !b.fine) b.respira(1); if (b.ha('pantofole')) b.dai(5); },
};
export const FASI = [['Luna nuova', 'luna0', 1], ['Luna crescente', 'luna1', 1.5], ['Luna piena', 'luna2', 3], ['Luna calante', 'luna3', 1.5]];
const luna = b => FASI[b?.g?.luna || 0], gira = b => { b.g.luna = ((b.g.luna || 0) + 1) % 4; b.evento({ t: 'luna', k: b.g.luna }); if (b.g.luna === 2) b.chiama('lunapiena'); };
const punti = (b, i) => b.foes[i]?.st.punto || 0, fuoco = b => b?.mod('messa') ? 7 : 5;
const cadenti = b => b.vivi().filter(i => b.foes[i].st.cadente > 0);
function pioggia(b, k) { for (const i of cadenti(b)) { const e = b.foes[i], n = e.st.cadente; b.segna(e, 'cadente', 0); for (let q = 0; q < n && !b.fine; q++) cade(b, b.foes[i].hp > 0 ? i : b.aCaso(), b.a(6) * k); } }

// ================= LE ARMI =================
export const ARMI_K = {
  // ---- La Cartomante ----
  mazzo: {
    di: 'cartomante', tipo: 'carte', carte: 1, r: 0, n: 'Mazzo consumato', proc: 0.9, pc: 0.7, stile: 'Dai la stessa carta a due nemici e sono legati: quello che prende uno arriva anche all\'altro.',
    colpo: { n: 'Cala', uno: 1, c: 1, m: (b, i) => cosa(b, i, { d: b.stima(i, b.a(8), 'colpo') }), t: b => `Dai la prossima carta al nemico scelto: fa il suo effetto, e lui prende ${A(b, 8)} danni. ${FILO(b)}`, usa(b, i) { if (!b.inEco) cala(b, i, null, b.mod('unto') && !b.f.calate ? 2 : 1); b.colpisci(b.ok(i), b.a(8), C); } },
    tecnica: UNICA(9),
    tecnica2: { n: 'Stesa a tre', c: 2, unaVolta: true, m: b => ({ d: b.a(9), x: 3, gl: prossime(b).slice(0, 3).map(s => SEMI[s].g) }), t: b => `Giri le prossime tre carte, una a testa cominciando dal nemico scelto. Ognuna fa il suo effetto e ${A(b, 9)} danni.`, usa(b, i) { for (let k = 0; k < 3 && !b.fine; k++) { const v = b.vivi(), j = v[(Math.max(0, v.indexOf(i)) + k) % v.length]; if (!b.inEco) cala(b, j); if (!b.fine) b.colpisci(b.ok(j), b.a(9), T); } } },
    mod: {
      unto: { n: 'Dita unte', t: 'La prima carta di ogni turno fa due volte il suo effetto.' },
      angolo: { n: 'Angolo piegato', t: 'Le coppie e i tris fanno 5 danni in più, di più se l\'arma è affilata.' },
      velluto2: { n: 'Panno di velluto', t: 'Ogni volta che usi la Tecnica prendi 6 Guardia.' },
      lesta: { t1: 1, n: 'Mano lesta', t: 'La stessa sorte è gratis.' },
    },
    h: { coppia(b, v, i) { if (b.mod('angolo') && b.foes[i]?.hp > 0) b.colpisci(i, b.a(5), D); }, tecnica(b) { if (b.mod('velluto2')) b.dai(6); } },
  },
  segnata: {
    di: 'cartomante', tipo: 'carte', carte: 1, segnata: 1, r: 1, n: 'Carta segnata', proc: 0.8, pc: 0.6, stile: 'Cala sempre la stessa. Poi fa scopa, e nessuno ha visto niente.', ini(b) { b.g.segno = uno(b.P.R, S4); },
    colpo: { n: 'Sempre quella', uno: 1, c: 1, m: (b, i) => cosa(b, i, { d: b.stima(i, b.a(5), 'colpo') }), t: b => `Il nemico scelto prende la carta segnata, che è sempre la stessa, e ${A(b, 5)} danni. Le carte uguali si sommano.`, usa(b, i) { if (!b.inEco) cala(b, i); b.colpisci(b.ok(i), b.a(5), C); } },
    tecnica: { n: 'Scopa!', c: b => b.mod('lesta') ? 0 : 1, unaVolta: true, puo: b => carteIn(b) > 0, m: b => ({ d: b.a(6) * carteIn(b), tot: 1 }), t: b => `Raccogli tutte le carte che hanno in mano: ${A(b, 6)} danni a testa per ognuna. Poi la carta segnata cambia seme.`, usa(b) { scopa(b, 6); } },
    tecnica2: { n: 'Primiera', c: 1, unaVolta: true, puo: b => carteIn(b) > 0, m: b => ({ d: b.a(3) * carteIn(b), tot: 1, g: b.a(3) * carteIn(b) }), t: b => `Raccogli tutte le carte: per ognuna ${A(b, 3)} danni a chi ce l'aveva e ${A(b, 3)} Guardia a te. Poi la carta segnata cambia seme.`, usa(b) { const n = b.inEco ? 1 : carteIn(b); b.dai(b.a(3) * n); scopa(b, 3); } },
    mod: {
      doppione: { n: 'Doppione', t: 'Il primo Colpo di ogni turno dà due carte uguali.' },
      manica: { n: 'Carta nella manica', t: 'Quando raccogli le carte, a ognuno ne resta una.' },
      unghia: { n: 'Segno con l\'unghia', t: 'Le coppie e i tris danno anche Crepa 1.' },
      lesta: { t1: 1, n: 'Mano lesta', t: 'Scopa! è gratis.' },
    },
    h: { colpo(b, v, i) { if (b.mod('doppione') && !b.inEco && b.f.att === 'colpo' && b.f.colpi === 1 && b.foes[i]?.hp > 0) cala(b, i); }, coppia(b, v, i) { if (b.mod('unghia')) b.stato(i, 'crepa', 1); } },
  },
  sfera: {
    di: 'cartomante', tipo: 'carte', carte: 1, r: 2, n: 'Sfera opaca', proc: 0.9, pc: 0.7, stile: 'Il futuro si vede male. Però a loro, si vede peggio.',
    colpo: { n: 'Guarda dentro', uno: 1, c: 1, m: (b, i) => cosa(b, i, { d: b.stima(i, b.a(7), 'colpo') }), t: b => `Il nemico scelto si tiene la prossima carta e prende ${A(b, 7)} danni.${b?.mod('alone') ? ' E tu 2 Guardia.' : ''}`, usa(b, i) { if (!b.inEco) cala(b, i); b.colpisci(b.ok(i), b.a(7), C); if (b.mod('alone')) b.dai(2); } },
    tecnica: {
      n: 'Te l\'avevo detto', uno: 1, c: b => b.mod('lesta') ? 0 : 1, unaVolta: true, d: (b, i) => { const p = b.previsto(b.foes[i]); return Math.max(b.a(14), Math.round((p ? p[0] * p[1] : 0) * (b.mod('spessa') ? 2 : 1.5))); }, m: (b, i) => ({ d: b.stima(i, ARMI_K.sfera.tecnica.d(b, i), 'tecnica'), s: 'e a te meno' }),
      t: b => `L'attacco che il nemico scelto sta per farti lo prende lui, ${b?.mod('spessa') ? 'due volte tanto' : 'e la metà in più'} (almeno ${A(b, 14)} danni). In questo turno a te ne fa un quarto in meno.`,
      usa(b, i) { const e = b.foes[i], n = this.d(b, i); b.f.detto = [...(b.f.detto || []), e.uid]; b.evento({ t: 'detto', i }); b.colpisci(i, n, T); b.chiama('detto', n); },
    },
    tecnica2: { n: 'Futuro annebbiato', c: 1, unaVolta: true, m: b => ({ g: b.a(4) * b.vivi().filter(i => inMano(b.foes[i])).length, s: 'Debole 2' }), t: b => `Ogni nemico con una carta in mano prende Debole 2, e tu ${A(b, 4)} Guardia per ognuno.`, usa(b) { for (const i of b.vivi()) if (inMano(b.foes[i])) { b.stato(i, 'debole', 2, 'passa'); b.dai(b.a(4)); } } },
    mod: {
      spessa: { t1: 1, n: 'Vetro spesso', t: 'L\'attacco che rimandi vale il doppio.' },
      alone: { n: 'Alone sul vetro', t: 'Guarda dentro ti dà 2 Guardia.' },
      panno: { n: 'Panno di feltro', t: 'Chi ha una carta in mano prende 2 danni in più dai tuoi attacchi.' },
      lesta: { t1: 1, n: 'Mano lesta', t: 'Te l\'avevo detto è gratis.' },
    },
    h: { dannoNemico: (b, v, n, e) => b.f.detto?.includes(e.uid) ? n * 0.75 : n, danno: (b, v, n, i) => b.mod('panno') && inMano(b.foes[i]) ? n + 2 : n },
  },
  ultima: {
    di: 'cartomante', tipo: 'carte', carte: 1, r: 3, n: 'L\'ultima carta', proc: 1, pc: 0.8, stile: 'Più carte girano, più pesa. E una la tieni sempre per te.',
    colpo: { n: 'Cala l\'asso', uno: 1, c: 1, d: b => b.a(5) + b.a(1.5) * Math.min(b.mod('tavolo') ? 14 : 9, carteIn(b)), m: (b, i) => cosa(b, i, { d: b.stima(i, ARMI_K.ultima.colpo.d(b), 'colpo') }), t: b => `Il nemico scelto si tiene la prossima carta e prende ${A(b, 5)} danni, più ${A(b, 1.5)} per ogni carta che hanno in mano tutti insieme. E una volta a scontro, se cadi, ti giochi l'ultima carta: ti rialzi con un quarto della vita.`, usa(b, i) { if (!b.inEco) cala(b, i); if (b.fine) return; b.colpisci(b.ok(i), this.d(b), C); } },
    tecnica: { ...UNICA(10), n: 'Tutto il mazzo', t: b => `Tutti i nemici pescano la carta di quello scelto, e le loro carte si sommano: ognuno le ha tutte. Fino a fine turno sentono ogni danno per intero. Intanto ${A(b, 10)} danni.`, usa(b, i) { const n = Math.min(6, Math.max(1, carteIn(b))); if (!b.inEco) { unisci(b, i); for (const j of b.vivi()) { const s = inMano(b.foes[j]); if (s && b.foes[j].st[s] < n) b.segna(b.foes[j], s, n); } } if (!b.fine) b.colpisci(b.ok(i), b.a(10), T); } },
    tecnica2: { n: 'Rimischia tutto', c: 1, unaVolta: true, puo: b => carteIn(b) > 0, m: b => ({ g: b.a(2) * Math.min(12, carteIn(b)), s: `cura ${b.a(1) * Math.min(12, carteIn(b))}` }), t: b => `Ti riprendi tutte le carte: per ognuna ${A(b, 2)} Guardia e ${A(b, 1)} punti vita. Fino a 12.`, usa(b) { const n = Math.min(12, b.inEco ? 2 : carteIn(b)); if (!b.inEco) togli(b); b.dai(b.a(2) * n); b.cura(b.a(1) * n); } },
    mod: {
      tavolo: { n: 'Tavolo più lungo', t: 'Conta fino a 14 carte invece di 9.' },
      riserva2: { n: 'Asso di riserva', t: 'Quando giochi l\'ultima carta ti rialzi con metà della vita.' },
      unto: { n: 'Dita unte', t: 'La prima carta di ogni turno fa due volte il suo effetto.' },
      lesta: { t1: 1, n: 'Mano lesta', t: 'Tutto il mazzo è gratis.' },
    },
    h: {
      calata(b, v, i, s, n) { if (b.mod('unto') && b.f.calate === 1 && !b.fine) SEMI[s].fa(b, i, Math.min(3, n)); },
      morte(b) { const P = b.P; if (P.hp > 0 || b.g.ultimaCarta) return; b.g.ultimaCarta = 1; P.hp = Math.ceil(P.hpMax * (b.mod('riserva2') ? 0.5 : 0.25)); b.evento({ t: 'rialzati', hp: P.hp, s: 'L\'ultima carta!' }); b.chiama('ultima'); },
    },
  },
  // ---- L'Astrologo ----
  tavolino: {
    di: 'cartomante', tipo: 'carte', carte: 1, r: 3, n: 'Il tavolino che balla', proc: 0.8, pc: 0.6, stile: 'Tre gambe, nessuna uguale. Se bussa due volte, è un no.', max: b => b?.mod?.('ospite9') ? 9 : 6, ini(b) { b.g.bussi = b.mod('gamba9') ? 3 : 1; },
    h: { fineTurno(b) { const n = b.g.bussi || 0; for (let k = 0; k < n && !b.fine; k++) { const j = b.aCaso(); if (j < 0) break; b.colpisci(j, b.a(2.2), { f: 'dono', k: 'busso' }); if (b.mod('candela9') && !b.fine && b.foes[j].hp > 0) b.stato(j, 'brucia', 1); } if (n && b.mod('tovaglia9')) b.dai(n); } },
    colpo: { n: 'Un colpo per il sì', uno: 1, c: 1, m: (b, i) => cosa(b, i, { d: b.stima(i, b.a(7), 'colpo'), s: `bussa ${Math.min(ARMI_K.tavolino.max(b), (b.g.bussi || 0) + 1)}` }), t: b => `Il nemico scelto si tiene la prossima carta e prende ${A(b, 7)} danni. E il tavolino impara a bussare una volta in più, fino a ${ARMI_K.tavolino.max(b)}: a fine turno bussa da solo, ${A(b, 2.2)} danni a colpo, a caso.`, usa(b, i) { if (!b.inEco) { cala(b, i); b.g.bussi = Math.min(ARMI_K.tavolino.max(b), (b.g.bussi || 0) + 1); } if (!b.fine) b.colpisci(b.ok(i), b.a(7), C); } },
    tecnica: { n: 'Se ci sei, batti un colpo', uno: 1, c: 1, unaVolta: true, puo: b => (b.g.bussi || 0) > 0, m: (b, i) => ({ d: b.stima(i, b.a(4.5), 'tecnica'), x: b.g.bussi || 1 }), t: b => `Qualcuno c'è. Bussa tutto addosso al nemico scelto: ${A(b, 4.5)} danni per ogni volta che sa bussare. Poi ne dimentica metà.`, usa(b, i) { const n = b.inEco ? 2 : b.g.bussi || 0; for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.ok(i), b.a(4.5), T); if (!b.inEco) b.g.bussi = Math.ceil(n / 2); } },
    tecnica2: { n: 'Catena di mani', c: 1, unaVolta: true, m: b => ({ g: b.a(3) + b.a(1.5) * (b.g.bussi || 0), gl: gl(b), s: 'una carta a testa' }), t: b => `Tutti si danno la mano: ogni nemico pesca una carta, e tu prendi ${A(b, 3)} Guardia più ${A(b, 1.5)} per ogni volta che il tavolino sa bussare.`, usa(b) { if (!b.inEco) for (const j of b.vivi()) if (!b.fine) cala(b, j); b.dai(b.a(3) + b.a(1.5) * (b.g.bussi || 0)); } },
    mod: {
      gamba9: { n: 'Quarta gamba', t: 'Comincia ogni scontro che sa già bussare 3 volte.' }, candela9: { n: 'Candela accesa', t: 'Ogni volta che bussa a fine turno dà Brucia 1.' },
      tovaglia9: { n: 'Tovaglia lunga', t: 'Quando bussa a fine turno prendi 1 Guardia a colpo.' }, ospite9: { n: 'Un ospite in più', t: 'Può imparare a bussare fino a 9 volte.' },
    },
  },
  pezzoluna: {
    di: 'astrologo', tipo: 'astri', r: 3, n: 'Un pezzo di luna', proc: 1, pc: 0.8, stile: 'Si è staccato una notte che guardava solo lui. Torna sempre, come la marea.', ini(b) { b.g.marea = b.mod('bandierina9') ? 3 : 0; },
    h: { fineTurno(b) { const n = b.f.lanci || 0; for (let k = 0; k < n && !b.fine; k++) { const j = b.aCaso(); if (j < 0) break; b.evento({ t: 'cadente', i: j }); b.colpisci(j, Math.round((b.a(3) + (b.mod('corda9') ? b.pc(3) : 0)) * crescita(b.P)), STELLA); if (b.mod('gravita9')) b.dai(2); } } },
    colpo: { n: 'Tirala', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), gl: ['luna2'], s: `poi torna: ${Math.round((b.a(3) + (b.mod('corda9') ? b.pc(3) : 0)) * crescita(b.P))}` }), t: b => `${A(b, 8)} danni. A fine turno il pezzo di luna torna indietro, e chi trova per strada prende altri ${A(b, 3)} danni, di più per ogni stella che hai. Ogni volta che la tiri sale la marea, fino a 6.`, usa(b, i) { b.colpisci(i, b.a(8), C); if (b.inEco) return; b.f.lanci = (b.f.lanci || 0) + 1; b.g.marea = Math.min(6, (b.g.marea || 0) + 1); if (b.mod('crateri9') && b.f.lanci === 1 && !b.fine) b.stato(b.ok(i), 'crepa', 1); } },
    tecnica: { n: 'Alta marea', c: 1, unaVolta: true, puo: b => (b.g.marea || 0) > 1, m: b => ({ d: b.stima(b.ok(b.tg), b.a(5) + b.a(3) * (b.g.marea || 0), 'tecnica'), tutti: 1, s: `marea ${b.g.marea || 0}` }), t: b => `Il mare arriva fin qui: ${A(b, 5)} danni a tutti, più ${A(b, 3)} per ogni punto di marea, e Bagnato 1. Poi la marea scende di metà. Ne servono almeno 2.`, usa(b) { const n = b.inEco ? 2 : b.g.marea; b.statoTutti('bagnato', 1); b.tutti(b.a(5) + b.a(3) * n, T); if (!b.inEco) b.g.marea = Math.floor(n / 2); } },
    tecnica2: { n: 'La faccia nascosta', c: 1, unaVolta: true, m: b => ({ g: b.a(4) + b.a(1.5) * (b.g.marea || 0), s: 'Debole 1' }), t: b => `Ti ci metti dietro: ${A(b, 4)} Guardia, più ${A(b, 1.5)} per ogni punto di marea, e Debole 1 a tutti. La marea resta.`, usa(b) { b.dai(b.a(4) + b.a(1.5) * (b.g.marea || 0)); b.statoTutti('debole', 1); } },
    mod: {
      corda9: { n: 'Corda più lunga', t: 'Quando torna fa 3 danni in più, di più se l\'arma è affilata.' }, crateri9: { n: 'Pieno di crateri', t: 'Il primo lancio di ogni turno dà anche Crepa 1.' },
      bandierina9: { n: 'Bandierina piantata', t: 'Cominci ogni scontro con la marea a 3.' }, gravita9: { n: 'Poca gravità', t: 'Ogni volta che torna prendi 2 Guardia.' },
    },
  },
  astrolabio: {
    di: 'astrologo', tipo: 'astri', r: 0, n: 'Astrolabio', proc: 0.9, pc: 0.7, stile: 'Ogni Colpo fa girare la luna. Quando è piena, si vede fin troppo bene.', ini(b) { b.g.luna = b.mod('ruggine') ? 1 : 0; },
    colpo: { n: 'Gira la ruota', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(7), 'colpo'), gl: [FASI[((b.g.luna || 0) + 1) % 4][1]], s: (b.g.luna || 0) === 1 ? 'luna piena!' : '' }), t: b => `${A(b, 7)} danni, e la luna avanza di una fase: nuova, crescente, piena, calante.`, usa(b, i) { b.colpisci(i, b.a(7), C); if (!b.inEco) gira(b); } },
    tecnica: { n: 'Congiunzione', c: b => b.mod('svelta3') ? 0 : 1, unaVolta: true, d: b => Math.round(b.a(5) * luna(b)[2] * ((b.g.luna || 0) === 2 && b.mod('marea') ? 1.4 : 1)), m: b => ({ d: b.stima(b.ok(b.tg), ARMI_K.astrolabio.tecnica.d(b), 'tecnica'), tutti: 1, gl: [luna(b)[1]] }), t: b => `Danni a tutti i nemici, secondo la luna: ${A(b, 5)} se è nuova, ${Math.round(A(b, 5) * 1.5)} a metà, ${A(b, 5) * 3} se è piena. Con la luna piena dà anche Crepa 1. Poi la luna torna nuova.`, usa(b) { const p = (b.g.luna || 0) === 2, n = this.d(b); if (p) b.statoTutti('crepa', 1); b.tutti(n, T); if (p) b.chiama('piena'); if (!b.inEco) { b.g.luna = 0; b.evento({ t: 'luna', k: 0 }); } } },
    tecnica2: { n: 'Bassa marea', c: 1, unaVolta: true, m: b => ({ g: Math.round(b.a(5) * luna(b)[2]), gl: [luna(b)[1]], s: (b.g.luna || 0) === 2 ? 'Debole 1' : '' }), t: b => `Guardia secondo la luna: ${A(b, 5)} se è nuova, ${Math.round(A(b, 5) * 1.5)} a metà, ${A(b, 5) * 3} se è piena. Con la luna piena tutti i nemici prendono anche Debole 1. Poi la luna torna nuova.`, usa(b) { const p = (b.g.luna || 0) === 2; b.dai(Math.round(b.a(5) * luna(b)[2])); if (p) b.statoTutti('debole', 1); if (!b.inEco) { b.g.luna = 0; b.evento({ t: 'luna', k: 0 }); } } },
    mod: {
      ruggine: { n: 'Ruota arrugginita', t: 'Cominci ogni scontro con la luna crescente.' },
      marea: { t1: 1, n: 'Alta marea', t: 'Con la luna piena la Congiunzione fa il 40% di danni in più.' },
      argento: { n: 'Bordo d\'argento', t: 'Ogni volta che la luna si fa piena prendi 5 Guardia.' },
      svelta3: { t1: 1, n: 'Ruota oliata', t: 'La Congiunzione è gratis.' },
    },
    h: { lunapiena(b) { if (b.mod('argento')) b.dai(5); } },
  },
  lungavista: {
    di: 'astrologo', tipo: 'astri', r: 1, n: 'Cannocchiale', proc: 0.9, pc: 0.8, stile: 'La prima volta lo vedi appena. La quinta gli conti i peli.',
    colpo: { n: 'Punta', uno: 1, c: 1, d: (b, i) => b.a(5) + b.a(2) * punti(b, i), m: (b, i) => ({ d: b.stima(i, ARMI_K.lungavista.colpo.d(b, i), 'colpo'), s: `a fuoco ${Math.min(fuoco(b), punti(b, i) + 1)}` }), t: b => `${A(b, 5)} danni, più ${A(b, 2)} per ogni volta che l'hai già messo a fuoco. Poi lo metti a fuoco ancora, fino a ${fuoco(b)}. Ogni nemico ha la sua messa a fuoco.`, usa(b, i) { const n = this.d(b, i); b.colpisci(i, n, C); if (!b.inEco && b.foes[i].hp > 0) { b.segna(b.foes[i], 'punto', Math.min(fuoco(b), punti(b, i) + 1)); b.chiama('puntato', b.foes[i].st.punto); } } },
    tecnica: { n: 'Eccolo lì', uno: 1, c: b => b.mod('svelta3') ? 0 : 1, unaVolta: true, d: (b, i) => b.a(6) + b.a(5) * punti(b, i), m: (b, i) => ({ d: b.stima(i, ARMI_K.lungavista.tecnica.d(b, i), 'tecnica') }), t: b => `${A(b, 6)} danni, più ${A(b, 5)} per ogni punto a fuoco. Poi il fuoco si dimezza.`, usa(b, i) { const n = this.d(b, i); b.colpisci(i, n, T); if (!b.inEco && b.foes[i].hp > 0) b.segna(b.foes[i], 'punto', b.mod('cavalletto2') ? punti(b, i) : Math.floor(punti(b, i) / 2)); } },
    tecnica2: { n: 'Grandangolo', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(8), 'tecnica'), tutti: 1, s: `a fuoco ${Math.min(fuoco(b), punti(b, i) + 1)}` }), t: b => `${A(b, 8)} danni a tutti i nemici, e tutti vanno a fuoco quanto quello scelto, più uno.`, usa(b, i) { const n = Math.min(fuoco(b), punti(b, i) + 1); b.tutti(b.a(8), T); if (!b.inEco) for (const j of b.vivi()) if (punti(b, j) < n) b.segna(b.foes[j], 'punto', n); } },
    mod: {
      messa: { n: 'Messa a fuoco fine', t: 'Un nemico si mette a fuoco fino a 7 volte.' },
      cavalletto2: { t1: 1, n: 'Treppiede', t: 'Eccolo lì non consuma il fuoco.' },
      lucida: { n: 'Lente lucidata', t: 'Quando un nemico cade, un altro prende la sua messa a fuoco.' },
      svelta3: { t1: 1, n: 'Occhio svelto', t: 'Eccolo lì è gratis.' },
    },
    h: { ucciso(b, v, i, e) { const n = e.st.punto || 0, j = b.mod('lucida') && n ? b.aCaso() : -1; if (j >= 0) b.segna(b.foes[j], 'punto', Math.min(fuoco(b), punti(b, j) + n)); } },
  },
  effemeridi: {
    di: 'astrologo', tipo: 'astri', r: 2, n: 'Effemeridi', proc: 0.8, pc: 0.7, stile: 'Scrive oggi quello che cade domani. Finora ci ha sempre preso.',
    colpo: { n: 'Annota', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(5), 'colpo'), gl: ['cadente'], s: 'e domani ' + Math.round(b.a(6) * crescita(b.P)) }), t: b => `${A(b, 5)} danni, e scrivi una stella cadente su di lui: all'inizio del prossimo turno gli cade addosso e fa ${A(b, 6)} danni.`, usa(b, i) { b.colpisci(i, b.a(5), C); if (!b.inEco) scrivi(b, b.ok(i), b.mod('inchiostro') && b.f.colpi === 1 ? 2 : 1); } },
    tecnica: { n: 'Adesso', c: b => b.mod('svelta3') ? 0 : 1, unaVolta: true, puo: b => cadenti(b).length > 0, m: b => ({ d: Math.round(b.a(6) * 1.8 * crescita(b.P)) * cadenti(b).reduce((s, i) => s + b.foes[i].st.cadente, 0), tot: 1 }), t: b => `Le stelle che hai scritto cadono subito, e fanno l'80% in più: ${Math.round(A(b, 6) * 1.8)} danni l'una.`, usa(b) { if (b.inEco) { const i = b.aCaso(); return cade(b, i, b.a(6)); } pioggia(b, 1.8); } },
    tecnica2: { n: 'Sciame', c: 1, unaVolta: true, m: b => ({ gl: ['cadente'], s: '2 a testa' }), t: () => 'Scrivi due stelle cadenti su ogni nemico.', usa(b) { for (const i of b.vivi()) scrivi(b, i, 2); } },
    mod: {
      inchiostro: { n: 'Inchiostro simpatico', t: 'Il primo Colpo di ogni turno scrive due stelle.' },
      margine: { n: 'Note a margine', t: 'Ogni stella che cade ti dà 2 Guardia.' },
      coda3: { n: 'Coda lunga', t: 'Ogni stella che cade ferisce anche gli altri nemici, per un quarto.' },
      svelta3: { t1: 1, n: 'Pagina già aperta', t: 'Adesso è gratis.' },
    },
    h: { inizioTurno(b) { if (b.turno > 1) { const p = b.ka; b.ka = REGOLE.armi.effemeridi?.[0] ?? 1; pioggia(b, 1); b.ka = p; } }, caduta(b, v, i) { if (b.mod('margine')) b.dai(2); if (b.mod('coda3')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.round(b.a(1.5) * crescita(b.P)), D); } },
  },
  eclissi: {
    di: 'astrologo', tipo: 'astri', r: 3, n: 'L\'eclissi', proc: 1, pc: 0.8, stile: 'Un morso alla volta, si mangia il sole. Poi si picchiano fra loro.',
    colpo: { n: 'Un morso di sole', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), s: `ombra ${Math.min(buia(b), (b.g.ombra || 0) + 1)} su ${buia(b)}` }), t: b => `${A(b, 8)} danni e un morso d'ombra. Se ne tengono ${buia(b)}.`, usa(b, i) { b.colpisci(i, b.a(8), C); if (!b.inEco) b.g.ombra = Math.min(buia(b), (b.g.ombra || 0) + 1); } },
    tecnica: { n: 'Eclissi', c: b => b.mod('svelta3') ? 0 : 1, unaVolta: true, puo: b => b.g.ombra > 1, m: b => ({ d: b.stima(b.ok(b.tg), b.a(6) * (b.g.ombra || 0), 'tecnica'), tutti: 1, s: (b.g.ombra || 0) < 2 ? 'servono 2 ombre' : 'al buio' }), t: b => `Fa buio pesto: ${A(b, 6)} danni a tutti per ogni morso d'ombra. In questo turno i nemici attaccano alla cieca: metà del danno che ti farebbero se lo prendono loro. Servono almeno 2 morsi.`, usa(b) { const n = b.inEco ? 2 : b.g.ombra; b.evento({ t: 'eclissi' }); if (!b.inEco) { b.g.ombra = b.mod('corona2') ? 1 : 0; b.f.eclissi = 1; } b.tutti(b.a(6) * n, T); b.chiama('eclissi', n); } },
    tecnica2: { n: 'Corona', c: 1, unaVolta: true, puo: b => b.g.ombra > 0, m: b => ({ g: b.a(5) * (b.g.ombra || 0), s: '+1 Fiato dopo' }), t: b => `Prendi ${A(b, 5)} Guardia per ogni morso d'ombra, e al prossimo turno hai 1 Fiato in più.`, usa(b) { const n = b.inEco ? 1 : b.g.ombra; if (!b.inEco) { b.g.ombra = 0; b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } b.dai(b.a(5) * n); } },
    mod: {
      penombra: { n: 'Penombra', t: 'Puoi tenere fino a 7 morsi d\'ombra.' },
      corona2: { n: 'Anello di luce', t: 'Dopo l\'Eclissi ti resta un morso d\'ombra.' },
      freddo2: { n: 'Freddo improvviso', t: 'L\'Eclissi dà anche Gelo 2 a tutti.' },
      svelta3: { t1: 1, n: 'Ora esatta', t: 'L\'Eclissi è gratis.' },
    },
    h: { dannoNemico: (b, v, n) => b.f.eclissi ? n * 0.5 : n, ferito(b, v, r, g, i) { if (b.f.eclissi && i >= 0 && b.foes[i]?.hp > 0 && r + g > 0) b.colpisci(i, r + g, D); }, eclissi(b) { if (b.mod('freddo2')) b.statoTutti('gelo', 2); } },
  },
};
const buia = b => b?.mod('penombra') ? 7 : 5;
export function scrivi(b, i, n) { if (i < 0 || b.fine) return; b.segna(b.foes[i], 'cadente', Math.min(9, (b.foes[i].st.cadente || 0) + n)); b.chiama('scritta2', n); }
function togli(b) { for (const i of b.vivi()) { const s = inMano(b.foes[i]); if (s) b.segna(b.foes[i], s, b.mod('manica') ? 1 : 0); } }
function scopa(b, k) { const v = b.vivi().map(i => [i, b.foes[i].st[inMano(b.foes[i])] || 0]); b.evento({ t: 'scopa' }); for (const [i, n] of v) if (n && !b.fine && b.foes[i].hp > 0) b.colpisci(i, b.a(k) * n, T); b.chiama('scopa', v.reduce((s, x) => s + x[1], 0)); if (b.inEco || b.fine) return; togli(b); b.g.segno = uno(b.P.R, S4.filter(s => s !== b.g.segno)); b.evento({ t: 'mescola', resto: [b.g.segno] }); }

// ================= LE MANCINE =================
export const MANI_K = {
  mescola: { di: 'cartomante', tipo: 'sorte', r: 0, n: 'Mazzo da taglio', d: 'Taglia tu. Tanto esce quello che dico io.',
    usa1: { n: 'Mescola', uno: 1, c: 1, m: (b, i) => ({ g: b.m(6), gl: inMano(b.foes[i]) ? [SEMI[inMano(b.foes[i])].g] : ['carta'] }), t: b => `Prendi ${Q(b, 6)} Guardia, e la prossima carta diventa uguale a quella del nemico scelto. Se non ne ha, peschi carte nuove.`, usa(b, i) { b.dai(b.m(6)); const s = inMano(b.foes[i]); riempi(b); if (s) { if (mia(b).segnata) b.g.segno = s; else b.g.mazzo = s[0] + b.g.mazzo.slice(1); } else { b.g.mazzo = ''; riempi(b); if (mia(b).segnata) b.g.segno = uno(b.P.R, S4); } b.evento({ t: 'mescola', resto: mia(b).segnata ? [b.g.segno] : prossime(b) }); } } },
  scialle: { di: 'cartomante', tipo: 'sorte', r: 0, n: 'Scialle con le frange', d: 'Fuori scalda. Dentro ha quaranta tasche.',
    usa1: { n: 'Copriti', c: 1, m: b => ({ g: b.m(4) + b.m(1.5) * Math.min(6, carteIn(b)) }), t: b => `Prendi ${Q(b, 4)} Guardia, più ${Q(b, 1.5)} per ogni carta che hanno in mano i nemici, fino a 6.`, usa(b) { b.dai(b.m(4) + b.m(1.5) * Math.min(6, carteIn(b))); b.chiama('coperta'); } } },
  cornetto: { di: 'cartomante', tipo: 'sorte', r: 1, n: 'Cornetto rosso', d: 'Contro la sfortuna. La sfortuna però lo sa.', ric: 2,
    usa1: { n: 'Tocca il corno', uno: 1, c: 0, m: b => ({ g: b.m(3), s: 'malanni a lui' }), t: b => `Prendi ${Q(b, 3)} Guardia, e tutti i tuoi malanni passano al nemico scelto. Gratis. Si riusa dopo 1 turno.`, usa(b, i) { b.dai(b.m(3)); let n = 0; for (const k of ['brucia', 'muffa', 'crepa', 'debole']) if (b.st[k] > 0) { const q = b.st[k]; b.st[k] = 0; n += q; b.stato(i, k, q); } b.evento({ t: 'pulito', st: { ...b.st } }); b.chiama('scaricato', n); } } },
  coperta: { di: 'cartomante', tipo: 'sorte', r: 2, n: 'Carta coperta', d: 'Nessuno sa cos\'è. Per questo stanno tutti fermi.', ric: 5,
    usa1: { n: 'Non girarla', uno: 1, c: 1, m: b => ({ s: 'ferma lui e chi è legato' }), t: () => 'Il nemico scelto e quelli con la stessa carta saltano il turno (i boss prendono Debole). Si riusa dopo 4 turni.', usa(b, i) { const l = [i, ...legati(b, i)]; for (const j of l) b.stordisci(j); b.chiama('ferme', l.length); } } },
  oroscopo: { di: 'astrologo', tipo: 'almanacco', r: 0, n: 'Oroscopo ritagliato', d: 'È di ieri. Vale lo stesso.',
    usa1: { n: 'Rileggi', c: 1, m: b => ({ g: b.m(6), gl: ['stella'] }), t: b => `Prendi ${Q(b, 6)} Guardia e fai un'altra previsione, anche se la prima si è già avverata.`, usa(b) { b.dai(b.m(6)); if (!b.inEco) { verifica(b); prevedi(b, 1); } } } },
  compasso: { di: 'astrologo', tipo: 'almanacco', r: 0, n: 'Compasso', d: 'Per le orbite. E per tenere la gente a distanza.',
    usa1: { n: 'Prendi le misure', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.m(5), 'mano'), g: b.m(4) }), t: b => `${Q(b, 5)} danni al nemico scelto e ${Q(b, 4)} Guardia. I danni crescono con le tue stelle, come tutto il resto.`, usa(b, i) { b.dai(b.m(4)); b.colpisci(i, b.m(5), M); } } },
  meridiana: { di: 'astrologo', tipo: 'almanacco', r: 1, n: 'Meridiana da tasca', d: 'Sotto terra segna sempre l\'ora di pranzo.', ric: 3,
    usa1: { n: 'È già ora', c: 0, m: () => ({ s: '+1 Fiato' }), t: b => `Prendi 1 Fiato e ${Q(b, 3)} Guardia. Gratis. Si riusa dopo 2 turni.`, usa(b) { b.respira(1); b.dai(b.m(3)); b.chiama('puntuale'); } } },
  polverina: { di: 'astrologo', tipo: 'almanacco', r: 2, n: 'Polvere di stelle', d: 'La vende un signore di fiducia. Cioè lui.', ric: 4,
    usa1: { n: 'Soffia', c: 1, m: b => ({ d: b.stima(b.ok(b.tg), b.m(5) + Math.floor((b.P.stelle || 0) / 10), 'mano'), tutti: 1 }), t: b => `${Q(b, 5)} danni a tutti i nemici, più 1 ogni 10 stelle che hai acceso${b?.P?.stelle ? ` (adesso ${Math.floor(b.P.stelle / 10)})` : ''}. Si riusa dopo 3 turni.`, usa(b) { b.tutti(b.m(5) + Math.floor((b.P.stelle || 0) / 10), M); b.chiama('soffiata'); } } },
};
for (const T0 of [ARMI_K, MANI_K]) for (const id in T0) T0[id].id = id;

// ================= CIMELI, MISSIONI, RUOLI, SCAFFALI, MUTAZIONI =================
export const CIMELI_K = {
  tappetino: { r: 2, n: 'Tappetino verde', di: 'cartomante', t: 'All\'inizio di ogni scontro i nemici hanno già una carta a testa.' },
  jolly: { r: 2, n: 'La matta', di: 'cartomante', t: 'La prima carta di ogni turno fa sempre coppia: vale come quella che il nemico ha già in mano.', h: { inizioTurno(b) { b.g.matta = 1; }, calata(b, v, i, s, n) { if (!b.g.matta || b.fine) return; b.g.matta = 0; if (n === 1 && b.g.eraSeme && b.g.eraSeme[i]) { const w = b.g.eraSeme[i]; metti(b, i, w[0], w[1] + 1); b.P.coppie = (b.P.coppie || 0) + 1; SEMI[w[0]].fa(b, i, Math.min(3, w[1] + 1)); b.chiama('coppia', i, w[1] + 1); } }, dopoAzione: b => ricorda(b) } },
  orecchino: { r: 2, n: 'Orecchini pesanti', di: 'cartomante', t: 'Ogni coppia e ogni tris ti curano di 2.' },
  gettone: { r: 2, n: 'Gettone del banco', di: 'cartomante', t: 'Ogni carta di denari che dai ti rende 2 monete.' },
  ventaglio: { r: 2, n: 'Ventaglio rotto', di: 'cartomante', t: () => `Chi ha la stessa carta sente il ${Math.round(K().largo * 100)}% dei danni invece del ${Math.round(K().meta * 100)}%.` },
  almanacco: { r: 2, n: 'Almanacco dell\'anno scorso', di: 'astrologo', t: 'La prima previsione che si avvera in ogni scontro accende una stella in più.' },
  lentina: { r: 2, n: 'Lente graffiata', di: 'astrologo', t: 'Ogni previsione che si avvera ti ridà 1 Fiato.' },
  meteorite: { r: 2, n: 'Sasso caduto dal cielo', di: 'astrologo', t: 'All\'inizio di ogni scontro tutti i nemici prendono 1 danno ogni 8 stelle che hai acceso.' },
  pantofole: { r: 2, n: 'Pantofole lunari', di: 'astrologo', t: 'Ogni previsione che si avvera ti dà 5 Guardia.' },
  berretto: { r: 2, n: 'Berretto da notte', di: 'astrologo', t: 'Ogni 10 stelle che accendi hai 2 di vita massima in più.' },
};
const ricorda = b => { const o = {}; for (const i of b.vivi()) { const s = inMano(b.foes[i]); if (s) o[i] = [s, b.foes[i].st[s]]; } b.g.eraSeme = o; };
const SCOPO = (id, k, n, t) => ({ n, t, h: { [k](b) { b.impresa(id); } } });
export const IMPRESE_K = {
  segnata: { n: 30, t: 'Fai 30 coppie o tris.', h: { coppia(b) { b.impresa('segnata'); } } },
  sfera: { n: 15, t: 'Rimanda al mittente 15 attacchi.', h: { detto(b) { b.impresa('sfera'); } } },
  ultima: { n: 3, t: 'Una missione in tre tappe: la trovi in vetrina.', passi: [
    { n: 400, t: 'Dai 400 carte.', h: { calata(b, k) { b.impresa('ultima', 1, k); } } }, { n: 40, t: 'Unisci almeno due nemici nella stessa sorte, 40 volte.', h: { uniti(b, k, n) { if (n > 1) b.impresa('ultima', 1, k); } } }, { n: 4, t: 'Batti 4 boss che hanno un tris in mano.', h: { ucciso(b, k, i, e) { if (capo(b, e) && (e.st[inMano(e)] || 0) > 2) b.impresa('ultima', 1, k); } } }] },
  lungavista: { n: 20, t: 'Metti a fuoco al massimo un nemico, 20 volte.', h: { puntato(b, v, n) { if (n >= 5) b.impresa('lungavista'); } } },
  effemeridi: { n: 50, t: 'Fai cadere 50 stelle.', h: { caduta(b) { b.impresa('effemeridi'); } } },
  eclissi: { n: 3, t: 'Una missione in tre tappe: la trovi in vetrina.', passi: [
    { n: 200, t: 'Fai avverare 200 previsioni.', h: { avverata(b, k) { b.impresa('eclissi', 1, k); } } }, { n: 100, max: 1, t: 'Accendi 100 stelle nella stessa discesa.', h: { accesa(b, k) { b.impresa('eclissi', b.P.stelle, k); } } }, { n: 4, t: 'Batti 4 boss nello stesso turno in cui si avvera una previsione.', h: { ucciso(b, k, i, e) { if (capo(b, e) && b.g.prev?.some(p => p.si || PREVISIONI[p.k].si(b))) b.impresa('eclissi', 1, k); } } }] },
  cornetto: { n: 20, t: 'Passa 20 punti di malanni ai nemici.', h: { scaricato(b, v, n) { if (n) b.impresa('cornetto', n); } } },
  coperta: { n: 6, t: 'Ferma almeno due nemici insieme, 6 volte.', h: { ferme(b, v, n) { if (n > 1) b.impresa('coperta'); } } },
  meridiana: SCOPO('meridiana', 'puntuale', 15, 'Guarda l\'ora 15 volte.'), polverina: SCOPO('polverina', 'soffiata', 12, 'Soffia la polvere 12 volte.'),
};
export const RUOLI_K = {
  mazziera: { di: 'cartomante', n: 'Mazziera', col: '#fbc447', d: 'Taglia, mescola, sorride. In quest\'ordine.',
    t: g => `A ogni turno la prima carta che dai va anche a un altro nemico a caso, e il Colpo che la dà fa ${N('mazziera', 'colpo', g)} danni in più.`,
    h: { calata(b, g, i, s) { if (b.f.servita || b.fine) return; b.f.servita = 1; const j = b.aCaso(i); if (j >= 0 && j !== i) cala(b, j, s); }, danno: (b, g, n, i, o) => o.f === 'colpo' && (b.f.colpi || 0) <= 1 ? n + b.pc(N('mazziera', 'colpo', g)) : n },
    roba: { arma: ['segnata', 'ultima', 'dadi'], cimelio: ['jolly', 'gettone', 'tappetino', 'trappolina', 'formaggio'], mano: ['mescola', 'borsello', 'coperta'], incanto: ['clessidra', 'fischio'] } },
  iettatrice: { di: 'cartomante', n: 'Iettatrice', col: '#dd9be0', d: 'Non ti ha fatto niente. Ti ha solo guardato.',
    t: g => `A inizio turno ogni nemico con una carta in mano perde ${N('iettatrice', 'male', g)} punti vita per ogni carta uguale, fino a tre.`,
    h: { inizioTurno(b, g) { for (const i of b.vivi()) { const s = inMano(b.foes[i]); if (s && !b.fine) b.colpisci(i, N('iettatrice', 'male', g) * Math.min(3, b.foes[i].st[s]), SORTE); } } },
    roba: { arma: ['segnata', 'sfera', 'candelabro'], cimelio: ['tappetino', 'ventaglio', 'nera', 'pendolo', 'polvere'], mano: ['cornetto', 'moccolo', 'spillone'], incanto: ['vipera', 'ampolla', 'acciarino'] } },
  veggente: { di: 'cartomante', n: 'Veggente', col: '#98c3ec', d: 'Lo sapeva già. Fa finta di stupirsi.',
    t: g => `Chi ha una carta in mano ti fa il ${N('veggente', 'meno', g)}% di danni in meno. E ogni coppia o tris ti dà ${N('veggente', 'guardia', g)} Guardia.`,
    h: { dannoNemico: (b, g, n, e) => inMano(e) ? n * (1 - Math.min(45, N('veggente', 'meno', g)) / 100) : n, coppia: (b, g) => b.dai(N('veggente', 'guardia', g)) },
    roba: { arma: ['sfera', 'ultima', 'registro'], cimelio: ['orecchino', 'ventaglio', 'sughero', 'guscio', 'fegato'], mano: ['scialle', 'specchio', 'cornetto'], incanto: ['sale', 'clessidra'] } },
  oroscopista: { di: 'astrologo', n: 'Oroscopista', col: '#fbc447', d: 'Ariete: attento alle botti. Toro: anche.',
    t: g => `A ogni turno fai due previsioni invece di una. Ognuna che si avvera ti dà ${N('oroscopista', 'guardia', g)} Guardia.`, h: { avverata: (b, g) => b.dai(N('oroscopista', 'guardia', g)) },
    roba: { arma: ['effemeridi', 'eclissi', 'registro'], cimelio: ['lentina', 'pantofole', 'almanacco', 'lente', 'guanto'], mano: ['oroscopo', 'meridiana', 'teschio'], incanto: ['clessidra', 'corno'] } },
  osservatore: { di: 'astrologo', n: 'Osservatore', col: '#98c3ec', d: 'Ha visto tutto. Da lontano. Con comodo.',
    t: g => `Quando una previsione si avvera cade una stella sul nemico scelto: ${N('osservatore', 'danni', g)} danni, che crescono con le stelle accese.`, h: { avverata(b, g) { if (!b.fine) cade(b, b.ok(b.tg), N('osservatore', 'danni', g)); } },
    roba: { arma: ['lungavista', 'effemeridi', 'balestra'], cimelio: ['meteorite', 'almanacco', 'lente', 'bottone', 'filo'], mano: ['polverina', 'compasso', 'rete'], incanto: ['occhio', 'uncino'] } },
  lunatico: { di: 'astrologo', n: 'Lunatico', col: '#c3e6f5', d: 'Dipende dalla luna. E dal caffè.',
    t: g => `Ogni tre turni, a partire dal secondo, è luna piena: per quel turno fai il ${N('lunatico', 'piu', g)}% di danni in più, e la Guardia vale il doppio.`,
    h: { inizioTurno(b) { b.f.pieno = b.turno % 3 === 2 ? 1 : 0; if (b.f.pieno) b.evento({ t: 'plenilunio' }); }, danno: (b, g, n) => b.f.pieno ? n * (1 + N('lunatico', 'piu', g) / 100) : n, guardia: (b, g, n) => b.f.pieno ? n * 2 : n },
    roba: { arma: ['eclissi', 'lungavista', 'cavatappi'], cimelio: ['berretto', 'pantofole', 'molla', 'coda', 'cubetto'], mano: ['meridiana', 'compasso', 'mantello'], incanto: ['ampolla', 'fischio'] } },
};
export const SCAFFALI_K = {
  cartomante: {
    servite: { n: 'Carte già servite', ico: 'tappetino', per: 'mazziera', t: v => `Cominci ogni scontro con ${v > 1 ? 'due nemici che hanno' : 'un nemico che ha'} già una carta${v > 1 ? ', la stessa' : ''}.`, h: { inizioScontro(b, v) { riempi(b); const s = SEME[b.g.mazzo[1]]; for (const i of b.vivi().slice(0, v)) if (!inMano(b.foes[i])) metti(b, i, s); } } },
    malocchio: { n: 'Malocchio', ico: 'cornetto', per: 'iettatrice', t: v => `Cominci ogni scontro dando Crepa ${v} a tutti i nemici.`, h: { inizioScontro: (b, v) => b.statoTutti('crepa', v) } },
    tazzina: { n: 'Fondi di caffè', ico: 'orecchino', per: 'veggente', t: v => `Ogni coppia e ogni tris ti danno ${2 * v} Guardia. Cresce con l'arma.`, h: { coppia: (b, v) => b.dai(b.a(2) * v) } },
  },
  astrologo: {
    sereno: { n: 'Cielo già sereno', ico: 'meteorite', per: 'osservatore', t: v => `Cominci ogni discesa con ${6 * v} stelle già accese.`, inizio(P, v) { P.stelle = (P.stelle || 0) + 6 * v; } },
    penna: { n: 'Penna rossa', ico: 'almanacco', per: 'oroscopista', t: v => `Ogni previsione che si avvera ti cura di ${v}.`, h: { avverata: (b, v) => b.cura(v) } },
    sveglia: { n: 'Sveglia lunare', ico: 'berretto', per: 'lunatico', t: v => `Nel primo turno di ogni scontro fai il ${10 * v}% di danni in più.`, h: { danno: (b, v, n) => b.turno <= 1 ? n * (1 + 0.1 * v) : n } },
  },
};
export const FORME_K = {
  settebello: { di: 'cartomante', n: 'Settebello', fam: 'Carte', g: 'denari', col: '#fbc447', d: 'La carta che cercano tutti. Sei tu.', q: 110, quanto: P => P.calate || 0, cosa: 'carte date', t: () => 'Ogni carta vale per tutti i semi: chi ha una carta in mano sente quello che prendono tutti gli altri.' },
  firmamento: { di: 'astrologo', n: 'Firmamento', fam: 'Stelle', g: 'stella', col: '#98c3ec', d: 'Di notte ti usano per orientarsi.', q: 100, quanto: P => P.stelle || 0, cosa: 'stelle accese', t: () => 'A ogni turno cade una stella sul nemico che ha più vita: fa più danni quante più stelle hai acceso.', h: { inizioTurno(b) { const i = b.vivi().sort((x, y) => b.foes[y].hp - b.foes[x].hp)[0]; if (i != null) cade(b, i, 6 + 2 * b.P.piano); } } },
};
// le contromosse della difficoltà Feccia, una a testa
export const CONTRO_K = {
  alza: { n: 'Taglia il mazzo', g: 'carta', q: 'Queste le tengo io.', t: () => 'Butta via tutte le carte che hai dato: nessuno è più legato.', chi: 'cartomante', ora: b => carteIn(b) > 2, subito(b) { togli(b); } },
  nuvole: { n: 'Si annuvola', g: 'luna0', q: 'Stasera niente stelle.', t: () => 'In questo turno le previsioni non accendono stelle.', s: () => 'Niente stelle', chi: 'astrologo', ora: b => (b.g.prev || []).some(p => !p.si) },
};

// ================= IN DUE =================
// Cosa trova il compagno sulla sua prima mossa dopo una loro. b: lo scontro di chi riceve, b.altro quello di chi ha lasciato
const cadeLi = b => Math.round((K().lascia[0] + K().lascia[1] * Math.min(3, zona(b.P))) * (b.altro ? crescita(b.altro.P) : 1));
const riparo = b => K().riparo[0] + K().riparo[1] * Math.min(3, zona(b.P));
export const LASCIA_K = {
  cartomante: { n: 'Sorte in prestito', g: 'carta', br: () => 'su tutti', t: () => 'Quello che la prossima mossa fa a un nemico lo sentono, a metà, anche tutti gli altri. Se non c\'è nessun altro, fa metà danni in più.', prima(b) { b.g.sorteP = b.foes.map(e => e.hp); },
    dopo(b) { const p = b.g.sorteP; b.g.sorteP = null; if (!p || b.fine) return; const d = b.foes.map((e, k) => Math.max(0, (p[k] ?? e.hp) - Math.max(0, e.hp))), m = Math.max(...d), l = b.vivi(), sani = l.filter(k => !d[k]); if (m <= 0) return; for (const k of sani.length ? sani : l) if (!b.fine && b.foes[k].hp > 0) b.colpisci(k, Math.floor((sani.length ? m : d[k]) * K().meta), SORTE); } },
  astrologo: { n: 'Stella cadente', g: 'cadente', br: b => `+${cadeLi(b)} danni, ${riparo(b)} Guardia`, t: b => `Sul nemico che colpisci cade una stella: ${b.foes ? cadeLi(b) : K().lascia[0]} danni, e tu prendi ${riparo(b)} Guardia. Più stelle ha acceso l'Astrologo, più fa male.`, dopo(b, a, i) { b.dai(riparo(b)); b.evento({ t: 'cadente', i: b.ok(i) }); b.colpisci(b.ok(i), cadeLi(b), STELLA); } },
};
const LG = () => K().legami, sale = (b, x) => x[0] + x[1] * Math.min(3, zona(b.P));
const con = (b, chi) => b.altro?.P.chi === chi ? b.altro : null;
export const LEGAMI_K = {
  'astrologo+cartomante': {
    n: 'Stessa luna', nota: 'Lei dà le carte. Lui sa già chi vince.',
    t: 'Le carte valgono anche per lui: quello che fa a un nemico lo sentono, a metà, quelli con la stessa carta. Quando una sua previsione si avvera, tutti pescano la stessa. E quando lei fa una coppia, a lui si accende una stella. Le ultime due, una volta per turno.',
    h: {
      ferisce(b, v, i, d, o) { const l = con(b, 'cartomante'); if (l && o.k !== 'sorte' && d > 0) for (const j of legati(l, i)) if (!b.fine) b.colpisci(j, Math.floor(d * quanto(l)), SORTE); },
      avverata(b) { const l = con(b, 'cartomante'); if (!l || b.f.lunaS || b.fine) return; b.f.lunaS = 1; unisci(l, l.ok(l.tg)); },
      coppia(b) { const l = con(b, 'astrologo'); if (!l || b.f.lunaC) return; b.f.lunaC = 1; accendi(l); },
    },
  },
  // gli altri compagni: una riga a testa, quello che uno fa serve all'altro
  'cartomante+garzone': { n: 'Briscola in pausa', t: () => `Quando la Cartomante fa una coppia o un tris, il Garzone prende ${LG().pausa[0]} Guardia, e ${LG().pausa[1]} in più ogni tre piani.`, h: { coppia(b) { b.altro?.passa(sale(b, LG().pausa)); } } },
  'cartomante+diva': { n: 'Numero di magia', t: () => 'La prima coppia che la Cartomante fa in ogni turno dà 1 Fiato alla Primadonna.', h: { coppia(b) { if (!b.altro || b.f.magia) return; b.f.magia = 1; b.altro.respira(1); } } },
  'cartomante+dottore': { n: 'Effetto placebo', t: () => `Quando la Cartomante fa una coppia o un tris vi curate tutti e due di ${LG().placebo}.`, h: { coppia(b) { b.cura(LG().placebo); b.altro?.cura(LG().placebo); } } },
  'cartomante+zolfo': { n: 'Passaparola', t: () => 'I malanni che Zolfo mette a un nemico li prendono, a metà, anche quelli con la stessa carta.', h: { ammalato(b, v, i, k, n) { const l = con(b, 'cartomante'); if (l) for (const j of legati(l, i)) b.stato(j, k, Math.max(1, Math.floor(n * quanto(l))), 'passa'); } } },
  'cartomante+ctrlz': { n: 'Carta truccata', t: () => 'Il primo Colpo di Ctrl+Z in ogni turno dà anche una carta al nemico.', h: { colpo(b, v, i) { const l = con(b, 'cartomante'); if (!l || b.f.truccata || b.fine) return; b.f.truccata = 1; cala(l, b.foes[i]?.hp > 0 ? i : b.ok(i)); } } },
  'cartomante+tempera': { n: 'Figure dipinte', t: () => `Tempera fa il ${LG().figure}% di danni in più a chi ha una carta in mano.`, h: { danno: (b, v, n, i) => b.P.chi === 'tempera' && inMano(b.foes[i]) ? n * (1 + LG().figure / 100) : n } },
  'astrologo+garzone': { n: 'Naso all\'insù', t: () => `Quando una previsione si avvera, il Garzone prende ${LG().naso[0]} Guardia, e ${LG().naso[1]} in più ogni tre piani.`, h: { avverata(b) { b.altro?.passa(sale(b, LG().naso)); } } },
  'astrologo+diva': { n: 'Stella nascente', t: () => 'La prima previsione che si avvera in ogni turno dà 1 Fiato alla Primadonna.', h: { avverata(b) { if (!b.altro || b.f.nascente) return; b.f.nascente = 1; b.altro.respira(1); } } },
  'astrologo+dottore': { n: 'Diagnosi in anticipo', t: () => `Quando una previsione si avvera vi curate tutti e due di ${LG().diagnosi}.`, h: { avverata(b) { b.cura(LG().diagnosi); b.altro?.cura(LG().diagnosi); } } },
  'astrologo+zolfo': { n: 'Botti di fine anno', t: () => `Quando una previsione si avvera, tutti i nemici prendono Brucia ${LG().botti[0]}, e ${LG().botti[1]} in più ogni tre piani.`, h: { avverata(b) { if (!b.fine) (b.altro || b).statoTutti('brucia', sale(b, LG().botti)); } } },
  'astrologo+ctrlz': { n: 'Previsioni aggiornate', t: () => 'Le previsioni dell\'Astrologo si avverano anche con le mosse di Ctrl+Z, e ognuna accende una stella in più.', h: { avverata(b) { accendi(b); }, dopoAzione(b, v, a) { const l = con(b, 'astrologo'); if (!l) return; b.f.primaMossa ||= a; verifica(l, 0, b); } } },
  'astrologo+tempera': { n: 'Cielo dipinto', t: () => `Le stelle valgono anche per Tempera: ogni 10 accese, il ${LG().cielo}% di danni in più.`, h: { danno: (b, v, n) => { const l = b.L?.bs[1 - b.k]; return b.P.chi === 'tempera' && l ? n * (1 + (l.P.stelle || 0) / 10 * LG().cielo / 100) : n; } } },
};
for (const k in LEGAMI_K) { const L = LEGAMI_K[k]; if (typeof L.t === 'function') Object.defineProperty(L, 't', { get: L.t, enumerable: true }); } // i numeri si leggono quando servono
export const SUOI_K = ['stelle', 'avverate', 'calate', 'coppie']; // quello che è di uno solo dei due
// quanto vale quello che hanno preparato, per i giocatori automatici di prova/
export const votoK = b => b.P.chi === 'cartomante' ? b.vivi().reduce((s, i) => { const e = b.foes[i], q = inMano(e); return s + (q ? 1 + Math.min(3, e.st[q]) * 0.8 + (legati(b, i).length ? 4 : 0) : 0); }, 0) * (1 + (b.P.arma.lv || 0) * 0.25) : b.P.chi === 'astrologo' ? (b.P.stelle || 0) * 7 + (b.g.prev || []).filter(p => p.k === 'avanza' && !p.si && b.fiato > 0).length * 5 + b.vivi().reduce((s, i) => s + (b.foes[i].st.cadente || 0) * b.a(6) * crescita(b.P) * 0.85 + (b.foes[i].st.punto || 0) * b.a(2), 0) + (b.P.arma.id === 'astrolabio' ? [0, 4, 9, 3][b.g.luna || 0] * (1 + (b.P.arma.lv || 0) * 0.25) : 0) + (b.g.ombra || 0) * b.a(5) * 0.8 : 0;

export const PERSONAGGI_K = {
  cartomante: {
    n: 'La Cartomante', corto: 'Cartomante', prep: ['alla ', 'con la ', 'la '], fig: 'cartomante', hp: 50, car: { for: 8, des: 13, cos: 10, int: 14, sag: 16, car: 15 }, classe: ['carte', 'sorte', 'magia', 'fortuna'], gusti: { carte: 5, sorte: 5, fortuna: 1.7, magia: 1.5, sangue: 0.8, guardia: 0.7, bestie: 0.6, tiro: 0.5, mischia: 0.3 },
    spiriti: { sete: 2.2, topo: 2, muffa: 1.8, eco: 1.4, brina: 1.2, brace: 1.1, lampo: 1, bottaio: 0.7 }, dice: 'Carte, Magia, Fortuna', arma: 'mazzo', mano: 'mescola', q: 'Lo sapevo che venivi.', t: 'Dà carte ai nemici. Chi ha la stessa carta è legato: ne colpisci uno e lo sentono tutti.',
    sempre: { n: 'La stessa sorte', og: 'mazzo', t: b => `Ogni Colpo dà una carta al nemico. ${FILO(b)} Vale per danni e malanni. Se è rimasto da solo, ne prende un quarto in più.` },
    stanza: 'tenda', mancina: 'Dalle sue tasche', suoi: 'Portafortuna', libera: { mazzo: 1, mescola: 1 }, inizio: () => ({ calate: 0, coppie: 0 }), dove: 'Chi vince tre scontri di fila senza un graffio, più giù sente mescolare un mazzo.',
    carta: (b, a, i, m) => a !== 'colpo' || mia(b).carte || !b.g.mazzo ? m : (q => ({ ...q, gl: [...(m.gl || []), ...gl(b)] }))(cosa(b, i, m)), h: CARTE_H, lascia: LASCIA_K.cartomante,
  },
  astrologo: {
    n: 'L\'Astrologo', corto: 'Astrologo', prep: ['all\'', 'con l\'', 'l\''], fig: 'astrologo', hp: 50, car: { for: 8, des: 12, cos: 10, int: 18, sag: 16, car: 10 }, classe: ['astri', 'almanacco', 'magia', 'tiro'], gusti: { astri: 5, almanacco: 5, magia: 1.7, tiro: 1.5, guardia: 0.9, fortuna: 0.8, sangue: 0.5, bestie: 0.5, mischia: 0.4 },
    spiriti: { lampo: 2.3, brina: 2, eco: 1.8, bottaio: 1.3, brace: 1.1, topo: 1, muffa: 0.8, sete: 0.7 }, dice: 'Astri, Magia, Tiro', arma: 'astrolabio', mano: 'oroscopo', q: 'Era previsto. Più o meno.', t: 'Fa previsioni e poi le fa avverare. Ogni volta si accende una stella, e lui picchia più forte.',
    sempre: { n: 'Previsioni', og: 'astrolabio', t: b => `A ogni turno fai una previsione. Se si avvera si accende una stella, che resta per tutta la discesa: ognuna ti dà il ${String(+(splende(b?.P) * 100).toFixed(1)).replace('.', ',')}% di danni in più.${b?.P?.stelle ? ` Adesso ne hai ${b.P.stelle}.` : ''}` },
    stanza: 'osservatorio', mancina: 'Dal suo cassetto', suoi: 'Strumento', libera: { astrolabio: 1, oroscopo: 1 }, inizio: () => ({ stelle: 0, avverate: 0 }), dove: 'Dicono che dal fondo di un pozzo si vedano le stelle anche di giorno. Al settimo piano un pozzo c\'è.',
    h: STELLE_H, lascia: LASCIA_K.astrologo,
  },
};
export const FAMIGLIE_K = { carte: 'Carte', sorte: 'Sorte', astri: 'Astri', almanacco: 'Almanacco' };
