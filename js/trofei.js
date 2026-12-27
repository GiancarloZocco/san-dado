// I trofei: cose che succedono giocando. Restano fuori dalla discesa (S.M.tro), non danno niente e non si perdono.
// Ognuno: [grado, nome, cosa serve, quanti, conta(M, c, P), segreto]. c sono i conti segnati mentre si gioca; quello che si può, si legge dal salvataggio: chi aveva già giocato se li ritrova.
import { PERSONAGGI } from './personaggi.js';
import { NEMICI, BOSS } from './nemici.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { REGOLE } from './regole.js';
import { squadra, radice } from './due.js';
import { DISPENSA, DI_BASE } from './partita.js';

const somma = l => l.reduce((a, b) => a + b, 0), si = x => x ? 1 : 0, mazzo = (c, n) => somma(c.slice(0, n || 0));
const boss = l => M => si(BOSS[l].some(id => M.visti.nemici[id] > 0)), vinta = (...d) => M => si(d.some(k => Object.keys(M.vinte?.[k] || {}).length));
const persone = M => Object.keys(PERSONAGGI).filter(id => Object.values(M.vinte || {}).some(v => v[id] > 0)).length;
const attrezzi = M => Object.keys(M.sblocchi).filter(id => !DI_BASE.includes(id) && (ARMI[id] || MANI[id] || INCANTI[id])).length;
const tappi = M => M.tappi + somma(Object.keys(DISPENSA).map(k => mazzo(DISPENSA[k].c, M.dispensa[k]))) + somma(Object.values(M.scaffali || {}).flatMap(s => Object.values(s).map(n => mazzo(REGOLE.prezzi.scaffale, n)))); // quelli in tasca più quelli già spesi
const c1 = k => (M, c) => c[k] || 0, inSquadra = (P, f) => si(P && squadra(P).some(f));
export const TROFEI = {
  giu: ['b', 'Prima discesa', 'Scendi sotto l\'osteria.', 1, (M, c, P) => si(P || M.garzoni)],
  muro: ['b', 'Di qui non si passa', 'Sbatti contro un muro.', 1, c1('muro')],
  sangue: ['b', 'Primo sangue', 'Vinci uno scontro.', 1, (M, c) => si(c.vinti || M.uccisi)],
  secco: ['b', 'Colpo di grazia', 'Stendi con un colpo solo un nemico a vita piena.', 1, c1('secco')],
  graffio: ['b', 'Neanche un graffio', 'Vinci uno scontro senza perdere vita.', 1, c1('netto')],
  piedi: ['b', 'Appena in piedi', 'Vinci uno scontro con 10 punti vita o meno.', 1, c1('piedi')],
  grosso: ['b', 'Quello grosso', 'Batti il tuo primo boss.', 1, M => si(BOSS.flat().some(id => M.visti.nemici[id] > 0))],
  ricomincia: ['b', 'Ricomincia', 'Dopo una discesa finita male, scendi ancora.', 1, (M, c, P) => si(M.garzoni > M.vittorie && (P || M.garzoni > 1))],
  cliente: ['b', 'Il cliente ha sempre torto', 'Compra qualcosa da un mercante.', 1, c1('spesa')],
  mia: ['b', 'Questa resta mia', 'Tieni per sempre un attrezzo trovato in cantina.', 1, M => si(attrezzi(M))],
  fase: ['b', 'Non è una fase', 'Prendi la tua prima mutazione.', 1, (M, c) => si(c.forme)],
  carriera: ['b', 'Fare carriera', `Arriva al livello ${REGOLE.ascesa.livello} e scegli un ruolo.`, 1, (M, c, P) => si(Object.keys(M.ruoli || {}).length || inSquadra(P, p => p.ruolo))],
  solo: ['b', 'Non sei solo', 'Libera uno dei personaggi rinchiusi in cantina: c\'è sempre qualcuno di guardia.', 1, M => si(Object.keys(M.liberi).length)],
  bere: ['b', 'Non berlo', 'Con Mastro Zolfo, mischia i reagenti e scopri una ricetta.', 1, M => si(M.ricette?.length)],
  caldo: ['b', 'Caldo, caldo', 'Nella Fornace, fai aprire il forno e vinci lo scontro.', 1, c1('caldo')],
  banda: ['b', 'A tempo', 'Alla Festa, comincia il turno con la mossa che chiama la banda. Tre volte nello stesso scontro.', 3, c1('banda')],
  sopra: ['b', 'Occhio sopra', 'Nelle Grotte, fai cadere una stalattite addosso a un nemico.', 1, c1('stal')],
  campana: ['b', 'La campana', 'Nelle Fosse, lascia che la campana si prenda un pezzo di un nemico.', 1, c1('campana')],
  piove: ['b', 'Piove sul bagnato', 'Colpisci con un fulmine un nemico Bagnato.', 1, c1('piove')],

  fornace: ['a', 'Cotto a puntino', 'Batti il boss della Fornace.', 1, boss(3)],
  festa: ['a', 'La banda suona ancora', 'Batti il boss della Festa.', 1, boss(4)],
  grotte: ['a', 'Non guardare giù', 'Batti il boss delle Grotte.', 1, boss(1)],
  fosse: ['a', 'Campana a morto', 'Batti il boss delle Fosse.', 1, boss(2)],
  campanile: ['a', 'Vista sul paese', 'Batti il boss del Campanile.', 1, boss(6)],
  cinque: ['a', 'Cinque discese', 'Vinci cinque volte.', 5, M => M.vittorie],
  forte: ['a', 'Un po\' più forte', 'Vinci a Difficile, o più su.', 1, vinta(2, 3, 4)],
  indue: ['a', 'In due si porta meglio', 'Vinci una discesa in due.', 1, M => si(Object.keys(M.coppie || {}).length)],
  tavolata: ['a', 'Aggiungi una sedia', 'Libera cinque personaggi.', 5, M => Object.keys(M.liberi).length],
  tappi: ['a', 'Collezionista di tappi', 'Porta su 300 tappi in tutto.', 300, tappi],
  vetrina: ['a', 'Vetrina piena', 'Tieni 25 attrezzi trovati in cantina.', 25, attrezzi],
  cronista: ['a', 'So chi siete', 'Batti 80 nemici diversi.', 80, M => Object.keys(M.visti.nemici).filter(id => NEMICI[id] && M.visti.nemici[id] > 0).length],
  mille: ['a', 'Disinfestazione', 'Batti 600 nemici.', 600, M => M.uccisi],
  ricettario: ['a', 'Scritto a mano', 'Scopri 15 ricette con Mastro Zolfo.', 15, M => M.ricette?.length || 0],
  album: ['a', 'Album di famiglia', 'Prendi 10 mutazioni diverse, anche in più discese.', 10, (M, c) => Object.keys(c.forme || {}).length],
  piazza: ['a', 'Si è sentito fino in piazza', 'Fai 400 danni con un colpo solo.', 400, c1('botta')],
  svelto: ['a', 'Neanche il tempo di sedersi', 'Batti in due turni un nemico duro: sulla mappa è il segno arancione.', 1, c1('svelto')],
  pulito: ['a', 'Prego, dopo di te', 'Batti un boss senza perdere vita.', 1, c1('bossNetto')],
  meta: ['a', 'Sotto metà, sopra tutti', 'Batti un boss con meno di metà vita. In due, tutti e due.', 1, c1('meta')],
  combo: ['a', 'Tutto insieme', 'Usa la mossa combo di un personaggio.', 1, c1('combo')],
  storto: ['a', 'Tutto deve andare storto', 'Vinci una discesa in cui hai finito almeno uno scontro con 10 punti vita o meno.', 1, c1('storto')],

  conto: ['o', 'Il conto è pagato', 'Svuota la cantina: batti il boss del nono piano.', 1, M => si(M.vittorie)],
  inferno: ['o', 'L\'osteria di sotto', 'Arriva in fondo all\'Inferno e batti il boss.', 1, boss(5)],
  paradiso: ['o', 'La parte degli angeli', 'Arriva in cima al Paradiso e batti il boss.', 1, boss(7)],
  riapre: ['o', 'Nuova gestione', 'Prendi l\'ascensore e batti il boss della Riapertura.', 1, boss(8)],
  tutti: ['o', 'Tutti a tavola', 'Vinci una discesa con ogni personaggio.', Object.keys(PERSONAGGI).length, persone],
  aceto: ['o', 'Sa di aceto', 'Vinci ad Aceto, o più su.', 1, vinta(3, 4)],
  feccia: ['o', 'Uno di loro', 'Vinci alla difficoltà Feccia.', 1, vinta(4)],
  sete: ['o', 'Senza fiaschetta', 'Vinci una discesa senza bere mai.', 1, c1('sete')],
  build: ['o', 'Build perfetta', 'Batti il boss del nono piano, o uno più in là, con quattro mutazioni addosso.', 1, c1('build')],
  combina: ['o', 'La combinazione', 'In un solo scontro: stendi un nemico con un colpo solo, usa a tuo favore la regola del posto (il forno, la banda, le stalattiti, la campana) e vinci con meno di metà vita.', 1, c1('combina')],
  serio: ['o', 'Collezionista serio', 'Tieni 100 attrezzi trovati in cantina.', 100, attrezzi],
  mestiere: ['o', 'Maestro del mestiere', 'Porta un personaggio al terzo livello di maestria.', 1, M => si(Object.values(M.mae || {}).some(x => x.l > 2))],
  nessuno: ['o', 'Nessuno cade', 'Vinci una discesa in due senza che nessuno finisca a terra.', 1, c1('nessuno')],

  finto: ['b', 'Questo però sì', 'Trova un muro finto.', 1, c1('finto'), 1],
  ladro: ['b', 'Non si fa', 'Deruba un mercante.', 1, c1('ladro'), 1],
  firma: ['a', 'Firma qui', 'Fai un patto col Ragioniere.', 1, (M, c, P) => Math.max(c.firma || 0, si(P?.patti?.d)), 1],
  permesso: ['a', 'Con permesso', 'Accetta un dono dal Turnista.', 1, (M, c, P) => Math.max(c.permesso || 0, si(P?.patti?.a)), 1],
  prima: ['a', 'Ci siamo già visti', 'Batti il garzone che eri la volta prima.', 1, M => si(M.visti.nemici.prima > 0), 1],
  respiro: ['a', 'Ultimo respiro', 'Vinci uno scontro con 3 punti vita o meno.', 1, c1('respiro'), 1],
  coppia: ['a', 'Coppia fissa', 'Vinci una discesa con Ctrl+Z e la Primadonna.', 1, M => si(M.coppie?.['ctrlz+diva']), 1],
  parere: ['a', 'Secondo parere', 'Vinci una discesa con Dottor Innesto e Mastro Zolfo.', 1, M => si(M.coppie?.['dottore+zolfo']), 1],

  platino: ['p', 'Feccia fino in fondo', 'Prendi tutti gli altri trofei.', 0, null],
};
export const GRADI = { b: ['Bronzo', 'di bronzo', '#d79a5c'], a: ['Argento', 'd\'argento', '#cfdad8'], o: ['Oro', 'd\'oro', '#fbc447'], p: ['Platino', 'di platino', '#9fe8dc'] };
const PESO = { p: 3, o: 2, a: 1, b: 0 }, ALTRI = Object.keys(TROFEI).filter(id => id !== 'platino'), coppa = id => 'coppa' + TROFEI[id][0];
export const TOTALE = ALTRI.length; TROFEI.platino[3] = TOTALE;
const presi = M => M.tro?.p || {}, quantiPresi = M => ALTRI.filter(id => presi(M)[id] != null).length;
export const quanto = (M, id, P = null) => id === 'platino' ? quantiPresi(M) : presi(M)[id] != null ? TROFEI[id][3] : Math.min(TROFEI[id][3], TROFEI[id][4](M, M.tro?.c || {}, P) || 0);
// Guarda che cosa si è compiuto da poco. Restituisce i nomi nuovi, dal più piccolo al più grande.
export function controlla(M, P, quando = Date.now()) {
  const t = M.tro ||= { p: {}, c: {} }, c = t.c; if (P) for (const p of squadra(P)) for (const f of p.forme || []) if (!c.forme?.[f]) (c.forme ||= {})[f] = 1;
  const nuovi = ALTRI.filter(id => t.p[id] == null && quanto(M, id, P) >= TROFEI[id][3]).sort((a, b) => PESO[TROFEI[a][0]] - PESO[TROFEI[b][0]]); for (const id of nuovi) t.p[id] = quando;
  if (t.p.platino == null && quantiPresi(M) >= TOTALE) { t.p.platino = quando; nuovi.push('platino'); } return nuovi;
}
// Che cosa succede in uno scontro: la pagina passa qui ogni evento mentre lo racconta. L: gli appunti di questo scontro.
export function guardaEvento(e, vis, L, segna, massimo) {
  const f = e.i >= 0 ? vis?.foes?.[e.i] : null;
  if (e.t === 'ferita' && f && !e.curato) { if (e.hp <= 0 && f.hp >= f.max && f.hp > 0) { L.secco = 1; segna('secco'); } }
  else if (e.t === 'forno') { L.forno = 1; L.posto = 1; }
  else if (e.t === 'tempo' && e.ok) { L.banda = (L.banda || 0) + 1; L.posto = 1; massimo('banda', L.banda); }
  else if (e.t === 'crollo' && f) { L.posto = 1; segna('stal'); }
  else if (e.t === 'rintocco' && f) { L.posto = 1; segna('campana'); }
  else if (e.t === 'suona' && f || e.t === 'pesata' && !e.p) L.posto = 1;
  else if (e.t === 'fulmine' && f?.st?.bagnato > 0) segna('piove');
  else if (e.t === 'combo') segna('combo');
  else if (e.t === 'aterra') L.aterra = 1;
}
export function guardaVittoria(P, g, turno, persa, L, T, segna, massimo) { // prima che lo scontro vinto curi qualcuno. persa: quanta vita se n'è andata; T: gli appunti della discesa
  const S = squadra(P).filter(p => p.hp > 0), n = Math.min(...S.map(p => p.hp)), sotto = squadra(P).every(p => p.hp * 2 < p.hpMax), grosso = g.tipo === 'boss';
  segna('vinti'); massimo('botta', Math.max(...squadra(P).map(p => p.stat?.record || 0))); if (!persa) segna(grosso ? 'bossNetto' : 'netto'); if (!persa && grosso) segna('netto'); if (n <= 10) { segna('piedi'); T.stretto = 1; } if (n <= 3) segna('respiro');
  if (L.forno) segna('caldo'); if (grosso && sotto) segna('meta'); if (g.tipo === 'elite' && turno <= 2) segna('svelto'); if (L.secco && L.posto && sotto) segna('combina'); if (L.aterra) T.aterra = 1;
  if (grosso && P.piano >= 9 && squadra(P).some(p => (p.forme || []).length >= 4)) segna('build');
}
export function guardaFine(P, ce, T, segna) { if (!ce) return; if (T.stretto) segna('storto'); if (T.da0 && !T.bevute) segna('sete'); if (T.da0 && squadra(P).length > 1 && !T.aterra) segna('nessuno'); }

// ================= PAGINA =================
export function trofei({ S, azioni, foglio, esc, ico, prova, avviso }) {
  let L = {}, prima = null, scheda = 'fare'; const appunti = () => { const P = radice(S.P); return P ? P.tro ||= {} : {}; };
  const segna = (k, n = 1) => { if (prova() || !S.M) return; const t = S.M.tro ||= { p: {}, c: {} }; t.c[k] = (t.c[k] || 0) + n; }, massimo = (k, n) => { if (prova() || !S.M) return; const t = S.M.tro ||= { p: {}, c: {} }; if (n > (t.c[k] || 0)) t.c[k] = n; };
  const guarda = () => { // la prima volta raccoglie in silenzio quelli che erano già tuoi, e lo dice una volta sola
    if (prova() || !S.M) return; const vecchia = !S.M.tro && S.M.garzoni > 0, l = controlla(S.M, radice(S.P), vecchia ? 0 : undefined); if (!l.length) return;
    if (vecchia) { prima = l.length; avviso([{ tro: 'gia', n: l.length }]); return; } if (S.P) (appunti().presi ||= []).push(...l); avviso(l.map(id => ({ tro: id })));
  };
  const persa = P => squadra(P).reduce((a, p) => a + (p.stat?.subiti || 0), 0);
  const data = t => t ? new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }) : 'da prima';
  const riga = (M, id, P) => { const [g, n, t, q] = TROFEI[id], preso = presi(M)[id], k = quanto(M, id, P); return `<div class="trofeo ${preso != null ? 'preso' : ''}" style="--g:${GRADI[g][2]}">${ico(coppa(id), 48)}<div><b>${esc(n)}</b><p>${esc(t)}</p>${preso != null ? `<small>${GRADI[g][0]}, ${data(preso)}</small>` : q > 1 ? `<div class="passi"><i style="width:${100 * k / q}%"></i><span>${k} su ${q}</span></div>` : ''}${preso == null ? `<small>${GRADI[g][0]}</small>` : ''}</div></div>`; };
  azioni.trofei = q => {
    if (['fare', 'presi'].includes(q)) scheda = q; const M = prova() || S.M, P = prova() ? null : radice(S.P), p = presi(M), n = quantiPresi(M), quota = g => { const l = ALTRI.filter(id => TROFEI[id][0] === g); return `<span style="color:${GRADI[g][2]}">${ico('coppa' + g, 32)}${l.filter(id => p[id] != null).length}/${l.length}</span>`; };
    const mancano = ALTRI.filter(id => p[id] == null), noti = mancano.filter(id => !TROFEI[id][5]), segreti = mancano.filter(id => TROFEI[id][5]), a = id => TROFEI[id][3] > 1 ? quanto(M, id, P) / TROFEI[id][3] : 0;
    noti.sort((x, y) => PESO[TROFEI[x][0]] - PESO[TROFEI[y][0]] || a(y) - a(x)); const fatti = ALTRI.filter(id => p[id] != null).sort((x, y) => p[y] - p[x] || PESO[TROFEI[y][0]] - PESO[TROFEI[x][0]]);
    const buio = segreti.length ? `<div class="trofeo buio"><div class="coppe">${segreti.map(id => ico(coppa(id), 32)).join('')}</div><div><b>${segreti.length === 1 ? 'Un segreto' : `${segreti.length} segreti`}: ???</b><p>Che cosa serve non te lo dice nessuno. Quando succede, lo scopri.</p></div></div>` : '';
    foglio(`<h2>I trofei</h2>${prova() ? '<p class="nota">Questi sono quelli della tua partita vera. Nella stanza di prova non se ne prendono.</p>' : ''}<div class="trofeo platino ${p.platino != null ? 'preso' : ''}" style="--g:${GRADI.p[2]}">${ico('coppap', 48)}<div><b>${esc(TROFEI.platino[1])}</b><p>${p.platino != null ? 'Li hai presi tutti. Non c\'è più niente, lì sotto. Forse.' : esc(TROFEI.platino[2])}</p><div class="passi"><i style="width:${100 * n / TOTALE}%"></i><span>${n} su ${TOTALE}, ${Math.floor(100 * n / TOTALE)}%</span></div></div></div><div class="quote">${['b', 'a', 'o'].map(quota).join('')}</div>
    <div class="righe tre">${[['fare', `Da prendere (${mancano.length})`], ['presi', `Presi (${fatti.length})`]].map(([k, t]) => `<button class="tasto ${k === scheda ? '' : 'piano'}" data-a="trofei:${k}">${t}</button>`).join('')}</div>
    <div class="trofei">${scheda === 'presi' ? fatti.map(id => riga(M, id, P)).join('') || '<p class="nota">Ancora nessuno. Il primo arriva appena scendi.</p>' : noti.map(id => riga(M, id, P)).join('') + buio || '<p class="nota">Non ne manca nessuno.</p>'}</div><div class="piede"><button class="tasto piano" data-a="tornaOsteria">Indietro</button></div>`);
  };
  return {
    segna: (k, n) => { segna(k, n); guarda(); }, guarda, evento: e => guardaEvento(e, S.vis, L, segna, massimo),
    parte: () => { appunti().da0 = 1; }, scontro: (P, nuovo) => { L = {}; if (nuovo) appunti().sub = persa(radice(P)); }, bevuto: () => { appunti().bevute = 1; },
    vinto: (P, g, b) => { const R = radice(P), T = appunti(); guardaVittoria(R, g, b.L?.turno ?? b.turno, T.sub == null ? 1 : persa(R) - T.sub, L, T, segna, massimo); L = {}; guarda(); }, fine: (P, ce) => { guardaFine(radice(P), ce, radice(P).tro || {}, segna); guarda(); },
    quota: () => { const M = prova() || S.M; return `${quantiPresi(M)} su ${TOTALE}`; },
    presi: P => { const l = [...(radice(P).tro?.presi || [])].sort((a, b) => PESO[TROFEI[b][0]] - PESO[TROFEI[a][0]]); return l.length ? `<h3>${l.length === 1 ? 'Un trofeo, in questa discesa' : `${l.length} trofei, in questa discesa`}</h3><div class="presi">${l.map(id => `<span>${ico(coppa(id), 32)}${esc(TROFEI[id][1])}</span>`).join('')}</div>` : ''; },
    // l'avviso in alto: uno solo anche se ne arrivano tre insieme. Durante lo scontro è più corto
    scritta: (l, corto) => { if (l[0] === 'gia') return `${ico('coppao', 48)}<div><b>Ci sono i trofei</b><span>${prima === 1 ? 'Uno era già tuo' : `${prima} erano già tuoi`}: tocca Trofei per vederli.</span></div>`; const id = l.at(-1), [g, n, t] = TROFEI[id];
      return `${ico(coppa(id), corto ? 32 : 48)}<div><b style="color:${GRADI[g][2]}">${l.length > 1 ? `${l.length} trofei` : `Trofeo ${GRADI[g][1]}`}</b><span>${l.length > 1 ? l.map(x => esc(TROFEI[x][1])).join(', ') : esc(n) + (corto ? '' : `: ${esc(t[0].toLowerCase() + t.slice(1))}`)}</span></div>`; },
  };
}
