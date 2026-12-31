// La via: invece di camminare, ognuno si costruisce il suo labirinto a tasselli. La colonna di mezzo va dritta al boss e non si chiude mai;
// ai lati ci sono le risorse, e quelle porte si possono sbarrare. Le stanze (e quello che c'e' dentro) sono quelle di sempre.
import { REP } from './pianta.js';

const IC = { nemici: ['⚔️', 'nemici'], evento: ['❓', 'qualcosa'], negozio: ['🛒', 'negozio'], tesoro: ['💰', 'tesoro'], riposo: ['🛏️', 'riposo'], boss: ['💀', 'boss'], sigillo: ['🔷', 'pezzo di sigillo'], sigillo: ['🔷', 'pezzo di sigillo'], sigillo: ['🔷', 'pezzo di sigillo'], sigillo: ['🔷', 'pezzo di sigillo'], vuota: ['·', 'vuota'] };
const BOSS = '1_4', VIA0 = '1_0';

export function via(A) { // A: quello che serve del gioco
  const xy = c => c.split('_').map(Number);
  const tipo = t => { if (t.boss) return 'boss'; if (t.sig && !t.visto) return 'sigillo'; if (t.sig && !t.visto) return 'sigillo'; if (t.sig && !t.visto) return 'sigillo'; if (t.sig && !t.visto) return 'sigillo'; const s = A.O.st[t.st]; if (!s) return 'vuota'; return A.guardie().some(g => !g.fatta && g.st === s.i) ? 'nemici' : ['farmacia', 'snack'].includes(s.tipo) ? 'negozio' : ['premio', 'mega', 'archivio'].includes(s.tipo) ? 'tesoro' : s.tipo === 'letto' ? 'riposo' : 'evento'; };
  const stato = k => {
    const O = A.O, rep = O.st[A.eroe(k).osp.casa].rep; // finito il proprio boss, si aspettano gli altri
    let v = (O.via ||= {})[k];
    if (!v || v.rep !== rep) { v = O.via[k] = { rep, qui: VIA0, mosso: 0, t: { [VIA0]: { porte: [], visto: 1 }, [BOSS]: { boss: 1, porte: [] } } }; apri(v, VIA0); }
    return v;
  };
  function stanza(rep, di) { // una stanza del reparto non ancora messa sulla mappa di nessuno
    const usate = new Set(Object.values(A.O.via).filter(q => q.rep === rep).flatMap(q => Object.values(q.t).map(t => t.st)));
    const l = A.O.st.filter(s => s.rep === rep && !['capo', 'chiave', 'ingresso'].includes(s.tipo) && !usate.has(s.i)), fuori = l.filter(s => s.tipo !== ''), scelte = di && fuori.length ? fuori : l; // ai lati la roba buona
    return scelte.length ? scelte[Math.floor(Math.random() * scelte.length)].i : -1;
  }
  function apri(v, c) { // entrando in un tassello si scoprono le sue porte
    const [x, y] = xy(c), t = v.t[c], porte = new Set(t.porte), si = p => Math.random() < p;
    if (x === 1) { if (y < 4) porte.add(`1_${y + 1}`); if (y < 4) for (const lx of [0, 2]) if (si(y === 0 ? 0.85 : 0.7)) porte.add(`${lx}_${y}`); if (y === 0 && porte.size < 2) porte.add('0_0'); }
    else { if (y < 3 && si(0.7)) porte.add(`${x}_${y + 1}`); if (y < 4 && si(0.45)) porte.add(`1_${y}`); }
    const haSig = () => Object.values(v.t).some(t => t.sig); if (c === '1_2' && !haSig()) porte.add('0_2'); // il pezzo di sigillo c'e' sempre, ma ai lati
    for (const d of porte) { const n = v.t[d] ||= { porte: [], st: stanza(v.rep, d[0] !== '1') }; if (!n.porte.includes(c) && !n.boss) n.porte.push(c); if (d[0] !== '1' && d[2] !== '0' && !n.visto && !haSig()) n.sig = 1; }
    t.porte = [...porte];
  }
  const chiusa = (k, c) => !!A.O.porte?.[k]?.lati && c[0] !== '1'; // sbarrate le deviazioni: la colonna di mezzo resta sempre
  function entra(k, c) { const v = stato(k); v.qui = c; const nuova = !v.t[c].visto; v.t[c].visto = 1; apri(v, c); return nuova; }
  const riga = k => { const v = stato(k), [x, y] = xy(v.qui); if (A.O.capi[v.rep]) return 'boss battuto'; return `fila ${y + 1} di 4${x === 1 ? ', sulla via dritta' : ', in deviazione'}, ${Object.values(v.t).filter(t => t.visto).length - 1} stanze aperte`; };
  function mappa(k) { // il foglio di chi ha il turno
    const O = A.O, v = stato(k), P = A.eroe(k), porte = v.t[v.qui].porte; let celle = '';
    for (let y = 4; y >= 0; y--) for (let x = 0; x < 3; x++) {
      const c = `${x}_${y}`, t = v.t[c];
      if (!t) { celle += '<div></div>'; continue; }
      const si = porte.includes(c) && c !== v.qui, no = si && chiusa(k, c), qui = c === v.qui, i = IC[tipo(t)], lati = ['top', 'right', 'bottom', 'left'], vicine = [`${x}_${y + 1}`, `${x + 1}_${y}`, `${x}_${y - 1}`, `${x - 1}_${y}`];
      const bordi = lati.map((l, n) => `border-${l}:5px ${t.porte.includes(vicine[n]) ? `dotted ${si || qui ? '#e8c24a' : '#6b5a80'}` : 'solid #3b2b4c'}`).join(';');
      celle += `<button ${si && !no ? `data-a="via:${k}:${c}"` : 'disabled'} style="aspect-ratio:1.25;${bordi};background:${qui ? '#e8c24a' : si && !no ? '#3d2c55' : '#1d1526'};color:${qui ? '#14101a' : '#efe6d8'};opacity:${si || qui || t.visto || t.boss ? 1 : 0.55};font:inherit;padding:2px;line-height:1.2"><span style="font-size:24px">${no ? '⛓️' : qui ? '🧍' : i[0]}</span><br><small>${no ? 'chiusa' : qui ? 'sei qui' : t.visto ? 'fatta' : i[1]}</small></button>`;
    }
    const altri = A.vivi().filter(j => j !== k).map(j => `<p style="margin:2px 0;font-size:14px">${A.esc(A.chiE1(j))}: ${riga(j)}</p>`).join('');
    A.foglio(`<b hidden data-di="${k}"></b><div${A.tav() ? ` data-per="${k}" hidden` : ''}><h2 class="centro">${A.esc(REP[v.rep].n)}</h2><p class="nota centro">Vita ${P.hp}/${P.hpMax}, ${O.oro} monete. Il boss è dietro una porta sigillata: la apre il pezzo di sigillo 🔷, che sta ai lati, oppure un tiro altissimo.${v.frammento || v.aperto ? ' <b>Il pezzo ce l’hai.</b>' : ''}</p><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;max-width:340px;margin:0 auto 10px">${celle}</div>${altri}${P.fiasca.n && P.hp < P.hpMax ? '<button class="tasto piano" data-a="bevi">Bevi dalla fiaschetta</button>' : ''}</div>`);
  }
  function chiudiPorta(k, turni) { // ti chiude tutte le deviazioni: ti resta solo la via di mezzo, verso il boss
    const v = stato(k), l = v.t[v.qui].porte; if (!l.some(c => c[0] !== '1') || !l.some(c => c[0] === '1')) return false;
    (A.O.porte ||= {})[k] = { lati: 1, co: -2, turni }; return true;
  }
  return { stato, entra, tipo, mappa, riga, chiudiPorta, chiusa };
}
