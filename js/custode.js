// La Custode delle Chiavi: come funziona, le sue armi, le mancine, i ruoli e i legami. Le parole stanno in custode_testi.js, quello che si vede in custode_vista.js.
// Ogni Colpo dà un giro di chiave al nemico. All'ultimo giro la mossa che ha in testa si chiude: ne fa subito un'altra, e quella non la può più usare. Quando ci riprova sbatte la testa.
// e.m.chiuse: le mosse chiuse di un nemico, una stringa «mazzata spinta». e.m.testa: quante volte ci ha riprovato. e.st.serra: quanti giri mancano. e.st.chiusa: quante ne ha chiuse.
import { REGOLE } from './regole.js';
import { accendi as stella, legati } from './coppia.js';
import { cuci } from './sarta.js';
import { metti } from './lampionaio.js';

const C = { f: 'colpo' }, T = { f: 'tecnica' }, D = { f: 'dono' };
const A = (b, n) => b ? b.a(n) : Math.round(n), Q = (b, n) => b ? b.m(n) : Math.round(n), K = () => REGOLE.custode;
const N = (r, k, g) => { const [a, b] = REGOLE.ruoli[r][k]; return Math.floor(a + b * g); };
const capo = (b, e) => b.tipo === 'boss' && b.foes.every(x => x === e || x.max <= e.max), zona = P => Math.floor(((P?.piano || 1) - 1) / 3), uno = (b, l) => l[Math.floor(b.caso() * l.length)];
const lei = b => b.P.chi === 'custode' ? b : b.L ? Object.values(b.L.bs).find(x => x.P.chi === 'custode' && x.fine !== 'perso') || null : null; // in due le chiavi le ha lei, ma una mossa chiusa è chiusa per tutti
export const conLei = P => { const r = P?.uno || P; return !!r && (r.chi === 'custode' || r.due?.chi === 'custode'); };

// ================= LE MOSSE CHIUSE =================
let NEM = {}, SUE = {}; // tutti i nemici, e le mosse che ognuno può scegliere quando vuole: li passa cervello.js, che li conosce
export const conosci = (nemici, scelte) => { NEM = nemici; SUE = scelte; };
const ALTRE = { // chi non è nell'elenco di cervello.js perché vive di una regola sua: che cosa fa quando trova chiuso
  aceto: 'schizza', trappola: 'pizzica', pepita: 'corre', pumo: 'chiuso', capasone: 'aspetta', pignata: 'sobbolle', palloncino: 'rimbalza', cucu: 'ticchetta', dannato: 'spinge ansima', riffa: 'pentole bambola ritenta', giostra: 'cavalli specchi vuoto organetto',
  campanona: 'rintocco batacchio martello', orologio: 'lunga corta tempo', temporale: 'grandine acquazzone', ostesotto: 'vassoio giro mancia', pressa: 'spreme schizzo', senzafondo: 'rotola gorgo', coro: 'acuto canone ninna stonata', lampadina: 'scalda sfarfalla ronza',
};
const MAI = new Set('fuochi.ricarica fuochi.finale orologio.inceppa lampadina.cambia cristallo.ricresce'.split(' ')); // queste tengono in piedi la loro regola: non si chiudono
export const lista = e => e.m?.chiuse ? e.m.chiuse.split(' ') : [];
export const chiusa = (e, k = e.int) => !!k && !e.imp && !!e.m.chiuse && lista(e).includes(k); // e.imp: la mossa passata da un altro boss non è sua, e non si chiude
const nome = (b, e, k) => { if (NEM[e.id]?.paravento && !b.senzaVelo) return 'la mossa coperta'; const n = NEM[e.id]?.mosse[k]?.n; return typeof n === 'function' ? n(b, e) : n || ''; };
export const nomiChiusi = (b, e) => lista(e).map(k => nome(b, e, k));
const sceglie = e => SUE[e.id] || ALTRE[e.id]?.split(' ') || [];
export function siChiude(b, e, k = e.int) { // i cambi di fase e le mosse in prestito no
  if (!k || e.imp || k === 'x_maniglia' || chiusa(e, k)) return false; const m = NEM[e.id]?.mosse[k]; if (!m || MAI.has(e.id + '.' + k)) return false;
  return m.t !== 'pot' && m.t !== 'evo' || sceglie(e).some(x => (typeof x === 'string' ? x : x[0]) === k);
}
function altra(b, e, via) { // un'altra delle sue, fra quelle aperte. Se sono tutte chiuse scuote la maniglia
  const l = (NEM[e.id].libere?.(b, e) || sceglie(e)).map(x => typeof x === 'string' ? x : x[1](b, e) ? x[0] : null).filter(k => k && NEM[e.id].mosse[k] && k !== via && !chiusa(e, k)); return l.length ? uno(b, l) : 'x_maniglia';
}
export function riprova(b, e, k) { // ha scelto una mossa: se è chiusa ci sbatte la testa, e ne fa un'altra
  if (!chiusa(e, k)) return k; e.m.testa = (e.m.testa || 0) + 1; return altra(b, e, k);
}
export const rimedia = (b, e) => { if (chiusa(e)) { const k = altra(b, e, e.int); e.int = k; e.m.ult = k; } }; // per chi cambia idea da solo, un attimo prima di muoversi
export const quante = b => 1 + (b.P.arma.id === 'catenaccio' ? 1 : 0) + (b.ha('catenella') ? 1 : 0); // quante mosse chiuse può avere un nemico
export const giriDi = (b, e) => Math.max(1, K().giri[NEM[e.id]?.boss ? 2 : NEM[e.id]?.elite ? 1 : 0] - (b.ha('cardini') ? 1 : 0));
const mancano = (b, e) => e.st.serra > 0 ? e.st.serra : giriDi(b, e), pieno = (b, e) => lista(e).length >= quante(b);
export const testaDi = b => b.a(K().testa[b.L ? 1 : 0]); // quanto fa male una testata
export const chiusi = b => b.vivi().filter(i => b.foes[i].m.chiuse), totChiuse = b => b.vivi().reduce((s, i) => s + lista(b.foes[i]).length, 0);

export function riapri(b, i, quali) { // tutte, o solo le più vecchie
  const e = b.foes[i], l = e ? lista(e) : []; if (!l.length) return 0; const via = l.splice(0, quali || l.length); e.m.chiuse = l.join(' '); e.st.chiusa = l.length; e.st.serra = 0;
  b.evento({ t: 'riapre', i, n: via.length, st: { chiusa: l.length, serra: 0 } }); (lei(b) || b).chiama('riapre', i, via.length); return via.length;
}
export function chiudi(b0, i) { // chiude la mossa che il nemico ha in testa adesso. Se ne ha già quante può, si riapre la più vecchia
  const b = lei(b0) || b0, e = b.foes[i]; if (b.fine || !e || e.hp <= 0) return false; const k = e.int;
  if (!siChiude(b, e)) { if (!pieno(b, e)) e.st.serra = 1; b.evento({ t: 'nonchiude', i, st: { serra: e.st.serra || 0 }, presta: !!e.imp }); return false; }
  const l = lista(e), m = NEM[e.id].mosse[k]; if (l.length >= quante(b)) riapri(b, i, l.length - quante(b) + 1);
  e.m.chiuse = [...lista(e), k].join(' '); e.st.chiusa = lista(e).length; e.st.serra = 0; if (m.t === 'car') NEM[e.id].interrotto?.(b, e); const n = nome(b, e, k), q = altra(b, e, k); e.int = q; e.m.ult = q;
  b.evento({ t: 'chiude', i, n, k: q, st: { chiusa: e.st.chiusa, serra: 0 } }); b.evento({ t: 'intento', i, k: q }); NEM[e.id].scelta?.(b, e);
  const c = lei(b); if (c) c.P.chiuse = (c.P.chiuse || 0) + 1; b.f.chiuse = (b.f.chiuse || 0) + 1; b.chiama('chiude', i, k, m); return true;
}
export function gira(b0, i, n = 1) { // un giro di chiave
  const b = lei(b0) || b0, e = b.foes[i]; if (b.fine || !e || e.hp <= 0 || pieno(b, e)) return; if (b.ha('passepartout') && !b.g.passe) { b.g.passe = 1; n = 9; }
  const r = mancano(b, e) - n; if (r <= 0) return void chiudi(b, i); e.st.serra = r; b.evento({ t: 'giro', i, st: { serra: r } });
}
export const CHIAVI_H = {
  colpo(b, v, i) { if (b.f.att === 'colpo' && !b.inEco) gira(b, i); },
  inizioTurno(b) { // chi ci ha riprovato ha già scelto un'altra mossa: adesso gli fa male la testa
    for (const i of b.vivi()) { const e = b.foes[i]; if (b.fine || !e.m.testa || e.hp <= 0) continue; e.m.testa = 0; b.evento({ t: 'testata', i }); b.colpisci(i, testaDi(b), D); if (b.fine) return; b.chiama('sbatte', i); if (b.P.forme?.includes('blindata') && !e.m.tonto && e.hp > 0) { e.m.tonto = 1; b.stordisci(i); } }
  },
  chiude(b, v, i) { if (b.ha('cartello') && !b.f.torno) { b.f.torno = 1; b.respira(1); } },
  sbatte(b, v, i) { if (b.ha('fermaporta')) { b.dai(4); if (b.foes[i].hp > 0) b.stato(i, 'debole', 1); } },
};
const prende = (b, i, n = 1) => { const e = b.foes[i]; if (!e || pieno(b, e) || mancano(b, e) - n > 0 && !(b.ha('passepartout') && !b.g.passe)) return ''; return siChiude(b, e) ? `chiude «${nome(b, e, e.int)}»` : 'questa non si chiude'; }; // che cosa succede se il giro è l'ultimo
const dice = (b, e) => { const s = siChiude(b, e) ? `chiude «${nome(b, e, e.int)}»` : 'questa non si chiude'; return { s, poi: s }; }; // poi: la riga che resta sulla carta della Tecnica anche con l'anteprima
const SPIEGA = () => 'Poi il nemico prende un giro di chiave.';

// ================= FUORI DAGLI SCONTRI =================
export const spinta = P => conLei(P) ? K().porte : 0; // le due porte a fine piano si aprono più spesso
export const forzierePieno = P => conLei(P) ? ((P.uno || P).arma?.id === 'ultimachiave' || (P.uno || P).due?.arma?.id === 'ultimachiave' ? 1 : K().forziere) : null;
export function svela(P) { const m = P.mappa; if (!conLei(P) || !m) return; for (const c of m.cose) if (c.t === 'forziere') m.visto[c.y * m.w + c.x] = 1; m.c.forEach((v, i) => { if (v === 2) m.visto[i] = 1; }); } // forzieri e muri finti: lei le porte le sente

// ================= LE ARMI =================
const mescolate = b => { const l = ['f', 'o', 'p']; for (let i = 2; i > 0; i--) { const j = Math.floor(b.caso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.join(''); };
export const inCima = b => b?.g?.chiavi?.[0] || 'f'; // la chiave che sta per pescare: si vede sempre
export const CHIAVI = { f: ['Chiave di ferro', 'ferro'], o: ['Chiave d\'ottone', 'ottone'], p: ['Chiave piccola', 'piccola'] };
const CK = b => ({ f: b.a(9) + (b.mod('ferrob') ? b.a(3) : 0), o: b.a(6), p: b.a(6) })[inCima(b)], anelli = b => b?.mod('maglie') ? 8 : 5, corridoio = b => b?.mod('novanta') ? 14 : 9;
const catena = b => Math.min(anelli(b), totChiuse(b));
export const ARMI_Q = {
  portachiavi: {
    di: 'custode', tipo: 'chiavi', r: 0, n: 'Tutte le chiavi', proc: 0.9, pc: 0.7, stile: 'Sono novantuno. Quella giusta è sempre l\'ultima.', ini(b) { b.g.chiavi = mescolate(b); },
    colpo: { n: 'Pesca una chiave', uno: 1, c: 1, m: (b, i) => { const k = inCima(b); return { d: b.stima(i, CK(b), 'colpo'), g: k === 'o' ? b.a(b.mod('ottoneb') ? 9 : 5) : 0, gl: ['k' + k], s: k === 'p' ? 'un giro in più' : '' }; }, t: b => `Peschi una chiave a caso, ma vedi sempre qual è la prossima. Di ferro: ${A(b, 9)} danni. D'ottone: ${A(b, 6)} danni e ${A(b, 5)} Guardia. Piccola: ${A(b, 6)} danni e un giro in più. ${SPIEGA(b)}`,
      usa(b, i) { const k = b.inEco ? 'f' : inCima(b); b.colpisci(i, b.inEco ? b.a(9) : CK(b), C); if (b.inEco) return; if (k === 'o') b.dai(b.a(b.mod('ottoneb') ? 9 : 5)); if (k === 'p') gira(b, i, b.mod('lima5') ? 2 : 1); b.g.chiavi = (b.g.chiavi || '').slice(1) || mescolate(b); b.evento({ t: 'pesca5', k: b.g.chiavi }); } },
    tecnica: { n: 'Chiudi a chiave', uno: 1, c: b => b.mod('fiato5') ? 0 : 1, unaVolta: true, m: (b, i) => { const e = b.foes[i], v = pieno(b, e) && siChiude(b, e); return { d: b.stima(i, b.a(9) + (v ? b.a(7) : 0), 'tecnica'), gl: ['chiusa'], ...dice(b, e) }; }, t: b => `${A(b, 9)} danni, e la mossa che il nemico sta per fare si chiude subito. Se ne aveva già una chiusa, quella si riapre e gli arriva in faccia: altri ${A(b, 7)} danni.`,
      usa(b, i) { const e = b.foes[i], v = !b.inEco && pieno(b, e) && siChiude(b, e); if (!b.inEco) chiudi(b, i); b.colpisci(i, b.a(9) + (v ? b.a(7) : 0), T); } },
    tecnica2: { n: 'Fai tintinnare il mazzo', c: 1, unaVolta: true, m: b => ({ d: b.stima(b.ok(b.tg), b.a(13), 'tecnica'), tutti: 1, g: b.a(8), gl: ['serra'], poi: 'un giro a tutti' }), t: b => `Le agiti tutte insieme: ${A(b, 13)} danni a tutti i nemici, e un giro di chiave a ognuno. Si girano tutti a guardare, e tu prendi ${A(b, 8)} Guardia.`, usa(b) { b.evento({ t: 'tintinna' }); b.tutti(b.a(13), T); if (!b.fine) b.dai(b.a(8)); if (!b.inEco) for (const i of b.vivi()) gira(b, i); } },
    mod: {
      ferrob: { n: 'Ferro battuto', t: 'La chiave di ferro fa più male.' },
      ottoneb: { n: 'Ottone lucido', t: 'La chiave d\'ottone dà quasi il doppio della Guardia.' },
      lima5: { n: 'Lima da unghie', t: 'La chiave piccola dà due giri in più invece di uno.' },
      fiato5: { t1: 1, n: 'Mano sicura', t: 'Chiudi a chiave è gratis.' },
    },
  },
  maestra: {
    di: 'custode', tipo: 'chiavi', r: 1, n: 'Chiave maestra', proc: 0.9, pc: 0.8, stile: 'Apre tutto. Anche quello che stavano per farti.',
    colpo: { n: 'Testa di chiave', uno: 1, c: 1, d: (b, i) => b.a(7) + (b.foes[i]?.m.chiuse ? b.a(3) : 0), m: (b, i) => ({ d: b.stima(i, ARMI_Q.maestra.colpo.d(b, i), 'colpo'), s: b.foes[i]?.guardia ? 'via la Guardia' : '' }), t: b => `Prima apri la Guardia del nemico, e gliela togli tutta. Poi ${A(b, 7)} danni, e ${A(b, 3)} in più se ha una mossa chiusa. ${SPIEGA(b)}`, usa(b, i) { scopre(b, i); b.colpisci(i, this.d(b, i), C); } },
    tecnica: { n: 'Spalanca', uno: 1, c: b => b.mod('fiato5') ? 0 : 1, unaVolta: true, d: (b, i) => b.foes[i]?.m.chiuse ? b.a(24) : b.a(10), m: (b, i) => ({ d: b.stima(i, ARMI_Q.maestra.tecnica.d(b, i), 'tecnica'), s: b.foes[i]?.m.chiuse ? 'riapre' : 'niente da aprire', poi: b.foes[i]?.m.chiuse ? 'riapre' : '' }), t: b => `Apri di colpo la mossa chiusa del nemico, e quello che c'era dentro gli cade addosso: ${A(b, 24)} danni. Se non ne ha, ${A(b, 10)}. La serratura poi si può richiudere.`,
      usa(b, i) { const n = this.d(b, i), si = !!b.foes[i].m.chiuse; if (si && !b.inEco) riapri(b, i); b.colpisci(i, n, T); if (si && b.mod('leva5')) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.round(n / 2), T); if (si && b.mod('unto5') && !b.inEco && b.foes[i].hp > 0) gira(b, i); } },
    tecnica2: { n: 'Giro di vite', c: 1, unaVolta: true, m: b => { const l = chiusi(b); return { d: l.length ? b.stima(l.includes(b.tg) ? b.tg : l[0], b.a(22), 'tecnica') : 0, x: Math.max(1, l.length), g: b.a(5) * l.length, s: l.length < b.nVivi() ? 'due giri agli altri' : '', poi: l.length < b.nVivi() ? 'due giri agli altri' : '' }; }, t: b => `Chi ha una mossa chiusa prende ${A(b, 22)} danni e la tiene chiusa, e ognuno di loro ti dà ${A(b, 5)} Guardia. Gli altri prendono due giri di chiave.`, usa(b) { const l = chiusi(b); for (const i of l) b.colpisci(i, b.a(22), T); if (!b.fine && l.length) b.dai(b.a(5) * l.length); if (!b.inEco) for (const i of b.vivi()) if (!l.includes(i)) gira(b, i, 2); } },
    mod: {
      leva5: { n: 'Fa leva', t: 'Quando Spalanca riapre una mossa, anche gli altri nemici prendono metà dei danni.' },
      unto5: { n: 'Unta di fresco', t: 'Dopo Spalanca la serratura fa subito un giro.' },
      peso5: { n: 'Un chilo e due', t: 'Ogni mossa che chiudi ti dà 5 Guardia.' },
      fiato5: { t1: 1, n: 'Mano sicura', t: 'Spalanca è gratis.' },
    },
    h: { chiude(b) { if (b.mod('peso5')) b.dai(5); } },
  },
  catenaccio: {
    di: 'custode', tipo: 'chiavi', r: 2, n: 'Lucchetto e catena', proc: 1, pc: 0.8, stile: 'Due mosse chiuse a testa. Poi vediamo cosa gli resta.',
    colpo: { n: 'Giro di catena', uno: 1, c: 1, d: b => b.a(6) + b.a(2) * catena(b), m: (b, i) => ({ d: b.stima(i, ARMI_Q.catenaccio.colpo.d(b), 'colpo') }), t: b => `Ogni nemico può avere due mosse chiuse invece di una. ${A(b, 6)} danni, più ${A(b, 2)} per ogni mossa chiusa in campo, fino a ${anelli(b)}. ${SPIEGA(b)}`, usa(b, i) { b.colpisci(i, this.d(b), C); } },
    tecnica: { n: 'Doppia mandata', uno: 1, c: b => b.mod('fiato5') ? 0 : 1, unaVolta: true, d: (b, i, poi) => b.a(8) + b.a(6) * (lista(b.foes[i]).length + (poi || 0)), m: (b, i) => { const e = b.foes[i], si = siChiude(b, e); return { d: b.stima(i, ARMI_Q.catenaccio.tecnica.d(b, i, si && !pieno(b, e) ? 1 : 0), 'tecnica'), gl: ['chiusa'], ...dice(b, e) }; }, t: b => `Chiudi la mossa che il nemico sta per fare. Poi ${A(b, 8)} danni, più ${A(b, 6)} per ogni mossa che gli hai chiuso. Se ne aveva già due, si riapre la più vecchia.`, usa(b, i) { if (!b.inEco) chiudi(b, i); b.colpisci(i, this.d(b, i), T); } },
    tecnica2: { n: 'Chiusi dentro', c: 1, unaVolta: true, puo: b => chiusi(b).length > 0, m: b => { const l = chiusi(b); return { d: l.length ? b.stima(l.includes(b.tg) ? b.tg : l[0], b.a(15), 'tecnica') : 0, x: Math.max(1, l.length), gl: ['stordito'], s: l.length ? 'saltano il turno' : 'nessuno ha mosse chiuse', poi: 'e si riaprono' }; }, t: b => `Chi ha una mossa chiusa resta chiuso dentro con la catena: ${A(b, 15)} danni, e salta il turno. Poi le sue serrature si riaprono. I boss non lo saltano, ma restano Deboli.`, usa(b) { for (const i of chiusi(b)) { if (b.fine) break; if (!b.inEco) riapri(b, i); b.colpisci(i, b.a(15), T); b.stordisci(i); } } },
    mod: {
      maglie: { n: 'Maglie in più', t: 'La catena conta fino a 8 mosse chiuse invece di 5.' },
      ruggine5: { n: 'Catena arrugginita', t: 'Chi sbatte la testa contro una mossa chiusa prende anche Crepa 2.' },
      braccio5: { n: 'Avvolta al braccio', t: 'A inizio turno prendi 2 Guardia per ogni mossa chiusa in campo.' },
      fiato5: { t1: 1, n: 'Mano sicura', t: 'Doppia mandata è gratis.' },
    },
    h: { sbatte(b, v, i) { if (b.mod('ruggine5') && b.foes[i].hp > 0) b.stato(i, 'crepa', 2); }, inizioTurno(b) { const n = b.mod('braccio5') ? totChiuse(b) : 0; if (n) b.dai(2 * n); } },
  },
  batacchio: {
    di: 'custode', tipo: 'chiavi', r: 3, n: 'Il batacchio col leone', proc: 1, pc: 0.8, stile: 'Stava su un portone che non c\'è più. Il leone, però, è rimasto di guardia.', max: b => b?.mod?.('catena9') ? 9 : 6, ini(b) { b.g.toc = 0; },
    colpo: { n: 'Bussa forte', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(9), 'colpo') + (((b.g.toc || 0) + 1) % (b.mod('fame9') ? 2 : 3) ? 0 : b.stima(i, b.a(18), 'colpo')), s: `toc ${(b.g.toc || 0) + 1}` }), t: b => `${A(b, 9)} danni, e un toc. Ogni ${b?.mod('fame9') ? 'due' : 'tre'} il leone si sveglia e morde: altri ${A(b, 18)} danni e Debole 1. ${SPIEGA(b)}`, usa(b, i) { b.colpisci(i, b.a(9), C); if (b.inEco) return; b.g.toc = (b.g.toc || 0) + 1; if (b.g.toc % (b.mod('fame9') ? 2 : 3) || b.fine) return; const j = b.ok(i); b.colpisci(j, b.a(18), C); if (!b.fine && b.foes[j].hp > 0) b.stato(j, 'debole', 1); } },
    tecnica: { n: 'Aprite!', uno: 1, c: b => b.mod('fiato5') ? 0 : 1, unaVolta: true, puo: b => (b.g.toc || 0) > 0, d: b => b.a(12) + b.a(10) * Math.min(ARMI_Q.batacchio.max(b), b.g.toc || 0), m: (b, i) => ({ d: b.stima(i, ARMI_Q.batacchio.tecnica.d(b), 'tecnica'), gl: ['serra'], s: 'metà agli altri' }), t: b => `Tutti i toc insieme sul nemico scelto: ${A(b, 12)} danni, più ${A(b, 10)} per ogni toc, fino a ${ARMI_Q.batacchio.max(b)}. Gli altri ne prendono metà, e tutti un giro di chiave. Poi si ricomincia a bussare.`, usa(b, i) { const n = this.d(b); if (!b.inEco) b.g.toc = 0; b.colpisci(i, n, T); for (const j of b.vivi()) if (j !== i && !b.fine) b.colpisci(j, Math.round(n / 2), T); if (!b.inEco) for (const j of b.vivi()) gira(b, j); } },
    tecnica2: { n: 'Attenti al leone', c: 1, unaVolta: true, m: b => ({ g: b.a(5) + b.a(1.5) * Math.min(6, b.g.toc || 0), s: 'chi ti tocca viene morso' }), t: b => `${A(b, 5)} Guardia, più ${A(b, 1.5)} per ogni toc. Fino al prossimo turno, chi ti attacca viene morso: ${A(b, 8)} danni.`, usa(b) { b.dai(b.a(5) + b.a(1.5) * Math.min(6, b.g.toc || 0)); b.f.cane = 1; } },
    mod: {
      fame9: { n: 'Leone a digiuno', t: 'Il leone morde ogni due toc.' }, catena9: { n: 'Catena più lunga', t: 'Aprite! conta fino a 9 toc.' },
      ringhio9: { n: 'Ringhio', t: 'Ogni morso ti dà 5 Guardia.' }, fiato5: { t1: 1, n: 'Mano pesante', t: 'Aprite! è gratis.' },
    },
    h: { ferito(b, v, r, g, i) { if (b.f.cane && i >= 0 && b.foes[i]?.hp > 0) b.colpisci(i, b.a(8), D); }, colpo(b) { if (b.mod('ringhio9') && !b.inEco && b.g.toc && b.g.toc % (b.mod('fame9') ? 2 : 3) === 0) b.dai(5); } },
  },
  ultimachiave: {
    di: 'custode', tipo: 'chiavi', r: 3, n: 'La chiave della cantina', proc: 1, pc: 0.8, stile: 'Ogni serratura che scatta è una porta in più nel corridoio. Poi le apri tutte.', ini(b) { b.g.porte = b.mod('socchiusa') ? 5 : 2; },
    colpo: { n: 'Toc toc', uno: 1, c: 1, d: b => b.a(7) + b.a(1) * (b.g.porte || 0), m: (b, i) => ({ d: b.stima(i, ARMI_Q.ultimachiave.colpo.d(b), 'colpo') }), t: b => `${A(b, 7)} danni, più ${A(b, 1)} per ogni porta del corridoio. Si comincia da 2. Chiudere una mossa ne aggiunge due, una testata una, fino a ${corridoio(b)}. ${SPIEGA(b)} Con questa in tasca, in ogni forziere c'è un cimelio.`, usa(b, i) { b.colpisci(i, this.d(b), C); } },
    tecnica: { n: 'Apri la cantina', c: b => b.mod('fiato5') ? 0 : 1, unaVolta: true, d: b => b.a(8) + b.a(2.4) * (b.g.porte || 0), m: b => ({ d: b.stima(b.ok(b.tg), ARMI_Q.ultimachiave.tecnica.d(b), 'tecnica'), tutti: 1, gl: ['serra'], poi: 'due giri a tutti' }), t: b => `Le porte si aprono tutte insieme: ${A(b, 8)} danni a tutti i nemici, più ${A(b, 2.4)} per ogni porta. Poi ognuno prende due giri di chiave.`, usa(b) { b.evento({ t: 'corridoio' }); b.tutti(this.d(b), T); if (!b.inEco) for (const i of b.vivi()) gira(b, i, 2); } },
    tecnica2: { n: 'Porta di servizio', c: 1, unaVolta: true, d: b => b.a(5) + b.a(1.5) * (b.g.porte || 0), m: b => ({ g: ARMI_Q.ultimachiave.tecnica2.d(b), s: 'resta' }), t: b => `Esci da dietro e torni dopo: ${A(b, 5)} Guardia, più ${A(b, 1.5)} per ogni porta. Quella che ti avanza resta anche al turno dopo.`, usa(b) { b.dai(this.d(b)); b.st.tieni = 1; } },
    mod: {
      novanta: { n: 'Corridoio lungo', t: 'Il corridoio arriva a 14 porte invece di 9.' },
      socchiusa: { n: 'Lasciata socchiusa', t: 'Cominci ogni scontro con 5 porte invece di 2.' },
      quercia: { n: 'Quercia massiccia', t: 'Ogni porta nuova ti dà 3 Guardia.' },
      fiato5: { t1: 1, n: 'Mano sicura', t: 'Apri la cantina è gratis.' },
    },
    h: { chiude: b => porta(b, 2), sbatte: b => porta(b, 1) },
  },
};
function porta(b, n) { const p = b.g.porte || 0; b.g.porte = Math.min(corridoio(b), p + n); if (b.g.porte > p) { b.evento({ t: 'porta5', n: b.g.porte }); if (b.mod('quercia')) b.dai(3 * (b.g.porte - p)); } }
function scopre(b, i) { const e = b.foes[i]; if (e?.guardia > 0) { e.guardia = 0; b.evento({ t: 'scoperto', i }); } }

// ================= LE MANCINE =================
export const MANI_Q = {
  forcina: { di: 'custode', tipo: 'portineria', r: 0, n: 'Forcina', d: 'Tiene su i capelli e, all\'occorrenza, il morale.',
    usa1: { n: 'Prova la serratura', uno: 1, c: 1, m: (b, i) => pieno(b, b.foes[i]) ? { g: b.m(6), s: 'è già chiuso' } : { g: b.m(6), gl: ['serra'], s: prende(b, i, 2) || 'due giri' }, t: b => `Prendi ${Q(b, 6)} Guardia, e il nemico scelto prende due giri di chiave, se non ha già una mossa chiusa.`, usa(b, i) { b.dai(b.m(6)); gira(b, i, 2); } } },
  zerbino: { di: 'custode', tipo: 'portineria', r: 0, n: 'Zerbino', d: 'C\'è scritto «SALVE». Consumato dalla parte sbagliata.',
    usa1: { n: 'Piedi puliti, grazie', c: 1, m: b => ({ g: b.m(7), s: chiusi(b).length ? 'scivolano' : '' }), t: b => `Prendi ${Q(b, 7)} Guardia. Chi ha una mossa chiusa ci scivola sopra: prende Debole 1.`, usa(b) { b.dai(b.m(7)); for (const i of chiusi(b)) b.stato(i, 'debole', 1); } } },
  citofono: { di: 'custode', tipo: 'portineria', r: 1, n: 'Citofono', d: 'Non si sente niente. Rispondono tutti «sono io».', ric: 3,
    usa1: { n: '«Chi è?»', uno: 1, c: 0, puo: b => b.vivi().some(i => siChiude(b, b.foes[i])), m: (b, i) => ({ g: b.m(3), s: siChiude(b, b.foes[i]) ? 'cambia mossa' : 'questa non si cambia' }), t: b => `Prendi ${Q(b, 3)} Guardia. Il nemico scelto si distrae, si scorda la mossa che stava per fare e ne fa un'altra. Gratis. Si riusa dopo 2 turni.`,
      usa(b, i) { b.dai(b.m(3)); const e = b.foes[i]; b.evento({ t: 'citofono', i }); if (!siChiude(b, e)) return; const k = altra(b, e, e.int), m = NEM[e.id].mosse[e.int]; if (k === 'x_maniglia') return; if (m.t === 'car') NEM[e.id].interrotto?.(b, e); e.int = k; e.m.ult = k; b.evento({ t: 'intento', i, k, s: '«Chi, io?»', fx: 'citofona' }); NEM[e.id].scelta?.(b, e); } } },
  paletto: { di: 'custode', tipo: 'portineria', r: 2, n: 'Paletto', d: 'Un pezzo di ferro e una parola: no.', ric: 5,
    usa1: { n: 'Si chiude', c: 1, m: b => ({ gl: ['chiusa'], s: b.vivi().some(i => siChiude(b, b.foes[i])) ? 'chiude a tutti' : 'niente da chiudere' }), t: () => 'Chiudi a chiave la mossa che ogni nemico sta per fare. Si riusa dopo 4 turni.', usa(b) { b.evento({ t: 'tintinna' }); for (const i of b.vivi()) chiudi(b, i); } } },
};
for (const T0 of [ARMI_Q, MANI_Q]) for (const id in T0) T0[id].id = id;

// ================= CIMELI, MISSIONI, RUOLI, SCAFFALI, MUTAZIONE =================
export const CIMELI_Q = {
  passepartout: { r: 2, n: 'Passepartout', di: 'custode', t: 'In ogni scontro la prima serratura che tocchi si chiude al primo giro.' },
  cartello: { r: 2, n: 'Cartello «Torno subito»', di: 'custode', t: 'La prima mossa che chiudi in ogni turno ti ridà 1 Fiato.' },
  cardini: { r: 2, n: 'Olio per cardini', di: 'custode', t: 'Le serrature si chiudono con un giro in meno.' },
  catenella: { r: 2, n: 'Catenella', di: 'custode', t: 'Ogni nemico può avere una mossa chiusa in più.' },
  fermaporta: { r: 2, n: 'Fermaporta a forma di gatto', di: 'custode', t: 'Chi sbatte la testa contro una mossa chiusa prende Debole 1, e tu prendi 4 Guardia.' },
};
export const IMPRESE_Q = {
  maestra: { n: 30, t: 'Chiudi a chiave 30 mosse.', h: { chiude(b) { b.impresa('maestra'); } } },
  catenaccio: { n: 20, t: 'Fai sbattere la testa 20 volte a chi riprova una mossa chiusa.', h: { sbatte(b) { b.impresa('catenaccio'); } } },
  ultimachiave: { n: 3, t: 'Una missione in tre tappe: la trovi in vetrina.', passi: [
    { n: 150, t: 'Chiudi a chiave 150 mosse.', h: { chiude(b, k) { b.impresa('ultimachiave', 1, k); } } }, { n: 60, t: 'Fai sbattere la testa 60 volte a chi riprova una mossa chiusa.', h: { sbatte(b, k) { b.impresa('ultimachiave', 1, k); } } }, { n: 4, t: 'Batti 4 boss mentre hanno una mossa chiusa.', h: { ucciso(b, k, i, e) { if (capo(b, e) && e.m.chiuse) b.impresa('ultimachiave', 1, k); } } }] },
  citofono: { n: 8, t: 'Chiudi 8 mosse caricate, prima che partano.', h: { chiude(b, v, i, k, m) { if (m?.t === 'car') b.impresa('citofono'); } } },
  paletto: { n: 8, t: 'Chiudi due mosse nello stesso turno, 8 volte.', h: { chiude(b) { if (b.f.chiuse === 2) b.impresa('paletto'); } } },
};
export const RUOLI_Q = {
  portinaia: { di: 'custode', n: 'Portinaia', col: '#8fd1b0', d: 'Sa chi entra, chi esce e chi avrebbe fatto meglio a non farlo.',
    t: g => `Ogni mossa che chiudi ti dà ${N('portinaia', 'guardia', g)} Guardia. E chi ha una mossa chiusa ti fa il ${N('portinaia', 'meno', g)}% di danni in meno.`,
    h: { chiude(b, g) { b.dai(N('portinaia', 'guardia', g)); }, dannoNemico: (b, g, n, e) => e?.m?.chiuse ? n * (1 - N('portinaia', 'meno', g) / 100) : n },
    roba: { arma: ['portachiavi', 'catenaccio', 'scudone'], cimelio: ['fermaporta', 'catenella', 'guscio', 'sughero', 'bottone'], mano: ['zerbino', 'forcina', 'campanello'], incanto: ['sale', 'fischio'] } },
  fabbraia: { di: 'custode', n: 'Fabbraia', col: '#ffb25e', d: 'Le chiavi se le fa da sola. Anche le porte. Anche i bernoccoli.',
    t: g => `Chi sbatte la testa contro una mossa chiusa prende altri ${N('fabbraia', 'testa', g)} danni. E a chi ha una mossa chiusa fai il ${N('fabbraia', 'piu', g)}% di danni in più.`,
    h: { sbatte(b, g, i) { if (!b.fine && b.foes[i].hp > 0) b.colpisci(i, N('fabbraia', 'testa', g), D); }, danno: (b, g, n, i) => b.foes[i]?.m.chiuse ? n * (1 + N('fabbraia', 'piu', g) / 100) : n },
    roba: { arma: ['maestra', 'ultimachiave', 'mazzuolo'], cimelio: ['cardini', 'catenella', 'passepartout', 'ferro', 'lente'], mano: ['forcina', 'paletto', 'moccolo'], incanto: ['acciarino', 'corno'] } },
  scassinatrice: { di: 'custode', n: 'Scassinatrice', col: '#c9b8ff', d: 'Non ruba. Controlla se è chiuso bene. Non è mai chiuso bene.',
    t: g => `Ogni mossa che chiudi ti dà ${N('scassinatrice', 'oro', g)} monete e lascia il nemico scoperto: perde la Guardia, e fino a fine turno prende il ${N('scassinatrice', 'piu', g)}% di danni in più.`,
    h: { chiude(b, g, i) { const n = N('scassinatrice', 'oro', g); b.P.oro += n; b.evento({ t: 'oro', n }); scopre(b, i); b.foes[i].m.scoperto = b.turno; }, danno: (b, g, n, i) => b.foes[i]?.m.scoperto === b.turno ? n * (1 + N('scassinatrice', 'piu', g) / 100) : n },
    roba: { arma: ['portachiavi', 'maestra', 'pugnale'], cimelio: ['passepartout', 'cartello', 'chiavi', 'moneta', 'coda'], mano: ['citofono', 'borsello', 'paletto'], incanto: ['uncino', 'clessidra'] } },
};
export const SCAFFALI_Q = {
  custode: {
    registro5: { n: 'Registro dei visitatori', ico: 'fermaporta', per: 'portinaia', t: v => `Cominci ogni scontro con ${6 * v} Guardia per ogni nemico, e quella che ti avanza al primo turno resta.`, h: { inizioScontro(b, v) { b.g.visite = 6 * v * b.nVivi(); }, inizioTurno(b) { if (b.g.visite) { b.dai(b.g.visite); b.g.visite = 0; b.st.tieni = 1; } } } },
    incudine5: { n: 'Incudine da viaggio', ico: 'cardini', per: 'fabbraia', t: v => `Le testate contro le mosse chiuse fanno ${3 * v} danni in più. Cresce con l'arma.`, h: { sbatte(b, v, i) { if (!b.fine && b.foes[i].hp > 0) b.colpisci(i, b.a(3 * v), D); } } },
    grimaldelli: { n: 'Grimaldelli', ico: 'passepartout', per: 'scassinatrice', t: v => `All'inizio di ogni scontro ${v > 1 ? 'due serrature hanno' : 'una serratura ha'} già fatto un giro.`, h: { inizioScontro(b, v) { for (const i of b.vivi().sort((x, y) => b.foes[y].hp - b.foes[x].hp).slice(0, v)) { const e = b.foes[i], r = giriDi(b, e) - 1; if (r > 0) { e.st.serra = r; b.evento({ t: 'giro', i, st: { serra: r }, zitto: 1 }); } } } } },
  },
};
export const FORME_Q = {
  blindata: { di: 'custode', n: 'Porta blindata', fam: 'Chiavi', g: 'chiusa', col: '#8fd1b0', d: 'Sei a prova di ladro, di vento e di complimenti.', q: 45, quanto: P => P.chiuse || 0, cosa: 'mosse chiuse', t: () => 'La prima volta che un nemico sbatte la testa contro una mossa chiusa, salta il turno. I boss restano Deboli.' },
};
export const CONTRO_Q = { scassina: { n: 'Forza la serratura', g: 'serra', q: 'Era aperto.', t: () => 'Riapre tutte le mosse che gli hai chiuso.', chi: 'custode', ora: (b, e) => lista(e).length > 0, subito(b, e, i) { riapri(b, i); } } };

// la sua mossa combo (maestria.js): più forte al terzo livello di maestria
const FC = b => (b?.P?.mae ?? 3) > 2 ? REGOLE.maestria.forte : 1, AC = (b, n) => Math.round((b ? b.a(n) : n) * FC(b));
export const COMBO_Q = {
  custode: { n: 'Si chiude', g: 'chiusa', col: '#8fd1b0', q: 3, serve: 'tre testate contro le mosse chiuse, nello stesso scontro', conta: b => b.g.testateQ || 0,
    t: b => `${AC(b, 14)} danni a tutti i nemici, e la mossa che ognuno sta per fare si chiude a chiave.`, usa(b) { b.evento({ t: 'tintinna' }); b.tutti(AC(b, 14), { f: 'combo' }); if (!b.fine) for (const i of b.vivi()) chiudi(b, i); }, h: { sbatte(b) { b.g.testateQ = (b.g.testateQ || 0) + 1; } } },
};

// ================= IN DUE =================
const LG = () => K().legami, sale = (b, x) => x[0] + x[1] * Math.min(3, zona(b.P)), con = (b, chi) => b.altro?.P.chi === chi ? b.altro : null, io = (b, chi) => b.P.chi === chi, di = (b, chi) => io(b, chi) ? b : con(b, chi);
export const LASCIA_Q = { custode: { n: 'Chiave nella toppa', g: 'serra', br: () => 'un giro', t: () => 'Dopo il colpo il nemico prende un giro di chiave, come se l\'avesse dato lei.', dopo(b, a, i) { gira(b, b.foes[i]?.hp > 0 ? i : b.ok(i)); } } };
export const LEGAMI_Q = {
  'custode+garzone': { n: 'Tienilo fermo', t: () => `Lei chiude, lui mena: il Garzone fa il ${LG().fermo}% di danni in più a chi ha una mossa chiusa.`, h: { danno: (b, v, n, i) => io(b, 'garzone') && b.foes[i]?.m.chiuse ? n * (1 + LG().fermo / 100) : n } },
  'custode+dottore': { n: 'Si riceve su appuntamento', t: () => `Quando un nemico sbatte la testa contro una mossa chiusa, il Dottor Innesto fa pagare la visita: vi curate tutti e due di ${LG().visita}.`, h: { sbatte(b) { b.cura(LG().visita); b.altro?.cura(LG().visita); } } },
  'custode+zolfo': { n: 'Fuga di gas', t: () => `Porte chiuse e fornelli aperti: quando la Custode chiude una mossa, il nemico prende Muffa ${LG().gas[0]}, e ${LG().gas[1]} in più ogni tre piani.`, h: { chiude(b, v, i) { if (!b.fine && b.foes[i].hp > 0) (con(b, 'zolfo') || b).stato(i, 'muffa', sale(b, LG().gas)); } } },
  'ctrlz+custode': { n: 'Password dimenticata', t: () => 'La Tecnica di Ctrl+Z dà un giro di chiave a tutti i nemici. Una volta per turno.', h: { tecnica(b) { if (!io(b, 'ctrlz') || b.f.chiaveP || b.inEco || !b.altro) return; b.f.chiaveP = 1; for (const i of b.vivi()) gira(b, i); } } },
  'custode+tempera': { n: 'Porta dipinta', t: () => 'Il primo Colpo di Tempera in ogni turno dà un giro di chiave al nemico. Gli ha dipinto una porta davanti, e lui ci crede.', h: { colpo(b, v, i) { if (!io(b, 'tempera') || b.f.dipinta || b.inEco || !b.altro) return; b.f.dipinta = 1; gira(b, i); } } },
  'cartomante+custode': { n: 'Porta a porta', t: () => 'Quando la Custode chiude una mossa, prendono un giro di chiave anche tutti quelli con la stessa carta.', h: { chiude(b, v, i) { const l = di(b, 'cartomante'); if (!l || b.f.porta5) return; b.f.porta5 = 1; for (const j of legati(l, i)) gira(b, j); b.f.porta5 = 0; } } },
  'astrologo+custode': { n: 'Vede le stelle', t: () => 'La prima volta che un nemico sbatte la testa contro una mossa chiusa, in ogni scontro, vede le stelle. Anche l\'Astrologo: se ne accende una.', h: { sbatte(b) { const l = di(b, 'astrologo'); if (!l || b.g.stelline) return; b.g.stelline = 1; stella(l); } } },
  'custode+sarta': { n: 'Toppe e toppe', t: () => 'La prima mossa che la Custode chiude in ogni turno cuce una toppa d\'oro alla Sarta. Toppa della porta, toppa del vestito: per loro è la stessa cosa.', h: { chiude(b) { const l = di(b, 'sarta'); if (!l || b.f.toppe) return; b.f.toppe = 1; cuci(l, 'o', 1); } } },
  'custode+lampionaio': { n: 'Chi esce spegne la luce', t: () => 'La prima mossa che la Custode chiude in ogni turno manda il nemico in ombra, o alla luce se in ombra c\'era già.', h: { chiude(b, v, i) { const l = di(b, 'lampionaio'); if (!l || b.f.uscita) return; b.f.uscita = 1; metti(l, i, b.foes[i].st.ombra ? 'acceso' : 'ombra'); } } },
};
for (const k in LEGAMI_Q) { const L = LEGAMI_Q[k]; if (typeof L.t === 'function') Object.defineProperty(L, 't', { get: L.t, enumerable: true }); }
export const SUOI_Q = ['chiuse'];
// quanto vale quello che ha preparato, per i giocatori automatici di prova/
export const votoQ = b => { const l = lei(b); if (!l) return 0; const lv = 1 + (l.P.arma.lv || 0) * 0.25; let v = 0; for (const e of b.foes) if (e.hp > 0) { const n = lista(e).length; v += Math.min(e.hp * 0.3, n * 4.5 * lv) + (n < quante(l) && e.st.serra > 0 ? (giriDi(l, e) - e.st.serra) * 2 * lv : 0); } if (b !== l) return v * 0.5; return v + (l.P.arma.id === 'ultimachiave' ? (l.g.porte || 0) * l.a(2.2) : 0) + (l.P.arma.id === 'maestra' ? Math.min(2, chiusi(l).length) * l.a(5) : 0) + (l.P.arma.id === 'catenaccio' ? catena(l) * l.a(2) : 0); };

export const PERSONAGGI_Q = {
  custode: {
    n: 'La Custode delle Chiavi', corto: 'Custode', prep: ['alla ', 'con la ', 'la '], fig: 'custode', hp: 54, car: { for: 13, des: 12, cos: 15, int: 11, sag: 16, car: 9 }, classe: ['chiavi', 'portineria', 'guardia', 'mischia'], gusti: { chiavi: 5, portineria: 5, guardia: 1.6, mischia: 1.5, fortuna: 1.1, tiro: 0.6, magia: 0.6, sangue: 0.5, bestie: 0.7 },
    spiriti: { bottaio: 2.3, topo: 1.9, brina: 1.7, muffa: 1.4, sete: 1.1, eco: 1.1, brace: 0.9, lampo: 0.7, pioggia: 1.2, vento: 1.6 }, dice: 'Chiavi, Portineria, Guardia', arma: 'portachiavi', mano: 'forcina', q: 'È chiuso. Anche se è aperto.', t: 'Chiude a chiave le mosse dei nemici: quella non la fanno più. E se ci riprovano sbattono la testa.',
    sempre: { n: 'Giro di chiave', og: 'portachiavi', t: b => `Ogni Colpo dà un giro di chiave. Al ${['primo', 'secondo', 'terzo', 'quarto'][K().giri[0] - 1]} giro (al ${['primo', 'secondo', 'terzo', 'quarto'][K().giri[1] - 1]} con i nemici duri) la mossa che il nemico sta per fare si chiude: ne fa un'altra, e quella non la usa più. Quando ci riprova sbatte la testa: ${A(b, K().testa[b?.L ? 1 : 0])} danni. Sulla mappa vedi forzieri e muri finti, e nei forzieri trovi più cimeli.` },
    stanza: 'portineria', mancina: 'Dalla sua crocchia', suoi: 'Mazzo di chiavi', libera: { portachiavi: 1, forcina: 1 }, inizio: () => ({ chiuse: 0 }), dove: 'Chi apre cinque forzieri nella stessa discesa ha toccato roba d\'altri. Più giù c\'è chi lo sa.',
    carta: (b, a, i, m) => { if (a !== 'colpo') return m; const e = b.foes[i], n = b.P.arma.id === 'portachiavi' && inCima(b) === 'p' ? b.mod('lima5') ? 3 : 2 : 1, s = e ? prende(b, i, n) : ''; return { ...m, gl: [...(m.gl || []), ...(e && !pieno(b, e) ? ['serra'] : [])], s: [m.s, s].filter(Boolean).join(', ') }; }, h: CHIAVI_H, lascia: LASCIA_Q.custode,
  },
};
export const FAMIGLIE_Q = { chiavi: 'Chiavi', portineria: 'Cose di portineria' };
