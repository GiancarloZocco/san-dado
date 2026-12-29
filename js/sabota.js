// Il sabotatore: in tre o quattro persone, uno lavora per il Primario e lo sa solo lui.
// Vince da solo se arriva a pazzia 5 e batte gli altri. Se davanti al Primario non c'è arrivato, torna dalla vostra parte.
import { MISSIONI } from './ospfatti.js';
import { esc } from './testi.js';
import { POTERI, EFFETTI } from './poteri.js';
import { uno } from './caso.js';
import { ARMI } from './armi.js';

// missioni più lunghe: di base una volta e mezza, tranne quelle che diventerebbero impossibili
const DURE = { venti: 2, uno: 3, stanze: 45, borsa: 7, riposo: 4, paziente: 4, telefono: 4 };
const NUM = { 2: 'due', 3: 'tre', 4: 'quattro', 5: 'cinque', 6: 'sei', 7: 'sette', 8: 'otto', 9: 'nove', 10: 'dieci', 12: 'dodici', 15: 'quindici', 16: 'sedici', 35: 'trentacinque', 45: 'quarantacinque' };
// trasformato: [vita, danni] secondo quanti lo affrontano, circa 50 e 50 nelle partite simulate; nel primo reparto un quarto in più
export const SABO = { 1: [1.05, 0.59], 2: [2.6, 0.85], 3: [4.1, 1.13] };
// due cimeli veri, se lo affrontano in due o più: Pendolo storto e Contratto con la Feccia, visti dalla sua parte
export function cimeli(L) { const e = L.foes[0], l = Object.values(L.bs); if (l.length < 2) return 0; for (const b of l) { b.st.debole = 1; b.st.crepa = 2; b.morso *= 1.4; } e.max = e.hp = Math.round(e.max * 0.75); return 1; }
export const quota = m => m.q || MISSIONI[m.id].q;
export function compito(m) { // il testo della missione, col numero giusto
  const M = MISSIONI[m.id], q = quota(m); if (q === M.q) return M.t;
  const da = NUM[M.q], a = NUM[q] || q; return da && new RegExp(`\\b${da}\\b`, 'i').test(M.t) ? M.t.replace(new RegExp(`\\b${da}\\b`, 'i'), x => x[0] === x[0].toUpperCase() ? String(a)[0].toUpperCase() + String(a).slice(1) : a) : `${M.t}, ${a} volte`;
}

export function sabota(A) {
  const { S, el, T, chiedi, avviso, eroe, nome, fac, col, vivi, suono, vibra } = A, O = () => A.O;
  const tav = () => !!T.TAV?.turni;
  const umani = () => { // un personaggio a persona: quelli degli amici seduti, piu' il primo di chi tiene il tavolo
    if (!tav()) return []; const s = T.TAV.seduti(), l = O().eroi.map((P, k) => k), suoi = l.filter(k => s.includes(eroe(k).chi)), mio = l.find(k => !s.includes(eroe(k).chi)); return mio == null ? suoi : [mio, ...suoi];
  };
  const vero = () => { const s = O()?.sab; return s && !s.detto ? s : null; }; // ancora segreto
  function scegli() {
    const l = umani(); if (l.length < 3) return; const o = O(); o.sab = { k: l[Math.random() * l.length | 0], chi: l, visto: 0, detto: 0, perso: 0 };
    for (const m of o.mis) { const M = MISSIONI[m.id]; m.q = DURE[M.k] ?? M.q + Math.ceil(M.q / 2); }
  }
  async function carte() { // ognuno legge la sua sul suo telefono e dice che ha letto; si parte quando hanno letto tutti
    const s = O().sab, letto = new Set(), mie = k => [k, ...(k === s.chi[0] ? O().eroi.map((_, i) => i).filter(i => !s.chi.includes(i)) : [])];
    while (letto.size < s.chi.length) {
      const q = await chiedi(`<div class="spazio"></div><p class="ora centro">Una carta a testa. Non fatela vedere</p>${s.chi.map(k => `<div><div class="carta1" data-per="${k}" hidden style="--cc:${col(eroe(k))}">${fac(eroe(k), 'enorme')}${letto.has(k) ? '<p class="centro">Hai letto. Aspetta gli altri.</p>' : `<h2 class="centro">${s.k === k ? 'Sei il sabotatore' : 'Sei dei nostri'}</h2><p>${s.k === k ? 'Lavori per il Primario. Arriva a <b>pazzia 5</b> e batti gli altri: vinci da solo. Se davanti al Primario non ci sei arrivato, torni con loro. Quando resti solo può capitarti una telefonata: la vedi soltanto tu.' : 'Uno di voi lavora per il Primario. Non si sa chi.'}</p>${mie(k).map(i => `<p class="mis"><span><b>${esc(MISSIONI[O().mis[i].id].n)}</b> ${i === k ? '' : `(${esc(nome(eroe(i)))}) `}${esc(compito(O().mis[i]))}.</span></p>`).join('')}<button class="tasto forte" data-a="ris:chi:${k}">Ho letto</button>`}</div></div>`).join('')}<p class="nota centro">Mancano: ${esc(s.chi.filter(k => !letto.has(k)).map(k => T.TAV?.giocatore(k) || nome(eroe(k))).join(', '))}</p><div class="spazio"></div>`);
      const [che, k] = String(q).split(':'); if (che === 'chi' && s.chi.includes(+k)) letto.add(+k); if (!O()) return;
    }
    s.visto = 1; A.registra();
  }
  // ---------- quando resta solo, il telefono squilla solo per lui: un tasto sul suo schermo, nessuna pausa che gli altri possano notare ----------
  const solo = k => vivi().every(i => i === k || eroe(i).pos.x !== eroe(k).pos.x || eroe(i).pos.y !== eroe(k).pos.y);
  function turno(k) { const s = vero(); if (!s || s.k !== k || eroe(k).osp.paz >= 5 || !solo(k) || Math.random() > 0.5) return; O().tur.tel = 1; T.TAV.sussurra?.(k, 0.5, 600, () => { suono.fx('squillo'); vibra([200, 120, 200]); }); }
  function tieni() { // il tavolo lo chiama di continuo: il tasto c'è finché dura il turno
    let b = el.sopra.querySelector('.sabtel'); const t = O()?.tur, s = vero(), che = s && t && t.k === s.k && !O().lotte.length ? t.tel === 1 && solo(s.k) ? 'suona' : t.nota ? 'nota' + eroe(s.k).osp.paz : '' : '';
    if (b && b.dataset.che !== che) { b.remove(); b = null; } if (!che || b) return;
    el.sopra.insertAdjacentHTML('beforeend', `<div class="sabtel" data-che="${che}"><button data-per="${s.k}" hidden ${che === 'suona' ? 'data-a="sabtel"' : 'disabled'}>${che === 'suona' ? '<b>Squilla, è per te</b><small>Rispondi: pazzia +1, in segreto</small>' : `<b>Pazzia ${eroe(s.k).osp.paz}</b><small>${esc(t.nota)}</small>`}</button></div>`); T.TAV.segreti();
  }
  T.azioni.sabtel = async () => { const s = vero(), t = O()?.tur; if (!s || !t || t.k !== s.k || t.tel !== 1 || S.occupato || S.stato !== 'esplora') return; t.tel = 0; t.nota = uno({ s: Math.random() * 1e9 | 0 }, ['«Bravo. Continui così.»', '«Non lo dica agli altri.»', '«La stavo aspettando.»']); await A.F.sale(s.k, 1, true); A.registra(); };
  // ---------- quando si scopre ----------
  async function svela(k) { const s = vero(); if (!s || s.k !== k) return; s.detto = 1; await avviso(`<div class="follia" style="--cc:${col(eroe(k))}">${fac(eroe(k), 'enorme')}</div><h2 class="centro">Era il sabotatore</h2><p class="centro" style="font-size:18px">${esc(nome(eroe(k)))} lavorava per il Primario dal primo passo. Se vi batte, ha vinto lui.</p>`, 'Traditore'); }
  // voto alla cieca prima di sapere: chi indovina il sabotatore colpisce piu' forte davanti al Primario
  async function vota() {
    const s = vero(); if (!s) return; const voti = new Map(), t0 = Date.now(); suono.fx('boss');
    const orologio = setInterval(() => { const t = Date.now() - t0; if ((t >= 30000 && voti.size >= s.chi.length) || t >= 90000) A.rispondi('fine'); }, 1000);
    for (;;) {
      const q = await chiedi(`<div class="spazio"></div><h2 class="centro">Chi di voi lavora per lui?</h2><p class="centro">Parlatene. Il voto si chiude dopo almeno 30 secondi, quando hanno votato tutti.</p><p class="centro">Hanno votato: ${voti.size} su ${s.chi.length}</p>${s.chi.map(k => `<div data-per="${k}" hidden><div class="opz">${s.chi.filter(j => j !== k).map(j => `<button class="tasto ${voti.get(k) === j ? 'forte' : ''}" data-a="ris:chi:${k}:${j}">${esc(nome(eroe(j)))}</button>`).join('')}</div></div>`).join('')}<div class="spazio"></div>`);
      if (q === 'fine' || !O()) break; const [, k, j] = String(q).split(':'); if (s.chi.includes(+k) && s.chi.includes(+j)) voti.set(+k, +j);
    }
    clearInterval(orologio); if (O()) O().indovino = s.chi.filter(k => k !== s.k && voti.get(k) === s.k);
  }
  // ognuno si sceglie sul suo telefono uno dei suoi tre poteri
  async function scelta(ks, titolo, testo, lui) {
    const preso = {}, lista = k => POTERI[k === lui ? 'sabotatore' : eroe(k).chi] || POTERI.garzone;
    while (ks.some(k => !preso[k])) {
      const q = await chiedi(`<div class="spazio"></div><h2 class="centro">${titolo}</h2><p class="centro">${testo}</p>${ks.map(k => `<div data-per="${k}" hidden>${preso[k] ? '<p class="centro">Preso. Aspetta.</p>' : `<div class="opz">${lista(k).map(([id, n]) => `<button class="tasto" data-a="ris:chi:${k}:${id}">${n}<small>${EFFETTI[id]}</small></button>`).join('')}</div>`}</div>`).join('')}<div class="spazio"></div>`);
      if (!O()) break; const [, k, id] = String(q).split(':'); if (ks.includes(+k)) preso[+k] = id;
    }
    return preso;
  }
  async function poteri() { const b = O().indovino || []; if (b.length) O().potere = await scelta(b, 'Occhio buono', `${b.map(k => esc(nome(eroe(k)))).join(' e ')}: avevi visto giusto. Scegli un potere contro il Primario.`); }
  async function duello(g, chi) { suono.fx('boss'); g.pot = await scelta([...chi, g.matto], 'Scegliete le armi', `${esc(nome(eroe(g.matto)))} sta dall'altra parte. Un potere a testa.`, g.matto); }
  // ---------- la tentazione: col sabotatore a pazzia 4 il Primario gli parla, una volta sola ----------
  const tentabile = () => { const s = vero(); return !!s && !s.tentato && !!s.qui && eroe(s.k).osp.paz >= 4 && !eroe(s.k).osp.fuori; };
  function offerte(c) { const a = Object.values(ARMI).filter(a => a.r === 3), sue = a.filter(x => x.di === c).slice(0, 2), l = [...sue]; while (l.length < 3) { const x = a[Math.random() * a.length | 0]; if (!l.includes(x)) l.push(x); } return l.map(x => x.n); }
  async function tenta() { // ogni telefono ha una carta da chiudere, cosi' non si capisce a chi parla
    const s = vero(); if (!s) return null; s.tentato = 1; const armi = offerte(eroe(s.k).chi), letto = new Set(); let presa = null;
    const dice = (O().indovino || []).length ? '«Ti hanno capito, sai? Per loro sei già finito. Per me no.»' : '«Non sospettano niente. Si fidano ancora. Peccato sprecarlo.»';
    suono.fx('squillo'); vibra([200, 120, 200]);
    while (s.chi.some(k => !letto.has(k))) {
      const q = await chiedi(`<div class="spazio"></div><h2 class="centro">Il Primario sussurra a qualcuno</h2><p class="centro">Guardate solo il vostro telefono.</p>${s.chi.map(k => `<div data-per="${k}" hidden>${letto.has(k) ? '<p class="centro">Fatto. Aspetta.</p>' : k === s.k ? `<p class="centro">${dice}</p><p class="nota centro">Se accetti colpisci la metà, e fra 5 turni diventi tu il Primario. Se rifiuti torni con loro.</p><div class="opz">${armi.map((n, i) => `<button class="tasto" data-a="ris:chi:${k}:${i}">${esc(n)}</button>`).join('')}<button class="tasto piano" data-a="ris:chi:${k}:no">Rifiuta</button></div>` : `<p class="centro">A te non dice niente.</p><button class="tasto forte" data-a="ris:chi:${k}:ok">Avanti</button>`}</div>`).join('')}<div class="spazio"></div>`);
      if (!O()) return null; const [, k, v] = String(q).split(':'); if (!s.chi.includes(+k)) continue; letto.add(+k); if (+k === s.k && armi[+v]) presa = armi[+v];
    }
    s.detto = 1;
    if (!presa) { s.perso = 1; await avviso(`<div class="follia" style="--cc:${col(eroe(s.k))}">${fac(eroe(s.k), 'enorme')}</div><h2 class="centro">${esc(nome(eroe(s.k)))} gli ha detto di no</h2><p class="centro" style="font-size:18px">Era il sabotatore. Adesso è dei vostri.</p>`, 'Meglio così'); return null; }
    s.tradito = { arma: presa, turni: 0 };
    await avviso(`<div class="follia" style="--cc:${col(eroe(s.k))}">${fac(eroe(s.k), 'enorme')}</div><h2 class="centro">Tradimento</h2><p class="centro" style="font-size:18px">${esc(nome(eroe(s.k)))} ha detto di sì. Colpisce la metà, e fra <b>5 turni</b> diventa il Primario. Fate presto.</p>`, 'Traditore');
    return s.tradito;
  }
  const asceso = () => !!O()?.sab?.asceso;
  async function buono() { const s = vero(); if (!s) return; s.detto = 1; s.perso = 1; await poteri(); await avviso(`<div class="follia" style="--cc:${col(eroe(s.k))}">${fac(eroe(s.k), 'enorme')}</div><h2 class="centro">${esc(nome(eroe(s.k)))} era il sabotatore</h2><p class="centro" style="font-size:18px">Non ha fatto in tempo. Davanti al Primario torna dalla vostra parte.</p>`, 'Meglio tardi'); }
  function sconfitto(k) { const s = O().sab; if (s && s.k === k) s.perso = 1; }
  const vince = come => { const s = O().sab; return !!s && !s.perso && come === 'suoi' && (!!s.battuti || (!!eroe(s.k).osp.fuori && !vivi().length)); }; // ha battuto gli altri, o non e' rimasto nessuno
  const lui = k => O().sab?.k === k && !O().sab.perso, batte = k => { if (lui(k)) O().sab.battuti = 1; };
  async function mossa(L) { // il trasformato sceglie dal suo telefono, quando tocca ai nemici
    const e = L.foes.find(f => f.sab && f.hp > 0), l = L.vivi(); if (!e || !l.length || e.dorme > 0 || e.st.congelato || e.st.stordito) return; const k = O().sab.k;
    if (e.asceso) return primario(L, e, l, k);
    const q = !tav() ? 'giro' : await chiedi(`<div data-di="${k}"><div data-per="${k}" hidden><h2 class="centro">Tocca a te</h2><div class="opz">${l.map(b => `<button class="tasto" data-a="ris:legg:${b.k}">${esc(e.sab)}: ${esc(nome(eroe(b.k)))}<small>${b.dannoDi(e, 11)} danni. Ha ${b.P.hp} vita</small></button>`).join('')}<button class="tasto" data-a="ris:giro">A tutti quanti<small>${l[0].dannoDi(e, 6)} danni a testa</small></button><button class="tasto piano" data-a="ris:ride">Ride da solo<small>Si para</small></button></div></div><div data-tranne="${k}"><p class="centro">${esc(nome(eroe(k)))} sta scegliendo la mossa.</p></div></div>`);
    const [m, j] = String(q).split(':'); e.int = m === 'legg' || m === 'ride' ? m : 'giro'; if (m === 'legg') e.ber = +j;
  }
  async function primario(L, e, l, k) { // il Primario asceso: le mosse del Primario, piu' la leggendaria che ha preso
    const col1 = (m, b) => `<button class="tasto" data-a="ris:${m}:${b.k}">${m === 'legg' ? esc(e.sab) : 'Prescrive'}: ${esc(nome(eroe(b.k)))}<small>${b.dannoDi(e, m === 'legg' ? 14 : 15)} danni. Ha ${b.P.hp} vita</small></button>`;
    const q = !tav() ? 'ricovero' : await chiedi(`<div data-di="${k}"><div data-per="${k}" hidden><h2 class="centro">Sei il Primario</h2><div class="opz">${l.map(b => col1('legg', b)).join('')}${l.map(b => col1('ricetta', b)).join('')}<button class="tasto" data-a="ris:ricovero">Ricovero coatto<small>Colpisce tutti</small></button><button class="tasto" data-a="ris:diagnosi">Diagnosi<small>Tutti: poco danno e Crepa</small></button><button class="tasto piano" data-a="ris:firma">Firma<small>Si para e si rinforza</small></button></div></div><div data-tranne="${k}"><p class="centro">Il Primario asceso sta scegliendo.</p></div></div>`);
    const [m, j] = String(q).split(':'); e.int = ['legg', 'ricetta', 'ricovero', 'diagnosi', 'firma'].includes(m) ? m : 'ricovero'; if (j != null) e.ber = +j;
  }
  return { tentabile, tenta, poteri, asceso, duello, vota, mossa, scegli, carte, turno, tieni, svela, buono, sconfitto, vince, lui, batte };
}
