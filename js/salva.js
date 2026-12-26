// Salvataggio: sul dispositivo e, se la pagina lo permette, anche nel cloud del proprietario.
import { nuovoMeta, APRE_SPIRITI } from './partita.js';
import { eredita } from './maestria.js';
import { ARMI } from './armi.js';
let K = 'feccia.1', vera = null; // vera: la partita vera, messa da parte mentre si gioca nella stanza di prova
let mem = null, doc = null, timer = 0, ultimo = 0, volo = false, ancora = false, cloud = null, qui = true, avvisa = () => { };
export const online = () => cloud, locale = () => qui, quandoSo = f => { avvisa = f; }; // online: true se il salvataggio online funziona, false se no, null finché non si sa. Dal link pubblico scrive solo chi ha fatto il gioco
const so = v => { if (cloud === true || cloud === v) return; cloud = v; avvisa(); };
export function leggi() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(K)); } catch { }
  if (!mem || !mem.M) mem = { t: 0, M: nuovoMeta(), P: null };
  completa(mem); return mem;
}
export function completa(d) {
  const b = nuovoMeta(), i = d.M.imp;
  if (i && i.v !== 2) d.M.imp = { musica: i.musica === 0 ? 0 : 3, suoni: i.suoni === 0 ? 0 : 3, veloce: i.veloce ? 1 : 0, effetti: i.scossa === 0 ? 0 : 1, v: 2 }; // dalle vecchie impostazioni sì/no
  if (!d.M.sblocchi) { d.M.sblocchi = {}; for (const a of d.M.armi || []) d.M.sblocchi[a] = 1; if (d.M.arma) d.M.scelte = { garzone: { arma: d.M.arma } }; } // le armi comprate prima restano
  if (!d.M.mae) eredita(d.M, ARMI); // la maestria è arrivata dopo
  for (const s in APRE_SPIRITI) if (d.M.spiriti && !d.M.spiriti.includes(s) && (d.M.vittorie > 0 || (d.M.record || 0) >= APRE_SPIRITI[s])) d.M.spiriti.push(s); // gli spiriti arrivati dopo: chi era già sceso abbastanza se li trova
  for (const k in b) if (d.M[k] === undefined) d.M[k] = b[k]; for (const k of ['dispensa', 'visti', 'imp']) d.M[k] = { ...b[k], ...d.M[k] }; }
export function scrivi(M, P, subito) {
  mem = { t: Date.now(), M, P };
  try { localStorage.setItem(K, JSON.stringify(mem)); qui = true; } catch { qui = false; }
  if (doc) { clearTimeout(timer); timer = setTimeout(invia, subito && Date.now() - ultimo > 1500 ? 0 : 6000); }
}
export const inProva = () => !!vera, quellaVera = () => vera.mem;
export function entraProva() { // la partita vera si salva e si mette da parte; quella di prova resta solo su questo dispositivo
  if (doc) { clearTimeout(timer); invia(); } vera = { mem, doc }; doc = null; K = 'feccia.prova'; let d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch { }
  mem = d?.M ? d : { t: 0, M: nuovoMeta(), P: null }; completa(mem); return mem;
}
export function esciProva() { const v = vera; vera = null; K = 'feccia.1'; clearTimeout(timer); mem = v.mem; doc = v.doc; return mem; }
const allaccia = d => { if (vera) vera.doc = d; else doc = d; };
async function invia() { // una scrittura alla volta: se nel frattempo cambia qualcosa, si riparte con l'ultima versione
  if (volo) { ancora = true; return; }
  volo = true; ultimo = Date.now();
  try { await doc.set({ t: mem.t, dati: JSON.stringify({ M: mem.M, P: mem.P }) }); so(true); } catch { so(false); }
  volo = false; if (ancora) { ancora = false; clearTimeout(timer); timer = setTimeout(invia, 1500); }
}
// Cerca la copia online. Se è più recente chiama alArrivo(n, usa): finché non si decide, online non si scrive niente.
export function nuvola(alArrivo) {
  return new Promise(async risolvi => {
    const fatto = () => { if (!doc && !vera?.doc && cloud === null) so(false); risolvi(); };
    try {
      const c = window.claude; if (!c?.use) return fatto();
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return fatto();
      const id = await user.id(); if (!id) return fatto();
      const d = db.doc(`data/users/${id}/feccia`); let letto = false;
      const stop = d.onSnapshot(s => { // aspetta la copia vera, non quella in memoria: potrebbe essere più vecchia di quella di un altro dispositivo
        if (letto || s.metadata?.fromCache) return; letto = true; setTimeout(() => stop?.(), 0);
        let n = null; if (s.exists) { const v = s.data(); if (v.t > ((vera ? vera.mem : mem)?.t || 0) + 1000) try { const x = JSON.parse(v.dati); n = { t: v.t, M: x.M, P: x.P }; completa(n); } catch { n = null; } }
        if (s.exists) so(true); if (n) alArrivo(n, () => allaccia(d)); else { allaccia(d); if (!s.exists && !vera && mem?.t) { setTimeout(invia, 0); setTimeout(() => { if (cloud === null) so(false); }, 8000); } } // la prima volta prova subito: così si sa se online si può
        fatto();
      }, () => fatto());
    } catch { fatto(); }
  });
}
