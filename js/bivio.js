// Il bivio delle mutazioni: ogni famiglia ha due strade, e a decidere è un oggetto chiave. Con quattro cose di Fuoco e il Ciocco sei un Tizzone; con il Mattone, un Forno a legna.
// Se arrivi al numero giusto senza nessuna delle due chiavi, scegli tu quale prendere. Non importa niente: cimeli.js e forme.js vengono a prendere qui la loro parte.
import { REGOLE } from './regole.js';
import { RAMI_M, PRIME_M, CIMELI_M } from './meteo.js';

const K = () => REGOLE.bivio, pi = P => P?.piano || 1, zona = P => Math.floor((pi(P) - 1) / 3), D = { f: 'dono' }, cresce = (P, [a, b]) => a + b * pi(P);
export const PRIME = { brace: 'ciocco', muffa: 'caglio', brina: 'cilindro', bottaio: 'rubinetto', sete: 'dente', lampo: 'aquilone', eco: 'grammofono', topo: 'coda', ...PRIME_M }; // le chiavi della prima strada: cose che c'erano già

// ramo: di che famiglia è la strada. chiave: l'oggetto che ci porta
export const FORME_B = {
  forno: { ramo: 'brace', chiave: 'mattone', n: 'Forno a legna', g: 'guardia', col: '#f07a4a', d: 'Pronto in novanta secondi. La pizza, non tu.',
    t: P => `Cominci ogni turno con ${cresce(P, K().forno)} Guardia. Chi ti attacca prende Brucia 2, più la Guardia che ti ha tolto, fino a ${cresce(P, K().fornoMax)}. Cresce a ogni piano.`,
    h: { inizioTurno(b) { b.dai(cresce(b.P, K().forno)); }, ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'brucia', Math.min(cresce(b.P, K().fornoMax), 2 + g)); } } },
  penicillina: { ramo: 'muffa', chiave: 'canovaccio', n: 'Penicillina', g: 'cuore', col: '#8fd0b0', d: 'La muffa che guarisce. Scoperta per disordine.',
    t: P => `A ogni turno il nemico che ha più vita prende Muffa ${K().penicillina[0] + zona(P)}. A fine turno ti curi di 1 ogni ${K().penicillina[1]} Muffa che hanno addosso i nemici, fino a ${K().penicillina[2] + zona(P)}.`,
    h: { inizioTurno(b) { const i = b.vivi().sort((x, y) => b.foes[y].hp - b.foes[x].hp)[0]; if (i != null) b.stato(i, 'muffa', K().penicillina[0] + zona(b.P)); }, fineTurno(b) { const n = b.vivi().reduce((s, i) => s + (b.foes[i].st.muffa || 0), 0), c = Math.min(K().penicillina[2] + zona(b.P), Math.floor(n / K().penicillina[1])); if (c > 0) b.cura(c); } } },
  granita: { ramo: 'brina', chiave: 'punteruolo', n: 'Granita', g: 'gelo', col: '#e6f29a', d: 'Al limone. Con la violenza.',
    t: () => `Il primo Colpo di ogni turno dà Gelo ${K().granita[0]}. Chi ha Gelo prende il ${K().granita[1]}% di danni in più dai tuoi attacchi, e chi è Congelato il doppio.`,
    h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1 && b.foes[i]?.hp > 0) b.stato(i, 'gelo', K().granita[0]); }, danno: (b, v, n, i) => b.foes[i]?.st.gelo > 0 && !b.foes[i].st.congelato ? n * (1 + K().granita[1] / 100) : n, suCongelato: (b, v, n) => n * 2 } },
  barile: { ramo: 'bottaio', chiave: 'cuneo', n: 'Barile in discesa', g: 'att', col: '#e0a05a', d: 'Fermarsi non era nei patti.',
    t: () => `A fine turno rotoli addosso a tutti: il ${K().barile[0]}% della tua Guardia diventa danni per ogni nemico. La Guardia ti resta. E ogni Mancina ti dà ${K().barile[1]} Guardia in più.`,
    h: { fineTurno(b) { const n = Math.floor(b.guardia * K().barile[0] / 100); if (n > 0) { b.evento({ t: 'rotola', n }); b.tutti(n, D); } }, mano(b) { b.dai(K().barile[1]); } } },
  sanguisuga: { ramo: 'sete', chiave: 'sacca', n: 'Sanguisuga', g: 'sangue', col: '#e2586a', d: 'Un mestiere antico. Pagato a cottimo.',
    t: P => `A ogni turno recuperi ${K().sanguisuga[0] + zona(P)} punti vita. Tutta la vita che recuperi in uno scontro, un nemico a caso ne perde ${K().sanguisuga[1] === 2 ? 'il doppio' : K().sanguisuga[1] + ' volte tanto'}. Vale anche se sei già al massimo.`,
    h: { inizioTurno(b) { b.cura(K().sanguisuga[0] + zona(b.P)); }, curato(b, v, n) { if (b.fine || !(n > 0)) return; const i = b.aCaso(); if (i >= 0) { b.evento({ t: 'succhia', i }); b.colpisci(i, n * K().sanguisuga[1], D); } } } },
  presa: { ramo: 'lampo', chiave: 'salvavita', n: 'Presa di corrente', g: 'lampo', col: '#fff08a', d: 'Non infilare le dita. Loro le infilano.',
    t: P => `Chi ti attacca prende un fulmine da ${cresce(P, K().presa)} danni, una volta a turno per ognuno. Cresce a ogni piano.`,
    h: { ferito(b, v, r, g, i) { const e = b.foes[i]; if (i < 0 || !(e?.hp > 0) || b.f.presaDi?.includes(e.uid)) return; b.f.presaDi = [...(b.f.presaDi || []), e.uid]; b.fulmine(cresce(b.P, K().presa), i); } } },
  ritornello: { ramo: 'eco', chiave: 'metronomo', n: 'Ritornello', g: 'nota', col: '#c9a4ff', d: 'Ti è entrato in testa. Chiedi scusa agli altri.',
    t: () => `La prima Mancina e il primo Incanto di ogni turno si ripetono, al ${K().ritornello}% della forza.`, h: { dopoAzione(b, v, a, i) { if ((a === 'mano' || a === 'incanto') && b.f['n_' + a] === 1) b.ripeti(a, i, K().ritornello / 100); } } },
  biblioteca: { ramo: 'topo', chiave: 'segnalibro', n: 'Topo di biblioteca', g: 'conta', col: '#d6c08a', d: 'Hai mangiato il capitolo sulle probabilità.',
    t: () => `Il ${['', 'primo', 'secondo', 'terzo', 'quarto', 'quinto'][K().biblioteca[0]]} attacco di ogni turno fa sempre danni doppi. E ogni danno doppio ti dà ${K().biblioteca[1]} Guardia.`,
    h: { critico: (b, v, n, i, o) => !b.inEco && (b.f.mossaAtt || 0) === K().biblioteca[0] - 1 && b.f.att && ['colpo', 'tecnica', 'mano'].includes(o?.f) ? 1 : n, dopoCrit(b) { b.dai(K().biblioteca[1]); }, dopoAzione(b, v, a) { if (a !== 'incanto') b.f.mossaAtt = (b.f.mossaAtt || 0) + 1; } } },
};
Object.assign(FORME_B, RAMI_M); // la Pioggia e il Vento
for (const k in FORME_B) FORME_B[k].fam ||= { brace: 'Fuoco', muffa: 'Muffa', brina: 'Gelo', bottaio: 'Guardia', sete: 'Sangue', lampo: 'Fulmini', eco: 'Eco', topo: 'Fortuna' }[FORME_B[k].ramo];
export const CHIAVI = {}; // oggetto -> la forma a cui porta
for (const f in PRIME) CHIAVI[PRIME[f]] = f; for (const f in FORME_B) CHIAVI[FORME_B[f].chiave] = f;
export const rami = fam => [fam, Object.keys(FORME_B).find(f => FORME_B[f].ramo === fam)]; // le due strade di una famiglia
export const famDi = f => FORME_B[f]?.ramo || f, chiaveDi = f => FORME_B[f]?.chiave || PRIME[f];

export const CIMELI_B = {
  mattone: { r: 1, n: 'Mattone refrattario', t: () => `Chi ti attacca prende Brucia ${K().mattone}.`, h: { ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'brucia', K().mattone); } } },
  canovaccio: { r: 1, n: 'Canovaccio umido', t: () => `La prima Mancina di ogni scontro dà Muffa ${K().canovaccio} a tutti i nemici.`, h: { mano(b) { if (b.g.canovaccio) return; b.g.canovaccio = 1; b.statoTutti('muffa', K().canovaccio); } } },
  punteruolo: { r: 1, n: 'Punteruolo da ghiaccio', t: () => `La Tecnica fa il ${K().punteruolo}% di danni in più a chi ha Gelo o è Congelato.`, h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' && (b.foes[i]?.st.gelo > 0 || b.foes[i]?.st.congelato) ? n * (1 + K().punteruolo / 100) : n } },
  cuneo: { r: 1, n: 'Cuneo di ferro', t: () => `Se hai almeno ${K().cuneo[0]} Guardia, i tuoi attacchi fanno ${K().cuneo[1]} danni in più.`, h: { danno: (b, v, n) => b.guardia >= K().cuneo[0] ? n + b.pc(K().cuneo[1]) : n } },
  sacca: { r: 1, n: 'Sacca di scorta', t: () => `In ogni scontro, la prima volta che scendi sotto metà vita ne recuperi ${K().sacca}.`, h: { ferito(b) { const P = b.P; if (b.g.sacca || P.hp <= 0 || P.hp >= P.hpMax / 2) return; b.g.sacca = 1; b.cura(K().sacca); } } },
  salvavita: { r: 1, n: 'Salvavita', t: 'In ogni scontro, il primo colpo che ti toglierebbe più di un quarto della vita ne toglie la metà.', h: { incassa(b, v, n) { if (b.g.salvavita || n <= b.P.hpMax / 4) return n; b.g.salvavita = 1; b.evento({ t: 'scattato' }); return Math.ceil(n / 2); } } },
  metronomo: { r: 1, n: 'Metronomo', t: () => `La terza mossa di ogni turno fa il ${K().metronomo}% di danni in più.`, h: { danno: (b, v, n, i, o) => b.f.azioni === 2 && !b.inEco && ['colpo', 'tecnica', 'mano'].includes(o?.f) ? n * (1 + K().metronomo / 100) : n } },
  segnalibro: { r: 1, n: 'Segnalibro rosicchiato', t: () => `Se finisci il turno con almeno 1 Fiato da parte, in quello dopo i danni doppi escono il ${K().segnalibro}% in più.`, h: { fineTurno(b) { b.g.segnalibro = b.fiato > 0 ? 1 : 0; }, critico: (b, v, n) => b.g.segnalibro ? n + K().segnalibro / 100 : n } },
};
Object.assign(CIMELI_B, CIMELI_M);
