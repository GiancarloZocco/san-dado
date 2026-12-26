// Il Campanile (posto 6): nemici, gruppi, incontri, pezzi, voci e brani. Non importa niente dal resto del gioco: sono gli altri file che vengono a prendere qui la loro parte (vedi monta.py).
import { chiusa, riprova } from './custode.js';
// La regola del posto è il vento: a ogni turno una folata prende la tua prima, seconda o terza mossa.
export const QUI = 6, MURI_QUI = 12; // il numero del posto in LUOGHI, GRUPPI, ELITE, BOSS, e quello dei muri in AMB

// ---------- il vento ----------
export function soffia(b) { // sceglie quale mossa prenderà la folata: mai la stessa di prima, e mai una a cui non puoi arrivare
  if (b.fine) return; const max = Math.max(1, Math.min(3, b.fiato)), v = [1, 2, 3].filter(n => n <= max && n !== b.vento.n), n = v.length ? v[Math.floor(b.caso() * v.length)] : 1;
  b.vento = { n }; b.evento({ t: 'vento', n });
}
export const tira = b => !!b.vento && (b.f.vola || b.vento.n === (b.f.azioni || 0) + 1 && !b.inEco); // la mossa di adesso è quella della folata?
export function raffica(b, i) { // dopo la mossa giusta: metà del colpo più forte arriva anche agli altri, o di nuovo a lui se è solo
  const v = b.f.volato || {}; b.f.vola = 0; b.f.volato = null; b.evento({ t: 'raffica' }); if (b.fine) return;
  let m = 0; for (const k in v) m = Math.max(m, v[k]); const n = Math.round(m * 0.5); if (n < 1) return;
  const vivi = b.vivi(), chi = vivi.filter(j => j !== i); for (const j of chi.length ? chi : vivi) b.colpisci(j, n, { f: 'raffica', sicuro: true });
}
export function spazza(b) { // hai finito il turno prima della folata: ti porta via metà della Guardia
  if ((b.f.azioni || 0) >= b.vento.n || b.guardia <= 0) return; const n = Math.ceil(b.guardia / 2); b.guardia -= n; b.evento({ t: 'spazza', n, tot: b.guardia });
}

// ---------- il posto ----------
export const LUOGO = {
  id: 'campanile', n: 'Il Campanile', giu: 'sul Campanile', su: 'sul Campanile', d: 'Duecento gradini. Ne mancano tre, e nessuno ha segnato quali.', amb: MURI_QUI, musica: 'campanile', boss: 'boss7', chi: ['campanella'], vento: 1,
  breve: ['vento', 'A ogni turno una folata prende una delle tue mosse, e la fa valere di più.'],
  regola: ['Il vento', 'Quassù tira vento, a folate. A ogni turno leggi in alto a sinistra quale delle tue mosse prenderà la folata: la prima, la seconda o la terza.', 'Se fa danni, metà arriva anche agli altri. Se il nemico è uno solo, li riprende lui. Se dà Guardia, ne dà metà in più.', 'Se finisci il turno prima della folata, il vento ti porta via metà della Guardia.'],
};

// ---------- i nemici ----------
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];
const scegliNuovo = (b, e, voci) => { let v = voci.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = voci; let tot = 0; for (const x of v) tot += x[1]; let r = b.caso() * tot; for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; };
const cambiaIdea = (b, e, k, s, fx) => { if (chiusa(e, k)) { k = riprova(b, e, k); s = fx = ''; } if (e.int === k) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k, s, fx }); };
const DETTE = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina' };
const fase = (b, e, s, d) => { b.evento({ t: 'fase', s, d }); e.m.n = -1; };
const terzi = e => { const q = e.hp / e.max; return q > 0.66 ? 1 : q > 0.33 ? 2 : 3; };
export const SUONA = 12; // a che ora suona l'Orologio

export const NEMICI_C = {
  piccione: { n: 'Piccione', z: 2, alta: 1, piccolo: 1, hp: [27, 31], d: 'Abita qui da sempre. L\'affitto lo paga in un modo suo.', regola: 'Il primo colpo che lo ferisce lo spaventa: vola su, e quello dopo va a vuoto. Succede una volta a turno. I malanni e il vento lo prendono sempre.',
    subito(b, e, i, r, o) { if (r > 0 && o.f !== 'stato' && o.f !== 'raffica' && e.m.volo !== b.turno) { e.m.volo = b.turno; b.potenzia(e, 'schiva', 1); } },
    mosse: { becca: { n: 'Becca', t: 'att', d: 5, x: 2 }, centra: { n: 'Centra il bersaglio', t: 'mal', d: 6, fx(b) { b.prendi('appiccico', 1); } }, briciole: { n: 'Vuole le briciole', t: 'att', d: 12 } },
    scegli: (b, e) => scegliNuovo(b, e, [['becca', 5], ['briciole', 4], ['centra', 2]]) },
  banderuola: { n: 'Banderuola', z: 2, hp: [45, 50], d: 'Indica sempre la direzione giusta. Per lei.', regola: 'Si mette di taglio, e i tuoi colpi le fanno metà danno. La mossa che prende la folata la trova in pieno: le fa il doppio.',
    riceve: (b, e, d, o) => o.f === 'stato' || !b.vento ? d : o.f === 'raffica' || tira(b) ? d * 2 : d * 0.5, segno: b => b.vento ? tira(b) ? 'in pieno' : 'di taglio' : '',
    mosse: { gira: { n: 'Gira di colpo', t: 'att', d: 17 }, indica: { n: 'Ti indica', t: 'mal', d: 10, fx(b) { b.prendi('crepa', 2); } }, cigola: { n: 'Cigola', t: 'mal', d: 9, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['gira', 6], ['indica', 3], ['cigola', 2]]) },
  civetta: { n: 'Civetta', z: 2, hp: [47, 52], d: 'Porta male solo a chi ci crede. Tu, da poco, ci credi.', regola: 'Si ricorda con che mossa hai cominciato il turno prima. Se cominci di nuovo con quella, ti ha già visto arrivare: non le fai niente.',
    riceve: (b, e, d, o) => !(b.f.azioni || 0) && !b.inEco && DETTE[o.f] && e.m.vista === o.f && (o.finto || b.f.att === o.f) ? 0 : d, segno: (b, e) => e.m.vista && !(b.f.azioni || 0) ? `aspetta ${DETTE[e.m.vista]}` : '',
    tuaMossa(b, e, a) { if (b.f.azioni === 1) e.m.vista = DETTE[a] ? a : null; },
    mosse: { ghermisce: { n: 'Ghermisce', t: 'att', d: 17 }, fissa: { n: 'Ti fissa', t: 'mal', d: 10, fx(b) { b.prendi('buio', 1); } }, gufata: { n: 'Gufata', t: 'mal', d: 8, fx(b) { b.prendi('debole', 2); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['ghermisce', 6], ['gufata', 3], ['fissa', 2]]) },
  gradino: { n: 'Il gradino che manca', z: 2, hp: [54, 60], d: 'Tutti si chiedono dov\'è finito. Era qui che aspettava.', regola: 'Se ti avanza Fiato, inciampi: a fine turno perdi vita per ogni Fiato che non hai speso. La Guardia non serve.',
    turno(b) { const n = b.fiato; if (n > 0) { b.dici('Inciampi.'); b.vero(Math.round(3 * n * b.morso)); } }, segno: b => b.fiato > 0 ? `${b.fiato} Fiato di troppo` : '',
    mosse: { morde: { n: 'Morde la caviglia', t: 'att', d: 15 }, finta: { n: 'Fa finta di niente', t: 'dif', d: 5, g: 9 }, cede: { n: 'Cede', t: 'att', d: 19 } },
    scegli: (b, e) => alt(e, 'morde', 'finta', 'cede') },
  campanella: { n: 'Campanella', z: 2, piccolo: 1, hp: [20, 23], d: 'Suonava a fine lezione. Adesso suona quando le pare.', regola: 'Se la ferisci e non cade, suona e sveglia gli altri: i compagni prendono Forza 1, fino a due volte a turno. Stendila in fretta, o lasciala per ultima.',
    subito(b, e, i, r) { if (r <= 0) return; if (e.m.t !== b.turno) { e.m.t = b.turno; e.m.suoni = 0; } const v = b.foes.filter(x => x !== e && x.hp > 0); if (!v.length || e.m.suoni >= 2) return; e.m.suoni++; b.evento({ t: 'segno', i, k: 'suono', tot: 0, fx: 'campanellina' }); for (const x of v) b.potenzia(x, 'forza', 1); },
    mosse: { trilla: { n: 'Trilla', t: 'att', d: 10 }, squilla: { n: 'Squilla nell\'orecchio', t: 'mal', d: 5, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['trilla', 6], ['squilla', 3]]) },
  cucu: { n: 'Cucù', z: 2, hp: [52, 57], d: 'Per undici mesi l\'anno è una bella casetta.', regola: 'Ticchetta due turni, e al terzo esce: fa malissimo. Però nel turno in cui sta per uscire lo sportello è aperto, e prende il 60% di danni in più.',
    riceve: (b, e, d) => e.int === 'esce' ? d * 1.6 : d, segno: (b, e) => e.int === 'esce' ? 'sta per uscire' : '',
    mosse: { ticchetta: { n: 'Ticchetta', t: 'att', d: 7, x: 2 }, pendolo: { n: 'Pendolo', t: 'att', d: 15 }, esce: { n: 'Cucù!', t: 'att', d: 31 } },
    scegli: (b, e) => { if (e.m.n == null) e.m.n = b.foes.indexOf(e) % 2 ? 0 : -1; return alt(e, 'ticchetta', 'pendolo', 'esce'); } },
  corda: { n: 'Corda della campana', z: 2, alta: 1, hp: [40, 44], d: 'Basta tirarla. È quello che dice lei.', regola: 'A ogni turno in cui non la ferisci ti tira su di un gradino. A 3 ti lascia andare: perdi un quinto della vita, e la Guardia non serve.',
    subito(b, e, i, r) { if (r > 0) e.m.tocca = b.turno; },
    turno(b, e) { if (e.m.tocca === b.turno) return; const q = (e.st.quota || 0) + 1; if (q < 3) return b.segna(e, 'quota', q, { s: 'Su!', fx: 'corda' }); b.segna(e, 'quota', 0, { s: 'Molla!', fx: 'cade' }); b.vero(Math.round(b.P.hpMax * 0.2)); },
    mosse: { frusta: { n: 'Frustata', t: 'att', d: 16 }, nodo: { n: 'Fa un nodo', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } }, dondola: { n: 'Dondola', t: 'att', d: 7, x: 2 } },
    scegli: (b, e) => scegliNuovo(b, e, [['frusta', 5], ['dondola', 4], ['nodo', 2]]) },
  fagotto: { n: 'Fagotto', z: 2, piccolo: 1, hp: [23, 26], d: 'Si muove. Non è un buon segno per un fagotto.', regola: 'Tra due turni si apre, e viene fuori qualcuno. Se lo disfi prima tu, dentro ci trovi 8 monete.',
    nasce(b, e) { e.st.ore = 2; }, morte(b) { b.P.oro += 8; b.evento({ t: 'oro', n: 8 }); },
    turno(b, e, i) { const n = (e.st.ore || 1) - 1; if (n > 0) return b.segna(e, 'ore', n); b.evento({ t: 'fonde', i }); e.hp = 0; e.morto = true; b.aggiungi(['piccione', 'campanella', 'civetta'][Math.floor(b.caso() * 3)]); },
    mosse: { agita: { n: 'Si agita', t: 'evo', g: 4 } }, scegli: () => 'agita' },

  campanaro: { n: 'Il Campanaro', z: 2, elite: 1, hp: [122, 132], d: 'Ci sente poco. Però a contare è bravissimo.', regola: 'Conta le tue mosse, anche da un turno all\'altro. Ogni quattro tira la corda e la campana ti suona in testa: perdi un decimo della vita massima, e la Guardia non serve.',
    nasce(b, e) { e.st.passi = 4; }, tuaMossa(b, e) { const n = (e.st.passi || 1) - 1; if (n > 0) return b.segna(e, 'passi', n); b.segna(e, 'passi', 4); b.evento({ t: 'suona', i: -1 }); b.vero(Math.round(b.P.hpMax * 0.1)); },
    mosse: { strattone: { n: 'Strattone', t: 'att', d: 17 }, doppia: { n: 'Una mano, poi l\'altra', t: 'att', d: 9, x: 2 }, assorda: { n: 'Ti assorda', t: 'mal', d: 9, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, sputa: { n: 'Si sputa sulle mani', t: 'pot', g: 12, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => alt(e, 'strattone', 'assorda', 'doppia', 'sputa') },
  cicogna: { n: 'La Cicogna', z: 2, elite: 1, hp: [116, 126], d: 'Consegna a domicilio. Non chiede mai se aspettavi qualcosa.', regola: 'Ogni tre turni lascia un fagotto. Se non lo disfi in due turni, si apre ed esce un nemico intero.',
    mosse: { consegna: { n: 'Consegna', t: 'evo', g: 10, fx(b) { if (b.nVivi() < 3) b.aggiungi('fagotto'); } }, becco: { n: 'Beccata', t: 'att', d: 17 }, avviso: { n: 'Avviso di giacenza', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, picchiata: { n: 'Picchiata', t: 'att', d: 10, x: 2 } },
    scegli(b, e) { e.m.giro = (e.m.giro ?? -1) + 1; if (e.m.giro % 3 === 0 && b.nVivi() < 3) return 'consegna'; return e.m.ult === 'becco' ? b.caso() < 0.5 ? 'picchiata' : 'avviso' : e.m.ult === 'picchiata' ? 'avviso' : 'becco'; } },

  campanona: { n: 'La Campanona', z: 2, boss: 1, hp: [520, 520], d: 'Dodici quintali di bronzo e un carattere solo.', regola: 'Dondola. Quando è vicina picchia forte, ma prende metà danni in più. Quando è lontana ne prende metà. Prima di spendere il Fiato, guarda dov\'è.',
    riceve: (b, e, d, o) => o.f === 'stato' ? d : e.m.vicina ? d * 1.5 : d * 0.5, segno: (b, e) => e.m.vicina ? 'vicina' : 'lontana',
    mosse: { rintocco: { n: 'Ti viene addosso', t: 'att', d: 29 }, batacchio: { n: 'Batacchio', t: 'att', d: 13, x: 2 }, martello: { n: 'Suona a martello', t: 'att', d: 8, x: 4 }, rimbomba: { n: 'Rimbomba', t: 'mal', d: 12, fx(b) { b.prendi('debole', 1); } }, vibra: { n: 'Fa vibrare i denti', t: 'mal', d: 10, fx(b) { b.prendi('crepa', 2); } }, rincorsa: { n: 'Prende la rincorsa', t: 'pot', d: 7, g: 12, fx(b, e) { b.potenzia(e, 'forza', 1); } } },
    scegli(b, e) {
      const f = terzi(e); if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, f === 2 ? 'Non si ferma più' : 'Suona a martello', f === 2 ? 'Torna indietro prima di quanto pensavi.' : 'In paese stanno chiudendo le finestre.'); }
      const k = f === 1 ? alt(e, 'rimbomba', 'rintocco', 'vibra', 'batacchio') : f === 2 ? alt(e, 'rintocco', 'vibra', 'batacchio', 'rintocco', 'rincorsa') : alt(e, 'martello', 'rimbomba', 'rintocco', 'martello', 'vibra');
      e.m.vicina = k === 'rintocco' || k === 'batacchio' || k === 'martello' ? 1 : 0; return k; // è vicina nel turno in cui sta per colpirti
    } },
  orologio: { n: 'L\'Orologio', z: 2, boss: 1, hp: [520, 520], d: 'Segna l\'ora giusta due volte al giorno. Nelle altre è nervoso.', regola: 'Ogni tua mossa fa passare un\'ora, e una passa da sola a fine turno. Alle 12 suona. Se ce lo porti con una tua mossa si inceppa: prende tanti danni e salta il turno. Se ci arriva da solo, suona addosso a te.',
    nasce(b, e) { e.st.quadrante = 6; },
    tuaMossa(b, e) {
      if (e.int === 'inceppa') return; const i = b.foes.indexOf(e), n = (e.st.quadrante || 0) + 1; if (n < SUONA) return b.segna(e, 'quadrante', n, { fx: 'tic' });
      b.segna(e, 'quadrante', 1); b.evento({ t: 'suona', i }); b.colpisci(i, Math.round(e.max * 0.06), { f: 'campana', perf: true }); if (e.hp > 0) cambiaIdea(b, e, 'inceppa', 'Si inceppa!');
    },
    turno(b, e) { if (e.int === 'inceppa') return; const n = (e.st.quadrante || 0) + ((e.m.fase || 1) > 1 ? 2 : 1); if (n < SUONA) return b.segna(e, 'quadrante', n, { fx: 'tic' }); b.segna(e, 'quadrante', 1); b.evento({ t: 'suona', i: -1 }); b.subisci(17, e); },
    mosse: { lunga: { n: 'Lancetta lunga', t: 'att', d: 20 }, corta: { n: 'Lancetta corta', t: 'att', d: 8, x: 3 }, pendolata: { n: 'Pendolata', t: 'att', d: 27 }, tempo: { n: 'Ti fa perdere tempo', t: 'mal', d: 11, fx(b) { b.prendi('appiccico', 1); } }, carica: { n: 'Si dà la carica', t: 'pot', d: 6, g: 14, fx(b, e) { b.potenzia(e, 'forza', 2); } }, inceppa: { n: 'È inceppato', t: 'sot' } },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Ora legale', 'Da adesso, a fine turno, di ore ne passano due.'); }
      return f === 1 ? alt(e, 'lunga', 'tempo', 'corta', 'carica') : alt(e, 'pendolata', 'corta', 'tempo', 'lunga', 'carica');
    } },
  temporale: { n: 'Il Temporale', z: 2, boss: 1, alta: 1, tiene: 1, hp: [460, 460], d: 'È lo stesso del \'78. Aveva lasciato un ombrello.', regola: 'A fine turno, prima di picchiare, lascia cadere un fulmine su chi ha più Guardia, tra te e lui. A parità, se lo prende lui. Copriti e il fulmine è tuo; spacca la sua Guardia, e la tua diventa la più alta.',
    segno: (b, e) => b.guardia > e.guardia ? 'fulmine su di te' : 'fulmine su di lui',
    turno(b, e, i) { for (let k = 0; k < ((e.m.fase || 1) > 1 ? 2 : 1) && !b.fine && e.hp > 0; k++) if (b.guardia > e.guardia) { b.evento({ t: 'fulmine', i: -1 }); b.subisci(10, e); } else { b.evento({ t: 'fulmine', i }); b.colpisci(i, Math.round(e.max * 0.04), { f: 'campana', perf: true }); } e.guardia = 0; },
    mosse: { grandine: { n: 'Grandine', t: 'att', d: 6, x: 4, g: 10 }, acquazzone: { n: 'Acquazzone', t: 'mal', d: 13, g: 14, fx(b) { b.prendi('appiccico', 1); } }, gonfia: { n: 'Si gonfia', t: 'pot', d: 8, g: 24, fx(b, e) { b.potenzia(e, 'forza', 1); } }, tromba: { n: 'Tromba d\'aria', t: 'att', d: 25 }, tuono: { n: 'Tuono', t: 'mal', d: 12, g: 8, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } } },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Adesso piove sul serio', 'I fulmini diventano due.'); }
      return f === 1 ? alt(e, 'grandine', 'gonfia', 'tromba', 'acquazzone') : alt(e, 'tuono', 'grandine', 'gonfia', 'tromba', 'grandine');
    } },
};

export const GRUPPI_C = [
  [['piccione', 'piccione'], 3, 0], [['banderuola'], 3, 0], [['civetta'], 3, 0], [['gradino'], 3, 0], [['cucu'], 3, 0], [['corda', 'piccione'], 3, 0], [['campanella', 'banderuola'], 2, 0], [['fagotto', 'piccione'], 3, 0], [['corda', 'fagotto'], 3, 0],
  [['piccione', 'piccione', 'piccione'], 2, 1], [['gradino', 'campanella'], 3, 1], [['civetta', 'campanella'], 3, 1], [['cucu', 'piccione'], 3, 1], [['banderuola', 'corda'], 3, 1], [['civetta', 'gradino'], 3, 1], [['fagotto', 'civetta'], 3, 1], [['cucu', 'campanella'], 3, 1], [['gradino', 'corda'], 3, 1], [['banderuola', 'gradino'], 2, 1], [['corda', 'civetta'], 3, 1], [['fagotto', 'banderuola'], 3, 1], [['cucu', 'fagotto'], 2, 1],
];
export const ELITE_C = [['campanaro'], ['cicogna']];
export const BOSS_C = ['campanona', 'orologio', 'temporale'];

// ---------- per la difficoltà Feccia ----------
export const FORTI_C = { piccione: ['Tutto lo stormo', 14], banderuola: ['Giro completo', 20], civetta: ['Artigli in faccia', 19], gradino: ['Manca anche quello dopo', 21], campanella: ['Nota altissima', 12, 'debole', 1], cucu: ['Esce prima del tempo', 21], corda: ['Ti lega come un salame', 16, 'appiccico', 1], campanaro: ['Ti usa come batacchio', 26], cicogna: ['Pacco pesante', 25] };
const posto = b => b.nVivi() < 3;
export const SCELTE_C = { piccione: ['becca', 'centra', 'briciole'], banderuola: ['gira', 'indica', 'cigola'], civetta: ['ghermisce', 'fissa', 'gufata'], gradino: ['morde', 'finta', 'cede'], campanella: ['trilla', 'squilla'], corda: ['frusta', 'nodo', 'dondola'], campanaro: ['strattone', 'doppia', 'assorda', 'sputa'], cicogna: [['consegna', posto], 'becco', 'avviso', 'picchiata'] };
export const FERMI_C = ['cucu', 'fagotto', 'campanona', 'orologio', 'temporale']; // vivono della loro regola: non improvvisano
export const GUSTI_C = { mezzo: 'gradino campanaro', duro: 'campanona gradino', riccio: 'cicogna orologio', tappo: 'temporale', disco: 'civetta orologio campanella', passi: 'campanaro orologio', lucchetto: 'corda', bulloni: 'temporale cucu', piedi: 'gradino corda', testamento: 'fagotto campanella', scrolla: 'piccione temporale', anticipo: 'piccione cicogna cucu', sgambetto: 'gradino corda' };
export const INDOLI_C = { sciame: 'piccione temporale', scudo: 'gradino campanona banderuola', gela: 'temporale' };

// ---------- i pezzi per il Dottor Innesto ----------
const D = { f: 'dono' };
export const PEZZI_C = {
  piccione: { n: 'Penne di piccione', t: 'In ogni scontro, dopo la prima ferita schivi l\'attacco dopo.', h: { ferito(b, v, r) { if (r > 0 && !b.g.penne) { b.g.penne = 1; b.st.schiva = (b.st.schiva || 0) + 1; } } } },
  banderuola: { n: 'Freccia di banderuola', t: 'La seconda mossa di ogni turno fa +4 danni.', h: { danno: (b, v, n) => (b.f.azioni || 0) === 1 ? n + b.pc(4) : n } },
  civetta: { n: 'Occhio di civetta', t: 'Se cominci il turno con una mossa diversa da quella del turno prima, prendi 5 Guardia.', h: { dopoAzione(b, v, a) { if (b.f.azioni !== 1) return; if (b.g.civ && b.g.civ !== a) b.dai(5); b.g.civ = a; } } },
  gradino: { n: 'Un gradino in più', t: 'Se finisci il turno senza Fiato, fai 6 danni a tutti i nemici.', h: { fineTurno(b) { if (b.fiato <= 0) b.tutti(6, D); } } },
  campanella: { n: 'Batacchio di campanella', t: 'Ogni 5 Colpi suona: tutti i nemici prendono Debole 1.', h: { colpo(b) { b.g.batt = (b.g.batt || 0) + 1; if (b.g.batt % 5 === 0) b.statoTutti('debole', 1); } } },
  cucu: { n: 'Molla del cucù', t: 'Ogni 3 turni il primo Colpo fa danni doppi.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' && b.turno % 3 === 0 && !b.f.cucu ? n * 2 : n, colpo(b) { b.f.cucu = 1; } } },
  corda: { n: 'Nodo della corda', t: 'In ogni scontro, la prima volta che scendi sotto metà vita prendi 14 Guardia.', h: { ferito(b) { if (!b.g.nodo && b.P.hp > 0 && b.P.hp < b.P.hpMax / 2) { b.g.nodo = 1; b.dai(14); } } } },
  fagotto: { n: 'Un fagotto di riserva', t: 'Quando vinci uno scontro ci trovi dentro 6 monete.', h: { vinto(b) { b.P.oro += 6; b.evento({ t: 'oro', n: 6 }); } } },
  campanaro: { n: 'Le braccia del Campanaro', t: 'Ogni 4 mosse suona una campana: 12 danni al nemico scelto.', h: { dopoAzione(b, v, a, i) { if (b.g.azioni % 4 === 0 && b.ok(i) >= 0) b.colpisci(b.ok(i), 12, D); } } },
  cicogna: { n: 'Il cappello della Cicogna', t: 'Cominci ogni scontro con 1 Fiato in più.', h: { inizioScontro(b) { b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
  campanona: { n: 'Bronzo della Campanona', t: 'Nei turni pari i tuoi attacchi fanno il 25% di danni in più.', h: { danno: (b, v, n) => b.turno % 2 ? n : n * 1.25 } },
  orologio: { n: 'Una lancetta dell\'Orologio', t: 'Ogni 6 mosse suona: 18 danni a tutti i nemici.', h: { dopoAzione(b) { if (b.g.azioni % 6 === 0) b.tutti(18, D); } } },
  temporale: { n: 'Una nuvola in bottiglia', t: 'A fine turno, se hai più Guardia di tutti i nemici, un fulmine fa 12 danni a uno a caso.', h: { fineTurno(b) { if (b.guardia > 0 && b.foes.every(e => e.hp <= 0 || e.guardia < b.guardia)) b.fulmine(12); } } },
};

// ---------- le parole ----------
export const GLOSSARIO_C = {
  quota: ['Quota', 'Di quanti gradini ti ha tirato su. A 3 ti lascia andare. Feriscila, e in quel turno non sale.'],
  quadrante: ['Ora', 'Che ora segna. Ogni tua mossa ne fa passare una, e una passa da sola. Alle 12 suona.'],
  passi: ['Mosse che mancano', 'Ogni tua mossa ne toglie una. Quando finiscono, la campana ti suona in testa.'],
};
export const RICORDI_C = 'banderuola.gira civetta.gufata civetta.fissa gradino.cede corda.nodo corda.dondola campanaro.doppia campanaro.assorda cicogna.picchiata cicogna.avviso campanona.batacchio orologio.corta orologio.tempo temporale.grandine temporale.tuono';

// ---------- gli incontri ----------
export const incontri = ({ caso, intero, male, quale }) => ({
  nido: { n: 'Il nido sul davanzale', dove: QUI, t: 'Un nido grande come una vasca da bagno. Dentro ci sono monete, un anello, un cucchiaino e un uovo. Il proprietario è lì accanto, e ti guarda le tasche.',
    s: [
      { n: 'Fai cambio: 20 monete per l\'anello', e: 'Un cimelio, a prezzo di piccione', puo: P => P.oro >= 20, fa(P) { P.oro -= 20; return { s: 'Conta le monete una per una, col becco. Poi le ricontate insieme. L\'affare è fatto.', premio: { t: 'cimelio' } }; } },
      { n: 'Prendi le monete e scappa', e: 'Tante monete, e tanti parenti', fa(P, R) { const n = intero(R, 38, 52); P.oro += n; return caso(R) < 0.55 ? { s: `Te ne vai fischiettando con ${n} monete. Nessuno ha visto niente. Trecento occhi non hanno visto niente.` } : { s: `Prendi ${n} monete. Poi si alza in volo tutto il davanzale.`, scontro: { ids: ['piccione', 'piccione', 'piccione'], tipo: 'normale', premio: { t: 'equip' } } }; } },
      { n: 'Cova l\'uovo un momento', e: 'Recuperi un terzo della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.33)); P.hp += n; return { s: `Lui va a fare due passi. Tu stai al caldo, con la testa sotto il braccio. Quando torna sei riposato, e siete un po\' parenti. Recuperi ${n} punti vita.` }; } },
    ] },
  leva: { n: 'La corda con il cartello', dove: QUI, t: 'Una corda scende dal buio, con una bella impugnatura rossa. Il cartello dice: «NON TIRARE». Sotto, con un\'altra calligrafia: «per favore».',
    s: [
      { n: 'Tira', e: 'Può essere una campana. Può essere un\'altra cosa', fa(P, R) { const k = caso(R); if (k < 0.45) return { s: 'Don. Da qualche parte, più su, si apre uno sportello e casca giù una bottiglia. La prendi al volo. Qualcuno tossisce.', premio: { t: 'spirito', sp: quale(P, R), extra: 4 } }; if (k < 0.75) { const v = male(P, Math.ceil(P.hpMax * 0.12)); return { s: `Era la corda del secchio. Il secchio era pieno. Di sassi. Perdi ${v} punti vita, ma in fondo al secchio c'è altro.`, premio: { t: 'equip' } }; } return { s: 'La corda tira più forte di te.', scontro: { ids: ['corda', 'campanella'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R), extra: 3 } } }; } },
      { n: 'Taglia un pezzo di corda', e: 'Torna sempre utile: vita massima +7', fa(P) { P.hpMax += 7; P.hp += 7; return { s: 'Te la leghi in vita, con un nodo che ti ha insegnato nessuno. Ti senti subito più sicuro: vita massima +7.' }; } },
      { n: 'Rispetta il cartello', e: 'Fa piacere a qualcuno', fa(P) { P.oro += 22; return { s: 'Non tiri. Dal buio arriva un sospiro, poi 22 monete, poi un «grazie» detto sottovoce. Era la prima volta.' }; } },
    ] },
  cannocchiale: { n: 'Il cannocchiale a moneta', dove: QUI, t: 'È puntato verso il basso, sul paese. Si vede l\'osteria, si vede l\'oste, e si vede che anche lui sta guardando te.',
    s: [
      { n: 'Guarda le scale', e: 'Scopri la mappa del piano', fa(P) { P.mappa.visto.fill(1); return { s: 'Lo giri verso l\'interno, che non si potrebbe. Rampe, porte, chi dorme e chi finge: vedi tutto. Vedi anche te, di spalle, che guardi nel cannocchiale. La mappa è tutta scoperta.' }; } },
      { n: 'Guarda in cima', e: 'Costa 15 monete. Il prossimo boss comincerà con un quinto di vita in meno', puo: P => P.oro >= 15 && !P.cartello, fa(P) { P.oro -= 15; P.cartello = 1; return { s: 'Lo inquadri mentre si prepara. Si accorge di te, si agita, inciampa in qualcosa di pesante. Tac: tempo scaduto. Ma hai visto abbastanza.' }; } },
      { n: 'Saluta l\'oste', e: 'Si ricorderà di te', fa(P) { const v = P.fiasca.n < P.fiasca.max; if (v) P.fiasca.n++; else P.oro += 18; return { s: v ? 'L\'oste alza un bicchiere. Tu alzi la fiaschetta, e quando la riabbassi è un po\' più piena. Non chiederti come.' : 'L\'oste ti fa segno di guardare sotto il cannocchiale. Ci sono 18 monete: è il resto di ieri.' }; } },
    ] },
  orologino: { n: 'L\'orologio smontato', dove: QUI, t: 'Un orologio aperto, con le rotelle che girano a vuoto. Un biglietto: «Torno tra cinque minuti». La carta è gialla, l\'inchiostro è del 1949.',
    s: [
      { n: 'Prova a ripararlo', e: 'Due volte su tre: una modifica per la tua arma', fa(P, R) { if (caso(R) < 0.66) return { s: 'Rimetti a posto l\'ultima rotella e parte. Te ne avanzano tre. Una, sulla tua arma, sta benissimo.', premio: { t: 'modifica' } }; const v = male(P, 9); return { s: `Rimetti a posto l'ultima rotella. Parte la molla. Perdi ${v} punti vita, e adesso segna le quattro per sempre.` }; } },
      { n: 'Porta indietro la lancetta', e: 'Torni com\'eri un\'ora fa: recuperi 26 punti vita', fa(P) { const n = Math.min(P.hpMax - P.hp, 26); P.hp += n; return { s: `I lividi se ne vanno in ordine, dall'ultimo al primo. Recuperi ${n} punti vita e una frase che avevi già detto.` }; } },
      { n: 'Aspetta cinque minuti', e: 'Magari torna', fa(P, R) { if (caso(R) < 0.6) { P.oro += 34; return { s: 'Torna. Non ha un\'età. Ti ringrazia di avergli tenuto il posto, ti dà 34 monete e scrive un biglietto nuovo. «Torno tra cinque minuti».' }; } return { s: 'Passano cinque minuti. Dalle scale sale qualcuno, ma non è lui.', scontro: { ids: ['cucu'], tipo: 'normale', premio: { t: 'modifica' } } }; } },
    ] },
});

// ---------- come va a finire ----------
export const TITOLI_C = { campanona: 'Finalmente silenzio', orologio: 'Fuori orario', temporale: 'Schiarite in serata' };
export const FINI_C = { // l'oste racconta il garzone, gli altri si raccontano da soli
  oste: {
    campanona: nome => `La Campanona dà un ultimo rintocco, storto, e si siede. ${nome} scende duecento gradini a orecchie tappate, con una bottiglia impolverata trovata sotto il batacchio. La stappa davanti all'oste. È aceto. «Come?», dice ${nome}.`,
    orologio: nome => `L'Orologio si ferma alle sei e un quarto. ${nome} scende duecento gradini in un tempo che nessuno saprà mai, con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto, di un'annata che deve ancora venire.`,
    temporale: nome => `Il Temporale si sgonfia, chiede scusa e se ne va dalla finestra. ${nome} scende duecento gradini bagnato fino alle ossa, con una bottiglia impolverata sotto il braccio. La stappa davanti all'oste. È aceto. Annacquato.`,
  },
  diva: {
    campanona: 'La Primadonna prende il la dalla Campanona e lo tiene più a lungo di lei. Il bronzo si crepa, il pubblico non c\'è, l\'inchino sì. Nana scende i duecento gradini con la coda dritta e la bottiglia tra i denti. È aceto. Un\'ottava sopra.',
    orologio: 'La Primadonna arriva in ritardo, come si fa, e l\'Orologio non regge l\'attesa. Nana si è addormentata sulla lancetta dei minuti. Scendono con molta calma. La bottiglia la stappano davanti all\'oste: è aceto, ma in orario.',
    temporale: 'La Primadonna finisce la scena sotto la pioggia, senza ombrello e senza battere ciglio. Il Temporale applaude: era quello il tuono. Nana la perdona solo tre giorni dopo. La bottiglia, all\'asciutto, è aceto.',
  },
  dottore: {
    campanona: 'Il Dottor Innesto le controlla la gola, trova il batacchio e lo asporta. L\'intervento è perfettamente riuscito: la paziente non parla più. Scende duecento gradini su tre gambe, con quattro bottiglie. È tutto aceto.',
    orologio: 'Il Dottor Innesto sente il polso all\'Orologio, confronta con il proprio e decide che è sbagliato il proprio. Si tiene la lancetta corta, al posto di un mignolo. Scende con quattro bottiglie. È tutto aceto, ma adesso sa sempre che ore sono.',
    temporale: 'Il Dottor Innesto aspettava un temporale così da anni. Alza tutte le braccia che ha, prende la scossa, ringrazia. Sul tavolo, in laboratorio, qualcosa si è mosso. Scende con quattro bottiglie. È tutto aceto, leggermente elettrico.',
  },
  zolfo: {
    campanona: 'Mastro Zolfo versa sul bronzo qualcosa di verde. La Campanona diventa verde pure lei, poi più piccola, poi un portachiavi. Scende duecento gradini e annuncia il risultato: aceto, con una nota metallica. Un si bemolle.',
    orologio: 'Mastro Zolfo olia l\'Orologio con la boccetta sbagliata. Le lancette scappano una da una parte e una dall\'altra. Scende i duecento gradini, arriva prima di essere partito e annuncia il risultato: aceto. L\'aveva già scritto ieri.',
    temporale: 'Mastro Zolfo raccoglie il Temporale in un\'ampolla, la tappa e la agita. Non andava agitata. Scende duecento gradini con i capelli dritti e annuncia il risultato: aceto, alta tensione. Le sopracciglia, stavolta, non le cerca neanche.',
  },
  ctrlz: {
    campanona: 'Ctrl+Z cerca il volume e lo abbassa. Tutto qui. La Campanona continua a muovere la bocca, ma non esce niente. Lui scende duecento gradini con la bottiglia. È aceto. In compenso, che silenzio.',
    orologio: 'Ctrl+Z trova l\'errore in un minuto: l\'Orologio era impostato sul fuso di un altro. Lo riavvia, e al riavvio non si presenta nessuno. Scende con la bottiglia. È aceto, creato domani alle 03:14.',
    temporale: 'Ctrl+Z prova a salvare il Temporale sulla nuvola. La nuvola è lui: si riempie subito, e si blocca. Lui scende con la bottiglia, all\'asciutto. È aceto. C\'è anche una copia di riserva: aceto pure quella.',
  },
  tempera: {
    campanona: 'Madama Tempera dipinge alla Campanona una bocca chiusa. Lei prova a suonare, e le viene solo un colore. Scende duecento gradini con la bottiglia. È aceto, ma il verderame che c\'era sotto era esattamente la tinta che cercava.',
    orologio: 'Madama Tempera dipinge un\'altra lancetta sull\'Orologio, e poi un\'altra, finché non sa più a quale dare retta. Una natura morta, commenta. Scende con la bottiglia. È aceto. L\'ora, nel quadro, è sempre quella giusta.',
    temporale: 'Madama Tempera gli passa sopra una mano di celeste. Poi un\'altra, che il grigio traspare. Quando ha finito, il Temporale è una bella giornata. Scende duecento gradini al sole, con la bottiglia. È aceto. Il cielo, però, è firmato.',
  },
};
export const DOPO_C = {
  campanona: ['Stamattina non mi ha svegliato la campana. Mi ha svegliato il silenzio. È peggio.', 'Da quando non suona più, nessuno sa quando è ora di pranzo. Io dico sempre che è adesso.'],
  orologio: ['Hai fermato l\'orologio del paese. Quindi tecnicamente non sei in ritardo col conto.', 'Che ore sono? Ecco. Bravo. Vedi che serviva a qualcosa?'],
  temporale: ['Ha smesso di piovere. Erano mesi. I clienti escono, e non so come fermarli.', 'Ti ho visto da qua sotto. Bei lampi. Asciugati, prima di sederti.'],
};

// ---------- la musica ----------
const base = { bpm: 96, campane: 1, acc: 'Am Am F G Am C Dm Em'.split(' '), basso: '1.......5.......', goccia: ['8...5...3...5...', '....8.......5...', '3...5...8.......', '..5...3...8...5.'], perc: ['k.h.t.h.k.h.t.hh', 'k.h.t.h.k.htt.ss'],
  tema: 'A4 . . . E5 . D5 . C5 . B4 . A4 . . .|C5 . B4 . A4 . G4 . A4 . . . E4 . . .|F4 . A4 . C5 . F5 . E5 . C5 . A4 . F4 .|G4 . B4 . D5 . G5 . F#5 . D5 . B4 . G4 .|A5 . . . G5 . E5 . C5 . E5 . A4 . . .|G5 . E5 . C5 . G4 . C5 . E5 . G5 . C5 .|F5 . D5 . A4 . D5 . F5 . A5 . G5 . F5 .|E5 . B4 . G4 . B4 . E5 . . . D5 . B4 .' };
export const BRANI_C = { campanile: { id: 'campanile', ...base }, boss7: { id: 'boss7', ...base, bpm: 132, boss: 1, basso: '1.1.5.1.8.1.5.3.', perc: ['k.hks.hkk.hks.hk', 'k.hks.hkk.kts.ss'],
  tema: 'A4 . A4 C5 E5 . D5 C5 B4 . C5 . A4 . E4 .|A4 . A4 C5 E5 . A5 . G5 . E5 . C5 . B4 .|F5 . E5 F5 A5 . F5 . C5 . A4 . F4 . A4 .|G4 . B4 . D5 . G5 . F5 . D5 . B4 . D5 .|E5 . . A5 . . G5 . E5 . C5 . A4 . C5 .|G5 . . E5 . . C5 . G4 . C5 . E5 . G5 .|A5 . F5 . D5 . F5 . A5 . F5 . D5 . A4 .|B4 . E5 . G5 . B5 . A5 G5 F#5 E5 D5 . B4 .' } };
export const MURI_C = { muri: ['pietrona', 'pietrona', 'pietrona', 'finestrone', 'ingranaggi', 'nidi'], crepa: 'crepac', pav: 'assi', sof: 'travi', neb: [12, 14, 30], cald: [1.08, 1.0, 0.92], polv: [205, 215, 255], cose: { barile0: ['campanuccia', 0.42], barile1: ['cesto', 0.46], decoro0: ['piume', 0.2], decoro1: ['ingranaggio', 0.38], decoro2: ['piccioncino', 0.3] } };
