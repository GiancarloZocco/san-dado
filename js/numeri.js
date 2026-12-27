// I numeri che escono durante uno scontro. Ognuno (nemico o eroe) ha una sola colonnina: i colpi della stessa mossa si sommano in un numero solo che cresce,
// i danni che arrivano da altro (topi, fulmini, muffa) stanno sotto, piccoli e con il loro segno, e i malanni messi stanno in fondo. Due colonnine non si coprono mai.
const VITA = 1000, VIA = 260, MOSSE = new Set(['colpo', 'tecnica', 'mano', 'incanto']);
const CONTA = /^(.*?)([+\-−])(\d+)$/s; // «segno +3»: si può sommare

export function numeri({ S, vista, el, cen, gli, segni, sotto }) {
  const col = new Map(); let calmo = null;
  const fermo = () => vista.quieto || (calmo ??= matchMedia('(prefers-reduced-motion:reduce)')).matches;
  const salto = (e, q = 1.4) => { if (!fermo()) e.animate?.([{ scale: q }, { scale: 1 }], { duration: 170, easing: 'steps(5)' }); };
  const petto = (i, cy) => { const a = vista.attore(S.vis.foes[i]), piedi = a.y || a.ty; return cy - (piedi - cy) * 0.12; }; // il numero grosso sta fermo qui, il resto si mette sotto
  // i numeri di un nemico scendono sotto la sua vita, i tuoi salgono sopra la testa: le figure restano libere
  const giu = c => c.i != null && !!S.vis?.foes[c.i], su = c => c.k[0] === 't';
  const cima = () => { let y = 1e9; for (const e of el.sopra.querySelectorAll('.foe .int,.foe .cartn')) y = Math.min(y, e.getBoundingClientRect().top); return y < 1e9 ? y - el.sopra.getBoundingClientRect().top : 1e9; }; // dove comincia la scritta più alta dei nemici
  // dai tuoi occhi non hai un corpo: con un nemico solo i tuoi numeri stanno di fianco, se no sopra a tutti
  const miei = () => { const solo = (S.vis?.foes.filter(e => e.hp > 0).length || 1) < 2; return solo ? { k: 't', x: vista.W * 0.17, capo: vista.suolo * 0.86 } : { k: 't', x: vista.W / 2, alto: 1 }; };
  // di chi è questo punto dello schermo
  function chi(x, y) {
    const eroe = i => { const [tx, ty] = vista.lato.testa(i), [, my] = vista.lato.mio(i); return { k: 't' + i, x: tx, y: ty + (my - ty) * 0.42, capo: vista.lato.cima(i) }; };
    if (S.vis && vista.tuo && x === vista.tuo[0] && y === vista.tuo[1]) return vista.diLato ? eroe(vista.lato.ora || 0) : miei();
    let k = null, meglio = 1e9;
    if (S.vis) S.vis.foes.forEach((f, i) => { const [cx, cy] = cen(i), dx = Math.abs(x - cx), dy = Math.abs(y - cy), d = dx * 2 + dy; if (dx <= 24 && dy <= 46 && d < meglio) { meglio = d; k = { k: 'n' + i, i, x: cx, y: petto(i, cy) }; } });
    if (vista.diLato && S.vis) vista.lato.eroi.forEach((q, i) => { const e = eroe(i), dx = Math.abs(x - e.x); if (dx <= 26 && Math.abs(y - e.y) < 60 && dx * 2 < meglio) { meglio = dx * 2; k = e; } });
    if (k) return k;
    return { k: Math.abs(x - vista.W / 2) < 20 ? 'c' : `l${Math.round(x / 24)}`, x, y: y + 14 };
  }
  function via(c) { if (col.get(c.k) === c) col.delete(c.k); clearTimeout(c.t); if (!c.d.isConnected) return; c.d.classList.add('via'); c.d.style.setProperty('--su', giu(c) ? '7px' : -Math.max(26, c.d.offsetHeight * (su(c) ? 0.3 : 0.9)) + 'px'); setTimeout(() => { c.d.remove(); testate(); }, VIA); }
  function prendi(q) {
    let c = col.get(q.k); if (c && (!c.d.isConnected || c.chiusa)) { via(c); c = null; }
    if (!c) {
      const d = document.createElement('div'); d.className = 'nums' + (giu(q) ? S.vis.foes.filter(f => f.hp > 0).length > 2 ? ' giu folla' : ' giu' : su(q) ? ' su' : '') + (q.k === 'c' ? ' cen' : q.i != null && S.vis.foes.filter(f => f.hp > 0).length > 3 ? ' poco' : ''); /* in quattro si stringono */ d.innerHTML = '<div class="pp"></div><div class="dd"></div><div class="cc"></div><div class="mm"></div><div class="ss"></div>'; el.sopra.append(d);
      c = { ...q, d, r: new Map(), p: d.children[0], g: d.children[1], q: d.children[2], m: d.children[3], s: d.children[4] }; col.set(q.k, c);
    }
    clearTimeout(c.t); c.t = setTimeout(() => via(c), VITA); return c;
  }
  function riga(c, k, dove, fai) { let r = c.r.get(k); if (r && !r.e.isConnected) r = null; if (!r) { r = { e: document.createElement('span'), n: 0, q: 0 }; c.r.set(k, r); dove.append(r.e); } r.q++; fai(r); if (dove === c.g) c.q.textContent = r.q > 1 ? `${r.q} colpi` : ''; salto(r.e); c.d.classList.toggle('solo', !c.g.childElementCount); sistema(); return r; }
  // le colonnine vicine si scostano di lato, e se non basta sale quella più in alto
  function sistema() {
    const px = vista.px, L = el.scena.clientWidth, HS = el.scena.clientHeight, cy = cima(), l = [...col.values()].filter(c => c.d.isConnected).map(c => { const w = c.d.offsetWidth, h = c.d.offsetHeight, m = w / 2 + 3; return { c, w, h, m, x: Math.max(m, Math.min(L - m, c.x * px)), y: giu(c) ? Math.min(HS - 3, sotto(c.i) + 5 + h) : su(c) ? c.alto ? Math.max(h + 44, cy - 5) : c.capo * px - 4 : c.k === 'c' ? Math.min(c.y * px + h / 2, Math.max(h + 44, cy - 5)) : c.y * px + h - c.p.offsetHeight - c.g.offsetHeight }; });
    for (let g = 0; g < 5; g++) for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) {
      const [A, B] = l[a].x <= l[b].x ? [l[a], l[b]] : [l[b], l[a]], o = (A.w + B.w) / 2 + 4 - (B.x - A.x), v = Math.min(A.y, B.y) - Math.max(A.y - A.h, B.y - B.h); if (o <= 0 || v <= 0) continue;
      if (o <= 44) { A.x = Math.max(A.m, A.x - o / 2); B.x = Math.min(L - B.m, B.x + o / 2); } else { const [su, giu] = A.y <= B.y ? [A, B] : [B, A]; su.y = giu.y - giu.h - 2; }
    }
    for (const q of l) { q.y = Math.max(q.h + 4, q.y); q.c.d.style.left = q.x + 'px'; q.c.d.style.top = q.y + 'px'; q.c.cima = q.y - q.h; q.c.fondo = q.y; } testate();
  }
  // finché i numeri passano sopra la mossa in arrivo di un nemico, o sopra i suoi malanni, quelli si fanno da parte
  function testate() {
    const su = [], mal = [], y0 = el.sopra.getBoundingClientRect().top; for (const c of col.values()) { const f = c.i != null && c.d.isConnected && el.sopra.querySelector(`[data-a="nemico:${c.i}"]`); if (!f) continue; const r = f.getBoundingClientRect(); if (c.cima < r.top - y0 - 1) su.push(c.i); mal.push(c.i); }
    for (const [k, l] of [['num', su], ['mal', mal]]) { const v = l.sort().join(' '); if ((el.sopra.dataset[k] || '') !== v) el.sopra.dataset[k] = v; }
  }

  function numero(x, y, t, colore, cls = '') {
    const q = chi(x, y), c = prendi(q), m = String(t).match(CONTA), ico = m && m[1].trim();
    if (m && q.k !== 'c') { const mio = !ico && m[2] !== '+'; return riga(c, m[1] + m[2] + (mio ? '' : cls), mio ? c.g : c.m, r => { r.n += +m[3]; r.e.className = mio ? cls + ' tuo' : ''; r.e.style.color = colore; r.e.innerHTML = m[1] + m[2] + r.n; }).e; }
    const r = riga(c, 'p' + t, c.p, r => { r.e.className = cls; r.e.style.color = colore; r.e.innerHTML = t + (r.q > 1 ? ` <small>x${r.q}</small>` : ''); }); while (c.p.childElementCount > (giu(c) ? 1 : 2)) { const v = c.p.firstChild; for (const [k, r] of c.r) if (r.e === v) c.r.delete(k); v.remove(); } /* una parola per volta */ sistema(); return r.e;
  }
  // il danno a un nemico: e è l'evento «ferita»
  function danno(e) {
    const [x, y] = cen(e.i), c = prendi({ k: 'n' + e.i, i: e.i, x, y: petto(e.i, y) }), f = e.k || e.f, mio = !e.f || MOSSE.has(e.f);
    riga(c, mio ? 'mio' : 'd' + (segni[f] || (e.f === 'stato' ? 'stato' : '')), mio ? c.g : c.m, r => {
      r.n += e.n; r.g = (r.g || 0) + (e.g || 0); r.c ||= e.crit; r.f = e.ferma || r.f; const scudo = r.g ? `<small class="par">${gli('guardia', 1.3)}${r.g}</small>` : '';
      r.e.className = mio && r.c ? 'crit' : r.n ? '' : 'picc'; r.e.style.color = !r.n ? '#aab6b8' : e.f === 'stato' ? '#a7cf55' : e.f === 'fulmine' ? '#ffe45c' : '#fffbe6';
      r.e.innerHTML = !r.n ? r.f && !r.g ? gli(r.f === 'scorza' ? 'duro' : 'percento', 2.4) : gli('guardia', 2.2) : (segni[f] ? gli(segni[f], 1.7) : '') + r.n + (r.c ? '!' : '') + scudo;
    });
  }
  // un malanno messo a un nemico
  function malanno(i, k, n) { const [x, y] = cen(i), c = prendi({ k: 'n' + i, i, x, y: petto(i, y) }); riga(c, 's' + k, c.s, r => { r.n += n; r.e.innerHTML = gli(k, 1.8) + (r.n > 0 ? '+' + r.n : r.n); }); }
  const svolta = () => { for (const c of col.values()) c.chiusa = true; }; // comincia un'altra mossa: i numeri di prima non si sommano più
  return { numero, danno, malanno, svolta };
}
