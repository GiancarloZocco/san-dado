// La via: dentro la stanza si cammina coi propri passi; aprendo una porta si sceglie la stanza dopo (le porte di una stanza sono le strade che partono da lì).
// Il percorso fino al boss si vede come una mappa a nodi. La colonna di mezzo non si chiude mai; ai lati c'e' il bottino, e li' si puo' sbarrare.
import { REP } from './pianta.js';

const IC = { nemici: ['⚔️', 'Nemici'], evento: ['❓', 'Qualcosa'], negozio: ['🛒', 'Negozio'], tesoro: ['💰', 'Tesoro'], riposo: ['🛏️', 'Riposo'], boss: ['💀', 'Il boss'], inizio: ['🚩', 'Ingresso'] };
const INIZIO = 'i', RIGHE = 7, COL = 4, BOSS = 'b';

export function via(A) { // A: quello che serve del gioco
  const xy = c => c.split('_').map(Number), caso = a => a[Math.floor(Math.random() * a.length)];
  const chiusa = (k, c) => { const p = A.O.porte?.[k]; return !!p?.lati && A.O.via?.[k]?.qui === p.da && c !== p.tieni; };
  const tipo = t => { if (t.boss) return 'boss'; if (t.inizio) return 'inizio'; if (t.lotta && !t.visto) return 'nemici'; const s = A.O.st[t.st]; if (!s) return 'evento'; return A.guardie().some(g => !g.fatta && g.st === s.i) ? 'nemici' : ['farmacia', 'snack'].includes(s.tipo) ? 'negozio' : ['premio', 'mega', 'archivio'].includes(s.tipo) ? 'tesoro' : s.tipo === 'letto' ? 'riposo' : 'evento'; };
  function nuova(rep) { // tutta la mappa del reparto, decisa all'inizio: sentieri che salgono storti, si biforcano e si ritrovano senza incrociarsi
    const O = A.O, usate = new Set(Object.values(O.via).filter(q => q?.rep === rep).flatMap(q => Object.values(q.n || {}).map(t => t.st)));
    const n = { [INIZIO]: { inizio: 1, visto: 1, out: [], px: 150, y: 0 }, [BOSS]: { boss: 1, out: [], px: 150, y: RIGHE + 1 } };
    const nodo = (x, y) => (n[`${x}_${y}`] ||= { out: [], y, px: 46 + x * 69 + Math.round(Math.random() * 16 - 8), dy: Math.round(Math.random() * 28 - 14) }), lega = (a, b) => { if (!n[a].out.includes(b)) n[a].out.push(b); };
    const partenze = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 3);
    for (let x of [...partenze, partenze[0], partenze[1]]) { // cinque salite: tanti bivi e tanti ricongiungimenti
      nodo(x, 1); lega(INIZIO, `${x}_1`);
      for (let y = 1; y < RIGHE; y++) {
        const va = [x - 1, x - 1, x, x + 1, x + 1].filter(d => d >= 0 && d < COL && !(d !== x && n[`${d}_${y}`]?.out.includes(`${x}_${y + 1}`))), d = caso(va);
        nodo(d, y + 1); lega(`${x}_${y}`, `${d}_${y + 1}`); x = d;
      }
      lega(`${x}_${RIGHE}`, BOSS);
    }
    const tutte = O.st.filter(s => s.rep === rep && !['capo', 'chiave', 'ingresso'].includes(s.tipo)), piatta = s => tipo({ st: s.i, visto: 1 }) === 'evento';
    const stanze = tutte.map(s => [(usate.has(s.i) ? 2 : 0) + (piatta(s) ? 0.8 : 0) + Math.random(), s.i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const nodi = Object.keys(n).filter(c => c !== INIZIO && c !== BOSS).sort((a, b) => n[a].y - n[b].y), prime = stanze.slice(0, nodi.length).sort(() => Math.random() - 0.5);
    nodi.forEach((c, i) => n[c].st = i < prime.length ? prime[i] : stanze[(i - prime.length) % stanze.length]); // se le stanze finiscono, le prime tornano in cima
    for (const c of nodi) if (n[c].y >= 2 && piatta(O.st[n[c].st]) && Math.random() < 0.45) n[c].lotta = 1; // nemici in agguato, segnati sulla mappa
    return { v: 2, rep, qui: INIZIO, visti: [INIZIO], n };
  }
  const stato = k => { const O = A.O, rep = O.st[A.eroe(k).osp.casa].rep; O.via ||= {}; if (O.via[k]?.rep !== rep || O.via[k].v !== 2) O.via[k] = nuova(rep); return O.via[k]; };
  const scelte = k => { const v = stato(k); return [...v.n[v.qui].out].sort((a, b) => v.n[a].px - v.n[b].px); }; // da sinistra a destra, come sulla mappa
  const lato = (k, c) => { const l = scelte(k), j = l.indexOf(c); return j === 0 ? 'a sinistra' : j === l.length - 1 ? 'a destra' : 'al centro'; };
  function entra(k, c) { const v = stato(k); v.qui = c; v.visti.push(c); const t = v.n[c], prima = !t.visto; t.visto = 1; return prima; }
  const riga = k => { const v = stato(k); if (A.O.capi[v.rep]) return 'boss battuto'; const y = v.n[v.qui].y; return y ? `stanza ${y} di ${RIGHE}` : 'all’ingresso'; };

  function disegno(k) { // la mappa come sul tabellone: carta, sentieri tratteggiati, gettoni; dal basso all'ingresso, in cima il boss
    const v = stato(k), H = 92 + (RIGHE + 1) * 82, pos = c => { const t = v.n[c]; return [t.px, H - 46 - t.y * 82 + (t.dy || 0) - (t.boss ? 6 : 0)]; }, fatta = (a, b) => v.visti.some((c, i) => c === a && v.visti[i + 1] === b);
    let linee = '', nodi = '';
    for (const [c, t] of Object.entries(v.n)) for (const [j, d] of t.out.entries()) {
      const [x1, y1] = pos(c), [x2, y2] = pos(d), ora = c === v.qui, f = fatta(c, d), piega = ((x1 * 7 + y2 * 3 + j * 11) % 29) - 14; // la curva resta sempre la stessa
      linee += `<path d="M${x1} ${y1} C${x1 + piega} ${y1 - 30} ${x2 - piega} ${y2 + 30} ${x2} ${y2}" fill="none" stroke="${f ? '#a8321f' : ora ? (chiusa(k, d) ? '#b8434c' : '#1c1622') : '#7d7568'}" stroke-width="${f || ora ? 4.5 : 3}" stroke-linecap="round" ${f ? '' : 'stroke-dasharray="7 8"'}/>`;
    }
    for (const [c, t] of Object.entries(v.n)) {
      const [x, y] = pos(c), qui = c === v.qui, prox = v.n[v.qui].out.includes(c), no = prox && chiusa(k, c), i = IC[tipo(t)], r = t.boss ? 38 : 22, scuro = tipo(t) === 'nemici' || t.boss;
      nodi += `<g ${qui ? 'data-qui' : ''}><ellipse cx="${x}" cy="${y + 5}" rx="${r}" ry="${r}" fill="${scuro ? '#d9d2c2' : '#2b2431'}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${qui ? '#e8b02a' : v.visti.includes(c) ? '#c9a15c' : scuro ? '#3a333f' : '#f4efe2'}" stroke="${no ? '#b8434c' : prox ? '#a8321f' : '#2b2431'}" stroke-width="${prox ? 4 : 2}"/><text x="${x}" y="${y + r * 0.38}" text-anchor="middle" font-size="${r * 1.05}">${no ? '⛓️' : qui ? '🧍' : i[0]}</text></g>`;
    }
    return `<div style="max-height:62vh;overflow-y:auto;display:flex;flex-direction:column-reverse;border-radius:10px;border:3px solid #6b5a3a"><svg viewBox="0 0 300 ${H}" style="display:block;width:100%;flex:none;background:#cfc8b8">${linee}${nodi}</svg></div><p class="nota centro" style="font-size:13px">⚔️ nemici · ❓ evento · 🛒 negozio · 💰 tesoro · 🛏️ riposo · 💀 boss · scorri per vedere tutto</p>`;
  }
  const solo = k => A.tav() ? ` data-per="${k}" hidden` : '';
  function guarda(k) { const v = stato(k); A.foglio(`<b hidden data-di="${k}"></b><div${solo(k)}><h2 class="centro">${A.esc(REP[v.rep].n)}</h2>${disegno(k)}<button class="tasto forte" data-a="chiudi">Torna nella stanza</button></div>`); document.querySelector('[data-qui]')?.scrollIntoView({ block: 'center' }); }
  function scegli(k) { // hai aperto una porta: le stanze che ci possono essere dietro, come carte
    const v = stato(k), l = scelte(k);
    const carte = l.map((c, j) => { const t = v.n[c], i = IC[tipo(t)], no = chiusa(k, c), porte = t.out.length; return `<button ${no ? 'disabled' : `data-a="via:${k}:${c}"`} style="flex:1;min-width:0;max-width:150px;padding:14px 4px;background:${no ? '#1d1526' : '#efe6d8'};color:${no ? '#8a7aa0' : '#14101a'};border:3px solid #e8c24a;border-radius:8px;font:inherit;animation:carta .45s ${j * 0.18}s backwards"><span style="display:block;font-size:40px;line-height:1.3">${no ? '⛓️' : i[0]}</span><b style="display:block">${no ? 'Chiusa' : i[1]}${!A.tav() && t.voce ? ' 👂' : ''}</b><small style="display:block;margin-top:8px">${t.boss ? 'in cima' : `${'🚪'.repeat(porte)}<br>${porte} ${porte > 1 ? 'porte' : 'porta'}`}</small></button>`; }).join('');
    A.foglio(`<style>@keyframes carta{from{transform:rotateY(90deg) translateY(30px);opacity:0}}</style><b hidden data-di="${k}"></b><div${solo(k)}><h2 class="centro">Che cosa c’è dietro?</h2><p class="nota centro">Scegli la stanza. Più porte ha, più strade avrai dopo.</p><div style="display:flex;gap:8px;justify-content:center;margin:0 0 14px">${carte}</div><button class="tasto" data-a="mappa">Guarda la mappa</button><button class="tasto piano" data-a="chiudi">Richiudi la porta</button></div>`);
  }
  function chiudiPorta(k, turni) { // ti sbarra i sentieri da qui tranne uno
    const l = scelte(k); if (l.length < 2) return false; (A.O.porte ||= {})[k] = { lati: 1, co: -2, turni, da: stato(k).qui, tieni: caso(l) }; return true;
  }
  return { stato, scelte, lato, entra, tipo, guarda, scegli, riga, chiudiPorta, chiusa };
}
