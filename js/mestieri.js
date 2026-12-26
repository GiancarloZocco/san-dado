// Le schermate dell'ascensione e della dispensa: scegliere un ruolo, diventarlo, comprare gli scaffali.
import { REGOLE } from './regole.js';
import { RUOLI, SCAFFALI, CARTE, grado, ruoliDi } from './ruoli.js';
import { PERSONAGGI } from './personaggi.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { CIMELI } from './cimeli.js';
import { esc, ico, gli, colora, cartaPotere } from './testi.js';

const COSE = { ...ARMI, ...MANI, ...INCANTI, ...CIMELI };
const min = s => s[0].toLowerCase() + s.slice(1);
export const nomeRuolo = P => P?.ruolo ? RUOLI[P.ruolo].n : '';
export const cresce = liv => liv > REGOLE.ascesa.livello && (liv - REGOLE.ascesa.livello) % 4 === 0; // a questo livello il ruolo sale di grado
export function mestieri(T) { // T: gli attrezzi della pagina
  const { S, G, vista, foglio, ritratto, suono, azioni, vibra, el, numero, registra, metti3d } = T, fig = P => (PERSONAGGI[P.chi] || PERSONAGGI.garzone).fig;
  // le cose che da quel momento si possono trovare: prima quelle solo sue
  const trovi = (id, n = 7) => { const l = Object.values(RUOLI[id].roba).flat().filter(x => COSE[x]), suoi = l.filter(x => COSE[x].di); return `<span class="trovi" aria-label="${suoi.length} oggetti solo suoi">${[...suoi, ...l.filter(x => !COSE[x].di)].slice(0, n).map(x => `<i class="${COSE[x].di ? 'suo' : ''}" title="${esc(COSE[x].n)}">${ico(x, 32)}</i>`).join('')}</span>`; };
  const vinte = id => { const q = S.M.ruoli?.[id]; return q?.v ? `${q.v} ${q.v === 1 ? 'vittoria' : 'vittorie'}` : q?.n ? 'Mai vinto' : 'Mai provato'; };
  const Q = {
    scegli(pr) { // l'ascensione: tre ruoli, uno per sempre (fino alla fine della discesa)
      const P = S.P; if (!pr.visto) { pr.visto = 1; suono.fx('livello'); setTimeout(() => suono.fx('premione'), 160); vibra(60); }
      foglio(`<div class="spazio"></div><div class="testa salito grande">${ritratto('mondo', fig(P), 1.35)}<div><p class="ora">Livello ${pr.liv}</p><h2>Ascensione</h2><p>Scegli cosa diventare. Vale fino alla fine della discesa.</p></div></div>
      <div class="ruoli">${pr.opz.map((o, i) => { const R = RUOLI[o.id]; return `<button class="ruolo" style="--f:${R.col}" data-a="prendi:${i}"><span class="i">${ico('r_' + o.id, 64)}</span><b>${esc(R.n)}</b><small>${vinte(o.id)}</small><em>${esc(R.d)}</em><p>${colora(R.breve || R.t(1))}</p><span class="da">Da adesso puoi trovare</span>${trovi(o.id)}</button>`; }).join('')}</div>${(S.M.consigli.ascesa || 0) < 2 ? '<p class="nota">Gli oggetti solo del tuo personaggio escono da qui in poi, e solo quelli giusti per il ruolo che scegli. Prima ci arrivi, più ne trovi.</p>' : ''}<div class="spazio"></div>`, { pr }); S.M.consigli.ascesa = (S.M.consigli.ascesa || 0) + 1;
    },
    diventa(id, poi) { // com'è adesso
      const P = S.P, R = RUOLI[id]; suono.fx('trasforma'); vibra(80); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 0.9, t: 0, d: 500 };
      foglio(`<div class="spazio"></div><div class="forma" style="--f:${R.col}"><div class="palco medio"><div class="qui"></div></div><p class="ora">Da oggi sei</p><h2>${esc(R.n)}</h2><p>${esc(R.d)}</p></div><div class="dett potente" style="--f:${R.col}"><p>${colora(R.t(grado(P)))}</p></div><p class="nota centro">Ogni 4 livelli diventa più forte.</p><button class="tasto forte" data-a="chiudi" autofocus>Fico</button><div class="spazio"></div>`, { dopo: poi });
      metti3d(document.querySelector('.palco .qui'), P, { quieto: vista.quieto, presenta: 1, nome: `Sei diventato: ${R.n}`, riserva: `<span class="faccia">${ico('r_' + id, 160)}</span>` });
    },
    scheda: P => { if (!P.ruolo) return REGOLE.ascesa.livello > 90 ? '' : (P.mae ?? 3) < 1 ? '<p class="nota">I ruoli si aprono col primo livello di maestria: batti il boss del terzo piano.</p>' : `<p class="nota">Al livello ${REGOLE.ascesa.livello} scegli cosa diventare: ${ruoliDi(P.chi).map(id => RUOLI[id].n).join(', ')}.</p>`; const R = RUOLI[P.ruolo], g = grado(P); return cartaPotere(P, { tipo: 'sempre', og: 'r_' + P.ruolo, eti: 'Ruolo', su: `Grado ${g}`, nome: R.n, testo: `<p>${colora(R.t(g))}</p>` }, { attr: 'data-a="guarda:ruolo:' + P.ruolo + '"' }); },
    tuoi: chi => REGOLE.ascesa.livello > 90 ? '' : `<h3>Al livello ${REGOLE.ascesa.livello} diventa</h3><div class="futuri">${ruoliDi(chi).map(id => `<button data-a="leggiRuolo:${id}" aria-pressed="false" style="--f:${RUOLI[id].col}">${ico('r_' + id, 48)}<b>${esc(RUOLI[id].n)}</b><small>${vinte(id)}</small></button>`).join('')}</div><div class="dett letto" hidden></div>`,
    cresciuto: (P, liv) => P.ruolo && cresce(liv) ? `<p class="cosa" style="--sp:${RUOLI[P.ruolo].col}">${ico('r_' + P.ruolo, 32)}<span>${esc(RUOLI[P.ruolo].n)} di grado ${grado({ liv })}: ${colora(min(RUOLI[P.ruolo].breve || RUOLI[P.ruolo].t(grado({ liv }))))}</span></p>` : '',
    pescata: (P, b) => P.ruolo === 'cartomante' && b.g.carta ? `<button class="tarocco" data-a="tarocco" aria-label="Carta di questo turno: ${CARTE[b.g.carta].n}">${gli(CARTE[b.g.carta].g, 1.7)}<em>${esc(CARTE[b.g.carta].n)}</em></button>` : '',
  };
  azioni.leggiRuolo = id => { const d = document.querySelector('.dett.letto'), R = RUOLI[id], b = [...document.querySelectorAll('.futuri button')]; const gia = d.dataset.id === id && !d.hidden; b.forEach(x => x.setAttribute('aria-pressed', !gia && x.dataset.a.endsWith(':' + id))); d.hidden = gia; d.dataset.id = id; d.innerHTML = `<b class="nm">${esc(R.n)}</b><p class="stile">${esc(R.d)}</p><p>${colora(R.t(1))}</p><span class="da">Si possono trovare</span>${trovi(id, 14)}`; };
  azioni.ruolo = () => { const P = S.P; if (S.occupato || !P?.ruolo) return; const R = RUOLI[P.ruolo], g = grado(P); foglio(`<div class="spazio"></div><div class="forma" style="--f:${R.col}"><span class="faccia">${ico('r_' + P.ruolo, 128)}</span><h2>${esc(R.n)}</h2><p>${esc(R.d)}</p></div><div class="dett potente" style="--f:${R.col}"><p>${colora(R.t(g))}</p></div><p class="nota centro">Grado ${g}. Il prossimo al livello ${REGOLE.ascesa.livello + 4 * g}.</p><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`); };
  azioni.tarocco = () => { const P = S.P, b = S.b; if (S.occupato || !b?.g.carta) return; const g = grado(P); foglio(`<div class="spazio"></div><h2>Le carte</h2><p>A ogni turno ne peschi una, mai la stessa due volte di fila.</p><div>${Object.entries(CARTE).map(([k, c]) => `<div class="voce ${b.g.carta === k ? 'adesso' : ''}">${gli(c.g, 3)}<div><b>${esc(c.n)}</b><p>${colora(c.t(g)[0].toUpperCase() + c.t(g).slice(1))}.</p></div></div>`).join('')}</div><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`); };

  // ---------- la dispensa: uno scaffale per tutti, e uno a testa ----------
  const ICONE = { vita: 'vita', fiasca: 'fiaschetta', ripensa: 'dadi', vite: 'osso', naso: 'lente', borsa: 'oro' }; let quale = 'tutti';
  const pippi = (l, n) => `<i class="pippi" aria-label="Livello ${l} di ${n}">${Array.from({ length: n }, (_, k) => `<b${k < l ? ' class="si"' : ''}></b>`).join('')}</i>`;
  const merce = (a, i, n, t, l, max, c, coda = '') => { const fine = c == null, no = fine || S.M.tappi < c; return `<button class="carta merce" data-a="${a}" ${no ? 'disabled' : ''}>${ico(i, 48)}<b>${esc(n)}</b>${pippi(l, max)}<p>${colora(t)}</p>${coda}${fine ? '<span class="prezzo">Al massimo</span>' : `<span class="prezzo" style="${no ? 'opacity:.55' : ''}">${ico('tappo', 24)}${c} tappi</span>`}</button>`; };
  azioni.dispensa = chi => {
    const M = S.M, C = ['garzone', ...Object.keys(PERSONAGGI).filter(id => id !== 'garzone' && M.liberi[id])], y = S.rifaD ? el.foglio.scrollTop : 0; S.rifaD = 0; if (typeof chi === 'string' && (chi === 'tutti' || C.includes(chi))) quale = chi; if (quale !== 'tutti' && !C.includes(quale)) quale = 'tutti'; const P = PERSONAGGI[quale];
    const merci = quale === 'tutti' ? Object.entries(G.DISPENSA).map(([k, d]) => { const l = M.dispensa[k]; return merce('compra:' + k, ICONE[k], d.n, d.t(l >= d.c.length ? l : l + 1), l, d.c.length, d.c[l]); }) : Object.values(SCAFFALI[quale]).map(q => { const l = M.scaffali?.[quale]?.[q.id] || 0, R = RUOLI[q.per]; return merce(`compraSuo:${q.id}`, q.ico, q.n, q.t(l >= 2 ? l : l + 1), l, 2, G.prezzoScaffale(M, quale, q.id), `<span class="per" style="--f:${R.col}">${ico('r_' + q.per, 32)}Va bene sempre, meglio ancora se diventi ${esc(R.n)}</span>`); });
    foglio(`<div class="testa"><div><h2>La dispensa</h2><p>${quale === 'tutti' ? 'Quello che compri qui vale per tutti, a ogni discesa.' : `Lo scaffale ${esc(/^Il /.test(P.n) ? P.n.replace('Il ', 'del ') : /^La /.test(P.n) ? P.n.replace('La ', 'della ') : /^L'/.test(P.n) ? P.n.replace(/^L/, 'dell') : 'di ' + P.n)}: vale solo per ${['diva', 'tempera', 'cartomante', 'sarta'].includes(quale) ? 'lei' : 'lui'}, con qualsiasi arma.`}</p></div></div><div class="tappi">${ico('tappo', 32)}${M.tappi} tappi</div>
    <div class="scaffali" role="group" aria-label="Scaffali"><button data-a="dispensa:tutti" aria-pressed="${quale === 'tutti'}">${ico('brodo', 48)}<b>Di tutti</b></button>${C.map(id => { const n = Object.values(M.scaffali?.[id] || {}).reduce((a, b) => a + b, 0); return `<button data-a="dispensa:${id}" aria-pressed="${quale === id}" aria-label="${esc(PERSONAGGI[id].n)}">${ritratto('mondo', PERSONAGGI[id].fig, 0.62)}<b>${n} su 6</b></button>`; }).join('')}</div>
    <div class="opz">${merci.join('')}</div><p class="nota">I tappi si guadagnano scendendo: uno per ogni piano superato, di più per i boss e per chi vince. Più la difficoltà è alta, più ne porti su.</p><div class="piede"><button class="tasto piano" data-a="tornaOsteria">Indietro</button></div>`); el.foglio.scrollTop = y;
  };
  azioni.compra = k => { const d = G.DISPENSA[k], l = S.M.dispensa[k], c = d.c[l]; if (c == null || S.M.tappi < c) return; S.M.tappi -= c; S.M.dispensa[k]++; suono.fx('premio'); registra(true); S.rifaD = 1; azioni.dispensa(); };
  azioni.compraSuo = id => { if (!G.compraScaffale(S.M, quale, id)) return; suono.fx('premio'); registra(true); S.rifaD = 1; azioni.dispensa(); };
  return Q;
}
