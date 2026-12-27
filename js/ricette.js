// Il becher di Mastro Zolfo: rosso, giallo, blu, e poi il verde. Trentaquattro ricette: si scoprono provando, e restano scritte nel ricettario.
// La prima volta che una ricetta parte, in una discesa, fa di più: conviene cambiare. E più ne conosci, più il laboratorio cresce (TAPPE).
import { ARMI } from './armi.js';
const C = { f: 'colpo' }, T = { f: 'tecnica' }, D = { f: 'dono' };
export const REAGENTI = { r: ['Rosso', 'brucia', '#ff9a2e'], g: ['Giallo', 'lampo', '#ffe45c'], b: ['Blu', 'gelo', '#98c3ec'], v: ['Verde', 'muffa', '#a7cf55'] };
// quante ne devi conoscere, e cosa cambia
export const TAPPE = [[8, 'Nella bandoliera entra il quarto reagente: il Verde. Quindici ricette nuove.'], [16, 'Cominci ogni scontro con un reagente già nel becher.'], [25, 'Tutte le ricette fanno il 15% in più.'], [34, 'Le sai tutte: un altro 15% in più, e non c\'è più niente che ti sorprenda.']];
export const quante = b => (b?.P?.note || []).length, verde = b => quante(b) >= TAPPE[0][0];
const colori = b => verde(b) ? 'rgbv' : 'rgb', MALI = ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato', 'folata', 'congelato', 'stordito'];
export const malanni = e => e ? MALI.filter(k => e.st[k] > 0).length : 0; // quanti malanni diversi ha addosso
export const dopoDi = (b, x) => { const c = colori(b); return c[(c.indexOf(x) + 1) % c.length]; }; // il colore dopo
const N = (b, n) => b ? Math.round(b.a(n) * (b.g.forte || 1) * (1 + 0.1 * (b.P?.suoi?.dose || 0) + (quante(b) >= TAPPE[2][0] ? 0.15 : 0) + (quante(b) >= TAPPE[3][0] ? 0.15 : 0))) : n; // la forza della ricetta: cresce con l'arma, e se il becher è caldo
const dn = (b, i, n) => b.stima(i, N(b, n), 'tecnica'), fl = (b, i, n) => b.stima(i, b.modifica('fulmine', N(b, n), i), 'fulmine');
export const RICETTE = {
  r: { n: 'Fiammifero', t: b => `${N(b, 5)} danni e Brucia ${N(b, 4)}.`, m: (b, i) => ({ d: dn(b, i, 5) }), fa(b, i) { b.colpisci(i, N(b, 5), T); b.stato(i, 'brucia', N(b, 4)); } },
  g: { n: 'Scintilla', t: b => `Un fulmine da ${N(b, 9)} danni.`, m: (b, i) => ({ d: fl(b, i, 9) }), fa(b, i) { b.fulmine(N(b, 9), i); } },
  b: { n: 'Brina', t: b => `${N(b, 5)} danni e Gelo 2.`, m: (b, i) => ({ d: dn(b, i, 5) }), fa(b, i) { b.colpisci(i, N(b, 5), T); b.stato(i, 'gelo', 2); } },
  rr: { n: 'Miccia', t: b => `${N(b, 9)} danni e Brucia ${N(b, 8)}.`, m: (b, i) => ({ d: dn(b, i, 9) }), fa(b, i) { b.colpisci(i, N(b, 9), T); b.stato(i, 'brucia', N(b, 8)); } },
  gg: { n: 'Batteria', t: b => `3 fulmini da ${N(b, 8)} danni su nemici a caso.`, m: (b, i) => ({ d: fl(b, i, 8), x: 3, caso: 1 }), fa(b) { for (let k = 0; k < 3 && !b.fine; k++) b.fulmine(N(b, 8)); } },
  bb: { n: 'Nevischio', t: b => `Gelo 2 a tutti i nemici, e tu prendi ${N(b, 8)} Guardia.`, m: b => ({ g: N(b, 8), s: 'Gelo 2 a tutti' }), fa(b) { b.statoTutti('gelo', 2); b.dai(N(b, 8)); } },
  rg: { n: 'Petardo', t: b => `${N(b, 13)} danni a tutti i nemici.`, m: (b, i) => ({ d: dn(b, i, 13), tutti: 1 }), fa(b) { b.tutti(N(b, 13), T); } },
  rb: { n: 'Fumo viola', t: b => `Muffa ${N(b, 4)} e Debole 2 al nemico scelto.`, m: b => ({ s: `Muffa ${N(b, 4)}` }), fa(b, i) { b.stato(i, 'muffa', N(b, 4)); b.stato(i, 'debole', 2); } },
  gb: { n: 'Acido', t: b => `Crepa 3 e ${N(b, 9)} danni al nemico scelto.`, m: (b, i) => ({ d: dn(b, i, 9) + 3 }), fa(b, i) { b.stato(i, 'crepa', 3); b.colpisci(i, N(b, 9), T); } },
  rrr: { n: 'Lanciafiamme', t: b => `${N(b, 12)} danni e Brucia ${N(b, 9)} a tutti i nemici.`, m: (b, i) => ({ d: dn(b, i, 12), tutti: 1 }), fa(b) { b.tutti(N(b, 12), T); b.statoTutti('brucia', N(b, 9)); } },
  ggg: { n: 'Temporale in bottiglia', t: b => `6 fulmini da ${N(b, 8)} danni su nemici a caso.`, m: (b, i) => ({ d: fl(b, i, 8), x: 6, caso: 1 }), fa(b) { for (let k = 0; k < 6 && !b.fine; k++) b.fulmine(N(b, 8)); } },
  bbb: { n: 'Zero assoluto', t: b => `Il nemico scelto salta il turno, tutti prendono Gelo 2 e tu ${N(b, 12)} Guardia.`, m: b => ({ g: N(b, 12), s: 'ferma' }), fa(b, i) { b.stordisci(i); b.statoTutti('gelo', 2); b.dai(N(b, 12)); } },
  rrg: { n: 'Dinamite', t: b => `${N(b, 32)} danni al nemico scelto, ${N(b, 12)} agli altri.`, m: (b, i) => ({ d: dn(b, i, 32) }), fa(b, i) { b.colpisci(i, N(b, 32), T); for (const j of b.vivi()) if (j !== i) b.colpisci(j, N(b, 12), T); } },
  rrb: { n: 'Febbre alta', t: b => `Brucia ${N(b, 9)} e Muffa ${N(b, 5)} al nemico scelto.`, m: b => ({ s: `Brucia ${N(b, 9)}` }), fa(b, i) { b.stato(i, 'brucia', N(b, 9)); b.stato(i, 'muffa', N(b, 5)); } },
  rgg: { n: 'Fuochi d\'artificio', t: b => `7 botti da ${N(b, 6)} danni su nemici a caso.`, m: (b, i) => ({ d: dn(b, i, 6), x: 7, caso: 1 }), fa(b) { for (let k = 0; k < 7 && !b.fine; k++) b.colpisci(b.aCaso(), N(b, 6), T); } },
  ggb: { n: 'Acido di batteria', t: b => `Crepa 3 e un fulmine da ${N(b, 9)} danni su ogni nemico.`, m: (b, i) => ({ d: fl(b, i, 9) + 3, tutti: 1 }), fa(b) { b.statoTutti('crepa', 3); for (const j of b.vivi()) if (!b.fine) b.fulmine(N(b, 9), j); } },
  rbb: { n: 'Elisir', t: b => `Ti curi di ${N(b, 8)}, prendi ${N(b, 6)} Guardia e ti togli tutti i malanni.`, m: b => ({ g: N(b, 6), s: `cura ${N(b, 8)}` }), fa(b) { for (const k of ['brucia', 'muffa', 'debole', 'crepa', 'appiccico', 'buio']) b.st[k] = 0; b.cura(N(b, 8)); b.dai(N(b, 6)); } },
  gbb: { n: 'Gelatina', t: b => `Prendi ${N(b, 18)} Guardia, e tutti i nemici prendono Debole 2.`, m: b => ({ g: N(b, 18), s: 'Debole a tutti' }), fa(b) { b.dai(N(b, 18)); b.statoTutti('debole', 2); } },
  rgb: { n: 'Pietra filosofale', t: b => `${N(b, 14)} danni a tutti i nemici, 10 monete, e riprendi 2 Fiato.`, m: (b, i) => ({ d: dn(b, i, 14), tutti: 1 }), fa(b) { b.tutti(N(b, 14), T); if (b.g.goccia) return; b.P.oro += 10; b.evento({ t: 'oro', n: 10 }); if (!b.fine) b.respira(2); } },
  // con il Verde
  v: { n: 'Muffetta', t: b => `${N(b, 4)} danni e Muffa ${N(b, 2)}.`, m: (b, i) => ({ d: dn(b, i, 4) }), fa(b, i) { b.colpisci(i, N(b, 4), T); b.stato(i, 'muffa', N(b, 2)); } },
  rv: { n: 'Fuoco fatuo', t: b => `${N(b, 6)} danni, più tutta la Brucia e la Muffa che il nemico ha addosso. Non le perde.`, m: (b, i) => ({ d: b.stima(i, fatuo(b, i), 'tecnica') }), fa(b, i) { b.colpisci(i, fatuo(b, i), T); } },
  gv: { n: 'Esaurimento', t: b => `Un fulmine da ${N(b, 7)} danni, e un altro per ogni malanno diverso del nemico scelto.`, m: (b, i) => ({ d: fl(b, i, 7), x: 1 + malanni(b.foes[i]) }), fa(b, i) { for (let k = 1 + malanni(b.foes[i]); k > 0 && !b.fine; k--) b.fulmine(N(b, 7), i); } },
  bv: { n: 'Camomilla', t: b => `Debole 2 a tutti i nemici, e ti curi di ${N(b, 4)}.`, m: b => ({ s: `cura ${N(b, 4)}` }), fa(b) { b.statoTutti('debole', 2); b.cura(N(b, 4)); } },
  vv: { n: 'Formaggio fuso', t: b => `Muffa ${N(b, 3)} a tutti i nemici.`, m: b => ({ s: `Muffa ${N(b, 3)} a tutti` }), fa(b) { b.statoTutti('muffa', N(b, 3)); } },
  rrv: { n: 'Compost', t: b => `${N(b, 8)} danni, e raddoppia la Brucia e la Muffa del nemico scelto: fino a ${N(b, 12)} in più.`, m: (b, i) => ({ d: dn(b, i, 8), s: 'raddoppia' }), fa(b, i) { b.colpisci(i, N(b, 8), T); for (const k of ['brucia', 'muffa']) { const e = b.foes[i], n = Math.min(N(b, 12), e.st[k] || 0); if (e.hp > 0 && n) b.stato(i, k, n); } } },
  ggv: { n: 'Rana elettrica', t: b => `4 fulmini da ${N(b, 7)} danni su nemici a caso, e chi viene preso prende anche Muffa ${N(b, 1)}.`, m: (b, i) => ({ d: fl(b, i, 7), x: 4, caso: 1 }), fa(b) { for (let k = 0; k < 4 && !b.fine; k++) { const j = b.aCaso(); b.fulmine(N(b, 7), j); if (!b.fine) b.stato(b.ok(j), 'muffa', N(b, 1)); } } },
  bbv: { n: 'Palude', t: b => `Gelo 3, Muffa ${N(b, 2)} e Crepa 1 a tutti i nemici.`, m: () => ({ s: 'tre malanni a tutti' }), fa(b) { b.statoTutti('gelo', 3); b.statoTutti('muffa', N(b, 2)); b.statoTutti('crepa', 1); } },
  rvv: { n: 'Spore roventi', t: b => `${N(b, 11)} danni e Muffa ${N(b, 2)} a tutti i nemici.`, m: (b, i) => ({ d: dn(b, i, 11), tutti: 1 }), fa(b) { b.tutti(N(b, 11), T); b.statoTutti('muffa', N(b, 2)); } },
  gvv: { n: 'Pettegolezzo', t: b => `Un fulmine da ${N(b, 14)} danni. Poi tutti i malanni del nemico scelto passano anche agli altri.`, m: (b, i) => ({ d: fl(b, i, 14), s: 'contagia' }), fa(b, i) { const st = { ...b.foes[i].st }; b.fulmine(N(b, 14), i); for (const j of b.vivi()) if (j !== i) for (const k of ['brucia', 'muffa', 'gelo', 'crepa', 'debole']) if (st[k] > 0 && !b.fine) b.stato(j, k, Math.min(st[k], N(b, 12))); } },
  bvv: { n: 'Sottovuoto', t: b => `Prendi ${N(b, 20)} Guardia, e quella che ti avanza resta anche al turno dopo.`, m: b => ({ g: N(b, 20), s: 'resta' }), fa(b) { b.dai(N(b, 20)); b.st.tieni = 1; } },
  rgv: { n: 'Cocktail della casa', t: b => `Un po' di tutto al nemico scelto: Brucia ${N(b, 5)}, Muffa ${N(b, 2)}, Gelo 2, Crepa 2, Debole 1.`, m: () => ({ s: 'cinque malanni' }), fa(b, i) { for (const [k, n] of [['brucia', N(b, 5)], ['muffa', N(b, 2)], ['gelo', 2], ['crepa', 2], ['debole', 1]]) b.stato(i, k, n); } },
  rbv: { n: 'Scambio di cortesie', t: b => `Prendi ${N(b, 10)} Guardia, e tutti i tuoi malanni passano al nemico scelto, raddoppiati.`, m: b => ({ g: N(b, 10), s: 'via i malanni' }), fa(b, i) { b.dai(N(b, 10)); for (const k of ['brucia', 'muffa', 'debole', 'crepa', 'appiccico', 'buio']) { const n = b.st[k] || 0; b.st[k] = 0; if (n && !['appiccico', 'buio'].includes(k)) b.stato(i, k, n * 2); } } },
  gbv: { n: 'Diagnosi', t: b => `${N(b, 9)} danni, e altri ${N(b, 9)} per ogni malanno diverso che il nemico scelto ha addosso.`, m: (b, i) => ({ d: b.stima(i, N(b, 9) * (1 + malanni(b.foes[i])), 'tecnica') }), fa(b, i) { b.colpisci(i, N(b, 9) * (1 + malanni(b.foes[i])), T); } },
  vvv: { n: 'Cantina allagata', t: b => `Muffa ${N(b, 4)} a tutti i nemici, e scatta subito una volta.`, m: b => ({ s: `Muffa ${N(b, 4)} a tutti` }), fa(b) { b.statoTutti('muffa', N(b, 4)); for (const j of b.vivi()) if (!b.fine && b.foes[j].st.muffa > 0) b.colpisci(j, b.foes[j].st.muffa, { f: 'stato', k: 'muffa', perf: true }); } },
};
const fatuo = (b, i) => { const e = b.foes[i]?.st || {}; return N(b, 6) + (e.brucia || 0) + (e.muffa || 0); };
// quanto spinge una ricetta in più: la prima volta di questa discesa, e la polvere lasciata dagli scoppi
export const PRIMA = 1.5; export const maiLanciata = (b, k) => !(b.P.lanciate || []).includes(k);
export const spinta = (b, k) => (maiLanciata(b, k) ? PRIMA : 1) * (1 + (b.g.polvere || 0));
export const chiave = l => [...l].sort((x, y) => 'rgbv'.indexOf(x) - 'rgbv'.indexOf(y)).join('');
export const capienza = b => ARMI[b.P.arma.id].capienza || (b.mod('largo') ? 4 : 3);
const pesca = b => { const c = colori(b); return c[Math.floor(b.caso() * c.length)]; };
export function prepara(b) { b.g.bec = (b.ha('bilancino') ? pesca(b) : '') + (quante(b) >= TAPPE[1][0] ? pesca(b) : ''); b.g.coda = pesca(b) + pesca(b) + pesca(b); b.g.forte = 1; }
export const conosce = (b, k) => (b.P.note || []).includes(k);
const nota = b => ({ t: 'reagente', bec: b.g.bec, coda: b.g.coda });
export function versa(b, k) { // un reagente finisce nel becher; se è pieno, scoppia in mano
  if (b.fine) return; const x = k || b.g.coda[0]; if (!k) b.g.coda = b.g.coda.slice(1) + pesca(b); b.g.bec = (b.g.bec || '') + x; b.evento({ ...nota(b), k: x }); b.chiama('versato', x);
  if (b.g.bec.length <= capienza(b)) return; if (!ARMI[b.P.arma.id].trabocca) return scoppia(b);
  const y = b.g.bec[0], f = b.g.forte || 1; b.g.bec = b.g.bec.slice(1); b.evento(nota(b)); b.g.forte = f * (b.mod('collo') ? 2 : 1); lancia(b, b.ok(b.tg), { k: y }); b.g.forte = f; b.chiama('traboccato'); // il primo che c'era esce, e fa effetto da solo
}
export const quantoScoppia = b => Math.round((ARMI[b.P.arma.id].botto?.(b, 6) || b.a(13)) * 1 + b.a(4) * (b.P?.suoi?.amianto || 0));
export function scoppia(b) {
  const n = quantoScoppia(b); b.g.bec = ''; b.evento({ t: 'scoppia' }); b.evento(nota(b)); b.tutti(n, D); if (b.ha('grembiule') || b.P.ruolo === 'bombarolo') b.g.polvere = Math.min(1.2, (b.g.polvere || 0) + 0.6); b.chiama('scoppiato'); if (!b.ha('grembiule') && !b.mod('gomma') && !b.f.guanti && b.P.ruolo !== 'bombarolo' && !b.fine) b.paga(Math.max(1, (ARMI[b.P.arma.id].botto ? 12 : 7) - 3 * (b.P.suoi?.amianto || 0)));
}
export function lancia(b, i, o = {}) { // parte la ricetta di quello che c'è dentro. In eco si rifà l'ultima
  const dentro = b.inEco && !o.k ? b.g.ultimaR || '' : o.k || b.g.bec || ''; if (!dentro) return; const k = chiave(dentro.slice(0, 3)), extra = dentro.slice(3), R = RICETTE[k];
  if (!o.k && !b.inEco) { b.g.ultimaR = dentro; b.g.bec = o.resta ? dentro.slice(-1) : ''; }
  const f0 = b.g.forte || 1, prima = maiLanciata(b, k), nuova = !conosce(b, k); if (nuova) b.P.note = [...(b.P.note || []), k]; const L = b.P.lanciate || []; if (!L.includes(k)) b.P.lanciate = [...L, k];
  b.evento({ t: 'ricetta', k, nuova: nuova ? 1 : 0, n: R.n, prima: prima ? 1 : 0 }); if (!o.k) { b.g.forte = f0 * (prima ? PRIMA : 1) * (1 + (b.g.polvere || 0)); b.g.polvere = 0; } b.evento(nota(b)); b.f.ricetta = (b.f.ricetta || 0) + 1; if (b.ok(i) >= 0) R.fa(b, b.ok(i)); if (extra && !b.fine && b.ok(i) >= 0) RICETTE[extra].fa(b, b.ok(i)); b.f.ricetta--; if (!o.k) b.g.forte = f0;
  if (!o.k || o.vera) { b.chiama('lanciata', k, dentro.length); if (!b.inEco) b.g.forte = 1; }
}
export function mostra(b, i, dentro) { // i numeri per la carta: solo se la ricetta è già scritta nel ricettario
  if (!dentro) return { s: 'vuoto' }; const k = chiave(dentro.slice(0, 3)), extra = dentro.slice(3), f0 = b.g.forte || 1; b.g.forte = f0 * spinta(b, k); const m = { ...RICETTE[k].m(b, i), n: conosce(b, k) ? RICETTE[k].n : 'Ricetta nuova' }; // il nome si scopre lanciandola, ma i numeri si vedono subito
  if (extra) { const x = RICETTE[extra].m(b, i); if (m.d != null && !m.x) m.d += x.d; m.s = [m.s, `e ${RICETTE[extra].n}`].filter(Boolean).join(', '); } b.g.forte = f0; return m;
}
export { C as COLPO };
