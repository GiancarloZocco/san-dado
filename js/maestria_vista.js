// La maestria sullo schermo: le mosse combo sopra le carte, il quadro coi tre livelli, la medaglia.
import { esc, gli, colora, ico } from './testi.js';
import { PERSONAGGI } from './personaggi.js';
import { COMBO, SCALE, TEMPI, PREMI_MAE, prova, stato, pronte } from './maestria.js';
const tacche = (n, q) => Array.from({ length: q }, (_, k) => `<i class="${k < n ? 'si' : ''}"></i>`).join('');
export function maestriaVista({ S, azioni, foglio, suono, dici, hud }) {
  // sopra le carte: quelle pronte si premono, le altre fanno vedere a che punto sei
  const riga = b => { if (!b || b.fine) return ''; const l = pronte(b).filter(c => c.pronta || c.id === 'sua' || c.ora > 1); if (!l.length) return ''; return `<div class="combo">${l.map(c => `<button class="${c.pronta && !S.occupato ? 'ora' : ''}" data-a="combo:${c.id}" style="--c:${c.col}" aria-label="${esc(c.n)}: ${c.pronta ? 'pronta' : `${c.ora} su ${c.q}`}">${gli(c.g, 1.7)}<span class="nm"><b>${esc(c.n)}</b>${c.pronta && !c.poi ? '' : `<span class="tac">${tacche(c.ora, c.q)}</span>`}</span></button>`).join('')}</div>`; };
  const scheda = (b, c, tasto) => `<div class="dett potente" style="--f:${c.col}"><p><b>${gli(c.g, 1.8)} ${esc(c.n)}</b>${c.pronta ? '' : ` <small>${c.ora} su ${c.q}</small>`}</p><p>${colora(c.t)}</p><p class="nota">Serve: ${esc(c.serve)}. ${esc(c.dove)} Non costa Fiato.</p>${c.id === 'meteo' ? `<p class="tempi">${TEMPI.map(([k, n, si]) => `<span class="${si(b) ? 'si' : ''}">${gli(k, 1.5)}${n}</span>`).join('')}</p>` : ''}${c.poi ? `<p class="nota">Se aspetti, a ${c.q} diventa ${esc(c.poi)}.</p>` : ''}${tasto || ''}</div>`;
  azioni.comboInfo = () => { const b = S.b; if (!b) return; foglio(`<div class="spazio"></div><h2>Mosse combo</h2>${pronte(b).map(c => scheda(b, c)).join('') || '<p>Per questo scontro le hai già usate tutte.</p>'}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`); };
  // il quadro coi tre livelli: prima di scendere, e nella Scheda
  const quadro = (M, chi, aperto) => { const s = stato(M, chi), p = prova(chi, s.l), C = COMBO[chi]; return `<div class="mae"><div class="capo"><b>Maestria</b><span class="tac">${tacche(s.l, 3)}</span><span>${s.l < 3 ? `Livello ${s.l} di 3` : 'Completa'}</span></div>${p ? `<p>${esc(p.t)}${p.n > 1 ? ` <b>${Math.min(s.n, p.n)} su ${p.n}</b>` : ''}</p>` : `<p>${gli(C.g, 1.6)} ${esc(C.n)}, Vuoto e Tempesta sono tuoi.</p>`}<ol>${PREMI_MAE.map((l, k) => `<li class="${s.l > k ? 'si' : ''}"><i>${s.l > k ? gli('spunta', 1.4) : gli('lucchetto', 1.4)}</i><span>${l.map(x => esc(x === 'La sua mossa combo' ? `${x}: ${C.n}` : x)).join('. ')}.</span></li>`).join('')}</ol>${aperto || !p ? '' : '<p class="nota">Quello che apri vale dalla discesa dopo.</p>'}</div>`; };
  // nella Scheda, durante la discesa: le combo che hai con te
  const mie = P => { const mae = P.mae ?? 3, C = COMBO[P.chi], o = []; if (mae > 1 && C) o.push([C, C.serve, 'Una volta a scontro.']); for (const X of Object.values(SCALE)) for (const g of X.gradini) if (g.liv <= mae) o.push([g, `${g.q} ${X.serve}`, X.dove]); return o.length ? `<h3>Mosse combo</h3>${o.map(([c, s, d]) => `<div class="dett potente" style="--f:${c.col}"><p><b>${gli(c.g, 1.8)} ${esc(c.n)}</b></p><p>${colora(c.t(null))}</p><p class="nota">Serve: ${esc(s)}. ${esc(d)}</p></div>`).join('')}` : ''; };
  const medaglia = x => { const C = PERSONAGGI[x.chi]; return [`Maestria ${x.mae} di 3`, `${C.n}: ${PREMI_MAE[x.mae - 1].map((t, k) => k ? t[0].toLowerCase() + t.slice(1) : t).join(', ')}. Dalla prossima discesa`]; };
  return { riga, quadro, mie, medaglia, combo: id => { const b = S.b, c = b && pronte(b).find(x => x.id === id); if (!c) return false; if (!c.pronta) { azioni.comboInfo(); return false; } return true; } };
}
export function comboStoria(E, T) {
  const { vista, suono, numero, attendi, cen, vibra } = T;
  E.combo = async e => {
    suono.fx('combo'); vibra([20, 40, 60]); const [x, y] = cen(e.i), rgb = [1, 3, 5].map(k => parseInt(e.col.slice(k, k + 2), 16));
    if (!vista.quieto) { vista.velo = { c: e.id === 'malanni' && e.n === 'Vuoto' ? [12, 4, 26] : rgb, f: e.n === 'Vuoto' ? 0.7 : 0.32, t: 0, d: 420 }; for (let k = 0; k < 3; k++) vista.spruzzo(e.id === 'malanni' ? x : vista.W * (0.25 + 0.25 * k), e.id === 'malanni' ? y : vista.H * 0.6, 12, e.n === 'Vuoto' ? [92, 41, 40] : [85, 90, 88], { v: 0.16, r: 26, su: 0.03, vita: 700 }); }
    numero(vista.W / 2, vista.H * 0.4, `${gli(e.g, 2.4)} ${esc(e.n)}!`, e.col, 'crit'); await attendi(620);
  };
}
export const suoniC = ({ nota, fruscio, hz, ora }) => ({
  combo: () => { [48, 60, 67, 72, 79].forEach((m, k) => nota({ w: k ? 'triangle' : 'sawtooth', f: hz(m), d: 0.5, v: k ? 0.16 : 0.1, t: ora() + k * 0.035, eco: 0.5 })); fruscio({ f: 260, f1: 3800, q: 0.7, d: 0.4, v: 0.3 }); nota({ w: 'sine', f: 90, f1: 38, d: 0.5, v: 0.5, t: ora() + 0.16 }); },
  st_vuoto: () => { nota({ w: 'sine', f: 240, f1: 36, d: 0.7, v: 0.4 }); fruscio({ f: 2600, f1: 120, q: 1.2, d: 0.6, v: 0.22 }); }, st_malora: () => nota({ w: 'triangle', f: 300, f1: 170, d: 0.24, v: 0.2 }),
});
