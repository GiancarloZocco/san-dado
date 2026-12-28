// La Sarta: quello che si vede. Il vestito nello scontro, le spiegazioni, lo strappo, i suoni e la stanza.
import { REGOLE } from './regole.js';
import { esc, gli, colora } from './testi.js';
import { TOPPE, abito, tetto, ripara, strappo } from './sarta.js';

const pezza = (c, cls = '') => `<i class="tp ${c || 'no'} ${cls}"></i>`, K = () => REGOLE.sarta;
const fila = (s, max) => `<span class="abito" style="--n:${max}">${[...s].map((c, i) => pezza(c, i === s.length - 1 ? 'ult' : '')).join('')}${pezza('').repeat(Math.max(0, max - s.length))}</span>`;
const COL = { r: [87, 16, 17], v: [23, 22, 24], b: [34, 35, 88], o: [47, 85, 48] };
export function sartaVista(A, E, T, voce) { // A: i pannelli, E: gli eventi raccontati, T: gli attrezzi della pagina
  const { S, vista, foglio, ritratto, suono, numero, attendi, hud, cen, vibra } = T;
  const finto = P => ({ P, ha: x => (P.cimeli || []).includes(x), mod: x => (P.arma?.mod || []).includes(x), a: n => Math.round(n * (1 + 0.25 * (P.arma?.lv || 0))), f: {} }); // quando non c'è uno scontro in corso
  const perc = b => Math.round(ripara(b) * 100);
  A.sarta = {
    stato: b => ({ s: abito(b), max: tetto(b), r: perc(b) }),
    html: v => `<button class="acc vestito ${v.s.length >= v.max ? 'pieno' : ''}" data-a="spiega" aria-label="Vestito: ${v.s.length} toppe su ${v.max}. Ferma il ${v.r}% dei danni">${v.r ? `<span class="rip">${gli('guardia', 1.35)}−${v.r}%</span>` : '<span class="rip nulla">niente vestito</span>'}${fila(v.s, v.max)}</button>`,
    spiega(b) {
      const B = b || finto(S.P), s = abito(B), max = tetto(B); suono.fx('forbici');
      foglio(`<div class="testa">${ritratto('mondo', 'sarta', 1.5)}<div><h2>Il vestito</h2><p>${s ? `Hai addosso ${s.length} ${s.length === 1 ? 'toppa' : 'toppe'} su ${max}: ${s.length === 1 ? 'ferma' : 'fermano'} il ${perc(B)}% dei danni.` : 'Non hai niente addosso. La prossima mossa ci mette la prima toppa.'}</p></div></div>
      <div class="intero">${fila(s, max)}</div>
      ${voce('giro', 'Ogni mossa cuce una toppa del suo colore, se è diverso da quello dell\'ultima. Quando il vestito è pieno, la nuova prende il posto della più vecchia.')}${voce('att', `Quando lo strappi ogni toppa fa danni, e più ce ne sono più fa male ognuna. Adesso ${s ? `farebbe ${strappo(B, s)} danni` : 'non c\'è niente da strappare'}${s && s.length < max ? `, con una rossa in più ${strappo(B, s + 'r')}` : ''}.`)}
      <h3>I colori, quando strappi</h3>${Object.entries(TOPPE).map(([k, d]) => `<div class="voce">${pezza(k, 'big')}<div><b>${d.n}</b> <span class="quanti">${d.da}</span><p>${colora(d.t(B))}.</p></div></div>`).join('')}
      ${voce('fiato', 'Il vestito resta addosso anche dopo lo scontro. Puoi tenerlo per chi ti pare.')}
      <div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'rocchetto', nome: 'Il vestito di toppe', testo: `<p>${P.abito ? fila(P.abito, tetto(finto(P))) : 'Adesso non hai niente addosso.'}</p><p class="nota">In questa discesa hai cucito ${P.cucite || 0} toppe e strappato ${P.strappi || 0} ${P.strappi === 1 ? 'vestito' : 'vestiti'}.</p>`, coda: '<button class="tasto piano" data-a="spiega">Come funziona</button>' }),
    esplora: P => P.abito ? `<button class="acc vestito solo" data-a="spiega" aria-label="Vestito: ${P.abito.length} toppe">${fila(P.abito, tetto(finto(P)))}</button>` : '',
    guida: () => ['Prima prova', voce('giro', 'Ogni mossa diversa da quella prima cuce una toppa: rossa il Colpo, verde la Mancina, blu l\'Incanto.', `<span class="mix">${fila('rvrb', 4)}</span>`) + voce('guardia', `Finché le hai addosso ti riparano: ognuna ferma il ${Math.round(K().riparo * 100)}% dei danni. Il vestito resta anche dopo lo scontro.`) + voce('stella', 'Con la Tecnica lo strappi. Più toppe ci sono, più fa male ognuna: con sei è una martellata.') + voce('toppao', 'La toppa d\'oro è rara, e vale per tutti i colori. Quando strappi fa più male delle altre.') + voce('fiato', 'Quando strappare lo decidi tu. Subito, o quando arriva quello grosso.'), 'Alza le braccia'],
  };
  const acc = (v, o) => { if (S.P.chi === 'sarta') v.acc = { ...(v.acc && !Array.isArray(v.acc) ? v.acc : A.sarta.stato(S.b)), ...o }; }; // in due, solo se davanti c'è lei
  const di = (s, max) => ({ s, max, r: Math.round(s.length * (S.P.cimeli?.includes('fodera') ? K().fodera : K().riparo) * 100) });
  Object.assign(E, {
    async toppa(e, v) { acc(v, di(e.abito, e.max)); hud(); const u = document.querySelector('.vestito .tp.ult'); if (e.c && u) u.classList.add('cucita'); suono.fx(e.c ? 'toppa' : 'strappo', e.abito.length); await attendi(e.incolla ? 260 : 90); },
    async strappo(e, v) {
      acc(v, di(e.resta || '', v.acc?.max || 6)); const [x, y] = e.i >= 0 ? cen(e.i) : [vista.W / 2, vista.H * 0.6], n = e.s.length; suono.fx('strappo', n); vibra(n > 4 ? 60 : 30);
      const d = document.createElement('div'); d.className = 'stracci'; d.style.cssText = `left:${x * vista.px}px;top:${y * vista.px}px`; d.innerHTML = [...e.s].map((c, k) => `<i class="tp ${c}" style="--k:${k};--x:${Math.round((k - (n - 1) / 2) * 26)}px;--g:${(k % 2 ? 1 : -1) * (40 + 17 * k)}deg"></i>`).join(''); T.el.sopra.append(d); setTimeout(() => d.remove(), 760); hud();
      if (!vista.quieto && n > 3) vista.velo = { c: [255, 240, 214], f: 0.12 + 0.05 * n, t: 0, d: 300 }; for (const c of new Set(e.s)) vista.spruzzo(x, y, 6 + 3 * n, COL[c], { v: 0.13, r: 16, vita: 700 });
      numero(x, y - 34, e.punti ? `${n} punti!` : n > 4 ? 'STRAAAP!' : 'Strap!', '#fbc447', n > 4 ? 'crit' : ''); await attendi(e.punti ? 160 : 300);
    },
    async nodo(e) { const [x, y] = cen(e.i); suono.fx('toppa', 3); vista.spruzzo(x, y, 14, [87, 16], { v: 0.1, r: 18, vita: 600 }); numero(x, y - 26, 'Legato', '#ff9d92', ''); await attendi(170); },
  });
}
// i suoni: l'ago che passa, la stoffa che cede, la macchina
export const suoniS = ({ nota, fruscio, hz, ora }) => ({
  toppa: (n = 1) => { fruscio({ f: 3800, f1: 6400, q: 2.4, d: 0.05, v: 0.2 }); nota({ w: 'triangle', f: hz(67 + 2 * Math.min(8, n)), d: 0.12, v: 0.12, t: ora() + 0.045, eco: 0.2 }); },
  strappo: (n = 3) => { const d = 0.12 + 0.05 * n; for (let i = 0; i < 4 + n; i++) fruscio({ f: 900 + 420 * i, q: 1.1, d: 0.035, v: 0.34, t: ora() + i * d / (4 + n) }); nota({ w: 'sine', f: 150, f1: 46, d: 0.22 + 0.03 * n, v: 0.3 + 0.04 * n, t: ora() + d }); fruscio({ f: 5200, f1: 700, q: 0.6, d: 0.2, v: 0.24, t: ora() + d }); },
  forbici: () => { for (let i = 0; i < 2; i++) { fruscio({ f: 5200, f1: 2600, q: 3, d: 0.06, v: 0.24, t: ora() + i * 0.16 }); nota({ w: 'triangle', f: 2400, f1: 1500, d: 0.05, v: 0.1, t: ora() + 0.05 + i * 0.16 }); } },
  cucito: () => { for (let i = 0; i < 12; i++) { fruscio({ f: i % 2 ? 2100 : 1300, q: 3.5, d: 0.025, v: 0.3, t: ora() + i * 0.07 }); if (i % 4 === 0) nota({ w: 'triangle', f: 130, f1: 80, d: 0.06, v: 0.28, t: ora() + i * 0.07 }); } },
});
// la macchina: un valzer che va a pedale, sempre un filo troppo veloce
export const BRANI_S = {
  stoffe: { bpm: 168, boss: 1, acc: 'Am Dm E7 Am F Dm E7 Am'.split(' '), basso: '1...5...3...5...', perc: ['kh.hsh.hkh.hsh.h', 'kh.hsh.hkh.hshth'],
    tema: 'A4 B4 C5 . E5 . D5 C5 B4 . C5 . A4 . . .|D5 . F5 . A5 . G5 F5 E5 . F5 . D5 . . .|E5 F5 E5 D5 B4 . G#4 . B4 D5 C5 B4 G#4 . E4 .|A4 . C5 . E5 . A5 . G5 E5 C5 . A4 . . .|F5 . A5 . C6 . A5 . F5 . E5 . C5 . . .|D5 E5 F5 . A5 . F5 . D5 . E5 F5 D5 . . .|E5 . G#5 . B5 . A5 G#5 F5 . E5 . D5 . B4 .|C5 B4 A4 . E5 . G#4 . A4 . . . A4 . . .' },
};
export const STANZE_S = { 17: { muri: ['stoffe', 'sipario', 'stoffe', 'stoffe', 'sipario', 'stoffe'], crepa: 'stoffe', pav: 'tavolato', sof: 'sofc', neb: [26, 10, 34], cald: [1.08, 0.94, 1.0], polv: [255, 214, 236] } };
