// La maestria sullo schermo: le mosse combo sopra le carte, il quadro coi tre livelli, la medaglia.
import { esc, gli, colora, ico } from './testi.js';
import { PERSONAGGI } from './personaggi.js';
import { COMBO, PREMI_MAE, stato, pronte } from './maestria.js';
const tacche = (n, q) => Array.from({ length: q }, (_, k) => `<i class="${k < n ? 'si' : ''}"></i>`).join('');
export function maestriaVista({ S, azioni, foglio, suono, dici, hud }) {
  // sopra le carte: la sua combo. Spenta fa vedere a che punto sei, accesa si preme
  const passi = c => c.segni ? `<span class="segni">${c.segni.map(([g, si]) => `<i class="${si ? 'si' : ''}">${gli(g, 1.35)}</i>`).join('')}</span>` : `<span class="tac">${tacche(c.ora, c.q)}</span>`;
  const riga = b => { const c = b && pronte(b)[0]; return c ? `<div class="combo"><button class="${c.pronta && !S.occupato ? 'ora' : ''}" data-a="combo:${c.id}" style="--c:${c.col}" aria-label="${esc(c.n)}: ${c.pronta ? 'pronta' : `${c.ora} su ${c.q}`}">${gli(c.g, 1.7)}<b>${esc(c.n)}</b>${c.pronta ? '<em>usala</em>' : passi(c)}</button></div>` : ''; };
  const NOMI = { att: 'Colpo', stella: 'Tecnica', guardia: 'Mancina', lampo: 'Incanto', brucia: 'Fuoco', gelo: 'Gelo', muffa: 'Muffa', crepa: 'Crepa', toppar: 'toppa rossa', toppav: 'toppa verde', toppab: 'toppa blu', toppao: 'toppa d\'oro' }, manca = (c, chi) => { const l = (c.segni || []).filter(x => !x[1]).map(([g]) => chi === 'zolfo' && g === 'lampo' ? 'Fulmine' : NOMI[g]).filter(Boolean); return !l.length || l.length === c.segni.length || c.pronta ? '' : `<p class="centro">${l.length > 1 ? 'Ti mancano' : 'Ti manca'}: <b>${l.join(', ')}</b>.</p>`; };
  const scheda = (c, sotto = '') => `<div class="dett potente" style="--f:${c.col}"><p><b>${gli(c.g, 1.8)} ${esc(c.n)}</b>${sotto}</p><p>${colora(c.t)}</p><p class="nota">Serve: ${esc(c.serve)}. Una volta a scontro, e non costa Fiato.</p></div>`;
  azioni.comboInfo = () => { const c = S.b && pronte(S.b)[0]; if (!c) return; foglio(`<div class="spazio"></div><h2>La tua mossa combo</h2>${scheda(c, ` <small>${c.ora} su ${c.q}</small>`)}<p class="centro">${passi(c)}</p>${manca(c, S.P.chi)}<button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`); };
  // il quadro coi tre livelli: prima di scendere, e nella Scheda
  const premi = (chi, k) => PREMI_MAE[k].map(x => esc(x === 'La sua mossa combo' ? `${x}: ${COMBO[chi].n}` : x)).join('. ') + '.';
  const barra = (da, a) => `<div class="xpm"><i style="--da:${Math.round(da * 100)}%;--a:${Math.round(a * 100)}%"></i></div>`;
  const quadro = (M, chi) => { const s = stato(M, chi); return `<div class="mae l${s.l}"><div class="capo"><b>Maestria</b><span class="tac">${tacche(s.l, 3)}</span><span>${s.a == null ? 'Completa' : `${s.x} su ${s.a} XP`}</span></div>${barra(s.q, s.q)}<ol>${PREMI_MAE.map((l, k) => `<li class="${s.l > k ? 'si' : ''}"><i>${s.l > k ? gli('spunta', 1.4) : gli('lucchetto', 1.4)}</i><span>${premi(chi, k)}</span></li>`).join('')}</ol>${s.a == null ? '' : '<p class="nota">L\'esperienza arriva a fine discesa, che tu vinca o no: più vai giù, più ne prendi.</p>'}</div>`; };
  // a fine discesa: quanta ne ha presa ognuno, e che cosa si è aperto
  const fine = (l, volto, come = '') => (l || []).map(({ chi, n, prima: a, dopo: d }) => { const su = d.l > a.l; return `<div class="mae finale l${d.l}${su ? ' salita' : ''}"><div class="capo">${volto(chi, 0.8)}<div><b>${su ? `Maestria ${d.l} di 3!` : `Maestria ${d.l} di 3`}</b><small>${esc(PERSONAGGI[chi].n)}</small></div><span>+${n} XP</span></div>${barra(su ? 0 : a.q, d.q)}<p class="nota">${d.a == null ? 'Al massimo.' : `${d.x} su ${d.a} XP`}${come ? `<br>${come}` : ''}</p>${su ? `<p>${Array.from({ length: d.l - a.l }, (_, k) => premi(chi, a.l + k)).join(' ')}</p><p class="nota">Dalla prossima discesa.</p>` : ''}</div>`; }).join('');
  // nella Scheda, durante la discesa: le combo che hai con te
  const mie = P => { const C = COMBO[P.chi]; return C && (P.mae ?? 3) > 1 ? `<h3>Mossa combo</h3>${scheda({ ...C, t: C.t(null) })}` : ''; };
  return { riga, quadro, mie, fine, combo: id => { const b = S.b, c = b && pronte(b).find(x => x.id === id); if (!c) return false; if (!c.pronta) { azioni.comboInfo(); return false; } return true; } };
}
export function comboStoria(E, T) {
  const { vista, suono, numero, attendi, cen, vibra } = T;
  E.combo = async e => {
    suono.fx('combo'); vibra([20, 40, 60]); const [x, y] = cen(e.i), rgb = [1, 3, 5].map(k => parseInt(e.col.slice(k, k + 2), 16));
    if (!vista.quieto) { vista.velo = { c: e.n === 'Vuoto' ? [12, 4, 26] : rgb, f: e.n === 'Vuoto' ? 0.7 : 0.32, t: 0, d: 420 }; for (let k = 0; k < 3; k++) vista.spruzzo(e.n === 'Vuoto' ? x : vista.W * (0.25 + 0.25 * k), e.n === 'Vuoto' ? y : vista.H * 0.6, 12, e.n === 'Vuoto' ? [92, 41, 40] : [85, 90, 88], { v: 0.16, r: 26, su: 0.03, vita: 700 }); }
    numero(vista.W / 2, vista.H * 0.4, `${gli(e.g, 2.4)} ${esc(e.n)}!`, e.col, 'crit'); await attendi(620);
  };
}
export const suoniC = ({ nota, fruscio, hz, ora }) => ({
  combo: () => { [48, 60, 67, 72, 79].forEach((m, k) => nota({ w: k ? 'triangle' : 'sawtooth', f: hz(m), d: 0.5, v: k ? 0.16 : 0.1, t: ora() + k * 0.035, eco: 0.5 })); fruscio({ f: 260, f1: 3800, q: 0.7, d: 0.4, v: 0.3 }); nota({ w: 'sine', f: 90, f1: 38, d: 0.5, v: 0.5, t: ora() + 0.16 }); },
  st_vuoto: () => { nota({ w: 'sine', f: 240, f1: 36, d: 0.7, v: 0.4 }); fruscio({ f: 2600, f1: 120, q: 1.2, d: 0.6, v: 0.22 }); }, st_malora: () => nota({ w: 'triangle', f: 300, f1: 170, d: 0.24, v: 0.2 }),
});
