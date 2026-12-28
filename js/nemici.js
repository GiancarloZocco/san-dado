// I nemici. Ogni mossa: n nome, t tipo di intento, d danno, x volte, g guardia, fx effetto.
import { malanni } from './vie.js';
import { NEMICI_C, GRUPPI_C, ELITE_C, BOSS_C, QUI as CAMPANILE } from './campanile.js';
import { NEMICI_I, GRUPPI_I, ELITE_I, BOSS_I, QUI as INFERNO } from './inferno.js';
import { NEMICI_P, GRUPPI_P, ELITE_P, BOSS_P, QUI as PARADISO } from './paradiso.js';
import { NEMICI_R, GRUPPI_R, ELITE_R, BOSS_R, QUI as RIAPERTURA } from './riapertura.js';
import { NEMICI_K } from './coppia_testi.js';
import { NEMICI_S } from './sarta_testi.js';
import { NEMICI_L } from './lampionaio_testi.js';
import { chiusa, riprova } from './custode.js';
import { NEMICI_Q } from './custode_testi.js';
// Tipi: att attacco, dif difesa, pot si rinforza, mal malanno, evo chiama aiuto, car prepara un colpo grosso, cur cura, sot si nasconde.
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];           // in ordine
const scegliNuovo = (b, e, voci) => {                                          // a caso, mai tre volte di fila la stessa
  let v = voci.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = voci;
  let tot = 0; for (const x of v) tot += x[1];
  let r = b.caso() * tot; for (const x of v) if ((r -= x[1]) < 0) return x[0];
  return v[0][0];
};
const altri = (b, e) => b.foes.filter(x => x !== e && x.hp > 0);
const DIRETTE = ['colpo', 'tecnica', 'mano'];
const diverse = b => ['colpo', 'tecnica', 'mano', 'incanto'].filter(a => b.f['n_' + a]).length; // quante mosse diverse hai usato in questo turno
const uno = (b, l) => l[Math.floor(b.caso() * l.length)];
const strappo = b => Math.round(7.5 * b.scala); // quanti danni in un turno fanno cedere la vite del Torchio
const cresci = (b, n) => Math.round(n * b.scala); // cure e simili, a misura di piano
const cambiaFigura = (b, e, fig, o = {}) => { if ((e.fig || null) === fig) return; e.fig = fig; b.evento({ t: 'figura', i: b.foes.indexOf(e), fig, ...o }); };
const cuoci = (b, e) => { if (e.m.cotto || e.hp <= 0) return; e.m.cotto = 1; cambiaFigura(b, e, 'cotto', { s: 'Cotto!', fx: 'cotto' }); b.potenzia(e, 'forza', 3); };
const cambiaIdea = (b, e, k, s, fx) => { if (chiusa(e, k)) { k = riprova(b, e, k); s = fx = ''; } if (e.int === k) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k, s, fx }); };
const sparisce = (b, e) => { b.evento({ t: 'fonde', i: b.foes.indexOf(e) }); e.hp = 0; e.morto = true; if (b.scopo) b.vince(); else if (!b.nVivi() && !b.fine) { b.fine = 'vinto'; b.evento({ t: 'vinto' }); } };
const balla = (b, o) => { const B = b.banda; return !!B && B.f !== 2 && (B.p > 0 || (!!o?.finto && o.f === B.k)); }; // stai andando a tempo con la banda?
const sbanda = e => { if (e.m.scarta) e.m.scarta = 0; else e.st.schiva = 1; }; // torna a schivare, ma non due turni di fila se non l'hai toccato
const PULISCE = ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato', 'forza', 'schiva'], COLORI = ['colpo', 'tecnica', 'mano'], DETTE = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina' };
const QUATTRO = ['colpo', 'tecnica', 'mano', 'incanto'], NOMI4 = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };
function frasi(b, n) { // tutte le frasi di n note che in questo turno si possono suonare davvero
  const out = [], giro = (q, v) => { if (v.length === n) return void out.push(v); for (const a of COLORI) { if (!q.puo(a)) continue; const r = q.copia(); r.banda = null; r.senzaCrit = 1; if (r.usa(a) && !r.fine) giro(r, [...v, a]); } };
  giro(b, []); return out;
}
// n nome, d battuta, regola: come funziona davvero (si legge la prima volta che lo incontri e tenendolo premuto), segno: il cartellino sopra la sua vita.
// Le mosse del Paziente: quelle dei nemici che hai battuto, rifatte con i loro pezzi.
const presa = (e, k) => { const M = Object.values(NEMICI[e.m.pz[k]].mosse), v = [M.find(m => m.t === 'mal' && typeof m.d === 'number'), M.find(m => m.t === 'att' && typeof m.d === 'number')]; return v[k % 2] || v[1 - k % 2] || M[0]; };
const pezzo = k => ({ n: (b, e) => `${presa(e, k).n}, come ${NEMICI[e.m.pz[k]].n}`, t: 'att', d: (b, e) => presa(e, k).t === 'mal' ? 12 : presa(e, k).x > 1 ? 7 : 17, x: (b, e) => presa(e, k).t !== 'mal' && presa(e, k).x > 1 ? 3 : 1, fx(b, e, i) { presa(e, k).fx?.(b, e, i); } });

export const NEMICI = {
  // ================= LE CANTINE =================
  ratto: { n: 'Ratto di botte', z: 0, hp: [11, 14], d: 'Piccolo, unto, affamato. Raramente viene da solo.',
    mosse: { morde: { n: 'Morde', t: 'att', d: 5 }, arraffa: { n: 'Arraffa', t: 'att', d: 3, ruba: 1, fx(b) { const n = Math.min(4, b.P.oro); if (n) { b.P.oro -= n; b.evento({ t: 'oro', n: -n }); } } } },
    scegli: (b, e) => scegliNuovo(b, e, [['morde', 7], ['arraffa', 3]]) },
  nottola: { n: 'Nottola ubriaca', z: 0, hp: [10, 12], d: 'Vola storta: il primo colpo di ogni turno va a vuoto. Quasi sempre.', alta: 1,
    nasce(b, e) { e.st.schiva = 1; },
    mosse: { graffia: { n: 'Graffia', t: 'att', d: 3, x: 2, fx(b, e) { sbanda(e); } }, stride: { n: 'Stride', t: 'mal', d: 2, fx(b, e) { b.prendi('debole', 1); sbanda(e); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['graffia', 7], ['stride', 3]]) },
  botte: { n: 'Botte che morde', z: 0, hp: [23, 27], d: 'Sembrava una botte. Le botti non hanno i denti.',
    nasce(b, e) { e.guardia = Math.round(6 * b.scala); },
    mosse: { rotola: { n: 'Rotola', t: 'att', d: 9 }, chiude: { n: 'Si chiude', t: 'dif', g: 9 }, morde: { n: 'Azzanna', t: 'att', d: 6, g: 4 } },
    scegli: (b, e) => alt(e, 'rotola', 'chiude', 'morde', 'rotola') },
  lumacone: { n: 'Lumacone', z: 0, hp: [20, 24], d: 'Lento lui, lento tu: la bava ti toglie il Fiato.',
    mosse: { bava: { n: 'Bava', t: 'mal', d: 4, fx(b) { b.prendi('appiccico', 1); } }, schiaccia: { n: 'Schiaccia', t: 'att', d: 8 } },
    scegli: (b, e) => alt(e, 'bava', 'schiaccia', 'schiaccia') },
  candelotto: { n: 'Candelotto', z: 0, hp: [13, 16], d: 'Una candela con le gambe e un pessimo carattere.', immune: ['brucia'],
    mosse: { cola: { n: 'Cola cera', t: 'mal', d: 2, fx(b) { b.prendi('brucia', 4); } }, testata: { n: 'Testata', t: 'att', d: 6 } },
    scegli: (b, e) => scegliNuovo(b, e, [['cola', 5], ['testata', 5]]) },
  avventore: { n: 'Avventore', z: 0, hp: [19, 23], d: 'Un cliente dell\'osteria. È sceso a cercare il bagno nel 1954.',
    mosse: { boccale: { n: 'Boccalata', t: 'att', d: 7 }, brinda: { n: 'Brinda', t: 'pot', fx(b, e) { for (const x of b.foes) if (x.hp > 0) b.potenzia(x, 'forza', 2); } } },
    scegli: (b, e) => b.turno % 4 === 1 && e.m.ult !== 'brinda' ? 'brinda' : 'boccale' },
  ragnetto: { n: 'Ragnetto', z: 0, hp: [5, 6], d: 'È venuto con la mamma.', piccolo: 1,
    mosse: { pizzica: { n: 'Pizzica', t: 'att', d: 3 } }, scegli: () => 'pizzica' },
  garzone: { n: 'Il garzone grosso', z: 0, elite: 1, hp: [50, 56], d: 'Mandato giù a prendere una botte. È tornato a metà.',
    mosse: { alza: { n: 'Alza la mazza', t: 'car', g: 5 }, mazzata: { n: 'Mazzata', t: 'att', d: 19 }, spinta: { n: 'Spintone', t: 'mal', d: 7, fx(b) { b.prendi('debole', 1); } } },
    interrotto(b, e) { if (e.int === 'alza') e.m.n = 2; },
    scegli: (b, e) => alt(e, 'spinta', 'alza', 'mazzata') },
  ragna: { n: 'La Ragna', z: 0, elite: 1, hp: [44, 50], d: 'Tesse, aspetta, e ogni tanto fa la mamma.',
    mosse: { tela: { n: 'Ragnatela', t: 'mal', d: 4, fx(b) { b.prendi('appiccico', 1); } }, morso: { n: 'Morso velenoso', t: 'att', d: 8, fx(b) { b.prendi('muffa', 2); } }, depone: { n: 'Chiama i piccoli', t: 'evo', fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('ragnetto'); } } },
    scegli(b, e) { const p = altri(b, e).length; if (!p && e.m.ult !== 'depone') return 'depone'; return scegliNuovo(b, e, [['tela', 4], ['morso', 6]]); } },
  madre: { n: "La Madre dell'Aceto", z: 0, boss: 1, hp: [150, 150], d: 'Dimenticata in fondo a una damigiana, è cresciuta. Tanto.',
    mosse: {
      schiaffo: { n: 'Schiaffo molle', t: 'att', d: 11 },
      corrode: { n: 'Corrode', t: 'mal', d: 5, prima(b) { b.guardia = Math.floor(b.guardia / 2); }, fx(b) { b.prendi('crepa', 2); } },
      ribolle: { n: 'Ribolle', t: 'pot', g: 12, fx(b, e) { b.potenzia(e, 'forza', 2); } },
      figlia: { n: 'Si divide', t: 'evo', fx(b) { b.aggiungi('aceto'); b.aggiungi('aceto'); } },
      onda: { n: 'Onda acida', t: 'att', d: 4, x: 3 },
    },
    scegli(b, e) {
      if (e.hp < e.max * 0.6 && !e.m.diviso) { e.m.diviso = 1; return 'figlia'; }
      if (e.hp < e.max * 0.25 && e.m.diviso === 1) { e.m.diviso = 2; return 'figlia'; }
      return alt(e, 'schiaffo', 'corrode', 'onda', 'ribolle');
    } },
  aceto: { n: 'Figlia acida', z: 0, hp: [15, 18], d: 'Se la lasci stare tre turni, torna dalla mamma e la cura.', piccolo: 1,
    mosse: { schizza: { n: 'Schizza', t: 'att', d: 5 }, torna: { n: 'Torna dalla Madre', t: 'cur', fx(b, e) { const m = b.foes.find(x => x.id === 'madre' && x.hp > 0); if (m) { b.sana(m, 16); b.evento({ t: 'fonde', i: b.foes.indexOf(e) }); e.hp = 0; e.morto = true; } } } },
    scegli: (b, e) => (e.m.n = (e.m.n || 0) + 1) >= 3 && b.foes.some(x => x.id === 'madre' && x.hp > 0) ? 'torna' : 'schizza' },

  spumante: { n: 'Spumante agitato', z: 0, hp: [15, 18], d: 'Non è cattivo. È che gli sale tutto in testa.', regola: 'Ogni colpo che prende lo agita, e poi stappa più forte. Meglio un colpo grosso che tanti piccoli.',
    subito(b, e, i, d, o) { if (o.f !== 'stato') b.segna(e, 'bolle', Math.min(6, (e.st.bolle || 0) + 1)); },
    mosse: { frizza: { n: 'Frizza', t: 'mal', d: 3, fx(b) { b.prendi('debole', 1); } }, stappa: { n: 'Stappa', t: 'att', d: (b, e) => 3 + 2 * (e.st.bolle || 0), vivo: 1, fx(b, e) { b.segna(e, 'bolle', 0, { fx: 'stappa' }); } } },
    scegli: (b, e) => alt(e, 'frizza', 'stappa') },
  cacio: { n: 'Caciocavallo', z: 0, hp: [15, 18], alta: 1, d: 'Appeso a stagionare da prima che nascessi. Non ha fretta.', regola: 'Stanno legati per il collo: quello che fai a uno lo sente a metà anche l\'altro. Se uno cade, il compagno si stordisce.',
    subito(b, e, i, d) { if (b.g.corda || d < 2) return; const j = b.vivi().find(j => j !== i && b.foes[j].id === 'cacio'); if (j == null) return; b.g.corda = 1; b.colpisci(j, Math.ceil(d / 2), { f: 'corda' }); b.g.corda = 0; },
    morte(b) { for (const j of b.vivi()) if (b.foes[j].id === 'cacio') b.stordisci(j); },
    mosse: { dondola: { n: 'Dondola', t: 'att', d: 6 }, zuccata: { n: 'Zuccata doppia', t: 'att', d: 3, x: 2 } },
    scegli: (b, e) => scegliNuovo(b, e, [['dondola', 6], ['zuccata', 4]]) },
  trappola: { n: 'Trappola per topi', z: 0, hp: [17, 20], d: 'Per topi, dice. Nessuno le ha spiegato le misure.', regola: 'Quando è tesa, la prima mossa che la colpisce la fa scattare addosso a te. Brucia, Muffa e Incanti invece non la svegliano.',
    nasce(b, e) { e.st.tesa = 1; },
    subito(b, e, i, d, o) { if (!e.st.tesa || !DIRETTE.includes(o.f)) return; b.segna(e, 'tesa', 0, { s: 'Scatta!', posa: 1, fx: 'scatta' }); e.int = 'tende'; b.evento({ t: 'intento', i, k: 'tende' }); b.subisci(6, e); },
    mosse: { pizzica: { n: 'Pizzica', t: 'att', d: 6 }, tende: { n: 'Si tende di nuovo', t: 'dif', g: 3, fx(b, e) { b.segna(e, 'tesa', 1, { fx: 'ricarica' }); } } },
    scegli: () => 'pizzica' },
  ufficiale: { n: 'L\'Ufficiale giudiziario', z: 0, elite: 1, hp: [52, 58], d: 'Ha un foglio per tutto. Anche per te.', regola: 'Mette i sigilli alla Mancina e si porta via le monete. Le ridà, con gli interessi, solo quando cade.',
    segno: (b, e) => e.m.preso ? `ha ${e.m.preso} monete tue` : '',
    morte(b, e) { const n = Math.round((e.m.preso || 0) * 1.5); if (n) { b.P.oro += n; b.evento({ t: 'oro', n }); } },
    mosse: {
      notifica: { n: 'Notifica', t: 'mal', d: 6, fx(b) { b.prendi('crepa', 2); } }, timbra: { n: 'Timbra', t: 'att', d: 15 },
      sigilli: { n: 'Mette i sigilli', t: 'mal', d: 5, fx(b) { b.g.manoRic = Math.max(b.g.manoRic || 0, 2); b.evento({ t: 'sigilli' }); } },
      pignora: { n: 'Pignora', t: 'mal', d: 7, ruba: 1, fx(b, e) { const n = Math.min(14, b.P.oro); if (!n) return; b.P.oro -= n; e.m.preso = (e.m.preso || 0) + n; b.evento({ t: 'oro', n: -n }); } },
    },
    scegli: (b, e) => alt(e, 'notifica', 'timbra', 'sigilli', 'pignora', 'timbra') },
  sommelier: { n: 'Il Sommelier', z: 0, boss: 1, hp: [172, 172], d: 'Ti annusa, ti fa girare nel bicchiere, poi ti sputa.', regola: 'Vuole varietà. Tre mosse diverse nello stesso turno lo conquistano: resta Debole e con Crepa. Sempre la stessa mossa lo offende: prende Forza.',
    segno(b) { const n = diverse(b), a = b.f.azioni || 0; return n >= 3 ? 'conquistato' : n === 1 && a > 1 ? 'offeso' : `varietà ${n} su 3`; },
    turno(b, e, i) { const n = diverse(b); if (n >= 3) { b.dici(uno(b, ['«Complesso. Quasi interessante.»', '«Finale lungo. Lunghissimo.»', '«Toh. Struttura.»'])); b.stato(i, 'debole', 2); b.stato(i, 'crepa', 2); } else if (n === 1 && b.f.azioni > 1) { b.dici(uno(b, ['«Monocorde.»', '«Sa di una cosa sola.»', '«Banale. Molto banale.»'])); b.potenzia(e, 'forza', 2); } },
    mosse: {
      annusa: { n: (b) => 'Annusa: ' + (b.st.brucia ? 'sentori di bruciato' : b.st.muffa ? 'sentori di tappo' : b.P.hp * 2 < b.P.hpMax ? 'sentori di paura' : 'sentori di cantina'), t: 'mal', d: 5, fx(b) { b.prendi('crepa', 2); } },
      sputa: { n: 'Sputa', t: 'att', d: 14 }, rotea: { n: 'Ti fa roteare', t: 'att', d: 4, x: 3 },
      tagliere: { n: 'Ordina un tagliere', t: 'evo', g: 8, fx(b) { if (b.nVivi() < 3) b.aggiungi('cacio'); } },
      assaggia: { n: 'Assaggia il tagliere', t: 'cur', fx(b, e) { const c = b.foes.find(x => x.id === 'cacio' && x.hp > 0); if (c) { b.evento({ t: 'fonde', i: b.foes.indexOf(c) }); c.hp = 0; c.morto = true; b.sana(e, 22); } } },
      sciabola: { n: 'Prende la sciabola', t: 'car', g: 8 }, sciabolata: { n: 'Sciabolata allo spumante', t: 'att', d: 26, fx(b) { b.prendi('debole', 1); } },
      annata: { n: 'Cambia annata', t: 'pot', fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'sciabola') e.m.ult = '-'; },
    scegli(b, e) {
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; e.m.n = -1; b.evento({ t: 'fase', n: 2, s: '«Troppo giovane.»', d: 'Ha ordinato una bottiglia più vecchia di te.' }); return 'annata'; }
      if (e.m.ult === 'sciabola') return 'sciabolata'; if (e.m.ult2 === 'tagliere' && b.foes.some(x => x.id === 'cacio' && x.hp > 0)) return 'assaggia';
      return e.m.fase ? alt(e, 'sciabola', 'rotea', 'tagliere', 'sputa', 'annusa') : alt(e, 'annusa', 'sputa', 'tagliere', 'rotea', 'sputa');
    } },
  torchio: { n: 'Il Torchio', z: 0, boss: 1, hp: [170, 170], d: 'Stringe. È l\'unica cosa che sa fare, e la fa bene.', regola: 'A ogni turno la vite fa un giro, e al quinto pressa. Se in un turno gli fai abbastanza danni, la vite torna indietro di un giro.',
    nasce(b, e) { e.st.vite = 1; e.m.presi = 0; },
    subito(b, e, i, d) { e.m.presi = (e.m.presi || 0) + d; },
    segno: (b, e) => { const s = strappo(b); return (e.m.presi || 0) >= s ? 'la vite cede' : `danni ${e.m.presi || 0} su ${s}`; },
    turno(b, e) { const ok = (e.m.presi || 0) >= strappo(b); e.m.presi = 0; if (ok) { b.segna(e, 'vite', Math.max(0, e.st.vite - 1), { s: 'La vite cede', fx: 'vite' }); if (e.int === 'pressa') { e.int = 'stringe'; e.m.ult = 'stringe'; } } else if (e.int !== 'pressa') b.segna(e, 'vite', Math.min(5, e.st.vite + 1), { fx: 'vite' }); },
    mosse: {
      stringe: { n: 'Stringe', t: 'att', d: (b, e) => 5 + 2 * (e.st.vite || 0), vivo: 1 }, mosto: { n: 'Mosto bollente', t: 'mal', d: 5, fx(b) { b.prendi('brucia', 4); } }, vinacce: { n: 'Sputa vinacce', t: 'att', d: 4, x: 3 },
      pressa: { n: 'PRESSA', t: 'att', d: 30, fx(b, e) { b.segna(e, 'vite', 1); } }, scricchiola: { n: 'Scricchiola', t: 'pot', g: 10, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    scegli(b, e) {
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; b.evento({ t: 'fase', n: 2, s: 'Scricchiola', d: 'Uno dei due. Speriamo sia lui.' }); return 'scricchiola'; }
      return e.st.vite >= 5 ? 'pressa' : alt(e, 'stringe', 'mosto', 'vinacce', 'stringe');
    } },

  // ================= LE GROTTE =================
  fungo: { n: 'Fungo sporoso', z: 1, hp: [27, 31], d: 'Starnutisce spore. Non è allergia, è cattiveria.', regola: 'È allergico ai miscugli: la prima volta che ha addosso tre malanni diversi starnutisce, e salta il turno.', tuaMossa(b, e) { if (e.m.eccì || malanni(e) < 3) return; e.m.eccì = 1; b.dici('Il fungo starnutisce.'); b.stordisci(b.foes.indexOf(e)); }, segno: (b, e) => e.m.eccì ? '' : `${malanni(e)} malanni su 3`,
    mosse: { spora: { n: 'Spore', t: 'mal', d: 4, fx(b) { b.prendi('muffa', 3); } }, cura: { n: 'Rigenera', t: 'cur', fx(b, e) { for (const x of b.foes) if (x.hp > 0) b.sana(x, 8); } }, testata: { n: 'Cappellata', t: 'att', d: 10 } },
    scegli(b, e) { if (b.foes.some(x => x.hp > 0 && x.hp < x.max * 0.6) && e.m.ult !== 'cura' && b.caso() < 0.45) return 'cura'; return scegliNuovo(b, e, [['spora', 5], ['testata', 5]]); } },
  talpa: { n: 'Talpone minatore', z: 1, hp: [33, 38], d: 'Quando scava non lo prendi. Quando esce, prende lui te.',
    mosse: { piccone: { n: 'Picconata', t: 'att', d: 11 }, scava: { n: 'Scava', t: 'sot', fx(b, e) { b.potenzia(e, 'schiva', 3); } }, emerge: { n: 'Sbuca', t: 'att', d: 17, fx(b, e) { e.st.schiva = 0; } } },
    scegli: (b, e) => e.m.ult === 'scava' ? 'emerge' : alt(e, 'piccone', 'scava') },
  geode: { n: 'Granchio di geode', z: 1, hp: [25, 29], d: 'La sua Guardia non cala mai da sola, e chi lo tocca si taglia.', tiene: 1,
    nasce(b, e) { e.guardia = Math.round(8 * b.scala); },
    subito(b, e, i, d, o) { if (o.f === 'colpo' || o.f === 'tecnica' || o.f === 'mano') b.subisci(1, null); },
    mosse: { chela: { n: 'Chela', t: 'att', d: 9 }, cristalli: { n: 'Cresce', t: 'dif', g: 8 } },
    scegli: (b, e) => alt(e, 'chela', 'cristalli', 'chela') },
  larva: { n: 'Larva lucente', z: 1, hp: [15, 18], d: 'Carina. Luminosa. Scoppia.', piccolo: 1,
    mosse: { luccica: { n: 'Si gonfia', t: 'car' }, brilla: { n: 'Pulsa', t: 'car' }, scoppia: { n: 'Scoppia', t: 'att', d: 20, fx: sparisce } },
    interrotto(b, e) { e.m.n = Math.max(-1, (e.m.n ?? 0) - 1); },
    scegli: (b, e) => alt(e, 'luccica', 'brilla', 'scoppia') },
  stalattite: { n: 'Finta stalattite', z: 1, hp: [22, 26], d: 'Aspetta appesa da secoli. Il primo colpo è il peggiore.', alta: 1,
    mosse: { cade: { n: 'Si lascia cadere', t: 'att', d: 13 }, dondola: { n: 'Dondola', t: 'att', d: 7 }, risale: { n: 'Risale', t: 'dif', g: 8 } },
    scegli: (b, e) => alt(e, 'cade', 'dondola', 'risale') },
  spettro: { n: 'Spettro ripetente', z: 1, hp: [24, 28], d: 'Ti restituisce quello che fai: più azioni usi nel turno, più picchia.',
    mosse: { ripete: { n: 'Ripete', t: 'att', d: b => 2 + 3 * Math.min(6, b.f.azioni || 0), vivo: 1 }, lamento: { n: 'Lamento', t: 'mal', d: 5, fx(b) { b.prendi('crepa', 1); } } },
    scegli: (b, e) => alt(e, 'ripete', 'ripete', 'lamento') },
  sporina: { n: 'Sporina', z: 1, hp: [8, 10], d: 'Il figlio del Cappellaccio. Uno dei tanti.', piccolo: 1,
    mosse: { spora: { n: 'Sporetta', t: 'mal', d: 3, fx(b) { b.prendi('muffa', 1); } } }, scegli: () => 'spora' },
  cappellaccio: { n: 'Il Cappellaccio', z: 1, elite: 1, hp: [92, 100], d: 'Un porcino di due metri che ha smesso di farsi raccogliere.',
    mosse: { semina: { n: 'Semina', t: 'evo', fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('sporina'); } }, pestata: { n: 'Pestata', t: 'att', d: 14 }, nube: { n: 'Nube', t: 'mal', d: 5, fx(b) { b.prendi('muffa', 3); b.prendi('debole', 1); } } },
    scegli(b, e) { if (!altri(b, e).length && e.m.ult !== 'semina' && b.caso() < 0.7) return 'semina'; return scegliNuovo(b, e, [['pestata', 6], ['nube', 4]]); } },
  capomastro: { n: 'Il capomastro', z: 1, elite: 1, hp: [86, 94], d: 'La galleria è crollata. Lui no.',
    mosse: { miccia: { n: 'Accende la miccia', t: 'car', g: 10 }, dinamite: { n: 'Dinamite', t: 'att', d: 24 }, piccone: { n: 'Doppia picconata', t: 'att', d: 8, x: 2 }, urla: { n: 'Al lavoro!', t: 'pot', fx(b, e) { b.potenzia(e, 'forza', 3); } } },
    interrotto(b, e) { if (e.int === 'miccia') e.m.n = 2; },
    scegli: (b, e) => alt(e, 'piccone', 'miccia', 'dinamite', 'urla') },
  cecita: { n: 'Sua Cecità', z: 1, boss: 1, hp: [330, 330], d: 'Il Re dei Talponi. Non ci vede, e vuole che non ci veda nemmeno tu.',
    mosse: {
      spegne: { n: 'Spegne la lanterna', t: 'mal', d: 6, fx(b) { b.prendi('buio', 1); } },
      artigli: { n: 'Artigliata', t: 'att', d: 9, x: 2 },
      fiuta: { n: 'Fiuta la paura', t: 'mal', d: 9, fx(b) { b.prendi('crepa', 2); } },
      scava: { n: 'Scava sotto di te', t: 'sot', g: 12, fx(b, e) { b.potenzia(e, 'schiva', 2); } },
      sbuca: { n: 'Sbuca dal pavimento', t: 'att', d: 24, fx(b, e) { e.st.schiva = 0; } },
      frana: { n: 'Fa tremare il soffitto', t: 'car', fx(b, e) { b.potenzia(e, 'forza', 1); } },
      crollo: { n: 'Crollo', t: 'att', d: 31 },
    },
    interrotto(b, e) { if (e.int === 'frana') e.m.ult = '-'; },
    scegli(b, e) {
      if (e.m.ult === 'scava') return 'sbuca';
      if (e.m.ult === 'frana') return 'crollo';
      if (e.hp < e.max * 0.5) return alt(e, 'spegne', 'artigli', 'frana', 'fiuta', 'scava');
      return alt(e, 'artigli', 'fiuta', 'scava', 'spegne');
    } },

  ghiro: { n: 'Ghiro', z: 1, hp: [40, 44], d: 'Dorme da ottobre. Di che anno, non si sa.', regola: 'Dorme, e non dà fastidio a nessuno. Ma ogni tuo colpo lo sveglia un po\'. Al quarto si alza, ed è intrattabile: meglio pochi colpi, e grossi.',
    nasce(b, e) { e.st.sonno = 4; }, segno: (b, e) => e.fig ? 'sveglio' : 'dorme',
    subito(b, e, i, d, o) { if (e.fig || !DIRETTE.includes(o.f)) return; b.segna(e, 'sonno', e.st.sonno - 1, { fx: 'russa' }); if (e.st.sonno > 0) return; cambiaFigura(b, e, 'ghiro_a', { s: 'Si sveglia!', fx: 'ringhio' }); cambiaIdea(b, e, 'graffia'); },
    mosse: { russa: { n: 'Russa', t: 'cur', fx(b, e) { b.sana(e, cresci(b, 3)); } }, graffia: { n: 'Graffia tutto quello che vede', t: 'att', d: 7, x: 3 }, incisivi: { n: 'Incisivi', t: 'att', d: 19 } },
    scegli: (b, e) => !e.fig ? 'russa' : alt(e, 'incisivi', 'graffia') },
  carrello: { n: 'Carrello', z: 1, hp: [36, 40], d: 'I binari finiscono qui. Nessuno gliel\'ha detto.', regola: 'Più è carico, più fa male. Ogni colpo che prende gli fa cadere un sasso: meglio tanti colpi piccoli che uno solo grosso.',
    nasce(b, e) { e.st.carico = 6; }, subito(b, e, i, d, o) { if (o.f === 'stato' || !e.st.carico) return; b.segna(e, 'carico', e.st.carico - 1, { fx: 'sasso' }); },
    mosse: { travolge: { n: 'Ti viene addosso', t: 'att', d: (b, e) => 4 + 3 * (e.st.carico || 0), vivo: 1 }, raccoglie: { n: 'Raccoglie i sassi', t: 'dif', g: 7, fx(b, e) { b.segna(e, 'carico', Math.min(6, (e.st.carico || 0) + 4), { fx: 'sasso' }); } } },
    scegli: (b, e) => e.m.ult !== 'raccoglie' && (e.st.carico || 0) < 2 ? 'raccoglie' : 'travolge' },
  grisu: { n: 'Grisù', z: 1, alta: 1, hp: [27, 31], d: 'Non si vede, non si sente, non ha odore. Lui però ci tiene a farsi notare.', regola: 'I colpi lo attraversano, e gli fanno metà danno. Però basta una scintilla: con Brucia o con un fulmine esplode, e fa male a tutti quelli che ha intorno. Te compreso.',
    riceve: (b, e, d, o) => ['stato', 'crollo', 'scoppio', 'fulmine', 'campana'].includes(o.f) ? d : d * 0.5,
    esplode(b, e) { if (e.morto || e.hp <= 0 || b.fine) return; const i = b.foes.indexOf(e); b.evento({ t: 'botto' }); sparisce(b, e); if (!b.fine) b.tutti(cresci(b, 8), { f: 'scoppio', perf: true }); },
    scintilla(b, e) { if (e.hp <= 0 || e.morto) return; b.subisci(Math.round(6 * b.morso), null); this.esplode(b, e); }, // chi parte già con Brucia addosso scoppia alla tua prima mossa, non prima che tu possa muoverti
    infetto(b, e, k) { if (k !== 'brucia') return; if (b.g.azioni) this.scintilla(b, e); else e.m.acceso = 1; }, subito(b, e, i, d, o) { if (o.f === 'fulmine') this.scintilla(b, e); }, tuaMossa(b, e) { if (e.m.acceso) this.scintilla(b, e); }, segno: (b, e) => e.m.acceso ? 'sta per scoppiare' : '',
    mosse: { nebbia: { n: 'Ti toglie l\'aria', t: 'mal', d: 6, fx(b) { b.prendi('muffa', 2); b.prendi('appiccico', 1); } }, soffoca: { n: 'Ti entra nei polmoni', t: 'att', d: 14 } },
    scegli: (b, e) => alt(e, 'soffoca', 'nebbia') },
  pepita: { n: 'Pepita', z: 1, piccolo: 1, hp: [26, 30], d: 'Vale una fortuna, e lo sa. Per questo corre.', regola: 'Non ti attacca: scappa. Hai tre turni per prenderla. Se ci riesci sono 45 monete, se no arrivederci.',
    nasce(b, e) { e.st.ore = 3; e.st.schiva = 1; }, morte(b) { b.P.oro += 45; b.evento({ t: 'oro', n: 45 }); },
    mosse: { corre: { n: 'Corre in tondo', t: 'sot', fx(b, e) { b.segna(e, 'ore', e.st.ore - 1); if (!(e.st.schiva > 0)) b.potenzia(e, 'schiva', 1); } }, scappa: { n: 'Se la squaglia', t: 'sot', fx: sparisce } },
    scegli: (b, e) => e.st.ore > 1 ? 'corre' : 'scappa' },
  proteo: { n: 'Il Proteo Bianco', z: 1, elite: 1, hp: [84, 92], d: 'Non ci vede, non dorme, e perdere un pezzo non lo preoccupa.', regola: 'A ogni turno ricresce, a meno che non abbia addosso Brucia, Muffa o Gelo. E quando perde la coda, la coda continua a combattere per conto suo.',
    turno(b, e) { const s = e.st; if (e.hp < e.max && !(s.brucia > 0 || s.muffa > 0 || s.gelo > 0)) b.sana(e, cresci(b, 5)); },
    mosse: { frusta: { n: 'Doppia frustata', t: 'att', d: 8, x: 2 }, inghiotte: { n: 'Prova a inghiottirti', t: 'att', d: 20 }, melma: { n: 'Melma fredda', t: 'mal', d: 8, fx(b) { b.prendi('debole', 1); b.prendi('appiccico', 1); } }, stacca: { n: 'Lascia la coda', t: 'evo', g: 6, fx(b) { if (b.nVivi() < 3) b.aggiungi('coda'); } } },
    scegli(b, e) { const q = e.hp / e.max, k = q < 0.3 ? 2 : q < 0.65 ? 1 : 0; if (k > (e.m.pezzi || 0)) { e.m.pezzi = k; return 'stacca'; } return alt(e, 'frusta', 'melma', 'inghiotte'); } },
  coda: { n: 'La sua coda', z: 1, piccolo: 1, hp: [15, 18], d: 'Fa da sola. È sempre stata la parte più sveglia.',
    mosse: { sferza: { n: 'Sferza', t: 'att', d: 8 } }, scegli: () => 'sferza' },
  cristallo: { n: 'Il Cuore di Cristallo', z: 1, boss: 1, hp: [320, 320], d: 'Batte da prima dei minatori. I minatori lo sentivano.', regola: 'Ha quattro cristalli, uno per ogni tipo di mossa. Quando usi una mossa si rompe il suo. Finché ne resta uno, prende metà danni. Rotti tutti resta scoperto, e prende il doppio fino alla fine del turno dopo. Poi ricrescono.',
    nasce(b, e) { e.st.cri = b.P.incanto ? 15 : 7; e.st.gemma = b.P.incanto ? 4 : 3; }, riceve: (b, e, d) => e.st.gemma ? d * 0.5 : d * 2,
    tuaMossa(b, e, a) { const k = 1 << QUATTRO.indexOf(a); if (!(e.st.cri & k)) return; b.segna(e, 'cri', e.st.cri & ~k); b.segna(e, 'gemma', e.st.gemma - 1, { fx: 'coccio' }); if (!e.st.gemma) cambiaIdea(b, e, 'trema', 'Scoperto!', 'campana'); },
    segno: (b, e) => !e.st.gemma ? 'scoperto' : e.st.gemma > 2 ? `${e.st.gemma} cristalli` : 'manca: ' + QUATTRO.filter((a, k) => e.st.cri & 1 << k).map(a => NOMI4[a]).join(', '),
    mosse: {
      schegge: { n: 'Pioggia di schegge', t: 'att', d: 4, x: 4 }, raggio: { n: 'Raggio', t: 'att', d: 17 }, abbaglia: { n: 'Ti abbaglia', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, trema: { n: 'Trema', t: 'mal', d: 8 },
      risuona: { n: 'Comincia a risuonare', t: 'car', g: 10 }, boato: { n: 'Risonanza', t: 'att', d: 30 }, ricresce: { n: 'I cristalli ricrescono', t: 'dif', g: 8, fx(b, e) { const t = !!b.P.incanto; b.segna(e, 'cri', t ? 15 : 7); b.segna(e, 'gemma', t ? 4 : 3, { fx: 'luce' }); if (e.m.fase) b.potenzia(e, 'forza', 1); } },
    },
    interrotto(b, e) { if (e.int === 'risuona') e.m.ult = '-'; },
    scegli(b, e) {
      if (!e.st.gemma) return 'ricresce'; if (e.m.ult === 'risuona') return 'boato';
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; e.m.n = -1; b.evento({ t: 'fase', n: 2, s: 'Batte più forte', d: 'Adesso lo senti anche tu, nei denti.', fx: 'campana' }); }
      return e.m.fase ? alt(e, 'risuona', 'schegge', 'abbaglia', 'raggio') : alt(e, 'raggio', 'schegge', 'abbaglia', 'risuona');
    } },
  colonia: { n: 'La Colonia', z: 1, boss: 1, hp: [330, 330], d: 'Sono mille pipistrelli, e la pensano tutti allo stesso modo.', regola: 'I primi colpi li sente appena. Ma più gliene dai nello stesso turno, più si sfalda: ognuno fa il 12% in più di quello prima. Poi, a fine turno, si ricompone.',
    riceve: (b, e, d, o) => o.f === 'stato' ? d : d * (0.7 + 0.12 * Math.min(15, b.f.sfalda || 0)), subito(b, e, i, d, o) { if (o.f !== 'stato') b.f.sfalda = (b.f.sfalda || 0) + 1; },
    segno: b => { const k = Math.round((0.7 + 0.12 * Math.min(15, b.f.sfalda || 0)) * 100); return `prende il ${k}%`; },
    mosse: {
      nugolo: { n: 'Ti volano addosso', t: 'att', d: 3, x: 5 }, succhia: { n: 'Ti assaggiano', t: 'mal', d: 11, fx(b, e, i, presi) { if (presi > 0) b.sana(e, Math.round(presi * 2.5)); } }, morso: { n: 'Un morso solo, ma enorme', t: 'att', d: 18 },
      buio: { n: 'Coprono la lanterna', t: 'mal', d: 8, fx(b) { b.prendi('buio', 1); b.prendi('debole', 1); } }, stormo: { n: 'Prendono quota', t: 'sot', g: 8, fx(b, e) { b.potenzia(e, 'schiva', 1); } }, picchiata: { n: 'Picchiata', t: 'att', d: 9, x: 3 }, strillo: { n: 'Strillo che non senti', t: 'pot', g: 10, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 1); } },
    },
    scegli(b, e) {
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; e.m.n = -1; b.evento({ t: 'fase', n: 2, s: 'Si sono offesi', d: 'Tutti e mille, nello stesso momento.', fx: 'pipistrelli' }); return 'strillo'; }
      if (e.m.ult === 'stormo') return 'picchiata'; return e.m.fase ? alt(e, 'stormo', 'nugolo', 'succhia', 'morso') : alt(e, 'nugolo', 'morso', 'buio', 'succhia', 'stormo');
    } },

  // ================= LE FOSSE =================
  armatura: { n: 'Armatura vuota', z: 2, hp: [46, 52], d: 'Dentro non c\'è nessuno. Toglie 3 danni a ogni colpo che riceve.',
    riceve: (b, e, d, o) => o.f === 'stato' ? d : Math.max(1, d - 3),
    mosse: { fendente: { n: 'Fendente', t: 'att', d: 14 }, muro: { n: 'Testuggine', t: 'dif', g: 14 }, affondo: { n: 'Affondo', t: 'att', d: 9, x: 2 } },
    scegli: (b, e) => alt(e, 'fendente', 'muro', 'affondo') },
  monaco: { n: 'Monaco murato', z: 2, hp: [36, 42], d: 'L\'hanno murato vivo. Da allora prega contro.', regola: 'Conosce la solfa: dal terzo Colpo dello stesso turno, ogni Colpo gli fa metà danno. Le altre mosse le prende intere.', riceve: (b, e, d, o) => o.f === 'colpo' && (b.f.colpi || 0) - (b.f.att === 'colpo' ? 1 : 0) >= 2 ? d * 0.5 : d, segno: b => (b.f.colpi || 0) >= 2 ? 'Colpi a metà' : '',
    mosse: { litania: { n: 'Litania', t: 'mal', d: 6, fx(b) { b.prendi('crepa', 2); b.prendi('debole', 1); } }, balsamo: { n: 'Balsamo', t: 'cur', fx(b) { for (const x of b.foes) if (x.hp > 0) b.sana(x, 14); } }, frusta: { n: 'Flagello', t: 'att', d: 12 } },
    scegli(b, e) { if (b.foes.some(x => x.hp > 0 && x.hp < x.max * 0.55) && e.m.ult !== 'balsamo' && b.caso() < 0.5) return 'balsamo'; return scegliNuovo(b, e, [['litania', 5], ['frusta', 5]]); } },
  mascherone: { n: 'Mascherone', z: 2, hp: [42, 48], d: 'Una fontana di pietra che ha smesso di sputare acqua.', regola: 'È di pietra: gli attacchi piccoli gli fanno un terzo di danno in meno. Uno che gli toglie almeno un sesto della vita invece lo scheggia, e gli dà Crepa 2.', riceve: (b, e, d, o) => ['colpo', 'tecnica', 'mano'].includes(o.f) && d < e.max * 0.08 ? d * 0.67 : d, subito(b, e, i, r, o) { if (['colpo', 'tecnica', 'mano'].includes(o.f) && r >= e.max / 6) b.stato(i, 'crepa', 2); },
    mosse: { inspira: { n: 'Inspira', t: 'car', g: 10 }, soffio: { n: 'Soffio rovente', t: 'att', d: 26, fx(b) { b.prendi('brucia', 5); } }, morde: { n: 'Morde', t: 'att', d: 13 } },
    interrotto(b, e) { if (e.int === 'inspira') e.m.n = 2; },
    scegli: (b, e) => alt(e, 'morde', 'inspira', 'soffio') },
  ossario: { n: 'Mucchio d\'ossa', z: 2, hp: [26, 30], d: 'La prima volta che lo distruggi, si rimonta.',
    rinasce(b, e, i) { if (e.m.rifatto) return false; e.m.rifatto = 1; e.hp = Math.ceil(e.max * 0.5); e.st = {}; b.evento({ t: 'rinasce', i, hp: e.hp }); return true; },
    mosse: { ossa: { n: 'Tira ossa', t: 'att', d: 4, x: 3 }, femore: { n: 'Femorata', t: 'att', d: 12 } },
    scegli: (b, e) => scegliNuovo(b, e, [['ossa', 5], ['femore', 5]]) },
  ombra: { n: 'Ombra', z: 2, hp: [28, 32], d: 'È la tua. Solo che adesso lavora in proprio. Schiva il primo colpo di ogni turno, o quasi.',
    nasce(b, e) { e.st.schiva = 1; },
    mosse: { trafigge: { n: 'Trafigge', t: 'att', d: 15, fx(b, e) { sbanda(e); } }, avvolge: { n: 'Avvolge', t: 'mal', d: 6, fx(b, e) { b.prendi('buio', 1); b.prendi('debole', 1); sbanda(e); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['trafigge', 6], ['avvolge', 4]]) },
  occhi: { n: "Secchio d'occhi", z: 2, hp: [32, 37], d: 'Ti guardano tutti. Tu guarda da un\'altra parte.',
    mosse: { fissa: { n: 'Ti fissa', t: 'mal', d: 6, fx(b) { b.prendi('appiccico', 1); } }, lacrime: { n: 'Lacrime acide', t: 'att', d: 5, x: 3 }, sbatte: { n: 'Sbatte le palpebre', t: 'pot', g: 8, fx(b, e) { for (const x of b.foes) if (x.hp > 0) b.potenzia(x, 'forza', 2); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['fissa', 4], ['lacrime', 5], ['sbatte', 2]]) },
  boia: { n: 'Il boia di cantina', z: 2, elite: 1, hp: [150, 160], d: 'Sotto metà vita diventi il suo tipo: la mannaia fa molto più male.', regola: 'Conta i tuoi Colpi. Al quarto nello stesso turno si offende, e prende Forza 3. Tecnica, Mancina e Incanto non li conta.', tuaMossa(b, e, a) { if (a !== 'colpo' || b.f.colpi !== 4) return; b.dici('Il boia ha contato fino a quattro.'); b.potenzia(e, 'forza', 3); }, segno: b => b.f.colpi ? `${Math.min(4, b.f.colpi)} su 4` : '',
    mosse: { affila: { n: 'Affila', t: 'pot', g: 14, fx(b, e) { b.potenzia(e, 'forza', 4); } }, mannaia: { n: 'Mannaia', t: 'att', d: b => b.P.hp * 2 < b.P.hpMax ? 27 : 18, vivo: 1 }, ceppo: { n: 'Al ceppo', t: 'mal', d: 10, fx(b) { b.prendi('crepa', 3); } } },
    scegli: (b, e) => alt(e, 'ceppo', 'mannaia', 'affila', 'mannaia') },
  cera: { n: 'Gemella di cera', z: 2, elite: 1, hp: [74, 80], d: 'Se ne sciogli una, l\'altra si arrabbia sul serio.',
    morte(b, e) { for (const x of altri(b, e)) if (x.id === 'cera') { b.potenzia(x, 'forza', 7); b.sana(x, 20); } },
    mosse: { lama: { n: 'Coltellino', t: 'att', d: 11 }, giro: { n: 'Girotondo', t: 'att', d: 5, x: 2, fx(b) { b.prendi('brucia', 3); } }, canta: { n: 'Cantilena', t: 'mal', d: 4, fx(b, e) { b.prendi('debole', 1); for (const x of altri(b, e)) b.sana(x, 8); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['lama', 5], ['giro', 4], ['canta', 3]]) },
  feccina: { n: 'Feccina', z: 2, hp: [22, 26], d: 'Un grumo di fondo di botte. Il Re se la beve per curarsi.', piccolo: 1,
    mosse: { schizza: { n: 'Schizzo nero', t: 'att', d: 8 }, sporca: { n: 'Sporca', t: 'mal', d: 3, fx(b) { b.prendi('muffa', 2); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['schizza', 6], ['sporca', 4]]) },
  re: { n: 'Re Feccia', z: 2, boss: 1, hp: [600, 600], d: 'Il fondo di tutte le botti, da sempre. Porta un cerchio di ferro come corona.',
    mosse: {
      scettro: { n: 'Scettro', t: 'att', d: 17 },
      decreto: { n: 'Decreto', t: 'mal', d: 8, fx(b) { b.prendi('debole', 2); b.prendi('crepa', 2); } },
      versa: { n: 'Versa la feccia', t: 'evo', g: 14, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('feccina'); } },
      marea: { n: 'Marea nera', t: 'att', d: 7, x: 3 },
      beve: { n: 'Se le beve', t: 'cur', fx(b, e) { let n = 0; for (const x of altri(b, e)) { n += 22; b.evento({ t: 'fonde', i: b.foes.indexOf(x) }); x.hp = 0; x.morto = true; } b.sana(e, Math.max(12, n)); b.potenzia(e, 'forza', 2); } },
      brindisi: { n: 'Alza il calice', t: 'car', g: 20 },
      ultimo: { n: "L'ultimo giro", t: 'att', d: 40 },
      risveglio: { n: 'Trabocca', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = Math.floor((e.st.crepa || 0) / 2); b.potenzia(e, 'forza', 3); } },
    },
    interrotto(b, e) { if (e.int === 'brindisi') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f }); return 'risveglio'; }
      if (e.m.ult === 'brindisi') return 'ultimo';
      const amici = altri(b, e).length;
      if (e.m.ult === 'versa' || (amici && e.m.ult2 === 'versa')) return e.m.ult2 === 'versa' ? 'beve' : 'marea';
      if (f === 1) return alt(e, 'scettro', 'decreto', 'versa');
      if (f === 2) return alt(e, 'marea', 'versa', 'scettro', 'brindisi');
      return alt(e, 'brindisi', 'marea', 'decreto', 'scettro');
    } },

  lumicino: { n: 'Lumicino', z: 2, piccolo: 1, veglia: 1, immune: ['brucia'], hp: [22, 26], d: 'È sempre acceso. È per questo che qui non riposa nessuno.', regola: 'Finché brucia lui, i suoi compagni non muoiono: restano attaccati alla vita con un punto solo. Spegnilo per primo.',
    mosse: { cera: { n: 'Cera bollente', t: 'mal', d: 5, fx(b) { b.prendi('brucia', 4); } }, vampa: { n: 'Vampata', t: 'att', d: 9 } },
    scegli: (b, e) => alt(e, 'vampa', 'cera') },
  bara: { n: 'Bara con le gambe', z: 2, hp: [44, 50], d: 'È comoda. Fidati.', regola: 'Ti chiude dentro una mossa: la Tecnica, la Mancina o l\'Incanto. Per un turno non la puoi usare, poi te la ridà.',
    mosse: { inghiotte: { n: 'Si chiude con dentro qualcosa di tuo', t: 'mal', d: 9, fx(b) { const v = ['tecnica', 'mano', ...(b.P.incanto && b.inc <= 1 ? ['incanto'] : [])], a = uno(b, v); b.g.chiusa = { a, t: b.turno + 1 }; b.evento({ t: 'chiusa', a }); } }, sbatte: { n: 'Sbatte il coperchio', t: 'att', d: 8, x: 2 }, cade: { n: 'Ti cade addosso', t: 'att', d: 19 } },
    scegli: (b, e) => alt(e, 'inghiotte', 'cade', 'sbatte') },
  verme: { n: 'Verme di fossa', z: 2, hp: [42, 48], d: 'Tagliarlo a metà non è una soluzione. Di solito.', regola: 'Quando scende sotto metà vita si spezza, e diventano due. Se lo stendi con un colpo solo, no.',
    subito(b, e) { if (e.m.spezzato || e.hp * 2 > e.max || b.nVivi() > 2) return; e.m.spezzato = 1; e.max = e.hp; b.evento({ t: 'spezza', i: b.foes.indexOf(e), max: e.max }); const q = b.aggiungi('verme'); q.hp = q.max = e.hp; q.m.spezzato = 1; },
    mosse: { morde: { n: 'Morde in tondo', t: 'att', d: 13 }, tira: { n: 'Ti tira sotto', t: 'mal', d: 8, fx(b) { b.prendi('appiccico', 1); } }, rosicchia: { n: 'Rosicchia', t: 'att', d: 6, x: 2 } },
    scegli: (b, e) => scegliNuovo(b, e, [['morde', 5], ['tira', 2], ['rosicchia', 4]]) },
  lapide: { n: 'Lapide', z: 2, tiene: 1, hp: [38, 44], d: 'Sopra c\'è il tuo nome, e una data. È oggi.', regola: 'Conta alla rovescia: 3, 2, 1. A zero ti cade addosso, e fa malissimo. Poi ricomincia da capo.',
    nasce(b, e) { e.st.ore = 3; e.guardia = Math.round(7 * b.scala); },
    mosse: { aspetta: { n: 'Aspetta', t: 'car', fx(b, e) { b.segna(e, 'ore', e.st.ore - 1, { fx: 'rintocco1' }); } }, cade: { n: 'Ti cade addosso', t: 'att', d: 25, fx(b, e) { b.segna(e, 'ore', 3); } } },
    scegli: (b, e) => e.st.ore > 0 ? 'aspetta' : 'cade' },
  becchino: { n: 'Il Becchino', z: 2, elite: 1, hp: [196, 208], d: 'Prende le misure a occhio, e non sbaglia mai.', regola: 'Ti scava la fossa, un palmo a turno. Sotto metà vita ha fretta, e ne scava due. A 4 ti ci butta dentro, e perdi metà della vita che hai: la Guardia non serve. Se usi la Tecnica gli cade la pala, e la fossa torna su di un palmo.',
    tuaMossa(b, e, a) { if (a !== 'tecnica' || e.m.pala || !e.st.fossa) return; e.m.pala = 1; b.segna(e, 'fossa', e.st.fossa - 1, { s: 'Perde la pala', fx: 'cade' }); if (e.int === 'butta') cambiaIdea(b, e, 'palata'); },
    turno(b, e) { if (e.int !== 'butta') b.segna(e, 'fossa', Math.min(4, (e.st.fossa || 0) + (e.hp * 2 < e.max ? 2 : 1)), { fx: 'scava' }); },
    mosse: { palata: { n: 'Palata', t: 'att', d: 20 }, misura: { n: 'Ti prende le misure', t: 'mal', d: 9, fx(b) { b.prendi('crepa', 2); } }, terra: { n: 'Terra negli occhi', t: 'mal', d: 8, fx(b) { b.prendi('buio', 1); b.prendi('debole', 1); } }, doppia: { n: 'Doppia palata', t: 'att', d: 9, x: 2 }, butta: { n: 'Ti butta nella fossa', t: 'att', vera: b => Math.ceil(b.P.hp / 2), fx(b, e) { b.segna(e, 'fossa', 0); } } },
    scegli(b, e) { e.m.pala = 0; return e.st.fossa >= 4 ? 'butta' : alt(e, 'palata', 'misura', 'doppia', 'terra'); } },
  giudice: { n: 'Il Giudice', z: 2, boss: 1, hp: [530, 530], d: 'Colpevole. Di cosa, ci sta ancora pensando.', regola: 'A ogni turno vieta qualcosa: lo leggi sopra la sua vita. Se lo fai lo stesso arriva la multa: perdi l\'8% della vita massima, e lui prende Forza 3. Se invece rispetti tre leggi di fila perde la testa: resta Debole e con tanta Crepa.',
    leggi: { tecnica: 'vietata la Tecnica', mano: 'vietata la Mancina', incanto: 'vietato l\'Incanto', due: 'vietate più di due mosse', colpi: 'vietati due Colpi', nuda: 'vietato finire senza Guardia' },
    multa(b, e) { if (e.m.multa) return; e.m.multa = 1; const n = Math.ceil(b.P.hpMax * 0.08); b.evento({ t: 'multa', i: b.foes.indexOf(e), n: Math.min(n, b.P.hp - 1) }); b.vero(n); b.potenzia(e, 'forza', 3); b.segna(e, 'legge', 0); },
    tuaMossa(b, e, a) { const l = e.m.legge; if (l === a || l === 'due' && b.f.azioni > 2 || l === 'colpi' && b.f.colpi > 1) this.multa(b, e); },
    segno: (b, e) => e.m.multa ? 'multa!' : NEMICI.giudice.leggi[e.m.legge] || '',
    turno(b, e, i) { if (e.m.legge === 'nuda' && b.guardia <= 0) this.multa(b, e); if (e.m.multa) return; const n = (e.st.legge || 0) + 1; if (n < 3) return void b.segna(e, 'legge', n, { fx: 'timbro' }); b.segna(e, 'legge', 0); b.dici('«Innocente? Impossibile!»'); b.stato(i, 'debole', 2); b.stato(i, 'crepa', 5); },
    mosse: {
      martello: { n: 'Martelletto', t: 'att', d: 16 }, arringa: { n: 'Arringa interminabile', t: 'att', d: 4, x: 4 }, sentenza: { n: 'Sentenza', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 2); } },
      camera: { n: 'Si ritira a decidere', t: 'car', g: 16 }, condanna: { n: 'Colpevole!', t: 'att', d: 33 }, ricorso: { n: 'Respinge il ricorso', t: 'pot', g: 14, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'camera') e.m.ult = '-'; },
    scegli(b, e) {
      const v = ['tecnica', 'mano', 'due', 'colpi', 'nuda', ...(b.P.incanto && b.inc <= 1 ? ['incanto'] : [])].filter(l => l !== e.m.legge); e.m.legge = uno(b, v); e.m.multa = 0;
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; e.m.n = -1; b.evento({ t: 'fase', n: 2, s: 'Ricorso respinto', d: 'La seduta riprende. Peggio di prima.', fx: 'timbro' }); return 'ricorso'; }
      if (e.m.ult === 'camera') return 'condanna'; return e.m.fase ? alt(e, 'camera', 'arringa', 'sentenza', 'martello') : alt(e, 'martello', 'sentenza', 'arringa', 'camera');
    } },
  pozzo: { n: 'Quello del Pozzo', z: 2, boss: 1, hp: [510, 510], d: 'Prima chiedeva le monete. Adesso vuole il resto.', regola: 'Combatte con due mani. Finché ne ha una fuori, lui prende metà danni. Buttale giù tutte e due e resta scoperto: dopo due turni ne tira fuori altre.',
    nasce(b, e) { if (!e.m.mani) { e.m.mani = 1; b.aggiungi('manona', true); b.aggiungi('manona', true); } }, riceve: (b, e, d) => b.foes.some(x => x.id === 'manona' && x.hp > 0) ? d * 0.5 : d, segno: b => b.foes.some(x => x.id === 'manona' && x.hp > 0) ? '' : 'scoperto',
    mosse: {
      sputa: { n: 'Sputa acqua nera', t: 'att', d: 13 }, secchio: { n: 'Secchiata gelata', t: 'mal', d: 9, fx(b) { b.prendi('debole', 1); b.prendi('appiccico', 1); } }, monete: { n: '«Le monete»', t: 'mal', d: 8, ruba: 1, fx(b, e) { const n = Math.min(12, b.P.oro); if (n) { b.P.oro -= n; b.evento({ t: 'oro', n: -n }); } else { b.dici('«Niente? Allora faccio io.»'); b.potenzia(e, 'forza', 2); } } },
      gorgo: { n: 'L\'acqua gira', t: 'car', g: 16 }, risucchio: { n: 'Ti tira dentro', t: 'att', d: 37 }, mani: { n: 'Tira fuori le mani', t: 'evo', g: 12, fx(b, e) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('manona'); if (e.hp * 2 < e.max) b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'gorgo') e.m.ult = '-'; },
    scegli(b, e) {
      if (e.m.ult === 'gorgo') return 'risucchio'; if (!b.foes.some(x => x.id === 'manona' && x.hp > 0)) { e.m.senza = (e.m.senza || 0) + 1; if (e.m.senza > 2) { e.m.senza = 0; return 'mani'; } }
      return e.hp * 2 < e.max ? alt(e, 'gorgo', 'sputa', 'monete', 'secchio') : alt(e, 'sputa', 'secchio', 'monete');
    } },
  manona: { n: 'Manona', z: 2, hp: [36, 40], d: 'Una delle due. L\'altra è uguale, ma ce l\'ha di più con te.', gemella: 1,
    mosse: { schiaffo: { n: 'Schiaffone', t: 'att', d: 8 }, afferra: { n: 'Ti tiene fermo', t: 'mal', d: 5, fx(b) { b.prendi('appiccico', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['schiaffo', 6], ['afferra', 3]]) },

  // ================= IL TEATRINO DIETRO IL MURO =================
  impresario: { n: "L'Impresario", z: 2, elite: 1, centro: 1, hp: [215, 215], d: 'Ha scritturato tutti. Finché c\'è una Marionetta in scena, prende metà danni.',
    riceve: (b, e, d, o) => o.f !== 'stato' && b.foes.some(x => x.id === 'marionetta' && x.hp > 0) ? d * 0.5 : d,
    mosse: {
      uncino: { n: 'Fuori scena!', t: 'att', d: 17 },
      fischi: { n: 'Fischi dalla platea', t: 'mal', d: 8, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } },
      comparse: { n: 'Chiama le comparse', t: 'evo', g: 6, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('marionetta'); } },
      pomodori: { n: 'Pioggia di pomodori', t: 'att', d: 5, x: 4 },
      buio: { n: 'Buio in sala', t: 'mal', d: 10, fx(b) { b.prendi('buio', 1); } },
      clausola: { n: 'Clausola in piccolo', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } },
      tamburi: { n: 'Rullo di tamburi', t: 'car', g: 10 },
      finale: { n: 'Gran finale', t: 'att', d: 34 },
      atto: { n: 'Cambio d\'atto', t: 'pot', fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'tamburi') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: ['Primo atto', 'Secondo atto', 'Ultimo atto'][f - 1], d: f === 3 ? 'L\'Impresario non ha più pazienza.' : 'L\'Impresario cambia copione.', fx: 'applausi' }); return 'atto'; }
      if (e.m.ult === 'tamburi') return 'finale';
      if (f === 1) return alt(e, 'comparse', 'uncino', 'fischi', 'uncino');
      if (f === 2) return alt(e, 'comparse', 'pomodori', 'buio', 'uncino', 'clausola');
      return alt(e, 'tamburi', 'pomodori', 'comparse', 'uncino');
    } },
  marionetta: { n: 'Marionetta', z: 2, hp: [24, 28], d: 'Sorride perché gliel\'hanno dipinto. Finché balla lei, l\'Impresario prende metà danni.',
    mosse: { ceffone: { n: 'Ceffone di legno', t: 'att', d: 8 }, inchino: { n: 'Inchino', t: 'dif', g: 5 } },
    scegli: (b, e) => scegliNuovo(b, e, [['ceffone', 7], ['inchino', 3]]) },

  // ================= LA SALA OPERATORIA =================
  paziente: { n: 'Il Paziente', z: 1, elite: 1, cresce: [[0.8, 0.88, 1.5], [0.9, 0.86, 1.15]], hp: [178, 178], d: 'Cucito con i pezzi di quelli che hai battuto. Nessuno gli ha ancora detto quanto viene.',
    nasce(b, e) { e.m.pz = [...new Set([...(b.P.ultimi || []).filter(id => NEMICI[id] && !['larva', 'paziente'].includes(id)), 'ratto', 'botte', 'talpa'])].slice(0, 3); },
    mosse: {
      uno: pezzo(0), due: pezzo(1), tre: pezzo(2),
      ricuce: { n: 'Si ricuce', t: 'cur', g: 8, fx(b, e) { b.sana(e, Math.round(e.max * 0.06)); } },
      scossa: { n: 'Prende la scossa', t: 'car', g: 8 },
      alzati: { n: 'Alzati e cammina', t: 'att', d: 33 },
      perde: { n: 'Perde un pezzo', t: 'pot', fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'scossa') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? 'Gli cade un braccio' : 'Gli cade anche l\'altro', d: f === 2 ? 'Il Paziente non se n\'è accorto.' : 'Adesso se n\'è accorto.' }); return 'perde'; }
      if (e.m.ult === 'scossa') return 'alzati';
      if (f === 1) return alt(e, 'uno', 'due', 'tre', 'ricuce');
      if (f === 2) return alt(e, 'scossa', 'due', 'uno', 'ricuce', 'tre');
      return alt(e, 'scossa', 'uno', 'tre', 'due');
    } },

  // ================= LA GALLERIA =================
  critico: { n: 'Il Critico', z: 1, elite: 1, centro: 1, cresce: [[0.72, 0.95, 1.5], [0.92, 0.95, 1.18]], hp: [168, 168], d: 'Un occhio solo, ma enorme: gli serve per guardare tutti dall\'alto. Una volta gli è piaciuta una cosa. Era una sedia.',
    mosse: {
      stronca: { n: 'Stroncatura', t: 'att', d: 15 },
      stelle: { n: 'Cinque stelle (ironiche)', t: 'att', d: 4, x: 5 },
      sbadiglia: { n: 'Sbadiglia', t: 'mal', d: 7, fx(b) { b.prendi('debole', 2); } },
      visto: { n: '«Già visto»', t: 'mal', d: 9, prima(b) { b.guardia = Math.floor(b.guardia / 2); }, fx(b) { b.prendi('crepa', 1); } },
      giuria: { n: 'Chiama la giuria', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('stellina'); } },
      appunti: { n: 'Prende appunti', t: 'car', g: 9 },
      recensione: { n: 'Esce la recensione', t: 'att', d: 34 },
      monocolo: { n: 'Si sistema il monocolo', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'appunti') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? '«Mah.»' : '«Imbarazzante.»', d: f === 2 ? 'Ha tirato fuori la penna rossa.' : 'Non ti ha ancora guardato in faccia.' }); return 'monocolo'; }
      if (e.m.ult === 'appunti') return 'recensione';
      if (f === 1) return alt(e, 'stronca', 'sbadiglia', 'stelle', 'visto');
      if (f === 2) return alt(e, 'giuria', 'stelle', 'appunti', 'visto', 'stronca');
      return alt(e, 'appunti', 'stelle', 'stronca', 'giuria');
    } },
  stellina: { n: 'Mezza stella', z: 1, piccolo: 1, hp: [14, 17], d: 'Vale mezzo punto. Ne è fierissima.',
    mosse: { punge: { n: 'Punge', t: 'att', d: 6 }, brilla: { n: 'Brilla per dispetto', t: 'mal', d: 2, fx(b) { b.prendi('debole', 1); } } }, scegli: (b, e) => scegliNuovo(b, e, [['punge', 6], ['brilla', 3]]) },

  // ================= LA STANZA DEI SERVER =================
  bug: { n: 'Il Bug', z: 2, elite: 1, centro: 1, cresce: [[0.9, 1.3, 1.8], [1, 1.22, 1.35]], hp: [170, 170], d: 'Nove anni che nessuno lo corregge. Ha messo su casa, e una fila di figli.',
    mosse: {
      crash: { n: 'Crash', t: 'att', d: 16 },
      ciclo: { n: 'Ciclo infinito', t: 'att', d: 4, x: (b, e) => 3 + (e.m.giri || 0), fx(b, e) { e.m.giri = Math.min(4, (e.m.giri || 0) + 1); } },
      perdita: { n: 'Perdita di memoria', t: 'mal', d: 8, fx(b) { b.prendi('appiccico', 1); } },
      copia: { n: 'Copia e incolla sé stesso', t: 'evo', g: 8, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('bachino'); } },
      carica: { n: 'Aggiornamento: 99%', t: 'car', g: 10 },
      installa: { n: 'Aggiornamento installato', t: 'att', d: 34 },
      riscrive: { n: 'Si riscrive da solo', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.crepa = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'carica') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? 'Errore 1 di 0' : 'Non risponde', d: f === 2 ? 'Vuoi inviare una segnalazione?' : 'Vuoi attendere? Non serve a niente.' }); return 'riscrive'; }
      if (e.m.ult === 'carica') return 'installa';
      if (f === 1) return alt(e, 'crash', 'perdita', 'ciclo');
      if (f === 2) return alt(e, 'copia', 'ciclo', 'carica', 'perdita', 'crash');
      return alt(e, 'carica', 'ciclo', 'crash', 'copia');
    } },
  bachino: { n: 'Bachino', z: 2, piccolo: 1, hp: [15, 18], d: 'Suo figlio. Piccolo, ma già in produzione.',
    mosse: { morde: { n: 'Rosicchia', t: 'att', d: 6 }, salta: { n: 'Salta fuori', t: 'att', d: 3, x: 2 }, si: { n: 'Si nasconde', t: 'pot', fx(b, e) { e.st.schiva = 1; } } }, scegli: (b, e) => scegliNuovo(b, e, [['morde', 5], ['salta', 4], ['si', 2]]) },

  // ================= DENTRO L'ALAMBICCO =================
  cosa: { n: 'La Cosa nel becher', z: 1, elite: 1, centro: 1, cresce: [[0.55, 0.72, 1.3], [0.7, 0.72, 1.05]], hp: [165, 165], d: 'Tre spiriti mescolati da uno che non ha letto il cartello. Cambia colore, e ogni colore ha un\'idea diversa.',
    mosse: {
      rosso: { n: 'Rigurgito rosso', t: 'mal', d: 10, fx(b) { b.prendi('brucia', 5); } },
      giallo: { n: 'Scossa gialla', t: 'att', d: 7, x: 3 },
      blu: { n: 'Schizzo blu', t: 'mal', d: 12, g: 10, fx(b) { b.prendi('appiccico', 1); } },
      figlia: { n: 'Si versa', t: 'evo', g: 6, fx(b) { for (let k = b.nVivi(); k < 3; k++) b.aggiungi('goccia'); } },
      gonfia: { n: 'Si gonfia', t: 'car', g: 8 },
      botto: { n: 'Reazione a catena', t: 'att', d: 34 },
      ribolle: { n: 'Cambia colore', t: 'pot', fx(b, e) { e.st.debole = 0; e.st.brucia = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'gonfia') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? 'Fa le bolle' : 'Fa bolle grosse', d: f === 2 ? 'Non è un buon segno.' : 'È un segno pessimo.' }); return 'ribolle'; }
      if (e.m.ult === 'gonfia') return 'botto';
      if (f === 1) return alt(e, 'rosso', 'giallo', 'blu');
      if (f === 2) return alt(e, 'figlia', 'giallo', 'rosso', 'gonfia', 'blu');
      return alt(e, 'gonfia', 'giallo', 'figlia', 'rosso');
    } },
  goccia: { n: 'Goccia viva', z: 1, piccolo: 1, hp: [16, 19], d: 'È caduta dal becher. Adesso ha delle opinioni.',
    mosse: { schizza: { n: 'Schizza', t: 'att', d: 7 }, scotta: { n: 'Scotta', t: 'mal', d: 3, fx(b) { b.prendi('brucia', 2); } } }, scegli: (b, e) => scegliNuovo(b, e, [['schizza', 6], ['scotta', 4]]) },

  // ================= LA FORNACE =================
  piatto: { n: 'Piatto buono', z: 1, hp: [14, 17], alta: 1, d: 'Si usava solo con gli ospiti. Gli ospiti non sono più usciti.', regola: 'Quando si rompe diventa due cocci, e i cocci mordono.',
    morte(b) { for (let k = 0; k < 2 && b.nVivi() < 3; k++) b.aggiungi('coccio'); },
    mosse: { plana: { n: 'Plana', t: 'att', d: 9 }, posate: { n: 'Forchetta e coltello', t: 'att', d: 5, x: 2 } },
    scegli: (b, e) => scegliNuovo(b, e, [['plana', 6], ['posate', 5]]) },
  coccio: { n: 'Coccio', z: 1, piccolo: 1, hp: [6, 8], d: 'Un pezzo di qualcosa che prima era educato.',
    mosse: { taglia: { n: 'Taglia', t: 'att', d: 3, fx(b) { b.prendi('crepa', 1); } } }, scegli: () => 'taglia' },
  creta: { n: 'Uomo di creta', z: 1, hp: [20, 23], d: 'Non l\'hanno mai finito. Se n\'è accorto.', regola: 'È ancora crudo: i colpi affondano e fanno metà danno. Con Brucia, o quando si apre il forno, si cuoce: non attutisce più niente, ma picchia più forte.',
    riceve: (b, e, d, o) => e.m.cotto || o.f === 'stato' || o.f === 'forno' ? d : d * 0.5,
    infetto(b, e, k) { if (k === 'brucia') cuoci(b, e); }, forno: cuoci, segno: (b, e) => e.fig ? 'cotto' : 'crudo',
    mosse: { manata: { n: 'Manata', t: 'att', d: 10 }, rimpasta: { n: 'Si rimpasta', t: 'cur', g: 4, fx(b, e) { b.sana(e, cresci(b, 4)); } }, schiaccia: { n: 'Schiaccia', t: 'att', d: 14 } },
    scegli: (b, e) => !e.m.cotto && e.hp < e.max * 0.6 && e.m.ult !== 'rimpasta' && b.caso() < 0.6 ? 'rimpasta' : alt(e, 'manata', 'schiaccia') },
  pumo: { n: 'Pumo', z: 1, hp: [30, 34], d: 'Porta fortuna a chi lo riceve. A te l\'ha portato lui, di persona.', regola: 'Un turno sta chiuso, e ogni colpo gli fa al massimo 5 danni. Il turno dopo si apre per mordere, e prende metà danni in più.',
    riceve: (b, e, d, o) => e.fig ? d * 1.5 : o.f === 'stato' || o.f === 'forno' ? d : Math.min(5, d), segno: (b, e) => e.fig ? 'aperto' : 'chiuso',
    mosse: { chiuso: { n: 'Resta chiuso', t: 'dif', g: 4 }, morde: { n: 'Si apre e morde', t: 'att', d: 18 } },
    scegli(b, e) { const k = e.m.ult === 'morde' ? 'chiuso' : e.m.ult === 'chiuso' ? 'morde' : b.foes.indexOf(e) % 2 ? 'morde' : 'chiuso'; /* in due si danno il cambio */ cambiaFigura(b, e, k === 'morde' ? 'pumo_a' : null, { fx: k === 'morde' ? 'apre' : null }); return k; } },
  smalto: { n: 'Smalto fresco', z: 1, hp: [24, 28], d: 'Rende tutto più bello. Anche le botte che prendi.', regola: 'Smalta i compagni: il primo colpo che prendono scivola via. Conviene cominciare da lui.',
    mosse: { smalta: { n: 'Smalta tutti', t: 'pot', g: 4, fx(b, e) { const v = altri(b, e); for (const x of v.length ? v : [e]) if (!(x.st.schiva > 0)) b.potenzia(x, 'schiva', 1); } }, schizzo: { n: 'Schizzo colorato', t: 'att', d: 9 }, cola: { n: 'Ti cola addosso', t: 'mal', d: 5, fx(b) { b.prendi('appiccico', 1); } } },
    scegli: (b, e) => alt(e, 'smalta', 'schizzo', 'cola', 'schizzo') },
  tornio: { n: 'Tornio impazzito', z: 1, hp: [30, 34], d: 'L\'hanno lasciato acceso nel 1971. Nessuno ha il coraggio.', regola: 'Ogni turno gira più forte e dà un colpo in più. Se lo congeli o lo stordisci, ricomincia da capo.',
    nasce(b, e) { e.st.giri = 3; }, interrotto(b, e) { b.segna(e, 'giri', 2, { s: 'Si ferma' }); },
    mosse: { gira: { n: 'Gira', t: 'att', d: 4, x: (b, e) => e.st.giri || 2, fx(b, e) { if (e.id === 'tornio') b.segna(e, 'giri', Math.min(6, (e.st.giri || 2) + 1), { fx: 'vite' }); } } }, scegli: () => 'gira' },
  salamandra: { n: 'Salamandra', z: 1, hp: [26, 30], d: 'Vive nel fuoco. Fuori ci va in ferie.', regola: 'Il fuoco la cura invece di farle male: Brucia e il forno le ridanno vita, ma non più del 6% a turno. Con le altre cose si ferisce come tutti.',
    riceve(b, e, d, o) { if (o.k !== 'brucia' && o.f !== 'forno') return d; if (!o.finto) { if (e.m.pasto !== b.turno) { e.m.pasto = b.turno; e.m.mangiato = 0; } const n = Math.min(Math.round(d), Math.ceil(e.max * 0.06) - e.m.mangiato); if (n > 0) { e.m.mangiato += n; b.sana(e, n); } } return -1; }, // con chi vive di fuoco lo scontro non finiva più: adesso c'è un tetto a turno
    mosse: { lingua: { n: 'Lingua di fuoco', t: 'mal', d: 6, fx(b) { b.prendi('brucia', 5); } }, codata: { n: 'Codata', t: 'att', d: 12 }, brace: { n: 'Si stende sulla brace', t: 'cur', g: 5, fx(b, e) { b.sana(e, cresci(b, 4)); } } },
    scegli: (b, e) => e.hp < e.max * 0.5 && e.m.ult !== 'brace' && b.caso() < 0.5 ? 'brace' : scegliNuovo(b, e, [['lingua', 5], ['codata', 6]]) },
  capasone: { n: 'Il Capasone', z: 1, elite: 1, hp: [90, 98], d: 'Una giara da trecento litri. Vuota, e piena di sé.', regola: 'Dentro rimbomba: a fine turno ti rifà l\'ultima mossa che hai usato. Dopo la Tecnica fa malissimo, dopo la Mancina si copre soltanto.',
    tuaMossa(b, e, a) { cambiaIdea(b, e, 'eco_' + a); },
    mosse: { aspetta: { n: 'Aspetta l\'eco', t: 'att', d: 9 }, eco_colpo: { n: 'Ti rifà il Colpo', t: 'att', d: 8, x: 2 }, eco_tecnica: { n: 'Ti rifà la Tecnica', t: 'att', d: 27 }, eco_mano: { n: 'Ti rifà la Mancina', t: 'dif', g: 14 }, eco_incanto: { n: 'Ti rifà l\'Incanto', t: 'mal', d: 9, fx(b) { b.prendi('brucia', 4); b.prendi('debole', 1); } } },
    scegli: () => 'aspetta' },
  fuochista: { n: 'Il Fuochista', z: 1, elite: 1, hp: [98, 106], d: 'Butta carbone dal 1958. Nessuno gli ha detto che hanno chiuso.', regola: 'Alza il calore in fretta, e quando il forno si apre lui si cura. Tienilo basso con la Mancina, o fai prima tu.',
    forno(b, e) { b.sana(e, cresci(b, 11)); },
    mosse: { carbone: { n: 'Butta carbone', t: 'car', g: 8, fx(b) { b.scalda(2); } }, palata: { n: 'Palata', t: 'att', d: 19 }, soffia: { n: 'Soffia sulle braci', t: 'att', d: b => 5 + 3 * (b.calore || 2), vivo: 1 }, brace: { n: 'Brace addosso', t: 'mal', d: 8, fx(b) { b.prendi('brucia', 5); } } },
    scegli: (b, e) => alt(e, 'carbone', 'palata', 'soffia', 'brace') },
  servizio: { n: 'Il Servizio Buono', z: 1, boss: 1, hp: [330, 330], d: 'Si usa solo con gli ospiti. L\'ospite sei tu.', regola: 'Sono dodici pezzi e picchiano tutti insieme. Ogni pezzo che rompi è un colpo in meno per lui, ma la scheggia ti ferisce: prima di romperne, alza la Guardia.',
    nasce(b, e) { e.st.pezzi = 12; },
    subito(b, e) { const n = Math.max(1, Math.ceil(e.hp / e.max * 12)); while (e.st.pezzi > n && !b.fine) { b.segna(e, 'pezzi', e.st.pezzi - 1, { fx: 'coccio' }); b.subisci(Math.round(1.5 * b.morso), null); } },
    mosse: {
      apparecchia: { n: 'Apparecchia', t: 'att', d: 3, x: (b, e) => Math.max(2, Math.ceil((e.st.pezzi || 2) / 2)) }, te: { n: 'Tè bollente', t: 'mal', d: 8, fx(b) { b.prendi('brucia', 6); } }, vassoio: { n: 'Vassoio d\'argento', t: 'dif', g: 15 },
      gomiti: { n: '«I gomiti!»', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, solleva: { n: 'Solleva la zuppiera', t: 'car', g: 10 }, zuppiera: { n: 'Zuppiera in testa', t: 'att', d: 31 },
      cocci: { n: 'Valanga di cocci', t: 'att', d: 9, x: 3, fx(b) { b.prendi('crepa', 1); } }, trema: { n: 'Trema tutto', t: 'pot', fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'solleva') e.m.ult = '-'; },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? 'Si è rotto qualcosa' : 'Restano i cocci', d: f === 2 ? 'Era della nonna.' : 'I cocci non hanno più niente da perdere.' }); return 'trema'; }
      if (e.m.ult === 'solleva') return 'zuppiera';
      if (f === 1) return alt(e, 'apparecchia', 'te', 'apparecchia', 'gomiti'); if (f === 2) return alt(e, 'solleva', 'apparecchia', 'gomiti', 'vassoio', 'te');
      return alt(e, 'cocci', 'solleva', 'te', 'cocci');
    } },
  pumone: { n: 'Il Pumo della Fortuna', z: 1, boss: 1, hp: [305, 305], d: 'Lo mettevano sui balconi. Poi ha cominciato a mangiarsi i balconi.', regola: 'Ogni petalo chiuso gli toglie danni, e ogni colpo diretto ne apre uno. Quando è tutto aperto prende danni in più, ma morde. Poi si richiude.',
    nasce(b, e) { e.st.petali = 5; }, riceve: (b, e, d, o) => !e.st.petali ? d * 1.3 : o.f === 'stato' || o.f === 'forno' ? d * 0.6 : d * (1 - 0.13 * e.st.petali), segno: (b, e) => e.st.petali ? '' : 'aperto',
    subito(b, e, i, d, o) { if (!DIRETTE.includes(o.f) || !e.st.petali) return; b.segna(e, 'petali', e.st.petali - 1, { fx: 'apre' }); if (!e.st.petali) { cambiaFigura(b, e, 'pumone_a', { s: 'Si apre!', fx: 'rigetto' }); cambiaIdea(b, e, 'morde'); } },
    mosse: {
      radici: { n: 'Radici', t: 'att', d: 7, x: 2 }, polline: { n: 'Polline', t: 'mal', d: 7, fx(b) { b.prendi('muffa', 3); } }, fiorisce: { n: 'Fa una foglia nuova', t: 'cur', g: 6, fx(b, e) { b.sana(e, cresci(b, 5)); if (e.st.petali) b.segna(e, 'petali', Math.min(5, e.st.petali + 1)); } },
      morde: { n: 'MORDE', t: 'att', d: 22 }, assaggia: { n: 'Ti assaggia e si richiude', t: 'mal', d: 13, fx(b, e) { b.segna(e, 'petali', 5); cambiaFigura(b, e, null, { fx: 'apre' }); } }, sboccia: { n: 'Sboccia', t: 'pot', g: 12, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 3); } },
    },
    scegli(b, e) {
      if (!e.st.petali) return 'assaggia'; if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; b.evento({ t: 'fase', n: 2, s: 'Sboccia', d: 'Di solito, quando un fiore sboccia, è una bella notizia.' }); return 'sboccia'; }
      return alt(e, 'radici', 'polline', 'radici', 'fiorisce');
    } },
  forno: { n: 'Il Forno Numero Tre', z: 1, boss: 1, mangia: 1, hp: [335, 335], d: 'Gli altri due se li è mangiati.', regola: 'Il calore non si sfoga: lo mangia lui. Ogni punto gli dà danni in più, e a 6 ti inforna. La Mancina lo abbassa di 2, la Tecnica lo alza di 1.',
    tuaMossa(b, e) { if (e.int === 'inforna' && (b.calore || 0) < 6) { b.dici('Lo sportello si richiude.'); cambiaIdea(b, e, 'vampata'); } },
    mosse: {
      vampata: { n: 'Vampata', t: 'att', d: b => 7 + 2 * (b.calore || 0), vivo: 1 }, tizzoni: { n: 'Sputa tizzoni', t: 'att', d: b => 3 + Math.floor((b.calore || 0) / 2), x: 3, vivo: 1, fx(b) { b.prendi('brucia', 3); } },
      pinze: { n: 'Ti prende con le pinze', t: 'mal', d: b => 6 + (b.calore || 0), vivo: 1, fx(b) { b.prendi('appiccico', 1); } }, fumo: { n: 'Fumo negli occhi', t: 'mal', d: 7, fx(b) { b.prendi('buio', 1); b.prendi('debole', 1); } },
      inforna: { n: 'TI INFORNA', t: 'att', d: 36, fx(b) { b.scalda(-4); } }, tiraggio: { n: 'Apre il tiraggio', t: 'pot', g: 14, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); b.scalda(1); } },
    },
    scegli(b, e) {
      if ((b.calore || 0) >= 6) return 'inforna';
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3;
      if (f !== (e.m.fase || 1)) { e.m.fase = f; e.m.n = -1; b.evento({ t: 'fase', n: f, s: f === 2 ? 'Mille gradi' : 'Mille e trecento', d: f === 2 ? 'Le piastrelle vengono benissimo. Tu meno.' : 'A questa temperatura si scioglie anche la pazienza.' }); return 'tiraggio'; }
      return f === 1 ? alt(e, 'vampata', 'pinze', 'tizzoni') : alt(e, 'tizzoni', 'vampata', 'fumo', 'pinze', 'vampata');
    } },

  galletto: { n: 'Galletto', z: 1, hp: [27, 31], d: '«È l\'alba.» Lo ripete ogni tre turni, da quarant\'anni.', regola: 'Ogni tre turni canta, e canta per tutti: spariscono Guardia, Forza e malanni, i tuoi e i loro.',
    mosse: { becca: { n: 'Becca', t: 'att', d: 6, x: 2 }, speroni: { n: 'Speronata', t: 'att', d: 13 }, canta: { n: 'Canta l\'alba', t: 'mal', d: 5, fx(b) { b.guardia = 0; for (const k of [...PULISCE, 'appiccico', 'buio']) b.st[k] = 0; for (const x of b.foes) { x.guardia = 0; for (const k of PULISCE) x.st[k] = 0; } b.evento({ t: 'alba', st: { ...b.st }, foes: b.foes.map(x => ({ ...x.st })) }); } } },
    scegli: (b, e) => alt(e, 'becca', 'speroni', 'canta') },
  pignata: { n: 'Pignata', z: 1, hp: [32, 36], d: '«Dentro cuoce qualcosa. Da anni.»', regola: 'Va in pressione per due turni, poi sfiata e fa malissimo. Se la colpisci quando è al massimo sfiata subito, e ti scotti appena.',
    subito(b, e, i, d, o) { if (e.int !== 'sfiata' || !DIRETTE.includes(o.f)) return; b.segna(e, 'vapore', 0, { s: 'Sfiata!', fx: 'vapore', posa: 1 }); cambiaIdea(b, e, 'sobbolle'); b.subisci(5, e); },
    mosse: { sobbolle: { n: 'Sobbolle', t: 'att', d: 7, fx(b, e) { b.segna(e, 'vapore', 1, { fx: 'caldo' }); } }, borbotta: { n: 'Borbotta', t: 'car', g: 6, fx(b, e) { b.segna(e, 'vapore', 2, { fx: 'caldo' }); } }, sfiata: { n: 'Sfiata tutto', t: 'att', d: 27, fx(b, e) { b.prendi('brucia', 4); b.segna(e, 'vapore', 0, { fx: 'vapore' }); } } },
    scegli: (b, e) => ['sobbolle', 'borbotta', 'sfiata'][e.st.vapore || 0] },

  // ================= LA FESTA =================
  palloncino: { n: 'Palloncino', z: 1, alta: 1, hp: [19, 22], d: 'Un bambino l\'ha lasciato andare nel 1987. È tornato a chiedere perché.', regola: 'A ogni turno si gonfia, e a 4 ti scoppia addosso. Se lo buchi prima tu, scoppia addosso ai suoi: più è gonfio, più fa male.',
    nasce(b, e) { e.st.aria = 2; }, morte(b, e) { b.evento({ t: 'scoppio', i: b.foes.indexOf(e) }); b.tutti(cresci(b, 3 * (e.st.aria || 1)), { f: 'scoppio', perf: true }); },
    mosse: { rimbalza: { n: 'Ti rimbalza addosso', t: 'att', d: 6, fx(b, e) { const n = Math.min(4, (e.st.aria || 1) + 1); b.segna(e, 'aria', n, { fx: 'gonfia' }); if (n >= 3) cambiaFigura(b, e, 'palloncino_g'); } }, scoppia: { n: 'BUM', t: 'att', d: 25, fx: sparisce } },
    scegli: (b, e) => e.st.aria >= 4 ? 'scoppia' : 'rimbalza' },
  zucchero: { n: 'Zucchero filato', z: 1, hp: [21, 25], d: 'Dolcissimo. Ti si attacca e non ti lascia più.', regola: 'Guarisce il compagno messo peggio, e gli ridà tanta vita. Conviene cominciare da lui.',
    mosse: { addolcisce: { n: 'Addolcisce', t: 'cur', fx(b, e) { const v = b.foes.filter(x => x.hp > 0).sort((p, q) => p.hp / p.max - q.hp / q.max)[0]; b.sana(v, cresci(b, 9)); } }, appiccica: { n: 'Ti si appiccica', t: 'mal', d: 6, fx(b) { b.prendi('appiccico', 1); } }, stecco: { n: 'Steccata', t: 'att', d: 11 } },
    scegli: (b, e) => b.foes.some(x => x.hp > 0 && x.hp < x.max * 0.75) && e.m.ult !== 'addolcisce' ? 'addolcisce' : alt(e, 'stecco', 'appiccica') },
  pesce: { n: 'Pesce rosso', z: 1, tiene: 1, hp: [21, 25], d: 'L\'hanno vinto nel 1996, e poi se lo sono dimenticato sull\'autobus.', regola: 'Finché il sacchetto regge, morde piano. Se glielo rompi resta senz\'acqua: picchia il doppio, ma a ogni turno perde un quarto della vita.',
    nasce(b, e) { e.guardia = Math.round(8 * b.scala); }, segno: (b, e) => e.fig ? 'senz\'acqua' : '',
    subito(b, e) { if (e.fig || e.guardia > 0) return; cambiaFigura(b, e, 'pesce_a', { s: 'Splash!', fx: 'splash' }); cambiaIdea(b, e, 'morde'); },
    turno(b, e, i) { if (e.fig) b.colpisci(i, Math.ceil(e.max / 4), { f: 'asciutto', perf: true }); },
    mosse: { schizza: { n: 'Schizza', t: 'att', d: 8 }, bolle: { n: 'Fa le bolle', t: 'mal', d: 5, fx(b) { b.prendi('debole', 1); } }, morde: { n: 'Morde quello che trova', t: 'att', d: 18 } },
    scegli: (b, e) => e.fig ? 'morde' : alt(e, 'schizza', 'bolle', 'schizza') },
  orso: { n: 'Orso di peluche', z: 1, hp: [36, 40], d: 'Il primo premio. Non l\'ha mai vinto nessuno, e adesso sai perché.', regola: 'È imbottito: i tuoi colpi gli fanno metà danno. Ma se cominci il turno con la mossa che chiama la banda si mette a ballare, e per quel turno prende metà danni in più.',
    riceve: (b, e, d, o) => o.f === 'stato' || !b.banda ? d : balla(b, o) ? d * 1.5 : d * 0.5, segno: b => !b.banda ? '' : balla(b) ? 'balla' : 'imbottito',
    mosse: { abbraccio: { n: 'Abbraccio', t: 'att', d: 17 }, stringe: { n: 'Non ti molla più', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } }, sbottona: { n: 'Perde un bottone', t: 'pot', g: 5, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => alt(e, 'abbraccio', 'stringe', 'abbraccio', 'sbottona') },
  grancassa: { n: 'Grancassa', z: 1, hp: [34, 38], d: '«Il tempo lo do io. Il resto è rumore.»', regola: 'Vuole che segui la banda. Se cominci il turno con una mossa diversa da quella chiamata si arrabbia, e prende Forza 3.',
    tempo(b, e, ok) { if (!ok) b.potenzia(e, 'forza', 3); },
    mosse: { tum: { n: 'Tum tum', t: 'att', d: 6, x: 2 }, mazza: { n: 'Colpo di mazza', t: 'att', d: 15 } },
    scegli: (b, e) => alt(e, 'tum', 'mazza') },
  cavallo: { n: 'Cavallo di giostra', z: 1, hp: [34, 38], d: 'Ha girato in tondo per cinquant\'anni. Poi ha scoperto che si può andare dritti.', regola: 'Prende la rincorsa, e il turno dopo ti travolge. Prima che parta feriscilo, anche poco: inciampa, e fa molto meno male.',
    subito(b, e, i, d, o) { if (e.int === 'travolge' && d > 0 && o.f !== 'stato') cambiaIdea(b, e, 'inciampa', 'Inciampa!', 'cade'); },
    mosse: { scalcia: { n: 'Scalcia', t: 'att', d: 14 }, rincorsa: { n: 'Ti urta e prende la rincorsa', t: 'att', d: 8, g: 5 }, travolge: { n: 'Ti travolge', t: 'att', d: 28 }, inciampa: { n: 'Inciampa e ti frana addosso', t: 'att', d: 11 } },
    interrotto(b, e) { if (e.int === 'rincorsa') e.m.ult = '-'; },
    scegli: (b, e) => e.m.ult === 'rincorsa' ? 'travolge' : b.foes.indexOf(e) % 2 ? alt(e, 'scalcia', 'rincorsa') : alt(e, 'rincorsa', 'scalcia') },
  girandola: { n: 'Girandola', z: 1, hp: [23, 27], d: 'Bella, da lontano. Tu non sei lontano.', regola: 'Le sue scintille vanno dappertutto: quattro a te, e due addosso ai suoi compagni.',
    mosse: { scintille: { n: 'Scintille', t: 'att', d: 4, x: 4, fx(b, e) { for (let k = 0; k < 2; k++) { const v = altri(b, e); if (v.length) b.colpisci(b.foes.indexOf(uno(b, v)), cresci(b, 3), { f: 'scoppio' }); } } }, fischia: { n: 'Fischia e fuma', t: 'mal', d: 6, fx(b) { b.prendi('brucia', 4); } } },
    scegli: (b, e) => alt(e, 'scintille', 'fischia') },
  rosone: { n: 'Rosone', z: 1, hp: [34, 38], d: '«Giro da anni. Nessuno mi ha mai detto di fermarmi.»', regola: 'A ogni turno si accende del colore di una mossa. Quella mossa lo cura invece di ferirlo; le altre gli fanno un quarto di danni in più.',
    riceve(b, e, d, o) { if (o.f === 'stato' || o.f === 'scoppio') return d; if (o.f !== COLORI[e.st.luce - 1]) return d * 1.25; if (!o.finto) b.sana(e, Math.round(d * 0.5)); return -1; },
    cura: e => COLORI[e.st.luce - 1], segno: (b, e) => e.st.luce ? `lo cura: ${DETTE[COLORI[e.st.luce - 1]]}` : '',
    mosse: { acceca: { n: 'Ti acceca', t: 'mal', d: 7, fx(b) { b.prendi('crepa', 1); } }, ruota: { n: 'Ti ruota addosso', t: 'att', d: 7, x: 2 }, cade: { n: 'Si stacca dal palo', t: 'att', d: 15 } },
    scegli(b, e) { const v = [1, 2, 3].filter(n => n !== e.st.luce); b.segna(e, 'luce', uno(b, v), { fx: 'luce' }); return alt(e, 'ruota', 'acceca', 'cade'); } },
  autoscontro: { n: 'Autoscontro', z: 1, hp: [38, 42], d: '«Gettone inserito nel 1998. Non è mai scaduto.»', regola: 'Sa solo venirti addosso. Se la Guardia lo ferma del tutto, o se lo schivi, si schianta: si fa male da solo e salta un turno.',
    mosse: { scontro: { n: 'Scontro frontale', t: 'att', d: 14, fx(b, e, i, presi) { if (presi > 0) return; b.evento({ t: 'schianto', i }); b.colpisci(i, cresci(b, 8), { f: 'scoppio', perf: true }); b.stordisci(i); } }, retro: { n: 'Fa retromarcia', t: 'dif', g: 8 } },
    scegli: (b, e) => alt(e, 'scontro', 'scontro', 'retro') },
  pugnometro: { n: 'Il Pugnometro', z: 1, elite: 1, hp: [122, 130], d: 'Si prende i pugni di tutto il paese da quarant\'anni. Se li ricorda uno per uno.', regola: 'Segna il colpo più forte che ha preso. Se con un colpo solo batti il record suona la campana, e lui salta il turno. Ma dopo il record sale ancora: la prossima volta devi fare parecchio di più.',
    nasce(b, e) { e.st.record = Math.round(6 * b.scala); },
    subito(b, e, i, d, o) { if (!DIRETTE.includes(o.f) || d <= e.st.record || e.m.suona) return; e.m.suona = 1; b.segna(e, 'record', Math.round(d * 1.25), { s: 'Record!', fx: 'campana', posa: 1 }); b.stordisci(i); },
    mosse: { pugno: { n: 'Te lo restituisce', t: 'att', d: 24 }, doppio: { n: 'Uno-due', t: 'att', d: 12, x: 2 }, ride: { n: 'Ti ride in faccia', t: 'pot', g: 6, fx(b, e) { b.potenzia(e, 'forza', 3); } }, gettone: { n: 'Vuole un altro gettone', t: 'mal', d: 13, ruba: 1, fx(b) { b.prendi('debole', 1); const n = Math.min(8, b.P.oro); if (n) { b.P.oro -= n; b.evento({ t: 'oro', n: -n }); } } } },
    scegli(b, e) { e.m.suona = 0; return alt(e, 'pugno', 'gettone', 'doppio', 'ride'); } },
  riffa: { n: 'La Riffa', z: 1, elite: 1, hp: [120, 128], d: 'Tutti i biglietti vincono. Quasi sempre vince lei.', regola: 'A ogni turno estrae un biglietto, e fa quello che c\'è scritto. Ogni volta che usi la Mancina ne estrae un altro: può andarti meglio, oppure molto peggio.',
    pesca(b, e) { const v = [['prosciutto', 4], ['pentole', 4], ['bambola', 3.4], ['ritenta', 1.7], ['vinto', 1.2]].filter(x => x[0] !== e.m.ult && !(x[0] === 'vinto' && e.m.vinto > 1)); let r = b.caso() * v.reduce((n, x) => n + x[1], 0); for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; },
    tuaMossa(b, e, a) { if (a === 'mano') cambiaIdea(b, e, this.pesca(b, e), 'Un altro!', 'biglietto'); },
    mosse: {
      prosciutto: { n: 'Primo premio: un prosciutto in testa', t: 'att', d: 27 }, pentole: { n: 'Batteria di pentole', t: 'att', d: 6, x: 5 }, bambola: { n: 'La bambola che piange', t: 'mal', d: 15, fx(b) { b.prendi('debole', 2); } },
      ritenta: { n: '«Ritenta, sarai più fortunato»', t: 'dif', g: 9 }, vinto: { n: 'Hai vinto tu. Sembra scocciata', t: 'dono', fx(b, e) { e.m.vinto = (e.m.vinto || 0) + 1; b.P.oro += 10; b.evento({ t: 'oro', n: 10 }); b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; b.dici('10 monete, e 1 Fiato in più al prossimo turno.'); } },
    },
    scegli(b, e) { return this.pesca(b, e); } },
  maestro: { n: 'Il Maestro', z: 1, boss: 1, hp: [385, 385], d: 'La banda se n\'è andata nel \'78. Lui sta ancora aspettando l\'applauso.', regola: 'Contro di lui la banda suona una frase intera: due mosse, poi tre, da fare in ordine. Se la finisci scatta l\'applauso, che lui non sopporta: prende tanti danni e perde la Forza. Se sbagli una nota, Forza 2.',
    frase(b, e) { let v = []; for (let n = e.m.fase ? 3 : 2; n > 0 && !v.length; n--) v = frasi(b, n); const p = v.map(f => [f, f.join() === e.m.frase ? 0.05 : new Set(f).size > 1 ? 3 : 1]); let r = b.caso() * p.reduce((n, x) => n + x[1], 0); const f = (p.find(x => (r -= x[1]) < 0) || p[0] || [['colpo']])[0]; e.m.frase = f.join(); return f; },
    tempo(b, e, ok) { if (ok) return; b.dici(uno(b, ['«Stecca!»', '«Da capo.»', '«Lei, scusi, è un tamburo?»', '«Ho visto forconi più intonati.»'])); b.potenzia(e, 'forza', 2); },
    applauso(b, e, i) { const n = b.banda.fr.length; b.evento({ t: 'applauso', n }); if (e.st.forza > 0) b.segna(e, 'forza', 0); b.colpisci(i, cresci(b, n > 2 ? 19 : 12), { f: 'scoppio', perf: true }); },
    mosse: {
      bacchetta: { n: 'Bacchettata sulle dita', t: 'att', d: 16 }, ottoni: { n: 'Attaccano gli ottoni', t: 'att', d: 6, x: 3 }, piatti: { n: 'Piatti nelle orecchie', t: 'mal', d: 9, fx(b) { b.prendi('crepa', 2); } },
      crescendo: { n: 'Crescendo', t: 'car', g: 10 }, fortissimo: { n: 'FORTISSIMO', t: 'att', d: 35 }, dacapo: { n: 'Da capo, più forte', t: 'pot', g: 10, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    interrotto(b, e) { if (e.int === 'crescendo') e.m.ult = '-'; },
    scegli(b, e) {
      if (e.hp < e.max * 0.55 && !e.m.fase) { e.m.fase = 2; e.m.n = -1; b.evento({ t: 'fase', n: 2, s: 'Secondo tempo', d: 'Adesso le frasi sono da tre.', fx: 'applausi' }); return 'dacapo'; }
      if (e.m.ult === 'crescendo') return 'fortissimo';
      return e.m.fase ? alt(e, 'crescendo', 'ottoni', 'piatti', 'bacchetta') : alt(e, 'bacchetta', 'ottoni', 'piatti', 'crescendo');
    } },
  giostra: { n: 'La Giostra', z: 1, boss: 1, hp: [365, 365], d: '«Ultimo giro.» Lo dice da trent\'anni.', regola: 'Fa sempre lo stesso giro, e leggi anche la mossa dopo. Ogni Tecnica le dà una spinta e la manda avanti di un posto: usala per saltare quelle brutte.',
    giro: ['cavalli', 'specchi', 'catene', 'vuoto', 'organetto'], corte: { cavalli: 'cavalli', specchi: 'specchi', catene: 'catene', vuoto: 'posto vuoto', organetto: 'organetto' },
    gira(b, e, n = 1) { const l = this.giro.length, v = e.m.verso || 1; return this.giro[(((e.m.pos ?? -v) + v * n) % l + l) % l]; },
    avanza(b, e) { const l = this.giro.length, v = e.m.verso || 1; e.m.pos = (((e.m.pos ?? -v) + v) % l + l) % l; return this.giro[e.m.pos]; },
    tuaMossa(b, e, a) { if (a === 'tecnica' && this.giro.includes(e.int)) cambiaIdea(b, e, this.avanza(b, e), 'Un altro posto!', 'giro'); },
    segno: (b, e) => NEMICI.giostra.giro.includes(e.int) ? `poi: ${NEMICI.giostra.corte[NEMICI.giostra.gira(b, e)]}` : '',
    mosse: {
      cavalli: { n: 'Passano i cavalli', t: 'att', d: 8, x: 3 }, specchi: { n: 'Specchi e lampadine', t: 'mal', d: 15, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, catene: { n: 'Le catene, a tutta velocità', t: 'att', d: 33 },
      vuoto: { n: 'Un posto vuoto', t: 'dif', g: 6 }, organetto: { n: 'L\'organetto stonato', t: 'mal', d: 14, fx(b, e) { b.sana(e, cresci(b, 7)); b.potenzia(e, 'forza', 1); } }, contrario: { n: 'Gira al contrario', t: 'pot', g: 14, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 4); } },
    },
    scegli(b, e) {
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; e.m.verso = -1; b.evento({ t: 'fase', n: 2, s: 'Gira al contrario', d: 'Stesso giro, ma dall\'altra parte. E più veloce.', fx: 'giro' }); return 'contrario'; }
      return this.avanza(b, e);
    } },
  fuochi: { n: 'I Fuochi di Mezzanotte', z: 1, boss: 1, hp: [345, 345], d: '«Lo spettacolo comincia alle ventitré. Sono sempre le ventitré.»', regola: 'La miccia si accorcia di uno a ogni turno, e di uno ogni volta che gli fai abbastanza danni. Quando finisce arriva il botto: copriti. Poi resta scarico per un turno, e prende metà danni in più.',
    nasce(b, e) { e.st.miccia = 4; e.m.presi = 0; }, soglia: b => cresci(b, 24), riceve: (b, e, d) => e.int === 'ricarica' ? d * 1.5 : d,
    segno: (b, e) => e.int === 'ricarica' ? 'scarico' : e.st.miccia ? `danni ${e.m.presi} su ${NEMICI.fuochi.soglia(b)}` : 'copriti!',
    accorcia(b, e) { b.segna(e, 'miccia', e.st.miccia - 1, { fx: 'miccia' }); if (!e.st.miccia) cambiaIdea(b, e, 'botto', 'Sta per partire!', 'fischio'); },
    subito(b, e, i, d) { if (e.int === 'ricarica' || !e.st.miccia) return; e.m.presi += d; const s = this.soglia(b); while (e.m.presi >= s && e.st.miccia) { e.m.presi -= s; this.accorcia(b, e); } },
    turno(b, e) { if (e.st.miccia && e.int !== 'ricarica' && e.int !== 'finale') { b.segna(e, 'miccia', e.st.miccia - 1, { fx: 'miccia' }); } },
    mosse: {
      petardi: { n: 'Una fila di petardi', t: 'att', d: 5, x: 3 }, bengala: { n: 'Bengala', t: 'mal', d: 8, fx(b) { b.prendi('brucia', 5); } }, razzo: { n: 'Razzo storto', t: 'att', d: 16 },
      botto: { n: 'IL BOTTO', t: 'att', d: 31, fx(b) { b.evento({ t: 'botto' }); } }, ricarica: { n: 'Ricarica i tubi', t: 'dif', g: 6, fx(b, e) { e.m.presi = 0; b.segna(e, 'miccia', e.m.fase ? 3 : 4, { fx: 'ricarica' }); } }, finale: { n: 'Prepara il gran finale', t: 'pot', g: 12, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } },
    },
    scegli(b, e) {
      if (e.m.ult === 'botto') return 'ricarica'; if (!e.st.miccia) return 'botto';
      if (e.hp < e.max * 0.5 && !e.m.fase) { e.m.fase = 2; b.evento({ t: 'fase', n: 2, s: 'Gran finale', d: 'Da adesso la miccia è più corta.', fx: 'fischio' }); return 'finale'; }
      return alt(e, 'petardi', 'razzo', 'bengala');
    } },

  // ================= IL GARZONE DI PRIMA (sei stato tu) =================
  prima: { n: 'Garzone di prima', elite: 1, hp: [46, 52], d: 'Ha la tua faccia, più o meno. Ha ancora la tua arma, e non la molla.',
    nome: P => P.caduto?.nome ? `${P.caduto.nome}, garzone di prima` : 'Garzone di prima',
    mosse: { colpo: { n: 'Colpo familiare', t: 'att', d: 9 }, raffica: { n: 'Come facevi tu', t: 'att', d: 5, x: 2 }, para: { n: 'Si copre', t: 'dif', g: 12 }, rimpianto: { n: 'Rimpianto', t: 'mal', d: 5, fx(b) { b.prendi('crepa', 1); b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['colpo', 5], ['raffica', 4], ['para', 2], ['rimpianto', 3]]) },
};
Object.assign(NEMICI, NEMICI_C, NEMICI_I);
Object.assign(NEMICI, NEMICI_P);
Object.assign(NEMICI, NEMICI_K, NEMICI_S);
Object.assign(NEMICI, NEMICI_L);
Object.assign(NEMICI, NEMICI_Q);
Object.assign(NEMICI, NEMICI_R);
for (const k in NEMICI) NEMICI[k].id = k;

// Gruppi per ambiente: [nemici, peso, piano minimo dentro l'ambiente (0 o 1)]
export const GRUPPI = [
  [
    [['ratto', 'ratto'], 3, 0], [['nottola', 'ratto'], 3, 0], [['candelotto', 'ratto'], 3, 0], [['nottola', 'candelotto'], 3, 0], [['lumacone'], 3, 0], [['botte'], 3, 0], [['avventore'], 3, 0],
    [['ratto', 'ratto', 'ratto'], 3, 1], [['botte', 'ratto'], 3, 1], [['avventore', 'nottola'], 3, 1], [['lumacone', 'candelotto'], 3, 1], [['nottola', 'nottola', 'ratto'], 2, 1], [['avventore', 'candelotto'], 3, 1], [['botte', 'nottola'], 3, 1], [['lumacone', 'ratto'], 3, 1],
    [['cacio', 'cacio'], 3, 0], [['trappola'], 3, 0], [['spumante', 'ratto'], 3, 0], [['trappola', 'ratto'], 3, 1], [['spumante', 'candelotto'], 3, 1], [['spumante', 'nottola'], 3, 1], [['trappola', 'candelotto'], 2, 1], [['cacio', 'cacio', 'ratto'], 3, 1], [['spumante', 'spumante'], 2, 1],
  ],
  [
    [['fungo', 'larva'], 3, 0], [['stalattite', 'larva'], 3, 0], [['geode'], 2, 0], [['geode', 'larva'], 2, 0], [['talpa'], 3, 0], [['spettro', 'larva'], 3, 0], [['fungo', 'stalattite'], 2, 0],
    [['talpa', 'fungo'], 3, 1], [['geode', 'fungo'], 3, 1], [['spettro', 'stalattite'], 3, 1], [['stalattite', 'larva', 'larva'], 3, 1], [['talpa', 'stalattite'], 3, 1], [['spettro', 'geode'], 2, 1], [['talpa', 'larva'], 3, 1], [['spettro', 'fungo'], 3, 1],
    [['ghiro'], 3, 0], [['carrello'], 3, 0], [['grisu', 'larva'], 3, 0], [['pepita', 'stalattite'], 2, 0], [['ghiro', 'spettro'], 3, 1], [['carrello', 'fungo'], 3, 1], [['grisu', 'talpa'], 3, 1], [['pepita', 'talpa'], 2, 1], [['ghiro', 'larva'], 3, 1], [['carrello', 'larva'], 3, 1], [['grisu', 'stalattite'], 3, 1],
  ],
  [
    [['armatura'], 3, 0], [['ombra', 'ossario'], 3, 0], [['monaco', 'ossario'], 3, 0], [['occhi', 'ossario'], 3, 0], [['mascherone'], 3, 0], [['ombra', 'occhi'], 2, 0],
    [['armatura', 'monaco'], 3, 1], [['ombra', 'ombra'], 3, 1], [['mascherone', 'ossario'], 3, 1], [['monaco', 'mascherone'], 2, 1], [['armatura', 'ombra'], 3, 1], [['occhi', 'mascherone'], 3, 1], [['armatura', 'ossario'], 3, 1], [['monaco', 'occhi'], 3, 1],
    [['bara'], 3, 0], [['verme'], 3, 0], [['lapide', 'ossario'], 3, 0], [['lumicino', 'occhi'], 3, 0], [['lumicino', 'armatura'], 3, 1], [['lumicino', 'verme'], 3, 1], [['bara', 'monaco'], 3, 1], [['verme', 'occhi'], 3, 1], [['lapide', 'ombra'], 3, 1], [['lapide', 'monaco'], 3, 1], [['bara', 'ossario'], 3, 1],
  ],
  [
    [['piatto', 'piatto'], 3, 0], [['creta'], 3, 0], [['pumo'], 3, 0], [['tornio'], 3, 0], [['salamandra'], 3, 0], [['smalto', 'piatto'], 3, 0], [['salamandra', 'piatto'], 2, 0],
    [['creta', 'smalto'], 3, 1], [['tornio', 'smalto'], 3, 1], [['pumo', 'pumo'], 3, 1], [['salamandra', 'creta'], 3, 1], [['piatto', 'tornio'], 3, 1], [['pumo', 'piatto'], 3, 1], [['creta', 'piatto'], 3, 1], [['smalto', 'pumo'], 2, 1], [['tornio', 'salamandra'], 2, 1],
    [['galletto'], 3, 0], [['pignata'], 3, 0], [['galletto', 'piatto'], 3, 1], [['pignata', 'smalto'], 3, 1], [['galletto', 'creta'], 3, 1], [['pignata', 'piatto'], 3, 1],
  ],
  [
    [['palloncino', 'palloncino'], 3, 0], [['orso'], 3, 0], [['grancassa'], 3, 0], [['cavallo'], 3, 0], [['rosone'], 3, 0], [['autoscontro'], 3, 0], [['pesce'], 2, 0], [['girandola', 'palloncino'], 3, 0], [['pesce', 'palloncino'], 2, 0],
    [['orso', 'zucchero'], 3, 1], [['grancassa', 'pesce'], 3, 1], [['cavallo', 'cavallo'], 3, 1], [['cavallo', 'girandola'], 3, 1], [['rosone', 'palloncino'], 3, 1], [['autoscontro', 'zucchero'], 3, 1], [['autoscontro', 'palloncino'], 3, 1], [['grancassa', 'zucchero'], 3, 1], [['pesce', 'pesce'], 2, 1], [['orso', 'palloncino'], 3, 1], [['rosone', 'girandola'], 3, 1], [['girandola', 'pesce'], 2, 1],
  ],
];
export const ELITE = [[['garzone'], ['ragna'], ['ufficiale']], [['cappellaccio'], ['capomastro'], ['proteo']], [['boia'], ['cera', 'cera'], ['becchino']], [['capasone'], ['fuochista']], [['pugnometro'], ['riffa']]];
export const BOSS = [['madre', 'sommelier', 'torchio'], ['cecita', 'cristallo', 'colonia'], ['re', 'giudice', 'pozzo'], ['servizio', 'pumone', 'forno'], ['maestro', 'giostra', 'fuochi']]; // uno a caso per mappa: lo decide nuovaPartita
GRUPPI[INFERNO] = GRUPPI_I; ELITE[INFERNO] = ELITE_I; BOSS[INFERNO] = BOSS_I;
GRUPPI[CAMPANILE] = GRUPPI_C; ELITE[CAMPANILE] = ELITE_C; BOSS[CAMPANILE] = BOSS_C;
GRUPPI[PARADISO] = GRUPPI_P; ELITE[PARADISO] = ELITE_P; BOSS[PARADISO] = BOSS_P;
GRUPPI[RIAPERTURA] = GRUPPI_R; ELITE[RIAPERTURA] = ELITE_R; BOSS[RIAPERTURA] = BOSS_R;
