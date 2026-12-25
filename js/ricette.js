// Il becher di Mastro Zolfo: tre reagenti (rosso, giallo, blu) e diciannove ricette. Si scoprono provando, e restano scritte nel ricettario.
import { ARMI } from './armi.js';
const C = { f: 'colpo' }, T = { f: 'tecnica' }, D = { f: 'dono' };
export const REAGENTI = { r: ['Rosso', 'brucia', '#ff9a2e'], g: ['Giallo', 'lampo', '#ffe45c'], b: ['Blu', 'gelo', '#98c3ec'] };
const N = (b, n) => b ? Math.round(b.a(n) * (b.g.forte || 1)) : n; // la forza della ricetta: cresce con l'arma, e se il becher è caldo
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
  rgb: { n: 'Pietra filosofale', t: b => `${N(b, 14)} danni a tutti i nemici, 10 monete, e riprendi 2 Fiato.`, m: (b, i) => ({ d: dn(b, i, 14), tutti: 1 }), fa(b) { b.tutti(N(b, 14), T); b.P.oro += 10; b.evento({ t: 'oro', n: 10 }); if (!b.fine) b.respira(2); } },
};
export const chiave = l => [...l].sort((x, y) => 'rgb'.indexOf(x) - 'rgb'.indexOf(y)).join('');
export const capienza = b => ARMI[b.P.arma.id].capienza || (b.mod('largo') ? 4 : 3);
const pesca = b => 'rgb'[Math.floor(b.caso() * 3)];
export function prepara(b) { b.g.bec = b.ha('bilancino') ? pesca(b) : ''; b.g.coda = pesca(b) + pesca(b) + pesca(b); b.g.forte = 1; }
export const conosce = (b, k) => (b.P.note || []).includes(k);
const nota = b => ({ t: 'reagente', bec: b.g.bec, coda: b.g.coda });
export function versa(b, k) { // un reagente finisce nel becher; se è pieno, scoppia in mano
  if (b.fine) return; const x = k || b.g.coda[0]; if (!k) b.g.coda = b.g.coda.slice(1) + pesca(b); b.g.bec = (b.g.bec || '') + x; b.evento({ ...nota(b), k: x });
  if (b.g.bec.length > capienza(b)) scoppia(b);
}
export const quantoScoppia = b => Math.round((ARMI[b.P.arma.id].botto?.(b, 6) || b.a(13)) * (b.ha('grembiule') ? 2 : 1));
export function scoppia(b) {
  const n = quantoScoppia(b); b.g.bec = ''; b.evento({ t: 'scoppia' }); b.evento(nota(b)); b.tutti(n, D); b.chiama('scoppiato'); if (!b.ha('grembiule') && !b.mod('gomma') && !b.f.guanti && !b.fine) b.paga(ARMI[b.P.arma.id].botto ? 12 : 7);
}
export function lancia(b, i, o = {}) { // parte la ricetta di quello che c'è dentro. In eco si rifà l'ultima
  const dentro = b.inEco && !o.k ? b.g.ultimaR || '' : o.k || b.g.bec || ''; if (!dentro) return; const k = chiave(dentro.slice(0, 3)), extra = dentro.slice(3), R = RICETTE[k];
  if (!o.k && !b.inEco) { b.g.ultimaR = dentro; b.g.bec = o.resta ? dentro.slice(-1) : ''; }
  const nuova = !conosce(b, k); if (nuova) b.P.note = [...(b.P.note || []), k]; const L = b.P.lanciate || []; if (!L.includes(k)) b.P.lanciate = [...L, k];
  b.evento({ t: 'ricetta', k, nuova: nuova ? 1 : 0, n: R.n }); b.evento(nota(b)); R.fa(b, b.ok(i)); if (extra && !b.fine) RICETTE[extra].fa(b, b.ok(i));
  if (!o.k || o.vera) { b.chiama('lanciata', k, dentro.length); if (!b.inEco) b.g.forte = 1; }
}
export function mostra(b, i, dentro) { // i numeri per la carta: solo se la ricetta è già scritta nel ricettario
  if (!dentro) return { s: 'vuoto' }; const k = chiave(dentro.slice(0, 3)), extra = dentro.slice(3); if (!conosce(b, k)) return { s: '???' }; const m = { ...RICETTE[k].m(b, i), n: RICETTE[k].n };
  if (extra) { const x = RICETTE[extra].m(b, i); if (m.d != null && !m.x) m.d += x.d; m.s = [m.s, `e ${RICETTE[extra].n}`].filter(Boolean).join(', '); } return m;
}
export { C as COLPO };
