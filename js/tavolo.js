// Il tavolo: fino a quattro persone nella stessa partita, ognuna dal suo telefono. Chi apre il tavolo (l'oste) gioca davvero;
// gli altri vedono la stessa scena, disegnata dal loro telefono, e i loro tocchi vanno all'oste, che li esegue come se fossero suoi.
// Serve la "room" della pagina: ci entra solo chi è stato invitato. Senza, il gioco resta quello di sempre.
import { diario } from './attesa.js';
import { ATL } from './atlante.js';
import { disegnaSu } from './vista.js';
import { esc } from './testi.js';
import { CHI } from './ospdati.js';
import { NEMICI } from './nemici.js';
import { orecchio } from './suono.js';
import { PV } from './primario.js';
import { chiacchiere } from './chiacchiere.js';

const PARTI = ['foglio', 'sotto', 'squadra', 'sopra', 'alto', 'riga', 'mini'], EFF = ['spruzzo', 'fulmineA', 'taglio', 'pennella', 'salta', 'artigli'], PI2 = Math.PI / 2;
const VIETATI = /^(opzioni|cambia|molla|osp|tav|pv|finito|online|questa|zoom|titolo|riserva|scegli:|parti|tornaOsteria)/; // cose del telefono di chi tiene il tavolo
const TAG = new Set('b,i,u,p,h1,h2,h3,div,span,button,small,em,strong,img,canvas,br,ul,li,ol,label,header,nav,section,main,svg,path,g,circle,rect,line,polygon,polyline,ellipse'.split(',')), SVG = new Set('svg,path,g,circle,rect,line,polygon,polyline,ellipse'.split(','));
const ATT = /^(class|style|id|hidden|disabled|title|role|src|alt|width|height|viewBox|d|fill|stroke|stroke-width|points|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|transform|tabindex|data-[a-z0-9-]+|aria-[a-z]+)$/;
const memo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const attesa = ms => new Promise(r => setTimeout(r, ms));

// ---- da testo a pacchetto e ritorno: 4 KB al massimo per volta
async function stringi(s) {
  let b = new TextEncoder().encode(s), z = 0; if (b.length > 400 && window.CompressionStream) { try { b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); z = 1; } catch { } }
  let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return [btoa(t), z];
}
async function allarga(d, z) { let b = Uint8Array.from(atob(d), c => c.charCodeAt(0)); if (z) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); return new TextDecoder().decode(b); }

export function tavolo(T) {
  const { S, el, vista, suono, azioni, foglio, chiudi, dici, inMira, iconaPremio, infoMossa, infoNemico } = T;
  let room = null, provata = false, ruolo = null, nome = memo('feccia.tavolo.nome') || '', gente = [], striscia = null, permesso = false;
  const OSP = () => T.OSP, io = () => gente.find(p => p.sameTab)?.peer || 'io', oste = () => gente.filter(p => !p.sameTab && p.presence.oste).sort((a, b) => b.presence.t0 - a.presence.t0)[0] || null, pulito = s => String(s || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14);

  // ================= LA CHAT: solo tra chi gioca =================
  const CH = chiacchiere({ stanza: () => room?.codice, oste: () => ruolo === 'oste', dillo: x => room?.emit('pezzo', x).catch(() => { }), scheda: x => room?.presence(x).catch(() => { }), colore: c => CHI[c]?.col,
    chi: () => ({ io: io(), nome: pulito(nome), chi: ruolo === 'oste' ? S.O?.eroi.find(P => !sedie[P.chi])?.chi || null : chi }), suona: () => { const f = orecchio.f; orecchio.f = null; try { suono.fx('arriva'); } finally { orecchio.f = f; } }, cambia: () => { const b = striscia?.querySelector('[data-chat]'); if (b) b.outerHTML = CH.tasto(); } });
  azioni.tavChat = () => CH.apri();

  // ================= LA STRISCIA IN ALTO: chi c'è e a chi tocca =================
  let ultimaS = '';
  function disegnaStriscia(eroi, turno, coda = '') { // eroi: [chi], turno: quale
    if (!striscia) { striscia = document.createElement('div'); striscia.id = 'tavolo'; el.gioco.before(striscia); striscia.addEventListener('click', e => { if (e.target.closest('[data-alzati]')) alzati(); if (e.target.closest('[data-invita]')) invita(); if (e.target.closest('[data-chat]')) CH.apri(); }); document.body.classList.add('tav'); T.misura(); adatta(); }
    const h = `<i style="--cc:${CHI[eroi[turno]]?.col || '#fff'}"></i>` + `<b class="${coda.startsWith('Tocca a te') ? 'mio' : ''}">${esc(coda)}</b>${ruolo !== 'oste' || Object.keys(sedie).length ? CH.tasto() : ''}${ruolo === 'oste' && room?.link && Object.keys(sedie).length < Math.min(3, eroi.length) ? '<button data-invita aria-label="Manda il link agli amici">+</button>' : ''}<button data-alzati aria-label="Alzati dal tavolo">×</button>`; if (h !== ultimaS) striscia.innerHTML = ultimaS = h;
  }
  const invito = () => `Entra nell'ospedale San Dado con me: ${room.link}${room.breve ? ` (codice ${room.breve})` : ''}`, invita = () => { if (navigator.share) navigator.share({ text: invito() }).catch(() => { }); else window.open('https://wa.me/?text=' + encodeURIComponent(invito()), '_blank', 'noopener'); }; // solo sul sito: su Claude si entra con l'invito per email
  function viaStriscia() { striscia?.remove(); striscia = null; ultimaS = ''; eraMio = null; document.body.classList.remove('tav', 'nonmio'); }
  const alzati = () => { if (ruolo === 'oste' ? confirmaDoppio('chiude') : confirmaDoppio('esce')) { if (ruolo === 'oste') smetti(); else esciOspite(); } else dici(ruolo === 'oste' ? 'Tocca ancora la croce per chiudere il tavolo. La partita resta a te.' : 'Tocca ancora la croce per alzarti.', 2600); };
  let doppio = ['', 0]; const confirmaDoppio = s => { const ora = performance.now(), ok = doppio[0] === s && ora - doppio[1] < 3000; doppio = ok ? ['', 0] : [s, ora]; return ok; };

  let eraMio = null; const tocca = si => { document.body.classList.toggle('nonmio', !si); if (si && eraMio === false) { suono.fx('arriva'); try { if (S.M.imp.vibra) navigator.vibrate?.([70, 60, 70]); } catch { } } eraMio = si; }; // chi aspetta ha i tasti spenti; a chi tocca, il telefono vibra
  const scritta = (mio, chi, passi) => `Tocca a ${mio ? 'te' : chi}${passi == null ? '' : `: ${passi} ${passi === 1 ? 'passo' : 'passi'}`}`;

  // ================= CHI PUÒ TOCCARE COSA =================
  // La regola è una: preme chi ha il turno. In più, quando si sceglie chi fa una prova o chi prende una cosa, ognuno può toccare la propria faccia.
  function puo(mia, turno, str, scelta) { const [a, b, c] = str.split(':'); if (a === 'chi') return mia(turno) && +b === turno; if (a === 'vp') return mia(+b); if (a === 'ris' && b === 'chi') return mia(+c); if (scelta && a === 'ris' && /^[0-3]$/.test(b) && mia(+b)) return true; return mia(turno); }
  const turnoOra = () => { const f = !el.foglio.hidden && el.foglio, q = f && f.querySelector('.chi3 [aria-pressed="true"]')?.dataset.a; if (q && /^ris:chi:\d$/.test(q)) return +q.slice(8); const d = f && f.querySelector('[data-di]')?.dataset.di; return d != null && S.O?.eroi[d] ? +d : S.O?.k ?? 0; }; // data-di: questo cartello è di uno solo, anche se il turno è di un altro (chi ha alzato la cornetta, chi tira il dado)

  // ================= LE COSE DI UNO SOLO =================
  // data-per="0 2": lo vede solo il telefono di quei personaggi. data-tranne: solo gli altri. Ogni telefono lo decide per se'.
  const mioK = k => ruolo === 'oste' ? diChi(+k) === 'io' : ruolo === 'ospite' ? oste()?.presence.eroi?.[+k] === chi : true, tocca1 = s => s.split(' ').some(mioK);
  function segreti() { for (const p of [el.foglio, el.sopra, el.mini, el.squadra]) for (const n of p.querySelectorAll('[data-per],[data-tranne]')) { const via = n.dataset.per != null ? !tocca1(n.dataset.per) : !ruolo || tocca1(n.dataset.tranne); if (n.hidden !== via) n.hidden = via; } if (ruolo === 'oste' && S.O) velate(S.O.m, S.O.finte, S.O.eroi.some((P, k) => P.osp.paz >= 2 && diChi(k) === 'io')); }
  function velate(m, finte, vede) { const v = vede || !seduti().length && ruolo !== 'ospite' ? null : new Set((finte || []).map(([x, y]) => y * m.w + x)); Object.defineProperty(m, 'velate', { value: v, enumerable: false, configurable: true, writable: true }); } // le crepe inventate: per gli altri sono muri come tutti
  function sussurra(k, f, d, fa, s = 'sussurro') { // un suono (e un velo) per uno solo
    if (ruolo !== 'oste') return fa(); if (diChi(k) !== 'io') return logga('sus', diChi(k), s, f, d); const o = orecchio.f; orecchio.f = null; try { fa(); } finally { orecchio.f = o; } sentito.velo = vista.velo;
  }

  // ================= CONSIGLIA: quando sceglie un altro, toccare una carta gliela consiglia =================
  // Il nastro lo mette chi tiene il tavolo dentro la carta, e così arriva a tutti insieme al resto della pagina.
  const consigliabile = t => { const a = t?.dataset.a || ''; return !t || t.disabled ? '' : el.foglio.contains(t) ? /^(ris|prendi|compra|scelta|innesta|vai):/.test(a) && !/^ris:(ok|chi)/.test(a) && !t.closest('.chi3') ? 'carta' : '' : S.stato === 'scontro' || F0?.st === 'scontro' ? /^(usa|nemico):/.test(a) ? 'mossa' : '' : ''; };
  function consiglia(c, n, str) { // c: il personaggio di chi consiglia, n: il suo nome
    const t = [...(el.foglio.hidden ? el.gioco : el.foglio).querySelectorAll('[data-a]')].find(q => q.dataset.a === str), che = consigliabile(t); if (!che) return false;
    if (che === 'mossa') { const [k, x] = str.split(':'), b = S.b, m = b && (k === 'usa' ? b.def(x)?.n : b.foes[x]?.hp > 0 && (b.foes[x].nome || NEMICI[b.foes[x].id].n)); if (!m) return false; suono.fx('gira'); dici(k === 'usa' ? `${n} consiglia: ${typeof m === 'function' ? m(b) : m}` : `${n} consiglia di colpire ${m}`, 3200); return true; }
    const mio = `.nastro[data-da="${c}"]`, era = t.querySelector(mio); el.foglio.querySelectorAll(mio).forEach(x => { const p = x.parentElement; x.remove(); if (!p.querySelector('.nastro')) p.classList.remove('consi'); }); if (era) return true; // toccata due volte: ci ripensa
    const d = document.createElement('span'); d.className = 'nastro'; d.dataset.da = c; d.innerHTML = `<img src="${FACCE()[c] || ''}" alt="" style="width:26px;height:26px"><span>${esc(n)} la consiglia</span>`; t.prepend(d); t.classList.add('consi'); suono.fx('prendi'); return true;
  }

  // ================= L'OSTE =================
  let sedie = {}, visti = {}, chieste = {}, ver = {}, code = {}, eventi = [], nEv = 0, sporche = new Set(), guardiani = [], ore = [], ultimi = {}, sentito = {}, attPrima = new Map(), battito = 0, tGrandi = 0;
  const seduti = () => ruolo === 'oste' ? Object.keys(sedie) : [], diChi = k => sedie[S.O?.eroi[k]?.chi]?.peer || 'io', nomeDi = k => sedie[S.O?.eroi[k]?.chi]?.nome || nome;
  async function apri() {
    try { await room.prepara?.(); await room.emit('pezzo', { p: 'prova' }); } catch (e) { return avvisa('Il tavolo non si apre', e?.code === 'not_permitted' ? 'Può aprirlo solo chi ha fatto il gioco. Quando lo apre, qui compare il tasto per sederti.' : 'Il collegamento non risponde. Riprova tra poco.'); }
    ruolo = 'oste'; sedie = {}; visti = {}; ver = {}; code = {}; eventi = []; orecchio.f = (n, a) => logga('s', n, a);
    for (const n of EFF) { const f = vista[n]; let dentro = 0; vista[n] = (...a) => { if (!dentro) logga(n, a.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x)); dentro++; try { return f.apply(vista, a); } finally { dentro--; } }; } // gli effetti si raccontano a tutti
    for (const p of PARTI) { const m = new MutationObserver(() => { sporche.add(p); if (p !== 'riga') segreti(); }); m.observe(el[p], { subtree: true, childList: true, attributes: true, characterData: true }); guardiani.push(m); }
    ore = [setInterval(giroOste, 85), setInterval(spedisci, 42)]; await room.presence({ oste: 1, t0: Date.now(), nome, osp: null, chi: null, q: null }); arriva({ peers: gente }); giroOste(); OSP().inizio();
  }
  function smetti() { ore.forEach(clearInterval); guardiani.forEach(g => g.disconnect()); guardiani = []; for (const n of EFF) delete vista[n]; orecchio.f = null; CH.via(true); ruolo = null; sedie = {}; viaStriscia(); T.misura(); room?.presence({ oste: null, f: null, ev: null, ver: null, sedie: null, cn: null }).catch(() => { }); if (S.O) { dici('Tavolo chiuso. La partita continua da sola.', 3000); OSP().facce(); } else OSP().inizio(); }
  const logga = (n, ...a) => { eventi.push([++nEv, n, ...a]); while (eventi.length > 26) eventi.shift(); };

  function accogli() { // chi c'è, dove si siede, cosa ha toccato
    const ora = Date.now(), validi = S.O ? S.O.eroi.map(P => P.chi) : Object.keys(CHI); let cambia = false;
    for (const c in sedie) { const s = sedie[c], q = gente.find(p => p.peer === s.peer); if (q && (q.presence.chi === c || q.presence.chi == null)) s.via = 0; else if (q) { delete sedie[c]; cambia = true; } else if (!s.via) s.via = ora; else if (ora - s.via > 9000) { delete sedie[c]; cambia = true; dici(`${s.nome} si è alzato. ${CHI[c].n} lo muovi tu.`, 3600); } if (sedie[c] && !validi.includes(c)) { delete sedie[c]; cambia = true; } }
    for (const p of gente) {
      if (p.sameTab || !p.presence.osp) continue; const pr = p.presence, n = pulito(pr.nome) || 'Amico', c = pr.chi;
      if (typeof c === 'string' && validi.includes(c)) { const s = sedie[c]; if (!s && Object.keys(sedie).length < 3 || s && s.peer !== p.peer && s.nome === n && (s.via || (+pr.t0 || 0) > (s.t0 || 0))) { if (!s) dici(`${n} si siede: ${CHI[c].n}.`, 3000); sedie[c] = { peer: p.peer, nome: n, via: 0, t0: +pr.t0 || 0 }; delete chieste[p.peer]; tutto(); cambia = true; } }
      const q = Array.isArray(pr.q) ? pr.q : []; if (visti[p.peer] == null) visti[p.peer] = q.length ? q[q.length - 1][0] : 0;
      for (const t of q) if (Array.isArray(t) && t[0] > visti[p.peer]) { visti[p.peer] = t[0]; tocco(p.peer, t); }
      CH.legge(p.peer, n, Object.keys(sedie).find(x => sedie[x].peer === p.peer), pr);
      const m = pr.manca; if (m && chieste[p.peer] !== m.k && Array.isArray(m.l)) { chieste[p.peer] = m.k; for (const x of m.l.slice(0, 12)) if (ver[x] && !code[x]) prepara(x, true); }
    }
    if (cambia) { battito = 0; if (S.O) OSP().facce(); else if (el.foglio.querySelector('.porta-osp')) OSP().inizio(); }
  }
  function tocco(peer, [, tipo, x, y]) { // un amico ha toccato qualcosa: vale solo se quel tasto adesso c'è davvero
    if (!S.O) return; const mia = k => diChi(k) === peer, turno = turnoOra(), sopra = !el.foglio.hidden; if (typeof x === 'string' && x.length > 60) return;
    const premi = n => { if (!n) return; permesso = true; try { n.click(); } finally { permesso = false; } };
    if (tipo === 'comp') { const [k, n, c] = String(x).split('|'); if (diChi(+k) === peer) OSP().filo(+k, +n, c); return; }
    if (tipo === 'cons') { const c = Object.keys(sedie).find(q => sedie[q].peer === peer); if (c && typeof x === 'string' && !mia(turno)) consiglia(c, pulito(sedie[c].nome), x); return; }
    if (tipo === 'a') { if (typeof x !== 'string' || VIETATI.test(x)) return; const n = [...(sopra ? el.foglio : el.gioco).querySelectorAll('[data-a]')].find(q => q.dataset.a === x && !q.disabled && (q.offsetParent || q.closest('#sopra') || q.closest('[data-per]') && mia(+q.closest('[data-per]').dataset.per))); if (n && puo(mia, turno, x, !!n.closest('.chi3.alte'))) premi(n); }
    else if (!mia(turno)) return;
    else if (tipo === 'mini' && !sopra) premi(el.mini); else if (tipo === 'zaino' && !sopra) premi(document.querySelector('#bZaino'));
    else if (tipo === 'fuori' && sopra) premi(el.foglio.querySelector('[data-a="chiudi"]'));
    else if (tipo === 'carta' && sopra) { const c = el.foglio.querySelector('#mappaG'), r = c?.getBoundingClientRect(); if (r && x >= 0 && x <= 1 && y >= 0 && y <= 1) { permesso = true; try { c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height })); } finally { permesso = false; } } }
    else if (tipo === 'mossa' && !sopra && S.stato === 'scontro' && ['colpo', 'tecnica', 'mano', 'incanto'].includes(x)) infoMossa(x); else if (tipo === 'nemico' && !sopra && S.stato === 'scontro' && !S.occupato && S.vis?.foes[x]) infoNemico(+x);
  }
  // Prima di ogni tocco di chi tiene il tavolo: se il turno è di un altro, serve un secondo tocco.
  function posso(str, scelta) { if (ruolo !== 'oste' || !S.O || permesso || /^(opzioni|cambia|zoom|gettoni)/.test(str)) return true; const t = turnoOra(); if (puo(k => diChi(k) === 'io', t, str, scelta)) return true; if (confirmaDoppio(str)) return true; const io1 = S.O.eroi.find(P => !sedie[P.chi]); if (Object.keys(sedie).length && io1 && consiglia(io1.chi, pulito(nome), str)) { avvisino(`Consigliato a ${nomeDi(t)}. Tocca ancora per farlo tu`); return false; } dici(`Tocca a ${nomeDi(t)}. Tocca ancora se vuoi farlo tu.`, 2400); avvisino(`Tocca a ${nomeDi(t)}: tocca ancora per farlo tu`); return false; }
  function avvisino(t) { if (el.foglio.hidden || !striscia) return; const b = striscia.querySelector('b'); if (b) { b.textContent = t; ultimaS = ''; } }

  const FACCE = () => T.OSP.FAC || {};
  function leggi(n) { // un pezzo di pagina, raccontato con le sue parole
    if (n.nodeType === 3) return n.nodeValue; if (n.nodeType !== 1) return null; const t = n.nodeName.toLowerCase(); if (!TAG.has(t)) return null; const a = {};
    const suo = n.hasAttribute('data-per') || n.hasAttribute('data-tranne'); for (const { name, value } of n.attributes) { if (!ATT.test(name) || suo && name === 'hidden') continue; if (name === 'src') { const f = FACCE(); for (const c in f) if (f[c] === value) a.src = 'F:' + c; } else a[name] = value; }
    if (t === 'canvas') { const r = S.ritratti.find(q => q.c === n); if (r) return [t, a, 0, { r: [r.f, r.n, r.q || 0, r.fr || 4] }]; try { return [t, a, 0, { i: n.width ? n.toDataURL('image/webp', 0.62) : '' }]; } catch { return [t, a, 0]; } }
    const f = []; for (const c of n.childNodes) { const q = leggi(c); if (q != null && q !== '') f.push(q); } return f.length ? [t, a, f] : [t, a];
  }
  async function prepara(p, forza) { // la versione nuova di un pezzo, pronta da spedire a bocconi
    let s; if (p === 'mappa') { const m = S.O?.m; if (!m) return; s = JSON.stringify({ w: m.w, h: m.h, c: m.c.join(''), torce: m.torce, lume: m.lume, muriFissi: m.muriFissi, fi: S.O.finte || [] }); } else if (p === 'cose') { const m = S.O?.m; if (!m) return; s = JSON.stringify({ cose: m.cose.filter(c => c.t !== 'pg'), guardie: m.guardie }); } else if (p === 'salva') { s = OSP().copia(); if (!s) return; } else s = JSON.stringify([leggi(el[p]), S.nf || 0]);
    if (!forza && s === ultimi[p]) return; if (s !== ultimi[p]) { ultimi[p] = s; ver[p] = (ver[p] || 0) + 1; battito = 0; } const v = ver[p], [d, z] = await stringi(s); if (v !== ver[p]) return; const l = []; for (let i = 0; i < d.length; i += 3850) l.push(d.slice(i, i + 3850)); code[p] = { v, z, l, i: 0 };
  }
  const tutto = () => { for (const p of [...PARTI, 'mappa', 'cose', 'salva']) if (ver[p]) prepara(p, true); };
  function spedisci() { for (const p of [...PARTI.slice(0, 6), 'mappa', 'cose', 'mini', 'salva']) { const c = code[p]; if (!c) continue; room.emit('pezzo', { p, v: c.v, i: c.i, n: c.l.length, z: c.z, d: c.l[c.i] }).catch(() => { }); if (++c.i >= c.l.length) delete code[p]; return; } }

  function spia() { // a ogni quadro: quello che dura troppo poco per essere visto da un'occhiata ogni tanto
    if (ruolo !== 'oste' || !S.O) return;
    if (S.mov !== sentito.mov) { sentito.mov = S.mov; if (S.mov) { const m = S.mov, r = o => { const q = {}; for (const k in o) q[k] = Math.round(o[k] * 1e4) / 1e4; return q; }; logga('mov', r(m.da), r(m.a), m.ms, m.lin ? 1 : 0, m.passo ? 1 : 0); } }
    if (vista.velo !== sentito.velo) { sentito.velo = vista.velo; if (vista.velo) logga('velo', vista.velo.c, vista.velo.f, Math.round(vista.velo.t), vista.velo.d); }
    for (const k of ['scossa', 'guasto']) { const v = vista[k] || 0; if (v > (sentito[k] || 0) + 1) logga(k, Math.round(v)); sentito[k] = v; }
    if (S.stato === 'scontro' && S.vis) for (const e of S.vis.foes) { const a = vista.att.get(e.uid); if (!a) continue; let p = attPrima.get(a); if (!p) attPrima.set(a, p = {}); for (const k of ['lampo', 'scossa', 'affondo', 'posa']) { if (a[k] > (p[k] || 0) + 1) logga('att', e.uid, k, Math.round(a[k])); p[k] = a[k]; } if (a.morte >= 0 && !(p.morte >= 0)) logga('att', e.uid, 'morte', 0); p.morte = a.morte; }
  }
  let ultimoF = '';
  function giroOste() {
    if (ruolo !== 'oste') return; const ora = performance.now(), O = S.O; accogli(); segreti();
    if (O) {
      const t = turnoOra(), di = O.eroi.map((_, k) => nomeDi(k)); disegnaStriscia(O.eroi.map(P => P.chi), t, scritta(diChi(t) === 'io', di[t], OSP().passiOra)); tocca(diChi(t) === 'io'); OSP().tieniTurno();
      for (const p of PARTI) if (sporche.has(p) && !code[p] && ora - (sentito['t' + p] || 0) > (p === 'mini' ? 420 : 110)) { sporche.delete(p); sentito['t' + p] = ora; prepara(p); if (p === 'foglio' && el.foglio.querySelector('canvas:not(.rit)')) setTimeout(() => sporche.add('foglio'), 320); }
      if (ora - tGrandi > 240) { tGrandi = ora; if (!code.mappa) prepara('mappa'); if (!code.cose) prepara('cose'); if (!el.mini.hidden) sporche.add('mini'); if (!code.salva && Object.keys(sedie).length && ora - (sentito.tsalva || -1e9) > (O.fase === 'fine' ? 1500 : 15000)) { sentito.tsalva = ora; prepara('salva'); } } // ogni tanto la partita intera va anche sui telefoni degli amici: se chi tiene il tavolo sparisce, la riapre un altro
    } else if (striscia) { viaStriscia(); T.misura(); }
    const lotta = O && S.stato === 'scontro', q4 = x => Math.round(x * 1e4) / 1e4, r = el.gioco, cs = O && getComputedStyle(r), px = k => parseFloat(cs[k]) || 0;
    const f = O ? { st: S.stato, c: [q4(S.cam.x), q4(S.cam.y), q4(S.cam.a)], mv: S.mov ? 1 : 0, z: vista.zona, W: vista.W, H: vista.H, sz: [r.clientWidth - px('paddingLeft') - px('paddingRight'), r.clientHeight - px('paddingTop') - px('paddingBottom'), innerWidth, innerHeight], cl: r.className, mh: el.mini.hidden ? 1 : 0, cc: r.style.getPropertyValue('--cc'), zt: r.style.getPropertyValue('--zt'), ar: S.arena ? 1 : 0, g: S.g ? O.m.guardie.indexOf(S.g) : -1, bu: S.vis?.st?.buio > 0 ? 1 : 0, foe: lotta && S.vis ? S.vis.foes.map(e => [e.uid, e.id, Math.max(0, e.hp), e.st?.congelato ? 1 : 0]) : 0, tg: lotta && S.vis ? inMira() : -1, pg: O.m.cose.filter(c => c.t === 'pg' && !c.via).map(c => [c.fig, c.x, c.y, c.basso ? 1 : 0]), fo: vista.forma || [], np: O.nuovoP || 0, am: vista.amica ? { id: vista.amica.id, n: vista.amica.n, g: vista.amica.g, morte: vista.amica.morte } : 0, mu: orecchio.m, pa: OSP().passiOra, pz: O.eroi.map(P => P.osp.paz) } : null;
    const turno = O ? turnoOra() : 0, sd = {}; for (const c in sedie) sd[c] = [sedie[c].peer, sedie[c].nome]; const pacco = { f, ver: O ? { ...ver, salva: undefined } : {}, sedie: sd, turno, eroi: O ? O.eroi.map(P => P.chi) : null, cn: CH.ultimo || null }; let ev = eventi.slice(); while (ev.length && JSON.stringify(ev).length > 1700) ev.shift(); pacco.ev = ev;
    const s = JSON.stringify(pacco); if (s === ultimoF && ora - battito < 2000) return; ultimoF = s; battito = ora; room.presence({ ...pacco, b: Date.now() }).catch(e => { if (e?.code === 'invalid_argument') room.presence({ ...pacco, ev: ev.slice(-4), b: Date.now() }).catch(() => { }); });
  }

  // ================= L'OSPITE =================
  let casa = null, chi = null, conta = 0, coda = [], ho = {}, arrivi = {}, specchio = false, F0 = null, ultimoEv = 0, M = null, mondi = {}, foes = new Map(), mov = null, cam = { x: 0, y: 0, a: 0 }, ritratti = [], rt = 0, controllo = 0, nManca = 0, mancaDa = {}, ultimoB = 0, giocoB = 0, taglia = '', originali = new WeakMap(), brano = null, scontroG = -2;
  function siediti(c) { chi = c; ruolo = 'ospite'; casa = oste()?.peer; coda = []; room.presence({ osp: 1, nome, chi, t0: Date.now(), q: [], manca: null, oste: null }).catch(() => { }); clearInterval(controllo); controllo = setInterval(verifica, 450); segui(); }
  function esciOspite() { CH.via(); chi = null; clearInterval(controllo); room?.presence({ osp: null, chi: null, q: null, manca: null, msg: null, cv: null }).catch(() => { }); ruolo = null; stacca(); OSP().inizio(); }
  function manda(...t) { conta = Math.max(conta + 1, Date.now()); coda.push([conta, ...t]); if (coda.length > 5) coda.shift(); room.presence({ q: coda.slice() }).catch(() => { }); }
  function segui() { // è cambiato qualcosa dall'oste
    const o = oste(); if (ruolo !== 'ospite') return; if (!o) { if (casa) { casa = null; if (specchio) setTimeout(() => { if (ruolo === 'ospite' && !oste()) aspetta(); }, 5000); else stanza(); } return; }
    if (casa !== o.peer) { casa = o.peer; ho = {}; arrivi = {}; ultimoEv = 0; } const p = o.presence; CH.indietro(p.cn); if (p.b !== ultimoB) { ultimoB = p.b; giocoB = performance.now(); }
    const mio = p.sedie?.[chi]?.[0] === io(); if (!p.f || !mio) { if (specchio) stacca(); return stanza(); }
    if (!specchio) attacca(); F0 = p.f; if (striscia?.classList.contains('fermo')) { striscia.classList.remove('fermo'); velo(''); }
    const di = p.eroi.map(c => pulito(p.sedie[c]?.[1]) || pulito(p.nome)), t = p.turno; disegnaStriscia(p.eroi, t, scritta(p.eroi[t] === chi, di[t], p.f.pa)); tocca(p.eroi[t] === chi);
    veste(); const ev = Array.isArray(p.ev) ? p.ev : []; if (!ultimoEv && ev.length) ultimoEv = ev[ev.length - 1][0]; for (const e of ev) if (e[0] > ultimoEv) { ultimoEv = e[0]; try { effetto(e[1], e.slice(2)); } catch { } }
    if (F0.np !== ospite.np) { ospite.np = F0.np; const q = F0.np && ATL.nemici['matto_' + CHI[F0.np]?.fig]; ospite.pr ||= ATL.nemici.primario; ATL.nemici.primario = q || ospite.pr; } if (F0.mu !== brano) { brano = F0.mu; const [q, l] = String(brano || '').split('|'); suono.musica(q || null, l === '1'); }
  }
  const ospite = { np: 0, pr: null };
  function effetto(n, a) {
    const kx = vista.W / (F0.W || vista.W), ky = vista.H / (F0.H || vista.H); if (n === 's') return a[0] === 'fx' ? suono.fx(...a[1]) : a[0] === 'azione' ? suono.azione(...a[1]) : a[0] === 'nemico' ? suono.nemico(...a[1]) : 0;
    if (EFF.includes(n)) { const [x, y, ...r] = a[0]; return vista[n](x * kx, y * ky, ...r); } if (n === 'mov') { mov = { da: a[0], a: a[1], ms: a[2], lin: a[3], passo: a[4], t: 0 }; Object.assign(cam, a[0]); return; } if (n === 'velo') { vista.velo = { c: a[0], f: a[1], t: a[2], d: a[3] }; return; } if (n === 'scossa' || n === 'guasto') { vista[n] = a[0]; return; }
    if (n === 'sus') { if (a[0] === io()) { suono.fx(a[1]); if (a[3]) vista.velo = { c: [90, 40, 120], f: a[2], t: 0, d: a[3] }; } return; }
    if (n === 'att') { const e = foes.get(a[0]); if (e) vista.attore(e)[a[1]] = a[2]; }
  }
  function pezzo(m) { // arriva un boccone
    if (ruolo !== 'ospite' || m.peer !== casa) return; const d = m.data; if (d?.p === 'chat') return CH.riceve(d); if (!d || typeof d.d !== 'string' || !(PARTI.includes(d.p) || d.p === 'mappa' || d.p === 'cose' || d.p === 'salva')) return; if (ho[d.p] >= d.v) return; let a = arrivi[d.p]; if (!a || a.v !== d.v) a = arrivi[d.p] = { v: d.v, l: [], q: 0 }; if (a.l[d.i] == null) { a.l[d.i] = d.d; a.q++; } a.t = performance.now();
    if (a.q === d.n) { delete arrivi[d.p]; const v = d.v; allarga(a.l.join(''), d.z).then(s => { if (ho[d.p] >= v) return; ho[d.p] = v; if (d.p === 'salva') return OSP().tieniCopia(JSON.parse(s), pulito(oste()?.presence.nome) || 'un amico'); metti(d.p, JSON.parse(s)); }).catch(() => { }); }
  }
  function metti(p, x) {
    if (!specchio) { delete ho[p]; return; }
    if (p === 'mappa') { mondi.m = { ...x, c: Array.from(x.c, Number) }; M = null; } else if (p === 'cose') { mondi.c = x; M = null; }
    else { const [n, nf] = x; if (!Array.isArray(n)) return; vesti(el[p], n); if (p === 'foglio' || p === 'sopra' || p === 'mini' || p === 'squadra') segreti(); if (p === 'foglio' && nf !== mondi.nf) { mondi.nf = nf; el.foglio.scrollTop = 0; } ritratti = ritratti.filter(r => r.c.isConnected); }
  }
  // niente cartelloni: solo una riga in alto, e intanto si continua a vedere la partita
  function aspetta() { const b = striscia?.querySelector('b'); if (!b) return; striscia.classList.add('fermo'); b.textContent = 'Aspetto chi tiene il tavolo…'; ultimaS = ''; }
  function verifica() { // manca qualcosa? si richiede
    const o = oste(); if (!o || !specchio) return; const ora = performance.now(), v = o.presence.ver || {}, l = []; for (const p in v) if (ho[p] !== v[p] && !(arrivi[p] && ora - arrivi[p].t < 900)) { mancaDa[p] ||= ora; if (ora - mancaDa[p] > (ho[p] ? 1000 : 250)) { l.push(p); mancaDa[p] = ora; } } else delete mancaDa[p];
    if (l.length) room.presence({ manca: { k: ++nManca + Date.now() % 1e6, l } }).catch(() => { }); if (ora - giocoB > 7000 && !striscia?.classList.contains('fermo')) aspetta();
  }
  // ---- rifare la pagina dell'oste, cambiando solo quello che è cambiato
  const buono = (k, v) => ATT.test(k) && !(k === 'style' && /url\(|expression|javascript|@import/i.test(v)), FAX = v => typeof v === 'string' && v.startsWith('F:') ? FACCE()[v.slice(2)] || '' : '';
  function nuovo(s) { if (typeof s === 'string') return document.createTextNode(s); const t = TAG.has(s?.[0]) ? s[0] : 'span', n = SVG.has(t) ? document.createElementNS('http://www.w3.org/2000/svg', t) : document.createElement(t); vesti(n, s); return n; }
  function vesti(n, s) {
    const a = s[1] || {}; for (const { name } of [...n.attributes]) if (!(name in a) && ATT.test(name)) n.removeAttribute(name); for (const k in a) { const v = k === 'src' ? FAX(a[k]) : String(a[k]); if (buono(k, v) && n.getAttribute(k) !== v) n.setAttribute(k, v); }
    if (s[0] === 'canvas') return tela(n, s[3]); const f = Array.isArray(s[2]) ? s[2] : []; let i = 0; for (; i < f.length; i++) { const c = n.childNodes[i], q = f[i]; if (!c) n.append(nuovo(q)); else if (typeof q === 'string') { if (c.nodeType === 3) { if (c.nodeValue !== q) c.nodeValue = q; } else c.replaceWith(nuovo(q)); } else if (c.nodeType === 1 && c.nodeName.toLowerCase() === q[0] && (c.id || '') === (q[1]?.id || '') && !(q[1]?.class?.startsWith('num') && c.className !== q[1].class)) vesti(c, q); else c.replaceWith(nuovo(q)); }
    while (n.childNodes.length > f.length) n.lastChild.remove();
  }
  function tela(c, d) { if (d?.r) { const [f, n, q, fr] = d.r; if (!ATL[f]?.[n]) return; const v = ritratti.find(r => r.c === c); if (v && v.f === f && v.n === n) return; ritratti = ritratti.filter(r => r.c !== c); ritratti.push({ c, f, n, q: q || undefined, fr }); disegnaSu(c, f, n, 0, q || undefined); } else if (typeof d?.i === 'string' && d.i.startsWith('data:image/') && c._i !== d.i) { c._i = d.i; const im = new Image(); im.onload = () => { if (c._i === d.i) c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); }; im.src = d.i; } }
  // ---- stesse misure dello schermo dell'oste, rimpicciolite o ingrandite per stare in questo
  function regoleDi(iw, ih, gw) {
    const visita = l => { for (const r of l) { try { if (r.media && r.cssRules) { if (!originali.has(r)) originali.set(r, r.media.mediaText); const t = originali.get(r); if (/(min|max)-(width|height)|orientation/.test(t)) { let ok = true; for (const [, a, b, v] of t.matchAll(/(min|max)-(width|height):\s*([\d.]+)px/g)) { const q = b === 'width' ? iw : ih; if (a === 'min' ? q < +v : q > +v) ok = false; } const o = t.match(/orientation:\s*(\w+)/); if (o && (o[1] === 'landscape') !== iw > ih) ok = false; r.media.mediaText = iw ? ok ? 'all' : 'not all' : t; } visita(r.cssRules); }
      else if (r.style && (r.cssText.includes('vw') || originali.has(r))) { if (!originali.has(r)) { const o = {}; for (const p of r.style) { const v = r.style.getPropertyValue(p); if (/\dvw/.test(v)) o[p] = [v, r.style.getPropertyPriority(p)]; } originali.set(r, o); } const o = originali.get(r); for (const p in o) r.style.setProperty(p, iw ? o[p][0].replace(/([\d.]+)vw/g, (_, n) => n * iw / 100 + 'px') : o[p][0], o[p][1]); } } catch { } } };
    for (const s of document.styleSheets) { let l = null; try { l = s.cssRules; } catch { } if (l) visita(l); } void gw;
  }
  function adatta() {
    if (!specchio || !F0?.sz) return; const [gw, gh, iw, ih] = F0.sz, alto = striscia?.offsetHeight || 0, W = innerWidth, H = innerHeight - alto, k = Math.min(W / gw, H / gh), t = [gw, gh, iw, ih, W, H, alto].join(); if (t === taglia) return; taglia = t; regoleDi(iw, ih, gw);
    el.gioco.style.cssText = `position:absolute;width:${gw}px;height:${gh}px;max-width:none;margin:0;padding:0;left:${(W - gw * k) / 2}px;top:${alto}px;transform-origin:0 0;transform:scale(${k});`; misura();
  }
  function veste() { el.mini.hidden = !!F0.mh; const g = el.gioco, hd = g.classList.contains('hd'); let c = String(F0.cl).split(/\s+/).filter(x => /^[a-z0-9-]+$/i.test(x) && x !== 'hd'); if (hd) c.push('hd'); c = c.join(' ') + ' specchio'; if (g.className !== c) { g.className = c; requestAnimationFrame(misura); } adatta(); for (const [k, v] of [['--cc', F0.cc], ['--zt', F0.zt]]) if (/^[#\w().,% -]*$/.test(v || '') && g.style.getPropertyValue(k) !== v) g.style.setProperty(k, v || ''); }
  function misura() { if (!specchio) return; const w = el.scena.clientWidth, h = el.scena.clientHeight; if (w > 9 && h > 9) vista.misura(w, h); }
  function attacca() { specchio = true; S.specchio = true; ho = {}; arrivi = {}; mancaDa = {}; ultimoEv = 0; taglia = ''; M = null; mondi = {}; foes.clear(); vista.att.clear(); chiudi(); ultimoVelo?.remove(); }
  function stacca() { if (!specchio) return; specchio = false; S.specchio = false; velo(''); viaStriscia(); regoleDi(0); el.gioco.removeAttribute('style'); el.gioco.classList.remove('osp', 'lotta', 'loro', 'sf', 'specchio'); el.alto.hidden = el.squadra.hidden = el.mini.hidden = true; el.sopra.textContent = el.sotto.textContent = ''; vista.att.clear(); vista.velo = vista.amica = null; T.vesti(); T.misura(); brano = null; S.stato = 'osteria'; }
  let ultimoVelo = null; function velo(t, p) { ultimoVelo?.remove(); ultimoVelo = null; if (!t) return; const d = ultimoVelo = document.createElement('div'); d.id = 'fermo'; const b = document.createElement('b'), q = document.createElement('p'); b.textContent = t; q.textContent = p; d.append(b, q); document.body.append(d); }

  function disegna(dt) { // la scena, coi disegni di questo telefono
    if (!specchio) return false; const f = F0; if (!f || !mondi.m || !mondi.c || !vista.W) return true;
    M ||= { ...mondi.m, cose: mondi.c.cose, guardie: mondi.c.guardie }; { const v = (f.pz?.[oste()?.presence.eroi?.indexOf(chi)] || 0) >= 2; if (M.vede !== v) { M.vede = v; velate(M, M.fi, v); } } if (mov) { mov.t += dt; const q = Math.min(1, mov.t / mov.ms), e = mov.lin ? q : q * q * (3 - 2 * q); for (const k in mov.a) cam[k] = mov.da[k] + (mov.a[k] - mov.da[k]) * e; mov.salto = mov.passo ? Math.sin(q * Math.PI) * vista.H * 0.008 : 0; if (q >= 1) mov = null; } else if (!f.mv) [cam.x, cam.y, cam.a] = f.c;
    const lotta = f.st === 'scontro'; if (scontroG !== (lotta ? f.g : -2)) { scontroG = lotta ? f.g : -2; vista.att.clear(); foes.clear(); vista.part = []; } let m = M; if (lotta && f.ar) { const k = f.c.join(); if (mondi.ka !== k || mondi.da !== M) { mondi.ka = k; mondi.da = M; mondi.ar = vista.arena(M, Math.round(f.c[0]), Math.round(f.c[1]), ((Math.round(f.c[2] / PI2) % 4) + 4) % 4); } m = mondi.ar; }
    m.cose = f.pg.length ? [...M.cose0 || (M.cose0 = mondi.c.cose), ...f.pg.map(([fig, x, y, basso]) => ({ t: 'pg', fig, x, y, basso }))] : M.cose0 || mondi.c.cose; vista.zona = f.z; vista.forma = f.fo; vista.inLotta = lotta;
    const b = 0.32; vista.mondo(m, cam.x + 0.5 - Math.sin(cam.a) * b, cam.y + 0.5 + Math.cos(cam.a) * b, cam.a, { salto: mov?.salto || 0, senza: lotta ? m.guardie[f.g] : null, buio: lotta ? 0.16 : 0, oriz: lotta ? 0.42 : 0.47, premio: iconaPremio, lanterna: f.bu && lotta ? 0.55 : undefined });
    if (lotta && f.foe) { const l = f.foe.map(([uid, id, hp, ge]) => { let e = foes.get(uid); if (!e || e.id !== id) foes.set(uid, e = { uid, id, st: {} }); e.hp = hp; e.st.congelato = ge; return e; }); vista.nemici(l, f.tg, dt); }
    if (f.am) { const a = vista.amica; if (!a || a.id !== f.am.id) vista.amica = { ...f.am }; else { a.n = f.am.n; if (f.am.morte >= 0 && !(a.morte >= 0)) a.morte = 0; } } else if (vista.amica && !(vista.amica.morte >= 0)) vista.amica = null;
    vista.mostra(dt); if ((vista.t / 200 | 0) !== rt) { rt = vista.t / 200 | 0; for (const r of ritratti) if (r.c.isConnected) disegnaSu(r.c, r.f, r.n, vista.calmo ? 0 : rt % (r.fr || 4), r.q); } return true;
  }

  // ---- i tocchi dell'ospite
  function toccato(e) {
    if (ruolo === 'oste') { const t = e.target.closest('[data-a]'), z = e.target.closest('#bZaino,#mini'); if (S.O && !permesso && (t ? !t.disabled && !posso(t.dataset.a, !!t.closest('.chi3.alte')) : z ? !posso('zaino') : e.target.id === 'mappaG' && !posso('mappa'))) { e.stopPropagation(); e.preventDefault(); } return; }
    if (!specchio) return; e.stopPropagation(); e.preventDefault(); const o = oste(); if (!o) return; const p = o.presence, mia = k => p.eroi[k] === chi, t = e.target.closest('[data-a]'), mio = mia(p.turno), no = () => { const d = pulito(p.sedie[p.eroi[p.turno]]?.[1]) || pulito(p.nome); segno(`Tocca a ${d}`); };
    if (t) { if (t.disabled) return; const a = t.dataset.a; if (VIETATI.test(a)) return segno('Questo lo tocca chi tiene il tavolo'); if (!puo(mia, p.turno, a, !!t.closest('.chi3.alte'))) { if (!consigliabile(t)) return no(); suono.tocco(); segno(`Consigliato a ${pulito(p.sedie[p.eroi[p.turno]]?.[1]) || pulito(p.nome)}`); return manda('cons', a); } suono.tocco(); t.classList.add('mandato'); setTimeout(() => t.classList.remove('mandato'), 500); return manda('a', a); }
    if (e.target.id === 'mappaG') { if (!mio) return no(); const r = e.target.getBoundingClientRect(); return manda('carta', (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }
    if (e.target.closest('#mini')) return mio ? manda('mini') : no(); if (e.target.closest('#bZaino')) return mio ? manda('zaino') : no(); if (e.target.closest('#bOpz')) segno('Le impostazioni sono di chi tiene il tavolo');
  }
  function segno(t) { if (!striscia) return; const b = striscia.querySelector('b'); if (b) { b.textContent = t; b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); ultimaS = ''; setTimeout(() => { if (specchio) segui(); }, 1500); } }
  let giu = null, lungo = 0;
  const passo = a => { const o = oste(); if (!o) return; if (o.presence.eroi[o.presence.turno] !== chi) return segno(`Tocca a ${pulito(o.presence.sedie[o.presence.eroi[o.presence.turno]]?.[1]) || pulito(o.presence.nome)}`); manda('a', a); };
  el.gioco.addEventListener('click', toccato, true);
  el.gioco.addEventListener('pointerdown', e => { if (!specchio) return; e.stopPropagation(); giu = { x: e.clientX, y: e.clientY, s: el.scena.contains(e.target) && !e.target.closest('#mini,[data-a]') }; clearTimeout(lungo); const m = e.target.closest('[data-m]'), n = e.target.closest('.foe'); if (m || n) lungo = setTimeout(() => { giu = null; m ? manda('mossa', m.dataset.m) : manda('nemico', +n.dataset.a.split(':')[1]); }, 450); }, true);
  for (const n of ['pointercancel', 'pointerleave']) el.gioco.addEventListener(n, () => { if (specchio) clearTimeout(lungo); }, true);
  el.gioco.addEventListener('pointerup', e => { // sulla scena: di lato ci si gira, in mezzo si va avanti
    if (ruolo === 'oste' && S.O && !permesso && el.scena.contains(e.target) && !e.target.closest('#mini,[data-a]') && S.stato === 'esplora' && el.foglio.hidden && !posso('passo:1')) { e.stopPropagation(); return; }
    if (!specchio) return; e.stopPropagation(); clearTimeout(lungo); const g = giu; giu = null; if (!g?.s || F0?.st !== 'esplora' || !el.foglio.hidden) return; const dx = e.clientX - g.x, dy = e.clientY - g.y, r = el.scena.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) return passo(dx > 0 ? 'gira:-1' : 'gira:1'); if (Math.abs(dy) > 34) return passo(dy < 0 ? 'passo:1' : 'passo:-1'); passo(u < 0.24 ? 'gira:-1' : u > 0.76 ? 'gira:1' : 'passo:1');
  }, true);
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('input')) { e.stopPropagation(); if (e.key === 'Enter') el.foglio.querySelector('.tasto.forte')?.click(); return; }
    const k = e.key.toLowerCase(); if (ruolo === 'oste' && S.O && !e.metaKey && !e.ctrlKey && !e.altKey && /^(arrow|[wasdmifrnbe1-4 ]$)/.test(k) && !posso('tasti')) { e.stopPropagation(); e.preventDefault(); return; }
    if (!specchio) return; e.stopPropagation(); const f = !el.foglio.hidden, m = { arrowup: 'passo:1', w: 'passo:1', arrowdown: 'passo:-1', s: 'passo:-1', arrowleft: 'gira:-1', a: 'gira:-1', arrowright: 'gira:1', d: 'gira:1' }[k];
    if (f) { if (k === 'escape') manda('fuori'); else if (/^[1-4]$/.test(k)) el.foglio.querySelectorAll('.opz button')[+k - 1]?.click(); return; } if (F0?.st === 'esplora' && m) { e.preventDefault(); return passo(m); } if (F0?.st === 'scontro' && /^[1-4]$/.test(k)) passo('usa:' + ['colpo', 'tecnica', 'mano', 'incanto'][+k - 1]); else if (F0?.st === 'scontro' && (k === ' ' || k === 'e')) { e.preventDefault(); passo('fine'); }
  }, true);
  addEventListener('resize', () => { taglia = ''; adatta(); });

  // ================= PRIMA DI COMINCIARE =================
  const facc = (c, si, no, di) => `<button class="eroe1" data-a="tavSiedi:${c}" aria-pressed="${si}" ${no ? 'disabled' : ''} style="--cc:${CHI[c].col}"><img class="fac grande" src="${FACCE()[c]}" alt=""><b>${esc(CHI[c].n)}</b><small>${esc(di)}</small></button>`;
  const avvisa = (t, p) => foglio(`<div class="spazio"></div><h2>${esc(t)}</h2><p style="font-size:18px">${esc(p)}</p><button class="tasto forte" data-a="tavIndietro">Va bene</button><div class="spazio"></div>`);
  function stanza() { // l'ospite sceglie chi è, e aspetta
    if (specchio) return; const o = oste(), p = o?.presence, l = p?.eroi || Object.keys(CHI), s = p?.sedie || {}, mio = chi && s[chi]?.[0] === io(), chiave = JSON.stringify([!!o, l, s, chi, mio, !!p?.f]); if (el.foglio.querySelector('.stanza')?.dataset.k === chiave) return;
    const html = o ? `<div class="porta-osp stanza"><h1>San Dado</h1><p>${mio ? `Sei al tavolo di ${esc(pulito(p.nome))}: sei ${esc(CHI[chi].n)}. Si comincia quando apre la porta.` : `Il tavolo di ${esc(pulito(p.nome))}. Chi sei?`}</p></div><h3>${mio ? 'Puoi ancora cambiare' : 'Scegli il tuo personaggio'}</h3><div class="tre">${l.map(c => { const q = s[c]; return facc(c, c === chi, q && q[0] !== io() && pulito(q[1]) !== nome, q ? q[0] === io() ? 'sei tu' : pulito(q[1]) : 'libero'); }).join('')}</div>${mio ? '<button class="tasto" data-a="tavChat">Chat del tavolo</button>' : ''}<button class="tasto piano" data-a="tavAlzati">Alzati</button>` : `<div class="porta-osp stanza"><h1>San Dado</h1><p>Il tavolo${room?.breve ? ` ${room.breve}` : ''} non è ancora aperto. Resta qui: quando si apre, compare da solo.</p></div>${room?.entra ? '<button class="tasto" data-a="tavCodice">Cambia codice</button>' : ''}${room?.link ? `<button class="tasto" data-a="tavMio">Apri tu un tavolo<small>${OSP().haCopia ? 'La partita che stavate giocando è salvata anche qui. Agli altri mandi un link nuovo' : 'Agli altri mandi un link nuovo'}</small></button>` : ''}<button class="tasto piano" data-a="tavAlzati">Gioca da solo intanto</button>`;
    foglio(html); el.foglio.querySelector('.stanza').dataset.k = chiave;
  }
  const chiedeNome = (t, a) => foglio(`<div class="spazio"></div><h2>${esc(t)}</h2><p style="font-size:18px">Come ti chiami? Lo vedono gli altri al tavolo.</p><input id="tavNome" maxlength="14" autocomplete="off" value="${esc(nome)}" aria-label="Il tuo nome"><button class="tasto forte" data-a="tavNome:${a}">Avanti</button><button class="tasto piano" data-a="tavIndietro">Indietro</button><div class="spazio"></div>`);
  azioni.tavApri = () => { if (!room) return avvisa(provata ? 'Qui il tavolo non c\'è' : 'Un attimo ancora', provata ? 'Per giocare insieme bisogna essere stati invitati per email ed essere entrati col proprio account. Dal link pubblico si gioca solo da soli.' : 'Mi sto ancora collegando. Riprova tra qualche secondo.'); if (oste() || room.codice && !room.mia) return chiedeNome('Siediti al tavolo', 'siedi'); chiedeNome('Apri il tavolo', 'apri'); };
  azioni.tavCodice = () => { foglio(`<div class="spazio"></div><h2>Unisciti</h2><p style="font-size:18px">Il codice ce l'ha chi ha aperto il tavolo: cinque fra lettere e numeri.</p><input id="tavCod" class="cod5" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="•••••" aria-label="Il codice della stanza"><button class="tasto forte" data-a="tavVai">Entra</button><button class="tasto piano" data-a="tavIndietro">Indietro</button><div class="spazio"></div>`); document.querySelector('#tavCod')?.focus(); };
  azioni.tavVai = () => { if (!room?.entra(document.querySelector('#tavCod')?.value)) dici('Il codice ha cinque caratteri.'); };
  azioni.tavMio = () => chiedeNome('Apri il tavolo', 'apri');
  azioni.tavNome = a => { const v = pulito(document.querySelector('#tavNome')?.value); if (!v) return dici('Serve un nome.'); nome = v; memo('feccia.tavolo.nome', v); if (a === 'apri') return apri(); ruolo = 'ospite'; casa = oste()?.peer; room.presence({ osp: 1, nome, chi: null, t0: Date.now(), q: [], oste: null }).catch(() => { }); const s = oste()?.presence.sedie || {}, mia = Object.keys(s).find(c => pulito(s[c]?.[1]) === nome); if (mia) return siediti(mia); /* era già seduto: ricomincia da dove stava */ stanza(); };
  azioni.tavSiedi = c => siediti(c); azioni.tavAlzati = () => esciOspite(); azioni.tavIndietro = () => { S.foglio = null; chiudi(); OSP().inizio(); }; azioni.tavChiudi = () => smetti(); azioni.tavWa = () => { window.open('https://wa.me/?text=' + encodeURIComponent(invito()), '_blank', 'noopener'); }; azioni.tavCopia = async () => { try { await navigator.clipboard.writeText(room.link); dici('Link copiato.', 1800); const b = el.foglio.querySelector('[data-a="tavCopia"]'); if (b) b.textContent = 'Copiato'; } catch { foglio(`<div class="spazio"></div><h2>Il link</h2><p style="font-size:18px;-webkit-user-select:text;user-select:text;overflow-wrap:anywhere">${esc(room.link)}</p><button class="tasto forte" data-a="tavIndietro">Va bene</button><div class="spazio"></div>`); } };
  function riquadro() { // nella schermata d'inizio
    if (!window.claude?.use) return ''; const o = oste();
    if (ruolo === 'oste') { const l = Object.entries(sedie), q = gente.filter(p => !p.sameTab && p.presence.osp && !l.some(([, s]) => s.peer === p.peer)); return `<div class="tavolata"><b>Tavolo aperto</b><p>${l.length || q.length ? [...l.map(([c, s]) => `${esc(s.nome)} è ${esc(CHI[c].n)}`), ...q.map(p => `${esc(pulito(p.presence.nome) || 'Un amico')} sta scegliendo`)].join(', ') + '.' : 'Ancora nessuno. ' + (room.link ? 'Manda il link, o di\' il codice.' : 'Gli amici invitati aprono questa pagina e toccano «Siediti».')} ${l.length ? 'I personaggi che restano li muovi tu.' : ''}</p>${room.breve ? `<p class="codice">Codice <b>${room.breve}</b></p>` : ''}${room.link ? '<button class="tasto forte" data-a="tavWa">Manda il link su WhatsApp</button><button class="tasto" data-a="tavCopia">Copia il link</button>' + PV.tasto() : ''}${l.length ? '<button class="tasto" data-a="tavChat">Chat del tavolo</button>' : ''}<button class="tasto piano" data-a="tavChiudi">Chiudi il tavolo</button></div>`; }
    return o ? `<button class="tasto forte grande" data-a="tavApri">Siediti al tavolo di ${esc(pulito(o.presence.nome))}<small>Si gioca insieme, ognuno col suo personaggio</small></button>` : `<button class="tasto grande" data-a="tavApri">Gioca con gli amici<small>Fino a quattro, ognuno dal suo telefono</small></button>${room?.entra ? '<button class="tasto" data-a="tavCodice">Unisciti con un codice</button>' : ''}`;
  }
  let cera = '';
  function arriva(c) { gente = c.peers; if (ruolo === 'oste') { accogli(); return; } if (ruolo === 'ospite') return segui(); const o = oste(), k = o ? o.peer : ''; if (k !== cera) { cera = k; if (el.foglio.querySelector('.porta-osp') && !S.O) OSP().inizio(); else if (o && !S.O) dici(`${pulito(o.presence.nome)} ha aperto il tavolo.`, 3600); } }
  async function entraSubito() { for (let i = 0; i < 200 && (S.stato === 'carica' || !el.foglio.querySelector('.porta-osp')); i++) await attesa(50); if (!ruolo && !S.O && el.foglio.querySelector('.porta-osp')) chiedeNome('Entra nella stanza', 'siedi'); } // è arrivato dal link: dritto al nome, poi al personaggio
  async function collega() { try { room = await window.claude?.use?.('room') || null; } catch { room = null; } provata = true; if (!room) return; const perso = () => { if (specchio) velo('Collegamento perso', 'Ricarica la pagina per tornare al tavolo.'); room = null; }; room.onPeers(arriva, perso); room.on('pezzo', pezzo, () => { }); if (room.codice && !room.mia) entraSubito(); }
  diario(k => mioK(k), x => { if (ruolo !== 'oste') return manda('comp', x); const [k, n, c] = x.split('|'); OSP().filo(+k, +n, c); });
  return { collega, segreti, sussurra, riquadro, seduti, spia, disegna, misura, nomeSedia: c => sedie[c]?.nome || '', get specchio() { return specchio; }, get ruolo() { return ruolo; }, get turni() { return ruolo === 'oste' && Object.keys(sedie).length > 0; }, giocatore: k => { const e = S.O.eroi, mie = e.filter(P => !sedie[P.chi]).length; return sedie[e[k].chi]?.nome || (mie > 1 ? CHI[e[k].chi].n : pulito(nome)); } };
}
