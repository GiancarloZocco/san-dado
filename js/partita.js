// Una discesa: piani, premi, bottega, eventi. E quello che resta tra una discesa e l'altra.
import { caso, intero, uno, mescola, pesato, semeNuovo } from './caso.js';
import { ARMI, MANI, INCANTI, modiDi } from './armi.js';
import { DONI, SPIRITI } from './spiriti.js';
import { NEMICI, BOSS } from './nemici.js';
import { CIMELI } from './cimeli.js';
import { Scontro, aggancia } from './motore.js';
import { generaPiano, guarda } from './mappa.js';
import { PERSONAGGI, diClasse } from './personaggi.js';
import { IMPRESE, SCALE, impresaDi } from './imprese.js';
import { scegliEvento } from './eventi.js';
import { trasforma } from './forme.js';
import { nascondi } from './sblocchi.js';
import { PEZZI } from './pezzi.js';
import { luogo, LUOGHI } from './luoghi.js';

export const PIANI = 9;
export const zona = P => Math.floor((P.piano - 1) / 3);

const NOMI = 'Pasquale Mimmo Cosimo Rocco Vito Tonino Gaetano Nunzio Carmela Assunta Filomena Concetta Ciro Oronzo Donato Saverio Immacolata Teodoro Ubaldo Ernesto Fulgenzio Santina Genoveffa Pancrazio Leopoldo Armando Iolanda Ersilia Calogero Gerardo Peppino Angiolina Quirino Romualdo Ettore Gina Ofelia Settimio Ottavia Primo Secondo Terzo Uccio Ninetta Clotilde Osvaldo Adalgisa Egidio Ines Ruggero'.split(' ');

// ---------- quello che resta ----------
export const DISPENSA = {
  vita: { n: 'Pane e cipolla', t: n => `+${n * 6} vita massima.`, c: [6, 12, 20, 30, 42] },
  fiasca: { n: 'Fiaschetta più grande', t: n => `${n + 1} sorsi per ogni discesa.`, c: [12, 32] },
  ripensa: { n: 'Ripensamenti', t: n => `${n === 1 ? 'Una volta' : n + ' volte'} a discesa puoi cambiare le scelte di un premio.`, c: [8, 18, 32] },
  vite: { n: 'Seconda occasione', t: n => `${n === 1 ? 'Una volta' : n + ' volte'} a discesa, se muori, ti rialzi con il 40% della vita.`, c: [26, 60] },
  naso: { n: 'Naso fino', t: n => `I doni Rari ed Epici escono più spesso (livello ${n}).`, c: [12, 24, 40] },
  borsa: { n: 'Mancia anticipata', t: n => `Parti con ${n * 30} monete.`, c: [6, 16, 28] },
};
export const DI_BASE = ['falcetto', 'mazzuolo', 'cavatappi', 'coperchio', 'maschere', 'carezza', 'pistoni', 'siero', 'becher', 'annusa', 'terminale', 'annulla', 'pennello', 'cornice', 'mazzo', 'mescola', 'astrolabio', 'oroscopo', 'forbici', 'rammendo', 'pertica', 'fiammiferi', 'portachiavi', 'forcina']; // quello che si ha dal primo giorno
export const APRE_SPIRITI = { sete: 3, topo: 5, eco: 7 }; // piano da raggiungere
export const IMPOSTAZIONI = { musica: 3, suoni: 3, veloce: 0, vibra: 0, testo: 'chiaro', grande: 0, disegni: 2, luci: 1, lume: 1, effetti: 1, crt: 0, fps: 60, v: 2 };
export function nuovoMeta() {
  return { v: 1, tappi: 0, garzoni: 0, vittorie: 0, record: 0, uccisi: 0, sblocchi: {}, imprese: {}, maestria: {}, scelte: {}, spiriti: ['brace', 'muffa', 'brina', 'bottaio', 'lampo'],
    dispensa: { vita: 0, fiasca: 0, ripensa: 0, vite: 0, naso: 0, borsa: 0 }, visti: { nemici: {}, doni: {}, cimeli: {}, armi: { falcetto: 1, mazzuolo: 1, cavatappi: 1 } },
    riserva: 0, riservaScelta: 0, chi: 'garzone', liberi: {}, caduto: null, consigli: {}, imp: { ...IMPOSTAZIONI } };
}

// ---------- attrezzi sbloccati e missioni ----------
export const sbloccato = (M, id) => DI_BASE.includes(id) || !!M.sblocchi[id];
const ATTREZZI = { arma: ARMI, mano: MANI, incanto: INCANTI };
// Cosa può portarsi giù un personaggio: solo roba della sua classe, e solo se è già sua.
export const sceglibili = (M, chi, slot) => Object.keys(ATTREZZI[slot]).filter(id => diClasse(chi, ATTREZZI[slot][id]) && sbloccato(M, id) && !(PERSONAGGI[chi].arma && id === 'coperchio'));
export function sceltaDi(M, chi) { // l'ultima scelta fatta, ripulita da quello che non vale
  const C = PERSONAGGI[chi], s = M.scelte[chi] || {}, ok = (slot, id) => id && sceglibili(M, chi, slot).includes(id) ? id : null;
  const arma = ok('arma', s.arma) || C.arma || 'falcetto'; return { arma, tec: s.tec && M.maestria[arma] ? 1 : 0, mano: ok('mano', s.mano) || C.mano || 'coperchio', incanto: ok('incanto', s.incanto) };
}
// Raccoglie i passi avanti fatti nello scontro. Restituisce le cose appena sbloccate.
export function contaImprese(M, P) {
  const nuovi = []; for (const [id, v] of (P.fatti || []).splice(0)) {
    const q = IMPRESE[id]; if (!q || sbloccato(M, id)) continue; M.imprese[id] = q.max ? Math.max(M.imprese[id] || 0, v) : (M.imprese[id] || 0) + v;
    if (M.imprese[id] >= q.n) { M.sblocchi[id] = 1; nuovi.push({ id }); }
  }
  return nuovi;
}
export function alleScale(M, P) { // le cose comuni si tengono portandole fino alle scale
  const nuovi = []; for (const o of [P.arma, P.mano, P.incanto]) if (o && impresaDi(o.id) === SCALE && !sbloccato(M, o.id)) { M.sblocchi[o.id] = 1; nuovi.push({ id: o.id }); } return nuovi;
}
export function maestria(M, P) { const id = P.arma.id; if (M.maestria[id] || !ARMI[id].tecnica2) return []; M.maestria[id] = 1; return [{ id, tec: 1 }]; } // un boss battuto con quell'arma

// ---------- inizio ----------
export function nuovaPartita(M, o = {}) {
  const seme = o.seme ?? semeNuovo(), R = { s: seme };
  const chi = o.chi || (M.liberi?.[M.chi] ? M.chi : 'garzone'), C = PERSONAGGI[chi];
  const d = M.dispensa, hp = (C.hp || 60) + d.vita * 6, S = sceltaDi(M, chi);
  if (o.arma) { S.arma = o.arma; S.tec = o.tec || 0; }
  const P = {
    v: 1, seme, chi, vittorie: M.vittorie || 0, quadri: M.quadri || 0, cerca: M.liberi?.diva ? 0 : 1, nana: 0, manca: Object.keys(PERSONAGGI).filter(id => id !== 'garzone' && !M.liberi?.[id]), ...(C.inizio?.(M) || {}), R: { s: seme ^ 0x51ed27 }, Rb: { s: seme ^ 0x2f6b1 }, nome: C.arma ? C.n : uno(R, NOMI), numero: M.garzoni + 1, riserva: M.riservaScelta || 0,
    piano: 1, hp, hpMax: hp, oro: d.borsa * 30, arma: { id: S.arma, lv: 0, mod: [], ...(S.tec ? { tec: 1 } : {}) }, mano: { id: S.mano, lv: 0 }, incanto: S.incanto ? { id: S.incanto, lv: 0 } : null, fatti: [], forme: [],
    doni: [], cimeli: [], fiasca: { n: 1 + d.fiasca, max: 1 + d.fiasca }, ripensa: d.ripensa, vite: d.vite, naso: d.naso, tappi: 0,
    spiriti: scegliSpiriti(R, M.spiriti, C), caduto: M.caduto, stat: { uccisi: 0, danni: 0, record: 0, subiti: 0, scontri: 0 }, tempo: 0,
  };
  const Rk = { s: seme ^ 0x3c6e7 }; P.boss = BOSS.map(l => pesato(Rk, l.map(id => [id, !M.visti?.nemici?.[id] ? 3 : M.bossPrima?.includes(id) ? 0.35 : 1]))); // chi non hai mai battuto esce più spesso, quello dell'ultima volta quasi mai
  aggancia(P); entraPiano(P);
  return P;
}
function scegliSpiriti(R, lista, C) { // cinque per discesa; ogni personaggio ha i suoi preferiti
  if (!C.spiriti) return mescola(R, lista).slice(0, 5); const v = lista.map(s => [s, C.spiriti[s] ?? 1]), out = [];
  while (out.length < 5 && v.length) { const s = pesato(R, v); out.push(s); v.splice(v.findIndex(x => x[0] === s), 1); } return out;
}
export function entraPiano(P) {
  P.mappa = generaPiano(P);
  P.pos = { ...P.mappa.ini };
  P.sospeso = null; P.scontro = null; P.bottega = null;
  for (const c of P.mappa.cose) if (c.t === 'altare') c.ev = scegliEvento(P); // così da lontano si vede già che incontro è
  nascondi(P); // chi si è fatto trovare
  if (P.cimeli.includes('talpa')) P.mappa.visto.fill(1);
  guarda(P.mappa, P.pos.x, P.pos.y);
}
// Taratura: vita e danni dei nemici piano per piano, trovata facendo giocare migliaia di partite a un bot.
export const TARA = {
  normale: { hp: [1.6, 2.1, 0, 3.5, 4.4, 0, 7.2, 8.7, 0], mo: [1.1, 1.35, 0, 1.6, 1.83, 0, 2.52, 2.95, 0] },
  elite: { hp: [1.7, 2.4, 2.4, 3.6, 4.2, 4.7, 7, 7.8, 8], mo: [1.4, 1.65, 1.65, 2, 2.2, 2.45, 3, 3.4, 3.55] },
  boss: { hp: [0, 0, 2.4, 0, 0, 4.7, 0, 0, 6.9], mo: [0, 0, 1.5, 0, 0, 2.5, 0, 0, 4] },
};
// Ogni nemico è misurato per un giro di tre piani (il suo z): se lo incontri più in fondo, cresce. [vita, danni]
const CRESCIUTI = { 1: { 2: { normale: [1.42, 1.36], elite: [1.6, 1.24], boss: [1.75, 1.12] } } };
export const difficolta = (P, tipo = 'normale', z = zona(P)) => {
  const r = P.riserva || 0, t = TARA[tipo], k = P.piano - 1, [a, b] = CRESCIUTI[z]?.[zona(P)]?.[tipo] || [1, 1];
  return { scala: (t.hp[k] || TARA.elite.hp[k]) * (1 + 0.14 * r) * a, morso: (t.mo[k] || TARA.elite.mo[k]) * (1 + 0.1 * r) * b };
};
export function iniziaScontro(P, g, sorpresa) {
  const { scala, morso } = difficolta(P, g.tipo, NEMICI[g.ids[0]].cresce || g.ids[0] === 'prima' ? undefined : NEMICI[g.ids[0]].z); // chi compare ovunque ha già la sua misura
  let k = 1, f = 1;
  if (g.ids[0] === 'prima') { k = [1, 1.35, 1.7][zona(P)]; f = [1, 1.1, 1.2][zona(P)]; } // cresce con il piano in cui sei caduto
  const cr = NEMICI[g.ids[0]].cresce; if (cr) { k = cr[0][zona(P)]; f = cr[1][zona(P)]; } // chi può comparire a piani diversi
  if (P.cimeli.includes('feltro')) sorpresa = 'mia';
  return Scontro.nuovo(P, g.ids, { tipo: g.tipo, scala: scala * k, morso: morso * f, sorpresa, calore: LUOGHI[luogo(P)].caldo && !g.scena && !g.teatro ? 1 : null, banda: LUOGHI[luogo(P)].banda && !g.scena && !g.teatro });
}
export function monete(P, n) { // con i bonus
  const l = P._h.oro; let x = n; if (l) for (const h of l) x = h.fn(P, h.v, x);
  x = Math.round(x); P.oro += x; return x;
}
export function dopoScontro(P, g) {
  const z = zona(P), t = g.tipo;
  P.stat.scontri++; if (t === 'elite' && g.premio?.t !== 'libera') P.stat.duri = (P.stat.duri || 0) + 1; if (t === 'elite' || t === 'normale') P.ultimi = [...new Set([...g.ids, ...(P.ultimi || [])])].slice(0, 6);
  const oro = monete(P, t === 'boss' ? 60 + z * 15 : t === 'elite' ? intero(P.Rb, 26, 34) + z * 5 : intero(P.Rb, 9, 14) + z * 3);
  const tappi = t === 'boss' ? [10, 16, 30][z] : t === 'elite' ? 3 : 0;
  P.tappi += tappi;
  let cura = 0;
  for (const c of P.cimeli) {
    const d = CIMELI[c]; if (d.cresce) { P.hpMax += d.cresce; P.hp += d.cresce; }
    if (d.dopo) { const v = d.dopo > 0 ? Math.min(d.dopo, P.hpMax - P.hp) : Math.max(d.dopo, 1 - P.hp); P.hp += v; cura += v; }
  }
  for (const id of P.innesti || []) if (PEZZI[id].dopo) { const v = Math.min(PEZZI[id].dopo, P.hpMax - P.hp); P.hp += v; cura += v; }
  if (t === 'boss') { const v = Math.min(P.hpMax - P.hp, Math.ceil(P.hpMax * 0.4)); P.hp += v; cura += v; P.fiasca.n = P.fiasca.max; }
  g.fatta = true;
  return { oro, tappi, cura };
}

// ---------- premi ----------
const quanti = P => Math.max(1, 3 + (P.cimeli.includes('tappo') ? 1 : 0) - (P.cimeli.includes('pendolo') ? 1 : 0));
export function rarita(P, extra = 0) {
  const n = (P.naso || 0) + extra + zona(P) * 1.2;
  return pesato(P.Rb, [[0, Math.max(10, 72 - n * 9)], [1, 23 + n * 5], [2, 5 + n * 4]]);
}
const FONTI = {
  brucia: ['brace_colpo', 'brace_tecnica', 'brace_mano', 'brace_3', 'duo_corto', 'duo_stufa', 'moccolo', 'acciarino'],
  muffa: ['muffa_colpo', 'muffa_tecnica', 'muffa_incanto', 'muffa_1', 'duo_compost', 'duo_contagio', 'vipera'],
  gelo: ['brina_colpo', 'brina_tecnica', 'brina_mano', 'brina_incanto', 'brina_3', 'duo_pozzo'],
  fulmine: ['lampo_colpo', 'lampo_tecnica', 'lampo_incanto', 'lampo_1', 'lampo_3', 'duo_tuono', 'defibrillatore'],
  eco: ['eco_colpo', 'eco_tecnica', 'eco_mano'],
};
export function serveOk(P, d) {
  if (!d.serve) return true;
  const f = FONTI[d.serve];
  return P.doni.some(x => f.includes(x.id)) || f.includes(P.mano?.id) || f.includes(P.incanto?.id) || f.includes(P.arma?.id);
}
export const conta = (P, sp) => P.doni.filter(x => DONI[x.id].sp === sp).length;
export function offriDoni(P, sp, n, extra = 0) {
  const R = P.Rb, ho = new Set(P.doni.map(d => d.id)), voci = [];
  for (const id in DONI) {
    const d = DONI[id];
    if (ho.has(id)) continue;
    if (d.duo) { if (d.duo.includes(sp) && d.duo.every(s => conta(P, s) >= 1) && serveOk(P, d)) voci.push([{ k: 'dono', id, r: 3 }, 1.1 + extra * 0.5]); continue; }
    if (d.sp !== sp) continue;
    if (d.leg) { if (conta(P, sp) >= 2 && serveOk(P, d)) voci.push([{ k: 'dono', id, r: 3 }, 0.6 + extra * 0.5]); continue; }
    if (d.slot === 'incanto' && !P.incanto) continue;
    if (!serveOk(P, d)) continue;
    const r = rarita(P, extra);
    if (d.slot) {
      const v = P.doni.find(x => DONI[x.id].slot === d.slot);
      if (v) { if (r > (v.r || 0)) voci.push([{ k: 'dono', id, r, sost: v.id }, 0.5]); continue; }
      voci.push([{ k: 'dono', id, r }, 2.2]);
    } else voci.push([{ k: 'dono', id, r }, 1.2]);
  }
  const out = [];
  while (out.length < n && voci.length) { const o = pesato(R, voci); out.push(o); voci.splice(voci.findIndex(v => v[0] === o), 1); }
  if (out.length < n) for (const o of offriLivelli(P, n - out.length)) out.push(o);
  while (out.length < n) out.push({ k: 'oro', n: 25 });
  return out;
}
export function offriLivelli(P, n) {
  const v = P.doni.filter(d => DONI[d.id].v && !(d.id === 'sete_mano' && (d.l || 0) >= 2));
  return mescola(P.Rb, v).slice(0, n).map(d => ({ k: 'livello', id: d.id }));
}
// Un attrezzo a caso: più spesso della classe di chi scende, più di rado se è raro.
const RARO = [1, 0.8, 0.5, 0.28];
function attrezzo(P, slot, tranne = []) {
  const T = ATTREZZI[slot], chi = P.chi || 'garzone', gusti = PERSONAGGI[chi].gusti || {}, z = zona(P);
  const v = Object.keys(T).filter(x => !tranne.includes(x) && x !== 'coperchio' && (!T[x].di || T[x].di === chi)).map(x => [x, (gusti[T[x].tipo] ?? 1) * (RARO[T[x].r || 0] + (T[x].r > 1 ? 0.1 * z : 0))]);
  return pesato(P.Rb, v);
}
export function armaNuova(P, tranne = []) {
  const id = attrezzo(P, 'arma', [P.arma.id, ...tranne]), z = zona(P), a = { id, lv: z }; if (ARMI[id].tecnica2 && caso(P.Rb) < 0.3) a.tec = 1; // ogni tanto monta già la seconda Tecnica
  const k = z + (caso(P.Rb) < 0.35 ? 1 : 0);
  return { k: 'arma', ...a, mod: mescola(P.Rb, modiDi(a)).slice(0, k) };
}
export function offriEquip(P, n) {
  const z = zona(P);
  const a = armaNuova(P);
  const out = [a,
    { k: 'mano', id: attrezzo(P, 'mano', [P.mano?.id]), lv: z },
    { k: 'incanto', id: attrezzo(P, 'incanto', [P.incanto?.id]), lv: z }];
  if (n > 3) out.push(armaNuova(P, [a.id]));
  return n < 3 ? mescola(P.Rb, out).slice(0, n) : out;
}
export function offriCimeli(P, n, boss) {
  let v = Object.keys(CIMELI).filter(c => !P.cimeli.includes(c) && !CIMELI[c].di && !!CIMELI[c].boss === !!boss);
  if (!v.length) v = Object.keys(CIMELI).filter(c => !P.cimeli.includes(c) && !CIMELI[c].di && !CIMELI[c].boss);
  const o = []; v = v.map(id => [id, RARO[CIMELI[id].r || 0]]); while (o.length < n && v.length) { const id = pesato(P.Rb, v); o.push({ k: 'cimelio', id }); v.splice(v.findIndex(x => x[0] === id), 1); }
  while (o.length < n) o.push({ k: 'oro', n: 40 });
  return o;
}
export function offriModifiche(P, n) {
  const lib = modiDi(P.arma).filter(m => !P.arma.mod.includes(m));
  const o = mescola(P.Rb, lib).slice(0, n - 1).map(id => ({ k: 'modarma', id }));
  o.push({ k: 'affila' });
  return o;
}
// premio: {t, sp}. Restituisce {t, sp, titolo, opz}
export function preparaPremio(P, premio, extra = 0) {
  const n = quanti(P), p = { t: premio.t, sp: premio.sp, extra };
  if (p.t === 'spirito') p.opz = offriDoni(P, p.sp, n, extra);
  else if (p.t === 'equip') p.opz = offriEquip(P, n);
  else if (p.t === 'cimelio') p.opz = offriCimeli(P, n);
  else if (p.t === 'boss') p.opz = offriCimeli(P, n, true);
  else if (p.t === 'modifica') p.opz = offriModifiche(P, n);
  else if (p.t === 'costume') { p.opz = mescola(P.Rb, Object.keys(CIMELI).filter(c => CIMELI[c].di === P.chi && !P.cimeli.includes(c))).slice(0, n).map(id => ({ k: 'cimelio', id })); while (p.opz.length < 2) p.opz.push({ k: 'oro', n: 40 }); }
  else if (p.t === 'eredita') {
    const c = P.caduto || {}; const a = c.arma ? { k: 'arma', id: c.arma.id, lv: Math.max(c.arma.lv || 0, zona(P)), mod: c.arma.mod.slice(), ...(c.arma.tec ? { tec: 1 } : {}), eredita: c.nome } : armaNuova(P);
    const lib = modiDi(a).filter(m => !a.mod.includes(m)); if (lib.length) a.mod.push(uno(P.Rb, lib));
    p.opz = [a, ...offriCimeli(P, Math.max(1, n - 1))];
  } else { p.opz = offriLivelli(P, n); if (p.opz.length < n) p.opz.push({ k: 'oro', n: 30 }); }
  return p;
}
export function applica(P, o) {
  if (o.k === 'dono') { if (o.sost) P.doni = P.doni.filter(d => d.id !== o.sost); P.doni.push({ id: o.id, r: o.r, l: 0 }); }
  else if (o.k === 'livello') { const d = P.doni.find(x => x.id === o.id); if (d) d.l = (d.l || 0) + 1; }
  else if (o.k === 'arma') P.arma = { id: o.id, lv: o.lv, mod: o.mod.slice(), ...(o.tec ? { tec: 1 } : {}) };
  else if (o.k === 'mano') P.mano = { id: o.id, lv: o.lv };
  else if (o.k === 'incanto') P.incanto = { id: o.id, lv: o.lv };
  else if (o.k === 'cimelio') { if (CIMELI[o.id].costume) { P.cimeli = P.cimeli.filter(c => !CIMELI[c].costume); P.costumi = (P.costumi || 0) + 1; } P.cimeli.push(o.id); CIMELI[o.id].preso?.(P); if (o.id === 'talpa') P.mappa.visto.fill(1); }
  else if (o.k === 'modarma') P.arma.mod.push(o.id);
  else if (o.k === 'affila') P.arma.lv = (P.arma.lv || 0) + 1;
  else if (o.k === 'oro') P.oro += o.n;
  else if (o.k === 'cura') P.hp = Math.min(P.hpMax, P.hp + Math.ceil(P.hpMax * o.n));
  else if (o.k === 'sorso') P.fiasca.n = Math.min(P.fiasca.max, P.fiasca.n + 1);
  trasforma(P); aggancia(P);
}
export const VAL_SALTO = 12; // monete se rinunci a un premio
export function bevi(P, b) {
  if (P.fiasca.n <= 0 || P.hp >= P.hpMax) return 0;
  P.fiasca.n--;
  const n = Math.ceil(P.hpMax * 0.3);
  if (b) return b.cura(n);
  const v = Math.min(n, P.hpMax - P.hp); P.hp += v; return v;
}

// ---------- il contrabbandiere ----------
export function apriBottega(P) {
  if (P.bottega) return P.bottega;
  const z = zona(P), sconto = 1;
  const l = [];
  const sp = uno(P.Rb, P.spiriti), d = offriDoni(P, sp, 1, 1)[0];
  l.push({ o: d, c: [48, 62, 85, 110][d.r || 0] || 50 });
  const c = offriCimeli(P, 2); c.forEach(o => l.push({ o, c: 58 }));
  l.push({ o: uno(P.Rb, offriEquip(P, 3)), c: 42 + z * 8 });
  l.push({ o: { k: 'cura', n: 0.35 }, c: 26 + z * 4 });
  if (P.fiasca.n < P.fiasca.max) l.push({ o: { k: 'sorso' }, c: 22 + z * 4 });
  return (P.bottega = l);
}
export const prezzo = (P, v) => Math.round(v.c * (P.cimeli.includes('bilancia') ? 0.7 : 1));

// ---------- fine ----------
export function chiudiPartita(M, P, vinta) {
  const piani = vinta ? PIANI : P.piano - 1;
  const g = { piani: piani * 2, extra: P.tappi, vittoria: vinta ? 30 + 10 * (P.riserva || 0) : 0 };
  g.tot = g.piani + g.extra + g.vittoria;
  M.tappi += g.tot; M.garzoni++; M.uccisi += P.stat.uccisi; M.record = Math.max(M.record, vinta ? PIANI : P.piano);
  const nuovi = [];
  for (const s in APRE_SPIRITI) if (!M.spiriti.includes(s) && (vinta || P.piano >= APRE_SPIRITI[s])) { M.spiriti.push(s); nuovi.push(s); }
  if (vinta) { M.vittorie++; if ((P.riserva || 0) >= M.riserva && M.riserva < 5) { M.riserva++; g.riserva = M.riserva; } M.caduto = null; }
  else if (!PERSONAGGI[P.chi]?.arma) M.caduto = { nome: P.nome, piano: P.piano, arma: { ...P.arma, mod: P.arma.mod.slice() } };
  g.spiriti = nuovi;
  return g;
}
