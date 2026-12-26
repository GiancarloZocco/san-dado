// I quadri storti si contano da una discesa all'altra (uno per volta), i muri che lampeggiano no.
// I personaggi nascosti: quando si fanno trovare, e dove. Uno per piano al massimo (più i muri che lampeggiano), mai dove c'è un boss.
import { apriMuro } from './mappa.js';
import { SBLOCCHI_K } from './coppia_testi.js';
import { SBLOCCHI_S } from './sarta_testi.js';
import { SBLOCCHI_L } from './lampionaio_testi.js';
import { SBLOCCHI_Q } from './custode_testi.js';
export const SBLOCCHI = {
  diva: { ev: 'muro', quando: P => P.nana === 1 && P.piano >= 7, avviso: 'Nana drizza le orecchie e corre avanti. Ha sentito qualcosa.' },
  tempera: { ev: P => (P.quadri || 0) >= 2 ? 'tela' : 'storto', evs: ['storto', 'tela'], oltre: 1, quando: P => (P.quadri || 0) >= 2 ? P.piano >= 2 && !P.storti : !P.storti, avviso: 'C\'è qualcosa di storto, qui. Non in senso figurato.' },
  ctrlz: { ev: P => (P.glitch || 0) >= 2 ? 'server' : 'glitch', evs: ['glitch', 'server'], oltre: 1, quando: P => P.vittorie > 0 && P.piano >= 2, avviso: 'Per un attimo un pezzo di muro sparisce, poi torna. Forse sei stanco. Forse no.' },
  dottore: { ev: 'lettino', quando: P => (P.stat.duri || 0) >= 2 && P.piano >= 4, avviso: 'Da qualche parte, una sega. Poi qualcuno dice: «Ops».' },
};
Object.assign(SBLOCCHI, SBLOCCHI_K, SBLOCCHI_S);
Object.assign(SBLOCCHI, SBLOCCHI_L);
Object.assign(SBLOCCHI, SBLOCCHI_Q);
const SEGRETI = Object.values(SBLOCCHI).flatMap(s => s.evs || [s.ev]);
export function nascondi(P) { // chi ha le condizioni giuste compare; se sono in più, tocca a chi si è visto meno
  if ((P.piano - 1) % 3 === 2) return; const visti = P.apparsi ||= {};
  const v = (P.manca || []).filter(id => SBLOCCHI[id]?.ev && SBLOCCHI[id].quando(P)).sort((a, b) => (visti[a] || 0) - (visti[b] || 0)), mette = id => { const e = SBLOCCHI[id].ev; if (!apriMuro(P.mappa, typeof e === 'function' ? e(P) : e, SEGRETI, SBLOCCHI[id].oltre)) return false; visti[id] = (visti[id] || 0) + 1; return true; };
  for (const id of v) if (!SBLOCCHI[id].oltre && mette(id)) break;
  for (const id of v) if (SBLOCCHI[id].oltre) mette(id); // questi non tolgono il posto agli altri
}
export const avvisoDi = m => { // se sul piano ci sono più segreti, parla quello più raro
  const suo = (s, ev) => s.ev === ev || s.evs?.includes(ev), v = m.cose.filter(c => !c.via && c.ev).map(c => Object.values(SBLOCCHI).find(s => suo(s, c.ev))).filter(Boolean).sort((a, b) => (a.oltre || 0) - (b.oltre || 0)); return v[0]?.avviso || '';
};
