// La stanza di prova: si apre toccando cinque volte il titolo. Ha una partita sua, quella vera non si muove.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { PERSONAGGI } from './personaggi.js';
import { RICETTE } from './ricette.js';
import { NEMICI, GRUPPI, ELITE, BOSS } from './nemici.js';
import { LUOGHI, SEGUITO } from './luoghi.js';
import { ATL } from './atlante.js';
import { disegnaSu } from './vista.js';
import { squadra } from './due.js';
import { luogo } from './luoghi.js';
import { coppiaDi } from './indue.js';
import { punta, quale, famiglie, conteggio, servono, FORME, FAM as OTTO, rami, CHIAVI } from './forme.js';
import { DONI, SPIRITI } from './spiriti.js';
import { CIMELI, spiega as diCimelio } from './cimeli.js';
import { PEZZI } from './pezzi.js';
import { aggancia } from './motore.js';
import { ico, esc, colora, adesso } from './testi.js';
import { REGOLE, VERSIONE } from './regole.js';
import { RUOLI, SCAFFALI, ruoliDi, grado } from './ruoli.js';
import { palco } from './scheda3d.js';
import { patti } from './patti.js';
import { QUI as CAMPANILE } from './campanile.js';
import { QUI as INFERNO } from './inferno.js';
import { QUI as PARADISO } from './paradiso.js';
import { QUI as RIAPERTURA } from './riapertura.js';

// Attrezza qualcuno come chi arriva davvero a quel piano, con le cose che stanno bene insieme. A parità di personaggio, piano e nemico è sempre uguale: così le prove si confrontano.
const PUNTA = { garzone: 'brace', diva: 'sete', dottore: 'bottaio', zolfo: 'brina', ctrlz: 'lampo', tempera: 'muffa', lampionaio: 'brace', custode: 'bottaio', cartomante: 'topo', astrologo: 'lampo', sarta: 'bottaio' };
const fisso = (...c) => { let h = 7; for (const x of c.join('.')) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h % 1e6; };
export function attrezza(P, piano = 7, strada) {
  if (strada) P.strada = strada; P.noti ||= P.spiriti.slice(); if (!P.punta) punta(P, PUNTA[P.chi] || 'brace');
  const z = Math.floor((piano - 1) / 3), T = Object.keys(ARMI[P.arma.id].mod).filter(m => !(P.arma.tec && ARMI[P.arma.id].mod[m].t1)), R = o => o.r ?? 0, voto = o => R(o) + famiglie(o.k, o.id).reduce((s, f) => s + (f === P.punta || (conteggio(P)[f] || 0) >= 2 ? 2 : 0.4), 0) + (o.sost ? -1 : 0), meglio = l => [...l].sort((a, b) => voto(b) - voto(a))[0];
  P.hpMax = 70 + z * 12; P.liv = G.livelloTipico(piano) + (z > 2 ? 3 : 0); P.exp = 0; P.arma = { id: P.arma.id, lv: z > 2 ? 6 : z + 1, mod: T.slice(0, z + 1) }; P.mano = { id: P.mano.id, lv: z }; if (!P.incanto) P.incanto = { id: 'acciarino', lv: z }; P.vite = 1; P.fiasca = { n: 1 + z, max: 1 + z }; P.ruolo = P.liv >= REGOLE.ascesa.livello ? P.ruolo || ruoliDi(P.chi)[fisso(P.chi, piano) % 3] : null; P.daSalire = []; if (P.chi === 'dottore') P.innesti = ['serie', 'ratto', 'botte', 'talpa', 'ragna'].filter(x => PEZZI[x]).slice(0, 2 + z);
  for (let k = 0; k < [3, 6, 8, 18][z]; k++) { P.piano = Math.min(piano, 1 + Math.floor(k / 2)); const l = G.offriDoni(P, quale(P, P.Rb), 3, 1).filter(o => o.k === 'dono' || o.k === 'cimelio'); if (l.length) G.applica(P, meglio(l)); }
  for (let k = 0; k < [3, 7, 12, 26][z]; k++) { const l = G.offriCimeli(P, 2).filter(o => o.k === 'cimelio'); if (l.length) G.applica(P, meglio(l)); }
  P.appena = []; P.arrivati = []; P.piano = piano; P.hp = P.hpMax; P.oro = 70; P.cerca = 1; G.entraPiano(P); return P;
}
function tutto(M) { // nella stanza di prova è già tutto sbloccato
  for (const T of [ARMI, MANI, INCANTI]) for (const id in T) { M.visti.armi[id] = 1; if (id !== 'coperchio') M.sblocchi[id] = 1; } for (const id in ARMI) M.maestria[id] = 1; M.mae = Object.fromEntries(Object.keys(PERSONAGGI).map(id => [id, { x: REGOLE.maestria.livelli[2] }]));
  if (!M.scaffali || !Object.keys(M.scaffali).length) { M.scaffali = {}; M.tappi = Math.max(M.tappi, 300); } M.ricette = Object.keys(RICETTE); for (const id in PERSONAGGI) if (id !== 'garzone') M.liberi[id] = 1; M.garzoni ||= 1; M.consigli = { ...M.consigli, passi: 1, lotta: 1 }; M.spiriti = ['brace', 'muffa', 'brina', 'bottaio', 'lampo', 'sete', 'eco', 'topo', 'pioggia', 'vento'];
}
export function apri(gioco, salva) {
  const { S, azioni, combatti, entra, foglio, prendiPartita, osteria } = gioco;
  const vai = () => { S.stato = 'osteria'; osteria(S.frase); };
  if (!salva.inProva()) { const d = salva.entraProva(); tutto(d.M); S.M = d.M; prendiPartita(d.P); S.frase = 'Qui provi quello che vuoi. La tua partita vera resta dov\'è.'; vai(); }
  const garzone = (piano, strada) => { S.P = attrezza(G.nuovaPartita(S.M, { chi: 'garzone', arma: 'falcetto', seme: fisso('garzone', piano) }), piano, strada); return S.P; };
  const davanti = ev => { // si mette a due passi da un incontro (o dalle scale), girato verso di lui
    const P = S.P, m = P.mappa, k = m.cose.find(c => ['scale', 'porta'].includes(ev) ? c.t === ev : c.ev === ev), D = [[0, -1], [1, 0], [0, 1], [-1, 0]], libero = (x, y) => m.c[y * m.w + x] === 0 && !m.guardie.some(g => !g.fatta && g.x === x && g.y === y) && !m.cose.some(c => c.x === x && c.y === y);
    let posto = null; for (let d = 0; d < 4 && k; d++) { const x = k.x - D[d][0], y = k.y - D[d][1]; if (!libero(x, y)) continue; const x2 = x - D[d][0], y2 = y - D[d][1]; posto = libero(x2, y2) ? { x: x2, y: y2, d } : posto || { x, y, d }; }
    if (posto) P.pos = posto; entra(true);
  };
  const porta = v => { const P = S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'porta', v) }), 5); for (const id of v === 'd' ? ['pt_corna', 'pt_calice'] : ['gr_aureola', 'gr_piuma']) G.applica(P, { k: 'cimelio', id }); P.appena = []; const q = patti(P); q[v] = 2; q.r = v === 'd' ? 95 : 0; q.b = v === 'a' ? 95 : 0; for (const g of P.mappa.guardie) g.fatta = 1; for (let k = 0; k < 40 && !G.porta(P); k++) { P.mappa.porta = null; q.r = v === 'd' ? 95 : 0; q.b = v === 'a' ? 95 : 0; } davanti('porta'); };
  const coppia = (piano, strada) => { // due attrezzati, ognuno con un po' meno roba di chi scende da solo
    const c = coppiaDi(S.M) || ['ctrlz', 'diva'], P = S.P = G.nuovaPartita(S.M, { chi: c[0], due: c[1], seme: fisso(...c, piano) }); for (const p of squadra(P)) { attrezza(p, piano, strada); const n = p.doni.length, m = p.cimeli.length; p.doni = p.doni.slice(0, Math.ceil(n * 0.6)); p.cimeli = p.cimeli.slice(0, Math.ceil(m * 0.6)); p.appena = []; aggancia(p); } P.manca = []; P.cerca = 0; G.entraPiano(P); return P; };
  const SCENE = {
    due: ['La discesa in due', 'Piano 5, già attrezzati. La coppia è quella di «Scegli chi provare»: se non ne hai scelta una, scendono Ctrl+Z e la Primadonna', () => { coppia(5, [0, 3, 1]); entra(true); }],
    doppi: ['In due contro due boss', 'Si comincia subito. Ogni volta cambiano il piano (3, 6 o 9) e i due boss', () => { const k = Math.random() * 3 | 0, P = coppia([3, 6, 9][k], [null, [0, 3 + (Math.random() * 2 | 0), 1], [0, 4, 2]][k]); const B = BOSS[luogo(P)], a = Math.random() * B.length | 0; entra(false); combatti({ ids: [B[a], B[(a + 1) % B.length]], tipo: 'boss', premio: { t: 'boss' }, x: -9, y: -9 }); }],
    rossa: ['La porta rossa', 'Piano 5, con il personaggio che hai scelto: le scale sono libere e la porta del Ragioniere è aperta. Hai già due cose sue: con la terza diventi un Povero Diavolo', () => porta('d')],
    bianca: ['La porta bianca', 'Piano 5, come sopra, ma dietro c\'è il Turnista. Con la terza cosa sua diventi un Angelo in prova', () => porta('a')],
    porte: ['Incontri che spostano le porte', 'Piano 5: tutti gli incontri del piano sono di quelli nuovi. A ogni ingresso cambiano', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: Math.random() * 1e6 | 0 }), 5); const l = ['mendicante', 'ferito', 'gabbia', 'debiti', 'coro'].sort(() => Math.random() - 0.5); for (const c of S.P.mappa.cose) if (c.t === 'altare') c.ev = l.shift() || c.ev; davanti(S.P.mappa.cose.find(c => c.t === 'altare')?.ev); }],
    bivio: ['Vai al bivio', 'Fine del piano 3, con il personaggio che hai scelto: da qui si va nella Fornace o alla Festa', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'bivio') }), 4); S.P.piano = 3; G.entraPiano(S.P); for (const g of S.P.mappa.guardie) if (g.tipo === 'boss') g.fatta = 1; davanti('scale'); }],
    grotte: ['Scendi nelle Grotte', 'Piano 7, già attrezzato, con il personaggio che hai scelto: la stalattite, i nemici e gli incontri di laggiù', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'grotte') }), 7, [0, 3, 1]); entra(true); }],
    fosse: ['Scendi nelle Fosse', 'Piano 7, già attrezzato, con il personaggio che hai scelto: la campana, i nemici e gli incontri di laggiù', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'fosse') }), 7, [0, 4, 2]); entra(true); }],
    inferno: ['Scendi all\'Inferno', 'Piano 10, già attrezzato e con due patti firmati: la rata, i nemici e gli incontri di laggiù', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'inferno') }), 10, [0, 3, 1, INFERNO]); S.P.giaVinta = 1; S.P.battuto = 'cecita'; patti(S.P).d = 2; entra(true); }],
    traguardo: ['La fine del piano 9', 'Con il personaggio che hai scelto: il boss è battuto. Si torna su, o si scende all\'Inferno', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'traguardo') }), 9, [0, 3, 1]); S.P.giaVinta = 1; S.P.battuto = 'cecita'; patti(S.P).d = 1; for (const g of S.P.mappa.guardie) g.fatta = 1; davanti('scale'); }],
    campanile: ['Sali sul Campanile', 'Piano 7, già attrezzato, con il personaggio che hai scelto: il vento, i nemici e gli incontri di lassù', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'campanile') }), 7, [0, 4, CAMPANILE]); entra(true); }],
    paradiso: ['Sali in Paradiso', 'Piano 10, già attrezzato e con due doni degli angeli: la bilancia, i nemici e gli incontri di lassù', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'paradiso') }), 10, [0, 4, CAMPANILE, PARADISO]); S.P.giaVinta = 1; S.P.battuto = 'orologio'; patti(S.P).a = 2; entra(true); }],
    ascensore: ['Prendi l\'ascensore', 'Piano 1994 della Riapertura, già attrezzato, con il personaggio che hai scelto. La grafica migliora a ogni piano', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'riapertura') }), 10, [0, 3, 1, RIAPERTURA]); S.P.giaVinta = 1; S.P.battuto = 'cecita'; entra(true); }],
    oggi: ['L\'ultimo piano dell\'ascensore', 'Piano Oggi, già attrezzato: la grafica nuova, e in fondo il boss', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'oggi') }), 12, [0, 3, 1, RIAPERTURA]); S.P.giaVinta = 1; S.P.battuto = 'cecita'; entra(true); }],
    forma: ['A un passo dalla mutazione', 'Piano 2, con il garzone: hai già tre cose di Fuoco. Batti il primo nemico, prendi la quarta e scegli la strada: Tizzone o Forno a legna', () => {
      const P = garzone(2); P.doni = []; P.cimeli = []; P.forme = []; P.appena = []; P.incanto = null; P.punta = null; P.spiriti = ['brace', ...P.spiriti.filter(s => s !== 'brace')].slice(0, 5);
      for (const o of [{ k: 'dono', id: 'brace_colpo', r: 1 }, { k: 'dono', id: 'brace_1', r: 1 }, { k: 'cimelio', id: 'polvere' }]) G.applica(P, o);
      const m = P.mappa, g = m.guardie.filter(g => g.tipo === 'normale').sort((a, b) => Math.abs(a.x - P.pos.x) + Math.abs(a.y - P.pos.y) - Math.abs(b.x - P.pos.x) - Math.abs(b.y - P.pos.y))[0]; g.premio = { t: 'spirito', sp: 'brace' };
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], libero = (x, y) => m.c[y * m.w + x] === 0 && !m.guardie.some(q => q.x === x && q.y === y) && !m.cose.some(q => q.x === x && q.y === y);
      const da = D.map(([a, b], d) => ({ x: g.x - a * 2, y: g.y - b * 2, x1: g.x - a, y1: g.y - b, d })).filter(q => libero(q.x, q.y) && libero(q.x1, q.y1)); if (da.length) P.pos = { x: da[0].x, y: da[0].y, d: da[0].d }; entra(true);
    }],
    alambicco: ['Vai all\'alambicco', 'Piano 5, già attrezzato: da qui si libera Mastro Zolfo', () => { const P = garzone(5); P.manca = ['zolfo']; P.doni = []; for (const id of ['brace_colpo', 'lampo_colpo', 'brina_colpo']) G.applica(P, { k: 'dono', id, r: 2 }); G.entraPiano(P); const k = P.mappa.cose.find(c => c.t === 'altare' && !c.via) || P.mappa.cose.find(c => ['fontana', 'mercante', 'arrotino'].includes(c.t)); k.t = 'altare'; k.ev = 'alambicco'; davanti('alambicco'); }],
    lettino: ['Vai dal dottore', 'Piano 5, già attrezzato: da qui si libera il Dottor Innesto', () => { const P = garzone(5); P.stat.duri = 2; P.ultimi = ['talpa', 'botte', 'ragna']; P.manca = ['dottore']; G.entraPiano(P); davanti('lettino'); }],
    tela: ['Vai alla signora nel quadro', 'Piano 5, già attrezzato, con due quadri già dritti: da qui si libera Madama Tempera', () => { const P = garzone(5); P.quadri = 2; P.manca = ['tempera']; G.entraPiano(P); davanti('tela'); }],
    server: ['Vai alla stanza dei server', 'Piano 5, già attrezzato, con due muri già rotti: da qui si libera Ctrl+Z', () => { const P = garzone(5); P.vittorie = 1; P.glitch = 2; P.manca = ['ctrlz']; G.entraPiano(P); davanti('server'); }],
    tavolino: ['Vai al tavolino', 'Piano 5, già attrezzato, dopo tre scontri di fila senza un graffio: da qui si libera la Cartomante', () => { const P = garzone(5); P.puliti = 3; P.manca = ['cartomante']; G.entraPiano(P); davanti('tavolino'); }],
    fondopozzo: ['Vai al pozzo asciutto', 'Piano 7, già attrezzato: da qui si libera l\'Astrologo', () => { const P = garzone(7); P.manca = ['astrologo']; G.entraPiano(P); davanti('fondopozzo'); }],
    macchina: ['Vai dove qualcuno cuce', 'Piano 5, già attrezzato e già mutato: da qui si libera la Sarta', () => { const P = garzone(5); if (!P.forme.length) P.forme = ['brace']; P.manca = ['sarta']; G.entraPiano(P); davanti('macchina'); }],
    viaspenta: ['Vai alla via senza luci', 'Piano 4, già attrezzato, dopo quattro candele spente: da qui si libera il Lampionaio', () => { const P = garzone(4); P.spente = 4; P.manca = ['lampionaio']; G.entraPiano(P); davanti('viaspenta'); }],
    portachiusa: ['Vai alla porta chiusa', 'Piano 7, già attrezzato, dopo cinque forzieri aperti: da qui si libera la Custode delle Chiavi', () => { const P = garzone(7); P.aperti = 5; P.manca = ['custode']; G.entraPiano(P); davanti('portachiusa'); }],
    muro: ['Vai al muro di Nana', 'Piano 7, già attrezzato: da qui si libera la Primadonna', () => { const P = garzone(7); P.nana = 1; P.manca = ['diva']; G.entraPiano(P); davanti('muro'); }],
  };
  azioni.prova = () => foglio(`<div class="spazio"></div><h2>Stanza di prova</h2><p>Qui è tutto sbloccato. La tua partita vera è al sicuro: quando esci la ritrovi com'era. Che cosa ti sei portato lo vedi nella Scheda.</p><p class="nota">Versione del ${VERSIONE}</p><div class="opz"><button class="tasto" data-a="prepara">Scegli chi provare<small>Adesso: ${PERSONAGGI[S.M.chi]?.n || PERSONAGGI.garzone.n}. Tutti i personaggi, le armi e le Tecniche</small></button><button class="tasto" data-a="provaNemici">Scegli chi affrontare<small>Tutti i boss e i nemici. Parti attrezzato come chi arriva lì, sempre allo stesso modo</small></button><button class="tasto" data-a="camerino">Il camerino<small>Metti e togli doni, cimeli e mutazioni, e guarda come cambi. Poi ci giochi</small></button>${Object.entries(SCENE).map(([k, [n, e]]) => `<button class="tasto" data-a="provaScena:${k}">${n}<small>${e}</small></button>`).join('')}</div><button class="tasto forte" data-a="esciProva">Torna alla partita vera</button><button class="tasto piano" data-a="tornaOsteria">Indietro</button><div class="spazio"></div>`);
  azioni.provaScena = k => SCENE[k][2]();
  // Il camerino: metti e togli quello che vuoi, e guarda subito che cosa ti succede addosso.
  let armadio = 'topo'; const FAM = [...Object.keys(SPIRITI), ...Object.keys(FORME).filter(f => FORME[f].di === 'via'), 'altro'], veste = giro => palco(document.querySelector('#foglio .palco .qui'), S.P, { quieto: gioco.vista.quieto, giro, nome: 'Il camerino', riserva: '<p class="nota">La figura non arriva: controlla la rete.</p>' });
  const roba = f => [...Object.keys(DONI).filter(id => f === 'altro' ? DONI[id].duo : DONI[id].sp === f).map(id => ['dono', id, DONI[id].n, DONI[id].t(adesso(S.P, id, 1)), 'b_' + (DONI[id].sp || DONI[id].duo[0])]), ...Object.keys(CIMELI).filter(id => (!CIMELI[id].di || CIMELI[id].di === S.P.chi) && (f === 'altro' ? !famiglie('cimelio', id).length : famiglie('cimelio', id).includes(f))).map(id => ['cimelio', id, CIMELI[id].n, diCimelio(id, S.P), id])];
  const COSA = { brucia: 'Brucia', muffa: 'Muffa', gelo: 'Gelo', fulmine: 'un fulmine', eco: 'un\'eco', bagnato: 'Bagnato', folata: 'Folata' }, fonte = s => DONI[G.FONTI[s][0]].n;
  const appeso = () => { const P = S.P, ha = (k, id) => k === 'dono' ? P.doni.some(d => d.id === id) : P.cimeli.includes(id), F = FORME[armadio]; const riga = ([k, id, n, t, i]) => `<button data-a="indossa:${k}:${id}" aria-pressed="${ha(k, id)}">${ico(i, 32)}<span><b>${esc(n)}</b><small>${colora(t)}</small>${k === 'dono' && DONI[id].serve && !G.serveOk(P, DONI[id]) ? `<small class="male">Da solo non scatta: gli serve qualcosa che dà ${colora(COSA[DONI[id].serve])}, come ${esc(fonte(DONI[id].serve))}</small>` : ''}${k === 'cimelio' && CHIAVI[id] ? `<small class="chiaveC">Chiave: porta a ${esc(FORME[CHIAVI[id]].n)}</small>` : ''}</span></button>`, R = roba(armadio), sez = (k, n) => { const l = R.filter(x => x[0] === k); return l.length ? `<h3>${n}</h3><div class="appesi">${l.map(riga).join('')}</div>` : ''; };
    return `${F ? `<div class="righe">${(OTTO.includes(armadio) ? rami(armadio) : [armadio]).map(r => `<button class="tasto ${P.forme.includes(r) ? 'forte' : 'piano'}" data-a="indossa:forma:${r}" aria-pressed="${P.forme.includes(r)}">${P.forme.includes(r) ? `Sei: ${esc(FORME[r].n)}` : `Diventa ${esc(FORME[r].n)}`}</button>`).join('')}</div>` : ''}${F?.di === 'via' ? '<p class="nota">Questa non cresce con la famiglia: le sue cose sono poche, e ne bastano tre.</p>' : ''}${sez('dono', 'Doni')}${sez('cimelio', 'Oggetti')}`; };
  azioni.camerino = () => {
    if (!S.P) S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, 'camerino') }), 2); else if (S.M.chi && S.P.chi !== S.M.chi) cambiaChi(S.M.chi); const P = S.P; P.noti ||= P.spiriti.slice(); if (S.stato !== 'osteria') S.stato = 'osteria';
    foglio(`<div class="palco"><div class="qui"></div><div class="chie"><h2>Il camerino</h2><p>${esc(PERSONAGGI[P.chi].n)}</p></div><button class="tasto piano cambia" data-a="altroChi">Cambia personaggio</button></div><div class="sopra2"><div class="mestiere">${ruoliDi(P.chi).map(id => `<button data-a="mestiere:${id}" aria-pressed="${P.ruolo === id}" style="--f:${RUOLI[id].col}">${ico('r_' + id, 32)}<b>${esc(RUOLI[id].n)}</b></button>`).join('')}</div><div class="lingue fitte">${FAM.map(f => `<button data-a="armadio:${f}" aria-pressed="${f === armadio}" aria-label="${f === 'altro' ? 'Tutto il resto' : esc(FORME[f].n)}">${f === 'altro' ? 'Altro' : ico((FORME[f].di ? 'f_' : 'b_') + f, 32)}</button>`).join('')}</div></div><div class="dentro">${appeso()}</div><div class="righe chiudi"><button class="tasto piano" data-a="spoglia">Togli tutto</button><button class="tasto" data-a="cosi">Gioca così<small>dal piano −${dove(P)}</small></button><button class="tasto piano" data-a="prova">Indietro</button></div>`, { f3d: 1 }); veste(-0.35);
  };
  const ripassa = () => { const q = document.querySelector('#foglio .dentro'), y = q.scrollTop; q.innerHTML = appeso(); q.scrollTop = y; const g = document.querySelector('#foglio [data-a="cosi"] small'); if (g) g.textContent = `dal piano −${dove(S.P)}`; document.querySelectorAll('#foglio .lingue button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'armadio:' + armadio)); };
  // Stesso guardaroba, altra persona: doni e mutazioni restano, gli oggetti solo suoi no
  const cambiaChi = chi => { const V = S.P; S.M.chi = chi; const P = S.P = attrezza(G.nuovaPartita(S.M, { chi, seme: fisso(chi, 'camerino') }), 2); P.doni = V.doni; P.forme = V.forme.filter(f => !FORME[f].di || FORME[f].di === 'via'); P.cimeli = V.cimeli.filter(c => !CIMELI[c].di); P.appena = []; aggancia(P); gioco.salvaP?.(); };
  azioni.mestiere = id => { const P = S.P; P.ruolo = P.ruolo === id ? null : id; if (P.ruolo) P.liv = Math.max(P.liv, REGOLE.ascesa.livello); aggancia(P); gioco.salvaP?.(); document.querySelectorAll('#foglio .mestiere button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'mestiere:' + P.ruolo)); veste(); };
  azioni.altroChi = () => { const C = Object.keys(PERSONAGGI); cambiaChi(C[(C.indexOf(S.P.chi) + 1) % C.length]); azioni.camerino(); };
  azioni.armadio = f => { armadio = f; ripassa(); document.querySelector('#foglio .dentro').scrollTop = 0; };
  azioni.indossa = (k, id) => { const P = S.P; if (k === 'forma') P.forme = P.forme.includes(id) ? P.forme.filter(x => x !== id) : [...P.forme.filter(x => !OTTO.some(f => rami(f).includes(id) && rami(f).includes(x))), id]; else if (k === 'dono') { const s = DONI[id].slot; P.doni = P.doni.some(d => d.id === id) ? P.doni.filter(d => d.id !== id) : [...P.doni.filter(d => !s || DONI[d.id].slot !== s), { id, r: 1, l: 0 }]; } else P.cimeli = P.cimeli.includes(id) ? P.cimeli.filter(x => x !== id) : [...P.cimeli, id]; P.appena = []; aggancia(P); gioco.salvaP?.(); ripassa(); veste(); };
  azioni.spoglia = () => { const P = S.P; P.doni = []; P.cimeli = []; P.forme = []; P.appena = []; aggancia(P); ripassa(); veste(); };
  const dove = P => { const n = P.doni.length + P.cimeli.length; return n < 6 ? 2 : n < 10 ? 5 : 8; }; // con tanta roba addosso il secondo piano finisce prima di cominciare
  azioni.cosi = () => { const P = S.P, z = Math.floor((dove(P) - 1) / 3); P.piano = dove(P); P.liv = Math.max(P.liv, G.livelloTipico(P.piano)); P.arma.lv = Math.max(P.arma.lv || 0, z + 1); P.hpMax = Math.max(P.hpMax, 70 + z * 12); P.sospeso = P.scontro = null; P.hp = P.hpMax; G.entraPiano(P); aggancia(P); entra(true); };
  azioni.provaNemici = () => { // tutti in fila, un tocco e sei lì davanti
    const T = [0, 3, 1, 4, 2].concat(CAMPANILE, INFERNO, PARADISO, RIAPERTURA).map(l => [LUOGHI[l].n, l]), bot = id => `<button data-a="provaNemico:${id}" aria-label="${NEMICI[id].n}"><canvas width="${ATL.nemici[id][2]}" height="${ATL.nemici[id][3]}" data-n="${id}" style="max-width:56px;max-height:56px"></canvas></button>`;
    foglio(`<h2>Chi affronti?</h2><p class="nota">La difficoltà è quella che hai scelto. A Feccia i nemici ragionano.</p><h3>In fondo a tutto</h3><div class="griglia">${bot('fondo')}</div>${T.map(([n, z]) => `<h3>${n}</h3><p class="nota">Boss e nemici duri</p><div class="griglia">${[...BOSS[z], ...new Set(ELITE[z].flat())].map(bot).join('')}</div><p class="nota">Gli altri</p><div class="griglia">${[...new Set(GRUPPI[z].flatMap(g => g[0]))].map(bot).join('')}</div>`).join('')}<div class="piede"><button class="tasto piano" data-a="prova">Indietro</button></div>`);
    document.querySelectorAll('#foglio canvas[data-n]').forEach(c => disegnaSu(c, 'nemici', c.dataset.n, 0));
  };
  azioni.provaNemico = id => {
    if (id === 'fondo') { S.M.diff = REGOLE.difficolta.length - 1; S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, id) }), 9, [0, 3, 1]); entra(false); return combatti({ ids: ['fondo'], tipo: 'boss', premio: { t: 'boss' }, x: -9, y: -9 }); }
    const z = LUOGHI.findIndex((L, z) => [...BOSS[z], ...ELITE[z].flat(), ...GRUPPI[z].flatMap(g => g[0])].includes(id)), tipo = BOSS[z].includes(id) ? 'boss' : ELITE[z].flat().includes(id) ? 'elite' : 'normale';
    const ids = tipo === 'boss' ? [id] : tipo === 'elite' ? ELITE[z].find(l => l.includes(id)) : GRUPPI[z].map(g => g[0]).filter(l => l.includes(id)).sort((a, b) => new Set(a).size - new Set(b).size || b.length - a.length)[0];
    S.P = attrezza(G.nuovaPartita(S.M, { seme: fisso(S.M.chi, id) }), (z === 0 ? 0 : z === INFERNO || z === PARADISO || z === RIAPERTURA ? 9 : z >= 3 && z < 5 ? 3 : 6) + (tipo === 'boss' ? 3 : 2), z === CAMPANILE ? [0, 4, z] : z === INFERNO ? [0, 3, 1, z] : z === PARADISO ? [0, 4, CAMPANILE, z] : z === RIAPERTURA ? [0, 3, 1, z] : z ? [0, z >= 3 ? z : z === 1 ? 3 : 4, z >= 3 ? SEGUITO[z] : z] : null); entra(false); combatti({ ids: [...ids], tipo, premio: { t: { boss: 'boss', elite: 'modifica' }[tipo] || 'exp' }, x: -9, y: -9 });
  };
  azioni.esciProva = () => { const d = salva.esciProva(); S.M = d.M; prendiPartita(d.P); S.frase = null; S.foglio = null; vai(); };
  azioni.prova();
}
