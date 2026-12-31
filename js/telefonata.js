// Il telefono al tavolo: tiro di Destrezza per la cornetta, chi vince decide chi risponde, e ognuno legge solo quello che ha sentito.
import { esc } from './testi.js';
import { uno, caso } from './caso.js';
import { CHIAMATE_T } from './telefonate_testi.js';
import { CHI, STAT } from './ospdati.js';

const PREMI = ['monete', 'vita', 'gettone'];

export function telefonata(A) {
  const { S, chiedi, eroe, nome, fac, vivi, suono, vibra, pezzoDado, d20, DADO } = A, O = () => A.O;
  const tira = (i, st) => { const v = eroe(i).osp.car[st] || 24, n = d20(), b = Math.max(0, Math.floor((v - 24) / 4)); return { i, n, b, tot: n + b }; };
  const dado = r => `<span class="tdado">${pezzoDado(r.n === 20 ? DADO.oro : r.n === 1 ? DADO.rosso : DADO.oro, 'media gira')}</span> <b>${r.tot}</b> <small>(${r.n}${r.b ? ' + ' + r.b : ''}${r.meno ? ' − ' + r.meno : ''})</small>`;
  const ferma = () => setTimeout(() => A.el.foglio.querySelectorAll('.tdado .gira').forEach(x => x.classList.remove('gira')), 900);
  const chiedo = html => { const p = chiedi(`<div class="spazio tutti"></div>${html}<div class="spazio"></div>`); /* tutti: la telefonata passa davanti al diario di ognuno */ ferma(); return p; };
  const solo = (k, mio, altri) => `<div data-di="${k}"><div data-per="${k}" hidden>${mio}</div><div data-tranne="${k}">${altri}</div></div>`;
  async function tutti(chi, blocco) { // ognuno legge il suo e dice che ha letto
    const letto = new Set();
    while (letto.size < chi.length) {
      const q = await chiedo(chi.map(k => `<div data-per="${k}" hidden>${blocco(k)}${letto.has(k) ? '<p class="centro">Aspetti gli altri.</p>' : `<button class="tasto forte" data-a="ris:chi:${k}">Ho letto</button>`}</div>`).join(''));
      const k = +String(q).split(':')[1]; if (chi.includes(k)) letto.add(k); if (!O()) return;
    }
  }
  const trucchi = i => (O().trucchi ||= {})[i] ?? 1;
  // i premi si pescano prima di rispondere: chi e' al telefono vede che cosa vince con l'una e con l'altra
  const COSA = { monete: '15 monete', gettone: 'un gettone', vita: '20 di vita', trucco: 'un trucco per la cornetta' };
  const pesca = (k, via) => uno({ s: Math.random() * 1e9 | 0 }, (CHI[eroe(k).chi].sua !== 'des' && trucchi(k) < 2 ? [...PREMI, 'trucco'] : PREMI).filter(x => x !== via));
  function premio(k, p) { if (p === 'trucco') O().trucchi[k] = trucchi(k) + 1; else if (p === 'monete') O().oro += 15; else if (p === 'gettone') O().gettoni++; else A.cura(k, 20); return COSA[p]; }
  const pezzi = t => { const w = t.replace(/[.?!,:]/g, '').split(' ').filter(x => x.length > 4); return w.length > 2 ? `…${w[0]}… …${w[w.length - 1]}…` : `…${w.join('… …')}…`; };

  // la radio: ognuno sceglie sul suo telefono, gli altri non sanno che cosa. Al sabotatore la voce entra di piu'
  async function radio(sale) {
    const o = O(), l = vivi(), ha = new Map(), voce = i => o.sab?.k === i && !o.doppia ? 2 : 1; /* il sabotatore la prende doppia solo la prima volta */ suono.fx('sussurro'); vibra([80, 80, 80]);
    while (ha.size < l.length) {
      const q = await chiedo(`<h2 class="centro">La radio si accende da sola</h2><p class="centro">Ognuno sceglie in segreto. Poi raccontate quello che volete.</p>` + l.map(i => `<div data-per="${i}" hidden>${ha.has(i) ? '<p class="centro">Aspetti gli altri.</p>' : `<div class="opz"><button class="tasto" data-a="ris:chi:${i}:si">Ascolti la voce<small>25 di vita. Pazzia +${voce(i)}</small></button><button class="tasto forte" data-a="ris:chi:${i}:no">Ti tappi le orecchie<small>Non succede niente</small></button></div>`}</div>`).join(''));
      if (!O()) return; const [, i, c] = String(q).split(':'); if (l.includes(+i)) ha.set(+i, c);
    }
    for (const [i, c] of ha) if (c === 'si') { const n = voce(i); if (n > 1) o.doppia = 1; A.cura(i, 25); await sale(i, n, true); if (!O()) return; }
  }
  async function gira(sale) {
    const o = O(), l = vivi(); if (o.chiamate % 2 === 0) return radio(sale); suono.fx('squillo'); vibra([200, 120, 200]);
    // chi non è di Destrezza può tirare con la sua caratteristica: parte con un trucco, il Primario può regalarne un altro (massimo due)
    const sua = i => CHI[eroe(i).chi].sua, chiesta = uno({ s: Math.random() * 1e9 | 0 }, Object.keys(STAT).filter(x => x !== 'fort' && x !== o.ultimaSt)), puo = l.filter(i => sua(i) !== chiesta && trucchi(i) > 0), come = new Map(); o.ultimaSt = chiesta; // ogni volta ne serve una diversa
    while (come.size < puo.length) {
      const q = await chiedo(`<h2 class="centro">Squilla!</h2>` + puo.map(i => `<div data-per="${i}" hidden>${come.has(i) ? '<p class="centro">Aspetti gli altri.</p>' : `<p class="centro">Stavolta serve <b>${STAT[chiesta]}</b>. Con cosa ti butti?</p><div class="opz"><button class="tasto" data-a="ris:chi:${i}:des">${STAT[chiesta]} ${eroe(i).osp.car[chiesta]}</button><button class="tasto forte" data-a="ris:chi:${i}:sua">${STAT[sua(i)]} ${eroe(i).osp.car[sua(i)]}<small>Il tuo trucco: ne hai ${trucchi(i)}</small></button></div>`}</div>`).join(''));
      if (!O()) return; const [, i, c] = String(q).split(':'); if (puo.includes(+i)) { come.set(+i, c === 'sua' ? sua(+i) : chiesta); if (c === 'sua') o.trucchi[+i] = trucchi(+i) - 1; }
    }
    const tiri = l.map(i => ({ ...tira(i, come.get(i) || chiesta), st: come.get(i) || chiesta })).sort((a, b) => b.tot - a.tot || b.b - a.b), w = tiri[0].i;
    await chiedo(`<h2 class="centro">Squilla! Chi prende la cornetta?</h2><p class="centro">Stavolta serve ${STAT[chiesta]}.</p>${tiri.map(r => `<p class="centro">${esc(nome(eroe(r.i)))}, ${STAT[r.st]}: ${dado(r)}</p>`).join('')}<div data-di="${w}"><button class="tasto forte" data-a="ris:ok">La prende ${esc(nome(eroe(w)))}</button></div>`);
    if (!O()) return;
    let k = w; const q = await chiedo(solo(w, `<h2 class="centro">La cornetta è tua</h2><p class="centro">Chi risponde?</p><div class="opz">${l.map(i => `<button class="tasto" data-a="ris:${i}">${i === w ? 'Rispondo io' : esc(nome(eroe(i)))}</button>`).join('')}</div>`, `<p class="centro">${esc(nome(eroe(w)))} decide chi risponde.</p>`));
    if (!O()) return; const j = +q;
    if (j !== w && l.includes(j)) { const si = await chiedo(solo(j, `<h2 class="centro">${esc(nome(eroe(w)))} ti passa la cornetta</h2><div class="opz"><button class="tasto forte" data-a="ris:si">Rispondo</button><button class="tasto" data-a="ris:no">No, rispondi tu</button></div>`, `<p class="centro">La cornetta va a ${esc(nome(eroe(j)))}…</p>`)); if (!O()) return; if (si === 'si') k = j; }
    const c = uno({ s: Math.random() * 1e9 | 0 }, CHIAMATE_T.filter(x => !(o.dette ||= []).includes(x[0])).length ? CHIAMATE_T.filter(x => !o.dette.includes(x[0])) : CHIAMATE_T); o.dette.push(c[0]);
    // chi risponde puo' coprire la cornetta: gli altri lo vedono, e sentono peggio
    let cop = null, scelta; const uno1 = pesca(k), due1 = pesca(k, uno1);
    do { if (scelta === 'copri') cop = tira(k, CHI[eroe(k).chi].sua); scelta = await chiedo(solo(k, `<p class="ora centro">Solo tu senti</p><p class="battuta centro" style="font-size:20px">«${esc(c[0])}»</p><div class="opz"><button class="tasto" data-a="ris:si">${esc(c[1])}<small>Vinci ${COSA[uno1]} e ${COSA[due1]}. Rischi: pazzia +1. Alla prossima stanza ${({ imboscata: 'arriva un’imboscata', gettone: 'sparisce un gettone', monete: 'spariscono 25 monete', ferita: 'un compagno perde 15 di vita' })[c[4]]}</small></button><button class="tasto" data-a="ris:no">${esc(c[2])}<small>Vinci ${COSA[uno1]}. Non rischi niente</small></button>${cop ? '' : '<button class="tasto piano" data-a="ris:copri">Copri la cornetta<small>Gli altri sentono peggio, ma ti vedono farlo</small></button>'}</div>${cop ? `<p class="centro">Coperta: agli altri togli ${Math.ceil(cop.tot / 2)}.</p>` : ''}`, `<h2 class="centro">${esc(nome(eroe(k)))} è al telefono</h2><p class="centro">${cop ? 'Copre la cornetta con la mano…' : 'Zitti, forse si sente qualcosa.'}</p>`)); } while (scelta === 'copri' && O());
    if (!O()) return; const si = scelta === 'si'; o.risposto = k; o.ignorate = 0; if (eroe(k).osp.car) A.conta(k, 'telefono');
    if (si) { o.bussa = c[4]; o.bussaDa = k; } const vinto = [premio(k, uno1)]; if (si) vinto.push(premio(k, due1));
    const altri = l.filter(i => i !== k), orecchi = new Map(altri.map(i => { const r = tira(i, CHI[eroe(i).chi].sua); if (cop) { r.meno = Math.ceil(cop.tot / 2); r.tot = Math.max(0, r.tot - r.meno); } const fino = o.comp?.[i]; if (fino?.orecchio) { r.tot += fino.orecchio; fino.orecchio = 0; } return [i, r]; }));
    const udito = r => {
      if (r.tot < 3) return 'Non senti niente.';
      if (r.tot < 7) return 'Un ronzio, e mezza sillaba. Niente di più.';
      if (r.tot < 11) return `Qualche parola: <b>${esc(pezzi(c[0]))}</b>`;
      if (r.tot < 16) return `Il Primario ha detto: <b>«${esc(c[0])}»</b>`;
      const vero = r.n === 20 && caso({ s: Math.random() * 1e9 | 0 }) < 0.01 ? !si : si; // una volta su cento il venti inganna
      return `Il Primario ha detto: <b>«${esc(c[0])}»</b><br>E la risposta: <b>«${esc(vero ? c[1] : c[2])}»</b>`;
    };
    const sentito = new Map(altri.map(i => [i, udito(orecchi.get(i))])), tieni = (i, t) => ((o.sentito ||= {})[i] ||= []).push(t.replace(/<br>/g, ' ').replace(/<[^>]+>/g, ''));
    for (const i of altri) tieni(i, `${nome(eroe(k))} ha risposto. ${sentito.get(i)}`); tieni(k, `Hai risposto tu. Il Primario: «${c[0]}» Tu: «${si ? c[1] : c[2]}»`);
    await tutti(l, i => i === k
      ? `<h2 class="centro">Hai riattaccato</h2><p class="centro" style="font-size:18px">Hai preso ${vinto.join(' e ')}${si ? '. E la pazzia sale di uno' : ''}.</p><p class="centro">Agli altri racconta quello che vuoi. Per esempio: «${esc(c[3])}»</p>`
      : `<h2 class="centro">Hai origliato</h2><p class="centro">${STAT[CHI[eroe(i).chi].sua]}: ${dado(orecchi.get(i))}</p><p class="centro" style="font-size:19px">${sentito.get(i)}</p>`);
    if (!O()) return; A.alto(); A.facce();
    if (si) await sale(k, 1, true);
  }
  return { gira };
}
