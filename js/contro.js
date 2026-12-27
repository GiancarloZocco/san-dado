// Le contromosse della difficoltà Feccia: le abilità che i nemici si portano dietro per bloccarti. Sono contate, come i tuoi Incanti.
// Ognuno si sceglie le sue a inizio scontro, guardando come sei armato, e le tira fuori solo quando ti rovinano il turno: quando, lo decide il cervello. Qui c'è che cosa fanno.
import { NEMICI } from './nemici.js';
import { REGOLE } from './regole.js';
import { spegni, accesi } from './pezzi.js';
import { svuota } from './codice.js';
import { pulisci } from './tela.js';
import { conteggio } from './forme.js';
import { GUSTI_C } from './campanile.js';
import { GUSTI_I } from './inferno.js';
import { GUSTI_P } from './paradiso.js';
import { GUSTI_R } from './riapertura.js';
import { CONTRO_K } from './coppia.js';
import { GUSTI_K } from './coppia_testi.js';
import { CONTRO_S } from './sarta.js';
import { GUSTI_S } from './sarta_testi.js';
import { CONTRO_L } from './lampionaio.js';
import { GUSTI_L } from './lampionaio_testi.js';
import { CONTRO_Q } from './custode.js';
import { GUSTI_Q } from './custode_testi.js';

const Q = REGOLE.contro, mia = (b, q) => b ? Math.max(1, Math.ceil(b.P.hpMax * q)) : Math.ceil(q * 100); // una parte della tua vita massima
const altri = (b, e) => b.foes.some(x => x !== e && x.hp > 0), COSA = { tecnica: 'La Tecnica', mano: 'La Mancina', incanto: 'L\'Incanto' }, NOME = { tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };
export const tettoDi = (b, e) => Math.max(1, Math.round(e.max * (NEMICI[e.id].boss ? Q.duro[1] : Q.duro[0])));
// n: nome, g: simbolo, q: cosa dice, t: cosa fa, s: in due parole, per la targa. va: ha senso portarsela dietro? ora: ha senso usarla adesso? (a: la mossa che hai appena fatto)
// subito: succede e finisce lì; le altre valgono fino a fine turno, o finché chi l'ha usata resta in piedi. chi: solo contro quel personaggio, e solo da boss e nemici duri
export const CONTRO = {
  passi: { n: 'Conta i passi', g: 'passi', q: 'E cinque.', t: b => `Dalla quinta mossa del turno in poi ogni mossa ti costa ${mia(b, Q.passi)} danni, tre volte al massimo. La Guardia li ferma.`, s: b => `Dalla quinta ${mia(b, Q.passi)} danni` },
  disco: { n: 'Disco rotto', g: 'disco', q: 'Questa l\'hai già fatta.', t: () => 'Se fai la stessa mossa due volte di fila, la seconda fa metà danni.', s: () => 'Le ripetute fanno metà' },
  duro: { n: 'Fa il duro', g: 'duro', q: 'Tutto qui?', t: (b, e) => `Nessun colpo gli toglie più di ${b && e ? tettoDi(b, e) : 'pochi'} punti vita.`, s: (b, e) => `Al massimo ${tettoDi(b, e)} a colpo` },
  contagio: { comune: 5, n: 'Contagioso', g: 'contagio', q: 'Metà per uno.', t: () => 'Metà dei malanni che dai ai nemici te li prendi anche tu.', s: () => 'I malanni tornano a te', va: b => malanni(b) },
  tappo: { n: 'Ti chiude il becco', g: 'tappo', q: 'Niente bere.', t: () => 'In questo turno non ti curi in nessun modo. Nemmeno con la fiaschetta.', s: () => 'Niente cure' },
  bulloni: { n: 'Allenta i bulloni', g: 'bulloni', q: 'Questo balla.', t: () => 'La Guardia che prendi in questo turno vale la metà.', s: () => 'Guardia a metà' },
  piedi: { n: 'Ti pesta i piedi', g: 'senzafiato', q: 'Scusa. No, non è vero.', t: () => 'In questo turno il Fiato in più non arriva.', s: () => 'Niente Fiato in più' },
  mezzo: { n: 'Si mette in mezzo', g: 'mezzo', q: 'Prima parli con me.', t: () => 'Le mosse che vanno su un nemico scelto le prende tutte lui.', s: () => 'Colpisci solo lui', va: altri, ora: altri },
  testamento: { n: 'Fa testamento', g: 'testamento', q: 'Lascio tutto a loro.', t: () => 'Se lo stendi in questo turno, gli altri si curano e prendono Forza.', s: () => 'Se cade, aiuta gli altri', va: (b, e) => altri(b, e) && !NEMICI[e.id].boss, ora: altri },
  lucchetto: { comune: 11, n: 'Ci mette il lucchetto', g: 'lucchetto', q: 'Questa la tengo io.', t: (b, e, a) => `${COSA[a] || 'Una delle tue mosse'} resta sotto chiave fino a fine turno.`, s: (b, e, a) => `${NOME[a]} sotto chiave`, quali: b => ['tecnica', 'mano', 'incanto'].filter(a => b.vivi().some(i => b.puo(a, i))) },
  riccio: { n: 'Tira fuori gli aculei', g: 'spine', q: 'Tocca, tocca.', t: b => `Ogni volta che lo colpisci perdi ${mia(b, Q.riccio)} punti vita, fino a ${Q.punte} volte. La Guardia non serve.`, s: b => `Se lo tocchi −${mia(b, Q.riccio)} vita` },
  parafulmine: { n: 'Parafulmine', g: 'parafulmine', q: 'Qua, qua.', t: () => 'In questo turno i fulmini cadono tutti su un\'asta di ferro: niente danni.', s: () => 'Niente fulmini', va: b => ha(b, 'lampo') },
  scrolla: { comune: 2, n: 'Si danno una scrollata', g: 'scrolla', q: 'Passato.', t: () => 'A fine turno i nemici si tolgono di dosso tutti i malanni, prima che facciano effetto.', s: () => 'Via i malanni a fine turno', va: b => malanni(b) },
  soli: { n: 'Manda via la compagnia', g: 'soli', q: 'E voi, fuori.', t: () => 'A fine turno chi combatte per te resta fermo: i topi, Nana, i ritratti.', s: () => 'Nessuno ti aiuta', va: b => b.P.chi === 'diva' || b.P.chi === 'tempera' || ha(b, 'topo') },
  anticipo: { n: 'Gioca d\'anticipo', g: 'svelto', q: 'Tocca a me.', t: () => 'Fa la sua mossa adesso, invece che a fine turno: se non ti sei ancora coperto, la prendi tutta.', ora: (b, e, a) => a && b.fiato > 0 && !!b.previsto(e)?.[0], subito(b, e, i) { b.agisci(e, i, 1); e.int = null; } },
  sgambetto: { n: 'Sgambetto', g: 'stivale', q: 'Ops.', t: () => 'Perdi 1 Fiato, subito.', ora: (b, e, a) => a && b.fiato > 0, subito(b) { b.fiato = Math.max(0, b.fiato - 1); b.evento({ t: 'perdifiato', tot: b.fiato }); } },
  rovescia: { n: 'Rovescia il becher', g: 'becher', q: 'Che bel colore. Era.', t: () => 'Butta via quello che hai mescolato.', chi: 'zolfo', ora: b => (b.g.bec || '').length > 1, subito(b) { b.g.bec = ''; b.evento({ t: 'reagente', bec: '', coda: b.g.coda }); } },
  taglia: { n: 'Taglia i fili', g: 'forbici', q: 'Questo non serviva.', t: () => 'Cancella metà del programma: restano le ultime righe.', chi: 'ctrlz', ora: b => b.g.prog?.length > 2, subito(b) { svuota(b, Math.floor(b.g.prog.length / 2)); } },
  stacca: { n: 'Stacca la spina', g: 'spina', q: 'A cosa serve questa?', t: () => 'Spegne il tuo ultimo innesto fino a fine scontro.', chi: 'dottore', ora: b => accesi(b).length > 1, subito(b) { spegni(b); } },
  acquaragia: { n: 'Acquaragia', g: 'bolle', q: 'Non era venuto bene.', t: () => 'Lava via tutto quello che c\'è sulla tela.', chi: 'tempera', ora: b => (b.g.tratti || 0) > 1, subito(b) { pulisci(b); } },
  fischi: { n: 'Fischia dal loggione', g: 'nota', q: 'Buuu.', t: () => 'Ti rovina il Colpo di scena: la Battuta dopo non vale più doppio.', chi: 'diva', ora: b => !!b.g.doppio, subito(b) { b.g.doppio = 0; } },
};
Object.assign(CONTRO, CONTRO_K, CONTRO_S);
Object.assign(CONTRO, CONTRO_L);
Object.assign(CONTRO, CONTRO_Q);
// che cosa hai addosso: famiglie, e tutto quello che lascia malanni
function ha(b, fam) { return (conteggio(b.P)[fam] || 0) > 0; }
function malanni(b) { return b.P.chi === 'zolfo' || ['brace', 'muffa', 'brina', 'bottaio', 'pioggia', 'vento'].some(f => ha(b, f)) || b.foes.some(e => e.hp > 0 && ['brucia', 'muffa', 'gelo', 'crepa'].some(k => e.st[k] > 0)); }

// ---------- chi ha cosa ----------
// A ognuno le sue preferite: a parità di fastidio, sceglie quelle
const GUSTI = {
  mezzo: 'botte armatura monaco creta torchio orso cavallo capasone boia servizio fuochista carrello', duro: 'geode botte armatura mascherone creta cristallo capasone re torchio ossario stalattite orso', riccio: 'geode ragna ragnetto pumo pumone cera galletto stalattite cristallo trappola giostra',
  contagio: 'lumacone fungo proteo grisu cappellaccio zucchero madre sommelier colonia larva coda', scrolla: 'nottola lumacone proteo pesce galletto colonia ghiro salamandra', tappo: 'avventore spumante sommelier botte madre fuochi feccina', disco: 'spettro bug critico maestro impresario marionetta grancassa piatto', passi: 'garzone ufficiale giudice becchino monaco capomastro maestro cecita',
  lucchetto: 'ufficiale giudice boia bara trappola impresario ragna forno', bulloni: 'capomastro talpa torchio carrello autoscontro bug fuochista bachino', piedi: 'orso cavallo autoscontro pugnometro garzone mascherone carrello', testamento: 'ratto candelotto feccina manona marionetta bachino verme ombra cera occhi stellina',
  parafulmine: 'candelotto armatura lumicino girandola fuochi cristallo', soli: 'ratto cacio talpa grancassa impresario critico pozzo', anticipo: 'ratto nottola ragna verme salamandra galletto autoscontro coda', sgambetto: 'ratto talpa cacio garzone feccina bachino manona zucchero ghiro',
};
for (const G of [GUSTI_C, GUSTI_I]) for (const k in G) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + G[k]; // il Campanile e l'Inferno
for (const k in GUSTI_P) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + GUSTI_P[k]; // il Paradiso
for (const G of [GUSTI_K, GUSTI_S]) for (const k in G) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + G[k];
for (const k in GUSTI_L) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + GUSTI_L[k];
for (const k in GUSTI_Q) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + GUSTI_Q[k];
for (const k in GUSTI_R) GUSTI[k] = (GUSTI[k] ? GUSTI[k] + ' ' : '') + GUSTI_R[k]; // la Riapertura
const GUSTO = {}; for (const id in GUSTI) for (const n of GUSTI[id].split(' ')) (GUSTO[n] ||= {})[id] = 1;
export const carte = e => { const l = []; for (const k in e.m) if (k.startsWith('c_') && CONTRO[k.slice(2)]) l.push([k.slice(2), e.m[k]]); return l; }; // [quale, quante volte può ancora usarla]
export const restano = e => carte(e).reduce((s, x) => s + x[1], 0);
export function armano(b, stima) { // a inizio scontro ognuno si sceglie le sue. stima(q, e): quanto ti darebbe fastidio adesso
  const prese = new Set(), prima = b.P.contro || [], rango = e => { const D = NEMICI[e.id]; return D.legge ? 3 : D.boss ? 2 : D.elite ? 1 : 0; };
  const z = Math.min(3, Math.floor(((b.P.piano || 1) - 1) / 3)); let comune = 0; for (const e of b.foes.slice().sort((x, y) => rango(y) - rango(x))) {
    const r = rango(e); if (e.hp <= 0 || !Q.quante[r][z] || !r && comune++) continue; const l = Object.keys(CONTRO).filter(id => { const C = CONTRO[id]; return !prese.has(id) && (C.chi ? C.chi === b.P.chi && r > 0 : !C.va || C.va(b, e)); });
    const voti = l.map(id => [id, Math.min(14, Math.max(0, ...(CONTRO[id].quali?.(b) || [null]).map(a => stima({ e, id, a })))) * 0.6 + (GUSTO[e.id]?.[id] ? 4 : 0) + (CONTRO[id].chi ? 6 : 0) + (CONTRO[id].va ? 1 : 0) + b.caso() * 8 - (prima.includes(id) ? 14 : 0) - (CONTRO[id].comune || 0)]).sort((x, y) => y[1] - x[1]);
    for (const [id] of voti.slice(0, Q.quante[r][z])) { e.m['c_' + id] = Q.usi[r][z]; prese.add(id); }
  }
  b.P.contro = [...prese, ...prima].slice(0, 7); // quelle viste da poco escono meno
}
// ---------- usarle ----------
export function usaContro(b, q) { // q: {i chi la usa, id quale, a quale mossa tua}
  const e = b.foes[q.i], C = CONTRO[q.id]; if (!e || !C) return; e.m['c_' + q.id]--; e.m.giocata = b.turno; b.f.contro = (b.f.contro || 0) + 1;
  b.evento({ t: 'contro', i: q.i, id: q.id, a: q.a || null, subito: C.subito ? 1 : 0, resta: restano(e) });
  if (C.subito) C.subito(b, e, q.i); else b.contro = [...(b.contro || []), { id: q.id, u: e.uid, a: q.a || null }];
}
export function avviso(b, a) { // che cosa succede a questa mossa per colpa loro: lo scrivono le carte
  if (!b.contro) return ''; if (b.contra('disco') && b.f.ultima === a) return 'metà danni'; if (b.contra('passi') && (b.f.azioni || 0) >= 4 && (b.f.passi || 0) < 3) return `ti fa ${mia(b, Q.passi)}`; return '';
}
export const costoPassi = b => mia(b, Q.passi), costoRiccio = b => mia(b, Q.riccio);
