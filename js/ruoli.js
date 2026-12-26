// L'ascensione e lo scaffale personale.
// RUOLI: dal livello 5 si sceglie che cosa diventare, uno fra tre. Un ruolo è una regola nuova (h, con g = grado: 1 all'inizio, poi cresce ogni 4 livelli)
// più la roba che da quel momento si può trovare. Prima dell'ascensione gli oggetti solo di un personaggio non escono.
// SCAFFALI: tre potenziamenti a testa da comprare con i tappi, uno per ruolo, attivi dal primo piano con qualsiasi arma (v = livello comprato).
import { REGOLE } from './regole.js';
import { uno, mescola } from './caso.js';
import { DONI } from './spiriti.js';
import { modiDi } from './armi.js';
import { accesi } from './pezzi.js';
import { nanaFa } from './personaggi.js';
import { lancia, versa } from './ricette.js';
import { scrivi, esegui } from './codice.js';
import { agisce, dipingi, PIENA } from './tela.js';
import { RUOLI_K, SCAFFALI_K } from './coppia.js';
import { RUOLI_S, SCAFFALI_S } from './sarta.js';
import { RUOLI_L, SCAFFALI_L } from './lampionaio.js';
import { RUOLI_Q, SCAFFALI_Q } from './custode.js';

const D = { f: 'dono' };
export const tratti = P => P.ruolo === 'ritrattista' ? N('ritrattista', 'tratti', grado(P)) : 0;
export const grado = P => 1 + Math.max(0, Math.floor(((P?.liv || 5) - 5) / 4));
export const spiritiDiversi = P => new Set((P?.doni || []).flatMap(d => DONI[d.id].duo || [DONI[d.id].sp])).size;
const N = (r, k, g) => { const [a, b] = REGOLE.ruoli[r][k]; return Math.floor(a + b * g); }; // i numeri stanno in regole.js

// Le carte della Cartomante: una a turno, mai due volte di fila la stessa
export const CARTE = {
  sole: { n: 'Il Sole', g: 'fiato', t: () => '+1 Fiato', fa: b => b.respira(1) },
  luna: { n: 'La Luna', g: 'debole', t: () => 'Debole 1 a tutti i nemici', fa: b => b.statoTutti('debole', 1) },
  torre: { n: 'La Torre', g: 'att', t: g => `${N('cartomante', 'torre', g)} danni a un nemico a caso`, fa: (b, g) => b.colpisci(b.aCaso(), N('cartomante', 'torre', g), D) },
  regina: { n: 'La Regina', g: 'guardia', t: g => `${N('cartomante', 'regina', g)} Guardia`, fa: (b, g) => b.dai(N('cartomante', 'regina', g)) },
  matto: { n: 'Il Matto', g: 'commedia', t: () => 'il prossimo Colpo vale doppio', fa: b => { b.g.doppio = 1; } },
  stella: { n: 'La Stella', g: 'cuore', t: g => `ti curi di ${N('cartomante', 'stella', g)}`, fa: (b, g) => b.cura(N('cartomante', 'stella', g)) },
};

export const RUOLI = {
  // ---- il garzone ----
  derattizzatore: { di: 'garzone', n: 'Derattizzatore', col: '#e8c9a0', d: 'Li conosci tutti per nome. Loro conoscono te.',
    t: g => `Cominci ogni scontro con ${N('derattizzatore', 'topi', g)} ${N('derattizzatore', 'topi', g) > 1 ? 'topi' : 'topo'}, e ogni nemico ucciso ne porta un altro. I tuoi topi non scappano mai, e mordono con +${N('derattizzatore', 'morso', g)} danni.`,
    h: { inizioScontro: (b, g) => b.topi(N('derattizzatore', 'topi', g)), ucciso: b => b.topi(1), topiFedeli: () => 1, dannoTopo: (b, g, n) => n + N('derattizzatore', 'morso', g) },
    roba: { arma: ['campanaccio', 'scopa'], cimelio: ['sonaglio', 'impagliato', 'trappolina', 'coda', 'talpa', 'formaggio'], mano: ['spillone', 'rete'], incanto: ['fischio', 'corno'] } },
  rabdomante_r: { di: 'garzone', n: 'Rabdomante', col: '#98c3ec', d: 'L\'acqua la trovi sempre. Il vino mai.',
    t: g => `Il Colpo fa +${N('rabdomante_r', 'colpo', g)} danni per ogni spirito diverso che ti ha fatto un dono, fino a 6 spiriti.`,
    h: { danno: (b, g, n, i, o) => o.f === 'colpo' ? n + b.pc(N('rabdomante_r', 'colpo', g) * Math.min(6, spiritiDiversi(b.P))) : n },
    roba: { arma: ['rabdomante', 'registro', 'cavatappi'], cimelio: ['tappo', 'chiavi', 'lumino', 'lente', 'filo', 'bottone'], mano: ['specchio', 'teschio', 'moccolo'], incanto: ['clessidra', 'ampolla', 'acciarino', 'vipera'] } },
  capocantina: { di: 'garzone', n: 'Capocantina', col: '#c5d2d6', d: 'Le chiavi ce le hai tu. Anche quelle che non aprono niente.',
    t: g => `Cominci ogni turno con ${N('capocantina', 'guardia', g)} Guardia. Quando ne hai almeno 10, il Colpo fa +${N('capocantina', 'colpo', g)} danni.`,
    h: { inizioTurno: (b, g) => b.dai(N('capocantina', 'guardia', g)), danno: (b, g, n, i, o) => o.f === 'colpo' && b.guardia >= 10 ? n + b.pc(N('capocantina', 'colpo', g)) : n },
    roba: { arma: ['scudone', 'cassetta', 'primo', 'mazzuolo'], cimelio: ['ferro', 'guscio', 'uovo', 'rubinetto', 'sughero', 'grappolo', 'cinghia'], mano: ['parata', 'fiasco', 'mantello'], incanto: ['sale', 'uncino'] } },
  // ---- la Primadonna ----
  strega: { di: 'diva', n: 'Strega', col: '#b98cff', d: 'Il cappello ce l\'avevi già.',
    t: g => `A ogni turno il nemico con più vita prende Brucia ${N('strega', 'brucia', g)}. Se un nemico muore mentre Brucia, ti curi di ${N('strega', 'cura', g)}.`,
    h: { inizioTurno(b, g) { let m = -1; for (const i of b.vivi()) if (m < 0 || b.foes[i].hp > b.foes[m].hp) m = i; if (m >= 0) b.stato(m, 'brucia', N('strega', 'brucia', g)); }, ucciso(b, g, i, e) { if (e.st.brucia > 0) b.cura(N('strega', 'cura', g)); } },
    roba: { arma: ['candelabro', 'pugnale', 'registro'], cimelio: ['vedova', 'velo', 'nera', 'specchietto', 'ciocco', 'polvere', 'lumino'], mano: ['scatola', 'campanello', 'moccolo', 'mantello'], incanto: ['acciarino', 'ampolla', 'vipera'] } },
  cartomante: { di: 'diva', n: 'Sibilla', col: '#fbc447', d: 'Le carte non mentono mai. Al massimo esagerano.',
    t: g => `A ogni turno peschi una carta: ${Object.values(CARTE).map(c => `${c.n} (${c.t(g)})`).join(', ')}.`, breve: 'A ogni turno peschi una carta che cambia il turno: Fiato, Guardia, danni, cura, nemici deboli o un Colpo che vale doppio.',
    h: { inizioTurno(b, g) { const k = uno(b.P.R, Object.keys(CARTE).filter(x => x !== b.g.carta)); b.g.carta = k; b.evento({ t: 'carta', k, g }); CARTE[k].fa(b, g); } },
    roba: { arma: ['cucite', 'porcellana', 'tremaschere', 'dadi'], cimelio: ['regina', 'arlecchino', 'velo', 'vetro', 'moneta', 'bottone', 'conchiglia'], mano: ['campanello', 'pesciolino', 'specchio', 'borsello'], incanto: ['clessidra', 'occhio', 'corno'] } },
  gattara: { di: 'diva', n: 'Gattara', col: '#ff9a86', d: 'Una era poche. Adesso non si cammina.',
    t: g => `Nana graffia con +${N('gattara', 'graffio', g)} danni. Ogni 3 turni arriva tutta la colonia: un graffio a ogni nemico.`,
    h: { graffio: (b, g, n) => n + N('gattara', 'graffio', g), inizioTurno(b) { if (b.turno % 3) return; b.evento({ t: 'colonia' }); for (const i of b.vivi()) nanaFa(b, 'graffia', i); } },
    roba: { arma: ['piuma', 'bacchetta', 'tremaschere'], cimelio: ['gatta', 'vedova', 'coda', 'trappolina', 'ragno'], mano: ['gomitolo', 'pezza', 'erba', 'pesciolino', 'campanello', 'scatola'], incanto: ['corno', 'fischio'] } },
  // ---- il Dottor Innesto ----
  meccanico: { di: 'dottore', n: 'Carrozziere', col: '#b9cdd6', d: 'Di originale ti sono rimaste le sopracciglia.',
    t: g => `Hai un posto in più per gli innesti. Cominci ogni scontro con ${N('meccanico', 'guardia', g)} Guardia per ogni innesto acceso.`,
    h: { inizioScontro: (b, g) => b.dai(N('meccanico', 'guardia', g) * accesi(b).length) },
    roba: { arma: ['vapore', 'braccio', 'scudone'], cimelio: ['gancio', 'bulloni', 'cuoremolla', 'tessera', 'uovo', 'cinghia'], mano: ['ricambi', 'morsa', 'siero'], incanto: ['corno', 'clessidra'] } },
  chirurgo: { di: 'dottore', n: 'Chirurgo', col: '#7fe0c0', d: 'Taglia dritto. Ricuce così così.',
    t: g => `La terza volta che colpisci lo stesso nemico in un turno gli dai Crepa ${N('chirurgo', 'crepa', g)} e ti curi di ${N('chirurgo', 'cura', g)}.`,
    h: { colpito(b, g, i) { const k = 'tg_' + i; b.f[k] = (b.f[k] || 0) + 1; if (b.f[k] !== 3) return; b.stato(i, 'crepa', N('chirurgo', 'crepa', g)); b.cura(N('chirurgo', 'cura', g)); } },
    roba: { arma: ['bisturi', 'trapano', 'nocche', 'falcetto'], cimelio: ['tessera', 'vetro', 'ragno', 'guanto', 'brodo', 'specchietto'], mano: ['anestesia', 'garza', 'morsa'], incanto: ['uncino', 'corno'] } },
  rianimatore: { di: 'dottore', n: 'Rianimatore', col: '#ffe45c', d: 'Libera! E chi non si libera, peggio per lui.',
    t: g => `Quando perdi vita, anche per il Rigetto, un fulmine da ${N('rianimatore', 'fulmine', g)} danni cade su un nemico a caso, fino a 3 a turno. Una volta a scontro, sotto metà vita, ti curi del ${N('rianimatore', 'cura', g)}%.`,
    h: { ferito(b, g, r) { if (r > 0) scossa(b, g); }, rigettato: (b, g) => scossa(b, g), perdiVita: (b, g) => scossa(b, g) },
    roba: { arma: ['defibrillatore', 'flebo'], cimelio: ['valvola', 'cuoremolla', 'pila', 'forchetta', 'aquilone', 'molla', 'fegato'], mano: ['siringa', 'garza', 'siero'], incanto: ['clessidra', 'sale'] } },
  // ---- Mastro Zolfo ----
  bombarolo: { di: 'zolfo', n: 'Bombarolo', col: '#ff9a2e', d: 'Se non scoppia, non è finita.',
    t: g => `Quando ti scoppia in mano non ti fai niente, e la prossima ricetta che lanci fa il 60% in più, fino al 120%. Ogni ricetta da tre reagenti fa anche ${N('bombarolo', 'scoppio', g)} danni a tutti i nemici.`,
    h: { lanciata(b, g, k, n) { if (n >= 3 && !b.fine) b.tutti(N('bombarolo', 'scoppio', g), D); } },
    roba: { arma: ['pentola', 'gemelli', 'becher'], cimelio: ['grembiule', 'catalizzatore', 'tavolap', 'polvere', 'ciocco'], mano: ['guanti', 'bunsen', 'scorta'], incanto: ['acciarino', 'ampolla'] } },
  alchimista: { di: 'zolfo', n: 'Alchimista', col: '#fbc447', d: 'Piombo, oro, piombo. Ci siamo quasi.',
    t: g => `Ogni ricetta che lanci ti dà ${N('alchimista', 'guardia', g)} Guardia e 1 moneta. La prima ricetta di ogni scontro parte due volte: la seconda al ${N('alchimista', 'bis', g)}% della forza.`,
    h: { lanciata(b, g, k) { b.dai(N('alchimista', 'guardia', g)); b.P.oro++; b.evento({ t: 'oro', n: 1 }); if (b.g.primaR || b.fine) return; b.g.primaR = 1; const f = b.g.forte || 1; b.g.forte = f * N('alchimista', 'bis', g) / 100; lancia(b, b.ok(b.tg), { k }); b.g.forte = f; } },
    roba: { arma: ['athanor', 'alambicco'], cimelio: ['diploma', 'tavolap', 'bilancino', 'moneta', 'guscio'], mano: ['colino', 'scorta', 'bunsen'], incanto: ['clessidra', 'sale'] } },
  speziale: { di: 'zolfo', n: 'Speziale', col: '#a7cf55', d: 'Un goccio di tutto, per tutti.',
    t: g => `Ogni reagente che versi fa subito un po' del suo effetto sul nemico scelto: il rosso Brucia ${N('speziale', 'brucia', g)}, il giallo un fulmine da ${N('speziale', 'fulmine', g)} danni, il blu Gelo 1, il verde Muffa ${1 + Math.floor(g / 2)}.`,
    h: { versato(b, g, x) { const i = b.ok(b.tg); if (i < 0 || b.fine) return; if (x === 'r') b.stato(i, 'brucia', N('speziale', 'brucia', g)); else if (x === 'g') b.fulmine(N('speziale', 'fulmine', g), i); else if (x === 'v') b.stato(i, 'muffa', 1 + Math.floor(g / 2)); else b.stato(i, 'gelo', 1); } },
    roba: { arma: ['contagocce', 'beuta', 'gemelli'], cimelio: ['bilancino', 'catalizzatore', 'filo', 'formaggio', 'caglio', 'cubetto'], mano: ['colino', 'scorta', 'gattino'], incanto: ['ampolla', 'vipera'] } },
  // ---- Ctrl+Z ----
  sistemista: { di: 'ctrlz', n: 'Sistemista', col: '#98c3ec', d: 'Ha provato a spegnere e riaccendere?',
    t: g => `A fine turno la prima riga del programma parte da sola, al ${N('sistemista', 'riga', g)}% della forza. Ogni riga che parte ti dà ${N('sistemista', 'guardia', g)} Guardia.`,
    h: { riga: (b, g) => b.dai(N('sistemista', 'guardia', g)), fineTurno(b, g) { const l = b.g.prog; if (!l?.length || b.fine) return; b.g.prog = [l[0]]; esegui(b, b.ok(b.tg), { ultime: 1, forza: N('sistemista', 'riga', g) / 100 }); b.g.prog = l; } },
    roba: { arma: ['rack', 'portatile'], cimelio: ['ram', 'commento', 'sedia', 'uovo', 'guscio'], mano: ['firewall', 'antivirus', 'floppy'], incanto: ['sale', 'clessidra'] } },
  hacker: { di: 'ctrlz', n: 'Hacker', col: '#9dff6a', d: 'Entra, copia, esce, caffè.',
    t: g => `La prima riga che scrivi a ogni turno se ne porta dietro un'altra: una copia dell'attacco che il nemico sta per fare, al ${N('hacker', 'copia', g)}% della forza.`,
    h: { scritta(b, g, r) { if (b.f.copiata || b.inEco || b.fine || String(r).startsWith('incolla')) return; b.f.copiata = 1; const e = b.foes[b.ok(b.tg)], p = e && b.previsto(e); scrivi(b, 'incolla:' + Math.max(b.a(4), Math.round((p ? p[0] * p[1] : 0) * N('hacker', 'copia', g) / 100))); } },
    roba: { arma: ['chiavetta', 'mouse', 'assistente'], cimelio: ['forum', 'ram', 'talpa', 'lente', 'dente'], mano: ['annulla', 'caffe', 'papera'], incanto: ['fischio', 'corno'] } },
  acchiappabug: { di: 'ctrlz', n: 'Acchiappabug', col: '#dd9be0', d: 'Non sono errori. Sono sorprese.',
    t: g => `I Bug capitano il doppio. Ogni Bug fa ${N('acchiappabug', 'bug', g)} danni a tutti i nemici.`,
    h: { bug: (b, g) => b.tutti(N('acchiappabug', 'bug', g), D) },
    roba: { arma: ['falena', 'assistente', 'portatile'], cimelio: ['test', 'forum', 'ram', 'vetro', 'filo'], mano: ['caffe', 'annulla'], incanto: ['clessidra', 'ampolla'] } },
  // ---- Madama Tempera ----
  ritrattista: { di: 'tempera', n: 'Ritrattista', col: '#fbc447', d: 'Fermo. Più fermo. Perfetto, adesso morda.',
    t: g => `I ritratti nascono con ${N('ritrattista', 'tratti', g) > 1 ? N('ritrattista', 'tratti', g) + ' pennellate' : 'una pennellata'} in più. Finché hai un Capolavoro, il Colpo fa +${N('ritrattista', 'colpo', g)} danni.`,
    h: { danno: (b, g, n, i, o) => o.f === 'colpo' && b.g.crea?.n >= PIENA ? n + b.pc(N('ritrattista', 'colpo', g)) : n },
    roba: { arma: ['spatola', 'cavalletto', 'ignoto'], cimelio: ['modella', 'doratura', 'vernice', 'sughero', 'guscio'], mano: ['straccio', 'fissativo', 'tavolozza'], incanto: ['clessidra', 'sale'] } },
  imbrattamuri: { di: 'tempera', n: 'Imbrattamuri', col: '#ff7ab8', d: 'Il muro era troppo pulito.',
    t: g => `Ogni pennellata schizza: ${N('imbrattamuri', 'schizzo', g)} danni a tutti i nemici.`,
    h: { dipinto(b, g, k) { if (!b.fine && b.turno > 0) b.tutti(N('imbrattamuri', 'schizzo', g) * Math.min(3, k), D); } },
    roba: { arma: ['bomboletta', 'carboncino', 'nocche'], cimelio: ['carminio', 'oltremare', 'guanto', 'polvere', 'forchetta'], mano: ['acquaragia', 'tavolozza', 'gommapane'], incanto: ['corno', 'acciarino'] } },
  falsaria: { di: 'tempera', n: 'Falsaria', col: '#7df9ff', d: 'L\'originale è brutto uguale.',
    t: g => `Quando un ritratto prende vita, una copia fatta in fretta attacca subito al ${N('falsaria', 'copia', g)}% della forza, poi si scioglie.`,
    h: { animata(b, g) { if (!b.fine) agisce(b, N('falsaria', 'copia', g) / 100); } },
    roba: { arma: ['dittico', 'cavalletto', 'ignoto'], cimelio: ['modella', 'carminio', 'doratura', 'specchietto', 'conchiglia'], mano: ['cornice', 'gommapane', 'tavolozza', 'specchio'], incanto: ['clessidra', 'fischio'] } },
};
function scossa(b, g) { if (b.fine) return; if ((b.f.scosse || 0) < 3) { b.f.scosse = (b.f.scosse || 0) + 1; b.fulmine(N('rianimatore', 'fulmine', g)); } if (!b.g.rianimato && b.P.hp > 0 && b.P.hp * 2 < b.P.hpMax) { b.g.rianimato = 1; b.cura(Math.ceil(b.P.hpMax * N('rianimatore', 'cura', g) / 100)); } }
Object.assign(RUOLI, RUOLI_K, RUOLI_S);
Object.assign(RUOLI, RUOLI_L);
Object.assign(RUOLI, RUOLI_Q);
for (const k in RUOLI) { const R = RUOLI[k]; R.id = k; R.tutto = new Set(Object.values(R.roba).flat()); }
export const ruoliDi = chi => Object.keys(RUOLI).filter(k => RUOLI[k].di === (chi || 'garzone'));
export const delRuolo = (P, id) => !!P?.ruolo && RUOLI[P.ruolo].tutto.has(id);
export const trovabile = (P, d, id) => !d.di || d.di === P.chi && (REGOLE.ascesa.livello > 90 || delRuolo(P, id)); // la roba di un personaggio esce solo dopo l'ascensione, e solo quella adatta al ruolo

export const SCAFFALI = {
  garzone: {
    esca: { n: 'Formaggio in tasca', ico: 'formaggio', per: 'derattizzatore', t: v => `Cominci ogni scontro con ${v > 1 ? '2 topi' : 'un topo'}: a fine turno ${v > 1 ? 'mordono' : 'morde'} un nemico a caso.`, h: { inizioScontro: (b, v) => b.topi(v) } },
    impara: { n: 'Impara in fretta', ico: 'registro', per: 'rabdomante_r', t: v => `Ogni scontro ti dà ${3 * v} EXP in più.` },
    cassetta: { n: 'Cassetta già pronta', ico: 'cassetta', per: 'capocantina', t: v => `Cominci la discesa con ${v > 1 ? '2 modifiche già montate' : 'una modifica già montata'} sull'arma.`, inizio(P, v) { P.arma.mod = mescola(P.Rb, modiDi(P.arma)).slice(0, v); } },
  },
  diva: {
    candele: { n: 'Candele di scena', ico: 'nera', per: 'strega', t: v => `Cominci ogni scontro dando Brucia ${3 * v} a tutti i nemici. Cresce con l'arma.`, h: { inizioScontro: (b, v) => b.statoTutti('brucia', b.a(3) * v) } },
    applausi: { n: 'Applausi a comando', ico: 'corona', per: 'cartomante', t: v => `Ogni ${v > 1 ? 4 : 6} Colpi, quello dopo vale doppio.`, h: { colpo(b, v) { if (b.f.att !== 'colpo') return; b.g.appl = (b.g.appl || 0) + 1; if (b.g.appl % (v > 1 ? 4 : 6) === 0) b.g.doppio = 1; } } },
    unghie: { n: 'Unghie limate', ico: 'carezza', per: 'gattara', t: v => `Nana graffia con +${2 * v} danni. Cresce con l'arma.`, h: { graffio: (b, v, n) => n + b.a(2) * v } },
  },
  dottore: {
    scorta: { n: 'Pezzo di scorta', ico: 'gancio', per: 'meccanico', t: v => `Cominci con un innesto in più.${v > 1 ? ' E con 8 punti di vita massima in più.' : ''}`, inizio(P, v) { P.innesti = [...P.innesti, uno(P.Rb, ['ratto', 'botte', 'talpa', 'ragna'])]; if (v > 1) { P.hpMax += 8; P.hp += 8; } } },
    filo: { n: 'Filo da sutura', ico: 'garza', per: 'chirurgo', t: v => `Dopo ogni scontro ti curi del ${4 * v}% della vita.`, h: { vinto: (b, v) => b.cura(Math.ceil(b.P.hpMax * 0.04 * v)) } },
    batteria: { n: 'Batteria di riserva', ico: 'pila', per: 'rianimatore', t: v => `Una volta a scontro, quando scendi sotto metà vita, ti curi del ${8 * v}%.`, h: { ferito(b, v) { if (b.g.riserva || b.P.hp <= 0 || b.P.hp * 2 >= b.P.hpMax) return; b.g.riserva = 1; b.cura(Math.ceil(b.P.hpMax * 0.08 * v)); } } },
  },
  zolfo: {
    amianto: { n: 'Guanti d\'amianto', ico: 'guanti', per: 'bombarolo', t: v => `Quando ti scoppia in mano perdi ${3 * v} punti vita in meno, e i nemici prendono ${4 * v} danni in più.` },
    dose: { n: 'Dose giusta', ico: 'bilancino', per: 'alchimista', t: v => `Le tue ricette sono più forti del ${10 * v}%.` },
    fondo: { n: 'Fondo di ieri', ico: 'becher', per: 'speziale', t: v => `Cominci ogni scontro con ${v > 1 ? '2 reagenti' : 'un reagente'} già nel becher.`, h: { inizioScontro(b, v) { for (let k = 0; k < v; k++) versa(b); } } },
  },
  ctrlz: {
    salva: { n: 'Salvataggio automatico', ico: 'floppy', per: 'sistemista', t: v => `La prima riga che scrivi a ogni turno ti dà ${2 * v} Guardia. Cresce con l'arma.`, h: { scritta(b, v) { if (b.turno < 1 || b.f.salvato) return; b.f.salvato = 1; b.dai(b.a(2) * v); } } },
    bozza: { n: 'Bozza già pronta', ico: 'forum', per: 'hacker', t: v => `Cominci ogni scontro con ${v > 1 ? '2 righe già scritte' : 'una riga già scritta'}.`, h: { inizioScontro(b, v) { for (let k = 0; k < v; k++) scrivi(b); } } },
    bug: { n: 'Bug addomesticati', ico: 'falena', per: 'acchiappabug', t: v => `I Bug capitano il ${3 * v}% in più.${v > 1 ? ' E quello che non fa niente non capita mai.' : ''}` },
  },
  tempera: {
    tela: { n: 'Tela già preparata', ico: 'modella', per: 'ritrattista', t: v => `Cominci ogni scontro con ${v > 1 ? '2 pennellate' : 'una pennellata'} già sulla tela.`, h: { inizioScontro: (b, v) => dipingi(b, b.ok(0), v) } },
    fresca: { n: 'Vernice fresca', ico: 'carminio', per: 'imbrattamuri', t: v => `Le tue creature fanno il ${12 * v}% di danni in più.` },
    cartone: { n: 'Cartoni pronti', ico: 'doratura', per: 'falsaria', t: v => `Le tue creature hanno il ${15 * v}% di vita in più.` },
  },
};
Object.assign(SCAFFALI, SCAFFALI_K, SCAFFALI_S);
Object.assign(SCAFFALI, SCAFFALI_L);
Object.assign(SCAFFALI, SCAFFALI_Q);
for (const c in SCAFFALI) for (const k in SCAFFALI[c]) SCAFFALI[c][k].id = k;
