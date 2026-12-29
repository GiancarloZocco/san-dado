// Il telefono al tavolo: tiro di Destrezza per la cornetta, chi vince decide chi risponde, e ognuno legge solo quello che ha sentito.
import { esc } from './testi.js';
import { uno, caso } from './caso.js';
import { CHI, STAT } from './ospdati.js';

// testi provvisori: nessuno deve tradire il sabotatore, valgono per tutti
const CHIAMATE_T = [
  ['Lo tenga per sé. Stasera lei mi serve sveglio, gli altri no.', 'Va bene, resta tra noi', 'Lo dico agli altri'],
  ['Uno dei suoi amici ha già firmato. Vuole sapere quando?', 'Mi dica quando', 'Non mi interessa'],
  ['Ho tenuto da parte una cosa per lei. Solo per lei.', 'La prendo', 'Se la tenga'],
  ['Si è accorto che camminano sempre un passo dietro di lei?', 'Sì, me ne sono accorto', 'Camminiamo insieme'],
  ['Al prossimo bivio faccia finta di niente e vada a sinistra.', 'D\'accordo', 'Vado dove mi pare'],
  ['Lei è il più ragionevole. Glielo ha mai detto nessuno?', 'No, mai', 'Me lo dicono tutti'],
  ['Se le chiedono cosa ho detto, risponda: niente di che.', 'Niente di che', 'Racconto tutto'],
  ['Il letto sette è libero. Lo vuole lei o lo diamo a un amico?', 'Lo diamo a un amico', 'Non lo vuole nessuno'],
  ['Ho bisogno di un sì. Uno piccolo. Non se ne accorge nessuno.', 'Sì', 'Riattacco'],
  ['Qualcuno di voi mente. Vuole essere lei a non farlo per primo?', 'Ci penso io', 'Qui nessuno mente']
];
const PREMI = ['monete', 'vita', 'gettone'];

export function telefonata(A) {
  const { S, chiedi, eroe, nome, fac, vivi, suono, vibra, pezzoDado, d20, DADO } = A, O = () => A.O;
  const tira = (i, st) => { const v = eroe(i).osp.car[st] || 24, n = d20(), b = Math.max(0, Math.floor((v - 24) / 4)); return { i, n, b, tot: n + b }; };
  const dado = r => `<span class="tdado">${pezzoDado(r.n === 20 ? DADO.oro : r.n === 1 ? DADO.rosso : DADO.oro, 'media gira')}</span> <b>${r.tot}</b> <small>(${r.n}${r.b ? ' + ' + r.b : ''}${r.meno ? ' − ' + r.meno : ''})</small>`;
  const ferma = () => setTimeout(() => A.el.foglio.querySelectorAll('.tdado .gira').forEach(x => x.classList.remove('gira')), 900);
  const chiedo = html => { const p = chiedi(`<div class="spazio"></div>${html}<div class="spazio"></div>`); ferma(); return p; };
  const solo = (k, mio, altri) => `<div data-di="${k}"><div data-per="${k}" hidden>${mio}</div><div data-tranne="${k}">${altri}</div></div>`;
  async function tutti(chi, blocco) { // ognuno legge il suo e dice che ha letto
    const letto = new Set();
    while (letto.size < chi.length) {
      const q = await chiedo(chi.map(k => `<div data-per="${k}" hidden>${blocco(k)}${letto.has(k) ? '<p class="centro">Aspetti gli altri.</p>' : `<button class="tasto forte" data-a="ris:chi:${k}">Ho letto</button>`}</div>`).join(''));
      const k = +String(q).split(':')[1]; if (chi.includes(k)) letto.add(k); if (!O()) return;
    }
  }
  const trucchi = i => (O().trucchi ||= {})[i] ?? 1;
  function premio(k) { const p = uno({ s: Math.random() * 1e9 | 0 }, CHI[eroe(k).chi].sua !== 'des' && trucchi(k) < 2 ? [...PREMI, 'trucco'] : PREMI); if (p === 'trucco') { O().trucchi[k] = trucchi(k) + 1; return 'un trucco per la cornetta'; } if (p === 'monete') { O().oro += 15; return '15 monete'; } if (p === 'gettone') { O().gettoni++; return 'un gettone'; } A.cura(k, 20); return '20 di vita'; }
  const pezzi = t => { const w = t.replace(/[.?!,:]/g, '').split(' ').filter(x => x.length > 4); return w.length > 2 ? `…${w[0]}… …${w[w.length - 1]}…` : `…${w.join('… …')}…`; };

  async function gira(sale) {
    const o = O(), l = vivi(); suono.fx('squillo'); vibra([200, 120, 200]);
    // chi non è di Destrezza può tirare con la sua caratteristica: parte con un trucco, il Primario può regalarne un altro (massimo due)
    const sua = i => CHI[eroe(i).chi].sua, puo = l.filter(i => sua(i) !== 'des' && trucchi(i) > 0), come = new Map();
    while (come.size < puo.length) {
      const q = await chiedo(`<h2 class="centro">Squilla!</h2>` + puo.map(i => `<div data-per="${i}" hidden>${come.has(i) ? '<p class="centro">Aspetti gli altri.</p>' : `<p class="centro">Con cosa ti butti sulla cornetta?</p><div class="opz"><button class="tasto" data-a="ris:chi:${i}:des">Destrezza ${eroe(i).osp.car.des}</button><button class="tasto forte" data-a="ris:chi:${i}:sua">${STAT[sua(i)]} ${eroe(i).osp.car[sua(i)]}<small>Il tuo trucco: ne hai ${trucchi(i)}</small></button></div>`}</div>`).join(''));
      if (!O()) return; const [, i, c] = String(q).split(':'); if (puo.includes(+i)) { come.set(+i, c === 'sua' ? sua(+i) : 'des'); if (c === 'sua') o.trucchi[+i] = trucchi(+i) - 1; }
    }
    const tiri = l.map(i => ({ ...tira(i, come.get(i) || 'des'), st: come.get(i) || 'des' })).sort((a, b) => b.tot - a.tot || b.b - a.b), w = tiri[0].i;
    await chiedo(`<h2 class="centro">Squilla! Chi prende la cornetta?</h2>${tiri.map(r => `<p class="centro">${esc(nome(eroe(r.i)))}, ${STAT[r.st]}: ${dado(r)}</p>`).join('')}<div data-di="${w}"><button class="tasto forte" data-a="ris:ok">La prende ${esc(nome(eroe(w)))}</button></div>`);
    if (!O()) return;
    let k = w; const q = await chiedo(solo(w, `<h2 class="centro">La cornetta è tua</h2><p class="centro">Chi risponde?</p><div class="opz">${l.map(i => `<button class="tasto" data-a="ris:${i}">${i === w ? 'Rispondo io' : esc(nome(eroe(i)))}</button>`).join('')}</div>`, `<p class="centro">${esc(nome(eroe(w)))} decide chi risponde.</p>`));
    if (!O()) return; const j = +q;
    if (j !== w && l.includes(j)) { const si = await chiedo(solo(j, `<h2 class="centro">${esc(nome(eroe(w)))} ti passa la cornetta</h2><div class="opz"><button class="tasto forte" data-a="ris:si">Rispondo</button><button class="tasto" data-a="ris:no">No, rispondi tu</button></div>`, `<p class="centro">La cornetta va a ${esc(nome(eroe(j)))}…</p>`)); if (!O()) return; if (si === 'si') k = j; }
    const c = uno({ s: Math.random() * 1e9 | 0 }, CHIAMATE_T.filter(x => !(o.dette ||= []).includes(x[0])).length ? CHIAMATE_T.filter(x => !o.dette.includes(x[0])) : CHIAMATE_T); o.dette.push(c[0]);
    // chi risponde puo' coprire la cornetta: gli altri lo vedono, e sentono peggio
    let cop = null, scelta;
    do { if (scelta === 'copri') cop = tira(k, CHI[eroe(k).chi].sua); scelta = await chiedo(solo(k, `<p class="ora centro">Solo tu senti</p><p class="battuta centro" style="font-size:20px">«${esc(c[0])}»</p><div class="opz"><button class="tasto" data-a="ris:si">${esc(c[1])}<small>Premio doppio, pazzia +1</small></button><button class="tasto" data-a="ris:no">${esc(c[2])}<small>Premio semplice</small></button>${cop ? '' : '<button class="tasto piano" data-a="ris:copri">Copri la cornetta<small>Gli altri sentono peggio, ma ti vedono farlo</small></button>'}</div>${cop ? `<p class="centro">Coperta: agli altri togli ${Math.ceil(cop.tot / 2)}.</p>` : ''}`, `<h2 class="centro">${esc(nome(eroe(k)))} è al telefono</h2><p class="centro">${cop ? 'Copre la cornetta con la mano…' : 'Zitti, forse si sente qualcosa.'}</p>`)); } while (scelta === 'copri' && O());
    if (!O()) return; const si = scelta === 'si'; o.risposto = k; o.ignorate = 0; if (eroe(k).osp.car) A.conta(k, 'telefono');
    const vinto = [premio(k)]; if (si) vinto.push(premio(k));
    const altri = l.filter(i => i !== k), orecchi = new Map(altri.map(i => { const r = tira(i, CHI[eroe(i).chi].sua); if (cop) { r.meno = Math.ceil(cop.tot / 2); r.tot = Math.max(0, r.tot - r.meno); } return [i, r]; }));
    const udito = r => {
      if (r.tot < 3) return 'Non senti niente.';
      if (r.tot < 7) return 'Un ronzio, e mezza sillaba. Niente di più.';
      if (r.tot < 11) return `Qualche parola: <b>${esc(pezzi(c[0]))}</b>`;
      if (r.tot < 16) return `Il Primario ha detto: <b>«${esc(c[0])}»</b>`;
      const vero = r.n === 20 && caso({ s: Math.random() * 1e9 | 0 }) < 0.01 ? !si : si; // una volta su cento il venti inganna
      return `Il Primario ha detto: <b>«${esc(c[0])}»</b><br>E la risposta: <b>«${esc(vero ? c[1] : c[2])}»</b>`;
    };
    await tutti(l, i => i === k
      ? `<h2 class="centro">Hai riattaccato</h2><p class="centro" style="font-size:18px">Hai preso ${vinto.join(' e ')}${si ? '. E la pazzia sale di uno' : ''}.</p><p class="centro">Agli altri racconta quello che vuoi.</p>`
      : `<h2 class="centro">Hai origliato</h2><p class="centro">${STAT[CHI[eroe(i).chi].sua]}: ${dado(orecchi.get(i))}</p><p class="centro" style="font-size:19px">${udito(orecchi.get(i))}</p>`);
    if (!O()) return; A.alto(); A.facce();
    if (si) await sale(k, 1, true);
  }
  return { gira };
}
