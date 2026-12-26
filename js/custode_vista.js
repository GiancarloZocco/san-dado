// La Custode delle Chiavi: quello che si vede. La prossima chiave sopra le mosse, le serrature dei nemici, le spiegazioni e i suoni.
import { gli, colora } from './testi.js';
import { NEMICI } from './nemici.js';
import { CHIAVI, inCima, giriDi, testaDi, totChiuse, nomiChiusi, spinta, chiusi } from './custode.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), virgole = l => l.map(n => `«${esc(n)}»`).join(' e ');
// nella scheda di un nemico: che cosa gli hai chiuso
export const chiuseHtml = (b, e) => { const l = b && e?.m ? nomiChiusi(b, e) : []; return l.length ? `<p class="r">${gli('chiusa', 1.7)} ${l.length > 1 ? 'Chiuse' : 'Chiusa'} a chiave: ${virgole(l)}.</p>` : ''; };
// nel foglio delle due porte
export const portePiu = P => spinta(P) ? `<p class="nota">${gli('serra', 1.6)} Le chiavi della Custode: ${spinta(P)}% in più a tutte e due.</p>` : '';

export function custodeVista(A, E, T, voce) { // A: i pannelli, E: gli eventi raccontati, T: gli attrezzi della pagina
  const { S, vista, foglio, ritratto, suono, numero, attendi, hud, cen, vibra } = T, G = { f: 'kf', o: 'ko', p: 'kp' };
  const stato = b => b.P.arma.id === 'portachiavi' ? { k: 'chiavi', n: b.g.chiavi || 'f' } : b.P.arma.id === 'ultimachiave' ? { k: 'porte', n: b.g.porte || 0 } : { k: 'serre', n: totChiuse(b) };
  A.custode = {
    stato,
    html: v => `<button class="acc chiavi" data-a="spiega" aria-label="${v.k === 'chiavi' ? `La prossima chiave: ${CHIAVI[v.n[0]][0]}` : v.k === 'porte' ? `Porte nel corridoio: ${v.n}` : `Mosse chiuse: ${v.n}`}">${v.k === 'chiavi' ? `<span class="ora">${gli(G[v.n[0]], 1.9)}${CHIAVI[v.n[0]][1]}</span>${[...v.n.slice(1)].map(c => gli(G[c], 1.4)).join('')}` : `<span class="ora">${gli(v.k === 'porte' ? 'porta5' : 'chiusa', 1.9)}${v.n}</span>`}</button>`,
    spiega(b) {
      suono.fx('mandata'); const n = b ? b.vivi().map(i => giriDi(b, b.foes[i])) : [], g = n.length ? Math.max(...n) : 0, l = b ? chiusi(b) : [];
      foglio(`<div class="testa">${ritratto('mondo', 'custode', 1.5)}<div><h2>Giro di chiave</h2><p>Ogni Colpo dà un giro alla serratura del nemico. Il numero sotto di lui dice quanti ne mancano.</p></div></div>
      ${voce('serra', `All'ultimo giro si chiude la mossa che il nemico sta per fare in quel momento. Ne fa subito un'altra, e quella non la usa più per tutto lo scontro.${g ? ` Qui ne servono ${g}.` : ''}`)}${voce('chiusa', `Quando ci riprova sbatte la testa${b ? `: ${testaDi(b)} danni` : ''}. Un nemico può avere una mossa chiusa alla volta: per cambiarla serve la Tecnica.`)}
      ${b && b.P.arma.id === 'portachiavi' ? `<div class="voce adesso">${gli(G[inCima(b)], 3)}<div><b>La prossima: ${CHIAVI[inCima(b)][0].toLowerCase()}</b><p>${colora(inCima(b) === 'f' ? 'Fa più danni delle altre.' : inCima(b) === 'o' ? 'Ti dà anche Guardia.' : 'Dà un giro in più: chiude prima.')}</p></div></div>` : ''}
      ${l.map(i => `<div class="voce">${gli('chiusa', 2.5)}<div><b>${esc(b.foes[i].nome || NEMICI[b.foes[i].id].n)}</b><p>${virgole(nomiChiusi(b, b.foes[i]))}</p></div></div>`).join('')}
      ${voce('pot', 'Aspetta la mossa giusta. Se il nemico sta per fare una cosa da niente, dai un Colpo a un altro: l\'ultimo giro tienilo per quella che fa male davvero.')}
      <div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'portachiavi', nome: `Mosse chiuse: ${P.chiuse || 0}`, testo: '<p>Ogni Colpo dà un giro di chiave al nemico. All\'ultimo giro la mossa che ha in testa si chiude, e non la fa più.</p>', coda: '<button class="tasto piano" data-a="spiega">Come funziona</button>' }),
    guida: () => ['Prima mandata', voce('serra', 'Ogni Colpo dà un giro di chiave. Sotto il nemico c\'è scritto quanti ne mancano.') + voce('chiusa', 'All\'ultimo giro si chiude la mossa che sta per fare: ne sceglie un\'altra, e quella non la usa più. Quando ci riprova sbatte la testa.') + voce('kf', 'Sopra le tue mosse c\'è la chiave che stai per pescare. Quella di ferro fa male, quella d\'ottone ti copre, quella piccola fa un giro in più.') + voce('fiato', 'Con «Chiudi a chiave» la mossa si chiude subito, senza contare i giri. Tienila per i colpi grossi.'), 'Chiudo io'],
  };
  const segna = (v, e) => { const f = v.foes[e.i]; if (f && e.st) Object.assign(f.st, e.st); }, conto = v => { if (S.P.chi === 'custode' && S.b) { const q = stato(S.b); if (q.k === 'serre') q.n = v.foes.reduce((s, f) => s + (f.hp > 0 ? f.st.chiusa || 0 : 0), 0); v.acc = v.acc?.k && v.acc.k !== 'serre' ? v.acc : q; } };
  const lampo = (c, f, d) => { if (!vista.quieto) vista.velo = { c, f, t: 0, d }; }, scuoti = (v, i, n) => { const a = v.foes[i] && vista.attore(v.foes[i]); if (a) { a.scossa = n; a.lampo = 90; } };
  Object.assign(E, {
    async giro(e, v) { segna(v, e); hud(); if (e.zitto) return; suono.fx('giro5'); const [x, y] = cen(e.i); numero(x + 18, y + 8, `${gli('serra', 1.7)}${e.st.serra}`, '#ecdfb9', 'picc'); await attendi(70); },
    async chiude(e, v) { segna(v, e); conto(v); hud(); suono.fx('mandata'); vibra(25); const [x, y] = cen(e.i); scuoti(v, e.i, 200); vista.spruzzo(x, y, 18, [85, 90, 26], { v: 0.09, r: 16, vita: 640 }); numero(x, y - 24, `${gli('chiusa', 2)} ${esc(e.n)}`, '#a9e0c2', ''); await attendi(420); },
    async nonchiude(e, v) { segna(v, e); hud(); const [x, y] = cen(e.i); suono.fx('no'); numero(x, y - 20, e.presta ? 'questa è in prestito' : 'questa non si chiude', '#c9bba0', 'picc'); await attendi(180); },
    async riapre(e, v) { segna(v, e); conto(v); hud(); const [x, y] = cen(e.i); suono.fx('spalanca'); vista.spruzzo(x, y, 14, [85, 92, 90], { v: 0.11, r: 10, vita: 520 }); numero(x, y - 24, e.n > 1 ? 'si riaprono' : 'si riapre', '#ffe28a', 'picc'); await attendi(150); },
    async testata(e, v) { const [x, y] = cen(e.i); suono.fx('testata'); scuoti(v, e.i, 320); vibra(20); numero(x, y - 26, 'È chiuso!', '#a9e0c2', ''); await attendi(240); },
    async pesca5(e, v) { if (S.P.chi === 'custode') v.acc = { k: 'chiavi', n: e.k }; hud(); suono.fx('pesca5'); await attendi(30); },
    async porta5(e, v) { if (S.P.chi === 'custode') v.acc = { k: 'porte', n: e.n }; hud(); suono.fx('piolo', Math.min(4, e.n)); await attendi(40); },
    async corridoio() { for (let k = 0; k < 3; k++) { suono.fx('spalanca'); lampo([255, 226, 160], 0.2 + 0.12 * k, 260); await attendi(110); } vibra(40); },
    async tintinna() { suono.fx('tintinna'); lampo([180, 220, 190], 0.25, 420); await attendi(200); },
    async scoperto(e, v) { const f = v.foes[e.i]; if (f) f.guardia = 0; hud(); const [x, y] = cen(e.i); suono.fx('spalanca'); numero(x, y - 20, 'via la Guardia', '#ffe28a', 'picc'); await attendi(110); },
    async citofono(e) { suono.fx('citofona'); await attendi(260); },
  });
}
// i suoni: ferro su ferro, una mandata, una testata
export const suoniQ = ({ nota, fruscio, hz, ora }) => ({
  giro5: () => { fruscio({ f: 2600, q: 5, d: 0.03, v: 0.3 }); fruscio({ f: 1900, q: 5, d: 0.04, v: 0.26, t: ora() + 0.07 }); nota({ w: 'triangle', f: hz(74), d: 0.05, v: 0.12, t: ora() + 0.07 }); },
  mandata: () => { fruscio({ f: 2200, q: 4, d: 0.04, v: 0.34 }); fruscio({ f: 1500, q: 3, d: 0.05, v: 0.36, t: ora() + 0.09 }); nota({ w: 'sine', f: 190, f1: 70, d: 0.16, v: 0.5, t: ora() + 0.18 }); fruscio({ f: 700, q: 1.4, d: 0.09, v: 0.4, t: ora() + 0.18 }); nota({ w: 'triangle', f: hz(50), d: 0.22, v: 0.16, t: ora() + 0.19, eco: 0.3 }); },
  spalanca: () => { nota({ w: 'sawtooth', f: 160, f1: 320, d: 0.22, v: 0.05 }); fruscio({ f: 900, f1: 2200, q: 2.4, d: 0.2, v: 0.2 }); nota({ w: 'sine', f: 120, f1: 52, d: 0.2, v: 0.42, t: ora() + 0.16 }); },
  testata: () => { nota({ w: 'sine', f: 150, f1: 48, d: 0.2, v: 0.6 }); fruscio({ f: 420, q: 1.2, d: 0.08, v: 0.5 }); [86, 89, 93].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.12, v: 0.06, t: ora() + 0.16 + i * 0.07, eco: 0.4 })); },
  pesca5: () => { [88, 92, 90].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.06, v: 0.07, t: ora() + i * 0.035 })); fruscio({ f: 5200, q: 3, d: 0.05, v: 0.1 }); },
  tintinna: () => { for (let i = 0; i < 9; i++) { nota({ w: 'triangle', f: hz(84 + (i * 5) % 13), d: 0.09, v: 0.1, t: ora() + i * 0.045, eco: 0.3 }); fruscio({ f: 4600 + 260 * (i % 4), q: 4, d: 0.03, v: 0.1, t: ora() + i * 0.045 }); } },
  citofona: () => { for (const t of [0, 0.16]) nota({ w: 'square', f: 420, d: 0.12, v: 0.07, t: ora() + t }); fruscio({ f: 1700, q: 0.8, d: 0.22, v: 0.12, t: ora() + 0.32 }); },
});
// il corridoio delle porte: un passo dopo l'altro, e qualcuno che prova le chiavi
export const BRANI_Q = {
  corridoione: { bpm: 112, boss: 1, campane: 1, acc: 'Dm Dm Gm A7 Dm Bb E7 A7'.split(' '), basso: '1...5...1.5.8...', goccia: ['8..5.8..3..5.8..', '5..8.5..8..3.5..'], perc: ['k..hs..hk.khs..h', 'k..hs..hk.khs.hh'],
    tema: 'D4 . F4 . A4 . . . D5 . C#5 . D5 . . .|F5 . E5 . D5 . . . A4 . . . F4 . . .|G4 . Bb4 . D5 . . . G5 . F5 . D5 . . .|C#5 . . . E5 . . . G5 . . E5 C#5 . . .|D5 . F5 . A5 . . . G5 . F5 . E5 . D5 .|D5 . . . Bb4 . . . F4 . Bb4 . D5 . . .|E5 . D5 . B4 . . . G#4 . B4 . D5 . . .|C#5 . A4 . E4 . A4 . C#5 . E5 . A5 . . .' },
};
export const STANZE_Q = { // il corridoio della portineria
  32: { muri: ['porta', 'osteria', 'porta', 'osteria', 'porta', 'osteria'], crepa: 'osteria', pav: 'parquet', sof: 'sofc', neb: [10, 16, 14], cald: [1.08, 1.0, 0.84], polv: [200, 230, 180] },
};
