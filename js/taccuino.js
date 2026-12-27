// Gli appunti della cantina, visti da te: la pagina con quello che ha capito, e nello scontro la mossa che si aspettano (difficoltà Feccia).
import { REGOLE } from './regole.js';
import { quantoSa, capito, nuovi } from './appunti.js';
import { impara, mano } from './cervello.js';
import { CONTRO, carte, restano } from './contro.js';
import { TECNICHE, sa, attiva, intoccabile, torna, forza } from './tecniche.js';
import { nomeMossa } from './motore.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { FORME } from './forme.js';
import { NEMICI } from './nemici.js';
import { esc, ico, gli, tip, colora, TIPI, INTENTI } from './testi.js';

const T1 = { ...ARMI, ...MANI, ...INCANTI }, nomi = { arma: id => T1[id]?.n || id, fam: f => FORME[f]?.fam || f };
export const spiffera = M => capito(M, nomi); // quello che ha capito di te, in frasi
export function taccuino(T) {
  const { S, G, foglio, suono, azioni, dici, targa, salva, numero, vista, el, cen, hud, hudNemici, attendi, vibra } = T;
  const aperta = () => quantoSa(S.M) >= 1 || salva.inProva(), voce = (k, t) => `<div class="voce">${gli(k, 3)}<div><p style="font-size:18px">${colora(t)}</p></div></div>`;
  // il codice da mandare a chi bilancia il gioco: solo conteggi, nessun nome
  const codice = () => { const M = S.M, A = M.appunti || nuovi(); return 'FECCIA1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ A, garzoni: M.garzoni, vittorie: M.vittorie, vinte: M.vinte, record: M.record, dispensa: M.dispensa, scaffali: M.scaffali, ruoli: M.ruoli, diff: M.diff, tappi: M.tappi })))); };
  azioni.copiaAppunti = async () => { const b = document.querySelector('[data-a="copiaAppunti"]'), t = codice(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select(); try { ok = document.execCommand('copy'); } catch { } x.remove(); }
    if (ok) { suono.fx('prendi'); b.textContent = 'Copiati. Adesso incollali a chi ti ha mandato il gioco'; } else { b.outerHTML = `<p class="nota">Il telefono non mi lascia copiare. Tieni premuto qui sotto e copia tutto:</p><textarea class="codice" readonly rows="4">${esc(t)}</textarea>`; } };
  azioni.appunti = () => {
    const M = S.M, q = quantoSa(M), sa = Math.round(q * 100), l = spiffera(M), da = document.querySelector('#foglio .diffi') ? M.garzoni || Object.keys(M.liberi).length ? 'prepara' : 'primaVolta' : document.querySelector('#foglio .griglia') ? 'registro' : 'tornaOsteria';
    foglio(`<div class="spazio"></div><div class="testa">${ico('d_feccia', 64)}<div><h2>Feccia</h2><p>L'ultima difficoltà</p></div></div><p style="font-size:18px">Laggiù i nemici ti conoscono: sanno come giochi, scelgono la mossa peggiore per te e, se fai altro, cambiano idea. In fondo c'è qualcuno che ricorda le mosse di tutti.</p><div class="prog alta"><i style="width:${sa}%"></i><span>Ti conosce al ${sa}%</span></div>${l.length ? `<h3>Cosa ha capito di te</h3><ul class="appunti">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="nota">Per ora non ha capito niente. Fatti vedere.</p>'}<p class="nota">${q >= 1 ? 'Adesso ti conosce. Puoi scegliere Feccia prima di scendere.' : `Si apre quando ti conosce del tutto: ancora ${[M.appunti && M.appunti.m >= REGOLE.appunti.mosse ? '' : `${REGOLE.appunti.mosse - (M.appunti?.m || 0)} mosse`, M.appunti && M.appunti.d >= REGOLE.appunti.discese ? '' : `${REGOLE.appunti.discese - (M.appunti?.d || 0)} discese`].filter(Boolean).join(' e ')}.`} Gli appunti restano nella tua partita.</p>
    ${M.appunti?.m > 30 ? '<button class="tasto piano" data-a="copiaAppunti">Copia gli appunti<small>Se vuoi aiutare a bilanciare il gioco. Dentro ci sono solo numeri</small></button>' : ''}<button class="tasto" data-a="${da}" autofocus>Indietro</button><div class="spazio"></div>`);
  };
  // ---------- nello scontro ----------
  const uno = b => b.foes.filter(e => e.hp > 0).length === 1, Q = {
    aperta, sveglia(b) { impara(S.M.appunti); if (G.durezza(S.P).mente) b.mente = 1; }, // prima di cominciare o riprendere uno scontro
    chip(q, b) { // cosa si aspettano, in alto a sinistra
      if (!b?.mente || !q) return targa('attesa', ''); const s = uno(b), t = q.f === 1 ? (s ? 'Lo sapeva' : 'Lo sapevano') : q.f === 2 ? (s ? 'Sorpreso!' : 'Sorpresi!') : q.a ? `${s ? 'Si aspetta' : 'Si aspettano'} ${tip(q.a, 1.125)}` : s ? 'Non sa che farai' : 'Non sanno che farai';
      targa('attesa', gli('occhio', 1.7) + `<em>${t}</em>`, q.f === 1 ? 'letto' : q.f === 2 ? 'bene' : q.a && (b.P.letto || 0) >= REGOLE.feccia.letto[forza(b)] - 1 ? 'presto' : '', q.a && !q.f ? `Si aspettano ${TIPI[q.a]}` : t.replace(/<[^>]+>/g, ''));
    },
    evento(e, b) { Q.chip(e.q, b); if (e.q?.f === 1) suono.fx('letto'); else if (e.q?.f === 2) { suono.fx('fiato'); numero(vista.W / 2, vista.H * 0.5, uno(b) ? 'Sorpreso!' : 'Sorpresi!', '#fbc447', ''); } return e.q?.f === 1 || e.q?.f === 2 ? 180 : 0; },
    spiega(dopo, b) { // la prima volta, o toccando la targa
      const boss = b?.foes.some(e => e.hp > 0 && NEMICI[e.id].legge); foglio(`<div class="spazio"></div><div class="testa">${gli('occhio', 6)}<div><h2>Ti conoscono</h2></div></div>${voce('occhio', boss ? 'In alto leggi la mossa che si aspetta da te. Se ci prende, prende Guardia. Se lo sorprendi tre volte di fila va in confusione.' : `In alto leggi con che mossa si aspettano che cominci. Se li sorprendi restano Deboli e guadagni 1 Fiato. Se ci prendono prendono Guardia. Quando la targa è rossa, fare proprio quella mossa ti costa anche 1 Fiato.`)}${voce('percento', 'I nemici hanno una Tecnica, come te. Quando la usano vedi il segno viola accanto alla mossa in arrivo: dura un turno, poi si ricarica. Più giù guardano come fai danno, e se la scelgono apposta.')}${voce('contro', 'I più furbi hanno anche le contromosse. Sono contate, come i tuoi Incanti, e rispondono a quello che fai.')}${voce('gelo', 'Chi si è appena scongelato non si può congelare di nuovo: prima gioca.')}${voce('mira', 'Tieni premuto un nemico: vedi la sua Tecnica, tra quanto torna e che mosse ha.')}<button class="tasto forte" data-a="chiudi" autofocus>Vediamo</button><div class="spazio"></div>`, { dopo });
    },
    confida: () => { const l = spiffera(S.M); return l.length ? `<h3>Di te sa questo</h3><ul class="appunti">${l.slice(0, 5).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; },
  };
  // ---------- le contromosse e le mosse che hanno in mano ----------
  const chi = e => esc(e.nome || NEMICI[e.id].n), testo = (b, e, c, a) => CONTRO[c].t(b, e, a);
  function targhe(b) { // quelle in corso, in alto a sinistra: un tocco le spiega
    const l = b?.contro || []; for (let k = 0; k < 2; k++) { const c = l[k], e = c && b.foes.find(x => x.uid === c.u), ok = e?.hp > 0; targa('contro' + (k || ''), ok ? gli(CONTRO[c.id].g, 1.7) + `<em>${esc(CONTRO[c.id].s(b, e, c.a))}</em>` : '', 'loro', ok ? `${chi(e)}: ${CONTRO[c.id].n}` : ''); }
  }
  async function giocata(e, b) { // il nemico cala la sua carta: resta lì il tempo di leggerla, e un tocco la manda via
    const n = b.foes[e.i], C = CONTRO[e.id], V = S.M.visti.contro ||= {}, nuova = !V[e.id]; V[e.id] = (V[e.id] || 0) + 1; suono.fx('contro'); vibra(30);
    const d = document.createElement('button'); d.className = 'giocata'; d.innerHTML = `<small>${chi(n)} usa una contromossa</small><span class="sim">${gli(C.g, 5)}</span><b>${esc(C.n)}</b><p>${colora(testo(b, n, e.id, e.a))}</p><i>«${esc(C.q)}»</i>`; el.sopra.append(d);
    await new Promise(ok => { const t = setTimeout(ok, nuova ? 4200 : [1900, 1500, 1100][S.M.imp.veloce] || 1500); d.addEventListener('click', ev => { ev.stopPropagation(); clearTimeout(t); ok(); }); }); d.classList.add('via'); setTimeout(() => d.remove(), 200); targhe(b); hudNemici();
  }
  const DETTO = { disco: 'Già sentita', duro: 'Fa il duro', tappo: 'Tappato', piedi: 'Niente Fiato', parafulmine: 'Sull\'asta', scrolla: 'Via tutto', soli: 'Fermi tutti', testamento: 'Eredità' };
  // ---------- le loro Tecniche ----------
  Q.accese = e => { const l = Object.entries(e.tec || {}).filter(([, n]) => n); return l.length ? `<span class="tecs">${l.map(([k, n]) => `<i title="${TECNICHE[k].n}">${gli(TECNICHE[k].g, 1.9)}${k === 'carica' || n > 1 && n < 90 ? `<em>${n}</em>` : ''}</i>`).join('')}</span>` : ''; }; // accanto alla vita: quelle che valgono adesso
  Q.perche = (b, i) => { const p = b.foes.find(e => e.hp > 0 && attiva(e, 'provoca')); return intoccabile(b, i) === 'provoca' ? `${p.nome || NEMICI[p.id].n} ti provoca: prima devi vedertela con lui.` : 'È furtivo: finché c\'è qualcun altro in piedi non puoi sceglierlo.'; };
  Q.ferma = (b, i) => { const e = b.foes[i], k = b.mente && (attiva(e, 'barriera') ? 'barriera' : attiva(e, 'scorza') ? 'scorza' : ''); return k ? `<span class="male">${gli(TECNICHE[k].g, 1.5)} ${k === 'barriera' ? 'lo para' : 'rimbalza'}</span>` : ''; }; // sulla carta: perché non fa niente
  Q.tecnica = async (e, b) => {
    const f = S.vis.foes[e.i], T = TECNICHE[e.id]; if (e.t === 'tecnicaV') { for (const x of S.vis.foes) x.tec = null; return hudNemici(); } if (!f || !(f.hp > 0)) return; const [x, y] = cen(e.i);
    if (e.t === 'tiepido') { numero(x, y - 26, `${gli('gelo', 1.7)} non attacca`, '#98c3ec', 'picc'); return attendi(60); }
    if (e.t === 'tecnicaN') { (f.tec ||= {})[e.id] = e.v; S.vis.tg = b.tg; suono.fx(e.id === 'barriera' || e.id === 'scorza' || e.id === 'specchio' ? 'guardia' : 'scattaC'); vista.attore(f).posa = 300; numero(x, y - 26, `${gli(T.g, 1.7)} ${T.n}`, '#e3b8ff', 'picc'); hudNemici(); return attendi(210); }
    if (e.id === 'carica') { (f.tec ||= {}).carica = e.v; hudNemici(); if (e.v) return; suono.fx('scoppia'); vibra(20); numero(x, y - 26, 'Interrotto!', '#fbc447', 'picc'); return attendi(160); }
    if (e.id === 'barriera') { if (e.v < 90) (f.tec ||= {})[e.id] = e.v; suono.fx('para'); hudNemici(); return attendi(40); } if (e.id === 'scorza') return; suono.fx(e.id === 'specchio' ? 'specchio' : e.id === 'rigenera' ? 'cura' : 'scattaC'); numero(x, y - 26, gli(T.g, 2.2), '#e3b8ff', 'picc'); await attendi(80);
  };
  const quando = (b, e, k) => { const n = torna(b, e, k); return attiva(e, k) ? 'Vale adesso.' : n > 0 ? `È pronta tra ${n} ${n === 1 ? 'turno' : 'turni'}.` : 'È pronta.'; };
  Q.targhe = targhe;
  Q.contro = async (e, b) => {
    if (e.t === 'perdifiato') { S.vis.fiato = e.tot; suono.fx('no'); numero(...vista.tu(0.84), gli('fiato', 2) + '-1', '#e8705a', ''); hud(); return attendi(260); }
    if (e.t === 'contro') { if (e.via) return targhe(b); return giocata(e, b); }
    const C = CONTRO[e.id], [x, y] = e.i != null ? cen(e.i) : [vista.W / 2, vista.H * 0.62]; suono.fx('scattaC'); if (DETTO[e.id]) { numero(x, y - 26, `${gli(C.g, 1.7)} ${DETTO[e.id]}`, '#cc86c6', 'picc'); await attendi(170); }
  };
  Q.segni = (b, e) => { // sotto un nemico: la mossa forte pronta, e quante contromosse gli restano
    if (!b?.mente || !e) return ''; const n = restano(e), f = mano(e).includes('x_forte') && b.turno >= (e.m.pronta || 0) && e.int !== 'x_forte'; return (f ? `<span title="Mossa forte pronta">${gli('forte', 1.7)}</span>` : '') + (n ? `<span title="Contromosse">${gli('contro', 1.7)}${n}</span>` : '');
  };
  Q.mosse = (b, e) => { // nella scheda del nemico: che cosa ha in mano
    if (!b?.mente) return ''; const M = NEMICI[e.id].mosse, l = mano(e), c = carte(e);
    const una = k => { const m = M[k]; if (!m) return ''; const n = m.d == null || m.t === 'car' ? 0 : b.dannoDi(e, typeof m.d === 'function' ? m.d(b, e) : m.d), x = typeof m.x === 'function' ? m.x(b, e) : m.x || 1, tra = (e.m.pronta || 0) - b.turno; return `<div class="voce">${gli(INTENTI[m.t]?.[0] || 'att', 2.5)}<div><b>${esc(nomeMossa(m, b, e))}</b><p>${INTENTI[m.t]?.[1] || ''}${n > 0 ? `: ${n} danni${x > 1 ? `, ${x} volte` : ''}` : ''}.${m.dice ? ' ' + colora(m.dice) : ''}${k === 'x_forte' ? tra > 0 ? ` È pronta tra ${tra} ${tra === 1 ? 'turno' : 'turni'}.` : ' È pronta: aspetta solo il momento.' : ''}</p></div></div>`; };
    const t = sa(e); return (t.length ? `<h3>${t.length > 1 ? 'Le sue Tecniche' : 'La sua Tecnica'}</h3>${t.map(k => `<div class="voce${attiva(e, k) ? ' adesso' : ''}">${gli(TECNICHE[k].g, 2.5)}<div><b>${TECNICHE[k].n}</b><p>${colora(TECNICHE[k].t(forza(b), b, e))} ${quando(b, e, k)}</p></div></div>`).join('')}` : '') + (l.length ? `<h3>Le sue mosse</h3>${l.map(una).join('')}` : '') + (c.length ? `<h3>Le sue contromosse</h3>${c.map(([k, n]) => `<div class="voce${n ? '' : ' finita'}">${gli(CONTRO[k].g, 2.5)}<div><b>${esc(CONTRO[k].n)}</b><p>${colora(testo(b, e, k))} ${n ? n > 1 ? `Può usarla ancora ${n} volte.` : 'Può usarla una volta.' : 'Già usata.'}</p></div></div>`).join('')}` : '');
  };
  azioni.contro = azioni.contro1 = () => { const b = S.b; if (S.occupato || S.stato !== 'scontro') return; foglio(`<div class="spazio"></div>${(b.contro || []).map(c => { const e = b.foes.find(x => x.uid === c.u); return e?.hp > 0 ? `<div class="testa">${gli(CONTRO[c.id].g, 6)}<div><h2>${esc(CONTRO[c.id].n)}</h2><p>Contromossa. L'ha calata ${chi(e)}.</p></div></div><p style="font-size:18px">${colora(testo(b, e, c.id, c.a))}</p>` : ''; }).join('')}<p class="nota">Vale fino a fine turno, o finché chi l'ha usata resta in piedi.</p><button class="tasto forte" data-a="chiudi" autofocus>Ho capito</button><div class="spazio"></div>`); };
  azioni.attesa = () => { if (!S.occupato && S.stato === 'scontro') Q.spiega(null, S.b); };
  return Q;
}
