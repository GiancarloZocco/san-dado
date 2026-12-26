// I cimeli: oggetti trovati in giro, sempre attivi. r è la rarità, da 0 (comune) a 3 (leggendario). "preso" scatta una volta sola quando lo raccogli.
import { cambiaMaschera } from './personaggi.js';
import { ARMI } from './armi.js';
import { scrivi } from './codice.js';
const D = { f: 'dono' };
import { VIE } from './vie.js';
import { CIMELI_K } from './coppia.js';
import { CIMELI_S } from './sarta.js';
import { CIMELI_B } from './bivio.js';
import { CIMELI_L } from './lampionaio.js';
import { CIMELI_Q } from './custode.js';
import { valeC, uno } from './insieme.js';
export const CIMELI = {
  ...VIE, // i tre modi di giocare
  // ---------- dietro la porta rossa: si pagano in vita massima (c: quanta parte) ----------
  pt_corna: { di: 'patto', patto: 'd', r: 3, c: 0.15, n: 'Corna a noleggio', t: 'Sotto metà della vita fai il 45% di danni in più.', h: { danno: (b, v, n) => b.P.hp < b.P.hpMax / 2 ? n * 1.45 : n } },
  pt_contratto: { di: 'patto', patto: 'd', r: 3, c: 0.18, n: 'Contratto in tre copie', t: 'Ogni 3 nemici che uccidi fai 1 danno in più, per tutta la discesa. Fino a +8.', preso(P) { P.anime = 0; }, h: { ucciso(b) { b.P.anime = (b.P.anime || 0) + 1; }, danno: (b, v, n) => { const k = Math.min(8, Math.floor((b.P.anime || 0) / 3)); return k ? n + b.pc(k) : n; } } },
  pt_coda: { di: 'patto', patto: 'd', r: 3, c: 0.15, n: 'Coda prensile', t: 'A ogni turno la prima Tecnica costa 1 Fiato in meno.', h: { costo: (b, v, n, a) => a === 'tecnica' && !b.f.n_tecnica ? Math.max(0, n - 1) : n } },
  pt_zoccoli: { di: 'patto', patto: 'd', r: 3, c: 0.24, n: 'Zoccoli su misura', t: 'Hai 1 Fiato in più a ogni turno.', h: { fiato: (b, v, n) => n + 1 } },
  pt_forcone: { di: 'patto', patto: 'd', r: 3, c: 0.18, n: 'Forcone di servizio', t: 'I tuoi Colpi feriscono anche tutti gli altri nemici, per metà dei danni.', h: { colpito(b, v, i, d, o) { if (o.f !== 'colpo' || d <= 0 || b.g.forcone) return; b.g.forcone = 1; for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(d / 2), D); b.g.forcone = 0; } } },
  pt_anima: { di: 'patto', patto: 'd', r: 3, c: 0.18, n: 'Anima di riserva', t: 'Se muori ti rialzi con il 30% della vita. Vale due volte.', preso(P) { P.vite += 2; } },
  pt_calice: { di: 'patto', patto: 'd', r: 3, c: 0.13, n: 'Calice che non si svuota', t: 'Ogni nemico che muore ti cura: 4 punti vita, e di più a ogni piano.', h: { ucciso(b) { b.cura(3 + b.P.piano); } } },
  pt_carbone: { di: 'patto', patto: 'd', r: 3, c: 0.13, n: 'Carbone meritato', t: 'A inizio scontro tutti i nemici prendono Crepa 2 e un bel po\' di Brucia, che cresce a ogni piano.', h: { inizioScontro(b) { b.statoTutti('brucia', 4 + 2 * b.P.piano); b.statoTutti('crepa', 2); } } },
  // ---------- dietro la porta bianca: gratis, ma con un fioretto. "tolto" è quello che succede se se la riprendono ----------
  gr_aureola: { di: 'patto', patto: 'a', r: 3, n: 'Aureola di fil di ferro', t: 'Il primo colpo che ti ferisce, in ogni scontro, non ti fa niente.', h: { incassa: (b, v, n) => { if (n <= 0 || b.g.aureola) return n; b.g.aureola = 1; return 0; } } },
  gr_piuma: { di: 'patto', patto: 'a', r: 3, n: 'Piuma di scorta', t: 'Nel primo turno di ogni scontro hai 2 Fiato in più.', h: { fiato: (b, v, n) => b.turno === 1 ? n + 2 : n } },
  gr_nuvola: { di: 'patto', patto: 'a', r: 3, n: 'Nuvoletta personale', t: 'Cominci ogni turno con un po\' di Guardia: 4, e di più a ogni piano.', h: { inizioTurno(b) { b.dai(3 + b.P.piano); } } },
  gr_arpa: { di: 'patto', patto: 'a', r: 3, n: 'Arpa con una corda rotta', t: 'Dopo ogni scontro recuperi un decimo della vita.', dopoP: 0.1 },
  gr_brocca: { di: 'patto', patto: 'a', r: 3, n: 'Brocca della casa', t: 'La fiaschetta tiene 2 sorsi in più, e ogni sorso bevuto in uno scontro dà anche Guardia 12.', preso(P) { P.fiasca.max += 2; P.fiasca.n += 2; }, tolto(P) { P.fiasca.max -= 2; P.fiasca.n = Math.min(P.fiasca.n, P.fiasca.max); } },
  gr_campanella: { di: 'patto', patto: 'a', r: 3, n: 'Campanella di fine turno', t: 'Nei primi due turni di ogni scontro i nemici fanno il 30% di danni in meno.', h: { inizioScontro(b) { b.statoTutti('debole', 2); } } },
  gr_lettera: { di: 'patto', patto: 'a', r: 3, n: 'Lettera di raccomandazione', t: 'Ogni livello che sali ti dà 3 di vita massima in più e ti cura di un quinto.' },
  gr_bilancia: { di: 'patto', patto: 'a', r: 3, n: 'Bilancia truccata bene', t: 'Metà dei danni che pari con la Guardia torna a chi ti ha colpito.', h: { ferito(b, v, r, g, i) { if (g > 1 && i >= 0 && b.foes[i]?.hp > 0) b.colpisci(i, Math.floor(g / 2), { f: 'spine', sicuro: true }); } } },
  tappo: { r: 2, n: 'Tappo fortunato', t: 'Ogni premio e ogni livello hanno una scelta in più.' },
  cinghia: { r: 1, n: 'Cinghia del facchino', t: 'Nel primo turno di ogni scontro hai +1 Fiato.', h: { fiato: (b, v, n) => b.turno === 1 ? n + 1 : n } },
  ferro: { n: 'Ferro di cavallo', t: 'Cominci ogni scontro con 8 Guardia.', h: { inizioScontro(b) { b.dai(8); } } },
  talpa: { n: 'Mappa delle fogne', t: 'Vedi subito tutta la mappa, stanze segrete comprese.' },
  dente: { n: "Canino d'oro", v: 30, max: 60, t: v => `Trovi il ${v}% di monete in più.`, h: { oro: (P, v, n) => n * (1 + v / 100) } },
  cuore: { n: 'Cuore sotto vetro', t: '+12 vita massima.', preso(P) { P.hpMax += 12; P.hp += 12; } },
  fegato: { n: 'Fegato di ferro', t: 'Dopo ogni scontro ti curi di 4.', dopo: 4 },
  spilla: { n: 'Spilla arrugginita', t: 'Chi ti attacca prende 3 danni.', h: { spine: (b, v, n) => n + 3 } },
  guanto: { r: 2, n: 'Guanto bucato', t: 'A ogni turno il terzo Colpo è gratis.', h: { costo: (b, v, n, a) => a === 'colpo' && (b.f.colpi || 0) % 3 === 2 ? 0 : n } },
  molla: { r: 1, n: 'Barometro', t: 'Ogni 3 turni hai +1 Fiato.', h: { fiato: (b, v, n) => b.turno % 3 === 0 ? n + 1 : n } },
  vetro: { r: 1, n: 'Coccio di vetro', t: 'I tuoi attacchi hanno il 10% di fare danni doppi.', h: { critico: (b, v, n) => n + 0.1 } },
  vuota: { n: 'Siero di latte', t: 'Il primo malanno di ogni scontro non ti fa niente.', h: { resisto(b, v, n) { if (!b.g.vuota) { b.g.vuota = 1; return 1; } return n; } } },
  lente: { r: 1, n: 'Lente del contabile', t: 'Fai +6 danni ai nemici ancora a vita piena.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp >= b.foes[i].max ? n + b.pc(6) : n } },
  osso: { r: 2, n: 'Osso parlante', t: 'Una volta sola, se muori ti rialzi con il 40% della vita.', preso(P) { P.vite++; } },
  nera: { r: 1, n: 'Candela nera', v: 4, t: v => `Quando resta un solo nemico fai +${v} danni.`, h: { danno: (b, v, n) => b.nVivi() === 1 ? n + b.pc(v) : n } },
  farina: { n: 'Palla con la neve', t: 'Nel primo turno di ogni scontro i nemici fanno il 30% di danni in meno.', h: { inizioScontro(b) { b.statoTutti('debole', 1); } } },
  ragno: { r: 1, n: 'Zampa di ragno', t: 'A ogni turno il primo Colpo dà Crepa 1.', h: { colpo(b, v, i) { if (b.f.colpi <= 1 && !b.inEco) b.stato(b.ok(i), 'crepa', 1); } } },
  sonaglio: { n: 'Ruota da topo', t: 'Cominci ogni scontro con un topo: a fine turno morde un nemico a caso.', h: { inizioScontro(b) { b.topi(1); } } },
  polvere: { r: 1, n: 'Polvere da sparo', v: 7, t: v => `Ogni nemico che muore esplode: ${v} danni agli altri.`, h: { ucciso(b, v) { b.tutti(v, D); } } },
  guscio: { n: 'Guscio di lumaca', t: 'Ogni Fiato che non usi ti dà 3 Guardia.', h: { fineTurno(b) { if (b.fiato > 0) b.dai(3 * b.fiato); } } },
  moneta: { r: 1, n: 'Moneta del morto', t: 'Fai +1 danno ogni 30 monete che hai, fino a +5.', h: { danno: (b, v, n) => { const k = Math.min(5, Math.floor(b.P.oro / 30)); return k ? n + b.pc(k) : n; } } },
  sughero: { r: 2, n: 'Cuore di sughero', v: 2, max: 3, t: v => `In ogni scontro ${v === 1 ? 'il primo colpo che ti ferisce ti toglie' : `i primi ${v} colpi che ti feriscono ti tolgono`} al massimo un decimo della vita.`, h: { incassa(b, v, n) { const m = Math.ceil(b.P.hpMax / 10); if (n <= m || (b.g.sughero || 0) >= v) return n; b.g.sughero = (b.g.sughero || 0) + 1; return m; } } },
  catena: { r: 1, n: 'Catena rugginosa', t: 'Una volta a turno, uccidere un nemico ti ridà 1 Fiato.', h: { ucciso(b) { if (!b.f.catena && !b.fine) { b.f.catena = 1; b.respira(1); } } } },
  brodo: { r: 1, n: 'Crosta di parmigiano', v: 35, max: 60, t: v => `Ogni cura vale il ${v}% in più.`, h: { cura: (b, v, n) => n * (1 + v / 100) } },
  feltro: { r: 1, n: 'Galosce di gomma', t: 'Prendi sempre i nemici di sorpresa: +1 Fiato nel primo turno.' },
  filo: { r: 1, n: 'Filo scoperto', t: 'La Brucia, la Muffa e il Gelo che dai aumentano di 1.', h: { dai_brucia: (b, v, n) => n + 1, dai_muffa: (b, v, n) => n + 1, dai_gelo: (b, v, n) => n + 1 } },
  uovo: { n: 'Cera da formaggio', v: 1, t: v => `Ogni volta che prendi Guardia ne prendi ${v} in più.`, h: { guardia: (b, v, n) => n + v } },
  fascia: { r: 2, n: 'Manico fasciato', t: 'La Mancina è gratis.', h: { costo: (b, v, n, a) => a === 'mano' ? 0 : n } },
  lumino: { r: 1, n: 'Lumino', t: 'L\'Incanto si ricarica un turno prima.', h: { ricarica: (b, v, n) => n - 1 } },
  bilancia: { n: 'Bilancia truccata', t: 'Dal contrabbandiere paghi il 30% in meno.' },
  bottone: { r: 1, n: 'Bottone spaiato', v: 14, t: v => `Ogni 8 mosse tutti i nemici prendono ${v} danni.`, h: { dopoAzione(b, v) { if (b.g.azioni % 8 === 0) b.tutti(v, D); } } },
  coda: { r: 1, n: 'Coda di topo', v: 12, max: 20, t: v => `Hai il ${v}% di schivare ogni attacco.`, h: { schivata: (b, v, n) => n + v / 100 } },
  impagliato: { r: 1, n: 'Topo impagliato', v: 2, t: v => `I topi fanno +${v} danni. Cominci ogni scontro con un topo.`, h: { dannoTopo: (b, v, n) => n + v, inizioScontro(b) { b.topi(1); } } },
  chiavi: { r: 1, n: 'Mazzo di chiavi', t: 'Nei forzieri scegli tra tre cose, non tra due.' },
  lievito: { n: 'Lievito madre', t: 'Dopo ogni scontro, +1 vita massima.', cresce: 1 },
  pipa: { n: 'Pipa spenta', v: 6, t: v => `Se nel loro turno i nemici non ti tolgono vita, tu cominci con ${v} Guardia.`, h: { ferito(b, v, r) { if (r > 0) b.g.pipa = 1; }, inizioTurno(b, v) { if (b.turno > 1 && !b.g.pipa) b.dai(v); b.g.pipa = 0; } } },
  grappolo: { r: 1, n: 'Grappolo di piombo', v: 5, t: v => `La Tecnica fa +${v} danni.`, h: { danno: (b, v, n, i, o) => o.f === 'tecnica' ? n + b.pc(v) : n } },
  cubetto: { r: 1, n: 'Cubetto eterno', v: 2, max: 3, t: v => `Il primo nemico che ti attacca a ogni turno prende Gelo ${v}.`, h: { ferito(b, v, r, g, i) { if (i >= 0 && !b.f.cubetto) { b.f.cubetto = 1; b.stato(i, 'gelo', v); } } } },
  sciarpa: { r: 0, n: 'Sciarpa della nonna', v: 4, t: v => `Quando un nemico si Congela ti curi di ${v}.`, h: { congela(b, v) { b.cura(v); } } },
  forchetta: { r: 1, n: 'Forchetta nella presa', v: 8, t: v => `Quando finisci il Fiato, un fulmine da ${v} danni cade su un nemico a caso. Una volta a turno.`, h: { dopoAzione(b, v) { if (b.fiato <= 0 && !b.f.forchetta) { b.f.forchetta = 1; b.fulmine(v); } } } },
  pila: { r: 0, n: 'Pila mezza scarica', v: 9, t: v => `Ogni scontro comincia con un fulmine da ${v} danni su ogni nemico.`, h: { inizioTurno(b, v) { if (b.turno === 1) for (const i of b.vivi()) b.fulmine(v, i); } } },
  conchiglia: { r: 1, n: 'Conchiglia', v: 90, max: 150, t: v => `Il primo Colpo di ogni scontro si ripete, al ${v}% della forza.`, h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.g.colpi === 1) b.ripeti('colpo', i, v / 100); } } },
  diapason: { r: 0, n: 'Diapason', v: 4, t: v => `Ogni mossa che si ripete ti dà ${v} Guardia.`, h: { dopoEco(b, v) { b.dai(v); } } },
  formaggio: { r: 0, n: 'Formaggio dimenticato', v: 2, t: v => `I nemici cominciano ogni scontro con Muffa ${v}.`, h: { inizioScontro(b, v) { b.statoTutti('muffa', v); } } },
  // --- uno per ogni trasformazione: pezzi di quello che si diventa ---
  ciocco: { r: 0, n: 'Ciocco di quercia', v: 3, t: v => `Quando un nemico muore mentre Brucia ti curi di ${v}.`, h: { ucciso(b, v, i, e) { if (e.st.brucia > 0) b.cura(v); } } },
  caglio: { r: 1, n: 'Caglio in bottiglia', v: 4, t: v => `Ogni 3 turni tutti i nemici prendono Muffa ${v}.`, h: { inizioTurno(b, v) { if (b.turno % 3 === 0) b.statoTutti('muffa', v); } } },
  cilindro: { r: 1, n: 'Cilindro da pupazzo', v: 4, t: v => `I tuoi Colpi fanno +${v} danni ai nemici che hanno Gelo.`, h: { danno: (b, v, n, i, o) => o.f === 'colpo' && (b.foes[i]?.st.gelo > 0 || b.foes[i]?.st.congelato) ? n + b.pc(v) : n } },
  rubinetto: { r: 0, n: 'Rubinetto di botte', v: 2, t: v => `Se finisci il turno con almeno 8 Guardia, ti curi di ${v}.`, h: { fineTurno(b, v) { if (b.guardia >= 8) b.cura(v); } } },
  specchietto: { r: 1, n: 'Specchietto vuoto', v: 5, t: v => `Quando ti curi, il Colpo dopo fa +${v} danni. Dentro non ti ci vedi più.`, h: { cura(b, v, n) { if (n > 0) b.g.vuoto = 1; return n; }, danno: (b, v, n, i, o) => o.f === 'colpo' && b.g.vuoto ? n + b.pc(v) : n, dopoAzione(b, v, a) { if (a === 'colpo') b.g.vuoto = 0; } } },
  aquilone: { r: 1, n: 'Aquilone con la chiave', v: 8, t: v => `Il primo fulmine di ogni turno ne chiama un altro da ${v} danni.`, h: { dopoFulmine(b, v) { if (!b.f.aquilone && !b.fine) { b.f.aquilone = 1; b.fulmine(v); } } } },
  grammofono: { r: 1, n: 'Grammofono', v: 25, max: 45, t: v => `Le mosse che si ripetono sono più forti del ${v}%.`, h: { forzaEco: (b, v, n) => n * (1 + v / 100) } },
  trappolina: { r: 1, n: 'Trappola vuota', t: 'Ogni nemico ucciso ti porta un topo: a fine turno morde un nemico a caso.', h: { ucciso(b) { if (!b.fine) b.topi(1); } } },
  // --- cimeli dei boss: forti, con un prezzo ---
  corona: { r: 3, n: 'Corona di latta', boss: 1, t: '+1 Fiato a ogni turno. In cambio i nemici fanno il 20% di danni in più.', h: { fiato: (b, v, n) => n + 1, dannoNemico: (b, v, n) => n * 1.2 } },
  stomaco: { r: 3, n: 'Stomaco senza fondo', boss: 1, t: '+1 Fiato a ogni turno. In cambio perdi 3 punti vita dopo ogni scontro.', dopo: -3, h: { fiato: (b, v, n) => n + 1 } },
  contratto: { r: 3, n: 'Contratto con la Feccia', boss: 1, t: 'Fai il 40% di danni in più. In cambio perdi un quarto della vita massima.', preso(P) { P.hpMax = Math.ceil(P.hpMax * 0.75); P.hp = Math.min(P.hp, P.hpMax); }, h: { danno: (b, v, n) => n * 1.4 } },
  pendolo: { r: 3, n: 'Pendolo storto', boss: 1, t: 'I nemici cominciano con Debole 1 e Crepa 2. In cambio premi e livelli hanno una scelta in meno.', h: { inizioScontro(b) { b.statoTutti('debole', 1); b.statoTutti('crepa', 2); } } },
  mantice: { r: 3, n: 'Mantice', boss: 1, t: '+1 Fiato a ogni turno. In cambio le fontane non ti curano più.', h: { fiato: (b, v, n) => n + 1 } },
  // --- i costumi della Primadonna: se ne indossa uno alla volta ---
  vedova: { r: 2, n: 'Abito da vedova', di: 'diva', costume: 1, t: 'Il primo Colpo di ogni turno ti cura di 3.', h: { colpo(b) { if (b.f.att === 'colpo' && !b.f.vedova) { b.f.vedova = 1; b.cura(3); } } } },
  arlecchino: { r: 2, n: 'Abito di Arlecchino', di: 'diva', costume: 1, t: 'Dopo ogni Colpo cambi maschera da sola. Ogni cambio di maschera fa 3 danni a tutti i nemici.', h: { colpo(b) { if ((b.f.att === 'colpo' || b.inEco) && !ARMI[b.P.arma.id].gira) cambiaMaschera(b); }, maschera(b) { b.tutti(b.a(3), D); } } },
  gatta: { r: 2, n: 'Costume da gatta', di: 'diva', costume: 1, t: 'Nana si sente in famiglia: a ogni turno fa due cose invece di una.' },
  velo: { r: 2, n: 'Velo da sposa fantasma', di: 'diva', costume: 1, t: 'In ogni scontro schivi il primo attacco. Quando schivi, il Colpo dopo vale doppio.', h: { inizioScontro(b) { b.st.schiva = (b.st.schiva || 0) + 1; }, schivato(b) { b.g.doppio = 1; } } },
  regina: { r: 2, n: 'Corona di scena', di: 'diva', costume: 1, t: 'Entri da regina: in ogni scontro il primo Colpo vale doppio, e i nemici cominciano con Debole 2.', h: { inizioScontro(b) { b.g.doppio = 1; b.statoTutti('debole', 2); } } },
  // --- i brevetti del Dottor Innesto ---
  bulloni: { r: 2, n: 'Bulloni autobloccanti', di: 'dottore', t: 'Un innesto in più non conta per il Rigetto.' },
  valvola: { r: 2, n: 'Valvola di sfogo', di: 'dottore', t: 'Quando il Rigetto ti fa male, sfiata: 6 danni a tutti i nemici.', h: { rigettato(b) { b.tutti(b.a(6), D); } } },
  gancio: { r: 2, n: 'Gancio in più', di: 'dottore', t: 'Hai un posto in più per gli innesti.' },
  cuoremolla: { r: 2, n: 'Cuore a molla', di: 'dottore', t: 'Gli innesti spenti si riaccendono da soli dopo 2 turni.' },
  tessera: { r: 2, n: 'Tessera fedeltà dell\'ospedale', di: 'dottore', t: 'Ogni volta che ti monti un pezzo: +2 vita massima e ti curi di 8.' },
  // --- gli appunti di Mastro Zolfo ---
  grembiule: { r: 2, n: 'Grembiule ignifugo', di: 'zolfo', t: 'Quando ti scoppia in mano non ti fai niente, e la prossima ricetta che lanci fa il 60% in più.' },
  bilancino: { r: 2, n: 'Bilancino di precisione', di: 'zolfo', t: 'Cominci ogni scontro con un reagente già nel becher.' },
  tavolap: { r: 2, n: 'Tavola periodica', di: 'zolfo', t: 'Ogni ricetta da tre reagenti ti ridà 1 Fiato.', h: { lanciata(b, v, k, n) { if (n >= 3 && !b.fine) b.respira(1); } } },
  diploma: { r: 2, n: 'Diploma incorniciato', di: 'zolfo', t: 'La prima volta che lanci ogni ricetta in uno scontro, prendi 5 Guardia.', h: { lanciata(b, v, k) { const l = b.g.fatte || []; if (!l.includes(k)) { b.g.fatte = [...l, k]; b.dai(5); } } } },
  catalizzatore: { r: 2, n: 'Catalizzatore', di: 'zolfo', t: 'A ogni turno il primo Colpo è gratis.', h: { costo: (b, v, n, a) => a === 'colpo' && !b.f.colpi ? 0 : n } },
  // --- le patch di Ctrl+Z ---
  ram: { r: 2, n: 'Banco di RAM', di: 'ctrlz', t: 'Il programma tiene 2 righe in più.' },
  forum: { r: 2, n: 'Risposta presa da un forum', di: 'ctrlz', t: 'Cominci ogni scontro con 2 righe in più già scritte.' },
  test: { r: 2, n: 'Test superati', di: 'ctrlz', t: 'Quando una riga ha un Bug, poi parte anche la riga giusta.' },
  sedia: { r: 2, n: 'Sedia ergonomica', di: 'ctrlz', t: 'Se finisci il turno con del Fiato avanzato, la prossima riga si scrive da sola e prendi 4 Guardia.', h: { fineTurno(b) { if (b.fiato > 0 && b.g.poi) { b.dai(4); scrivi(b); } } } },
  commento: { r: 2, n: '«Non toccare, funziona»', di: 'ctrlz', t: 'La prima riga del programma vale il doppio, e non cade mai.' },
  // --- i colori di Madama Tempera ---
  vernice: { r: 2, n: 'Vernice lucida', di: 'tempera', t: 'Un Capolavoro resta con te anche quando scendi di piano.' },
  modella: { r: 2, n: 'Modella in posa', di: 'tempera', t: 'Cominci ogni scontro con 2 pennellate già sulla tela.' },
  oltremare: { r: 2, n: 'Blu oltremare', di: 'tempera', t: 'Finché hai una creatura, a ogni turno prendi 4 Guardia.', h: { inizioTurno(b) { if (b.g.crea) b.dai(4); } } },
  carminio: { r: 2, n: 'Rosso carminio', di: 'tempera', t: 'Le creature fanno il 40% di danni in più.' },
  doratura: { r: 2, n: 'Cornice dorata', di: 'tempera', t: 'Le creature hanno il 50% di vita in più. Se a fine scontro la creatura è viva, trovi 8 monete.', h: { vinto(b) { if (b.g.crea) { b.P.oro += 8; b.evento({ t: 'oro', n: 8 }); } } } },
};
Object.assign(CIMELI, CIMELI_K, CIMELI_S, CIMELI_B);
Object.assign(CIMELI, CIMELI_L);
Object.assign(CIMELI, CIMELI_Q);
for (const k in CIMELI) CIMELI[k].id = k;
export const spiega = (id, P) => { const C = CIMELI[id]; return C.v ? uno(C.t(valeC(C, P))) : typeof C.t === 'function' ? C.t(P) : C.t; }; // certe cose crescono con il piano
