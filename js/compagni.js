// Quello che ogni personaggio ha in più nel pannello dello scontro, e come si raccontano le sue cose.
import { ATL } from './atlante.js';
import { esc, ico, gli, tip, colora, cartaPotere, chipSua } from './testi.js';
import { NANA, nanaFara } from './personaggi.js';
import { PEZZI, accesi, rigetto, posti, peso } from './pezzi.js';
import { REAGENTI, RICETTE, TAPPE, capienza, chiave, conosce, maiLanciata, spinta } from './ricette.js';
import { ARMI } from './armi.js';
import { RIGHE, BUG, largo, testo, pezzi } from './codice.js';
import { INDOLI, indole, forza, vitaMax, PIENA } from './tela.js';
import { NEMICI } from './nemici.js';
import { gamma } from './vista.js';
import { coppiaVista } from './coppia_vista.js';
import { sartaVista } from './sarta_vista.js';
import { bivioVista, meteoVista } from './meteo_vista.js';
import { scopiVista } from './scopi.js';
import { lampionaioVista } from './lampionaio_vista.js';
import { comboStoria } from './maestria_vista.js';
import { custodeVista } from './custode_vista.js';

export function compagni(T) { // T: gli attrezzi della pagina (foglio, ritratto, suoni, numeri che volano...)
  const { S, vista, foglio, ritratto, suono, numero, attendi, hud, cen, vibra, scossa, el, azioni, dici } = T;
  const micia = () => ritratto('mondo', 'nana', 2), rapido = () => [1, 0.6, 0.35][S.M.imp.veloce] * (S.fretta ? 0.4 : 1);
  const voce = (k, t, icona) => `<div class="voce">${icona || gli(k, 3)}<div><p style="font-size:18px">${colora(t)}</p></div></div>`;
  const A = {
    diva: {
      stato: b => nanaFara(b), vuoto: [],
      html: (v, b) => `<button class="nana" data-a="spiega" aria-label="Nana: ${v.map(k => NANA[k].n.toLowerCase()).join(', ')}"><span class="int">${v.map(k => gli(NANA[k].g, 1.8)).join('')}${v.length === 1 && NANA[v[0]].v(b) ? (v[0] === 'fusa' ? gli('guardia', 1.6) : '') + NANA[v[0]].v(b) : ''}</span><span class="cesta ${performance.now() < (S.nanaVia || 0) ? 'via' : ''}">${micia()}</span></button>`,
      spiega(b) { suono.fx('miao'); foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'nana', 4)}<div><h2>Nana</h2><p>A fine turno fa una di queste cose. Quella di adesso è segnata. Nessuno può farle male.</p></div></div><div>${Object.entries(NANA).map(([k, q]) => `<div class="voce ${S.vis.acc.includes(k) ? 'adesso' : ''}">${gli(q.g, 3)}<div><b>${q.n}</b><p>${colora(q.t(b))}</p></div></div>`).join('')}</div><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`); },
      zaino: (P, b) => ({ og: 'carezza', nome: 'Nana', testo: Object.values(NANA).map(q => `<p>${gli(q.g, 1.6)} <b>${q.n}.</b> ${colora(q.t(b))}</p>`).join('') }),
      guida: () => ['In scena', voce('tragedia', 'Con la maschera della Tragedia la Battuta picchia forte.') + voce('commedia', 'Con quella della Commedia picchia meno, ma ti dà Guardia.') + voce('graffio', 'Il Colpo di scena cambia maschera e raddoppia la Battuta dopo. Guarda cosa stanno per fare i nemici, poi scegli.') + voce('', 'Accanto a Nana vedi cosa farà a fine turno: graffia, ruba o fa le fusa. Con una carezza fa tutto.', micia()), 'Silenzio in sala'],
    },
    dottore: {
      stato: b => ({ p: [...(b.P.innesti || []), ...(b.P.presta || [])], off: [...(b.g.spenti || [])], imp: [...(b.P.presta || [])], r: rigetto(b), am: ARMI[b.P.arma.id].amico ? b.a(6) * rigetto(b) : 0 }),
      html: v => `<button class="acc innesti" data-a="spiega" aria-label="Innesti: ${v.p.length - v.off.length} accesi, Rigetto ${v.r}">${v.p.map(id => `<span class="pz ${v.off.includes(id) ? 'off' : ''} ${v.imp.includes(id) ? 'imp' : ''}">${ico('pz_' + id, 27)}</span>`).join('')}${v.am ? `<span class="rig">${gli('att', 1.5)}${v.am}</span>` : v.r ? `<span class="rig">${gli('sangue', 1.5)}-${v.r}</span>` : ''}</button>`,
      spiega(b) {
        const v = b ? A.dottore.stato(b) : { p: S.P.innesti, off: [], imp: [], r: 0 };
        foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'dottore', 1.5)}<div><h2>Innesti</h2><p>Ogni pezzo acceso ti dà il suo potere. I primi due li reggi. Dal terzo in poi, ognuno ti costa ${peso(S.P)} ${peso(S.P) > 1 ? 'punti vita' : 'punto vita'} a turno: è il Rigetto.</p></div></div><div>${v.p.map(id => vocePezzo(id, v.off.includes(id) ? 'spento' : v.imp.includes(id) ? 'in prestito' : '')).join('')}</div><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button><div class="spazio"></div>`);
      },
      zaino: P => ({ og: 'pz_serie', nome: `Innesti: ${P.innesti.length} su ${posti(P)}`, testo: P.innesti.map(id => `<p class="pezzo">${ico('pz_' + id, 32)}<span><b>${esc(PEZZI[id].n)}.</b> ${colora(PEZZI[id].t)}</span></p>`).join('') + `<p class="nota">I primi due li reggi. Dal terzo in poi, ogni innesto acceso ti costa ${peso(P)} ${peso(P) > 1 ? 'punti vita' : 'punto vita'} a turno.</p>` }),
      guida: () => ['In sala operatoria', voce('', 'Dopo ogni scontro puoi montarti un pezzo del nemico battuto. Ogni pezzo ha un potere suo.', ico('pz_ratto', 40)) + voce('att', 'Più innesti hai accesi, più pugni tira la Pistonata.') + voce('sangue', 'Il corpo ne regge due. Dal terzo in poi ognuno ti costa 1 punto vita a turno. È il Rigetto.') + voce('tecnica', 'Certe Tecniche spengono l\'ultimo innesto fino a fine scontro. Spento non serve a niente, ma non dà nemmeno Rigetto.') + voce('guardia', 'Il Siero ti copre e calma il Rigetto per un turno.'), 'Al lavoro'],
    },
  };
  const rea = (k, cls = '', s = 1.35) => `<i class="rea ${cls}" style="--c:${k ? REAGENTI[k][2] : '#3b2f47'}">${k ? gli(REAGENTI[k][1], s) : ''}</i>`;
  const nomeR = (P, l) => { const k = l && chiave(l.slice(0, 3)); return !k ? '' : (P.note || []).includes(k) ? RICETTE[k].n : '???'; };
  const ricettario = (P, b) => `<div class="ricette">${Object.entries(RICETTE).filter(([k]) => !k.includes('v') || (P.note || []).length >= TAPPE[0][0]).map(([k, r]) => { const si = (P.note || []).includes(k); return `<div class="voce ${si ? '' : 'spenta'}"><span class="mix">${[...k].map(x => rea(x, '', 1.5)).join('')}</span><div><b>${si ? esc(r.n) : '???'}</b>${b && maiLanciata(b, k) ? '<small class="piu50">+50% la prima volta</small>' : ''}${si ? `<p>${colora(r.t(b))}</p>` : ''}</div></div>`; }).join('')}</div>`;
  const tappe = P => { const n = (P.note || []).length; return `<div class="tappeR">${TAPPE.map(([q, t]) => `<p class="${n >= q ? 'si' : ''}"><b>${q}</b>${esc(n >= q || q === TAPPE.find(x => n < x[0])[0] ? t : 'Si vedrà.')}</p>`).join('')}</div>`; };
  A.zolfo = {
    stato: b => ({ bec: b.g.bec || '', coda: b.g.coda || '', cap: ARMI[b.P.arma.id].chimica ? capienza(b) : 3, forte: b.g.forte || 1, pen: !!ARMI[b.P.arma.id].botto }),
    html: (v, b) => `<button class="acc becher ${v.forte > 1 ? 'caldo' : ''} ${v.bec.length >= v.cap ? 'pieno' : ''}" data-a="spiega" aria-label="Nel becher: ${[...v.bec].map(k => REAGENTI[k][0].toLowerCase()).join(', ') || 'niente'}. Prossimo: ${REAGENTI[v.coda[0]]?.[0].toLowerCase() || ''}"><span class="coda">${[...v.coda.slice(0, 2)].reverse().map((k, j) => rea(k, j ? 'pross' : 'dopo', j ? 1.35 : 1)).join('')}</span><span class="vaso">${Array.from({ length: Math.min(6, v.cap) }, (_, j) => rea(v.bec[j])).join('')}</span></button>`,
    spiega(b) {
      const P = S.P, n = (P.note || []).length; foglio(`<div class="testa">${ritratto('mondo', 'zolfo', 1.5)}<div><h2>Il ricettario</h2><p>Ne conosci ${n} su ${Object.keys(RICETTE).length}. Le altre si scoprono provando. In ogni discesa, la prima volta che lanci una ricetta fa il 50% in più.</p></div></div>${tappe(P)}${ricettario(P, b)}<div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    dettaglio(b) { // cosa c'è nel becher adesso, che ricetta è, e cosa diventa versandone un altro
      if (!ARMI[b.P.arma.id].chimica) return ''; const v = b.g.bec || '', P = b.P, k = v && chiave(v.slice(0, 3)), si = k && conosce(b, k), poi = v + (b.g.coda?.[0] || ''), k2 = chiave(poi.slice(0, 3)), mix = l => `<span class="mix">${[...l].map(x => rea(x, '', 1.5)).join('')}</span>`, dopo = poi.length > capienza(b) ? 'ti scoppia in mano' : poi.length > 3 ? `aggiunge ${RICETTE[poi.slice(3)[0]].n}` : conosce(b, k2) ? RICETTE[k2].n : 'una ricetta che non conosci', f0 = b.g.forte || 1; b.g.forte = f0 * (k ? spinta(b, k) : 1); const detta = k ? RICETTE[k].t(b) : ''; b.g.forte = f0;
      return `<h3>Nel becher</h3>${k ? `<div class="voce">${mix(v)}<div><b>${si ? esc(RICETTE[k].n) : 'Ricetta nuova'}</b>${maiLanciata(b, k) ? '<small class="piu50">+50% la prima volta</small>' : ''}<p>${colora(detta)}</p></div></div>` : '<p class="nota">È vuoto: prima versa qualcosa.</p>'}<div class="voce">${mix(b.g.coda?.[0] || '')}<div><b>Se versi ancora</b><p>${esc(dopo)}${poi.length <= Math.min(3, capienza(b)) && maiLanciata(b, k2) ? ', al +50%' : ''}.</p></div></div>`;
    },
    zaino: (P, b) => ({ og: 'becher', nome: `Ricettario: ${(P.note || []).length} su ${Object.keys(RICETTE).length}`, testo: `<p>Ogni miscuglio fa una cosa diversa, e la prima volta di ogni discesa fa il 50% in più. Le ricette che scopri restano scritte per sempre.</p>`, coda: `<button class="tasto piano" data-a="spiega">Apri il ricettario</button>` }),
    guida: () => ['Prima lezione', voce('', 'Ogni volta che Versi, il prossimo reagente finisce nel becher. Sopra le carte, a destra, vedi cosa c\'è dentro e cosa arriva dopo.', `<span class="mix">${rea('r', '', 1.5)}${rea('g', '', 1.5)}${rea('b', '', 1.5)}</span>`) + voce('att', 'Poi lo lanci. L\'effetto dipende dai colori che hai mescolato: le ricette sono 34, e si scoprono provando. La prima volta che ne lanci una, in ogni discesa, fa il 50% in più.') + voce('brucia', 'Attento: al quarto reagente ti scoppia in mano.') + voce('guardia', 'Annusare ti copre e cambia il prossimo colore.'), 'Dov\'è il giallo?'],
  };
  const cod = l => `<b class="cod">${esc(testo(l))}</b>`, chip = (l, cls = '') => `<i class="rg ${cls}">${l ? gli(RIGHE[pezzi(l)[0]].g, 1.35) : ''}</i>`, voceR = (l, b, n) => `<div class="voce">${n ? `<span class="nr">${n}</span>` : ''}${gli(RIGHE[pezzi(l)[0]].g, 2.6)}<div>${cod(l)}<p>${colora(RIGHE[pezzi(l)[0]].t(b, pezzi(l)[1]))}</p></div></div>`;
  A.ctrlz = {
    dettaglio(b) { // il programma, riga per riga e con i numeri di adesso
      if (!ARMI[b.P.arma.id].codice) return ''; const l = b.g.prog || []; return `<h3>Il programma, in ordine</h3>${l.length ? l.map((x, n) => voceR(x, b, n + 1)).join('') : '<p class="nota">È vuoto: prima scrivi qualcosa.</p>'}${b.g.poi?.[0] ? `<h3>La prossima riga</h3>${voceR(b.g.poi[0], b)}` : ''}`;
    },
    stato: b => ({ prog: b.g.prog || [], poi: b.g.poi || [], cap: largo(b) }),
    html: v => `<button class="acc cprog" data-a="spiega" aria-label="Programma: ${v.prog.map(testo).join(', ') || 'vuoto'}. Prossima riga: ${v.poi[0] ? testo(v.poi[0]) : ''}"><span class="crighe">${Array.from({ length: v.cap }, (_, j) => chip(v.prog[j], v.prog[j] ? '' : 'no')).join('')}</span><span class="cpoi">${v.poi.slice(0, 2).map((l, j) => chip(l, j ? 'dopo' : 'pross')).join('')}</span></button>`,
    spiega(b) {
      const g = b?.g, bug = `<h3>Se c'è un Bug</h3>${Object.values(BUG).map(q => `<div class="voce">${gli('bug', 2.6)}<div><b>${esc(q.n)}</b><p>${colora(q.t[0].toUpperCase() + q.t.slice(1) + '.')}</p></div></div>`).join('')}`;
      foglio(`<div class="testa">${ritratto('mondo', 'ctrlz', 1.5)}<div><h2>${g ? 'Il programma' : 'Il manuale'}</h2><p>${g ? 'Partono dalla prima all\'ultima, ogni volta che lo esegui.' : 'Tutte le righe che possono capitarti. Nessuno l\'ha mai letto.'}</p></div></div>${g ? `<div>${g.prog.map((l, j) => voceR(l, b, j + 1)).join('') || '<p class="nota">Ancora vuoto.</p>'}</div><h3>Le prossime</h3><div>${g.poi.map(l => voceR(l, b)).join('')}</div>` : `<div>${Object.keys(RIGHE).map(k => voceR(k === 'incolla' ? 'incolla:?' : k, null)).join('')}</div>`}${bug}<div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'pz_bug', nome: 'Il manuale', testo: `<p>Il programma ricomincia da capo a ogni scontro. Finora hai fatto partire ${P.righe || 0} righe.</p>`, coda: '<button class="tasto piano" data-a="spiega">Leggi il manuale</button>' }),
    guida: () => ['Primo avvio', voce('', 'Ogni volta che Scrivi, una riga entra nel programma. Sopra le carte vedi quelle già scritte e, più in là, le prossime.', `<span class="mix">${chip('colpisci')}${chip('proteggi')}${chip('fulmine')}</span>`) + voce('att', 'Esegui le fa partire tutte, una volta per turno. Il programma resta lì: a ogni turno è più lungo.') + voce('bug', 'Ogni tanto una riga ha un Bug e fa un\'altra cosa. Di solito va meglio.') + voce('cuore', 'Annulla ti ridà la vita che hai perso nell\'ultimo turno dei nemici.'), 'Da me parte'],
  };
  // la pittrice: la tela che si riempie, e la creatura con la sua cornice
  const dipinto = (id, lato) => { const a = ATL.nemici[id] || ATL.nemici.ratto; return ritratto('nemici', ATL.nemici[id] ? id : 'ratto', lato / Math.max(a[2], a[3]), gamma(indole(id))); };
  const CARATTERI = Object.entries(INDOLI), VERNICE = { morde: [87, 86, 85], sciame: [91, 41, 90], scudo: [35, 88, 90], veleno: [89, 23, 85], scotta: [86, 85, 90], gela: [88, 35, 90] };
  const sistema = v => { const c = v.crea, a = vista.amica; if (!c) { if (a && !(a.morte >= 0)) vista.amica = null; return; } if (!a || a.morte >= 0 || a.id !== c.id) vista.amica = { id: c.id, n: c.n, g: indole(c.id), nasce: 1, morte: -1 }; else a.n = c.n; };
  const angolo = (W, H) => vista.diLato ? vista.lato.amicaXY() : [W * 0.87, H * 0.84];
  A.tempera = {
    stato: b => ({ crea: b.g.crea ? { ...b.g.crea } : null, crea2: b.g.crea2 ? { ...b.g.crea2 } : null, tratti: b.g.tratti || 0, sog: b.g.sog, f: b.g.crea ? forza(b, b.g.crea) : 0, su: ARMI[b.P.arma.id].pittura ? PIENA : 4 }),
    html(v) {
      sistema(v); const c = v.crea; return `<button class="acc quadri" data-a="spiega" aria-label="${c ? `La tua creatura: ${esc(NEMICI[c.id]?.n || '')}, forza ${v.f}, vita ${c.vita} su ${c.max}. ` : ''}Sulla tela: ${v.tratti} pennellate su ${v.su}">${c ? `<span class="viva ${c.n >= PIENA ? 'capo' : ''}"><span class="nq">${gli(INDOLI[indole(c.id)].g, 1.5)}${v.f}</span><span class="vq"><i style="width:${c.vita / c.max * 100}%"></i><b>${c.vita}</b></span></span>` : ''}${v.crea2 ? `<span class="altra">${dipinto(v.crea2.id, 24)}</span>` : ''}<span class="telaio ${v.tratti >= v.su ? 'piena' : ''}" style="--p:${Math.min(1, v.tratti / v.su)}">${v.tratti ? dipinto(v.sog, 30) : ''}</span><span class="tq">${v.tratti}<small>/${v.su}</small></span></button>`;
    },
    spiega(b) {
      const g = b?.g, c = g ? g.crea : S.P.capolavoro, q = b || { a: n => n, P: S.P, ha: k => S.P.cimeli.includes(k) }, scheda = (id, n, t, cc) => `<div class="voce">${dipinto(id, 62)}<div><b>${esc(NEMICI[id].n)}${n >= PIENA ? ', Capolavoro' : ''}</b><p>${t}</p><p>${gli(INDOLI[indole(id)].g, 1.6)} <b>${INDOLI[indole(id)].n}.</b> ${colora(INDOLI[indole(id)].t(forza(q, cc), cc))}</p></div></div>`;
      foglio(`<div class="testa">${ritratto('mondo', 'tempera', 1.5)}<div><h2>I ritratti</h2><p>Dipingi il nemico che colpisci. Quando prende vita, sta dalla tua parte.</p></div></div>
      ${c ? `<h3>La tua creatura</h3>${scheda(c.id, c.n, `${c.n} pennellate. Vita ${c.vita} su ${c.max}: si mette in mezzo e prende lei quello che passa la Guardia.`, c)}` : ''}
      ${g?.crea2 ? `<h3>Sull'altra tavola</h3>${scheda(g.crea2.id, g.crea2.n, 'Attacca anche lui a fine turno, e nessuno lo può toccare.', g.crea2)}` : ''}
      ${g ? `<h3>Sulla tela</h3>${g.tratti ? scheda(g.sog, 0, `${g.tratti} ${g.tratti === 1 ? 'pennellata' : 'pennellate'} su ${PIENA}. Ogni pennellata dà forza e vita.`, { id: g.sog, n: g.tratti, kf: 1 }) : '<p class="nota">Bianca. Colpisci qualcuno per cominciare.</p>'}` : ''}
      <h3>I caratteri</h3>${CARATTERI.map(([k, d]) => `<div class="voce">${gli(d.g, 2.6)}<div><b>${d.n}</b><p>${colora(d.t(q.a(10), { n: 5 }).replace('fine turno fa', 'fine turno, con forza ' + q.a(10) + ', fa'))}</p></div></div>`).join('')}<div class="piede"><button class="tasto piano" data-a="chiudi" autofocus>Chiudi</button></div>`);
    },
    zaino: P => ({ og: 'f_quadro', nome: P.capolavoro && P.capolavoro.piano === P.piano ? `Capolavoro: ${NEMICI[P.capolavoro.id].n}` : 'I ritratti', testo: P.capolavoro && P.capolavoro.piano === P.piano ? `<p>Ha ${P.capolavoro.vita} punti vita su ${P.capolavoro.max}, e resta con te fino alle scale.</p>` : '<p>Con 7 pennellate un ritratto è un Capolavoro, e resta con te per tutto il piano.</p>', coda: '<button class="tasto piano" data-a="spiega">Guarda i ritratti</button>' }),
    esplora: P => P.capolavoro && (P.capolavoro.piano === P.piano || P.cimeli.includes('vernice')) ? `<button class="quadro solo" data-a="spiega" aria-label="Il tuo Capolavoro: ${esc(NEMICI[P.capolavoro.id].n)}">${dipinto(P.capolavoro.id, 44)}</button>` : '',
    guida: () => ['Prima posa', voce('att', 'Ogni Pennellata colpisce, e intanto dipinge il nemico che hai scelto. Sopra le carte vedi la tela che si riempie.') + voce('tela', 'Prende vita fa scendere il ritratto: a fine turno attacca, e si mette in mezzo quando ti colpiscono.') + voce('cuore', 'Se lo fai di nuovo, la creatura cresce e si rimette in sesto. Con 7 pennellate è un Capolavoro: resta con te per tutto il piano.') + voce('stordito', 'Incornicia ferma un nemico per un turno.'), 'Non muoverti'],
  };
  const terminale = r => { const p = S.term; if (!p) return; const d = document.createElement('div'); d.innerHTML = r; p.append(d); while (p.children.length > 7) p.firstChild.remove(); };
  const vocePezzo = (id, nota) => `<div class="voce ${nota === 'spento' ? 'spenta' : ''}">${ico('pz_' + id, 40)}<div><b>${esc(PEZZI[id].n)}</b>${nota ? ` <span class="quanti">${nota}</span>` : ''}<p>${colora(PEZZI[id].t)}</p></div></div>`;
  // le cose che succedono solo a loro
  const E = {
    async nanaPensa(e, v) { v.acc = e.v; hud(); await attendi(40); },
    async nana(e, v, W, H) {
      const [x, y] = cen(e.i), r = rapido(); S.beata = 0;
      if (e.k === 'fusa') { S.beata = performance.now() + 1300; suono.fx('fusa'); numero(...vista.tu(0.9, 0, 0.8), gli('fusa', 2.4), '#f3b0a0', 'picc'); await attendi(200); }
      else { S.nanaVia = performance.now() + 520 * r; document.querySelector('.cesta')?.classList.add('via'); vista.salta(x, y, 520 * r); suono.fx(e.k === 'ruba' ? 'zampa' : 'miao'); await attendi(215); if (e.k === 'graffia' || e.k === 'balzo') { vista.artigli(x, y); suono.fx('graffio'); } setTimeout(() => document.querySelector('.cesta')?.classList.remove('via'), 330 * r); }
    },
    async maschera(e, v, W, H) {
      if (e.k === 'n') { const d = document.createElement('div'); d.className = 'volto'; d.innerHTML = ico('baffuta', 128); el.sopra.append(d); setTimeout(() => d.remove(), 760); suono.fx('miao'); if (!vista.quieto) vista.velo = { c: [150, 80, 200], f: 0.3, t: 0, d: 260 }; hud(); return attendi(330); }
      const t = e.k === 't', d = document.createElement('div'); d.className = 'volto'; d.innerHTML = ico(t ? 'tragedia' : 'commedia', 128); el.sopra.append(d); setTimeout(() => d.remove(), 760); suono.fx(t ? 'tragedia' : 'commedia'); if (!vista.quieto) vista.velo = { c: t ? [70, 110, 210] : [255, 190, 70], f: 0.3, t: 0, d: 260 };
      vista.spruzzo(W / 2, H * 0.42, 46, t ? [88, 90, 91, 45] : [85, 92, 90, 86], { v: 0.13, r: 34, vita: 900, su: 0.02 }); hud(); await attendi(330);
    },
    async innesti(e, v, W, H) { // un pezzo si spegne, si riaccende o arriva
      v.acc = A.dottore.stato(S.b); hud(); if (e.via) { suono.fx('spegne'); numero(...vista.tu(0.88, 0, 0.72), `${ico('pz_' + e.via, 40)} spento`, '#a89a99', 'picc'); await attendi(180); } else if (e.preso) { suono.fx('sega'); vista.spruzzo(W / 2, H * 0.5, 26, [15, 16, 87, 90], { v: 0.12, r: 20 }); numero(W / 2, H * 0.62, `${ico('pz_' + e.preso, 48)} asportato!`, '#fffbe6', ''); await attendi(420); } else if (e.su) { suono.fx('riaccende'); await attendi(140); }
    },
    async reagente(e, v, W, H) {
      v.acc = A.zolfo.stato(S.b); v.acc.bec = e.bec; v.acc.coda = e.coda; hud(); if (!e.k) return; suono.fx('versa'); vista.spruzzo(...vista.tu(0.96, 0, 0.72), 10, { r: [85, 86, 48], g: [90, 85, 92], b: [88, 35, 90], v: [22, 23, 89] }[e.k], { v: 0.07, su: 0.06, r: 8 }); await attendi(120);
    },
    async ricetta(e, v, W, H) {
      const nota = S.M.ricette ||= []; if (!nota.includes(e.k)) { nota.push(e.k); const t = TAPPE.find(x => x[0] === nota.length); if (t) setTimeout(() => dici(t[1], 5200), 1800); } const c = { r: '#ff9a2e', g: '#ffe45c', b: '#98c3ec', v: '#a7cf55' }, x = [...e.k], d = document.createElement('div'); d.className = 'ricetta' + (e.nuova ? ' nuova' : ''); d.innerHTML = `${e.nuova ? '<small>Ricetta nuova</small>' : ''}<b style="color:${x.length > 1 && new Set(x).size > 1 ? '#fffbe6' : c[x[0]]}">${esc(e.n)}</b><span>${x.map(k => rea(k, '', 1.6)).join('')}</span>`; el.sopra.append(d); setTimeout(() => d.remove(), e.nuova ? 1700 : 1000);
      suono.fx(e.nuova ? 'raro' : 'lancio'); suono.fx('lancio'); vista.spruzzo(W / 2, H * 0.45, 30, x.flatMap(k => ({ r: [85, 86], g: [90, 85], b: [88, 35], v: [23, 89] })[k]), { v: 0.12, r: 14 }); await attendi(e.nuova ? 900 : 300);
    },
    async scoppia(e, v, W, H) { suono.fx('scoppio'); vibra(120); scossa(420); if (!vista.quieto) vista.velo = { c: [255, 220, 120], f: 0.8, t: 0, d: 420 }; vista.spruzzo(...vista.tu(0.8), 60, [85, 86, 48, 90, 91], { v: 0.2, r: 30, vita: 900 }); numero(...vista.tu(0.7), 'Bum!', '#ffb25e', 'crit'); await attendi(320); },
    async valvola(e, v, W, H) { suono.fx('vapore'); suono.fx(e.n >= 4 ? 'scoppio' : 'lancio'); scossa(120 + e.n * 60); if (!vista.quieto) vista.velo = { c: [236, 240, 245], f: Math.min(0.7, 0.15 + e.n * 0.1), t: 0, d: 380 }; vista.spruzzo(...vista.tu(0.7), 20 + e.n * 12, [90, 91, 92, 10], { v: 0.16, r: 40, su: 0.05, vita: 900 }); await attendi(260); },
    async scatolaAperta(e, v, W, H) { suono.fx(e.si ? 'miao' : 'no'); numero(W / 2, H * 0.62, e.si ? 'Miao!' : 'Vuota', e.si ? '#fbc447' : '#a89a99', e.si ? 'crit' : ''); await attendi(380); },
    async scritta(e, v, W, H) {
      v.acc = A.ctrlz.stato(S.b); v.acc.prog = e.prog; v.acc.poi = e.poi; hud(); if (!e.k) return; suono.fx('tasti'); document.querySelector(`.crighe .rg:nth-child(${e.prog.length})`)?.classList.add('nuova'); el.sopra.querySelectorAll('.cod').forEach(x => x.parentElement.remove()); numero(...vista.tu(0.93, 0, 0.5), `<span class="cod">${esc(testo(e.k))}</span>`, '#a6e06a', 'picc'); await attendi(130);
    },
    async avvia() { S.term?.remove(); const d = document.createElement('div'); d.className = 'term'; el.sopra.append(d); S.term = d; suono.fx('avvio'); await attendi(60); },
    async riga(e) { const c = document.querySelectorAll('.crighe .rg'); c.forEach((x, j) => x.classList.toggle('corre', j === e.j)); terminale(`${e.rip ? '&nbsp;&nbsp;' : ''}&gt; ${esc(testo(e.k))}`); suono.fx('tic'); await attendi(e.rip ? 60 : 105); },
    async bug(e, v, W, H) { terminale(`<u>! ${esc(e.n)}</u>`); suono.fx('bug'); vista.guasto = 420; vibra(30); numero(W / 2, H * 0.62, `${gli('bug', 2.4)} ${esc(e.n)}`, '#ff8f7a', ''); await attendi(430); },
    async finito() { const d = S.term; S.term = null; document.querySelectorAll('.crighe .corre').forEach(x => x.classList.remove('corre')); if (d) { d.classList.add('via'); setTimeout(() => d.remove(), 420); } await attendi(50); },
    async annulla(e, v, W, H) { suono.fx('riavvolgi'); vista.guasto = 260; if (!vista.quieto) vista.velo = { c: [120, 170, 255], f: 0.4, t: 0, d: 420 }; v.hp = e.hp; v.st = { ...e.st }; hud(); if (e.n) numero(...vista.tu(0.8, -20), '+' + e.n, '#a7cf55'); numero(W / 2, H * 0.6, 'Annullato', '#98c3ec', ''); await attendi(420); },
    async pulito(e, v, W, H) { v.st = { ...e.st }; hud(); suono.fx('cura'); numero(...vista.tu(0.72), 'Tutto pulito', '#a7cf55', 'picc'); await attendi(200); },
    async salvato(e, v, W, H) { suono.fx('salva'); numero(...vista.tu(0.7), `${ico('floppy', 32)} Salvato`, '#98c3ec', 'picc'); await attendi(320); },
    async entrata(e, v, W, H) { suono.fx('usb'); numero(W / 2, H * 0.6, `Entrata! Copia ${e.v}`, '#fbc447', ''); await attendi(360); },
    async cestino(e, v, W, H) { const [x, y] = cen(e.i); suono.fx('cestino'); numero(x, y - 20, 'Nel cestino', '#98c3ec', ''); await attendi(300); },
    async pennellata(e, v, W, H) {
      v.acc = { ...A.tempera.stato(S.b), crea: v.acc?.crea || null, f: v.acc?.f || 0, tratti: e.n, sog: e.id }; hud(); if (!e.n || e.i == null) return; const [x, y] = cen(e.i); suono.fx('pennello'); vista.pennella(x, y, VERNICE[indole(e.id)]); vista.spruzzo(x, y, 9, VERNICE[indole(e.id)], { v: 0.08, r: 12 }); await attendi(150);
    },
    async animata(e, v, W, H) {
      const [x, y] = angolo(W, H), g = indole(e.c.id), capo = e.c.n >= PIENA && !(v.acc?.crea?.n >= PIENA); v.acc = { ...v.acc, crea: e.c, f: e.f, tratti: 0 }; vista.amica = { id: e.c.id, n: e.c.n, g, nasce: 0, morte: -1 }; hud(); suono.fx(capo ? 'capolavoro' : 'anima'); vista.spruzzo(x, y, capo ? 80 : 40, VERNICE[g], { v: 0.15, r: 20, su: 0.05, vita: 800 }); if (capo && !vista.quieto) vista.velo = { c: [255, 226, 140], f: 0.5, t: 0, d: 420 };
      numero(W * 0.62, H * 0.6, capo ? 'Capolavoro!' : 'Prende vita!', capo ? '#fbc447' : '#fffbe6', capo ? 'crit' : ''); await attendi(capo ? 620 : 420);
    },
    async ritocco(e, v, W, H) { const [x, y] = angolo(W, H), g = indole(e.c.id); v.acc = { ...v.acc, crea: e.c, f: e.f, tratti: 0 }; if (vista.amica && vista.amica.id === e.c.id) { vista.amica.n = e.c.n; vista.amica.lampo = 90; } else vista.amica = { id: e.c.id, n: e.c.n, g, nasce: 0, morte: -1 }; hud(); suono.fx(e.capo ? 'capolavoro' : 'pennello'); vista.spruzzo(x, y, e.capo ? 70 : 16, VERNICE[g], { v: 0.12, r: 20, su: 0.05 }); if (e.capo) numero(W * 0.62, H * 0.6, 'Capolavoro!', '#fbc447', 'crit'); await attendi(e.capo ? 560 : 130); },
    async subentra(e, v, W, H) { v.acc = { ...v.acc, crea: e.c, crea2: null, f: e.f }; vista.amica = { id: e.c.id, n: e.c.n, g: indole(e.c.id), nasce: 0, morte: -1 }; hud(); suono.fx('anima'); numero(W * 0.62, H * 0.62, 'Tocca all\'altro', '#fffbe6', 'picc'); await attendi(320); },
    async creatura(e) { const q = vista.amica; if (!q) return; const [x, y] = cen(e.i); q.salto = { t: 0, d: 480 * rapido(), x, y }; suono.fx('balzo'); await attendi(225); },
    async riparo(e, v, W, H) { const [x, y] = angolo(W, H); v.acc = { ...v.acc, crea: e.c }; hud(); if (vista.amica) { vista.amica.lampo = 90; vista.amica.scossa = 220; } suono.fx('para'); numero(x - 8, y - 22, e.n ? '-' + e.n : 'niente', e.n ? '#f3b0a0' : '#98c3ec', 'picc'); await attendi(110); },
    async sciolta(e, v, W, H) { const [x, y] = angolo(W, H), g = indole(e.id); v.acc = { ...v.acc, crea: null, f: 0, tratti: e.n }; if (vista.amica) vista.amica.morte = 0; hud(); suono.fx('sciolta'); vista.spruzzo(x, y, 60, VERNICE[g], { v: 0.14, r: 26, vita: 900 }); numero(x - 14, y - 26, 'Sciolta', '#cfc4d6', 'picc'); await attendi(360); },
    async rammendo(e, v, W, H) { const [x, y] = angolo(W, H); v.acc = { ...v.acc, crea: e.c }; hud(); if (e.n) numero(x - 8, y - 20, '+' + e.n, '#a7cf55', 'picc'); await attendi(110); },
    async fissata(e, v, W, H) { const [x, y] = angolo(W, H); suono.fx('vapore'); vista.spruzzo(x, y, 40, [90, 45, 46], { v: 0.06, r: 34, su: 0.03, vita: 900 }); numero(x - 18, y - 26, 'Fissata', '#c3e6f5', ''); await attendi(300); },
    async cancella(e) { const [x, y] = cen(e.i); suono.fx('gomma'); numero(x, y - 16, 'a metà', '#f3b0a0', ''); hud(); await attendi(220); },
    async rigetto(e, v, W, H) { suono.fx('rigetto'); vibra(20); if (!vista.quieto) vista.velo = { c: [120, 200, 80], f: 0.2, t: 0, d: 220 }; numero(...vista.tu(0.76, 40), 'Rigetto', '#b6dd66', 'picc'); await attendi(150); },
  };
  // dopo lo scontro il dottore sceglie cosa montarsi. "poi" riparte da dove si era rimasti
  function tavolo(ids, poi) {
    const P = S.P, id = ids[0], pieno = P.innesti.length >= posti(P), n = P.innesti.length + (pieno ? 0 : 1) - 1;
    S.tavolo = { ids, poi }; suono.fx('sega');
    foglio(`<div class="spazio"></div><div class="testa">${ico('pz_' + id, 64)}<div><h2>Cosa ti monti?</h2><p>${ids.length > 1 ? `Sul tavolo ci sono ${ids.length} pezzi. Scegline uno.` : 'Sul tavolo è rimasto un pezzo buono.'}</p></div></div>
    <div class="opz">${ids.map(k => cartaPotere(P, { tipo: 'sempre', og: 'pz_' + k, eti: 'Innesto', su: pieno ? 'al posto di un altro' : `posto ${P.innesti.length + 1} di ${posti(P)}`, nome: PEZZI[k].n, testo: `<p>${colora(PEZZI[k].t)}</p>`, coda: chipSua(P) }, { attr: `data-a="innesta:${k}"` })).join('')}</div>
    <p class="nota centro">Con ${n + 1} ${n ? 'innesti' : 'innesto'} il Rigetto ${n ? `è ${n * peso(P)} a turno` : 'non si sente'}.</p>
    <button class="tasto piano" data-a="innesta:">Lascia sul tavolo</button><div class="spazio"></div>`);
  }
  function togli(k) { // è pieno: quale togli?
    const P = S.P; foglio(`<div class="spazio"></div><div class="testa">${ico('pz_' + k, 64)}<div><h2>Quale togli?</h2><p>${esc(PEZZI[k].n)} prende il suo posto. ${colora(PEZZI[k].t)}</p></div></div><div class="opz">${P.innesti.map(q => cartaPotere(P, { tipo: 'sempre', og: 'pz_' + q, eti: 'Via', nome: PEZZI[q].n, testo: `<p>${colora(PEZZI[q].t)}</p>` }, { attr: `data-a="innesta:${k}:${q}"` })).join('')}</div><button class="tasto piano" data-a="tavolo">Ci ripenso</button><div class="spazio"></div>`);
  }
  azioni.tavolo = () => tavolo(S.tavolo.ids, S.tavolo.poi);
  coppiaVista(A, E, T, voce); sartaVista(A, E, T, voce); bivioVista(E, T); meteoVista(E, T); scopiVista(E, T); comboStoria(E, T);
  lampionaioVista(A, E, T, voce);
  custodeVista(A, E, T, voce);
  return { di: A, storie: E, tavolo, togli, micia, suo: P => A[P?.chi] };
}
