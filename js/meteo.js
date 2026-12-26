// Il tempo che fa sotto terra: Zia Pioggia e Compare Vento, i loro doni, le loro mutazioni, i loro oggetti. Le regole dei due stati stanno in motore.js (stato, soffia, fulmine).
// Bagnato: i fulmini fanno più male e il Gelo prende di più. Folata: i malanni di quel nemico volano sugli altri, che arrivano a metà dei suoi, e a lui restano: niente di casuale, e chi soffia ci guadagna Guardia.
import { REGOLE } from './regole.js';
const D = { f: 'dono' }, K = () => REGOLE.meteo, pi = P => P?.piano || 1, zona = P => Math.floor((pi(P) - 1) / 3), cresce = (P, [a, b]) => a + b * pi(P);
const zuppo = (b, i) => b.foes[i]?.hp > 0 && b.foes[i].st.bagnato > 0, vento = (b, i) => b.foes[i]?.st.folata > 0;
const piu = b => b.vivi().filter(i => zuppo(b, i)).sort((x, y) => b.foes[y].st.bagnato - b.foes[x].st.bagnato)[0] ?? -1; // il più bagnato
const grosso = b => b.vivi().sort((x, y) => b.foes[y].hp - b.foes[x].hp)[0] ?? -1; // quello con più vita
export const VOLANO = ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato']; // i malanni che il vento porta in giro

export const SPIRITI_M = {
  pioggia: { n: 'Zia Pioggia', ramo: 'pioggia', cosa: ['bagnato', 'Bagnato: i fulmini fanno la metà in più, e il Gelo prende meglio.'], col: '#7cc4e8', col2: '#1d3f6b', stato: 'Bagnato', dice: ['L\'ombrello non serve. Mi offendo.', 'Due gocce. Poi altre due.', 'Io non smetto, prendo fiato.'] },
  vento: { n: 'Compare Vento', ramo: 'vento', cosa: ['folata', 'Folata: i malanni volano anche sugli altri, e tu prendi Guardia.'], col: '#bfe6d4', col2: '#2a5a52', stato: 'Folata', dice: ['Chi ha lasciato aperto?', 'Non rubo niente. Sposto.', 'Tieniti il cappello, e il resto.'] },
};
export const DONI_M = {
  // ---- Pioggia ----
  piog_colpo: { sp: 'pioggia', slot: 'colpo', uno: 1, n: 'Lama bagnata', s: 'La tua arma gocciola. Anche da asciutta.', v: [2, 3, 5], l: 1, t: v => `Dà Bagnato 2 al nemico. E fa +${v} danni a chi è già Bagnato.`, p: 1, h: { danno: (b, v, n, i, o) => o.f === 'colpo' && zuppo(b, i) ? n + b.pc(v) : n, colpo(b, v, i) { b.stato(b.ok(i), 'bagnato', 2); } } },
  piog_tecnica: { sp: 'pioggia', slot: 'tecnica', n: 'Acquazzone', s: 'Ti piove intorno, a raggio di un metro.', v: [3, 5, 7], l: 2, t: v => `Dà Bagnato 2 a tutti i nemici, e ${v} danni a testa.`, h: { tecnica(b, v) { b.statoTutti('bagnato', 2); b.tutti(v, D); } } },
  piog_mano: { sp: 'pioggia', slot: 'mano', uno: 1, n: 'Ombrello rotto', s: 'Ti spunta un ombrello dalla schiena. Due stecche mancano.', v: [3, 5, 7], l: 2, t: v => `Ti dà ${v} Guardia. Se il nemico scelto è Bagnato, il doppio.`, h: { mano(b, v, i) { b.dai(zuppo(b, b.ok(i)) ? v * 2 : v); } } },
  piog_incanto: { sp: 'pioggia', slot: 'incanto', n: 'Diluvio', s: 'Ogni passo che fai, sciacquetta.', v: [7, 10, 13], l: 3, t: v => `Fa ${v} danni a tutti i nemici. A chi è Bagnato, il doppio.`, h: { incanto(b, v) { for (const i of b.vivi()) b.colpisci(i, zuppo(b, i) ? v * 2 : v, D); } } },
  piog_1: { sp: 'pioggia', n: 'Stivali di gomma', s: 'Ti ritrovi gli stivali ai piedi. Gialli.', v: [2, 3, 4], l: 1, t: v => `Chi è Bagnato scivola: ogni suo attacco ti fa ${v} danni in meno.`, serve: 'bagnato', h: { dannoNemico: (b, v, n, e) => e.st.bagnato > 0 ? n - v : n } },
  piog_2: { sp: 'pioggia', n: 'Umidità', s: 'Ti si arricciano i capelli. Tutti insieme.', v: [2, 3, 4], l: 1, t: v => `I nemici cominciano ogni scontro con Bagnato ${v}.`, h: { inizioScontro(b, v) { b.statoTutti('bagnato', v); } } },
  piog_3: { sp: 'pioggia', n: 'Imbuto', s: 'Hai un imbuto in testa. Raccoglie.', v: [2, 3, 5], l: 1, t: v => `A fine turno prendi ${v} Guardia per ogni nemico Bagnato.`, serve: 'bagnato', h: { fineTurno(b, v) { const n = b.vivi().filter(i => zuppo(b, i)).length; if (n) b.dai(v * n); } } },
  piog_leg: { sp: 'pioggia', leg: 1, n: 'Acqua alta', s: 'L\'acqua ti arriva alle ginocchia. Solo a te.', t: () => 'Il Bagnato non cala più. E a fine turno ogni nemico prende 3 danni per punto di Bagnato, fino a 30.', serve: 'bagnato', h: { restaBagnato: () => 1, fineTurno(b) { for (const i of b.vivi()) if (zuppo(b, i)) b.colpisci(i, Math.min(30, 3 * b.foes[i].st.bagnato), D); } } },
  piog_4: { sp: 'pioggia', n: 'Bicchier d\'acqua', s: 'Goccioli da tutte le parti. Un bicchiere, sotto, si riempie.', v: [3, 4, 6], l: 1, t: v => `Quando muore un nemico Bagnato ti curi di ${v}.`, serve: 'bagnato', h: { ucciso(b, v, i, e) { if (e.st.bagnato > 0) b.cura(v); } } },
  piog_5: { sp: 'pioggia', n: 'Goccia al naso', s: 'Ti pende una goccia dal naso. Non cade mai.', v: [6, 8, 11], l: 2, t: v => `Ogni 3 mosse un fulmine da ${v} danni cade sul nemico più Bagnato.`, serve: 'bagnato', h: { dopoAzione(b, v) { if (b.g.azioni % 3) return; const i = piu(b); if (i >= 0) b.fulmine(v, i); } } },
  piog_6: { sp: 'pioggia', n: 'Perdita dal soffitto', s: 'Sopra di te c\'è un tubo che perde. L\'idraulico ha detto lunedì.', v: [3, 5, 7], l: 2, t: v => `A ogni turno il nemico con più vita prende Bagnato 1 e ${v} danni.`, h: { inizioTurno(b, v) { const i = grosso(b); if (i < 0) return; b.stato(i, 'bagnato', 1); b.colpisci(i, v, D); } } },
  // ---- Vento ----
  vent_colpo: { sp: 'vento', slot: 'colpo', uno: 1, n: 'Lama d\'aria', s: 'La tua arma fischia prima di arrivare.', v: [1, 2, 3], l: 1, t: v => `Il primo Colpo di ogni turno dà Folata. E fai +${v} danni a chi ce l'ha.`, p: 1, h: { danno: (b, v, n, i, o) => o.f === 'colpo' && vento(b, i) ? n + b.pc(v) : n, colpo(b, v, i) { if (b.f.colpi === 1 && !b.inEco) b.stato(b.ok(i), 'folata', 1); } } },
  vent_tecnica: { sp: 'vento', slot: 'tecnica', uno: 1, n: 'Spiffero', s: 'Da qualche parte, addosso a te, entra aria.', v: [2, 4, 6], l: 1, t: v => `Dà Folata al nemico scelto, e ${v} danni a tutti gli altri. Se è solo, li prende lui.`, h: { tecnica(b, v, i) { i = b.ok(i); b.stato(i, 'folata', 1); const l = b.vivi().filter(j => j !== i); for (const j of l.length ? l : [i]) b.colpisci(j, v, D); } } },
  vent_mano: { sp: 'vento', slot: 'mano', uno: 1, n: 'Girandola', s: 'Ti spunta una girandola sulla spalla. Gira sempre.', v: [1, 2, 3], l: 1, t: v => `Dà Folata al nemico scelto, e a te ${v} Guardia.`, h: { mano(b, v, i) { b.dai(v); b.stato(b.ok(i), 'folata', 1); } } },
  vent_incanto: { sp: 'vento', slot: 'incanto', uno: 1, n: 'Tromba d\'aria', s: 'Quando ti giri in fretta, si alza la polvere.', v: [1, 2, 3], l: 1, t: v => `Dà Folata al nemico scelto, anche se da lui hai già soffiato. I malanni arrivano più forti di ${v}.`, h: { soffioPiu: (b, v, n) => b.g.tromba ? n + v : n, incanto(b, v, i) { b.g.tromba = 1; b.stato(b.ok(i), 'folata', 1); b.g.tromba = 0; } } },
  vent_1: { sp: 'vento', n: 'Fischietto', s: 'Hai un fischietto in bocca. Suona anche quando respiri.', v: [1, 2, 3], l: 1, t: v => `Ogni malanno che fai volare ti dà altre ${v} Guardia.`, serve: 'folata', h: { volati(b, v, i, a, l) { b.dai(v * l.length); } } },
  vent_2: { sp: 'vento', n: 'Vento in poppa', s: 'Ti spunta una vela sulla schiena.', v: [5, 8, 11], l: 3, t: v => `Quando fai volare un malanno, il Colpo dopo fa +${v} danni.`, serve: 'folata', h: { volati(b) { b.g.poppa = 1; if (b.f.att === 'colpo') b.f.poppaOra = 1; }, danno: (b, v, n, i, o) => b.g.poppa && o.f === 'colpo' ? n + b.pc(v) : n, dopoAzione(b, v, a) { if (a === 'colpo' && b.g.poppa && !b.f.poppaOra) b.g.poppa = 0; b.f.poppaOra = 0; } } },
  vent_3: { sp: 'vento', n: 'Polline', s: 'Ti cresce un soffione dietro l\'orecchio. Starnutiscono gli altri.', v: [1, 2, 3], l: 1, t: v => `La prima Folata di ogni turno dà prima Muffa ${v} a quel nemico: così vola anche quella.`, serve: 'folata', h: { dai_folata(b, v, n, i) { if (!b.f.polline) { b.f.polline = 1; b.stato(i, 'muffa', v); } return n; } } },
  vent_leg: { sp: 'vento', leg: 1, n: 'Scirocco', s: 'Hai una duna sui piedi, con la palma.', t: () => 'I malanni volano interi, non a metà. E da ogni nemico puoi soffiare due volte a turno.', serve: 'folata', h: { soffioIntero: () => 1, soffi: (b, v, n) => n + 1 } },
  vent_4: { sp: 'vento', n: 'Foglie secche', s: 'Ti girano intorno le foglie. È sempre novembre.', v: [2, 3, 5], l: 1, t: v => `Ogni malanno che vola fa ${v} danni a chi lo riceve.`, serve: 'folata', h: { volati(b, v, i, a, l) { for (const j of a) if (!b.fine) b.colpisci(j, v * l.length, D); } } },
  vent_5: { sp: 'vento', n: 'Porta che sbatte', s: 'Alle tue spalle c\'è una porta. Sbatte. Dietro non c\'è niente.', v: [6, 9, 12], l: 3, t: v => `Quando i malanni volano, il nemico da cui partono prende ${v} danni.`, serve: 'folata', h: { volati(b, v, i) { if (!b.fine) b.colpisci(i, v, D); } } },
  vent_6: { sp: 'vento', n: 'Capelli al vento', s: 'I capelli ti vanno tutti da una parte.', v: [3, 4, 6], l: 1, t: v => `La Folata sbilancia: chi ce l'ha ti fa ${v} danni in meno a colpo.`, serve: 'folata', h: { dannoNemico: (b, v, n, e) => e.st.folata > 0 ? n - v : n } },
  // ---- a due mani ----
  duo_pozza: { duo: ['pioggia', 'lampo'], n: 'Pozza elettrica', t: () => 'Il primo fulmine di ogni turno su un nemico Bagnato fa partire un fulmine da 8 danni su tutti gli altri Bagnati.', serve: 'fulmine', h: { dopoFulmine(b, v, i) { if (b.f.pozza || !(b.foes[i]?.st.bagnato > 0)) return; b.f.pozza = 1; for (const j of b.vivi()) if (j !== i && zuppo(b, j)) b.fulmine(8, j); } } },
  duo_burrasca: { duo: ['pioggia', 'vento'], n: 'Burrasca', t: () => 'Quando i malanni volano, tutti i nemici prendono anche Bagnato 2.', serve: 'folata', h: { volati(b) { b.statoTutti('bagnato', 2); } } },
  duo_paglia: { duo: ['brace', 'vento'], n: 'Fuoco di paglia', t: () => 'La Brucia che fai volare scatta subito su chi la riceve.', serve: 'folata', h: { volati(b, v, i, a, l) { if (l.some(x => x[0] === 'brucia')) for (const j of a) if (!b.fine && b.foes[j].st.brucia > 0) b.brucia(j); } } },
  duo_grandine: { duo: ['brina', 'pioggia'], n: 'Grandine', t: () => 'Quando un nemico Bagnato si Congela, tutti gli altri prendono 10 danni e Bagnato 2.', serve: 'gelo', h: { congela(b, v, i) { if (!(b.foes[i].st.bagnato > 0)) return; for (const j of b.vivi()) if (j !== i) { b.colpisci(j, 10, D); b.stato(j, 'bagnato', 2); } } } },
};
export const FONTI_M = { bagnato: ['piog_colpo', 'piog_tecnica', 'piog_2', 'piog_6'], folata: ['vent_colpo', 'vent_tecnica', 'vent_mano', 'vent_incanto'] };

// le mutazioni: due strade a testa, come le altre
export const FORME_M = {
  pioggia: { n: 'Nubifragio', fam: 'Pioggia', g: 'bagnato', col: '#7cc4e8', d: 'Allerta arancione, da quando sei arrivato.', conta: ['molla', 'feltro', 'secchio', 'annaffiatoio'],
    t: P => `A ogni turno tutti i nemici prendono Bagnato 2 e ${Math.round(cresce(P, K().nubifragio))} danni. Cresce a ogni piano.`, h: { inizioTurno(b) { b.statoTutti('bagnato', 2); b.tutti(Math.round(cresce(b.P, K().nubifragio)), D); } } },
  vento: { n: 'Tramontana', fam: 'Vento', g: 'folata', col: '#bfe6d4', d: 'Chi lascia la porta aperta, poi ti conosce.', conta: ['aquilone', 'mantice', 'anemometro', 'scacciapensieri'],
    t: P => `Ogni due turni il nemico con più vita prende Brucia, Muffa o Gelo, a giro. La prima mossa di ogni turno dà Folata al nemico scelto, e ogni malanno che vola fa ${Math.round(cresce(P, K().tramontana))} danni a chi lo riceve.`,
    h: { inizioTurno(b) { const i = grosso(b); if (i >= 0 && b.turno % 2) b.stato(i, ...[['brucia', 2 + b.P.piano], ['muffa', 1 + zona(b.P)], ['gelo', 2]][((b.turno - 1) / 2) % 3]); }, dopoAzione(b, v, a, i) { if (b.f.azioni === 1) b.stato(b.ok(i), 'folata', 1); }, volati(b, v, i, a, l) { for (const j of a) if (!b.fine) b.colpisci(j, Math.round(cresce(b.P, K().tramontana)) * Math.min(3, l.length), D); } } },
};
export const RAMI_M = {
  grondaia: { ramo: 'pioggia', fam: 'Pioggia', chiave: 'impermeabile', n: 'Grondaia', g: 'guardia', col: '#9ab6c8', d: 'Raccogli tutto. Anche quello che non volevi.',
    t: P => `Chi ti attacca prende Bagnato 2. A fine turno, per ogni nemico Bagnato, prendi ${Math.round(cresce(P, K().grondaia))} Guardia e recuperi 1 punto vita. Cresce a ogni piano.`,
    h: { inizioScontro(b) { b.statoTutti('bagnato', 1); }, ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'bagnato', 2); }, fineTurno(b) { const n = b.vivi().filter(i => zuppo(b, i)).length; if (n) { b.dai(Math.round(cresce(b.P, K().grondaia)) * n); b.cura(n); } } } },
  mongolfiera: { ramo: 'vento', fam: 'Vento', chiave: 'zavorra', n: 'Mongolfiera', g: 'fiato', col: '#ffb37a', d: 'Sali. La zavorra sono gli altri.',
    t: () => `La prima Mancina di ogni turno dà Folata e Crepa 1. Quando fai volare almeno ${K().mongolfiera} malanni diversi, al turno dopo hai 1 Fiato in più.`,
    h: { mano(b, v, i) { if (b.f.n_mano > 1 || b.inEco) return; i = b.ok(i); b.stato(i, 'crepa', 1); b.stato(i, 'folata', 1); }, volati(b, v, i, a, l) { if (l.length >= K().mongolfiera && !b.f.sale) { b.f.sale = 1; b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } } },
};
export const PRIME_M = { pioggia: 'secchio', vento: 'anemometro' };
export const CIMELI_M = {
  secchio: { r: 1, n: 'Secchio bucato', t: 'I nemici cominciano ogni scontro con Bagnato 3.', h: { inizioScontro(b) { b.statoTutti('bagnato', 3); } } },
  impermeabile: { r: 1, n: 'Impermeabile giallo', t: () => `A ogni turno il primo attacco che ricevi ti fa ${K().impermeabile} danni in meno.`, h: { inizioTurno(b) { b.g.asciutto = 1; }, incassa(b, v, n) { if (!b.g.asciutto || n <= 0) return n; b.g.asciutto = 0; return Math.max(0, n - K().impermeabile); } } },
  annaffiatoio: { r: 1, n: 'Annaffiatoio', t: 'La prima Tecnica di ogni turno dà Bagnato 3 al nemico scelto.', h: { tecnica(b, v, i) { if (b.f.annaffiato || b.inEco) return; b.f.annaffiato = 1; b.stato(b.ok(i), 'bagnato', 3); } } },
  anemometro: { r: 1, n: 'Anemometro', t: 'I malanni che fai volare arrivano più forti di 1.', h: { soffioPiu: (b, v, n) => n + 1 } },
  zavorra: { r: 1, n: 'Sacchetto di zavorra', t: () => `Quando fai volare un malanno prendi altre ${K().zavorra} Guardia.`, h: { volati(b) { b.dai(K().zavorra); } } },
  scacciapensieri: { r: 2, n: 'Scacciapensieri', t: 'La prima Mancina di ogni turno dà Folata al nemico scelto.', h: { mano(b, v, i) { if (b.f.scaccia || b.inEco) return; b.f.scaccia = 1; b.stato(b.ok(i), 'folata', 1); } } },
};
export const GLOSSARIO_M = {
  malora: ['Malora', 'Prende più danni da tutto, per 2 turni.'],
  vuoto: ['Vuoto', 'Non si difende più: prende l\'80% di danni in più, e la sua Guardia quasi non conta. Dura 2 turni.'],
  bagnato: ['Bagnato', 'I fulmini gli fanno la metà di danni in più, e ogni volta che prende Gelo ne prende 1 in più. Cala di 1 a turno.'],
  folata: ['Folata', 'I malanni di quel nemico volano anche su tutti gli altri, a metà: a lui restano, e chi ne ha già di più resta com\'è. Se è da solo, crescono i suoi. Per ogni malanno che vola prendi Guardia. Da ogni nemico si può fare una volta a turno.'],
};
// quello che dicono a chi scende: due righe a testa
export const VOCI_M = {
  garzone: { pioggia: 'Il secchio ce l\'hai già. Bravo ragazzo.', vento: 'Scopa pure. Io poi rimetto tutto dov\'era.' },
  diva: { pioggia: 'Piangere in scena è facile. Con me è gratis.', vento: 'I capelli al vento li faccio io. Tu guarda lontano.' },
  dottore: { pioggia: 'Quello che hai montato lì, arrugginisce. Te lo dico.', vento: 'Un po\' d\'aria sulla ferita. L\'ha detto anche mia nonna.' },
  zolfo: { pioggia: 'Attento a cosa ci versi dentro. Ah, no: ci verso io.', vento: 'Apri la finestra, prima di mescolare. Anzi, la apro io.' },
  ctrlz: { pioggia: 'Quel computer è asciutto? Peccato.', vento: 'Copia, incolla. Io è una vita che lo faccio coi semi.' },
  tempera: { pioggia: 'Acquerello, cara. Fidati.', vento: 'Era un ritratto. Adesso è un paesaggio.' },
  cartomante: { pioggia: 'Le mie previsioni sono sempre giuste. Impara.', vento: 'Pesca una carta. Oh, sono volate.' },
  astrologo: { pioggia: 'Stasera coperto. Scusa.', vento: 'Ti ho spostato le nuvole. Non ringraziare.' },
  sarta: { pioggia: 'Quella stoffa si restringe. Vedrai.', vento: 'Gonne larghe, giornata mia.' },
  lampionaio: { pioggia: 'Quanti ne spengo io, in una notte sola.', vento: 'Una fiammella. Che tenerezza.' },
};
// quanto piacciono a chi scende (gli altri spiriti stanno nella scheda di ognuno)
export const PESI_M = { diva: { pioggia: 1, vento: 1.3 }, dottore: { pioggia: 1.1, vento: 0.8 }, zolfo: { pioggia: 1.7, vento: 1.9 }, ctrlz: { pioggia: 1.3, vento: 1.4 }, tempera: { pioggia: 1.4, vento: 1.2 }, cartomante: { pioggia: 0.9, vento: 1.6 }, astrologo: { pioggia: 1.9, vento: 1.4 }, sarta: { pioggia: 0.8, vento: 1 }, lampionaio: { pioggia: 0.7, vento: 0.7 } };
// questa mossa porta il vento? Serve alle carte, per far vedere prima che cosa vola
const COL = ['vent_colpo', 'vent_tecnica', 'vent_mano', 'vent_incanto'], QUALE = { vent_colpo: 'colpo', vent_tecnica: 'tecnica', vent_mano: 'mano', vent_incanto: 'incanto' };
export const portaVento = (P, a) => P.forme?.includes('vento') || P.doni.some(d => COL.includes(d.id) && (!a || QUALE[d.id] === a)) || (!a || a === 'mano') && (P.cimeli.includes('scacciapensieri') || !!P.forme?.includes('mongolfiera'));
