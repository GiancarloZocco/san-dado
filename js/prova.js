// La stanza di prova: si apre toccando cinque volte il titolo. Ha una partita sua, quella vera non si muove.
import * as G from './partita.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { PERSONAGGI } from './personaggi.js';
import { RICETTE } from './ricette.js';
import { NEMICI, GRUPPI, ELITE, BOSS } from './nemici.js';
import { LUOGHI, SEGUITO } from './luoghi.js';
import { ATL } from './atlante.js';
import { disegnaSu } from './vista.js';

// Attrezza un garzone come chi arriva davvero a quel piano.
export function attrezza(P, piano = 7, strada) {
  if (strada) P.strada = strada;
  const z = Math.floor((piano - 1) / 3), T = Object.keys(ARMI[P.arma.id].mod).filter(m => !(P.arma.tec && ARMI[P.arma.id].mod[m].t1)), R = o => o.r ?? 0, meglio = l => [...l].sort((a, b) => R(b) - R(a))[0];
  P.hpMax = 66 + z * 12; P.arma = { id: P.arma.id, lv: z + 1, mod: T.slice(0, z + 1) }; P.mano = { id: P.mano.id, lv: z }; if (!P.incanto) P.incanto = { id: 'acciarino', lv: z }; P.vite = 1; P.fiasca = { n: 1 + z, max: 1 + z };
  for (let k = 0; k < [4, 11, 16][z]; k++) { P.piano = Math.min(piano, 1 + Math.floor(k / 2)); const l = G.offriDoni(P, P.spiriti[k % 5], 3, 1).filter(o => o.k === 'dono'); if (l.length) G.applica(P, meglio(l)); }
  for (let k = 0; k < [3, 11, 18][z]; k++) { const l = G.offriCimeli(P, 2).filter(o => o.k === 'cimelio'); if (l.length) G.applica(P, l[0]); }
  P.appena = []; P.piano = piano; P.hp = P.hpMax; P.oro = 70; P.cerca = 1; G.entraPiano(P); return P;
}
function tutto(M) { // nella stanza di prova è già tutto sbloccato
  for (const T of [ARMI, MANI, INCANTI]) for (const id in T) { M.visti.armi[id] = 1; if (id !== 'coperchio') M.sblocchi[id] = 1; } for (const id in ARMI) M.maestria[id] = 1;
  M.ricette = Object.keys(RICETTE); for (const id in PERSONAGGI) if (id !== 'garzone') M.liberi[id] = 1; M.garzoni ||= 1; M.consigli = { ...M.consigli, passi: 1, lotta: 1 }; M.spiriti = ['brace', 'muffa', 'brina', 'bottaio', 'lampo', 'sete', 'eco', 'topo'];
}
export function apri(gioco, salva) {
  const { S, azioni, combatti, entra, foglio, prendiPartita, osteria } = gioco;
  const vai = () => { S.stato = 'osteria'; osteria(S.frase); };
  if (!salva.inProva()) { const d = salva.entraProva(); tutto(d.M); S.M = d.M; prendiPartita(d.P); S.frase = 'Qui provi quello che vuoi. La tua partita vera resta dov\'è.'; vai(); }
  const garzone = (piano, strada) => { S.P = attrezza(G.nuovaPartita(S.M, { chi: 'garzone', arma: 'falcetto', seme: Date.now() % 1e6 }), piano, strada); return S.P; };
  const davanti = ev => { // si mette a due passi da un incontro (o dalle scale), girato verso di lui
    const P = S.P, m = P.mappa, k = m.cose.find(c => ev === 'scale' ? c.t === ev : c.ev === ev), D = [[0, -1], [1, 0], [0, 1], [-1, 0]], libero = (x, y) => m.c[y * m.w + x] === 0 && !m.guardie.some(g => !g.fatta && g.x === x && g.y === y) && !m.cose.some(c => c.x === x && c.y === y);
    let posto = null; for (let d = 0; d < 4 && k; d++) { const x = k.x - D[d][0], y = k.y - D[d][1]; if (!libero(x, y)) continue; const x2 = x - D[d][0], y2 = y - D[d][1]; posto = libero(x2, y2) ? { x: x2, y: y2, d } : posto || { x, y, d }; }
    if (posto) P.pos = posto; entra(true);
  };
  const SCENE = {
    bivio: ['Vai al bivio', 'Fine del piano 3, con il personaggio che hai scelto: da qui si va nella Fornace o alla Festa', () => { S.P = attrezza(G.nuovaPartita(S.M, { seme: Date.now() % 1e6 }), 4); S.P.piano = 3; G.entraPiano(S.P); for (const g of S.P.mappa.guardie) if (g.tipo === 'boss') g.fatta = 1; davanti('scale'); }],
    forma: ['A un passo dal fuoco', 'Hai già tre cose di Fuoco: batti il primo nemico, prendi la quarta e ti trasformi', () => {
      const P = garzone(4); P.doni = []; P.cimeli = []; P.forme = []; P.appena = []; P.incanto = null; P.spiriti = ['brace', ...P.spiriti.filter(s => s !== 'brace')].slice(0, 5);
      for (const o of [{ k: 'dono', id: 'brace_colpo', r: 1 }, { k: 'dono', id: 'brace_1', r: 1 }, { k: 'cimelio', id: 'polvere' }]) G.applica(P, o);
      const m = P.mappa, g = m.guardie.filter(g => g.tipo === 'normale').sort((a, b) => Math.abs(a.x - P.pos.x) + Math.abs(a.y - P.pos.y) - Math.abs(b.x - P.pos.x) - Math.abs(b.y - P.pos.y))[0]; g.premio = { t: 'spirito', sp: 'brace' };
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], libero = (x, y) => m.c[y * m.w + x] === 0 && !m.guardie.some(q => q.x === x && q.y === y) && !m.cose.some(q => q.x === x && q.y === y);
      const da = D.map(([a, b], d) => ({ x: g.x - a * 2, y: g.y - b * 2, x1: g.x - a, y1: g.y - b, d })).filter(q => libero(q.x, q.y) && libero(q.x1, q.y1)); if (da.length) P.pos = { x: da[0].x, y: da[0].y, d: da[0].d }; entra(true);
    }],
    alambicco: ['Vai all\'alambicco', 'Piano 5, già attrezzato: da qui si libera Mastro Zolfo', () => { const P = garzone(5); P.manca = ['zolfo']; P.doni = []; for (const id of ['brace_colpo', 'lampo_colpo', 'brina_colpo']) G.applica(P, { k: 'dono', id, r: 2 }); G.entraPiano(P); const k = P.mappa.cose.find(c => c.t === 'altare' && !c.via) || P.mappa.cose.find(c => ['fontana', 'mercante', 'arrotino'].includes(c.t)); k.t = 'altare'; k.ev = 'alambicco'; davanti('alambicco'); }],
    lettino: ['Vai dal dottore', 'Piano 5, già attrezzato: da qui si libera il Dottor Innesto', () => { const P = garzone(5); P.stat.duri = 2; P.ultimi = ['talpa', 'botte', 'ragna']; P.manca = ['dottore']; G.entraPiano(P); davanti('lettino'); }],
    tela: ['Vai alla signora nel quadro', 'Piano 5, già attrezzato, con due quadri già dritti: da qui si libera Madama Tempera', () => { const P = garzone(5); P.quadri = 2; P.manca = ['tempera']; G.entraPiano(P); davanti('tela'); }],
    server: ['Vai alla stanza dei server', 'Piano 5, già attrezzato, con due muri già rotti: da qui si libera Ctrl+Z', () => { const P = garzone(5); P.vittorie = 1; P.glitch = 2; P.manca = ['ctrlz']; G.entraPiano(P); davanti('server'); }],
    muro: ['Vai al muro di Nana', 'Piano 7, già attrezzato: da qui si libera la Primadonna', () => { const P = garzone(7); P.nana = 1; P.manca = ['diva']; G.entraPiano(P); davanti('muro'); }],
  };
  azioni.prova = () => foglio(`<div class="spazio"></div><h2>Stanza di prova</h2><p>Qui è tutto sbloccato. La tua partita vera è al sicuro: quando esci la ritrovi com'era.</p><div class="opz"><button class="tasto" data-a="prepara">Scegli chi provare<small>Tutti i personaggi, le armi e le Tecniche</small></button><button class="tasto" data-a="provaNemici">Scegli chi affrontare<small>Tutti i boss e i nemici, con l'ultimo personaggio che hai scelto</small></button>${Object.entries(SCENE).map(([k, [n, e]]) => `<button class="tasto" data-a="provaScena:${k}">${n}<small>${e}</small></button>`).join('')}</div><button class="tasto forte" data-a="esciProva">Torna alla partita vera</button><button class="tasto piano" data-a="tornaOsteria">Indietro</button><div class="spazio"></div>`);
  azioni.provaScena = k => SCENE[k][2]();
  azioni.provaNemici = () => { // tutti in fila, un tocco e sei lì davanti
    const T = [0, 3, 1, 4, 2].map(l => [LUOGHI[l].n, l]), bot = id => `<button data-a="provaNemico:${id}" aria-label="${NEMICI[id].n}"><canvas width="${ATL.nemici[id][2]}" height="${ATL.nemici[id][3]}" data-n="${id}" style="max-width:56px;max-height:56px"></canvas></button>`;
    foglio(`<h2>Chi affronti?</h2>${T.map(([n, z]) => `<h3>${n}</h3><p class="nota">Boss e nemici duri</p><div class="griglia">${[...BOSS[z], ...new Set(ELITE[z].flat())].map(bot).join('')}</div><p class="nota">Gli altri</p><div class="griglia">${[...new Set(GRUPPI[z].flatMap(g => g[0]))].map(bot).join('')}</div>`).join('')}<div class="piede"><button class="tasto piano" data-a="prova">Indietro</button></div>`);
    document.querySelectorAll('#foglio canvas[data-n]').forEach(c => disegnaSu(c, 'nemici', c.dataset.n, 0));
  };
  azioni.provaNemico = id => {
    const z = LUOGHI.findIndex((L, z) => [...BOSS[z], ...ELITE[z].flat(), ...GRUPPI[z].flatMap(g => g[0])].includes(id)), tipo = BOSS[z].includes(id) ? 'boss' : ELITE[z].flat().includes(id) ? 'elite' : 'normale';
    const ids = tipo === 'boss' ? [id] : tipo === 'elite' ? ELITE[z].find(l => l.includes(id)) : GRUPPI[z].map(g => g[0]).filter(l => l.includes(id)).sort((a, b) => new Set(a).size - new Set(b).size || b.length - a.length)[0];
    S.P = attrezza(G.nuovaPartita(S.M, { seme: Date.now() % 1e6 }), (z === 0 ? 0 : z >= 3 ? 3 : 6) + (tipo === 'boss' ? 3 : 2), z ? [0, z >= 3 ? z : z === 1 ? 3 : 4, z >= 3 ? SEGUITO[z] : z] : null); entra(false); combatti({ ids: [...ids], tipo, premio: { t: tipo === 'boss' ? 'boss' : 'spirito', sp: S.P.spiriti[0] }, x: -9, y: -9 });
  };
  azioni.esciProva = () => { const d = salva.esciProva(); S.M = d.M; prendiPartita(d.P); S.frase = null; S.foglio = null; vai(); };
  azioni.prova();
}
