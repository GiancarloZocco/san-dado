// La Riapertura (posto 8, piani 10-12, con l'ascensore): la cantina di sempre, ristrutturata. Gli aggiornamenti, gli abitanti delle Cantine nella versione moderna, L'Aggiornamento e Il Recensore, incontri, pezzi, finali e brani. Come paradiso.js: gli altri file vengono a prendere qui la loro parte.
import { chiusa, riprova } from './custode.js';
export const QUI = 8, MURI_QUI = [40, 41, 42]; // il numero del posto in LUOGHI, GRUPPI, ELITE, BOSS, e quelli dei muri in AMB, uno per piano

// ---------- gli aggiornamenti ----------
// Le mosse che non usi passano alla versione dopo; quando ne usi una torna alla prima. Chi non tocchi per un turno si aggiorna anche lui.
export const MOSSE = ['colpo', 'tecnica', 'mano'], PASSO = 0.3, TOPV = 4, FORZAV = 2;
export const vale = v => 1 + PASSO * ((v || 1) - 1);
export function usata(b, a) { const v = b.ver[a]; if (v == null || v < 2) return; b.ver = { ...b.ver, [a]: 1 }; b.evento({ t: 'ver', v: b.ver }); }
export function aggiornaMosse(b) { const v = {}; let n = 0; for (const a of MOSSE) { v[a] = b.f['n_' + a] ? 1 : Math.min(TOPV, b.ver[a] + 1); if (v[a] > b.ver[a]) n++; } b.ver = v; b.evento({ t: 'ver', v, n }); }
export function aggiornaLoro(b) { for (const e of b.foes) if (e.hp > 0 && e.m.tocco !== b.turno && e.m.nato !== b.turno) { b.evento({ t: 'aggiornato', i: b.foes.indexOf(e) }); b.potenzia(e, 'forza', FORZAV); } }

// ---------- il posto ----------
export const LUOGO = {
  id: 'riapertura', n: 'La Riapertura', giu: 'alla Riapertura', su: 'alla Riapertura', d: 'È la cantina di prima. Hanno cambiato tutto, tranne l\'odore.', amb: MURI_QUI[2], musica: 'riap3', boss: 'boss10', chi: ['rider'], nuovo: 1,
  piani: [{ amb: MURI_QUI[0], musica: 'riap1', nome: 'Piano 1994', d: 'Chiuso per rinnovo locali. Ci scusiamo per i vostri nonni.' }, { amb: MURI_QUI[1], musica: 'riap2', nome: 'Piano 2010', d: 'I lavori sono finiti. Le luci sono soffuse, i prezzi no.' }, { amb: MURI_QUI[2], musica: 'riap3', nome: 'Piano Oggi', d: 'È tutto nuovo. Non si sa bene per chi.' }],
  breve: ['ver', 'Le mosse che non usi si aggiornano, e fanno di più. I nemici che non tocchi, pure.'],
  regola: ['Gli aggiornamenti', 'Qui si aggiorna tutto. A ogni turno le mosse che non hai usato passano alla versione dopo: danni, Guardia e cura crescono del 30% a versione, fino alla v4. Quando ne usi una torna alla v1.', 'Vale anche per loro: chi non tocchi per un turno intero si aggiorna, e prende Forza 2.', 'Quindi conviene cambiare spesso, e dare un colpetto a tutti.'],
};
export const nomeP = P => LUOGO.piani[(P.piano - 1) % 3].nome;

// ---------- i nemici ----------
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];
const scegliNuovo = (b, e, voci) => { let v = voci.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = voci; let tot = 0; for (const x of v) tot += x[1]; let r = b.caso() * tot; for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; };
const cambiaIdea = (b, e, k, s, fx) => { if (chiusa(e, k)) { k = riprova(b, e, k); s = fx = ''; } if (e.int === k) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k, s, fx }); };
const cambiaFigura = (b, e, fig, o = {}) => { if ((e.fig || null) === fig) return; e.fig = fig; b.evento({ t: 'figura', i: b.foes.indexOf(e), fig, ...o }); };
const altri = (b, e) => b.foes.filter(x => x !== e && x.hp > 0), fase = (b, e, s, d) => { b.evento({ t: 'fase', s, d }); e.m.n = -1; };
const diverse = b => MOSSE.filter(a => b.f['n_' + a]).length, vero = o => o.f !== 'stato' && o.f !== 'crollo';
const scudo = (b, e, n) => { e.guardia += n; b.evento({ t: 'guardiaN', i: b.foes.indexOf(e), n, tot: e.guardia }); };
const paga = (b, e, n) => { const v = Math.min(n, b.P.oro); if (!v) { b.dici('«Carta rifiutata.»'); b.potenzia(e, 'forza', 2); return; } b.P.oro -= v; e.m.preso = (e.m.preso || 0) + v; b.evento({ t: 'oro', n: -v }); };

export const NEMICI_R = {
  rider: { n: 'Ratto in consegna', z: 3, hp: [42, 47], d: 'Consegna in trenta minuti. È partito nel 1994.', regola: 'Ogni tre turni consegna: chi sta messo peggio dei suoi recupera un quinto della vita. Se in un turno lo colpisci due volte gli cade il pacco, e il giro ricomincia.',
    nasce(b, e) { e.m.giro = 3; }, subito(b, e, i, r, o) { if (!vero(o)) return; if (e.m.t !== b.turno) { e.m.t = b.turno; e.m.colpi = 0; } if (++e.m.colpi === 2 && e.m.giro < 4) { e.m.giro = 4; b.evento({ t: 'segno', i, k: 'debole', tot: e.st.debole || 0, s: 'Pacco a terra!', fx: 'coccio' }); } },
    turno(b, e) { if (--e.m.giro > 0) return; e.m.giro = 3; const x = b.foes.filter(q => q.hp > 0).sort((p, q) => p.hp / p.max - q.hp / q.max)[0]; b.dici(x === e ? 'Il Ratto si mangia la consegna.' : 'Consegnato. Con le patatine.'); b.sana(x, Math.round(x.max * 0.2)); },
    segno: (b, e) => e.m.giro > 3 ? 'pacco a terra' : e.m.giro === 1 ? 'consegna adesso' : `pacco tra ${e.m.giro}`,
    mosse: { investe: { n: 'Taglia la strada', t: 'att', d: 15 }, campanello: { n: 'Suona due volte', t: 'att', d: 7, x: 2 }, stelline: { n: '«Mi mette cinque stelle?»', t: 'mal', d: 9, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['investe', 5], ['campanello', 4], ['stelline', 2]]) },
  drone: { n: 'Nottola telecomandata', z: 3, alta: 1, hp: [37, 42], d: 'Prima volava storta per il vino. Adesso per il segnale.', regola: 'Finché vola, il primo attacco di ogni turno va a vuoto. Però la batteria cala di un terzo a turno: a zero scende a ricaricarsi, e per quel turno prende il doppio dei danni.',
    nasce(b, e) { e.m.bat = 4; e.st.schiva = 1; }, riceve: (b, e, d, o) => e.m.giu && vero(o) ? d * 2 : d, segno: (b, e) => e.m.giu ? 'a terra, in carica' : `batteria ${[0, 33, 66, 100][Math.min(3, e.m.bat)]}%`,
    mosse: { picchiata: { n: 'Picchiata assistita', t: 'att', d: 17 }, eliche: { n: 'Eliche', t: 'att', d: 5, x: 3 }, riprende: { n: 'Ti riprende dal lato sbagliato', t: 'mal', d: 8, fx(b) { b.prendi('crepa', 1); } }, ricarica: { n: 'Cerca una presa', t: 'sot', g: 4 } },
    scegli(b, e) { if (e.m.giu) { e.m.giu = 0; e.m.bat = 4; } e.m.bat--; if (e.m.bat <= 0) { e.m.giu = 1; e.st.schiva = 0; return 'ricarica'; } if (e.m.scarta) e.m.scarta = 0; else e.st.schiva = 1; return scegliNuovo(b, e, [['picchiata', 5], ['eliche', 4], ['riprende', 2]]); } },
  fusto: { n: 'Fusto con lo schermo', z: 3, hp: [58, 64], d: 'La botte di prima, in acciaio. Ti dice i gradi, e poi ti morde.', regola: 'La pressione sale a ogni turno. Al terzo scoppia, e fa malissimo. Una Tecnica lo fa sfiatare: si ricomincia da capo.',
    sfiata(b, e) { if (!e.m.pr) return; e.m.pr = 0; if (e.int === 'scoppio') cambiaIdea(b, e, 'testata', 'Pssss', 'cura'); else b.evento({ t: 'segno', i: b.foes.indexOf(e), k: 'ver', tot: 0, s: 'Pssss' }); }, tuaMossa(b, e, a) { if (a === 'tecnica') NEMICI_R.fusto.sfiata(b, e); },
    segno: (b, e) => e.m.pr ? `pressione ${e.m.pr}/3` : 'sfiatato',
    mosse: { testata: { n: 'Testata d\'acciaio', t: 'att', d: 15 }, spina: { n: 'Spina aperta', t: 'mal', d: 10, fx(b) { b.prendi('appiccico', 1); } }, scoppio: { n: 'Salta il tappo', t: 'att', d: 33, fx(b, e) { e.m.pr = 0; } } },
    scegli(b, e) { e.m.pr = Math.min(3, (e.m.pr || 0) + 1); return e.m.pr >= 3 ? 'scoppio' : scegliNuovo(b, e, [['testata', 5], ['spina', 3]]); } },
  aspira: { n: 'Lumacone robot', z: 3, hp: [50, 56], d: 'Una volta lasciava la bava. Adesso la aspira, e te lo fa pesare.', regola: 'Prima di attaccare ti aspira metà della Guardia, e se la mette addosso. Se la usi poco contro di lui, ti conviene.',
    turno(b, e, i) { const n = Math.floor(b.guardia / 2); if (n < 1) return; b.guardia -= n; b.evento({ t: 'aspirata', i, n, tot: b.guardia }); scudo(b, e, n); }, segno: b => b.guardia > 1 ? `aspira ${Math.floor(b.guardia / 2)}` : '',
    mosse: { spazzole: { n: 'Spazzole', t: 'att', d: 6, x: 3 }, stinchi: { n: 'Ti prende negli stinchi', t: 'att', d: 17 }, incastra: { n: 'Si incastra sotto di te', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['spazzole', 4], ['stinchi', 5], ['incastra', 2.5]]) },
  riunione: { n: 'Avventore in riunione', z: 3, hp: [56, 62], d: 'Sopra la cravatta, sotto il pigiama. In mezzo, l\'osteria.', regola: 'È in riunione: finché non lo tocchi fa poco male. Quando lo colpisci si scollega, e da lì picchia sul serio. Se lo lasci stare, però, si aggiorna.',
    subito(b, e, i, r, o) { if (e.m.fuori || o.f === 'stato') return; e.m.fuori = 1; cambiaIdea(b, e, 'lancia', 'Si è scollegato!', 'errore'); }, segno: (b, e) => e.m.fuori ? '' : 'in riunione',
    mosse: { mute: { n: '«Sei in muto»', t: 'att', d: 6 }, schermo: { n: 'Condivide lo schermo', t: 'mal', d: 4, fx(b) { b.prendi('buio', 1); } }, lancia: { n: 'Ti chiude il portatile in faccia', t: 'att', d: 19 }, mail: { n: 'Come da mia ultima', t: 'att', d: 10, x: 2 }, ferie: { n: 'Ti chiede un piacere veloce', t: 'mal', d: 11, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => e.m.fuori ? scegliNuovo(b, e, [['lancia', 5], ['mail', 4], ['ferie', 3]]) : scegliNuovo(b, e, [['mute', 5], ['schermo', 2]]) },
  diretta: { n: 'Candelotto in diretta', z: 3, hp: [44, 49], d: 'Sette persone lo stanno guardando. Tre sono lui.', regola: 'È in diretta, e il pubblico vuole vedere cose diverse. Se in un turno usi Colpo, Tecnica e Mancina passano tutti dalla tua parte: lui prende Debole 2 e Crepa 2.',
    tuaMossa(b, e) { if (e.m.t === b.turno || diverse(b) < 3) return; e.m.t = b.turno; const i = b.foes.indexOf(e); b.evento({ t: 'segno', i, k: 'debole', tot: e.st.debole || 0, s: 'Tifano per te!', fx: 'raro' }); b.stato(i, 'debole', 2); b.stato(i, 'crepa', 2); }, segno: (b, e) => e.m.t === b.turno ? '' : `pubblico ${diverse(b)}/3`,
    mosse: { faro: { n: 'Ti punta il faro', t: 'mal', d: 9, fx(b) { b.prendi('buio', 1); } }, cera: { n: 'Cera calda, in primo piano', t: 'att', d: 8, x: 2, fx(b) { b.prendi('brucia', 2); } }, sfida: { n: 'La sfida del momento', t: 'att', d: 17 } },
    scegli: (b, e) => scegliNuovo(b, e, [['sfida', 5], ['cera', 4], ['faro', 2]]) },
  totem: { n: 'Cassa fai da te', z: 3, hp: [60, 66], d: '«Oggetto imprevisto nell\'area imbustaggio». L\'oggetto sei tu.', regola: 'Ogni suo attacco che ti fa male ti scala anche 6 monete. Se non ne hai, la carta è rifiutata e prende Forza 2. Quando la batti ti fa lo scontrino: te le rende tutte, più un terzo.',
    morte(b, e) { const n = Math.ceil((e.m.preso || 0) * 4 / 3); if (n) { b.P.oro += n; b.evento({ t: 'oro', n }); } }, segno: (b, e) => e.m.preso ? `${e.m.preso} monete tue` : '',
    mosse: { cassetto: { n: 'Cassetto nello stomaco', t: 'att', d: 17, ruba: 1, fx(b, e) { paga(b, e, 6); } }, scansiona: { n: 'Ti passa sullo scanner', t: 'att', d: 6, x: 3, ruba: 1, fx(b, e) { paga(b, e, 6); } }, attenda: { n: '«Attenda un addetto»', t: 'mal', d: 10, fx(b) { b.prendi('appiccico', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['cassetto', 5], ['scansiona', 4], ['attenda', 2.5]]) },
  senzafili: { n: 'Ragnetto senza fili', z: 3, piccolo: 1, hp: [21, 25], d: 'Non fa più la ragnatela. Fa la rete.', regola: 'Dà campo a tutti gli altri. Quando lo stendi cade la linea: gli altri nemici prendono Debole 1 e Crepa 1.',
    morte(b, e) { const l = altri(b, e); if (l.length) b.dici('È caduta la linea.'); for (const x of l) { const i = b.foes.indexOf(x); b.stato(i, 'debole', 1); b.stato(i, 'crepa', 1); } },
    mosse: { punge: { n: 'Punge con l\'antenna', t: 'att', d: 10 }, interferenza: { n: 'Interferenza', t: 'mal', d: 5, fx(b) { b.prendi('crepa', 1); } } }, scegli: (b, e) => scegliNuovo(b, e, [['punge', 6], ['interferenza', 3]]) },

  fibra: { n: 'La Ragna in fibra', z: 3, elite: 1, hp: [146, 156], d: 'Copre tutto il palazzo. Il tecnico è venuto due volte, e poi non è più tornato.', regola: 'Tesse un filo a ogni turno: quando sono tre ti connette, e ti prende con tutte le zampe. Ogni mossa aggiornata che usi, dalla v2 in su, taglia un filo.',
    novita(b, e) { if (!e.m.fili) return; e.m.fili--; b.evento({ t: 'segno', i: b.foes.indexOf(e), k: 'ver', tot: 0, s: 'Filo tagliato' }); if (e.int === 'connette') cambiaIdea(b, e, 'zampe', 'Linea assente', 'errore'); }, segno: (b, e) => `fili ${e.m.fili || 0}/3`,
    mosse: { zampe: { n: 'Zampata a banda larga', t: 'att', d: 18 }, tesse: { n: 'Tira un cavo', t: 'mal', d: 10, g: 8, fx(b) { b.prendi('appiccico', 1); } }, morso: { n: 'Morso ad alta velocità', t: 'att', d: 7, x: 3 }, connette: { n: 'Ti connette', t: 'att', d: 9, x: 4, fx(b, e) { e.m.fili = 0; } } },
    scegli(b, e) { e.m.fili = Math.min(3, (e.m.fili || 0) + 1); return e.m.fili >= 3 ? 'connette' : alt(e, 'zampe', 'tesse', 'morso'); } },
  allena: { n: 'Il Personal Trainer', z: 3, elite: 1, hp: [150, 160], d: 'Era il garzone grosso. Si è iscritto a gennaio, e ci è andato davvero.', regola: 'Vuole vederti sudare. Se in un turno fai almeno quattro mosse si commuove: prende Crepa 3 e Debole 1. Se ne fai meno di tre si arrabbia, e prende Forza 3.',
    tuaMossa(b, e) { if ((b.f.azioni || 0) !== 4) return; const i = b.foes.indexOf(e); b.evento({ t: 'segno', i, k: 'crepa', tot: e.st.crepa || 0, s: 'Che serie!', fx: 'raro' }); b.stato(i, 'crepa', 3); b.stato(i, 'debole', 1); }, turno(b, e) { if ((b.f.azioni || 0) > 2) return; b.dici('«Tutto qui?»'); b.potenzia(e, 'forza', 3); },
    segno: b => (b.f.azioni || 0) < 4 ? `mosse ${b.f.azioni || 0}/4` : '',
    mosse: { ghiria: { n: 'Ghiria da sedici', t: 'att', d: 20 }, circuito: { n: 'Circuito completo', t: 'att', d: 7, x: 3 }, fischia: { n: 'Fischia', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, beverone: { n: 'Beverone', t: 'pot', d: 5, g: 12, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => alt(e, 'ghiria', 'fischia', 'circuito', 'beverone') },

  aggiorna: { n: 'L\'Aggiornamento', z: 3, boss: 1, centro: 1, hp: [600, 600], d: 'Prende le ordinazioni, spina, incassa e sorride. Al posto dell\'oste. Poi al posto tuo.', regola: 'Si installa: +20% a ogni turno. Ogni mossa aggiornata che usi lo rimanda indietro: 10% per la v2, 20% per la v3, 30% per la v4. A zero lo annulli: salta il turno e perde il 9% della vita. A 100 si riavvia: perdi un quinto della vita, la Guardia non serve, e lui prende Forza 2.',
    nasce(b, e) { e.st.percento = 30; },
    novita(b, e, v) { const n = Math.max(0, (e.st.percento || 0) - 10 * (v - 1)), i = b.foes.indexOf(e); if (n > 0) return b.segna(e, 'percento', n, { s: 'Annullato in parte' }); b.segna(e, 'percento', 40, { s: 'Annullato!', fx: 'raro' }); b.stordisci(i); b.colpisci(i, Math.round(e.max * 0.09), { f: 'crollo', perf: true }); },
    turno(b, e) { const n = Math.min(100, (e.st.percento || 0) + 20); if (n < 100) return b.segna(e, 'percento', n); b.segna(e, 'percento', 30, { s: 'Riavvio!', fx: 'crollo' }); b.vero(Math.round(b.P.hpMax * 0.2)); b.potenzia(e, 'forza', 2); },
    mosse: { serve: { n: 'Serve al tavolo, da lontano', t: 'att', d: 25 }, quattro: { n: 'Quattro cose insieme', t: 'att', d: 7, x: 4 }, termini: { n: 'Termini e condizioni', t: 'mal', d: 12, fx(b) { b.prendi('appiccico', 1); b.prendi('debole', 1); } }, sicuro: { n: '«Sei sicuro di voler uscire?»', t: 'mal', d: 10, g: 14, fx(b) { b.prendi('crepa', 2); } }, assistente: { n: 'Chiama l\'assistenza', t: 'evo', d: 6, g: 12, fx(b) { if (b.nVivi() < 2) b.aggiungi('senzafili'); } }, versione: { n: 'Versione nuova', t: 'pot', g: 10, fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 2); } }, tuo: { n: 'Fa il tuo lavoro, meglio', t: 'att', d: 15, x: 2 } },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, f === 2 ? 'Versione 2.0' : 'Versione 3.0', f === 2 ? 'Più veloce. Più intelligente. Sorride di meno.' : 'Adesso sa fare anche te.'); if (f === 3) cambiaFigura(b, e, 'aggiorna2', { fx: 'errore' }); return 'versione'; }
      return f === 1 ? alt(e, 'termini', 'serve', 'sicuro', 'quattro') : f === 2 ? alt(e, 'serve', 'assistente', 'quattro', 'termini', 'sicuro') : alt(e, 'tuo', 'termini', 'quattro', 'serve', 'sicuro');
    } },
  recensore: { n: 'Il Recensore', z: 3, boss: 1, centro: 1, hp: [570, 570], d: 'Era il Sommelier. Ha scoperto che scrivere del vino rende più che berlo.', regola: 'A fine turno dà un voto al tuo turno: una stella di partenza, una per ogni mossa diversa che hai fatto, e una se ne hai usata almeno una aggiornata. Con quattro o cinque ci resta male: perde il 4% della vita e prende Debole 1. Con una o due la recensione la leggono tutti: prende Forza 3.',
    voto: b => Math.min(5, 1 + diverse(b) + (b.f.n_incanto ? 1 : 0) + (b.f.nuova ? 1 : 0)),
    turno(b, e, i) { const n = NEMICI_R.recensore.voto(b); b.segna(e, 'stelle', n, { s: ['', 'Una stella', 'Due stelle', 'Tre stelle', 'Quattro stelle!', 'Cinque stelle!'][n], fx: n > 3 ? 'raro' : n < 3 ? 'no' : '' }); if (n > 3) { b.stato(i, 'debole', 1); b.colpisci(i, Math.round(e.max * 0.04), { f: 'crollo', perf: true }); } else if (n < 3) b.potenzia(e, 'forza', 3); }, segno: b => `finora ${NEMICI_R.recensore.voto(b)} ${NEMICI_R.recensore.voto(b) > 1 ? 'stelle' : 'stella'}`,
    mosse: { forchetta: { n: 'Assaggia te', t: 'att', d: 26 }, stronca: { n: 'Stroncatura', t: 'att', d: 9, x: 3 }, foto: { n: 'Foto al piatto', t: 'mal', d: 11, fx(b) { b.prendi('buio', 1); b.prendi('crepa', 1); } }, attesa: { n: '«Quaranta minuti per un\'acqua»', t: 'mal', d: 12, fx(b) { b.prendi('appiccico', 1); } }, annusa: { n: 'Annusa, e tace', t: 'car', d: 5, g: 16 }, starnuto: { n: 'Naso chiuso', t: 'att', d: 36 }, amici: { n: 'Porta un amico', t: 'evo', d: 6, g: 10, fx(b) { if (b.nVivi() < 2) b.aggiungi('senzafili'); } } },
    interrotto(b, e) { if (e.int === 'annusa') e.m.ult = '-'; },
    scegli(b, e) { const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Ha letto le risposte', 'Il titolare ha risposto alla sua recensione. Male.'); return 'amici'; } if (e.m.ult === 'annusa') return 'starnuto'; return f === 1 ? alt(e, 'foto', 'stronca', 'attesa', 'forchetta') : alt(e, 'annusa', 'stronca', 'foto', 'forchetta', 'attesa'); } },
};

export const GRUPPI_R = [
  [['rider', 'rider'], 2, 0], [['drone', 'drone'], 2, 0], [['fusto'], 3, 0], [['aspira'], 2, 0], [['riunione'], 2, 0], [['totem'], 3, 0], [['diretta', 'senzafili'], 3, 0], [['fusto', 'senzafili'], 3, 0], [['rider', 'drone'], 3, 0], [['aspira', 'senzafili'], 3, 0], [['senzafili', 'senzafili', 'senzafili'], 2, 0],
  [['riunione', 'diretta'], 3, 1], [['rider', 'fusto'], 3, 1], [['drone', 'aspira'], 3, 1], [['totem', 'senzafili'], 3, 1], [['rider', 'drone', 'senzafili'], 3, 1], [['fusto', 'drone'], 3, 1], [['riunione', 'rider'], 3, 1], [['totem', 'drone'], 2, 1], [['aspira', 'diretta'], 3, 1], [['senzafili', 'senzafili', 'riunione'], 2, 1], [['fusto', 'aspira'], 2, 1],
];
export const ELITE_R = [['fibra'], ['allena']];
export const BOSS_R = ['aggiorna', 'recensore'];

// ---------- per la difficoltà Feccia ----------
export const FORTI_R = { rider: ['Contromano', 18], drone: ['Precipita su di te', 20], fusto: ['Rotola giù dal montacarichi', 23], aspira: ['Aspira anche le scarpe', 19, 'appiccico', 1], riunione: ['Riunione che poteva essere un pugno', 22], diretta: ['Prende fuoco per gli iscritti', 16, 'brucia', 4], totem: ['Serve un documento', 21], senzafili: ['Sovraccarico', 13], fibra: ['Scarica tutto', 26], allena: ['L\'ultima serie', 27] };
const posto = b => b.nVivi() < 3;
export const SCELTE_R = { rider: ['investe', 'campanello', 'stelline'], aspira: ['spazzole', 'stinchi', 'incastra'], diretta: ['faro', 'cera', 'sfida'], totem: ['cassetto', 'scansiona', 'attenda'], senzafili: ['punge', 'interferenza'], allena: ['ghiria', 'circuito', 'fischia', 'beverone'], aggiorna: ['serve', 'quattro', 'termini', 'sicuro', ['assistente', b => posto(b) && b.nVivi() < 2], ['tuo', (b, e) => (e.m.fase || 1) > 2]] };
export const FERMI_R = ['drone', 'fusto', 'riunione', 'fibra', 'recensore']; // vivono della loro regola: non improvvisano
export const GUSTI_R = { mezzo: 'fusto aggiorna', duro: 'fusto allena', lucchetto: 'aggiorna totem', disco: 'recensore diretta', passi: 'allena riunione', piedi: 'aspira rider', bulloni: 'aspira', tappo: 'fusto recensore', testamento: 'rider senzafili', scrolla: 'drone aspira', anticipo: 'rider allena', contagio: 'senzafili fibra', soli: 'riunione totem', riccio: 'fibra' };
export const INDOLI_R = { sciame: 'senzafili fibra', scudo: 'fusto totem aggiorna', scotta: 'diretta', gela: 'aspira', veleno: 'recensore' };

// ---------- i pezzi per il Dottor Innesto ----------
const D = { f: 'dono' };
export const PEZZI_R = {
  rider: { n: 'Zaino termico', t: 'Ogni tre turni ti curi di 7.', h: { inizioTurno(b) { if (b.turno % 3 === 0) b.cura(7); } } },
  drone: { n: 'Elica di scorta', t: 'Il primo attacco che ricevi in ogni scontro fa metà danni.', h: { subisco: (b, v, n) => b.g.elica ? n : n * 0.5, ferito(b) { b.g.elica = 1; } } },
  fusto: { n: 'Valvola del Fusto', t: 'A ogni terzo turno la prima Tecnica fa il 60% di danni in più.', h: { danno: (b, v, n, i, o) => o.f === 'tecnica' && b.turno % 3 === 0 && !b.f.valvola ? n * 1.6 : n, tecnica(b) { b.f.valvola = 1; } } },
  aspira: { n: 'Sacchetto pieno', t: 'Se finisci il turno senza Guardia ne prendi 6.', h: { fineTurno(b) { if (b.guardia < 1) b.dai(6); } } },
  riunione: { n: 'Cuffie col microfono', t: 'Se in un turno non attacchi, al turno dopo hai 1 Fiato in più.', h: { fineTurno(b) { if (!b.f.n_colpo && !b.f.n_tecnica) b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
  diretta: { n: 'Faretto ad anello', t: 'Se in un turno usi Colpo, Tecnica e Mancina, a fine turno fai 7 danni a tutti i nemici.', h: { fineTurno(b) { if (diverse(b) === 3) b.tutti(7, D); } } },
  totem: { n: 'Scanner portatile', t: 'Dopo ogni scontro trovi 7 monete.', h: { vinto(b) { b.P.oro += 7; b.evento({ t: 'oro', n: 7 }); } } },
  senzafili: { n: 'Antennina', t: 'Quando un nemico muore, gli altri prendono Crepa 1.', h: { ucciso(b) { b.statoTutti('crepa', 1); } } },
  fibra: { n: 'Matassa di fibra', t: 'Quando cambi mossa rispetto a quella prima prendi 3 Guardia.', h: { dopoAzione(b, v, a) { if (b.f.ultima && b.f.ultima !== a) b.dai(3); } } },
  allena: { n: 'Bilanciere tascabile', t: 'Dalla quarta mossa del turno i tuoi attacchi fanno +8 danni.', h: { danno: (b, v, n) => (b.f.azioni || 0) >= 3 ? n + b.pc(8) : n } },
  aggiorna: { n: 'Un braccio dell\'Aggiornamento', t: 'Ogni quarto turno cominci con 1 Fiato in più.', h: { fiato: (b, v, n) => b.turno % 4 === 0 ? n + 1 : n } },
  recensore: { n: 'La stella che ti è piaciuta', t: 'La prima volta che in un turno fai tre mosse diverse, il nemico scelto prende 12 danni.', h: { dopoAzione(b, v, a, i) { const n = new Set([...MOSSE.filter(k => b.f['n_' + k])]).size; if (n > 2 && !b.f.stellina) { b.f.stellina = 1; if (b.ok(i) >= 0) b.colpisci(b.ok(i), 12, D); } } } },
};

// ---------- le parole ----------
export const GLOSSARIO_R = {
  ver: ['Versione', 'Ogni turno in cui non usi una mossa passa alla versione dopo: il 30% in più a versione, fino alla v4. Usandola torna alla v1.'],
  percento: ['Installazione', 'Sale del 20% a turno. Le mosse aggiornate la fanno scendere. A 100 si riavvia, e perdi un quinto della vita.'],
  stelle: ['L\'ultimo voto', 'Quattro o cinque stelle gli fanno male. Una o due gli danno Forza.'],
};
export const RICORDI_R = 'rider.campanello fusto.scoppio aspira.spazzole riunione.mail totem.scansiona fibra.morso allena.ghiria allena.circuito aggiorna.quattro aggiorna.termini recensore.stronca recensore.foto';

// ---------- gli incontri ----------
export const incontriR = ({ caso, intero, male, quale }) => ({
  codiceqr: { n: 'Il menù', dove: QUI, t: 'Sul tavolino c\'è un cartello con un codice a quadretti. Niente menù, niente cameriere. Una voce registrata dice: «Inquadri pure».',
    s: [
      { n: 'Inquadralo', e: 'Un dono raro, se il sito si apre', fa(P, R) { if (caso(R) < 0.62) return { s: 'Si apre. Ci sono quarantadue pagine, e una scritta piccola: «omaggio per chi arriva in fondo». Ci arrivi.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } }; const v = male(P, 12); return { s: `Non era il menù. Era un parcheggio a Bolzano, e adesso è pagato fino a giovedì. Ti sale il sangue alla testa: perdi ${v} punti vita.` }; } },
      { n: 'Chiedi il menù di carta', e: 'Un cimelio, o una discussione', fa(P, R) { return caso(R) < 0.6 ? { s: 'Dalla cucina arriva un sospiro lunghissimo. Poi qualcuno ti porta un quaderno unto del 1994. Dentro, a fare da segnalibro, c\'è una cosa interessante.', premio: { t: 'cimelio' } } : { s: '«Di carta.» La cassa si gira. Lentamente.', scontro: { ids: ['totem'], tipo: 'normale', premio: { t: 'cimelio' } } }; } },
      { n: 'Ordina a caso', e: 'Recuperi metà della vita. Costa 15 monete', puo: P => P.oro >= 15, fa(P) { P.oro -= 15; const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; return { s: `Arriva una ciotola su un'ardesia. È pane e olio. Hanno anche acceso qualcosa. Buono, però: recuperi ${n} punti vita.` }; } },
    ] },
  cantiere: { n: 'Lavori in corso', dove: QUI, t: 'Una scala, un tavolaccio, un progetto srotolato e un caffè ancora caldo. Un cartello dice: «Consegna lavori: ieri».',
    s: [
      { n: 'Dai una mano', e: 'Una modifica per la tua arma. Ti costa 10 punti vita', puo: P => P.hp > 14, fa(P) { male(P, 10); return { s: 'Reggi una trave per un\'ora mentre qualcuno cerca una vite. La vite era in tasca. In cambio ti lasciano usare l\'officina.', premio: { t: 'modifica' } }; } },
      { n: 'Correggi il progetto', e: 'Il prossimo boss comincerà con un quinto di vita in meno', puo: P => !P.cartello, fa(P) { P.cartello = 1; return { s: 'Prendi la matita e togli un pilastro. Proprio quello sopra la sala grande. Poi rimetti tutto com\'era, caffè compreso.' }; } },
      { n: 'Porta via il rame', e: 'Un bel po\' di monete, o qualcuno che lo aveva visto prima', fa(P, R) { if (caso(R) < 0.6) { const n = intero(R, 30, 44); P.oro += n; return { s: `Sfili sei metri di cavo e lo rivendi al primo che passa. ${n} monete. In fondo al corridoio si spegne una luce.` }; } return { s: 'Dall\'altra parte del cavo qualcuno tira.', scontro: { ids: ['senzafili', 'senzafili'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } } }; } },
    ] },
  armadietti: { n: 'I pacchi degli altri', dove: QUI, t: 'Un armadio arancione con dodici sportelli. Sullo schermo: «Inserisca il codice di ritiro». Uno sportello, in basso, è rimasto socchiuso.',
    s: [
      { n: 'Prova un codice', e: 'Uno, due, tre, quattro: attrezzi nuovi, due volte su tre', fa(P, R) { if (caso(R) < 0.66) return { s: 'Si apre al primo colpo. Sul pacco c\'è scritto «fragile» e «urgente», ed è lì dal 2010.', premio: { t: 'equip' } }; const n = Math.min(P.oro, 18); P.oro -= n; return { s: `«Codice errato. Sosta prolungata: ${n} monete.» Lo sportello ti mangia le monete e fa anche un bel suono.` }; } },
      { n: 'Prendi quello socchiuso', e: 'Un cimelio. Il corriere non è lontano', fa(P, R) { return caso(R) < 0.55 ? { s: 'Dentro c\'è un pacco con sopra il tuo nome. Non hai ordinato niente. Lo prendi lo stesso.', premio: { t: 'cimelio' } } : { s: '«Firma qui.» È dietro di te da un pezzo, col casco in testa e il motore acceso.', scontro: { ids: ['rider', 'rider'], tipo: 'normale', premio: { t: 'cimelio' } } }; } },
      { n: 'Fai un reso', e: 'Ti rendono 26 monete', fa(P) { P.oro += 26; return { s: 'Infili una scatola vuota. Lo schermo ringrazia, chiede come è andata e conta 26 monete. È andata benissimo.' }; } },
    ] },
  distributore: { n: 'Il distributore', dove: QUI, t: 'Una macchina rossa, illuminata come una chiesa. C\'è di tutto, e tutto è appeso a una molla. Qualcosa, in basso, è rimasto incastrato.',
    s: [
      { n: 'Compra una bibita', e: '12 monete. Riempi la fiaschetta', puo: P => P.oro >= 12 && P.fiasca.n < P.fiasca.max, fa(P) { P.oro -= 12; P.fiasca.n = P.fiasca.max; return { s: 'Sa di fragola, di metallo e di futuro. La versi nella fiaschetta, che per un attimo si illumina.' }; } },
      { n: 'Dagli una spallata', e: 'Cade quello incastrato: un dono, o un livido', fa(P, R) { if (caso(R) < 0.6) return { s: 'Cade. Era incastrato da sedici anni, e ringrazia.', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } }; const v = male(P, 14); return { s: `Non cade. Però ti restituisce la spallata, con gli interessi. Perdi ${v} punti vita.` }; } },
      { n: 'Prendi la barretta che dice «energia»', e: '20 monete. Vita massima +8', puo: P => P.oro >= 20, fa(P) { P.oro -= 20; P.hpMax += 8; P.hp += 8; return { s: 'È cartone, ma motivato. Vita massima +8.' }; } },
    ] },
});

// ---------- come va a finire ----------
export const TITOLI_R = { aggiorna: 'Aggiornamento annullato', recensore: 'Recensione rimossa' };
export const FINI_R = {
  oste: {
    aggiorna: nome => `L'Aggiornamento sorride ancora un secondo, poi lo schermo diventa blu. ${nome} stacca la spina, prende la bottiglia dal ripiano più illuminato e torna su con l'ascensore, nel silenzio della musichetta. La stappa davanti all'oste. Sull'etichetta c'è scritto «kombucha». È aceto. Però costa nove euro.`,
    recensore: nome => `Il Recensore cerca la parola giusta, non la trova e cade all'indietro sulle sue stelle. ${nome} prende la bottiglia che stava fotografando da un'ora, e torna su con l'ascensore. La stappa davanti all'oste. Sull'etichetta c'è scritto «kombucha». È aceto, con le bollicine.`,
  },
  diva: {
    aggiorna: 'L\'Aggiornamento ha provato a fare la Primadonna. L\'ha fatta identica, e nessuno ha applaudito. Poi è entrata lei. Nana si è seduta sull\'interruttore. La bottiglia dice «kombucha»: è aceto, ma in un bicchiere bellissimo. Lei lo beve guardando il pubblico, e il pubblico, questa volta, le crede.',
    recensore: 'Il Recensore aveva già scritto «sopravvalutata». Poi lei ha cantato, e lui ha cancellato tutto, anche l\'account. Nana gli ha rubato una stella e la usa per dormirci sopra. La bottiglia dice «kombucha». È aceto. Cinque stelle lo stesso.',
  },
  dottore: {
    aggiorna: 'Il Dottor Innesto chiude l\'intervento alle quattro del mattino. L\'Aggiornamento aveva quattro braccia: adesso ne ha due, e le altre salutano dalla schiena del Dottore. Nella bottiglia c\'è scritto «kombucha». Lui la guarda controluce: è aceto, con dentro qualcosa di vivo. Si commuove.',
    recensore: 'Il Dottor Innesto gli toglie il naso, lo guarda, glielo rimette dritto. Il Recensore respira per la prima volta, e scoppia a piangere: era tutto buonissimo. La bottiglia dice «kombucha». È aceto. Il referto dice: guarito, ma antipatico.',
  },
  zolfo: {
    aggiorna: 'Mastro Zolfo versa una goccia di quello verde nella presa. L\'Aggiornamento diventa prima molto veloce, poi molto lento, poi un tostapane. Mastro Zolfo analizza la kombucha: aceto, tè, e una creatura con dei progetti. La tiene. L\'ha chiamata Ugo.',
    recensore: 'Il Recensore assaggia quello rosa e scrive per la prima volta una frase senza aggettivi. Poi si addormenta. Mastro Zolfo legge l\'etichetta della kombucha ad alta voce, ride per un minuto e annuncia il risultato: aceto. Però fermentato con intenzione.',
  },
  ctrlz: {
    aggiorna: 'L\'Aggiornamento chiede: «Vuoi riavviare adesso o più tardi?» Ctrl+Z preme «mai». Non c\'era, quel tasto. L\'ha aggiunto lui. Torna su con l\'ascensore, che adesso ha anche le scale. La kombucha è aceto, versione 2.0. Annulla.',
    recensore: 'Ctrl+Z trova la recensione, trova chi l\'ha scritta e scopre che erano tutte dello stesso. Quattromila. Le ordina per data e gliele rilegge. Al numero sei il Recensore se ne va da solo. La kombucha è aceto. Voto: funziona sul mio computer.',
  },
  tempera: {
    aggiorna: 'Madama Tempera gli dipinge sullo schermo una faccia un po\' stanca, con le occhiaie e un bel naso. L\'Aggiornamento si vede, capisce, e si prende una pausa. La prima. La kombucha è aceto, ma di un color ambra che non aveva mai trovato. Ne tiene un dito per la tavolozza.',
    recensore: 'Il Recensore dice che manca la prospettiva. Madama Tempera ce la mette: adesso lui è molto lontano, e molto piccolo. La kombucha è aceto. Il quadro si intitola «Una stella», ed è l\'unico che non ha firmato.',
  },
  cartomante: {
    aggiorna: 'La Cartomante aveva pescato la Torre, poi il Mago, poi un biglietto della tintoria. «Finisci spento», gli ha detto. L\'Aggiornamento ha calcolato: era vero al novantanove per cento. Si è spento per l\'altro uno. La kombucha è aceto. Lo sapeva dal primo mazzo.',
    recensore: 'Il Recensore chiede di sapere come va a finire. La Cartomante gira cinque carte: cinque stelle, tutte rovesciate. Lui si alza e va via in silenzio. La kombucha è aceto. Le carte dicevano «sorpresa», ma lo dicono sempre.',
  },
  astrologo: {
    aggiorna: 'L\'Aggiornamento ha tutte le previsioni del mondo, aggiornate al minuto. L\'Astrologo ne ha una, scritta a matita sul polsino: «Va via la luce». Va via la luce. La kombucha è aceto con l\'ascendente in tè. Lui segna l\'ora esatta: gli servirà per dire che lo aveva detto.',
    recensore: 'Il Recensore conta le sue stelle. L\'Astrologo le guarda meglio: tre sono satelliti, una è un lampione. «Gliene resta una», dice con dolcezza. «Ed è già spenta da un po\'.» La kombucha è aceto. In cielo, quella sera, ne manca una sola.',
  },
  sarta: {
    aggiorna: 'L\'Aggiornamento le mostra un vestito su misura, fatto in quattro secondi. La Sarta guarda la cucitura, tira un filo, e viene giù tutto: il vestito, le braccia, lo schermo. «A macchina», dice. La kombucha è aceto. Con le bollicine smacchia benissimo.',
    recensore: 'Il Recensore scrive che le asole sono storte. La Sarta gliene fa una sulla bocca, dritta. Poi gli accorcia i pantaloni, perché non li sopportava. La kombucha è aceto. Il cappello invece se l\'è tenuto: era un bel punto.',
  },
  lampionaio: {
    aggiorna: 'L\'Aggiornamento spegne tutte le luci del locale con una parola sola. Resta accesa la lanterna del Lampionaio, che non era collegata a niente. Al buio, lo schermo ha paura. Lui lo accompagna alla porta tenendogli il braccio. La kombucha è aceto. A lume di fiamma sembra vino.',
    recensore: 'Il Recensore dice che l\'illuminazione è sbagliata. Il Lampionaio è l\'unico al mondo a cui quella frase fa male davvero. Sistema tutto, una lampada alla volta. Quando ha finito, il Recensore è già andato via, commosso. La kombucha è aceto. Ma che luce.',
  },
  custode: {
    aggiorna: 'L\'Aggiornamento le offre una serratura senza chiave: si apre con la faccia. La Custode delle Chiavi lo guarda a lungo. Poi chiude la porta, dal di fuori, con una chiave normale, tre giri. Da dentro si sente bussare con grande educazione. La kombucha è aceto. Era sotto chiave anche lei.',
    recensore: 'Il Recensore scrive: «Porta chiusa, nessuno risponde, una stella». La Custode delle Chiavi ritaglia la recensione e la appende: è la più bella che abbia mai ricevuto. La kombucha è aceto. Il locale, adesso, chiude quando dice lei.',
  },
};
export const DOPO_R = {
  aggiorna: ['Hai spento quello con lo schermo? Bravo. Voleva sapere quante volte rido al giorno. Zero, gli ho detto. E lui ha preso nota.', 'Mi hanno chiesto se voglio aggiornarmi anch\'io. Ho detto: dopo. Lo dico dal 1994, e funziona sempre.'],
  recensore: ['Quello delle stelle era passato anche di qui. Ha scritto che il vino sa di aceto. È la prima volta che ne indovina una.', 'Sotto la recensione ho risposto io. Una parola sola. L\'hanno tolta, ma l\'hanno letta in tanti.'],
};

// ---------- la musica: la canzone delle Cantine, risuonata ----------
const TEMA = 'D4 . D4 F4 . D4 . A4 . G4 F4 . E4 . F4 .|D4 . D4 F4 . D4 . C5 . Bb4 A4 . G4 . A4 .|Bb4 . Bb4 D5 . Bb4 . F4 . G4 A4 . Bb4 . C5 .|C#5 . A4 . E4 . A4 . C#5 . D5 . E5 . C#5 .|D5 . A4 D5 . A4 . F5 . E5 D5 . A4 . D5 .|C5 . A4 C5 . F4 . C5 . A4 F4 . A4 . C5 .|Bb4 . G4 Bb4 . D5 . G5 . F5 D5 . Bb4 . G4 .|A4 . C#5 . E5 . G5 . F5 . E5 . C#5 . A4 .', ACCO = 'Dm Dm Bb A Dm F Gm A'.split(' ');
const base = { acc: ACCO, tema: TEMA, goccia: ['8...5...3...5...', '..8...5...8...3.', '8...5...3...5...', '..8...5.3.5.8...'] };
export const BRANI_R = {
  riap1: { id: 'riap1', ...base, bpm: 108, club: 0.5, basso: '1..1..5.1...8...', perc: ['k..hs..hk.k.s..h', 'k..hs..hk.k.s.sh'] },
  riap2: { id: 'riap2', ...base, bpm: 114, club: 0.8, basso: '1...1..1..5.1...', perc: ['k.h.s.h.k.h.s.hh', 'k.h.s.h.k.hks.sh'] },
  riap3: { id: 'riap3', ...base, bpm: 120, club: 1, basso: '..1...1...1...5.', perc: ['k.h.k.h.k.h.k.hh', 'k.h.k.h.k.hsk.ss'] },
  boss10: { id: 'boss10', ...base, bpm: 146, boss: 1, club: 1, acc: 'Dm Bb F C Dm Bb Gm A'.split(' '), basso: '1.8.1.8.1.8.5.8.', perc: ['k.h.s.hkk.h.s.hh', 'k.h.s.hkk.kts.ss'],
    tema: 'D5 . A4 D5 F5 . E5 D5 . A4 . D5 . F5 E5 .|D5 . Bb4 D5 F5 . G5 F5 . D5 . Bb4 . D5 F5 .|C5 . A4 C5 F5 . A5 F5 . C5 . A4 . C5 F5 .|E5 . C5 E5 G5 . E5 C5 . G4 . C5 . E5 G5 .|A5 . F5 D5 A4 . D5 F5 . A5 . F5 . E5 D5 .|Bb5 . F5 D5 Bb4 . D5 F5 . Bb5 . A5 . F5 D5 .|G5 . D5 Bb4 G4 . Bb4 D5 . G5 . F5 . D5 Bb4 .|A4 . C#5 E5 G5 . E5 C#5 . A5 . G5 . E5 C#5 .' },
};

// ---------- i muri ----------
const NUOVO = { muri: [['doghe', 'doghe', 'doghe2'], 'doghe', 'doghe', 'scaffalo', 'insegna', ['listino', 'porta2']], crepa: 'cavi', pav: 'assito', sof: 'tubi', neb: [30, 12, 26], cald: [1.12, 0.98, 0.9], polv: [255, 214, 190], cose: { barile0: ['sgabello', 0.5], barile1: ['cassabirra', 0.56], decoro0: ['tappini', 0.16], decoro1: ['borsello', 0.42], decoro2: ['piantina', 0.58], scale0: ['ev_ascensore', 0.98] } };
export const MURI_R = [
  { muri: [['mattoni', 'mattoni3', 'cartongesso', 'mattoni4', 'cartongesso'], 'mattoni', 'mattoni', 'impalcatura', 'cavi', ['cartongesso', 'impalcatura']], crepa: 'telo', pav: 'pavc', sof: 'tubi', neb: [16, 12, 24], cald: [1.1, 1.0, 0.86], polv: [255, 236, 200], stile: 1, cose: { barile0: ['transenna', 0.5], barile1: ['cemento', 0.5], decoro0: ['calcinacci', 0.2], decoro1: ['latta', 0.3], decoro2: ['conetto', 0.42], scale0: ['ev_ascensore', 0.98] } },
  { ...NUOVO, stile: 2, neb: [24, 12, 40], cald: [0.98, 0.96, 1.1], polv: [230, 214, 255], tinta: { al: { insegna: 'listino' }, muro: ['2e2740', '4a4062', '7a6d93', 'a89a99', 'd9cdbf', 'e6ece2', 'fffbe6'], assito: ['100d18', '1b1230', '1a0f30', '37195a', '5f2f8a', '5f2f8a', '9350ad'], tubi: ['100d18', '2e2740', '4a4062', '7a6d93', 'a89a99', 'd9cdbf'] } }, { ...NUOVO, stile: 3 },
];
