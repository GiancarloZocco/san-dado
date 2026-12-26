// Chi può scendere in cantina. Il garzone usa le armi che trova; gli altri hanno arma e mancina tutte loro, e un potere sempre attivo.
import { uno } from './caso.js';
import { accesi, rigetto } from './pezzi.js';
import { prepara, versa, lancia, mostra, REAGENTI } from './ricette.js';
import { ARMI } from './armi.js';
import { RIGHE, prepara as avvia, scrivi, esegui, svuota } from './codice.js';
import { prepara as stendi, dipingi, anima, agisce, incassa, conserva } from './tela.js';
import { PERSONAGGI_K, FAMIGLIE_K } from './coppia.js';
import { PERSONAGGI_S, FAMIGLIE_S } from './sarta.js';
import { PERSONAGGI_L, FAMIGLIE_L } from './lampionaio.js';
import { PERSONAGGI_Q, FAMIGLIE_Q } from './custode.js';

// Quello che sa fare Nana. A ogni turno ne sceglie una, e si vede prima.
const TUTTO = ['graffia', 'ruba', 'fusa'];
export const graffio = (b, i) => b.modifica('graffio', b.m(4) + (b.mod('artigli') ? 3 : 0) + Math.floor((b.modifica('danno', 0, i, { f: 'colpo' }) + (b.st.forza || 0)) / 2) + (b.g.caccia || 0), i);
export const NANA = {
  graffia: { n: 'Graffia', g: 'graffio', v: b => graffio(b, b.ok(b.tg)), t: b => `Fa ${b ? graffio(b, b.ok(b.tg)) : 4} danni al nemico scelto.` },
  ruba: { n: 'Ruba', g: 'zampa', v: () => '', t: () => 'Prende 2 monete, e il nemico scelto resta con Debole 1.' },
  fusa: { n: 'Fa le fusa', g: 'fusa', v: b => b.m(4), t: b => `Ti dà ${b ? b.m(4) : 4} Guardia.` },
};
export function nanaFa(b, k, su) {
  const i = su ?? b.ok(b.tg); if (b.fine || i < 0) return;
  b.evento({ t: 'nana', k, i }); b.chiama('nanaHa', k);
  if (k === 'graffia') { b.colpisci(i, graffio(b, i), { f: 'gatta' }); b.chiama('graffiato', i); if (b.mod('stoffa')) { const s = b.f.stoffa || (b.f.stoffa = {}); if (!s[i]) { s[i] = 1; b.stato(i, 'crepa', 1); } } }
  else if (k === 'ruba') { const n = b.mod('gazza') ? 5 : 2; b.P.oro += n; b.evento({ t: 'oro', n }); b.stato(i, 'debole', 1); if (b.mod('gazza')) b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; }
  else b.dai(b.m(6));
}
export const nanaFara = b => b.f.carezza ? [...TUTTO, ...(b.g.nana2 ? [b.g.nana] : [])] : [b.g.nana, b.g.nana2].filter(Boolean);
export function cambiaMaschera(b, doppio) {
  const W = ARMI[b.P.arma.id]; b.g.masc = W.tre ? W.DOPO[b.g.masc] || 't' : b.g.masc === 'c' ? 't' : 'c'; if (doppio) b.g.doppio = 1;
  b.evento({ t: 'maschera', k: b.g.masc }); b.chiama('maschera');
}

// car: le caratteristiche alla D&D (forza, destrezza, costituzione, intelligenza, saggezza, carisma). Pronte per la mappa dell'ospedale, ancora non usate.
export const PERSONAGGI = {
  garzone: { n: 'Il garzone', fig: 'eroe', car: { for: 13, des: 12, cos: 15, int: 8, sag: 10, car: 11 }, classe: null, gusti: { servizio: 3 }, dice: 'Tuttofare', q: 'La scopa è lì. La cantina pure.', t: 'Usa le armi che trova. In un turno ogni mossa diversa dalla prima gli dà 3 Guardia. E una volta per discesa, se cade, ne arriva subito un altro con metà della vita.',
    h: { // Tuttofare: chi cambia mossa si copre. E il ricambio, che è già sulle scale
      dopoAzione(b, v, a) { if (b.fine) return; const u = b.f.tutto || (b.f.tutto = {}); if (u[a]) return; u[a] = 1; if (Object.keys(u).length > 1) b.dai(b.m(3)); },
      morte(b) { const P = b.P; if (P.hp > 0 || P.ricambio) return; P.ricambio = 1; P.hp = Math.ceil(P.hpMax * 0.5); if (P.poi) P.nome = P.poi; b.evento({ t: 'rialzati', hp: P.hp, s: P.poi ? `Arriva ${P.poi}!` : 'Ne arriva un altro!' }); },
    } },
  diva: {
    n: 'La Primadonna', fig: 'diva', car: { for: 9, des: 14, cos: 10, int: 12, sag: 12, car: 18 }, hp: 52, classe: ['scena', 'gatta', 'magia', 'sangue', 'bestie'], gusti: { scena: 5, gatta: 5, magia: 1.6, sangue: 1.6, bestie: 1, fortuna: 0.8, tiro: 0.4, mischia: 0.3, guardia: 0.3 },
    spiriti: { eco: 3, sete: 2.4, brace: 1.5, brina: 1.3, topo: 1.3, bottaio: 0.35 }, dice: 'Scena, Magia, Sangue, Bestie', arma: 'maschere', mano: 'carezza', q: 'Silenzio in sala.', t: 'Recita con due maschere, e Nana combatte con lei.',
    sempre: { n: 'Nana', og: 'carezza', t: () => 'A fine turno graffia, ruba o fa le fusa. La vedi prima di decidere, e nessuno può farle male.' },
    stanza: 'camerino', mancina: 'Giocattolo di Nana', suoi: 'Costume', libera: { maschere: 1, carezza: 1 },
    dove: 'Nessuno sa dove sia finita. Una gatta nera, forse, sì.',
    h: {
      inizioTurno(b) {
        const v = TUTTO.filter(k => !(k === b.g.nana && k === b.g.nanaIeri)); b.g.nanaIeri = b.g.nana; b.g.nana = uno(b.P.R, v);
        b.g.nana2 = b.ha('gatta') ? uno(b.P.R, TUTTO.filter(k => k !== b.g.nana)) : null; b.evento({ t: 'nanaPensa', v: nanaFara(b) });
      },
      fineTurno(b) { if (b.contro && b.contra('soli')) return b.scattaC('soli'); for (const k of nanaFara(b)) nanaFa(b, k); },
      // «vale doppio», con le armi che non sono maschere (quelle ci pensano da sole)
      danno: (b, v, n, i, o) => o.f === 'colpo' && b.g.doppio && !ARMI[b.P.arma.id].masch ? n * 2 : n,
      colpo(b) { if (!ARMI[b.P.arma.id].masch) b.g.doppio = 0; },
    },
  },
  dottore: {
    n: 'Dottor Innesto', fig: 'dottore', car: { for: 14, des: 12, cos: 17, int: 16, sag: 8, car: 7 }, hp: 50, classe: ['chirurgia', 'farmaco', 'mischia', 'guardia'], gusti: { chirurgia: 5, farmaco: 5, mischia: 1.5, guardia: 1.3, sangue: 1, magia: 0.6, tiro: 0.4, bestie: 0.3, fortuna: 0.4 },
    spiriti: { sete: 2.4, muffa: 2, lampo: 2, bottaio: 1.4, brace: 1.2, brina: 0.8, topo: 0.8, eco: 0.8 }, dice: 'Chirurgia, Mischia, Armatura', arma: 'pistoni', mano: 'siero', q: 'Tecnicamente è un successo.', t: 'Si monta addosso i pezzi dei nemici che batte.',
    sempre: { n: 'Innesti e Rigetto', og: 'pz_serie', t: () => 'Dopo gli scontri ti monti un pezzo del nemico battuto: ognuno dà un potere. Due li reggi, ma dal terzo in poi ogni innesto acceso ti costa 1 punto vita a turno (2 dal piano 7).' },
    stanza: 'sala', mancina: 'Dal suo carrello', suoi: 'Brevetto', libera: { pistoni: 1, siero: 1 }, inizio: () => ({ innesti: ['serie'], montati: 0, rifiutati: [] }),
    dove: 'Chi stende due nemici duri nella stessa discesa, poi, più giù, sente una sega.',
    h: {
      inizioTurno(b) {
        const r = b.g.riaccende; if (r) for (const id in r) if (r[id] <= b.turno) { delete r[id]; b.g.spenti = (b.g.spenti || []).filter(x => x !== id); b.evento({ t: 'innesti', su: id }); }
        if (b.turno > 1) { const n = rigetto(b); if (n > 0) { b.evento({ t: 'rigetto', n }); if (ARMI[b.P.arma.id].amico) { const i = b.ok(b.tg); if (i >= 0) b.colpisci(i, b.a(6) * n, { f: 'dono' }); } else { b.paga(n); b.chiama('rigettato', n); } } } b.g.calma = 0;
      },
      danno: (b, v, n, i, o) => o.f === 'colpo' && ARMI[b.P.arma.id].di !== 'dottore' ? n + b.pc(1.5) * accesi(b).length : n, // con le armi degli altri ogni innesto spinge un po'
    },
  },
  zolfo: {
    n: 'Mastro Zolfo', fig: 'zolfo', hp: 50, car: { for: 8, des: 13, cos: 10, int: 18, sag: 6, car: 13 }, classe: ['chimica', 'reagente', 'magia', 'tiro'], gusti: { chimica: 5, reagente: 5, magia: 1.7, tiro: 1.2, fortuna: 1, sangue: 0.6, guardia: 0.5, mischia: 0.3, bestie: 0.3 },
    spiriti: { brace: 2.4, lampo: 2.2, brina: 2, muffa: 1.6, eco: 1.1, topo: 1, bottaio: 0.7, sete: 0.6 }, dice: 'Chimica, Magia, Tiro', arma: 'becher', mano: 'annusa', q: 'Stavolta non dovrebbe esplodere.', t: 'Non ha un\'arma: ha un becher, e improvvisa.',
    sempre: { n: 'Ricette segrete', og: 'becher', t: b => `Rosso, giallo e blu fanno 19 ricette. Quelle che scopri restano nel ricettario per sempre: ne conosci ${(b?.P?.note || []).length}.` },
    stanza: 'laboratorio', mancina: 'Dalla sua bandoliera', suoi: 'Appunto', libera: { becher: 1, annusa: 1 }, inizio: M => ({ note: [...(M.ricette || [])], lanciate: [] }),
    carta(b, a, i, m) { // con le armi degli altri la carta del Colpo dice quale reagente cade, e al terzo che ricetta parte
      if (a !== 'colpo' || ARMI[b.P.arma.id].chimica || !b.g.coda) return m; const x = b.g.coda[0], k = (b.g.bec || '') + x; if (k.length < 3) return { ...m, gl: [...(m.gl || []), REAGENTI[x][1]] };
      return { ...m, gl: [...k].map(q => REAGENTI[q][1]), s: mostra(b, i, k).n || '???' };
    },
    dove: 'L\'alambicco dice «dentro uno, fuori un altro». Nessuno ha mai provato a buttarci tre spiriti diversi.',
    h: {
      inizioScontro(b) { if (!ARMI[b.P.arma.id].chimica) prepara(b); },
      // con le armi degli altri il becher si riempie da solo: a ogni Colpo un reagente, e al terzo parte la ricetta
      colpo(b, v, i) { if (ARMI[b.P.arma.id].chimica || b.f.att !== 'colpo' || b.inEco) return; versa(b); if (b.g.bec.length >= 3 && !b.fine) { const k = b.g.bec; b.g.bec = ''; lancia(b, b.ok(i), { k, vera: 1 }); } },
    },
  },
  ctrlz: {
    n: 'Ctrl+Z', fig: 'ctrlz', hp: 48, car: { for: 8, des: 13, cos: 9, int: 17, sag: 13, car: 12 }, classe: ['codice', 'scorciatoia', 'magia', 'tiro'], gusti: { codice: 5, scorciatoia: 5, magia: 1.6, tiro: 1.2, fortuna: 1, guardia: 0.8, bestie: 0.6, sangue: 0.5, mischia: 0.3 },
    spiriti: { eco: 2.4, lampo: 2.2, topo: 1.7, brina: 1.2, brace: 1, muffa: 1, bottaio: 0.8, sete: 0.7 }, dice: 'Codice, Magia, Tiro', arma: 'terminale', mano: 'annulla', q: 'Sul mio computer funziona.', t: 'Scrive un programma mentre lo picchiano. Parte lento, poi non lo fermi più.',
    sempre: { n: 'Bug', og: 'pz_bug', t: () => 'Ogni riga del programma ha l\'8% di avere un Bug: succede un\'altra cosa. Quasi sempre migliore.' },
    stanza: 'ufficio', mancina: 'Dal suo cestino', suoi: 'Patch', libera: { terminale: 1, annulla: 1 }, inizio: () => ({ righe: 0 }),
    dove: 'Certi muri lampeggiano, ma solo a chi è già arrivato in fondo una volta. Sembra che non si siano caricati bene.',
    carta(b, a, i, m) { // con le armi degli altri: la carta del Colpo dice quale riga entra, e alla terza che parte tutto
      if (a !== 'colpo' || ARMI[b.P.arma.id].codice || !b.g.poi) return m; return { ...m, gl: [...(m.gl || []), RIGHE[b.g.poi[0]].g], s: b.g.prog.length >= 2 ? 'parte!' : m.s };
    },
    h: {
      inizioScontro(b) { if (!ARMI[b.P.arma.id].codice) avvia(b, 1); },
      colpo(b, v, i) { if (ARMI[b.P.arma.id].codice || b.f.att !== 'colpo' || b.inEco) return; scrivi(b); if (b.g.prog.length >= 3 && !b.fine) { esegui(b, b.ok(i)); if (!b.fine) svuota(b); } },
    },
  },
  tempera: {
    n: 'Madama Tempera', fig: 'tempera', hp: 48, car: { for: 9, des: 16, cos: 11, int: 12, sag: 12, car: 16 }, classe: ['pittura', 'colore', 'bestie', 'magia'], gusti: { pittura: 5, colore: 5, bestie: 2, magia: 1.2, fortuna: 1, guardia: 0.9, sangue: 0.7, mischia: 0.5, tiro: 0.5 },
    spiriti: { eco: 1.9, muffa: 1.8, topo: 1.6, sete: 1.4, brina: 1.4, brace: 1.2, bottaio: 1.1, lampo: 0.9 }, dice: 'Pittura, Bestie, Magia', arma: 'pennello', mano: 'cornice', q: 'Non toccare, è ancora fresco.', t: 'Fa il ritratto ai nemici, e il ritratto sta dalla sua parte.',
    sempre: { n: 'Capolavoro', og: 'f_quadro', t: () => 'Un ritratto con 7 pennellate è un Capolavoro: resta con te per tutto il piano. Ogni nemico dipinto ha il suo carattere.' },
    stanza: 'atelier', mancina: 'Dalla sua valigetta', suoi: 'Colore', libera: { pennello: 1, cornice: 1 }, inizio: () => ({ opere: 0, capolavoro: null }),
    dove: 'In ogni discesa c\'è un quadro storto. Raddrizzane due: al terzo, da dentro la cornice qualcuno ti ringrazia.',
    carta(b, a, i, m) { return a !== 'colpo' || ARMI[b.P.arma.id].pittura || b.g.tratti == null ? m : { ...m, s: b.g.tratti >= 3 ? 'prende vita!' : [m.s, `tela ${b.g.tratti + 1} su 4`].filter(Boolean).join(', ') }; },
    h: {
      inizioScontro(b) { stendi(b); if (b.P.forme?.includes('quadro') && !b.g.crea) { b.g.tratti = 3; anima(b); if (b.ha('modella')) b.g.tratti = 2; } },
      // con le armi degli altri ogni Colpo è una pennellata, e alla quarta il ritratto scende da solo
      colpo(b, v, i) { if (ARMI[b.P.arma.id].pittura || b.f.att !== 'colpo' || b.inEco) return; dipingi(b, b.foes[i] ? i : b.ok(i), 1); if (b.g.tratti >= 4) anima(b); },
      fineTurno(b) { if (b.contro && b.contra('soli')) return b.scattaC('soli'); agisce(b); }, incassa: (b, v, r, i) => incassa(b, r, i), vinto(b) { conserva(b); },
    },
  },
};
Object.assign(PERSONAGGI, PERSONAGGI_K, PERSONAGGI_S); // la Cartomante e l'Astrologo
Object.assign(PERSONAGGI, PERSONAGGI_L); // il Lampionaio
Object.assign(PERSONAGGI, PERSONAGGI_Q); // la Custode delle Chiavi
for (const k in PERSONAGGI) PERSONAGGI[k].id = k;
// Le famiglie di attrezzi: ogni personaggio ha le sue, che trova più spesso e con cui può cominciare.
export const FAMIGLIE = { servizio: 'Servizio', mischia: 'Mischia', guardia: 'Armatura', tiro: 'Tiro', magia: 'Magia', sangue: 'Sangue', bestie: 'Bestie', fortuna: 'Fortuna', scena: 'Scena', gatta: 'Gatta', chirurgia: 'Chirurgia', farmaco: 'Farmaci', chimica: 'Chimica', reagente: 'Reagenti', codice: 'Codice', scorciatoia: 'Scorciatoie', pittura: 'Pittura', colore: 'Colori' };
Object.assign(FAMIGLIE, FAMIGLIE_K, FAMIGLIE_S);
Object.assign(FAMIGLIE, FAMIGLIE_L);
Object.assign(FAMIGLIE, FAMIGLIE_Q);
export const diClasse = (chi, d) => { const C = PERSONAGGI[chi] || PERSONAGGI.garzone; return (!d.di || d.di === chi) && (!C.classe || C.classe.includes(d.tipo)); };
