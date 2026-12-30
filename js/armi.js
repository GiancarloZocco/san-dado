// Armi, mancine e incanti. Ogni arma si gioca in modo diverso.
// Ogni mossa: n nome, uno: 1 se va sul nemico scelto, c costo in Fiato, t(b,i) testo, m(b,i) numeri per la carta,
// serve(b,i) cosa manca al nemico scelto, usa(b,i) effetto.
// Ogni arma ha una seconda Tecnica (tecnica2): si impara battendo un boss con quell'arma, o si trova già montata. Le modifiche con t1 valgono solo con la prima.
// tipo e r: famiglia e rarità, decidono quanto spesso esce e a chi.
import { REGOLE } from './regole.js';
import { intero } from './caso.js';
import { NEMICI } from './nemici.js';
import { cambiaMaschera, nanaFa, nanaFara, graffio } from './personaggi.js';
import { PEZZI, accesi, spegni, riaccendi } from './pezzi.js';
import { REAGENTI, prepara, versa, lancia, mostra, quantoScoppia, scoppia, capienza, dopoDi } from './ricette.js';
import { RIGHE, prepara as avvia, scrivi, salta, svuota, riscrivi, esegui, mostra as prova, largo } from './codice.js';
import { PIENA, INDOLI, indole, forza as forzaCrea, futura, dipingi, anima, agisce, rammenda, pulisci } from './tela.js';
import { SUE, VITA, TRATTO } from './armi_sue.js';
import { MITICHE } from './mitiche.js';
import { MANI_K } from './coppia.js';
import { MANI_S } from './sarta.js';
import { MANI_L } from './lampionaio.js';
import { MANI_Q } from './custode.js';
const C = { f: 'colpo' }, T = { f: 'tecnica' }, M = { f: 'mano' }, I = { f: 'incanto' };
const MALANNI = ['brucia', 'muffa', 'debole', 'crepa', 'appiccico', 'buio'];

export const ARMI = {
  falcetto: {
    tipo: 'mischia', r: 0, n: 'Falcetto', proc: 1, stile: 'Ogni Fendente lascia una spiga. Quando sono tante, passi a mietere.', ini(b) { b.g.spighe = 0; }, cap: 8, spighe: b => b.inEco ? 3 : b.g.spighe || 0,
    colpo: {
      n: 'Fendente', uno: 1, c: 1, dm: b => b.a(7), m: (b, i) => ({ d: b.stima(i, b.a(7), 'colpo'), s: b.g.spighe ? `spighe ${b.g.spighe}` : '' }),
      t: b => `${b ? b.a(7) : 7} danni, e lascia ${b?.mod('filo') ? '2 spighe' : 'una spiga'} da mietere con la Tecnica. Ne tieni ${ARMI.falcetto.cap}.`,
      usa(b, i) {
        const n = this.dm(b); b.colpisci(i, n, C); if (!b.inEco) b.g.spighe = Math.min(ARMI.falcetto.cap, (b.g.spighe || 0) + (b.mod('filo') ? 2 : 1));
        if (b.mod('lama')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), C);
      },
    },
    tecnica: {
      n: 'Mietitura', c: b => b.mod('raccolto') ? 1 : 2, unaVolta: b => b.mod('raccolto'), dm: b => b.a(5) + b.a(9) * ARMI.falcetto.spighe(b),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica'), tutti: 1 }; },
      t: b => `Raccogli tutte le spighe: ${b ? b.a(5) : 5} danni a tutti i nemici, più ${b ? b.a(9) : 9} per ogni spiga. E ti curi di 1 per ogni spiga${b?.g?.spighe != null ? `. Adesso ne hai ${b.g.spighe}` : ''}.`,
      usa(b) {
        const p = b.nVivi(), n = this.dm(b), k = b.inEco ? 0 : b.g.spighe; if (!b.inEco) b.g.spighe = 0; if (k) b.cura(k); b.tutti(n, T);
        if (b.mod('ritorno')) { const k = p - b.nVivi(); if (k > 0 && !b.fine) b.respira(k); }
      },
    },
    tecnica2: {
      n: 'Colpo di grazia', uno: 1, c: b => b.mod('raccolto') ? 1 : 2, unaVolta: b => b.mod('raccolto'),
      dm: (b, i) => (b.a(10) + b.a(11) * ARMI.falcetto.spighe(b)) * (b.foes[i] && b.foes[i].hp * 2 <= b.foes[i].max ? 2 : 1),
      m(b, i) { return { d: b.stima(i, this.dm(b, i), 'tecnica') }; },
      t: b => `Tutte le spighe su uno solo: ${b ? b.a(10) : 10} danni, più ${b ? b.a(11) : 11} per ogni spiga${b?.g?.spighe != null ? `. Adesso ne hai ${b.g.spighe}` : ''}. Se gli resta metà vita o meno, il doppio.`,
      usa(b, i) { const p = b.nVivi(), n = this.dm(b, i); if (!b.inEco) b.g.spighe = 0; b.colpisci(i, n, T); if (b.mod('ritorno') && b.nVivi() < p && !b.fine) b.respira(1); },
    },
    mod: {
      lama: { n: 'Lama lunga', t: 'Il Fendente ferisce anche gli altri nemici, per metà danno.' },
      filo: { n: 'Filo da rasoio', t: 'Ogni Fendente lascia due spighe, non una.' },
      raccolto: { n: 'Raccolto veloce', t: 'La Tecnica costa 1 Fiato, la prima volta. Se la rifai nello stesso turno, 1 in più ogni volta.' },
      ritorno: { n: 'Falciata di ritorno', t: 'Ogni nemico ucciso con la Tecnica ti ridà 1 Fiato.' },
    },
  },
  mazzuolo: {
    tipo: 'mischia', r: 0, n: 'Mazzuolo', proc: 2, pc: 1.6, stile: 'Lento e devastante: carica, poi schiaccia.',
    colpo: {
      n: 'Mazzata', uno: 1, c: b => b.mod('manico') ? 1 : 2,
      dm: b => (b.a(b.mod('manico') ? 9 : 15) + (b.mod('testa') ? 7 : 0)) * (1 + b.g.carica),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo') }),
      t: () => 'Lento ma pesante. Se lo hai caricato fa il doppio dei danni e stordisce.',
      usa(b, i) {
        const n = this.dm(b), car = b.g.carica; b.g.carica = 0;
        b.colpisci(i, n, C); if (car) b.stordisci(i);
        if (b.mod('onda')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n * 0.4), C);
      },
    },
    tecnica: {
      n: 'Carica', c: 1, unaVolta: b => !b.mod('doppia'), puo: b => b.mod('doppia') || !b.g.carica,
      m: b => ({ s: 'x' + (2 + b.g.carica) }),
      t: b => b?.mod('doppia') ? 'La prossima Mazzata è più forte e stordisce. Puoi caricare più volte.' : 'La prossima Mazzata fa il doppio dei danni e stordisce.',
      usa(b) { b.g.carica++; b.evento({ t: 'carica', n: b.g.carica }); },
    },
    tecnica2: {
      n: 'Scossa', c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(6), 'tecnica'), tutti: 1 }),
      t: b => `Picchi per terra: ${b ? b.a(6) : 6} danni e Crepa 2 a tutti i nemici.`,
      usa(b) { b.tutti(b.a(6), T); b.statoTutti('crepa', 2); },
    },
    mod: {
      manico: { n: 'Manico corto', t: 'La Mazzata costa 1 Fiato, ma fa meno danni.' },
      onda: { n: "Onda d'urto", t: 'La Mazzata scuote anche gli altri nemici, per il 40% del danno.' },
      testa: { n: 'Testa di piombo', t: 'La Mazzata fa +7 danni.' },
      doppia: { t1: 1, n: 'Carica lunga', t: 'Puoi caricare più volte: x3, x4, x5...' },
    },
  },
  cavatappi: {
    tipo: 'mischia', r: 0, n: 'Cavatappi', proc: 1, pc: 0.5, stile: 'Avvita la Crepa. Più aspetti a stappare, più salta forte.',
    colpo: {
      n: 'Avvita', uno: 1, c: 1, dm: b => b.a(2) + (b.mod('punta') ? 1 : 0), x: b => 2 + (b.mod('spira') ? 1 : 0),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), x: b.def('colpo').x(b) }),
      t: b => `Colpi rapidi che ignorano la Guardia. Dà Crepa ${b?.mod('vite') ? 2 : 1}: ogni colpo fa più male.`,
      usa(b, i) {
        const x = this.x(b), n = this.dm(b);
        for (let k = 0; k < x; k++) b.colpisci(i, n, { f: 'colpo', perf: true });
        b.stato(i, 'crepa', b.mod('vite') ? 2 : 1);
      },
    },
    tecnica: {
      n: 'Stappa', uno: 1, c: 1, serve: (b, i) => b.foes[i]?.st.crepa > 0 ? '' : 'Non ha Crepa',
      m: (b, i) => ({ d: b.stima(i, b.a((b.foes[i]?.st.crepa || 0) ** 2), 'tecnica', { senzaCrepa: 1 }) }),
      t: b => `Toglie tutta la Crepa al nemico scelto. Più ce n'è, più salta forte: con 3 fa ${b ? b.a(9) : 9} danni, con 5 ${b ? b.a(25) : 25}, con 8 ${b ? b.a(64) : 64}.`,
      usa(b, i) {
        let j = i; if (!b.foes[j].st.crepa) j = b.vivi().find(k => b.foes[k].st.crepa > 0) ?? i;
        const n = b.a((b.foes[j].st.crepa || 0) ** 2); b.foes[j].st.crepa = 0;
        b.evento({ t: 'stappa', i: j }); b.colpisci(j, n, { f: 'tecnica', perf: true });
        if (b.mod('botto')) for (const k of b.vivi()) if (k !== j) b.colpisci(k, Math.ceil(n / 2), T);
      },
    },
    tecnica2: {
      n: 'Allarga la crepa', uno: 1, c: 1, unaVolta: true, serve: (b, i) => b.foes[i]?.st.crepa > 0 ? '' : 'Non ha Crepa',
      m: (b, i) => ({ d: b.stima(i, (b.foes[i]?.st.crepa || 0) * b.a(3), 'tecnica') }),
      t: b => `Fa ${b ? b.a(3) : 3} danni per ogni punto di Crepa del nemico scelto, che non la perde. Gli altri prendono la stessa Crepa.`,
      usa(b, i) { const n = b.foes[i].st.crepa || 0; for (const j of b.vivi()) if (j !== i && (b.foes[j].st.crepa || 0) < n) b.stato(j, 'crepa', n - (b.foes[j].st.crepa || 0)); b.colpisci(i, n * b.a(3), { f: 'tecnica', perf: true }); },
    },
    mod: {
      spira: { n: 'Doppia spira', t: 'Avvita colpisce una volta in più.' },
      vite: { n: 'Vite senza fine', t: 'Avvita lascia Crepa 2.' },
      botto: { t1: 1, n: 'Botto', t: 'Stappa ferisce anche gli altri nemici, per metà danno.' },
      punta: { n: 'Punta temprata', t: 'Ogni colpo di Avvita fa +1 danno.' },
    },
  },
  balestra: {
    tipo: 'tiro', r: 1, n: 'Balestra a tappi', proc: 0.6, pc: 0.6, stile: 'Spari gratis finché hai tappi, poi devi ricaricare.',
    max: b => 4 + (b.mod('caricatore') ? 2 : 0),
    ini(b) { b.g.canna = this.max(b); },
    colpo: {
      n: 'Tappo', uno: 1, c: 0, puo: b => b.g.canna > 0, paga(b) { b.g.canna--; },
      dm: (b, prima) => b.a(4) * (b.g.primo ? 2 : 1) * (b.mod('ultimo') && b.g.canna === (prima ? 1 : 0) ? 3 : 1),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b, true), 'colpo'), s: b.g.canna + ' in canna' }),
      t: () => 'Spara un tappo. È gratis, finché hai tappi in canna.',
      usa(b, i) {
        const n = this.dm(b); b.g.primo = 0; b.colpisci(i, n, C);
        if (b.mod('espansione')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, 2, C);
      },
    },
    tecnica: {
      n: 'Ricarica', c: b => b.mod('grilletto') ? 1 : 2, puo: b => b.g.canna < ARMI.balestra.max(b),
      m: b => ({ s: '+' + (ARMI.balestra.max(b) - b.g.canna) }),
      t: () => 'Rimette i tappi in canna. Se era vuota, il primo tappo fa il doppio dei danni.',
      usa(b) { if (b.g.canna === 0) b.g.primo = 1; b.g.canna = ARMI.balestra.max(b); b.evento({ t: 'ricarica', n: b.g.canna }); },
    },
    tecnica2: {
      n: 'Raffica', c: 1, unaVolta: true, m: (b, i) => b.g.canna > 0 ? { d: b.stima(i, b.a(4), 'tecnica'), x: b.g.canna, caso: 1 } : { s: '+4' },
      t: () => 'Spari tutti i tappi a nemici a caso. Poi ne rimetti 4 in canna.',
      usa(b) { const n = b.inEco ? 4 : b.g.canna; for (let k = 0; k < n && !b.fine; k++) b.colpisci(b.aCaso(), b.a(4), T); if (!b.inEco) { b.g.canna = Math.min(ARMI.balestra.max(b), 4); b.evento({ t: 'ricarica', n: b.g.canna }); } },
    },
    mod: {
      caricatore: { n: 'Caricatore grande', t: 'In canna entrano 2 tappi in più.' },
      grilletto: { t1: 1, n: 'Grilletto leggero', t: 'Ricaricare costa 1 Fiato.' },
      ultimo: { n: "L'ultimo tappo", t: "L'ultimo tappo in canna fa il triplo dei danni." },
      espansione: { n: 'Tappi di sughero vecchio', t: 'Ogni tappo si sbriciola: 2 danni anche agli altri nemici.' },
    },
  },
  registro: {
    tipo: 'magia', r: 2, n: 'Registro dei debiti', proc: 1, stile: 'Segna adesso, riscuoti dopo con gli interessi.',
    h: {
      inizioTurno(b) {
        for (const e of b.foes) if (e.hp > 0 && e.st.debito > 0) { e.st.debito = Math.ceil(e.st.debito * (b.mod('usura') ? 1.5 : 1.25)); }
        if (b.foes.some(e => e.hp > 0 && e.st.debito)) b.evento({ t: 'interessi' });
      },
    },
    colpo: {
      n: 'Segna', uno: 1, c: 1,
      m: (b, i) => ({ s: '+' + b.a(10) }),
      t: b => `Non fa danni subito: segna un debito che cresce del ${b?.mod('usura') ? 50 : 25}% a ogni turno.`,
      usa(b, i) {
        b.stato(i, 'debito', b.a(10)); /* nudo: i bonus contano una volta, quando si riscuote */
        if (b.mod('rata')) b.colpisci(i, 3, C);
        if (b.mod('cointestato')) for (const j of b.vivi()) if (j !== i) b.stato(j, 'debito', 4);
      },
    },
    tecnica: {
      n: 'Riscuoti', c: 1, puo: b => b.foes.some(e => e.hp > 0 && e.st.debito > 0),
      m(b) { const v = b.vivi().filter(i => b.foes[i].st.debito > 0); return { d: v.reduce((s, i) => s + b.stima(i, b.foes[i].st.debito, 'tecnica'), 0), tot: v.length > 1 }; },
      t: () => 'Tutti i debiti diventano danni, su tutti i nemici insieme. Non si possono schivare.',
      usa(b) {
        let tot = 0;
        for (const i of b.vivi()) { const n = b.foes[i].st.debito || 0; if (!n) continue; b.foes[i].st.debito = 0; tot += n; b.colpisci(i, n, { f: 'tecnica', sicuro: true }); }
        if (b.mod('pignora') && !b.fine) b.dai(Math.min(Math.ceil(tot / 4), b.P.hpMax - b.guardia)); /* al massimo quanto la tua vita */
      },
    },
    tecnica2: {
      n: 'Acconto', uno: 1, c: 1, unaVolta: true, serve: (b, i) => b.foes[i]?.st.debito > 0 ? '' : 'Non ha debiti',
      m: (b, i) => ({ d: b.stima(i, b.foes[i]?.st.debito || 0, 'tecnica') }), t: () => 'Il debito del nemico scelto diventa danni. Un terzo resta segnato.',
      usa(b, i) { const n = b.foes[i].st.debito || 0; if (!n) return; b.foes[i].st.debito = Math.ceil(n / 3); b.colpisci(i, n, { f: 'tecnica', sicuro: true }); if (b.mod('pignora') && !b.fine) b.dai(Math.min(Math.ceil(n / 4), b.P.hpMax - b.guardia)); /* al massimo quanto la tua vita */ },
    },
    mod: {
      usura: { n: 'Interessi da usuraio', t: 'I debiti crescono del 50% a turno invece che del 25%.' },
      cointestato: { n: 'Conto cointestato', t: 'Segna aggiunge 4 di debito anche agli altri nemici.' },
      pignora: { n: 'Pignoramento', t: 'Quando riscuoti prendi Guardia pari a un quarto del totale.' },
      rata: { n: 'Prima rata', t: 'Segna fa anche 3 danni subito.' },
    },
  },
  nocche: {
    tipo: 'mischia', r: 1, n: 'Nocche di ferro', proc: 0.6, pc: 0.6, stile: 'Tanti colpi piccoli: uno sì e uno no è gratis.',
    colpo: {
      n: 'Cazzotto', uno: 1, c: b => b.f.colpi % 2 === 1 ? 0 : 1,
      dm: b => b.a(3) + (b.mod('sinistro') && b.f.colpi % 2 === 1 ? 3 : 0),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), g: 2 + (b.mod('alta') ? 2 : 0) }),
      t: () => 'Colpisci e ti copri. Uno su due è gratis.',
      usa(b, i) {
        const n = b.a(3) + (b.mod('sinistro') && b.f.colpi % 2 === 0 ? 3 : 0);
        b.colpisci(i, n, C); b.dai(2 + (b.mod('alta') ? 2 : 0));
        if (b.mod('finale') && b.f.colpi === 5) b.stordisci(b.ok(i));
      },
    },
    tecnica: {
      n: 'Gancio', uno: 1, c: 1, unaVolta: true, puo: b => b.f.colpi > 0, x: b => Math.max(b.f.colpi, b.inEco ? 3 : 0) + (b.mod('lunga') ? 2 : 0),
      m: (b, i) => ({ d: b.stima(i, b.a(7), 'tecnica'), x: b.def('tecnica').x(b) }),
      t: b => `Un pugno per ogni Cazzotto di questo turno. Il primo fa ${b ? b.a(7) : 7} danni, e ognuno ne fa di più di quello prima.`,
      usa(b, i) { const x = this.x(b); for (let k = 0; k < x && !b.fine; k++) b.colpisci(b.ok(i), b.a(7 + k), T); },
    },
    tecnica2: {
      n: 'Montante', uno: 1, c: 1, unaVolta: true, puo: b => b.f.colpi > 0, dm: b => b.a(8) * Math.max(b.f.colpi, b.inEco ? 3 : 0),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica') }; }, t: b => `Un colpo solo: ${b ? b.a(8) : 8} danni per ogni Cazzotto di questo turno. Dà Debole 1.`,
      usa(b, i) { b.colpisci(i, this.dm(b), T); b.stato(i, 'debole', 1); },
    },
    mod: {
      sinistro: { n: 'Sinistro pesante', t: 'I Cazzotti gratis fanno +3 danni.' },
      alta: { n: 'Guardia alta', t: 'Ogni Cazzotto dà 2 Guardia in più.' },
      lunga: { t1: 1, n: 'Serie lunga', t: 'Il Gancio colpisce 2 volte in più.' },
      finale: { n: 'Cazzotto della buonanotte', t: 'Il quinto Cazzotto nello stesso turno stordisce.' },
    },
  },
  scudone: {
    tipo: 'guardia', r: 1, n: 'Portone di botte', proc: 1, stile: 'La tua Guardia è la tua arma.',
    h: { tieni: (b, v, n) => n + (b.mod('muro') ? 0.35 : 0) },
    colpo: {
      n: 'Spallata', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(4), 'colpo'), g: b.a(5) }),
      t: b => `Colpisci e prendi Guardia.${b?.mod('borchie') ? ' Chi ti attacca in questo turno prende 3 danni in più.' : ''}`,
      usa(b, i) { b.colpisci(i, b.a(4), C); b.dai(b.a(5)); if (b.mod('borchie')) b.st.contrattacco = (b.st.contrattacco || 0) + 3; },
    },
    tecnica: {
      n: 'Carica del toro', uno: 1, c: b => b.mod('rincorsa') && b.guardia >= 15 ? 0 : 1, unaVolta: true, puo: b => b.guardia > 0,
      dm: b => Math.floor(b.guardia * (b.mod('acciaio') ? 3 : 2)), m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica') }; },
      t: b => `Fa danni pari alla tua Guardia, ${b?.mod('acciaio') ? 'tre volte' : 'due volte'}. Non la perdi.`,
      usa(b, i) { b.colpisci(i, this.dm(b), T); },
    },
    tecnica2: {
      n: 'Testuggine', c: 1, unaVolta: true, puo: b => b.guardia > 0, m: b => ({ g: Math.min(b.a(15), b.guardia), s: 'ritorno ' + b.a(8) }),
      t: b => `Raddoppi la tua Guardia, fino a ${b ? b.a(15) : 15} in più. In questo turno chi ti attacca prende ${b ? b.a(8) : 8} danni.`,
      usa(b) { b.dai(Math.min(b.a(15), b.guardia)); b.st.contrattacco = (b.st.contrattacco || 0) + b.a(8); },
    },
    mod: {
      borchie: { n: 'Borchie', t: 'Dopo una Spallata, chi ti attacca in questo turno prende 3 danni.' },
      acciaio: { t1: 1, n: 'Doghe d\'acciaio', t: 'La Carica del toro fa tre volte la tua Guardia, non due.' },
      muro: { n: 'Muro portante', t: 'Tra un turno e l\'altro conservi il 35% della Guardia.' },
      rincorsa: { t1: 1, n: 'Rincorsa', t: 'Con almeno 15 di Guardia la Carica del toro è gratis.' },
    },
  },
  lancetta: {
    tipo: 'sangue', r: 2, n: 'Lancetta', proc: 0.7, pc: 0.6, stile: 'Paghi i colpi con la tua vita. Poi te la riprendi tutta insieme.', ini(b) { b.g.sangue = 0; }, cap: 24, preso: b => b.inEco ? 6 : b.g.sangue || 0,
    colpo: {
      n: 'Salasso', uno: 1, c: 0, puo: b => b.P.hp > 3, hp: b => b.mod('anemia') ? 2 : 3,
      dm: b => b.a(7) + (b.mod('arteria') && b.P.hp * 2 < b.P.hpMax ? 4 : 0),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), s: '-' + b.def('colpo').hp(b) + ' vita' }),
      t: b => `${b ? b.a(7) : 7} danni. Non costa Fiato: costa ${b?.mod('anemia') ? 2 : 3} punti vita, che finiscono nella boccetta.`,
      usa(b, i) {
        const n = this.dm(b);
        if (!b.inEco) { const p = b.paga(this.hp(b)); b.g.sangue = Math.min(ARMI.lancetta.cap, (b.g.sangue || 0) + (p || 0)); if (b.mod('coagulo')) b.dai(p); }
        b.colpisci(i, n, C);
      },
    },
    tecnica: {
      n: 'Trasfusione', uno: 1, c: 2, dm: b => b.a(6) + b.a(2.2 * ARMI.lancetta.preso(b)), cu: b => Math.round(ARMI.lancetta.preso(b) * (b.mod('sete') ? 1.5 : 1)),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica'), s: `cura ${this.cu(b)}` }; },
      t: b => `Ributti dentro quello che c'è nella boccetta${b?.g?.sangue != null ? ` (adesso ${b.g.sangue})` : ''}: ${b ? b.a(6) : 6} danni, più ${b ? b.a(22) : 22} ogni 10 punti vita. E ti riprendi ${b?.mod('sete') ? 'quella vita e metà ancora' : 'tutta quella vita'}. Ne tiene ${ARMI.lancetta.cap}.`,
      usa(b, i) { const n = this.dm(b), c = this.cu(b); if (!b.inEco) b.g.sangue = 0; b.colpisci(i, n, T); if (c) b.cura(c); },
    },
    tecnica2: {
      n: 'Emorragia', c: 2, unaVolta: true, puo: b => ARMI.lancetta.preso(b) > 0, dm: b => b.a(1.8 * ARMI.lancetta.preso(b)),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica'), tutti: 1 }; }, t: b => `Rovesci la boccetta su tutti: ${b ? b.a(18) : 18} danni a ogni nemico per ogni 10 punti vita che ci sono dentro. Ti riprendi metà di quella vita.`,
      usa(b) { const n = this.dm(b), p = ARMI.lancetta.preso(b); if (!b.inEco) b.g.sangue = 0; if (n) b.tutti(n, T); b.cura(Math.ceil(p / 2)); },
    },
    mod: {
      anemia: { n: 'Ago sottile', t: 'Il Salasso costa 2 punti vita invece di 3.' },
      sete: { t1: 1, n: 'Sete antica', t: 'La Trasfusione cura il 50% in più.' },
      arteria: { n: 'Arteria', t: 'Sotto metà vita il Salasso fa +4 danni.' },
      coagulo: { n: 'Coagulo', t: 'La vita che paghi con il Salasso diventa Guardia.' },
    },
  },
  campanaccio: {
    tipo: 'bestie', r: 2, n: 'Campanaccio', proc: 1, stile: 'Non picchi tu: picchiano i topi. Da soli mordono a caso, con la Tecnica chi vuoi tu.',
    ini(b) { b.topi(b.mod('piffero') ? 3 : 1); },
    h: {
      dannoTopo: (b, v, n) => b.a(n + 1) + (b.mod('fogna') ? 2 : 0) + Math.floor((b.modifica('danno', 0, b.tg, { f: 'colpo' }) + (b.st.forza || 0)) / 2),
      maxTopi: (b, v, n) => n + 1 + (b.mod('tana') ? 2 : 0),
      topoPerso(b, v, i) { if (b.mod('carne') && i >= 0) b.colpisci(i, 9, { f: 'topo' }); },
    },
    colpo: {
      n: 'Chiama', c: 1, m: b => ({ s: '+1 topo' }),
      t: b => `Arriva un topo (massimo ${b ? b.modifica('maxTopi', 4) : 5}). A fine turno ogni topo morde un nemico a caso: ${b ? b.modifica('dannoTopo', 3) : 4} danni. Se perdi vita, un topo scappa.`,
      usa(b) { b.topi(1); },
    },
    tecnica: {
      n: "All'assalto", uno: 1, c: 1, unaVolta: true, puo: b => b.g.topi > 0,
      m: (b, i) => ({ d: Math.floor(b.modifica('dannoTopo', 3) * (b.f.ver || 1)) + (b.foes[i]?.st.crepa || 0), x: b.g.topi }),
      t: () => 'Tutti i topi mordono subito il nemico scelto.',
      usa(b, i) {
        const n = b.g.topi;
        for (let k = 0; k < n && !b.fine; k++) { const j = b.ok(i); b.evento({ t: 'morso', i: j }); b.colpisci(j, b.modifica('dannoTopo', 3), { f: 'topo' }); b.chiama('morsoTopo', j); }
      },
    },
    tecnica2: {
      n: 'Muro di topi', c: 1, unaVolta: true, puo: b => b.g.topi > 0, m: b => ({ g: b.a(3) * b.g.topi }),
      t: b => `I topi si mettono in mezzo: prendi ${b ? b.a(3) : 3} Guardia per ognuno.`, usa(b) { b.dai(b.a(3) * b.g.topi); },
    },
    mod: {
      fogna: { n: 'Topi di fogna', t: 'Ogni morso fa +2 danni.' },
      tana: { n: 'Tana larga', t: 'Puoi avere 2 topi in più.' },
      piffero: { n: 'Pifferaio', t: 'Cominci ogni scontro con 3 topi invece di 1.' },
      carne: { n: 'Topo vendicativo', t: 'Quando un topo scappa, morde chi ti ha ferito: 9 danni.' },
    },
  },
  dadi: {
    tipo: 'fortuna', r: 3, n: "Dadi dell'oste", proc: 1, stile: 'Fortuna sfacciata: cerca le coppie.',
    colpo: {
      n: 'Lancia', uno: 1, c: 1, m: b => ({ s: `${b.mod('piombo') ? 3 : 1}-6 +${b.a(2)}` }),
      t: b => `Tira un dado: fa quel numero +${b ? b.a(2) : 2} danni. Se rifai un numero di questo turno, danni x3.`,
      usa(b, i) {
        const r = intero(b.P.R, b.mod('piombo') ? 3 : 1, 6), gia = b.f.dadi.filter(x => x === r).length;
        b.f.dadi.push(r); const k = gia === 0 ? 1 : gia >= 2 && b.mod('tris') ? 6 : 3;
        b.evento({ t: 'dado', n: r, k });
        const m = b.g.testa ? 2 : 1; b.g.testa = 0; b.colpisci(i, (r + b.a(2)) * k * m, C);
        if (b.mod('banco') && r === 6 && !b.fine) b.respira(1);
      },
    },
    tecnica: {
      n: 'Somma', uno: 1, c: b => b.mod('rilancio') ? 0 : 1, unaVolta: true, puo: b => b.f.dadi.length > 0,
      per: b => Math.max(1, ...b.f.dadi.map(x => b.f.dadi.filter(y => y === x).length)), dm(b) { return b.a(b.f.dadi.reduce((s, x) => s + x, 0) * this.per(b)); }, m(b, i) { return { d: b.stima(i, this.dm(b), 'tecnica') }; },
      t: () => 'Fa danni pari alla somma dei dadi di questo turno. Se c\'è una coppia vale doppio, con un tris triplo, con quattro uguali quadruplo.',
      usa(b, i) { b.colpisci(i, this.dm(b), T); },
    },
    tecnica2: {
      n: 'Testa o croce', c: 0, unaVolta: true, puo: b => !b.g.testa, m: () => ({ s: 'x2 o -3 vita' }),
      t: () => 'Testa: il prossimo Colpo vale doppio. Croce: perdi 3 punti vita.',
      usa(b) { const si = b.caso() < 0.5; b.evento({ t: 'moneta', si }); if (si) b.g.testa = 1; else b.paga(3); },
    },
    mod: {
      piombo: { n: 'Dado piombato', t: 'Non esce mai meno di 3.' },
      tris: { n: 'Tris', t: 'Il terzo numero uguale fa danni x6.' },
      rilancio: { t1: 1, n: 'Mano svelta', t: 'La Somma è gratis.' },
      banco: { n: 'Il banco paga', t: 'Ogni 6 ti ridà 1 Fiato.' },
    },
  },
  // ---- solo della Primadonna ----
  maschere: {
    di: 'diva', tipo: 'scena', r: 0, masch: 1, n: 'Le due maschere', proc: 1, stile: 'Con Tragedia picchi, con Commedia ti copri. Cambiare al momento giusto è tutto.',
    ini(b) { b.g.masc = 't'; b.g.doppio = 0; },
    per: b => b.g.doppio ? (b.mod('bis') ? 4 : 3) : 1,
    colpo: {
      n: 'Battuta', uno: 1, c: 1, fig: b => b.g.masc === 'c' ? 'commedia' : 'tragedia',
      due: b => b.mod('ruoli') && !b.f.battute, // con "Doppia parte" la prima del turno vale per tutte e due le maschere
      dm(b) { return (b.g.masc === 'c' && !this.due(b) ? b.a(4) : b.a(8)) * ARMI.maschere.per(b); },
      gd(b) { return (b.g.masc === 'c' || this.due(b) ? b.a(5) : 0) * ARMI.maschere.per(b); },
      m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo'), g: this.gd(b) }; },
      t: b => `Con Tragedia fa ${b ? b.a(8) : 8} danni. Con Commedia fa ${b ? b.a(4) : 4} danni e ti dà ${b ? b.a(5) : 5} Guardia.`,
      usa(b, i) {
        const n = this.dm(b), g = this.gd(b), q = b.g.masc; b.g.doppio = 0; b.f.battute = (b.f.battute || 0) + 1;
        b.colpisci(i, n, C); if (b.mod('voce') && q !== 'c') for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), C);
        if (g) b.dai(g); if (q === 'c') { if (b.mod('risata')) b.stato(i, 'debole', 1); } else if (b.mod('lacrime')) b.stato(i, 'crepa', 1);
      },
    },
    tecnica: {
      n: 'Colpo di scena', c: b => b.mod('improvvisa') ? 0 : 1, unaVolta: true, fig: b => b.g.masc === 'c' ? 'tragedia' : 'commedia',
      uno: 1, m: (b, i) => ({ d: b.stima(i, b.a(5), 'tecnica'), poi: (b.g.masc === 'c' ? 'Tragedia' : 'Commedia') + (b.mod('bis') ? ' x4' : ' x3') }),
      t: b => `${b ? b.a(5) : 5} danni, e cambi maschera. La Battuta dopo vale ${b?.mod('bis') ? 'quattro volte tanto' : 'triplo'}: danni e Guardia.`,
      usa(b, i) { b.colpisci(i, b.a(5), T); if (b.fine) return; if (b.bis) b.chiama('maschera'); else cambiaMaschera(b, true); }, // il bis della banda non la riporta alla maschera di prima
    },
    tecnica2: {
      n: 'Doppio finale', uno: 1, c: b => b.mod('improvvisa') ? 1 : 2, unaVolta: true, fig: b => 'maschere',
      m: (b, i) => ({ d: b.stima(i, b.a(10), 'tecnica'), g: b.a(7) }), t: b => `Cambi maschera e reciti subito per tutte e due: ${b ? b.a(10) : 10} danni e ${b ? b.a(7) : 7} Guardia.`,
      usa(b, i) { if (b.bis) b.chiama('maschera'); else cambiaMaschera(b); if (b.fine) return; b.colpisci(b.ok(i), b.a(10), T); b.dai(b.a(7)); },
    },
    mod: {
      voce: { n: 'Voce da platea', t: 'Con Tragedia la Battuta ferisce anche gli altri nemici, per metà danno.' },
      improvvisa: { n: 'Improvvisazione', t: 'La Tecnica costa 1 Fiato in meno.' },
      bis: { t1: 1, n: 'Bis!', t: 'Dopo un Colpo di scena la Battuta vale quattro volte tanto, non tre.' },
      lacrime: { n: 'Lacrime vere', t: 'Con Tragedia la Battuta dà Crepa 1.' },
      risata: { n: 'Risata contagiosa', t: 'Con Commedia la Battuta dà Debole 1.' },
      ruoli: { n: 'Doppia parte', t: 'La prima Battuta di ogni turno vale per tutte e due le maschere: danni e Guardia.' },
    },
  },
  pugnale: {
    di: 'diva', tipo: 'scena', r: 1, n: 'Pugnale di scena', proc: 1, stile: 'Due stoccate finte, la terza è vera. E fa male sul serio.',
    ini(b) { b.g.stoc = 0; },
    colpo: {
      n: 'Stoccata', uno: 1, c: 1, vera: b => (b.g.stoc || 0) >= 2, dm(b) { return this.vera(b) ? (b.a(17) + (b.mod('molla') ? 8 : 0)) * (b.g.colposcena ? 2 : 1) : b.a(4); },
      m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo'), s: this.vera(b) ? 'vera!' : 'finta' }; },
      t: b => `Due finte da ${b ? b.a(4) : 4} danni, poi una vera da ${b ? b.a(17) : 17}. E si ricomincia.`,
      usa(b, i) {
        const vera = this.vera(b), n = this.dm(b); if (vera) b.g.colposcena = 0; b.g.stoc = vera ? 0 : (b.g.stoc || 0) + 1; const p = b.nVivi(); b.colpisci(i, n, C);
        if (vera) { b.chiama('stoccata', i); if (b.mod('trapasso')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), C); if (b.mod('inchino') && b.nVivi() < p && !b.fine) b.respira(1); }
        else if (b.mod('finta')) b.dai(3);
      },
    },
    tecnica: {
      n: 'Morte in scena', c: 1, unaVolta: true, m: () => ({ s: 'poi vera x2' }), t: () => 'Fingi di morire: tutti i nemici prendono Debole 1. Poi ti rialzi: la prossima Stoccata è vera, e fa il doppio dei danni.',
      usa(b) { b.statoTutti('debole', 1); b.g.stoc = 2; b.g.colposcena = 1; },
    },
    tecnica2: {
      n: 'Lama nascosta', c: 0, unaVolta: true, puo: b => b.P.hp > 3 && (b.g.stoc || 0) < 2, m: () => ({ s: '-3 vita' }), t: () => 'Ti costa 3 punti vita: la prossima Stoccata è vera.',
      usa(b) { if (!b.inEco) b.paga(3); b.g.stoc = 2; },
    },
    mod: {
      finta: { n: 'Finta convincente', t: 'Le Stoccate finte ti danno 3 Guardia.' },
      molla: { n: 'Molla più dura', t: 'La Stoccata vera fa +8 danni.' },
      trapasso: { n: 'Lama più lunga', t: 'La Stoccata vera ferisce anche gli altri nemici, per metà danno.' },
      inchino: { n: 'Inchino', t: 'Se la Stoccata vera uccide, riprendi 1 Fiato.' },
    },
  },
  bacchetta: {
    di: 'diva', tipo: 'scena', r: 2, n: 'Bacchetta d\'orchestra', proc: 1, stile: 'Tu dai il tempo, Nana fa il resto.',
    colpo: {
      n: 'Attacco!', uno: 1, c: b => b.mod('ritmo') && (b.f.colpi || 0) % 3 === 2 ? 0 : 1, m: (b, i) => ({ d: b.stima(i, b.a(3), 'colpo') + b.stima(i, graffio(b, i), 'gatta') * ((b.g.doppio ? 2 : 1) + (b.f.bis || 0)) }),
      t: b => `Fai ${b ? b.a(3) : 3} danni e Nana graffia subito lo stesso nemico: altri ${b ? graffio(b, b.ok(b.tg)) : 4}.`,
      usa(b, i) { const n = (b.g.doppio ? 2 : 1) + (b.f.bis || 0); b.colpisci(i, b.a(3), C); for (let k = 0; k < n; k++) if (!b.fine) nanaFa(b, 'graffia', b.ok(i)); },
    },
    tecnica: {
      n: 'Da capo', uno: 1, c: 1, unaVolta: true, m: b => ({ poi: '+1 graffio', gl: nanaFara(b).map(k => ({ graffia: 'graffio', ruba: 'zampa', fusa: 'fusa' }[k])).filter(Boolean) }), t: () => 'Nana fa subito quello che ha in mente. E fino a fine turno, a ogni Attacco! graffia una volta in più.',
      usa(b) { b.f.bis = (b.f.bis || 0) + 1; for (const k of nanaFara(b)) nanaFa(b, k); },
    },
    tecnica2: {
      n: 'Fortissimo', c: 2, unaVolta: true, m: (b, i) => ({ d: graffio(b, i), x: 3, tutti: 1 }), t: () => 'Nana graffia tutti i nemici, tre volte.',
      usa(b) { for (let k = 0; k < 3; k++) for (const j of b.vivi()) if (!b.fine) nanaFa(b, 'graffia', j); },
    },
    mod: {
      artigli: { n: 'Unghie affilate', t: 'Nana graffia con +3 danni.' },
      ritmo: { n: 'Tre quarti', t: 'A ogni turno il terzo Attacco! è gratis.' },
      stoffa: { n: 'Tende rovinate', t: 'Ogni graffio di Nana dà anche Crepa 1. Una volta per nemico a turno.' },
      gazza: { n: 'Gatta ladra', t: 'Quando Nana ruba prende 5 monete, non 2, e ti ridà 1 Fiato nel turno dopo.' },
    },
  },
  candelabro: {
    di: 'diva', tipo: 'scena', r: 3, n: 'Candelabro', proc: 1, stile: 'Finché è acceso, brucia. Quando si spegne, colpisci dal buio.',
    max: b => 3 + (b.mod('bracci') ? 2 : 0), ini(b) { b.g.lumi = this.max(b); },
    h: { inizioTurno(b) { if (b.turno > 1 && b.g.lumi < ARMI.candelabro.max(b)) b.g.lumi++; } },
    colpo: {
      n: 'Cera e buio', uno: 1, c: 1, dm: b => b.g.lumi > 0 || b.g.lumi == null ? b.a(7) : b.a(11) + (b.mod('nera') ? 6 : 0),
      m(b, i) { return { d: b.stima(i, this.dm(b), 'colpo'), s: b.g.lumi > 0 ? b.g.lumi + (b.g.lumi === 1 ? ' accesa' : ' accese') : 'dal buio' }; },
      t: b => `Ogni Colpo spegne una candela: ${b ? b.a(7) : 7} danni e Brucia ${b?.mod('stoppino') ? 5 : 3}. Con le candele spente colpisci dal buio: ${b ? b.a(11) : 11} danni. A ogni turno se ne riaccende una.`,
      usa(b, i) { const n = this.dm(b), luce = b.g.lumi > 0; if (luce) b.g.lumi--; b.colpisci(i, n, C); if (luce) b.stato(i, 'brucia', b.mod('stoppino') ? 5 : 3); else b.chiama('buio', i, n); if (luce && !b.g.lumi && b.mod('fumo')) b.st.schiva = Math.max(b.st.schiva || 0, 1); },
    },
    tecnica: {
      n: 'Riaccendi', c: 1, unaVolta: true, puo: b => b.g.lumi < ARMI.candelabro.max(b), quante: b => Math.max(1, ARMI.candelabro.max(b) - (b.g.lumi || 0)), m(b, i) { const n = this.quante(b); return { d: b.stima(i, b.a(4) * n, 'tecnica'), s: `Brucia ${2 * n}`, tutti: 1 }; }, t: b => `Riaccendi tutte le candele in una fiammata: per ognuna, ${b ? b.a(4) : 4} danni e Brucia 2 a tutti i nemici${b?.g?.lumi != null ? `. Adesso ne riaccendi ${ARMI.candelabro.max(b) - b.g.lumi}` : ''}.`,
      usa(b) { const n = this.quante(b); b.g.lumi = ARMI.candelabro.max(b); b.tutti(b.a(4) * n, T); if (!b.fine) b.statoTutti('brucia', 2 * n); },
    },
    tecnica2: {
      n: 'Soffio', c: 1, unaVolta: true, puo: b => b.g.lumi > 0, m: b => ({ s: 'tutto spento' }), t: () => 'Spegni tutto: la Brucia di tutti i nemici scatta subito. Tu resti al buio, e il Colpo dopo vale doppio.',
      usa(b) { b.g.lumi = 0; b.g.doppio = 1; for (const j of b.vivi()) if (b.foes[j].st.brucia > 0) b.brucia(j); if (b.mod('fumo')) b.st.schiva = Math.max(b.st.schiva || 0, 1); },
    },
    mod: {
      bracci: { n: 'Cinque bracci', t: 'Il Candelabro ha 2 candele in più.' },
      nera: { n: 'Cera nera', t: 'Dal buio fai +6 danni.' },
      stoppino: { n: 'Stoppini lunghi', t: 'Con le candele accese dai Brucia 5, non 3.' },
      fumo: { n: 'Filo di fumo', t: 'Quando si spegne l\'ultima candela, schivi il prossimo attacco.' },
    },
  },
  // ---- solo del Dottor Innesto ----
  pistoni: {
    di: 'dottore', tipo: 'chirurgia', r: 0, n: 'Pugno a pistoni', proc: 0.4, pc: 0.3, stile: 'Ogni pezzo che ti monti è un pugno in più. Il Sovraccarico li fa girare tutti.',
    pugni: b => 1 + accesi(b).length + (b.mod('doppio') ? 1 : 0) + (b.f?.sovra || 0), sovra: b => b?.mod('fusibile') ? 3 : 2,
    colpo: {
      n: 'Pistonata', uno: 1, c: 1, dm: b => b.a(3) + (b.mod('nocche2') ? 1 : 0),
      m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), x: ARMI.pistoni.pugni(b) }),
      t: b => `Un pugno, più uno per ogni innesto acceso${b?.mod('doppio') ? ', più uno di pistone doppio' : ''}: ${b ? b.a(3) : 3} danni l'uno.`,
      usa(b, i) { const x = ARMI.pistoni.pugni(b), n = this.dm(b); for (let k = 0; k < x && !b.fine; k++) b.colpisci(b.ok(i), n, C); if (b.mod('molle')) b.dai(x); },
    },
    tecnica: {
      n: 'Sovraccarico', c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(3) * Math.max(1, accesi(b).length), 'tecnica'), tutti: 1, poi: `+${ARMI.pistoni.sovra(b)} pugni` }),
      t: b => `Ogni innesto acceso scarica ${b ? b.a(3) : 3} danni su tutti i nemici. E fino a fine turno ogni Pistonata dà ${ARMI.pistoni.sovra(b)} pugni in più.`,
      usa(b) { b.f.sovra = (b.f.sovra || 0) + ARMI.pistoni.sovra(b); b.tutti(b.a(3) * Math.max(1, accesi(b).length), T); },
    },
    tecnica2: {
      n: 'Rattoppo', c: 1, unaVolta: true, m: b => ({ s: `cura ${b.a(4)}`, g: b.a(3) * Math.max(1, accesi(b).length) }),
      t: b => `Stringi due bulloni: ti curi di ${b ? b.a(4) : 4}, e prendi ${b ? b.a(3) : 3} Guardia per ogni innesto acceso.`, usa(b) { b.cura(b.a(4)); b.dai(b.a(3) * Math.max(1, accesi(b).length)); },
    },
    mod: {
      doppio: { n: 'Pistone doppio', t: 'Un pugno in più a ogni Pistonata.' },
      nocche2: { n: 'Nocche d\'acciaio', t: 'Ogni pugno fa +1 danno.' },
      molle: { n: 'Ammortizzatori', t: 'Ogni pugno ti dà 1 Guardia.' },
      fusibile: { t1: 1, n: 'Fusibile di scorta', t: 'Il Sovraccarico dà 3 pugni in più, non 2.' },
    },
  },
  bisturi: {
    di: 'dottore', tipo: 'chirurgia', r: 1, n: 'Bisturi', proc: 1, stile: 'Tre tagli sullo stesso nemico, e un pezzo suo diventa tuo.',
    a_che: (b, i) => b.g.tagli?.[b.foes[i]?.uid] || 0,
    asporta(b, e) { // il pezzo si usa fino alla fine dello scontro
      b.g.asportati = (b.g.asportati || 0) + 1; const P = b.P; if (PEZZI[e.id] && !P.innesti?.includes(e.id) && !P.presta?.includes(e.id)) { P.presta = [...(P.presta || []), e.id]; b.rifai(); b.evento({ t: 'innesti', preso: e.id }); } else b.cura(5);
      b.chiama('asportato', e.id); if (b.mod('pulito') && !b.fine) b.respira(1);
    },
    colpo: {
      n: 'Incidi', uno: 1, c: 1, dm: (b, i) => [b.a(4), b.a(6), b.a(11) + (b.mod('larga') ? 9 : 0)][ARMI.bisturi.a_che(b, i)],
      m(b, i) { const k = ARMI.bisturi.a_che(b, i); return { d: b.stima(i, this.dm(b, i), 'colpo'), s: ['primo taglio', 'secondo', 'asporta!'][k] }; },
      t: b => `Primo taglio ${b ? b.a(4) : 4} danni, secondo ${b ? b.a(6) : 6} e Crepa 1, terzo ${b ? b.a(11) : 11}: gli asporti un pezzo, e il suo potere è tuo fino alla fine dello scontro.`,
      usa(b, i) {
        const e = b.foes[i], k = ARMI.bisturi.a_che(b, i), n = this.dm(b, i), salta = b.mod('ferma') && !b.g.incisi ? 1 : 0; b.g.incisi = 1; b.g.tagli = { ...(b.g.tagli || {}), [e.uid]: (k + 1 + (k < 2 ? salta : 0)) % 3 };
        b.colpisci(i, n, { f: 'colpo', perf: k === 2 }); if (k === 1) b.stato(i, 'crepa', 1); if (b.mod('garze')) b.dai(2); if (k === 2) ARMI.bisturi.asporta(b, e);
      },
    },
    tecnica: {
      n: 'Operazione d\'urgenza', c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(6), 'tecnica'), tutti: 1, poi: 'poi asporti' }),
      t: b => `${b ? b.a(6) : 6} danni a tutti i nemici, e su ognuno sei due tagli più avanti: quello dopo asporta.`,
      usa(b) { const g = { ...(b.g.tagli || {}) }; for (const j of b.vivi()) { const u = b.foes[j].uid; g[u] = 2; } b.g.tagli = g; b.tutti(b.a(6), T); },
    },
    tecnica2: {
      n: 'Punti di sutura', c: 1, unaVolta: true, m: b => ({ s: `cura ${b.a(4) + b.a(3) * Math.min(3, b.g.asportati || 0)}`, g: b.a(4) }),
      t: b => `Ti curi di ${b ? b.a(4) : 4}, più ${b ? b.a(3) : 3} per ogni pezzo asportato in questo scontro (fino a 3). Prendi ${b ? b.a(4) : 4} Guardia.`, usa(b) { b.cura(b.a(4) + b.a(3) * Math.min(3, b.g.asportati || 0)); b.dai(b.a(4)); },
    },
    mod: {
      larga: { n: 'Lama larga', t: 'Quando asporti un pezzo fai +9 danni.' },
      ferma: { n: 'Mano ferma', t: 'In ogni scontro il primo Incidi vale due tagli.' },
      pulito: { n: 'Taglio pulito', t: 'Quando asporti un pezzo riprendi 1 Fiato.' },
      garze: { n: 'Garze sul manico', t: 'Ogni Incidi ti dà 2 Guardia.' },
    },
  },
  trapano: {
    di: 'dottore', tipo: 'chirurgia', r: 2, n: 'Trapano a molla', proc: 0.6, pc: 0.5, stile: 'Più insisti nello stesso turno, più va a fondo.',
    giri: (b, prima) => ((prima ? (b.f.colpi || 0) + 1 : Math.max(1, b.f.colpi || 0)) + (b.mod('mandrino') ? 1 : 0)) * (b.g.caldo ? 3 : 1),
    colpo: {
      n: 'Fora', uno: 1, c: 1, dm: b => b.a(3.4) + (b.mod('diamante') ? 2 : 0), m: (b, i) => ({ d: b.stima(i, b.def('colpo').dm(b), 'colpo'), x: ARMI.trapano.giri(b, 1) }),
      t: b => `Un giro la prima volta, due la seconda, tre la terza... ${b ? b.a(3.4) : 3} danni a giro, e ignora la Guardia. A ogni turno si ricomincia.`,
      usa(b, i) { const x = ARMI.trapano.giri(b), n = this.dm(b); if (!b.inEco) b.g.caldo = 0; for (let k = 0; k < x && !b.fine; k++) b.colpisci(b.ok(i), n, { f: 'colpo', perf: true }); if (b.mod('schegge') && !b.fine) b.stato(b.ok(i), 'crepa', 1); b.chiama('forato', x); },
    },
    tecnica: {
      n: 'Surriscalda', c: 0, unaVolta: true, puo: b => !b.g.caldo, m: b => ({ s: b.mod('olio') ? 'giri tripli' : 'giri tripli, ti scotti' }), t: b => `Il prossimo Fora fa il triplo dei giri. Conviene dopo averne già dati tanti.${b?.mod('olio') ? '' : ' Ti scotti: Brucia 3 su di te.'}`,
      usa(b) { b.g.caldo = 1; if (!b.mod('olio')) b.prendi('brucia', 3); },
    },
    tecnica2: {
      n: 'Da parte a parte', uno: 1, c: 1, unaVolta: true, puo: b => accesi(b).length > 0, m: (b, i) => ({ d: b.stima(i, b.a(7) * accesi(b).length, 'tecnica') }),
      t: b => `Al nemico scelto fai ${b ? b.a(7) : 7} danni per ogni innesto acceso. Agli altri la metà.`, usa(b, i) { const n = b.a(7) * accesi(b).length; b.colpisci(i, n, T); for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.ceil(n / 2), T); },
    },
    mod: {
      diamante: { n: 'Punta di diamante', t: 'Ogni giro fa +2 danni.' },
      mandrino: { n: 'Mandrino largo', t: 'Ogni Fora fa un giro in più.' },
      schegge: { n: 'Schegge', t: 'Ogni Fora dà Crepa 1.' },
      olio: { t1: 1, n: 'Olio da taglio', t: 'Quando surriscaldi il trapano non ti scotti più.' },
    },
  },
  defibrillatore: {
    di: 'dottore', tipo: 'chirurgia', r: 3, n: 'Defibrillatore', proc: 1, stile: 'La scarica salta da un nemico all\'altro. E se muori, ne avanza una per te.',
    h: { morte(b) { const P = b.P; if (P.hp > 0 || P.ripreso === P.piano) return; P.ripreso = P.piano; P.hp = Math.ceil(P.hpMax * 0.2); b.evento({ t: 'rialzati', hp: P.hp, s: 'Libera!' }); b.chiama('ripreso'); } },
    colpo: {
      n: 'Scarica', uno: 1, c: 1, m(b, i) { const s = b.stima(i, b.modifica('fulmine', b.a(6) + (b.mod('bobina') ? 4 : 0), i), 'fulmine'), solo = b.nVivi() < 2; return { d: b.stima(i, b.a(6), 'colpo') + (solo ? s * this.salti(b) : 0), s: solo ? '' : `salta: ${s}` }; }, salti: b => 1 + (b.mod('piastre') ? 1 : 0),
      t: b => `${b ? b.a(6) : 6} danni, poi un fulmine da ${(b ? b.a(6) : 6) + (b?.mod('bobina') ? 4 : 0)} salta su un nemico a caso. Una volta a piano, se muori, ti rialzi con il 20% della vita.`,
      usa(b, i) { b.colpisci(i, b.a(6), C); for (let k = 0; k < this.salti(b) && !b.fine; k++) b.fulmine(b.a(6) + (b.mod('bobina') ? 4 : 0), b.aCaso(i)); if (b.mod('terra')) b.dai(3); },
    },
    tecnica: {
      n: 'Libera!', c: b => b.mod('massima') ? 1 : 2, unaVolta: true, puo: b => accesi(b).length > 0 || (b.g.spenti || []).length > 0, m: (b, i) => ({ d: b.stima(i, b.modifica('fulmine', b.a(4) * (accesi(b).length + (b.g.spenti || []).length + (b.f.colpi || 0)), i), 'fulmine'), tutti: 1 }),
      t: b => `Riaccendi tutti gli innesti spenti. Poi un fulmine su ogni nemico: ${b ? b.a(4) : 4} danni per ogni innesto acceso e per ogni Scarica di questo turno.`, usa(b) { riaccendi(b); const n = b.a(4) * (accesi(b).length + (b.f.colpi || 0)); for (const j of b.vivi()) if (!b.fine) b.fulmine(n, j); },
    },
    tecnica2: {
      n: 'Massaggio cardiaco', c: 1, unaVolta: true, puo: b => accesi(b).length > 0, m: b => ({ s: `cura ${b.a(2) * accesi(b).length}` }), t: b => `Ti curi di ${b ? b.a(2) : 2} per ogni innesto acceso. Al prossimo turno il Rigetto non ti fa niente.`, usa(b) { b.cura(b.a(2) * accesi(b).length); b.g.calma = 1; },
    },
    mod: {
      piastre: { n: 'Piastre larghe', t: 'La Scarica salta una volta in più.' },
      bobina: { n: 'Bobina di rame', t: 'Ogni salto fa +4 danni.' },
      terra: { n: 'Messa a terra', t: 'Ogni Scarica ti dà 3 Guardia.' },
      massima: { t1: 1, n: 'Carica massima', t: 'Libera! costa 1 Fiato in meno.' },
    },
  },
  // ---- solo di Mastro Zolfo ----
  becher: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 0, n: 'Becher', proc: 1, pc: 0.8, stile: 'Versa quello che capita, mescola, lancia. Ma non riempirlo troppo.',
    ini(b) { prepara(b); },
    colpo: {
      n: 'Versa', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(4), 'colpo'), tutti: b.mod('beccuccio') ? 1 : 0, gl: [REAGENTI[b.g.coda[0]][1]], s: b.g.bec.length >= capienza(b) ? 'scoppia!' : '' }),
      t: b => `Uno schizzo da ${b ? b.a(4) : 4} danni, e il prossimo reagente finisce nel becher. Il ${b?.mod('largo') ? 'quinto' : 'quarto'} te lo fa scoppiare in mano: ${b ? quantoScoppia(b) : 13} danni a tutti, e 7 a te.`,
      usa(b, i) { if (b.mod('beccuccio')) b.tutti(b.a(4), C); else b.colpisci(i, b.a(4), C); if (!b.inEco) versa(b); },
    },
    tecnica: { n: 'Lancia', uno: 1, c: 1, puo: b => !!b.g.bec, m: (b, i) => mostra(b, i, b.g.bec), t: () => 'Lancia quello che hai mescolato. Cosa succede dipende dai colori: ogni ricetta che scopri resta scritta nel ricettario.', usa(b, i) { lancia(b, i, { resta: b.mod('fondo') }); } },
    tecnica2: {
      n: 'Lancio caricato', uno: 1, c: 2, unaVolta: true, puo: b => !!b.g.bec, m(b, i) { const f = b.g.forte || 1; b.g.forte = f * 1.5; const m = mostra(b, i, b.g.bec); b.g.forte = f; return m; },
      t: () => 'Lancia la ricetta con metà forza in più. Poi un altro reagente cade da solo nel becher.', usa(b, i) { if (!b.inEco) b.g.forte = (b.g.forte || 1) * 1.5; lancia(b, i); if (!b.inEco && !b.fine) versa(b); },
    },
    mod: {
      largo: { n: 'Becher grande', t: 'Scoppia al quinto reagente. Il quarto aggiunge alla ricetta anche il suo effetto da solo.' },
      gomma: { n: 'Tappo di gomma', t: 'Quando ti scoppia in mano non ti fai male.' },
      beccuccio: { n: 'Beccuccio storto', t: 'Lo schizzo di Versa prende tutti i nemici.' },
      fondo: { t1: 1, n: 'Fondo sporco', t: 'Dopo un Lancio, l\'ultimo reagente resta nel becher.' },
    },
  },
  contagocce: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 1, n: 'Contagocce', proc: 0.8, pc: 0.7, stile: 'Ogni goccia fa effetto da sola, e intanto il becher si riempie.',
    ini(b) { prepara(b); }, forza: b => (b.mod('doppia') && !b.f.gocce ? 1.3 : 0.65),
    colpo: {
      n: 'Goccia', uno: 1, c: 1, m(b, i) { const f = b.g.forte || 1; b.g.forte = ARMI.contagocce.forza(b); const m = mostra(b, i, b.g.coda[0]); b.g.forte = f; return { ...m, gl: [REAGENTI[b.g.coda[0]][1]], s: b.g.bec.length >= capienza(b) ? 'scoppia!' : m.d ? '' : m.s }; },
      t: () => 'La ricetta da un reagente parte subito, un po\' più debole. E la goccia finisce anche nel becher: alla quarta scoppia.',
      usa(b, i) { const k = b.g.coda[0], f = b.g.forte || 1; b.g.forte = ARMI.contagocce.forza(b); b.f.gocce = 1; lancia(b, i, { k }); b.g.forte = f; if (b.mod('scuro')) b.dai(3); if (!b.inEco) versa(b); },
    },
    tecnica: { n: 'Lancia', uno: 1, c: b => b.mod('ago') ? 1 : 2, puo: b => !!b.g.bec, m: (b, i) => mostra(b, i, b.g.bec), t: () => 'Lancia quello che hai mescolato. Cosa succede dipende dai colori: ogni ricetta che scopri resta scritta nel ricettario.', usa(b, i) { lancia(b, i); } },
    tecnica2: { n: 'Travasa', c: 1, unaVolta: true, puo: b => !!b.g.bec, m: b => ({ g: b.a(4) * b.g.bec.length, s: 'svuota' }), t: b => `Rovesci il becher davanti a te: ${b ? b.a(4) : 4} Guardia per ogni reagente. Il becher resta vuoto.`, usa(b) { const n = b.inEco ? 1 : b.g.bec.length; b.dai(b.a(4) * n); if (!b.inEco) { b.g.bec = ''; b.evento({ t: 'reagente', bec: '', coda: b.g.coda }); } } },
    mod: {
      doppia: { n: 'Goccia grossa', t: 'La prima Goccia di ogni turno vale il doppio.' },
      ago: { t1: 1, n: 'Ago sottile', t: 'Lanciare costa 1 Fiato.' },
      scuro: { n: 'Vetro scuro', t: 'Ogni Goccia ti dà 3 Guardia.' },
      gomma: { n: 'Tappo di gomma', t: 'Quando ti scoppia in mano non ti fai male.' },
    },
  },
  pentola: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 2, n: 'Pentola a pressione', proc: 0.9, pc: 0.8, stile: 'Niente ricette: solo pressione. Più aspetti, più è grosso il botto.',
    ini(b) { prepara(b); }, capienza: 6, h: { inizioTurno(b) { if (b.turno > 1) versa(b); } },
    botto(b, n = (b.g.bec || '').length) { const x = [...(b.g.bec || '')].filter(k => k === 'g').length; return Math.round((b.a(2.5) * n + b.a(1.5) * n * n + b.a(3) * x) * (b.mod('coperchio2') ? 1.25 : 1)); },
    colpo: {
      n: 'Butta dentro', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), gl: [REAGENTI[b.g.coda[0]][1]], s: b.g.bec.length >= capienza(b) ? 'scoppia!' : `pressione ${b.g.bec.length + 1}` }),
      t: b => `Uno schizzo da ${b ? b.a(6) : 6} danni, e un reagente nella pentola. A ogni turno ce ne cade uno da solo. Al settimo salta tutto: male a tutti, e 12 danni a te.`, usa(b, i) { b.colpisci(i, b.a(6), C); if (!b.inEco) versa(b); },
    },
    tecnica: {
      n: 'Apri la valvola', c: b => b.mod('svelta') ? 0 : 1, unaVolta: true, puo: b => !!b.g.bec, m: (b, i) => ({ d: b.stima(i, ARMI.pentola.botto(b), 'tecnica'), tutti: 1 }),
      t: () => 'Il botto cresce più in fretta della pressione, e prende tutti. Ogni rosso dà Brucia 3, ogni giallo fa danni in più, ogni blu ti dà 4 Guardia, ogni verde dà Muffa 2.',
      usa(b) { const v = b.inEco ? 'rgb' : b.g.bec, n = ARMI.pentola.botto(b, b.inEco ? 3 : undefined), q = k => [...v].filter(x => x === k).length; if (!b.inEco) { b.g.bec = b.mod('fondo2') ? v.slice(-2) : ''; b.evento({ t: 'valvola', n: v.length }); b.evento({ t: 'reagente', bec: b.g.bec, coda: b.g.coda }); } b.tutti(n, T); if (q('r')) b.statoTutti('brucia', 3 * q('r')); if (q('b')) b.dai(b.a(4) * q('b')); if (q('v')) b.statoTutti('muffa', 2 * q('v')); },
    },
    tecnica2: {
      n: 'Fischio', uno: 1, c: 1, unaVolta: true, puo: b => (b.g.bec || '').length >= 2, m: (b, i) => ({ d: b.stima(i, Math.round(ARMI.pentola.botto(b) * 1.4), 'tecnica'), s: 'uno solo' }),
      t: () => 'Tutto il vapore su un nemico solo: il 40% di danni in più, e lo stordisce se la pressione è almeno 4.', usa(b, i) { const L = b.g.bec.length, n = Math.round(ARMI.pentola.botto(b, b.inEco ? 3 : undefined) * 1.4); if (!b.inEco) { b.g.bec = b.mod('fondo2') ? b.g.bec.slice(-2) : ''; b.evento({ t: 'valvola', n: L }); b.evento({ t: 'reagente', bec: b.g.bec, coda: b.g.coda }); } b.colpisci(i, n, T); if (L >= 4 && !b.fine) b.stordisci(i); },
    },
    mod: {
      coperchio2: { n: 'Coperchio avvitato', t: 'Il botto fa il 25% di danni in più.' },
      svelta: { t1: 1, n: 'Valvola svelta', t: 'Aprire la valvola è gratis.' },
      fondo2: { n: 'Brodo avanzato', t: 'Dopo il botto restano 2 di pressione.' },
      gomma: { n: 'Guarnizione nuova', t: 'Se ti salta in faccia non ti fai male.' },
    },
  },
  gemelli: {
    di: 'zolfo', tipo: 'chimica', chimica: 1, r: 3, n: 'Becher gemelli', proc: 1, pc: 0.8, stile: 'Due becher, una ricetta. Quindi due ricette.',
    ini(b) { prepara(b); },
    colpo: {
      n: 'Versa in due', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(4), 'colpo'), gl: [REAGENTI[b.g.coda[0]][1]], s: b.g.bec.length >= capienza(b) ? 'scoppia!' : '' }),
      t: b => `Uno schizzo da ${b ? b.a(4) : 4} danni, e il prossimo reagente finisce in tutti e due i becher. Il quarto te li fa scoppiare in mano.`, usa(b, i) { b.colpisci(i, b.a(4), C); if (!b.inEco) versa(b); },
    },
    tecnica: { n: 'Doppio lancio', uno: 1, c: b => b.mod('polsi') ? 1 : 2, puo: b => !!b.g.bec, m(b, i) { const m = mostra(b, i, b.g.bec); return { ...m, s: m.s === '???' ? '???' : [m.s, 'x2'].filter(Boolean).join(', ') }; }, t: () => 'La ricetta parte due volte: una sul nemico scelto, una su un altro a caso.', usa(b, i) { const k = b.inEco ? b.g.ultimaR : b.g.bec, f = b.g.forte; lancia(b, i); if (!b.fine && k) { b.g.forte = f; lancia(b, b.aCaso(i), { k }); b.g.forte = 1; } } },
    tecnica2: { n: 'Brindisi', c: 1, unaVolta: true, puo: b => !!b.g.bec, m: b => ({ s: `cura ${b.a(3) * b.g.bec.length}, Forza ${b.g.bec.length}` }), t: b => `Te li bevi tutti e due: ti curi di ${b ? b.a(3) : 3} per ogni reagente, e per questo turno fai +1 danno per ognuno.`, usa(b) { const n = b.inEco ? 1 : b.g.bec.length; b.cura(b.a(3) * n); b.st.forza = (b.st.forza || 0) + n; b.evento({ t: 'tuoStato', k: 'forza', n, tot: b.st.forza }); if (!b.inEco) { b.g.bec = ''; b.evento({ t: 'reagente', bec: '', coda: b.g.coda }); } } },
    mod: {
      polsi: { t1: 1, n: 'Polsi allenati', t: 'Il Doppio lancio costa 1 Fiato.' },
      largo: { n: 'Becher grandi', t: 'Scoppiano al quinto reagente. Il quarto aggiunge alla ricetta anche il suo effetto da solo.' },
      gomma: { n: 'Tappi di gomma', t: 'Quando ti scoppiano in mano non ti fai male.' },
      specchiati: { n: 'Specchiati', t: 'Ogni Doppio lancio ti dà 5 Guardia.' },
    },
    h: { lanciata(b) { if (b.mod('specchiati')) b.dai(5); } },
  },
  // ---- solo di Ctrl+Z ----
  terminale: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 0, n: 'Terminale', proc: 0.7, pc: 0.35, stile: 'Scrivi una riga, poi un\'altra. Poi falle partire tutte.',
    ini(b) { avvia(b); },
    colpo: {
      n: 'Scrivi', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(b.mod('meccanica') ? 6 : 3), 'colpo'), gl: [RIGHE[b.g.poi[0]].g], s: b.g.prog.length >= largo(b) ? 'via la 1ª' : '' }),
      t: b => `${b ? b.a(b.mod('meccanica') ? 6 : 3) : 3} danni, e la prossima riga entra nel programma. Ne tiene ${b?.g ? largo(b) : 5}: poi cade la più vecchia.`,
      usa(b, i) { b.colpisci(i, b.a(b.mod('meccanica') ? 6 : 3), C); if (b.inEco) return; scrivi(b); if (b.mod('completa') && !b.f.completa) { b.f.completa = 1; scrivi(b); } },
    },
    tecnica: { n: 'Esegui', uno: 1, c: b => b.mod('indenta') && b.g.prog?.length >= largo(b) ? 0 : 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Tutte le righe partono, dalla prima all\'ultima. Il programma resta: al prossimo turno lo rifai partire.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'In produzione', uno: 1, c: 2, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i, { volte: 2 }), t: () => 'Il programma parte due volte di fila, poi si cancella tutto tranne l\'ultima riga. Di venerdì sera.', usa(b, i) { esegui(b, i); if (b.inEco) return; if (!b.fine) esegui(b, i); if (!b.fine) svuota(b, 1); } },
    mod: {
      meccanica: { n: 'Tastiera meccanica', t: 'Scrivi fa il doppio dei danni. E del rumore.' },
      completa: { n: 'Autocompletamento', t: 'Il primo Scrivi di ogni turno aggiunge due righe.' },
      schermo: { n: 'Doppio schermo', t: 'Il programma tiene 2 righe in più.' },
      indenta: { t1: 1, n: 'Codice pulito', t: 'Se il programma è pieno, Esegui è gratis.' },
    },
  },
  mouse: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 1, n: 'Mouse', proc: 0.5, pc: 0.35, capienza: 4, stile: 'Due clic, due colpi. Il programma è corto, ma si riempie subito.',
    ini(b) { avvia(b); }, clic: b => b.mod('rotellina') ? 3 : 2,
    colpo: {
      n: 'Doppio clic', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(3), 'colpo'), x: ARMI.mouse.clic(b), gl: [RIGHE[b.g.poi[0]].g], g: b.mod('tappetino') ? 2 : 0 }),
      t: b => `${b?.mod('rotellina') ? 3 : 2} colpi da ${b ? b.a(3) : 3} danni, e la prossima riga entra nel programma. Ne tiene ${b?.g ? largo(b) : 4}.`, usa(b, i) { for (let k = 0; k < ARMI.mouse.clic(b) && !b.fine; k++) b.colpisci(b.ok(i), b.a(3), C); if (b.mod('tappetino')) b.dai(2); if (!b.inEco) scrivi(b); },
    },
    tecnica: { n: 'Invio', uno: 1, c: b => b.mod('senzafilo') ? 0 : 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Tutte le righe partono, dalla prima all\'ultima. Il programma resta lì.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'Nel cestino', uno: 1, c: 2, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Il programma parte. Se poi al nemico scelto resta meno del 30% della vita, finisce nel cestino: sparisce. I boss no.', usa(b, i) { esegui(b, i); const e = b.foes[i]; if (b.fine || !e || e.hp <= 0 || NEMICI[e.id].boss || NEMICI[e.id].cresce || e.hp >= e.max * 0.3) return; b.evento({ t: 'cestino', i }); b.colpisci(i, e.hp + e.guardia, { f: 'dono', perf: true, sicuro: true }); } },
    mod: {
      rotellina: { n: 'Rotellina', t: 'Il Doppio clic ne fa tre.' },
      tappetino: { n: 'Tappetino', t: 'Ogni Doppio clic ti dà 2 Guardia.' },
      macro: { n: 'Tasti programmabili', t: 'Il programma tiene 2 righe in più.' },
      senzafilo: { t1: 1, n: 'Senza filo', t: 'Invio è gratis.' },
    },
  },
  chiavetta: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 2, n: 'Chiavetta USB', proc: 0.7, pc: 0.4, stile: 'Non entra mai al primo tentativo. Al terzo, copia il nemico.',
    ini(b) { avvia(b); b.g.giri = 0; }, serve: b => b.mod('segno') ? 2 : 3, entra: b => (b.g.giri || 0) + 1 >= ARMI.chiavetta.serve(b),
    copiato(b, i) { const e = b.foes[i], p = e && b.previsto(e); return p && p[0] ? Math.max(b.a(12), Math.round(p[0] * p[1] * 0.95)) : b.a(12); },
    colpo: {
      n: 'Infila', uno: 1, c: 1, m(b, i) { const si = ARMI.chiavetta.entra(b); return { d: b.stima(i, b.a(6), 'colpo'), n: si ? 'Stavolta entra' : (b.g.giri || 0) ? 'Girala' : 'Infila', gl: [si ? 'incolla' : RIGHE[b.g.poi[0]].g], s: si ? `copia ${ARMI.chiavetta.copiato(b, i)}` : '' }; },
      t: b => `${b ? b.a(6) : 5} danni e la prossima riga nel programma. Al ${b?.mod('segno') ? 'secondo' : 'terzo'} tentativo entra davvero: al posto della riga copia l'attacco che il nemico sta per fare.`,
      usa(b, i) { const si = ARMI.chiavetta.entra(b), v = si ? ARMI.chiavetta.copiato(b, i) : 0; b.colpisci(i, b.a(6), C); if (b.inEco) return; b.g.giri = si ? 0 : (b.g.giri || 0) + 1; if (si) { b.evento({ t: 'entrata', v }); scrivi(b, 'incolla:' + v); b.chiama('copiato', v); } else scrivi(b); },
    },
    tecnica: { n: 'Esegui', uno: 1, c: b => b.mod('porta') ? 0 : 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => prova(b, i), t: () => 'Tutte le righe partono, dalla prima all\'ultima. Il programma resta: al prossimo turno lo rifai partire.', usa(b, i) { esegui(b, i); } },
    tecnica2: { n: 'Formatta', c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => ({ d: b.stima(i, b.a(9) * b.g.prog.length, 'tecnica'), tutti: 1 }), t: b => `Cancelli tutto il programma: ogni riga fa ${b ? b.a(9) : 9} danni a tutti i nemici.`, usa(b) { const n = b.inEco ? 2 : b.g.prog.length; if (!b.inEco) svuota(b); b.tutti(b.a(9) * n, T); } },
    mod: {
      segno: { n: 'Segno col pennarello', t: 'Entra già al secondo tentativo.' },
      capiente: { n: 'Più capiente', t: 'Il programma tiene 2 righe in più.' },
      cifrata: { n: 'Cifrata', t: 'Ogni attacco incollato ti dà anche 4 Guardia, di più se l\'arma è affilata.' },
      porta: { t1: 1, n: 'Porta veloce', t: 'Esegui è gratis.' },
    },
  },
  assistente: {
    di: 'ctrlz', tipo: 'codice', codice: 1, r: 3, n: 'Assistente IA', proc: 0.65, pc: 0.35, stile: 'Scrive lui, il doppio di te. Con molta sicurezza.',
    ini(b) { avvia(b); }, doppie: b => b.mod('ragiona') ? 0.45 : 0.25,
    colpo: {
      n: 'Chiedi', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(5), 'colpo'), gl: b.g.poi.slice(0, 2).map(k => RIGHE[k].g), g: b.mod('gentile') ? 3 : 0 }), t: b => `${b ? b.a(5) : 5} danni, e l'assistente scrive due righe invece di una. Il programma ne tiene ${b?.g ? largo(b) : 5}.`,
      usa(b, i) { b.colpisci(i, b.a(5), C); if (b.mod('gentile')) b.dai(3); if (b.inEco) return; scrivi(b); scrivi(b); },
    },
    tecnica: { n: 'Genera', uno: 1, c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: (b, i) => ({ ...prova(b, i), s: 'o di più' }), t: b => `Il programma parte. Ogni riga ha il ${b?.mod('ragiona') ? 45 : 25}% di partire due volte: «per sicurezza».`, usa(b, i) { esegui(b, i, { doppie: ARMI.assistente.doppie(b) }); } },
    tecnica2: { n: 'Riscrivi meglio', uno: 1, c: 1, unaVolta: true, puo: b => b.g.prog?.length > 0, m: b => ({ s: `${b.g.prog.length} righe nuove` }), t: () => 'L\'assistente cambia tutte le righe con altre a caso, poi il programma parte con il 25% di forza in più. Era meglio prima? Chissà.', usa(b, i) { if (!b.inEco) riscrivi(b); esegui(b, i, { forza: 1.25 }); } },
    mod: {
      contesto: { n: 'Più memoria', t: 'Il programma tiene 2 righe in più.' },
      gentile: { n: '«Ottima domanda!»', t: 'Ogni Chiedi ti dà 3 Guardia.' },
      allucina: { n: 'Allucinazioni', t: 'I Bug capitano tre volte più spesso, e mai quello inutile.' },
      ragiona: { t1: 1, n: 'Ci pensa su', t: 'Con Genera le righe partono due volte il 45% delle volte.' },
    },
  },
  // ---- solo di Madama Tempera ----
  pennello: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 0, n: 'Pennello', proc: 0.9, pc: 0.7, stile: 'Fai il ritratto a chi hai davanti. Poi il ritratto scende e gli mena.',
    colpo: {
      n: 'Pennellata', uno: 1, c: 1, d: b => b.a(5) + (b.mod('punta') ? b.a(3) : 0), m: (b, i) => ({ d: b.stima(i, ARMI.pennello.colpo.d(b), 'colpo'), s: TRATTO(b) }), t: b => `${b ? ARMI.pennello.colpo.d(b) : 5} danni e una pennellata sulla tela: dipingi il nemico che hai colpito. Con ${PIENA} è un Capolavoro.`,
      usa(b, i) { b.colpisci(i, this.d(b), C); if (!b.inEco) { dipingi(b, i, b.mod('setola') && !b.f.setola ? 2 : 1); b.f.setola = 1; } },
    },
    tecnica: VITA,
    tecnica2: { n: 'Getto di colore', uno: 1, c: 1, unaVolta: true, puo: b => b.g.tratti > 0, m: (b, i) => ({ d: b.stima(i, b.a(7) * (b.g.tratti || 0) * (b.g.tratti >= PIENA ? 1.5 : 1), 'tecnica'), tutti: b.g.tratti >= PIENA ? 1 : 0 }), t: b => `Butti tutto il colore addosso al nemico: ${b ? b.a(7) : 7} danni per ogni pennellata. Se era un Capolavoro, il 50% in più e prende tutti.`, usa(b, i) { const n = b.inEco ? 2 : b.g.tratti, x = Math.round(b.a(7) * n * (n >= PIENA ? 1.5 : 1)); if (!b.inEco) pulisci(b); if (n >= PIENA) b.tutti(x, T); else b.colpisci(i, x, T); } },
    mod: {
      setola: { n: 'Setole larghe', t: 'La prima Pennellata di ogni turno vale per due.' },
      punta: { n: 'Punta fine', t: 'Le Pennellate fanno 3 danni in più, di più se l\'arma è affilata.' },
      olio: { t1: 1, n: 'Colori a olio', t: 'La creatura nasce con 2 pennellate in più.' },
      svelta: { t1: 1, n: 'Mano svelta', t: 'Prende vita è gratis.' },
    },
  },
  spatola: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 1, n: 'Spatola', proc: 0.9, pc: 0.7, tinta: { f: 0.75, v: 1.45 }, stile: 'Colore a palate. Le creature sono lente, ma non le butti giù.',
    colpo: { n: 'Spatolata', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(4), 'colpo'), g: b.a(b.mod('grana') ? 4 : 2), s: TRATTO(b) }), t: b => `${b ? b.a(4) : 4} danni, ${b ? b.a(b.mod('grana') ? 4 : 2) : 2} Guardia e una pennellata bella grossa. Le creature hanno il 45% di vita in più, ma picchiano meno.`, usa(b, i) { b.colpisci(i, b.a(4), C); b.dai(b.a(b.mod('grana') ? 4 : 2)); if (!b.inEco) { dipingi(b, i, b.mod('doppiamano') && !b.f.setola ? 2 : 1); b.f.setola = 1; } } },
    tecnica: VITA,
    tecnica2: { n: 'Stucco', c: 1, unaVolta: true, puo: b => b.g.tratti > 0, m: b => ({ g: b.a(6) * (b.g.tratti || 0), s: b.g.tratti >= PIENA ? 'Debole a tutti' : '' }), t: b => `Ti spalmi la tela davanti: ${b ? b.a(6) : 6} Guardia per ogni pennellata. Se era un Capolavoro, tutti i nemici prendono anche Debole 2.`, usa(b) { const n = b.inEco ? 2 : b.g.tratti; if (!b.inEco) pulisci(b); b.dai(b.a(6) * n); if (n >= PIENA) b.statoTutti('debole', 2); } },
    mod: {
      grana: { n: 'Pasta grossa', t: 'La Spatolata dà il doppio della Guardia.' },
      doppiamano: { n: 'Doppia mano', t: 'La prima Spatolata di ogni turno vale per due pennellate.' },
      crosta: { t1: 1, n: 'Crosta dura', t: 'Chi colpisce la creatura si fa 4 danni, di più se l\'arma è affilata.' },
      asciuga: { t1: 1, n: 'Asciuga in fretta', t: 'Appena prende vita, la creatura attacca subito.' },
    },
  },
  bomboletta: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 2, n: 'Bomboletta', proc: 0.7, pc: 0.6, stile: 'Vernice per tutti. Chi non voleva il ritratto ce l\'ha uguale.',
    colpo: { n: 'Spruzzo', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(b.mod('ugello') ? 7 : 5), 'colpo'), tutti: 1, s: TRATTO(b) }), t: b => `${b ? b.a(b.mod('ugello') ? 7 : 5) : 5} danni a tutti i nemici, e una pennellata sul ritratto di quello scelto.`, usa(b, i) { b.tutti(b.a(b.mod('ugello') ? 7 : 5), C); if (b.mod('vapori')) b.statoTutti('muffa', 1); if (!b.inEco) { dipingi(b, i, b.mod('agitare') && !b.g.agitata ? 3 : 1); b.g.agitata = 1; } } },
    tecnica: VITA,
    tecnica2: { n: 'Murale', c: 2, unaVolta: true, puo: b => b.g.tratti > 0, m: (b, i) => ({ d: b.stima(i, Math.round(b.a(5) * (b.g.tratti || 0) * (b.g.tratti >= PIENA ? 1.6 : 1)), 'tecnica'), tutti: 1 }), t: b => `Copri tutta la parete, nemici compresi: ${b ? b.a(5) : 5} danni a tutti per ogni pennellata. Se era un Capolavoro, il 60% in più.`, usa(b) { const n = b.inEco ? 2 : b.g.tratti; if (!b.inEco) pulisci(b); b.tutti(Math.round(b.a(5) * n * (n >= PIENA ? 1.6 : 1)), T); } },
    mod: {
      ugello: { n: 'Ugello largo', t: 'Lo Spruzzo fa la metà dei danni in più.' },
      agitare: { n: 'Agitare bene', t: 'Il primo Spruzzo di ogni scontro vale per tre pennellate.' },
      vapori: { n: 'Vapori', t: 'Ogni Spruzzo dà Muffa 1 a tutti i nemici.' },
      stencil: { t1: 1, n: 'Stencil', t: 'Quando la creatura si scioglie, lascia 3 pennellate sulla tela.' },
    },
  },
  cavalletto: {
    di: 'tempera', tipo: 'pittura', pittura: 1, r: 3, n: 'Cavalletto d\'autore', proc: 1, pc: 0.8, tinta: { copia: 1 }, stile: 'Dal vero. Il ritratto mena forte quanto l\'originale.',
    colpo: { n: 'Dal vero', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(5), 'colpo'), s: (b.g.tratti || 0) >= PIENA ? 'tela piena' : `${Math.min(PIENA, (b.g.tratti || 0) + 2)} su ${PIENA}` }), t: b => `${b ? b.a(5) : 5} danni e due pennellate. La creatura impara l'attacco che il nemico sta per fare: più è finita, più colpisce come lui.`, usa(b, i) { b.colpisci(i, b.a(5), C); if (b.mod('posa')) b.stato(i, 'debole', 1); if (!b.inEco) dipingi(b, i, 2); } },
    tecnica: VITA,
    tecnica2: { n: 'Autoritratto', c: 2, unaVolta: true, puo: b => b.g.tratti > 0, m(b) { if (!b.g.tratti) return { s: 'tela vuota' }; const c = futura(b, 3); return { cr: [INDOLI[indole(c.id)].g, forzaCrea(b, c), c.vita], s: `cura ${b.a(2) * b.g.tratti}` }; }, t: b => `Il ritratto prende vita con 3 pennellate in più, e tu ti curi di ${b ? b.a(2) : 2} per ogni pennellata sulla tela.`, usa(b) { if (b.inEco) return agisce(b); const n = b.g.tratti; anima(b, 3); b.cura(b.a(2) * n); } },
    mod: {
      posa: { n: 'Stai fermo', t: 'Dal vero dà anche Debole 1.' },
      telona: { n: 'Tela grande', t: 'La creatura può crescere fino a 9 pennellate.' },
      luce: { n: 'La luce giusta', t: 'Un Capolavoro attacca due volte per turno.' },
      svelta: { t1: 1, n: 'Mano svelta', t: 'Prende vita è gratis.' },
    },
  },
};
Object.assign(ARMI, SUE, MITICHE); // le armi personali venute dopo, e quelle che si fondono dall'oste
// Quanto pesano Colpo e Tecnica di ogni arma, uno contro l'altra: i numeri stanno in REGOLE.armi, e cambiano insieme danni, carte e descrizioni
export function pesa(id, colpo = 1, tecnica = 1) {
  for (const k of ['colpo', 'tecnica', 'tecnica2']) { const D = ARMI[id]?.[k], f = k === 'colpo' ? colpo : tecnica; if (!D) continue; const o = D._o || D, N = { ...o, _o: o };
    if (f !== 1) for (const n in o) if (typeof o[n] === 'function' && !['c', 'puo', 'serve', 'unaVolta'].includes(n)) N[n] = function (b, ...r) { if (!b) return o[n].call(this, b, ...r); const p = b.ka; b.ka = f; try { return o[n].call(this, b, ...r); } finally { b.ka = p; } }; ARMI[id][k] = N; }
}
for (const id in REGOLE.armi) pesa(id, ...REGOLE.armi[id]);
for (const k in ARMI) ARMI[k].id = k;
export const tecnicaDi = a => (a.tec && ARMI[a.id].tecnica2) || ARMI[a.id].tecnica;
export const modiDi = a => Object.keys(ARMI[a.id].mod).filter(m => !(a.tec && ARMI[a.id].mod[m].t1)); // le modifiche che hanno senso con quella Tecnica

export const MANI = {
  coperchio: { tipo: 'guardia', r: 0, n: 'Coperchio', d: 'Il coperchio di una botte. Para, e basta.',
    usa1: { n: 'Ripara', c: 1, m: b => ({ g: b.m(6) }), t: b => `Prendi ${b ? b.m(6) : 6} Guardia.`, usa(b) { b.dai(b.m(6)); } } },
  parata: { tipo: 'guardia', r: 0, n: 'Coltello da parata', d: 'Ferisce chi ti attacca.',
    usa1: { n: 'Para', c: 1, m: b => ({ g: b.m(4), s: 'ritorno ' + b.m(6) }), t: b => `Prendi ${b ? b.m(4) : 4} Guardia. Fino al prossimo turno, chi ti attacca prende ${b ? b.m(6) : 6} danni.`,
      usa(b) { b.dai(b.m(4)); b.st.contrattacco = (b.st.contrattacco || 0) + b.m(6); } } },
  moccolo: { tipo: 'magia', r: 0, n: 'Moccolo', d: 'Una candela che non vuole spegnersi.',
    usa1: { n: 'Avvicina la fiamma', uno: 1, c: 1, m: b => ({ g: b.m(3), s: 'Brucia ' + b.m(4) }), t: b => `Prendi ${b ? b.m(3) : 3} Guardia e dai Brucia ${b ? b.m(4) : 4} al nemico scelto.`,
      usa(b, i) { b.dai(b.m(3)); b.stato(i, 'brucia', b.m(4)); } } },
  rete: { tipo: 'tiro', r: 1, n: 'Rete da pesca', d: 'Che ci fa una rete in cantina? Meglio non chiedere.', ric: 4,
    usa1: { n: 'Getta la rete', uno: 1, c: 1, m: () => ({ s: 'stordisce' }), t: () => 'Il nemico scelto salta il turno. Si riusa dopo 3 turni.', usa(b, i) { b.stordisci(i); } } },
  fiasco: { tipo: 'sangue', r: 0, n: 'Fiasco', d: 'Dentro è rimasto un goccio. O due.',
    usa1: { n: 'Un sorso', c: 1, puo: b => (b.g.mano || 0) < 2 && b.P.hp < b.P.hpMax, m: b => ({ s: `cura ${b.m(6)}` }), t: b => `Recuperi ${b ? b.m(6) : 6} punti vita. Due volte per scontro.`,
      usa(b) { if (!b.inEco) b.g.mano = (b.g.mano || 0) + 1; b.cura(b.m(6)); } } },
  specchio: { tipo: 'magia', r: 2, n: 'Specchio crepato', d: 'Ti rimanda indietro tutto, difetti compresi.', ric: 3,
    usa1: { n: 'Rifletti', c: 1, m: () => ({ s: 'riflette' }), t: () => 'Il prossimo colpo che ti arriva torna intero a chi l\'ha dato. Si riusa dopo 2 turni.', usa(b) { b.st.specchio = (b.st.specchio || 0) + 1; } } },
  spillone: { tipo: 'mischia', r: 1, n: 'Spillone', d: 'Piccolo, veloce, antipatico.',
    usa1: { n: 'Punzecchia', uno: 1, c: 0, m: (b, i) => ({ d: b.stima(i, b.m(4), 'mano') }), t: b => `${b ? b.m(4) : 4} danni gratis. Conta come un Colpo: attiva i poteri dei tuoi Colpi.`,
      usa(b, i) { b.colpisci(i, b.m(4), M); if (!b.fine) b.chiama('colpo', b.ok(i)); } } },
  mantello: { tipo: 'guardia', r: 1, n: 'Mantello foderato', d: 'Nero fuori, rosso dentro. Il colletto si alza da solo.',
    usa1: { n: 'Avvolgiti', c: 1, m: b => ({ g: b.m(5), s: 'resta' }), t: b => `Prendi ${b ? b.m(5) : 5} Guardia. All'inizio del prossimo turno la Guardia non si azzera.`, usa(b) { b.dai(b.m(5)); b.st.tieni = 1; } } },
  teschio: { tipo: 'magia', r: 1, n: 'Teschio chiacchierone', d: 'Sa tutti i punti deboli. E li dice.',
    usa1: { n: 'Insulta', uno: 1, c: 1, m: b => ({ s: 'Crepa ' + b.m(2) }), t: b => `Il nemico scelto prende Crepa ${b ? b.m(2) : 2} e Debole 2: fa il 30% di danni in meno.`, usa(b, i) { b.stato(i, 'crepa', b.m(2)); b.stato(i, 'debole', 2); } } },
  borsello: { tipo: 'fortuna', r: 2, n: 'Borsello bucato', d: 'Le monete fanno male, se le tiri forte.',
    usa1: { n: 'Lancia monete', uno: 1, c: 0, puo: b => b.P.oro >= 5, m: (b, i) => ({ d: b.stima(i, b.m(9), 'mano'), s: '-5 monete' }), t: b => `Spendi 5 monete: ${b ? b.m(9) : 9} danni, gratis.`,
      usa(b, i) { b.P.oro -= 5; b.colpisci(i, b.m(9), M); } } },
  // ---- i giocattoli di Nana: solo della Primadonna ----
  carezza: { di: 'diva', tipo: 'gatta', r: 0, n: 'Una mano libera', d: 'Per le coccole basta quella.',
    usa1: { n: 'Carezza a Nana', uno: 1, c: 1, m: () => ({ gl: ['graffio', 'zampa', 'fusa'] }), t: () => 'A fine turno Nana fa tutto: graffia, ruba e fa le fusa.', usa(b) { b.f.carezza = 1; b.evento({ t: 'nanaPensa', v: nanaFara(b) }); } } },
  gomitolo: { di: 'diva', tipo: 'gatta', r: 0, n: 'Gomitolo di lana', d: 'Non finisce mai. La pazienza di chi lo riavvolge, sì.',
    usa1: { n: 'Lancia il gomitolo', c: 1, m: (b, i) => ({ d: b.stima(i, b.m(6), 'mano'), tutti: 1 }), t: b => `Nana lo rincorre tra i nemici: ${b ? b.m(6) : 6} danni a tutti.`, usa(b) { b.evento({ t: 'nana', k: 'corre', i: b.ok(b.tg) }); b.tutti(b.m(6), M); } } },
  pesciolino: { di: 'diva', tipo: 'gatta', r: 0, n: 'Pesciolino secco', d: 'Puzza. Per Nana è alta cucina.',
    usa1: { n: 'Dai il pesciolino', c: 1, puo: b => (b.g.mano || 0) < 2, m: b => ({ s: `cura ${b.m(5)}`, g: b.m(4) }), t: b => `Nana ti si acciambella addosso: ti curi di ${b ? b.m(5) : 5} e prendi ${b ? b.m(4) : 4} Guardia. Due volte per scontro.`,
      usa(b) { if (!b.inEco) b.g.mano = (b.g.mano || 0) + 1; b.evento({ t: 'nana', k: 'fusa', i: 0 }); b.cura(b.m(5)); b.dai(b.m(4)); } } },
  campanello: { di: 'diva', tipo: 'gatta', r: 1, n: 'Campanellino', d: 'Appena suona, Nana sa chi deve odiare.', ric: 4,
    usa1: { n: 'Suona il campanellino', uno: 1, c: 1, m: () => ({ s: 'stordisce' }), t: () => 'Nana salta in faccia al nemico scelto, che salta il turno. Si riusa dopo 3 turni.', usa(b, i) { b.evento({ t: 'nana', k: 'balzo', i }); b.stordisci(i); } } },
  pezza: { di: 'diva', tipo: 'gatta', r: 1, n: 'Topolino di pezza', d: 'Ha un occhio solo. L\'altro lo ha Nana.',
    usa1: { n: 'Agita il topolino', uno: 1, c: 0, m: (b, i) => ({ d: b.stima(i, b.m(4), 'mano') }), t: b => `Nana graffia: ${b ? b.m(4) : 4} danni, gratis. Conta come un Colpo: attiva i poteri dei tuoi Colpi.`,
      usa(b, i) { b.evento({ t: 'nana', k: 'balzo', i }); b.colpisci(i, b.m(4), M); if (!b.fine) b.chiama('colpo', b.ok(i)); } } },
  scatola: { di: 'diva', tipo: 'gatta', r: 1, n: 'Scatola di cartone', d: 'Vuota. Tra un attimo non più.',
    usa1: { n: 'Posa la scatola', c: 1, m: b => ({ g: b.m(4), s: 'agguato ' + b.m(6) }), t: b => `Prendi ${b ? b.m(4) : 4} Guardia. Nana si apposta: fino al prossimo turno chi ti attacca prende ${b ? b.m(6) : 6} danni.`,
      usa(b) { b.dai(b.m(4)); b.st.contrattacco = (b.st.contrattacco || 0) + b.m(6); } } },
  erba: { di: 'diva', tipo: 'gatta', r: 2, n: 'Erba gatta', d: 'Un pizzico. Non di più. Troppo tardi.',
    usa1: { n: 'Un pizzico d\'erba', c: 1, m: (b, i) => ({ d: b.stima(i, b.m(4), 'mano'), x: 3, caso: 1 }), t: b => `Nana impazzisce: 3 graffi da ${b ? b.m(4) : 4} danni a nemici a caso.`,
      usa(b) { const presi = new Set(); for (let k = 0; k < 3 && !b.fine; k++) { const j = b.aCaso(); presi.add(j); b.evento({ t: 'nana', k: 'balzo', i: j }); b.colpisci(j, b.m(4), M); } b.g.erba = presi.size; } } },
  // ---- il carrello dei ferri: solo del Dottor Innesto ----
  siero: { di: 'dottore', tipo: 'farmaco', r: 0, n: 'Siero', d: 'Sull\'etichetta c\'è scritto «agitare». Non chi.',
    usa1: { n: 'Calmati', c: 1, m: b => ({ g: b.m(5), s: 'niente Rigetto' }), t: b => `Prendi ${b ? b.m(5) : 5} Guardia. Al prossimo turno il Rigetto non ti fa niente.`, usa(b) { b.dai(b.m(5)); b.g.calma = 1; b.evento({ t: 'innesti' }); } } },
  garza: { di: 'dottore', tipo: 'farmaco', r: 0, n: 'Rotolo di garza', d: 'Pulita, quando è uscita dalla fabbrica.',
    usa1: { n: 'Fascia tutto', c: 1, puo: b => (b.g.mano || 0) < 2, m: b => ({ s: `cura ${b.m(5)}`, g: b.m(4) }), t: b => `Ti curi di ${b ? b.m(5) : 5} e prendi ${b ? b.m(4) : 4} Guardia. Due volte per scontro.`, usa(b) { if (!b.inEco) b.g.mano = (b.g.mano || 0) + 1; b.cura(b.m(5)); b.dai(b.m(4)); } } },
  anestesia: { di: 'dottore', tipo: 'farmaco', r: 1, n: 'Maschera dell\'anestesia', d: '«Conti fino a dieci.» Nessuno è mai arrivato a quattro.', ric: 4,
    usa1: { n: 'Conti fino a dieci', uno: 1, c: 1, m: () => ({ s: 'addormenta' }), t: () => 'Il nemico scelto si addormenta e salta il turno. Si riusa dopo 3 turni.', usa(b, i) { b.stordisci(i); } } },
  siringa: { di: 'dottore', tipo: 'farmaco', r: 1, n: 'Siringa di adrenalina', d: 'Punge. Poi non senti più niente, compreso il buon senso.',
    usa1: { n: 'Dritta al cuore', c: 0, puo: b => b.P.hp > 4, m: () => ({ s: '-3 vita, +1 Fiato' }), t: () => 'Perdi 3 punti vita e prendi 1 Fiato.', usa(b) { if (!b.inEco) b.paga(3); b.respira(1); } } },
  ricambi: { di: 'dottore', tipo: 'farmaco', r: 1, n: 'Cassetta dei ricambi', d: 'Viti, molle, un dito. Tutto etichettato, tranne il dito.',
    usa1: { n: 'Rimonta', c: 1, m: b => ({ g: b.m(2) * (accesi(b).length + (b.g.spenti || []).length) }), t: b => `Riaccendi gli innesti spenti, poi prendi ${b ? b.m(2) : 2} Guardia per ogni innesto acceso.`, usa(b) { riaccendi(b); b.dai(b.m(2) * accesi(b).length); } } },
  morsa: { di: 'dottore', tipo: 'farmaco', r: 2, n: 'Morsa da banco', d: '«Fermo così.» E in effetti sta fermo.',
    usa1: { n: 'Tieni fermo', uno: 1, c: 1, m: () => ({ s: '+50% ai Colpi' }), t: () => 'In questo turno i tuoi Colpi sul nemico scelto fanno il 50% di danni in più. Gli dai anche Debole 1.', usa(b, i) { b.f.morsa = b.foes[i].uid; b.stato(i, 'debole', 1); } },
    h: { danno: (b, v, n, i, o) => o.f === 'colpo' && b.f.morsa && b.foes[i]?.uid === b.f.morsa ? n * 1.5 : n } },
  // ---- la bandoliera di Mastro Zolfo ----
  annusa: { di: 'zolfo', tipo: 'reagente', r: 0, n: 'Naso allenato', d: 'Riconosce tutto. Purtroppo.',
    usa1: { n: 'Annusa', c: 1, m: b => ({ g: b.m(5), gl: b.g.coda ? [REAGENTI[dopoDi(b, b.g.coda[0])][1]] : [] }), t: b => `Prendi ${b ? b.m(5) : 5} Guardia e cambi il prossimo reagente con il colore dopo: rosso, giallo, blu, e poi verde se ce l\'hai.`,
      usa(b) { b.dai(b.m(5)); if (b.g.coda && !b.inEco) { b.g.coda = dopoDi(b, b.g.coda[0]) + b.g.coda.slice(1); b.evento({ t: 'reagente', bec: b.g.bec, coda: b.g.coda }); } } } },
  guanti: { di: 'zolfo', tipo: 'reagente', r: 0, n: 'Guanti di gomma', d: 'Un dito manca. Era già così. Il guanto, dico.',
    usa1: { n: 'Infila i guanti', c: 1, m: b => ({ g: b.m(7) }), t: b => `Prendi ${b ? b.m(7) : 7} Guardia. Se in questo turno ti scoppia in mano, non ti fai male.`, usa(b) { b.dai(b.m(7)); b.f.guanti = 1; } } },
  scorta: { di: 'zolfo', tipo: 'reagente', r: 1, n: 'Fialetta di scorta', d: 'Sull\'etichetta: «come prima».',
    usa1: { n: 'Rabbocca', c: 0, puo: b => (b.g.mano || 0) < 2 && !!b.g.bec, m: b => ({ gl: b.g.bec ? [REAGENTI[b.g.bec.slice(-1)][1]] : [], s: 'uguale' }), t: () => 'Aggiungi al becher un reagente uguale all\'ultimo. Gratis, due volte per scontro.', usa(b) { if (b.inEco) return; b.g.mano = (b.g.mano || 0) + 1; versa(b, b.g.bec.slice(-1)); } } },
  colino: { di: 'zolfo', tipo: 'reagente', r: 1, n: 'Colino', d: 'Toglie i grumi. E le prove.',
    usa1: { n: 'Filtra', c: 0, puo: b => !!b.g.bec, m: b => ({ g: b.m(4), s: '-1 reagente' }), t: b => `Togli l'ultimo reagente dal becher e prendi ${b ? b.m(4) : 4} Guardia. Gratis.`, usa(b) { b.dai(b.m(4)); if (!b.inEco) { b.g.bec = b.g.bec.slice(0, -1); b.evento({ t: 'reagente', bec: b.g.bec, coda: b.g.coda }); } } } },
  bunsen: { di: 'zolfo', tipo: 'reagente', r: 1, n: 'Becco Bunsen', d: 'Fiamma blu. Vuol dire che è arrabbiata sul serio.',
    usa1: { n: 'Scalda', c: 1, m: b => ({ g: b.m(3), s: 'ricetta +60%' }), t: b => `Prendi ${b ? b.m(3) : 3} Guardia. La prossima ricetta che lanci è più forte del 60%.`, usa(b) { b.dai(b.m(3)); b.g.forte = 1.6; } } },
  gattino: { di: 'zolfo', tipo: 'reagente', r: 2, n: 'Scatola chiusa', d: 'Dentro c\'è un gatto. O non c\'è. Finché non guardi, tutt\'e due.', ric: 2,
    usa1: { n: 'Apri la scatola', uno: 1, c: 1, m: b => ({ s: `ferma, o ${b.m(12)} Guardia` }), t: b => `Metà delle volte il gatto c'è: il nemico scelto salta il turno. L'altra metà la scatola è vuota: ci entri tu, ${b ? b.m(12) : 12} Guardia. Si riusa dopo 1 turno.`,
      usa(b, i) { const si = b.caso() < 0.5; b.evento({ t: 'scatolaAperta', si: si ? 1 : 0 }); if (si) { b.stordisci(i); b.chiama('trovato'); } else b.dai(b.m(12)); } } },
  // ---- le scorciatoie di Ctrl+Z ----
  annulla: { di: 'ctrlz', tipo: 'scorciatoia', r: 0, n: 'Tasto Annulla', d: 'Funziona solo qui sotto. Di sopra ci ha provato.', ric: 3,
    persa: b => b.g.prima ? Math.max(0, b.g.prima.hp - b.P.hp) : 0,
    usa1: { n: 'Annulla', c: 1, puo: b => !!b.g.prima && (MANI.annulla.persa(b) > 0 || MALANNI.some(k => (b.st[k] || 0) > (b.g.prima.st[k] || 0))), m: b => ({ s: b.g.prima ? `vita +${Math.min(b.m(12), MANI.annulla.persa(b))}` : 'dal 2° turno' }), t: b => `Torni indietro di un turno: riprendi la vita che hai appena perso, fino a ${b ? b.m(12) : 12}, e i malanni tornano com'erano. Si riusa dopo 2 turni.`,
      usa(b) { const p = b.g.prima, n = Math.min(b.m(12), MANI.annulla.persa(b)); b.P.hp = Math.min(b.P.hpMax, b.P.hp + n); for (const k of MALANNI) if ((b.st[k] || 0) > (p.st[k] || 0)) b.st[k] = p.st[k] || 0; b.evento({ t: 'annulla', n, hp: b.P.hp, st: { ...b.st } }); b.chiama('annullato', n); } },
    h: { fineTurno(b) { b.g.prima = { hp: b.P.hp, st: { ...b.st } }; } } },
  papera: { di: 'ctrlz', tipo: 'scorciatoia', r: 0, n: 'Papera di gomma', d: 'Le spieghi il problema ad alta voce. Non ha mai interrotto nessuno.',
    usa1: { n: 'Spiega', c: 1, m: b => ({ g: b.m(6), gl: b.g.poi ? [RIGHE[b.g.poi[1]].g] : [], s: 'niente Bug' }), t: b => `Prendi ${b ? b.m(6) : 6} Guardia, cambi la prossima riga con quella dopo, e per questo turno niente Bug.`, usa(b) { b.dai(b.m(6)); if (b.inEco) return; b.f.papera = 1; if (b.g.poi) salta(b); } } },
  caffe: { di: 'ctrlz', tipo: 'scorciatoia', r: 1, n: 'Caffè', d: 'Il sesto. O il settimo. Il conto trema.', ric: 2,
    usa1: { n: 'Bevi il caffè', c: 0, m: () => ({ s: '+2 Fiato' }), t: () => 'Prendi 2 Fiato. Al prossimo turno ne hai 1 in meno. Si riusa dopo 1 turno.', usa(b) { b.respira(2); if (!b.inEco) b.g.caffe = b.turno + 1; } }, h: { fiato: (b, v, n) => b.g.caffe === b.turno ? n - 1 : n } },
  firewall: { di: 'ctrlz', tipo: 'scorciatoia', r: 1, n: 'Firewall', d: 'Muro di fuoco. L\'ha preso alla lettera.',
    usa1: { n: 'Alza il muro', c: 1, m: b => ({ g: b.m(6), s: `Brucia ${b.m(3)}` }), t: b => `Prendi ${b ? b.m(6) : 6} Guardia. Fino al tuo prossimo turno, chi ti attacca prende Brucia ${b ? b.m(3) : 3}.`, usa(b) { b.dai(b.m(6)); b.f.muro = b.m(3); } }, h: { ferito(b, v, r, g, i) { if (b.f.muro && i >= 0) { b.stato(i, 'brucia', b.f.muro); b.chiama('respinto'); } } } },
  antivirus: { di: 'ctrlz', tipo: 'scorciatoia', r: 1, n: 'Antivirus', d: 'Trova sempre qualcosa. A volte lo mette lui.',
    conta: b => MALANNI.reduce((s, k) => s + (b.st[k] || 0), 0),
    usa1: { n: 'Scansione', uno: 1, c: 1, m: (b, i) => { const n = MANI.antivirus.conta(b), g = b.m(5); if (!n) return { g }; const st = b.st; b.st = { ...st }; for (const k of MALANNI) b.st[k] = 0; const d = b.stima(i, b.m(3) * n, 'mano'); b.st = st; return { d, g }; }, t: b => `Prendi ${b ? b.m(5) : 5} Guardia e ti togli tutti i malanni. Ogni punto tolto fa ${b ? b.m(3) : 3} danni al nemico scelto.`, usa(b, i) { const n = MANI.antivirus.conta(b); b.dai(b.m(5)); if (!n) return; for (const k of MALANNI) b.st[k] = 0; b.evento({ t: 'pulito', st: { ...b.st } }); b.colpisci(i, b.m(3) * n, M); b.chiama('ripulito', n); } } },
  floppy: { di: 'ctrlz', tipo: 'scorciatoia', r: 2, n: 'Dischetto', d: 'Contiene un salvataggio. Per aprirlo serve un museo.',
    usa1: { n: 'Salva', c: 1, m: b => ({ g: b.m(6), s: b.P.salvato === b.P.piano ? '' : `salva a ${Math.ceil(b.P.hp / 2)}` }), t: b => `Prendi ${b ? b.m(6) : 6} Guardia. Una volta per piano salva anche la partita: se muori in questo scontro, riparti da metà della vita che hai adesso.`, usa(b) { b.dai(b.m(6)); if (!b.inEco && b.P.salvato !== b.P.piano) { b.P.salvato = b.P.piano; b.g.salvo = Math.ceil(b.P.hp / 2); b.evento({ t: 'salvato', n: b.g.salvo }); } } },
    h: { morte(b) { if (b.P.hp > 0 || !b.g.salvo) return; b.P.hp = Math.min(b.P.hpMax, b.g.salvo); b.g.salvo = 0; b.evento({ t: 'rialzati', hp: b.P.hp }); b.chiama('ricaricato'); } } },
  // ---- la valigetta di Madama Tempera ----
  cornice: { di: 'tempera', tipo: 'colore', r: 0, n: 'Cornice', d: 'Quello che ci sta dentro è arte. Quindi sta fermo.', ric: 4,
    usa1: { n: 'Incornicia', uno: 1, c: 1, m: b => ({ g: b.m(4), s: 'ferma' }), t: b => `Il nemico scelto resta incorniciato e salta il turno (i boss prendono Debole). E tu prendi ${b ? b.m(4) : 4} Guardia. Si riusa dopo 3 turni.`, usa(b, i) { b.stordisci(i); b.dai(b.m(4)); b.chiama('incorniciato'); } } },
  straccio: { di: 'tempera', tipo: 'colore', r: 0, n: 'Straccio sporco', d: 'Una volta era una camicia. Una volta era bianca.',
    usa1: { n: 'Sfuma', c: 1, m: b => ({ g: b.m(6), s: b.g.crea ? `creatura +${b.m(6)}` : '' }), t: b => `Prendi ${b ? b.m(6) : 6} Guardia, e la tua creatura recupera ${b ? b.m(6) : 6} punti vita.`, usa(b) { b.dai(b.m(6)); rammenda(b, b.m(6)); } } },
  tavolozza: { di: 'tempera', tipo: 'colore', r: 1, n: 'Tavolozza', d: 'Il blu è finito. È sempre finito il blu.',
    usa1: { n: 'Intingi', c: 0, puo: b => (b.g.mano || 0) < 2 && b.vivi().length > 0, m: b => ({ s: (b.g.mano || 0) < 2 ? '+2 pennellate' : 'finita' }), t: () => 'Due pennellate in più sulla tela. Gratis, due volte per scontro.', usa(b) { if (b.inEco) return; b.g.mano = (b.g.mano || 0) + 1; dipingi(b, b.ok(b.tg), 2); } } },
  acquaragia: { di: 'tempera', tipo: 'colore', r: 1, n: 'Acquaragia', d: 'Toglie tutto. Anche quello che non volevi.',
    usa1: { n: 'Sciogli', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.m(5), 'mano') + Math.min(3, 12 - (b.foes[i].st.crepa || 0)), s: 'via la Guardia, Crepa 3' }), t: b => `Togli tutta la Guardia al nemico scelto, gli dai Crepa 3 e ${b ? b.m(5) : 5} danni.`, usa(b, i) { const e = b.foes[i]; e.guardia = 0; b.stato(i, 'crepa', 3); b.colpisci(i, b.m(5), M); b.chiama('sciolto'); } } },
  gommapane: { di: 'tempera', tipo: 'colore', r: 1, n: 'Gomma pane', d: 'Cancella quasi tutto. Non è pane: lo ha già controllato.', ric: 2,
    usa1: { n: 'Cancella', uno: 1, c: 1, m: b => ({ g: b.m(4), s: 'metà attacco' }), t: b => `Cancelli metà del prossimo attacco del nemico scelto, e prendi ${b ? b.m(4) : 4} Guardia. Si riusa dopo 1 turno.`, usa(b, i) { b.f.cancellato = b.foes[i].uid; b.dai(b.m(4)); b.evento({ t: 'cancella', i }); b.chiama('cancellato'); } }, h: { dannoNemico: (b, v, n, e) => b.f.cancellato && e.uid === b.f.cancellato ? n * 0.5 : n } },
  fissativo: { di: 'tempera', tipo: 'colore', r: 2, n: 'Fissativo', d: 'Si spruzza, si aspetta, si tossisce.', ric: 4,
    usa1: { n: 'Fissa', c: 1, puo: b => !!b.g.crea, m: b => ({ s: b.g.crea ? 'creatura intoccabile' : 'serve la creatura' }), t: () => 'Fino al tuo prossimo turno la creatura non perde vita, e si prende lo stesso tutti i colpi. Si riusa dopo 3 turni.', usa(b) { b.f.fissata = 1; b.evento({ t: 'fissata' }); b.chiama('fissato'); } } },
};
Object.assign(MANI, MANI_K, MANI_S);
Object.assign(MANI, MANI_L);
Object.assign(MANI, MANI_Q);
for (const k in MANI) MANI[k].id = k;

export const INCANTI = {
  clessidra: { tipo: 'magia', r: 2, n: 'Clessidra rotta', ric: 4, usa1: { n: 'Ferma il tempo', c: 0, m: b => ({ s: '+2 Fiato' }), t: () => 'Prendi 2 Fiato.', usa(b) { b.respira(2); } } },
  acciarino: { tipo: 'magia', r: 0, n: 'Acciarino', ric: 3, usa1: { n: 'Scintille', c: 0, m: b => ({ s: 'Brucia ' + b.c(5), tutti: 1 }), t: b => `Brucia ${b ? b.c(5) : 5} a tutti i nemici.`, usa(b) { b.statoTutti('brucia', b.c(5)); } } },
  vipera: { tipo: 'magia', r: 0, n: 'Dente di vipera', ric: 3, usa1: { n: 'Avvelena', uno: 1, c: 0, m: b => ({ s: 'Muffa ' + b.c(3) }), t: b => `Muffa ${b ? b.c(3) : 3} al nemico scelto.`, usa(b, i) { b.stato(i, 'muffa', b.c(3)); } } },
  fischio: { tipo: 'magia', r: 1, n: 'Fischietto', ric: 4, usa1: { n: 'Fischia', uno: 1, c: 0, m: () => ({ s: 'stordisce' }), t: () => 'Il nemico scelto perde la Guardia e salta il turno.', usa(b, i) { b.foes[i].guardia = 0; b.stordisci(i); } } },
  sale: { tipo: 'guardia', r: 1, n: 'Sale grosso', ric: 3, usa1: { n: 'Spargi il sale', c: 0, m: b => ({ g: b.c(8) }), t: b => `Prendi ${b ? b.c(8) : 8} Guardia e ti togli tutti i malanni.`, usa(b) { let n = 0; for (const k of ['brucia', 'muffa', 'debole', 'crepa', 'appiccico', 'buio']) { if (b.st[k] > 0) n++; b.st[k] = 0; } b.g.tolti = n; b.dai(b.c(8)); } } },
  occhio: { tipo: 'tiro', r: 2, n: 'Occhio di vetro', ric: 4, usa1: { n: 'Prendi la mira', c: 0, puo: b => !b.g.occhio, m: () => ({ s: 'x3' }), t: () => 'Il prossimo Colpo fa il triplo dei danni.', usa(b) { b.g.occhio = 1; } },
    h: { danno: (b, v, n, i, o) => b.g.occhio && o.f === 'colpo' ? n * 3 : n, colpo(b) { b.g.occhio = 0; } } },
  corno: { tipo: 'mischia', r: 1, n: 'Corno di bue', ric: 4, usa1: { n: 'Suona la carica', c: 0, m: b => ({ s: 'Forza ' + b.c(3) }), t: b => `Per questo turno ogni tuo colpo fa +${b ? b.c(3) : 3} danni.`, usa(b) { b.st.forza = (b.st.forza || 0) + b.c(3); b.evento({ t: 'tuoStato', k: 'forza', n: b.c(3), tot: b.st.forza }); } } },
  ampolla: { tipo: 'magia', r: 2, n: "Ampolla d'olio", ric: 3, usa1: { n: 'Versa', uno: 1, c: 0, serve: (b, i) => { const s = b.foes[i]?.st || {}; return s.brucia || s.muffa || s.crepa ? '' : 'Niente da raddoppiare'; }, m: () => ({ s: 'raddoppia' }), t: () => 'Raddoppia Brucia, Muffa e Crepa sul nemico scelto.',
    usa(b, i) { const s = b.foes[i].st; for (const k of ['brucia', 'muffa', 'crepa']) if (s[k]) b.stato(i, k, s[k]); } } },
  uncino: { tipo: 'mischia', r: 3, n: 'Uncino da macello', ric: 3, usa1: { n: 'Uncina', uno: 1, c: 0, m: (b, i) => ({ d: b.stima(i, b.c(11), 'incanto') }), t: b => `${b ? b.c(11) : 11} danni che ignorano la Guardia. Se uccide, si ricarica subito.`,
    usa(b, i) { b.colpisci(i, b.c(11), { f: 'incanto', perf: true }); if (b.foes[i].hp <= 0) b.g.uncino = 1; } },
    h: { ricarica: (b, v, n) => { if (b.g.uncino) { b.g.uncino = 0; return 1; } return n; } } },
};
for (const k in INCANTI) INCANTI[k].id = k;
