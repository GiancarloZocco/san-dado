// Il bivio delle mutazioni: ogni famiglia ha due strade, e a decidere è un oggetto chiave. Con quattro cose di Fuoco e il Ciocco sei un Tizzone; con il Mattone, un Forno a legna.
// Se arrivi al numero giusto senza nessuna delle due chiavi, scegli tu quale prendere. Non importa niente: cimeli.js e forme.js vengono a prendere qui la loro parte.
import { REGOLE } from './regole.js';
import { RAMI_M, PRIME_M, CIMELI_M } from './meteo.js';

const K = () => REGOLE.bivio, pi = P => P?.piano || 1, zona = P => Math.floor((pi(P) - 1) / 3), D = { f: 'dono' }, cresce = (P, [a, b]) => a + b * pi(P);
export const PRIME = { brace: 'ciocco', muffa: 'caglio', brina: 'cilindro', bottaio: 'rubinetto', sete: 'dente', lampo: 'aquilone', eco: 'grammofono', topo: 'coda', ...PRIME_M }; // le chiavi della prima strada: cose che c'erano già

// ramo: di che famiglia è la strada. chiave: l'oggetto che ci porta
export const FORME_B = {
  forno: { ramo: 'brace', chiave: 'mattone', n: 'Forno a legna', g: 'guardia', col: '#f07a4a', d: 'Pronto in novanta secondi. La pizza, non tu.' },
  penicillina: { ramo: 'muffa', chiave: 'canovaccio', n: 'Penicillina', g: 'cuore', col: '#8fd0b0', d: 'La muffa che guarisce. Scoperta per disordine.' },
  granita: { ramo: 'brina', chiave: 'punteruolo', n: 'Granita', g: 'gelo', col: '#e6f29a', d: 'Al limone. Con la violenza.' },
  barile: { ramo: 'bottaio', chiave: 'cuneo', n: 'Barile in discesa', g: 'att', col: '#e0a05a', d: 'Fermarsi non era nei patti.' },
  sanguisuga: { ramo: 'sete', chiave: 'sacca', n: 'Sanguisuga', g: 'sangue', col: '#e2586a', d: 'Un mestiere antico. Pagato a cottimo.' },
  presa: { ramo: 'lampo', chiave: 'salvavita', n: 'Presa di corrente', g: 'lampo', col: '#fff08a', d: 'Non infilare le dita. Loro le infilano.' },
  ritornello: { ramo: 'eco', chiave: 'metronomo', n: 'Ritornello', g: 'nota', col: '#c9a4ff', d: 'Ti è entrato in testa. Chiedi scusa agli altri.' },
  biblioteca: { ramo: 'topo', chiave: 'segnalibro', n: 'Topo di biblioteca', g: 'conta', col: '#d6c08a', d: 'Hai mangiato il capitolo sulle probabilità.' },
};
Object.assign(FORME_B, RAMI_M); // la Pioggia e il Vento
for (const k in FORME_B) FORME_B[k].fam ||= { brace: 'Fuoco', muffa: 'Muffa', brina: 'Gelo', bottaio: 'Guardia', sete: 'Sangue', lampo: 'Fulmini', eco: 'Eco', topo: 'Fortuna' }[FORME_B[k].ramo];
export const CHIAVI = {}; // oggetto -> la forma a cui porta
for (const f in PRIME) CHIAVI[PRIME[f]] = f; for (const f in FORME_B) CHIAVI[FORME_B[f].chiave] = f;
export const rami = fam => [fam, Object.keys(FORME_B).find(f => FORME_B[f].ramo === fam)]; // le due strade di una famiglia
export const famDi = f => FORME_B[f]?.ramo || f, chiaveDi = f => FORME_B[f]?.chiave || PRIME[f];

export const CIMELI_B = {
  mattone: { r: 1, n: 'Mattone refrattario', v: () => K().mattone, t: v => `Chi ti attacca prende Brucia ${v}.`, h: { ferito(b, v, r, g, i) { if (i >= 0 && b.foes[i]?.hp > 0) b.stato(i, 'brucia', v); } } },
  canovaccio: { r: 1, n: 'Canovaccio umido', v: () => K().canovaccio, t: v => `La prima Mancina di ogni scontro dà Muffa ${v} a tutti i nemici.`, h: { mano(b, v) { if (b.g.canovaccio) return; b.g.canovaccio = 1; b.statoTutti('muffa', v); } } },
  punteruolo: { r: 1, n: 'Punteruolo da ghiaccio', v: () => K().punteruolo, max: 70, t: v => `La Tecnica fa il ${v}% di danni in più a chi ha Gelo o è Congelato.`, h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' && (b.foes[i]?.st.gelo > 0 || b.foes[i]?.st.congelato) ? n * (1 + v / 100) : n } },
  cuneo: { r: 1, n: 'Cuneo di ferro', v: () => K().cuneo[1], t: v => `Se hai almeno ${K().cuneo[0]} Guardia, i tuoi attacchi fanno +${v} danni.`, h: { danno: (b, v, n) => b.guardia >= K().cuneo[0] ? n + b.pc(v) : n } },
  sacca: { r: 1, n: 'Sacca di scorta', v: () => K().sacca, t: v => `In ogni scontro, la prima volta che scendi sotto metà vita ne recuperi ${v}.`, h: { ferito(b, v) { const P = b.P; if (b.g.sacca || P.hp <= 0 || P.hp >= P.hpMax / 2) return; b.g.sacca = 1; b.cura(v); } } },
  salvavita: { r: 1, n: 'Salvavita', t: 'In ogni scontro, il primo colpo che ti toglierebbe più di un quarto della vita ne toglie la metà.', h: { incassa(b, v, n) { if (b.g.salvavita || n <= b.P.hpMax / 4) return n; b.g.salvavita = 1; b.evento({ t: 'scattato' }); return Math.ceil(n / 2); } } },
  metronomo: { r: 1, n: 'Metronomo', v: () => K().metronomo, max: 70, t: v => `La terza mossa di ogni turno fa il ${v}% di danni in più.`, h: { danno: (b, v, n, i, o) => b.f.azioni === 2 && !b.inEco && ['colpo', 'tecnica', 'mano'].includes(o?.f) ? n * (1 + v / 100) : n } },
  segnalibro: { r: 1, n: 'Segnalibro rosicchiato', v: () => K().segnalibro, max: 50, t: v => `Se finisci il turno con almeno 1 Fiato da parte, in quello dopo i danni doppi escono il ${v}% in più.`, h: { fineTurno(b) { b.g.segnalibro = b.fiato > 0 ? 1 : 0; }, critico: (b, v, n) => b.g.segnalibro ? n + v / 100 : n } },
};
Object.assign(CIMELI_B, CIMELI_M);
