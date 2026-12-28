// Le pagine delle caratteristiche: il punto da mettere, cosa fa ogni arma con la sua, lo zaino, l'oste in cantina e la fusione di una mitica.
import { ARMI, tecnicaDi } from './armi.js';
import { DOTI } from './doti.js';
import { REGOLE } from './regole.js';
import { esc, ico, gli, colora, finto, scheda, cartaPotere, schedaArma } from './testi.js';
import { CAR, acceso, quanto, base, daCimeli, carArma, carDi, fattore, gradoA, GRADINI, GRADI, testoGrado, daMettere, metti, messi, effetto, EFFETTI } from './car.js';
import { conto, servizi, servi, scambia, manca, fondibili, FUSIONI } from './oste.js';

const N = k => DOTI[k].n;
const tinta = k => `<b style="color:${DOTI[k].col}">${N(k)}</b>`;
const CORTI = { for: 'Forza', des: 'Destr.', cos: 'Costit.', int: 'Intell.', sag: 'Sagg.', car: 'Caris.' };
const cent = v => { const n = Math.round((v - 1) * 100); return n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}% danni` : 'danni normali'; };
// Le righe sotto un'arma: che caratteristica usa e come diventa la Tecnica. tutto: anche i gradini lontani
export function righeCar(P, a, tutto) {
  if (!acceso(P)) return ''; const k = carArma(P, a), v = quanto(P, k), g = gradoA(P, a), b = GRADI[a.id] && finto(P, { arma: a });
  return `<p class="usa" style="--d:${DOTI[k].col}">${gli('c_' + k, 1.5)}<b>${N(k)} ${v}</b>${GRADI[a.id] ? `<span class="tacche">${GRADINI.map((n, j) => `<i class="${j < g ? 'si' : ''}">${n}</i>`).join('')}</span>` : ''}</p>${b && g ? `<div class="gradi" style="--d:${DOTI[k].col}">${GRADINI.slice(0, g).map((n, j) => `<p class="si"><i>${n}</i><span>${colora(testoGrado(a.id, j, b))}</span></p>`).join('')}</div>` : ''}`; // quello che cambia più avanti si scopre arrivandoci
}
export function carta(P, a, o = {}) { return cartaPotere(P, { tipo: 'arma', og: a.id, rar: ARMI[a.id].r || 0, eti: o.eti || 'Arma', nome: ARMI[a.id].n + (a.lv ? ` +${a.lv}` : ''), testo: schedaArma(P, a) }, o); }

export function carVista({ S, el, azioni, foglio, chiudi, ritratto, suono, vibra, G, registra, aggiorna, dici, seguito, metti3d, vista, squadra, corto, perChi, linea }) {
  const dopo = {}, di = P => P.seme + P.chi, chiede = P => { const n = P ? daMettere(P) : 0; if (!P) return false; if (n < (dopo[di(P)] || 0)) dopo[di(P)] = n; return n > (dopo[di(P)] || 0); }; // dopo: quanti ne aveva quando ha detto «Ci penso dopo»
  const $ = q => document.querySelector(q);
  // ---------- il punto da mettere ----------
  const barra = (P, a) => { const k = carArma(P, a), v = quanto(P, k), da = Math.min(10, v), a24 = Math.max(GRADINI[2] + 2, v + 1), x = n => 100 * (n - da) / (a24 - da), g = gradoA(P, a); return `<div class="scala" style="--d:${DOTI[k].col}"><div class="testina">${ico(a.id, 48)}<span><b>${esc(ARMI[a.id].n)}</b><small>Usa ${tinta(k)}: ${cent(fattore(P, a))}</small></span></div>${GRADI[a.id] ? `<div class="metro"><i style="width:${x(v)}%"></i>${GRADINI.map((n, j) => `<b class="${j < g ? 'si' : ''}" style="left:${x(n)}%">${n}</b>`).join('')}</div>` : ''}</div>`; };
  function punti(poi, sempre) {
    const P = S.P, due = squadra(P).length > 1, n = daMettere(P); if (!n && !sempre) return poi?.(); const M = S.M, mia = carArma(P), z = P.zaino && carArma(P, P.zaino); if (n && !sempre) suono.fx('livello'); if (!M.consigli.car6) { M.consigli.car6 = 1; registra(); return guidaCar(() => punti(poi, sempre)); } // la prima volta: cosa fanno, tutte insieme
    const riga = k => { const v = quanto(P, k), P2 = { ...P, punti: { ...P.punti, [k]: (P.punti?.[k] || 0) + 1 } }, arma = k === mia, g = arma && gradoA(P2) > gradoA(P);
      return `<button class="car${arma ? ' mia' : ''}" style="--d:${DOTI[k].col}" data-a="punto:${k}" ${n ? '' : 'disabled'}>${gli('c_' + k, 2.6)}<span class="n"><b>${N(k)}</b>${arma ? `<u>${g ? 'Nuova Tecnica!' : 'Consigliata'}</u>` : k === z ? '<u class="z">Per lo zaino</u>' : ''}</span><span class="v">${v}${n ? `<i>${v + 1}</i>` : ''}</span><small>${EFFETTI[k][0]}</small><em>${effetto(P, k, n ? 1 : 0)}${arma && n ? `, ${esc(ARMI[P.arma.id].n)} ${cent(fattore(P2))}` : ''}</em></button>`; };
    foglio(`<div class="spazio"></div><h2>${due ? `${esc(corto(P.chi))}: ` : ''}${n ? n > 1 ? `${due ? '' : 'Hai '}${n} punti da mettere` : `${due ? 'u' : 'U'}n punto da mettere` : `${due ? 'l' : 'L'}e ${due ? '' : 'tue '}caratteristiche`}</h2>${n ? '' : `<p class="nota">A ogni livello salgono tutte di uno, e un punto in più lo metti tu.</p>`}${barra(P, P.arma)}<div class="cars">${[mia, ...CAR.filter(k => k !== mia)].map(riga).join('')}</div><button class="tasto piano" data-a="puntiPoi" ${n ? '' : 'autofocus'}>${n ? 'Ci penso dopo' : 'Chiudi'}</button><div class="spazio"></div>`, { punti: 1, poi });
  }
  // la prima volta, una pagina sola: a cosa servono
  function guidaCar(poi) { const P = S.P, k = carArma(P); foglio(`<div class="spazio"></div><h2>Le caratteristiche</h2><p style="font-size:18px">Servono tutte, con qualunque arma. A ogni livello salgono <b>tutte di uno</b>, e <b>un punto in più</b> lo metti tu.</p><div class="sei">${CAR.map(q => `<p style="--d:${DOTI[q].col}">${gli('c_' + q, 2.6)}<span><b>${N(q)}</b>${EFFETTI[q][0]}</span></p>`).join('')}</div><p style="font-size:18px">La tua arma, ${esc(ARMI[P.arma.id].n)}, usa ${tinta(k)}: più è alta, più fa male. A ${GRADINI[0]}, ${GRADINI[1]} e ${GRADINI[2]} cambia anche la Tecnica.</p><button class="tasto forte" data-a="guidaCarOk" autofocus>Ho capito</button><div class="spazio"></div>`, { poi }); }
  azioni.guidaCarOk = () => { const poi = S.foglio?.poi; S.foglio = null; chiudi(); poi?.(); };
  azioni.punto = k => {
    const P = S.P, poi = S.foglio?.poi, g = gradoA(P); if (!S.foglio?.punti || !metti(P, k)) return; chiede(P); /* un punto in meno da ricordare: al prossimo livello si chiede di nuovo */ G.riaggancia(P); const su = gradoA(P) > g; suono.fx(su ? 'premione' : 'prendi'); if (su) vibra(60); registra(true);
    if (su) return gradino(P, () => punti(poi)); if (daMettere(P)) { const y = el.foglio.scrollTop; punti(poi); el.foglio.scrollTop = y; return; } S.foglio = null; chiudi(); aggiorna(); poi?.();
  };
  azioni.puntiPoi = () => { const poi = S.foglio?.poi; dopo[di(S.P)] = daMettere(S.P); S.foglio = null; chiudi(); aggiorna(); poi?.(); };
  azioni.caratteristiche = () => punti(() => azioni.zaino(), 1);
  function gradino(P, poi) { // la Tecnica è cambiata: si dice una cosa sola, in grande
    const a = P.arma, k = carArma(P), j = gradoA(P) - 1; foglio(`<div class="spazio"></div><div class="forma" style="--f:${DOTI[k].col}"><p class="ora">${N(k)} ${GRADINI[j]}</p><span class="faccia">${ico(a.id, 128)}</span><p class="ora">La Tecnica cambia</p><h2>${esc(tecnicaDi(a).n)}</h2></div><div class="dett potente" style="--f:${DOTI[k].col}"><p>${colora(testoGrado(a.id, j, finto(P)))}</p></div><button class="tasto forte" data-a="gradinoOk" autofocus>Fico</button><div class="spazio"></div>`, { poi });
  }
  azioni.gradinoOk = () => { const poi = S.foglio?.poi; S.foglio = null; chiudi(); aggiorna(); poi?.(); };

  // ---------- dove la metto ----------
  function posto(o, fatto, indietro) {
    const P = S.P, A = P.arma, Z = P.zaino, n = ARMI[o.id].n, a = ARMI[A.id].n, z = Z && ARMI[Z.id].n, lascia = Z ? ` <b class="perdi">Lasci ${esc(z)}.</b>` : '';
    foglio(`<div class="spazio"></div><h2>${esc(n)}: dove la metti?</h2><div class="opz"><button class="carta" data-a="tieni:mano" autofocus>${ico(o.id, 48)}<b>La impugno</b><p>${esc(a)} va nello zaino.${lascia}</p></button><button class="carta" data-a="tieni:zaino">${ico(A.id, 48)}<b>Nello zaino</b><p>Resti con ${esc(a)} e questa la tieni di scorta.${lascia}</p></button></div><button class="tasto piano" data-a="tieni:no">Indietro</button><div class="spazio"></div>`, { posto: { o, fatto, indietro } });
  }
  azioni.tieni = v => { const q = S.foglio?.posto; if (!q) return; S.foglio = null; chiudi(); if (v === 'no') return q.indietro?.(); q.fatto({ ...q.o, ...(v === 'zaino' ? { zaino: 1 } : {}) }); };
  azioni.scambia = () => { const P = S.P; if (S.stato === 'scontro' || !scambia(P)) return; suono.fx('prendi'); registra(true); aggiorna(); azioni.zaino(); };
  const zaino = P => { if (!acceso(P)) return ''; const Z = P.zaino, m = manca(P), f = fondibili(P), lotta = S.stato === 'scontro'; return `<h3>Nello zaino</h3>${Z ? `<div class="opz">${carta(P, Z, { eti: 'Di scorta' })}</div><button class="tasto" data-a="scambia" ${lotta ? 'disabled' : ''}>${lotta ? 'Si scambia fuori dallo scontro' : `Impugna ${esc(ARMI[Z.id].n)}`}</button>` : '<p class="nota">Vuoto.</p>'}${f ? `<p class="indizio">${gli('stella', 1.5)} Queste due, vicine, fanno uno strano rumore.</p>` : m && S.M.visti.mitiche?.[m.mitica] ? `<p class="indizio">${gli('stella', 1.5)} ${esc(ARMI[m.ha].n)} cerca ${esc(ARMI[m.serve].n)}.</p>` : ''}`; };
  const quadro = P => !acceso(P) ? '' : `<div class="carsu">${CAR.map(k => `<span class="${k === carArma(P) ? 'mia' : ''}" style="--d:${DOTI[k].col}">${gli('c_' + k, 1.7)}<b>${quanto(P, k)}</b><small>${CORTI[k]}</small></span>`).join('')}</div>${daMettere(P) ? `<button class="tasto forte" data-a="caratteristiche">${daMettere(P) > 1 ? `Hai ${daMettere(P)} punti da mettere` : 'Hai un punto da mettere'}</button>` : '<button class="tasto piano poco" data-a="caratteristiche">Cosa fanno le caratteristiche</button>'}`;

  // ---------- l'oste ----------
  const DICE = ['«Sono sceso a controllare. Non che non mi fidi. Non mi fido.»', '«Il conto lo teniamo aperto. Tu, invece, chiudi le porte.»', '«Qua sotto fa freddo. Una cosa sola, e risalgo.»', '«Non lo dire agli altri, che poi vogliono tutti il servizio in cantina.»'];
  function oste(k) {
    const P = S.P, due = squadra(P).length > 1, fatto = k.serviti?.includes(P.chi), l = servizi(P), m = manca(P), T = { reset: ['Rimetti i punti', messi(P) ? `Ti ridà ${messi(P) === 1 ? 'il punto che hai messo' : `tutti e ${messi(P)} i punti che hai messo`}: li rimetti dove vuoi, adesso.` : 'Non hai ancora messo nessun punto.'], punto: ['Un punto in più', 'Ti insegna una cosa sola, ma bene: un punto da mettere dove vuoi.'], arma: ['Sistema la tua arma', ARMI[P.arma.id].r > 3 ? 'La guarda e scuote la testa: più di così non si può.' : `${ARMI[P.arma.id].n}: 25% di danni in più${Object.keys(ARMI[P.arma.id].mod).some(x => !P.arma.mod.includes(x)) ? ', e una modifica a caso' : ''}.`], fondi: ['Fondi le due armi', `${P.zaino ? `${ARMI[P.arma.id].n} e ${ARMI[P.zaino.id].n}` : ''} diventano una cosa sola. Mitica.`] };
    if (m) (S.M.visti.mitiche ||= {})[m.mitica] = 1; const frase = fatto ? `«${corto(P.chi)} l'ho già servito. Uno alla volta, e uno per uno.»` : DICE[P.piano % DICE.length], f = l.find(x => x.k === 'fondi');
    foglio(`<div class="spazio"></div><div class="testa">${ritratto('mondo', 'oste', 2)}<div><h2>L'oste</h2><p>${esc(f && !fatto ? FUSIONI[f.f].dice[0] : frase)}</p></div></div>${perChi('Chi serve?')}${m && !f && !fatto ? `<p class="indizio">${gli('stella', 1.5)} Guarda ${esc(ARMI[m.ha].n)}. «Una volta ne ho vista una insieme a ${esc(ARMI[m.serve].n)}. Se la trovi, portamele tutte e due.»</p>` : ''}<div class="tappi" style="color:var(--oro)">${ico('oro', 32)}${P.oro} monete</div><div class="opz">${l.map(x => `<button class="carta ${x.k === 'fondi' ? 'fusa' : ''}" data-a="osteFa:${x.k}" ${x.ok && !fatto ? '' : 'disabled'}>${x.k === 'fondi' ? `<span class="due">${ico(P.arma.id, 48)}${ico(P.zaino.id, 48)}</span>` : x.k === 'arma' ? ico(P.arma.id, 48) : ico(x.k === 'reset' ? 'dadi' : 'te_manuale', 48)}<b>${T[x.k][0]}</b><p>${colora(T[x.k][1])}</p><span class="prezzo${P.oro < x.c ? ' no' : ''}">${ico('oro', 32)}${x.c}</span></button>`).join('')}</div><p class="nota">${due ? 'Una cosa sola a testa, poi risale. Le monete sono in comune.' : 'Una cosa sola a visita, poi risale.'}</p><button class="tasto piano" data-a="chiudi">Lascia stare</button><div class="spazio"></div>`, { oste: k });
  }
  azioni.osteFa = q => {
    const P = S.P, k = S.foglio?.oste; if (!k) return; const vecchie = [P.arma.id, P.zaino?.id], r = !k.serviti?.includes(P.chi) && servi(P, q); if (!r) return; (k.serviti ||= []).push(P.chi); if (squadra(P).every(p => k.serviti.includes(p.chi)) && (!P.diviso || k.serviti.includes(P.diviso))) k.via = 1; S.foglio = null; suono.fx(r.mitica ? 'trasforma' : 'oro'); registra(true); chiudi(); aggiorna();
    if (r.mitica) return fusione(P, r.mitica, vecchie); if (q === 'arma') { dici(r.mod ? `Fatto. In più: ${ARMI[P.arma.id].mod[r.mod].n}.` : 'Fatto. Adesso taglia sul serio.', 3200); return seguito(); } dopo[di(P)] = 0; if (linea().insieme()) return seguito(); /* da due telefoni i punti ognuno li mette sul suo */ punti(seguito);
  };
  function fusione(P, id, [a, b]) {
    const A = ARMI[id], F = FUSIONI[id]; S.M.visti.armi[id] = 1; linea().conta(P, M => { (M.mitiche ||= {})[id] = (M.mitiche[id] || 0) + 1; return []; }); registra(true); vibra(120); if (!vista.quieto) vista.velo = { c: [255, 251, 230], f: 1, t: 0, d: 700 };
    foglio(`<div class="spazio"></div><div class="forma mitica" style="--f:#7df9ff"><p class="ora due">${ico(a, 48)}<span>+</span>${ico(b, 48)}</p><div class="palco medio grande"><div class="qui"></div></div><p class="ora">Arma mitica</p><h2>${esc(A.n)}</h2><p>${esc(F.dice[1])}</p></div><div class="opz">${carta(P, P.arma, { eti: 'Mitica' })}</div><button class="tasto forte" data-a="chiudi" autofocus>Fammi provare</button><div class="spazio"></div>`, { dopo: seguito }); metti3d($('.palco .qui'), P, { quieto: vista.quieto, presenta: 1, riserva: ico(id, 128) }); setTimeout(() => suono.fx('premione'), 260);
  }
  return { punti, posto, oste, zaino, quadro, chiede, tacca: () => { chiede(S.P); const io = S.P && linea().mioDi(S.P), n = io ? daMettere(io) : 0, b = $('#bZaino'); if (b) b.dataset.n = n || ''; b?.classList.toggle('punti', n > 0); } };
}
