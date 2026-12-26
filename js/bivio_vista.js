// Le seconde strade delle mutazioni: quello che si vede e si sente quando scattano.
export function bivioVista(E, T) {
  const { vista, suono, numero, attendi, cen, vibra } = T;
  Object.assign(E, {
    async rotola(e) { suono.fx('rotola'); vibra(50); numero(vista.W / 2, vista.H * 0.66, `Rotoli! ${e.n}`, '#e0a05a', 'crit'); for (let i = 0; i < 3; i++) vista.spruzzo(vista.W * (0.25 + 0.25 * i), vista.H * 0.8, 9, [10, 11, 12], { v: 0.1, r: 16, su: 0.03, vita: 600 }); await attendi(260); },
    async succhia(e) { const [x, y] = cen(e.i); suono.fx('succhia'); vista.spruzzo(x, y, 14, [87, 16, 15], { v: 0.08, r: 14, vita: 600 }); await attendi(110); },
    async scattato() { suono.fx('scattato'); numero(vista.W / 2, vista.H * 0.78, 'Salvavita!', '#fff08a', ''); await attendi(220); },
  });
}
export const suoniB = ({ nota, fruscio, hz, ora }) => ({
  rotola: () => { for (let i = 0; i < 7; i++) { nota({ w: 'sine', f: 92 - 5 * i, f1: 48, d: 0.09, v: 0.4, t: ora() + i * 0.055 }); fruscio({ f: 420 - 30 * i, q: 1.2, d: 0.05, v: 0.24, t: ora() + i * 0.055 }); } nota({ w: 'sine', f: 70, f1: 34, d: 0.3, v: 0.55, t: ora() + 0.4 }); },
  succhia: () => { fruscio({ f: 700, f1: 2400, q: 4, d: 0.16, v: 0.26 }); nota({ w: 'sine', f: 180, f1: 420, d: 0.14, v: 0.16 }); },
  scattato: () => { fruscio({ f: 3200, q: 2, d: 0.03, v: 0.4 }); nota({ w: 'square', f: hz(76), d: 0.05, v: 0.12 }); nota({ w: 'triangle', f: hz(83), d: 0.2, v: 0.14, t: ora() + 0.07, eco: 0.3 }); },
});
