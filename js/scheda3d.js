// Il palco: la finestra dove si vede il personaggio in 3D. Una sola figura, che si sposta dove serve: scheda, preparativi, mutazione, fine discesa.
import { Figura } from './figura.js';
let cv = null, fig = null, opz = {}, ospite = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function crea() {
  cv = document.createElement('canvas'); cv.className = 'figura'; cv.tabIndex = 0; cv.setAttribute('role', 'img'); fig = new Figura(cv); let g = null;
  const via = e => { if (!g) return; const fermo = Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 8, q = g; g = null; fig.preso = null; fig.fermo = 0; fig.spinta = fermo || e.timeStamp - q.t > 90 ? 0 : clamp(q.v, -9, 9); if (e.type === 'pointerup' && fermo && opz.tocca) { const r = cv.getBoundingClientRect(); opz.tocca(fig.sotto((e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height)); } };
  cv.addEventListener('pointerdown', e => { if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch { } g = { x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp, v: 0 }; fig.preso = g; fig.spinta = 0; fig.verso = null; });
  cv.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x, dt = Math.max(8, e.timeStamp - g.t); fig.giro += dx * 0.011; g.v = g.v * 0.6 + dx / dt * 11 * 0.4; g.x = e.clientX; g.t = e.timeStamp; });
  cv.addEventListener('pointerup', via); cv.addEventListener('pointercancel', via);
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: -0.35, ArrowRight: 0.35 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); fig.giro += d; fig.fermo = 0; });
}
function misura() { // a pixel interi dello schermo, così restano quadrati
  if (!cv || !ospite?.isConnected) return; const w = ospite.clientWidth, h = ospite.clientHeight, d = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min(w / cv.width, h / cv.height) * d)) / d; cv.style.width = cv.width * k + 'px'; cv.style.height = cv.height * k + 'px';
}
addEventListener('resize', () => misura());
export const vivo3d = () => !!cv && cv.isConnected; // finché c'è lui, la scena dietro può riposare
export const figura = () => fig;
export async function palco(dove, P, o = {}) { // o: {quieto, tocca(cosa), nome, riserva: disegno di riserva se i modelli non arrivano}
  if (!dove || !P) return false; if (!cv) crea(); ospite = dove; opz = o; fig.quieto = !!o.quieto; cv.setAttribute('aria-label', o.nome || 'Il tuo personaggio'); if (o.giro != null && !fig.vivo) { fig.giro = o.giro; fig.dondolo = 0; }
  const eccolo = () => { if (ospite !== dove || !dove.isConnected || cv.parentNode === dove) return; dove.append(cv); misura(); fig.avvia(() => cv.isConnected); };
  dove.classList.add('attesa'); let ok = false; try { ok = await fig.veste(P, eccolo); } catch (e) { console.error(e); if (dove.isConnected && ospite === dove) { dove.classList.remove('attesa'); if (o.riserva) dove.innerHTML = o.riserva; } return false; }
  if (!ok || ospite !== dove || !dove.isConnected) return false; dove.classList.remove('attesa'); dove.append(cv); misura(); if (o.presenta && !fig.quieto) { fig.giro = -0.35 - Math.PI * 2; fig.verso = -0.35; }
  fig.avvia(() => cv.isConnected); return true;
}
