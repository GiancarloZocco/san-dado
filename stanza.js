// La stanza col link: fa da "room" quando il gioco sta sul suo sito. Stessi comandi della pagina su Claude, così il tavolo non si accorge della differenza.
(() => {
  const caso = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''), memo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  const io = caso(12), per = [], on = {}, lenta = 'lenta' in (document.currentScript?.dataset || {}); let piano = false; /* lenta: questa pagina può anche fare a meno della linea aperta */ let codice = (new URL(location.href).searchParams.get('stanza') || '').toLowerCase(); if (!/^[a-z0-9]{8}$/.test(codice)) codice = '';
  let ws = null, aperta = false, mia = {}, timer = 0, avviso = 0, prove = 0, attesaOste = null, chiave = memo('feccia.tavolo.chiave'), sonoOste = false; const gente = new Map(), me = p => ({ peer: io, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: p, updatedAt: Date.now() }); gente.set(io, me({}));
  if (!chiave) { chiave = caso(32); memo('feccia.tavolo.chiave', chiave); }
  const avvisa = () => { if (avviso) return; avviso = requestAnimationFrame(() => { avviso = 0; const peers = [...gente.values()]; for (const f of per) f({ peers, joined: [], left: [], updated: [] }); }); if (document.hidden) { cancelAnimationFrame(avviso); avviso = 0; const peers = [...gente.values()]; for (const f of per) f({ peers, joined: [], left: [], updated: [] }); } };
  const manda = m => { if (aperta) ws.send(JSON.stringify(m)); }, dico = () => { timer = 0; manda({ k: 'p', x: mia }); };
  // Se la linea aperta non parte (certi browser non la sanno tenere), la scrivania del Primario passa ogni secondo a lasciare e ritirare.
  async function passa() {
    piano = true; let da = '', falle = 0; ws = { readyState: 1, send(t) { if (t !== 'ping') da = t; }, close() { } }; addEventListener('pagehide', () => navigator.sendBeacon(`/stanza/${codice}?io=${io}`, '{"k":"ciao"}'));
    for (;;) { const t = da; da = ''; try { const r = await fetch(`/stanza/${codice}?io=${io}`, { method: 'POST', body: t }); if (!r.ok) throw r.status; const l = await r.json(); falle = 0; if (!aperta) { aperta = true; dico(); avvisa(); } for (const m of l) arriva(m); } catch { if (!da) da = t; if (++falle > 4 && aperta) { aperta = false; avvisa(); } } await new Promise(r => setTimeout(r, falle ? 3000 : [...gente.values()].some(p => p.presence.oste) ? 1100 : 4000)); }
  }
  function collega() {
    if (piano || !codice || (ws && ws.readyState < 2)) return; if (lenta && prove > 1) return void passa(); let w; try { w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/stanza/${codice}?io=${io}`); } catch { ws = null; if (lenta) passa(); return; }
    if (lenta) setTimeout(() => { if (ws === w && !aperta && !piano) { ws = null; try { w.close(); } catch { } passa(); } }, 5000);
    ultimo = Date.now(); w.onopen = () => { if (ws !== w) return; ultimo = Date.now(); aperta = true; prove = 0; if (sonoOste || attesaOste) manda({ k: 'oste', c: chiave }); dico(); };
    w.onmessage = ({ data }) => { if (ws !== w) return; ultimo = Date.now(); if (data === 'pong') return; let m; try { m = JSON.parse(data); } catch { return; } arriva(m); };
    w.onclose = e => { if (ws !== w) return; aperta = false; ws = null; if (e.code === 4000) return; setTimeout(collega, Math.min(8000, 500 * 2 ** prove++)); };
  }
  function arriva(m) {
      if (m.k === 'chi') return dico(); if (m.k === 'oste') { sonoOste = m.ok; attesaOste?.(m.ok); attesaOste = null; return; }
      if (m.k === 'p' && m.x && typeof m.x === 'object') { gente.set(m.da, { peer: m.da, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: true, presence: m.x, updatedAt: Date.now() }); return avvisa(); }
      if (m.k === 'v') { gente.delete(m.da); return avvisa(); } if (m.k === 'e') for (const f of on[m.t] || []) f({ topic: m.t, data: m.x, peer: m.da, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false });
  }
  // la linea può morire zitta (telefono che cambia rete o va in pausa): se non torna niente per un po', si rifà da capo senza aspettare che il browser se ne accorga
  let ultimo = Date.now();
  const batti = muta => { if (piano || document.hidden) return; if (ws && Date.now() - ultimo > muta) { const w = ws; ws = null; aperta = false; prove = 0; try { w.close(); } catch { } collega(); } else if (aperta) try { ws.send('ping'); } catch { } };
  setInterval(() => batti(13000), 5000); addEventListener('online', () => { prove = 0; batti(0); collega(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) { prove = 0; batti(6000); collega(); } });
  const room = {
    get codice() { return codice; }, get breve() { return codice.startsWith('osp') ? codice.slice(3).toUpperCase() : ''; }, /* cinque caratteri da dire a voce */
    entra(b) { const c = String(b || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!/^[a-z0-9]{5}$/.test(c)) return false; location.href = `${location.origin}/?stanza=osp${c}`; return true; }, get link() { return codice ? `${location.origin}/?stanza=${codice}` : ''; }, get mia() { return !!codice && memo('feccia.tavolo.mia') === codice; },
    async prepara() { // chi apre il tavolo: la stanza nasce adesso, e resta la stessa se ricarica
      if (!codice || memo('feccia.tavolo.mia') !== codice) { codice = 'osp' + caso(5); memo('feccia.tavolo.mia', codice); history.replaceState(null, '', `/?stanza=${codice}`); for (const k of [...gente.keys()]) if (k !== io) gente.delete(k); const w = ws; ws = null; aperta = false; try { w?.close(); } catch { } }
      const ok = new Promise(r => { attesaOste = r; setTimeout(() => r(null), 9000); }); if (aperta) manda({ k: 'oste', c: chiave }); else collega(); const v = await ok; if (v == null) throw { code: 'upstream_error' }; if (!v) throw { code: 'not_permitted' };
    },
    emit(t, d) { if (!sonoOste) return Promise.reject({ code: 'not_permitted' }); manda({ k: 'e', t, x: d ?? null }); return Promise.resolve(); }, on(t, f) { (on[t] ||= []).push(f); return () => { on[t] = on[t].filter(x => x !== f); }; },
    presence(p) { const q = { ...mia, ...p }; for (const k in q) if (q[k] == null) delete q[k]; if (JSON.stringify(q).length > 8000) return Promise.reject({ code: 'invalid_argument' }); mia = q; gente.set(io, me(q)); if (!timer) timer = setTimeout(dico, 33); avvisa(); return Promise.resolve(); },
    peers: () => [...gente.values()], onPeers(f) { per.push(f); setTimeout(avvisa, 0); return () => { per.splice(per.indexOf(f), 1); }; }, connected: () => aperta, onConnection: () => () => { }
  };
  window.claude = { use: async n => n === 'room' ? room : null }; collega();
})();
