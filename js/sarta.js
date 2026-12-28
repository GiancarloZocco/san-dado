// La Sarta: come funziona, le sue armi, le mancine, i ruoli e i legami. Le parole stanno in sarta_testi.js, quello che si vede in sarta_vista.js.
// Ogni mossa diversa da quella prima cuce una toppa sul vestito, del suo colore. Finché lo porta la ripara, e resta addosso anche da uno scontro all'altro.
// Quando vuole lo strappa: più toppe ci sono, più fa male ognuna. Nessuna mossa è vietata e niente si perde a ripetersi: solo, il vestito cresce cambiando.
import { REGOLE } from './regole.js';
import { cade } from './coppia.js';

const C = { f: 'colpo' }, T = { f: 'tecnica' }, M = { f: 'mano' }, D = { f: 'dono' };
const A = (b, n) => b ? b.a(n) : Math.round(n), Q = (b, n) => b ? b.m(n) : Math.round(n), K = () => REGOLE.sarta;
const N = (r, k, g) => { const [a, b] = REGOLE.ruoli[r][k]; return Math.floor(a + b * g); };
const mia = b => ARMI_S[b?.P?.arma?.id] || {}, capo = (b, e) => b.tipo === 'boss' && b.foes.every(x => x === e || x.max <= e.max); // (qui non si importano armi.js e nemici.js: loro importano questo)
const zona = P => Math.floor(((P?.piano || 1) - 1) / 3);

// ================= IL VESTITO =================
// Una fila di lettere, dalla toppa più vecchia alla più nuova. Sta in P, non nello scontro: si tiene addosso finché non lo si strappa
export const TOPPE = {
  r: { n: 'Rossa', g: 'toppar', da: 'Colpo', t: b => `${A(b, K().rossa)} danni in più` },
  v: { n: 'Verde', g: 'toppav', da: 'Mancina', t: b => `${A(b, K().verde)} Guardia` },
  b: { n: 'Blu', g: 'toppab', da: 'Incanto', t: () => 'Debole 1 a tutti i nemici' },
  o: { n: 'D\'oro', g: 'toppao', da: 'Tecnica che non strappa', t: b => `${A(b, K().rossa)} danni in più, ${A(b, K().verde)} Guardia e ${K().oro} punti vita` },
};
const DI = { colpo: 'r', mano: 'v', incanto: 'b', tecnica: 'o' };
export const abito = b => b?.P?.abito || '';
export const tetto = b => mia(b).ballo ? K().ballo + (b.mod?.('strascico') ? 2 : 0) : K().tetto; // quante toppe ci stanno
export const colori = b => new Set(abito(b)).size;
export const ripara = b => abito(b).length * (b.ha?.('fodera') ? K().fodera : K().riparo); // quanta parte dei danni ferma
export const siCuce = (b, a) => { const c = DI[a], s = abito(b); return c && s.at(-1) !== c || a && b.ha('gessetto') && !b.f.gesso ? c : ''; }; // che toppa cucirebbe questa mossa, se ne cuce una
export function cuci(b, c, sempre) { // sempre: la cuce anche se è uguale a quella prima. Quando è pieno, la nuova prende il posto della più vecchia
  const P = b.P; let s = P.abito || ''; if (!c || !sempre && s.at(-1) === c) return false;
  P.cucite = (P.cucite || 0) + 1; if (mia(b).ballo && P.cucite % 3 === 0) c = 'o';
  if (P.ruolo === 'stilista' && !b.f.firma) { b.f.firma = 1; c = 'o'; }
  s = (s + c).slice(-tetto(b)); P.abito = s; b.evento({ t: 'toppa', c, abito: s, max: tetto(b) }); b.chiama('toppa', c, s.length); return true;
}
const conta = (s, c) => [...s].filter(x => x === c).length, ori = b => b.mod('gemme') ? 2 : 1;
// quanto fa lo strappo di queste toppe: ognuna vale di più per ogni altra che c'è
export const strappo = (b, s) => { const n = s.length, [x, y] = K().toppa; return n * (b.a(x) + b.a(y) * n) + b.a(K().rossa) * (conta(s, 'r') * (b.mod('affilate') ? 2 : 1) + conta(s, 'o') * ori(b)); };
const stoffa = b => b.f.strappa ? b.f.straccio || '' : b.f.stimaS ? abito(b) : null; // il vestito che si sta strappando, o che si sta pensando di strappare
const NUDO = { a: Math.round, mod: () => 0 }; // per leggere i numeri in vetrina, senza uno scontro
const eco = b => abito(b).slice(-2) || 'r'; // un'eco non strappa niente: imita due toppe
function lascia(b, s, resta) { // via le toppe: quello che danno a lei, e quello che resta addosso
  const g = conta(s, 'v') + conta(s, 'o') * ori(b), blu = Math.min(3, conta(s, 'b')); if (g) b.dai(b.a(K().verde) * g); if (blu) b.statoTutti('debole', blu); if (conta(s, 'o')) b.cura(K().oro * conta(s, 'o') * ori(b));
  if (b.inEco) return; b.P.abito = resta; b.P.strappi = (b.P.strappi || 0) + 1; b.f.tagliato = 1;
}
export function strappa(b, i, { tutti, s = b.inEco ? eco(b) : abito(b), resta = '' } = {}) {
  if (!s || b.fine) return; const n = strappo(b, s); b.f.strappa = 1; b.f.straccio = s; if (!b.inEco) b.evento({ t: 'strappo', s, i, tutti: !!tutti, resta });
  lascia(b, s, resta); if (tutti) b.tutti(Math.round(n * (tutti === true ? 1 : tutti)), T); else b.colpisci(i, n, T);
  if (b.mod('zigzag') && !tutti && !b.fine) for (const j of b.vivi()) if (j !== i) b.colpisci(j, Math.round(n * 0.4), D);
  b.f.strappa = 0; if (!b.inEco) { b.chiama('strappo', s, i); if (b.ha('bottoniera') && !b.fine) cuci(b, 'o', 1); }
}
const quota = b => `${Math.round((b?.ha?.('fodera') ? K().fodera : K().riparo) * 100)}%`;
export const SARTA_H = { // valgono con qualsiasi arma
  dannoNemico: (b, v, n, e) => n * Math.max(0.4, 1 - ripara(b)) * (b.f.nodo?.includes(e?.uid) ? 0.5 : 1),
  inizioScontro(b) { if (b.ha('rocchetto')) cuci(b, 'o', 1); },
  dopoAzione(b, v, a) { if (a === 'tecnica' && b.f.tagliato) { b.f.tagliato = 0; return; } const c = siCuce(b, a); if (!b.f.gesso) b.f.gesso = 1; if (c) cuci(b, c, 1); },
  vinto(b) { const a = b.f.att; if (a && !(a === 'tecnica' && b.f.tagliato)) { const c = siCuce(b, a); if (c) cuci(b, c, 1); } }, // la mossa che finisce lo scontro cuce anche lei
  ferito(b, v, r, g, i) { if (b.ha('puntaspilli') && i >= 0 && b.foes[i]?.hp > 0 && abito(b)) b.colpisci(i, abito(b).length * (1 + Math.min(2, zona(b.P))), D); },
};
const pensa = (b, i, n) => { b.f.stimaS = 1; const r = b.stima(i, n, 'tecnica'); b.f.stimaS = 0; return r; };
const valore = (b, i = b.ok(b.tg)) => ({ d: pensa(b, i, strappo(b, abito(b))) });
const dice = s => [s.v && 'Guardia', s.b && 'Debole', s.o && 'oro'].filter(Boolean).join(', ');
const quel = b => { const s = abito(b); return dice({ v: s.includes('v'), b: s.includes('b'), o: s.includes('o') }); };
const REGOLA = 'Più toppe hai, più fa male ognuna.';

// ================= LE ARMI =================
export const ARMI_S = {
  forbici: {
    di: 'sarta', tipo: 'sartoria', r: 0, n: 'Forbici da taglio', proc: 0.9, pc: 0.8, stile: 'Cuci, cuci, cuci. Poi zac.',
    colpo: { n: 'Taglia', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(7), 'colpo') }), t: b => `${A(b, 7)} danni.`, usa(b, i) { b.colpisci(i, b.a(7), C); } },
    tecnica: { n: 'Strappa', uno: 1, c: b => b.mod('svelte') ? 0 : 1, unaVolta: true, puo: b => !!abito(b), m: (b, i) => ({ ...valore(b, i), s: quel(b) }), t: b => `Strappi il vestito e glielo tiri addosso. ${REGOLA} Con tre toppe ${strappo(b || NUDO, 'rvr')} danni, con sei ${strappo(b || NUDO, 'rvrvrv')}.`, usa(b, i) { strappa(b, i); } },
    tecnica2: { n: 'Mezzo strappo', c: 1, unaVolta: true, puo: b => !!abito(b), m: b => ({ d: pensa(b, b.ok(b.tg), Math.round(strappo(b, abito(b).slice(0, 3)) * 0.8)), tutti: 1 }), t: () => 'Strappi solo le tre toppe più vecchie, e colpisci tutti i nemici. Il resto del vestito rimane addosso.', usa(b, i) { const s = b.inEco ? eco(b) : abito(b); strappa(b, i, { tutti: 0.8, s: s.slice(0, 3), resta: s.slice(3) }); } },
    mod: {
      affilate: { n: 'Lame affilate', t: 'Quando strappi il vestito le toppe rosse contano il doppio.' },
      imbottita: { n: 'Spalline imbottite', t: 'Quando strappi il vestito prendi 6 Guardia.' },
      zigzag: { t1: 1, n: 'Taglio a zig zag', t: 'Strappa ferisce anche gli altri nemici, per il 40%.' },
      svelte: { t1: 1, n: 'Vite oliata', t: 'Strappa è gratis.' },
    },
    h: { strappo(b) { if (b.mod('imbottita') && !b.fine) b.dai(6); } },
  },
  ago: {
    di: 'sarta', tipo: 'sartoria', r: 1, n: 'Ago lungo', proc: 0.55, pc: 0.5, stile: 'Un buco piccolo. Poi un altro. Poi un altro.',
    colpo: { n: 'Punto e punto', uno: 1, c: 1, x: b => b.mod('cruna') ? 3 : 2, m: (b, i) => ({ d: b.stima(i, b.a(4), 'colpo'), x: ARMI_S.ago.colpo.x(b) }), t: b => `${A(b, 4)} danni, ${b?.mod('cruna') ? 'tre' : 'due'} volte.`, usa(b, i) { for (let k = this.x(b); k > 0 && !b.fine; k--) b.colpisci(b.foes[i]?.hp > 0 ? i : b.ok(i), b.a(4), C); } },
    tecnica: { n: 'Punto dopo punto', uno: 1, c: b => b.mod('svelte') ? 0 : 1, unaVolta: true, puo: b => !!abito(b), m: (b, i) => ({ d: pensa(b, i, b.a(6)), x: abito(b).length, s: `ne restano ${restaAgo(b, abito(b)).length}` }), t: b => `Un punto per ogni toppa: ${A(b, 6)} danni l'uno. Le rosse fanno ${A(b, K().rossa)} danni in più, le verdi danno ${A(b, 2)} Guardia, le blu Debole 1, quelle d'oro tutto. Poi ti resta addosso ${b?.mod('doppio') ? 'due terzi' : 'metà'} del vestito.`,
      usa(b, i) { const s = b.inEco ? eco(b) : abito(b), resta = restaAgo(b, s); b.f.strappa = 1; b.f.straccio = s; if (!b.inEco) { b.evento({ t: 'strappo', s, i, punti: 1, resta }); b.P.abito = resta; b.P.strappi = (b.P.strappi || 0) + 1; b.f.tagliato = 1; }
        for (const c of s) { if (b.fine) break; const j = b.foes[i]?.hp > 0 ? i : b.ok(i); if ('vo'.includes(c)) b.dai(b.a(2)); if ('bo'.includes(c)) b.stato(j, 'debole', 1); b.colpisci(j, b.a(6) + ('ro'.includes(c) ? b.a(K().rossa) : 0), T); }
        b.f.strappa = 0; if (!b.inEco) { b.chiama('strappo', s, i); if (b.ha('bottoniera') && !b.fine) cuci(b, 'o', 1); } } },
    tecnica2: { n: 'Impuntura', uno: 1, c: 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(9), 'tecnica'), s: 'Crepa 1' }), t: b => `Crepa 1, e poi ${A(b, 9)} danni. Il vestito resta intero, e ci cuci una toppa d'oro.`, usa(b, i) { b.stato(i, 'crepa', 1); if (!b.fine) b.colpisci(i, b.a(9), T); } },
    mod: {
      cruna: { n: 'Cruna larga', t: 'Il Colpo fa un punto in più.' },
      punta: { n: 'Punta storta', t: 'Il primo Colpo di ogni turno dà anche Crepa 1.' },
      doppio: { t1: 1, n: 'Filo doppio', t: 'Dopo Punto dopo punto ti restano addosso due terzi del vestito.' },
      svelte: { t1: 1, n: 'Mano leggera', t: 'Punto dopo punto è gratis.' },
    },
    h: { colpo(b, v, i) { if (b.mod('punta') && b.f.att === 'colpo' && b.f.colpi === 1 && !b.inEco && b.foes[i]?.hp > 0) b.stato(i, 'crepa', 1); } },
  },
  metro: {
    di: 'sarta', tipo: 'sartoria', r: 2, n: 'Metro a nastro', proc: 0.9, pc: 0.8, stile: 'Prende le misure. Poi le fa rispettare.',
    colpo: { n: 'Frustata', uno: 1, c: 1, m: (b, i) => ({ d: b.stima(i, b.a(6), 'colpo'), g: abito(b).length ? b.a(0.5) * abito(b).length : 0 }), t: b => `${A(b, 6)} danni, e ${A(b, 0.5)} Guardia per ogni toppa che hai addosso.`, usa(b, i) { b.colpisci(i, b.a(6), C); if (abito(b)) b.dai(b.a(0.5) * abito(b).length); } },
    tecnica: { n: 'Su misura', uno: 1, c: b => b.mod('svelte') ? 0 : 1, unaVolta: true, d: b => b.a(6) + Math.min(40, b.guardia || 0) + b.a(b.mod('centimetri') ? 5 : 3) * abito(b).length, m: (b, i) => ({ d: b.stima(i, ARMI_S.metro.tecnica.d(b), 'tecnica') }), t: b => `${A(b, 6)} danni, più la Guardia che hai (fino a 40), più ${A(b, b?.mod('centimetri') ? 5 : 3)} per ogni toppa. Il vestito resta intero, e ci cuci una toppa d'oro.`, usa(b, i) { b.colpisci(i, this.d(b), T); } },
    tecnica2: { n: 'Stringi in vita', uno: 1, c: 1, unaVolta: true, m: b => ({ g: b.a(2) * abito(b).length, s: 'Debole 2' }), t: b => `Il nemico scelto prende Debole 2, e tu ${A(b, 2)} Guardia per ogni toppa. Il vestito resta intero, e ci cuci una toppa d'oro.`, usa(b, i) { b.stato(i, 'debole', 2); if (abito(b)) b.dai(b.a(2) * abito(b).length); } },
    mod: {
      centimetri: { t1: 1, n: 'Centimetri in più', t: 'Su misura fa 2 danni in più per ogni toppa.' },
      cintura: { n: 'Cintura', t: 'Ogni toppa verde che cuci ti dà 4 Guardia.' },
      scatto: { n: 'Nastro a scatto', t: 'La prima Frustata di ogni turno fa 5 danni in più.' },
      svelte: { t1: 1, n: 'Misure già prese', t: 'Su misura è gratis.' },
    },
    h: { toppa(b, v, c) { if (b.mod('cintura') && c === 'v') b.dai(4); }, danno: (b, v, n, i, o) => o.f === 'colpo' && b.mod('scatto') && (b.f.colpi || 0) <= 1 ? n + b.pc(5) : n },
  },
  cucitrice: {
    di: 'sarta', tipo: 'sartoria', r: 3, n: 'La macchina a pedale', proc: 0.6, pc: 0.4, stile: 'Una volta partita non si ferma. L\'ultima sarta l\'ha lasciata accesa.', ini(b) { if (b.mod('olio9')) { cuci(b, 'r', 1); cuci(b, 'v', 1); } },
    colpo: { n: 'A tutto pedale', uno: 1, c: 1, x: (b, poi = 0) => Math.min(6, 1 + (b.mod('spola9') ? 1 : 0) + (b.f.colpi || 0) + poi), m: (b, i) => ({ d: b.stima(i, b.a(4.6), 'colpo'), x: ARMI_S.cucitrice.colpo.x(b, 1) }), t: b => `Punti da ${A(b, 4.6)} danni, sempre più in fretta: il primo Colpo del turno ne fa ${b?.mod('spola9') ? 'tre' : 'due'}, quello dopo uno in più, fino a sei.`, usa(b, i) { for (let k = this.x(b); k > 0 && !b.fine; k--) b.colpisci(b.foes[i]?.hp > 0 ? i : b.ok(i), b.a(4.6), C); if (b.mod('ghisa9')) b.dai(3); } },
    tecnica: { n: 'Punto pieno', uno: 1, c: b => b.mod('svelte') ? 0 : 1, unaVolta: true, m: (b, i) => ({ d: b.stima(i, b.a(6) * Math.min(tetto(b), abito(b).length + 3), 'tecnica'), s: 'tre toppe nuove' }), t: b => `Cuce da sola tre toppe, una rossa, una verde e una blu. Poi ${A(b, 6)} danni per ogni toppa che hai addosso. Il vestito resta intero.`, usa(b, i) { if (!b.inEco) for (const c of b.mod('manuale9') ? 'rvbo' : 'rvb') cuci(b, c, 1); b.colpisci(i, b.a(6) * Math.max(1, abito(b).length), T); } },
    tecnica2: { n: 'Rammendo a macchina', c: 1, unaVolta: true, m: b => ({ g: b.a(2) * Math.min(tetto(b), abito(b).length + 2), s: 'due toppe nuove' }), t: b => `Cuce una toppa verde e una blu, poi ${A(b, 2)} Guardia per ogni toppa. Il vestito resta intero.`, usa(b) { if (!b.inEco) for (const c of 'vb') cuci(b, c, 1); b.dai(b.a(2) * Math.max(1, abito(b).length)); } },
    mod: {
      spola9: { n: 'Spola doppia', t: 'Ogni A tutto pedale fa un punto in più.' }, olio9: { n: 'Appena oliata', t: 'Cominci ogni scontro con due toppe già cucite.' },
      ghisa9: { n: 'Piede di ghisa', t: 'Ogni A tutto pedale ti dà 3 Guardia.' }, manuale9: { t1: 1, n: 'Libretto d\'istruzioni', t: 'Punto pieno cuce anche una toppa d\'oro.' },
    },
  },
  primoballo: {
    di: 'sarta', tipo: 'sartoria', ballo: 1, r: 3, n: 'Il vestito del Primo Ballo', proc: 1, pc: 0.8, stile: 'Una toppa su tre è d\'oro. Nessuno l\'ha mai finito.',
    colpo: { n: 'Un giro di valzer', uno: 1, c: 1, d: b => b.a(7) + b.a(2) * colori(b), m: (b, i) => ({ d: b.stima(i, ARMI_S.primoballo.colpo.d(b), 'colpo') }), t: b => `${A(b, 7)} danni, più ${A(b, 2)} per ogni colore diverso che hai addosso. Con questo vestito ci stanno ${b?.mod('strascico') ? 10 : K().ballo} toppe, e una ogni tre è d'oro.`, usa(b, i) { b.colpisci(i, this.d(b), C); } },
    tecnica: { n: 'L\'ultimo ballo', c: b => b.mod('svelte') ? 0 : 1, unaVolta: true, puo: b => !!abito(b), m: b => ({ ...valore(b), tutti: 1, s: quel(b) }), t: b => `Strappi il vestito, e il colpo va a tutti i nemici. ${REGOLA} Dopo, addosso ti ${b?.mod('bis2') ? 'restano tre toppe' : 'resta una toppa'} d'oro.`, usa(b, i) { strappa(b, i, { tutti: true, resta: b.mod('bis2') ? 'ooo' : 'o' }); } },
    tecnica2: { n: 'Inchino', c: 1, unaVolta: true, m: b => ({ g: b.a(2) * abito(b).length, s: 'Debole 1' }), t: b => `${A(b, 2)} Guardia per ogni toppa, e Debole 1 a tutti i nemici. Il vestito resta intero, e ci cuci una toppa d'oro.`, usa(b) { b.statoTutti('debole', 1); if (abito(b)) b.dai(b.a(2) * abito(b).length); } },
    mod: {
      strascico: { n: 'Strascico', t: 'Sul vestito ci stanno due toppe in più.' },
      gemme: { n: 'Bottoni gioiello', t: 'Quando strappi il vestito le toppe d\'oro valgono il doppio.' },
      bis2: { t1: 1, n: 'Ancora un giro', t: 'Dopo L\'ultimo ballo ti restano addosso tre toppe d\'oro.' },
      svelte: { t1: 1, n: 'Scarpette nuove', t: 'L\'ultimo ballo è gratis.' },
    },
  },
};
function restaAgo(b, s) { const k = Math.floor(s.length * (b.mod('doppio') ? 2 / 3 : 1 / 2)); return k ? s.slice(-k) : ''; }

// ================= LE MANCINE =================
const rammenda = b => b.m(K().rammendo[0]) + Math.floor(abito(b).length / K().rammendo[1]);
export const MANI_S = {
  rammendo: { di: 'sarta', tipo: 'filo', r: 0, n: 'Ago e filo', d: 'Per i buchi piccoli. Per quelli grandi, coraggio.',
    usa1: { n: 'Rammenda', c: 1, m: b => ({ g: rammenda(b) }), t: b => `Prendi ${Q(b, K().rammendo[0])} Guardia, e una in più ogni ${K().rammendo[1]} toppe che hai addosso.`, usa(b) { b.dai(rammenda(b)); } } },
  nodo: { di: 'sarta', tipo: 'filo', r: 0, n: 'Filo da imbastire', d: 'Tiene. Non chiedere quanto.',
    usa1: { n: 'Annoda', uno: 1, c: 1, m: b => ({ g: b.m(3), s: 'a te metà' }), t: b => `Leghi il nemico scelto: in questo turno i suoi attacchi ti fanno metà danni. E prendi ${Q(b, 3)} Guardia.`, usa(b, i) { b.dai(b.m(3)); const e = b.foes[i]; if (e) b.f.nodo = [...(b.f.nodo || []), e.uid]; b.evento({ t: 'nodo', i }); b.chiama('annodato', i); } } },
  ditale: { di: 'sarta', tipo: 'filo', r: 1, n: 'Ditale', d: 'L\'armatura più piccola del mondo.', ric: 4,
    usa1: { n: 'Toc', c: 0, m: b => ({ g: b.m(3), gl: ['toppao'] }), t: b => `Cuci una toppa d'oro e prendi ${Q(b, 3)} Guardia. Gratis. Si riusa dopo 3 turni.`, usa(b) { b.dai(b.m(3)); if (!b.inEco) cuci(b, 'o', 1); } } },
  imbastitura: { di: 'sarta', tipo: 'filo', r: 2, n: 'Scatola dei biscotti', d: 'Dentro non ci sono mai i biscotti.', ric: 5,
    usa1: { n: 'Fruga', c: 1, m: b => ({ g: b.m(4), gl: ['r', 'v', 'b'].filter(c => !abito(b).includes(c)).map(c => TOPPE[c].g) }), t: b => `Cuci una toppa di ogni colore che ti manca fra rosso, verde e blu, e prendi ${Q(b, 4)} Guardia. Si riusa dopo 4 turni.`, usa(b) { b.dai(b.m(4)); if (!b.inEco) for (const c of ['r', 'b', 'v']) if (!abito(b).includes(c)) cuci(b, c, 1); b.chiama('frugato'); } } },
};
for (const T0 of [ARMI_S, MANI_S]) for (const id in T0) T0[id].id = id;

// ================= CIMELI, MISSIONI, RUOLI, SCAFFALI, MUTAZIONE =================
export const CIMELI_S = {
  puntaspilli: { r: 2, n: 'Puntaspilli da polso', di: 'sarta', t: 'Chi ti colpisce prende un danno per ogni toppa che hai addosso. Due dal piano 4, tre dal piano 7.' },
  rocchetto: { r: 2, n: 'Rocchetto d\'oro', di: 'sarta', t: 'All\'inizio di ogni scontro cuci una toppa d\'oro.' },
  bottoniera: { r: 2, n: 'Barattolo dei bottoni', di: 'sarta', t: 'Dopo che hai strappato il vestito cuci subito una toppa d\'oro.' },
  fodera: { r: 2, n: 'Fodera pesante', di: 'sarta', t: () => `Ogni toppa ferma il ${Math.round(K().fodera * 100)}% dei danni invece del ${Math.round(K().riparo * 100)}%.` },
  gessetto: { r: 2, n: 'Gessetto da sarta', di: 'sarta', t: 'La prima mossa di ogni turno cuce sempre una toppa, anche se è uguale a quella prima.' },
};
export const IMPRESE_S = {
  ago: { n: 60, t: 'Cuci 60 toppe.', h: { toppa(b) { b.impresa('ago'); } } },
  metro: { n: 8, t: 'Vinci 8 scontri con il vestito pieno.', h: { vinto(b) { if (abito(b).length >= K().tetto) b.impresa('metro'); } } },
  primoballo: { n: 3, t: 'Una missione in tre tappe: la trovi in vetrina.', passi: [
    { n: 300, t: 'Cuci 300 toppe.', h: { toppa(b, k) { b.impresa('primoballo', 1, k); } } }, { n: 40, t: 'Strappa un vestito con almeno 5 toppe, 40 volte.', h: { strappo(b, k, s) { if (s.length >= 5) b.impresa('primoballo', 1, k); } } }, { n: 4, t: 'Batti 4 boss strappandogli addosso il vestito.', h: { ucciso(b, k, i, e) { if (capo(b, e) && b.f.strappa) b.impresa('primoballo', 1, k); } } }] },
  ditale: { n: 20, t: 'Strappa il vestito 20 volte.', h: { strappo(b) { b.impresa('ditale'); } } },
  imbastitura: { n: 10, t: 'Strappa un vestito con almeno tre colori, 10 volte.', h: { strappo(b, v, s) { if (new Set(s).size > 2) b.impresa('imbastitura'); } } },
};
export const RUOLI_S = {
  modista: { di: 'sarta', n: 'Modista', col: '#ff7a6b', d: 'Fa cappelli bellissimi. E strappi migliori.',
    t: g => `Quando strappi il vestito fai il ${N('modista', 'strappo', g)}% di danni in più, e prendi ${N('modista', 'guardia', g)} Guardia per ogni toppa che avevi.`,
    h: { danno: (b, g, n, i, o) => o.f === 'tecnica' && stoffa(b) != null ? n * (1 + N('modista', 'strappo', g) / 100) : n, strappo: (b, g, s) => b.dai(N('modista', 'guardia', g) * Math.max(1, (s || '').length)) },
    roba: { arma: ['ago', 'primoballo', 'pugnale'], cimelio: ['rocchetto', 'bottoniera', 'incudine', 'bilancia', 'lente'], mano: ['ditale', 'spillone', 'nodo'], incanto: ['clessidra', 'acciarino'] } },
  rammendatrice: { di: 'sarta', n: 'Rammendatrice', col: '#9db650', d: 'Dove passa lei, il buco si vergogna.',
    t: g => `Ogni toppa che cuci ti dà ${N('rammendatrice', 'guardia', g)} Guardia. Quando strappi il vestito recuperi ${N('rammendatrice', 'cura', g)} punti vita.`,
    h: { toppa: (b, g) => b.dai(N('rammendatrice', 'guardia', g)), strappo: (b, g) => b.cura(N('rammendatrice', 'cura', g)) },
    roba: { arma: ['metro', 'primoballo', 'scudone'], cimelio: ['fodera', 'puntaspilli', 'fascia', 'guscio', 'sughero'], mano: ['nodo', 'imbastitura', 'parata'], incanto: ['sale', 'ampolla'] } },
  stilista: { di: 'sarta', n: 'Stilista', col: '#fbc447', d: 'Quest\'anno va il sotterraneo.',
    t: g => `La prima toppa che cuci in ogni turno è d'oro. E quando strappi il vestito, ogni toppa d'oro fa salire i danni del ${N('stilista', 'oro', g)}%. Quando ne cuci una prendi ${N('stilista', 'guardia', g)} Guardia.`, h: { toppa: (b, g, c) => { if (c === 'o') b.dai(N('stilista', 'guardia', g)); }, danno: (b, g, n, i, o) => o.f === 'tecnica' && stoffa(b) != null ? n * (1 + conta(stoffa(b), 'o') * N('stilista', 'oro', g) / 100) : n },
    roba: { arma: ['primoballo', 'ago', 'dadi'], cimelio: ['gessetto', 'rocchetto', 'moneta', 'bottone', 'filo'], mano: ['imbastitura', 'ditale', 'specchio'], incanto: ['fischio', 'corno'] } },
};
export const SCAFFALI_S = {
  sarta: {
    forbicine: { n: 'Forbici arrotate', ico: 'forbici', per: 'modista', t: v => `Quando strappi il vestito fai il ${8 * v}% di danni in più.`, h: { danno: (b, v, n, i, o) => o.f === 'tecnica' && stoffa(b) != null ? n * (1 + 0.08 * v) : n } },
    filetto: { n: 'Filo di scorta', ico: 'rocchetto', per: 'rammendatrice', t: v => `Ogni toppa che cuci ti dà ${v} Guardia.`, h: { toppa: (b, v) => b.dai(v) } },
    orlo: { n: 'Orlo già fatto', ico: 'gessetto', per: 'stilista', t: v => `Cominci ogni scontro con almeno ${v + 1} toppe addosso.`, h: { inizioScontro(b, v) { for (const c of 'rvr') if (abito(b).length < v + 1) cuci(b, abito(b).at(-1) === c ? 'v' : c, 1); } } },
  },
};
export const FORME_S = {
  bambola: { di: 'sarta', n: 'Bambola di pezza', fam: 'Toppe', g: 'toppar', col: '#dd9be0', d: 'Hai più cuciture che ossa. Stai benissimo.', q: 120, quanto: P => P.cucite || 0, cosa: 'toppe cucite', t: () => 'Una volta per scontro, se stai per cadere, si strappa il vestito al posto tuo: ti rialzi con 4 punti vita per ogni toppa.',
    h: { morte(b) { const P = b.P, n = abito(b).length; if (P.hp > 0 || !n || b.g.ricucita) return; b.g.ricucita = 1; const s = P.abito; P.abito = ''; P.hp = Math.min(P.hpMax, 4 * n); b.evento({ t: 'strappo', s, i: -1, resta: '' }); b.evento({ t: 'rialzati', hp: P.hp, s: 'Ricucita!' }); } } },
};
export const CONTRO_S = {
  tarme: { n: 'Libera le tarme', g: 'tarma', q: 'Bella stoffa. Buona, anche.', t: () => 'Le tarme mangiano le due toppe più vecchie del vestito.', chi: 'sarta', ora: b => abito(b).length > 3, subito(b) { b.P.abito = abito(b).slice(2); b.evento({ t: 'toppa', c: '', abito: b.P.abito, max: tetto(b) }); } },
};

// ================= IN DUE =================
const con = (b, chi) => b.altro?.P.chi === chi ? b.altro : null, LG = () => K().legami, sale = (b, x) => x[0] + x[1] * Math.min(3, zona(b.P));
export const LASCIA_S = {
  sarta: { n: 'Un punto al volo', g: 'toppav', br: b => `+${sale(b, K().lascia)} Guardia`, t: b => `La prossima mossa ti dà ${sale(b, K().lascia)} Guardia, e cuce una toppa sul vestito della Sarta: del suo colore, se è diverso da quella prima.`, dopo(b, a) { b.dai(sale(b, K().lascia)); const l = con(b, 'sarta'); if (l) cuci(l, DI[a]); } },
};
export const LEGAMI_S = { // la Primadonna no: si lega solo con Ctrl+Z e con Tempera
  'garzone+sarta': { n: 'Grembiule su misura', t: 'Il vestito della Sarta ripara anche il Garzone, e su di lui vale il doppio.', h: { dannoNemico(b, v, n) { const l = b.P.chi === 'garzone' && con(b, 'sarta'); return l ? n * Math.max(0.4, 1 - 2 * ripara(l)) : n; } } },
  'dottore+sarta': { n: 'Punti di sutura', t: () => `Ogni toppa che la Sarta cuce vi cura tutti e due di ${LG().sutura}.`, h: { toppa(b) { b.cura(LG().sutura); b.altro?.cura(LG().sutura); } } },
  'sarta+zolfo': { n: 'Stracci imbevuti', t: () => `Quando la Sarta strappa il vestito gli stracci prendono fuoco: tutti i nemici prendono Brucia 1 per ogni toppa, più ${LG().stracci[0]}, e ${LG().stracci[1]} in più ogni tre piani.`, h: { strappo(b, v, s) { if (!b.fine) (b.altro || b).statoTutti('brucia', s.length + sale(b, LG().stracci)); } } },
  'ctrlz+sarta': { n: 'Taglia e incolla', t: 'Quando la Sarta strappa il vestito, Ctrl+Z gliene incolla addosso di nuovo metà. Una volta per turno.', h: { strappo(b, v, s) { if (!b.altro || b.f.incolla || b.fine) return; b.f.incolla = 1; const n = Math.ceil(s.length / 2), P = b.P; P.abito = (s.slice(-n) + (P.abito || '')).slice(-tetto(b)); b.evento({ t: 'toppa', c: s.at(-1), abito: P.abito, max: tetto(b), incolla: n }); } } },
  'sarta+tempera': { n: 'Stoffa dipinta', t: () => `Tempera fa il ${LG().tinta}% di danni in più per ogni colore diverso che la Sarta ha addosso.`, h: { danno: (b, v, n) => { const l = b.P.chi === 'tempera' && b.L?.bs[1 - b.k]; return l ? n * (1 + colori(l) * LG().tinta / 100) : n; } } },
  'cartomante+sarta': { n: 'Asso nella manica', t: 'La prima coppia che la Cartomante fa in ogni turno cuce una toppa d\'oro sul vestito della Sarta.', h: { coppia(b) { const l = con(b, 'sarta'); if (!l || b.f.manica) return; b.f.manica = 1; cuci(l, 'o', 1); } } },
  'astrologo+sarta': { n: 'Notte stellata', t: () => 'Quando la Sarta strappa il vestito, cade una stella dell\'Astrologo ogni due toppe.', h: { strappo(b, v, s, i) { const l = con(b, 'astrologo'); if (l) for (let k = Math.floor(s.length / 2); k > 0 && !b.fine; k--) cade(l, l.foes[i]?.hp > 0 ? i : l.aCaso(), sale(b, LG().stelle)); } } },
};
for (const k in LEGAMI_S) { const L = LEGAMI_S[k]; if (typeof L.t === 'function') Object.defineProperty(L, 't', { get: L.t, enumerable: true }); }
export const SUOI_S = ['abito', 'cucite', 'strappi']; // quello che è solo suo
// quanto vale il vestito che ha addosso, per i giocatori automatici di prova/
export const votoS = b => { if (b.P.chi !== 'sarta') return 0; const s = abito(b), n = s.length; return n ? strappo(b, s) * 0.62 * (REGOLE.armi[b.P.arma.id]?.[1] ?? 1) + n * 1.6 : 0; };

export const PERSONAGGI_S = {
  sarta: {
    n: 'La Sarta', corto: 'Sarta', prep: ['alla ', 'con la ', 'la '], fig: 'sarta', hp: 46, car: { for: 9, des: 17, cos: 14, int: 10, sag: 10, car: 14 }, classe: ['sartoria', 'filo', 'guardia', 'mischia'], gusti: { sartoria: 5, filo: 5, guardia: 1.7, mischia: 1.4, scena: 1, fortuna: 0.8, magia: 0.8, sangue: 0.7, tiro: 0.6, bestie: 0.6 },
    spiriti: { bottaio: 2.2, topo: 1.9, eco: 1.8, brina: 1.4, brace: 1.1, muffa: 1, sete: 0.8, lampo: 0.8 }, dice: 'Sartoria, Armatura, Mischia', arma: 'forbici', mano: 'rammendo', q: 'Stai fermo, che ti prendo le misure.', t: 'Ogni mossa diversa è una toppa sul vestito. Finché lo porti ti ripara. Quando vuoi lo strappi, e fa malissimo.',
    sempre: { n: 'Il vestito di toppe', og: 'rocchetto', t: b => `Ogni mossa diversa da quella prima cuce una toppa. Ognuna ferma il ${quota(b)} dei danni che prendi, e il vestito resta addosso anche dopo lo scontro. Lo strappi con la Tecnica, quando decidi tu.` },
    stanza: 'sartoria', mancina: 'Dal cestino del cucito', suoi: 'Merceria', libera: { forbici: 1, rammendo: 1 }, inizio: () => ({ abito: '', cucite: 0, strappi: 0 }), dove: 'Qualcuno, laggiù, cuce di notte. Dicono che apra solo a chi è già cambiato almeno una volta.',
    carta: (b, a, i, m) => { if (a === 'tecnica' && b.def('tecnica').puo) return m; const c = siCuce(b, a); return c ? { ...m, gl: [...(m.gl || []), TOPPE[c].g] } : m; }, h: SARTA_H, lascia: LASCIA_S.sarta,
  },
};
export const FAMIGLIE_S = { sartoria: 'Sartoria', filo: 'Filo' };
