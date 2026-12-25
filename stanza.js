// La stanza col link: fa da "room" quando il gioco sta sul suo sito. Stessi comandi della pagina su Claude, così il tavolo non si accorge della differenza.
(() => {
  const caso = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''), memo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  const io = caso(12), per = [], on = {}; let codice = (new URL(location.href).searchParams.get('stanza') || '').toLowerCase(); if (!/^[a-z0-9]{8}$/.test(codice)) codice = '';
  let ws = null, aperta = false, mia = {}, timer = 0, avviso = 0, prove = 0, attesaOste = null, chiave = memo('feccia.tavolo.chiave'), sonoOste = false; const gente = new Map(), me = p => ({ peer: io, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: p, updatedAt: Date.now() }); gente.set(io, me({}));
  if (!chiave) { chiave = caso(32); memo('feccia.tavolo.chiave', chiave); }
  const avvisa = () => { if (avviso) return; avviso = requestAnimationFrame(() => { avviso = 0; const peers = [...gente.values()]; for (const f of per) f({ peers, joined: [], left: [], updated: [] }); }); if (document.hidden) { cancelAnimationFrame(avviso); avviso = 0; const peers = [...gente.values()]; for (const f of per) f({ peers, joined: [], left: [], updated: [] }); } };
  const manda = m => { if (aperta) ws.send(JSON.stringify(m)); }, dico = () => { timer = 0; manda({ k: 'p', x: mia }); };
  function collega() {
    if (!codice || (ws && ws.readyState < 2)) return; const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/stanza/${codice}?io=${io}`);
    w.onopen = () => { if (ws !== w) return; aperta = true; prove = 0; if (sonoOste || attesaOste) manda({ k: 'oste', c: chiave }); dico(); };
    w.onmessage = ({ data }) => { if (data === 'pong') return; let m; try { m = JSON.parse(data); } catch { return; }
      if (m.k === 'chi') return dico(); if (m.k === 'oste') { sonoOste = m.ok; attesaOste?.(m.ok); attesaOste = null; return; }
      if (m.k === 'p' && m.x && typeof m.x === 'object') { gente.set(m.da, { peer: m.da, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: true, presence: m.x, updatedAt: Date.now() }); return avvisa(); }
      if (m.k === 'v') { gente.delete(m.da); return avvisa(); } if (m.k === 'e') for (const f of on[m.t] || []) f({ topic: m.t, data: m.x, peer: m.da, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false }); };
    w.onclose = e => { if (ws !== w) return; aperta = false; ws = null; if (e.code === 4000) return; setTimeout(collega, Math.min(8000, 500 * 2 ** prove++)); };
  }
  setInterval(() => { if (aperta) try { ws.send('ping'); } catch { } }, 20000); addEventListener('online', () => { prove = 0; collega(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) { prove = 0; collega(); } });
  const room = {
    get codice() { return codice; }, get link() { return codice ? `${location.origin}/?stanza=${codice}` : ''; }, get mia() { return !!codice && memo('feccia.tavolo.mia') === codice; },
    async prepara() { // chi apre il tavolo: la stanza nasce adesso, e resta la stessa se ricarica
      if (!codice || memo('feccia.tavolo.mia') !== codice) { codice = caso(8); memo('feccia.tavolo.mia', codice); history.replaceState(null, '', `/?stanza=${codice}`); for (const k of [...gente.keys()]) if (k !== io) gente.delete(k); const w = ws; ws = null; aperta = false; try { w?.close(); } catch { } }
      const ok = new Promise(r => { attesaOste = r; setTimeout(() => r(null), 9000); }); if (aperta) manda({ k: 'oste', c: chiave }); else collega(); const v = await ok; if (v == null) throw { code: 'upstream_error' }; if (!v) throw { code: 'not_permitted' };
    },
    emit(t, d) { if (!sonoOste) return Promise.reject({ code: 'not_permitted' }); manda({ k: 'e', t, x: d ?? null }); return Promise.resolve(); }, on(t, f) { (on[t] ||= []).push(f); return () => { on[t] = on[t].filter(x => x !== f); }; },
    presence(p) { const q = { ...mia, ...p }; for (const k in q) if (q[k] == null) delete q[k]; if (JSON.stringify(q).length > 8000) return Promise.reject({ code: 'invalid_argument' }); mia = q; gente.set(io, me(q)); if (!timer) timer = setTimeout(dico, 33); avvisa(); return Promise.resolve(); },
    peers: () => [...gente.values()], onPeers(f) { per.push(f); setTimeout(avvisa, 0); return () => { per.splice(per.indexOf(f), 1); }; }, connected: () => aperta, onConnection: () => () => { }
  };
  window.claude = { use: async n => n === 'room' ? room : null }; collega();
})();
