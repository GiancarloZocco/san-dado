// Il boss della difficoltà Feccia: ricorda le mosse di tutti i nemici del gioco, e a ogni turno usa quella peggiore per te.
// In più prova a indovinare le tue, una dopo l'altra. Per batterlo bisogna fare quello che non si fa mai.
import { NEMICI } from './nemici.js';
import { REGOLE } from './regole.js';
import { mescola } from './caso.js';
import { RICORDI_C } from './campanile.js';
import { RICORDI_P } from './paradiso.js';
import { RICORDI_R } from './riapertura.js';

// Le mosse che si ricorda, divise per dove le ha viste: nemico.mossa
const RICORDI = [
  'ratto.arraffa nottola.graffia nottola.stride botte.rotola botte.morde lumacone.bava candelotto.cola ragna.tela ragna.morso ragna.depone madre.corrode madre.onda madre.ribolle spumante.frizza cacio.zuccata ufficiale.sigilli ufficiale.timbra sommelier.sputa sommelier.rotea torchio.mosto torchio.vinacce',
  'fungo.spora stalattite.cade spettro.ripete spettro.lamento cappellaccio.nube capomastro.piccone cecita.spegne cecita.artigli cecita.fiuta grisu.nebbia proteo.inghiotte proteo.melma cristallo.schegge cristallo.abbaglia colonia.nugolo colonia.succhia colonia.buio piatto.posate smalto.cola salamandra.lingua fuochista.brace servizio.te servizio.gomiti pumone.polline galletto.canta orso.abbraccio grancassa.tum cavallo.scalcia pugnometro.doppio riffa.pentole riffa.bambola maestro.ottoni maestro.piatti giostra.cavalli giostra.specchi fuochi.petardi fuochi.bengala critico.visto critico.stelle cosa.giallo cosa.rosso',
  'armatura.affondo monaco.litania ossario.ossa ombra.trafigge ombra.avvolge occhi.fissa occhi.lacrime occhi.sbatte boia.mannaia boia.ceppo boia.affila cera.giro re.scettro re.decreto re.marea re.versa bara.inghiotte verme.morde becchino.terra becchino.doppia giudice.arringa giudice.sentenza giudice.martello pozzo.secchio pozzo.monete impresario.pomodori impresario.clausola bug.crash bug.perdita',
].map(s => s.split(' '));
RICORDI[2].push(...RICORDI_P.split(' ')); // il Paradiso
RICORDI[2].push(...RICORDI_R.split(' ')); // la Riapertura
RICORDI[2].push(...RICORDI_C.split(' ')); // il Campanile
const TUE = ['tua.colpo', 'tua.tecnica', 'tua.mano', 'tua.incanto'], FERMO = new Set(['dif', 'pot', 'cur', 'sot', 'evo', 'car']);
const nomeTua = (b, a) => { const n = b.def(a)?.n; return typeof n === 'string' ? n : { colpo: 'il tuo Colpo', tecnica: 'la tua Tecnica', mano: 'la tua Mancina', incanto: 'il tuo Incanto' }[a]; };
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), mosse = {
  'x_ricorda': { n: 'Fa mente locale', t: 'pot', g: 12, fx(b, e) { e.st.debole = 0; e.st.crepa = Math.floor((e.st.crepa || 0) / 2); b.potenzia(e, 'forza', 2); } },
  'tua.colpo': { n: b => `${nomeTua(b, 'colpo')}, come lo fai tu`, t: 'att', d: 9, x: 2 },
  'tua.tecnica': { n: b => `${nomeTua(b, 'tecnica')}, come la fai tu`, t: 'att', d: 24 },
  'tua.mano': { n: b => `${nomeTua(b, 'mano')}, come la fai tu`, t: 'dif', d: 8, g: 26 },
  'tua.incanto': { n: b => b.P.incanto ? `${nomeTua(b, 'incanto')}, come lo fai tu` : 'Un Incanto che non hai mai trovato', t: 'mal', d: 10, fx(b) { b.prendi('brucia', 5); b.prendi('debole', 1); } },
};
RICORDI.forEach((l, z) => { for (const r of l) { // ogni mossa è portata alla forza di un boss, ma resta la sua
  const [id, k] = r.split('.'), m = NEMICI[id].mosse[k], x = typeof m.x === 'number' ? m.x : 1, tot = typeof m.d === 'number' ? m.d * x : 0, f = tot ? cl((m.t === 'att' ? 17.5 : 10) / tot, 0.85, 3.2) : 1;
  mosse[r] = { ...m, di: id, z, ...(tot ? { d: m.d * f } : {}), n: (b, e) => `${typeof m.n === 'function' ? m.n(b, e) : m.n}, come ${NEMICI[id].n}` };
} });
const zona = e => { const q = e.hp / e.max; return q > 0.66 ? 0 : q > 0.33 ? 1 : 2; };
const BATTUTE = { si: ['«Lo sapevo.»', '«Sempre uguale.»', '«Fai sempre così.»', '«Prevedibile.»', '«E adesso fai l\'altra. Vero?»'], no: ['«…questa no.»', '«Non è da te.»', '«Aspetta. Come?»', '«Negli appunti non c\'è.»'] };
NEMICI.fondo = {
  id: 'fondo', n: 'Il Fondo', z: 2, boss: 1, centro: 1, hp: [540, 540], d: 'È quello che resta di tutti quelli che hai battuto. Se li ricorda uno per uno. E si ricorda anche di te.',
  regola: 'Ricorda le mosse di tutti i nemici del gioco, e a ogni turno usa quella peggiore per te. E prova a indovinare le tue: in alto leggi cosa si aspetta. Se indovina prende Guardia. Se lo sorprendi tre volte di fila va in confusione: resta Debole, prende Crepa, e fino a fine turno i colpi gli fanno il 35% in più.',
  mosse, libere: (b, e) => (e.m.mano || '').split(' ').filter(Boolean), legge: 1,
  riceve: (b, e, d) => e.m.confuso === b.turno ? d * 1.35 : d, segno: (b, e) => e.m.confuso === b.turno ? 'confuso' : e.fig ? NEMICI[e.fig].n : '',
  scelta(b, e) { const f = mosse[e.int]?.di || null; if ((e.fig || null) === f) return; e.fig = f; b.evento({ t: 'figura', i: b.foes.indexOf(e), fig: f, fx: 'muta' }); }, // prende la forma di chi sta ricordando
  sorpresa(b, e, i, si) { // hai fatto quello che si aspettava, oppure no
    if (si) { b.g.sbagli = 0; if (b.caso() < 0.3) b.dici(BATTUTE.si[Math.floor(b.caso() * BATTUTE.si.length)]); return; } b.g.sbagli = (b.g.sbagli || 0) + 1; if (b.g.sbagli < 3) { if (b.caso() < 0.25) b.dici(BATTUTE.no[Math.floor(b.caso() * BATTUTE.no.length)]); return; }
    b.g.sbagli = 0; e.m.confuso = b.turno; b.evento({ t: 'fase', s: 'Va in confusione', d: 'Questo, negli appunti, non c\'era.', fx: 'botto' }); b.stato(i, 'debole', 2); b.stato(i, 'crepa', Math.max(3, Math.round(b.scala * 0.6)));
  },
  scegli(b, e) {
    const f = zona(e); if (f !== (e.m.fase || 0)) { e.m.fase = f; e.m.mano = ''; b.evento({ t: 'fase', s: f === 1 ? 'Si ricorda di quelli più giù' : 'Si ricorda di te', d: f === 1 ? 'E di quanto ci hai messo a batterli.' : 'Di ogni volta che sei sceso, e di come.', fx: 'boss' }); return 'x_ricorda'; }
    const R = b.P.R, l = mescola(R, [...RICORDI[f], ...(f ? mescola(R, RICORDI[f - 1]).slice(0, 8) : [])]).filter(k => k !== e.m.ult && (mosse[k].t !== 'evo' || b.nVivi() < 3)), va = t => l.filter(k => t(mosse[k].t));
    const mano = [...va(t => t === 'att').slice(0, 3), ...va(t => t === 'mal').slice(0, 2), ...va(t => FERMO.has(t)).slice(0, 1), ...(f === 2 ? mescola(R, TUE).slice(0, 2) : [])]; e.m.mano = mano.join(' '); return mano[Math.floor(b.caso() * mano.length)];
  },
};
export { RICORDI };
