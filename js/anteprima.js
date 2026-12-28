// «Se la usi adesso»: prova la mossa su una copia dello scontro e racconta cosa farebbe. Niente danni doppi e niente Bug: quello che è fortuna resta fortuna.
const MALI = ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'debito', 'bagnato', 'folata', 'congelato', 'stordito'];
function una(b, a, i, s) {
  const c = b.copia(); c.ev = []; c.senzaCrit = 1; c.senzaBug = 1; if (s) c.P.R = { s: (b.P.R.s ^ Math.imul(s, 0x9e3779b1)) | 0 };
  const f0 = c.foes.map(e => ({ st: { ...e.st }, uid: e.uid })), g0 = c.guardia, h0 = c.P.hp, fi = c.fiato - c.costo(a), o0 = c.P.oro; if (!c.usa(a, i)) return null;
  const n = c.foes.map(() => 0), volte = c.foes.map(() => 0), para = c.foes.map(() => 0), vuoto = c.foes.map(() => 0); const via = {}; let crea = null, persa = 0, cura = 0, soffio = null; for (const e of c.ev) { if (e.t === 'volata') soffio ||= e; if (e.t === 'scappa') via[e.i] = 1; if (e.t === 'ferita') { n[e.i] += e.n; para[e.i] += e.g; if (e.n + e.g > 0) volte[e.i]++; } if (e.t === 'manca') vuoto[e.i]++; if (e.t === 'animata') crea = { f: e.f, vita: e.c.vita, n: e.c.n }; if (e.t === 'paga' || e.t === 'ahi') persa += e.n; if (e.t === 'cura') cura += e.n; }
  return { nemici: c.foes.map((e, k) => { const p = f0[k]; if (!p || b.foes[k].hp <= 0) return null; const st = {}; for (const m of MALI) { const v = (e.st[m] || 0) - (p.uid === e.uid ? p.st[m] || 0 : 0); if (v > 0 && e.hp > 0) st[m] = v; } return { i: k, d: n[k], para: para[k], vuoto: vuoto[k], volte: volte[k], muore: e.hp <= 0 && !via[k], via: via[k], st }; }).filter(Boolean), g: c.guardia - g0, cura, persa, fiato: Math.max(0, c.fiato - fi), resta: c.fiato, oro: c.P.oro - o0, vinta: c.fine === 'vinto', crea, soffio };
}
export function anteprima(b, a, i = b.tg) {
  if (i < 0 || !b.puo(a, i)) return null; const v = [una(b, a, i, 0), una(b, a, i, 7), una(b, a, i, 19)].filter(Boolean); if (!v.length) return null; if (v.some(x => x.nemici.some((e, k) => e.d !== v[0].nemici[k].d))) for (const s of [31, 53, 71, 97]) { const x = una(b, a, i, s); if (x) v.push(x); } const q = v[0], som = x => x.nemici.reduce((s, e) => s + e.d, 0);
  q.tot = Math.round(v.reduce((s, x) => s + som(x), 0) / v.length); q.caso = v.some(x => x.nemici.some((e, k) => e.d !== q.nemici[k].d)); // cambia da una volta all'altra: su chi va lo decide la sorte
  q.nemici.forEach((e, k) => { const l = v.map(x => x.nemici[k].d); e.min = Math.min(...l); e.max = Math.max(...l); e.muore = v.every(x => x.nemici[k].muore); });
  q.para = q.nemici.reduce((s, e) => s + e.para, 0); q.uguali = !q.caso && q.nemici.length > 1 && q.nemici.every(e => e.d === q.nemici[0].d && e.d > 0); q.st = {}; for (const e of q.nemici) for (const k in e.st) q.st[k] = Math.max(q.st[k] || 0, e.st[k]); if (q.st.congelato) delete q.st.stordito; return q;
}
