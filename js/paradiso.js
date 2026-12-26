// Il Paradiso (posto 7, piani 10-12 della strada che sale): la bilancia, i nemici, Il Buttafuori, incontri, pezzi, finali e brani. Come campanile.js: non importa niente, gli altri file vengono a prendere qui la loro parte (vedi monta.py).
import { chiusa, riprova } from './custode.js';
// La regola del posto è la bilancia: le botte pendono da una parte, il riparo dall'altra. In pari la luce scotta loro, se trabocca scotta te.
export const QUI = 7, MURI_QUI = 13; // il numero del posto in LUOGHI, GRUPPI, ELITE, BOSS, e quello dei muri in AMB

// ---------- la bilancia ----------
export const PESI = { colpo: 1, tecnica: 1, mano: -2, incanto: 0 }, TRABOCCA = 3;
export const luceLoro = b => Math.round(4.5 * b.scala), luceTua = b => Math.round(6 * b.morso);
export function pende(b, a) { // ogni mossa mette un peso su un piatto
  const p = Math.max(-6, Math.min(6, b.bilancia.p + (PESI[a] || 0))); if (p === b.bilancia.p) return; b.bilancia = { p }; b.evento({ t: 'bilancia', p });
}
export function pesa(b) { // a fine turno: in pari scotta loro, da 3 in su scotta te e si azzera. In mezzo resta com'è
  const p = b.bilancia.p; if (!(b.f.azioni > 0)) return; if (p && Math.abs(p) < TRABOCCA) return;
  b.evento({ t: 'pesata', p }); if (!p) { b.f.pari = 1; for (const i of b.vivi()) b.colpisci(i, luceLoro(b), { f: 'luce', perf: true, sicuro: true }); return; }
  b.bilancia = { p: 0 }; b.subisci(luceTua(b), null); b.evento({ t: 'bilancia', p: 0 });
}

// ---------- il posto ----------
export const LUOGO = {
  id: 'paradiso', n: 'Il Paradiso', giu: 'in Paradiso', su: 'in Paradiso', d: 'Tutto bianco, tutto pulito, tutto su prenotazione.', amb: MURI_QUI, musica: 'paradiso', boss: 'boss9', chi: ['puttino'], bilancia: 1,
  breve: ['bilancia', 'Le botte pesano da una parte, il riparo dall\'altra. Finisci il turno in pari, e la luce scotta loro.'],
  regola: ['La bilancia', 'Quassù si pesa tutto. Ogni Colpo e ogni Tecnica mettono 1 sul piatto delle botte, ogni Mancina mette 2 sul piatto del riparo. L\'Incanto non pesa.', 'Se finisci il turno in pari, la luce scotta tutti i nemici. Se un piatto è sotto di 3 o più, scotta te, e si ricomincia da zero.', 'In mezzo non succede niente, ma il peso resta: lo puoi pareggiare al turno dopo.'],
};

// ---------- i nemici ----------
const alt = (e, ...m) => m[(e.m.n = (e.m.n ?? -1) + 1) % m.length];
const scegliNuovo = (b, e, voci) => { let v = voci.filter(x => !(x[0] === e.m.ult && x[0] === e.m.ult2)); if (!v.length) v = voci; let tot = 0; for (const x of v) tot += x[1]; let r = b.caso() * tot; for (const x of v) if ((r -= x[1]) < 0) return x[0]; return v[0][0]; };
const cambiaIdea = (b, e, k, s, fx) => { if (chiusa(e, k)) { k = riprova(b, e, k); s = fx = ''; } if (e.int === k) return; e.int = k; e.m.ult = k; b.evento({ t: 'intento', i: b.foes.indexOf(e), k, s, fx }); };
const cambiaFigura = (b, e, fig, o = {}) => { if ((e.fig || null) === fig) return; e.fig = fig; b.evento({ t: 'figura', i: b.foes.indexOf(e), fig, ...o }); };
const DETTE = { colpo: 'Colpo', tecnica: 'Tecnica', mano: 'Mancina' }, TRE = Object.keys(DETTE), altri = (b, e) => b.foes.filter(x => x !== e && x.hp > 0);
const fase = (b, e, s, d) => { b.evento({ t: 'fase', s, d }); e.m.n = -1; };
const corde = b => TRE.filter(a => b.f['n_' + a]).length; // quante mosse diverse hai fatto in questo turno
const PORTATE = [['antipasto', 0.5], ['primo', 1], ['secondo', 1.5], ['dolce', 2]], portata = b => PORTATE[Math.min(3, b.f.azioni || 0)];
const scudo = (b, e, n) => { e.guardia += n; b.evento({ t: 'guardiaN', i: b.foes.indexOf(e), n, tot: e.guardia }); };
export const PORTA = 6; // a quanti passi dalla porta il Buttafuori ti rimette in strada

export const NEMICI_P = {
  puttino: { n: 'Puttino', z: 3, piccolo: 1, alta: 1, hp: [29, 33], d: 'Ha trecento anni e nessuna intenzione di crescere.', regola: 'Quando lo stendi scoppia a piangere, e i compagni si mettono sulla difensiva: prendono Guardia.',
    morte(b, e) { for (const x of altri(b, e)) scudo(b, x, Math.round(9 * b.scala)); },
    mosse: { freccia: { n: 'Freccetta', t: 'att', d: 11 }, capricci: { n: 'Fa i capricci', t: 'att', d: 5, x: 2 }, cuore: { n: 'Ti fa tenerezza', t: 'mal', d: 7, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['freccia', 5], ['capricci', 4], ['cuore', 2]]) },
  nuvola: { n: 'Nuvola', z: 3, alta: 1, hp: [56, 62], d: 'Soffice, silenziosa, con precedenti.', regola: 'Appena scende sotto metà vita si divide in due nuvolette. Se la stendi con un colpo solo, non fa in tempo.',
    subito(b, e) { if (e.m.divisa || e.hp * 2 > e.max || b.nVivi() > 2) return; e.m.divisa = 1; e.max = e.hp; cambiaFigura(b, e, 'nuvoletta'); b.evento({ t: 'spezza', i: b.foes.indexOf(e), max: e.max }); const q = b.aggiungi('nuvoletta'); q.hp = q.max = e.hp; },
    mosse: { siede: { n: 'Ti si siede addosso', t: 'att', d: 16 }, pioggerella: { n: 'Pioggerella', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); } }, grandina: { n: 'Grandina piano', t: 'att', d: 6, x: 3 } },
    scegli: (b, e) => scegliNuovo(b, e, [['siede', 5], ['grandina', 4], ['pioggerella', 2]]) },
  nuvoletta: { n: 'Nuvoletta', z: 3, piccolo: 1, alta: 1, hp: [24, 27], d: 'È metà di una cosa che non era intera nemmeno prima.',
    mosse: { siede: { n: 'Ti si siede addosso', t: 'att', d: 9 }, pioggerella: { n: 'Pioggerella', t: 'mal', d: 5, fx(b) { b.prendi('crepa', 1); } } }, scegli: (b, e) => scegliNuovo(b, e, [['siede', 6], ['pioggerella', 2]]) },
  arpa: { n: 'Arpa', z: 3, hp: [58, 64], d: 'Suona da sola. Sempre lo stesso pezzo. Da prima che lo scrivessero.', regola: 'Ogni tua mossa le pizzica una corda. Se in un turno usi Colpo, Tecnica e Mancina si suona la ninna nanna da sola: si addormenta e salta il turno.',
    tuaMossa(b, e) { if (e.m.nanna !== b.turno && corde(b) === 3) { e.m.nanna = b.turno; b.dici('L\'Arpa si addormenta.'); b.stordisci(b.foes.indexOf(e)); } }, segno: (b, e) => e.m.nanna === b.turno ? '' : `${corde(b)} corde su 3`,
    mosse: { arpeggio: { n: 'Arpeggio', t: 'att', d: 6, x: 3 }, glissando: { n: 'Glissando', t: 'att', d: 19 }, falsa: { n: 'Nota falsa', t: 'mal', d: 10, fx(b) { b.prendi('debole', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['arpeggio', 5], ['glissando', 5], ['falsa', 3]]) },
  pecora: { n: 'Pecora', z: 3, piccolo: 1, hp: [19, 22], d: 'La contano tutti. Nessuno le ha mai chiesto come sta.', regola: 'Quando ne stendi una, ne salta un\'altra. Smettono quando ne hai contate cinque.',
    nasce(b, e) { e.m.num = b.g.pecore = (b.g.pecore || 0) + 1; }, morte(b) { if ((b.g.pecore || 0) < 5) b.aggiungi('pecora'); }, segno: (b, e) => e.m.num ? `numero ${e.m.num}` : '',
    mosse: { testata: { n: 'Testata', t: 'att', d: 9 }, salta: { n: 'Salta la staccionata', t: 'att', d: 5, x: 2 }, bela: { n: 'Bela piano piano', t: 'mal', d: 4, fx(b) { b.prendi('appiccico', 1); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['testata', 5], ['salta', 4], ['bela', 1.5]]) },
  pavone: { n: 'Pavone', z: 3, hp: [60, 66], d: 'Si è guardato allo specchio nel 1902. Si sta ancora guardando.', regola: 'Vuole attenzione. Se in un turno non lo colpisci nemmeno una volta si offende, e prende Forza 4. Se invece lo colpisci tre volte si monta la testa, e resta Debole.',
    subito(b, e, i, r, o) { if (o.f === 'stato' || o.f === 'luce') return; if (e.m.t !== b.turno) { e.m.t = b.turno; e.m.visto = 0; } if (++e.m.visto === 3) b.stato(i, 'debole', 1); }, turno(b, e) { if (e.m.t === b.turno) return; b.dici('Il Pavone si offende.'); b.potenzia(e, 'forza', 4); }, segno: (b, e) => e.m.t === b.turno ? '' : 'non lo guardi',
    mosse: { ruota: { n: 'Fa la ruota', t: 'att', d: 10, x: 2 }, becco: { n: 'Beccata di classe', t: 'att', d: 18 }, sguardo: { n: 'Ti guarda le scarpe', t: 'mal', d: 10, fx(b) { b.prendi('crepa', 2); } } },
    scegli: (b, e) => scegliNuovo(b, e, [['ruota', 5], ['becco', 5], ['sguardo', 3]]) },
  impiegato: { n: 'Impiegato celeste', z: 3, hp: [56, 62], d: 'Sportello aperto dalle nove alle nove e cinque.', regola: 'Vuole un numero preciso di mosse. Se finisci il turno con quel numero esatto è tutto in regola, e ti lascia quasi stare. Se no ti rimanda indietro: prende Forza 2 e picchia.',
    turno(b, e) { if ((b.f.azioni || 0) === e.m.vuole) cambiaIdea(b, e, 'archivia', 'In regola!', 'timbro'); else b.potenzia(e, 'forza', 2); }, segno: (b, e) => e.m.vuole ? `vuole ${e.m.vuole} ${e.m.vuole === 1 ? 'mossa' : 'mosse'}` : '',
    mosse: { timbra: { n: 'Timbro in fronte', t: 'att', d: 18 }, modulo: { n: 'Modulo 27', t: 'mal', d: 11, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, fila: { n: 'La rimanda in fondo alla fila', t: 'att', d: 9, x: 2 }, archivia: { n: 'Archivia', t: 'dif', d: 4, g: 6 } },
    scegli(b, e) { const v = [1, 2, 3, 4].filter(n => n !== e.m.vuole), w = [0.6, 2, 3, 1.4]; let r = b.caso() * v.reduce((s, n) => s + w[n - 1], 0); e.m.vuole = v[0]; for (const n of v) if ((r -= w[n - 1]) < 0) { e.m.vuole = n; break; } return scegliNuovo(b, e, [['timbra', 5], ['fila', 4], ['modulo', 3]]); } },
  trombetta: { n: 'Trombetta', z: 3, hp: [42, 47], d: 'Annuncia chi arriva. Se non le piaci, lo annuncia più forte.', regola: 'A ogni turno dice quale mossa non vuole sentire. Se la usi lo stesso, squilla: tutti i nemici prendono Forza 2. Una volta sola per turno.',
    tuaMossa(b, e, a) { if (a !== e.m.no || e.m.squillo === b.turno) return; e.m.squillo = b.turno; b.dici('La Trombetta squilla.'); for (const x of b.foes) if (x.hp > 0) b.potenzia(x, 'forza', 2); }, segno: (b, e) => e.m.no && e.m.squillo !== b.turno ? `niente ${DETTE[e.m.no]}` : '',
    mosse: { squillo: { n: 'Squillo', t: 'att', d: 15 }, stecca: { n: 'Doppia stecca', t: 'att', d: 7, x: 2 }, fanfara: { n: 'Fanfara', t: 'mal', d: 9, fx(b) { b.prendi('crepa', 2); } } },
    scegli(b, e) { const v = [['colpo', 2], ['tecnica', 3], ['mano', 3]].filter(x => x[0] !== e.m.no); e.m.no = b.caso() * (v[0][1] + v[1][1]) < v[0][1] ? v[0][0] : v[1][0]; return scegliNuovo(b, e, [['squillo', 5], ['stecca', 4], ['fanfara', 3]]); } },

  maggiordomo: { n: 'Il Maggiordomo', z: 3, elite: 1, hp: [146, 156], d: 'Annuncia gli ospiti, e poi li serve. In quest\'ordine.', regola: 'Si serve in ordine. La tua prima mossa del turno è l\'antipasto e gli fa metà danno, la seconda è il primo, la terza è il secondo e gli fa metà danno in più, dalla quarta è il dolce: il doppio.',
    riceve: (b, e, d, o) => ['colpo', 'tecnica', 'mano', 'incanto'].includes(o.f) ? d * portata(b)[1] : d, segno: b => portata(b)[0],
    mosse: { cloche: { n: 'Solleva la cloche', t: 'att', d: 17 }, posate: { n: 'Posate, dall\'esterno', t: 'att', d: 7, x: 3 }, tovagliolo: { n: 'Tovagliolo al collo', t: 'mal', d: 10, fx(b) { b.prendi('appiccico', 1); b.prendi('debole', 1); } }, inchino: { n: 'Inchino', t: 'pot', d: 5, g: 14, fx(b, e) { b.potenzia(e, 'forza', 2); } } },
    scegli: (b, e) => alt(e, 'cloche', 'tovagliolo', 'posate', 'inchino') },
  benefattore: { n: 'Il Benefattore', z: 3, elite: 1, tiene: 1, hp: [142, 152], d: 'Ha donato l\'ala est. C\'è scritto su tutte le porte dell\'ala est.', regola: 'È di marmo, e a ogni turno si rifà la Guardia. Se gliela porti a zero si crepa: perde l\'8% della vita e prende Crepa 2. Una volta per turno.',
    nasce(b, e) { e.guardia = Math.round(15 * b.scala); }, subito(b, e, i, r, o) { if (e.guardia > 0 || e.m.crepato === b.turno || o.f === 'crollo') return; e.m.crepato = b.turno; b.evento({ t: 'segno', i, k: 'marmo', tot: 0, fx: 'coccio' }); b.stato(i, 'crepa', 2); b.colpisci(i, Math.round(e.max * 0.08), { f: 'crollo', perf: true }); },
    turno(b, e) { const n = Math.round((15 + Math.min(9, b.turno)) * b.scala); if (e.guardia < n) scudo(b, e, n - e.guardia); }, segno: (b, e) => e.guardia > 0 ? '' : 'crepato',
    mosse: { moneta: { n: 'Lancia una moneta', t: 'att', d: 18 }, targa: { n: 'Ti sbatte contro la targa', t: 'att', d: 11, x: 2 }, discorso: { n: 'Fa un discorso', t: 'mal', d: 9, fx(b) { b.prendi('appiccico', 1); b.prendi('debole', 1); } } },
    scegli: (b, e) => alt(e, 'moneta', 'discorso', 'targa', 'moneta') },

  buttafuori: { n: 'Il Buttafuori', z: 3, boss: 1, centro: 1, hp: [600, 600], d: '«Lei è in lista?» No. Nessuno è in lista. La lista è bianca.', regola: 'Parti a qualche passo dalla porta: ogni dono degli angeli è una buona parola, e ti mette un passo più avanti. Se finisci il turno con la bilancia in pari fai un passo verso la porta, se no te ne fa fare uno indietro lui. A zero sei dentro: resta di sasso, perde il 9% della vita e prende Debole 2. A 6 ti butta fuori: perdi un quinto della vita, e la Guardia non serve.',
    nasce(b, e) { e.st.soglia = Math.max(1, 4 - (b.P.patti?.a || 1)); },
    turno(b, e, i) {
      if (!b.bilancia) return; const n = e.st.soglia + (b.f.pari ? -1 : 1);
      if (n <= 0) { b.segna(e, 'soglia', 3, { s: 'Sei dentro!', fx: 'raro' }); b.stato(i, 'debole', 2); b.colpisci(i, Math.round(e.max * 0.09), { f: 'crollo', perf: true }); }
      else if (n >= PORTA) { b.segna(e, 'soglia', 3, { s: 'Fuori!', fx: 'crollo' }); b.vero(Math.round(b.P.hpMax * 0.2)); } else b.segna(e, 'soglia', n);
    },
    mosse: { spinta: { n: 'Una spinta', t: 'att', d: 25 }, manate: { n: 'Prima la destra, poi la sinistra', t: 'att', d: 13, x: 2 }, lista: { n: 'Controlla la lista', t: 'mal', d: 12, fx(b) { b.prendi('debole', 1); } }, corda: { n: 'Tira su la corda', t: 'mal', d: 11, g: 14, fx(b) { b.prendi('appiccico', 1); } }, auricolare: { n: 'Parla nell\'auricolare', t: 'evo', d: 6, g: 12, fx(b) { if (b.nVivi() < 2) b.aggiungi('puttino'); } }, giacca: { n: 'Si toglie la giacca', t: 'pot', fx(b, e) { e.st.debole = 0; b.potenzia(e, 'forza', 3); } }, sgombera: { n: '«Si chiude»', t: 'att', d: 8, x: 4 } },
    scegli(b, e) {
      const q = e.hp / e.max, f = q > 0.66 ? 1 : q > 0.33 ? 2 : 3; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, f === 2 ? 'Si toglie la giacca' : 'Si toglie gli occhiali', f === 2 ? 'La piega per bene, e la appoggia a una nuvola.' : 'Nessuno l\'ha mai raccontato, perché nessuno è mai rimasto.'); return 'giacca'; }
      return f === 1 ? alt(e, 'lista', 'spinta', 'corda', 'manate') : f === 2 ? alt(e, 'spinta', 'auricolare', 'manate', 'lista', 'corda') : alt(e, 'sgombera', 'lista', 'spinta', 'manate', 'corda');
    } },
  coro: { n: 'Il Coro', z: 3, boss: 1, hp: [560, 560], d: 'Provano dal 1311. Il debutto è rimandato a data da destinarsi.', regola: 'Se ripeti due volte di fila la stessa mossa ti vengono dietro, e la seconda fa metà danni. Se la cambi li mandi fuori tempo, e ne fa il 40% in più. L\'Incanto li spiazza sempre.',
    riceve(b, e, d, o) { const a = o.finto ? o.f : b.f.att, u = b.f.ultima; if (o.f === 'stato' || o.f === 'luce' || !u || !a) return d; return a === u && a !== 'incanto' ? d * 0.5 : d * 1.4; }, segno: b => DETTE[b.f.ultima] ? `non ripetere ${DETTE[b.f.ultima]}` : '',
    mosse: { acuto: { n: 'Acuto', t: 'att', d: 26 }, canone: { n: 'Canone a tre voci', t: 'att', d: 9, x: 3 }, ninna: { n: 'Ninna nanna', t: 'mal', d: 11, fx(b) { b.prendi('appiccico', 1); } }, stonata: { n: 'Uno stona', t: 'mal', d: 12, fx(b) { b.prendi('debole', 1); b.prendi('crepa', 1); } }, prende: { n: 'Prendono fiato', t: 'car', d: 5, g: 16 }, petto: { n: 'Nota di petto', t: 'att', d: 35 } },
    interrotto(b, e) { if (e.int === 'prende') e.m.ult = '-'; },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Secondo movimento', 'Dura quanto il primo, ma più forte.'); }
      if (e.m.ult === 'prende') return 'petto'; return f === 1 ? alt(e, 'canone', 'ninna', 'acuto', 'stonata') : alt(e, 'prende', 'canone', 'stonata', 'acuto', 'ninna');
    } },
  lampadina: { n: 'La Luce in Fondo', z: 3, boss: 1, alta: 1, hp: [540, 540], d: 'Tutti dicono di seguirla. Nessuno ha mai detto dove porta.', regola: 'Sale di 20 watt a ogni turno, e picchia sempre più forte. A 100 fa il lampo e si fulmina: per un turno resta al buio, e prende il 70% di danni in più. La luce della bilancia le fa uno sbalzo di corrente: il triplo dei danni.',
    nasce(b, e) { e.st.watt = 40; }, riceve: (b, e, d, o) => o.f === 'luce' ? d * 3 : e.fig ? d * 1.7 : d, segno: (b, e) => e.fig ? 'fulminata' : '',
    mosse: { scalda: { n: 'Ti scalda', t: 'att', d: (b, e) => 6 + 0.18 * (e.st.watt || 40) }, sfarfalla: { n: 'Sfarfalla', t: 'att', d: (b, e) => 3 + 0.07 * (e.st.watt || 40), x: 3 }, ronza: { n: 'Ronza', t: 'mal', d: 11, fx(b) { b.prendi('crepa', 2); } }, lampo: { n: 'Lampo', t: 'att', d: 28, fx(b, e) { b.prendi('buio', 1); b.segna(e, 'watt', 0); } }, cambia: { n: 'Cerca una lampadina nuova', t: 'sot', g: 6 } },
    scegli(b, e) {
      const f = e.hp > e.max * 0.5 ? 1 : 2; if (e.fig) { cambiaFigura(b, e, null, { s: 'Riaccesa!', fx: 'raro' }); b.segna(e, 'watt', f > 1 ? 40 : 20); } else if (e.m.ult === 'lampo') { cambiaFigura(b, e, 'lampadina_s', { s: 'Puf', fx: 'coccio' }); return 'cambia'; } else if (e.m.ult) b.segna(e, 'watt', Math.min(100, (e.st.watt || 0) + 20));
      if (f !== (e.m.fase || 1)) { e.m.fase = f; fase(b, e, 'Alta tensione', 'Adesso si riaccende più in fretta.'); } return e.st.watt >= 100 ? 'lampo' : alt(e, 'scalda', 'ronza', 'sfarfalla');
    } },
};

export const GRUPPI_P = [
  [['puttino', 'puttino'], 3, 0], [['nuvola'], 3, 0], [['arpa'], 3, 0], [['pecora', 'pecora', 'pecora'], 3, 0], [['pavone'], 2, 0], [['impiegato'], 3, 0], [['trombetta', 'puttino'], 3, 0], [['pavone', 'puttino'], 3, 0], [['arpa', 'puttino'], 3, 0],
  [['nuvola', 'trombetta'], 3, 1], [['pavone', 'trombetta'], 3, 1], [['impiegato', 'puttino'], 3, 1], [['nuvola', 'pavone'], 2, 1], [['impiegato', 'trombetta'], 3, 1], [['arpa', 'trombetta'], 3, 1], [['pecora', 'pecora', 'pavone'], 2, 1], [['nuvola', 'impiegato'], 2, 1], [['arpa', 'pavone'], 2, 1], [['pecora', 'pecora', 'trombetta'], 3, 1], [['puttino', 'puttino', 'trombetta'], 3, 1],
];
export const ELITE_P = [['maggiordomo'], ['benefattore']];
export const BOSS_P = ['buttafuori', 'coro', 'lampadina'];

// ---------- per la difficoltà Feccia ----------
export const FORTI_P = { puttino: ['Il pianto più lungo del mondo', 14], nuvola: ['Nubifragio privato', 20], nuvoletta: ['Goccia fredda sul collo', 12], arpa: ['Rompe una corda', 21], pecora: ['Tutto il gregge', 13], pavone: ['Coda in faccia', 22], impiegato: ['Domanda respinta', 19, 'debole', 1], trombetta: ['Il tuo nome, sbagliato', 18], maggiordomo: ['Il conto della cucina', 26], benefattore: ['Ti intitola una panchina', 27] };
const posto = b => b.nVivi() < 3;
export const SCELTE_P = { puttino: ['freccia', 'capricci', 'cuore'], nuvola: ['siede', 'pioggerella', 'grandina'], nuvoletta: ['siede', 'pioggerella'], arpa: ['arpeggio', 'glissando', 'falsa'], pecora: ['testata', 'salta', 'bela'], pavone: ['ruota', 'becco', 'sguardo'], impiegato: ['timbra', 'modulo', 'fila'], trombetta: ['squillo', 'stecca', 'fanfara'], maggiordomo: ['cloche', 'posate', 'tovagliolo', 'inchino'], benefattore: ['moneta', 'targa', 'discorso'], buttafuori: ['spinta', 'manate', 'lista', 'corda', ['auricolare', b => posto(b) && b.nVivi() < 2], ['sgombera', (b, e) => (e.m.fase || 1) > 2]] };
export const FERMI_P = ['coro', 'lampadina']; // vivono della loro regola: non improvvisano
export const GUSTI_P = { mezzo: 'benefattore buttafuori', duro: 'benefattore coro', lucchetto: 'impiegato buttafuori', disco: 'coro maggiordomo', passi: 'impiegato lampadina', piedi: 'buttafuori pecora', bulloni: 'trombetta maggiordomo', tappo: 'maggiordomo', testamento: 'puttino pecora', scrolla: 'nuvola nuvoletta', anticipo: 'pavone trombetta', contagio: 'arpa', soli: 'buttafuori impiegato', riccio: 'pavone' };
export const INDOLI_P = { sciame: 'pecora coro', scudo: 'benefattore buttafuori nuvola', scotta: 'lampadina', gela: 'nuvoletta' };

// ---------- i pezzi per il Dottor Innesto ----------
const D = { f: 'dono' };
export const PEZZI_P = {
  puttino: { n: 'Aluccia di puttino', t: 'Quando un nemico muore prendi 7 Guardia.', h: { ucciso(b) { b.dai(7); } } },
  nuvola: { n: 'Un batuffolo di nuvola', t: 'A ogni turno il secondo attacco che ricevi fa metà danni.', h: { subisco: (b, v, n) => b.f.soffice === 1 ? n * 0.5 : n, ferito(b) { b.f.soffice = (b.f.soffice || 0) + 1; } } },
  nuvoletta: { n: 'Un batuffolo piccolo', t: 'Cominci ogni scontro con 6 Guardia.', h: { inizioScontro(b) { b.dai(6); } } },
  arpa: { n: 'Corda d\'arpa', t: 'Se in un turno usi Colpo, Tecnica e Mancina, a fine turno ti curi di 6.', h: { fineTurno(b) { if (corde(b) === 3) b.cura(6); } } },
  pecora: { n: 'Il quaderno delle pecore', t: 'Conti i colpi che dai: ogni quinto fa danni doppi.', h: { danno: (b, v, n) => (b.g.conta5 || 0) % 5 === 4 ? n * 2 : n, colpito(b) { b.g.conta5 = (b.g.conta5 || 0) + 1; } } },
  pavone: { n: 'Penna di pavone', t: 'A ogni turno il primo Colpo fa +6 danni.', h: { danno: (b, v, n, i, o) => o.f === 'colpo' && !b.f.penna ? n + b.pc(6) : n, colpo(b) { b.f.penna = 1; } } },
  impiegato: { n: 'Timbro celeste', t: 'Se finisci il turno con esattamente 3 mosse, fai 9 danni a tutti i nemici.', h: { fineTurno(b) { if (b.f.azioni === 3) b.tutti(9, D); } } },
  trombetta: { n: 'Bocchino di trombetta', t: 'La prima Tecnica di ogni scontro fa il 50% di danni in più.', h: { danno: (b, v, n, i, o) => o.f === 'tecnica' && !b.g.fiato1 ? n * 1.5 : n, tecnica(b) { b.g.fiato1 = 1; } } },
  maggiordomo: { n: 'I guanti del Maggiordomo', t: 'Dalla terza mossa del turno i tuoi attacchi fanno +5 danni.', h: { danno: (b, v, n) => (b.f.azioni || 0) >= 2 ? n + b.pc(5) : n } },
  benefattore: { n: 'La mano del Benefattore', t: 'Dopo ogni scontro ti curi di 5 e trovi 4 monete.', dopo: 5, h: { vinto(b) { b.P.oro += 4; b.evento({ t: 'oro', n: 4 }); } } },
  buttafuori: { n: 'Gli occhiali del Buttafuori', t: 'I tuoi attacchi fanno il 20% di danni in più a chi ha più di metà della vita.', h: { danno: (b, v, n, i) => b.foes[i] && b.foes[i].hp * 2 > b.foes[i].max ? n * 1.2 : n } },
  coro: { n: 'Una voce del Coro', t: 'Quando cambi mossa rispetto a quella prima, il nemico scelto prende 5 danni.', h: { dopoAzione(b, v, a, i) { if (b.f.ultima && b.f.ultima !== a && b.ok(i) >= 0) b.colpisci(b.ok(i), 5, D); } } },
  lampadina: { n: 'Il filamento della Luce', t: 'Ogni 5 turni fai un lampo: 26 danni a tutti i nemici.', h: { inizioTurno(b) { if (b.turno % 5 === 0) b.tutti(26, D); } } },
};

// ---------- le parole ----------
export const GLOSSARIO_P = {
  soglia: ['Passi dalla porta', 'Con la bilancia in pari ne fai uno avanti, se no uno indietro. A zero sei dentro, a 6 ti butta fuori.'],
  watt: ['Watt', 'Più ne ha, più picchia. A 100 fa il lampo, e poi resta al buio per un turno.'],
};
export const RICORDI_P = 'nuvola.siede arpa.arpeggio arpa.falsa pavone.sguardo pavone.ruota impiegato.modulo trombetta.fanfara maggiordomo.posate maggiordomo.tovagliolo benefattore.targa buttafuori.spinta buttafuori.lista coro.canone coro.stonata';

// ---------- gli incontri ----------
export const incontriP = ({ caso, intero, male, quale }) => ({
  ali: { n: 'Ali a noleggio', dove: QUI, t: 'Una sbarra, due paia di ali appese e un campanello. Il cartellino dice: «Si prega di riportarle asciutte». Quelle viola costano uguale, ma ti guardano.',
    s: [
      { n: 'Prendi quelle bianche', e: '30 monete. Vita massima +10', puo: P => P.oro >= 30, fa(P) { P.oro -= 30; P.hpMax += 10; P.hp += 10; return { s: 'Non servono a volare: servono a sembrare uno che potrebbe. Raddrizzi la schiena da solo. Vita massima +10.' }; } },
      { n: 'Prova quelle viola', e: 'Un dono raro, o una discussione', fa(P, R) { return caso(R) < 0.6 ? { s: 'Ti stanno. Fanno persino un mezzo giro da sole, poi si sfilano, ringraziano e ti lasciano la mancia.', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } } : { s: 'Erano di qualcuno. Che sta tornando dal bagno.', scontro: { ids: ['pavone'], tipo: 'normale', premio: { t: 'spirito', sp: quale(P, R), extra: 5 } } }; } },
      { n: 'Suona il campanello', e: 'Magari c\'è una promozione', fa(P, R) { if (caso(R) < 0.5) { const n = intero(R, 28, 40); P.oro += n; return { s: `Una mano spunta da sotto, conta ${n} monete, dice «il suo resto» e sparisce. Tu non avevi pagato niente.` }; } const n = Math.min(P.hpMax - P.hp, 20); P.hp += n; return { s: `Nessuno risponde, ma il suono è così bello che resti lì finché finisce. Recuperi ${n} punti vita.` }; } },
    ] },
  fila: { n: 'Prendi il numero', dove: QUI, t: 'Una macchinetta rossa sputa bigliettini. Il tabellone segna il 7. Il biglietto che spunta è il 9.041.812.',
    s: [
      { n: 'Aspetta il tuo turno', e: 'Recuperi metà della vita. Però il tempo passa', fa(P, R) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.5)); P.hp += n; if (caso(R) < 0.7) return { s: `Ti siedi. Chiudi gli occhi un secondo. Quando li riapri il tabellone segna l'8, e ti senti riposatissimo. Recuperi ${n} punti vita.` }; const m = Math.min(P.oro, 24); P.oro -= m; return { s: `Dormi benissimo, e recuperi ${n} punti vita. Al risveglio il biglietto è scaduto e c'è una multa per sosta: ${m} monete.` }; } },
      { n: 'Baratta il biglietto', e: 'Qualcuno ha più fretta di te: un cimelio', puo: P => P.oro >= 12, fa(P) { P.oro -= 12; return { s: 'Trovi uno col 9.041.813. Dodici monete di differenza e siete contenti tutti e due. Ti lascia anche quello che teneva in tasca dal 1880.', premio: { t: 'cimelio' } }; } },
      { n: 'Passa avanti', e: 'Come si è sempre fatto: attrezzi nuovi, o l\'impiegato', fa(P, R) { return caso(R) < 0.55 ? { s: '«Devo chiedere solo una cosa.» Funziona anche qui. Allo sportello ti danno tutto quello che volevi purché tu te ne vada.', premio: { t: 'equip' } } : { s: '«Il signore è col numero?» Il signore non è col numero.', scontro: { ids: ['impiegato'], tipo: 'normale', premio: { t: 'equip' } } }; } },
    ] },
  reclami: { n: 'L\'ufficio reclami', dove: QUI, t: 'Lo sportello è chiuso da una grata. C\'è una pila di moduli, un campanello lucidissimo e una matita legata con lo spago. Dall\'altra parte qualcuno sta mangiando un panino.',
    s: [
      { n: 'Compila un reclamo', e: 'Due volte su tre lo accolgono: una modifica per la tua arma', fa(P, R) { if (caso(R) < 0.66) return { s: 'Scrivi: «La cantina è umida». Un timbro, un sospiro, e dalla grata passa una scatola con scritto «Scuse».', premio: { t: 'modifica' } }; const v = male(P, 12); return { s: `Respinto: mancava l'allegato C. L'allegato C pesa sei chili e lo lasciano cadere sul tuo piede. Perdi ${v} punti vita.` }; } },
      { n: 'Reclama contro il prossimo boss', e: 'Comincerà con un quinto di vita in meno', puo: P => !P.cartello, fa(P) { P.cartello = 1; return { s: 'Scrivi una pagina intera, senza cancellature. Dall\'altra parte smettono di masticare. «Questo lo trattiamo con precedenza», dice la voce.' }; } },
      { n: 'Prendi solo la matita', e: 'È una bella matita', fa(P) { P.oro += 26; return { s: 'Tiri lo spago. In fondo allo spago c\'erano 26 monete. Qualcuno, evidentemente, aveva già reclamato per la matita.' }; } },
    ] },
  buffet: { n: 'Il buffet', dove: QUI, t: 'Una tovaglia candida, una torta a tre piani, i calici già pieni. Un biglietto piegato: «Riservato». Non dice a chi.',
    s: [
      { n: 'Mangia una fetta di torta', e: 'Recuperi due terzi della vita', fa(P) { const n = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.66)); P.hp += n; return { s: `Sa di tutte le torte di tutti i tuoi compleanni, comprese quelle cadute. Recuperi ${n} punti vita e ti asciughi un occhio. Era la panna.` }; } },
      { n: 'Riempi la fiaschetta', e: 'Quei calici non se li beve nessuno', puo: P => P.fiasca.n < P.fiasca.max, fa(P) { P.fiasca.n = P.fiasca.max; return { s: 'Li versi uno per uno, con mano ferma. La fiaschetta è piena fino all\'orlo, e per la prima volta profuma.' }; } },
      { n: 'Nascondi qualcosa sotto la giacca', e: 'Un cimelio, se il Maggiordomo è distratto', fa(P, R) { return caso(R) < 0.6 ? { s: 'Una posata? No: qualcosa di molto meglio, che qualcuno aveva usato come fermatovaglia. Te ne vai fischiettando.', premio: { t: 'cimelio' } } : { s: '«Il signore desidera?» Era lì dietro da un po\'.', scontro: { ids: ['maggiordomo'], tipo: 'elite', premio: { t: 'boss' } } }; } },
    ] },
});

// ---------- come va a finire ----------
export const TITOLI_P = { buttafuori: 'In lista', coro: 'Ultimo bis', lampadina: 'Spegni quando esci' };
export const FINI_P = {
  oste: {
    buttafuori: nome => `Il Buttafuori si toglie gli occhiali, sposta la corda e dice: «Prego». Dentro c'è una sala enorme, bianca, vuota, con un tavolino e una bottiglia. ${nome} la prende e scende tutte le scale fino all'osteria. La stappa davanti all'oste. È aceto. Però balsamico.`,
    coro: nome => `Il Coro finisce la frase, chiude il libro e per la prima volta in sette secoli va a cena. ${nome} trova la bottiglia sotto il leggio, e scende tutte le scale canticchiando. La stappa davanti all'oste. È aceto. In quattro tempi.`,
    lampadina: nome => `La Luce in Fondo fa «tic», e si vede cosa c'era dietro: un ripostiglio, una scopa e una bottiglia. ${nome} la prende, esce e chiude la porta. Poi scende tutte le scale, a tentoni. La stappa davanti all'oste. È aceto. Chiarissimo.`,
  },
  diva: {
    buttafuori: 'Il Buttafuori le chiede il nome. La Primadonna ride. Lui sposta la corda da solo, senza sapere perché, e Nana ci passa sotto con la coda alta. Dentro non c\'è nessuno: è arrivata prima lei, come sempre. La bottiglia è aceto balsamico. Il pubblico, stavolta, è in cielo.',
    coro: 'La Primadonna entra sull\'ultima battuta e se la prende tutta. Il Coro, dopo sette secoli, capisce finalmente che cosa mancava. Nana si è addormentata sullo spartito. La bottiglia la stappano davanti all\'oste: è aceto, con l\'eco.',
    lampadina: 'La Primadonna si mette esattamente dove cade la luce. Ci resta finché la Luce, commossa, si fulmina. «Lo fanno sempre», dice. Nana l\'aveva già presa per un sole e ci dormiva sotto. La bottiglia è aceto. Sipario, e buonanotte.',
  },
  dottore: {
    buttafuori: 'Il Dottor Innesto spiega di essere in tre, e la lista ammette un accompagnatore. Il Buttafuori conta le braccia, conta le teste, e rinuncia. Dentro è tutto sterile: il Dottore si commuove. Torna giù con quattro bottiglie. È tutto aceto, ma conservato benissimo.',
    coro: 'Il Dottor Innesto guarda in gola a tutti e tre e trova la stessa nota incastrata dal 1311. La toglie con le pinzette. La tiene in un barattolo, e ogni tanto la fa sentire agli ospiti. Torna giù con quattro bottiglie. È tutto aceto, ed è intonato.',
    lampadina: 'Il Dottor Innesto svita la Luce, la scuote vicino a un orecchio, scuote la testa. «È il filamento.» Se lo monta al posto di un sopracciglio, e adesso quando ha un\'idea si vede davvero. Torna giù con quattro bottiglie. È tutto aceto, illuminato bene.',
  },
  zolfo: {
    buttafuori: 'Mastro Zolfo offre al Buttafuori un sorso di quello rosa. Il Buttafuori adesso è molto più piccolo, molto più felice e chiede a tutti se si divertono. Dentro, Mastro Zolfo analizza una nuvola: acqua, al novantanove per cento. Il resto è aceto. Pure quello nella bottiglia.',
    coro: 'Mastro Zolfo versa una goccia nel bicchiere del tenore. Le voci diventano verdi, poi quadrate, poi una puzza. Il Coro si inchina e lascia l\'aula. Mastro Zolfo scende tutte le scale e annuncia il risultato: aceto, in si maggiore.',
    lampadina: 'Mastro Zolfo la guarda da vicino. Molto da vicino. Quando torna a vedere, la Luce è spenta e lui ha capito una cosa importantissima, che si è già scordato. Scende tutte le scale e annuncia il risultato: aceto. Le sopracciglia gli brillano ancora un po\'.',
  },
  ctrlz: {
    buttafuori: 'Ctrl+Z chiede di vedere la lista. È un foglio bianco, condiviso, e i permessi li hanno tutti. Ci scrive il suo nome, in grassetto. Il Buttafuori controlla, ricontrolla, sposta la corda. Dentro non prende. Lui riscende con la bottiglia. È aceto, versione definitiva 2.',
    coro: 'Ctrl+Z si accorge che il Coro ripete la stessa battuta dal 1311: è un ciclo senza uscita. Ci mette un punto. Il silenzio che segue è bellissimo, e dura fino all\'osteria. La bottiglia è aceto. Fine del programma.',
    lampadina: 'Ctrl+Z cerca la luce in fondo, e in fondo trova l\'interruttore. C\'era sempre stato. Lo spegne, conta fino a dieci, lo riaccende. Funziona tutto meglio. Riscende con la bottiglia. È aceto. A lui però ha fatto piacere controllare.',
  },
  tempera: {
    buttafuori: 'Madama Tempera scrive il suo nome sulla lista, con una bella cornice intorno. Il Buttafuori la trova così elegante che lascia passare anche la cornice. Dentro è tutto bianco: una tela enorme. Lei resta il tempo di firmarla, poi riscende. La bottiglia è aceto. Il Paradiso, adesso, è suo.',
    coro: 'Madama Tempera li ritrae tutti e tre con la bocca aperta. Il quadro viene così bene che da lontano si sente. Quelli veri, imbarazzati, smettono. Riscende con la bottiglia sotto un braccio e il quadro sotto l\'altro. È aceto. Il quadro invece ha un ottimo do.',
    lampadina: 'Madama Tempera aspetta che la Luce si spenga, poi ne dipinge un\'altra al suo posto: più calda, da sinistra, come piace a lei. Nessuno noterà mai la differenza. Riscende con la bottiglia. È aceto. Con quella luce, però, sembrava vino.',
  },
};
export const DOPO_P = {
  buttafuori: ['Sei stato in Paradiso. E com\'è? Bianco? Lo sapevo. Tutti quei soldi in vernice.', 'Il Buttafuori lo conosco. Una volta lavorava qui. L\'ho mandato via io: troppo severo.'],
  coro: ['Stanotte non si sentiva cantare. Mi sono svegliato per il silenzio, e poi mi sono riaddormentato benissimo.', 'Il tenore è passato di qui. Ha chiesto un\'acqua. Dopo sette secoli, un\'acqua.'],
  lampadina: ['Lassù adesso è buio. In compenso si vedono le stelle. Non ci avevo mai fatto caso.', 'La luce in fondo l\'hai spenta tu? Bene. Arrivava la bolletta a me.'],
};

// ---------- la musica ----------
const base = { bpm: 88, campane: 1, acc: 'C Am F G C Em Dm G'.split(' '), basso: '1.......5.......', goccia: ['8.5.3.5.8.5.3.5.', '5.8.3...5.8.3...', '3.5.8.5.3.5.8.5.', '8.5.3...8.5.....'], perc: ['h...t...h...t.h.', 'h...t...h.t.t.hh'],
  tema: 'G4 . . . C5 . E5 . D5 . . . C5 . . .|E5 . . . C5 . A4 . C5 . . . B4 . A4 .|A4 . C5 . F5 . . . E5 . D5 . C5 . . .|B4 . D5 . G5 . . . F5 . . . D5 . . .|E5 . G5 . C5 . . . G4 . C5 . E5 . . .|G5 . . . E5 . B4 . G4 . . . B4 . . .|F5 . E5 . D5 . . . A4 . D5 . F5 . . .|D5 . . . B4 . G4 . A4 . B4 . D5 . . .' };
export const BRANI_P = { paradiso: { id: 'paradiso', ...base }, boss9: { id: 'boss9', ...base, bpm: 140, boss: 1, acc: 'Am F C G Am Dm Em Em'.split(' '), basso: '1.1.8.1.5.1.8.3.', perc: ['k.h.s.hkk.h.s.hh', 'k.h.s.hkk.kts.ss'],
  tema: 'E5 . A5 . E5 . C5 . D5 E5 . D5 C5 . A4 .|F5 . A5 . F5 . C5 . D5 E5 F5 . C5 . A4 .|G5 . E5 . C5 . G4 . C5 D5 E5 . G5 . E5 .|D5 . B4 . G4 . B4 . D5 E5 F5 . D5 . B4 .|A5 . . G5 E5 . C5 . A4 . C5 . E5 . A5 .|F5 . . E5 D5 . A4 . F4 . A4 . D5 . F5 .|E5 . B4 . G4 . B4 . E5 . G5 . B5 . G5 .|B5 . A5 G5 F#5 . E5 . D5 . B4 . E5 . . .' } };
export const MURI_P = { muri: ['marmo', 'marmo', 'marmo', 'colonnato', 'portadoro', ['lista', 'vetrata']], crepa: 'crepam', pav: 'soffice', sof: 'volta', neb: [120, 112, 128], cald: [1.05, 1.02, 0.97], polv: [255, 244, 205], cose: { barile0: ['paletto', 0.42], barile1: ['vaso', 0.54], decoro0: ['sbuffo', 0.18], decoro1: ['cuscini', 0.32], decoro2: ['aureole', 0.36] } };
