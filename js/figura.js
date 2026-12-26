// Chi sei diventato: mette insieme corpo, arma, oggetti, doni e trasformazioni, e li tiene in vita sullo schermo.
import { M, Tela3D, modello, carica, esiste, direzione, RAMPE as R, LUCIDO, LUCENTE, CHIARO, SCURO, ACCESO as E, COLORI } from './modello.js';
import { ARMI, MANI, INCANTI } from './armi.js';
import { DONI } from './spiriti.js';
import { CIMELI } from './cimeli.js';
import { SUE } from './armi_sue.js';
import { stile, segna, CEDE } from './stile.js';

// Dove sono le mani e la cima della testa di ognuno
const MANI3 = { garzone: [[0.47, 0.9, 0.27], [-0.49, 0.95, 0.27]], diva: [[0.44, 0.98, 0.27], [-0.44, 0.98, 0.27]], dottore: [[0.55, 0.9, 0.38], [-0.48, 0.92, 0.37]], zolfo: [[0.475, 0.95, 0.3], [-0.475, 0.95, 0.3]], ctrlz: [[0.51, 1.13, 0.28], [-0.48, 1.06, 0.32]], tempera: [[0.58, 1.04, 0.28], [-0.39, 0.9, 0.28]], cartomante: [[0.51, 1.03, 0.27], [-0.49, 1.09, 0.27]], astrologo: [[0.52, 1.02, 0.28], [-0.465, 0.98, 0.29]], sarta: [[0.52, 0.98, 0.28], [-0.47, 1.02, 0.28]] };
const CIMA = { garzone: [0.02, 1.73], diva: [0, 1.74], dottore: [0, 1.7], zolfo: [0, 1.74], ctrlz: [0, 1.79], tempera: [0, 1.76], cartomante: [0, 1.78], astrologo: [0, 1.79], sarta: [0, 1.76] };
const PELLE = { garzone: [R.carne], diva: [R.osso], dottore: [R.carne, R.musco], zolfo: [R.carne], ctrlz: [R.carne], tempera: [R.carne], cartomante: [R.carne], astrologo: [R.carne], sarta: [R.carne] };
// Dove si porta ogni cimelio. Quelli che non ci sono pendono dalla cintura
const DOVE = { corona: 'testa', cilindro: 'testa', lumino: 'testa', regina: 'testa', gatta: 'testa', velo: 'testa', vedova: 'testa', moneta: 'collo', pendolo: 'collo', osso: 'collo', spilla: 'petto', bottone: 'petto', sughero: 'petto', cuoremolla: 'petto', tessera: 'petto', vetro: 'petto', lente: 'occhio', pipa: 'bocca', ragno: 'spalla', impagliato: 'spalla', nera: 'spalla', conchiglia: 'spalla', valvola: 'spalla', catalizzatore: 'spalla', forum: 'spalla', modella: 'spalla', grammofono: 'spalla',
  guscio: 'schiena', mantice: 'schiena', sedia: 'schiena', tavolap: 'schiena', diploma: 'schiena', commento: 'schiena', gancio: 'schiena', doratura: 'schiena', ciocco: 'schiena', contratto: 'schiena', polvere: 'schiena', aquilone: 'aria', rubinetto: 'pancia', stomaco: 'pancia', grembiule: 'davanti', feltro: 'piedi', molla: 'petto', trappolina: 'piede', ferro: 'piede' };
const FATTI = { cinghia: 's_cinghia', sciarpa: 's_sciarpa', bulloni: 's_bulloni', catena: 's_catena', dente: 's_caninooro', coda: 's_coda', arlecchino: 's_giullare' }; // questi hanno un modello tagliato sul corpo
const POSA = { falcetto: { gy: 1.0, gz: -0.5 }, balestra: { gy: 0.7 }, registro: { gy: -0.35 }, pistoni: { gy: 0.5 }, mouse: { gy: 0.4 }, maschere: { gz: -0.42 }, cucite: { gz: -0.4 }, tremaschere: { gz: -0.4 }, porcellana: { gz: -0.42 }, scudone: { gy: 0.35 } }; // come si tengono certe armi
const ALTO = { corona: 0.22, cilindro: 0.36, regina: 0.26, lumino: 0.2, gatta: 0.06, velo: 0.02, vedova: 0.14 };
// Cosa lascia addosso ogni dono: un pezzo (p), qualcosa sulla pelle o sull'arma (su), qualcosa che si muove (e)
const SEGNI = {
  brace_colpo: { su: 'arma_fuoco', e: 'armaFuoco' }, brace_tecnica: { e: 'spalleFuoco' }, brace_mano: { su: 'mani_brace' }, brace_incanto: { p: 's_miccia', e: 'miccia' }, brace_1: { su: 'crepe' }, brace_2: { e: 'fumo' }, brace_3: { p: 's_fascina' }, brace_leg: { p: 's_chioma', e: 'testaFuoco' }, brace_4: { e: 'faville' }, brace_5: { p: 's_corteccia' }, brace_6: { p: 's_fiammifero' },
  muffa_colpo: { su: 'arma_muffa' }, muffa_tecnica: { e: 'spore' }, muffa_mano: { su: 'crosta' }, muffa_incanto: { p: 's_funghi' }, muffa_1: { e: 'puzza' }, muffa_2: { su: 'fermenti', e: 'bolle' }, muffa_3: { su: 'vene' }, muffa_leg: { su: 'buchi' }, muffa_4: { p: 's_campana', vetro: R.acqua }, muffa_5: { volo: 's_moscerino', n: 3 }, muffa_6: { gomiti: 's_filante' },
  brina_colpo: { su: 'arma_gelo', arma: 's_ghiaccioli' }, brina_tecnica: { e: 'neve' }, brina_mano: { mani: 's_pallina' }, brina_incanto: { p: 's_carota' }, brina_1: { p: 's_cuoregelo' }, brina_2: { gomiti: 's_ghiaccioli' }, brina_3: { p: 's_neve' }, brina_leg: { p: 's_palla' }, brina_4: { p: 's_bottoni', davanti: 1 }, brina_5: { p: 's_pettirosso' }, brina_6: { p: 's_pozza' },
  bott_colpo: { arma: 's_doga' }, bott_tecnica: { p: 's_cerchi', vita: 1 }, bott_mano: { su: 'doghe' }, bott_incanto: { p: 's_palizzata' }, bott_1: { p: 's_chiodi' }, bott_2: { p: 's_pancia' }, bott_3: { p: 's_tappo', davanti: 1 }, bott_leg: { su: 'legno' }, bott_4: { qui: ['s_etichetta', 0.98, -0.3, 0.002] }, bott_5: { p: 's_dondolo' }, bott_6: { p: 's_vite' },
  sete_colpo: { p: 's_canini' }, sete_tecnica: { p: 's_buchini' }, sete_mano: { su: 'pallore' }, sete_incanto: { p: 's_occhirossi' }, sete_1: { mani: 's_unghie' }, sete_2: { volo: 's_pipistrello', n: 2 }, sete_3: { cinta: 's_calice' }, sete_leg: { p: 's_bara' }, sete_4: { p: 's_orecchiepunta', pelle: 1 }, sete_5: { p: 's_ali' }, sete_6: { qui: ['s_medaglia', 1.0, 0, 0.004] },
  lampo_colpo: { e: 'armaScintille' }, lampo_tecnica: { e: 'fulmini' }, lampo_mano: { e: 'archi' }, lampo_incanto: { p: 's_nuvola' }, lampo_1: { p: 's_dritti' }, lampo_2: { p: 's_parafulmine' }, lampo_3: { e: 'scosse' }, lampo_leg: { p: 's_lampadine' }, lampo_4: { e: 'pioggia' }, lampo_5: { p: 's_arcobaleno' }, lampo_6: { p: 's_saette' },
  eco_colpo: { eco: 'arma' }, eco_tecnica: { eco: 'corpo' }, eco_mano: { eco: 'mani' }, eco_incanto: { e: 'anelli' }, eco_1: { p: 's_voce' }, eco_2: { p: 's_cerotto' }, eco_3: { p: 's_fumetti' }, eco_leg: { eco: 'coro' }, eco_4: { p: 's_testina', pelle: 1 }, eco_5: { p: 's_megafono', gira: -0.85 }, eco_6: { p: 's_conchiglie', pelle: 1 },
  topo_colpo: { p: 's_dentoni' }, topo_tecnica: { p: 's_guance', pelle: 1 }, topo_mano: { mani: 's_zampina' }, topo_incanto: { topi: 2 }, topo_1: { p: 's_baffi' }, topo_2: { p: 's_orecchie' }, topo_3: { p: 's_coda' }, topo_leg: { p: 's_coroncina', topi: 3 }, topo_4: { p: 's_pelo' }, topo_5: { qui: ['s_taschino', 0.7, 0.5, 0.002] }, topo_6: { p: 's_gobba' },
};
const COLSP = { brace: R.fuoco, muffa: R.musco, brina: R.acqua, bottaio: R.legno, sete: R.vino, lampo: R.blu, eco: R.rosa, topo: R.topo };
// Quando la trasformazione è fatta: cosa spunta tutto insieme, e che luce c'è dietro
const MUTA = {
  brace: { p: ['s_chioma'], e: ['fuoco', 'testaFuoco'], luce: R.fuoco }, muffa: { p: ['s_fetta', 's_mosche'], e: ['puzza', 'spore'], luce: R.musco }, brina: { p: ['s_carota', 's_neve', 's_rametti', 's_sciarpa'], e: ['neve'], luce: R.acqua },
  bottaio: { p: ['s_botte'], e: [], luce: R.legno }, sete: { p: ['s_mantello', 's_canini', 's_occhirossi'], volo: ['s_pipistrello', 2], e: [], luce: R.vino }, lampo: { p: ['s_nuvola', 's_dritti'], e: ['fulmini', 'archi', 'pioggia'], luce: R.viola },
  eco: { eco: 'coro', e: ['anelli'], luce: R.rosa }, topo: { p: ['s_orecchie', 's_muso', 's_coda'], topi: 2, e: [], luce: R.topo },
  diavolo: { p: ['s_corna', 's_codad'], e: [], luce: R.vino }, angelo: { p: ['s_aureolas', 's_aliangelo'], e: ['bagliori'], luce: R.fuoco },
  cannone: { p: ['s_pallac'], e: ['fumo'], luce: R.ferro }, minestrone: { p: ['s_pentolac'], e: ['bolle'], luce: R.fuoco }, maestro: { p: ['s_cappcarta'], e: [], luce: R.legno },
  volti: { giro: ['s_masct', 's_mascc', 's_mascg'], e: [], luce: R.vino }, ferro: { e: ['bagliori'], luce: R.ferro }, mercurio: { e: ['gocce'], luce: R.ferro }, versione: { e: ['codice', 'guasto'], luce: R.musco }, quadro: { p: ['s_cornice'], e: ['schizzi'], luce: R.fuoco },
};
const ACCENTI = [E.rosso, E.giallo, E.ciano, E.viola, E.verde, E.arancio];

const caso3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) & 65535) / 65535; }, liscia = t => t * t * (3 - 2 * t);
function rumore(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = liscia(x - i), b = liscia(y - j), c = liscia(z - k), L = (u, v, t) => u + (v - u) * t, q = d => L(L(caso3(i, j, k + d), caso3(i + 1, j, k + d), a), L(caso3(i, j + 1, k + d), caso3(i + 1, j + 1, k + d), a), b); return L(q(0), q(1), c); }
const macchie = (m, f, s) => { const c = m['r' + f + s] ||= new Float32Array(m.N); if (!c.ok) { for (let i = 0; i < m.N; i++) c[i] = rumore(m.p[i * 3] * f + s * 7.3, m.p[i * 3 + 1] * f + s * 3.1, m.p[i * 3 + 2] * f + s * 5.7); c.ok = 1; } return c; };
const luceVera = t => (t & 15) === 15; // i colori accesi restano come sono

export class Figura {
  constructor(canvas, { W = 176, H = 208, S = 80, quieto = false } = {}) { this.t3 = new Tela3D(canvas, W, H, S); this.quieto = quieto; this.giro = -0.35; this.spinta = 0; this.preso = null; this.fermo = 0; this.gr = []; this.archi = []; this.parti = []; this.eff = []; this.luci = []; this.t = 0; this.flash = null; this.lampo = 0; this.colpo = -1; this.anello = 0; }
  // Quali modelli servono a questa persona
  static nomi(tutto) {
    const P = stile(tutto), chi = P.chi || 'garzone', n = [chi, 'piedistallo', P.arma?.id, P.mano?.id, P.incanto?.id, ...(P.cimeli || []).map(c => FATTI[c] || c), ...(P.innesti || []).map(x => 'pz_' + x)]; if (chi === 'diva') n.push('nana'); if (P.ruolo) n.push('s_r_' + P.ruolo); if (P.mano?.id === 'mantello') n.push('s_mantello');
    for (const d of P.doni || []) { const s = SEGNI[d.id]; if (s) n.push(s.p, s.arma, s.mani, s.gomiti, s.volo, s.cinta, s.qui?.[0], s.topi && 's_topino'); else if (DONI[d.id].duo) n.push('s_bottiglietta'); }
    for (const f of P.forme || []) { const u = MUTA[f]; if (u) n.push(...(u.p || []), ...(u.giro || []), u.volo?.[0], u.topi && 's_topino'); } if (P.arma?.id === 'primo') n.push('s_garzonetto'); if (P.arma?.id === 'falena') n.push('s_falenina');
    return [...new Set(n.filter(x => x && esiste(x)))];
  }
  async veste(P, intanto) { // se la rete è lenta fa vedere subito chi è, e il resto se lo mette quando arriva
    const giro = ++this.anello, nomi = Figura.nomi(P), chi = P.chi || 'garzone', tutto = carica(nomi).then(() => 1);
    if (!nomi.every(modello) && await Promise.race([tutto, new Promise(r => setTimeout(r, 450, 0))]) === 0) { await carica([chi]); if (giro !== this.anello) return false; if (modello(chi) && !nomi.every(modello)) { this.componi(P); intanto?.(); } }
    await tutto; if (giro !== this.anello) return false; if (!modello(chi)) throw new Error('la figura non arriva'); this.componi(P); return true;
  }

  componi(tutto) {
    const P = stile(tutto), marchi = P.corpo, copri = P.ruolo && !['gattara', 'sistemista'].includes(P.ruolo), chi = P.chi || 'garzone', B = modello(chi), H = MANI3[chi], hx = chi === 'tempera' ? 0.04 : 0, doni = (P.doni || []).map(d => d.id), forme = P.forme || [], cose = P.cimeli || [], ha = id => doni.includes(id), parti = this.parti = [], eff = this.eff = [], luci = this.luci = [];
    this.P = P; this.chi = chi; this.H = H; this.hx = hx; this.volanti = []; const una = M.una(), dx = hx ? M.posa(hx, 0, 0) : una;
    const metti = (n, A, info, o = {}) => { const m = modello(n); if (!m) return null; const q = { m, A, info, id: info ? parti.length + 2 : 1, ...o }; parti.push(q); return q; };
    const e = (...l) => { for (const x of l) if (x && !eff.includes(x)) eff.push(x); };
    // quanto è largo il corpo a una certa altezza, guardando da una certa parte (e se c'è una botte, conta la botte)
    const memo = {}, largo = (y, a) => { const k = `${y.toFixed(2)},${a.toFixed(1)}`; if (memo[k]) return memo[k]; let r = 0.1; const s = Math.sin(a), c = Math.cos(a); for (let i = 0; i < B.N; i++) { if (Math.abs(B.p[i * 3 + 1] - y) > 0.035) continue; const x = B.p[i * 3] - hx, z = B.p[i * 3 + 2], d = x * s + z * c; if (d > r && Math.abs(x * c - z * s) < 0.07 && Math.hypot(x, z) < 0.6 && !(Math.abs(x) > 0.36 && y > 0.7)) r = d; }
      const botte = forme.includes('bottaio') ? [0.66, 0.5, 0.44, 0.1] : ha('bott_2') ? [0.76, 0.33, 0.37, 0.07] : null; if (botte && Math.abs(y - botte[0]) < botte[1]) r = Math.max(r, botte[2] + botte[3] * (1 - ((y - botte[0]) / botte[1]) ** 2)); if (ha('brina_leg') && y < 0.75) r = Math.max(r, 0.5 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.36) / 0.46) ** 2))); return memo[k] = r; };
    const intorno = (y, a, fuori = 0.02, o = {}) => { const r = largo(y, a) + fuori; return M.posa(hx + r * Math.sin(a), y, r * Math.cos(a), { gy: a, ...o }); };
    const zona = (x, y, z) => Math.hypot(x - H[0][0], y - H[0][1], z - H[0][2] + 0.05) < 0.15 || Math.hypot(x - H[1][0], y - H[1][1], z - H[1][2] + 0.05) < 0.15 ? 'mano' : y > 1.12 && Math.hypot(x - hx, (y - 1.45) * 0.8, z) < 0.34 ? 'testa' : Math.abs(x - hx) > 0.27 && y > 0.66 ? 'braccio' : y < 0.5 ? 'gambe' : 'busto';

    // ---- il corpo: pelle e vestiti cambiano colore
    const mat = B.m.slice(), r9 = macchie(B, 9, 0), r5 = macchie(B, 5, 1), r16 = macchie(B, 16, 2), fam = forme.filter(f => MUTA[f] && !['volti', 'versione', 'quadro', 'ferro', 'mercurio', 'angelo', 'cannone', 'minestrone', 'maestro'].includes(f)), abito = cose.find(c => CIMELI[c]?.costume);
    const pelli = {
      brace: (t, i) => Math.abs(r9[i] - 0.5) < 0.045 ? (r5[i] > 0.5 ? E.arancio : E.giallo) : Math.abs(r9[i] - 0.5) < 0.08 ? E.rosso : R.nero | (t & 64), muffa: (t, i) => r16[i] > 0.72 ? R.blu | CHIARO : r9[i] > 0.7 ? R.musco | CHIARO : r9[i] < 0.24 ? R.fuoco | CHIARO : R.osso | CHIARO,
      brina: (t, i) => r9[i] > 0.7 ? R.acqua | CHIARO : R.osso | CHIARO, bottaio: (t, i, x) => Math.abs(Math.sin(x * 34)) < 0.16 ? R.legno | SCURO : R.legno | (t & 192), sete: t => R.osso | CHIARO | (t & SCURO), lampo: (t, i) => Math.abs(r9[i] - 0.5) < 0.022 ? E.giallo : R.viola | CHIARO,
      eco: (t, i, x) => x < hx ? R.rosa | CHIARO : R.viola | CHIARO, topo: (t, i) => r16[i] > 0.62 ? R.topo | CHIARO : R.topo | (t & 192), diavolo: (t, i) => r16[i] > 0.7 ? R.vino | CHIARO : R.vino | CHIARO | (t & 64),
    };
    const vesti = {
      brace: (t, i, x, y) => { const k = r5[i] + (0.55 - y) * 0.35; return k > 0.74 ? (Math.abs(r9[i] - 0.5) < 0.07 ? E.arancio : R.nero | SCURO) : t; }, muffa: (t, i) => r5[i] > 0.68 ? (r16[i] > 0.55 ? R.blu | CHIARO : R.musco | CHIARO) : t, brina: (t, i, x, y, z, ny) => ny > 0.42 || r5[i] > 0.78 ? R.osso | CHIARO : t,
      topo: (t, i, x, y) => y > 1.02 || r5[i] > 0.74 ? R.topo | (t & 192) : t, eco: (t, i, x) => Math.abs(x - hx) < 0.014 ? (x < hx ? R.rosa : R.viola) | CHIARO : t, lampo: (t, i) => Math.abs(r5[i] - 0.5) < 0.012 ? E.giallo : t, sete: t => (t & 15) === R.carne ? t : t, bottaio: t => t, diavolo: (t, i, x, y) => y < 0.34 && r5[i] > 0.42 ? R.nero | LUCIDO : t,
    };
    for (let i = 0; i < B.N; i++) {
      const x = B.p[i * 3], y = B.p[i * 3 + 1], z = B.p[i * 3 + 2]; let t = mat[i]; const zo = zona(x, y, z), base = t & 15, nuda = !luceVera(t) && PELLE[chi].includes(base) && (chi !== 'diva' || (zo === 'mano' || y > 1.0)) && !(chi === 'dottore' && base === R.musco && x > 0);
      if (!luceVera(t)) {
        if (abito && chi === 'diva' && !nuda && y < 1.03) { const a = Math.atan2(x, z); if (abito === 'arlecchino' && base !== R.pietra) { const u = Math.floor(a * 2.55 + y * 8), v = Math.floor(a * 2.55 - y * 8 + 40); t = [R.vino | CHIARO, R.fuoco, R.acqua, R.osso | CHIARO][(u + 2 * v + 80) % 4]; } else if (abito === 'velo') t = base === R.nero ? R.acqua | CHIARO : R.osso | CHIARO; else if (abito === 'regina') t = base === R.nero ? R.vino | LUCIDO : R.fuoco | LUCENTE; else if (abito === 'vedova') t = Math.abs(Math.sin(a * 13)) < 0.2 || Math.abs(Math.sin(y * 34)) < 0.2 ? R.viola : t; }
        if (nuda) {
          if (ha('sete_mano')) t = pelli.sete(t); if (ha('bott_leg') && zo === 'testa') t = pelli.bottaio(t, i, x); if (ha('muffa_3') && Math.abs(r9[i] - 0.5) < 0.035) t = R.blu | CHIARO; if (ha('brace_1') && Math.abs(r9[i] - 0.5) < 0.03) t = E.arancio;
          if (fam.length) t = pelli[fam[Math.min(fam.length - 1, r5[i] * 1.4 * fam.length - 0.2 * fam.length | 0)] || fam[0]](t, i, x, y);
        } else { const ny = direzione(B.q[i])[1]; for (const f of fam) t = vesti[f](t, i, x, y, z, ny); }
        if (ha('muffa_leg') && r5[i] > 0.77 && zo !== 'testa') t = R.nero | SCURO; if (ha('muffa_2') && z > 0.1 && Math.abs(x - hx) < 0.2 && y > 0.58 && y < 0.98 && r16[i] > 0.6) t = E.verde; if (ha('brace_1') && zo === 'busto' && Math.abs(r5[i] - 0.5) < 0.012) t = E.arancio;
        if (zo === 'mano' && ha('brace_mano')) t = r16[i] > 0.55 ? E.giallo : r16[i] > 0.35 ? E.arancio : E.rosso; if ((zo === 'braccio' || zo === 'mano') && ha('muffa_mano')) t = r16[i] > 0.66 ? R.musco | CHIARO : r16[i] < 0.3 ? R.osso | SCURO : R.osso | CHIARO; if (zo === 'braccio' && ha('bott_mano')) t = Math.abs(Math.sin(y * 40)) < 0.16 ? R.legno | SCURO : R.legno | CHIARO;
        if (forme.includes('ferro')) t = R.ferro | LUCENTE | (t & 192); if (forme.includes('mercurio')) t = R.ferro | LUCENTE | (Math.sin(y * 17 + r5[i] * 9) > 0.2 ? CHIARO : t & 192); if (forme.includes('quadro') && r9[i] > 0.7) t = ACCENTI[Math.floor(r5[i] * 17) % 6]; if (forme.includes('versione') && Math.sin(y * 90) > 0.86) t = E.verde;
      }
      if (marchi.length) t = segna(marchi, R, E, { LUCIDO, LUCENTE, CHIARO, SCURO }, t, x - hx, y, z, zo, nuda, [r9[i], r5[i], r16[i]]);
      mat[i] = copri && y > 1.64 ? 255 : t; // sotto un cappello non spuntano né capelli né berretti
    }
    metti('piedistallo', una, null); this.corpo = metti(chi, una, null, { mat, corpo: 1 }); if (chi === 'diva') metti('nana', M.posa(-0.62, 0.04, 0.42, { gy: 0.35 }), { k: 'nana', id: 'nana' });

    // ---- l'arma, la Mancina e l'Incanto
    const W = P.arma && modello(P.arma.id), posa = POSA[P.arma?.id] || {}, presa = o => M.per(M.posa(H[0][0], H[0][1], H[0][2], { gz: -0.13 + (posa.gz || 0), gx: 0.12, gy: posa.gy || 0 }), o || una);
    if (W) {
      let wm = W.m; if (['brace_colpo', 'muffa_colpo', 'brina_colpo'].some(ha)) { wm = W.m.slice(); const a = macchie(W, 11, 3), b = macchie(W, 19, 4); for (let i = 0; i < W.N; i++) { const y = W.p[i * 3 + 1], sale = Math.max(0, Math.min(1, (y + 0.1) * 1.1)); if (ha('brace_colpo') && a[i] < 0.28 + sale * 0.36) wm[i] = b[i] > 0.6 ? E.giallo : b[i] > 0.36 ? E.arancio : E.rosso; else if (ha('muffa_colpo') && a[i] > 0.6) wm[i] = b[i] > 0.62 ? E.verde : b[i] > 0.4 ? R.musco | CHIARO : R.blu | CHIARO; else if (ha('brina_colpo') && a[i] > 0.42) wm[i] = b[i] > 0.6 ? R.osso | CHIARO : R.acqua | CHIARO | LUCENTE; } }
      this.arma = metti(P.arma.id, presa(), { k: 'arma', id: P.arma.id }, { mat: wm, arma: 1 }); if (ha('brina_colpo')) metti('s_ghiaccioli', presa(M.posa(0, 0.3, 0.02)), { k: 'dono', id: 'brina_colpo' }, { arma: 1 }); if (ha('bott_colpo')) metti('s_doga', presa(M.posa(0.07, 0.1, 0.02)), { k: 'dono', id: 'bott_colpo' }, { arma: 1 });
      if (ha('eco_colpo')) metti(P.arma.id, presa(M.posa(0.13, 0.05, -0.1)), { k: 'dono', id: 'eco_colpo' }, { arma: 1, spettro: 2, tinta: R.viola | CHIARO });
    }
    if (P.mano?.id === 'mantello') metti('s_mantello', dx, { k: 'mano', id: 'mantello' }); else if (P.mano && modello(P.mano.id)) { const m = modello(P.mano.id); let g = 0; for (let i = 0; i < m.N; i += 7) g = Math.max(g, Math.abs(m.p[i * 3]), Math.abs(m.p[i * 3 + 1])); const k = Math.min(1, 0.21 / g), A = M.posa(H[1][0] - Math.max(0, g * k - 0.12) * 0.9, H[1][1] - (g > 0.21 ? 0.06 : 0), H[1][2] + 0.03, { gz: 0.12, k }); metti(P.mano.id, A, { k: 'mano', id: P.mano.id }); if (ha('eco_mano')) metti(P.mano.id, M.per(A, M.posa(-0.13, 0.05, -0.1)), { k: 'dono', id: 'eco_mano' }, { spettro: 2, tinta: R.rosa | CHIARO }); }
    // ---- la cintura: si riempie girando intorno
    const giri = [0.95, -0.95, 1.55, -1.55, 2.2, -2.2, 0.5, -0.5, 2.8, -2.8]; let nc = 0; const cinta = () => { const q = nc++, a = giri[q % 10] + (q >= 10 ? 0.2 : 0), y = 0.8 - (q >= 10 ? 0.22 : 0); return intorno(y, a, 0.06, { gx: -0.05, k: 1.3 }); };
    if (P.incanto && modello(P.incanto.id)) metti(P.incanto.id, cinta(), { k: 'incanto', id: P.incanto.id });
    // ---- i pezzi che il dottore si è montato
    const POSTI = [[-0.36, 1.13, 0.02, -0.5], [0.02, 0.78, 0.28, 0], [0.24, 0.52, 0.2, 0.4], [-0.24, 0.52, 0.2, -0.4], [0, 1.02, -0.3, Math.PI], [0.12, 1.66, -0.05, 0]]; (P.innesti || []).forEach((id, j) => { const q = POSTI[j % 6]; metti('pz_' + id, M.posa(q[0], q[1], q[2], { gy: q[3], k: 0.85 }), { k: 'pezzo', id }); });
    // ---- i cimeli, ognuno al suo posto
    const n = {}, cima = CIMA[chi]; let sopra = ha('brina_3') || forme.includes('brina') ? 0.05 : 0;
    if (P.ruolo) metti('s_r_' + P.ruolo, dx, { k: 'ruolo', id: P.ruolo });
    for (const id of cose) {
      const info = { k: 'cimelio', id }; if (P.ruolo && CIMELI[id].costume) continue; if (FATTI[id]) { metti(FATTI[id], dx, info); continue; } const d = DOVE[id] || 'cinta', j = n[d] = (n[d] || 0) + 1, i = j - 1, lato = i % 2 ? -1 : 1; let A;
      if (d === 'testa') { A = M.posa(cima[0] + 0.015 * i * lato, cima[1] - 0.04 + sopra, id === 'velo' ? -0.1 : 0, { gz: 0.07 * lato * (i ? 1 : -0.6) }); sopra += ALTO[id] || 0.2; }
      else if (d === 'collo') A = intorno(1.02 - 0.075 * i, 0.12 * lato * (i ? 1 : 0), 0.03); else if (d === 'petto') A = intorno([1.0, 1.03, 0.9, 0.92, 0.83, 0.84][i % 6], [-0.45, 0.45, -0.25, 0.3, -0.5, 0.5][i % 6], 0.012);
      else if (d === 'spalla') A = M.posa(hx + lato * (0.3 - 0.05 * (i >> 1)), 1.18 + 0.02 * (i >> 1), -0.02 - 0.09 * (i >> 1), { gy: lato * 0.35 }); else if (d === 'schiena') { const q = [[0, 1.0], [-0.17, 0.7], [0.2, 0.72], [0.05, 1.32], [-0.26, 1.1], [0.28, 1.08]][i % 6]; A = M.posa(hx + q[0], q[1], -largo(Math.min(1.05, q[1]), Math.PI) - 0.1 - 0.045 * i, { gy: Math.PI, gz: 0.12 * lato * (i ? 1 : 0) }); }
      else if (d === 'occhio') A = M.posa(hx + 0.095, 1.455, 0.29, { gz: 0.5 }); else if (d === 'bocca') A = M.posa(hx - 0.04, 1.325, 0.27, { gy: 0.95, gz: 0.12 }); else if (d === 'pancia') A = intorno(0.66 - 0.16 * i, 0, 0.0, { gy: id === 'rubinetto' ? -Math.PI / 2 : 0 }); else if (d === 'davanti') A = intorno(1.0, 0, 0.015);
      else if (d === 'piedi') A = M.posa(hx, 0.0, 0.13); else if (d === 'piede') A = M.posa(hx + 0.24 * lato, 0.02 + 0.05 * (i >> 1), 0.2, { gy: 0.3 * lato }); else if (d === 'aria') A = M.posa(hx - 0.52, 1.9, -0.4, { gz: 0.1 }); else A = cinta(); metti(id, A, info);
    }
    // ---- i segni dei doni
    const pellePiu = (m, col) => { const o = m.m.slice(); for (let i = 0; i < m.N; i++) if ((o[i] & 15) === R.carne) o[i] = col | (o[i] & 192); return o; }, colPelle = fam.length ? { brace: R.nero, muffa: R.fuoco, brina: R.osso, bottaio: R.legno, sete: R.osso, lampo: R.viola, eco: R.rosa, topo: R.topo, diavolo: R.vino }[fam[0]] : chi === 'diva' || ha('sete_mano') ? R.osso | CHIARO : R.carne;
    let topi = 0; const vola = (n0, q, info) => { for (let j = 0; j < q; j++) this.volanti.push({ parte: metti(n0, una, info, { vola: 1 }), k: n0 === 's_pipistrello' ? 1.35 : 1, f: this.volanti.length * 2.1, r: 0.6 + 0.09 * (j % 2), y: n0 === 's_pipistrello' ? 1.98 + 0.12 * j : 1.35 + 0.28 * j }); };
    for (const id of doni) {
      const s = SEGNI[id], info = { k: 'dono', id }; if (!s) { const d = DONI[id]; if (d.duo) { const m = modello('s_bottiglietta'); if (m) { const o = m.m.slice(); for (let i = 0; i < m.N; i++) if ((o[i] & 15) === R.viola) o[i] = COLSP[d.duo[0]] | (o[i] & 240); else if ((o[i] & 15) === R.rosa) o[i] = COLSP[d.duo[1]] | (o[i] & 240) | CHIARO; metti('s_bottiglietta', cinta(), info, { mat: o }); } } continue; }
      const mu = MUTA[DONI[id].sp], fatta = forme.includes(DONI[id].sp); e(s.e);
      if (s.p && !(fatta && mu.p?.includes(s.p)) && !(s.p === 's_canini' && fatta)) { let A = s.gira ? M.posa(hx, 0, 0, { gy: s.gira }) : dx, o = {}; if (s.vita) { const k = Math.max(largo(0.9, 0.3), 0.2) / 0.29; A = M.posa(hx, 0, 0, { kx: k, ky: 1, kz: k }); } if (s.davanti) A = M.posa(hx, 0, largo(0.8, 0) - 0.34); if (s.pelle) o.mat = pellePiu(modello(s.p), colPelle); if (s.vetro) o.vetro = s.vetro; metti(s.p, A, info, o); }
      if (s.mani) for (const h of [0, 1]) metti(s.mani, M.posa(H[h][0], H[h][1], H[h][2] - (s.mani === 's_unghie' ? 0 : 0.05)), info); if (s.gomiti) for (const h of [0, 1]) metti(s.gomiti, M.posa(H[h][0] * 0.86, H[h][1] - 0.09, H[h][2] * 0.4), info);
      if (s.volo && !fatta) vola(s.volo, s.n, info); if (s.cinta) metti(s.cinta, cinta(), info); if (s.qui) metti(s.qui[0], intorno(s.qui[1], s.qui[2], s.qui[3]), info); if (s.topi) topi += s.topi; if (s.eco && s.eco !== 'arma' && s.eco !== 'mani') this.spettri(s.eco, metti, info, chi, mat);
    }
    // ---- le trasformazioni
    for (const f of forme) {
      const u = MUTA[f]; if (!u) continue; const info = { k: 'forma', id: f }; luci.push(u.luce); e(...(u.e || [])); for (const p of u.p || []) if (!(P.ruolo && CEDE.includes(p)) && !(p === 's_mantello' && P.mano?.id === 'mantello') && !(p === 's_sciarpa' && cose.includes('sciarpa')) && !(p === 's_coda' && cose.includes('coda'))) metti(p, dx, info);
      if (u.volo) vola(u.volo[0], u.volo[1], info); if (u.topi) topi = Math.max(topi, u.topi); if (u.eco) this.spettri(u.eco, metti, info, chi, mat); if (u.giro) u.giro.forEach((g, j) => this.volanti.push({ parte: metti(g, una, info, { vola: 1 }), f: j * 2.094, r: 0.78, y: 1.5, faccia: 1 }));
    }
    for (let j = 0; j < Math.min(4, topi); j++) { const q = [[0.5, 0.34, -0.5], [0.3, 0.52, 0.3], [-0.24, 0.55, -0.2], [-0.52, -0.1, 1.2]][j]; metti('s_topino', M.posa(q[0], 0.0, q[1], { gy: q[2] }), forme.includes('topo') ? { k: 'forma', id: 'topo' } : { k: 'dono', id: ha('topo_incanto') ? 'topo_incanto' : 'topo_leg' }, { topo: j + 1 }); }
    if (P.arma?.id === 'primo') { const q = Math.min(4, SUE.primo.fila({ P, mod: () => 0 })); for (let j = 0; j < q; j++) metti('s_garzonetto', M.posa([0.42, -0.44, 0.2, -0.2][j], 0, [-0.34, -0.3, -0.5, -0.5][j], { gy: [0.4, -0.4, 0.1, -0.1][j] }), { k: 'arma', id: 'primo' }, { spettro: 2, tinta: R.acqua | CHIARO }); }
    if (P.arma?.id === 'falena') for (let j = 0; j < 3; j++) this.volanti.push({ parte: metti('s_falenina', una, { k: 'arma', id: 'falena' }, { vola: 1 }), f: j * 2.3, r: 0.26, y: H[0][1] - 0.2 + 0.16 * j, cx: H[0][0], cz: H[0][2] });
    // Chi ha una nuvola o tre cappelli in testa viene disegnato un po' più piccolo: deve starci tutto
    let su = 2; for (const q of parti) if (!q.vola) for (let i = 0; i < q.m.N; i += 13) { const y = M.punto(q.A, q.m.p[i * 3], q.m.p[i * 3 + 1], q.m.p[i * 3 + 2])[1]; if (y > su) su = y; }
    const T = this.t3; T.S0 ||= T.S; T.S = Math.min(T.S0, T.H / (su - T.giu + 0.24));
    this.gr = []; this.archi = []; this.sfondo = null;
  }
  spettri(come, metti, info, chi, mat) { for (const [x, z, col] of come === 'coro' ? [[0.5, -0.3, R.viola], [-0.5, -0.3, R.rosa]] : [[0.36, -0.24, R.viola]]) metti(chi, M.posa(x, 0.02, z), info, { mat, spettro: 2, tinta: col | CHIARO, corpo: 1 }); }

  // ---- la vita: granelli, archi, luci
  punto(parte, su = 0) { const m = parte.m; for (let q = 0; q < 8; q++) { const i = Math.random() * m.N | 0, y = m.p[i * 3 + 1]; if (y >= su) return M.punto(parte.A2 || parte.A, m.p[i * 3], y, m.p[i * 3 + 2]); } return M.punto(parte.A2 || parte.A, 0, su, 0); }
  granello(x, y, z, o) { if (this.gr.length < 420) this.gr.push({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, d: 0.8, r: 2, ...o }); }
  nasce(dt) {
    const c = q => { const n = q * dt; return (n | 0) + (Math.random() < n % 1 ? 1 : 0); }, a = () => Math.random() - 0.5, H = this.H, fuoco = (p, k = 1) => this.granello(p[0], p[1], p[2], { vx: a() * 0.16, vz: a() * 0.16, vy: 0.35 + Math.random() * 0.5, d: (0.35 + Math.random() * 0.5) * k, c: 'fuoco', r: 3 });
    for (const e of this.eff) switch (e) {
      case 'fuoco': for (let k = c(120); k--;) fuoco(this.punto(this.corpo, 0.3)); break; case 'testaFuoco': for (let k = c(26); k--;) fuoco([this.hx + a() * 0.4, 1.7 + Math.random() * 0.2, a() * 0.3], 0.9); break; case 'spalleFuoco': for (let k = c(40); k--;) { const g = Math.random() < 0.5 ? -1 : 1; fuoco([this.hx + g * (0.24 + Math.random() * 0.14), 1.14, a() * 0.16], 1.1); } break; case 'armaFuoco': if (this.arma) for (let k = c(46); k--;) fuoco(this.punto(this.arma, 0.12), 0.8); break;
      case 'faville': for (let k = c(26); k--;) { const w = Math.random() * 6.28, q = 0.36 + Math.random() * 0.3; this.granello(this.hx + q * Math.sin(w), 0.1 + Math.random() * 1.1, q * Math.cos(w), { vx: a() * 0.3, vy: 0.45 + Math.random() * 0.5, vz: a() * 0.3, d: 1.3, c: 'fuoco', r: 1, onda: 0.06, f: Math.random() * 6 }); } break;
      case 'miccia': for (let k = c(24); k--;) this.granello(this.hx + 0.16, 2.12, 0.04, { vx: a() * 0.7, vy: Math.random() * 0.5, vz: a() * 0.7, d: 0.25, c: 'scintilla', r: 1, g: 1.4 }); break; case 'fumo': for (let k = c(9); k--;) this.granello(this.hx + a() * 0.3, 1.55 + Math.random() * 0.25, a() * 0.3, { vx: a() * 0.1, vy: 0.22 + Math.random() * 0.12, vz: a() * 0.1, d: 1.7, c: 'fumo', r: 4 }); break;
      case 'spore': for (let k = c(12); k--;) this.granello(a() * 1.3, Math.random() * 1.8, a() * 1.1, { vx: a() * 0.12, vy: 0.07, vz: a() * 0.12, d: 2.2, c: 'spora', r: 2 }); break; case 'puzza': for (let k = c(12); k--;) { const p = this.punto(this.corpo, 0.6); this.granello(p[0], p[1], p[2], { vy: 0.3, d: 1.5, c: 'puzza', r: 2, onda: 0.12, f: Math.random() * 6 }); } break; case 'bolle': for (let k = c(5); k--;) this.granello(this.hx + a() * 0.26, 0.75, 0.32, { vy: 0.24, vx: a() * 0.1, d: 1.1, c: 'bolla', r: 2 }); break;
      case 'neve': for (let k = c(20); k--;) this.granello(a() * 1.5, 2.3, a() * 1.2, { vy: -0.42 - Math.random() * 0.15, vx: a() * 0.1, d: 5, c: 'neve', r: Math.random() < 0.3 ? 2 : 1, onda: 0.05, f: Math.random() * 6 }); break; case 'pioggia': for (let k = c(26); k--;) this.granello(this.hx + a() * 0.5, 1.98, a() * 0.34, { vy: -1.7, d: 1.2, c: 'pioggia', r: 1, coda: 3 }); break; case 'gocce': for (let k = c(9); k--;) { const p = this.punto(this.corpo, 0.4); this.granello(p[0], p[1], p[2], { vy: 0, g: 1.6, d: 1.2, c: 'argento', r: 2 }); } break;
      case 'armaScintille': if (this.arma) for (let k = c(22); k--;) { const p = this.punto(this.arma, 0.12); this.granello(p[0], p[1], p[2], { vx: a() * 1.1, vy: a() * 1.1, vz: a() * 0.8, d: 0.18, c: 'scintilla', r: 1 }); } break; case 'scosse': if (Math.random() < 2.6 * dt) { const p = this.punto(this.corpo, 0.3), q = [p[0] + a() * 0.4, p[1] + a() * 0.4, p[2] + a() * 0.2]; this.arco(p, q, 0.11); } break; case 'archi': if (Math.random() < 3 * dt) this.arco(H[0], H[1], 0.14, 9); break;
      case 'fulmini': if (Math.random() < 0.75 * dt) { const w = Math.random() * 6.28, x = 0.6 * Math.sin(w), z = 0.55 * Math.cos(w); this.arco([x * 0.5, 2.5, z * 0.5], [x, 0.02, z], 0.17, 11, 2); if (!this.quieto) this.lampo = 0.14; } break; case 'anelli': this.onda = (this.onda || 0) + dt; if (this.onda > 1.1) { this.onda = 0; for (let k = 0; k < 40; k++) { const w = k * 0.157; this.granello(this.hx + 0.3 * Math.sin(w), 0.9, 0.3 * Math.cos(w), { vx: 0.42 * Math.sin(w), vz: 0.42 * Math.cos(w), d: 1.3, c: 'eco', r: 2 }); } } break;
      case 'bagliori': for (let k = c(3); k--;) { const p = this.punto(this.corpo, 0.2); this.granello(p[0], p[1], p[2] + 0.05, { d: 0.32, c: 'bagliore', r: 1 }); } break; case 'codice': for (let k = c(22); k--;) this.granello(a() * 1.9, 2.4, -0.5 + a() * 0.4, { vy: -0.9, d: 2.8, c: 'codice', r: 1, coda: 4 }); break; case 'schizzi': for (let k = c(5); k--;) { const w = Math.random() * 6.28; this.granello(0.66 * Math.sin(w), 1.1 + 1.05 * Math.cos(w), 0.06, { g: 0.5, d: 1, c: 'vernice', i: Math.random() * 6 | 0, r: 2 }); } break;
    }
  }
  arco(a, b, d, n = 5, r = 1) { const p = [a]; for (let i = 1; i < n; i++) { const t = i / n, s = 0.09; p.push([a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * s * 2, a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * s * 2, a[2] + (b[2] - a[2]) * t + (Math.random() - 0.5) * s]); } p.push(b); this.archi.push({ p, t: 0, d, r }); }
  colore(g) { const k = g.t / g.d; switch (g.c) { case 'fuoco': return k < 0.22 ? 90 : k < 0.45 ? 85 : k < 0.72 ? 86 : k < 0.9 ? 87 : 14; case 'scintilla': return k < 0.5 ? 90 : 85; case 'fumo': return k < 0.3 ? 5 : k < 0.65 ? 4 : 3; case 'spora': return Math.sin(g.t * 9 + g.x * 20) > 0.2 ? 89 : 23; case 'puzza': return k < 0.6 ? 23 : 22; case 'bolla': return 89; case 'neve': return 90; case 'pioggia': return 88; case 'argento': return k < 0.5 ? 66 : 64; case 'eco': return k < 0.4 ? 90 : k < 0.75 ? 91 : 41; case 'bagliore': return 90; case 'codice': return 89; case 'vernice': return [87, 85, 88, 91, 89, 86][g.i]; } return 90; }

  passo(dt) { // un fotogramma
    const T = this.t3; if (!this.parti.length) return; this.t += dt; const t = this.t, calma = this.quieto;
    if (this.verso != null && !this.preso) { const d = this.verso - this.giro; this.giro += d * Math.min(1, dt * 7); if (Math.abs(d) < 0.03) this.verso = null; this.fermo = 0; } if (!this.preso) { this.giro += this.spinta * dt; this.spinta *= Math.pow(0.04, dt); this.fermo += dt; } const dondola = calma || this.preso || this.fermo < 0.6 ? 0 : 0.22 * Math.sin(t * 0.55) * Math.min(1, (this.fermo - 0.6) / 1.5); this.dondolo = (this.dondolo || 0) + (dondola - (this.dondolo || 0)) * Math.min(1, dt * 2.5);
    const V = T.vista(this.giro + this.dondolo), su = calma ? 0 : 0.009 * Math.sin(t * 2.1), alza = M.posa(0, su, 0); if (this.colpo >= 0) { this.colpo += dt; if (this.colpo > 0.42) this.colpo = -1; } if (this.lampo > 0) this.lampo -= dt; if (this.flash && (this.flash.t += dt) > 1.6) this.flash = null; if (this.scatto > 0) this.scatto -= dt;
    for (const v of this.volanti) { const w = t * (v.faccia ? 0.7 : v.cx != null ? 2.2 : 1.25) + v.f, x = (v.cx ?? this.hx) + v.r * Math.sin(w), z = (v.cz ?? 0) + v.r * Math.cos(w), y = v.y + 0.1 * Math.sin(w * 2.3 + v.f), ali = v.faccia ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(t * (v.cx != null ? 15 : 9) + v.f)); if (v.parte) v.parte.A = M.posa(x, y, z, { gy: v.faccia ? w : w + Math.PI / 2, kx: ali * (v.k || 1), ky: v.k || 1, kz: v.k || 1 }); }
    T.comincia(); for (const q of this.parti) {
      let A = q.A; if (q.arma && this.colpo >= 0) { const k = Math.sin(Math.min(1, this.colpo / 0.42) * Math.PI), H = this.H[0], C = M.per(M.posa(H[0], H[1], H[2], { gx: 1.25 * k, gz: 0.35 * k }), M.posa(-H[0], -H[1], -H[2])); A = M.per(C, A); } if (q.topo) A = M.per(A, M.posa(0, 0.015 * Math.abs(Math.sin(t * 5 + q.topo * 1.7)), 0)); else if (q.m.nome === 'nana') A = M.per(A, M.posa(0, 0, 0, { ky: 1 + 0.015 * Math.sin(t * 2.6) })); else if (q.m.nome !== 'piedistallo') A = M.per(alza, A); q.A2 = A;
      const f = this.flash && q.info && this.flash.k === q.info.k && this.flash.id === q.info.id; T.punti(q.m, A, V, q.id, { mat: q.mat, spettro: q.spettro, tinta: q.tinta, vetro: q.vetro, luce: (this.lampo > 0 ? 1.6 : 0) + (f ? 1.3 + 1.3 * Math.sin(this.flash.t * 13) : 0) });
    }
    T.finisci(this.fondo());
    if (!calma || this.gr.length < 60) this.nasce(calma ? dt * 0.4 : dt); const vivi = [];
    for (const g of this.gr) { g.t += dt; if (g.t > g.d || g.y < -0.05) continue; if (g.g) g.vy -= g.g * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; vivi.push(g); const o = g.onda ? g.onda * Math.sin(g.t * 5 + g.f) : 0, [X, Y, Z] = T.dove(V, g.x + o, g.y, g.z), k = g.t / g.d, r = g.c === 'fuoco' ? (k < 0.5 ? g.r : k < 0.8 ? 2 : 1) : g.c === 'fumo' ? (k < 0.2 ? 2 : k < 0.7 ? g.r : 3) : g.r, col = this.colore(g); if (g.c === 'fumo' && k > 0.5 && ((X | 0) + (Y | 0)) % 2) continue; T.macchia(X - r / 2, Y - r / 2, Z + 0.02, col, r); if (g.coda) for (let q = 1; q < g.coda; q++) T.macchia(X, Y - q, Z, g.c === 'codice' ? 22 : 34, 1); if (g.c === 'bagliore' && k > 0.25 && k < 0.75) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) T.macchia(X + a, Y + b, Z + 0.1, 90); }
    this.gr = vivi; this.archi = this.archi.filter(a => (a.t += dt) < a.d); for (const a of this.archi) for (let i = 1; i < a.p.length; i++) { const [x0, y0, z0] = T.dove(V, ...a.p[i - 1]), [x1, y1, z1] = T.dove(V, ...a.p[i]), n = Math.max(2, Math.hypot(x1 - x0, y1 - y0) | 0); for (let k = 0; k <= n; k++) T.macchia(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, z0 + (z1 - z0) * k / n + 0.12, k % 5 === 4 ? 85 : 90, a.r); }
    if (this.eff.includes('guasto') && !calma) { if (!(this.scatto > 0) && Math.random() < dt * 0.8) this.scatto = 0.16; if (this.scatto > 0) this.guasta(); } T.mostra();
  }
  guasta() { const { px, W, H } = this.t3; for (let q = 0; q < 5; q++) { const y = Math.random() * H | 0, h = 2 + Math.random() * 9 | 0, s = (Math.random() - 0.5) * 18 | 0; for (let j = y; j < Math.min(H, y + h); j++) { const r = px.slice(j * W, j * W + W); for (let i = 0; i < W; i++) px[j * W + i] = r[(i - s + W) % W]; } } }
  fondo() { // una luce che pulsa piano dietro, del colore di quello che sei diventato
    const { W, H } = this.t3, L = this.luci; if (this.sfondo && !L.length) return this.sfondo; const p = this.sfondo ||= new Uint32Array(W * H), k = L.length ? 0.32 * Math.sin(this.t * 1.7) : 0, F = Math.floor(this.t * 6); if (this.ultF === F && L.length) return p; this.ultF = F;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i - W / 2) / (W * 0.5), y = (j - H * 0.47) / (H * 0.5), d = Math.sqrt(x * x + y * y * 0.86), l = (L.length ? 2.9 + k : 2.0) - d * (L.length ? 3.75 : 2.9) + (BAYER[(j & 3) * 4 + (i & 3)] - 7.5) / 16, q = l | 0; p[j * W + i] = l < 0 ? 0 : COLORI[1 + (L.length ? L[(L.length > 1 && x > 0 ? 1 : 0) % L.length] : R.viola) * 6 + Math.min(2, q)]; } return p;
  }
  avvia(resta = () => true) { if (this.vivo) return; this.vivo = 1; let u = performance.now(), lento = 0; const f = ora => { if (!this.vivo || !resta()) { this.vivo = 0; return; } const dt = Math.min(0.06, (ora - u) / 1000); if (dt * 1000 >= (this.quieto && !this.preso ? 90 : lento > 20 ? 40 : 21)) { u = ora; const a = performance.now(); this.passo(dt); lento = lento * 0.9 + (performance.now() - a) * 0.1; this.ms = lento; } requestAnimationFrame(f); }; requestAnimationFrame(f); }
  ferma() { this.vivo = 0; this.anello++; }
  sotto(x, y) { const id = this.t3.sotto(x, y); return id > 1 ? this.parti[id - 2]?.info || null : null; }
  mostra(k, id) { this.flash = { k, id, t: 0 }; if (k === 'arma') this.colpo = 0; const q = this.parti.find(p => p.info?.k === k && p.info.id === id); if (q) { const p = q.A2 || q.A, a = Math.atan2(p[3] - this.hx, p[11]); if (Math.hypot(p[3], p[11]) > 0.12) { let d = -a - this.giro; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 1.2) this.verso = this.giro + d; } } return !!q; }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
