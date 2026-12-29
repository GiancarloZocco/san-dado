// Chi lavora ancora al San Dado. Stesso formato dei nemici del gioco; in più: tutti (colpisce chiunque combatta lì), mag (passa mezza Guardia).
import { NEMICI } from './nemici.js';
import { ATL } from './atlante.js';
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];
const nuovo = (b, e, v0) => { let v = v0.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = v0; let t = 0; for (const x of v) t += x[1]; let r = b.caso() * t; for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; };
const affonda = (b, e, d, o) => !o?.finto && b.f?.d20 && b.f.att && ['colpo', 'tecnica', 'mano', 'incanto'].includes(o?.f) ? b.f.d20 < 8 ? d / 2 : b.f.d20 > 15 ? d * 1.5 : d : d; // il dado basso ci affonda, quello alto ne porta via un pezzo
Object.assign(NEMICI, {
  // Corsia
  camice: { n: 'Camice vuoto', z: 5, hp: [13, 16], d: 'Dentro non c\'è nessuno. Fa il giro visite lo stesso.', alta: 1,
    mosse: { visita: { n: 'Visita', t: 'att', d: 5 }, prelievo: { n: 'Prelievo', t: 'mal', d: 3, fx(b) { b.prendi('debole', 1); } } }, scegli: (b, e) => nuovo(b, e, [['visita', 7], ['prelievo', 3]]) },
  barella: { n: 'Barella che morde', z: 5, hp: [26, 30], d: 'Cerca qualcuno da caricare. Non importa se cammina.',
    mosse: { morde: { n: 'Morde', t: 'att', d: 7 }, rincorsa: { n: 'Prende la rincorsa', t: 'car', g: 6 }, investe: { n: 'Investe', t: 'att', d: 14 } }, scegli: (b, e) => alt(e, 'morde', 'rincorsa', 'investe') },
  inserviente: { n: 'Inserviente', z: 5, hp: [20, 24], d: 'Passa lo straccio dal 1978. Lo straccio ha vinto.',
    mosse: { straccio: { n: 'Straccio in faccia', t: 'mal', d: 3, fx(b) { b.prendi('buio', 1); } }, falce: { n: 'Falciata', t: 'att', d: 8 }, secchio: { n: 'Secchiata', t: 'mal', d: 3, fx(b) { b.prendi('appiccico', 1); } } }, scegli: (b, e) => nuovo(b, e, [['falce', 6], ['straccio', 2], ['secchio', 2]]) },
  // Mensa
  minestrone: { n: 'Minestrone', z: 5, hp: [24, 28], d: 'Ti guarda. Tutto quanto.',
    mosse: { fissa: { n: 'Ti fissa', t: 'mal', d: 3, fx(b) { b.prendi('crepa', 1); } }, schizza: { n: 'Schizza bollente', t: 'mal', d: 4, mag: 1, fx(b) { b.prendi('brucia', 3); } }, sobbolle: { n: 'Sobbolle', t: 'att', d: 9, mag: 1 } }, scegli: (b, e) => nuovo(b, e, [['sobbolle', 5], ['fissa', 3], ['schizza', 3]]) },
  sugo: { n: 'Macchia di sugo', z: 5, hp: [10, 12], d: 'Non viene via. Ci hanno provato in tre.',
    mosse: { schizzo: { n: 'Schizzo', t: 'att', d: 4 }, macchia: { n: 'Macchia', t: 'mal', d: 2, fx(b) { b.prendi('appiccico', 1); } } }, scegli: (b, e) => nuovo(b, e, [['schizzo', 7], ['macchia', 3]]) },
  macedonia: { n: 'Macedonia scaduta', z: 5, hp: [15, 18], d: 'Sei frutti. Un solo rancore.',
    mosse: { semi: { n: 'Sputa i semi', t: 'att', d: 2, x: 3 }, fermenta: { n: 'Fermenta', t: 'pot', fx(b, e) { for (const x of b.foes) if (x.hp > 0) b.potenzia(x, 'forza', 1); } } }, scegli: (b, e) => nuovo(b, e, [['semi', 7], ['fermenta', 3]]) },
  // Caldaie
  fuochista: { n: 'Fuochista', z: 5, hp: [26, 30], d: 'Aggiunge carbone. Sempre. Anche adesso.',
    mosse: { picca: { n: 'Picconata', t: 'att', d: 8 }, carica: { n: 'Accende la miccia', t: 'car', g: 5 }, botto: { n: 'Botto', t: 'att', d: 9, mag: 1, tutti: 1 } }, scegli: (b, e) => alt(e, 'picca', 'carica', 'botto') },
  // i capi
  caposala: { n: 'La Caposala', z: 5, boss: 1, hp: [86, 92], d: 'Trent\'anni di turni. Mai un permesso.', regola: 'Picchia forte e basta. Ogni tre turni passa il giro visite, e lì le prendono tutti.',
    mosse: { mannaia: { n: 'Mannaia', t: 'att', d: 14 }, dosi: { n: 'Due dosi', t: 'att', d: 7, x: 2 }, giro: { n: 'Giro visite', t: 'att', d: 9, tutti: 1 }, sgrida: { n: 'Sgridata', t: 'mal', d: 3, tutti: 1, fx(b) { b.prendi('debole', 1); } }, cartella: { n: 'Compila la cartella', t: 'dif', g: 9 } },
    scegli: (b, e) => (e.m.gi = (e.m.gi || 0) + 1) % 3 === 0 ? 'giro' : nuovo(b, e, [['mannaia', 5], ['dosi', 5], ['sgrida', 2], ['cartella', 2]]) },
  gelatina: { n: 'La Gelatina', z: 5, boss: 1, hp: [96, 104], d: 'La fanno ogni giovedì. Quella di oggi è di giovedì, 1978.', regola: 'Se il tuo dado fa meno di 8 il colpo ci affonda: metà danni. Da 16 in su ne porti via un pezzo: metà danni in più.', riceve: affonda,
    mosse: { tonfo: { n: 'Tonfo', t: 'att', d: 12 }, avvolge: { n: 'Avvolge', t: 'mal', d: 6, fx(b) { b.prendi('appiccico', 1); b.prendi('debole', 1); } }, trema: { n: 'Trema tutta', t: 'att', d: 7, tutti: 1 }, ricresce: { n: 'Ricresce', t: 'cur', fx(b, e) { b.sana(e, Math.round(7 * b.scala)); } } },
    scegli: (b, e) => e.hp * 2 < e.max && !e.m.ri ? (e.m.ri = 1, 'ricresce') : nuovo(b, e, [['tonfo', 5], ['avvolge', 3], ['trema', 4]]) },
  drago: { n: 'Il Drago', z: 5, boss: 1, hp: [90, 96], d: 'È la caldaia. Sta seduto sui risparmi dell\'ospedale.', regola: 'Il fuoco passa: la Guardia ne ferma solo metà.',
    mosse: { soffio: { n: 'Soffio', t: 'att', d: 15, mag: 1 }, vampata: { n: 'Vampata', t: 'att', d: 8, mag: 1, tutti: 1 }, brace: { n: 'Sputa brace', t: 'mal', d: 3, mag: 1, tutti: 1, fx(b) { b.prendi('brucia', 3); } }, monete: { n: 'Conta le monete', t: 'pot', g: 6, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => nuovo(b, e, [['soffio', 5], ['vampata', 4], ['brace', 3], ['monete', 2]]) },
  primario: { n: 'Il Primario', z: 5, boss: 1, hp: [118, 126], d: 'Tira i dadi dietro al paravento.', regola: 'Non vedi che cosa sta per fare. A metà vita gira il tavolo: l\'1 diventa critico e il 20 un fallimento.', paravento: 1, ribalta: 1,
    mosse: { ricetta: { n: 'Prescrive', t: 'att', d: 15 }, ricovero: { n: 'Ricovero coatto', t: 'att', d: 9, tutti: 1 }, diagnosi: { n: 'Diagnosi', t: 'mal', d: 5, tutti: 1, fx(b) { b.prendi('crepa', 1); } }, firma: { n: 'Firma', t: 'pot', g: 8, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => nuovo(b, e, [['ricetta', 5], ['ricovero', 4], ['diagnosi', 3], ['firma', 2]]) },
  // quelli piccoli, uno a testa
  tirocinante: { n: 'Il Tirocinante', z: 5, hp: [30, 34], d: 'Primo giorno. Dal 1978.', regola: 'Mena forte, come la Caposala: contro di lui serve Guardia.', mosse: { puntura: { n: 'Puntura', t: 'att', d: 8 }, foga: { n: 'Ci mette troppa foga', t: 'att', d: 12 }, scusa: { n: 'Chiede scusa', t: 'dif', g: 6 } }, scegli: (b, e) => nuovo(b, e, [['puntura', 6], ['foga', 4], ['scusa', 2]]) },
  budino: { n: 'Il Budino', z: 5, hp: [28, 32], d: 'Porzione singola.', regola: 'Come la Gelatina: col dado sotto l\'8 fai metà danni, da 16 in su metà in più.', riceve: affonda, mosse: { tonfo: { n: 'Tonfetto', t: 'att', d: 7 }, ricresce: { n: 'Ricresce', t: 'cur', fx(b, e) { b.sana(e, Math.round(3 * b.scala)); } } }, scegli: (b, e) => nuovo(b, e, [['tonfo', 8], ['ricresce', 2]]) },
  draghetto: { n: 'Il Draghetto', z: 5, hp: [27, 31], d: 'Una stufetta con delle ambizioni.', regola: 'Come il Drago: la Guardia ferma solo metà del suo fuoco.', mosse: { fiammata: { n: 'Fiammata', t: 'att', d: 8, mag: 1 }, brace: { n: 'Brace', t: 'mal', d: 3, mag: 1, fx(b) { b.prendi('brucia', 3); } } }, scegli: (b, e) => nuovo(b, e, [['fiammata', 7], ['brace', 3]]) },
});
for (const [a, b] of [['inserviente', 'prima'], ['minestrone', 'occhi'], ['sugo', 'aceto'], ['macedonia', 'feccina'], ['fuochista', 'capomastro']]) ATL.nemici[a] = ATL.nemici[b];
// chi passa dalla parte del Primario si batte con le sue armi
for (const [f, m] of [['eroe', 'Ramazzata'], ['diva', 'Tragedia'], ['dottore', 'Pistonata'], ['zolfo', 'Boccetta'], ['ctrlz', 'Riga sbagliata'], ['tempera', 'Pennellata'], ['cartomante', 'Carta storta'], ['astrologo', 'Cattivi auspici'], ['sarta', 'Zac'], ['lampionaio', 'Colpo di pertica'], ['custode', 'Mazzo in faccia']]) NEMICI['matto_' + f] = { n: 'Passato di là', z: 5, boss: 1, hp: [40, 44], d: 'È dalla parte del Primario. Battetelo e torna in sé.', nome: P => P.osp?.matto || 'Passato di là', mosse: { sua: { n: m, t: 'att', d: 10 }, amico: { n: 'Sa dove fa male', t: 'mal', d: 6, fx(b) { b.prendi('crepa', 2); } }, ride: { n: 'Ride da solo', t: 'dif', g: 8 } }, scegli: (b, e) => e.sab ? 'pensa' : nuovo(b, e, [['sua', 6], ['amico', 3], ['ride', 2]]) };
// il sabotatore: la leggendaria immaginata (un quinto di danni in meno: 14 e 10 diventano 11 e 8); «giro» colpisce tutti
for (const id in NEMICI) if (id.startsWith('matto_')) Object.assign(NEMICI[id].mosse, { legg: { n: (b, e) => e.sab, t: 'att', d: 11 }, giro: { n: 'A tutti quanti', t: 'att', d: 6, tutti: true }, pensa: { n: 'Ci pensa', t: 'mal' } });
Object.assign(NEMICI.primario.mosse, { legg: { n: (b, e) => e.sab, t: 'att', d: 14 } }); // solo per il Primario asceso
export const GRUPPI_O = {
  corsia: [['camice', 'camice'], ['inserviente', 'ratto'], ['camice', 'ratto', 'camice'], ['barella'], ['barella', 'ratto'], ['inserviente', 'camice']],
  mensa: [['lumacone', 'sugo'], ['macedonia', 'macedonia'], ['minestrone', 'sugo'], ['sugo', 'sugo', 'sugo'], ['macedonia', 'lumacone'], ['minestrone', 'macedonia']],
  caldaie: [['candelotto', 'candelotto'], ['talpa', 'ratto'], ['fuochista', 'ratto'], ['candelotto', 'talpa'], ['fuochista', 'candelotto'], ['candelotto', 'candelotto', 'candelotto']]
};
// La Custode delle Chiavi: che cosa ognuno puo' scegliere quando gli si chiude una mossa. Chi si trova tutto chiuso scuote la maniglia
import { conosci, chiusa } from './custode.js';
const SCELTE = { ratto: 'morde arraffa', lumacone: 'bava schiaccia', candelotto: 'cola testata', talpa: 'piccone scava', caposala: 'mannaia dosi giro sgrida cartella', gelatina: 'tonfo avvolge trema', drago: 'soffio vampata brace monete', primario: 'ricetta ricovero diagnosi firma' }, S1 = {};
for (const id in NEMICI) if (NEMICI[id].z === 5) S1[id] = Object.keys(NEMICI[id].mosse); for (const id in SCELTE) S1[id] = SCELTE[id].split(' ').filter(k => NEMICI[id].mosse[k]);
const forza = id => { const v = Object.values(NEMICI[id].mosse).filter(m => m.t === 'att' && typeof m.d === 'number').map(m => m.d * (typeof m.x === 'number' ? m.x : 1)); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : 6; };
for (const id in NEMICI) { const d = forza(id) * 0.5; Object.defineProperty(NEMICI[id].mosse, 'x_maniglia', { value: { n: 'Scuote la maniglia', t: 'att', d }, enumerable: false }); }
conosci(NEMICI, S1); export { chiusa };
