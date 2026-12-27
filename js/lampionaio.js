// Il Lampionaio: come funziona, le sue armi, le mancine, i ruoli e i legami. Le parole stanno in lampionaio_testi.js, quello che si vede in lampionaio_vista.js.
// Decide lui chi sta alla luce e chi in ombra, un Colpo alla volta. Chi è alla luce prende più danni da tutti. Chi è in ombra tira a caso: il suo prossimo attacco fa metà.
// (Il «buio» è un'altra cosa: è il malanno che prende chi gioca, quando gli coprono la lanterna.)
import { REGOLE } from './regole.js';
import { accendi as stella, legati } from './coppia.js';
import { cuci } from './sarta.js';

const C = { f: 'colpo' }, T = { f: 'tecnica' }, D = { f: 'dono' };
const A = (b, n) => b ? b.a(n) : Math.round(n), Q = (b, n) => b ? b.m(n) : Math.round(n), K = () => REGOLE.lampionaio;
const N = (r, k, g) => { const [a, b] = REGOLE.ruoli[r][k]; return Math.floor(a + b * g); };
const mia = b => ARMI_L[b.P.arma.id] || {}, capo = (b, e) => b.tipo === 'boss' && b.foes.every(x => x === e || x.max <= e.max), zona = P => Math.floor(((P?.piano || 1) - 1) / 3);
const lui = b => b.P.chi === 'lampionaio' ? b : b.L ? Object.values(b.L.bs).find(x => x.P.chi === 'lampionaio') : null; // in due la luce è la sua, ma vale per tutti e due

// ================= LUCE E OMBRA =================
export const accende = b => b.g.lume !== 0; // cosa fa il prossimo Colpo: 1 accende, 0 mette in ombra
const inDue = P => P?.due || P?.uno ? 1 : 0; // in due la luce serve a tutti e due: vale un po' meno per ognuno
export const luceDi = P => (P?.cimeli?.includes('vetrino') ? K().vetro : K().luce)[inDue(P)], ombraDi = P => K().ombra[inDue(P)];
export const quantaLuce = b => { const l = lui(b), q = luceDi(l?.P || b.P); return 1 + q * (l?.f.fiamma ? 2 : 1); }; // per quanto si moltiplicano i danni su chi è alla luce
export const inOmbra = b => 1 - ombraDi(b.P);
export const allaLuce = b => b.vivi().filter(i => b.foes[i].st.acceso > 0), alBuio = b => b.vivi().filter(i => b.foes[i].st.ombra > 0);
const perc = q => Math.round(q * 100), LUCE_T = P => `chi è alla luce prende il ${perc(luceDi(P))}% di danni in più`;
export function metti(b, i, come, da) { // come: 'acceso', 'ombra' o niente
  const e = b.foes[i]; if (b.fine || !e || e.hp <= 0) return; const era = e.st.acceso > 0 ? 'acceso' : e.st.ombra > 0 ? 'ombra' : '', due = lui(b)?.P.forme?.includes('faro');
  if (come === 'acceso') { const nuovo = !e.st.acceso; e.st.acceso = 1; if (!due) e.st.ombra = 0; b.evento({ t: 'lume', i, k: come, st: { acceso: 1, ombra: e.st.ombra || 0 }, nuovo }); if (nuovo) { const l = lui(b); if (l) l.P.luci = (l.P.luci || 0) + 1; b.f.accesi = (b.f.accesi || 0) + 1; b.chiama('illumina', i); } }
  else if (come === 'ombra') { const nuovo = !e.st.ombra; e.st.ombra = b.ha('affumicati') ? 2 : 1; if (!due) e.st.acceso = 0; b.evento({ t: 'lume', i, k: come, st: { acceso: e.st.acceso || 0, ombra: e.st.ombra }, nuovo }); if (nuovo) b.chiama('oscura', i, era); }
  if (!da) b.chiama('cambialuce', i, come);
}
export const punta = (b, i) => metti(b, b.foes[i]?.hp > 0 ? i : -1, accende(b) ? 'acceso' : 'ombra');
export function abituato(b, e, i, presi) { // ha attaccato dall'ombra: i suoi occhi si abituano
  e.st.ombra--; if (!e.st.ombra) e.m.tastoni = 1; b.evento({ t: 'abituato', i, st: { ombra: e.st.ombra } }); b.chiama('inciampa', i, presi); b.altro?.chiama('inciampa', i, presi);
}
export const CANDELE = ['candelotto', 'cera', 'lumicino']; // le candele con le gambe: chi ne spegne quattro si fa notare
export const LUCE_H = {
  colpo(b, v, i) { if (mia(b).lumi || b.f.att !== 'colpo' || b.inEco || b.fine) return; punta(b, i); },
  inizioScontro(b) { if (b.g.lume == null) b.g.lume = 1; if (b.ha('tabarro')) for (const i of b.vivi()) metti(b, i, 'ombra'); },
  inizioTurno(b) { if (!b.ha('lucciole')) return; const v = b.vivi().filter(i => !b.foes[i].st.acceso && !b.foes[i].st.ombra).sort((x, y) => b.foes[y].hp - b.foes[x].hp); if (v.length) metti(b, v[0], 'acceso'); },
  ucciso(b, v, i, e) { if (!e.st.acceso || !b.ha('cerino') || b.fine) return; const j = b.vivi().find(x => !b.foes[x].st.acceso); if (j != null) metti(b, j, 'acceso'); b.respira(1); },
};
const gl = b => [accende(b) ? 'acceso' : 'ombra'], FA = b => !b || accende(b) ? 'Poi il nemico va alla luce.' : 'Poi il nemico va in ombra.';
const SPIEGA = b => `${FA(b)} Scegli tu, prima di ogni Colpo, se accendere o mettere in ombra.`;

// ================= LE ARMI =================
const olio = b => b?.mod('stagno') ? 8 : 5, cima = b => b?.mod('piolo4') ? 4 : 3, via = b => b?.mod('dodici') ? 14 : 9;
export const ARMI_L = {
  pertica: {
    di: 'lampionaio', tipo: 'lumi', lumi: 1, r: 0, n: 'Pertica accesa', proc: 0.9, pc: 0.7, stile: 'Accendi, picchia, e soffia un attimo prima che si muovano.',
    colpo: { n: 'Colpo di pertica', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), gl: gl(b) }), t: b => `${A(b, 6)} danni. ${SPIEGA(b)}`, usa(b, i) { b.colpisci(i, b.a(6), C); if (!b.inEco) punta(b, i); } },
    tecnica: { n: 'Soffio sul vetro', c: b => b.mod('fiato4') ? 0 : 1, unaVolta: true, puo: b => allaLuce(b).length > 0, m: b => { const l = allaLuce(b); return { d: l.length ? b.stima(l.includes(b.tg) ? b.tg : l[0], b.a(11), 'tecnica') : 0, x: Math.max(1, l.length), s: l.length ? 'poi in ombra' : 'nessuno alla luce' }; }, t: b => `Spegni tutti i nemici che sono alla luce: ${A(b, 11)} danni a testa, che la luce fa crescere. Poi restano in ombra.`, usa(b) { const l = allaLuce(b); b.evento({ t: 'soffio' }); for (const i of l) { if (b.fine) break; b.colpisci(i, b.a(11), T); if (!b.inEco && !b.mod('brace4')) metti(b, i, 'ombra'); else if (!b.inEco) { metti(b, i, 'ombra', 1); b.stato(i, 'brucia', 3); } } b.chiama('soffiato', l.length); } },
    tecnica2: { n: 'Doppio stoppino', c: 1, unaVolta: true, m: b => ({ d: b.stima(b.ok(b.tg), b.a(7), 'tecnica'), tutti: 1, gl: ['acceso'] }), t: b => `Tutti i nemici vanno alla luce, e poi prendono ${A(b, 7)} danni.`, usa(b) { for (const i of b.vivi()) metti(b, i, 'acceso'); b.tutti(b.a(7), T); } },
    mod: {
      brace4: { n: 'Brace sulla punta', t: 'Chi spegni con il Soffio sul vetro prende anche Brucia 3.' },
      gancio4: { n: 'Gancio lungo', t: 'Il primo Colpo di ogni turno tocca anche un altro nemico: stessa luce, metà danni.' },
      manico4: { n: 'Manico di frassino', t: 'Ogni nemico che metti in ombra ti dà 3 Guardia.' },
      fiato4: { t1: 1, n: 'Buoni polmoni', t: 'Soffio sul vetro è gratis.' },
    },
    h: { colpo(b, v, i) { if (!b.mod('gancio4') || b.inEco || b.f.att !== 'colpo' || b.f.colpi !== 1 || b.fine) return; const j = b.aCaso(i); if (j >= 0 && j !== i) { b.colpisci(j, Math.round(b.a(6) / 2), D); punta(b, j); } }, oscura(b) { if (b.mod('manico4')) b.dai(3); } },
  },
  lumeolio: {
    di: 'lampionaio', tipo: 'lumi', lumi: 1, r: 1, n: 'Lampada a olio', proc: 0.8, pc: 0.6, stile: 'Accendere costa olio. Spegnere lo fa avanzare. Tu tieni i conti.', ini(b) { b.g.olio = 1; },
    colpo: { n: 'Una goccia', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(5), 'colpo'), gl: gl(b), s: accende(b) ? `Brucia ${b.mod('denso') ? 4 : 2}` : b.g.olio < olio(b) ? '+1 olio' : 'olio pieno' }), t: b => `${A(b, 5)} danni. Se accendi, il nemico prende anche Brucia ${b?.mod('denso') ? 4 : 2}. Se metti in ombra, risparmi una goccia d'olio (fino a ${olio(b)}).`, usa(b, i) { b.colpisci(i, b.a(5), C); if (b.inEco) return; if (accende(b)) b.stato(b.ok(i), 'brucia', b.mod('denso') ? 4 : 2); else goccia(b, 1); punta(b, i); } },
    tecnica: { n: 'Tutto l\'olio', c: b => b.mod('fiato4') ? 0 : 1, unaVolta: true, puo: b => b.g.olio > 0, m: b => ({ d: b.stima(b.ok(b.tg), b.a(4.7) * (b.g.olio || 0), 'tecnica'), tutti: 1, s: allaLuce(b).length ? `Brucia ${b.g.olio || 0} a chi è alla luce` : '' }), t: b => `Rovesci tutto l'olio: ${A(b, 4.7)} danni a tutti i nemici per ogni goccia. Chi è alla luce prende anche Brucia, 1 per goccia. A ogni turno la lampada ne raccoglie una da sola.`, usa(b) { const n = b.inEco ? 1 : b.g.olio, l = allaLuce(b); if (!b.inEco) { b.g.olio = b.mod('imbuto') ? 2 : 0; b.evento({ t: 'olio', n: b.g.olio }); } b.tutti(b.a(4.7) * n, T); for (const i of l) b.stato(i, 'brucia', n); b.chiama('versato', n); } },
    tecnica2: { n: 'Lume basso', c: 1, unaVolta: true, puo: b => b.g.olio > 1, m: b => ({ g: b.a(2.6) * (b.g.olio || 0), gl: ['ombra'], s: (b.g.olio || 0) < 2 ? 'servono 2 gocce' : '' }), t: b => `Consumi tutto l'olio, almeno 2 gocce: ${A(b, 2.6)} Guardia per ogni goccia, e tutti i nemici vanno in ombra.`, usa(b) { const n = b.inEco ? 1 : b.g.olio; if (!b.inEco) { b.g.olio = b.mod('imbuto') ? 2 : 0; b.evento({ t: 'olio', n: b.g.olio }); } b.dai(b.a(2.6) * n); if (!b.inEco) for (const i of b.vivi()) metti(b, i, 'ombra'); } },
    mod: {
      stagno: { n: 'Serbatoio di stagno', t: 'La lampada tiene fino a 8 gocce d\'olio.' },
      denso: { n: 'Olio denso', t: 'Accendere un nemico gli dà Brucia 4 invece di 2.' },
      imbuto: { n: 'Imbuto', t: 'Quando consumi l\'olio te ne restano 2 gocce.' },
      fiato4: { t1: 1, n: 'Rubinetto aperto', t: 'Tutto l\'olio è gratis.' },
    },
    h: { inizioTurno(b) { goccia(b, 1); } },
  },
  scala: {
    di: 'lampionaio', tipo: 'lumi', lumi: 1, r: 2, n: 'Scala a pioli', proc: 1, pc: 0.8, stile: 'Un piolo alla volta. Poi giù, tutti in una volta.', ini(b) { b.g.piolo = b.mod('gomma') ? 1 : 0; },
    colpo: { n: 'Un piolo più su', uno: 1, c: 1, d: b => b.a(5) + b.a(2) * (b.g.piolo || 0), m: (b, i) => ({ d: b.stima(i, ARMI_L.scala.colpo.d(b), 'colpo'), gl: gl(b), s: (b.g.piolo || 0) < cima(b) ? 'sali' : 'in cima' }), t: b => `${A(b, 5)} danni, più ${A(b, 2)} per ogni piolo che hai già salito. Poi sali di uno, fino a ${cima(b)}. ${FA(b)}`, usa(b, i) { b.colpisci(i, this.d(b), C); if (b.inEco) return; punta(b, i); if ((b.g.piolo || 0) < cima(b)) { b.g.piolo = (b.g.piolo || 0) + 1; b.evento({ t: 'piolo', n: b.g.piolo, cima: b.g.piolo === cima(b) }); if (b.g.piolo === cima(b)) b.chiama('incima'); } } },
    tecnica: { n: 'Giù dalla scala', uno: 1, c: b => b.mod('fiato4') ? 0 : 1, unaVolta: true, d: b => b.a(7) + b.a(7) * (b.g.piolo || 0), m: (b, i) => ({ d: b.stima(i, ARMI_L.scala.tecnica.d(b), 'tecnica'), s: (b.g.piolo || 0) >= cima(b) ? 'metà agli altri' : '' }), t: b => `Ti butti sul nemico scelto: ${A(b, 7)} danni, più ${A(b, 7)} per ogni piolo. Se eri in cima, gli altri ne prendono metà. Poi ricominci da terra.`, usa(b, i) { const n = this.d(b), alto = (b.g.piolo || 0) >= cima(b); if (!b.inEco) { b.g.piolo = b.mod('gomma') ? 1 : 0; b.evento({ t: 'piolo', n: b.g.piolo, giu: 1 }); } b.colpisci(i, n, T); if (alto) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.round(n / 2), T); b.chiama('saltato', alto ? 1 : 0); } },
    tecnica2: { n: 'Resta lassù', c: 1, unaVolta: true, m: b => ({ g: b.a(3) + b.a(2) * (b.g.piolo || 0) }), t: b => `Da lassù non ti prendono: ${A(b, 3)} Guardia, più ${A(b, 2)} per ogni piolo. Poi scendi di uno solo.`, usa(b) { b.dai(b.a(3) + b.a(2) * (b.g.piolo || 0)); if (!b.inEco && b.g.piolo > (b.mod('gomma') ? 1 : 0)) { b.g.piolo--; b.evento({ t: 'piolo', n: b.g.piolo, giu: 1 }); } } },
    mod: {
      gomma: { n: 'Piedini di gomma', t: 'Parti sempre dal primo piolo.' },
      piolo4: { n: 'Un piolo in più', t: 'La scala ne ha 4 invece di 3.' },
      ringhiera: { n: 'Ringhiera', t: 'A inizio turno prendi 2 Guardia per ogni piolo.' },
      fiato4: { t1: 1, n: 'Gambe buone', t: 'Giù dalla scala è gratis.' },
    },
    h: { inizioTurno(b) { if (b.mod('ringhiera') && b.g.piolo) b.dai(2 * b.g.piolo); } },
  },
  barattolo: {
    di: 'lampionaio', tipo: 'lumi', lumi: 1, r: 3, n: 'Barattolo di lucciole', proc: 0.9, pc: 0.6, stile: 'I buchi nel coperchio li ha fatti lui. Troppo grandi.', max: b => b?.mod?.('miele9') ? 9 : 6, ini(b) { b.g.lucc = b.mod('buchi9') ? 3 : 1; },
    h: { fineTurno(b) { const n = b.g.lucc || 0; for (let k = 0; k < n && !b.fine; k++) { const j = b.aCaso(); if (j < 0) break; b.colpisci(j, b.a(1.2) + (b.mod('notte9') ? 1 : 0), { f: 'dono', k: 'lucciola' }); } } },
    colpo: { n: 'Liberane una', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), gl: gl(b), s: `lucciole ${Math.min(ARMI_L.barattolo.max(b), (b.g.lucc || 0) + 1)}` }), t: b => `${A(b, 6)} danni, e una lucciola in più in giro, fino a ${ARMI_L.barattolo.max(b)}. A fine turno ognuna punge un nemico a caso: ${A(b, 1.2)} danni, che la luce fa crescere. ${FA(b)}`, usa(b, i) { b.colpisci(i, b.a(6), C); if (b.inEco) return; punta(b, i); b.g.lucc = Math.min(ARMI_L.barattolo.max(b), (b.g.lucc || 0) + 1); } },
    tecnica: { n: 'Togli il coperchio', c: b => b.mod('fiato4') ? 0 : 1, unaVolta: true, puo: b => (b.g.lucc || 0) > 0, m: b => ({ d: b.stima(b.ok(b.tg), b.a(3) * (b.g.lucc || 0), 'tecnica'), tutti: 1, gl: ['acceso'] }), t: b => `Escono tutte: i nemici vanno alla luce, poi prendono ${A(b, 3)} danni a testa per ogni lucciola. Ne torna indietro ${b?.mod('coperchio9') ? 'tre quarti' : 'metà'}.`, usa(b) { const n = b.inEco ? 2 : b.g.lucc || 0; if (!b.inEco) for (const i of b.vivi()) metti(b, i, 'acceso'); b.tutti(b.a(3) * n, T); if (!b.inEco) b.g.lucc = Math.ceil(n * (b.mod('coperchio9') ? 0.75 : 0.5)); } },
    tecnica2: { n: 'Lasciale dormire', c: 1, unaVolta: true, m: b => ({ g: b.a(3) + b.a(1.5) * (b.g.lucc || 0), gl: ['ombra'] }), t: b => `Copri il barattolo: ${A(b, 3)} Guardia, più ${A(b, 1.5)} per ogni lucciola, e tutti i nemici vanno in ombra.`, usa(b) { b.dai(b.a(3) + b.a(1.5) * (b.g.lucc || 0)); if (!b.inEco) for (const i of b.vivi()) metti(b, i, 'ombra'); } },
    mod: {
      buchi9: { n: 'Buchi nel coperchio', t: 'Cominci ogni scontro con 3 lucciole.' }, miele9: { n: 'Un dito di miele', t: 'Le lucciole possono arrivare a 9.' },
      notte9: { n: 'Notte d\'estate', t: 'Ogni lucciola punge per 1 danno in più.' }, coperchio9: { t1: 1, n: 'Coperchio a molla', t: 'Dopo Togli il coperchio ne tornano indietro tre quarti.' },
    },
  },
  lampione: {
    di: 'lampionaio', tipo: 'lumi', lumi: 1, r: 3, n: 'L\'ultimo lampione', proc: 1, pc: 0.8, stile: 'Ne accendi uno, poi un altro. A metà via non sono più loro a guardare te.', ini(b) { b.g.via = b.mod('alba') ? 3 : 0; },
    colpo: { n: 'Palo di ghisa', uno: 1, c: 1, d: b => b.a(6) + b.a(1) * (b.g.via || 0), m: (b, i) => ({ d: b.stima(i, ARMI_L.lampione.colpo.d(b), 'colpo'), gl: gl(b), s: `via ${b.g.via || 0} su ${via(b)}` }), t: b => `${A(b, 6)} danni, più ${A(b, 1)} per ogni lampione della via. Ogni volta che un nemico va alla luce la via si allunga di un lampione, fino a ${via(b)}. ${FA(b)}`, usa(b, i) { b.colpisci(i, this.d(b), C); if (!b.inEco) punta(b, i); } },
    tecnica: { n: 'Tutta la via', c: b => b.mod('fiato4') ? 0 : 1, unaVolta: true, d: b => b.a(6) + b.a(2) * (b.g.via || 0), m: b => ({ d: b.stima(b.ok(b.tg), ARMI_L.lampione.tecnica.d(b), 'tecnica'), tutti: 1, gl: ['acceso'] }), t: b => `Si accende tutta la via: ${A(b, 6)} danni a tutti i nemici, più ${A(b, 2)} per ogni lampione. Poi tutti vanno alla luce.`, usa(b) { b.evento({ t: 'via' }); b.tutti(this.d(b), T); if (!b.inEco) for (const i of b.vivi()) metti(b, i, 'acceso'); } },
    tecnica2: { n: 'Coprifuoco', c: 2, unaVolta: true, puo: b => !b.g.coprifuoco, m: b => ({ gl: ['ombra'], s: b.g.coprifuoco ? 'già suonato' : 'tutti fermi' }), t: () => 'Una volta per scontro. Spegni la città: tutti i nemici vanno in ombra e saltano il turno. I boss non lo saltano, ma restano Deboli.', usa(b) { b.evento({ t: 'soffio', tutto: 1 }); if (!b.inEco) b.g.coprifuoco = 1; for (const i of b.vivi()) { metti(b, i, 'ombra'); b.stordisci(i); } b.chiama('coprifuoco'); } },
    mod: {
      dodici: { n: 'Via lunga', t: 'La via arriva a 14 lampioni invece di 9.' },
      alba: { n: 'Mancano due ore all\'alba', t: 'Cominci ogni scontro con 3 lampioni già sulla via.' },
      ghisa: { n: 'Ghisa piena', t: 'Ogni nemico che va alla luce ti dà 3 Guardia.' },
      fiato4: { t1: 1, n: 'Interruttore unico', t: 'Tutta la via è gratis.' },
    },
    h: { illumina(b) { if ((b.g.via || 0) < via(b)) { b.g.via = (b.g.via || 0) + 1; b.evento({ t: 'lampione', n: b.g.via }); } if (b.mod('ghisa')) b.dai(3); } },
  },
};
function goccia(b, n) { const p = b.g.olio || 0; b.g.olio = Math.min(olio(b), p + n); if (b.g.olio !== p) b.evento({ t: 'olio', n: b.g.olio }); }

// ================= LE MANCINE =================
export const MANI_L = {
  fiammiferi: { di: 'lampionaio', tipo: 'strada', r: 0, n: 'Scatola di fiammiferi', d: 'Ne restano nove. Ne restano sempre nove.',
    usa1: { n: 'Alza la fiamma', c: 1, m: b => ({ g: b.m(5), s: `luce +${perc((quantaLuce(b) - 1) * (b.f.fiamma ? 1 : 2))}%` }), t: b => `Prendi ${Q(b, 5)} Guardia, e fino a fine turno la luce vale il doppio: chi ci sta prende il ${perc(((b ? quantaLuce(b) : 1 + luceDi()) - 1) * (b?.f?.fiamma ? 1 : 2))}% di danni in più.`, usa(b) { b.dai(b.m(5)); b.f.fiamma = 1; b.evento({ t: 'fiamma' }); } } },
  paralume: { di: 'lampionaio', tipo: 'strada', r: 0, n: 'Paralume', d: 'Di pizzo. Era della zia. Ferma più colpi di uno scudo.',
    usa1: { n: 'Copri', uno: 1, c: 1, m: b => ({ g: b.m(6), gl: ['ombra'] }), t: b => `Prendi ${Q(b, 6)} Guardia, e il nemico scelto va in ombra.`, usa(b, i) { b.dai(b.m(6)); metti(b, i, 'ombra'); } } },
  stoppino: { di: 'lampionaio', tipo: 'strada', r: 1, n: 'Stoppino di scorta', d: 'Corto, storto, e più affidabile di tutto il resto.', ric: 3,
    usa1: { n: 'Gira la rotella', c: 0, m: b => ({ g: b.m(3), s: 'luce e ombra si scambiano' }), t: b => `Prendi ${Q(b, 3)} Guardia. Chi è alla luce va in ombra, e chi è in ombra va alla luce. Gratis. Si riusa dopo 2 turni.`, usa(b) { b.dai(b.m(3)); const l = b.vivi().map(i => [i, b.foes[i].st.acceso ? 'ombra' : b.foes[i].st.ombra ? 'acceso' : '']); for (const [i, k] of l) if (k) metti(b, i, k); b.chiama('girata'); } } },
  razzo: { di: 'lampionaio', tipo: 'strada', r: 2, n: 'Razzo da segnalazione', d: 'Dentro una cantina non lo vede nessuno. Tranne quelli davanti.', ric: 5,
    usa1: { n: 'Accecali', c: 1, m: b => ({ gl: ['acceso'], s: alBuio(b).length ? 'ferma chi è in ombra' : 'tutti alla luce' }), t: () => 'Tutti i nemici vanno alla luce. Chi era in ombra resta abbagliato e salta il turno (i boss prendono Debole). Si riusa dopo 4 turni.', usa(b) { const l = alBuio(b); b.evento({ t: 'razzo' }); for (const i of b.vivi()) metti(b, i, 'acceso'); for (const i of l) b.stordisci(i); b.chiama('abbagliati', l.length); } } },
};
for (const T0 of [ARMI_L, MANI_L]) for (const id in T0) T0[id].id = id;

// ================= CIMELI, MISSIONI, RUOLI, SCAFFALI, MUTAZIONE =================
export const CIMELI_L = {
  vetrino: { r: 2, n: 'Vetro appena pulito', di: 'lampionaio', t: () => `Chi è alla luce prende il ${perc(K().vetro[0])}% di danni in più invece del ${perc(K().luce[0])}%.` },
  affumicati: { r: 2, n: 'Occhiali affumicati', di: 'lampionaio', t: 'Chi metti in ombra ci resta per due attacchi, invece di uno.' },
  cerino: { r: 2, n: 'L\'ultimo cerino', di: 'lampionaio', t: 'Quando cade un nemico alla luce, un altro prende il suo posto e tu riprendi 1 Fiato.' },
  tabarro: { r: 2, n: 'Tabarro nero', di: 'lampionaio', t: 'All\'inizio di ogni scontro tutti i nemici sono in ombra.' },
  lucciole: { r: 2, n: 'Barattolo di lucciole', di: 'lampionaio', t: 'A inizio turno il nemico con più vita va alla luce, se non è già in luce o in ombra.' },
};
export const IMPRESE_L = {
  lumeolio: { n: 30, t: 'Metti in ombra 30 nemici.', h: { oscura(b) { b.impresa('lumeolio'); } } },
  scala: { n: 25, t: 'Batti 25 nemici mentre sono alla luce.', h: { ucciso(b, v, i, e) { if (e.st.acceso) b.impresa('scala'); } } },
  lampione: { n: 3, t: 'Una missione in tre tappe: la trovi in vetrina.', passi: [
    { n: 250, t: 'Manda alla luce 250 nemici.', h: { illumina(b, k) { b.impresa('lampione', 1, k); } } }, { n: 80, t: 'Fai attaccare 80 volte un nemico che è in ombra.', h: { inciampa(b, k) { b.impresa('lampione', 1, k); } } }, { n: 4, t: 'Batti 4 boss mentre sono alla luce.', h: { ucciso(b, k, i, e) { if (capo(b, e) && e.st.acceso) b.impresa('lampione', 1, k); } } }] },
  stoppino: { n: 25, t: 'Fai attaccare 25 volte un nemico che è in ombra.', h: { inciampa(b) { b.impresa('stoppino'); } } },
  razzo: { n: 8, t: 'Manda alla luce tre nemici nello stesso turno, 8 volte.', h: { illumina(b) { if (b.f.accesi === 3) b.impresa('razzo'); } } },
};
export const RUOLI_L = {
  accenditore: { di: 'lampionaio', n: 'Accenditore', col: '#fbc447', d: 'Il quartiere lo conosce. Dorme con le tapparelle giù.',
    t: g => `Ogni nemico che mandi alla luce prende ${N('accenditore', 'danni', g)} danni. E a chi è alla luce fai un altro ${N('accenditore', 'piu', g)}% di danni in più.`,
    h: { illumina(b, g, i) { if (!b.fine) b.colpisci(i, N('accenditore', 'danni', g), D); }, danno: (b, g, n, i) => b.foes[i]?.st.acceso ? n * (1 + N('accenditore', 'piu', g) / 100) : n },
    roba: { arma: ['lumeolio', 'lampione', 'candelabro'], cimelio: ['vetrino', 'lucciole', 'cerino', 'lumino', 'lente'], mano: ['fiammiferi', 'razzo', 'moccolo'], incanto: ['acciarino', 'occhio'] } },
  notturno: { di: 'lampionaio', n: 'Guardia notturna', col: '#98c3ec', d: 'Gira tutta la notte. Non succede mai niente, perché gira.',
    t: g => `Quando un nemico in ombra attacca, inciampa: prende ${N('notturno', 'danni', g)} danni, e tu ${N('notturno', 'guardia', g)} Guardia per il turno dopo.`,
    h: { inciampa(b, g, i) { if (b.fine) return; b.colpisci(i, N('notturno', 'danni', g), D); b.g.ronda = (b.g.ronda || 0) + N('notturno', 'guardia', g); }, inizioTurno(b) { if (b.g.ronda) { b.dai(b.g.ronda); b.g.ronda = 0; } } },
    roba: { arma: ['pertica', 'scala', 'scudone'], cimelio: ['affumicati', 'tabarro', 'guscio', 'sughero', 'bottone'], mano: ['paralume', 'stoppino', 'campanello'], incanto: ['sale', 'fischio'] } },
  ladro: { di: 'lampionaio', n: 'Ladro di lampadine', col: '#c9b8ff', d: 'Le accende di sera e se le riprende la mattina. Le stesse.',
    t: g => `Anche chi è in ombra prende più danni da te: il ${N('ladro', 'piu', g)}% in più. E ogni nemico che cade in ombra ti dà ${N('ladro', 'oro', g)} monete.`,
    h: { danno: (b, g, n, i) => b.foes[i]?.st.ombra ? n * (1 + N('ladro', 'piu', g) / 100) : n, ucciso(b, g, i, e) { if (e.st.ombra) { const n = N('ladro', 'oro', g); b.P.oro += n; b.evento({ t: 'oro', n }); } } },
    roba: { arma: ['scala', 'lampione', 'pugnale'], cimelio: ['affumicati', 'cerino', 'moneta', 'coda', 'filo'], mano: ['paralume', 'borsello', 'stoppino'], incanto: ['uncino', 'clessidra'] } },
};
export const SCAFFALI_L = {
  lampionaio: {
    anticipo: { n: 'Turno cominciato prima', ico: 'lucciole', per: 'accenditore', t: v => `Cominci ogni scontro con ${v > 1 ? 'due nemici' : 'un nemico'} già alla luce.`, h: { inizioScontro(b, v) { for (const i of b.vivi().filter(i => !b.foes[i].st.ombra).slice(0, v)) metti(b, i, 'acceso'); } } },
    feltro2: { n: 'Suole di feltro', ico: 'tabarro', per: 'notturno', t: v => `Nel primo turno di ogni scontro i nemici ti fanno il ${12 * v}% di danni in meno.`, h: { dannoNemico: (b, v, n) => b.turno <= 1 ? n * (1 - 0.12 * v) : n } },
    tasca: { n: 'Tasca imbottita', ico: 'cerino', per: 'ladro', t: v => `Ogni nemico che metti in ombra ti dà ${v} Guardia. Cresce con l'arma.`, h: { oscura: (b, v) => b.dai(b.a(v)) } },
  },
};
export const FORME_L = {
  faro: { di: 'lampionaio', n: 'Faro', fam: 'Luci', g: 'acceso', col: '#fbc447', d: 'Le navi ti seguono. Sotto terra non ce ne sono, ma ti seguono.', q: 60, quanto: P => P.luci || 0, cosa: 'nemici alla luce', t: () => 'Luce e ombra non si cancellano più: un nemico può stare in tutte e due.' },
};
export const CONTRO_L = { spegnetutto: { n: 'Soffia sulle luci', g: 'ombra', q: 'Chi ha lasciato acceso?', t: () => 'Nessun nemico è più alla luce.', chi: 'lampionaio', ora: b => allaLuce(b).length > 1, subito(b) { for (const i of allaLuce(b)) { b.foes[i].st.acceso = 0; b.evento({ t: 'lume', i, k: '', st: { acceso: 0, ombra: b.foes[i].st.ombra || 0 } }); } } } };

// ================= IN DUE =================
const LG = () => K().legami, sale = (b, x) => x[0] + x[1] * Math.min(3, zona(b.P)), con = (b, chi) => b.altro?.P.chi === chi ? b.altro : null, io = (b, chi) => b.P.chi === chi;
export const LASCIA_L = { lampionaio: { n: 'Luce puntata', g: 'acceso', br: () => 'alla luce', t: b => `Prima del colpo il nemico va alla luce: ${LUCE_T(b.P)}. E ci resta.`, prima(b, a, i) { metti(b, b.ok(i), 'acceso'); } } };
export const LEGAMI_L = {
  'garzone+lampionaio': { n: 'Chiudere il locale', t: () => `Quando un nemico in ombra attacca uno di voi, il Garzone gli dà una botta in testa: ${LG().locale[0]} danni, e ${LG().locale[1]} in più ogni tre piani.`, h: { inciampa(b, v, i) { if (io(b, 'garzone') && !b.fine && b.foes[i]?.hp > 0) b.colpisci(i, sale(b, LG().locale), D); } } },
  'dottore+lampionaio': { n: 'Luce da sala operatoria', t: () => `La prima volta che il Dottor Innesto colpisce un nemico alla luce, in ogni turno, chi dei due è messo peggio si cura di ${LG().sala}.`, h: { colpito(b, v, i, d) { if (!io(b, 'dottore') || d <= 0 || !b.foes[i]?.st.acceso || b.f.lucido) return; b.f.lucido = 1; const o = b.altro; (o && o.P.hp / o.P.hpMax < b.P.hp / b.P.hpMax ? o : b).cura(LG().sala); } } },
  'lampionaio+zolfo': { n: 'Gas da illuminazione', t: () => `Brucia, Muffa, Gelo e Crepa che Zolfo dà a chi è alla luce valgono ${LG().gas} in più.`, h: Object.fromEntries(['brucia', 'muffa', 'gelo', 'crepa'].map(k => ['dai_' + k, (b, v, n, i) => n > 0 && io(b, 'zolfo') && b.foes[i]?.st.acceso ? n + LG().gas : n])) },
  'ctrlz+lampionaio': { n: 'Tema scuro', t: () => `Ctrl+Z fa il ${LG().tema}% di danni in più a chi è in ombra.`, h: { danno: (b, v, n, i) => io(b, 'ctrlz') && b.foes[i]?.st.ombra ? n * (1 + LG().tema / 100) : n } },
  'lampionaio+tempera': { n: 'Chiaroscuro', t: () => `Tempera fa il ${LG().chiaro}% di danni in più sia a chi è alla luce sia a chi è in ombra.`, h: { danno: (b, v, n, i) => io(b, 'tempera') && (b.foes[i]?.st.acceso || b.foes[i]?.st.ombra) ? n * (1 + LG().chiaro / 100) : n } },
  'cartomante+lampionaio': { n: 'A lume di candela', t: () => 'Chi ha la stessa carta ha anche la stessa luce: quando il Lampionaio ne accende o ne mette in ombra uno, succede a tutti quelli legati a lui.', h: { cambialuce(b, v, i, come) { const l = io(b, 'cartomante') ? b : con(b, 'cartomante'); if (l && come) for (const j of legati(l, i)) metti(b, j, come, 1); } } },
  'astrologo+lampionaio': { n: 'Inquinamento luminoso', t: () => 'Le stelle si vedono meglio se qualcuno spegne. La prima volta che il Lampionaio mette in ombra un nemico, in ogni scontro, all\'Astrologo si accende una stella.', h: { oscura(b) { const l = con(b, 'astrologo'); if (!l || b.g.stellato) return; b.g.stellato = 1; stella(l); } } },
  'lampionaio+sarta': { n: 'Luce per cucire', t: () => 'La prima volta che il Lampionaio manda un nemico alla luce, in ogni scontro, la Sarta cuce una toppa d\'oro. Con quella luce lì ci vede benissimo.', h: { illumina(b) { const l = con(b, 'sarta') || (io(b, 'sarta') ? b : null); if (!l || b.g.filato) return; b.g.filato = 1; cuci(l, 'o', 1); } } },
};
for (const k in LEGAMI_L) { const L = LEGAMI_L[k]; if (typeof L.t === 'function') Object.defineProperty(L, 't', { get: L.t, enumerable: true }); }
export const SUOI_L = ['luci'];
// quanto vale quello che ha preparato, per i giocatori automatici di prova/
export const votoL = b => { if (b.P.chi !== 'lampionaio' && !b.foes.some(e => e.st.acceso || e.st.ombra)) return 0; const lv = 1 + (b.P.arma.lv || 0) * 0.25; let v = 0; for (const e of b.foes) if (e.hp > 0) v += e.st.acceso ? Math.min(e.hp * 0.3, 7 * lv) : e.st.ombra && !b.previsto(e) ? 3 * lv : 0; if (b.P.chi !== 'lampionaio') return v * 0.5; return v + (b.P.arma.id === 'lumeolio' ? (b.g.olio || 0) * b.a(3) * Math.min(1.8, b.nVivi()) : 0) + (b.P.arma.id === 'scala' ? (b.g.piolo || 0) * b.a(5) : 0) + (b.P.arma.id === 'lampione' ? (b.g.via || 0) * b.a(2.4) : 0); };

export const PERSONAGGI_L = {
  lampionaio: {
    n: 'Il Lampionaio', corto: 'Lampionaio', prep: ['al ', 'con il ', 'il '], fig: 'lampionaio', hp: 52, car: { for: 11, des: 14, cos: 13, int: 10, sag: 16, car: 10 }, classe: ['lumi', 'strada', 'tiro', 'guardia'], gusti: { lumi: 5, strada: 5, tiro: 1.6, guardia: 1.4, mischia: 0.9, fortuna: 0.7, magia: 0.7, sangue: 0.5, bestie: 0.5 },
    spiriti: { brace: 2.3, lampo: 2, sete: 1.6, eco: 1.4, bottaio: 1.2, topo: 0.9, brina: 0.8, muffa: 0.7 }, dice: 'Luci, Strada, Tiro', arma: 'pertica', mano: 'fiammiferi', q: 'Attento, lì c\'è un gradino.', t: 'Decide chi sta alla luce e chi in ombra. I primi prendono più botte, i secondi ne danno di meno.',
    sempre: { n: 'Accendo o spengo', og: 'pertica', t: b => `Prima di ogni Colpo scegli tu. Alla luce, un nemico prende il ${perc(luceDi(b?.P))}% di danni in più da tutti, finché non lo spegni. In ombra ci vede poco: il suo prossimo attacco fa il ${perc(ombraDi(b?.P))}% di danni in meno.` },
    stanza: 'guardiola', mancina: 'Dalla sua cintura', suoi: 'Ferro del mestiere', libera: { pertica: 1, fiammiferi: 1 }, inizio: () => ({ luci: 0 }), dove: 'Chi spegne quattro candele vive nella stessa discesa, più giù trova qualcuno che vuole sapere chi è stato.',
    carta: (b, a, i, m) => a !== 'colpo' || mia(b).lumi ? m : { ...m, gl: [...(m.gl || []), ...gl(b)] }, h: LUCE_H, lascia: LASCIA_L.lampionaio,
  },
};
export const FAMIGLIE_L = { lumi: 'Luci', strada: 'Attrezzi da strada' };
