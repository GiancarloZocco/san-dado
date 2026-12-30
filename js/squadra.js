// Tre personaggi contro gli stessi nemici, col motore di sempre. Ognuno ha il suo Scontro; i nemici sono in comune.
// In più c'è il dado da venti: un tiro per ogni mossa che fa danni. 1 non succede niente, 20 è un critico, in mezzo conta quanto esce.
import { Scontro, aggancia } from './motore.js';
import { NEMICI } from './nemici.js';
import { ARMI } from './armi.js';
import { caso } from './caso.js';

const MOSSE = { colpo: 1, tecnica: 1, mano: 1, incanto: 1 }, zitta = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, enumerable: false, configurable: true });
export const quota = (d, min = 0) => d <= 1 ? 0 : Math.max(min, 0.4 + d / 20); // l'1 va a vuoto, anche un tiro basso graffia; a meta' dado il colpo e' quello di sempre
export const resa = (d, a, chi) => Math.round(quota(d, a === 'tecnica' && PRONTE[chi] ? 0.65 : 0) * 100); // quanto rende quel tiro, da scrivere sotto il dado
export const SPINTA = { dottore: 1.5, tempera: 1.45, zolfo: 1.15 }; // in cantina crescono coi pezzi e coi quadri; qui partono da zero, e servono subito
const spinta = P => { const s = SPINTA[P.chi] || 1; return P.chi === 'dottore' ? 1 + (s - 1) * Math.max(0, Math.min(1, (7 - (P.piano || 1)) / 6)) : s; }; // coi pezzi addosso il dottore non ne ha piu' bisogno
const PRONTE = { ctrlz: 1, zolfo: 1 }; // chi prepara la Tecnica per piu' mosse: un dado basso non la butta via, solo l'uno
export const tira20 = R => 1 + Math.floor(caso(R) * 20);
function dado(P) { // il dado è l'ultima parola sui danni e sui critici
  (P._h.danno ||= []).push({ id: 'd20', v: 0, fn: (b, v, n, i, o) => b.colDado?.(o) ? n * quota(b.f.d20, o.f === 'tecnica' && PRONTE[b.P.chi] ? 0.65 : 0) * spinta(b.P) : n });
  (P._h.critico ||= []).push({ id: 'd20', v: 0, fn: (b, v, n, i, o) => b.colDado?.(o) && b.f.d20 === 20 ? 1 : n });
}

export class ScontroS extends Scontro {
  colDado(o) { return !this._st && this.f.d20 > 0 && this.f.att && !this.inEco && MOSSE[o?.f] === 1; }
  stima(...a) { zitta(this, '_st', 1); const r = super.stima(...a); this._st = 0; return r; }
  rifai() { const h = aggancia(this.P); dado(this.P); return h; }
  evento(o) { if (this.ev) { o.chi = this.k; this.ev.push(o); } }
  aggiungi(id, muto) { if (this.L) this.g.uid = this.L.uid; const e = super.aggiungi(id, muto); if (this.L) { this.L.uid = this.g.uid; if (!muto) this.L.mira(e); } return e; }
  tiro() { if (!this.fisso && this.g.venti) { this.g.venti = 0; this.altro = 0; return 20; } let n = this.fisso || tira20(this.P.R); const v = this.fisso ? 0 : this.f.vant || 0; this.altro = 0; if (v) { const m = tira20(this.P.R), a = v > 0 ? Math.max(n, m) : Math.min(n, m); this.altro = n + m - a; n = a; } return n; }
  usa(a, i = this.tg) {
    i = this.ok(i); if (i < 0 || !this.puo(a, i)) return false; const m = this.def(a).m?.(this, i) || {}; let n = 0;
    if (m.d != null || m.s === '???') { n = this.tiro(); this.evento({ t: 'd20', n, i, a, rib: this.L?.rib, altro: this.altro }); if (this.L?.rib) n = 21 - n; }
    this.f.d20 = n; this.f.fal = 0; const da = this.ev?.length || 0, r = super.usa(a, i); if (this.f) this.f.d20 = 0; const l = (this.ev || []).slice(da).filter(e => e.t === 'ferita' && e.f !== 'stato'); if (l.length > 1) this.evento({ t: 'totale', i, n: l.reduce((s, e) => s + e.n + (e.g || 0), 0) }); return r;
  }
  colpisci(i, n, o = {}) {
    if (this.f?.d20 && this.f.att && !this.inEco && MOSSE[o.f]) { if (this.f.d20 === 1) { if (!this.f.fal) { this.f.fal = 1; this.evento({ t: 'fallito', i }); } return 0; } if (o.f === 'incanto') n *= quota(this.f.d20) * (this.f.d20 === 20 ? 2 : 1); const e = this.foes[i]; if (this.f.d20 >= 16 && e?.st.schiva > 0 && !o.sicuro) { e.st.schiva--; o = { ...o, sicuro: 1 }; this.evento({ t: 'preso', i }); } } // con sedici o piu' non si schiva
    return super.colpisci(i, n, o);
  }
  stato(i, k, n, c) { if (this.f?.d20 === 1 && this.f.att && !this.inEco) return; super.stato(i, k, n, c); }
  muore(i, o) { const x = this.foes[i]; if (x?.rialzo && !x.morto) { x.rialzo = 0; x.hp = Math.round(x.max * 0.3); return; } super.muore(i, o); if (this.fine === 'vinto') this.L?.vinta(this); }
  subisci(n, e, o = {}) {
    if (this.fine) return 0; const d = e && o.t ? e.m.d20 || 0 : 0; // solo le mosse vere dei nemici tirano il dado
    if (d === 1) { if (!e.m.fal) { e.m.fal = 1; this.evento({ t: 'nemico1', i: this.foes.indexOf(e) }); } return 0; }
    if (d === 20) { n *= 2; if (!e.m.ven) { e.m.ven = 1; this.evento({ t: 'nemico20', i: this.foes.indexOf(e) }); } }
    if (!o.mag || !this.guardia) return super.subisci(n, e, o); const g = this.guardia, m = Math.ceil(g / 2); this.guardia = m; const r = super.subisci(n, e, o); this.guardia += g - m; return r; // la magia passa mezza Guardia
  }
  pianifica(e) { super.pianifica(e); if (this.L) { e.m.d20 = tira20(this.P.R); if (e.cieco && caso(this.P.R) < 0.28) e.m.d20 = 1; if (this.L.rib) e.m.d20 = 21 - e.m.d20; e.m.fal = e.m.ven = 0; this.L.mira(e); } }
  copia() { const b = super.copia(); Object.setPrototypeOf(b, ScontroS.prototype); zitta(b, 'Lv', this.L || this.Lv); /* solo per guardare: chi c'e' con lui */ b.fisso = 2; return b; }
  gamma(a, i, m) { // quanto può fare davvero questa mossa, dal dado più basso al più alto
    const prova = n => { const q = this.copia(); q.fisso = n; q.senzaCrit = 1; q.senzaBug = 1; /* i Bug del programma sono sorprese: contati qui gonfiavano il numero */ q.fiato = 99; const su = q.foes.filter(e => e.hp > 0); for (const e of su) { e.hp = e.max = 1e6; e.guardia = 0; e.st.schiva = 0; } if (!q.usa(a, i)) return null; let s = 0; if (m.caso || m.tot) for (const e of su) s += Math.max(0, e.max - e.hp); /* solo i vivi: i morti contavano per tutta la loro vita */ else s = q.foes[i].max - q.foes[i].hp; return s / (m.x > 1 ? m.x : 1); };
    const x = prova(this.L?.rib ? 19 : 2), y = prova(this.L?.rib ? 1 : 20), z = prova(this.L?.rib ? 10 : 11); if (x == null || !y) return null; return [Math.max(1, Math.floor(x)), Math.floor(y), Math.max(1, Math.round(z || 0))];
  }
}

export class Lotta {
  constructor(o = {}) { this.foes = []; this.bs = {}; this.uid = 0; this.turno = 1; this.rib = 0; Object.assign(this, { tipo: 'normale', scala: 1, morso: 1 }, o); zitta(this, 'ev', []); }
  static nuova(eroi, ids, o = {}) { // eroi: [[k, P], ...]
    const L = new Lotta(o); for (const [k, P] of eroi) L.aggancia(k, P); const l = L.vivi(); for (const id of ids) l[0].aggiungi(id, true);
    for (const b of l) { ARMI[b.P.arma.id].ini?.(b); b.chiama('inizioScontro'); dado(b.P); if (o.sorpresa === 'mia') b.g.fiatoExtra = 1; } for (const e of L.foes) l[0].pianifica(e); for (const b of l) b.nuovoTurno(true); return L;
  }
  static riprendi(d, eroi) { // da un salvataggio
    const L = new Lotta({ ...d, bs: {} }); for (const k in d.bs) { const P = eroi[k]; aggancia(P); const b = new ScontroS(P, d.bs[k]); zitta(b, 'L', L); b.ev = L.ev; b.k = +k; b.foes = L.foes; dado(P); L.bs[k] = b; } return L;
  }
  toJSON() { return { ...this, bs: Object.fromEntries(Object.entries(this.bs).map(([k, b]) => [k, { ...b, foes: null }])) }; } // i nemici si salvano una volta sola
  aggancia(k, P) { P.presta = null; aggancia(P); const b = new ScontroS(P); zitta(b, 'L', this); b.ev = this.ev; b.k = k; b.foes = this.foes; b.tipo = this.tipo; b.scala = this.scala; b.morso = this.morso; b.g = { azioni: 0, colpi: 0, topi: 0, eco: [], canna: 0, carica: 0, occhio: 0, corrente: 0, colpiti: 0, mano: 0 }; this.bs[k] = b; return b; }
  entra(k, P) { const b = this.aggancia(k, P); ARMI[P.arma.id].ini?.(b); b.chiama('inizioScontro'); dado(P); b.nuovoTurno(true); return b; } // chi arriva a combattimento iniziato
  esce(k) { delete this.bs[k]; for (const e of this.foes) if (e.ber === +k) this.mira(e); }
  vivi() { return Object.values(this.bs).filter(b => b.fine !== 'perso'); }
  get vinto() { return !this.foes.some(e => e.hp > 0); }
  vinta(da) { for (const b of this.vivi()) if (b !== da && !b.fine) { b.fine = 'vinto'; b.chiama('vinto'); } }
  mira(e) { const l = this.vivi(); if (!l.length) return; const R = l[0].P.R, w = l.map(b => 3 + (b.P.hp * 2 < b.P.hpMax ? 1 : 0)), t = w.reduce((a, b) => a + b); let x = caso(R) * t, j = 0; while ((x -= w[j]) >= 0 && j < l.length - 1) j++; e.ber = +l[j].k; }
  bersaglio(e) { const b = this.bs[e.ber]; if (b && b.fine !== 'perso') return b; this.mira(e); return this.bs[e.ber]; }
  fineEroe(k) { // Nana, topi, creature: succede quando il personaggio finisce, non alla fine del giro
    const b = this.bs[k]; if (!b || b.fine) return; b.evento({ t: 'fineTurno' }); b.chiama('fineTurno'); if (!b.fine) b.morsi(); b.st.forza = b.st.forzaFissa || 0; if (b.st.debole > 0) b.st.debole--;
  }
  nemici() { // quando hanno finito tutti quelli che combattono qui
    let l = this.vivi(); if (!l.length || this.vinto) return; const a = l[0], fuoco = l.find(b => b.P._h.restaBrucia || b.P._h.bruciato) || a; fuoco.scatta(); if (this.vinto) return;
    const capo = this.foes.find(e => e.hp > 0 && NEMICI[e.id].ribalta); if (capo && !this.rib && !this.senzaRib && capo.hp * 2 < capo.max) { this.rib = 1; a.evento({ t: 'ribalta', i: this.foes.indexOf(capo) }); }
    for (const e of this.foes.slice()) {
      if (e.hp <= 0 || this.vinto) continue; if (!NEMICI[e.id].tiene) e.guardia = 0; const i = this.foes.indexOf(e), b = this.bersaglio(e); if (!b) break;
      if (e.dorme > 0) { e.dorme--; b.evento({ t: 'salta', i, k: 'dorme' }); continue; }
      if (e.st.congelato || e.st.stordito) { b.evento({ t: 'salta', i, k: e.st.congelato ? 'congelato' : 'stordito' }); e.st.congelato = 0; e.st.stordito = 0; NEMICI[e.id].interrotto?.(b, e); continue; }
      const m = b.mossa(e); b.agisci(e, i); if (m?.tutti) for (const c of this.vivi()) if (c !== b && e.hp > 0) { const x = typeof m.x === 'function' ? m.x(c, e) : m.x || 1; let p = 0; if (m.d != null) for (let q = 0; q < x; q++) p += c.subisci(typeof m.d === 'function' ? m.d(c, e) : m.d, e, m); if (c.fine !== 'perso') m.fx?.(c, e, i, p); }
    }
    if (this.vinto) return; for (const e of this.foes) if (e.hp > 0) { if (e.st.debole > 0) e.st.debole--; if (e.st.bagnato > 0) e.st.bagnato--; }
    for (const b of this.vivi()) { if (b.st.brucia > 0) { const n = b.st.brucia; b.st.brucia = Math.floor(n / 2); b.malanno('brucia', n); } if (b.st.muffa > 0 && !b.fine) { const n = b.st.muffa; b.st.muffa--; b.malanno('muffa', n); } if (b.st.crepa > 0) b.st.crepa--; if (b.st.buio > 0) b.st.buio--; }
    l = this.vivi(); if (!l.length) return; this.turno++; for (const e of this.foes) if (e.hp > 0) l[0].pianifica(e);
    if (this.foes.some(e => e.squillo && e.hp > 0)) { const b = l[Math.floor(caso(l[0].P.R) * l.length)]; b.st.appiccico = (b.st.appiccico || 0) + 1; }
    for (const b of l) b.nuovoTurno();
  }
}
