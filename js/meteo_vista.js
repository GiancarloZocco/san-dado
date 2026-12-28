// La Pioggia e il Vento: quello che si vede e si sente. I malanni che volano partono dal nemico scelto e arrivano sugli altri, così si capisce sempre che cosa sta andando dove.
import { gli } from './testi.js';
export function meteoVista(E, T) {
  const { vista, suono, numero, attendi, cen, vibra, el } = T;
  Object.assign(E, {
    async volata(e) {
      const [x, y] = cen(e.i), solo = e.a.length === 1 && e.a[0] === e.i, px = vista.px; suono.fx('volata'); vibra(18);
      for (let k = 0; k < 3; k++) vista.spruzzo(x + (k - 1) * 10, y - 6 * k, 8, [88, 90, 28], { v: 0.12, r: 18, su: 0.02, vita: 520 });
      const niente = !e.a.some(j => e.per[j].length); // gli altri ne hanno già di più
      numero(x, y - 20, niente ? 'Ne hanno già di più' : solo ? 'Si gonfiano!' : 'Volano!', '#dff5ea', 'picc');
      if (!vista.quieto && el?.sopra) for (const j of e.a) {
        if (!e.per[j].length) continue;
        const [a, b] = solo ? [x, y - 26] : cen(j), d = document.createElement('span'); d.className = 'volo'; d.innerHTML = e.per[j].map(([k, n]) => `${gli(k, 1.9)}${n}`).join(' ');
        d.style.cssText = `left:${x * px}px;top:${Math.max(30, y * px)}px`; el.sopra.append(d); d.getBoundingClientRect(); d.style.transform = `translate(calc(-50% + ${(a - x) * px}px), calc(-50% + ${(b - y) * px}px))`; d.style.opacity = '0.95'; setTimeout(() => d.remove(), 620);
      }
      await attendi(430);
    },
  });
}
export const suoniM = ({ nota, fruscio, hz, ora }) => ({
  volata: () => { fruscio({ f: 380, f1: 2100, q: 1.6, d: 0.34, v: 0.3 }); fruscio({ f: 1500, f1: 500, q: 2.4, d: 0.3, v: 0.16, t: ora() + 0.2 }); nota({ w: 'sine', f: 620, f1: 930, d: 0.3, v: 0.05, eco: 0.4 }); },
  st_bagnato: () => { for (let i = 0; i < 3; i++) nota({ w: 'sine', f: 900 + 260 * i, f1: 420 + 90 * i, d: 0.06, v: 0.12, t: ora() + i * 0.045 }); },
  st_folata: () => fruscio({ f: 600, f1: 1700, q: 2, d: 0.14, v: 0.14 }),
});
// Le seconde strade delle mutazioni: quello che si vede e si sente quando scattano.
export function bivioVista(E, T) {
  const { vista, suono, numero, attendi, cen, vibra } = T;
  Object.assign(E, {
    async rotola(e) { suono.fx('rotola'); vibra(50); numero(...vista.tu(0.66), `Rotoli! ${e.n}`, '#e0a05a', 'crit'); for (let i = 0; i < 3; i++) vista.spruzzo(vista.W * (0.25 + 0.25 * i), vista.H * 0.8, 9, [10, 11, 12], { v: 0.1, r: 16, su: 0.03, vita: 600 }); await attendi(260); },
    async succhia(e) { const [x, y] = cen(e.i); suono.fx('succhia'); vista.spruzzo(x, y, 14, [87, 16, 15], { v: 0.08, r: 14, vita: 600 }); await attendi(110); },
    async scattato() { suono.fx('scattato'); numero(...vista.tu(0.78), 'Salvavita!', '#fff08a', ''); await attendi(220); },
  });
}
export const suoniB = ({ nota, fruscio, hz, ora }) => ({
  rotola: () => { for (let i = 0; i < 7; i++) { nota({ w: 'sine', f: 92 - 5 * i, f1: 48, d: 0.09, v: 0.4, t: ora() + i * 0.055 }); fruscio({ f: 420 - 30 * i, q: 1.2, d: 0.05, v: 0.24, t: ora() + i * 0.055 }); } nota({ w: 'sine', f: 70, f1: 34, d: 0.3, v: 0.55, t: ora() + 0.4 }); },
  succhia: () => { fruscio({ f: 700, f1: 2400, q: 4, d: 0.16, v: 0.26 }); nota({ w: 'sine', f: 180, f1: 420, d: 0.14, v: 0.16 }); },
  scattato: () => { fruscio({ f: 3200, q: 2, d: 0.03, v: 0.4 }); nota({ w: 'square', f: hz(76), d: 0.05, v: 0.12 }); nota({ w: 'triangle', f: hz(83), d: 0.2, v: 0.14, t: ora() + 0.07, eco: 0.3 }); },
});
