// La Cartomante e L'Astrologo: quello che si vede. Il loro pannello nello scontro, le spiegazioni e come si raccontano le loro cose.
import { REGOLE } from './regole.js';
import { esc, gli, colora } from './testi.js';
import { SEMI, inMano, prossime, PREVISIONI, DISEGNI, FASI, crescita, legati, ARMI_K } from './coppia.js';

const carta = (s, cls = '', k = 1.7) => `<i class="ct ${s || ''} ${cls}">${gli(s ? SEMI[s].g : 'carta', k)}</i>`, COLORI = { coppe: [87, 86], denari: [85, 90], spade: [88, 35], bastoni: [89, 23] };
// sui nemici: la carta che hanno addosso, e il filo tra quelli legati. dove: per ogni nemico, il punto dello schermo in cui sta la carta
export const cartaDi = e => { const s = inMano(e); return s ? `<span class="inmano">${carta(s, '', 1.35)}${e.st[s] > 1 ? `<em>${e.st[s]}</em>` : ''}</span>` : ''; };
export function fili(foes, dove, { tutte, uniti, tira }) {
  const l = foes.map((e, i) => ({ i, s: e.hp > 0 && dove[i] ? inMano(e) : null })).filter(q => q.s).sort((a, b) => dove[a.i][0] - dove[b.i][0]); let h = '';
  for (const s of tutte ? ['*'] : [...new Set(l.map(q => q.s))]) { const g = tutte ? l : l.filter(q => q.s === s); for (let k = 1; k < g.length; k++) { const [x, y] = dove[g[k - 1].i], [X, Y] = dove[g[k].i], in_ = dove.filter((q, j) => q && foes[j].hp > 0 && q[0] > x + 6 && q[0] < X - 6), c = in_.length ? 2 * (Math.min(...in_.map(q => q[2])) - 5) - (y + Y) / 2 : Math.max(y, Y) + 16, d = `M${x | 0} ${y | 0}Q${(x + X) / 2 | 0} ${c | 0} ${X | 0} ${Y | 0}`; /* se in mezzo c'è uno che non c'entra, il filo gli passa sopra la testa */ h += `<path class="f0" d="${d}"/><path class="f1" d="${d}"/>`; } }
  return h ? `<svg class="fili${uniti ? ' uniti' : ''}${tira ? ' tira' : ''}" aria-hidden="true">${h}</svg>` : '';
}
export function coppiaVista(A, E, T, voce) { // A: i pannelli, E: gli eventi raccontati, T: gli attrezzi della pagina
  const { S, vista, foglio, ritratto, suono, numero, attendi, hud, hudNemici, cen, vibra, dici } = T, stelleDi = n => `<b class="st">${gli('stella', 1.5)}${n}${n ? `<small>+${perc(S.P)}%</small>` : ''}</b>`;
  const perc = P => Math.round((crescita(P) - 1) * 100);
  // ---------- La Cartomante ----------
  A.cartomante = {
    stato: b => ({ v: ARMI_K[b.P.arma.id]?.segnata ? [b.g.segno] : prossime(b).slice(0, 3), segnata: !!ARMI_K[b.P.arma.id]?.segnata, uniti: !!b.f.uniti }),
    html: v => `<button class="acc mazzo ${v.uniti ? 'uniti' : ''}" data-a="spiega" aria-label="${v.segnata ? 'Carta segnata' : 'Prossime carte'}: ${v.v.map(s => SEMI[s]?.n.toLowerCase()).join(', ')}${v.uniti ? '. Tutti uniti' : ''}">${v.v.slice().reverse().map((s, j, l) => carta(s, j === l.length - 1 ? 'pross' : 'dopo', j === l.length - 1 ? 2 : 1.35)).join('')}</button>`,
    spiega(b) {
      const v = b && A.cartomante.stato(b), q = Math.round((S.P.cimeli.includes('ventaglio') ? REGOLE.coppia.largo : REGOLE.coppia.meta) * 100); suono.fx('carta');
      foglio(`<div class="testa">${ritratto('mondo', 'cartomante', 1.5)}<div><h2>Le carte</h2><p>Ogni Colpo dà la prossima carta al nemico scelto. Se due hanno la stessa carta un filo li lega: il ${q}% di quello che prende uno arriva anche all'altro, danni e malanni.</p></div></div>
      <h3>I quattro semi</h3>${Object.entries(SEMI).map(([k, d]) => `<div class="voce ${v?.v[0] === k ? 'adesso' : ''}">${carta(k, '', 2.4)}<div><b>${d.n}</b><p>${colora(d.t(b))}.</p></div></div>`).join('')}
      ${voce('pot', 'Se dai a un nemico la carta che ha già è una coppia: l\'effetto vale doppio. Un tris vale triplo.')}${voce('tutti', 'La Tecnica li lega tutti, per intero, fino a fine turno. Usala per prima: poi ogni botta a uno è una botta a tutti.')}${voce('mira', 'Quando resta un nemico solo e ha una carta, prende un quarto di danni in più. La metà, dopo la Tecnica.')}
      <div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'mazzo', nome: 'Il mazzo', testo: `<p>${Object.values(SEMI).map(d => `${gli(d.g, 1.6)} <b>${d.n}.</b> ${colora(d.t({ a: n => Math.round(n * (1 + 0.25 * (P.arma.lv || 0))) }))}`).join('.</p><p>')}.</p><p class="nota">In questa discesa hai dato ${P.calate || 0} carte e fatto ${P.coppie || 0} coppie.</p>`, coda: '<button class="tasto piano" data-a="spiega">Come funzionano</button>' }),
    guida: () => ['Primo consulto', voce('', 'Ogni Colpo dà una carta al nemico scelto. Le prossime le vedi sopra le tue mosse, e ogni seme fa una cosa sua.', `<span class="mix">${carta('coppe', '', 2)}${carta('denari', '', 2)}${carta('spade', '', 2)}${carta('bastoni', '', 2)}</span>`) + voce('tutti', 'Se due nemici hanno la stessa carta un filo li lega: metà di quello che prende uno arriva anche all\'altro.') + voce('pot', 'Se gli dai la carta che ha già fa coppia, e l\'effetto raddoppia. Decidi tu a chi darla.') + voce('stella', 'La Tecnica li lega tutti fino a fine turno, e per intero. Usala per prima: poi ogni botta a uno è una botta a tutti.'), 'Lo sapevo'],
  };
  // ---------- L'Astrologo ----------
  A.astrologo = {
    stato: b => ({ prev: b.g.prev || [], n: b.P.stelle || 0, luna: b.P.arma.id === 'astrolabio' ? b.g.luna || 0 : null, ombra: b.P.arma.id === 'eclissi' ? b.g.ombra || 0 : null, pieno: !!b.f.pieno }),
    html: v => `<button class="acc cielo ${v.pieno ? 'pieno' : ''}" data-a="spiega" aria-label="Previsione: ${v.prev.map(p => PREVISIONI[p.k].t + (p.si ? ' Avverata.' : '')).join(' ')} Stelle accese: ${v.n}">${v.luna != null ? `<span class="lun">${gli(FASI[v.luna][1], 1.8)}</span>` : ''}${v.ombra != null ? `<span class="omb">${gli('eclisse', 1.6)}${v.ombra}</span>` : ''}<span class="prevs">${v.prev.map(p => `<span class="prev ${p.si ? 'si' : ''}">${gli(p.si ? 'spunta' : PREVISIONI[p.k].g, 1.35)}<em>${esc(PREVISIONI[p.k].n)}</em></span>`).join('')}</span>${stelleDi(v.n)}</button>`,
    spiega(b) {
      const P = S.P, n = P.stelle || 0, dopo = DISEGNI.find(d => n < d.q); suono.fx('stella');
      foglio(`<div class="testa">${ritratto('mondo', 'astrologo', 1.5)}<div><h2>Il cielo di oggi</h2><p>${n ? `Hai acceso ${n} ${n === 1 ? 'stella' : 'stelle'}: fai il ${perc(P)}% di danni in più, fino alla fine della discesa.` : 'Non hai ancora acceso nessuna stella. Ogni stella ti fa picchiare più forte, fino alla fine della discesa.'}</p></div></div>
      ${b?.g.prev?.length ? `<h3>${b.g.prev.length > 1 ? 'Le previsioni' : 'La previsione'} di questo turno</h3>${b.g.prev.map(p => `<div class="voce ${p.si ? '' : 'adesso'}">${gli(p.si ? 'spunta' : PREVISIONI[p.k].g, 3)}<div><p style="font-size:18px">${colora(PREVISIONI[p.k].t)}${p.si ? ' Fatto: una stella in più.' : ''}</p></div></div>`).join('')}` : ''}
      <h3>Le costellazioni</h3>${DISEGNI.map(d => `<div class="voce ${n >= d.q ? '' : 'spenta'}">${gli('stella', 3)}<div><b>${esc(d.n)}</b> <span class="quanti">${n >= d.q ? 'accesa' : `${n} su ${d.q}`}</span><p>${n >= d.q || d === dopo ? colora(d.t(P)) : 'Si vedrà. Con cielo sereno.'}</p></div></div>`).join('')}
      <p class="nota">Se la previsione non si avvera non succede niente. Al turno dopo ne fai un'altra.</p><div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'astrolabio', nome: `Stelle accese: ${P.stelle || 0}`, testo: `<p>Fai il ${perc(P)}% di danni in più, fino alla fine della discesa. Le previsioni avverate finora sono ${P.avverate || 0}.</p>`, coda: '<button class="tasto piano" data-a="spiega">Guarda il cielo</button>' }),
    esplora: P => P.stelle ? `<button class="acc cielo solo" data-a="spiega" aria-label="Stelle accese: ${P.stelle}">${stelleDi(P.stelle)}</button>` : '',
    guida: () => ['Prima previsione', voce('stella', 'A ogni turno fai una previsione. La leggi sopra le tue mosse: per esempio «3 Colpi», oppure «Uno cade».') + voce('pot', 'Se la fai avverare si accende una stella. Le stelle restano per tutta la discesa, e ognuna ti fa picchiare un po\' più forte.') + voce('fiato', 'Non sei obbligato. Se conviene fare altro fai altro, e al prossimo turno ne avrai una nuova.') + voce('luna2', 'Con l\'Astrolabio ogni Colpo fa girare la luna. La Congiunzione colpisce tutti, e con la luna piena fa il triplo.'), 'Era previsto'],
  };
  // ---------- quello che succede ----------
  const acc = (chi, v, o) => { if (S.P.chi === chi) v.acc = { ...(v.acc && !Array.isArray(v.acc) ? v.acc : A[chi].stato(S.b)), ...o }; }; // in due, solo se davanti c'è lui
  const centro = () => [vista.W / 2, vista.H * 0.5], lampo = (c, f, d) => { if (!vista.quieto) vista.velo = { c, f, t: 0, d }; }, scia = (x, y, cols) => vista.spruzzo(x, y, 16, cols, { v: 0.1, r: 14, su: 0.03, vita: 700 });
  Object.assign(E, {
    async calata(e, v) {
      acc('cartomante', v, { v: ARMI_K[S.P.arma.id]?.segnata ? [e.s] : e.resto.slice(0, 3) }); hud(); const [x, y] = cen(e.i); suono.fx(e.n > 1 ? 'coppia' : 'carta', e.n); const d = document.createElement('div'); d.className = 'volante'; d.style.cssText = `left:${x * vista.px}px;top:${y * vista.px}px`; d.innerHTML = carta(e.s, 'gira', 3); T.el.sopra.append(d); setTimeout(() => d.remove(), 620); scia(x, y, COLORI[e.s]);
      if (e.n > 1) numero(x, y - 26, e.n > 2 ? 'Tris!' : 'Coppia!', '#fbc447', e.n > 2 ? 'crit' : ''); else if (S.b && !S.b.fine) { if (legati(S.b, e.i).length) { S.filo = performance.now() + 500; suono.fx('coppia', 2); hudNemici(); } } await attendi(e.n > 1 ? 260 : 170);
    },
    async uniti(e, v) { const [cx, cy] = centro(); acc('cartomante', v, { uniti: true }); hud(); suono.fx('uniti'); vibra(40); lampo([255, 214, 120], 0.45, 520); for (const f of v.foes) if (f.hp > 0) { const [x, y] = cen(v.foes.indexOf(f)); vista.spruzzo(x, y, 26, [85, 90, 87], { v: 0.13, r: 22, vita: 900 }); } S.filo = performance.now() + 900; hudNemici(); await attendi(430); },
    async mescola(e, v) { acc('cartomante', v, { v: e.resto.slice(0, 3) }); hud(); suono.fx('mescola'); const m = document.querySelector('.mazzo'); m?.classList.add('mischia'); await attendi(260); },
    async scopa() { const [x, y] = centro(); suono.fx('mescola'); numero(x, y - 30, 'Scopa!', '#fbc447', 'crit'); vibra(30); await attendi(260); },
    async detto(e) { const [x, y] = cen(e.i); suono.fx('uniti'); lampo([150, 170, 255], 0.35, 420); numero(x, y - 28, 'Te l\'avevo detto', '#c9b8ff', ''); await attendi(300); },
    async previsione(e, v) { acc('astrologo', v, { prev: e.prev }); hud(); document.querySelector('.cielo')?.classList.add('nuova'); suono.fx('previsione'); await attendi(120); },
    async avverata(e, v) { acc('astrologo', v, { prev: e.prev }); hud(); await attendi(40); },
    async stella(e, v) {
      acc('astrologo', v, { n: e.tot }); hud(); document.querySelector('.cielo .st')?.classList.add('accesa'); const [x, y] = centro(); suono.fx('stella', e.n); vista.spruzzo(x, vista.H * 0.86, 22, [90, 88, 85], { v: 0.12, r: 26, su: 0.06, vita: 900 }); numero(x, vista.H * 0.68, `${gli('stella', 2.2)}${e.n > 1 ? ' +' + e.n : ''} Previsto`, '#cfe4ff', '');
      if (e.nuova) { suono.fx('livello'); lampo([170, 200, 255], 0.5, 700); numero(x, y - 20, esc(e.nuova), '#fbc447', 'crit'); dici(`Si è accesa una costellazione: ${e.nuova}.`, 3200); await attendi(560); } await attendi(230);
    },
    async cadente(e) { const [x, y] = cen(e.i); suono.fx('cadente'); vista.fulmineA?.(x, y, [90, 88]); vista.spruzzo(x, y, 18, [90, 88, 85], { v: 0.13, r: 12, vita: 700 }); await attendi(170); },
    async luna(e, v) { acc('astrologo', v, { luna: e.k }); hud(); if (e.k === 2) { suono.fx('previsione'); lampo([220, 232, 255], 0.3, 420); numero(vista.W / 2, vista.H * 0.62, 'Luna piena', '#e8f0ff', ''); await attendi(200); } else await attendi(40); },
    async plenilunio(e, v) { acc('astrologo', v, { pieno: true }); hud(); suono.fx('previsione'); lampo([220, 232, 255], 0.35, 520); numero(vista.W / 2, vista.H * 0.5, 'Luna piena', '#e8f0ff', 'crit'); await attendi(320); },
    async eclissi(e, v) { acc('astrologo', v, { ombra: 0 }); hud(); suono.fx('eclissi'); lampo([6, 4, 20], 0.86, 1100); vibra(70); numero(vista.W / 2, vista.H * 0.36, `${gli('eclisse', 3)} Eclissi`, '#c9b8ff', 'crit'); await attendi(560); },
  });
}
// i suoni: carte che scivolano, stelle che si accendono
export const suoniK = ({ nota, fruscio, hz, ora }) => ({
  carta: () => { fruscio({ f: 2600, f1: 5200, q: 0.9, d: 0.07, v: 0.3 }); fruscio({ f: 700, q: 1.4, d: 0.04, v: 0.34, t: ora() + 0.07 }); },
  coppia: n => { fruscio({ f: 2600, f1: 5200, q: 0.9, d: 0.07, v: 0.3 }); [76, 81, ...(n > 2 ? [88] : [])].forEach((m, i) => nota({ w: 0.25, f: hz(m), d: 0.16, v: 0.12, t: ora() + 0.06 + i * 0.07, eco: 0.3 })); },
  mescola: () => { for (let i = 0; i < 9; i++) fruscio({ f: 1500 + 260 * i, q: 1.6, d: 0.03, v: 0.26, t: ora() + i * 0.028 }); fruscio({ f: 600, q: 1.2, d: 0.06, v: 0.4, t: ora() + 0.29 }); },
  uniti: () => { [50, 57, 62, 65, 69].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.8, v: 0.13, t: ora() + i * 0.045, eco: 0.5 })); nota({ w: 'sine', f: 70, f1: 46, d: 0.5, v: 0.4 }); fruscio({ f: 900, f1: 3600, q: 0.7, d: 0.4, a: 0.12, v: 0.2 }); },
  previsione: () => { [83, 90].forEach((m, i) => nota({ w: 'sine', f: hz(m), d: 0.3, v: 0.07, t: ora() + i * 0.09, eco: 0.6 })); },
  stella: () => { [79, 86, 91, 98].forEach((m, i) => nota({ w: 'sine', f: hz(m), d: 0.42, v: 0.11, t: ora() + i * 0.055, eco: 0.6 })); fruscio({ f: 6400, tipo: 'highpass', q: 0.4, d: 0.24, v: 0.07 }); },
  cadente: () => { nota({ w: 'triangle', f: 2100, f1: 320, d: 0.24, v: 0.2, eco: 0.3 }); fruscio({ f: 4200, f1: 700, q: 0.8, d: 0.22, v: 0.26 }); nota({ w: 'sine', f: 130, f1: 50, d: 0.2, v: 0.45, t: ora() + 0.17 }); },
  eclissi: () => { nota({ w: 'sine', f: 196, f1: 49, d: 1.2, v: 0.4, eco: 0.5 }); [62, 61, 56, 50].forEach((m, i) => nota({ w: 0.5, f: hz(m), d: 0.5, v: 0.08, t: ora() + i * 0.12, eco: 0.5, lp: 1400 })); fruscio({ f: 2400, f1: 200, q: 0.5, d: 1, v: 0.3 }); },
  carte: () => { for (let i = 0; i < 14; i++) fruscio({ f: 1500 + 200 * i, q: 1.6, d: 0.03, v: 0.28, t: ora() + i * 0.03 }); [69, 74, 78, 81].forEach((m, i) => nota({ w: 'triangle', f: hz(m), d: 0.5, v: 0.15, t: ora() + 0.45 + i * 0.08, eco: 0.4 })); },
});
// la bisca: una tarantella che bara. Il fondo del pozzo: un carillon con l'eco
export const BRANI_K = {
  bisca: { bpm: 152, boss: 1, acc: 'Em Em B7 Em Am Em B7 Em'.split(' '), basso: '1.5.1.5.1.5.8.5.', perc: ['k.hsk.hsk.hsk.ss', 'k.hsk.hsk.hsktts'],
    tema: 'E5 . B4 E5 G5 . F#5 E5 D#5 . F#5 . B4 . . .|E5 F#5 G5 A5 B5 . G5 . E5 . G5 . B4 . . .|F#5 . D#5 . B4 . D#5 F#5 A5 . G5 F#5 D#5 . B4 .|G5 . F#5 . E5 . D#5 . E5 . B4 . E5 . . .|C5 . E5 . A5 . G5 F#5 E5 . C5 . A4 . . .|B4 . E5 . G5 . B5 A5 G5 . E5 . B4 . . .|A5 G5 F#5 E5 D#5 . F#5 . B5 . A5 . F#5 . D#5 .|E5 . . G5 F#5 . D#5 . E5 . . . E4 . . .' },
  pozzofondo: { bpm: 96, campane: 1, boss: 1, acc: 'Dm Bb F C Gm Dm A7 Dm'.split(' '), basso: '1...1...5...8...', goccia: ['8.5.3.5.8.5.3.5.', '..8..5..3..5..8.'], perc: ['k..hk..hk..hs.hh', 'k..hk..hk.ths.ss'],
    tema: 'D5 . . A5 . . F5 . . D5 . . E5 . F5 .|D5 . . F5 . . Bb5 . . A5 . . F5 . . .|C5 . . A5 . . G5 . . F5 . . E5 . D5 .|E5 . . G5 . . C6 . . Bb5 . . G5 . . .|D5 . . Bb5 . . A5 . . G5 . . F5 . G5 .|A5 . . F5 . . D5 . . F5 . . A5 . . .|G5 . . E5 . . C#5 . . E5 . . A5 . G5 .|F5 . E5 . D5 . . . A4 . . . D5 . . .' },
};
export const STANZE_K = { // le due stanze segrete, i loro muri
  15: { muri: ['osteria', 'bottiglieo', 'osteria', 'osteria', 'bottiglieo', 'osteria'], crepa: 'osteria', pav: 'cotto', sof: 'sofc', neb: [30, 9, 20], cald: [1.14, 0.94, 0.86], polv: [255, 200, 130] },
  16: { muri: ['roccia', 'roccia2', 'roccia', 'roccia', 'roccia2', 'roccia'], crepa: 'crepag', pav: 'pavg', sof: 'notte', neb: [8, 12, 34], cald: [0.94, 1.0, 1.12], polv: [190, 215, 255] },
};
