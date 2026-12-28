// I cimeli: oggetti trovati in giro, sempre attivi. r è la rarità, da 0 (comune) a 3 (leggendario). "preso" scatta una volta sola quando lo raccogli.
import { cambiaMaschera } from './personaggi.js';
import { scrivi } from './codice.js';
import { CIMELI_K } from './coppia.js';
import { CIMELI_S } from './sarta.js';
import { CIMELI_L } from './lampionaio.js';
import { CIMELI_Q } from './custode.js';
const D = { f: 'dono' };
export const CIMELI = {
  tappo: { r: 2, n: 'Tappo fortunato', t: 'Ogni premio ha una scelta in più.' },
  cinghia: { r: 1, n: 'Cinghia del facchino', t: 'Nel primo turno di ogni scontro hai +1 Fiato.', h: { fiato: (b, v, n) => b.turno === 1 ? n + 1 : n } },
  ferro: { n: 'Ferro di cavallo', t: 'Cominci ogni scontro con 8 Guardia.', h: { inizioScontro(b) { b.dai(8); } } },
  talpa: { n: 'Zampa di talpa', t: 'Vedi subito tutta la mappa, stanze segrete comprese.' },
  dente: { n: "Dente d'oro", t: 'Trovi il 30% di monete in più.', h: { oro: (P, v, n) => n * 1.3 } },
  cuore: { n: 'Cuore in salamoia', t: '+12 vita massima.', preso(P) { P.hpMax += 12; P.hp += 12; } },
  fegato: { n: 'Fegato di ferro', t: 'Dopo ogni scontro ti curi di 4.', dopo: 4 },
  spilla: { n: 'Spilla arrugginita', t: 'Chi ti attacca prende 3 danni.', h: { spine: (b, v, n) => n + 3 } },
  guanto: { r: 2, n: 'Guanto bucato', t: 'A ogni turno il terzo Colpo è gratis.', h: { costo: (b, v, n, a) => a === 'colpo' && (b.f.colpi || 0) % 3 === 2 ? 0 : n } },
  molla: { r: 1, n: "Molla d'orologio", t: 'Ogni 3 turni hai +1 Fiato.', h: { fiato: (b, v, n) => b.turno % 3 === 0 ? n + 1 : n } },
  vetro: { r: 1, n: 'Coccio di vetro', t: 'I tuoi attacchi hanno il 10% di fare danni doppi.', h: { critico: (b, v, n) => n + 0.1 } },
  vuota: { n: 'Bottiglia vuota', t: 'Il primo malanno di ogni scontro non ti fa niente.', h: { resisto(b, v, n) { if (!b.g.vuota) { b.g.vuota = 1; return 1; } return n; } } },
  lente: { r: 1, n: 'Lente del contabile', t: 'Fai +6 danni ai nemici ancora a vita piena.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp >= b.foes[i].max ? n + b.pc(6) : n } },
  osso: { r: 2, n: 'Osso parlante', t: 'Una volta sola, se muori ti rialzi con il 40% della vita.', preso(P) { P.vite++; } },
  nera: { r: 1, n: 'Candela nera', t: 'Quando resta un solo nemico fai +3 danni.', h: { danno: (b, v, n) => b.nVivi() === 1 ? n + b.pc(3) : n } },
  farina: { n: 'Sacco di farina', t: 'Nel primo turno di ogni scontro i nemici fanno il 30% di danni in meno.', h: { inizioScontro(b) { b.statoTutti('debole', 1); } } },
  ragno: { r: 1, n: 'Zampa di ragno', t: 'A ogni turno il primo Colpo dà Crepa 1.', h: { colpo(b, v, i) { if (b.f.colpi <= 1 && !b.inEco) b.stato(b.ok(i), 'crepa', 1); } } },
  sonaglio: { n: 'Sonaglio', t: 'Cominci ogni scontro con un topo: a fine turno morde un nemico a caso.', h: { inizioScontro(b) { b.topi(1); } } },
  polvere: { r: 1, n: 'Polvere da sparo', t: 'Ogni nemico che muore esplode: 6 danni agli altri.', h: { ucciso(b) { b.tutti(6, D); } } },
  guscio: { n: 'Guscio di lumaca', t: 'Ogni Fiato che non usi ti dà 3 Guardia.', h: { fineTurno(b) { if (b.fiato > 0) b.dai(3 * b.fiato); } } },
  moneta: { r: 1, n: 'Moneta del morto', t: 'Fai +1 danno ogni 30 monete che hai, fino a +5.', h: { danno: (b, v, n) => { const k = Math.min(5, Math.floor(b.P.oro / 30)); return k ? n + b.pc(k) : n; } } },
  sughero: { r: 2, n: 'Cuore di sughero', t: 'Nessun colpo può farti più di 16 danni.', h: { subisco: (b, v, n) => Math.min(n, 16) } },
  catena: { r: 1, n: 'Catena rugginosa', t: 'Una volta a turno, uccidere un nemico ti ridà 1 Fiato.', h: { ucciso(b) { if (!b.f.catena && !b.fine) { b.f.catena = 1; b.respira(1); } } } },
  brodo: { r: 1, n: 'Dado da brodo', t: 'Ogni cura vale il 35% in più.', h: { cura: (b, v, n) => n * 1.35 } },
  feltro: { r: 1, n: 'Pantofole di feltro', t: 'Prendi sempre i nemici di sorpresa: +1 Fiato nel primo turno.' },
  filo: { r: 1, n: 'Anello di fil di ferro', t: 'La Brucia, la Muffa e il Gelo che dai aumentano di 1.', h: { dai_brucia: (b, v, n) => n + 1, dai_muffa: (b, v, n) => n + 1, dai_gelo: (b, v, n) => n + 1 } },
  uovo: { n: 'Uovo sodo', t: 'Ogni volta che prendi Guardia ne prendi 1 in più.', h: { guardia: (b, v, n) => n + 1 } },
  fascia: { r: 2, n: 'Manico fasciato', t: 'La Mancina è gratis.', h: { costo: (b, v, n, a) => a === 'mano' ? 0 : n } },
  lumino: { r: 1, n: 'Lumino', t: 'L\'Incanto si ricarica un turno prima.', h: { ricarica: (b, v, n) => n - 1 } },
  bilancia: { n: 'Bilancia truccata', t: 'Dal contrabbandiere paghi il 30% in meno.' },
  bottone: { r: 1, n: 'Bottone spaiato', t: 'Ogni 8 mosse tutti i nemici prendono 14 danni.', h: { dopoAzione(b) { if (b.g.azioni % 8 === 0) b.tutti(14, D); } } },
  coda: { r: 1, n: 'Coda di lucertola', t: 'Hai il 12% di schivare ogni attacco.', h: { schivata: (b, v, n) => n + 0.12 } },
  impagliato: { r: 1, n: 'Topo impagliato', t: 'I topi fanno +2 danni. Cominci ogni scontro con un topo.', h: { dannoTopo: (b, v, n) => n + 2, inizioScontro(b) { b.topi(1); } } },
  chiavi: { r: 1, n: 'Mazzo di chiavi', t: 'Nei forzieri scegli tra due cimeli.' },
  lievito: { n: 'Lievito madre', t: 'Dopo ogni scontro, +1 vita massima.', cresce: 1 },
  pipa: { n: 'Pipa spenta', t: 'Se nel loro turno i nemici non ti tolgono vita, tu cominci con 5 Guardia.', h: { ferito(b, v, r) { if (r > 0) b.g.pipa = 1; }, inizioTurno(b) { if (b.turno > 1 && !b.g.pipa) b.dai(5); b.g.pipa = 0; } } },
  grappolo: { r: 1, n: 'Grappolo di piombo', t: 'La Tecnica fa +5 danni.', h: { danno: (b, v, n, i, o) => o.f === 'tecnica' ? n + b.pc(5) : n } },
  cubetto: { r: 1, n: 'Cubetto eterno', t: 'Il primo nemico che ti attacca a ogni turno prende Gelo 2.', h: { ferito(b, v, r, g, i) { if (i >= 0 && !b.f.cubetto) { b.f.cubetto = 1; b.stato(i, 'gelo', 2); } } } },
  sciarpa: { r: 0, n: 'Sciarpa della nonna', t: 'Quando un nemico si Congela ti curi di 4.', h: { congela(b) { b.cura(4); } } },
  forchetta: { r: 1, n: 'Forchetta nella presa', t: 'Quando finisci il Fiato, un fulmine da 7 danni cade su un nemico a caso. Una volta a turno.', h: { dopoAzione(b) { if (b.fiato <= 0 && !b.f.forchetta) { b.f.forchetta = 1; b.fulmine(7); } } } },
  pila: { r: 0, n: 'Pila mezza scarica', t: 'Ogni scontro comincia con un fulmine da 8 danni su ogni nemico.', h: { inizioTurno(b) { if (b.turno === 1) for (const i of b.vivi()) b.fulmine(8, i); } } },
  conchiglia: { r: 1, n: 'Conchiglia', t: 'Il primo Colpo di ogni scontro si ripete.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.g.colpi === 1) b.ripeti('colpo', i, 1); } } },
  diapason: { r: 0, n: 'Diapason', t: 'Ogni mossa che si ripete ti dà 4 Guardia.', h: { dopoEco(b) { b.dai(4); } } },
  formaggio: { r: 0, n: 'Formaggio dimenticato', t: 'I nemici cominciano ogni scontro con Muffa 2.', h: { inizioScontro(b) { b.statoTutti('muffa', 2); } } },
  // --- cimeli dei boss: forti, con un prezzo ---
  corona: { r: 3, n: 'Corona di latta', boss: 1, t: '+1 Fiato a ogni turno. In cambio i nemici fanno il 20% di danni in più.', h: { fiato: (b, v, n) => n + 1, dannoNemico: (b, v, n) => n * 1.2 } },
  stomaco: { r: 3, n: 'Stomaco senza fondo', boss: 1, t: '+1 Fiato a ogni turno. In cambio perdi 3 punti vita dopo ogni scontro.', dopo: -3, h: { fiato: (b, v, n) => n + 1 } },
  contratto: { r: 3, n: 'Contratto con la Feccia', boss: 1, t: 'Fai il 40% di danni in più. In cambio perdi un quarto della vita massima.', preso(P) { P.hpMax = Math.ceil(P.hpMax * 0.75); P.hp = Math.min(P.hp, P.hpMax); }, h: { danno: (b, v, n) => n * 1.4 } },
  pendolo: { r: 3, n: 'Pendolo storto', boss: 1, t: 'I nemici cominciano con Debole 1 e Crepa 2. In cambio i premi hanno una scelta in meno.', h: { inizioScontro(b) { b.statoTutti('debole', 1); b.statoTutti('crepa', 2); } } },
  mantice: { r: 3, n: 'Mantice', boss: 1, t: '+1 Fiato a ogni turno. In cambio le fontane non ti curano più.', h: { fiato: (b, v, n) => n + 1 } },
  // --- i costumi della Primadonna: se ne indossa uno alla volta ---
  vedova: { r: 2, n: 'Abito da vedova', di: 'diva', costume: 1, t: 'Il primo Colpo di ogni turno ti cura di 3.', h: { colpo(b) { if (b.f.att === 'colpo' && !b.f.vedova) { b.f.vedova = 1; b.cura(3); } } } },
  arlecchino: { r: 2, n: 'Abito di Arlecchino', di: 'diva', costume: 1, t: 'Dopo ogni Colpo cambi maschera da sola. Ogni cambio di maschera fa 3 danni a tutti i nemici.', h: { colpo(b) { if (b.f.att === 'colpo' || b.inEco) cambiaMaschera(b); }, maschera(b) { b.tutti(b.a(3), D); } } },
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
  grembiule: { r: 2, n: 'Grembiule ignifugo', di: 'zolfo', t: 'Quando ti scoppia in mano non ti fai niente, e i nemici prendono il doppio.' },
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
Object.assign(CIMELI, CIMELI_K, CIMELI_S, CIMELI_L, CIMELI_Q); // chi e' arrivato dopo: Cartomante, Astrologo, Sarta, Lampionaio, Custode
for (const k in CIMELI) CIMELI[k].id = k;
