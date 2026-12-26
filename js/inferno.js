// L'Inferno (posto 5, piani 10-12): la rata, i nemici, L'Oste di Sotto, incontri, pezzi, finali e brani. Come campanile.js: non importa niente, gli altri file vengono a prendere qui la loro parte.
import { chiusa, riprova } from './custode.js';
// La regola del posto è la rata: a ogni turno una mossa è in rosso. Non costa Fiato, costa vita, e vale la metà in più.
export const QUI = 5, MURI_QUI = 11, PIU = 1.5;
const male = (P, n) => { const v = Math.min(n, P.hp - 1); P.hp -= v; return v; }, curati = (P, n) => { const v = Math.min(P.hpMax - P.hp, Math.ceil(n)); P.hp += v; return v; }, cresci = (P, n) => { P.hpMax += n; P.hp += n; };

// ---------- la rata ----------
export const costoRata = b => Math.max(2, Math.round(b.P.hpMax * 0.04));
export function apreRata(b) { // sceglie la mossa in rosso: mai due volte di fila la stessa, e solo una che si può fare
  if (b.fine) return; const v = [['colpo', 3], ['tecnica', 3], ['mano', 2]].filter(([a]) => b.def(a) && a !== b.rata.a && !(a === 'mano' && b.g.manoRic > 0)); let r = b.caso() * v.reduce((s, x) => s + x[1], 0), a = v[0]?.[0] || 'colpo'; for (const [k, w] of v) if ((r -= w) < 0) { a = k; break; }
  b.rata = { a, f: 0 }; b.evento({ t: 'rata', a });
}
export const rossa = (b, a) => !!b.rata && b.rata.a === a && !b.rata.f && !b.inEco && b.P.hp > costoRata(b);

// ---------- il posto ----------
export const LUOGO = {
  id: 'inferno', n: 'L\'Inferno', giu: 'all\'Inferno', d: 'Trecento anni di vino rovesciato, e qualcuno che ha tenuto il conto.', amb: MURI_QUI, musica: 'inferno', boss: 'boss8', chi: ['diavoletto'], rata: 1,
  breve: ['corna', 'A ogni turno una mossa è in rosso: non costa Fiato, costa vita, e vale la metà in più.'],
  regola: ['La rata', 'Quaggiù si paga a rate. A ogni turno una delle tue mosse è in rosso: quella non costa Fiato, costa vita.', 'In cambio vale la metà in più, danni e Guardia. Una volta sola per turno, e solo se vuoi.', 'Però guardati intorno prima di pagare: a qualcuno, quaggiù, vederti pagare mette allegria.'],
};

// ---------- i nemici ----------
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];
const scegliNuovo = (b, e, voci) => { let v = voci.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = voci; let tot = 0; for (const x of v) tot += x[1]; let r = b.caso() * tot; for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; };
const cambiaIdea = (b, e, k, s, fx) => { if (chiusa(e, k)) { k = riprova(b, e, k); s = fx = ''; } if (e.int === k) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k, s, fx }); };
const DETTE = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };
const fase = (b, e, s, d) => { b.evento({ t: 'fase', s, d }); e.m.n = -1; };
const terzi = e => { const q = e.hp / e.max; return q > 0.66 ? 1 : q > 0.33 ? 2 : 3; };
const conto = b => b.foes.find(x => x.id === 'ostesotto' && x.hp > 0)?.st.conto || 0;
const righe = b => (b.foes.find(x => x.id === 'ostesotto')?.m.fase || 1) > 1 ? 2.7 : 2;
const nelTurno = (b, e, r) => { if (e.m.t !== b.turno) { e.m.t = b.turno; e.m.dt = 0; } return e.m.dt += r; }; // quanto gli hai tolto in questo turno

export const NEMICI_I = {
  diavoletto: { n: 'Diavoletto di servizio', z: 3, piccolo: 1, hp: [27, 31], d: 'Turno unico, straordinari non pagati. Se la prende con i clienti.', regola: 'Quando paghi con la vita ride, e prende Forza 2.',
    paghi(b, e, n, i) { b.potenzia(e, 'forza', 2); },
    mosse: { forchetta: { n: 'Forchettata', t: 'att', d: 10 }, pizzico: { n: 'Due pizzichi', t: 'att', d: 5, x: 2 }, coperto: { n: 'Aggiunge il coperto', t: 'mal', d: 5, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['forchetta', 5], ['pizzico', 4], ['coperto', 2]]) },
  pignatta: { n: 'La Pignatta', z: 3, hp: [52, 58], d: 'Bolle dal 1723. Nessuno ha mai avuto il coraggio di assaggiare.', regola: 'Ogni colpo che prende schizza: Brucia 3 agli altri nemici, e Brucia 1 a te. Tre schizzi al massimo per turno.',
    subito(b, e, i, r, o) { if (r <= 0 || o.f === 'stato') return; if (e.m.ts !== b.turno) { e.m.ts = b.turno; e.m.sc = 0; } if (e.m.sc >= 3) return; e.m.sc++; b.foes.forEach((x, j) => { if (x !== e && x.hp > 0) b.stato(j, 'brucia', 3); }); b.prendi('brucia', 1); },
    mosse: { mestolo: { n: 'Mestolata', t: 'att', d: 16 }, trabocca: { n: 'Trabocca', t: 'mal', d: 8, fx(b) { b.prendi('brucia', 4); } }, coperchio: { n: 'Si mette il coperchio', t: 'dif', d: 5, g: 12 } },
    scegli: (b, e) => scegliNuovo(b, e, [['mestolo', 6], ['trabocca', 3], ['coperchio', 2]]) },
  esattore: { n: 'L\'Esattore', z: 3, hp: [48, 54], d: 'Bussa sempre due volte. La seconda da dentro.', regola: 'Ogni volta che attacca si prende 8 monete. Se non ne hai abbastanza, si rifà su di te: quasi metà danni in più. Se lo stendi ridà tutto, con 10 monete di scuse.',
    morte(b, e) { const n = (e.m.preso || 0) + 10; b.P.oro += n; b.evento({ t: 'oro', n }); }, segno: (b, e) => b.P.oro < 8 ? 'sei al verde' : e.m.preso ? `ti ha preso ${e.m.preso}` : '',
    mosse: { sollecito: { n: 'Sollecito', t: 'att', d: b => b.P.oro >= 8 ? 14 : 20, fx(b, e) { prendeOro(b, e); } }, cartella: { n: 'Cartella', t: 'mal', d: 10, fx(b, e) { b.prendi('crepa', 2); prendeOro(b, e); } }, mora: { n: 'Interessi di mora', t: 'att', d: b => b.P.oro >= 8 ? 8 : 11, x: 2, fx(b, e) { prendeOro(b, e); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['sollecito', 5], ['mora', 4], ['cartella', 2]]) },
  dannato: { n: 'Quello del sasso', z: 3, hp: [62, 68], d: 'Lo spinge su da sempre. Dice che ormai gli dispiacerebbe smettere.', regola: 'Spinge il suo sasso in salita, e al terzo turno te lo fa rotolare addosso. Togligli un quarto della vita in un turno solo, e il sasso scivola giù: deve ricominciare.',
    subito(b, e, i, r) { if (r <= 0 || e.m.sciv === b.turno) return; if (nelTurno(b, e, r) >= e.max * 0.25) { e.m.sciv = b.turno; e.m.n = 0; cambiaIdea(b, e, 'spinge', 'Scivola!'); } },
    segno: (b, e) => e.int === 'rotola' ? 'è in cima' : '',
    mosse: { spinge: { n: 'Spinge', t: 'att', d: 9 }, ansima: { n: 'Ansima', t: 'att', d: 13, g: 6 }, rotola: { n: 'Lascia andare', t: 'att', d: 35 } },
    scegli: (b, e) => alt(e, 'spinge', 'ansima', 'rotola') },
  forchettone: { n: 'Forchettone', z: 3, hp: [45, 50], d: 'Gli spaghetti sono di un cliente del \'54. Era un cliente difficile.', regola: 'Ha le punte lunghe: in ogni attacco una parte del danno passa sotto la Guardia.',
    mosse: { infilza: { n: 'Infilza', t: 'att', d: 10, dice: 'Altri 6 passano sotto la Guardia.', fx(b) { b.vero(Math.round(6 * b.morso)); } }, arrotola: { n: 'Ti arrotola', t: 'mal', d: 10, fx(b) { b.prendi('appiccico', 1); } }, doppia: { n: 'Dentro e fuori', t: 'att', d: 6, x: 2, dice: 'Altri 4 passano sotto la Guardia.', fx(b) { b.vero(Math.round(4 * b.morso)); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['infilza', 5], ['doppia', 4], ['arrotola', 2]]) },
  infila: { n: 'Quello in fila', z: 3, hp: [54, 60], d: 'Ha il numero 4.302. Quando è arrivato servivano il 4.301.', regola: 'Finché c\'è qualcuno insieme a lui non è il suo turno: prende metà danni. Quando resta solo tocca a lui, e prende Forza 6.',
    riceve: (b, e, d) => b.nVivi() > 1 ? d * 0.5 : d, segno: b => b.nVivi() > 1 ? 'non è il suo turno' : 'tocca a lui',
    turno(b, e) { if (b.nVivi() > 1 || e.m.tocca) return; e.m.tocca = 1; b.dici('«Quattromilatrecentodue? Sono io!»'); b.potenzia(e, 'forza', 6); },
    mosse: { sbuffa: { n: 'Sbuffa forte', t: 'mal', d: 9, fx(b) { b.prendi('debole', 1); } }, gomito: { n: 'Gomitata', t: 'att', d: 15 }, numero: { n: 'Ricontrolla il numero', t: 'dif', d: 6, g: 11 } },
    scegli: (b, e) => scegliNuovo(b, e, [['gomito', 6], ['sbuffa', 3], ['numero', 2]]) },
  mosto: { n: 'Mosto nero', z: 3, hp: [44, 50], d: 'È la parte dei diavoli. Quella degli angeli almeno evapora.', regola: 'È liquido: i Colpi gli passano in mezzo e fanno metà danni. I malanni invece gli fanno il doppio.',
    riceve: (b, e, d, o) => o.f === 'colpo' ? d * 0.5 : o.f === 'stato' ? d * 2 : d,
    mosse: { onda: { n: 'Onda nera', t: 'att', d: 15 }, macchia: { n: 'Macchia che non viene via', t: 'mal', d: 8, fx(b) { b.prendi('muffa', 4); } }, gorgoglio: { n: 'Gorgoglio', t: 'att', d: 5, x: 3 } },
    scegli: (b, e) => scegliNuovo(b, e, [['onda', 5], ['gorgoglio', 4], ['macchia', 3]]) },

  cerbero: { n: 'Cerbero', z: 3, elite: 1, hp: [152, 162], d: 'Tre teste e un guinzaglio solo. Non fa la guardia: aspetta gli avanzi.', regola: 'Tre teste, tre morsi. A ogni terzo di vita che perde una testa si addormenta: un morso in meno, ma quelli che restano fanno molto più male.',
    segno: (b, e) => ['', 'tre teste sveglie', 'due teste sveglie', 'una testa sveglia'][terzi(e)],
    mosse: { tre: { n: 'Tre morsi', t: 'att', d: 8, x: 3 }, due: { n: 'Due morsi', t: 'att', d: 14, x: 2 }, uno: { n: 'Il morso buono', t: 'att', d: 32 }, ringhio: { n: 'Ringhiano in coro', t: 'pot', d: 7, g: 14, fx(b, e) { b.potenzia(e, 'forza', 1); } }, bava: { n: 'Bava bollente', t: 'mal', d: 12, fx(b) { b.prendi('brucia', 4); b.prendi('crepa', 1); } } },
    scegli(b, e) { const m = ['', 'tre', 'due', 'uno'][terzi(e)]; return alt(e, m, 'bava', m, 'ringhio'); } },
  notaio: { n: 'Il Notaio', z: 3, elite: 1, hp: [136, 146], d: 'Le clausole piccole le scrive lui. Quelle grandi non le ha mai lette nessuno.', regola: 'A ogni turno mette una clausola su una delle tue mosse. Se la usi lo stesso paghi la penale: 7% della vita, e la Guardia non serve.',
    nasce(b, e) { clausola(b, e); }, turno(b, e) { clausola(b, e); }, segno: (b, e) => e.m.cl ? `vietato: ${DETTE[e.m.cl]}` : '',
    tuaMossa(b, e, a) { if (a !== e.m.cl) return; b.dici('Penale.'); b.vero(Math.round(b.P.hpMax * 0.07)); },
    mosse: { timbro: { n: 'Timbro', t: 'att', d: 20 }, postilla: { n: 'Postilla', t: 'mal', d: 12, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, sigla: { n: 'Firmi qui, qui e qui', t: 'att', d: 7, x: 3 }, sigillo: { n: 'Ceralacca', t: 'dif', d: 8, g: 18 } },
    scegli: (b, e) => alt(e, 'timbro', 'postilla', 'sigla', 'sigillo') },

  ostesotto: { n: 'L\'Oste di Sotto', z: 3, boss: 1, centro: 1, hp: [600, 600], d: 'È il fratello di quello di sopra. Lui il vino lo fa buono. Il problema è quando porta il conto.', regola: 'Segna tutto: ogni tua mossa è una riga sul conto, e ogni patto che hai firmato c\'è già. Ogni tre turni lo presenta: 2 danni a riga, poi strappa il foglio. Fai poche mosse, ma buone. E prima del conto, copriti.',
    nasce(b, e) { const n = Math.min(8, b.P.patti?.d || 0); e.max = e.hp = Math.round(e.max * (1 + 0.04 * n)); e.m.patti = n; e.st.conto = Math.max(1, n); },
    tuaMossa(b, e) { b.segna(e, 'conto', (e.st.conto || 0) + 1); }, segno: (b, e) => e.int === 'conto' ? 'arriva il conto' : '',
    mosse: {
      vassoio: { n: 'Vassoiata', t: 'att', d: 21 }, giro: { n: 'Un altro giro', t: 'att', d: 8, x: 3 }, mancia: { n: 'Mancia obbligatoria', t: 'mal', d: 13, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } },
      straccio: { n: 'Passa lo straccio', t: 'pot', d: 8, g: 20, fx(b, e) { b.potenzia(e, 'forza', 2); } }, chiama: { n: 'Chiama un cameriere', t: 'evo', d: 6, g: 12, fx(b) { if (b.nVivi() < 3) b.aggiungi('diavoletto'); } },
      conto: { n: 'Il conto, prego', t: 'att', d: b => Math.round(righe(b) * Math.max(1, conto(b))), fx(b, e) { b.segna(e, 'conto', Math.max(1, e.m.patti || 0), { s: 'Conto nuovo' }); } },
    },
    scegli(b, e) {
      const f = terzi(e); if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, ...(f === 2 ? ['Aggiorna i prezzi', 'Ogni riga del conto adesso pesa quasi 3 danni. Però ti offre da bere: 1 Fiato in più a ogni turno.'] : ['Stiamo chiudendo', 'Presenta il conto ogni due turni. E chiama i camerieri.'])); }
      if (f > 1) b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1;
      return f === 1 ? alt(e, 'vassoio', 'mancia', 'conto', 'giro', 'straccio', 'conto') : f === 2 ? alt(e, 'giro', 'straccio', 'conto', 'vassoio', 'mancia', 'conto') : alt(e, b.nVivi() < 3 ? 'chiama' : 'giro', 'conto', 'vassoio', 'conto', 'giro', 'conto');
    } },
  pressa: { n: 'La Pressa', z: 3, boss: 1, hp: [600, 600], d: 'Per fare un litro servono sei chili d\'uva, o un cliente.', regola: 'Scende di un giro a ogni turno, e al quarto schiaccia. Toglile il 6% della vita in un turno solo, e risale di un giro. Quando sta per schiacciare vale ancora.',
    subito(b, e, i, r) { if (r <= 0 || e.m.su === b.turno) return; if (nelTurno(b, e, r) < e.max * 0.06) return; e.m.su = b.turno; const n = Math.max(0, (e.st.giri || 0) - 1); b.segna(e, 'giri', n, { s: 'Su!', fx: 'corda' }); if (e.int === 'schiaccia' && n < 4) { e.m.n = -1; cambiaIdea(b, e, 'spreme', 'Non ci arriva'); } },
    nasce(b, e) { e.st.giri = 1; }, segno: (b, e) => e.int === 'schiaccia' ? 'sta per schiacciare' : '',
    mosse: { spreme: { n: 'Spreme', t: 'att', d: 9, x: 2 }, schizzo: { n: 'Schizzo di mosto', t: 'mal', d: 11, fx(b) { b.prendi('muffa', 4); b.prendi('debole', 1); } }, manovella: { n: 'Gira la manovella', t: 'pot', d: 9, g: 16, fx(b, e) { b.potenzia(e, 'forza', 1); } }, denti: { n: 'Mette i denti', t: 'att', d: 19 }, schiaccia: { n: 'Schiaccia', t: 'att', d: 48, fx(b, e) { e.st.giri = 0; } } },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Ingranata la seconda', 'Adesso a volte scende di due giri.'); }
      e.st.giri = Math.min(4, (e.st.giri || 0) + (f > 1 && b.caso() < 0.4 ? 2 : 1)); if (e.st.giri >= 4) return 'schiaccia'; return f === 1 ? alt(e, 'spreme', 'schizzo', 'denti', 'manovella') : alt(e, 'denti', 'spreme', 'manovella', 'schizzo', 'denti');
    } },
  senzafondo: { n: 'La Botte Senza Fondo', z: 3, boss: 1, hp: [530, 530], d: 'La riempiono da tremila anni, con un secchiello bucato. Ha ancora sete.', regola: 'A fine turno beve metà della Guardia che ti è avanzata, e si cura del doppio. Se non ne trova beve aria: le viene il singhiozzo, e prende Debole 1. Copriti giusto, non di più.',
    segno: b => b.guardia > 0 ? `ti beve ${Math.ceil(b.guardia / 2)} Guardia` : 'berrà aria',
    turno(b, e, i) { const n = Math.ceil(b.guardia / 2); if (n > 0) { b.guardia -= n; b.evento({ t: 'spazza', n, tot: b.guardia, beve: 1 }); b.sana(e, Math.round(n * 2 * Math.max(1, b.scala * 0.22))); } else b.stato(i, 'debole', 1); },
    mosse: { rotola: { n: 'Rotola', t: 'att', d: 25 }, risucchio: { n: 'Risucchio', t: 'att', d: 8, x: 3 }, gorgo: { n: 'Gorgo', t: 'mal', d: 13, fx(b) { b.prendi('appiccico', 1); b.prendi('crepa', 1); } }, lingua: { n: 'Linguata', t: 'att', d: 19 }, sete: { n: 'Ha sete', t: 'pot', d: 8, g: 18, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Adesso ha sete davvero', 'Picchia più forte.'); b.potenzia(e, 'forza', 3); }
      return f === 1 ? alt(e, 'lingua', 'gorgo', 'rotola', 'sete') : alt(e, 'risucchio', 'rotola', 'gorgo', 'lingua', 'sete');
    } },
};
function prendeOro(b, e) { const n = Math.min(8, b.P.oro); if (n < 8) return; b.P.oro -= n; e.m.preso = (e.m.preso || 0) + n; b.evento({ t: 'oro', n: -n }); }
function clausola(b, e) { const v = ['colpo', 'tecnica', 'mano', 'incanto'].filter(a => a !== e.m.cl && b.def(a) && !(a === 'incanto' && b.inc > 1)); e.m.cl = v[Math.floor(b.caso() * v.length)] || 'colpo'; }

export const GRUPPI_I = [
  [['diavoletto', 'diavoletto'], 3, 0], [['pignatta'], 3, 0], [['esattore'], 3, 0], [['dannato'], 3, 0], [['forchettone'], 3, 0], [['mosto'], 3, 0], [['infila', 'diavoletto'], 3, 0], [['diavoletto', 'esattore'], 3, 0], [['pignatta', 'diavoletto'], 2, 0],
  [['diavoletto', 'diavoletto', 'diavoletto'], 2, 1], [['pignatta', 'forchettone'], 3, 1], [['dannato', 'diavoletto'], 3, 1], [['esattore', 'mosto'], 3, 1], [['infila', 'forchettone'], 3, 1], [['infila', 'dannato'], 2, 1], [['mosto', 'diavoletto'], 3, 1], [['esattore', 'forchettone'], 3, 1], [['pignatta', 'mosto'], 3, 1], [['infila', 'mosto'], 3, 1], [['dannato', 'esattore'], 2, 1], [['infila', 'infila'], 2, 1],
];
export const ELITE_I = [['cerbero'], ['notaio']];
export const BOSS_I = ['ostesotto', 'pressa', 'senzafondo'];

// ---------- per la difficoltà Feccia ----------
export const FORTI_I = { diavoletto: ['Il servizio non è compreso', 14], pignatta: ['Ti versa tutto addosso', 17, 'brucia', 4], esattore: ['Pignoramento', 22], dannato: ['Ti usa come zeppa', 20], forchettone: ['Al dente', 21], infila: ['Passa avanti lui', 21], mosto: ['Annata pessima', 17, 'muffa', 4], cerbero: ['Tutte e tre insieme', 28], notaio: ['Clausola finale', 26, 'crepa', 2] };
const posto = b => b.nVivi() < 3;
export const SCELTE_I = { diavoletto: ['forchetta', 'pizzico', 'coperto'], pignatta: ['mestolo', 'trabocca', 'coperchio'], esattore: ['sollecito', 'cartella', 'mora'], forchettone: ['infilza', 'arrotola', 'doppia'], infila: ['sbuffa', 'gomito', 'numero'], mosto: ['onda', 'macchia', 'gorgoglio'], cerbero: [['tre', (b, e) => terzi(e) === 1], ['due', (b, e) => terzi(e) === 2], ['uno', (b, e) => terzi(e) === 3], 'ringhio', 'bava'], notaio: ['timbro', 'postilla', 'sigla', 'sigillo'] };
export const FERMI_I = ['dannato', 'ostesotto', 'pressa', 'senzafondo'];
export const GUSTI_I = { passi: 'ostesotto notaio', lucchetto: 'notaio ostesotto', disco: 'notaio', duro: 'pressa cerbero', mezzo: 'infila pressa', bulloni: 'pressa forchettone senzafondo', tappo: 'senzafondo pignatta', piedi: 'dannato esattore', contagio: 'mosto pignatta', scrolla: 'mosto senzafondo', riccio: 'forchettone cerbero', testamento: 'diavoletto infila', anticipo: 'diavoletto cerbero', sgambetto: 'esattore dannato' };
export const INDOLI_I = { sciame: 'diavoletto', scudo: 'dannato pressa senzafondo infila' };

// ---------- i pezzi per il Dottor Innesto ----------
const D = { f: 'dono' };
export const PEZZI_I = {
  diavoletto: { n: 'Codino di diavoletto', t: 'Quando paghi con la vita, la mossa dopo fa +5 danni.', h: { perdiVita(b) { b.g.codino = 1; }, danno: (b, v, n) => b.g.codino ? n + b.pc(5) : n, dopoAzione(b) { b.g.codino = 0; } } },
  pignatta: { n: 'Fondo di pignatta', t: 'La prima volta che ti feriscono in ogni turno, tutti i nemici prendono Brucia 2.', h: { ferito(b, v, r) { if (r > 0 && !b.f.schizzo) { b.f.schizzo = 1; b.statoTutti('brucia', 2); } } } },
  esattore: { n: 'Naso da esattore', t: 'Ogni nemico che muore ti dà 5 monete.', h: { ucciso(b) { b.P.oro += 5; b.evento({ t: 'oro', n: 5 }); } } },
  dannato: { n: 'Schiena da sasso', t: 'Ogni 3 turni cominci con 14 Guardia.', h: { inizioTurno(b) { if (b.turno % 3 === 0) b.dai(14); } } },
  forchettone: { n: 'Quattro rebbi', t: 'I tuoi attacchi fanno +3 danni a chi ha Guardia.', h: { danno: (b, v, n, i) => b.foes[i]?.guardia > 0 ? n + b.pc(3) : n } },
  infila: { n: 'Il numero 4.303', t: 'Se resta un solo nemico fai +5 danni.', h: { danno: (b, v, n) => b.nVivi() === 1 ? n + b.pc(5) : n } },
  mosto: { n: 'Vena di mosto', t: 'I malanni che hai addosso fanno metà danni.', h: { malanno: (b, v, n) => n > 0 ? Math.ceil(n / 2) : n } },
  cerbero: { n: 'La testa che dorme', t: 'Il primo Colpo di ogni turno morde anche di suo: 6 danni.', h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.f.colpi === 1 && b.ok(i) >= 0) b.colpisci(b.ok(i), 6, D); } } },
  notaio: { n: 'Ceralacca del Notaio', t: 'In ogni scontro il primo malanno non ti fa niente, e ti dà 8 Guardia.', h: { resisto(b, v, n) { if (b.g.lacca) return n; b.g.lacca = 1; b.dai(8); return 1; } } },
  ostesotto: { n: 'Il grembiule di Sotto', t: 'Ogni 10 mosse presenti il conto: 24 danni a tutti i nemici.', h: { dopoAzione(b) { if (b.g.azioni % 10 === 0) b.tutti(24, D); } } },
  pressa: { n: 'Vite della Pressa', t: 'Ogni 4 turni i tuoi attacchi fanno il 60% di danni in più.', h: { danno: (b, v, n) => b.turno % 4 === 0 ? n * 1.6 : n } },
  senzafondo: { n: 'Una doga senza fondo', t: 'La Guardia che ti avanza ti cura: un terzo, a fine turno.', h: { fineTurno(b) { if (b.guardia > 2) b.cura(Math.floor(b.guardia / 3)); } } },
};

// ---------- le parole ----------
export const GLOSSARIO_I = {
  conto: ['Il conto', 'Quante righe ci sono. Ogni tua mossa ne aggiunge una, e quando lo presenta le paghi tutte insieme.'],
  giri: ['Giri', 'Di quanto è scesa. A 4 schiaccia. Se le togli tanta vita in un turno solo, risale di uno.'],
};

// ---------- gli incontri ----------
export const incontriI = ({ caso, intero, quale }) => ({
  telefono: { n: 'Il telefono rosso', dove: QUI, t: 'Squilla. Ha le corna. Squilla da prima che ci fosse la linea, e nessuno ha mai risposto.',
    s: [
      { n: 'Rispondi', e: 'Può essere una buona notizia', fa(P, R) { if (caso(R) < 0.6) return { s: '«Hai vinto», dice una voce. «Cosa?» «Boh. Guarda sotto il telefono.»', premio: { t: 'cimelio' } }; const v = male(P, Math.ceil(P.hpMax * 0.1)); return { s: `È un sondaggio. Quaranta minuti. Perdi ${v} punti vita e la voglia di avere opinioni.` }; } },
      { n: 'Chiama di sopra', e: 'La telefonata costa 25 monete. Ti mandano qualcosa giù', ago: [0, 10], puo: P => P.oro >= 25, fa(P) { P.oro -= 25; P.fiasca.n = P.fiasca.max; const n = curati(P, P.hpMax * 0.25); return { s: `Risponde l'oste. Quello buono. «Dove sei?» Glielo dici. Silenzio. Poi dal montavivande arriva una zuppa e la fiaschetta piena. Recuperi ${n} punti vita.` }; } },
      { n: 'Metti giù', e: 'Qualcuno, dall\'altra parte, ci resta male', ago: [8, 0], fa(P) { P.oro += 20; return { s: 'Clic. Un attimo di silenzio. Poi dalla fessura escono 20 monete: è il resto di tutti quelli che avevano provato prima.' }; } },
      { car: 'car', n: 'Fingi di essere il centralino', e: 'Passi la chiamata a chi vuoi tu. Il prossimo boss comincia con un quinto di vita in meno', puo: P => !P.cartello, fa(P) { P.cartello = 1; return { s: '«Resti in linea.» Lo passi al boss del piano di sotto. Quando arriverai sarà ancora al telefono, e con il mal di testa.' }; } },
      { car: 'int', n: 'Traccia la chiamata', e: 'Viene da questo piano. Scopri la mappa, e un dono raro', fa(P, R) { P.mappa.visto.fill(1); return { s: 'Tre scatti, un\'eco, una goccia che cade. Viene dalla stanza accanto. Segui il filo e trovi la cornetta, la sedia ancora calda e la bottiglia di chi chiamava.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } }; } },
    ] },
  calderone: { n: 'Zuppa del giorno', dove: QUI, t: 'Un calderone. Dentro bolle una zuppa verde, e un signore pelato fino al mento. «Non è male», dice. «Ci si abitua. Manca il sale.»',
    s: [
      { n: 'Assaggia', e: 'Recuperi il 40% della vita. Di sapore è peggio', fa(P) { const n = curati(P, P.hpMax * 0.4); return { s: `Sa di cavolo e di signore pelato. Però scalda. Recuperi ${n} punti vita.` }; } },
      { n: 'Tiralo fuori', e: 'Scotta: 14% della vita. Lui saprà come sdebitarsi', ago: [0, 24], puo: P => P.hp > P.hpMax * 0.25, fa(P) { const v = male(P, Math.ceil(P.hpMax * 0.14)); return { s: `Lo afferri sotto le ascelle, scotta, scivola, viene. Perdi ${v} punti vita. Lui si asciuga la testa, ti stringe la mano e ti lascia quello che teneva stretto lì sotto.`, premio: { t: 'boss' } }; } },
      { n: 'Metti il sale', e: 'Il cuoco approva: 45 monete', ago: [14, -6], fa(P) { P.oro += 45; return { s: '«Ecco!» dice il signore. «Ecco cosa mancava!» Dal buio applaude un cappello da cuoco, e ti lancia 45 monete.' }; } },
      { car: 'cos', n: 'Fatti il bagno', e: 'Per te è appena tiepida: vita massima +14', fa(P) { cresci(P, 14); return { s: 'Ti siedi accanto al signore. Parlate di verdure. Esci cotto al punto giusto: vita massima +14.' }; } },
      { car: 'for', n: 'Rovescia il calderone', e: 'Lui esce, il cuoco scappa e lascia tutto', ago: [0, 18], fa: () => ({ s: 'Una spinta sola. La zuppa se ne va per il corridoio, il signore ci va sopra seduto, gridando «grazie» sempre più piano. In cucina non è rimasto nessuno.', premio: { t: 'equip' } }) },
    ] },
  sportello: { n: 'Sportello 6', dove: QUI, t: 'Una grata d\'ottone, un impiegato con le corna corte, un display che dice 4.301. Prendi un numero. Il tuo è il 9.866.',
    s: [
      { n: 'Aspetta il tuo turno', e: 'Ci vuole il tempo che ci vuole: ti riposi, recuperi un terzo della vita', fa(P) { const n = curati(P, P.hpMax * 0.33); return { s: `Dormi, sogni, invecchi, ringiovanisci. Quando ti sveglia una gomitata siete ancora al 4.301. Però ti senti meglio: recuperi ${n} punti vita.` }; } },
      { n: 'Passa davanti a tutti', e: 'Due gli danno ragione, due no', ago: [12, -6], fa: (P, R) => caso(R) < 0.5 ? { s: '«Devo solo chiedere un\'informazione.» Funziona anche qui. L\'impiegato, sorpreso, ti serve.', premio: { t: 'equip' } } : { s: '«EH NO, EH», dice la fila. Tutta.', scontro: { ids: ['infila', 'infila'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R), extra: 4 } } } },
      { n: 'Presenta un reclamo', e: '30 monete di marca da bollo. Scegli una modifica per la tua arma', puo: P => P.oro >= 30, fa(P) { P.oro -= 30; return { s: 'L\'impiegato lo legge, lo timbra, ci piange un po\' sopra. Era la prima volta che qualcuno scriveva «cordiali saluti».', premio: { t: 'modifica' } }; } },
      { car: 'des', n: 'Scambia il tuo numero con il 4.302', e: 'Il signore in cappotto non se ne accorge: tocca a te', ago: [9, 0], fa: () => ({ s: 'Un inciampo, uno «scusi», due dita. Il display fa clic. 4.302. Dietro di te un signore guarda il suo biglietto a lungo.', premio: { t: 'boss' } }) },
      { car: 'sag', n: 'Leggi il cartello sopra il cartello', e: '«Lo sportello 7 è aperto»', fa: () => ({ s: 'Nessuno alza mai gli occhi. Allo sportello 7 non c\'è fila, c\'è una signora gentilissima, e un vassoio di cose mai ritirate.', premio: { t: 'cimelio' } }) },
    ] },
  ascensore: { n: 'L\'ascensore', dove: QUI, t: 'C\'è un ascensore. Sarebbe bastato dirlo prima. Il cartello dice «GUASTO», ma dalla fessura esce luce e una musichetta.',
    s: [
      { n: 'Chiamalo', e: 'Arriva. Dentro c\'è qualcuno, o qualcosa', fa(P, R) { const k = caso(R); if (k < 0.4) return { s: 'Din. Le porte si aprono. Dentro c\'è un carrello delle vivande dimenticato, con il coperchio d\'argento.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } }; if (k < 0.7) { const n = intero(R, 40, 60); P.oro += n; return { s: `Din. Dentro, uno specchio, un tappetino e ${n} monete cadute a gente a testa in giù.` }; } return { s: 'Din. Dentro sono in due, e scendono qui.', scontro: { ids: ['diavoletto', 'esattore'], tipo: 'normale', premio: { t: 'cimelio' } } }; } },
      { n: 'Prendi il cartello', e: 'Robusto, e fa scena: vita massima +8', fa(P) { cresci(P, 8); return { s: 'Te lo metti al collo. «GUASTO.» Nessuno ti chiede più niente. Vita massima +8.' }; } },
      { n: 'Usa le scale, come tutti', e: 'Qualcuno lassù apprezza la fatica', ago: [0, 9], fa(P) { const n = curati(P, 16); return { s: `La musichetta ti segue per un po'. Recuperi ${n} punti vita e la sensazione di avere ragione.` }; } },
      { car: 'int', n: 'Riparalo', e: 'Era il fusibile. Lo pagano bene: 90 monete', fa(P) { P.oro += 90; return { s: 'Un fusibile, del 1931, con una bolla d\'aria. Parte. Dal piano di sotto arriva un applauso, e 90 monete nel vano della posta.' }; } },
      { car: 'for', n: 'Apri le porte a mano', e: 'In fondo alla tromba c\'è quello che è caduto a tutti', fa: () => ({ s: 'Le porte cigolano, cedono, si scusano. In fondo alla tromba, in un mucchio alto due metri, trecento anni di roba scivolata dalle tasche.', premio: { t: 'boss' } }) },
    ] },
});

// ---------- come va a finire ----------
export const TITOLI_I = { ostesotto: 'Conto saldato', pressa: 'Fuori pressione', senzafondo: 'Basta così, grazie' };
export const FINI_I = {
  oste: {
    ostesotto: nome => `L'Oste di Sotto guarda il conto, lo gira, lo rigira. Non torna più. ${nome} paga con un sorriso e gli lascia pure la mancia. Poi risale dodici piani con una bottiglia impolverata sotto il braccio, quella buona, quella che tiene per sé. La stappa davanti all'oste. È aceto. Dal banco, una voce: «Mio fratello ha sempre avuto un pessimo palato».`,
    pressa: nome => `La Pressa si inceppa, fuma, chiede l'assistenza. L'assistenza è chiusa. ${nome} risale dodici piani, un po' più largo di prima, con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto. Spremuto a freddo.`,
    senzafondo: nome => `La Botte Senza Fondo fa un rutto che dura tre minuti, poi, per la prima volta in tremila anni, dice «no, grazie, sono a posto». ${nome} risale dodici piani con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto. Ma la botte, giù, ne ha chiesto la ricetta.`,
  },
  diva: {
    ostesotto: 'La Primadonna non ha mai pagato un conto in vita sua e non comincia oggi. L\'Oste di Sotto finisce per offrirle la cena, il camerino e un contratto. Lei lo firma con il nome dell\'Impresario. Nana risale dodici piani con la bottiglia tra i denti. È aceto. Applausi, anche da sotto.',
    pressa: 'La Primadonna si stende sulla Pressa come su un divano e chiede se per favore può fare più piano. La Pressa, imbarazzata, si ferma. Nana risale dodici piani con la bottiglia tra i denti. È aceto. Leggermente schiacciato.',
    senzafondo: 'La Primadonna canta dentro la Botte. L\'eco torna dopo un minuto, e canta meglio. Lei non la perdona: la tappa. Nana risale dodici piani con la bottiglia tra i denti. È aceto.',
  },
  dottore: {
    ostesotto: 'Il Dottor Innesto controlla il conto e trova un errore: gli hanno fatturato tre braccia, e ne ha usate quattro. L\'Oste di Sotto rimborsa la differenza e sviene. Lui risale dodici piani su tre gambe con quattro bottiglie. È tutto aceto. Il grembiule però gli sta benissimo.',
    pressa: 'Il Dottor Innesto riconosce la Pressa: l\'aveva progettata lui, per le schiene. La gira al contrario, e lei allunga. Risale dodici piani, sei centimetri più alto, con quattro bottiglie. È tutto aceto.',
    senzafondo: 'Il Dottor Innesto fa quello che nessuno aveva mai pensato di fare: le mette un fondo. Dodici punti, un cerotto. La Botte si guarda dentro e si commuove. Lui risale dodici piani con quattro bottiglie. È tutto aceto, e per una volta non perde.',
  },
  zolfo: {
    ostesotto: 'Mastro Zolfo paga il conto con una moneta di sua produzione. Dopo un minuto la moneta esplode, e con lei la cassa, il banco e il listino. Lui risale dodici piani senza sopracciglia e annuncia il risultato delle analisi: aceto. Prezzo onesto, tutto sommato.',
    pressa: 'Mastro Zolfo olia la Pressa con qualcosa che non è olio. La Pressa scivola, gira su sé stessa e si imbottiglia da sola. Lui risale dodici piani e annuncia il risultato: aceto, con sentori di ghisa.',
    senzafondo: 'Mastro Zolfo versa nella Botte un cucchiaino di polverina. «Si gonfia un po\'», avverte. Si gonfia molto. Lui risale dodici piani, gli ultimi quattro in volo, e annuncia il risultato: aceto. Frizzante.',
  },
  ctrlz: {
    ostesotto: 'Ctrl+Z apre il conto, seleziona tutto, cancella. L\'Oste di Sotto apre il cassetto delle copie. Ctrl+Z ha già svuotato anche quello. Risale dodici piani con la bottiglia. È aceto. In fondo allo scontrino c\'è scritto: «Totale: non definito».',
    pressa: 'Ctrl+Z trova il pulsante di emergenza. Era rosso, grande, in mezzo. Nessuno l\'aveva mai premuto per paura di rompere qualcosa. Risale dodici piani con la bottiglia. È aceto, compresso senza perdita di qualità.',
    senzafondo: 'Ctrl+Z capisce subito: è un ciclo infinito. Aggiunge una riga, «se piena, fermati», e la Botte si ferma. Risale dodici piani con la bottiglia. È aceto. Il commento nel codice dice: «ma chi l\'ha scritta questa?»',
  },
  tempera: {
    ostesotto: 'Madama Tempera fa un piccolo ritratto sul retro del conto. L\'Oste di Sotto lo guarda, si commuove, lo incornicia, e così il conto non lo può più presentare a nessuno. Lei risale dodici piani con la bottiglia. È aceto. Il ritratto, laggiù, è appeso sopra la cassa.',
    pressa: 'Madama Tempera ci mette sotto una tela, un\'arancia e due pomodori. La Pressa scende. «Fatto», dice lei. È il suo quadro più venduto. Risale dodici piani con la bottiglia. È aceto, ma ha lasciato una bella impronta.',
    senzafondo: 'Madama Tempera dipinge un fondo alla Botte. Bene, in prospettiva, con le doghe e tutto. La Botte ci crede, e si riempie. Lei risale dodici piani con la bottiglia. È aceto. Quasi si vede il fondo.',
  },
};
export const DOPO_I = {
  ostesotto: ['Hai conosciuto mio fratello. Gli hai lasciato la mancia? Bravo. A me no, invece.', 'Ha chiamato mio fratello. Dice che sei un cliente difficile. È la cosa più bella che gli abbia mai sentito dire.'],
  pressa: ['Ti trovo in forma. Un po\' piatta, ma in forma.', 'Senza la Pressa, laggiù, dovranno farlo coi piedi. Auguri.'],
  senzafondo: ['Hai saziato la Botte. Io ho clienti che ci provano da anni, con sé stessi.', 'Da sotto non sale più quel risucchio. Mi ero abituato: ci regolavo l\'orologio.'],
};

// ---------- la musica ----------
const base = { bpm: 108, acc: 'Em Em C B7 Em Am C B7'.split(' '), basso: '1.1.b..5.1.1.8..', goccia: ['1...8...5...8...', '....5...3...1...', '8...5...8...3...', '..1...5...8...5.'], perc: ['k..hk.t.k..hk.tt', 'k..hk.t.k.khs.ts'],
  tema: 'E4 . . G4 . . B4 . A#4 . A4 . G4 . F#4 .|E4 . . G4 . . B4 . E5 . D#5 . B4 . . .|C5 . . E5 . . G4 . C5 . B4 . A4 . G4 .|F#4 . . A4 . . D#5 . C5 . B4 . A4 . F#4 .|E5 . D#5 . E5 . B4 . G4 . B4 . E4 . . .|A4 . . C5 . . E5 . D#5 . E5 . C5 . A4 .|G4 . . C5 . . E5 . F#5 . E5 . C5 . G4 .|F#4 . A4 . C5 . D#5 . F#5 . D#5 . B4 . . .' };
export const BRANI_I = { inferno: { id: 'inferno', ...base }, boss8: { id: 'boss8', ...base, bpm: 152, boss: 1, basso: '1.1.5.1.8.1.b.5.', perc: ['k.hks.hkk.hks.hk', 'k.kks.hkk.kss.ss'],
  tema: 'E4 . E4 G4 B4 . A#4 A4 G4 . E4 . F#4 . G4 .|E4 . E4 G4 B4 . E5 . D#5 . E5 . B4 . G4 .|C5 . B4 C5 E5 . G5 . F#5 . E5 . C5 . G4 .|B4 . A4 B4 D#5 . F#5 . A5 . F#5 . D#5 . B4 .|E5 . . D#5 . . E5 . B4 . A#4 . B4 . G4 .|A4 . C5 . E5 . A5 . G5 . E5 . C5 . A4 .|C5 . E5 . G5 . C6 . B5 . G5 . E5 . C5 .|D#5 . F#5 . B5 . A5 . F#5 . D#5 . B4 . A4 .' } };
export const MURI_I = { muri: ['basalto', 'basalto', 'basalto', 'basalto2', 'basalto3', 'basalto4'], crepa: 'crepain', pav: 'ceneri', sof: 'colature', neb: [36, 6, 6], cald: [1.2, 0.92, 0.78], polv: [255, 120, 50], cose: { barile0: ['pentolino', 0.4], barile1: ['bracieri', 0.6], decoro0: ['ossa2', 0.22], decoro1: ['scontrini', 0.2], decoro2: ['candelieri', 0.34] } };
