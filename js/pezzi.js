// I pezzi che il Dottor Innesto si monta addosso: uno per ogni nemico. Funzionano finché sono accesi.
import { NEMICI } from './nemici.js';
import { PEZZI_C } from './campanile.js';
import { PEZZI_I } from './inferno.js';
import { PEZZI_P } from './paradiso.js';
import { PEZZI_R } from './riapertura.js';
import { PEZZI_K } from './coppia_testi.js';
import { PEZZI_S } from './sarta_testi.js';
import { PEZZI_L } from './lampionaio_testi.js';
import { PEZZI_Q } from './custode_testi.js';
const D = { f: 'dono' }, z = P => Math.floor(((P?.piano || 1) - 1) / 3);
export const PEZZI = {
  serie: { n: 'Braccio di serie', d: 'Quello con cui è nato. Più o meno.', t: 'I tuoi Colpi fanno +1 danno a ogni pugno.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + 1 : n } },
  // le Cantine
  ratto: { n: 'Denti di ratto', t: 'Il primo Colpo di ogni scontro ti cura di 4.', h: { colpo(b) { if (b.f.att === 'colpo' && !b.g.denti) { b.g.denti = 1; b.cura(4); } } } },
  nottola: { n: 'Ali di nottola', t: 'In ogni scontro schivi il primo attacco.', h: { inizioScontro(b) { b.st.schiva = (b.st.schiva || 0) + 1; } } },
  botte: { n: 'Doghe di botte', t: 'Cominci ogni turno con 2 Guardia.', h: { inizioTurno(b) { b.dai(2); } } },
  lumacone: { n: 'Bava di lumacone', t: 'A ogni turno il primo nemico che ti attacca prende Debole 1.', h: { ferito(b, v, r, g, i) { if (i >= 0 && !b.f.bava) { b.f.bava = 1; b.stato(i, 'debole', 1); } } } },
  candelotto: { n: 'Stoppino acceso', t: 'Ogni Colpo dà Brucia 2.', h: { colpo(b, v, i) { b.stato(b.ok(i), 'brucia', 2); } } },
  avventore: { n: 'Fegato d\'avventore', t: 'Dopo ogni scontro ti curi di 4.', dopo: 4 },
  garzone: { n: 'Bicipite del garzone', t: 'I tuoi Colpi fanno +1 danno a ogni pugno, +3 se l\'arma non è a pistoni.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + (b.P.arma.id === 'pistoni' ? 1 : b.pc(3)) : n } },
  ragna: { n: 'Ghiandola di ragna', t: 'Ogni Colpo dà Muffa 1.', h: { colpo(b, v, i) { b.stato(b.ok(i), 'muffa', 1); } } },
  madre: { n: 'Madre in barattolo', t: 'Il primo Colpo di ogni turno dà Crepa 2.', h: { colpo(b, v, i) { if (b.f.att === 'colpo' && !b.f.madre) { b.f.madre = 1; b.stato(b.ok(i), 'crepa', 2); } } } },
  spumante: { n: 'Tappo di spumante', t: 'Ogni 3 Colpi parte un tappo: 8 danni a un nemico a caso.', h: { colpo(b) { b.g.tappi = (b.g.tappi || 0) + 1; if (b.g.tappi % 3 === 0) { const i = b.aCaso(); if (i >= 0) b.colpisci(i, 8, D); } } } },
  cacio: { n: 'Corda di caciocavallo', t: 'I tuoi Colpi fanno 2 danni anche a un altro nemico.', h: { colpo(b, v, i) { if (b.nVivi() < 2) return; const j = b.aCaso(i); if (j >= 0 && j !== i) b.colpisci(j, 2, D); } } },
  trappola: { n: 'Molla da trappola', t: 'A ogni turno il primo nemico che ti attacca prende 6 danni.', h: { ferito(b, v, r, g, i) { if (i >= 0 && !b.f.molla && b.foes[i].hp > 0) { b.f.molla = 1; b.colpisci(i, 6, D); } } } },
  ufficiale: { n: 'Timbro dell\'Ufficiale', t: 'La Mancina fa anche 5 danni al nemico scelto.', h: { mano(b, v, i) { if (b.ok(i) >= 0) b.colpisci(b.ok(i), 5, D); } } },
  sommelier: { n: 'Il naso del Sommelier', t: 'Se in un turno usi tre mosse diverse, prendi 1 Fiato.', h: { dopoAzione(b) { if (!b.f.naso && ['colpo', 'tecnica', 'mano', 'incanto'].filter(a => b.f['n_' + a]).length >= 3) { b.f.naso = 1; b.respira(1); } } } },
  torchio: { n: 'La vite del Torchio', t: 'A ogni turno i tuoi Colpi fanno 1 danno in più, fino a 4. Si ricomincia a ogni scontro.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + Math.min(4, b.turno - 1) : n } },
  // le Grotte
  fungo: { n: 'Cappello di fungo', t: 'A ogni turno ti curi di 1. Le altre cure valgono 2 in più.', h: { inizioTurno(b) { if (b.turno > 1) b.cura(1); }, cura: (b, v, n) => n > 1 ? n + 2 : n } },
  talpa: { n: 'Unghioni di talpone', t: 'I tuoi Colpi fanno +1 danno, e +5 ai nemici con la Guardia.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + (b.foes[i]?.guardia > 0 ? 5 : 1) : n } },
  geode: { n: 'Guscio di geode', t: 'Cominci ogni turno con 4 Guardia.', h: { inizioTurno(b) { b.dai(4); } } },
  larva: { n: 'Lume di larva', t: 'Ogni nemico che muore scoppia: 10 danni agli altri.', h: { ucciso(b) { b.tutti(10, D); } } },
  stalattite: { n: 'Punta di stalattite', t: 'Il primo Colpo di ogni scontro fa danni doppi.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' && !b.g.punta ? n * 2 : n, colpo(b) { b.g.punta = 1; } } },
  spettro: { n: 'Un\'eco di spettro', t: 'A ogni turno il terzo Colpo si ripete.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 3) b.ripeti('colpo', i, 1); } } },
  cappellaccio: { n: 'Gambo del Cappellaccio', t: 'A ogni turno un nemico a caso prende Muffa 3.', h: { inizioTurno(b) { const i = b.aCaso(); if (i >= 0) b.stato(i, 'muffa', 3); } } },
  capomastro: { n: 'Miccia del capomastro', t: 'Ogni 3 turni scoppia una dinamite: 20 danni a tutti i nemici.', h: { inizioTurno(b) { if (b.turno % 3 === 0) b.tutti(20, D); } } },
  cecita: { n: 'Il fiuto di Sua Cecità', t: 'I nemici cominciano ogni scontro con Crepa 2.', h: { inizioScontro(b) { b.statoTutti('crepa', 2); } } },
  ghiro: { n: 'Cuscino del ghiro', t: 'Se in un turno non usi Colpi, a fine turno ti curi di 7.', h: { fineTurno(b) { if (!b.f.n_colpo) b.cura(7); } } },
  carrello: { n: 'Una ruota di carrello', t: 'Ogni Colpo fa 1 danno in più di quello prima, fino a 6. Si ricomincia a ogni turno.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + Math.min(6, b.f.ruota || 0) : n, colpo(b) { b.f.ruota = (b.f.ruota || 0) + 1; } } },
  grisu: { n: 'Una bolla di grisù', t: 'Quando un nemico muore con Brucia addosso esplode: 16 danni agli altri.', h: { ucciso(b, v, i, e) { if (e.st.brucia > 0) b.tutti(16, D); } } },
  pepita: { n: 'Una scheggia di Pepita', t: 'I tuoi attacchi fanno 1 danno in più ogni 40 monete che hai, fino a 5.', h: { danno: (b, v, n) => n + Math.min(5, Math.floor(b.P.oro / 40)) } },
  proteo: { n: 'Branchie di Proteo', t: 'A ogni turno ti curi di 3, se non hai malanni.', h: { inizioTurno(b) { if (b.turno > 1 && !['debole', 'crepa', 'brucia', 'muffa', 'buio'].some(k => b.st[k] > 0)) b.cura(3); } } },
  cristallo: { n: 'Una faccia del Cristallo', t: 'Se in un turno usi Colpo, Tecnica e Mancina, a fine turno partono 24 danni a tutti.', h: { fineTurno(b) { if (['colpo', 'tecnica', 'mano'].every(a => b.f['n_' + a])) b.tutti(24, D); } } },
  colonia: { n: 'Mille ali della Colonia', t: 'Dal quarto colpo che dai in un turno, ognuno fa +4 danni.', h: { danno: (b, v, n) => (b.f.ali || 0) >= 3 ? n + 4 : n, colpito(b) { b.f.ali = (b.f.ali || 0) + 1; } } },
  // la Fornace
  piatto: { n: 'Bordo di piatto buono', t: 'Quando un nemico muore, le schegge fanno 6 danni agli altri.', h: { ucciso(b) { b.tutti(6, D); } } },
  creta: { n: 'Pelle di creta', t: 'In ogni scontro il primo colpo che ti ferisce fa metà danno.', h: { subisco: (b, v, n) => b.g.creta ? n : n * 0.5, ferito(b, v, r) { if (r > 0) b.g.creta = 1; } } },
  pumo: { n: 'Petali di pumo', t: 'Cominci ogni scontro con 10 Guardia.', h: { inizioScontro(b) { b.dai(10); } } },
  smalto: { n: 'Mano di smalto', t: 'Ogni 3 turni schivi il primo attacco.', h: { inizioTurno(b) { if (b.turno % 3 === 0) b.st.schiva = (b.st.schiva || 0) + 1; } } },
  tornio: { n: 'Perno del tornio', t: 'Dal terzo turno in poi ogni Colpo fa anche 4 danni.', h: { colpo(b, v, i) { if (b.turno >= 3 && b.ok(i) >= 0) b.colpisci(b.ok(i), 4, D); } } },
  salamandra: { n: 'Ghiandola di salamandra', t: 'Brucia non ti fa più niente: ti cura di 2.', h: { malanno: (b, v, n, k) => k === 'brucia' ? -2 : n } },
  capasone: { n: 'Rimbombo del Capasone', t: 'A ogni turno la prima Tecnica si ripete al 30%.', h: { dopoAzione(b, v, a, i) { if (a === 'tecnica' && !b.f.rimbombo) { b.f.rimbombo = 1; b.ripeti('tecnica', i, 0.3); } } } },
  fuochista: { n: 'Caldaia portatile', t: 'A ogni turno un nemico a caso prende Brucia 4.', h: { inizioTurno(b) { const i = b.aCaso(); if (i >= 0) b.stato(i, 'brucia', 4); } } },
  servizio: { n: 'Tazzina del Servizio Buono', t: 'Dopo ogni scontro ti curi di 7.', dopo: 7 },
  pumone: { n: 'La punta d\'oro del Pumo', t: 'I tuoi attacchi hanno il 12% di fare danni doppi.', h: { critico: (b, v, n) => n + 0.12 } },
  forno: { n: 'Sportello del Forno Tre', t: 'Ogni 4 turni si apre: 22 danni a tutti i nemici.', h: { inizioTurno(b) { if (b.turno % 4 === 0) b.tutti(22, D); } } },
  galletto: { n: 'Cresta di galletto', t: 'Ogni 3 turni ti passano tutti i malanni.', h: { inizioTurno(b) { if (b.turno % 3) return; let n = 0; for (const k of ['debole', 'crepa', 'brucia', 'muffa', 'buio', 'appiccico']) if (b.st[k] > 0) { b.st[k] = 0; n++; } if (n) b.dici('Chicchirichì. Malanni passati.'); } } },
  pignata: { n: 'Coperchio di pignata', t: 'Ogni turno senza Tecnica fa pressione: la prossima fa +5 danni, fino a +15.', h: { fineTurno(b) { b.g.press = b.f.n_tecnica ? 0 : Math.min(3, (b.g.press || 0) + 1); }, danno: (b, v, n, i, o) => o.f === 'tecnica' ? n + 5 * (b.g.press || 0) : n } },
  // la Festa
  palloncino: { n: 'Un polmone di palloncino', t: 'A fine turno prendi 4 Guardia per ogni Fiato che ti è avanzato.', h: { fineTurno(b) { if (b.fiato > 0) b.dai(4 * b.fiato); } } },
  zucchero: { n: 'Stecco di zucchero filato', t: 'Le cure che ti avanzano diventano Guardia.', h: { curaPersa(b, v, n) { b.dai(n); } } },
  pesce: { n: 'Sacchetto del pesce', t: 'A ogni turno ti resta metà della Guardia.', h: { tieni: (b, v, n) => n + 0.5 } },
  orso: { n: 'Imbottitura d\'orso', t: 'A ogni turno il primo attacco che ricevi fa il 40% di danni in meno.', h: { subisco: (b, v, n) => b.f.imbottito ? n : n * 0.6, ferito(b) { b.f.imbottito = 1; } } },
  grancassa: { n: 'Pelle di grancassa', t: 'Ogni 4 Colpi un rimbombo fa 10 danni a tutti i nemici.', h: { colpo(b) { b.g.tamburo = (b.g.tamburo || 0) + 1; if (b.g.tamburo % 4 === 0) b.tutti(10, D); } } },
  cavallo: { n: 'Zoccolo di legno', t: 'Nel primo turno di ogni scontro i tuoi attacchi fanno +6 danni.', h: { danno: (b, v, n) => b.turno === 1 ? n + b.pc(6) : n } },
  girandola: { n: 'Un razzo di girandola', t: 'A fine turno partono 3 scintille: 4 danni l\'una, a nemici a caso.', h: { fineTurno(b) { for (let k = 0; k < 3; k++) { const i = b.aCaso(); if (i >= 0) b.colpisci(i, 4, D); } } } },
  rosone: { n: 'Lampadina di rosone', t: 'La prima Mancina di ogni scontro si ripete.', h: { dopoAzione(b, v, a, i) { if (a === 'mano' && !b.g.lampadina) { b.g.lampadina = 1; b.ripeti('mano', i, 1); } } } },
  autoscontro: { n: 'Paraurti', t: 'Se la Guardia ferma del tutto un attacco, chi te l\'ha dato prende 8 danni.', h: { ferito(b, v, r, g, i) { if (r === 0 && g > 0 && i >= 0 && b.foes[i].hp > 0) b.colpisci(i, 8, D); } } },
  pugnometro: { n: 'Guantone del Pugnometro', t: 'Il primo Colpo di ogni turno fa il 40% di danni in più.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' && !b.f.guantone ? n * 1.4 : n, colpo(b) { b.f.guantone = 1; } } },
  riffa: { n: 'Biglietto vincente', t: 'Trovi il 25% di monete in più, e dopo ogni scontro ti curi di 4.', dopo: 4, h: { oro: (P, v, n) => n * 1.25 } },
  maestro: { n: 'La bacchetta del Maestro', t: 'A ogni turno la prima mossa che usi si ripete al 25%. Gli Incanti no.', h: { dopoAzione(b, v, a, i) { if (a !== 'incanto' && !b.f.bacchetta) { b.f.bacchetta = 1; b.ripeti(a, i, 0.25); } } } },
  giostra: { n: 'Ingranaggio della Giostra', t: 'Ogni 3 turni hai 2 Fiato in più.', h: { fiato: (b, v, n) => b.turno % 3 === 0 ? n + 2 : n } },
  fuochi: { n: 'Un tubo dei Fuochi', t: 'Una volta a scontro, quando scendi sotto metà vita: 45 danni a tutti i nemici.', h: { ferito(b) { if (!b.g.tubo && b.P.hp > 0 && b.P.hp * 2 < b.P.hpMax) { b.g.tubo = 1; b.dici('Parte da solo.'); b.tutti(45, D); } } } },
  // le Fosse
  armatura: { n: 'Piastra d\'armatura', t: 'Ogni attacco ti fa 3 danni in meno.', h: { subisco: (b, v, n) => Math.max(0, n - 3) } },
  monaco: { n: 'Mani del monaco', t: 'A ogni turno ti curi di 2.', h: { inizioTurno(b) { if (b.turno > 1) b.cura(2); } } },
  mascherone: { n: 'Gola del mascherone', t: 'Ogni Colpo dà Brucia 4.', h: { colpo(b, v, i) { b.stato(b.ok(i), 'brucia', 4); } } },
  ossario: { n: 'Costole di ricambio', t: 'Una volta sola: se muori ti rialzi con il 20% della vita, e il pezzo si rompe.', h: { morte(b) { if (b.P.hp > 0) return; const P = b.P; P.innesti = P.innesti.filter(x => x !== 'ossario'); P.hp = Math.ceil(P.hpMax * 0.2); b.evento({ t: 'rialzati', hp: P.hp }); b.evento({ t: 'innesti' }); } } },
  ombra: { n: 'Un pezzo di buio', t: 'Hai il 12% di schivare ogni attacco.', h: { schivata: (b, v, n) => n + 0.12 } },
  occhi: { n: 'Occhi in più', t: 'I tuoi attacchi hanno il 12% di fare danni doppi.', h: { critico: (b, v, n) => n + 0.12 } },
  lumicino: { n: 'Fiammella di lumicino', t: 'Una volta a scontro, un colpo che ti ucciderebbe ti lascia con 1 punto vita.', h: { morte(b) { if (b.P.hp > 0 || b.g.fiammella) return; b.g.fiammella = 1; b.P.hp = 1; b.evento({ t: 'rialzati', hp: 1, s: 'Ancora acceso' }); } } },
  bara: { n: 'Coperchio di bara', t: 'La Mancina ti dà anche 5 Guardia.', h: { mano(b) { b.dai(5); } } },
  verme: { n: 'Mezzo verme', t: 'Ogni volta che perdi più di 12 punti vita in un colpo solo, ne riprendi 5.', h: { ferito(b, v, r) { if (r > 12 && b.P.hp > 0) b.cura(5); } } },
  lapide: { n: 'Un angolo di lapide', t: 'Dal quarto turno di ogni scontro fai 4 danni in più con tutto.', h: { danno: (b, v, n) => b.turno >= 4 ? n + 4 : n } },
  becchino: { n: 'Il metro del Becchino', t: 'I nemici con meno vita di te, contata in punti, prendono il 25% di danni in più.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp < b.P.hp ? n * 1.25 : n } },
  giudice: { n: 'Il martelletto del Giudice', t: 'Se in un turno usi al massimo due mosse, a fine turno fai 30 danni al nemico scelto.', h: { fineTurno(b) { const i = b.ok(b.tg); if (i >= 0 && (b.f.azioni || 0) <= 2) b.colpisci(i, 30, D); } } },
  pozzo: { n: 'Il secchio del Pozzo', t: 'Dopo ogni scontro 6 monete in più, e ti curi di 5.', dopo: 5, h: { vinto(b) { b.P.oro += 6; b.evento({ t: 'oro', n: 6 }); } } },
  boia: { n: 'Braccio del boia', t: 'Ai nemici sotto metà vita fai il 30% di danni in più.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp * 2 < b.foes[i].max ? n * 1.3 : n } },
  cera: { n: 'Mani di cera', t: 'La Tecnica costa 1 Fiato in meno.', h: { costo: (b, v, n, a) => a === 'tecnica' ? n - 1 : n } },
  impresario: { n: 'I fili dell\'Impresario', t: 'A ogni turno un nemico a caso prende Debole 1 e Crepa 1.', h: { inizioTurno(b) { const i = b.aCaso(); if (i >= 0) { b.stato(i, 'debole', 1); b.stato(i, 'crepa', 1); } } } },
  cosa: { n: 'Un goccio della Cosa', t: 'A ogni turno un nemico a caso prende Brucia 4, oppure Gelo 1, oppure un fulmine da 8 danni.', h: { inizioTurno(b) { const i = b.aCaso(); if (i < 0) return; const k = Math.floor(b.caso() * 3); if (k === 0) b.stato(i, 'brucia', 4); else if (k === 1) b.stato(i, 'gelo', 1); else b.fulmine(8, i); } } },
  bug: { n: 'Antenna del Bug', t: 'A ogni turno succede una di queste cose a caso: 2 Guardia, 6 danni a un nemico, oppure 1 Fiato in più.', h: { inizioTurno(b) { const k = Math.floor(b.caso() * 3); if (k === 0) b.dai(2); else if (k === 1) { const i = b.aCaso(); if (i >= 0) b.colpisci(i, 6, D); } else b.respira(1); } } },
  critico: { n: 'Il monocolo del Critico', t: 'I nemici sotto metà vita prendono 3 danni in più da ogni tuo attacco.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp * 2 < b.foes[i].max ? n + 3 : n } },
  prima: { n: 'Un braccio del garzone di prima', t: 'Nel primo turno di ogni scontro hai +1 Fiato.', h: { fiato: (b, v, n) => b.turno === 1 ? n + 1 : n } },
};
Object.assign(PEZZI, PEZZI_K, PEZZI_S);
Object.assign(PEZZI, PEZZI_L);
Object.assign(PEZZI, PEZZI_Q);
for (const k in PEZZI) PEZZI[k].id = k;
export const posti = P => 2 + z(P) + (P.cimeli.includes('gancio') ? 1 : 0) + (P.ruolo === 'meccanico' ? 1 : 0); // quanti se ne possono montare
export const accesi = b => [...(b.P.innesti || []), ...(b.P.presta || [])].filter(id => !(b.g.spenti || []).includes(id));
export const peso = P => z(P) === 2 ? 2 : 1; // quanto costa a ogni turno un innesto acceso, dal terzo in poi: i primi due il corpo li regge
export const rigetto = b => b.g.calma || b.P.forme?.includes('ferro') ? 0 : Math.max(0, accesi(b).length - 2 - (b.ha('bulloni') ? 1 : 0)) * peso(b.P); // vita persa a ogni turno
export function spegni(b) { // si spegne l'ultimo montato
  const v = accesi(b); if (!v.length) return null; const id = v[v.length - 1]; b.g.spenti = [...(b.g.spenti || []), id]; if (b.ha('cuoremolla')) b.g.riaccende = { ...(b.g.riaccende || {}), [id]: b.turno + 2 }; b.evento({ t: 'innesti', via: id }); return id;
}
export function riaccendi(b, id) { const n = (b.g.spenti || []).length; b.g.spenti = id ? b.g.spenti.filter(x => x !== id) : []; if (n !== b.g.spenti.length) { b.evento({ t: 'innesti', su: id || 1 }); b.chiama('riacceso', n - b.g.spenti.length); } return n - b.g.spenti.length; }
// Cosa resta sul tavolo dopo uno scontro: i pezzi che non hai già addosso e che non hai già rifiutato (se hai un posto libero te li ripropone).
export function sulTavolo(P, ids) {
  const visti = P.rifiutati ||= [], liberi = P.innesti.length < posti(P); return [...new Set(ids)].filter(id => PEZZI[id] && NEMICI[id] && !P.innesti.includes(id) && (liberi || !visti.includes(id))).slice(0, 3);
}
export function monta(P, id, via) {
  P.innesti = P.innesti.filter(x => x !== via); if (P.innesti.length >= posti(P)) P.innesti = P.innesti.slice(1); P.innesti = [...P.innesti, id]; P.montati = (P.montati || 0) + 1; P.fatti?.push(['braccio', 1, 0]); if (P.cimeli.includes('tessera')) { P.hpMax += 2; P.hp = Math.min(P.hpMax, P.hp + 8); }
}
Object.assign(PEZZI, PEZZI_C, PEZZI_I); // il Campanile e l'Inferno
Object.assign(PEZZI, PEZZI_P); // il Paradiso
Object.assign(PEZZI, PEZZI_R); // la Riapertura
