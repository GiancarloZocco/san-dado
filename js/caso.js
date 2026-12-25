// Numeri casuali con seme: lo stato sta in un oggetto {s}, così si salva e si copia.
export function caso(R) {
  let t = (R.s = (R.s + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const intero = (R, a, b) => a + Math.floor(caso(R) * (b - a + 1));
export const uno = (R, lista) => lista[Math.floor(caso(R) * lista.length)];
export function mescola(R, lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(caso(R) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// voci: [[valore, peso], ...]
export function pesato(R, voci) {
  let tot = 0;
  for (const v of voci) tot += v[1];
  let x = caso(R) * tot;
  for (const v of voci) if ((x -= v[1]) < 0) return v[0];
  return voci[voci.length - 1][0];
}
export const semeNuovo = () => (Math.random() * 0x7fffffff) | 0;
