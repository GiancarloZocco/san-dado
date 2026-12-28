// Il combattimento a turni. Nessuna grafica qui dentro: ogni cosa che succede
// finisce nella lista degli eventi (this.ev) e la pagina la racconta.
import { caso, intero, uno } from './caso.js';
import { ARMI, MANI, INCANTI, tecnicaDi } from './armi.js';
import { SUE } from './armi_sue.js';
import { DONI } from './spiriti.js';
import { CIMELI } from './cimeli.js';
import { NEMICI } from './nemici.js';
import { PERSONAGGI } from './personaggi.js';
import { IMPRESE } from './imprese.js';
import { RUOLI, SCAFFALI, grado } from './ruoli.js';
import { FORME, CREDITO, conteggio } from './forme.js';
import { PEZZI } from './pezzi.js';
import { REGOLE } from './regole.js';
import { pensa, ripensa, giudica, prossima, prepara, trama, grado as rango } from './cervello.js';
import { spinta, guarda, rompi, insegna, lancia, filtra, scansa, rimbalza, dirotta, coda } from './tecniche.js';
import { tettoDi, costoPassi, costoRiccio } from './contro.js';
import { soffia, tira, raffica, spazza } from './campanile.js';
import { apreRata, rossa, costoRata, PIU } from './inferno.js';
import { pende, pesa } from './paradiso.js';
import { usata, vale as valeV, aggiornaMosse, aggiornaLoro } from './riapertura.js';
import { VOLANO } from './meteo.js';
import { quantaLuce, inOmbra, abituato, CANDELE } from './lampionaio.js';
import { TIENE, usaCombo, elemento } from './maestria.js';
import { riprova, rimedia } from './custode.js';
import { vale, valeC, cresce, pieno, soffio } from './insieme.js';
import { calcola } from './car.js';
import { avvia, cade, continua, riparo, intento, ritirata, giro } from './scopi.js';

const MULT_RARO = [0, 1, 2];
export function valore(dono, P, n) { // con P: quanto vale addosso a lui, con le cose di quella famiglia che ha (o con n)
  const d = DONI[dono.id], v = d.v ? d.v[MULT_RARO[dono.r || 0]] + (d.l || 1) * (dono.l || 0) : 0;
  return P ? vale(d, v, n ?? Math.max(1, conteggio(P)[d.sp] || 0)) : v;
}

// Elenco degli effetti attivi, raggruppati per aggancio. Si rifà quando cambia l'equipaggiamento.
export function aggancia(P) {
  const h = {};
  const metti = (def, v, id) => {
    if (def && def.h) for (const k in def.h) (h[k] || (h[k] = [])).push({ fn: def.h[k], v, id });
  };
  if (P.chi) { metti(PERSONAGGI[P.chi], 0, P.chi); metti(TIENE(P.chi), 0, 'combo'); } // la combo tiene il conto da sola
  metti(ARMI[P.arma.id], 0, P.arma.id);
  if (P.mano) metti(MANI[P.mano.id], 0, P.mano.id);
  if (P.incanto) metti(INCANTI[P.incanto.id], 0, P.incanto.id);
  if (P.fatti) for (const o of [P.arma, P.mano, P.incanto]) if (o) metti(IMPRESE[o.id], 0, o.id); // le missioni di quello che hai in mano
  if (P.fatti) for (const id in SUE) if (IMPRESE[id]?.passi && SUE[id].di === P.chi) IMPRESE[id].passi.forEach((q, k) => metti(q, k, id)); // quella della sua leggendaria va avanti sempre
  const quanti = conteggio(P); for (const d of P.doni) metti(DONI[d.id], valore(d, P, quanti[DONI[d.id].sp] || 1), d.id); // da soli valgono poco, insieme tanto
  for (const c of P.cimeli) metti(CIMELI[c], CIMELI[c].v ? valeC(CIMELI[c], P) : 0, c);
  for (const f of P.forme || []) { metti(FORME[f], 0, 'forma_' + f); if (cresce(f) && pieno(P, f)) metti(cresce(f), 0, 'poi_' + f); }
  for (const id in P.suoi || {}) metti(SCAFFALI[P.chi]?.[id], P.suoi[id], 'scaffale_' + id); // quello che ha comprato per sé in dispensa
  if (P.ruolo) metti(RUOLI[P.ruolo], grado(P), 'ruolo'); for (const g of calcola(P)) metti(g, 0, 'gradino'); // quello che la caratteristica aggiunge alla Tecnica
  for (const id of [...(P.innesti || []), ...(P.presta || [])]) { const D = PEZZI[id]; if (D?.h) for (const k in D.h) (h[k] ||= []).push({ id: 'pz_' + id, v: 0, fn: (b, v, n, ...a) => { if (b.g?.spenti?.includes(id)) return n; const q = b.ev?.length, r = D.h[k](b, v, n, ...a); if (b.f && (b.ev && b.ev.length > q || b.f.att && r !== undefined && r !== n) && !b.f['in_' + id]) { b.f['in_' + id] = 1; b.f.scatti = (b.f.scatti || 0) + 1; } return r; } }); } // un innesto che fa qualcosa, in questo turno ha lavorato
  Object.defineProperty(P, '_h', { value: h, writable: true, enumerable: false, configurable: true });
  return h;
}
export const mossaDi = e => NEMICI[e.imp || e.id].mosse[e.int]; // imp: in due, la mossa può essere quella del boss compagno
export const piatta = P => Object.assign({}, P.uno, P); // una copia con tutto dentro, anche per il secondo della coppia, che le cose comuni le prende dal primo
export const nomeMossa = (m, b, e) => typeof m.n === 'function' ? m.n(b, e) : m.n;
export const haDono = (P, id) => P.doni.some(d => d.id === id);

const DIRETTI = { colpo: 1, tecnica: 1, mano: 1 };
export const CALDO = 6; // a quanti gradi si apre il forno
export const SOGLIA_GELO = 5;
export function peggiore(m, foes) { let k = -1; foes.forEach((e, i) => { const q = e.hp / e.max; if (e.hp > 0 && q <= m) { m = q; k = i; } }); return k; } // chi sta messo peggio: -1 sei tu

export class Scontro {
  constructor(P, dati) {
    Object.defineProperty(this, 'P', { value: P, writable: true, enumerable: false });
    Object.defineProperty(this, 'ev', { value: [], writable: true, enumerable: false });
    Object.defineProperty(this, 'mente', { value: 0, writable: true, enumerable: false }); // 1: i nemici ragionano (difficoltà Feccia). Le copie non ragionano mai
    if (!P._h) aggancia(P);
    if (dati) { Object.assign(this, dati); return; }
    this.turno = 0; this.fiato = 0; this.guardia = 0; this.st = {}; this.foes = []; this.tg = 0;
    this.f = {}; this.g = {}; this.inc = 0; this.fine = null; this.tipo = 'normale'; this.scala = 1; this.morso = 1;
  }

  // ---------- preparazione ----------
  static nuovo(P, ids, opz = {}) {
    const b = new Scontro(P);
    b.tipo = opz.tipo || 'normale';
    b.scala = opz.scala || 1;       // vita dei nemici
    b.morso = opz.morso || 1;       // danni dei nemici
    if (opz.furia) b.furia = opz.furia; // dopo quanti turni i nemici si infuriano
    if (opz.calore != null) b.calore = opz.calore; // nella Fornace fa caldo
    if (opz.banda) b.banda = { k: null, fr: [], p: 0, f: 0 }; // alla Festa la banda non smette mai
    if (opz.stal) b.stal = { i: -1 };           // nelle Grotte c'è sempre qualcosa che sta per cadere
    if (opz.campana) b.campana = { n: 0 };      // nelle Fosse suona una campana
    if (opz.vento) b.vento = { n: 0 };          // sul Campanile tira vento
    if (opz.rata) b.rata = { a: '', f: 1 };     // all'Inferno si paga a rate
    if (opz.bilancia) b.bilancia = { p: 0 };    // in Paradiso si pesa tutto
    if (opz.nuovo) b.ver = { colpo: 1, tecnica: 1, mano: 1 }; // alla Riapertura si aggiorna tutto
    b.g = { azioni: 0, colpi: 0, topi: 0, eco: [], canna: 0, carica: 0, occhio: 0, corrente: 0, colpiti: 0, mano: 0 };
    if (opz.scopo) avvia(b, opz.scopo, ids); else for (const id of ids) b.aggiungi(id, true);
    P.presta = null; aggancia(P); ARMI[P.arma.id].ini?.(b);
    b.chiama('inizioScontro');
    if (opz.sorpresa === 'mia') { b.g.fiatoExtra = 1; b.g.primo = 1; }
    b.foes.forEach(e => b.pianifica(e));
    if (opz.sorpresa === 'loro') { b.dici('Ti hanno preso alle spalle!'); b.nuovoTurno(true); b.fiato = Math.max(1, b.fiato - 1); }
    else b.nuovoTurno(true);
    if (opz.mente) { b.mente = 1; insegna(b, rango); lancia(b); prepara(b); pensa(b); }
    return b;
  }
  aggiungi(id, muto, k = 1, o) { // k: quanta vita rispetto al solito. o: { nome, m } per chi ha un ruolo nello scontro
    const d = NEMICI[id];
    const hp = Math.round((d.hp[0] + caso(this.P.R) * (d.hp[1] - d.hp[0])) * this.scala * k);
    const e = { id, hp, max: hp, guardia: 0, st: {}, int: null, m: {}, soglia: d.boss ? 9 : SOGLIA_GELO, uid: (this.g.uid = (this.g.uid || 0) + 1) };
    if (d.nome) e.nome = d.nome(this.P); if (o) { if (o.nome) e.nome = o.nome; Object.assign(e.m, o.m); }
    // il posto libero più a sinistra di un caduto, altrimenti in coda
    let pos = -1;
    if (!muto) pos = this.foes.findIndex(x => x.hp <= 0);
    if (pos >= 0) this.foes[pos] = e; else this.foes.push(e);
    d.nasce?.(this, e);
    if (this.ver) e.m.nato = this.turno; if (!muto) { this.evento({ t: 'arriva', i: this.foes.indexOf(e), ...(this.scopo ? { foe: { ...e, st: { ...e.st } } } : {}) }); this.pianifica(e); }
    return e;
  }

  // ---------- piccoli aiuti ----------
  evento(o) { if (this.ev) this.ev.push(o); }
  dici(s) { this.evento({ t: 'dici', s }); }
  caso() { return caso(this.P.R); }
  vivi() { const r = []; for (let i = 0; i < this.foes.length; i++) if (this.foes[i].hp > 0) r.push(i); return r; }
  nVivi() { let n = 0; for (const e of this.foes) if (e.hp > 0) n++; return n; }
  aCaso(tranne) {
    let v = this.vivi();
    if (v.length > 1 && tranne != null) v = v.filter(i => i !== tranne);
    return v.length ? v[Math.floor(this.caso() * v.length)] : -1;
  }
  ok(i) { // il nemico scelto; se è caduto, il vivo più vicino a dov'era
    if (this.foes[i]?.hp > 0) return i;
    let m = -1; for (const j of this.vivi()) if (m < 0 || Math.abs(j - i) < Math.abs(m - i)) m = j; return m;
  }
  contra(id, e) { // c'è una contromossa di questo tipo, e chi l'ha usata è ancora in piedi? (e: solo se l'ha usata lui)
    if (!this.contro) return null; for (const c of this.contro) if (c.id === id && (e ? c.u === e.uid : this.foes.some(x => x.uid === c.u && x.hp > 0))) return c; return null;
  }
  scattaC(id, n, i) { this.evento({ t: 'contrato', id, n, i }); } // una contromossa ha fatto effetto
  verso(a, i = this.tg) { if (this.mente && this.mirata(a)) i = dirotta(this, this.ok(i)); const q = this.contro && this.contra('mezzo'); return this.ok(q && this.mirata(a) ? this.foes.findIndex(x => x.uid === q.u) : i); } // dove va davvero una mossa mirata
  mod(id) { return this.P.arma.mod.includes(id); }
  pc(v) { return Math.max(1, Math.round(v * (ARMI[this.P.arma.id].pc ?? 1))); } // bonus fissi, a misura di arma
  a(n) { return Math.round(n * (1 + 0.25 * (this.P.arma.lv || 0)) * (this.ka || 1) * (this.P._car?.k || 1)); }   // numeri dell'arma: livello, taratura, caratteristica
  m(n) { return Math.round(n * (1 + 0.35 * (this.P.mano?.lv || 0))); }   // numeri della mancina
  c(n) { return Math.round(n * (1 + 0.35 * (this.P.incanto?.lv || 0)) * (this.P._car?.i || 1)); } // numeri dell'incanto: livello, Intelligenza
  proc(v) { return Math.max(1, Math.round(v * (ARMI[this.P.arma.id].proc || 1))); }
  ha(id) { return this.P.cimeli.includes(id); }
  rifai() { return aggancia(this.P); } // quando nel mezzo di uno scontro cambia quello che hai addosso
  impresa(id, v = 1, passo) { this.P.fatti?.push(passo == null ? [id, v] : [id, v, passo]); } // un passo avanti in una missione: la pagina lo raccoglie dopo
  chiama(k, ...a) { const l = this.P._h[k]; if (l) for (const x of l) x.fn(this, x.v, ...a); }
  modifica(k, n, ...a) { const l = this.P._h[k]; if (l) for (const x of l) n = x.fn(this, x.v, n, ...a); return n; }

  // ---------- danni e stati ai nemici ----------
  colpisci(i, n, o = {}) {
    const e = this.foes[i];
    if (!e || e.hp <= 0 || this.fine) return 0;
    const dir = DIRETTI[o.f] === 1, d0 = NEMICI[e.id]; if (this.ver && o.f !== 'stato') e.m.tocco = this.turno;
    if (o.f !== 'stato' && e.st.schiva > 0 && !o.sicuro) {
      e.st.schiva--; e.m.scarta = 1; this.evento({ t: 'manca', i }); return 0;
    } if (o.f !== 'stato') e.m.scarta = 0; // chi ha schivato e non ha preso nient'altro non ci riesce due turni di fila: se no, con un colpo solo a turno, non si finiva mai
    let d = n, crit = false;
    if (dir) {
      d += this.st.forza || 0;
      d = this.modifica('danno', d, i, o); if (this.f.rossa) d *= PIU; if (this.f.ver) d *= this.f.ver;
      if (this.st.debole > 0) d *= 0.75;
      if (this.inEco && this.g.forzaEco) d *= this.g.forzaEco;
      if (!o.finto) { // senzaCrit: è l'anteprima di una mossa. Lì contano solo i danni doppi sicuri
        const p = this.modifica('critico', 0, i, o);
        if (this.senzaCrit ? p >= 1 : p > 0 && this.caso() < p) { crit = true; d *= this.modifica('critDanno', 2); }
      }
    } else if (this.f.ver && o.f !== 'stato') d *= this.f.ver;
    if (e.st.vuoto > 0) d *= 1 + REGOLE.maestria.vuoto[1] / 100;
    const grezzo = d; // prima delle regole di chi lo prende
    if (o.f !== 'stato' && e.st.crepa) d += e.st.crepa; if (o.f !== 'stato' && e.st.acceso > 0) d *= quantaLuce(this);
    if (e.st.congelato && dir) d = this.modifica('suCongelato', d, i);
    if (d0.riceve) d = d0.riceve(this, e, d, o); if (this.scopo && o.f !== 'stato') d *= riparo(this, e); let ferma; if (this.mente) { this.f.ferma = 0; d = filtra(this, e, d, o); ferma = this.f.ferma || undefined; }
    if (this.contro && d > 0) { if (this.f.att && this.f.att === this.f.ultima && this.contra('disco')) { d *= 0.5; if (!this.f.vuoto) { this.f.vuoto = 1; this.scattaC('disco', 0, i); } } else if (this.contra('duro', e) && d > tettoDi(this, e)) { d = tettoDi(this, e); if (!this.f.duro) { this.f.duro = 1; this.scattaC('duro', 0, i); } } }
    const curato = d < 0; d = Math.max(0, Math.floor(d)); // chi si cura con il colpo risponde con un numero negativo
    let g = 0;
    if (!o.perf && e.guardia > 0) { g = Math.min(e.st.vuoto > 0 ? Math.ceil(e.guardia * (1 - REGOLE.maestria.vuoto[1] / 100)) : e.guardia, d); e.guardia -= g; }
    const r = Math.min(d - g, e.hp);
    if (this.f.vola && d > 0 && (dir || o.f === 'incanto')) this.f.volato[i] = (this.f.volato[i] || 0) + grezzo; // la mossa presa dal vento
    e.hp -= d - g;
    const S = this.P.stat, fo = 'f_' + (o.k || o.f || 'altro'); S.danni += r; S[fo] = (S[fo] || 0) + r; if (d > S.record) S.record = d;
    this.evento({ t: 'ferita', i, n: d - g, g, crit, curato, f: o.f, k: o.k, hp: Math.max(0, e.hp), gd: e.guardia, ferma });
    if (crit) this.chiama('dopoCrit', i, d);
    if (dir) this.chiama('colpito', i, d - g, o); if (this.mente) { guarda(this, e, d - g, o); rompi(this, e, d); if (dir) rimbalza(this, e, d); }
    if (d0.subito && e.hp > 0) d0.subito(this, e, i, d - g, o);
    if (e.hp <= 0) this.muore(i, o); else if (dir && this.contro && this.contra('riccio', e) && (this.f.punte || 0) < REGOLE.contro.punte) { this.f.punte = (this.f.punte || 0) + 1; this.scattaC('riccio', this.vero(costoRiccio(this)), i); }
    if (d > g) this.chiama('ferisce', i, d - g, o); // chi ha la stessa sorte
    return r;
  }
  // lo stesso conto di colpisci, senza far succedere niente: serve per i numeri sulle carte
  stima(i, n, f, o = {}) {
    const e = this.foes[i]; if (!e) return n;
    let d = n;
    if (DIRETTI[f]) { d += this.st.forza || 0; d = this.modifica('danno', d, i, { f, ...o }); if (this.f.rossa) d *= PIU; if (this.f.ver) d *= this.f.ver; if (this.st.debole > 0) d *= 0.75; } else if (this.f.ver && f !== 'stato') d *= this.f.ver; // topi, fulmini e graffi lanciati da una mossa aggiornata
    if (e.st.vuoto > 0) d *= 1 + REGOLE.maestria.vuoto[1] / 100;
    if (e.st.crepa && !o.senzaCrepa) d += e.st.crepa; if (f !== 'stato' && e.st.acceso > 0) d *= quantaLuce(this);
    if (e.st.congelato && DIRETTI[f]) d = this.modifica('suCongelato', d, i);
    const r = NEMICI[e.id].riceve; if (r && !o.grezzo) d = r(this, e, d, { f, finto: true, ...o }); if (this.scopo && f !== 'stato') d *= riparo(this, e); if (this.mente) d = filtra(this, e, d, { f }, 1);
    if (this.contro && this.contra('duro', e)) d = Math.min(d, tettoDi(this, e));
    return Math.max(0, Math.floor(d));
  }
  tutti(n, o) { let s = 0; for (const i of this.vivi()) s += this.colpisci(i, n, o); return s; }
  muore(i, o = {}) {
    const e = this.foes[i], d = NEMICI[e.id];
    if (e.morto) return;
    if (!d.veglia && this.foes.some(x => x !== e && x.hp > 0 && NEMICI[x.id].veglia)) { e.hp = 1; this.evento({ t: 'veglia', i, hp: 1 }); return; }
    if (d.rinasce && d.rinasce(this, e, i, o)) return;
    e.hp = 0; e.morto = true; e.guardia = 0;
    this.P.stat.uccisi++; if (CANDELE.includes(e.id)) this.P.spente = (this.P.spente || 0) + 1; // qualcuno se n'è accorto
    this.evento({ t: 'muore', i });
    const m = e.st.muffa || 0;
    if (m) { const j = this.aCaso(); if (j >= 0) this.stato(j, 'muffa', m, 'passa'); }
    d.morte?.(this, e, i); if (this.contro && this.contra('testamento', e)) { const T = REGOLE.contro.testamento; this.scattaC('testamento', 0, i); for (const x of this.foes) if (x !== e && x.hp > 0) { this.sana(x, Math.round(x.max * T[0])); this.potenzia(x, 'forza', Math.max(1, Math.round(this.morso * T[1]))); } }
    this.chiama('ucciso', i, e, o); if (this.scopo) cade(this, i, e);
    this.vince();
  }
  vince() { if (!this.nVivi() && !this.fine && !(this.scopo && continua(this))) { this.fine = 'vinto'; this.evento({ t: 'vinto' }); this.chiama('vinto'); } } // il campo è vuoto
  stato(i, k, n, come) {
    const e = this.foes[i];
    if (!e || e.hp <= 0 || !n || this.fine) return;
    if (NEMICI[e.id].immune?.includes(k)) { this.evento({ t: 'immune', i, k }); return; } if (this.mente && scansa(this, e, k, n)) return;
    n = this.modifica('dai_' + k, n, i);
    if (k === 'gelo' && n > 0 && e.st.bagnato > 0) n++; // chi è Bagnato si gela meglio
    elemento(this, i, k); // il Vuoto di Zolfo tiene il conto
    e.st[k] = (e.st[k] || 0) + n; if (k === 'folata') e.st.folata = 1; if (k === 'bagnato') e.st.bagnato = Math.min(10, e.st.bagnato);
    if (k === 'crepa') e.st.crepa = Math.min(12, e.st.crepa);
    this.evento({ t: 'stato', i, k, n, tot: e.st[k], come }); NEMICI[e.id].infetto?.(this, e, k, n); if (come !== 'passa') this.chiama('ammalato', i, k, n, e.st[k] === n);
    if (this.contro && n > 0 && (this.f.presi || 0) < 6 && this.contra('contagio')) { const q = { brucia: 'brucia', muffa: 'muffa', crepa: 'crepa', debole: 'debole' }[k], v = Math.min(6 - (this.f.presi || 0), Math.ceil(n / 2)); if (q) { this.f.presi = (this.f.presi || 0) + v; this.prendi(q, v); } }
    if (k === 'gelo') {
      const s = Math.max(3, this.modifica('sogliaGelo', e.soglia, i));
      if (e.st.gelo >= s && (e.st.congelato || (e.m.sgelo || 0) >= this.turno )) { if (!e.st.congelato && e.m.tiepido !== this.turno) { e.m.tiepido = this.turno; if (e.m.sgelo >= this.turno) this.evento({ t: 'tiepido', i }); } e.st.gelo = Math.max(1, Math.ceil(s) - 1); } // appena scongelato: prima deve giocare
      else if (e.st.gelo >= s) {
        e.st.gelo = 0; e.st.congelato = 1; e.soglia += REGOLE.gelo.soglia[NEMICI[e.id].boss ? 1 : 0];
        this.evento({ t: 'congelato', i });
        this.chiama('congela', i);
      }
    }
    if (k === 'folata' && !this.fine) this.soffia(i);
  }
  // Il vento: i malanni del nemico scelto volano su tutti gli altri, che arrivano a metà dei suoi (chi ne ha già di più resta com'è), e a lui restano. Se è da solo crescono i suoi. Da ogni nemico una volta a turno.
  daSoffiare(i) { // che cosa volerebbe adesso, e su chi
    const e = this.foes[i], M = REGOLE.meteo; if (!e || e.hp <= 0 || !this.g.tromba && (this.f['so' + e.uid] || 0) >= this.modifica('soffi', 1)) return null;
    const altri = this.vivi().filter(j => j !== i), piu = this.modifica('soffioPiu', 0), tutto = this.modifica('soffioIntero', 0);
    const l = VOLANO.filter(k => e.st[k] > 0).map(k => [k, (altri.length ? tutto ? e.st[k] : Math.ceil(e.st[k] * soffio(this.P)) : Math.max(M.solo[0], Math.ceil(e.st[k] * M.solo[1]))) + piu]);
    const a = altri.length ? altri : [i], per = {}; for (const j of a) per[j] = l.map(([k, n]) => [k, altri.length ? n - (this.foes[j].st[k] || 0) : n]).filter(x => x[1] > 0);
    return l.length ? { i, a, l, per, g: Math.round(Math.min(4, l.length) * (M.soffio[0] + M.soffio[1] * Math.floor((this.P.piano - 1) / 3))) } : null;
  }
  soffia(i) {
    const s = this.daSoffiare(i); if (!s) return; const u = 'so' + this.foes[i].uid; this.f[u] = (this.f[u] || 0) + 1;
    this.evento({ t: 'volata', ...s });
    for (const j of s.a) for (const [k, n] of s.per[j]) this.stato(j, k, n, 'passa');
    this.dai(s.g); if (!this.fine) this.chiama('volati', i, s.a, s.l);
  }
  asciuga() { for (const e of this.foes) if (e.hp > 0) { if (e.st.bagnato > 0 && !this.modifica('restaBagnato', 0)) e.st.bagnato--; if (e.st.folata > 0) e.st.folata = 0; if (e.st.vuoto > 0) e.st.vuoto--; } } // a fine giro
  statoTutti(k, n) { for (const i of this.vivi()) this.stato(i, k, n); }
  stordisci(i) {
    const e = this.foes[i]; if (!e || e.hp <= 0) return;
    if (this.mente && scansa(this, e, 'debole', 1)) return; if (NEMICI[e.id].boss) { e.st.debole = (e.st.debole || 0) + 1; this.evento({ t: 'stato', i, k: 'debole', n: 1, tot: e.st.debole }); }
    else { e.st.stordito = 1; this.evento({ t: 'stato', i, k: 'stordito', n: 1, tot: 1 }); }
  }
  fulmine(n, i) {
    const j = i != null && this.foes[i]?.hp > 0 ? i : this.aCaso();
    if (j < 0) return 0;
    if (this.contro && this.contra('parafulmine')) { this.evento({ t: 'fulmine', i: j }); if (!this.f.asta) { this.f.asta = 1; this.scattaC('parafulmine', 0, j); } return 0; }
    n = this.modifica('fulmine', n, j); if (this.foes[j].st.bagnato > 0) n = Math.round(n * REGOLE.meteo.fulmine);
    this.evento({ t: 'fulmine', i: j }); elemento(this, j, 'lampo');
    const r = this.colpisci(j, n, { f: 'fulmine' });
    this.chiama('dopoFulmine', j);
    return r;
  }
  topi(n) {
    const max = this.modifica('maxTopi', 4), a = this.g.topi;
    this.g.topi = Math.min(max, a + n);
    if (this.g.topi !== a) this.evento({ t: 'topi', n: this.g.topi });
  }
  morsi(m = 1) {
    if (this.contro && this.contra('soli')) return;
    for (let k = 0; k < this.g.topi && !this.fine; k++) {
      const i = this.aCaso(); if (i < 0) break;
      this.evento({ t: 'morso', i });
      this.colpisci(i, Math.floor(this.modifica('dannoTopo', 3) * m), { f: 'topo' });
      this.chiama('morsoTopo', i);
    }
  }

  // ---------- cose che riguardano te ----------
  dai(n) { // guardia
    if (n <= 0) return;
    n = this.modifica('guardia', n);
    if (this.inEco && this.g.forzaEco) n *= this.g.forzaEco;
    if (this.contro && this.contra('bulloni')) n *= 0.5;
    if (this.f.vola) n *= 1.5; if (this.f.rossa) n *= PIU; if (this.f.ver) n *= this.f.ver;
    n = Math.floor(n); if (n <= 0) return;
    this.guardia += n; this.evento({ t: 'guardia', n, tot: this.guardia });
  }
  cura(n) {
    if (this.contro && n > 0 && this.contra('tappo')) { if (!this.f.tappato) { this.f.tappato = 1; this.scattaC('tappo'); } return 0; }
    n = Math.floor(this.modifica('cura', n) * (this.f.ver && this.f.att === 'mano' ? this.f.ver : 1));
    const P = this.P, v = Math.min(n, P.hpMax - P.hp);
    if (v > 0) { P.hp += v; this.evento({ t: 'cura', n: v, hp: P.hp }); }
    if (n > v) this.chiama('curaPersa', n - v); if (n > 0) this.chiama('curato', n);
    return v;
  }
  paga(n) { // perdere vita di proposito
    const P = this.P; n = Math.min(n, P.hp - 1);
    if (n <= 0) return 0;
    P.hp -= n; this.f.persi = (this.f.persi || 0) + n;
    this.evento({ t: 'paga', n, hp: P.hp });
    this.chiama('perdiVita', n);
    if (!this.fine) this.foes.forEach((e, i) => { if (e.hp > 0) NEMICI[e.id].paghi?.(this, e, n, i); });
    return n;
  }
  respira(n) { if (this.contro && n > 0 && this.contra('piedi')) { if (!this.f.pestato) { this.f.pestato = 1; this.scattaC('piedi'); } return; } this.fiato += n; this.evento({ t: 'fiato', n, tot: this.fiato }); }
  prendi(k, n) { // stato su di te
    if (this.modifica('resisto', 0, k)) { this.evento({ t: 'resisti', k }); return; }
    this.st[k] = (this.st[k] || 0) + n;
    this.evento({ t: 'tuoStato', k, n, tot: this.st[k] });
  }
  subisci(n, e, o = {}) {
    if (this.fine) return 0;
    const P = this.P;
    let d = n;
    const i = e ? this.foes.indexOf(e) : -1;
    if (e) d = this.dannoDi(e, n);
    const ps = this.modifica('schivata', 0);
    if (this.st.schiva > 0 || (ps > 0 && this.caso() < ps)) { if (this.st.schiva > 0) this.st.schiva--; this.evento({ t: 'schivi', i }); this.chiama('schivato', i); return 0; }
    if (this.st.specchio > 0 && e) {
      this.st.specchio--; this.evento({ t: 'riflesso', i }); this.chiama('riflesso', i, d); this.colpisci(i, d, { f: 'spine', perf: true }); return 0;
    }
    let g = 0;
    if (this.guardia > 0 && !o.perf) { g = Math.min(this.guardia, d); this.guardia -= g; }
    const r = this.modifica('incassa', d - g, i);
    P.hp -= r; P.stat.subiti += r;
    this.evento({ t: 'ahi', n: r, g, i, hp: Math.max(0, P.hp), gd: this.guardia });
    if (r > 0 && this.g.topi > 0 && !this.f.scappato && !this.modifica('topiFedeli', 0)) { this.f.scappato = 1; this.g.topi--; this.evento({ t: 'topi', n: this.g.topi }); this.chiama('topoPerso', i); }
    this.chiama('ferito', r, g, i);
    if (i >= 0 && this.foes[i].hp > 0) {
      const sp = this.modifica('spine', (this.st.spine || 0) + (this.st.contrattacco || 0), i);
      if (sp > 0) this.colpisci(i, sp, { f: 'spine', sicuro: true });
    }
    if (P.hp <= 0) this.quasiMorto();
    return r;
  }
  quasiMorto() {
    const P = this.P;
    P.hp = 0;
    this.chiama('morte');
    if (P.hp > 0) return;
    if (P.vite > 0) {
      P.vite--; P.hp = Math.ceil(P.hpMax * REGOLE.dispensa.vite);
      this.evento({ t: 'rialzati', hp: P.hp });
      return;
    }
    this.fine = 'perso'; this.evento({ t: 'perso' });
  }
  dannoDi(e, n) { // quanto farà davvero un colpo di questo nemico
    const s = this.mente ? spinta(this, e) : 1; let d = n * this.morso * Math.max(1, s) + (e.st.forza || 0); if (e.m.mezza) d *= 0.5; if (e.m.mor) d *= e.m.mor; if (s < 1) d *= s; // la Carica vale sul colpo, non sulla Forza che ha messo da parte
    d -= Math.floor((e.st.gelo || 0) / 2);
    d = this.modifica('dannoNemico', d, e);
    if (e.st.debole > 0) d *= 0.7; if (e.st.ombra > 0 || e.m.tastoni) d *= inOmbra(this);
    d += this.st.crepa || 0;
    d = this.modifica('subisco', d, e); if (this.mente) { const m = this.mossa(e), x = m && (typeof m.x === 'function' ? m.x(this, e) : m.x) || 1; d = Math.min(d, Math.max(4, this.P.hpMax * (s > 1 ? REGOLE.tecniche.tetto : REGOLE.feccia.tetto) / x)); } // a Feccia nessuno ti stende da solo in un turno se stavi bene
    return Math.max(0, Math.floor(d));
  }

  // ---------- azioni ----------
  def(a) {
    const P = this.P;
    if (a === 'tecnica') return tecnicaDi(P.arma); if (a === 'colpo') return ARMI[P.arma.id].colpo;
    if (a === 'mano') return P.mano ? MANI[P.mano.id].usa1 : null;
    return P.incanto ? INCANTI[P.incanto.id].usa1 : null;
  }
  costo(a) {
    const d = this.def(a); if (!d) return 99;
    let c = typeof d.c === 'function' ? d.c(this) : d.c;
    if (this.rata && rossa(this, a)) return 0; // la mossa in rosso si paga con la vita
    if (a === 'tecnica' && this.f.n_tecnica && this.sola(d)) c += this.modifica('rifare', this.f.n_tecnica);
    c = this.modifica('costo', c, a);
    return Math.max(0, c);
  }
  sola(d) { return typeof d.unaVolta === 'function' ? d.unaVolta(this) : d.unaVolta; }
  una(d, a) { return a === 'mano' || a === 'incanto' && this.sola(d); } // la Mancina si usa una volta per turno. La Tecnica si può rifare, ma ogni volta costa 1 Fiato in più
  mirata(a) { // va sul nemico scelto? Da sola, o per un dono che la potenzia
    const d = this.def(a); return !!d && (d.uno || this.P.doni.some(x => DONI[x.id].uno && DONI[x.id].slot === a) || (a === 'colpo' && this.ha('ragno')));
  }
  manca(a, i = this.tg) { if (this.contro && this.contro.some(c => c.id === 'lucchetto' && c.a === a) && this.contra('lucchetto')) return 'Sotto chiave'; return this.g.chiusa?.a === a && this.g.chiusa.t === this.turno ? (a === 'incanto' ? 'Chiuso' : 'Chiusa') + ' nella bara' : this.def(a)?.serve?.(this, this.ok(i)) || ''; } // cosa manca a quel nemico perché la mossa abbia senso
  puo(a, i = this.tg) {
    if (this.fine) return false;
    const d = this.def(a); if (!d) return false;
    if (a === 'incanto' && this.inc > 0) return false;
    if (a === 'mano' && this.g.manoRic > 0) return false;
    if (this.una(d, a) && this.f['u_' + a]) return false;
    if (d.puo && !d.puo(this)) return false;
    if (this.manca(a, i)) return false;
    return this.credito(a) < Infinity;
  }
  credito(a) { // quanta vita costa la mossa se il Fiato non basta. Solo il Povero Diavolo può pagare così
    const c = this.costo(a) - Math.max(0, this.fiato); if (c <= 0) return 0; if (!this.P.forme?.includes('diavolo') || (this.f.credito || 0) + c > 3) return Infinity; const n = c * CREDITO(this.P.hpMax); return n < this.P.hp ? n : Infinity;
  }
  usa(a, i = this.tg) {
    const mio = this.ok(i); i = this.contro || this.mente ? this.verso(a, i) : mio; if (i < 0 || !this.puo(a, i)) return false;
    this.tg = i;
    const d = this.def(a), ro = !!this.rata && rossa(this, a), c = this.costo(a), deve = this.credito(a);
    if (ro) { this.rata = { a, f: 1 }; this.paga(costoRata(this)); this.f.rossa = 1; }
    if (deve) { this.f.credito = (this.f.credito || 0) + c - Math.max(0, this.fiato); this.fiato = 0; this.paga(deve); } else this.fiato -= c;
    if (this.una(d, a)) this.f['u_' + a] = 1;
    this.evento({ t: 'azione', a, i, c, fiato: this.fiato });
    const suona = this.tempo(a); if (this.mente) giudica(this, a);
    d.paga?.(this);
    if (a === 'colpo') { this.f.colpi = (this.f.colpi || 0) + 1; this.g.colpi++; }
    this.f.costo = c; this.f['n_' + a] = (this.f['n_' + a] || 0) + 1;
    this.f.att = a; const nu = this.ver?.[a] || 0; if (nu > 1) { this.f.ver = valeV(nu); this.f.nuova = 1; } if (this.vento && tira(this)) { this.f.volato = {}; this.f.vola = 1; } this.chiama('prima', a, i); this.esegui(a, i); this.f.att = null; this.f.rossa = 0; this.f.ver = 0; if (nu > 1) { usata(this, a); for (const e of this.foes.slice()) if (e.hp > 0 && !this.fine) NEMICI[e.id].novita?.(this, e, nu); }
    if (a === 'incanto') this.inc = Math.max(1, this.modifica('ricarica', INCANTI[this.P.incanto.id].ric));
    if (a === 'mano' && MANI[this.P.mano.id].ric) this.g.manoRic = MANI[this.P.mano.id].ric;
    this.f.azioni = (this.f.azioni || 0) + 1; this.g.azioni++; if (this.f.vola) raffica(this, i); if (this.bilancia && !this.fine) pende(this, a);
    if (!this.fine) this.chiama('dopoAzione', a, i);
    if (suona.bis) this.ripeti(a, i, 0.5, 'bis');
    if (suona.fatta && !this.fine) for (const e of this.foes.slice()) if (e.hp > 0) NEMICI[e.id].applauso?.(this, e, this.foes.indexOf(e));
    if (this.stal && !this.fine) this.dondola();
    if (this.calore != null && !this.fine) this.scalda(a === 'tecnica' ? 1 : a === 'mano' ? (this.foes.some(e => e.hp > 0 && NEMICI[e.id].mangia) ? -2 : -1) : 0);
    if (!this.fine) for (const e of this.foes) if (e.hp > 0) NEMICI[e.id].tuaMossa?.(this, e, a); // chi reagisce a quello che fai
    this.f.ultima = a;
    this.tg = this.ok(this.contro || this.mente ? mio : this.tg);
    if (this.contro && this.f.azioni > 4 && (this.f.passi || 0) < 3 && !this.fine && this.contra('passi')) { this.f.passi = (this.f.passi || 0) + 1; this.scattaC('passi', this.subisci(costoPassi(this), null)); }
    if (this.mente) { ripensa(this); trama(this, a); prossima(this); }
    return true;
  }
  combo(id) { return !this.fine && usaCombo(this, id); }
  esegui(a, i) { // l'effetto vero e proprio: lo riusa anche l'Eco
    i = this.ok(i); if (i < 0) return;
    const d = this.def(a);
    d.usa(this, i);
    if (a === 'colpo') { const s = this.f.su || (this.f.su = {}); s[i] = (s[i] || 0) + 1; }
    if (!this.fine) this.chiama(a, i);
  }
  ripeti(a, i, forza = 1, come) {
    if (this.inEco || this.fine) return;
    this.inEco = true; this.evento({ t: 'eco', a, come });
    this.g.forzaEco = this.modifica('forzaEco', forza); this.bis = come === 'bis';
    this.esegui(a, i);
    this.g.forzaEco = 0; this.inEco = this.bis = false;
    this.chiama('dopoEco', i);
  }

  // ---------- il calore della Fornace ----------
  scalda(n) { if (this.calore == null || !n) return; const v = Math.max(0, Math.min(CALDO, this.calore + n)); if (v === this.calore) return; this.calore = v; this.evento({ t: 'calore', n: v }); }
  apreForno() {
    this.evento({ t: 'forno' }); this.calore = 0;
    for (const i of this.vivi()) { const e = this.foes[i]; this.colpisci(i, Math.round(4.5 * this.scala), { f: 'forno', perf: true }); if (e.hp > 0) NEMICI[e.id].forno?.(this, e, i); if (this.fine) return; }
    this.subisci(Math.round(5 * this.morso), null); this.evento({ t: 'calore', n: 0 });
  }
  // ---------- la banda della Festa ----------
  chiamaBanda() { // a ogni turno chiama una mossa; contro il Maestro, una frase intera
    const B = this.banda; if (!B || this.fine) return; const m = this.foes.find(e => e.hp > 0 && NEMICI[e.id].frase); let fr = m && NEMICI[m.id].frase(this, m);
    if (!fr?.length) { const v = ['colpo', 'tecnica', 'mano'].filter(a => a !== B.fr[0] && this.puo(a)); fr = [v.length ? v[Math.floor(this.caso() * v.length)] : 'colpo']; }
    this.banda = { k: fr[0], fr, p: 0, f: 0 }; this.evento({ t: 'banda', b: this.banda });
  }
  tempo(a) { // f: 0 si aspetta la prossima nota, 1 frase finita, 2 stecca. Chi comincia con la mossa giusta ha il bis
    const B = this.banda; if (!B || B.f) return {}; const ok = B.fr[B.p] === a, p = B.p + (ok ? 1 : 0), f = !ok ? 2 : p >= B.fr.length ? 1 : 0;
    this.banda = { ...B, p, f, k: f ? null : B.fr[p] }; this.evento({ t: 'tempo', ok, b: this.banda });
    for (const e of this.foes.slice()) if (e.hp > 0) NEMICI[e.id].tempo?.(this, e, ok);
    return { bis: ok && !B.p, fatta: f === 1 };
  }
  // ---------- la stalattite delle Grotte ----------
  // i: sopra chi sta. -1 sei tu. Ogni tua mossa la fa passare al prossimo, da sinistra a destra, e poi a te
  dondola(nuova) {
    const g = this.vivi(); g.push(-1); const ora = this.stal.i < 0 ? 99 : this.stal.i, i = nuova ? g[Math.floor(this.caso() * g.length)] : g.find(j => (j < 0 ? 99 : j) > ora) ?? g[0];
    this.stal = { i }; this.evento({ t: 'stal', i, nuova });
  }
  crolla() {
    const i = this.stal.i, e = this.foes[i]; if (i == null) return; this.evento({ t: 'crollo', i }); this.stal = { i: null };
    if (i >= 0 && e?.hp > 0) this.colpisci(i, Math.round(Math.max(5 * this.scala, e.max * 0.035)), { f: 'crollo', perf: true }); else if (i < 0) this.subisci(Math.round(6 * this.morso), null);
  }
  // ---------- la campana delle Fosse ----------
  peggio() { return peggiore(this.P.hp / this.P.hpMax, this.foes); }
  rintocca() { // si prende un pezzo di chi sta messo peggio. A te non dà mai il colpo di grazia
    const i = this.peggio(), e = this.foes[i], d = e && NEMICI[e.id]; this.evento({ t: 'rintocco', i });
    if (e) this.colpisci(i, Math.round(e.max * (d.boss ? 0.05 : d.elite ? 0.15 : 0.25)), { f: 'campana', perf: true }); else this.vero(Math.round(this.P.hpMax * 0.2));
  }
  vero(n) { const P = this.P, v = Math.max(0, Math.min(n, P.hp - 1)); if (!v) return 0; P.hp -= v; P.stat.subiti += v; this.evento({ t: 'ahi', n: v, g: 0, i: -1, hp: P.hp, gd: this.guardia, vero: 1 }); return v; } // danni che la Guardia non ferma, ma che non uccidono
  // ---------- giro dei turni ----------
  nuovoTurno(primo) {
    this.turno++;
    if (!primo) this.guardia = Math.floor(this.guardia * Math.min(1, this.modifica('tieni', this.st.tieni ? 1 : 0)));
    this.g.portata = primo ? 0 : this.guardia;
    this.st.tieni = 0; this.st.contrattacco = 0; this.st.specchio = 0;
    this.f = { colpi: 0, azioni: 0, su: {}, dadi: [] }; if (this.contro) { this.contro = null; this.evento({ t: 'contro', via: 1 }); }
    let x = this.modifica('fiato', 3);
    if (this.g.fiatoExtra) { x += this.g.fiatoExtra; this.g.fiatoExtra = 0; }
    if (this.st.appiccico) { x -= this.st.appiccico; this.st.appiccico = 0; }
    this.fiato = Math.max(1, x);
    if (this.inc > 0) this.inc--;
    if (this.g.manoRic > 0) this.g.manoRic--;
    this.evento({ t: 'turno', n: this.turno, fiato: this.fiato, gd: this.guardia });
    this.chiama('inizioTurno');
    const eco = this.g.eco; this.g.eco = [];
    for (const x of eco) if (!this.fine) this.ripeti(x.a, this.tg, x.p);
    this.tg = this.ok(this.tg);
    this.chiamaBanda();
    if (this.vento) soffia(this);
    if (this.rata) apreRata(this);
    if (this.stal && !this.fine) this.dondola(true);
    if (this.campana && !this.fine) { this.campana = { n: this.campana.n % 3 + 1 }; this.evento({ t: 'campana', n: this.campana.n }); }
  }
  fineTurno() {
    if (this.fine) return;
    this.evento({ t: 'fineTurno' });
    if (this.vento) spazza(this);
    this.chiama('fineTurno');
    if (!this.fine) this.morsi();
    if (!this.fine && this.contro && this.contra('scrolla')) { this.scattaC('scrolla'); for (const e of this.foes) if (e.hp > 0) for (const k of ['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato']) if (e.st[k] > 0) this.segna(e, k, 0); }
    if (!this.fine) this.scatta();
    if (!this.fine && this.bilancia) pesa(this);
    if (!this.fine && this.ver) { aggiornaMosse(this); aggiornaLoro(this); }
    if (!this.fine && this.stal) this.crolla();
    if (!this.fine && this.campana?.n === 3) this.rintocca();
    if (!this.fine && this.calore != null) { this.scalda(1); if (this.calore >= CALDO && !this.foes.some(e => e.hp > 0 && NEMICI[e.id].mangia)) this.apreForno(); }
    this.st.forza = this.st.forzaFissa || 0;
    if (!this.fine && this.scopo) ritirata(this);
    if (this.fine) return;
    if (this.st.debole > 0) this.st.debole--;
    if (this.st.buio > 0) this.st.buio--; // prima che tocchi a loro: chi te lo mette adesso te lo lascia per tutto il turno dopo
    if (this.furia && this.turno > this.furia) { if (this.turno === this.furia + 1) this.dici('I nemici si infuriano!'); for (const e of this.foes) if (e.hp > 0) this.infuria(e); }
    for (const e of this.foes.slice()) {
      if (e.hp <= 0 || this.fine) continue;
      if (!NEMICI[e.id].tiene) e.guardia = 0;
      const i = this.foes.indexOf(e);
      if (e.st.congelato || e.st.stordito) {
        this.evento({ t: 'salta', i, k: e.st.congelato ? 'congelato' : 'stordito' });
        if (e.st.congelato) e.m.sgelo = this.turno + REGOLE.gelo.fermo[NEMICI[e.id].boss ? 1 : 0]; e.st.congelato = 0; e.st.stordito = 0; e.m.fatto = null;
        NEMICI[e.id].interrotto?.(this, e);
        continue;
      }
      this.agisci(e, i); if (this.mente) coda(this, e, i);
    }
    if (this.fine) return;
    for (const e of this.foes) if (e.hp > 0) { if (e.st.debole > 0) e.st.debole--; }
    this.asciuga();
    // i tuoi malanni
    if (this.st.brucia > 0) { const n = this.st.brucia; this.st.brucia = Math.floor(n / 2); this.malanno('brucia', n); }
    if (this.st.muffa > 0 && !this.fine) { const n = this.st.muffa; this.st.muffa--; this.malanno('muffa', n); }
    if (this.st.crepa > 0) this.st.crepa--;
    if (this.fine) return;
    if (this.scopo) giro(this); for (const e of this.foes) if (e.hp > 0) this.pianifica(e); if (this.scopo) giro(this, 1);
    this.nuovoTurno(); if (this.mente && !this.fine) { lancia(this); pensa(this); }
  }
  malanno(k, n) {
    n = this.modifica('malanno', n, k); if (n <= 0) { if (n < 0) this.cura(-n); return; }
    this.P.hp -= n; this.P.stat.subiti += n;
    this.evento({ t: 'malanno', k, n, hp: Math.max(0, this.P.hp) });
    if (this.P.hp <= 0) this.quasiMorto();
  }
  scatta(solo) { // Brucia e Muffa sui nemici. solo: a uno, quando tocca a lui
    for (const e of this.foes.slice()) { if (solo && e !== solo) continue;
      const i = this.foes.indexOf(e);
      if (e.hp > 0 && e.st.brucia > 0) this.brucia(i);
      if (e.hp > 0 && e.st.muffa > 0) { this.colpisci(i, e.st.muffa, { f: 'stato', k: 'muffa', perf: true }); }
    }
  }
  brucia(i) {
    const e = this.foes[i], n = e.st.brucia;
    e.st.brucia = Math.floor(n * this.modifica('restaBrucia', 0.5));
    this.colpisci(i, n, { f: 'stato', k: 'brucia', perf: true });
    if (e.hp > 0) this.chiama('bruciato', i, n);
  }

  // ---------- nemici ----------
  pianifica(e) {
    const d = NEMICI[e.id]; if (e.m.tastoni) e.m.tastoni = 0;
    let k = this.scopo && intento(this, e) || d.scegli(this, e); if (e.m.chiuse) k = riprova(this, e, k); // era chiusa a chiave: ne fa un'altra
    e.int = k; e.m.ult3 = e.m.ult2; e.m.ult2 = e.m.ult; e.m.ult = k;
    this.evento({ t: 'intento', i: this.foes.indexOf(e), k }); if (!this.mente) d.scelta?.(this, e);
  }
  mossa(e) { return mossaDi(e); }
  previsto(e) { // [danno, volte] mostrati sopra la testa
    const m = this.mossa(e); if (m?.vera) return [m.vera(this, e), 1]; if (!m || m.d == null) return null;
    const n = typeof m.d === 'function' ? m.d(this, e) : m.d;
    return [this.dannoDi(e, n), typeof m.x === 'function' ? m.x(this, e) : (m.x || 1)];
  }
  agisci(e, i, prima) { // prima: gioca d'anticipo, nel mezzo del tuo turno
    if (!prima) NEMICI[e.id].turno?.(this, e, i); if (e.m.chiuse) rimedia(this, e); // chi ha una regola sua guarda prima com'è andato il tuo turno
    const m = this.mossa(e);
    if (!m || this.fine || e.hp <= 0) return; e.m.fatto = e.int;
    this.evento({ t: 'nemico', i, k: e.int, n: nomeMossa(m, this, e), tipo: m.t });
    m.prima?.(this, e); let presi = 0; if (m.vera) presi = this.vero(m.vera(this, e));
    if (m.d != null) {
      const x = typeof m.x === 'function' ? m.x(this, e) : (m.x || 1), n = typeof m.d === 'function' ? m.d(this, e) : m.d;
      for (let k = 0; k < x && !this.fine && e.hp > 0; k++) presi += this.subisci(n, e, m);
    }
    if (m.d != null && e.hp > 0 && e.st.ombra > 0 && this.fine !== 'perso') abituato(this, e, i, presi); // ha tirato a caso, adesso ci vede di nuovo
    if (this.fine || e.hp <= 0) return;
    if (m.g) { e.guardia += Math.round(m.g * this.scala); this.evento({ t: 'guardiaN', i, n: Math.round(m.g * this.scala), tot: e.guardia }); }
    m.fx?.(this, e, i, presi);
  }
  prima(l) { // i più svelti di te, all'inizio: una mossa sola, prima che tu ti muova
    for (const e of l) { if (this.fine || e.hp <= 0) continue; const i = this.foes.indexOf(e); this.agisci(e, i); if (this.mente) coda(this, e, i); if (!this.fine && e.hp > 0) this.pianifica(e); }
    if (this.mente && !this.fine) pensa(this);
  }
  segna(e, k, tot, o = {}) { e.st[k] = tot; this.evento({ t: 'segno', i: this.foes.indexOf(e), k, tot, ...o }); } // un contatore sopra un nemico
  infuria(e) { const n = Math.min(Math.max(1, Math.round(this.morso * 0.7)), REGOLE.furiaTetto - (e.m.furia || 0)); if (n > 0) { e.m.furia = (e.m.furia || 0) + n; this.potenzia(e, 'forza', n); } } // la furia si ferma al tetto: senza, negli scontri lunghi si arrivava a 100
  potenzia(e, k, n) { e.st[k] = (e.st[k] || 0) + n; this.evento({ t: 'stato', i: this.foes.indexOf(e), k, n, tot: e.st[k] }); }
  sana(e, n) { const v = Math.min(n, e.max - e.hp); if (v > 0) { e.hp += v; this.evento({ t: 'sana', i: this.foes.indexOf(e), n: v, hp: e.hp }); } }

  // ---------- copia veloce, per le prove automatiche e le anteprime ----------
  copia() {
    const P2 = Object.assign({}, this.P); P2.fatti = null; P2.R = { s: this.P.R.s }; P2.stat = Object.assign({}, this.P.stat);
    Object.defineProperty(P2, '_h', { value: this.P._h, writable: true, enumerable: false, configurable: true }); if (this.P._car) Object.defineProperty(P2, '_car', { value: this.P._car, writable: true, enumerable: false, configurable: true });
    const b = new Scontro(P2, {});
    b.ev = null;
    for (const k in this) {
      const v = this[k];
      if (k === 'foes') b.foes = v.map(e => ({ ...e, st: { ...e.st }, m: { ...e.m } }));
      else if (k === 'f') b.f = sciolto({ su: {}, dadi: [], ...v });
      else if (k === 'g') b.g = sciolto({ eco: [], ...v });
      else if (k === 'st') b.st = { ...v };
      else if (k === 'scopo') b.scopo = { ...v };
      else b[k] = v;
    }
    b.copiato = 1;
    return b;
  }
}
export { intero, uno };
// Gli appunti del turno e dello scontro, copiati anche dentro: se no una prova su una copia (i numeri sulle carte) segna come fatte cose che non lo sono
export function sciolto(v) { const o = { ...v }; for (const k in o) { const x = o[k]; if (Array.isArray(x)) o[k] = x.map(y => y && typeof y === 'object' ? { ...y } : y); else if (x && Object.getPrototypeOf(x) === Object.prototype) o[k] = { ...x }; } return o; }
