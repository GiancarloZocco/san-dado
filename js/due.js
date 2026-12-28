// La discesa in due: due personaggi contro gli stessi nemici, col motore di sempre. Ognuno ha il suo Scontro, i nemici e la regola del posto sono in comune.
// Una cosa per volta: tocca a uno dei due finché non passi all'altro, e quello che uno lascia lo trova l'altro sulla sua prima mossa.
import { Scontro, aggancia, peggiore, sciolto } from './motore.js';
import { NEMICI } from './nemici.js';
import { ARMI } from './armi.js';
import { PERSONAGGI } from './personaggi.js';
import { REGOLE } from './regole.js';
import { caso, uno } from './caso.js';
import { spazza } from './campanile.js';
import { pesa, luceTua, TRABOCCA } from './paradiso.js';
import { aggiornaMosse, aggiornaLoro } from './riapertura.js';
import { quanto } from './car.js';
import { LEGAMI_K, SUOI_K } from './coppia.js';
import { LEGAMI_S, SUOI_S } from './sarta.js';
import { LEGAMI_L, SUOI_L } from './lampionaio.js';
import { LEGAMI_Q, SUOI_Q } from './custode.js';

const zitta = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, enumerable: false, configurable: true });

// ================= LA COPPIA =================
// Cosa è di ognuno. Tutto il resto (mappa, monete, fiaschetta, porte, tempo...) è della coppia, e sta sul primo.
export const SUOI = new Set(('mae chi nome poi hp hpMax liv exp ruolo suoi arma mano incanto fatti forme doni cimeli innesti montati rifiutati presta note lanciate righe opere capolavoro costumi anime ' +
  'daSalire appena bottega arrivati ultimaC punta aspetto ricambio subentrato ripreso salvato punti daDare vitaCar zaino fusa _h _car uno').split(' '));
export function compagno(P1, dati) { // il secondo: di suo ha quello che è scritto qui sopra, e per il resto guarda il primo
  const io = {}; for (const k in dati) if (SUOI.has(k)) io[k] = dati[k]; zitta(io, 'uno', P1);
  return new Proxy(io, {
    get: (t, k) => typeof k === 'symbol' || k in t || SUOI.has(k) ? t[k] : P1[k],
    set(t, k, v) { if (SUOI.has(k)) t[k] = v; else P1[k] = v; return true; },
    has: (t, k) => k in t || typeof k === 'string' && !SUOI.has(k) && k in P1,
    deleteProperty(t, k) { if (SUOI.has(k)) delete t[k]; else delete P1[k]; return true; },
  });
}
export const radice = P => P?.uno || P; // quello che si salva
export const squadra = P => { const r = radice(P); return r.due ? [r, r.due] : [r]; };
export const davanti = P => { const r = radice(P); return r.due && r.davanti ? r.due : r; };
export const altro = P => { const r = radice(P); return r.due ? P === r ? r.due : r : null; };
export const legame = P => { const l = squadra(P).map(p => p.chi).sort().join('+'); return LEGAMI[l] || null; };

// Quello che ognuno lascia al compagno: vale sulla prima mossa di chi gioca dopo di lui, una volta per turno a testa.
// t(b): una riga. costo, danno: cambiano i numeri sulle carte. prima, dopo: succede intorno alla mossa. b è lo scontro di chi riceve
const L = REGOLE.due.lascia, z = b => Math.min(3, Math.floor((b.P.piano - 1) / 3)), G = (k, b) => L[k][0] + L[k][1] * z(b);
const sue = e => { const n = [...new Set(Object.values(NEMICI[e.id].mosse || {}).filter(m => m.t === 'att' || m.t === 'forte' || m.t === 'mal').map(m => m.n).filter(Boolean))].slice(0, 2); return n.length > 1 ? ` («${n.join('» e «')}»)` : ''; }; // come si chiamano le mosse che passano a chi resta
export const LASCIA = {
  garzone: { n: 'Spazio libero', g: 'fiato', br: () => '−1 Fiato', t: () => 'La prossima mossa costa 1 Fiato in meno.', costo: (b, c) => Math.max(0, c - 1) },
  diva: { n: 'Applauso', g: 'nota', br: () => `+${L.diva}% danni`, t: () => `La prossima mossa fa il ${L.diva}% di danni in più.`, danno: (b, n) => n * (1 + L.diva / 100) },
  dottore: { n: 'Flebo', g: 'cuore', br: b => `+${G('dottore', b)} vita`, t: b => `La prossima mossa ti ridà ${G('dottore', b)} punti vita. Quelli che non ti servono diventano Guardia.`, dopo(b) { const n = G('dottore', b), v = Math.min(n, b.P.hpMax - b.P.hp); if (v > 0) b.cura(v); if (n > v && !b.fine) b.dai(n - v); } },
  zolfo: { n: 'Miccia', g: 'brucia', br: b => `Brucia ${G('zolfo', b)}`, t: b => `Chi colpisci prende anche Brucia ${G('zolfo', b)}.`, dopo(b, a, i) { b.stato(b.ok(i), 'brucia', G('zolfo', b)); } },
  ctrlz: { n: 'Copia e incolla', g: 'eco', br: () => 'si ripete', t: () => `La prossima mossa si ripete da sola, al ${L.ctrlz}%.`, dopo(b, a, i) { b.ripeti(a, i, L.ctrlz / 100); } },
  tempera: { n: 'Mano di fondo', g: 'crepa', br: b => `Crepa ${G('tempera', b)}`, t: b => `Prima di colpire, il nemico prende Crepa ${G('tempera', b)}.`, prima(b, a, i) { b.stato(b.ok(i), 'crepa', G('tempera', b)); } },
};
for (const k in LASCIA) PERSONAGGI[k].lascia = LASCIA[k];
// Coppie con un legame tutto loro. La chiave sono i due nomi in ordine alfabetico; gli agganci sono quelli di sempre, e valgono per tutti e due
const B = REGOLE.due.legami, MALI = ['brucia', 'muffa', 'gelo', 'crepa'], gradino = (k, b) => B[k][0] + B[k][1] * z(b);
export const LEGAMI = {
  'ctrlz+diva': { n: 'Annulla tutto', t: `Una volta per scontro, se uno dei due sta per cadere l'altro lo riporta indietro, con un quinto della vita. E finché siete in piedi tutti e due fate il ${B.insieme}% di danni in più.`, h: {
    danno: (b, v, n) => b.altro ? n * (1 + B.insieme / 100) : n,
    morte(b) { const o = b.altro, P = b.P; if (P.hp > 0 || !o || b.g.annullato || o.g.annullato) return; b.g.annullato = 1; P.hp = Math.ceil(P.hpMax * B.annulla); b.evento({ t: 'rialzati', hp: P.hp, s: 'Annullato!' }); } } },
  'dottore+zolfo': { n: 'Dottori in due', t: `Ogni malanno che uno dei due mette a un nemico ridà ${B.dottori} punti vita all'altro. Fino a ${B.volte} volte per turno.`, h: {
    ammalato(b) { const o = b.altro; if (!o || (b.f.ricetta || 0) >= B.volte || o.P.hp >= o.P.hpMax) return; b.f.ricetta = (b.f.ricetta || 0) + 1; o.cura(B.dottori); } } },
  'ctrlz+zolfo': { n: 'Reazione a catena', t: `Se nello stesso turno usate la Tecnica tutti e due, la seconda fa il ${B.catena}% in più.`, h: { danno: (b, v, n, i, o) => o?.f === 'tecnica' && b.altro?.f.n_tecnica ? n * (1 + B.catena / 100) : n } },
  'ctrlz+dottore': { n: 'Assistenza tecnica', t: `A inizio turno, chi dei due è messo peggio prende Guardia: ${B.assistenza[0]}, e ${B.assistenza[1]} in più ogni tre piani.`, h: {
    inizioTurno(b) { const o = b.altro; if (!o) return; const q = b.P.hp / b.P.hpMax - o.P.hp / o.P.hpMax; if (q < 0 || q === 0 && !b.k) b.dai(gradino('assistenza', b)); } } },
  'ctrlz+tempera': { n: 'Faccio meglio io', t: `Come fratello e sorella: chi colpisce un nemico già colpito dall'altro in questo turno gli fa il ${B.gara}% in più.`, h: {
    danno: (b, v, n, i) => b.altro?.f.toccati?.[b.foes[i]?.uid] ? n * (1 + B.gara / 100) : n, colpito(b, v, i) { b.f.toccati = { ...b.f.toccati, [b.foes[i].uid]: 1 }; } } },
  'diva+tempera': { n: 'Dietro le quinte', t: 'Metà della Guardia che prende una va anche all\'altra.', h: { protetto(b, v, n) { b.altro?.passa(Math.floor(n / 2)); } } },
  'tempera+zolfo': { n: 'Pigmenti', t: 'Brucia, Muffa, Gelo e Crepa che mettete ai nemici valgono 1 in più.', h: Object.fromEntries(MALI.map(k => ['dai_' + k, (b, v, n) => n > 0 ? n + 1 : n])) },
  'dottore+tempera': { n: 'Anatomia', t: `Sapete dove colpire: i vostri colpi hanno il ${B.anatomia}% di probabilità in più di essere critici.`, h: { critico: (b, v, n) => n + B.anatomia / 100 } },
  'garzone+zolfo': { n: 'Poi chi pulisce?', t: 'Quando uno dei due stende un nemico, l\'altro prende 1 Fiato.', h: { ucciso(b) { if (!b.fine) b.altro?.respira(1); } } },
  'dottore+garzone': { n: 'Portantino', t: `Tutto quello che vi cura in combattimento vale il ${B.cure}% in più.`, h: { cura: (b, v, n) => n > 0 ? n * (1 + B.cure / 100) : n } },
  'ctrlz+garzone': { n: 'Spegni e riaccendi', t: 'I vostri Incanti si ricaricano un turno prima.', h: { ricarica: (b, v, n) => n - 1 } },
  'garzone+tempera': { n: 'Telo per terra', t: `Arrivate preparati: cominciate ogni scontro con ${B.telo} Guardia e 1 Fiato in più.`, h: { inizioScontro(b) { b.dai(B.telo + 2 * z(b)); b.g.fiatoExtra = (b.g.fiatoExtra || 0) + 1; } } },
};

Object.assign(LEGAMI, LEGAMI_K, LEGAMI_S); for (const k of [...SUOI_K, ...SUOI_S]) SUOI.add(k); // la Cartomante e l'Astrologo
for (const k of ['cartomante+diva', 'astrologo+diva']) delete LEGAMI[k]; // la Primadonna si lega solo con Ctrl+Z e con Tempera: è una scelta, non una dimenticanza

Object.assign(LEGAMI, LEGAMI_L); for (const k of SUOI_L) SUOI.add(k); // il Lampionaio

Object.assign(LEGAMI, LEGAMI_Q); for (const k of SUOI_Q) SUOI.add(k); // la Custode delle Chiavi

// ================= I BOSS DOPPI =================
// Le mosse che un boss può passare al compagno. "forte": quella che si passa quando uno prepara e l'altro colpisce; "sue": quelle che si tiene chi resta
const PASSA = {
  madre: 'schiaffo onda', sommelier: 'sciabolata sputa rotea', torchio: 'vinacce mosto', cecita: 'crollo artigli', cristallo: 'raggio schegge', colonia: 'picchiata morso nugolo',
  re: 'marea scettro', giudice: 'condanna martello arringa', pozzo: 'risucchio sputa', servizio: 'zuppiera cocci', pumone: 'morde radici', forno: 'fumo', maestro: 'fortissimo bacchetta ottoni', giostra: 'catene cavalli', fuochi: 'razzo petardi',
  ostesotto: 'vassoio giro', pressa: 'denti spreme', senzafondo: 'rotola risucchio lingua', campanona: 'rintocco batacchio martello', orologio: 'pendolata lunga corta', temporale: 'tromba grandine', buttafuori: 'spinta sgombera manate', coro: 'petto acuto canone', lampadina: 'ronza', aggiorna: 'serve quattro termini', recensore: 'forchetta stronca foto',
};
const nomeDi = id => NEMICI[id].n, basso = n => n.replace(/^(Il|Lo|La|I|Gli|Le|L'|Quello)(?=[ A-ZÀ-Ù])/, x => x.toLowerCase()), delDi = id => { const n = basso(nomeDi(id)); for (const [a, b] of [['il ', 'del '], ['lo ', 'dello '], ['la ', 'della '], ['i ', 'dei '], ['gli ', 'degli '], ['le ', 'delle '], ["l'", "dell'"]]) if (n.startsWith(a)) return b + n.slice(a.length); return 'di ' + n; }, mossaDi = (id, k) => { const m = NEMICI[id].mosse[k]; return typeof m.n === 'function' ? m.n(null, null) : m.n; };
const mosse = { passa: { n: (b, e) => `Prepara «${mossaDi(e.id, e.m.passa)}», ma la dà all'altro`, t: 'car', g: 8 } };
for (const id in PASSA) for (const k of PASSA[id].split(' ')) { const m = NEMICI[id].mosse[k]; mosse[id + '.' + k] = { ...m, di: id, n: `${typeof m.n === 'function' ? 'Mossa' : m.n}, come ${basso(nomeDi(id))}` }; }
zitta(NEMICI, 'coppia', { id: 'coppia', n: 'In coppia', mosse }); // non è un nemico: è il sacco delle mosse che si passano. Non compare in nessun elenco
const DUE = new Set('madre.onda re.marea cristallo.schegge temporale.grandine forno.fumo campanona.rimbomba fuochi.petardi maestro.piatti'.split(' ')); // queste prendono tutti e due
export const tutti = e => DUE.has(e.imp ? e.int : e.id + '.' + e.int);

// ================= LA VELOCITÀ =================
// In due si va uno alla volta, dal più svelto al più lento, eroi e nemici in un ordine solo. Un eroe va veloce quanto la sua Destrezza
const medie = {}, sortaDi = N => N.boss ? 'b' : N.elite ? 'e' : 'n', pesoDi = N => (N.hp[0] + N.hp[1]) / 2;
const media = N => { const k = N.z + sortaDi(N); if (medie[k]) return medie[k]; const l = Object.values(NEMICI).filter(x => x.hp && x.z === N.z && sortaDi(x) === sortaDi(N)).map(pesoDi); return medie[k] = l.reduce((a, b) => a + b, 0) / l.length; };
export const velEroe = P => quanto(P, 'des');
export const velNemico = (id, piano) => { const V = REGOLE.vel, N = NEMICI[id], q = N.hp ? V.scarto * Math.log2(media(N) / pesoDi(N)) : 0; return Math.max(1, Math.round(V.base + V.piano * (piano - 1) + Math.max(-V.massimo, Math.min(V.massimo, q)) + (V.suoi[id] || 0))); };

export const svelti = b => b.L || b.g.primo ? [] : b.foes.filter(e => e.hp > 0 && velNemico(e.id, b.P.piano) > velEroe(b.P)).sort((x, y) => velNemico(y.id, b.P.piano) - velNemico(x.id, b.P.piano)); // da soli: chi ti anticipa, solo al primo giro (dopo vi alternate comunque)

// ================= LO SCONTRO DI UNO DEI DUE =================
const POSTO = ['calore', 'banda', 'stal', 'campana', 'vento', 'rata', 'bilancia', 'furia', 'scia', 'tg'];
export class ScontroD extends Scontro {
  evento(o) { if (this.ev) { o.chi = this.k; this.ev.push(o); } }
  get altro() { const o = this.L?.bs[1 - this.k]; return o && o.fine !== 'perso' ? o : null; }
  aggiungi(id, muto) { const D = this.L; if (D?.doppio && !NEMICI[id].boss && D.foes.some(e => e.hp > 0 && !NEMICI[e.id].boss)) return { id, hp: 0, max: 1, guardia: 0, st: {}, m: {}, morto: true }; /* con due boss, di aiutanti ce ne sta uno solo */ if (D) this.g.uid = D.uid = Math.max(D.uid, this.g.uid || 0); const e = super.aggiungi(id, muto); if (D) D.uid = Math.max(D.uid, this.g.uid); return e; }
  // ---------- quello che ti ha lasciato il compagno ----------
  aiuto() { const s = this.scia; if (!s || s === this.P.chi || this.f.preso) return null; const d = PERSONAGGI[s]?.lascia; return d ? { chi: s, d } : null; }
  costo(a) { const c = super.costo(a), A = c < 99 && this.aiuto(); return A && A.d.costo ? A.d.costo(this, c, a) : c; }
  modifica(k, n, ...a) { n = super.modifica(k, n, ...a); if (k === 'danno') { const A = this.aiuto(); if (A?.d.danno) n = A.d.danno(this, n, a[0]); } return n; }
  usa(a, i = this.tg) {
    i = this.ok(i); if (i < 0 || !this.puo(a, i)) return false; const A = this.aiuto(); if (A) { this.evento({ t: 'aiuto', da: A.chi, i }); A.d.prima?.(this, a, i); }
    const r = super.usa(a, i); if (!r) return r; this.scia = this.P.chi;
    if (A) { this.f.preso = 1; if (!this.fine) A.d.dopo?.(this, a, i); this.f.preso = 1; } this.tg = this.ok(this.tg); this.L?.sblocca(this); return r;
  }
  dai(n) { const g = this.guardia; super.dai(n); const d = this.guardia - g; if (d > 0) this.chiama('protetto', d); }
  // ---------- uno alla volta ----------
  get mioTurno() { return !this.L || this.L.tocca === this.k; }
  puo(a, i = this.tg) { return this.mioTurno && super.puo(a, i); }
  combo(id) { const r = super.combo(id); this.L?.sblocca(this); return r; }
  respira(n) { if (this.L && !this.mioTurno && n > 0) { this.g.fiatoExtra = (this.g.fiatoExtra || 0) + n; return; } super.respira(n); } // il Fiato che arriva mentre aspetti lo trovi al tuo turno
  passa(n) { if (n <= 0 || this.fine) return; this.guardia += n; this.evento({ t: 'guardia', n, tot: this.guardia }); } // Guardia che arriva dal compagno: così com'è, senza rimbalzare
  vista(a, i) { const A = this.aiuto(); if (!A?.d.prima || i < 0) return this; const c = this.copia(); A.d.prima(c, a, i); return c; } // per i numeri sulle carte: com'è il nemico un attimo prima del colpo
  // ---------- nemici in comune ----------
  muore(i, o) { super.muore(i, o); if (this.fine === 'vinto') this.L?.vinta(this); else if (this.L && this.foes[i].morto) this.L.caduto(this.foes[i], this); }
  quasiMorto() { super.quasiMorto(); if (this.fine === 'perso') this.L?.cade(this); }
  pianifica(e) { if (this.L) this.L.pianifica(e, this); else super.pianifica(e); }
  previsto(e) { const b = this.L?.bs[e.ber]; return Scontro.prototype.previsto.call(b && b.fine !== 'perso' ? b : this, e); }
  fineTurno() { if (!this.L) super.fineTurno(); else if (this.mioTurno) this.L.passaTurno(this); }
  peggio() { return peggiore(Math.min(...(this.L?.vivi() || [this]).map(b => b.P.hp / b.P.hpMax)), this.foes); }
  copia() { const D = this.L.copia(); D.tocca = this.k; return D.bs[this.k]; } // le anteprime si fanno anche mentre aspetti
}
for (const k of POSTO) Object.defineProperty(ScontroD.prototype, k, { configurable: true, get() { return this.muto ? undefined : (this.L || this)['_' + k]; }, set(v) { if (!this.muto) (this.L || this)['_' + k] = v; } }); // la regola del posto è una sola per tutti e due

export class Lotta {
  constructor(o = {}) { Object.assign(this, { foes: [], bs: {}, uid: 0, turno: 1, tipo: 'normale', scala: 1, morso: 1, _tg: 0 }, o); zitta(this, 'ev', []); }
  static nuova(eroi, ids, o = {}) {
    const D = new Lotta({ tipo: o.tipo || 'normale', scala: o.scala || 1, morso: o.morso || 1 });
    if (o.furia) D._furia = o.furia + 2; if (o.calore != null) D._calore = o.calore; if (o.banda) D._banda = { k: null, fr: [], p: 0, f: 0 }; if (o.stal) D._stal = { i: -1 }; if (o.campana) D._campana = { n: 0 }; if (o.vento) D._vento = { n: 0 }; if (o.rata) D._rata = { a: '', f: 1 }; if (o.bilancia) D._bilancia = { p: 0 }; if (o.nuovo) D.nuovo = 1;
    if (o.tipo === 'boss' && ids.length > 1 && ids.every(id => NEMICI[id].boss)) D.doppio = 1; eroi.forEach((P, k) => D.siede(k, P)); const l = D.vivi(); for (const id of ids) l[0].aggiungi(id, true);
    for (const b of l) { ARMI[b.P.arma.id].ini?.(b); b.chiama('inizioScontro'); if (o.sorpresa === 'mia') b.g.fiatoExtra = 1; }
    D.svelti = o.sorpresa || ''; if (o.sorpresa === 'loro') { l[0].dici('Vi hanno preso alle spalle!'); for (const b of l) b.g.fiatoExtra = -1; } D.pianificaTutti(); D.primo = 1; D.ordina(); for (const b of l) b.fiato = 3; return D; // il primo passo lo fa chi apre lo scontro, con avanti(): così si vede
  }
  static riprendi(d, eroi) { const D = new Lotta({ ...d, bs: {} }); for (const k in d.bs) D.siede(+k, eroi[k], d.bs[k]); if (!D.ordine) { D.svelti = ''; D.ordina(); } return D; }
  siede(k, P, dati) {
    if (!dati) P.presta = null; aggancia(P); lega(P); const b = new ScontroD(P); zitta(b, 'L', this); zitta(b, 'muto', 0); b.ev = this.ev; b.k = k; b.foes = this.foes; b.tipo = this.tipo; b.scala = this.scala; b.morso = this.morso;
    if (dati) { const { foes, ...q } = dati; Object.assign(b, q); } else { b.g = { azioni: 0, colpi: 0, topi: 0, eco: [], canna: 0, carica: 0, occhio: 0, corrente: 0, colpiti: 0, mano: 0 }; if (this.nuovo) b.ver = { colpo: 1, tecnica: 1, mano: 1 }; }
    this.bs[k] = b; return b;
  }
  toJSON() { return { ...this, bs: Object.fromEntries(Object.entries(this.bs).map(([k, b]) => { const { foes, ...q } = b; return [k, q]; })) }; } // i nemici si salvano una volta sola
  copia() { // per le anteprime e per il bot: tutti e due, con gli stessi nemici copiati una volta
    const { bs, foes, ...r } = this, D = new Lotta({ ...r, bs: {}, foes: foes.map(e => ({ ...e, st: { ...e.st }, m: { ...e.m } })) }); D.ev = null; const P0 = bs[0].P, R = { s: P0.R.s }, stat = { ...P0.stat };
    for (const k in bs) {
      const a = bs[k], P2 = Object.assign({}, a.P.uno, a.P); P2.fatti = null; P2.R = R; P2.stat = stat; zitta(P2, '_h', a.P._h); if (a.P._car) zitta(P2, '_car', a.P._car); const b = new ScontroD(P2); zitta(b, 'L', D); zitta(b, 'muto', 0); b.ev = null;
      for (const q in a) { const v = a[q]; if (q === 'foes') b.foes = D.foes; else if (q === 'f') b.f = sciolto({ su: {}, dadi: [], ...v }); else if (q === 'g') b.g = sciolto({ eco: [], ...v }); else if (q === 'st') b.st = { ...v }; else b[q] = v; }
      D.bs[k] = b;
    }
    return D;
  }
  vivi() { return Object.values(this.bs).filter(b => b.fine !== 'perso'); }
  get fine() { const l = this.vivi(); return !l.length ? 'perso' : l.some(b => b.fine === 'vinto') ? 'vinto' : null; }
  vinta(da) { for (const b of this.vivi()) if (b !== da && !b.fine) { b.fine = 'vinto'; b.chiama('vinto'); } }
  cade(b) { if (this._scia === b.P.chi) this._scia = null; const o = this.vivi()[0]; if (!o) return; b.evento({ t: 'aterra' }); for (const e of this.foes) if (e.ber === b.k) e.ber = o.k; }
  // ---------- chi colpisce chi ----------
  mira(e) { // un po' per uno: chi ha già qualcuno addosso è meno cercato
    const l = this.vivi(); if (l.length < 2) { if (l[0]) e.ber = l[0].k; return; } const w = l.map(b => 1 / (1 + 2 * this.foes.filter(x => x !== e && x.hp > 0 && x.ber === b.k && x.giro === this.turno).length)); e.ber = l[caso(l[0].P.R) * (w[0] + w[1]) < w[0] ? 0 : 1].k; e.giro = this.turno;
  }
  bersaglio(e) { const b = this.bs[e.ber]; if (b && b.fine !== 'perso') return b; this.mira(e); return this.bs[e.ber]; }
  pianifica(e, da) { if (e.ber == null) this.mira(e); e.imp = null; const b = this.bersaglio(e) || da; Scontro.prototype.pianifica.call(b, e); }
  pianificaTutti() { for (const e of this.foes) if (e.hp > 0) e.ber = null; for (const e of this.foes) if (e.hp > 0) this.pianifica(e, this.vivi()[0]); if (this.doppio) this.mischia(); }
  // ---------- i boss doppi ----------
  mischia() {
    const T = REGOLE.due.boss, v = this.foes.filter(e => e.hp > 0 && PASSA[e.id] && NEMICI[e.id].boss), libero = e => { const M = NEMICI[e.id].mosse, m = M[e.int], p = M[e.m.ult2]; return e.imp || (m && (m.t === 'att' || m.t === 'mal') && p?.t !== 'car'); }, b0 = this.vivi()[0], segno = e => b0.evento({ t: 'intento', i: this.foes.indexOf(e), k: e.int });
    if (v.length === 2) { // uno prepara la sua mossa forte, e la tira l'altro
      if (this.turno < T.dal || this.turno < (this.poi || 0) || !v.every(libero)) return; this.poi = this.turno + T.ogni; this.chi = 1 - (this.chi ?? 1); const p = v[this.chi], c = v[1 - this.chi], k = PASSA[p.id].split(' ')[0];
      p.m.passa = k; p.imp = 'coppia'; p.int = 'passa'; c.imp = 'coppia'; c.int = p.id + '.' + k; segno(p); segno(c);
    } else if (v.length === 1 && v[0].m.erede && this.turno % 2 && libero(v[0])) { const e = v[0]; e.imp = 'coppia'; e.int = e.m.erede + '.' + uno(b0.P.R, PASSA[e.m.erede].split(' ')); segno(e); }
  }
  caduto(e, b) { // se cade uno dei due boss, l'altro si prende le sue mosse e si infuria
    if (!this.doppio || !NEMICI[e.id].boss || e.pianto) return; e.pianto = 1; const o = this.foes.find(x => x !== e && x.hp > 0 && NEMICI[x.id].boss); if (!o) return; const T = REGOLE.due.boss;
    o.m.erede = e.id; b.evento({ t: 'fase', s: `${nomeDi(o.id)} non ci sta`, d: `Si prende le mosse ${delDi(e.id)}${sue(e)}, e si infuria.`, fx: 'boss' }); b.potenzia(o, 'forza', Math.max(1, Math.round(this.morso * T.rabbia)));
    if (o.imp === 'coppia') { o.imp = null; this.pianifica(o, b); }
  }
  // ---------- il giro ----------
  // Ogni giro si mettono in fila eroi e nemici, dal più svelto. «passo» dice a che punto siamo, «tocca» quale eroe può muovere (-1: nessuno)
  ordina() {
    const l = this.vivi(), piano = l[0]?.P.piano || 1, S = this.primo ? this.svelti : '', q = [...l.map(b => ({ q: 'h' + b.k, v: velEroe(b.P) + (S === 'mia' ? 99 : 0), o: b.k })), ...this.foes.filter(e => e.hp > 0).map(e => ({ q: 'n' + e.uid, v: velNemico(e.id, piano) + (S === 'loro' ? 99 : 0), o: 9 + this.foes.indexOf(e) }))].sort((x, y) => y.v - x.v || x.o - y.o); // a pari velocità passa prima l'eroe
    if (this.doppio && q[0].q[0] === 'n') { const j = q.findIndex(x => x.q[0] === 'h'); q.unshift(...q.splice(j, 1)); } // due boss preparano insieme: prima uno di voi deve poterlo vedere
    this.ordine = q.map(x => x.q); this.passo = -1; this.tocca = -1; this.aperto = 0;
  }
  avanti() { // va avanti finché non tocca a un eroe, o finché è finita
    for (let n = 0; n < 99 && !this.fine; n++) {
      this.tocca = -1; if (++this.passo >= this.ordine.length) { this.fineGiro(); if (this.fine) return; continue; } const q = this.ordine[this.passo], u = +q.slice(1);
      if (q[0] === 'n') { const e = this.foes.find(x => x.uid === u); if (e && e.hp > 0) { this.segnaPasso(); this.muove(e); } continue; }
      const b = this.bs[u]; if (!b || b.fine === 'perso') continue; this.tocca = b.k; this.ora = b.k; this.segnaPasso(); b.muto = this.aperto ? 1 : 0; this.aperto = 1; b.nuovoTurno(!!this.primo); b.muto = 0; if (b.fine === 'perso') continue; return;
    }
  }
  segnaPasso() { this.vivi()[0]?.evento({ t: 'passo', p: this.passo, l: this.ordine, q: this.ordine[this.passo], g: this.turno }); }
  sblocca(b) { if (b.fine === 'perso' && this.tocca === b.k && this.ev && !this.fine) this.avanti(); } // è caduto nel suo turno: si va avanti
  passaTurno(b) { // un eroe ha finito
    if (this.fine) return; b.evento({ t: 'fineTurno' }); if (this._vento) spazza(b); b.chiama('fineTurno'); if (!b.fine) b.morsi(); if (this.fine) return;
    b.st.forza = b.st.forzaFissa || 0; if (b.st.debole > 0) b.st.debole--; if (b.st.buio > 0) b.st.buio--; this.avanti();
  }
  muove(e) { // tocca a un nemico: prima i suoi malanni, poi la sua mossa, poi pensa alla prossima, così la vedi in tempo
    let b = this.bersaglio(e); if (!b) return; const l = this.vivi(), i = this.foes.indexOf(e); (l.find(x => x.P._h.restaBrucia || x.P._h.bruciato) || b).scatta(e); if (this.fine || e.hp <= 0) return;
    if (!NEMICI[e.id].tiene) e.guardia = 0; b = this.bersaglio(e);
    if (e.st.congelato || e.st.stordito) { b.evento({ t: 'salta', i, k: e.st.congelato ? 'congelato' : 'stordito' }); if (e.st.congelato) e.m.sgelo = this.turno + REGOLE.gelo.fermo[NEMICI[e.id].boss ? 1 : 0]; e.st.congelato = 0; e.st.stordito = 0; e.m.fatto = null; NEMICI[e.id].interrotto?.(b, e); }
    else {
      const anche = tutti(e), m = b.mossa(e); b.agisci(e, i);
      if (anche && m) for (const c of this.vivi()) if (c !== b && e.hp > 0) { const x = typeof m.x === 'function' ? m.x(c, e) : m.x || 1; if (m.d != null) for (let q = 0; q < x && c.fine !== 'perso' && e.hp > 0; q++) c.subisci(typeof m.d === 'function' ? m.d(c, e) : m.d, e, m); if (c.fine !== 'perso' && m.fx && m.t === 'mal') m.fx(c, e, i, 1); }
    }
    if (this.fine || e.hp <= 0) return; if (e.st.debole > 0) e.st.debole--; const t = this.vivi().map(x => [x, x.turno]); for (const [x] of t) x.turno = this.turno; e.ber = null; this.pianifica(e, this.vivi()[0]); for (const [x, n] of t) x.turno = n; // la sceglie come se il giro fosse finito
  }
  fineGiro() { // hanno mosso tutti: i malanni degli eroi, la regola del posto, e si ricomincia
    let l = this.vivi(); if (this.fine) return; const a = l[0];
    if (this._bilancia) { const p = Math.abs(this._bilancia.p), chi = l.find(b => b.f.azioni > 0) || a; pesa(chi); if (chi.f.pari) for (const b of l) b.f.pari = 1; if (p >= TRABOCCA && chi.f.azioni > 0) for (const b of l) if (b !== chi) b.subisci(luceTua(b), null); if (this.fine) return; }
    if (this.nuovo) { for (const b of l) aggiornaMosse(b); aggiornaLoro(l.find(b => b.k === this.ora) || a); }
    l = this.vivi(); if (this._stal && l.length) { (l.find(b => b.k === this.ora) || l[0]).crolla(); if (this.fine) return; }
    l = this.vivi(); if (this._campana?.n === 3 && l.length) { l.sort((x, y) => x.P.hp / x.P.hpMax - y.P.hp / y.P.hpMax)[0].rintocca(); if (this.fine) return; }
    l = this.vivi(); if (this._calore != null && l.length) { l[0].scalda(1); if (this._calore >= 6 && !this.foes.some(e => e.hp > 0 && NEMICI[e.id].mangia)) { l[0].apreForno(); if (!this.fine) for (const b of l.slice(1)) b.subisci(Math.round(5 * b.morso), null); } if (this.fine) return; }
    l = this.vivi();
    if (this._furia && this.turno > this._furia) { if (this.turno === this._furia + 1) l[0].dici('I nemici si infuriano!'); for (const e of this.foes) if (e.hp > 0) l[0].potenzia(e, 'forza', Math.max(1, Math.round(this.morso * 0.7))); }
    if (this.fine) return; { const v = this.vivi(); (v.find(b => b.P._h.restaBagnato) || v[0])?.asciuga(); }
    for (const b of this.vivi()) { if (b.st.brucia > 0) { const n = b.st.brucia; b.st.brucia = Math.floor(n / 2); b.malanno('brucia', n); } if (b.st.muffa > 0 && !b.fine) { const n = b.st.muffa; b.st.muffa--; b.malanno('muffa', n); } if (b.st.crepa > 0) b.st.crepa--; }
    if (this.fine) return; this.turno++; this.primo = 0; for (const e of this.foes) if (e.hp > 0 && !e.int) this.pianifica(e, this.vivi()[0]); if (this.doppio) this.mischia(); this.ordina();
  }
}
const lega = P => { const D = legame(P); if (D?.h) for (const k in D.h) (P._h[k] ||= []).push({ fn: D.h[k], v: 0, id: 'legame' }); };
