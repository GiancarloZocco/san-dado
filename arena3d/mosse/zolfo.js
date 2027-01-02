// Mosse di Mastro Zolfo per l'arena 3D. Solo animazioni, effetti e suoni: nessuna regola.
// Assunzioni da controllare nell'arena: p e v sono Vector3; g > 0 tira in basso; c e c1 sono THREE.Color;
// forza di ctx.lampo circa 1 = normale; animazioni dell'eroe: 'Punch', 'Wave', 'Yes'.
import * as THREE from 'three';

const TINTE = { r: 0xff9a2e, g: 0xffe45c, b: 0x98c3ec, v: 0xa7cf55 };
const SU_DI_SE = new Set(['bb', 'rbb', 'gbb', 'bv', 'bvv']);            // ricette che aiutano Zolfo
const A_TUTTI = new Set(['gg','bb','rg','rrr','ggg','bbb','rgg','ggb','gbb','rgb','bv','vv','ggv','bbv','rvv','vvv']);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const caso = (a, b) => a + Math.random() * (b - a);
const sparso = (s, su = 0) => V(caso(-s, s), caso(-s, s) + su, caso(-s, s));

// ---------- suoni (sintetizzati) ----------
function tono(ctx, { f, f1 = f, dur, vol = 0.2, tipo = 'sine', dopo = 0 }) {
  const a = ctx.audio; if (!a || !ctx.uscita) return;
  const t = a.currentTime + dopo, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.uscita); o.start(t); o.stop(t + dur + 0.02);
}
function fruscio(ctx, { dur, vol = 0.3, f = 900, f1 = f, tipo = 'lowpass', dopo = 0 }) {
  const a = ctx.audio; if (!a || !ctx.uscita) return;
  const t = a.currentTime + dopo, b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = b;
  q.type = tipo; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(q).connect(g).connect(ctx.uscita); s.start(t);
}
const vetro = ctx => { fruscio(ctx, { dur: 0.18, f: 4000, tipo: 'highpass', vol: 0.25 }); for (const f of [2600, 3500, 4700]) tono(ctx, { f, dur: 0.14, vol: 0.05 }); };
const SUONO = {
  r: ctx => { tono(ctx, { f: 120, f1: 38, dur: 0.6, vol: 0.45 }); fruscio(ctx, { dur: 0.7, f: 2500, f1: 150, vol: 0.4 }); },
  g: ctx => { fruscio(ctx, { dur: 0.25, f: 3000, tipo: 'highpass', vol: 0.4 }); tono(ctx, { f: 1400, f1: 60, dur: 0.3, vol: 0.18, tipo: 'sawtooth' }); },
  b: ctx => { for (let i = 0; i < 6; i++) tono(ctx, { f: caso(1800, 4200), dur: 0.25, vol: 0.06, dopo: i * 0.04 }); fruscio(ctx, { dur: 0.5, f: 6000, f1: 1500, tipo: 'highpass', vol: 0.15 }); },
  v: ctx => { for (let i = 0; i < 7; i++) tono(ctx, { f: caso(140, 320), f1: caso(400, 700), dur: 0.09, vol: 0.14, dopo: i * 0.055 }); fruscio(ctx, { dur: 0.4, f: 500, vol: 0.2 }); },
};

// ---------- effetti ----------
const quota = (ctx, n) => Math.round(ctx.effetti === false ? n * 0.35 : n);
function spruzzo(ctx, p, n, colore, { forza = 3, g = 6, life = 0.6, s = 0.12, su = 1, additiva = true } = {}) {
  for (let i = quota(ctx, n); i > 0; i--) ctx.particelle({
    p: p.clone(), v: sparso(forza, su), g, drag: 1.5, life: caso(life * 0.5, life),
    s0: s, s1: 0.01, c: new THREE.Color(colore), c1: new THREE.Color(colore).multiplyScalar(0.35), a: 1, additiva,
  });
}
const terra = p => V(p.x, 0.01, p.z);
// un elemento che colpisce il punto p; `peso` = quante gocce di quel colore
const ELEMENTO = {
  r(ctx, p, peso, n) { ctx.fiamme(p, quota(ctx, 10 + 8 * peso), 0.5 + 0.25 * peso); spruzzo(ctx, p, n, TINTE.r, { forza: 2 + peso }); ctx.bruciatura(terra(p), 0.4 + 0.25 * peso, 0x1a0d05); },
  g(ctx, p, peso, n) {
    for (let s = 0; s < peso; s++) {                                   // saetta dall'alto, a zig zag
      const cima = p.clone().add(V(caso(-0.4, 0.4), 2.6, 0)), passi = quota(ctx, 14);
      for (let i = 0; i < passi; i++) {
        const q = cima.clone().lerp(p, i / Math.max(1, passi - 1)); q.x += Math.sin(i * 2.4 + s * 2) * 0.14;
        ctx.particelle({ p: q, v: V(), g: 0, drag: 0, life: 0.16 + s * 0.05, s0: 0.13, s1: 0.03, c: new THREE.Color(0xffffff), c1: new THREE.Color(TINTE.g), a: 1, additiva: true });
      }
    }
    spruzzo(ctx, p, n, TINTE.g, { forza: 4, life: 0.35, s: 0.08 });
  },
  b(ctx, p, peso, n) {                                                  // schegge di ghiaccio che restano un attimo
    const geo = new THREE.ConeGeometry(0.09, 0.5, 5), mat = new THREE.MeshStandardMaterial({ color: TINTE.b, emissive: 0x2a4f7a, flatShading: true });
    for (let i = 0; i < 3 + 2 * peso; i++) {
      const c = new THREE.Mesh(geo, mat), ang = i * 2.4; c.position.set(p.x + Math.cos(ang) * 0.45, 0.2, p.z + Math.sin(ang) * 0.45);
      c.rotation.set(Math.sin(ang) * 0.4, 0, -Math.cos(ang) * 0.4); c.scale.setScalar(0.01); ctx.aggiungi(c);
      ctx.anima(0.18, k => c.scale.setScalar(0.01 + k * caso(0.9, 1.1) * (0.7 + peso * 0.25)));
    }
    spruzzo(ctx, p, n, TINTE.b, { forza: 2, g: 3, life: 0.7, s: 0.07 });
  },
  v(ctx, p, peso, n) { spruzzo(ctx, p, n, TINTE.v, { forza: 1.2 + peso * 0.4, g: -0.5, life: 0.9, s: 0.22, su: 0.4, additiva: false }); ctx.bruciatura(terra(p), 0.35 + 0.2 * peso, 0x2c3a10); },
};

const miscela = k => { const c = new THREE.Color(0, 0, 0); for (const x of k) c.add(new THREE.Color(TINTE[x]).multiplyScalar(1 / k.length)); return c; };
function ampolla(ctx, colore, r = 0.13) {
  const m = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: colore, emissive: colore, emissiveIntensity: 0.7, flatShading: true }));
  const collo = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, r * 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xcfd8dc }));
  collo.position.y = r * 1.2; m.add(corpo, collo); return m;
}
const anim = (ctx, nome, speed = 1) => ctx.eroe.play(nome, { once: true, speed });
async function lancio(ctx, fine, colore, { dur = 0.4, arco = 1.1, r = 0.13 } = {}) {
  const m = ampolla(ctx, colore, r), da = ctx.eroe.mano().clone(); m.position.copy(da); ctx.aggiungi(m);
  fruscio(ctx, { dur, f: 500, f1: 2200, tipo: 'bandpass', vol: 0.2 });
  await ctx.anima(dur, k => {
    m.position.lerpVectors(da, fine, k); m.position.y += Math.sin(Math.PI * k) * arco; m.rotation.z = -k * 9;
    if (ctx.effetti !== false && Math.random() < 0.6) ctx.particelle({ p: m.position.clone(), v: V(), g: 0, drag: 0, life: 0.22, s0: 0.09, s1: 0.01, c: colore, c1: colore, a: 0.8, additiva: true });
  });
  m.visible = false;
}

// ---------- la ricetta: si compone dai colori che ci sono dentro ----------
async function ricetta(ctx, ev) {
  const k = ev?.k && TINTE[ev.k[0]] ? ev.k : 'r', forza = k.length, colore = miscela(k);
  const peso = {}; for (const x of k) peso[x] = (peso[x] || 0) + 1;
  const seStesso = SU_DI_SE.has(k), tutti = A_TUTTI.has(k) && !seStesso;

  anim(ctx, 'Wave', 1.4);                                               // carica: le gocce girano nella mano
  await ctx.anima(0.15 + 0.15 * forza, t => {
    if (Math.random() < (ctx.effetti === false ? 0.2 : 0.7)) {
      const ang = t * 14, q = ctx.eroe.mano().clone().add(V(Math.cos(ang) * 0.25, Math.sin(ang) * 0.25, 0));
      ctx.particelle({ p: q, v: V(0, 0.4, 0), g: 0, drag: 1, life: 0.3, s0: 0.1, s1: 0.01, c: colore, c1: colore, a: 1, additiva: true });
    }
  });
  anim(ctx, 'Punch', 1.3);
  await ctx.attendi(0.12);

  let punti;
  if (seStesso) {
    await lancio(ctx, terra(ctx.eroe.root.position).add(V(0, 0.1, 0)), colore, { dur: 0.25, arco: 0.9 });
    punti = [ctx.eroe.testa().clone().add(V(0, -0.5, 0))];
  } else {
    const lista = tutti && ctx.nemici?.length ? ctx.nemici : [ctx.bersaglio];
    punti = lista.map(n => n.petto().clone());
    const centro = punti.reduce((s, p) => s.add(p), V()).divideScalar(punti.length);
    await lancio(ctx, centro, colore, { dur: 0.35 + 0.05 * forza, arco: 0.8 + 0.3 * forza, r: 0.1 + 0.035 * forza });
  }

  vetro(ctx);
  const n = Math.floor(120 / (punti.length * Object.keys(peso).length));  // tetto alle particelle
  for (const p of punti) for (const x in peso) ELEMENTO[x](punti.length > 1 ? { ...ctx, fiamme: (q, quante, g) => ctx.fiamme(q, Math.ceil(quante / punti.length), g) } : ctx, p, peso[x], n);
  for (const x in peso) SUONO[x](ctx);
  ctx.lampo(punti[0], colore.getHex(), 0.6 + 0.4 * forza);
  if (seStesso) spruzzo(ctx, punti[0], 40, colore.getHex(), { forza: 0.6, g: -2.5, life: 1, s: 0.09 });
  else {
    if (forza === 3) ctx.crepe(terra(punti[0]), 1.1);
    ctx.fermo(0.02 * forza);
    ctx.impatto();
  }
  if (seStesso) ctx.impatto();
  await ctx.attendi(0.15 + 0.1 * forza);
}

async function reagente(ctx, ev) {                                      // una goccia nel becher
  const colore = new THREE.Color(TINTE[ev?.k] ?? 0xffffff), mano = ctx.eroe.mano().clone();
  tono(ctx, { f: 420, f1: 900, dur: 0.12, vol: 0.12 });
  await ctx.anima(0.25, t => {
    if (Math.random() < 0.8) ctx.particelle({ p: mano.clone().add(V(0, 0.6 * (1 - t), 0)), v: V(), g: 0, drag: 0, life: 0.15, s0: 0.12, s1: 0.02, c: colore, c1: colore, a: 1, additiva: true });
  });
  spruzzo(ctx, mano, 14, colore.getHex(), { forza: 1, life: 0.3, s: 0.07 });
}

async function scoppia(ctx) {                                           // il becher scoppia in mano
  anim(ctx, 'Yes', 2);
  await ctx.anima(0.25, () => { if (Math.random() < 0.7) spruzzo(ctx, ctx.eroe.mano(), 2, TINTE.r, { forza: 0.8, life: 0.2, s: 0.08 }); });
  const p = ctx.eroe.mano().clone(); vetro(ctx); SUONO.r(ctx);
  ctx.fiamme(p, quota(ctx, 30), 1.1); spruzzo(ctx, p, 90, TINTE.g, { forza: 5 });
  ctx.lampo(p, TINTE.r, 1.8); ctx.scossa(0.8); ctx.fermo(0.08); ctx.bruciatura(terra(p), 0.9, 0x120a05);
  ctx.impatto();
  await ctx.attendi(0.4);
}

async function colpo(ctx) {                                             // attacco base: ampolla piccola
  anim(ctx, 'Punch', 1.4); await ctx.attendi(0.15);
  const p = ctx.bersaglio.petto().clone();
  await lancio(ctx, p, new THREE.Color(0xb0bec5), { dur: 0.3, arco: 0.6, r: 0.09 });
  vetro(ctx); tono(ctx, { f: 140, f1: 60, dur: 0.15, vol: 0.3 });
  spruzzo(ctx, p, 30, 0xcfd8dc, { forza: 2.5, life: 0.35, s: 0.07 });
  ctx.impatto();
  await ctx.attendi(0.2);
}

// ---------- mossa finale: La Grande Opera (unica con regia) ----------
async function mitica(ctx) {
  const ORO = new THREE.Color(0xffcc33), lettere = ['r', 'g', 'b', 'v'];
  const petto = ctx.bersaglio.petto().clone(), alto = ctx.eroe.testa().clone().add(V(0, 0.75, 0));

  ctx.bande?.(true); ctx.buio?.(1, 0.5); ctx.regia?.eroe();
  anim(ctx, 'Wave', 0.6);
  tono(ctx, { f: 55, f1: 220, dur: 2.2, vol: 0.18, tipo: 'triangle' });
  const ampolle = lettere.map(x => { const m = ampolla(ctx, new THREE.Color(TINTE[x]), 0.11); ctx.aggiungi(m); return m; });
  let passo = -1;
  await ctx.anima(1.9, t => {                                        // le quattro ampolle salgono e girano sempre più strette
    const qui = Math.min(3, Math.floor(t * 5));
    if (qui > passo) { passo = qui; tono(ctx, { f: [392, 494, 587, 784][qui], dur: 0.5, vol: 0.12 }); }
    const raggio = 0.85 * (1 - t * t), su = Math.min(1, t * 1.6);
    ampolle.forEach((m, i) => {
      m.visible = t * 5 >= i;
      const ang = i * Math.PI / 2 + t * t * 18;
      m.position.set(alto.x + Math.cos(ang) * raggio, alto.y - (1 - su) * 1.1, alto.z + Math.sin(ang) * raggio);
      if (m.visible && ctx.effetti !== false && Math.random() < 0.18) ctx.particelle({ p: m.position.clone(), v: V(), g: 0, drag: 0, life: 0.3, s0: 0.08, s1: 0.01, c: new THREE.Color(TINTE[lettere[i]]), c1: new THREE.Color(TINTE[lettere[i]]), a: 1, additiva: true });
    });
  });

  ampolle.forEach(m => { m.visible = false; });                      // si fondono nella pietra
  const pietra = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshStandardMaterial({ color: ORO, emissive: ORO, emissiveIntensity: 1.2, flatShading: true }));
  pietra.position.copy(alto); ctx.aggiungi(pietra);
  vetro(ctx); ctx.lampo(alto, 0xffcc33, 1.4); spruzzo(ctx, alto, 30, 0xffcc33, { forza: 1.5, g: 0, life: 0.5, s: 0.08 });
  await ctx.anima(0.6, t => { pietra.rotation.y = t * 7; pietra.scale.setScalar(1 + 0.5 * Math.sin(t * Math.PI / 2)); });

  ctx.regia?.largo(); anim(ctx, 'Punch', 1);                         // lancio lento
  const da = pietra.position.clone();
  fruscio(ctx, { dur: 0.7, f: 300, f1: 2500, tipo: 'bandpass', vol: 0.25 });
  await ctx.anima(0.7, t => { pietra.position.lerpVectors(da, petto, t * t); pietra.position.y += Math.sin(Math.PI * t) * 0.6; pietra.rotation.z = t * 12; });

  ctx.regia?.nemico();                                               // silenzio: tutto viene risucchiato
  tono(ctx, { f: 900, f1: 40, dur: 0.55, vol: 0.2 });
  await ctx.anima(0.6, t => {
    pietra.scale.setScalar(1.5 * (1 - t) + 0.15);
    if (Math.random() < (ctx.effetti === false ? 0.3 : 0.9)) {
      const via = sparso(1.4), p = petto.clone().add(via);
      ctx.particelle({ p, v: via.multiplyScalar(-3), g: 0, drag: 0, life: 0.3, s0: 0.07, s1: 0.02, c: ORO, c1: ORO, a: 1, additiva: true });
    }
  });
  pietra.visible = false;
  await ctx.attendi(0.25);

  ctx.regia?.largo();                                                // il botto
  for (const x of lettere) { ELEMENTO[x]({ ...ctx, fiamme: (q, n, g) => ctx.fiamme(q, Math.ceil(n / 2), g) }, petto, x === 'g' ? 3 : 2, 20); SUONO[x](ctx); }
  tono(ctx, { f: 90, f1: 25, dur: 1.4, vol: 0.6 });
  spruzzo(ctx, petto, 40, 0xffcc33, { forza: 6, g: 5, life: 1, s: 0.12 });
  ctx.lampo(petto, 0xffcc33, 2.5); ctx.scossa(1); ctx.fermo(0.12);
  ctx.crepe(terra(petto), 1.6); ctx.bruciatura(terra(petto), 1.3, 0x1a0d05);
  ctx.impatto();
  await ctx.attendi(0.9);
  ctx.buio?.(0, 0.6); ctx.bande?.(false);
  await ctx.attendi(0.4);
}

const mosse = { 'mitica': mitica, 'ricetta': ricetta, 'reagente': reagente, 'scoppia': scoppia, 'colpo': colpo };
for (const k of ['r', 'rrr']) mosse['ricetta:' + k] = (ctx, ev) => ricetta(ctx, { ...ev, k });
export default { eroe: 'zolfo', mosse };
