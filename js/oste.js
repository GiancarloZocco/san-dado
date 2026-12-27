// L'oste che scende a controllare, lo zaino con l'arma di scorta, e le mitiche che si fondono da lui. Qui le regole, le pagine sono in car_vista.js
import { ARMI, modiDi } from './armi.js';
import { REGOLE } from './regole.js';
import { caso, mescola } from './caso.js';
import { acceso, messi, riprendi, carDi, puntaSu } from './car.js';
import { aggancia } from './motore.js';

const zona = P => Math.floor((P.piano - 1) / 3);
// ---------- le mitiche: una leggendaria e un'altra arma sua ----------
export const FUSIONI = {
  turno: { di: 'garzone', da: ['primo', 'cassetta'], dice: ['«Questa la riconosco.» Accarezza il manico. «E questi attrezzi pure. Erano suoi.»', 'Avvita la scopa alla cassetta e bussa tre volte per terra. Dal pavimento bussano indietro.'] },
  sipario: { di: 'diva', da: ['candelabro', 'tremaschere'], dice: ['«Io a teatro mi addormento.» Accende un lume, poi un altro. «Stavolta no.»', 'Le tre maschere si appendono da sole ai bracci. Da qualche parte si alza un sipario che non c\'è.'] },
  opera: { di: 'zolfo', da: ['athanor', 'alambicco'], dice: ['«Se esplode, il conto è tuo.»', 'Infila la serpentina nel forno e fa un passo indietro. Poi un altro. Il forno fa un passo avanti.'] },
  radice: { di: 'ctrlz', da: ['assistente', 'rack'], dice: ['«Non so cosa sia, ma adesso so cosa fa.»', 'Attacca un cavo all\'altro. Le luci della cantina si spengono, e si riaccendono solo intorno a te.'] },
  fuori: { di: 'tempera', da: ['ignoto', 'bomboletta'], dice: ['«Il muro dell\'osteria lo ripaghi.»', 'Spruzza il pennello, poi lo appoggia al muro. Sul muro si apre una cornice, e tu ci passi attraverso.'] },
  arcano: { di: 'cartomante', da: ['ultima', 'sfera'], dice: ['«Io non ci credo.» Mescola lo stesso.', 'Appoggia la carta sulla sfera. Dentro la sfera se ne girano altre, tutte insieme, e guardano te.'] },
  centro: { di: 'astrologo', da: ['eclissi', 'astrolabio'], dice: ['«Quindi non gira tutto intorno all\'osteria?» Ci resta un po\' male.', 'Aggancia l\'ombra agli anelli. Una pallina si stacca dal banco e comincia a girarti intorno.'] },
  lame: { di: 'sarta', da: ['primoballo', 'forbici'], dice: ['«Bello. Non sederti da nessuna parte.»', 'Le forbici tagliano il vestito, e il vestito ricuce le forbici. Quando finiscono non si capisce più chi è chi.'] },
  giorno: { di: 'lampionaio', da: ['lampione', 'scala'], dice: ['«Sono trent\'anni che qui sotto non fa giorno.»', 'Mette il lampione in cima alla scala, e la scala sulla tua spalla. Si copre gli occhi con il grembiule.'] },
  casasua: { di: 'custode', da: ['ultimachiave', 'catenaccio'], dice: ['«Ah, ecco dov\'era.» Non dice che cosa.', 'Gira la chiave nel lucchetto. Dietro di te si apre una porta, e la catena te la lega alla schiena.'] },
  vivo: { di: 'dottore', da: ['defibrillatore', 'pistoni'], dice: ['«Quelle due insieme…» Ti guarda le mani, poi la caldaia. «No. Anzi, sì. Entraci.»', 'Chiude il portello, dà due colpi col mestolo. Dentro, qualcosa comincia a battere.'] } };
export const mitica = id => (ARMI[id]?.r || 0) > 3;
export const fondibili = P => { if (!acceso(P) || !P.zaino) return null; const l = [P.arma.id, P.zaino.id]; return Object.keys(FUSIONI).find(k => FUSIONI[k].di === P.chi && FUSIONI[k].da.every(x => l.includes(x))) || null; };
export const manca = P => { if (!acceso(P)) return null; const l = [P.arma.id, P.zaino?.id]; for (const k in FUSIONI) { const F = FUSIONI[k]; if (F.di !== P.chi || l.includes(k)) continue; const h = F.da.filter(x => l.includes(x)); if (h.length === 1) return { mitica: k, ha: h[0], serve: F.da.find(x => x !== h[0]) }; } return null; }; // hai già una metà
export const spintaArma = (P, id) => { // quanto più spesso esce: la metà che manca a una mitica, e le armi che vanno con quello su cui stai puntando
  if (!acceso(P)) return 1; const m = manca(P), k = [].concat(carDi(id)), top = puntaSu(P); return (m && m.serve === id ? (P.uno || P).due ? 28 : 14 : 1) * (top && k.includes(top) ? REGOLE.car.tua : 1);
};

// ---------- lo zaino ----------
export function nelloZaino(P, a) { P.zaino = { id: a.id, lv: a.lv || 0, mod: (a.mod || []).slice(), ...(a.tec ? { tec: 1 } : {}) }; }
export function scambia(P) { // quella di scorta cresce con te: quando la riprendi in mano non è mai più indietro del posto in cui sei
  if (!P.zaino) return false; const a = P.zaino; nelloZaino(P, P.arma); a.lv = Math.max(a.lv, zona(P)); P.arma = a; aggancia(P); return true;
}
// ---------- l'oste ----------
export function osteScende(P, R) { // si decide quando nasce il piano. Entro un certo piano arriva di sicuro
  if (!acceso(P)) return false; const O = REGOLE.car.oste, visto = P.oste || 0, si = caso(R) < O.quando[Math.min(3, zona(P))]; if (P.piano === visto + 1 && visto) return false; const ultimo = !visto && P.piano >= O.entro; if (si || ultimo) { P.oste = P.piano; return true; } return false;
}
export const conto = (P, k) => { const [a, b] = REGOLE.car.oste[k]; return Math.round((a + b * (P.piano - 1)) * (P.cimeli.includes('bilancia') ? 0.7 : 1)); };
export function servizi(P) { // [cosa, prezzo, si può]
  const f = fondibili(P), l = [['reset', messi(P) > 0], ['punto', true]]; l.push(f ? ['fondi', true] : ['arma', !mitica(P.arma.id)]); return l.map(([k, ok]) => ({ k, c: conto(P, k), ok: ok && P.oro >= conto(P, k), serve: ok, f }));
}
export function servi(P, k) {
  const s = servizi(P).find(x => x.k === k); if (!s?.ok) return null; P.oro -= s.c;
  if (k === 'reset') return { n: riprendi(P), ...void aggancia(P) }; if (k === 'punto') { P.daDare = (P.daDare || 0) + 1; return { n: 1 }; }
  if (k === 'arma') { P.arma.lv = (P.arma.lv || 0) + 1; const m = mescola(P.Rb, modiDi(P.arma).filter(x => !P.arma.mod.includes(x)))[0]; if (m) P.arma.mod.push(m); aggancia(P); return { mod: m }; }
  const a = P.arma, z = P.zaino; P.arma = { id: s.f, lv: Math.max(a.lv || 0, z.lv || 0, zona(P)) + 1, mod: [] }; P.zaino = null; P.fusa = (P.fusa || 0) + 1; aggancia(P); return { mitica: s.f };
}
