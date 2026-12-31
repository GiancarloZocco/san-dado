// Mentre gioca un altro, sul tuo telefono c'è il tuo diario: chi sei, che cosa hai sentito, gli indizi e i tuoi appunti.
// Chi tiene il tavolo scrive i dati in un segno nascosto (arriva a tutti insieme alla pagina); ogni telefono disegna il suo.
import { esc } from './testi.js';

const STATI = ['Boh', 'Mi fido', 'Sospetto'];
const CSS = `#diario{position:fixed;left:0;right:0;top:38px;bottom:0;z-index:40;background:#120c18;color:#efe6d8;display:flex;flex-direction:column;font-size:16px}
#diario[hidden]{display:none}#diario header{padding:10px 14px 6px;text-align:center}#diario nav{display:flex;gap:4px;padding:0 8px}
#diario nav button{flex:1;padding:9px 2px;background:#22182d;color:#cfc3d8;border:1px solid #3b2b4c;font:inherit;font-size:14px}#diario nav button.si{background:#4a3163;color:#fff}
#diario section{flex:1;overflow:auto;padding:10px 14px 30px}#diario p{margin:0 0 10px}#diario .voce1{border-left:3px solid #6b4b8a;padding:2px 0 2px 10px}
#diario .chi1{display:flex;justify-content:space-between;align-items:center;margin:0 0 8px}#diario .chi1 button{min-width:110px;padding:8px;background:#22182d;color:#efe6d8;border:1px solid #3b2b4c;font:inherit}
#diario textarea{width:100%;min-height:150px;box-sizing:border-box;background:#1b1324;color:#efe6d8;border:1px solid #3b2b4c;padding:8px;font:inherit}`;

export function segna(sopra, dati) { // lato tavolo
  let n = sopra.querySelector('#attesa');
  if (!dati) return void n?.remove();
  if (!n) { sopra.insertAdjacentHTML('beforeend', '<i id="attesa" hidden></i>'); n = sopra.querySelector('#attesa'); }
  const s = JSON.stringify(dati); if (n.getAttribute('data-d') !== s) n.setAttribute('data-d', s);
}

export function diario(mio, manda) { // su ogni telefono
  let box, visto = '', chiave = '', tab = 'io', manca = 0, appunti = null, g = { n: 0 }, ultimo = null;
  // i fili: scegli per cosa giochi, poi accoppia i colori prima che l'altro finisca il turno
  const FILI = [['rosso', '#e4574c'], ['giallo', '#e8c24a'], ['verde', '#5cb56b'], ['blu', '#5b8fe0']];
  function fili() {
    const { d, k } = ultimo, c = d.eroi[k].comp, s = box.querySelector('[data-s="compito"]'), tasto = (a, t, col, si) => `<button data-g="${a}" style="display:block;width:100%;margin:0 0 8px;padding:13px;background:${col || '#22182d'};color:${col ? '#14101a' : '#efe6d8'};border:2px solid ${si ? '#fff' : '#3b2b4c'};font:inherit">${t}</button>`;
    const strade = d.vie ? `<p><b>Le strade</b></p>${d.eroi.map((x, j) => `<p style="margin:2px 0">${j === k ? 'Tu' : esc(x.gioca)}: ${d.vie[j]}</p>`).join('')}` : '';
    const conto = strade + `<p><small>Stetoscopio: +${c.o} alla prossima origliata. Sgambetti: ${c.c} su 3. Grimaldelli: ${c.g}. Catenacci: ${c.t}.</small></p>`
      + (c.aperta ? '<p><i>Il Primario sussurra: «Ho chiuso le porte agli altri. La tua no».</i></p>' : c.porta ? `<p><b>Una porta sulla tua strada è chiusa</b> (ancora ${c.porta} ${c.porta > 1 ? 'turni' : 'turno'}).${c.buono ? ' <i>Il Primario sussurra: «Visto? Con te sono stato buono».</i>' : ''}</p>` + (c.g ? tasto('u:chiave', 'Usa il grimaldello') : '') : '')
      + (c.t ? d.eroi.map((x, j) => j === k ? '' : tasto('u:cate:' + j, `Catenaccio a ${esc(x.gioca)}`)).join('') : '');
    if (c.libero && g.finito && c.resta !== g.resta) g = { n: d.n };
    if (c.resta <= 0) s.innerHTML = `<p><b>Minigiochi finiti.</b></p>${conto}`;
    else if ((c.fatto && !c.libero) || g.finito) s.innerHTML = `<p><b>Fatto.</b> Il prossimo al prossimo turno.</p>${conto}`;
    else if (!g.premio) s.innerHTML = `<p><b>Collega i fili</b> ${c.libero ? 'mentre gli altri finiscono' : 'prima che finisca il turno'}. Te ne restano ${c.resta}. Per che cosa giochi?</p>${tasto('p:orecchio', 'Stetoscopio: +3 quando origli')}${tasto('p:chiave', 'Grimaldello: riapre una porta chiusa')}${tasto('p:cate', 'Catenaccio: chiudi una porta a un altro')}${d.eroi.map((x, j) => j === k ? '' : tasto('p:salta:' + j, `Sgambetto a ${esc(x.gioca)}: salta un turno (ne servono 3)`)).join('')}${conto}`;
    else s.innerHTML = `<p>Tocca un filo a sinistra, poi lo stesso colore a destra.</p><div style="display:flex;gap:40px"><div style="flex:1">${FILI.map(([n, col], i) => tasto('s:' + i, g.presi[i] ? '✓' : n, col, g.scelto === i)).join('')}</div><div style="flex:1">${g.destra.map(i => tasto('d:' + i, g.presi[i] ? '✓' : FILI[i][0], FILI[i][1])).join('')}</div></div>`;
  }
  function filo(v) {
    const [che, ...r] = v.split(':');
    if (che === 'u') return manda(`${ultimo.k}|${g.n}|usa:${r.join(':')}`);
    if (che === 'p') Object.assign(g, { premio: r.join(':'), presi: {}, scelto: null, destra: [0, 1, 2, 3].sort(() => Math.random() - 0.5) });
    else if (che === 's') g.scelto = +r[0];
    else if (g.scelto != null) { if (+r[0] === g.scelto) g.presi[g.scelto] = 1; else g.presi = {}; g.scelto = null; if (Object.keys(g.presi).length === 4) { g.finito = 1; g.resta = ultimo.d.eroi[ultimo.k].comp.resta; manda(`${ultimo.k}|${g.n}|${g.premio}`); } }
    fili();
  }
  const salva = () => { try { localStorage.setItem(chiave, JSON.stringify(appunti)); } catch {} };
  function crea() {
    document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
    document.body.insertAdjacentHTML('beforeend', `<div id="diario" hidden><header></header><nav>${[['compito', 'Compito'], ['io', 'Io'], ['sentito', 'Sentito'], ['primario', 'Primario'], ['note', 'Appunti']].map(([i, n]) => `<button data-t="${i}">${n}</button>`).join('')}</nav><section data-s="compito"></section><section data-s="io"></section><section data-s="sentito"></section><section data-s="primario"></section><section data-s="note"></section></div>`);
    box = document.getElementById('diario');
    box.addEventListener('click', e => {
      const t = e.target.closest('[data-t]'), c = e.target.closest('[data-c]'), f = e.target.closest('[data-g]');
      if (f) filo(f.dataset.g);
      if (t) { tab = t.dataset.t; mostra(); } else if (c) { const i = c.dataset.c; appunti.chi[i] = ((appunti.chi[i] || 0) + 1) % 3; c.textContent = STATI[appunti.chi[i]]; salva(); }
      e.stopPropagation();
    });
    box.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') { appunti.testo = e.target.value; salva(); } });
  }
  const mostra = () => { for (const b of box.querySelectorAll('[data-t]')) b.classList.toggle('si', b.dataset.t === tab); for (const s of box.querySelectorAll('[data-s]')) s.hidden = s.dataset.s !== tab; };
  const parte = n => box.querySelector(`[data-s="${n}"]`), voci = (l, vuoto) => l.length ? l.map(v => `<p class="voce1">${esc(v)}</p>`).join('') : `<p>${vuoto}</p>`;
  function disegna(d) {
    const miei = d.eroi.map((_, k) => k).filter(k => mio(k)), k = miei[0]; if (k == null) return false;
    const e = d.eroi[k]; box.querySelector('header').innerHTML = `<b>Tocca a ${esc(d.eroi[d.k].gioca)}</b>${d.dove ? `<br><small>${esc(d.dove)}</small>` : ''}`;
    parte('io').innerHTML = `<p><b>${esc(e.nome)}</b><br>Vita ${e.vita} · Pazzia ${e.paz}${e.trucchi != null ? ` · Trucchi per la cornetta ${e.trucchi}` : ''}</p>${e.mis ? `<p><b>La tua missione</b><br>${esc(e.mis)}</p>` : ''}${e.ruolo ? `<p><b>Il tuo ruolo</b><br>${esc(e.ruolo)}</p>` : ''}<p><b>Armi</b><br>${esc(e.armi.join(', ') || 'Nessuna')}</p><p><b>Cimeli</b><br>${esc(e.cimeli.join(', ') || 'Ancora nessuno')}</p>`;
    parte('sentito').innerHTML = voci([...e.sentito].reverse(), 'Al telefono non hai ancora sentito niente.');
    parte('primario').innerHTML = `<p><b>Chi è il Primario? ${d.indizi.length} su 3</b></p>${voci(d.indizi, 'Gli indizi sono sparsi nei reparti.')}`;
    const c = `ospdiario:${d.id}:${k}`;
    if (c !== chiave) { chiave = c; try { appunti = JSON.parse(localStorage.getItem(c)); } catch { appunti = null; } appunti ||= { chi: {}, testo: '' }; parte('note').innerHTML = `${d.eroi.map((x, i) => i === k ? '' : `<div class="chi1"><span>${esc(x.gioca)} (${esc(x.nome)})</span><button data-c="${i}">${STATI[appunti.chi[i] || 0]}</button></div>`).join('')}<textarea placeholder="Scrivi quello che ti insospettisce. Lo vedi solo tu.">${esc(appunti.testo)}</textarea>`; }
    ultimo = { d, k }; if (g.n !== d.n) { g = { n: d.n }; tab = 'compito'; } fili();
    mostra(); return true;
  }
  // i fogli che riguardano tutti (voti, carte, annunci) passano davanti al diario
  const chiama = () => { const f = document.getElementById('foglio'); return !!f && !f.hidden && (!!f.querySelector('.follia, .tutti') || [...f.querySelectorAll('[data-per]')].some(n => !n.hidden) || [...f.querySelectorAll('[data-di]')].some(n => mio(+n.dataset.di))); }; // data-di: quel cartello aspetta il tocco di quel personaggio, anche se il turno e' di un altro
  setInterval(() => {
    const n = document.getElementById('attesa'), s = n?.getAttribute('data-d');
    if (!s) { if (box && ++manca > 3) box.hidden = true; return; }
    manca = 0; if (!box) crea();
    let d; try { d = JSON.parse(s); } catch { return; }
    if (mio(d.k) || chiama()) { box.hidden = true; return; }
    if (s !== visto) { if (!disegna(d)) { box.hidden = true; return; } visto = s; }
    box.hidden = false;
  }, 350);
}
