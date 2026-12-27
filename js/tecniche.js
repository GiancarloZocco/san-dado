// Le Tecniche dei nemici, alla difficoltà Feccia. Oltre al suo colpo ogni nemico ha una Tecnica sua, sempre la stessa: la usa all'inizio del tuo turno, vale per quel turno, e poi si deve ricaricare.
// Non gli danno più vita e non lo fanno picchiare di più: cambiano chi ti conviene colpire e con che cosa. Più si va in fondo (o in cima) più sono forti, e più nemici la sanno usare.
import { REGOLE } from './regole.js';
const Q = REGOLE.tecniche, zona = b => Math.min(3, Math.floor(((b.P.piano || 1) - 1) / 3)), vivi = b => b.foes.filter(e => e.hp > 0), altri = (b, e) => b.foes.some(x => x !== e && x.hp > 0), fermo = e => e.st.congelato || e.st.stordito;
export const MALANNI = new Set(['brucia', 'muffa', 'gelo', 'crepa', 'debole', 'bagnato', 'folata']); const addosso = e => [...MALANNI].some(k => e.st[k] > 0);
// n: nome, g: segno, t: che cosa fa (l: quanto è forte, da 0 a 3), v: quanto dura la carica (0: tutto il turno), ora: gli serve adesso?, tutti: in fondo la dà anche a un compagno
export const TECNICHE = {
  provoca: { n: 'Provoca', g: 'bandiera', t: () => 'Le mosse che vanno su un nemico scelto devi farle su di lui.', ora: altri },
  barriera: { n: 'Barriera', g: 'percento', tutti: 1, v: l => Q.barriera[l], t: l => Q.barriera[l] ? Q.barriera[l] > 1 ? `Para del tutto i primi ${Q.barriera[l]} colpi, piccoli o grossi.` : 'Para del tutto il primo colpo, piccolo o grosso.' : 'In questo turno non prende danni.' },
  velo: { n: 'Velo', g: 'bolle', tutti: 1, t: () => 'In questo turno i malanni non gli attaccano, Gelo compreso.' },
  scorza: { n: 'Scorza', g: 'duro', t: (l, b, e) => `I colpi piccoli gli rimbalzano: sotto ${e ? soglia(e, l) : 'una certa forza'} danni non gli fanno niente.` },
  furtivo: { n: 'Furtivo', g: 'ombra', t: () => 'Finché c\'è qualcun altro in piedi non puoi sceglierlo. Le mosse che prendono tutti lo prendono lo stesso.', ora: (b, e) => vivi(b).some(x => x !== e && !attiva(x, 'furtivo')) },
  specchio: { n: 'Specchio', g: 'gemma', t: l => `Il ${Q.specchio[l]}% dei danni che gli fai ti torna indietro. La Guardia lo ferma.` },
  rigenera: { n: 'Si ricuce', g: 'cur', tutti: 1, t: l => `A fine turno si ridà il ${Q.rigenera[l]}% della vita. Con un malanno addosso non ci riesce.`, ora: (b, e) => e.hp < e.max * 0.85 },
  carica: { n: 'Carica', g: 'forza', v: (l, e) => Math.max(4, Math.ceil(e.max * Q.rompi[l] / 100)), t: (l, b, e) => `Prepara una botta che vale ${Q.carica === 1.75 ? 'quasi il doppio' : 'di più'}. Se in questo turno gli fai ${e ? attiva(e, 'carica') || TECNICHE.carica.v(l, e) : 'abbastanza'} danni lo interrompi, e picchia più piano del solito. Va bene anche fermarlo.`, ora: (b, e) => { const p = b.previsto(e); return !!p && p[0] * p[1] >= b.P.hpMax * 0.07; } },
  corsa: { n: 'Di corsa', g: 'svelto', t: () => 'In questo turno fa due mosse. La seconda è forte la metà.', ora: (b, e) => !!b.previsto(e)?.[0] },
};
const ORDINE = Object.keys(TECNICHE);
// Chi sa fare cosa. Chi non c'è prende la sua dal nome: sempre la stessa
const SUE = {
  provoca: 'armatura monaco servizio carrello garzone ufficiale avventore mascherone', barriera: 'geode cristallo ossario galletto candelotto pumo pumone lumicino smalto cera', velo: 'lumacone proteo fungo colonia salamandra occhi pesce zucchero giudice rosone',
  scorza: 'becchino bara fuochista talpa capomastro forno', furtivo: 'nottola ratto ragna ombra coda feccina bachino manona marionetta stellina ghiro', specchio: 'spettro critico bug impresario girandola piatto fuochi', carica: 'orso boia pugnometro capasone creta torchio grancassa maestro stalattite trappola botte cavallo', rigenera: 'verme cappellaccio madre sommelier cosa paziente goccia larva spumante', corsa: 'autoscontro cacio grisu ragnetto re prima cecita',
};
const DI = {}; for (const k in SUE) for (const id of SUE[k].split(' ')) DI[id] = k;
const sua = id => DI[id] ||= ORDINE[[...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % ORDINE.length];
export const attiva = (e, id) => e?.m?.['b_' + id] || 0, attive = e => e?.m ? ORDINE.filter(k => e.m['b_' + k]) : [], sa = e => e?.m?.tec ? e.m.tec.split(' ') : [];
export const soglia = (e, l) => Math.max(3, Math.round(e.max * Q.scorza[l] / 100)), forza = b => zona(b), torna = (b, e, id) => Math.max(0, (e.m['r_' + id] || 0) - b.turno); // tra quanti turni è pronta
// Come fai danno in questa discesa: malanni, tanti colpi piccoli o colpi grossi. Il Velo, la Scorza, o quello che ferma le botte
export function guarda(b, e, r, o) { if (!(r > 0)) return; const A = b.P.abit ||= { s: 0, p: 0, g: 0 }; A[o.f === 'stato' ? 's' : r < e.max * 0.05 ? 'p' : 'g'] += r / e.max; }
export function studia(b) { const A = b.P.abit || { s: 0, p: 0, g: 1 }, t = A.s + A.p + A.g || 1; return A.s / t > 0.33 ? 'velo' : A.p / t > 0.42 ? 'scorza' : b.caso() < 0.5 ? 'specchio' : 'barriera'; }
export function rompi(b, e, d) { // gli togli il tempo: se basta, la botta caricata va in fumo
  if (!(d > 0) || !attiva(e, 'carica') || e.hp <= 0) return; e.m.b_carica = Math.max(0, e.m.b_carica - d); if (!e.m.b_carica) e.m.rotta = b.turno; b.evento({ t: 'tecnicaS', i: b.foes.indexOf(e), id: 'carica', v: e.m.b_carica });
}
export const spinta = (b, e) => attiva(e, 'carica') ? Q.carica : e.m.rotta === b.turno ? Q.rotta : 1; // quanto picchia
export function insegna(b, rango) { // a inizio scontro: chi la sa usare. rango: 0 normali, 1 duri, 2 boss, 3 l'ultimo boss
  if (b.P.abit) for (const k in b.P.abit) b.P.abit[k] *= 0.7; const z = zona(b), l = vivi(b).sort((x, y) => rango(y) - rango(x)); let n = b.P.piano > 1 ? Q.quanti[z] : 0, k = 0; // al primo piano solo i boss
  for (const e of l) { const r = rango(e); if (e.m.tec != null) continue; if (r < 2 && b.P.piano < 2 || !r && n-- <= 0) { e.m.tec = ''; continue; } const t = [k === 0 && z && !r ? studia(b) : sua(e.id)]; /* dal piano 4 uno di loro se la sceglie apposta per te */ if (l.length < 2 && (t[0] === 'provoca' || t[0] === 'furtivo')) t[0] = t[0] === 'provoca' ? 'barriera' : 'velo'; if (r > 1 && z || r > 2 || r && z > 1) t.push([studia(b), 'carica', 'barriera'].find(q => q !== t[0])); e.m.tec = t.join(' '); t.forEach((q, j) => { e.m['r_' + q] = 1 + (k + j + (z ? 0 : 1)) % 2; }); k++; }
  if (z && l.length > 1 && !l.some(e => sa(e).includes('provoca')) && b.caso() < 0.45) { const e = l.filter(e => !rango(e)).sort((x, y) => y.hp - x.hp)[0]; if (e) { e.m.tec = 'provoca'; e.m.r_provoca = 1; } } // nei gruppi spesso il più grosso si mette davanti
  // la prima subito, la seconda dal turno dopo. Ai primi piani se la prendono comoda
}
export function lancia(b) { // all'inizio del tuo turno: quelle di prima finiscono, e chi è pronto usa la sua
  let spente = 0; for (const e of b.foes) for (const k of ORDINE) if (e.m['b_' + k]) { e.m['b_' + k] = 0; spente = 1; } if (b.fine) return; if (spente) b.evento({ t: 'tecnicaV' }); const z = zona(b); let n = Q.insieme[z]; const ora = [];
  for (const e of vivi(b)) { if (fermo(e)) continue; for (const id of sa(e)) if (b.turno >= (e.m['r_' + id] || 0) && (!TECNICHE[id].ora || TECNICHE[id].ora(b, e))) { ora.push([e, id]); break; } }
  ora.sort((x, y) => (x[0].m['r_' + x[1]] || 0) - (y[0].m['r_' + y[1]] || 0)); let provocato = false; // chi aspetta da più tempo
  for (const [e, id] of ora) { if (n <= 0) break; if (id === 'provoca') { if (provocato) continue; provocato = true; } if (id === 'furtivo' && !TECNICHE.furtivo.ora(b, e)) continue; n--; const T = TECNICHE[id], i = b.foes.indexOf(e), v = T.v ? T.v(z, e) || 99 : 1; e.m['r_' + id] = b.turno + 1 + (id === 'barriera' && v === 99 ? 3 : Q.riposo[id] + (z ? 0 : 1)); e.m['b_' + id] = v; b.evento({ t: 'tecnicaN', i, id, v, l: z });
    if (T.tutti && z > 1) { const a = vivi(b).filter(x => x !== e && !attive(x).length).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (a) { a.m['b_' + id] = v; b.evento({ t: 'tecnicaN', i: b.foes.indexOf(a), id, v, l: z, da: i }); } } }
  if (b.foes[b.tg]?.hp > 0) b.tg = dirotta(b, b.tg); // il bersaglio va dove possono andare le tue mosse
}
const dillo = (b, e, id) => { const k = 's_' + id; if (e.m[k] === b.turno) return; e.m[k] = b.turno; b.evento({ t: 'tecnicaS', i: b.foes.indexOf(e), id }); };
// ---------- mentre giochi ----------
export function dirotta(b, i) { // dove va davvero una mossa mirata
  const p = b.foes.findIndex(e => e.hp > 0 && attiva(e, 'provoca')); if (p >= 0) return p; if (!attiva(b.foes[i], 'furtivo')) return i; const v = b.vivi().filter(j => !attiva(b.foes[j], 'furtivo')); return v.length ? v.reduce((m, j) => Math.abs(j - i) < Math.abs(m - i) ? j : m) : i;
}
export const intoccabile = (b, i) => { const p = b.foes.findIndex(e => e.hp > 0 && attiva(e, 'provoca')); return p >= 0 && p !== i ? 'provoca' : attiva(b.foes[i], 'furtivo') && b.vivi().some(j => !attiva(b.foes[j], 'furtivo')) ? 'furtivo' : ''; }; // perché non puoi scegliere lui
export function filtra(b, e, d, o = {}, finto) { // il danno che gli arriva
  if (!(d > 0) || !e.m) return d; const s = o.f === 'stato', B = attiva(e, 'barriera');
  if (B && (!s || B > 9)) { if (finto) return B < 90 ? d : 0; if (B < 90) e.m.b_barriera--; b.f.ferma = 'barriera'; b.evento({ t: 'tecnicaS', i: b.foes.indexOf(e), id: 'barriera', v: e.m.b_barriera }); return 0; }
  if (!s && attiva(e, 'scorza') && d < soglia(e, zona(b))) { if (!finto) { b.f.ferma = 'scorza'; dillo(b, e, 'scorza'); } return 0; } return d;
}
export function rimbalza(b, e, r) { if (!(r > 0) || !attiva(e, 'specchio') || b.fine) return; const z = zona(b), tetto = Math.ceil(b.P.hpMax * Q.specchioTetto) - (b.f.riflessi || 0); if (tetto <= 0) return; const n = Math.min(tetto, Math.max(1, Math.round(r / Math.max(1, b.scala) * Q.specchio[z] / 100))); b.f.riflessi = (b.f.riflessi || 0) + n; dillo(b, e, 'specchio'); b.subisci(n, null); }
export function scansa(b, e, k, n) { if (!(n > 0) || !attiva(e, 'velo') || !MALANNI.has(k)) return false; dillo(b, e, 'velo'); return true; }
export function coda(b, e, i) { // dopo la sua mossa
  if (b.fine || e.hp <= 0) return; if (attiva(e, 'corsa') && e.int) { e.m.b_corsa = 0; e.m.mezza = 1; dillo(b, e, 'corsa'); b.agisci(e, i, 1); e.m.mezza = 0; } if (b.fine || e.hp <= 0) return;
  if (attiva(e, 'rigenera') && !addosso(e)) { dillo(b, e, 'rigenera'); b.sana(e, Math.ceil(e.max * Q.rigenera[zona(b)] / 100)); }
}
