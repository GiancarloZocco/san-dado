// Le armi personali: ognuna porta più in là quello che il personaggio sa già fare. Una a testa è leggendaria, e si tiene con una missione a tappe.
import { cambiaMaschera, nanaFa, graffio } from './personaggi.js';
import { DONI } from './spiriti.js';
import { accesi } from './pezzi.js';
import { REAGENTI, RICETTE, versa, lancia, mostra, chiave, conosce, prepara as stufa } from './ricette.js';
import { ARMI } from './armi.js';
import { RIGHE, prepara as avvia, scrivi, esegui, mostra as prova, largo } from './codice.js';
import { PIENA, INDOLI, indole, forza as forzaCrea, futura, dipingi, anima, agisce, ritocca, rammenda } from './tela.js';
import { ARMI_K } from './coppia.js';
import { ARMI_S } from './sarta.js';
import { ARMI_L } from './lampionaio.js';
import { ARMI_Q } from './custode.js';
const C = { f: 'colpo' }, T = { f: 'tecnica' }, D = { f: 'dono' }, A = (b, n) => b ? b.a(n) : Math.round(n), al = v => (/^(8|11$)/.test(v) ? 'all\'' : 'al ') + v;

// Le due mosse che i pittori hanno in comune
export const VITA = { n: 'Prende vita', c: b => b.mod('svelta') ? 0 : 1, puo: b => b.g.tratti > 0, m(b) { if (!b.g.tratti) return { s: 'tela vuota' }; const c = futura(b); return { cr: [INDOLI[indole(c.id)].g, forzaCrea(b, c), c.vita] }; }, t: () => 'Il ritratto scende dalla tela e attacca subito, a metà forza. A fine turno attacca il nemico scelto, e prende lui i colpi che passano la tua Guardia. Se c\'è già, cresce.', usa(b) { if (!b.inEco) anima(b); else agisce(b); } };
export const TRATTO = b => (b.g?.tratti || 0) >= PIENA ? 'tela piena' : `${(b.g?.tratti || 0) + 1} su ${PIENA}`;

// Gli attrezzi della cassetta, nell'ordine in cui escono. k: quanta forza
const ATTREZZI = {
  martello: { n: 'Martello', gl: 'att', dm: b => b.a(12) + (b.mod('fabbro') ? 7 : 0), m: (b, i, k) => ({ d: b.stima(i, Math.round(ATTREZZI.martello.dm(b) * k), 'colpo') }), fa(b, i, o, k) { b.colpisci(i, Math.round(this.dm(b) * k), o); } },
  sega: { n: 'Sega', gl: 'crepa', x: b => b.mod('denti') ? 4 : 3, m: (b, i, k) => ({ d: b.stima(i, Math.round(b.a(3) * k), 'colpo'), x: ATTREZZI.sega.x(b) }), fa(b, i, o, k) { for (let q = 0; q < this.x(b) && !b.fine; q++) b.colpisci(b.ok(i), Math.round(b.a(3) * k), o); if (!b.fine) b.stato(b.ok(i), 'crepa', 2); } },
  chiave: { n: 'Chiave inglese', gl: 'guardia', m: (b, i, k) => ({ d: b.stima(i, Math.round(b.a(6) * k), 'colpo'), g: Math.round(b.a(7) * k) }), fa(b, i, o, k) { b.colpisci(i, Math.round(b.a(6) * k), o); b.dai(Math.round(b.a(7) * k)); } },
  cannello: { n: 'Cannello', gl: 'brucia', m: (b, i, k) => ({ d: b.stima(i, Math.round(b.a(5) * k), 'colpo'), tutti: 1 }), fa(b, i, o, k) { b.tutti(Math.round(b.a(5) * k), o); b.statoTutti('brucia', 3); } },
};
const GIRO = Object.keys(ATTREZZI), arnese = b => GIRO[b.g?.arnese || 0];
function lavora(b, i, o, k = 1) { // usa il prossimo attrezzo e lo rimette in fondo
  const q = b.inEco ? b.g.ultimoArnese || 'martello' : arnese(b); ATTREZZI[q].fa(b, b.ok(i), o, k); if (b.mod('gomma2') && !b.fine) b.dai(2); if (b.inEco) return;
  b.g.ultimoArnese = q; b.g.arnese = (b.g.arnese + 1) % GIRO.length; b.chiama('arnese', q); if (!b.g.arnese && b.mod('doppiofondo') && !b.fine) b.respira(1);
}
const presente = b => new Set((b?.P?.doni || []).flatMap(d => DONI[d.id].duo || [DONI[d.id].sp])).size;
const applausi = (b, n) => { b.g.plausi = Math.max(0, Math.min(b.mod('fuori') ? 12 : 8, (b.g.plausi || 0) + n)); };
export const tuttaNana = b => { for (const k of ['graffia', 'ruba', 'fusa']) if (!b.fine) nanaFa(b, k); };
export function inforna(b, i) { // un reagente nell'athanor: al terzo la ricetta parte da sola
  if (b.fine) return; versa(b); if (b.g.bec.length < 3 || b.fine) return; const k = b.g.bec; b.g.bec = ''; if (b.mod('soffietto')) b.g.forte = (b.g.forte || 1) * 1.25;
  b.g.infornate = (b.g.infornate || 0) + 1; const f = b.g.forte || 1; lancia(b, b.ok(i), { k, vera: 1 }); if (b.mod('lento') && b.g.infornate % 3 === 0 && !b.fine) { b.g.forte = f; lancia(b, b.ok(i), { k }); b.g.forte = 1; } if (b.mod('cenere') && !b.fine) b.dai(b.a(4));
}
function gocciola(b, forza) { // quello che è rimasto nella serpentina parte di nuovo, più debole
  const l = b.g.distillati || []; for (const k of l) { if (b.fine) return; const f = b.g.forte; b.g.forte = forza; b.g.goccia = 1; lancia(b, b.ok(b.tg), { k }); b.g.goccia = 0; b.g.forte = f; b.chiama('gocciolato'); if (b.mod('rame') && !b.fine) b.dai(3); }
}
const goccia = b => b?.mod('serpentina') ? 0.75 : 0.5;
const lumi = (b, n) => { b.g.falene = Math.max(0, Math.min(b.mod('bozzolo') ? 9 : 6, (b.g.falene || 0) + n)); };

export const SUE = {
  // ---- solo del garzone ----
  scopa: {
    di: 'garzone', tipo: 'servizio', r: 0, n: 'Scopa di saggina', proc: 0.9, pc: 0.8, stile: 'Spazzi tutti insieme. E lo sporco lo tieni da parte.',
    ini(b) { b.g.sporco = b.mod('secchio') ? 4 : 0; }, max: b => b?.mod('secchio') ? 14 : 9,
    colpo: {
      n: 'Ramazza', uno: 1, c: 1, lato: b => A(b, b?.mod('larga') ? 10 : 5), m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), s: `sporco ${b.g.sporco || 0}` }),
      t: b => `${A(b, 8)} danni al nemico scelto, ${SUE.scopa.colpo.lato(b)} agli altri. Per ogni nemico raccogli 1 di sporco, fino a ${SUE.scopa.max(b)}.`,
      usa(b, i) { const n = b.nVivi() + (b.mod('fitta') ? 1 : 0), l = this.lato(b); b.colpisci(i, b.a(8), C); for (const j of b.vivi()) if (j !== i) b.colpisci(j, l, C); if (!b.inEco) b.g.sporco = Math.min(SUE.scopa.max(b), (b.g.sporco || 0) + n); },
    },
    tecnica: {
      n: 'Paletta', uno: 1, c: 1, unaVolta: true, puo: b => b.g.sporco > 0, m: (b, i) => ({ d: b.stima(i, b.a(5) * (b.g.sporco || 0), 'tecnica'), tutti: b.g.sporco >= 6 ? 1 : 0 }), t: b => `Tiri tutto lo sporco addosso a uno: ${A(b, 5)} danni per ogni punto. Con almeno 6 ce n'è per tutti: lo prende ogni nemico.${b?.mod('resto') ? ' Metà ti resta.' : ''}`,
      usa(b, i) { const n = b.inEco ? 3 : b.g.sporco; if (!b.inEco) { b.g.sporco = b.mod('resto') ? Math.floor(n / 2) : 0; b.chiama('sporcato', n); } if (n >= 6) b.tutti(b.a(5) * n, T); else b.colpisci(i, b.a(5) * n, T); },
    },
    tecnica2: {
      n: 'Sotto il tappeto', c: 1, unaVolta: true, puo: b => b.g.sporco > 0, m: b => ({ g: Math.round(b.a(2.5) * (b.g.sporco || 0)), s: b.g.sporco >= 5 ? 'Debole a tutti' : '' }), t: b => `Prendi ${A(b, 2.5)} Guardia per ogni punto di sporco, che sparisce. Se erano almeno 5, tutti i nemici prendono anche Debole 1.`,
      usa(b) { const n = b.inEco ? 3 : b.g.sporco; if (!b.inEco) b.g.sporco = 0; b.dai(Math.round(b.a(2.5) * n)); if (n >= 5) b.statoTutti('debole', 1); },
    },
    mod: {
      larga: { n: 'Saggina larga', t: 'La Ramazza fa il doppio dei danni agli altri nemici.' },
      fitta: { n: 'Setole fitte', t: 'Ogni Ramazza raccoglie 1 di sporco in più.' },
      secchio: { n: 'Secchio in dotazione', t: 'Cominci ogni scontro con 4 di sporco, e ne tieni fino a 14.' },
      resto: { t1: 1, n: 'Negli angoli', t: 'Dopo la Paletta ti resta metà dello sporco.' },
    },
  },
  rabdomante: {
    di: 'garzone', tipo: 'servizio', r: 1, n: 'Bacchetta da rabdomante', proc: 2, pc: 1, stile: 'Trema quando sente uno spirito. Più ne conosci, più trema.', sente: b => presente(b) + (b?.mod('orecchio') ? 1 : 0), vena: b => Math.max(1, SUE.rabdomante.sente(b) + (b.inEco ? 0 : b.g.vena || 0)), ini(b) { b.g.vena = 0; },
    colpo: {
      n: 'Sonda', uno: 1, c: 1, dm: b => b.a(6 + 3 * SUE.rabdomante.sente(b)) + (b.mod('nocciolo') ? 3 : 0), m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), g: b.mod('polla') ? SUE.rabdomante.sente(b) : 0 }),
      t: b => `${A(b, 6)} danni, più ${A(b, 3)} per ogni spirito diverso che ti ha fatto un dono: adesso ${SUE.rabdomante.sente(b)}. I doni legati al Colpo fanno il doppio.`,
      usa(b, i) { const n = this.dm(b), s = SUE.rabdomante.sente(b); b.colpisci(i, n, C); if (b.mod('forcella') && s >= 3 && b.nVivi() > 1) { const j = b.aCaso(i); if (j >= 0 && j !== i) b.colpisci(j, Math.ceil(n / 2), C); } if (b.mod('polla')) b.dai(s); if (!b.inEco) b.g.vena = Math.min(6, (b.g.vena || 0) + 1); b.chiama('sondato', presente(b)); },
    },
    tecnica: { n: 'Trova la vena', c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(5) * SUE.rabdomante.vena(b), 'tecnica'), tutti: 1 }), t: b => `Ogni Sonda ti avvicina, questa la fa saltare: ${A(b, 5)} danni a tutti i nemici per ogni spirito diverso e per ogni Sonda che hai dato${b?.g?.vena != null ? ` (adesso ${b.g.vena}, fino a 6)` : ', fino a 6'}.`, usa(b) { const n = SUE.rabdomante.vena(b); if (!b.inEco) b.g.vena = 0; b.tutti(b.a(5) * n, T); } },
    tecnica2: { n: 'Due mani sul legno', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, SUE.rabdomante.colpo.dm(b), 'colpo'), x: 2 }), t: () => 'Sondi due volte di fila, doni compresi.', usa(b, i) { const a = b.f.att; b.f.att = 'colpo'; for (let k = 0; k < 2 && !b.fine; k++) b.esegui('colpo', b.ok(i)); b.f.att = a; } },
    mod: {
      nocciolo: { n: 'Legno di nocciolo', t: 'La Sonda fa +3 danni.' },
      forcella: { n: 'Forcella larga', t: 'Con almeno 3 spiriti diversi, la Sonda ferisce anche un altro nemico, per metà danno.' },
      polla: { n: 'Polla d\'acqua', t: 'Ogni Sonda ti dà 1 Guardia per ogni spirito diverso.' },
      orecchio: { n: 'Orecchio fino', t: 'Sente uno spirito in più di quelli che hai.' },
    },
  },
  cassetta: {
    di: 'garzone', tipo: 'servizio', r: 2, n: 'Cassetta degli attrezzi', proc: 1, pc: 0.8, stile: 'Ogni Colpo è un attrezzo diverso. Tuttofare vuol dire tutto.', ini(b) { b.g.arnese = 0; },
    colpo: {
      n: 'Primo che capita', uno: 1, c: 1, m(b, i) { const q = ATTREZZI[arnese(b)], poi = ATTREZZI[GIRO[((b.g.arnese || 0) + 1) % 4]]; const m = q.m(b, i, 1); return { ...m, n: q.n, g: (m.g || 0) + (b.mod('gomma2') ? 2 : 0), s: `poi ${poi.n.split(' ')[0].toLowerCase()}` }; },
      t: b => `Escono sempre in quest'ordine. Martello: ${A(b, 12) + (b?.mod('fabbro') ? 7 : 0)} danni. Sega: ${b?.mod('denti') ? 4 : 3} tagli da ${A(b, 3)} e Crepa 2. Chiave inglese: ${A(b, 6)} danni e ${A(b, 7)} Guardia. Cannello: ${A(b, 5)} danni e Brucia 3 a tutti.`,
      usa(b, i) { lavora(b, i, C); },
    },
    tecnica: { n: 'Uno per mano', uno: 1, c: 1, unaVolta: true, m: b => ({ s: `${ATTREZZI[arnese(b)].n.split(' ')[0]} e ${ATTREZZI[GIRO[((b.g.arnese || 0) + 1) % 4]].n.split(' ')[0].toLowerCase()}` }), t: () => 'Usi insieme i prossimi due attrezzi.', usa(b, i) { lavora(b, i, T); if (!b.fine) lavora(b, i, T); } },
    tecnica2: { n: 'Rovescia la cassetta', uno: 1, c: 2, unaVolta: true, m: () => ({ s: 'tutti e quattro' }), t: () => 'Tutti e quattro gli attrezzi, uno dopo l\'altro, all\'80% della forza.', usa(b, i) { for (let k = 0; k < 4 && !b.fine; k++) lavora(b, i, T, 0.8); } },
    mod: {
      fabbro: { n: 'Martello da fabbro', t: 'Il Martello fa +7 danni.' },
      denti: { n: 'Sega nuova', t: 'La Sega fa un taglio in più.' },
      gomma2: { n: 'Manici di gomma', t: 'Ogni attrezzo ti dà 2 Guardia.' },
      doppiofondo: { n: 'Doppio fondo', t: 'Quando finisci il giro dei quattro attrezzi riprendi 1 Fiato.' },
    },
  },
  primo: {
    di: 'garzone', tipo: 'servizio', r: 3, n: 'La scopa del Primo', proc: 1, pc: 1, stile: 'L\'hanno tenuta in mano tutti i garzoni prima di te. E non se ne sono andati.',
    fila: b => Math.min(6, 3 + Math.floor((b?.P?.numero || 1) / 10)) + (b?.mod('coda2') ? 1 : 0),
    h: { morte(b) { const P = b.P; if (P.hp > 0 || P.subentrato) return; P.subentrato = 1; P.hp = Math.ceil(P.hpMax * 0.5); b.evento({ t: 'rialzati', hp: P.hp, s: 'Ne arriva un altro!' }); } },
    colpo: {
      n: 'Turno di notte', uno: 1, c: 1, dm: b => b.a(9) + (b.mod('ciliegio') ? 4 : 0), m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), s: `+ ${SUE.primo.fila(b)} da ${b.a(b.mod('svegli') ? 8 : 4)}`, g: b.mod('memoria') ? SUE.primo.fila(b) : 0 }),
      t: b => `${A(b, 9)} danni. Poi colpisce ognuno dei ${SUE.primo.fila(b)} garzoni caduti prima di te: ${A(b, b?.mod('svegli') ? 8 : 4)} danni a un nemico a caso. Più garzoni sono scesi, più sono. Una volta a discesa, se muori, ne arriva un altro con metà della vita.`,
      usa(b, i) { b.colpisci(i, this.dm(b), C); const n = SUE.primo.fila(b), d = b.a(b.mod('svegli') ? 8 : 4); for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.aCaso(), d, { f: 'garzoni' }); if (b.mod('memoria') && !b.fine) b.dai(n); },
    },
    tecnica: { n: 'Tutti in fila', uno: 1, c: 1, unaVolta: true, dm: b => b.a(4) * (1 + Math.max(b.f.colpi || 0, b.inEco ? 1 : 0)), m(b, i) { return { d: b.stima(i, this.dm(b), 'garzoni'), x: SUE.primo.fila(b) }; }, t: b => `Ogni garzone caduto colpisce il nemico scelto: ${A(b, 4)} danni, più ${A(b, 4)} per ogni Turno di notte di questo turno.`, usa(b, i) { const n = this.dm(b); for (let k = 0; k < SUE.primo.fila(b) && !b.fine; k++) b.colpisci(b.ok(i), n, { f: 'garzoni' }); } },
    tecnica2: { n: 'Cambio turno', c: 1, unaVolta: true, m: b => ({ g: b.a(3) * SUE.primo.fila(b) }), t: b => `I garzoni si mettono davanti a te: ${A(b, 3)} Guardia per ognuno.`, usa(b) { b.dai(b.a(3) * SUE.primo.fila(b)); } },
    mod: {
      coda2: { n: 'Un altro in fila', t: 'C\'è un garzone in più.' },
      svegli: { n: 'Tutti svegli', t: 'Con il Turno di notte i garzoni fanno il doppio dei danni.' },
      ciliegio: { n: 'Manico di ciliegio', t: 'Il Turno di notte fa +4 danni.' },
      memoria: { n: 'Buona memoria', t: 'Ogni Turno di notte ti dà 1 Guardia per ogni garzone.' },
    },
  },
  caratello: {
    di: 'garzone', tipo: 'servizio', r: 3, n: 'Il caratello', proc: 1, pc: 0.9, stile: 'Una botte piccola piccola. Quello che c\'è dentro è più vecchio dell\'oste.', max: b => b?.mod?.('cerchi9') ? 11 : 8, ini(b) { b.g.litri = 2; },
    colpo: { n: 'Fallo rotolare', uno: 1, c: 1, d: b => b.a(5) + b.a(1) * (b.g.litri || 0), m: (b, i) => ({ d: b.stima(i, SUE.caratello.colpo.d(b), 'colpo'), g: b.mod('doghe9') ? 3 : 0, s: `${b.g.litri || 0} litri` }), t: b => `${A(b, 5)} danni, più ${A(b, 1)} per ogni litro che c'è dentro. A ogni giro ne raccoglie un altro dal pavimento, fino a ${SUE.caratello.max(b)}. Meglio non chiedere.`, usa(b, i) { b.colpisci(i, this.d(b), C); if (b.mod('doghe9')) b.dai(3); if (!b.inEco) { b.g.litri = Math.min(SUE.caratello.max(b), (b.g.litri || 0) + 1); b.evento({ t: 'litri', n: b.g.litri }); } } },
    tecnica: { n: 'Togli il tappo', c: 1, unaVolta: true, puo: b => (b.g.litri || 0) > 0, m: b => ({ d: b.stima(b.ok(b.tg), b.a(3.4) * (b.g.litri || 0), 'tecnica'), tutti: 1, s: `cura ${Math.ceil((b.g.litri || 0) / 2)}` }), t: b => `Esce tutto in una volta: ${A(b, 3.4)} danni a tutti per ogni litro, e Bagnato 1. Tu ne bevi un po': ti curi di 1 ogni due litri.`, usa(b) { const n = b.inEco ? 2 : b.g.litri; if (!b.inEco) { b.g.litri = b.mod('riserva9') ? 3 : 0; b.evento({ t: 'litri', n: b.g.litri }); } b.statoTutti('bagnato', 1); if (b.mod('spina9')) b.statoTutti('debole', 1); b.tutti(b.a(3.4) * n, T); b.cura(Math.ceil(n / 2)); } },
    tecnica2: { n: 'Dietro la botte', c: 1, unaVolta: true, m: b => ({ g: b.a(3) + b.a(1.8) * (b.g.litri || 0) }), t: b => `Ti ci metti dietro: ${A(b, 3)} Guardia, più ${A(b, 1.8)} per ogni litro. Quello che c'è dentro resta dentro.`, usa(b) { b.dai(b.a(3) + b.a(1.8) * (b.g.litri || 0)); } },
    mod: {
      doghe9: { n: 'Doghe di rovere', t: 'Ogni volta che rotola ti dà 3 Guardia.' }, spina9: { t1: 1, n: 'Spina larga', t: 'Togli il tappo dà anche Debole 1 a tutti.' },
      riserva9: { t1: 1, n: 'Fondo di riserva', t: 'Dopo Togli il tappo restano 3 litri.' }, cerchi9: { n: 'Cerchi nuovi', t: 'Tiene fino a 11 litri.' },
    },
  },
  // ---- solo della Primadonna ----
  cucite: {
    di: 'diva', tipo: 'scena', r: 1, masch: 1, gira: 1, n: 'Maschere cucite', proc: 1, stile: 'Una metà ride, l\'altra piange. A ogni Battuta si gira da sola.',
    ini(b) { b.g.masc = 't'; b.g.doppio = 0; }, h: { maschera(b) { b.f.giri = (b.f.giri || 0) + 1; if (b.mod('filo2')) b.dai(2); if (b.mod('platea')) b.colpisci(b.aCaso(), b.a(4), D); } }, per: b => b.g.doppio ? 2 : 1,
    colpo: {
      n: 'Battuta pronta', uno: 1, c: 1, fig: b => b.g.masc === 'c' ? 'commedia' : 'tragedia', dm: b => (b.g.masc === 'c' ? b.a(7) : b.a(11)) * SUE.cucite.per(b), gd: b => (b.g.masc === 'c' ? b.a(8) : 0) * SUE.cucite.per(b),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo'), g: this.gd(b) }; }, t: b => `Con Tragedia fa ${A(b, 11)} danni. Con Commedia fa ${A(b, 7)} danni e ti dà ${A(b, 8)} Guardia. Poi la maschera si gira da sola.`,
      usa(b, i) { const n = this.dm(b), g = this.gd(b), q = b.g.masc; b.g.doppio = 0; b.colpisci(i, n, C); if (g) b.dai(g); if (b.mod('smorfia') && q === 'c' && !b.fine) b.stato(i, 'debole', 1); if (!b.fine && !b.inEco) cambiaMaschera(b); },
    },
    tecnica: {
      n: 'Giravolta', c: b => b.mod('punta2') ? 0 : 1, unaVolta: true, fig: () => 'maschere', m: (b, i) => ({ d: b.stima(i, b.a(5) * ((b.f.giri || 0) + 2), 'tecnica'), tutti: 1 }), t: b => `Giri la maschera due volte. Poi ${A(b, 5)} danni a tutti i nemici per ogni volta che l'hai girata in questo turno.`,
      usa(b) { if (!b.inEco) { cambiaMaschera(b); cambiaMaschera(b); } if (!b.fine) b.tutti(b.a(5) * Math.max(2, b.f.giri || 0), T); },
    },
    tecnica2: { n: 'Fuori tempo', c: 0, unaVolta: true, fig: b => b.g.masc === 'c' ? 'tragedia' : 'commedia', m: b => ({ s: b.g.masc === 'c' ? 'Tragedia' : 'Commedia' }), t: () => 'Giri la maschera, e la Battuta dopo vale doppio: danni e Guardia.', usa(b) { if (!b.bis) cambiaMaschera(b, true); } },
    mod: {
      filo2: { n: 'Filo doppio', t: 'Ogni volta che la maschera si gira prendi 2 Guardia.' },
      smorfia: { n: 'Smorfia', t: 'Con Commedia la Battuta dà Debole 1.' },
      punta2: { t1: 1, n: 'Sulle punte', t: 'La Giravolta è gratis.' },
      platea: { n: 'Voce da platea', t: 'Ogni volta che cambi maschera, un nemico a caso prende 4 danni.' },
    },
  },
  piuma: {
    di: 'diva', tipo: 'scena', r: 1, n: 'Canna con la piuma', proc: 1, pc: 0.8, stile: 'Nana la rincorre sempre. Basta decidere addosso a chi.', ini(b) { b.g.caccia = 2; }, max: b => b?.mod('vere') ? 16 : 10,
    aizza(b, n) { b.g.caccia = Math.min(SUE.piuma.max(b), (b.g.caccia || 0) + n); },
    colpo: {
      n: 'Agita la piuma', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(9), 'colpo') + b.stima(i, graffio(b, i), 'gatta') * SUE.piuma.colpo.volte(b), s: `caccia ${b.g.caccia || 0}` }), volte: b => (b.g.doppio ? 2 : 1) + (b.mod('agguato') && !b.g.colpi ? 1 : 0),
      t: b => `${A(b, 9)} danni, e Nana graffia lo stesso nemico. Ogni volta si scalda: per tutto lo scontro i suoi graffi fanno +${b?.mod('sonagli') ? 4 : 2} danni, fino a +${SUE.piuma.max(b)}.`,
      usa(b, i) { const x = this.volte(b); b.colpisci(i, b.a(9), C); for (let k = 0; k < x && !b.fine; k++) nanaFa(b, 'graffia', b.ok(i)); if (!b.inEco) SUE.piuma.aizza(b, b.mod('sonagli') ? 4 : 2); },
    },
    tecnica: { n: 'Lanciala in alto', c: 1, unaVolta: true, volte: b => 1 + Math.floor((b.g.caccia || 0) / 5), m(b, i) { return { d: Math.floor(graffio(b, i) * (b.f.ver || 1)), x: this.volte(b), tutti: 1 }; }, t: b => `Nana salta addosso a tutti: un graffio a ogni nemico, più uno ogni 5 punti di caccia${b?.g?.caccia != null ? `. Adesso ${1 + Math.floor(b.g.caccia / 5)}` : ''}.`, usa(b) { const x = this.volte(b); for (let k = 0; k < x; k++) for (const j of b.vivi()) if (!b.fine) nanaFa(b, 'graffia', j); } },
    tecnica2: { n: 'Nascondi la piuma', c: 1, unaVolta: true, m: b => ({ g: b.a(7), s: 'caccia +4' }), t: b => `Nana la cerca addosso a te: prendi ${A(b, 7)} Guardia, e i suoi graffi salgono di 4.`, usa(b) { b.evento({ t: 'nana', k: 'fusa', i: 0 }); b.dai(b.a(7)); SUE.piuma.aizza(b, 4); } },
    mod: {
      sonagli: { n: 'Sonagli', t: 'Nana si scalda al doppio della velocità.' },
      vere: { n: 'Piume vere', t: 'I graffi di Nana possono arrivare a +16 danni.' },
      agguato: { n: 'Agguato', t: 'La prima volta che la agiti in ogni scontro, Nana graffia una volta in più.' },
      artigli: { n: 'Unghie affilate', t: 'Nana graffia con +3 danni.' },
    },
  },
  tremaschere: {
    di: 'diva', tipo: 'scena', r: 2, masch: 1, tre: 1, n: 'Le tre maschere', proc: 1, stile: 'La terza ha i baffi. Quando la metti, recita Nana.', ini(b) { b.g.masc = 't'; b.g.doppio = 0; }, per: b => b.g.doppio ? (b.mod('sipario') ? 4 : 3) : 1, FIG: { t: 'tragedia', c: 'commedia', n: 'baffuta' }, DOPO: { t: 'c', c: 'n', n: 't' }, NOMI: { t: 'Tragedia', c: 'Commedia', n: 'i baffi' },
    colpo: {
      n: 'Battuta', uno: 1, c: 1, fig: b => SUE.tremaschere.FIG[b.g.masc] || 'tragedia', dm: b => ({ t: b.a(12), c: b.a(6), n: b.a(5) }[b.g.masc] || b.a(12)) * SUE.tremaschere.per(b), gd: b => b.g.masc === 'c' ? b.a(b.mod('velluto') ? 12 : 8) * SUE.tremaschere.per(b) : 0, gatto: b => b.g.masc === 'n' ? (2 + (b.mod('baffi') ? 1 : 0)) * SUE.tremaschere.per(b) : 0,
      m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo') + b.stima(i, graffio(b, i), 'gatta') * this.gatto(b), g: this.gd(b) }; },
      t: b => `Con Tragedia fa ${A(b, 12)} danni. Con Commedia ${A(b, 6)} danni e ${A(b, b?.mod('velluto') ? 12 : 8)} Guardia. Con i baffi ${A(b, 5)} danni, e Nana graffia ${b?.mod('baffi') ? 'tre' : 'due'} volte.`,
      usa(b, i) { const n = this.dm(b), g = this.gd(b), x = this.gatto(b), q = b.g.masc; b.g.doppio = 0; b.colpisci(i, n, C); if (b.mod('voce') && q === 't') for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), C); if (g) b.dai(g); for (let k = 0; k < x && !b.fine; k++) { nanaFa(b, 'graffia', b.ok(i)); b.chiama('baffuta'); } },
    },
    tecnica: { n: 'Cambio veloce', c: 0, unaVolta: true, fig: b => SUE.tremaschere.FIG[SUE.tremaschere.DOPO[b.g.masc]] || 'commedia', m: b => ({ s: SUE.tremaschere.NOMI[SUE.tremaschere.DOPO[b.g.masc]] }), t: b => `Passi alla maschera dopo: Tragedia, Commedia, baffi. La Battuta dopo vale ${b?.mod('sipario') ? 'quattro volte tanto' : 'triplo'}, anche per Nana.`, usa(b) { if (b.bis) b.chiama('maschera'); else cambiaMaschera(b, true); } },
    tecnica2: { n: 'Tutto il repertorio', uno: 1, c: 2, unaVolta: true, fig: () => 'tremaschere', m: (b, i) => ({ d: b.stima(i, b.a(12), 'tecnica') + b.stima(i, graffio(b, i), 'gatta') * 2, g: b.a(8) }), t: b => `Reciti per tutte e tre: ${A(b, 12)} danni, ${A(b, 8)} Guardia, e Nana graffia due volte. Poi cambi maschera.`, usa(b, i) { b.colpisci(i, b.a(12), T); if (!b.fine) b.dai(b.a(8)); for (let k = 0; k < 2 && !b.fine; k++) nanaFa(b, 'graffia', b.ok(i)); if (!b.fine && !b.inEco) cambiaMaschera(b); } },
    mod: {
      voce: { n: 'Voce da platea', t: 'Con Tragedia la Battuta ferisce anche gli altri nemici, per metà danno.' },
      velluto: { n: 'Fodera di velluto', t: 'Con Commedia la Battuta dà 4 Guardia in più, di più se l\'arma è affilata.' },
      baffi: { n: 'Baffi veri', t: 'Con i baffi Nana graffia una volta in più.' },
      sipario: { t1: 1, n: 'Sipario!', t: 'Dopo un Cambio veloce la Battuta vale quattro volte tanto, non tre.' },
    },
  },
  porcellana: {
    di: 'diva', tipo: 'scena', r: 3, masch: 1, gira: 1, n: 'Volto di porcellana', proc: 1, stile: 'Mezza ride, mezza piange. E il pubblico non respira più.', ini(b) { b.g.masc = 't'; b.g.doppio = 0; b.g.plausi = b.mod('fiori') ? 3 : 0; }, per: b => b.g.doppio ? 2 : 1,
    colpo: {
      n: 'Assolo', uno: 1, c: 1, fig: () => 'porcellana', dm: b => (b.a(12) + (b.g.plausi || 0)) * SUE.porcellana.per(b), gd: b => b.a(b.mod('lacca') ? 8 : 6) * SUE.porcellana.per(b), m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo'), g: this.gd(b), s: b.g.plausi ? `applausi ${b.g.plausi}` : '' }; },
      t: b => `Vale per tutte e due le maschere: ${A(b, 12)} danni e ${A(b, b?.mod('lacca') ? 8 : 6)} Guardia, e conta come un cambio di maschera. Ogni Assolo ti porta un applauso: +1 danno per ognuno, fino a ${b?.mod('fuori') ? 12 : 8}.`,
      usa(b, i) { const n = this.dm(b), g = this.gd(b); b.g.doppio = 0; b.colpisci(i, n, C); if (b.mod('fila3')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), C); if (b.fine) return; b.dai(g); if (!b.inEco) { applausi(b, 1); b.chiama('maschera'); } },
    },
    tecnica: { n: 'Standing ovation', c: 1, unaVolta: true, puo: b => (b.g.plausi || 0) >= 3, m: (b, i) => ({ d: b.stima(i, b.a(3) * (b.g.plausi || 0), 'tecnica'), tutti: 1, gl: ['graffio', 'zampa', 'fusa'] }), t: b => `${A(b, 3)} danni a tutti i nemici per ogni applauso, e Nana fa tutto quello che sa fare. Poi gli applausi si dimezzano.`, usa(b) { b.tutti(b.a(3) * Math.max(3, b.g.plausi || 0), T); tuttaNana(b); if (!b.inEco) b.g.plausi = Math.ceil((b.g.plausi || 0) / 2); } },
    tecnica2: { n: 'Inchino lungo', c: 1, unaVolta: true, puo: b => (b.g.plausi || 0) >= 2, m: b => ({ s: `cura ${b.g.plausi || 0}, poi doppio` }), t: () => 'Ti curi di 1 per ogni applauso, e l\'Assolo dopo vale doppio. Gli applausi restano.', usa(b) { b.cura(b.g.plausi || 0); if (!b.inEco) b.g.doppio = 1; } },
    mod: {
      lacca: { n: 'Lacca lucida', t: 'Ogni Assolo dà 2 Guardia in più, di più se l\'arma è affilata.' },
      fila3: { n: 'Fino all\'ultima fila', t: 'L\'Assolo ferisce anche gli altri nemici, per metà danno.' },
      fiori: { n: 'Fiori sul palco', t: 'Cominci ogni scontro con 3 applausi.' },
      fuori: { n: '«Fuori! Fuori!»', t: 'Gli applausi arrivano fino a 12.' },
    },
  },
  // ---- solo del Dottor Innesto ----
  flebo: {
    di: 'dottore', tipo: 'chirurgia', r: 1, n: 'Asta della flebo', proc: 1, pc: 0.9, stile: 'Quello che il Rigetto ti toglie, la flebo lo tiene da parte.', max: b => b?.mod('sacca') ? 24 : 14, ini(b) { b.g.sacca = b.mod('sacca') ? 6 : 2; }, metti(b, n) { b.g.sacca = Math.min(SUE.flebo.max(b), (b.g.sacca || 0) + n); },
    h: { rigettato(b, v, n) { SUE.flebo.metti(b, 2 * n); } }, cura: b => Math.ceil((b.g.sacca || 0) * (b.mod('ago2') ? 0.8 : 0.4)),
    colpo: { n: 'Astata', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(7), 'colpo'), g: b.mod('ruote') ? 3 : 0, s: `sacca ${b.g.sacca || 0}` }), t: b => `${A(b, 7)} danni e una goccia nella sacca. Ogni punto vita che il Rigetto ti toglie ne mette altre 2. Ne tiene ${SUE.flebo.max(b)}.`, usa(b, i) { b.colpisci(i, b.a(7), C); if (b.mod('ruote')) b.dai(3); if (!b.inEco) SUE.flebo.metti(b, 1); } },
    tecnica: {
      n: 'Apri la flebo', uno: 1, c: 1, unaVolta: true, puo: b => b.g.sacca > 0, m: (b, i) => ({ d: b.stima(i, b.a(2.4) * (b.g.sacca || 0), 'tecnica'), s: `cura ${SUE.flebo.cura(b)}` }), t: b => `Svuoti la sacca: ${A(b, 2.4)} danni per ogni goccia al nemico scelto, e ti curi di ${b?.mod('ago2') ? 'quattro' : 'due'} ogni cinque gocce.`,
      usa(b, i) { const n = b.inEco ? 4 : b.g.sacca, c = b.inEco ? 2 : SUE.flebo.cura(b); if (!b.inEco) { b.g.sacca = 0; b.chiama('flebato', n); } b.colpisci(i, b.a(2.4) * n, T); b.cura(c); if (b.mod('scaduta') && !b.fine) b.stato(b.ok(i), 'muffa', 3); },
    },
    tecnica2: { n: 'Flebo per tutti', c: 1, unaVolta: true, puo: b => b.g.sacca > 0, m: (b, i) => ({ d: b.stima(i, Math.round(b.a(1.5) * (b.g.sacca || 0)), 'tecnica'), tutti: 1, s: 'Debole 1' }), t: b => `Svuoti la sacca addosso a tutti: ogni 2 gocce ${A(b, 3)} danni, e Debole 1.`, usa(b) { const n = b.inEco ? 4 : b.g.sacca; if (!b.inEco) { b.g.sacca = 0; b.chiama('flebato', n); } b.tutti(Math.round(b.a(1.5) * n), T); b.statoTutti('debole', 1); } },
    mod: {
      sacca: { n: 'Sacca grande', t: 'Tiene 24 gocce, e cominci ogni scontro con 6.' },
      ruote: { n: 'Ruote oliate', t: 'Ogni Astata ti dà 3 Guardia.' },
      ago2: { t1: 1, n: 'Ago grosso', t: 'Quando apri la flebo ti curi del doppio.' },
      scaduta: { t1: 1, n: 'Flebo scaduta', t: 'Aprire la flebo dà anche Muffa 3.' },
    },
  },
  vapore: {
    di: 'dottore', tipo: 'chirurgia', r: 2, n: 'Pugni a vapore', proc: 0.45, pc: 0.4, stile: 'Ogni raffica mette pressione. E la pressione tira pugni.', max: b => b?.mod('caldaia') ? 7 : 5, pugni: b => 1 + accesi(b).length + (b.g.vap || 0),
    ini(b) { b.g.vap = 1; }, sale(b, n) { b.g.vap = Math.min(SUE.vapore.max(b), (b.g.vap || 0) + n); },
    colpo: {
      n: 'Raffica', uno: 1, c: 1, dm: b => b.a(2.8) + (b.mod('rivetti') ? 1 : 0), m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), x: SUE.vapore.pugni(b) }), t: b => `Un pugno, più uno per ogni innesto acceso, più uno per ogni punto di pressione: ${A(b, 2.8) + (b?.mod('rivetti') ? 1 : 0)} danni l'uno. Ogni Raffica alza la pressione di 1, fino a ${SUE.vapore.max(b)}.`,
      usa(b, i) { const x = SUE.vapore.pugni(b), n = this.dm(b); for (let k = 0; k < x && !b.fine; k++) b.colpisci(b.ok(i), n, C); if (b.mod('molle')) b.dai(x); if (!b.inEco) { b.chiama('raffica', x); SUE.vapore.sale(b, 1); } },
    },
    tecnica: { n: 'Sfiata', c: 1, unaVolta: true, puo: b => b.g.vap > 0, piena: b => (b.g.vap || 0) >= SUE.vapore.max(b), m(b, i) { return { d: b.stima(i, b.a(4) * (accesi(b).length + (b.g.vap || 0)) * (this.piena(b) ? 2 : 1), 'tecnica'), tutti: 1 }; }, t: b => `Vapore su tutti i nemici: ${A(b, 4)} danni per ogni innesto acceso e per ogni punto di pressione. Se la pressione è al massimo (${SUE.vapore.max(b)}) fa il doppio. La pressione torna a ${b?.mod('fischia') ? 3 : 0}.`, usa(b) { const n = b.a(4) * (accesi(b).length + (b.g.vap || 0)) * (this.piena(b) ? 2 : 1); if (!b.inEco) { b.evento({ t: 'valvola', n: 2 }); b.g.vap = b.mod('fischia') ? Math.min(3, b.g.vap) : 0; } b.tutti(n, T); } },
    tecnica2: { n: 'Turbina', c: 1, unaVolta: true, m: b => ({ g: b.a(6), s: 'pressione +3' }), t: b => `La pressione sale di 3, e prendi ${A(b, 6)} Guardia.`, usa(b) { SUE.vapore.sale(b, 3); b.dai(b.a(6)); } },
    mod: {
      caldaia: { n: 'Caldaia grande', t: 'La pressione arriva fino a 7.' },
      rivetti: { n: 'Rivetti d\'acciaio', t: 'Ogni pugno fa +1 danno.' },
      molle: { n: 'Ammortizzatori', t: 'Ogni pugno ti dà 1 Guardia.' },
      fischia: { t1: 1, n: 'Valvola che fischia', t: 'Quando sfiati, la pressione si ferma a 3.' },
    },
  },
  braccio: {
    di: 'dottore', tipo: 'chirurgia', r: 3, amico: 1, n: 'Il braccio del Primo Paziente', proc: 1, pc: 0.9, stile: 'Non è tuo. Però ti vuole bene.', h: { inizioTurno(b) { if (b.mod('affetto') && b.turno > 1) b.cura(2); } },
    colpo: {
      n: 'Tutte le mani', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(9), 'colpo'), s: accesi(b).length ? `+ ${accesi(b).length} da ${b.a(4) + (b.mod('dita') ? 3 : 0)}` : '' }), t: b => `${A(b, 9)} danni. Poi ogni innesto acceso colpisce per conto suo: ${A(b, 4) + (b?.mod('dita') ? 3 : 0)} danni a un nemico a caso. E il Rigetto non fa male a te: fa male al nemico scelto, sei volte tanto.`,
      usa(b, i) { b.colpisci(i, b.a(9), C); if (b.mod('stretta') && !b.fine) b.stato(b.ok(i), 'crepa', 1); const n = accesi(b).length, d = b.a(4) + (b.mod('dita') ? 3 : 0); for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.aCaso(), d, D); },
    },
    tecnica: { n: 'Trapianto al volo', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(8), 'tecnica'), s: b.foes[i] && accesi(b).includes(b.foes[i].id) ? 'cura 5' : 'un pezzo suo' }), t: b => `${A(b, 8)} danni, e gli prendi un pezzo: funziona come un innesto fino alla fine dello scontro. Se ce l'hai già, ti curi di 5. Poi ogni innesto acceso gli dà un colpo da ${A(b, 6)}.${b?.mod('dopo2') ? ' Il nemico prende anche Debole 2.' : ''}`, usa(b, i) { const e = b.foes[i]; b.colpisci(i, b.a(8), T); ARMI.bisturi.asporta(b, e); { const n = accesi(b).length; for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.ok(i), b.a(6), T); } if (b.mod('dopo2') && !b.fine && e.hp > 0) b.stato(i, 'debole', 2); } },
    tecnica2: { n: 'Abbraccio', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(5) * (accesi(b).length + 1), 'tecnica'), g: b.a(3) * (accesi(b).length + 1) }), t: b => `${A(b, 5)} danni e ${A(b, 3)} Guardia per ogni innesto acceso, più una volta per il braccio.`, usa(b, i) { const n = accesi(b).length + 1; b.colpisci(i, b.a(5) * n, T); b.dai(b.a(3) * n); } },
    mod: {
      dita: { n: 'Dita in più', t: 'Gli innesti che colpiscono da soli fanno +3 danni.' },
      stretta: { n: 'Stretta forte', t: 'Ogni Tutte le mani dà Crepa 1.' },
      dopo2: { t1: 1, n: 'Dopo l\'operazione', t: 'Il Trapianto al volo dà anche Debole 2.' },
      affetto: { n: 'Ti vuole bene davvero', t: 'A ogni turno ti curi di 2.' },
    },
  },
  // ---- solo di Mastro Zolfo ----
  beuta: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, trabocca: 1, r: 1, n: 'Beuta che trabocca', proc: 1, pc: 0.8, stile: 'Non scoppia più. Quello che avanza cade addosso a qualcuno.', ini(b) { stufa(b); },
    colpo: {
      n: 'Versa', uno: 1, c: 1, m(b, i) { const pieno = (b.g.bec || '').length >= (b.mod('largo') ? 4 : 3); return { d: b.stima(i, b.a(7), 'colpo'), gl: [REAGENTI[b.g.coda[0]][1]], g: b.mod('tacche') ? 2 : 0, s: pieno ? `cade ${REAGENTI[b.g.bec[0]][0].toLowerCase()}` : '' }; },
      t: b => `Uno schizzo da ${A(b, 7)} danni, e il prossimo reagente finisce nella beuta. Quando è piena non scoppia: esce il primo, e fa effetto da solo sul nemico scelto.`, usa(b, i) { b.colpisci(i, b.a(7), C); if (b.mod('tacche')) b.dai(2); if (!b.inEco) versa(b); },
    },
    tecnica: { n: 'Lancia', uno: 1, c: 1, puo: b => !!b.g.bec, m: (b, i) => mostra(b, i, b.g.bec), t: () => 'Lancia quello che hai mescolato. Cosa succede dipende dai colori: ogni ricetta che scopri resta scritta nel ricettario.', usa(b, i) { lancia(b, i, { resta: b.mod('fondo') }); } },
    tecnica2: { n: 'Agita e assaggia', uno: 1, c: 1, unaVolta: true, puo: b => !!b.g.bec, m: b => ({ gl: [...b.g.bec].map(k => REAGENTI[k][1]), s: 'uno alla volta' }), t: () => 'Ogni reagente nella beuta fa effetto da solo sul nemico scelto. La beuta resta piena.', usa(b, i) { for (const k of b.inEco ? (b.g.bec || 'r')[0] : b.g.bec) if (!b.fine) lancia(b, b.ok(i), { k }); } },
    mod: {
      largo: { n: 'Beuta grande', t: 'Ne tiene quattro. Il quarto aggiunge alla ricetta anche il suo effetto da solo.' },
      collo: { n: 'Collo storto', t: 'Quello che trabocca fa il doppio dell\'effetto.' },
      tacche: { n: 'Tacche d\'oro', t: 'Ogni Versa ti dà 2 Guardia.' },
      fondo: { t1: 1, n: 'Fondo sporco', t: 'Dopo un Lancio, l\'ultimo reagente resta nella beuta.' },
    },
  },
  alambicco: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 2, n: 'Alambicco da spalla', proc: 1, pc: 0.8, stile: 'Quello che lanci non finisce: continua a gocciolare.', ini(b) { stufa(b); b.g.distillati = []; }, h: { fineTurno(b) { gocciola(b, goccia(b)); } },
    colpo: { n: 'Versa', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), gl: [REAGENTI[b.g.coda[0]][1]], s: b.g.bec.length >= 3 ? 'scoppia!' : '' }), t: b => `Uno schizzo da ${A(b, 8)} danni, e il prossimo reagente finisce nell'alambicco. Il quarto te lo fa scoppiare in mano.`, usa(b, i) { b.colpisci(i, b.a(8), C); if (!b.inEco) versa(b); } },
    tecnica: {
      n: 'Distilla', uno: 1, c: 1, puo: b => !!b.g.bec, m: (b, i) => mostra(b, i, b.g.bec), t: b => `Lanci quello che hai mescolato. Poi l'alambicco lo tiene: a fine di ogni turno la stessa ricetta gocciola da sola, al ${goccia(b) * 100}% della forza.${b?.mod('serbatoio') ? ' Ne tiene due.' : ''}`,
      usa(b, i) { const k = b.g.bec; lancia(b, i); if (!b.inEco && k) b.g.distillati = [k.slice(0, 3), ...(b.g.distillati || [])].slice(0, b.mod('serbatoio') ? 2 : 1); },
    },
    tecnica2: { n: 'Apri il rubinetto', uno: 1, c: 1, m: (b, i) => b.g.bec ? mostra(b, i, b.g.bec) : { s: b.g.distillati?.length ? 'gocciola' : 'vuoto' }, puo: b => !!b.g.bec || b.g.distillati?.length > 0, unaVolta: true, t: () => 'Se hai mescolato qualcosa lo distilli. Poi l\'alambicco gocciola subito, due volte.', usa(b, i) { const k = b.g.bec; if (k && !b.inEco) { lancia(b, i); b.g.distillati = [k.slice(0, 3), ...(b.g.distillati || [])].slice(0, b.mod('serbatoio') ? 2 : 1); } for (let q = 0; q < 2 && !b.fine; q++) gocciola(b, goccia(b)); } },
    mod: {
      serpentina: { n: 'Serpentina lunga', t: 'Le ricette gocciolano al 75% della forza, non al 50%.' },
      serbatoio: { n: 'Secondo serbatoio', t: 'L\'alambicco tiene le ultime due ricette, e gocciolano tutte e due.' },
      rame: { n: 'Rame lucido', t: 'Ogni volta che gocciola prendi 3 Guardia.' },
      gomma: { n: 'Tappo di gomma', t: 'Quando ti scoppia in mano non ti fai male.' },
    },
  },
  athanor: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 3, n: 'Athanor', proc: 1, pc: 0.8, stile: 'Il forno degli alchimisti. Mescola lui, lancia lui, e il merito è tuo.', ini(b) { stufa(b); if (b.mod('mattoni')) { b.g.bec = (b.g.bec + b.g.coda.slice(0, 2)).slice(0, 2); b.g.coda = b.g.coda.slice(2) + 'rgb'[Math.floor(b.caso() * 3)] + 'rgb'[Math.floor(b.caso() * 3)]; } },
    colpo: {
      n: 'Alimenta il fuoco', uno: 1, c: 1, m(b, i) { const k = (b.g.bec || '') + b.g.coda.slice(0, 2), q = k.length >= 3 ? chiave(k.slice(0, 3)) : ''; return { d: b.stima(i, b.a(6), 'colpo'), gl: [...b.g.coda.slice(0, 2)].map(x => REAGENTI[x][1]), s: q ? conosce(b, q) ? RICETTE[q].n : '???' : '' }; },
      t: b => `${A(b, 6)} danni, e nel forno finiscono due reagenti. Appena sono tre, la ricetta parte da sola: gratis, sul nemico scelto. Non scoppia mai.`, usa(b, i) { b.colpisci(i, b.a(6), C); if (!b.inEco) for (let k = 0; k < 2; k++) inforna(b, i); },
    },
    tecnica: { n: 'Trasmuta', uno: 1, c: 1, unaVolta: true, m: b => ({ gl: Array(3).fill(REAGENTI[b.g.coda[0]][1]), s: 'parte subito' }), t: () => 'Tutti i reagenti, quelli nel forno e quelli che mancano, diventano del colore del prossimo. La ricetta parte subito, più forte del 60%.', usa(b, i) { if (b.inEco) return; const x = b.g.coda[0]; b.g.forte = Math.min(3, (b.g.forte || 1) * 1.6); b.g.bec = x.repeat((b.g.bec || '').length); b.g.coda = x.repeat(3); b.evento({ t: 'reagente', bec: b.g.bec, coda: b.g.coda, k: x }); const n = b.g.infornate || 0; for (let k = 0; k < 3 && !b.fine && (b.g.infornate || 0) === n; k++) inforna(b, i); } },
    tecnica2: { n: 'Piombo in oro', c: 1, unaVolta: true, m: () => ({ s: 'ricetta +50%' }), t: () => 'La prossima ricetta ha metà forza in più, e trovi 4 monete.', usa(b) { b.g.forte = Math.min(3, (b.g.forte || 1) * 1.5); b.P.oro += 4; b.evento({ t: 'oro', n: 4 }); } },
    mod: {
      mattoni: { n: 'Mattoni caldi', t: 'Cominci ogni scontro con due reagenti già nel forno.' },
      soffietto: { n: 'Soffietto', t: 'Le ricette hanno il 25% di forza in più.' },
      cenere: { n: 'Cenere calda', t: 'Ogni ricetta che parte ti dà 4 Guardia, di più se l\'arma è affilata.' },
      lento: { n: 'Fuoco lento', t: 'Una ricetta su tre parte due volte.' },
    },
  },
  // ---- solo di Ctrl+Z ----
  portatile: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 1, n: 'Portatile', proc: 0.7, pc: 0.35, stile: 'Ogni riga la provi subito. In diretta. Cosa può andare storto.', ini(b) { avvia(b); }, forza: b => b?.mod('batteria') ? 1.1 : 0.8,
    colpo: { n: 'Scrivi e prova', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), gl: [RIGHE[b.g.poi[0]].g], g: b.mod('ventola') ? 2 : 0, s: 'parte subito' }), t: b => `${A(b, 6)} danni. La prossima riga entra nel programma e parte subito, ${al(SUE.portatile.forza(b) * 100)}% della forza. Il programma ne tiene ${b?.g ? largo(b) : 5}.`, usa(b, i) { b.colpisci(i, b.a(6), C); if (b.mod('ventola')) b.dai(2); if (b.inEco || b.fine) return; scrivi(b); esegui(b, b.ok(i), { ultime: 1, forza: SUE.portatile.forza(b) }); b.chiama('provata'); } },
    tecnica: { n: 'Esegui', uno: 1, c: b => b.mod('indenta') && b.g.prog?.length >= largo(b) ? 0 : 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Tutte le righe partono, dalla prima all\'ultima. Il programma resta: al prossimo turno lo rifai partire.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'Ricompila', uno: 1, c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i, { ultime: 3, forza: 1.6 }), t: () => 'Partono solo le ultime 3 righe, con il 60% di forza in più.', usa(b, i) { esegui(b, i, { ultime: 3, forza: 1.6 }); } },
    mod: {
      batteria: { n: 'Batteria nuova', t: 'Le righe che provi partono al 110% della forza, non all\'80%.' },
      ventola: { n: 'Ventola', t: 'Ogni Scrivi e prova ti dà 2 Guardia.' },
      schermo: { n: 'Doppio schermo', t: 'Il programma tiene 2 righe in più.' },
      indenta: { t1: 1, n: 'Codice pulito', t: 'Se il programma è pieno, Esegui è gratis.' },
    },
  },
  rack: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 2, n: 'Server da spalla', proc: 0.7, pc: 0.4, stile: 'Il programma gira da solo. Anche di notte. Soprattutto di notte.', ini(b) { avvia(b); }, forza: b => b?.mod('ventole') ? 1.1 : 0.8,
    h: { fineTurno(b) { if (!b.g.prog?.length || b.fine) return; esegui(b, b.ok(b.tg), { forza: SUE.rack.forza(b) }); b.chiama('girato'); if (b.fine) return; if (b.mod('lucine')) b.dai(3); if (b.mod('scalda')) b.statoTutti('brucia', 2); } },
    colpo: { n: 'Carica', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), gl: [RIGHE[b.g.poi[0]].g], s: b.g.prog.length >= largo(b) ? 'via la 1ª' : '' }), t: b => `${A(b, 6)} danni, e la prossima riga entra nel programma. A fine turno il programma parte da solo, ${al(Math.round(SUE.rack.forza(b) * 100))}% della forza. Ne tiene ${b?.g ? largo(b) : 5}.`, usa(b, i) { b.colpisci(i, b.a(6), C); if (!b.inEco) scrivi(b); } },
    tecnica: { n: 'Riavvia', uno: 1, c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Tutte le righe partono adesso, a forza piena. A fine turno ripartono da sole.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'Copia di sicurezza', c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: b => ({ g: b.a(3) * b.g.prog.length }), t: b => `Prendi ${A(b, 3)} Guardia per ogni riga del programma.`, usa(b) { b.dai(b.a(3) * (b.inEco ? 2 : b.g.prog.length)); } },
    mod: {
      ventole: { n: 'Ventole', t: 'A fine turno il programma parte al 110% della forza, non all\'80%.' },
      schermo: { n: 'Armadio più grande', t: 'Il programma tiene 2 righe in più.' },
      lucine: { n: 'Lucine', t: 'Ogni volta che gira da solo prendi 3 Guardia.' },
      scalda: { n: 'Si scalda', t: 'Ogni volta che gira da solo, tutti i nemici prendono Brucia 2.' },
    },
  },
  falena: {
    di: 'ctrlz', tipo: 'codice', codice: 1, sciame: 1, r: 3, n: 'Il Primo Bug', proc: 0.8, pc: 0.4, stile: 'Era una falena, dentro un computer. Adesso è tua. E ha fatto le uova.', ini(b) { avvia(b); b.g.falene = b.mod('uova') ? 4 : 2; }, h: { bug(b) { lumi(b, 1); } }, morde: b => A(b, 4) + (b?.mod('luce3') ? 3 : 0),
    colpo: { n: 'Apri il barattolo', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), gl: [RIGHE[b.g.poi[0]].g], s: `+ ${b.g.falene || 1} da ${SUE.falena.morde(b)}` }), t: b => `${A(b, 8)} danni, e la prossima riga entra nel programma. Ogni falena punge un nemico a caso: ${SUE.falena.morde(b)} danni. I Bug capitano tre volte più spesso, ognuno fa nascere una falena, e poi parte anche la riga giusta.`, usa(b, i) { b.colpisci(i, b.a(8), C); const n = b.g.falene || 1; for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.aCaso(), SUE.falena.morde(b), { f: 'falena' }); if (!b.inEco) scrivi(b); } },
    tecnica: { n: 'Esegui', uno: 1, c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => ({ ...prova(b, i), s: 'più i Bug' }), t: () => 'Tutte le righe partono, dalla prima all\'ultima, Bug compresi. Il programma resta.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'Sciame', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(7), 'falena'), x: b.g.falene || 1 }), t: b => `Tutte le falene addosso al nemico scelto: ${A(b, 7)} danni l'una. Poi ne nasce un'altra.`, usa(b, i) { const n = b.g.falene || 1; for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.ok(i), b.a(7), { f: 'falena' }); if (!b.inEco) lumi(b, 1); } },
    mod: {
      uova: { n: 'Uova dappertutto', t: 'Cominci ogni scontro con 4 falene.' },
      luce3: { n: 'Lampadina accesa', t: 'Le falene pungono con +3 danni.' },
      bozzolo: { n: 'Bozzolo', t: 'Le falene possono arrivare a 9, non a 6.' },
      schermo: { n: 'Doppio schermo', t: 'Il programma tiene 2 righe in più.' },
    },
  },
  // ---- solo di Madama Tempera ----
  carboncino: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 1, n: 'Carboncino', proc: 0.9, pc: 0.7, stile: 'Schizzi veloci. A ogni segno il ritratto si muove.', scatta: b => b?.mod('dita2') ? 0.8 : 0.5,
    colpo: { n: 'Schizzo', uno: 1, c: 1, d: b => A(b, 8) + (b?.mod('pece') ? 3 : 0), m: (b, i) => ({ d: b.stima(i, SUE.carboncino.colpo.d(b), 'colpo'), s: b.g.crea ? 'e attacca' : TRATTO(b) }), t: b => `${SUE.carboncino.colpo.d(b)} danni e una pennellata. Se hai già una creatura, attacca subito anche lei, ${al(SUE.carboncino.scatta(b) * 100)}% della forza.`, usa(b, i) { b.colpisci(i, this.d(b), C); if (b.mod('fumo2') && !b.f.fumo2) { b.f.fumo2 = 1; b.stato(b.ok(i), 'debole', 1); } if (b.g.crea && !b.fine) { agisce(b, SUE.carboncino.scatta(b)); b.chiama('scattata'); } if (!b.inEco) dipingi(b, b.foes[i]?.hp > 0 ? i : b.ok(i), 1); } },
    tecnica: VITA,
    tecnica2: { n: 'Bozzetto', c: 1, unaVolta: true, puo: b => b.g.tratti > 0, m(b) { if (!b.g.tratti) return { s: 'tela vuota' }; const c = futura(b); return { cr: [INDOLI[indole(c.id)].g, forzaCrea(b, c), c.vita], s: 'e attacca' }; }, t: () => 'Il ritratto prende vita e attacca subito, senza aspettare la fine del turno.', usa(b) { if (!b.inEco) anima(b); if (!b.fine) agisce(b); } },
    mod: {
      pece: { n: 'Nero pece', t: 'Lo Schizzo fa +3 danni.' },
      dita2: { n: 'Dita sporche', t: 'Con lo Schizzo la creatura attacca all\'80% della forza, non al 50%.' },
      fumo2: { n: 'Polvere nera', t: 'Il primo Schizzo di ogni turno dà Debole 1.' },
      svelta: { t1: 1, n: 'Mano svelta', t: 'Prende vita è gratis.' },
    },
  },
  dittico: {
    di: 'tempera', tipo: 'pittura', pittura: 1, due: 1, r: 2, n: 'Dittico', proc: 0.9, pc: 0.7, stile: 'Due tavole, due ritratti. Litigano, ma attaccano insieme.',
    colpo: { n: 'Pennellata larga', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), s: TRATTO(b) }), t: b => `${A(b, 8)} danni e una pennellata sulla tavola vuota.`, usa(b, i) { b.colpisci(i, b.a(8), C); if (!b.inEco) { dipingi(b, i, b.mod('setola') && !b.f.setola ? 2 : 1); b.f.setola = 1; } } },
    tecnica: { ...VITA, t: b => `Il ritratto scende dalla tela, attacca subito a metà forza e poi a fine turno e prende lui i colpi. Se ce n'è già uno non cresce: passa sull'altra tavola, e attacca ancora al ${b?.mod('cerniera') ? 115 : 85}%. Lì nessuno lo tocca.` },
    tecnica2: { n: 'Doppia posa', c: 2, unaVolta: true, puo: b => b.g.tratti > 0, m(b) { if (!b.g.tratti) return { s: 'tela vuota' }; const c = futura(b); return { cr: [INDOLI[indole(c.id)].g, forzaCrea(b, c), c.vita], s: 'e attaccano' }; }, t: () => 'Il ritratto prende vita, e tutte e due le tavole attaccano subito.', usa(b) { if (!b.inEco) anima(b); if (!b.fine) agisce(b); } },
    mod: {
      cerniera: { n: 'Cerniera d\'ottone', t: 'Il ritratto sulla seconda tavola attacca ancora più forte del primo.' },
      setola: { n: 'Setole larghe', t: 'La prima Pennellata di ogni turno vale per due.' },
      olio: { t1: 1, n: 'Colori a olio', t: 'La creatura nasce con 2 pennellate in più.' },
      cornici: { n: 'Due cornici', t: 'Ogni volta che un ritratto prende vita prendi 7 Guardia.' },
    },
  },
  ignoto: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 3, n: 'Pennello del Maestro Ignoto', proc: 1, pc: 0.8, stile: 'Nessuno sa chi fosse. Nemmeno lui.',
    colpo: { n: 'Tocco da maestro', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(8), 'colpo'), g: b.mod('trema') ? 3 : 0, s: b.g.crea ? 'ritocca' : `${Math.min(3, (b.g.tratti || 0) + 2)} su 3` }), t: b => `${A(b, 8)} danni e due pennellate. Alla terza il ritratto prende vita da solo. Da quel momento lo ritocchi dal vivo: ogni Colpo lo fa crescere e lo rimette in sesto.`, usa(b, i) { b.colpisci(i, b.a(8), C); if (b.mod('trema')) b.dai(3); if (b.inEco || b.fine) return; dipingi(b, i, 2); if (b.g.crea) ritocca(b); else if (b.g.tratti >= 3) anima(b); } },
    tecnica: { n: 'Firma', uno: 1, c: 1, unaVolta: true, puo: b => !!b.g.crea, m: b => b.g.crea ? { cr: [INDOLI[indole(b.g.crea.id)].g, forzaCrea(b, b.g.crea) * 2, b.g.crea.vita], s: 'attacca ora' } : { s: 'nessun ritratto' }, t: () => 'Firmi in fretta, e il ritratto attacca subito con il doppio della forza.', usa(b) { agisce(b, 2); } },
    tecnica2: { n: 'Falso d\'autore', c: 1, unaVolta: true, puo: b => !!b.g.crea, m: b => ({ g: b.a(8), s: 'ritratto nuovo' }), t: b => `Il ritratto torna a vita piena, e tu prendi ${A(b, 8)} Guardia.`, usa(b) { rammenda(b, 999); b.dai(b.a(8)); } },
    mod: {
      telona: { n: 'Tela grande', t: 'La creatura può crescere fino a 9 pennellate.' },
      luce: { n: 'La luce giusta', t: 'Un Capolavoro attacca due volte per turno.' },
      trema: { n: 'Mano che trema', t: 'Ogni Tocco ti dà 3 Guardia.' },
      foglia: { n: 'Foglia d\'oro', t: 'La creatura è più forte del 25%.' },
    },
  },
};
Object.assign(SUE, ARMI_K, ARMI_S); // la Cartomante e l'Astrologo
Object.assign(SUE, ARMI_L); // il Lampionaio
Object.assign(SUE, ARMI_Q); // la Custode delle Chiavi
