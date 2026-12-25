// Gli Spiriti in bottiglia: i potenziamenti. Ogni spirito ha 4 doni legati a una mossa
// (Colpo, Tecnica, Mancina, Incanto), 3 doni sempre attivi e 1 leggendario.
const D = { f: 'dono' };
const el = v => /^(8|11$)/.test(v), il = v => (el(v) ? "l'" : 'il ') + v, al = v => (el(v) ? "all'" : 'al ') + v, del = v => (el(v) ? "dell'" : 'del ') + v; // l'85%, il 65%

export const SPIRITI = {
  brace: { n: 'Comare Brace', ramo: 'fuoco', cosa: ['brucia', 'Brucia: danni a fine turno. Ogni volta si dimezza.'], col: '#ec8a26', col2: '#7a2a14', stato: 'Brucia', dice: ['Senti che calduccio?', 'Io le bollette non le pago. Le brucio.', 'Soffia piano, che si offende.'] },
  muffa: { n: 'Nonna Muffa', ramo: 'veleno', cosa: ['muffa', 'Muffa: danni a fine turno. Non cala mai.'], col: '#a7bf55', col2: '#23402c', stato: 'Muffa', dice: ['Mangia, che sei sciupato.', 'La pazienza, nipote, cresce da sola.', 'Non si butta via niente.'] },
  brina: { n: 'Zì Brina', ramo: 'gelo', cosa: ['gelo', 'Gelo: a 5 punti il nemico si Congela e salta il turno.'], col: '#9cc7f0', col2: '#27306b', stato: 'Gelo', dice: ['Chiudi la porta, che esce il freddo.', 'Fermi tutti. Ma proprio tutti.', 'Copriti, che poi dici.'] },
  bottaio: { n: 'Il Bottaio', ramo: 'guardia', cosa: ['guardia', 'Guardia: ferma i danni al posto della vita.'], col: '#c98a4b', col2: '#472631', stato: 'Guardia', dice: ['Una botte fatta bene non teme niente.', 'Legno buono, cerchi stretti, testa dura.', 'Se regge il vino, regge te.'] },
  sete: { n: 'La Sete', ramo: 'sangue', cosa: ['sangue', 'Sangue: spendi vita, rubi vita, meni più forte.'], col: '#c23a46', col2: '#571530', stato: 'Vita', dice: ['Ancora un goccio.', 'Quello che ti togli, torna.', 'Io non ho mai bevuto abbastanza.'] },
  lampo: { n: 'Zì Lampo', ramo: 'fulmini', cosa: ['lampo', 'Fulmini: danni in più che cadono da soli.'], col: '#fbc64a', col2: '#3a1f5c', stato: 'Fulmini', dice: ['Tocca il palo. Fidati.', 'Prima il botto o prima la luce?', 'Ho i capelli dritti da ottant\'anni.'] },
  eco: { n: "L'Eco", ramo: 'ripetizione', cosa: ['eco', 'Eco: le tue mosse si ripetono da sole.'], col: '#cf86c9', col2: '#3a1f5c', stato: 'Eco', dice: ['Chi va là... va là... va là...', 'Dillo due volte. Due volte.', 'Ti ho già sentito domani.'] },
  topo: { n: 'Mastro Topo', ramo: 'fortuna', cosa: ['fortuna', 'Fortuna: danni doppi, monete e topi che mordono.'], col: '#b8aaa4', col2: '#453d4c', stato: 'Fortuna', dice: ['Io non rubo. Trovo prima degli altri.', 'Il formaggio nella trappola? Mio.', 'La fortuna ha i baffi.'] },
};
export const SLOT = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina', incanto: 'Incanto' };

export const DONI = {
  // ---- Brace ----
  brace_colpo: { sp: 'brace', slot: 'colpo', uno: 1, n: 'Lama rovente', v: [2, 3, 4], l: 1, t: v => `Dà Brucia ${v} al nemico.`, p: 1, h: { colpo(b, v, i) { b.stato(b.ok(i), 'brucia', b.proc(v)); } } },
  brace_tecnica: { sp: 'brace', slot: 'tecnica', n: 'Vampata', v: [4, 6, 8], l: 2, t: v => `Dà Brucia ${v} a tutti i nemici.`, h: { tecnica(b, v) { b.statoTutti('brucia', v); } } },
  brace_mano: { sp: 'brace', slot: 'mano', n: 'Mani calde', v: [4, 6, 8], l: 2, t: v => `Fino al prossimo turno, chi ti attacca prende Brucia ${v}.`, h: { mano(b) { b.f.calde = 1; }, ferito(b, v, r, g, i) { if (b.f.calde && i >= 0) b.stato(i, 'brucia', v); } } },
  brace_incanto: { sp: 'brace', slot: 'incanto', n: 'Miccia corta', v: [8, 11, 14], l: 3, t: v => `Fa ${v} danni a tutti i nemici. In più la loro Brucia scatta subito.`, h: { incanto(b, v) { b.tutti(v, D); for (const i of b.vivi()) if (b.foes[i].st.brucia > 0) b.brucia(i); } } },
  brace_1: { sp: 'brace', n: 'Brace sotto la cenere', v: [65, 75, 85], l: 5, t: v => `La Brucia dura di più: a ogni turno ne resta ${il(v)}%, non la metà.`, serve: 'brucia', h: { restaBrucia: (b, v, n) => Math.max(n, v / 100) } },
  brace_2: { sp: 'brace', n: 'Fumo negli occhi', v: [2, 3, 4], l: 1, t: v => `I nemici che Bruciano ti fanno ${v} danni in meno a colpo.`, serve: 'brucia', h: { dannoNemico: (b, v, n, e) => e.st.brucia > 0 ? n - v : n } },
  brace_3: { sp: 'brace', n: 'Legna secca', v: [3, 5, 7], l: 2, t: v => `A ogni turno un nemico a caso prende Brucia ${v}.`, h: { inizioTurno(b, v) { const i = b.aCaso(); if (i >= 0) b.stato(i, 'brucia', v); } } },
  brace_leg: { sp: 'brace', leg: 1, n: 'Incendio in cantina', t: () => 'Se un nemico muore mentre Brucia, tutti gli altri prendono il doppio della sua Brucia.', h: { ucciso(b, v, i, e) { const n = Math.max(e.st.brucia || 0, 0); if (n > 0) b.statoTutti('brucia', Math.max(4, n * 2)); } } },
  // ---- Muffa ----
  muffa_colpo: { sp: 'muffa', slot: 'colpo', uno: 1, n: 'Lama ammuffita', v: [1, 2, 3], l: 1, t: v => `Dà Muffa ${v} al nemico.`, p: 1, h: { colpo(b, v, i) { b.stato(b.ok(i), 'muffa', b.proc(v)); } } },
  muffa_tecnica: { sp: 'muffa', slot: 'tecnica', n: 'Spore', v: [2, 3, 4], l: 1, t: v => `Dà Muffa ${v} a tutti i nemici.`, h: { tecnica(b, v) { b.statoTutti('muffa', v); } } },
  muffa_mano: { sp: 'muffa', slot: 'mano', n: 'Crosta', v: [6, 9, 12], l: 3, t: v => `Ti dà 1 Guardia in più per ogni punto di Muffa sui nemici, fino a ${v}.`, serve: 'muffa', h: { mano(b, v) { let s = 0; for (const e of b.foes) if (e.hp > 0) s += e.st.muffa || 0; b.dai(Math.min(v, s)); } } },
  muffa_incanto: { sp: 'muffa', slot: 'incanto', uno: 1, n: 'Fioritura', v: [3, 4, 6], l: 2, t: v => `Dà Muffa ${v} al nemico scelto. Poi la Muffa di tutti scatta subito.`, h: { incanto(b, v, i) { b.stato(b.ok(i), 'muffa', v); for (const j of b.vivi()) if (b.foes[j].st.muffa > 0) b.colpisci(j, b.foes[j].st.muffa, { f: 'stato', k: 'muffa', perf: true }); } } },
  muffa_1: { sp: 'muffa', n: 'Umidità', v: [2, 3, 4], l: 1, t: v => `I nemici cominciano ogni scontro con Muffa ${v}.`, h: { inizioScontro(b, v) { b.statoTutti('muffa', v); } } },
  muffa_2: { sp: 'muffa', n: 'Digestione', v: [2, 3, 4], l: 1, t: v => `Quando muore un nemico con la Muffa ti curi di ${v}.`, serve: 'muffa', h: { ucciso(b, v, i, e) { if (e.st.muffa > 0) b.cura(v); } } },
  muffa_3: { sp: 'muffa', n: 'Radici nel muro', v: [3, 5, 7], l: 2, t: v => `Fai +1 danno ogni 2 punti di Muffa sul nemico, fino a +${v}.`, serve: 'muffa', h: { danno: (b, v, n, i) => n + Math.min(b.pc(v), Math.floor((b.foes[i]?.st.muffa || 0) / 2)) } },
  muffa_leg: { sp: 'muffa', leg: 1, n: 'Pandemia', t: () => 'La Muffa scatta due volte: a fine turno e all\'inizio del tuo.', h: { inizioTurno(b) { for (const i of b.vivi()) if (b.foes[i].st.muffa > 0) b.colpisci(i, b.foes[i].st.muffa, { f: 'stato', k: 'muffa', perf: true }); } } },
  // ---- Brina ----
  brina_colpo: { sp: 'brina', slot: 'colpo', uno: 1, n: 'Lama gelata', v: [1, 2, 3], l: 1, t: v => `Dà Gelo ${v} al nemico.`, p: 1, h: { colpo(b, v, i) { b.stato(b.ok(i), 'gelo', b.proc(v)); } } },
  brina_tecnica: { sp: 'brina', slot: 'tecnica', n: 'Tormenta', v: [2, 3, 4], l: 1, t: v => `Dà Gelo ${v} a tutti i nemici.`, h: { tecnica(b, v) { b.statoTutti('gelo', v); } } },
  brina_mano: { sp: 'brina', slot: 'mano', uno: 1, n: 'Ghiaccio sottile', v: [2, 3, 4], l: 1, t: v => `Dà anche Gelo ${v} al nemico scelto.`, h: { mano(b, v, i) { b.stato(b.ok(i), 'gelo', v); } } },
  brina_incanto: { sp: 'brina', slot: 'incanto', uno: 1, n: 'Sottozero', v: [4, 6, 8], l: 2, t: v => `Dà anche Gelo ${v} al nemico scelto.`, h: { incanto(b, v, i) { b.stato(b.ok(i), 'gelo', v); } } },
  brina_1: { sp: 'brina', n: 'Frantumare', v: [50, 75, 100], l: 25, t: v => `Fai +${v}% danni ai nemici Congelati.`, serve: 'gelo', h: { suCongelato: (b, v, n) => n * (1 + v / 100) } },
  brina_2: { sp: 'brina', n: 'Dita fredde', v: [1, 2, 3], l: 1, t: v => `I nemici si Congelano con ${v} Gelo in meno.`, serve: 'gelo', h: { sogliaGelo: (b, v, n) => n - v } },
  brina_3: { sp: 'brina', n: 'Inverno', v: [2, 3, 4], l: 1, t: v => `I nemici cominciano ogni scontro con Gelo ${v}.`, h: { inizioScontro(b, v) { b.statoTutti('gelo', v); } } },
  brina_leg: { sp: 'brina', leg: 1, n: 'Morte bianca', t: () => 'Quando un nemico si Congela, gli altri prendono 12 danni e Gelo 2.', h: { congela(b, v, i) { for (const j of b.vivi()) if (j !== i) { b.colpisci(j, 12, D); b.stato(j, 'gelo', 2); } } } },
  // ---- Bottaio ----
  bott_colpo: { sp: 'bottaio', slot: 'colpo', n: 'Colpo di doga', v: [2, 3, 4], l: 1, t: v => `Ti dà anche ${v} Guardia.`, p: 1, h: { colpo(b, v) { b.dai(b.proc(v)); } } },
  bott_tecnica: { sp: 'bottaio', slot: 'tecnica', n: 'Cerchiatura', v: [5, 7, 9], l: 2, t: v => `Ti dà anche ${v} Guardia.`, h: { tecnica(b, v) { b.dai(v); } } },
  bott_mano: { sp: 'bottaio', slot: 'mano', n: 'Doghe spesse', v: [4, 6, 8], l: 2, t: v => `Ti dà ${v} Guardia in più.`, h: { mano(b, v) { b.dai(v); } } },
  bott_incanto: { sp: 'bottaio', slot: 'incanto', n: 'Barricata', v: [8, 11, 14], l: 3, t: v => `Ti dà ${v} Guardia, che resta anche al prossimo turno.`, h: { incanto(b, v) { b.dai(v); b.st.tieni = 1; } } },
  bott_1: { sp: 'bottaio', n: 'Chiodi in fuori', v: [3, 4, 6], l: 1, t: v => `Chi ti attacca prende ${v} danni.`, h: { spine: (b, v, n) => n + v } },
  bott_2: { sp: 'bottaio', n: 'Botte piena', v: [35, 50, 65], l: 10, t: v => `A ogni turno ti resta ${il(v)}% della Guardia.`, h: { tieni: (b, v, n) => n + v / 100 } },
  bott_3: { sp: 'bottaio', n: 'Contraccolpo', v: [5, 7, 10], l: 2, t: v => `Se la Guardia para tutto il colpo, chi ti ha attaccato prende ${v} danni.`, h: { ferito(b, v, r, g, i) { if (r === 0 && g > 0 && i >= 0) b.colpisci(i, v, D); } } },
  bott_leg: { sp: 'bottaio', leg: 1, n: 'Fortezza', t: () => 'A fine turno tutti i nemici prendono danni pari a metà della tua Guardia.', h: { fineTurno(b) { const n = Math.floor(b.guardia / 2); if (n > 0) b.tutti(n, D); } } },
  // ---- Sete ----
  sete_colpo: { sp: 'sete', slot: 'colpo', n: 'Morso', v: [3, 5, 7], l: 2, t: v => `Fa +${v} danni, ma ogni volta perdi 1 punto vita.`, pc: 1, h: { danno: (b, v, n, i, o) => o.f === 'colpo' ? n + b.pc(v) : n, colpo(b) { b.paga(1); } } },
  sete_tecnica: { sp: 'sete', slot: 'tecnica', n: 'Lungo sorso', v: [25, 35, 45], l: 10, t: v => `Ti cura ${del(v)}% dei danni che fa, massimo 12 a turno.`, h: { colpito(b, v, i, d, o) { if (o.f === 'tecnica' && d > 0) { const r = 12 - (b.f.sorso || 0), n = Math.min(r, Math.ceil(d * v / 100)); if (n > 0) { b.f.sorso = (b.f.sorso || 0) + n; b.cura(n); } } } } },
  sete_mano: { sp: 'sete', slot: 'mano', n: 'Patto', v: [4, 3, 2], l: -1, t: v => `Ti costa ${Math.max(1, v)} punti vita e ti ridà 1 Fiato, una volta a turno.`, h: { mano(b, v) { if (!b.f.patto) { b.f.patto = 1; b.paga(Math.max(1, v)); b.respira(1); } } } },
  sete_incanto: { sp: 'sete', slot: 'incanto', uno: 1, n: 'Salasso freddo', v: [9, 13, 17], l: 4, t: v => `Fa anche ${v} danni al nemico scelto e ti cura della metà.`, h: { incanto(b, v, i) { const r = b.colpisci(b.ok(i), v, D); if (r > 0) b.cura(Math.ceil(r / 2)); } } },
  sete_1: { sp: 'sete', n: 'A pancia vuota', v: [3, 5, 7], l: 2, t: v => `Sotto metà vita fai +${v} danni.`, h: { danno: (b, v, n) => b.P.hp * 2 < b.P.hpMax ? n + b.pc(v) : n } },
  sete_2: { sp: 'sete', n: 'Ferite aperte', v: [5, 7, 10], l: 2, t: v => `Ogni volta che perdi vita, un nemico a caso prende ${v} danni.`, h: { perdiVita(b, v) { b.colpisci(b.aCaso(), v, D); }, ferito(b, v, r) { if (r > 0) b.colpisci(b.aCaso(), v, D); } } },
  sete_3: { sp: 'sete', n: 'Ultimo bicchiere', v: [2, 3, 4], l: 1, t: v => `Ogni nemico ucciso ti cura di ${v}.`, h: { ucciso(b, v) { b.cura(v); } } },
  sete_leg: { sp: 'sete', leg: 1, n: 'Il bicchiere della staffa', t: () => 'Una volta a scontro, invece di morire resti con 1 punto vita e fai +5 danni fino alla fine.', h: { morte(b) { if (!b.g.staffa) { b.g.staffa = 1; b.P.hp = 1; b.st.forzaFissa = (b.st.forzaFissa || 0) + 5; b.st.forza = (b.st.forza || 0) + 5; b.dici('Il bicchiere della staffa!'); } } } },
  // ---- Lampo ----
  lampo_colpo: { sp: 'lampo', slot: 'colpo', n: 'Scintilla', v: [3, 4, 6], l: 1, t: v => `Lancia un fulmine da ${v} danni su un nemico a caso.`, p: 1, h: { colpo(b, v) { b.fulmine(b.proc(v)); } } },
  lampo_tecnica: { sp: 'lampo', slot: 'tecnica', n: 'Fulmine a ciel chiuso', v: [4, 5, 7], l: 1, t: v => `Lancia 3 fulmini da ${v} danni su nemici a caso.`, h: { tecnica(b, v) { for (let k = 0; k < 3 && !b.fine; k++) b.fulmine(v); } } },
  lampo_mano: { sp: 'lampo', slot: 'mano', n: 'Corrente', v: [5, 8, 11], l: 3, t: v => `Il Colpo dopo fa +${v} danni.`, h: { mano(b) { b.g.corrente = 1; }, danno: (b, v, n, i, o) => b.g.corrente && o.f === 'colpo' ? n + b.pc(v) : n, colpo(b) { b.g.corrente = 0; } } },
  lampo_incanto: { sp: 'lampo', slot: 'incanto', n: 'Temporale', v: [5, 7, 9], l: 2, t: v => `Per 3 turni un fulmine da ${v} danni cade su ogni nemico.`, h: { incanto(b) { b.g.tempo = 3; }, inizioTurno(b, v) { if (b.g.tempo > 0) { b.g.tempo--; for (const i of b.vivi()) b.fulmine(v, i); } } } },
  lampo_1: { sp: 'lampo', n: 'Carica statica', v: [6, 8, 11], l: 2, t: v => `Ogni 4 mosse un fulmine da ${v} danni cade su tutti i nemici.`, h: { dopoAzione(b, v) { if (b.g.azioni % 4 === 0) for (const i of b.vivi()) b.fulmine(v, i); } } },
  lampo_2: { sp: 'lampo', n: 'Conduttore', v: [2, 3, 4], l: 1, t: v => `I tuoi fulmini fanno +${v} danni.`, serve: 'fulmine', h: { fulmine: (b, v, n) => n + v } },
  lampo_3: { sp: 'lampo', n: "Pelle d'oca", v: [7, 10, 13], l: 3, t: v => `Chi ti toglie vita prende un fulmine da ${v} danni.`, h: { ferito(b, v, r, g, i) { if (r > 0 && i >= 0) b.fulmine(v, i); } } },
  lampo_leg: { sp: 'lampo', leg: 1, n: 'Sovraccarico', t: () => 'Ogni fulmine ha il 40% di farne partire un altro da 6 danni, su un nemico a caso.', serve: 'fulmine', h: { dopoFulmine(b) { if (!b.fine && (b.f.cat || 0) < 12 && b.caso() < 0.4) { b.f.cat = (b.f.cat || 0) + 1; b.fulmine(6); } } } },
  // ---- Eco ----
  eco_colpo: { sp: 'eco', slot: 'colpo', n: 'Rimbombo', v: [60, 80, 100], l: 15, t: v => `Ogni terzo Colpo si ripete gratis, ${al(v)}% della forza.`, h: { dopoAzione(b, v, a, i) { if (a === 'colpo' && b.g.colpi % 3 === 0) b.ripeti('colpo', i, v / 100); } } },
  eco_tecnica: { sp: 'eco', slot: 'tecnica', n: 'Ritorno', v: [50, 70, 90], l: 15, t: v => `Si ripete gratis all'inizio del turno dopo, ${al(v)}% della forza.`, h: { tecnica(b, v) { if (!b.inEco) b.g.eco.push({ a: 'tecnica', p: v / 100 }); } } },
  eco_mano: { sp: 'eco', slot: 'mano', n: 'Doppia parata', v: [50, 70, 90], l: 15, t: v => `Si ripete gratis all'inizio del turno dopo, ${al(v)}% della forza.`, h: { mano(b, v) { if (!b.inEco) b.g.eco.push({ a: 'mano', p: v / 100 }); } } },
  eco_incanto: { sp: 'eco', slot: 'incanto', n: 'Riverbero', v: [1, 2, 3], l: 1, t: v => `Si ricarica ${v} ${v === 1 ? 'turno' : 'turni'} prima.`, h: { ricarica: (b, v, n) => n - v } },
  eco_1: { sp: 'eco', n: 'Prima voce', v: [5, 7, 10], l: 2, t: v => `Il primo Colpo di ogni turno fa +${v} danni.`, h: { danno: (b, v, n, i, o) => o.f === 'colpo' && !b.inEco && (b.f.colpi || 0) - (b.f.att === 'colpo' ? 1 : 0) === 0 ? n + b.pc(v) : n } },
  eco_2: { sp: 'eco', n: 'Silenzio', v: [2, 3, 4], l: 1, t: v => `Ogni Fiato che non usi diventa +${v} danni nel turno dopo.`, h: { fineTurno(b, v) { b.g.sil = b.fiato * v; }, inizioTurno(b) { if (b.g.sil) { b.st.forza = (b.st.forza || 0) + b.g.sil; b.evento({ t: 'tuoStato', k: 'forza', n: b.g.sil, tot: b.st.forza }); b.g.sil = 0; } } } },
  eco_3: { sp: 'eco', n: 'Botta e risposta', v: [2, 3, 4], l: 1, t: v => `Ogni volta che cambi mossa prendi ${v} Guardia.`, h: { dopoAzione(b, v, a) { if (b.f.ultima && b.f.ultima !== a) b.dai(v); } } },
  eco_leg: { sp: 'eco', leg: 1, n: 'Coro', t: () => 'Nel primo turno di ogni scontro hai il doppio del Fiato.', h: { fiato: (b, v, n) => b.turno === 1 ? n * 2 : n } },
  // ---- Topo ----
  topo_colpo: { sp: 'topo', slot: 'colpo', n: 'Colpo basso', v: [14, 20, 28], l: 6, t: v => `Ha ${il(v)}% di fare danni doppi.`, h: { critico: (b, v, n, i, o) => o.f === 'colpo' ? n + v / 100 : n } },
  topo_tecnica: { sp: 'topo', slot: 'tecnica', n: 'Taglieggio', v: [6, 9, 12], l: 3, t: v => `Ha il 25% di fare danni doppi. Chi muore così lascia ${v} monete.`, h: { critico: (b, v, n, i, o) => o.f === 'tecnica' ? n + 0.25 : n, ucciso(b, v, i, e, o) { if (o.f === 'tecnica') { b.P.oro += v; b.evento({ t: 'oro', n: v }); } } } },
  topo_mano: { sp: 'topo', slot: 'mano', uno: 1, n: 'Dita leste', v: [2, 3, 4], l: 1, t: v => `Ruba al nemico scelto ${v} monete e fino a ${v * 3} Guardia.`, h: { mano(b, v, i) { i = b.ok(i); if (i < 0) return; const g = Math.min(b.foes[i].guardia, v * 3); b.foes[i].guardia -= g; b.P.oro += v; b.evento({ t: 'oro', n: v }); if (g) b.dai(g); } } },
  topo_incanto: { sp: 'topo', slot: 'incanto', n: 'Branco', v: [1, 2, 3], l: 1, t: v => `Chiama ${v === 1 ? 'un topo' : v + ' topi'}: a fine turno ogni topo morde un nemico a caso.`, h: { incanto(b, v) { b.topi(v); } } },
  topo_1: { sp: 'topo', n: 'Fiuto', v: [30, 45, 60], l: 15, t: v => `Trovi ${il(v)}% di monete in più.`, h: { oro: (P, v, n) => n * (1 + v / 100) } },
  topo_2: { sp: 'topo', n: 'Pollice nero', v: [50, 75, 100], l: 25, t: v => `I danni doppi escono più spesso e diventano x${String(2 + v / 100).replace('.', ',')}.`, h: { critDanno: (b, v, n) => n + v / 100, critico: (b, v, n) => n + 0.06 } },
  topo_3: { sp: 'topo', n: 'Zampe svelte', v: [1, 2, 3], l: 1, t: v => `In ogni scontro schivi ${v === 1 ? 'il primo attacco' : `i primi ${v} attacchi`}.`, h: { inizioScontro(b, v) { b.st.schiva = (b.st.schiva || 0) + v; } } },
  topo_leg: { sp: 'topo', leg: 1, n: 'Re dei topi', t: () => 'A ogni turno arriva un topo: a fine turno morde un nemico a caso.', h: { inizioTurno(b) { b.topi(1); } } },
  // ---- Doni a due mani ----
  duo_compost: { duo: ['brace', 'muffa'], n: 'Compostiera', t: () => 'Ogni volta che un nemico Brucia prende anche Muffa 2.', h: { bruciato(b, v, i) { b.stato(i, 'muffa', 2); } } },
  duo_corto: { duo: ['brace', 'lampo'], n: 'Corto circuito', t: () => 'Ogni fulmine dà anche Brucia 2.', serve: 'fulmine', h: { dopoFulmine(b, v, i) { b.stato(i, 'brucia', 2); } } },
  duo_super: { duo: ['brina', 'lampo'], n: 'Superconduttore', t: () => 'I fulmini fanno il doppio dei danni a chi ha Gelo o è Congelato.', serve: 'fulmine', h: { fulmine: (b, v, n, i) => b.foes[i].st.gelo > 0 || b.foes[i].st.congelato ? n * 2 : n } },
  duo_sangue: { duo: ['bottaio', 'sete'], n: 'Botte di sangue', t: () => 'Ogni volta che ti curi prendi altrettanta Guardia.', h: { cura(b, v, n) { b.dai(n); return n; } } },
  duo_stufa: { duo: ['brace', 'bottaio'], n: 'Stufa di ghisa', t: () => 'Chi colpisce la tua Guardia prende Brucia 4.', h: { ferito(b, v, r, g, i) { if (g > 0 && i >= 0) b.stato(i, 'brucia', 4); } } },
  duo_tuono: { duo: ['eco', 'lampo'], n: 'Tuono', t: () => 'Ogni mossa che si ripete lancia 2 fulmini da 6 danni su nemici a caso.', serve: 'eco', h: { dopoEco(b) { b.fulmine(6); if (!b.fine) b.fulmine(6); } } },
  duo_contagio: { duo: ['muffa', 'topo'], n: 'Contagio', t: () => 'Ogni morso dei topi dà Muffa 1. Cominci ogni scontro con un topo.', h: { morsoTopo(b, v, i) { b.stato(i, 'muffa', 1); }, inizioScontro(b) { b.topi(1); } } },
  duo_igloo: { duo: ['brina', 'bottaio'], n: 'Ghiacciaia', t: () => 'Quando un nemico si Congela prendi 12 Guardia.', serve: 'gelo', h: { congela(b) { b.dai(12); } } },
  duo_strozzo: { duo: ['sete', 'topo'], n: 'Strozzino', t: () => 'Ogni volta che fai danni doppi ti curi di 3.', h: { dopoCrit(b) { b.cura(3); }, critico: (b, v, n) => n + 0.05 } },
  duo_colonia: { duo: ['eco', 'muffa'], n: 'Colonia', t: () => 'A ogni turno metà della Muffa più alta passa anche agli altri nemici.', serve: 'muffa', h: { inizioTurno(b) { let m = 0, k = -1; for (const i of b.vivi()) if ((b.foes[i].st.muffa || 0) > m) { m = b.foes[i].st.muffa; k = i; } if (m > 1) for (const i of b.vivi()) if (i !== k) b.stato(i, 'muffa', Math.floor(m / 2)); } } },
  duo_febbre: { duo: ['brace', 'sete'], n: 'Febbre alta', t: () => 'Sotto metà vita dai 3 Brucia in più.', serve: 'brucia', h: { dai_brucia: (b, v, n) => b.P.hp * 2 < b.P.hpMax ? n + 3 : n } },
  duo_pozzo: { duo: ['brina', 'eco'], n: 'Voce dal pozzo', t: () => 'Ogni mossa che si ripete dà Gelo 2 a tutti i nemici.', serve: 'eco', h: { dopoEco(b) { b.statoTutti('gelo', 2); } } },
};
for (const k in DONI) DONI[k].id = k;
export const RARITA = ['Comune', 'Raro', 'Epico', 'Leggendario'];
