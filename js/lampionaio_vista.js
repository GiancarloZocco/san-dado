// Il Lampionaio: quello che si vede. Il tasto accendi/spegni, la luce che cade sui nemici, le spiegazioni e i suoni.
import { gli, colora } from './testi.js';
import { accende, quantaLuce, luceDi, ombraDi } from './lampionaio.js';

export function lampionaioVista(A, E, T, voce) { // A: i pannelli, E: gli eventi raccontati, T: gli attrezzi della pagina
  const { S, vista, foglio, ritratto, suono, numero, attendi, hud, cen, vibra, azioni } = T, perc = q => Math.round(q * 100);
  const conta = b => b.P.arma.id === 'lumeolio' ? ['goccia', b.g.olio || 0] : b.P.arma.id === 'scala' ? ['piolo', b.g.piolo || 0] : b.P.arma.id === 'lampione' ? ['via', b.g.via || 0] : null;
  const NOMI = { goccia: 'Olio', piolo: 'Pioli', via: 'Lampioni' };
  A.lampionaio = {
    stato: b => ({ su: accende(b), c: conta(b), fiamma: !!b.f.fiamma }),
    html: v => `<span class="lumi">${v.c ? `<button class="acc cont" data-a="spiega" aria-label="${NOMI[v.c[0]]}: ${v.c[1]}">${gli(v.c[0], 1.7)}${v.c[1]}</button>` : ''}<button class="acc lume ${v.su ? 'su' : 'giu'} ${v.fiamma ? 'alta' : ''}" data-a="lume" aria-label="Il prossimo Colpo ${v.su ? 'accende' : 'mette in ombra'}. Tocca per cambiare"><span class="a">${gli('acceso', 1.6)}Accendo</span><span class="b">${gli('ombra', 1.6)}Spengo</span></button></span>`,
    spiega(b) {
      suono.fx('lume'); const q = b ? quantaLuce(b) - 1 : luceDi(S.P);
      foglio(`<div class="testa">${ritratto('mondo', 'lampionaio', 1.5)}<div><h2>Accendo o spengo</h2><p>Lo decidi tu, prima di ogni Colpo: tocca il lume sopra le tue mosse. Cambiare idea è gratis. Da tastiera, L.</p></div></div>
      <div class="voce ${b && accende(b) ? 'adesso' : ''}">${gli('acceso', 3)}<div><b>Alla luce</b><p>${colora(`Il nemico prende il ${perc(q)}% di danni in più, da chiunque. Ci resta finché non lo spegni.`)}</p></div></div>
      <div class="voce ${b && !accende(b) ? 'adesso' : ''}">${gli('ombra', 3)}<div><b>In ombra</b><p>${colora(`Ci vede poco: il suo prossimo attacco fa il ${perc(ombraDi(S.P))}% di danni in meno. Poi gli occhi si abituano.`)}</p></div></div>
      ${voce('pot', 'Chi è già alla luce prende il colpo pieno, e poi lo puoi spegnere. L\'ordine giusto è: prima accendi, poi picchi, e spegni per ultimo chi sta per attaccare.')}${voce('buio', 'Il Buio è un\'altra cosa: è quando qualcuno copre la tua lanterna, e sei tu a non vedere cosa fanno.')}
      <div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'pertica', nome: `Luci accese: ${P.luci || 0}`, testo: `<p>Prima di ogni Colpo decidi se mandare il nemico alla luce o metterlo in ombra. Alla luce prende più danni, in ombra il suo prossimo attacco fa meno male.</p>`, coda: '<button class="tasto piano" data-a="spiega">Come funziona</button>' }),
    guida: () => ['Primo giro', voce('acceso', 'Sopra le tue mosse c\'è il lume. Se è su «Accendo», chi colpisci va alla luce, e da lì in poi prende più danni.') + voce('ombra', 'Toccalo e passa a «Spengo»: chi colpisci va in ombra, e il suo prossimo attacco ti fa molto meno.') + voce('pot', 'Con la Pertica, il Soffio sul vetro spegne insieme tutti quelli che hai acceso, e fa male a ognuno.') + voce('fiato', 'Cambiare non costa niente. Guarda chi sta per attaccare, e poi scegli.'), 'Attento al gradino'],
  };
  azioni.lume = () => { const b = S.b; if (!b || S.stato !== 'scontro' || S.occupato || b.fine || S.P.chi !== 'lampionaio') return; b.g.lume = accende(b) ? 0 : 1; S.vis.acc = A.lampionaio.stato(b); suono.fx(b.g.lume ? 'accendi' : 'spegni'); hud(); };
  const acc = (v, o) => { if (S.P.chi === 'lampionaio') v.acc = { ...(v.acc && !Array.isArray(v.acc) ? v.acc : A.lampionaio.stato(S.b)), ...o }; }, conto = (v, k, n) => { if (v.acc?.c?.[0] === k) acc(v, { c: [k, n] }); };
  const lampo = (c, f, d) => { if (!vista.quieto) vista.velo = { c, f, t: 0, d }; }, segna = (v, e) => { const f = v.foes[e.i]; if (f) Object.assign(f.st, e.st); };
  Object.assign(E, {
    async lume(e, v) {
      segna(v, e); hud(); const [x, y] = cen(e.i); if (!e.k) { suono.fx('spegni'); await attendi(60); return; } if (!e.nuovo) return; suono.fx(e.k === 'acceso' ? 'accendi' : 'spegni');
      if (e.k === 'acceso') { vista.spruzzo(x, y, 14, [85, 90, 86], { v: 0.09, r: 14, su: 0.04, vita: 620 }); numero(x, y - 24, 'alla luce', '#ffe28a', 'picc'); } else { vista.spruzzo(x, y, 12, [33, 34, 88], { v: 0.05, r: 16, su: 0.05, vita: 800 }); numero(x, y - 24, 'in ombra', '#b9a7e8', 'picc'); } await attendi(130);
    },
    async abituato(e, v) { segna(v, e); hud(); },
    async soffio(e) { suono.fx('soffione'); lampo([10, 8, 26], e.tutto ? 0.8 : 0.5, e.tutto ? 1100 : 620); vibra(e.tutto ? 60 : 25); if (e.tutto) numero(vista.W / 2, vista.H * 0.36, 'Coprifuoco', '#b9a7e8', 'crit'); await attendi(e.tutto ? 460 : 200); },
    async olio(e, v) { conto(v, 'goccia', e.n); hud(); await attendi(30); },
    async piolo(e, v) { conto(v, 'piolo', e.n); hud(); suono.fx(e.giu ? 'salto' : 'piolo', e.n); if (e.cima) numero(vista.W / 2, vista.H * 0.7, 'In cima', '#ffe28a', 'picc'); await attendi(60); },
    async lampione(e, v) { conto(v, 'via', e.n); hud(); },
    async fiamma(e, v) { acc(v, { fiamma: true }); hud(); suono.fx('lume'); lampo([255, 206, 110], 0.4, 480); for (const f of v.foes) if (f.hp > 0 && f.st.acceso) { const [x, y] = cen(v.foes.indexOf(f)); vista.spruzzo(x, y, 14, [85, 90, 86], { v: 0.1, r: 18, su: 0.05, vita: 700 }); } await attendi(160); },
    async via() { suono.fx('via'); for (let k = 0; k < 4; k++) { lampo([255, 214, 130], 0.22 + 0.07 * k, 240); await attendi(80); } vibra(40); },
    async razzo() { suono.fx('razzo'); await attendi(260); lampo([255, 250, 225], 0.95, 900); vibra(60); vista.spruzzo(vista.W / 2, vista.H * 0.3, 46, [90, 85, 87], { v: 0.2, r: 30, vita: 1000 }); await attendi(260); },
  });
}
// la luce di un lampione che cade su un nemico: un cono, e il tondo per terra
export function alone(v, x, y, w, h) {
  const { BW: W, BH: H, b, R } = v, cx = x * R, yb = y * R, yt = Math.max(0, (y - h * 1.1) * R), giu = 5 * R, tremo = v.calmo ? 1 : 0.94 + 0.06 * Math.sin(v.t * 0.006);
  for (let q = yt | 0; q < Math.min(H, yb + giu); q++) {
    const f = Math.min(1, (q - yt) / Math.max(1, yb - yt)), terra = q > yb - giu, m = (terra ? w * 0.68 * Math.sqrt(Math.max(0, 1 - ((q - yb) / giu) ** 2)) : w * (0.14 + 0.44 * f)) * R; if (m < 1) continue;
    for (let j = Math.max(0, cx - m | 0); j < Math.min(W, cx + m); j++) { const k = 1 - Math.abs(j - cx) / m, l = Math.min(1, k * 2.4) * (terra ? 1.15 : 0.5 + 0.34 * f) * tremo, n = l * 7 + ((j / R + q / R) & 1 ? 0.55 : 0) | 0; if (!n) continue;
      const p = q * W + j, c = b[p], r = (c & 255) + n * 10, g = (c >> 8 & 255) + n * 7, z = (c >> 16 & 255) + n * 2; b[p] = 0xff000000 | (z > 255 ? 255 : z) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); }
  }
}
// i suoni: un cerino, un soffio, la scala
export const suoniL = ({ nota, fruscio, hz, ora }) => ({
  accendi: () => { fruscio({ f: 3800, f1: 1600, q: 0.8, d: 0.1, v: 0.26 }); fruscio({ f: 700, f1: 1500, q: 0.6, d: 0.26, a: 0.06, v: 0.2, t: ora() + 0.06 }); nota({ w: 'sine', f: hz(76), d: 0.3, v: 0.07, t: ora() + 0.09, eco: 0.4 }); },
  spegni: () => { fruscio({ f: 1400, f1: 380, q: 0.7, d: 0.2, v: 0.3 }); nota({ w: 'sine', f: hz(57), f1: hz(50), d: 0.26, v: 0.1, eco: 0.3 }); },
  soffione: () => { fruscio({ f: 500, f1: 2200, q: 0.5, d: 0.34, a: 0.12, v: 0.36 }); fruscio({ f: 1800, f1: 240, q: 0.6, d: 0.42, v: 0.34, t: ora() + 0.28 }); nota({ w: 'triangle', f: hz(52), f1: hz(40), d: 0.6, v: 0.16, t: ora() + 0.28, eco: 0.5 }); },
  piolo: n => { nota({ w: 'triangle', f: hz(55 + 4 * (n || 1)), d: 0.09, v: 0.3 }); fruscio({ f: 900, q: 2, d: 0.04, v: 0.3 }); },
  salto: () => { fruscio({ f: 1200, f1: 300, q: 0.7, d: 0.22, v: 0.24 }); nota({ w: 'sine', f: 120, f1: 44, d: 0.26, v: 0.5, t: ora() + 0.16 }); },
  lume: () => { fruscio({ f: 700, f1: 1700, q: 0.6, d: 0.3, a: 0.08, v: 0.22 }); [69, 76, 81].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.5, v: 0.11, t: ora() + 0.05 + i * 0.09, eco: 0.5 })); },
  via: () => { [57, 64, 69, 76, 81].forEach((m, i) => { nota({ w: 'triangle', f: hz(m), d: 0.45, v: 0.14, t: ora() + i * 0.08, eco: 0.5 }); fruscio({ f: 900 + 300 * i, f1: 2200 + 300 * i, q: 0.8, d: 0.09, v: 0.16, t: ora() + i * 0.08 }); }); },
  razzo: () => { fruscio({ f: 900, f1: 5200, q: 1.2, d: 0.34, v: 0.3 }); nota({ w: 'sine', f: 600, f1: 2400, d: 0.3, v: 0.08 }); fruscio({ f: 3000, f1: 200, q: 0.4, d: 0.7, v: 0.5, t: ora() + 0.32 }); nota({ w: 'sine', f: 150, f1: 40, d: 0.5, v: 0.5, t: ora() + 0.32 }); },
});
// la via senza luci: una ninna nanna per chi lavora di notte
export const BRANI_L = {
  viabuia: { bpm: 104, boss: 1, campane: 1, acc: 'Am Em F C Dm Am E7 Am'.split(' '), basso: '1..5..8..5..3.5.', goccia: ['8.5.3.5.8.5.3.5.', '..8..5..3..5..8.'], perc: ['k..h..s..h..k.h.', 'k..h..s..h.ks.hh'],
    tema: 'A4 . . E5 . . C5 . . A4 . . B4 . C5 .|B4 . . G4 . . E5 . . D5 . . B4 . . .|A4 . . C5 . . F5 . . E5 . . C5 . D5 .|E5 . . . G5 . . . E5 . C5 . G4 . . .|F5 . . D5 . . A4 . . D5 . . F5 . E5 .|E5 . . C5 . . A4 . . C5 . . E5 . . .|G#4 . . B4 . . D5 . . F5 . E5 . D5 B4 .|A4 . . . C5 . . . A4 . . . E4 . . .' },
};
export const STANZE_L = { // la via dei lampioni, di notte
  31: { muri: ['mattoni', 'mattoni3', 'mattoni', 'mattoni2', 'mattoni4', 'mattoni'], crepa: 'crepa', pav: 'chianche', sof: 'notte', neb: [7, 9, 26], cald: [1.12, 0.98, 0.9], polv: [255, 226, 150] },
};
