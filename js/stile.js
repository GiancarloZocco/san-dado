// Cosa si vede addosso. Non tutto quello che hai preso: solo quello che ti cambia davvero lo stile.
// L'arma con il suo effetto, la veste, una mutazione alla volta e pochi segni, mai due nello stesso posto. Il resto si legge nella scheda.
import { CIMELI } from './cimeli.js';
import { DONI } from './spiriti.js';
import { famDi } from './bivio.js';
import { MITICHE } from './mitiche.js';

export const QUANTI = { segni: 3, mutato: 1 }; // quanti segni al massimo, da normale e con una mutazione addosso
// Dove sta il segno di ogni dono, e quanto cambia chi lo porta. "arma": è l'effetto sull'arma e non conta. Chi non c'è si legge e basta
const DONO = {
  brace_colpo: ['arma'], brace_tecnica: ['aura', 2], brace_mano: ['mani', 2], brace_1: ['pelle', 3], brace_2: ['aura', 1], brace_leg: ['testa', 3], brace_4: ['aura', 2], brace_5: ['braccia', 2], brace_6: ['bocca', 2],
  muffa_colpo: ['arma'], muffa_tecnica: ['aura', 2], muffa_mano: ['braccia', 2], muffa_incanto: ['spalle', 3], muffa_1: ['aura', 2], muffa_2: ['pancia', 1], muffa_3: ['pelle', 3], muffa_leg: ['pelle', 3], muffa_6: ['braccia', 1],
  brina_colpo: ['arma'], brina_tecnica: ['aura', 2], brina_mano: ['mani', 1], brina_incanto: ['naso', 3], brina_1: ['petto', 2], brina_2: ['braccia', 2], brina_3: ['testa', 3], brina_leg: ['gambe', 3], brina_4: ['petto', 2],
  bott_tecnica: ['petto', 2], bott_mano: ['braccia', 2], bott_1: ['spalle', 2], bott_2: ['pancia', 3], bott_3: ['pancia', 1], bott_leg: ['pelle', 3], bott_6: ['testa', 2],
  sete_colpo: ['bocca', 3], sete_tecnica: ['collo', 2], sete_mano: ['pelle', 3], sete_incanto: ['occhi', 3], sete_1: ['mani', 2], sete_leg: ['schiena', 3], sete_4: ['orecchie', 2], sete_5: ['schiena', 3],
  lampo_colpo: ['arma'], lampo_tecnica: ['aura', 2], lampo_mano: ['aura', 2], lampo_incanto: ['sopra', 2], lampo_1: ['testa', 3], lampo_3: ['aura', 1], lampo_leg: ['occhi', 3], lampo_4: ['aura', 1], lampo_6: ['piedi', 2],
  eco_colpo: ['arma'], eco_tecnica: ['attorno', 2], eco_2: ['bocca', 3], eco_leg: ['attorno', 2], eco_4: ['spalle', 3], eco_5: ['bocca', 3], eco_6: ['orecchie', 3],
  piog_colpo: ['arma'], piog_tecnica: ['aura', 2], piog_mano: ['schiena', 3], piog_incanto: ['piedi', 2], piog_1: ['piedi', 3], piog_2: ['testa', 3], piog_3: ['testa', 3], piog_leg: ['gambe', 3], piog_4: ['aura', 1], piog_5: ['naso', 2], piog_6: ['sopra', 2],
  vent_colpo: ['arma'], vent_tecnica: ['aura', 1], vent_mano: ['spalle', 2], vent_incanto: ['gambe', 3], vent_1: ['bocca', 2], vent_2: ['schiena', 3], vent_3: ['orecchie', 2], vent_leg: ['piedi', 3], vent_4: ['aura', 2], vent_5: ['schiena', 2], vent_6: ['testa', 3],
  topo_colpo: ['bocca', 3], topo_tecnica: ['bocca', 2], topo_mano: ['mani', 2], topo_1: ['naso', 2], topo_2: ['orecchie', 3], topo_3: ['coda', 3], topo_leg: ['testa', 2], topo_4: ['petto', 2], topo_6: ['schiena', 2],
};
// I cimeli: quelli che si indossano [dove, quanto] e quelli che lasciano un segno sul corpo [dove, quanto, segno]
const COSA = {
  corona: ['testa', 4], cilindro: ['testa', 3], lente: ['occhi', 2], pipa: ['bocca', 2], dente: ['bocca', 1], sciarpa: ['collo', 3], catena: ['petto', 2], cinghia: ['vita', 1], guscio: ['schiena', 3], coda: ['coda', 2], feltro: ['piedi', 1], stomaco: ['pancia', 3],
  bulloni: ['collo', 3], grembiule: ['petto', 3],
  vetro: ['pelle', 3, 'tagli'], polvere: ['pelle', 2, 'fuliggine'], cubetto: ['braccia', 2, 'ghiaccio'], uovo: ['spalle', 2, 'cera'], fegato: ['pancia', 2, 'ferro'], cuore: ['petto', 2, 'cuore'], sughero: ['petto', 2, 'sughero'], contratto: ['mani', 3, 'inchiostro'], moneta: ['occhi', 2, 'moneta'],
};
const ARMA = { lancetta: 'tagli' }; // certe armi il segno lo lasciano su chi le usa
// Cosa occupa già ogni mutazione: lì sopra non si mette altro
const OCCUPA = {
  blindata: 'aura',
  faro: 'sopra aura',
  pioggia: 'testa sopra aura', vento: 'testa sopra collo attorno aura', grondaia: 'attorno vita aura', mongolfiera: 'testa sopra vita attorno aura',
  forno: 'pancia vita petto aura', penicillina: 'schiena attorno aura', granita: 'spalle collo aura', barile: 'schiena vita', sanguisuga: 'collo spalle', presa: 'petto pancia aura', ritornello: 'attorno vita aura', biblioteca: 'testa spalle naso',
  bambola: 'attorno pelle',
  settebello: 'attorno sopra aura', firmamento: 'attorno sopra aura',
  brace: 'testa aura pelle sopra', muffa: 'testa aura pelle spalle', brina: 'naso testa collo braccia aura pelle', bottaio: 'petto pancia pelle vita gambe', sete: 'schiena bocca occhi pelle attorno', lampo: 'sopra testa aura pelle', eco: 'attorno aura pelle', topo: 'naso bocca orecchie coda pelle piedi',
  diavolo: 'testa coda pelle', angelo: 'sopra schiena attorno',
  cannone: 'piedi attorno', minestrone: 'testa sopra', maestro: 'testa orecchie',
  volti: 'attorno sopra', ferro: 'pelle braccia petto pancia', mercurio: 'pelle braccia aura', versione: 'pelle aura', quadro: 'attorno sopra aura',
};
// Il costume del ruolo sta sempre in vista: dove sta, e cosa della mutazione gli lascia il posto
const RUOLO = { portinaia: 'collo petto', fabbraia: 'testa petto', scassinatrice: 'testa viso', accenditore: 'testa collo', notturno: 'testa petto', ladro: 'testa sopra spalle', modista: 'testa sopra', rammendatrice: 'testa petto', stilista: 'testa occhi collo', mazziera: 'testa collo', iettatrice: 'testa sopra petto', veggente: 'testa sopra spalle petto', oroscopista: 'testa orecchie petto', osservatore: 'testa sopra orecchie', lunatico: 'testa sopra spalle', cartomante: 'testa attorno sopra', gattara: 'testa spalle sopra', capocantina: 'testa bocca vita', meccanico: 'testa spalle', chirurgo: 'testa bocca naso', bombarolo: 'testa petto', alchimista: 'testa sopra bocca', speziale: 'testa occhi naso bocca petto', sistemista: 'testa collo sopra', hacker: 'testa occhi orecchie', ritrattista: 'testa collo', imbrattamuri: 'testa bocca naso', falsaria: 'testa occhi naso bocca', derattizzatore: 'testa schiena', acchiappabug: 'testa schiena' };
export const CEDE = ['s_fetta', 's_chioma', 's_dritti', 's_neve', 's_orecchie']; // con un cappello in testa questi pezzi di mutazione non si mettono
const domina = P => { const n = {}; let k = null; for (const d of P.doni || []) { const s = DONI[d.id]?.sp; if (s) n[s] = (n[s] || 0) + 1; } for (const s in n) if (n[s] > 1 && (!k || n[s] > n[k])) k = s; return k; }; // lo spirito di cui hai più doni, almeno due
export const mostrata = P => { const f = P.forme || []; return f.includes(P.aspetto) ? P.aspetto : f[f.length - 1] || null; }; // la mutazione che si vede: l'ultima, o quella che hai scelto tu
export const intera = P => MITICHE[P?.arma?.id] ? P.arma.id : null; // chi impugna una mitica non è più lui: si disegna tutta la figura
export function stile(P) {
  // Con una mitica addosso comanda lei: mutazione, doni e cimeli restano segni piccoli (il colore della corrente, gli occhi, due ciondoli) e niente la copre
  if (intera(P)) { const f = mostrata(P); return { ...P.uno, ...P, doni: [], cimeli: (P.cimeli || []).filter(id => COSA[id] && !CIMELI[id].costume).slice(-2), corpo: [], forme: f ? [f] : [], incanto: null, innesti: [], ruolo: null, spirito: domina(P) }; }
  const f = mostrata(P), presi = new Set((OCCUPA[f] || '').split(' ')), doni = [], cimeli = [], corpo = [], v = []; let n = f ? QUANTI.mutato : QUANTI.segni; if (P.innesti?.length > 1) n = Math.min(n, 2);
  const D = P.doni || [], C = P.cimeli || [], ultimo = (l, i) => i === l.length - 1 ? 2.5 : 0; // l'ultima cosa presa si nota di più: così vedi subito cosa ti ha fatto
  if (P.ruolo) for (const d of (RUOLO[P.ruolo] || 'testa').split(' ')) presi.add(d);
  if (ARMA[P.arma?.id]) { corpo.push(ARMA[P.arma.id]); presi.add('pelle'); }
  for (const id of C) if (CIMELI[id]?.costume) { cimeli.push(id); presi.add('testa'); } // con un ruolo la veste resta, il cappello no
  D.forEach((d, i) => { const s = DONO[d.id]; if (!s) return; if (s[0] === 'arma') doni.push(d); else if (DONI[d.id].sp !== famDi(f)) v.push([s[1] + (DONI[d.id].leg ? 3 : 0) + (d.r || 0) * 0.5 + ultimo(D, i) + i * 0.01, s[0], () => doni.push(d)]); });
  C.forEach((id, i) => { const s = COSA[id]; if (s) v.push([s[1] + (CIMELI[id].boss ? 2 : 0) + ultimo(C, i) + i * 0.01, s[0], () => s[2] ? corpo.push(s[2]) : cimeli.push(id)]); });
  for (const [, dove, metti] of v.sort((a, b) => b[0] - a[0])) { if (n <= 0) break; if (presi.has(dove)) continue; presi.add(dove); metti(); n--; }
  return { ...P.uno, ...P, doni, cimeli, corpo, forme: f ? [f] : [], incanto: null, innesti: (P.innesti || []).slice(0, 4) };
}

// ---------- i segni sul corpo: dicono con la pelle quello che la cosa fa ----------
const lungo = (x, y, a, b, c, d) => { const u = c - a, w = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * w) / (u * u + w * w))); return Math.hypot(x - a - u * t, y - b - w * t); };
const TAGLI = [[-0.17, 1.45, -0.06, 1.36], [-0.15, 1.03, 0.09, 0.9], [-0.1, 0.96, 0.1, 0.84]], GOCCE = [[-0.085, 1.375, 0.08], [-0.05, 0.96, 0.13], [0.05, 0.915, 0.1], [0.02, 0.88, 0.16]];
// x, y, z: il punto, con il corpo al centro. r: tre macchie di grandezza diversa. Restituisce il colore nuovo, o quello di prima
export function segna(quali, R, E, C, t, x, y, z, dove, nuda, r) {
  for (const k of quali) {
    if (k === 'tagli') {
      if (z > 0.08 && (dove === 'busto' || dove === 'testa' && nuda)) { let d = 9; for (const q of TAGLI) d = Math.min(d, lungo(x, y, ...q)); if (d < 0.012) return E.rosso; if (d < 0.026) return R.vino | C.SCURO; for (const [a, b, l] of GOCCE) if (Math.abs(x - a) < 0.009 && y < b && y > b - l) return E.rosso; }
      if (dove === 'braccio' && x < 0 && z > 0) { const u = Math.abs((y * 11 + x * 7) % 1 + (y * 11 + x * 7 < 0 ? 1 : 0) - 0.5); if (y > 0.78 && y < 1.02 && u < 0.1) return u < 0.045 ? E.rosso : R.vino | C.SCURO; }
    } else if (k === 'fuliggine') { if (z > -0.05 && (nuda ? r[1] > 0.5 : r[1] > 0.66)) return R.nero | (r[0] > 0.5 ? C.CHIARO : 0); }
    else if (k === 'ghiaccio') { if (x < 0 && (dove === 'braccio' || dove === 'mano')) return r[0] > 0.6 ? R.osso | C.CHIARO : R.acqua | C.CHIARO | C.LUCENTE; }
    else if (k === 'cera') { if (dove !== 'testa' && y > 1.14 - 0.34 * r[0] && y < 1.24) return R.vino | C.LUCIDO; }
    else if (k === 'ferro') { const d = Math.hypot(x * 0.9, y - 0.79); if (z > 0.06 && dove === 'busto' && d < 0.125) return d > 0.098 ? (Math.abs(Math.sin(Math.atan2(y - 0.79, x) * 4)) > 0.86 ? E.bianco : R.ferro | C.SCURO) : R.ferro | C.LUCENTE | C.CHIARO; }
    else if (k === 'cuore') { const a = x / 0.068, b = (y - 0.965) / 0.068 + 0.15, q = a * a + b * b - 1, s = q * q * q - a * a * b * b * b; if (z > 0.06 && dove === 'busto') { if (s < 0) return b > 0.3 && a < -0.1 && a > -0.7 ? E.giallo : E.rosso; if (Math.hypot(x, y - 0.965) < 0.105) return R.acqua | C.CHIARO | C.LUCENTE; } }
    else if (k === 'sughero') { const d = Math.hypot(x + 0.03, y - 0.95); if (z > 0.06 && dove === 'busto' && d < 0.085) return d > 0.066 ? R.legno | C.SCURO : r[2] > 0.62 ? R.legno | C.SCURO : R.legno | C.CHIARO; }
    else if (k === 'inchiostro') { if (x > 0 && dove === 'mano') return R.nero | C.LUCIDO; if (x > 0 && dove === 'braccio' && Math.abs(r[0] - 0.5) < 0.05) return R.nero; }
    else if (k === 'moneta') { const d = Math.hypot(x + 0.09, y - 1.457); if (z > 0.13 && d < 0.066) return d > 0.05 ? R.fuoco : Math.abs(x + 0.09) < 0.014 && d < 0.034 ? R.fuoco | C.SCURO : E.giallo; }
  }
  return t;
}
