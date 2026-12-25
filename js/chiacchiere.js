// La chat del tavolo: chi gioca si scrive senza uscire dal gioco. La tiene l'oste, che mette in fila i messaggi e li manda a tutti;
// gli amici lasciano i loro nella propria scheda della stanza, e restano lì finché l'oste non li ha presi. Alla scrivania del Primario non compare.
const LUNGO = 200, TIENE = 60, FUMETTO = '<svg viewBox="0 0 12 11" aria-hidden="true"><path d="M1 1h10v7H6v1H5v1H3V8H1z"/><path class="righe" d="M3 3h6v1H3zM3 5h4v1H3z"/></svg>';
const pulisci = t => String(t ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LUNGO);

// di: { stanza(), oste(), dillo(pacco), scheda(cose), chi(), colore(chi), suona(), cambia() }
export function chiacchiere(di) {
  let l = [], n = 0, attesa = [], nuovi = 0, d = null, bolla = 0, chiesto = 0, k = 0, caricata = '';
  const posto = () => 'feccia.chat.' + (di.stanza() || 'qui'), salva = () => { try { sessionStorage.setItem(posto(), JSON.stringify({ n, l })); } catch { } };
  function carica() { const p = posto(); if (caricata === p) return; caricata = p; l = []; n = 0; try { const v = JSON.parse(sessionStorage.getItem(p) || 'null'); if (v && Array.isArray(v.l)) { l = v.l.map(buono).filter(Boolean); n = l.length ? l[l.length - 1].n : 0; } } catch { } }
  const buono = m => { const t = pulisci(m?.t); return t && Number.isFinite(m.n) ? { n: m.n, id: String(m.id || '').slice(0, 90), c: typeof m.c === 'string' ? m.c.slice(0, 12) : null, s: pulisci(m.s).slice(0, 14) || 'Amico', t } : null; };
  const mio = m => { if (m.mio) return true; const io = di.chi(); return m.id.startsWith(io.io + ':') || !!io.chi && m.c === io.chi && m.s === io.nome; }; // chi ricarica la pagina cambia sigla, ma resta lui
  function metti(m) { l.push(m); if (l.length > TIENE) l.splice(0, l.length - TIENE); n = Math.max(n, m.n); attesa = attesa.filter(x => x.id !== m.id); }
  function arrivati(q) { // messaggi appena entrati nella lista
    salva(); if (d) return disegna(); const altri = q.filter(m => !mio(m)); if (!altri.length) return; nuovi += altri.length; di.cambia(); di.suona(); mostra(altri[altri.length - 1], altri.length);
  }

  // ---- l'oste: mette in fila
  function accetta(id, s, c, testo) { carica(); const t = pulisci(testo); if (!t || l.some(m => m.id === id)) return null; const m = { n: n ? n + 1 : Math.floor(Date.now() / 1000), id, c: c || null, s: pulisci(s).slice(0, 14) || 'Amico', t }; metti(m); return m; } // il primo numero viene dall'ora: se chi tiene il tavolo riapre la pagina, i nuovi vengono sempre dopo i vecchi
  const spedisci = (q, storia) => { for (let i = 0; i < q.length; i += 8) di.dillo({ p: 'chat', l: q.slice(i, i + 8), ...(storia ? { s: 1 } : {}) }); };
  const letti = {}; function legge(peer, s, c, pr) { // la scheda di un amico: i suoi messaggi, e se gliene manca qualcuno
    const q = []; for (const x of Array.isArray(pr.msg) ? pr.msg.slice(-5) : []) if (Array.isArray(x) && Number.isFinite(x[0])) { const m = accetta(`${peer}:${x[0]}`, s, c, x[1]); if (m) q.push(m); }
    if (q.length) { spedisci(q); arrivati(q); } const v = pr.cv; if (Array.isArray(v) && letti[peer] !== v[0]) { letti[peer] = v[0]; spedisci(l.filter(m => m.n > (+v[1] || 0)), true); }
  }
  // ---- l'amico: riceve, e se si accorge di essere indietro richiede
  function riceve(x) { carica(); const q = (Array.isArray(x?.l) ? x.l.slice(0, 12) : []).map(buono).filter(m => m && !l.some(y => y.n === m.n)); if (!q.length) return; const prima = n; for (const m of q) metti(m); l.sort((a, b) => a.n - b.n); if (attesa.length !== inviati) lascia(); if (prima || !x.s) return arrivati(q); salva(); if (d) return disegna(); nuovi += q.filter(m => !mio(m)).length; di.cambia(); } // appena entrato: i messaggi di prima si contano, senza suonare uno per uno
  function indietro(ultimo) { carica(); const ora = performance.now(); if (di.oste() || !(ultimo > n) || ora - chiesto < 1500) return; chiesto = ora; di.scheda({ cv: [Date.now() % 1e9 + ++k, n] }); }
  let inviati = 0; const lascia = () => { inviati = attesa.length; di.scheda({ msg: attesa.length ? attesa.map(m => [m.o, m.t]) : null }); };

  function manda(testo) {
    carica(); const t = pulisci(testo), io = di.chi(); if (!t) return false; if (di.oste()) { const m = accetta(`${io.io}:${Date.now()}`, io.nome, io.chi, t); if (m) { spedisci([m]); arrivati([m]); } return true; }
    if (attesa.length >= 5) return false; const o = Math.max(Date.now(), (attesa[attesa.length - 1]?.o || 0) + 1); attesa.push({ id: `${io.io}:${o}`, o, t, mio: 1, s: io.nome, c: io.chi }); lascia(); disegna(); return true;
  }

  // ---- il foglio della chat
  function disegna() {
    if (!d) return; const b = d.querySelector('.detti'), basso = b.scrollHeight - b.scrollTop - b.clientHeight < 60; b.textContent = ''; let prec = '';
    for (const m of [...l, ...attesa]) { const p = document.createElement('p'), io = mio(m); p.className = (io ? 'io' : '') + (attesa.includes(m) ? ' va' : ''); if (m.s !== prec) { const s = document.createElement('b'); s.textContent = io ? 'Tu' : m.s; const c = di.colore(m.c); if (c) s.style.color = c; p.append(s); } prec = m.s; const q = document.createElement('span'); q.textContent = m.t; p.append(q); b.append(p); }
    if (!b.childNodes.length) { const p = document.createElement('p'); p.className = 'vuota'; p.textContent = 'Ancora niente. Qui vi scrivete tra voi: il Primario non legge.'; b.append(p); } if (basso || attesa.length) b.scrollTop = b.scrollHeight;
  }
  const vv = window.visualViewport, sta = () => { if (d && vv) { d.style.top = vv.offsetTop + 'px'; d.style.height = vv.height + 'px'; d.querySelector('.detti').scrollTop = 1e6; } }; vv?.addEventListener('resize', sta); vv?.addEventListener('scroll', sta); // con la tastiera aperta resta sopra
  function chiudi() { d?.remove(); d = null; }
  function apri() {
    if (d) return chiudi(); carica(); viaBolla(); nuovi = 0; di.cambia(); d = document.createElement('div'); d.id = 'chat'; d.innerHTML = `<div role="dialog" aria-label="Chat del tavolo"><header><b>Chat del tavolo</b><button type="button" data-via aria-label="Chiudi la chat">×</button></header><div class="detti" role="log" aria-live="polite"></div><form><input maxlength="${LUNGO}" autocomplete="off" enterkeyhint="send" placeholder="Scrivi agli altri" aria-label="Il tuo messaggio"><button class="tasto forte">Invia</button></form></div>`;
    const i = d.querySelector('input'); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-via]')) chiudi(); }); d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (manda(i.value)) i.value = ''; i.focus(); }); d.querySelector('form button').addEventListener('pointerdown', e => e.preventDefault()); // la tastiera non si chiude a ogni invio
    document.body.append(d); disegna(); sta(); d.querySelector('.detti').scrollTop = 1e6; if (matchMedia('(hover:hover) and (pointer:fine)').matches) i.focus();
  }
  addEventListener('keydown', e => { if (d?.contains(e.target)) { e.stopImmediatePropagation(); if (e.key === 'Escape') chiudi(); } }, true); // qui dentro le lettere sono lettere, non comandi

  // ---- a chat chiusa: l'ultimo messaggio passa in alto per qualche secondo
  const viaBolla = () => { clearTimeout(bolla); document.querySelector('#chatNuovo')?.remove(); };
  function mostra(m, quanti) { viaBolla(); const b = document.createElement('button'), s = document.createElement('b'), t = document.createElement('span'), c = di.colore(m.c); b.id = 'chatNuovo'; s.textContent = m.s + (quanti > 1 ? ` (${quanti})` : ''); if (c) s.style.color = c; t.textContent = m.t; b.append(s, t); b.onclick = apri; document.body.append(b); bolla = setTimeout(viaBolla, 5500); }

  return { apri, legge, riceve, indietro, get ultimo() { carica(); return n; }, tasto: () => `<button data-chat aria-label="Chat del tavolo${nuovi ? `, ${nuovi} ${nuovi === 1 ? 'nuovo' : 'nuovi'}` : ''}">${FUMETTO}${nuovi ? `<u>${Math.min(99, nuovi)}</u>` : ''}</button>`,
    via(dimentica) { chiudi(); viaBolla(); nuovi = 0; attesa = []; inviati = 0; if (dimentica) { l = []; n = 0; salva(); } caricata = ''; } };
}
