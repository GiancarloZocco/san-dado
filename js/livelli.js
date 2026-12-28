// I livelli: gli scontri danno monete ed EXP, e a ogni livello si sceglie una ricompensa. Una delle scelte è sempre della tua classe.
import { REGOLE } from './regole.js';
import { caso, mescola, pesato } from './caso.js';
import { ARMI, MANI, INCANTI, modiDi } from './armi.js';
import { CIMELI } from './cimeli.js';
import { PERSONAGGI, diClasse } from './personaggi.js';
import { FORME, famiglie, conteggio, quale, mira, famDi } from './forme.js';
import { RUOLI, delRuolo, trovabile } from './ruoli.js';
import { aggancia } from './motore.js';
import { zona, raro, candidati, cimeliDi, offriLivelli } from './partita.js';
import { TETTO } from './maestria.js';
import { acceso, mettiInPari } from './car.js';
import { spintaArma } from './oste.js';

export const serveExp = liv => Math.min(REGOLE.soglie.max, REGOLE.soglie.base + REGOLE.soglie.passo * (liv - 1));
export const expDi = (P, tipo) => (REGOLE.exp[tipo] ?? REGOLE.exp.normale) + Math.round(REGOLE.exp.piano * (P.piano - 1));
export const tocca = (P, liv) => liv >= REGOLE.ascesa.livello && !P.ruolo && (P.mae ?? 3) > 0; // è il momento di scegliere il ruolo
const inDue = P => P.due || P.diviso ? REGOLE.due.exp : 1; // in due l'EXP si divide, anche quando siete divisi
export function guadagna(P, tipo, k = 1) { // EXP di uno scontro. I livelli saliti aspettano in P.daSalire: la pagina li fa scegliere uno alla volta
  return aggiungiExp(P, Math.round((expDi(P, tipo) * k + 3 * (P.suoi?.impara || 0)) * inDue(P)));
}
export function aggiungiExp(P, n) {
  const L = REGOLE.livello, lettera = P.cimeli.includes('gr_lettera'); let su = 0, vita = 0; P.exp = Math.round(P.exp + n);
  while (P.exp >= serveExp(P.liv)) { P.exp -= serveExp(P.liv); P.liv++; su++; P.hpMax += L.vita + (lettera ? 3 : 0); const v = Math.min(P.hpMax - P.hp, L.vita + Math.ceil(P.hpMax * (L.cura + (lettera ? 0.2 : 0))) + (lettera ? 3 : 0)); P.hp += v; vita += v; (P.daSalire ||= []).push({ liv: P.liv, v }); }
  if (su && acceso(P)) P.daDare = (P.daDare || 0) + su; if (su) aggancia(P); return { exp: n, su, vita }; // il grado del ruolo cresce con il livello
}
export function aLivelli(P) { // le discese cominciate prima dei livelli: ne ricevono tanti quanti ne avrebbero presi fin lì
  P.suoi ||= {}; if (P.liv == null) { P.liv = livelloTipico(P.piano); P.exp = 0; vecchi(P); } mettiInPari(P);
  if (tocca(P, P.liv) && !P.daSalire?.length && P.sospeso?.pr?.t !== 'ascesa') (P.daSalire ||= []).push({ liv: P.liv, v: 0 }); // chi era già oltre sceglie il ruolo subito
}
function vecchi(P) { for (const g of P.mappa?.guardie || []) if (!g.fatta && g.tipo === 'normale' && ['spirito', 'equip', 'cimelio'].includes(g.premio?.t)) g.premio = { t: 'exp' };
}
export const livelloTipico = piano => { let liv = 1, exp = 0; for (let p = 1; p < piano; p++) { exp += p % 3 ? 4 * expDi({ piano: p }, 'normale') + (p % 3 === 2 ? expDi({ piano: p }, 'elite') : 0) : expDi({ piano: p }, 'boss'); while (exp >= serveExp(liv)) { exp -= serveExp(liv); liv++; } } return liv; };
export const grande = liv => liv % REGOLE.livello.grande === 0; // ogni tanti livelli le scelte sono più rare

// ---------- le tre scelte ----------
const pregio = (P, r, extra) => raro(P, r) * (1 + extra * REGOLE.rarita.presto[Math.min(3, zona(P))] * 0.4 * (r || 0)); // più "extra" è alto, più le cose rare pesano
const chiaveDi = o => o.k + ':' + (o.id || '');
export const avanti = P => { const c = conteggio(P); return Object.keys(c).filter(f => FORME[f] && !FORME[f].di).sort((a, b) => c[b] - c[a])[0]; }; // la famiglia di cui hai più cose
export const laSua = P => { const f = avanti(P); return f && caso(P.Rb) < REGOLE.famiglia[P.ultimaFam?.includes(f) ? 'insiste' : 'avanti'] ? f : null; }; // chi insiste la ritrova quasi sempre, chi prende un po' di tutto no
const scegliTipo = (P, v, tranne) => { const l = v.filter(x => x[1] > 0 && x[2].length); if (!l.length) return null; const t = pesato(P.Rb, l.map(x => [x, x[1] * (x[0] === tranne ? 0.2 : 1)])); return [t[0], pesato(P.Rb, t[2])]; };
const attrezziDi = (P, slot, va, extra) => { const T = { mano: MANI, incanto: INCANTI }[slot], ora = P[slot], z = zona(P), lv = Math.min(z + REGOLE.livello.tetto, Math.max(z, (ora?.lv ?? -1) + (extra > 1 ? 1 : 0))); return Object.keys(T).filter(id => id !== ora?.id && id !== 'coperchio' && (T[id].r || 0) <= TETTO(P) && trovabile(P, T[id], id) && va(T[id], id)).map(id => [{ k: slot, id, lv }, pregio(P, T[id].r, extra) * (delRuolo(P, id) ? REGOLE.ascesa.peso : 1) * (mira(P, famiglie(slot, id)) ? 2 : 1)]); };
const rari = (P, l, extra) => l.map(([o, w]) => [o, w * (1 + extra * REGOLE.rarita.presto[Math.min(3, zona(P))] * 0.4 * (CIMELI[o.id].r || 0))]);

// Le armi che possono uscire adesso, ognuna col suo peso, e come nasce quella scelta
export function armeria(P, extra, liv = P.liv) {
  const chi = P.chi || 'garzone', C = PERSONAGGI[chi], W = { ...REGOLE.classe, ...REGOLE.classe[chi] }, z = zona(P), A = P.arma, tetto = z + REGOLE.livello.tetto + (extra > 1 ? 1 : 0), lv = A.lv || 0, n = A.mod.length, mia = laMiaRoba(P, W, C);
  const nuova = id => { const a = { k: 'arma', id, lv: Math.max(lv, Math.min(tetto, Math.max(lv, z) + 1)) }; a.mod = mescola(P.Rb, modiDi(a)).slice(0, Math.max(n, z)); return a; };
  const armi = Object.keys(ARMI).filter(id => id !== A.id && mia(ARMI[id], id) && liv >= W.daLivello[ARMI[id].r || 0] && (lv < tetto || (ARMI[id].r || 0) > (ARMI[A.id].r || 0))).filter(id => id !== P.zaino?.id).map(id => [id, mia(ARMI[id], id) * pregio(P, ARMI[id].r, extra) * spintaArma(P, id)]);
  return [armi, nuova];
}
// quanto è roba sua: prima quella del ruolo, poi quella di tutti che va bene alla classe
const laMiaRoba = (P, W, C) => (d, id) => delRuolo(P, id) || d.di === (P.chi || 'garzone') && REGOLE.ascesa.livello > 90 ? 1 : !d.di && diClasse(P.chi || 'garzone', d) ? W.generica[C.classe ? 1 : 0] : 0;
// 1. Della tua classe: un'arma tua di livello superiore, la tua arma che cresce, una modifica, un oggetto solo tuo o uno in sintonia con quello che stai costruendo
export function diClasseTua(P, extra, liv = P.liv) {
  const chi = P.chi || 'garzone', C = PERSONAGGI[chi], W = { ...REGOLE.classe, ...REGOLE.classe[chi] }, z = zona(P), A = P.arma, tetto = z + REGOLE.livello.tetto + (extra > 1 ? 1 : 0), lv = A.lv || 0, n = A.mod.length;
  const mia = laMiaRoba(P, W, C),
    laMia = ARMI[A.id].di === chi || mia(ARMI[A.id], A.id) > 0, amiche = [famDi(P.punta), avanti(P), ...Object.entries(C.spiriti || {}).filter(x => x[1] >= 2).map(x => x[0])].filter(Boolean);
  const [armi, nuova] = armeria(P, extra, liv);
  const t = scegliTipo(P, [
    ['arma', W.arma * (laMia ? 1 : 1.8) * (acceso(P) ? REGOLE.car.armi : 1), armi],
    ['affila', laMia && lv < tetto ? W.affila : 0, [[{ k: 'affila' }, 1]]],
    ['modifica', laMia ? W.modifica : 0, modiDi(A).filter(m => !A.mod.includes(m)).map(id => [{ k: 'modarma', id }, 1])],
    ['mancina', W.mancina, attrezziDi(P, 'mano', (d, id) => mia(d, id) > 0, extra).map(([o, w]) => [o, w * mia(MANI[o.id], o.id)])],
    ['suo', W.suo, Object.keys(CIMELI).filter(id => trovabile(P, CIMELI[id], id) && CIMELI[id].di && !P.cimeli.includes(id)).map(id => [{ k: 'cimelio', id }, 1])],
    ['sinergia', W.sinergia, rari(P, cimeliDi(P, id => delRuolo(P, id) || famiglie('cimelio', id).some(f => amiche.includes(f))), extra)],
    ['incanto', P.ruolo ? W.incanto : 0, attrezziDi(P, 'incanto', (d, id) => delRuolo(P, id), extra)],
  ], P.ultimaC); if (!t) return null;
  P.ultimaC = t[0]; const o = t[0] === 'arma' ? nuova(t[1]) : { ...t[1] }; o.classe = t[0]; if (o.id && delRuolo(P, o.id)) o.ruolo = P.ruolo; return o;
}
// 2. Della famiglia che insegui: quella su cui punti, se no quella più avanti (e ogni tanto un'altra)
export function diFamiglia(P, extra) {
  const f = P.punta ? famDi(P.punta) : laSua(P) || quale(P, P.Rb), W = REGOLE.famiglia, sua = l => l.includes(f), sa = !P.noti || P.noti.includes(f);
  const t = scegliTipo(P, [['dono', W.dono, sa ? candidati(P, f, extra) : []], ['cimelio', W.cimelio, rari(P, cimeliDi(P, id => sua(famiglie('cimelio', id))), extra)], ['attrezzo', W.attrezzo, ['mano', 'incanto'].flatMap(s => attrezziDi(P, s, (d, id) => sua(famiglie(s, id)), extra))]]);
  return t && { ...t[1] };
}
// 3. Libera: tutto il resto. Se non hai ancora un Incanto, qui esce spesso
export function libera(P, extra) {
  const W = REGOLE.libera, sp = quale(P, P.Rb, avanti(P)), t = scegliTipo(P, [
    ['dono', W.dono, candidati(P, sp, extra)], ['cimelio', W.cimelio, rari(P, cimeliDi(P, () => 1), extra)], ['incanto', P.incanto ? W.incanto : W.primoIncanto, attrezziDi(P, 'incanto', () => 1, extra)], ['mancina', W.mancina, attrezziDi(P, 'mano', d => diClasse(P.chi, d), extra)],
    ['potenzia', P.doni.length > 2 ? W.potenzia : 0, offriLivelli(P, 1).map(o => [o, 1])], ['arma', acceso(P) ? REGOLE.car.libera : 0, acceso(P) ? armeria(P, extra)[0] : []],
  ]); return t && (t[0] === 'arma' ? armeria(P, extra)[1](t[1]) : { ...t[1] });
}
export function offriLivello(P, n, liv) {
  const L = REGOLE.livello, extra = grande(liv) ? L.extraGrande : L.extra, out = [], metti = o => { if (o && !out.some(x => chiaveDi(x) === chiaveDi(o))) out.push(o); };
  metti(diClasseTua(P, extra, liv)); if (caso(P.Rb) < REGOLE.famiglia.quando[Math.min(3, zona(P))]) for (let k = 0; k < 6 && out.length < Math.min(2, n); k++) metti(diFamiglia(P, extra)); for (let k = 0; k < 30 && out.length < n; k++) metti(libera(P, extra));
  while (out.length < n) out.push({ k: 'oro', n: 40 }); return out;
}
