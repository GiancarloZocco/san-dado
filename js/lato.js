// Gli scontri visti di lato: un palco in 3D disegnato a pixel grossi, con la stessa tavolozza e le stesse luci del resto del gioco.
// I mostri sono maglie leggere (m3/), chi scende è la figura della Scheda, con la sua arma e le sue mutazioni addosso.
// Le regole dello scontro non passano di qui: arriva solo quello che si deve vedere. Se il telefono non ce la fa, "pronto" resta falso e si torna alla vista di sempre.
import { ATL } from './atlante.js';
import { MAGLIE } from './maglie.js';
import { NEMICI } from './nemici.js';
import { Figura } from './figura.js';
import { M, direzione } from './modello.js';
import { AMB, PAL, ALONE, gamma, muro, figuraDi, tintaDi } from './vista.js';
import { MAGLIE3 } from './maglie3.js';
import { V_FAC, F_FAC, F_LUCE, vicini, locale, locale2010 } from './facce.js';

const SS = 2, PXU = 42.7, CELLA = 1.86, PAS = 16; // SS: campioni per pixel; CELLA: quanto è grande un passo della cantina, sul palco
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dolce = t => t * t * (3 - 2 * t), fuori = t => 1 - (1 - t) ** 3;
const caso = (a, b) => { let n = Math.imul(a + 17, 374761393) + Math.imul(b + 5, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ---------- i modelli dei mostri ----------
const pacchi = {}, maglie = {};
async function pacco(k) { // un pacchetto è un'immagine: tre byte per punto
  const im = new Image(); im.src = `m3/${k}.png`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, b = new Uint8Array(d.length / 4 * 3); for (let i = 0, j = 0; j < d.length; j += 4) { b[i++] = d[j]; b[i++] = d[j + 1]; b[i++] = d[j + 2]; } return b;
}
const prendi = k => pacchi[k] ||= pacco(k).catch(() => new Promise(r => setTimeout(r, 500)).then(() => pacco(k))).catch(e => { delete pacchi[k]; throw e; });
function apri(id, b, q0 = MAGLIE[id]) { // dai byte ai triangoli: ogni vertice sono 16 byte (posizione, direzione, materiale, ombra)
  const [, da, pose] = q0; let o = da; const out = { id, pose: [], min: pose[0].slice(2, 5), max: pose[0].slice(5, 8) };
  for (const [nv, nt, ax, ay, az, bx, by, bz] of pose) {
    const [X, Y, Z, L, Q, U, W] = Array.from({ length: 7 }, (_, k) => o + nv * k), I = o + nv * 7, J = I + nt * 3, T = J + nt * 3; o = T + nt; const kx = (bx - ax) / 4095, ky = (by - ay) / 4095, kz = (bz - az) / 4095, buf = new ArrayBuffer(nt * 3 * PAS), F = new Float32Array(buf), B = new Uint8Array(buf); let alto = 0;
    for (let i = 0; i < nt * 3; i++) { const v = alto - (b[I + i] | b[J + i] << 8); if (v === alto) alto++; F[i * 4] = ax + (b[X + v] << 4 | b[L + v] >> 4) * kx; F[i * 4 + 1] = ay + (b[Y + v] << 4 | b[L + v] & 15) * ky; F[i * 4 + 2] = az + (b[Z + v] << 4 | b[Q + v] >> 4) * kz; const k = i * PAS + 12; B[k] = b[U + v]; B[k + 1] = b[W + v]; B[k + 2] = b[T + (i / 3 | 0)]; B[k + 3] = 64 + (b[Q + v] & 15) * 12.7; }
    out.pose.push({ buf, n: nt * 3 });
  }
  return out;
}
const GIRO = -0.46, ALTA = 0.6; // da che parte sta la camera, e quanto guarda dall'alto
const SUOLO = -0.3; // a che altezza dello schermo sta il centro del pavimento
export const DIETRO = -2.6, AVANTI = 3.6; // fin dove arriva il pavimento, in CELLE: con la camera in alto se ne vede tanto
// Di quanto si gira un mostro per guardare te: di profilo. Chi è piatto come un piatto si gira meno, se no sparisce
const profilo = m => { const w = m.max[0] - m.min[0], d = m.max[2] - m.min[2], f = clamp((d / w - 0.3) / 0.4, 0, 1); return GIRO - lerp(0.72, 1.12, f); };
const COMUNI = ['cose', 'xn']; export const perCamminare = l => precarica([...l, 'forziere']);
export async function precarica(ids) { const g = new Set([...COMUNI, ...ids.filter(i => MAGLIE[i]).map(i => MAGLIE[i][0])]); await Promise.allSettled([...g].map(prendi)); }
async function maglia(id) { if (maglie[id]) return maglie[id]; const q = MAGLIE[id]; if (!q) return null; const b = await prendi(q[0]); return maglie[id] ||= apri(id, b); }
const pieni = {}; async function facce(n) { const q = MAGLIE3[n]; if (!q || pieni[n]) return pieni[n]; const b = await prendi(q[0]); return pieni[n] ||= apri(n, b, q); } // i pezzi di chi scende, a facce
export const pronta = id => { if (maglie[id]) return maglie[id]; if (MAGLIE[id]) maglia(id).catch(() => { }); return null; };

// ---------- chi scende ----------
class Attore extends Figura { // la figura della Scheda, senza la sua tela: qui serve solo sapere quali pezzi ha e dove stanno
  constructor(quieto) { super(document.createElement('canvas'), { W: 1, H: 208, S: 80, quieto }); this.io = { x: 0, z: 0, va: 0, tieni: 0, giro: 0, lampo: 0, scossa: 0, su: 0, giu: 0 }; }
  pezzi(dt) { // un fotogramma: [modello, matrice, opzioni] per ogni pezzo
    this.t += dt; const t = this.t, H = this.H[0]; if (this.colpo >= 0) { this.colpo += dt; if (this.colpo > 0.36) this.colpo = -1; }
    for (const v of this.volanti) { const w = t * (v.faccia ? 0.7 : v.cx != null ? 2.2 : 1.25) + v.f, x = (v.cx ?? this.hx) + v.r * Math.sin(w), z = (v.cz ?? 0) + v.r * Math.cos(w), y = v.y + 0.1 * Math.sin(w * 2.3 + v.f), ali = v.faccia ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(t * (v.cx != null ? 15 : 9) + v.f)); if (v.parte) v.parte.A = M.posa(x, y, z, { gy: v.faccia ? w : w + Math.PI / 2, kx: ali * (v.k || 1), ky: v.k || 1, kz: v.k || 1 }); }
    const l = []; for (const q of this.parti) {
      if (q.m.nome === 'piedistallo') continue; let A = q.A; if (q.arma && this.colpo >= 0) { const k = Math.sin(Math.min(1, this.colpo / 0.36) * Math.PI), C = M.per(M.posa(H[0], H[1], H[2], { gx: 1.45 * k, gz: 0.4 * k }), M.posa(-H[0], -H[1], -H[2])); A = M.per(C, A); }
      if (q.topo) A = M.per(A, M.posa(0, 0.015 * Math.abs(Math.sin(t * 5 + q.topo * 1.7)), 0)); q.A2 = A; l.push([q.m, A, q]);
    }
    return l;
  }
}
// Come si muove ogni arma: T lancia quello che ha in mano, R manda una scia di luce di quel colore. Le altre vanno addosso.
const TIRA = new Set(['dadi', 'becher', 'contagocce', 'gemelli', 'beuta', 'alambicco', 'pentola', 'athanor', 'mazzo', 'segnata', 'ultima', 'falena', 'mouse', 'chiavetta', 'piuma']);
const RAGGIO = { balestra: [10, 11, 90], terminale: [89, 23, 90], assistente: [91, 89, 90], portatile: [89, 23, 90], rack: [89, 88, 90], defibrillatore: [85, 90, 86], registro: [54, 90, 53], astrolabio: [85, 90, 88], lungavista: [85, 90, 92], effemeridi: [85, 88, 90], eclissi: [86, 85, 14], sfera: [91, 41, 90], bomboletta: [87, 85, 88], campanaccio: [92, 85, 90], bacchetta: [90, 91, 85], candelabro: [86, 85, 90], lumeolio: [86, 85, 48], porcellana: [90, 92, 91] };
const PIUME = { brucia: [86, 85, 48], muffa: [23, 89, 22], gelo: [88, 35, 90], debole: [91, 41, 40], buio: [38, 39, 41] };

// ---------- i programmi della scheda video ----------
const TESTA = '#version 300 es\nprecision highp float;precision highp int;precision highp usampler2DArray;\n';
const OTT = 'vec3 ott(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}\n';
const BAIA = 'const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);float baia(){ivec2 o=ivec2(gl_FragCoord.xy)/2;return B[(o.y&3)*4+(o.x&3)]/16.-.47;}\n';
const OMBRA = 'uniform highp sampler2D uOm;float ombra(vec4 s,float b){vec3 q=s.xyz/s.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;return texture(uOm,q.xy).r<q.z-b?0.:1.;}\n';
const V_FIG = TESTA + OTT + `layout(location=0) in vec3 p;layout(location=1) in vec2 n;layout(location=2) in uint t;layout(location=3) in float a;
uniform mat4 uM,uVP,uSVP;uniform mat3 uN,uV;uniform float uPt,uResp;out vec3 vN,vP,vW;flat out uint vT;out float vA;out vec4 vS;
void main(){vec3 q=p;q.y*=1.+uResp;q.xz*=1.-uResp*.5;vec4 w=uM*vec4(q,1.);vW=w.xyz;vS=uSVP*w;vP=p;gl_Position=uVP*w;gl_PointSize=max(2.,uPt/gl_Position.w);vN=uV*(uN*ott(n));vT=t;vA=a;}`;
const F_FIG = TESTA + BAIA + OMBRA + `in vec3 vN,vP,vW;flat in uint vT;in float vA;in vec4 vS;uniform sampler2D uPal;uniform float uId,uLuce,uSc,uRiga,uMorb,uBrina,uAmb;uniform vec4 uFl;uniform int uSp,uTi,uSolo;uniform vec3 uTo[2];uniform vec3 uCal;out vec4 o;
float ca(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
vec3 pal(int i){return texelFetch(uPal,ivec2(i,int(uRiga)),0).rgb;}
void main(){int t=int(vT);if(t==255)discard;if(uSp>0){ivec2 g=ivec2(gl_FragCoord.xy)/2;if(((g.x+g.y)%uSp)!=0)discard;}
float bordo=0.;if(uSc>0.){float c=ca(floor(vP*13.));if(c<uSc)discard;if(c<uSc+.13)bordo=1.;}if(uSolo==1){o=vec4(1.);return;}
if(uTi>=0&&(t&15)!=15)t=uTi|(t&192);if(uBrina>0.&&(t&15)!=15&&ca(floor(vP*11.))<uBrina)t=4|64;
vec3 c;if((t&15)==15)c=pal(85+(t>>4));else{vec3 n=normalize(vN);const vec3 L=vec3(-.4657,.6706,.5774);float df=dot(n,L),sh=ombra(vS,.004+.004*(1.-max(0.,df)));sh=.45+.55*sh;float u=1.-max(0.,n.z),ri=pow(u,2.2)*max(0.,n.x*.82+n.y*.3-n.z*.2);
float a=vA,l=(.26+.1*n.y+.34*ri)*a;if(df>0.)l+=.66*df*sh*(.9*a+.1);if((t&48)!=0){float r=2.*df*n.z-L.z;if(r>0.)l+=((t&32)!=0?.75*pow(r,26.):.4*pow(r,14.))*sh;}
for(int i=0;i<2;i++){vec3 d=uTo[i]-vW;l+=.16/(1.+dot(d,d)*.35);}
l=l*6.1-.35+uLuce+((t&64)!=0?.95:0.)-((t&128)!=0?.95:0.);float g=clamp(l,0.,5.);int r=1+(t&15)*6;if(uMorb<.5)c=pal(r+int(clamp(floor(l+baia()*.42),0.,5.)));else{g=clamp(l-.5,0.,5.);int k=int(floor(g));c=mix(pal(r+k),pal(r+min(5,k+1)),g-float(k));}c*=mix(vec3(1.),uCal,.35)*uAmb;}
if(bordo>.5)c=uFl.rgb;c=mix(c,uFl.rgb,uFl.a);o=vec4(c,uId);}`;
const V_PALCO = TESTA + `layout(location=0) in vec3 p;layout(location=1) in vec4 u;uniform mat4 uVP,uSVP;out vec2 vU;flat out int vL;out float vK;out vec3 vW;out vec4 vS;void main(){vW=p;vU=u.xy;vL=int(u.z+.5);vK=u.w;vS=uSVP*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
const F_PALCO = TESTA + BAIA + OMBRA + `in vec2 vU;flat in int vL;in float vK;in vec3 vW;in vec4 vS;uniform usampler2DArray uTex;uniform sampler2D uPal;uniform vec3 uTo[2],uNeb,uCal;uniform float uTr,uLan,uMorb;uniform vec4 uCas[8];uniform vec3 uCol[8];out vec4 o;
void main(){if(vL==9){o=vec4(uNeb*.5,0.);return;}ivec2 q=ivec2(floor(vU*64.));int i=int(texelFetch(uTex,ivec3(q.x&63,q.y&63,vL),0).r);vec3 p=texelFetch(uPal,ivec2(i,0),0).rgb;float w=0.;for(int k=0;k<2;k++){vec3 d=uTo[k]-vW;w+=1.15/(1.+dot(d,d)*.3);}w*=uTr;
float r=length(vec2(vW.x*.8,vW.z+.2)),l=(uLan*exp(-r*r*.03)*(.5+.5*ombra(vS,.006))+w*.66)*vK;l=clamp(l,0.,1.);if(uMorb<.5)l=clamp((floor(l*15.+baia()+.5))/15.,0.,1.);
if(i>=85&&i<=92)l=max(l,.95);vec3 c=mix(vec3(.95,.98,1.06),uCal,clamp(w*1.6,0.,1.));if(vL==0&&vW.y>-.01)for(int k=0;k<8;k++){if(uCas[k].w<=0.)continue;vec2 d=abs(vW.xz-uCas[k].xy)/vec2(uCas[k].z,uCas[k].z*.8);float m=max(d.x,d.y);if(m<1.){float lu=dot(p,vec3(.35,.5,.15));p=mix(p,uCol[k]*(.45+lu*1.3),m>.88?uCas[k].w:uCas[k].w*.42);l=max(l,m>.88?.8:l);}}
o=vec4(uNeb*(1.-l)+p*l*c,0.);}`;
const V_GRA = TESTA + `layout(location=0) in vec3 p;layout(location=1) in vec2 c;uniform mat4 uVP;uniform float uK;flat out int vC;void main(){gl_Position=uVP*vec4(p,1.);gl_PointSize=max(2.,c.y*uK);vC=int(c.x+.5);}`;
const F_GRA = TESTA + `flat in int vC;uniform sampler2D uPal;out vec4 o;void main(){o=vec4(texelFetch(uPal,ivec2(vC,0),0).rgb,1.);}`;
const V_FINE = TESTA + `void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const F_FINE = TESTA + `uniform sampler2D uC;uniform highp sampler2D uD;uniform float uScelto,uGa;uniform vec3 uOro;out vec4 o;
uniform vec2 uNF;float lin(float z){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
void campo(ivec2 b,out vec4 c,out float z){vec4 s[4];float d[4];int m=0;float best=-1.;for(int i=0;i<4;i++){ivec2 q=b*2+ivec2(i&1,i>>1);s[i]=texelFetch(uC,q,0);d[i]=texelFetch(uD,q,0).r;}for(int i=0;i<4;i++){float v=(1.-d[i])*.5;for(int j=0;j<4;j++)if(j!=i&&s[i]==s[j])v+=1.;if(v>best){best=v;m=i;}}c=s[m];z=lin(d[m]);}
void main(){ivec2 b=ivec2(gl_FragCoord.xy),mx=textureSize(uC,0)/2-1;vec4 c;float z;campo(b,c,z);int i=int(c.a*255.+.5);vec3 k=c.rgb;float su=0.,mio=0.;bool or=false;
for(int e=0;e<4;e++){ivec2 q=clamp(b+ivec2(e==0?1:e==1?-1:0,e==2?1:e==3?-1:0),ivec2(0),mx);vec4 v;float w;campo(q,v,w);int j=int(v.a*255.+.5);if(j==i||j==255||j==0)continue;if(i==0||w<z-.02){su=1.;if(uScelto>0.&&j==int(uScelto+.5))or=true;}}
if(i>0&&i<255)for(int e=0;e<4;e++){ivec2 q=clamp(b+ivec2(e==0?1:e==1?-1:0,e==2?1:e==3?-1:0),ivec2(0),mx)*2;vec4 v=texelFetch(uC,q,0);if(int(v.a*255.+.5)==i&&lin(texelFetch(uD,q,0).r)<z-.13)mio=1.;}
if(i<255){if(su>0.)k=or?uOro:vec3(.027,.024,.043);else if(mio>0.)k*=.62;}o=vec4(pow(clamp(k,0.,1.),vec3(uGa)),1.);}`;

// ---------- matrici (per colonne) ----------
export const per4 = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return r; };
export const da34 = m => new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, m[3], m[7], m[11], 1]);
const nor = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, vett = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const guarda = (e, a) => { const z = nor([e[0] - a[0], e[1] - a[1], e[2] - a[2]]), x = nor(vett([0, 1, 0], z)), y = vett(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const normali = m => { const r = new Float32Array(9); for (let c = 0; c < 3; c++) { const s = m[c * 4] ** 2 + m[c * 4 + 1] ** 2 + m[c * 4 + 2] ** 2 || 1; for (let i = 0; i < 3; i++) r[c * 3 + i] = m[c * 4 + i] / s; } return r; };

export class Lato {
  static puo = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
  constructor(vista) {
    this.v = vista; this.pronto = false; this.rotto = false; this.eroi = []; this.t = 0; this.tiri = []; this.gr = []; this.scudi = []; this.righe = new Map(); this.anelli = 0; this.pugno = 0; this.entra = 1;
    this.leggero = 0; this.nuovaTela();
  }
  // Android può togliere la scheda grafica alla pagina (basta aprire un'altra app) e poi ridarla. Quello che c'era caricato non vale più: si butta tutto e si ricomincia
  nuovaTela() {
    const c = this.cv = document.createElement('canvas'); this.spegni(); this.rotto = false;
    c.addEventListener('webglcontextlost', e => { if (c !== this.cv) return; e.preventDefault(); this.rotto = true; this.spegni(); setTimeout(() => { if (c === this.cv && this.rotto) { this.nuovaTela(); this.tornato?.(); } }, 1800); }); // se non la ridanno, una tela nuova
    c.addEventListener('webglcontextrestored', () => { if (c !== this.cv) return; this.rotto = false; this.spegni(); this.tornato?.(); });
  }
  spegni() { this.g = null; this.pronto = false; this.f0 = this.fM = this.fR = this.fOm = this.tOm = this.tC = this.tD = this.rC = this.rD = this.tR = this.tTex = this.aPalco = this.bPalco = this.pFac = this.pLuce = this.set = this.sc = null; this.fbo = this.vbo = this.mbo = null; this.tw = this.th = this.fw = this.fh = this.visti = 0; this.righe.clear(); }
  nera() { // ogni tanto si guarda se quello che esce è davvero qualcosa: una riga di puntini a metà pavimento
    const g = this.g, n = this.visti = (this.visti || 0) + 1; if (n !== 4 && n !== 40 && n % 400) return false; const w = g.drawingBufferWidth, h = g.drawingBufferHeight, d = new Uint8Array(w * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, h * 0.28 | 0, w, 1, g.RGBA, g.UNSIGNED_BYTE, d); for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 18) return false; return true;
  }
  // 0: pixel, come il resto del gioco. 1: pixel fini, luci sfumate. 2: a facce, ancora un po' sgranato. 3: a facce, pulito
  get stile() { return this.forza ?? AMB[this.zona]?.stile ?? 0; }
  get attivo() { return this.pronto && !this.rotto; }
  // ---------- la scheda video ----------
  accendi() {
    if (this.g) { if (!this.g.isContextLost()) return true; this.rotto = true; this.spegni(); return false; } if (this.rotto) return false; const g = this.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'default' }); if (!g) { this.rotto = true; return false; }
    const pr = (v, f) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i--;) { const n = g.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = g.getUniformLocation(p, n); } return { p, u }; };
    this.pr = pr; this.pFac = null; this.fw = 0;
    try { this.pFig = pr(V_FIG, F_FIG); this.pPalco = pr(V_PALCO, F_PALCO); this.pGra = pr(V_GRA, F_GRA); this.pFine = pr(V_FINE, F_FINE); } catch (e) { console.error(e); this.rotto = true; return false; }
    this.g = g; this.vuoto = g.createVertexArray(); this.vbo = new WeakMap(); this.mbo = new WeakMap(); this.tw = this.th = 0; this.set = null; this.righe.clear();
    const tx = (f) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); f(); return t; }; this.tx = tx;
    this.tPal = tx(() => g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, 128, 24)); this.riga(null);
    const OM = this.OM = 1024; this.tOm = tx(() => g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, OM, OM)); this.fOm = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fOm); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.tOm, 0); g.drawBuffers([g.NONE]);
    this.bGra = g.createBuffer(); this.aGra = g.createVertexArray(); g.bindVertexArray(this.aGra); g.bindBuffer(g.ARRAY_BUFFER, this.bGra); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 2, g.FLOAT, false, 20, 12); g.bindVertexArray(null); return true;
  }
  riga(q) { // una riga di tavolozza: quella di sempre, o ridipinta (creature di Tempera, lampadine, cristalli)
    if (this.righe.has(q)) return this.righe.get(q); const g = this.g, r = this.righe.size % 24, d = new Uint8Array(128 * 4); PAL.forEach((_, i) => { const p = PAL[q ? q[i] : i]; d.set([p[0], p[1], p[2], 255], i * 4); }); g.bindTexture(g.TEXTURE_2D, this.tPal); g.texSubImage2D(g.TEXTURE_2D, 0, 0, r, 128, 1, g.RGBA, g.UNSIGNED_BYTE, d); this.righe.set(q, r); return r;
  }
  tele(w, h) { // la tela grande, dove si disegna prima di rimpicciolire
    if (this.tw === w && this.th === h && this.f0) return; const g = this.g; for (const t of [this.tC, this.tD]) if (t) g.deleteTexture(t); this.tw = w; this.th = h; this.cv.width = w; this.cv.height = h; this.tC = this.tx(() => g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w * SS, h * SS)); this.tD = this.tx(() => g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, w * SS, h * SS)); this.f0 ||= g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.f0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.tC, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.tD, 0);
  }
  attr() { const g = this.g; g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, PAS, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 2, g.UNSIGNED_BYTE, true, PAS, 12); g.enableVertexAttribArray(2); g.vertexAttribIPointer(2, 1, g.UNSIGNED_BYTE, PAS, 14); g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 1, g.UNSIGNED_BYTE, true, PAS, 15); }
  vaoMaglia(p) { let a = this.vbo.get(p); if (a) return a; const g = this.g; a = g.createVertexArray(); g.bindVertexArray(a); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, p.buf, g.STATIC_DRAW); this.attr(); this.vbo.set(p, a); return a; }
  // Negli scontri il personaggio è piccolo: metà dei punti finisce sotto gli altri. Si tiene uno per cubetto e per verso, e gli altri restano in fondo alla fila per quando serve
  rado(m) {
    if (m.rado) return m.rado; const q = m.N > 50000 ? 1.95 : 1.5, c = (m.fitto || 0.018) * q, viste = new Set(), si = [], no = []; for (let i = 0; i < m.N; i++) { const x = Math.floor(m.p[i * 3] / c) + 512, y = Math.floor(m.p[i * 3 + 1] / c) + 512, z = Math.floor(m.p[i * 3 + 2] / c) + 512, [a, b, d] = direzione(m.q[i]), k = (((x * 1024 + y) * 1024 + z) * 4 + (a + d > 0 ? 1 : 0) + (b > 0.6 ? 2 : 0)); viste.has(k) ? no.push(i) : (viste.add(k), si.push(i)); }
    return m.rado = { ord: Uint32Array.from(si.concat(no)), n: si.length, q: q * 0.95 };
  }
  vaoPunti(m, mat) { // una nuvola di punti della Scheda, coi suoi colori di adesso
    let a = this.mbo.get(mat); if (a) return a; const g = this.g, buf = new ArrayBuffer(m.N * PAS), F = new Float32Array(buf), B = new Uint8Array(buf); m.ott ||= (() => { const o = new Uint8Array(m.N * 2); for (let i = 0; i < m.N; i++) { let [x, y, z] = direzione(m.q[i]); const s = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= s; y /= s; if (z < 0) { const q = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = q; } o[i * 2] = (x * 0.5 + 0.5) * 255 + 0.5; o[i * 2 + 1] = (y * 0.5 + 0.5) * 255 + 0.5; } return o; })();
    const O = this.rado(m).ord; for (let j = 0; j < m.N; j++) { const i = j, s = O[j]; F[i * 4] = m.p[s * 3]; F[i * 4 + 1] = m.p[s * 3 + 1]; F[i * 4 + 2] = m.p[s * 3 + 2]; const k = i * PAS + 12; B[k] = m.ott[s * 2]; B[k + 1] = m.ott[s * 2 + 1]; B[k + 2] = mat[s]; B[k + 3] = m.o[s] * 255; }
    a = g.createVertexArray(); g.bindVertexArray(a); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, buf, g.STATIC_DRAW); this.attr(); a.b = b; this.mbo.set(mat, a); return a;
  }

  // ---------- la scena ----------
  async prepara(P, foes, zona, seme, tutti) { // prima dello scontro: chi c'è, dove si sta. Risponde vero se è tutto pronto
    this.pronto = false; if (!this.accendi()) return false; this.t = 0; this.entra = 0; this.tiri = []; this.gr = []; this.scudi = []; this.stal = null; this.nana = null; this.zona = zona; this.seme = seme; this.foes = foes; const giro = this.giro = (this.giro || 0) + 1;
    const ids = new Set(foes.map(figuraDi)); for (const e of foes) { const D = NEMICI[e.id]; for (const k of ['nasce', 'figlia']) if (typeof D[k] === 'string') ids.add(D[k]); }
    const l = await Promise.allSettled([...[...ids, 'torcia', 'barile0'].map(maglia), this.vesti(tutti)]); for (const E of this.eroi) Object.assign(E.io, { va: 0, tieni: 0, lampo: 0, scossa: 0, giu: 0 });
    if (this.stile > 1) await Promise.allSettled(this.eroi.flatMap(E => E.parti.map(q => facce(q.m.nome))));
    if (giro !== this.giro || this.rotto) return false; if (l.some(q => q.status === 'rejected') || [...ids].some(i => !maglie[i])) return false; const amb = AMB[zona]; for (const k of ['barile0', 'barile1', 'decoro0', 'decoro1', 'decoro2']) pronta(amb.cose?.[k]?.[0] || k); pronta('stalt'); pronta('nana');
    this.set = null; return this.pronto = true;
  }
  vesti(tutti) { // si cambia solo se è cambiato qualcosa: così gli scontri partono subito
    while (this.eroi.length < tutti.length) this.eroi.push(new Attore(this.v.quieto)); this.eroi.length = tutti.length;
    return Promise.all(tutti.map(async (p, i) => { const E = this.eroi[i], f = JSON.stringify(['chi', 'arma', 'mano', 'incanto', 'doni', 'cimeli', 'forme', 'innesti', 'ruolo', 'aspetto', 'uno'].map(k => p[k])); E.P0 = p; E.quieto = this.v.quieto; if (E.firma === f && E.corpo) return; const prima = E.parti.map(q => q.mat).filter(Boolean); E.firma = null; if (await E.veste(p)) { E.firma = f; if (this.g) for (const m of prima) { const a = this.mbo.get(m); if (a && !E.parti.some(q => q.mat === m)) { this.g.deleteVertexArray(a); this.g.deleteBuffer(a.b); this.mbo.delete(m); } } } }));
  }
  davanti(p) { this.ora = Math.max(0, this.eroi.findIndex(e => e.P0 === p)); } // chi gioca adesso sta davanti
  misura(W, H) { // la camera: un po' dall'alto e un po' da sinistra, larga quanto basta
    if (this.W === W && this.H === H) return; this.W = W; this.H = H; const asp = W / H, fov = 0.52, tf = Math.tan(fov / 2), d = Math.max(3.6 / (tf * asp), 3.3 / tf); this.dist = d; const gi = GIRO, su = ALTA, a = [0, 0.6, 0], e = [a[0] + d * Math.sin(gi) * Math.cos(su), a[1] + d * Math.sin(su), a[2] + d * Math.cos(gi) * Math.cos(su)], V = guarda(e, a), n = d * 0.35, f = d * 2.4; this.n = n; this.f = f;
    const P = new Float32Array([1 / (tf * asp), 0, 0, 0, 0, 1 / tf, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); const q = per4(P, V), y0 = q[13] / q[15], alza = SUOLO - y0; for (let c = 0; c < 4; c++) P[c * 4 + 1] += alza * P[c * 4 + 3]; // il pavimento sta sempre alla stessa altezza dello schermo
    this.VP = per4(P, V); this.occhio = e; this.V3 = new Float32Array([V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]]); this.kpt = H * SS / 2 / tf; const l = this.luceDa = nor([-0.62, 0.82, 0.5]), S = guarda([l[0] * 9, l[1] * 9, l[2] * 9], [0, 0.4, -0.3]), r = 7; this.SVP = per4(new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / 17, 0, 0, 0, -18 / 17, 1]), S);
    for (const e of this.eroi) e.io.x = 0;
  }
  dove(x, y, z) { const m = this.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * this.W, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * this.H, w]; }
  suolo(q, r) { // il punto del pavimento che cade lì sullo schermo: q da sinistra a destra, r dall'alto in basso
    const m = this.VP, a = this.W / this.H, k = a > 1.35 ? 1.2 / a * 1.12 : 1, X = ((q - 0.5) * k + 0.5) * 2 - 1, Y = 1 - 2 * r, A = m[0] - X * m[3], B = m[8] - X * m[11], C = X * m[15] - m[12], D = m[1] - Y * m[3], E = m[9] - Y * m[11], F = Y * m[15] - m[13], d = A * E - B * D; return [(C * E - B * F) / d, (A * F - C * D) / d];
  }
  xDa(q, z) { const m = this.VP, a = this.W / this.H, k = a > 1.35 ? 1.2 / a * 1.12 : 1, n = ((q - 0.5) * k + 0.5) * 2 - 1; return (n * (m[11] * z + m[15]) - (m[8] * z + m[12])) / (m[0] - n * m[3]); } // la x del palco che cade in quel punto dello schermo
  // Dove sta ognuno: [quanto a destra, quanto indietro]. Ritorna i vivi, come la vista di sempre
  disponi(foes) {
    if (this.v.W) this.misura(this.v.W, this.v.H); const v = this.v, viv = e => e.hp > 0 || v.att.get(e.uid)?.morte >= 0 && v.att.get(e.uid).morte < 1, n = foes.length, vivi = foes.filter(viv), gr = foes.map((e, i) => NEMICI[e.id].boss && viv(e) ? i : -1).filter(i => i >= 0), capo = gr[0] ?? foes.findIndex(e => NEMICI[e.id].boss || NEMICI[e.id].centro && n > 1), due = v.coppia = gr.length > 1; let altri = 0;
    foes.forEach((e, i) => {
      const a = v.attore(e); let q, z, wM = 2.5;
      if (due) { const j = gr.indexOf(i); if (j >= 0) [q, z, wM] = (vivi.length > gr.length ? [[0.47, 0.47, 1.9], [0.82, 0.5, 1.9]] : [[0.49, 0.5, 2.2], [0.8, 0.66, 2.2]])[j] || [0.64, 0.45, 1.8]; else [q, z, wM] = [[0.62, 0.74, 1.2], [0.88, 0.78, 1.2]][altri++] || [0.42, 0.7, 1.1]; } // con qualcuno in mezzo i due boss stanno più indietro, e chi arriva dopo resta piccolo e davanti
      else if (capo >= 0) { if (i === capo) [q, z, wM] = [n > 1 ? 0.7 : 0.67, n > 1 ? 0.52 : 0.58, n > 1 ? 2.8 : 3.6]; else { const k = i > capo ? i - 1 : i; [q, z] = k % 2 ? [0.87, 0.77] : [0.46, 0.66]; wM = 1.5; } }
      else [q, z, wM] = n === 1 ? [0.68, 0.58, 2.8] : n === 2 ? [[0.53, 0.5, 2], [0.81, 0.65, 2]][i] : n === 4 ? [[0.42, 0.45, 1.5], [0.6, 0.78, 1.5], [0.74, 0.44, 1.5], [0.875, 0.72, 1.5]][i] : [[0.46, 0.47, 1.7], [0.65, 0.76, 1.7], [0.85, 0.5, 1.7]][i] || [0.64, 0.4, 1.4];
      const g = pronta(figuraDi(e)); [a.px, z] = this.suolo(q, z); a.z = z; let h = 1.4, w = 1; if (g) { h = g.max[1] - Math.min(0, g.min[1]); w = Math.max(g.max[0] - g.min[0], (g.max[2] - g.min[2]) * 0.7); }
      const [, yb, W0] = this.dove(a.px, 0, z), pxu = this.H / 2 * Math.abs(this.VP[5]) / W0; let k = Math.min(1.12, wM / w, (yb - this.H * 0.15) / (h * pxu)); if (NEMICI[e.id].boss) k = Math.min(1.5, wM / w, (yb - this.H * 0.15) / (h * pxu)); if (e.so === 'capo') k = Math.min(1.25, k * 1.14); a.k = k; a.alto = h * k; a.alza = NEMICI[e.id].alta ? Math.max(0, 0.32 - (g ? g.min[1] * k : 0)) : g ? -g.min[1] * k : 0; a.pxu = pxu;
      const [x, y] = this.dove(a.px, 0, z); a.tx = x; a.ty = y; if (a.wx == null) { a.wx = a.px; a.wz = z; } if (!a.x) { a.x = x; a.y = y; }
    });
    return vivi;
  }
  altezza(e) { const a = this.v.attore(e); return (a.alto + (NEMICI[e.id].alta ? a.alza : 0)) * a.pxu; } // in pixel, per le barre
  quantoGrande(E) { return (E.grande || 1) * (E.salti && this.eroi.length > 1 ? 0.74 : 1); } // una mitica è grande: in due si stringe, se no copre il compagno e i nemici
  posto(i) { const n = this.eroi.length, su = i === (this.ora || 0); return this.suolo(...(n < 2 ? [this.eroi[i]?.salti ? 0.22 : 0.19, 0.79] : su ? [0.3, 0.84] : [0.17, 0.63])); }
  mio(i = this.ora || 0) { const q = this.eroi[i]?.io; return q ? this.dove(q.wx ?? 0, 0.95, q.wz ?? 1) : [this.W / 2, this.H * 0.8]; }
  testa(i = this.ora || 0) { const q = this.eroi[i]?.io; return this.dove(q?.wx ?? 0, 1.85, q?.wz ?? 1).slice(0, 2); } // solo x e y: «dove» dà anche la distanza, e finiva scritta al posto del numero
  cima(i = this.ora || 0) { const E = this.eroi[i], q = E?.io; return this.dove(q?.wx ?? 0, 2.12 * (E ? this.quantoGrande(E) : 1), q?.wz ?? 1)[1]; } // sopra la testa, cappello compreso
  amicaXY() { const [q, z] = [0.355, 1.35]; return this.dove(this.xDa(q, z), 0.45, z); }

  // ---------- la regia ----------
  agisci(a, id, bers, colpi) { // tu fai una mossa: a chi, quante volte. Dice quanto aspettare prima del primo colpo
    const E = this.eroi[this.ora || 0]; if (!E?.H) return 60; const io = E.io, F = this.foes, chi = [...new Set(bers)].filter(i => F[i]).map(i => this.v.attore(F[i])); io.colpi = 0;
    if (!chi.length || E.salti && a === 'tecnica') { io.su = 1; io.gesto = a; return chi.length ? 260 : 70; } const tutti = chi.length > 1, x = chi.reduce((s, q) => s + q.px, 0) / chi.length, z = Math.max(...chi.map(q => q.z));
    if (a === 'mano' || a === 'incanto' || TIRA.has(id) || RAGGIO[id]) { E.colpo = 0; const n = Math.min(8, Math.max(chi.length, colpi)); for (let j = 0; j < n; j++) this.tira(E, a, id, bers[j] ?? bers[0], j * 0.13); return 215; }
    const r = (chi[0].larga || 0.55) * 0.8 + 0.55; Object.assign(io, { va: Math.max(io.va, 0.001), verso: 1, tieni: 0.3, mx: x - (tutti ? 0.75 : r) - 0.15, mz: z + (tutti ? 1.5 : 0.6), salto: a === 'tecnica' ? 1.05 : 0.35, gira: a === 'tecnica' && tutti ? 1 : 0, t0: 0 }); return a === 'tecnica' ? 235 : 185;
  }
  tira(E, a, id, i, dopo) { // qualcosa parte dalla mano
    const f = this.foes[i], e = f && this.v.attore(f); if (!e) return; const parte = a !== 'incanto' && E.parti.find(q => q.info?.k === (a === 'mano' ? 'mano' : 'arma') && !q.spettro), H = E.H[a === 'mano' ? 1 : 0], io = E.io; const da = this.punto(io, H.map(q => q * this.quantoGrande(E))), al = [e.px, (e.alza || 0) + e.alto * 0.5, e.z + 0.35];
    this.tiri.push({ t: -dopo, d: 0.2, da, al, parte: (a === 'mano' || TIRA.has(id)) && parte?.m.N < 26000 ? parte : null, col: a === 'incanto' ? [91, 90, 41] : RAGGIO[id] || [90, 92, 85], arco: a === 'incanto' || RAGGIO[id] ? 0.12 : 0.55, gross: a === 'incanto' ? 5 : 4 });
  }
  punto(io, p) { const c = Math.cos(io.ry || 0), s = Math.sin(io.ry || 0); return [io.wx + c * p[0] + s * p[2], p[1] + (io.wy || 0), io.wz - s * p[0] + c * p[2]]; }
  scarica() { // la mitica apre il cuore: da ogni polo una saetta su ogni nemico. Ritorna i punti da cui parte, sullo schermo
    const E = this.eroi[this.ora || 0]; if (!E?.salti) return null; E.lampo = 0.3; if (E.salti.verso) for (let k = 0; k < 7; k++) E.arco(E.salti.poli[k % 2], E.salti.verso[k % 4], 0.22, 6, 2); this.scudo(this.ora || 0, 1); return { da: E.salti.poli.map(p => this.dove(...this.punto(E.io, p.map(q => q * this.quantoGrande(E))))), cols: E.correnti };
  }
  segue(i, diretto) { const io = this.eroi[this.ora || 0]?.io, E = this.eroi[this.ora || 0]; this.pugno = 1; if (!io || !diretto) return; if (io.va > 0) { io.tieni = 0.2; io.scatto = 1; if (io.colpi++ >= 0) E.colpo = Math.max(E.colpo, 0) > 0.12 || E.colpo < 0 ? 0 : E.colpo; } } // un colpo è arrivato: resta addosso ancora un attimo
  attacca(i, tipo) { // tocca a lui: ti viene addosso, o ti manda qualcosa
    const f = this.foes[i]; if (!f) return; const a = this.v.attore(f); if (['att', 'buca', 'forte'].includes(tipo)) { a.va = Math.max(a.va || 0, 0.001); a.tieni = 0.24; a.posa = 520; this.chi = i; a.su = ((this.v.t / 40 | 0) % 2 ? 1 : -1); } else if (tipo === 'mal') { a.posa = 420; const m = this.eroi[this.ora || 0]?.io; if (m) this.tiri.push({ t: -0.06, d: 0.24, da: [a.wx, (a.alza || 0) + a.alto * 0.6, a.wz + 0.3], al: [m.wx, 1.0, m.wz], col: [91, 41, 89], arco: 0.5, gross: 5 }); } else { a.posa = 300; a.gonfia = 0.35; }
  }
  preso(k, n) { // hai preso un colpo (n = 0: parato)
    const io = this.eroi[k]?.io; const f = this.chi != null && this.foes[this.chi], a = f && this.v.attore(f); if (a?.va > 0) { a.tieni = 0.2; a.scatto = 1; } if (!io) return; if (n > 0) { io.lampo = 0.11; io.scossa = 0.26; io.va = 0; this.pugno = Math.min(2.2, 0.6 + n * 0.07); } else this.scudo(k, 1);
  }
  scudo(k, forte) { this.scudi = this.scudi.filter(s => s.k !== k); this.scudi.push({ k, t: 0, d: forte ? 0.34 : 0.5, forte }); }
  schiva(k) { const io = this.eroi[k]?.io; if (io) io.scarto = 0.3; }
  cura(k, cols = [89, 23, 90]) { const io = this.eroi[k]?.io; if (io) for (let j = 0; j < 22; j++) this.granello(io.wx + (Math.random() - 0.5) * 0.9, Math.random() * 1.3, io.wz + (Math.random() - 0.5) * 0.7, 0, 0.9 + Math.random() * 0.8, 0, cols[j % cols.length], 0.5 + Math.random() * 0.4, 3, 0); }
  balza(chi, i, d) { const f = this.foes[i]; if (!f) return; const a = this.v.attore(f), s = { t: 0, d: d / 1000, al: [a.px - 0.1, (a.alza || 0) + a.alto * 0.45, a.z + 0.4] }; if (chi === 'nana') this.nana = s; else this.balzo = s; } // Nana, o la creatura di Tempera, saltano addosso
  vicino(x) { let m = 1e9, k = 0; this.foes.forEach((e, i) => { const d = Math.abs(this.v.attore(e).tx - x); if (e.hp > 0 && d < m) { m = d; k = i; } }); return k; }
  granello(x, y, z, vx, vy, vz, c, d, r = 2, g = 3) { if (this.gr.length < (this.leggero ? 90 : 260)) this.gr.push({ x, y, z, vx, vy, vz, c, d, r, g, t: 0 }); }
  schegge(i, n, cols) { const f = this.foes[i]; if (!f) return; const a = this.v.attore(f); for (let j = 0; j < n; j++) { const w = Math.random() * 6.28, q = 0.8 + Math.random() * 1.9; this.granello(a.wx, (a.alza || 0) + a.alto * (0.3 + 0.4 * Math.random()), a.wz + 0.3, Math.cos(w) * q, 0.6 + Math.random() * 2.4, Math.sin(w) * q * 0.6, cols[j % cols.length], 0.45 + Math.random() * 0.4, 2 + Math.random() * 2, 6.5); } }

  vaoFacce(m, mat, fa) { // un pezzo di chi scende, a facce, coi colori che ha adesso
    this.fbo ||= new WeakMap(); let a = this.fbo.get(mat); if (a) return a; const g = this.g, buf = fa.pose[0].buf.slice(0), B = new Uint8Array(buf); if (mat !== m.m) { const q = vicini(m, fa.pose[0]); for (let t = 0; t < q.length; t++) for (let j = 0; j < 3; j++) B[(t * 3 + j) * PAS + 14] = mat[q[t]]; } a = g.createVertexArray(); g.bindVertexArray(a); a.b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, a.b); g.bufferData(g.ARRAY_BUFFER, buf, g.STATIC_DRAW); this.attr(); this.fbo.set(mat, a); return a;
  }
  teleF(w, h, liscio) { // la tela della grafica a facce: bordi morbidi e una copia rimpicciolita per gli aloni
    if (this.fw === w && this.fh === h && this.fl === liscio) return; const g = this.g; this.fw = w; this.fh = h; this.fl = liscio; this.cv.width = w; this.cv.height = h; this.tw = 0; for (const t of [this.rC, this.rD]) if (t) g.deleteRenderbuffer(t); if (this.tR) g.deleteTexture(this.tR); const n = Math.min(liscio ? 4 : 1, g.getParameter(g.MAX_SAMPLES)), rb = f => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); if (n > 1) g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, w, h); else g.renderbufferStorage(g.RENDERBUFFER, f, w, h); return r; };
    this.rC = rb(g.RGBA8); this.rD = rb(g.DEPTH_COMPONENT24); this.fM ||= g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fM); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, this.rC); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.rD);
    this.tR = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tR); g.texStorage2D(g.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, h))), g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); this.fR ||= g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fR); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.tR, 0);
  }
  costruisci() { // il palco di questo posto: pavimento, muro, torce e cianfrusaglie, sempre uguali per la stessa stanza
    if (this.stile > 1) { const X = this.W / this.H > 1.35 ? 7 : 5; this.sc = (this.stile < 3 ? locale2010 : locale)(this.seme, X, CELLA); this.sc.vao = this.vaoMaglia(this.sc.g); this.torce = []; this.cose = []; this.set = this.W + ',' + this.H; return; }
    const g = this.g, z = AMB[this.zona], nm = [z.pav, ...[0, 3, 4, 5].map(k => { const q = z.muri[k]; return Array.isArray(q) ? q[Math.floor(caso(this.seme, k) * q.length)] : q; }), z.crepa], N = 64, d = new Uint8Array(N * N * nm.length); nm.forEach((k, i) => { const t = muro(k); if (t) d.set(t, i * N * N); });
    if (this.tTex) g.deleteTexture(this.tTex); this.tTex = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, this.tTex); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage3D(g.TEXTURE_2D_ARRAY, 0, g.R8UI, N, N, nm.length, 0, g.RED_INTEGER, g.UNSIGNED_BYTE, d); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.NEAREST);
    const v = [], C = CELLA, faccia = (a, b, c, e, L, k0, k1 = k0, un = 1, vn = 1) => { const q = [[a, 0, vn, k0], [b, un, vn, k0], [c, un, 0, k1], [e, 0, 0, k1]]; for (const i of [0, 1, 2, 0, 2, 3]) v.push(...q[i][0], q[i][1], q[i][2], L, q[i][3]); };
    const X = this.W / this.H > 1.35 ? 7 : 5, dietro = DIETRO * C, avanti = AVANTI * C; for (let i = -X; i < X; i++) { for (let j = 0; j < AVANTI - DIETRO; j++) { const z0 = dietro + j * C, z1 = Math.min(avanti, z0 + C), f = (z1 - z0) / C; faccia([i * C, 0, z1], [(i + 1) * C, 0, z1], [(i + 1) * C, 0, z0], [i * C, 0, z0], 0, 1, 1, 1, f); } }
    for (let i = -X; i < X; i++) { const h = caso(this.seme + i, 3), L = h < 0.58 ? 1 : h < 0.75 ? 2 : h < 0.89 ? 3 : 4; faccia([i * C, 0, dietro], [(i + 1) * C, 0, dietro], [(i + 1) * C, C, dietro], [i * C, C, dietro], L, 0.96, 0.78); faccia([i * C, C, dietro], [(i + 1) * C, C, dietro], [(i + 1) * C, 2 * C, dietro], [i * C, 2 * C, dietro], 1, 0.78, 0.42); faccia([i * C, 2 * C, dietro], [(i + 1) * C, 2 * C, dietro], [(i + 1) * C, 3.4 * C, dietro], [i * C, 3.4 * C, dietro], 1, 0.42, 0.05, 1, 1.4); }
    for (let i = -X; i < X; i++) faccia([i * C, -0.55, avanti], [(i + 1) * C, -0.55, avanti], [(i + 1) * C, 0, avanti], [i * C, 0, avanti], 1, 0.12, 0.42, 1, 0.3); // il bordo del palco
    this.nPalco = v.length / 7; this.aPalco ||= g.createVertexArray(); this.bPalco ||= g.createBuffer(); g.bindVertexArray(this.aPalco); g.bindBuffer(g.ARRAY_BUFFER, this.bPalco); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 28, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 28, 12);
    const T = this.torce = [this.xDa(0.3, dietro) + (caso(this.seme, 9) - 0.5) * 0.5, this.xDa(0.86, dietro) + (caso(this.seme, 8) - 0.5) * 0.4].map(x => [x, 1.75, dietro + 0.3]); this.cose = T.map(t => ({ id: 'torcia', x: t[0], y: t[1] - 0.72, z: dietro + 0.14, k: 0.8, ry: 0, torcia: 1 }));
    const metti = (t, q, z1, k) => { const c = z.cose?.[t], id = c?.[0] || t, alt = (c?.[1] ?? { barile0: 0.5, barile1: 0.5, decoro0: 0.24, decoro1: 0.34, decoro2: 0.34 }[t]) * C; this.cose.push({ id, x: this.xDa(q, z1), y: 0, z: z1, alt: alt * 1.05, ry: (k - 0.5) * 1.6 }); }; // cianfrusaglie contro il muro
    const r = k => caso(this.seme, 20 + k); metti('barile' + (r(0) < 0.5 ? 0 : 1), 0.02 + r(1) * 0.05, dietro + 0.6, r(2)); if (r(3) < 0.75) metti('barile' + (r(4) < 0.5 ? 0 : 1), 0.17 + r(5) * 0.05, dietro + 0.5, r(6)); metti('barile' + (r(7) < 0.5 ? 1 : 0), 0.96 + r(8) * 0.03, dietro + 0.62, r(9)); if (r(10) < 0.7) metti('decoro' + (r(11) * 3 | 0), 0.52 + r(12) * 0.1, dietro + 0.42, r(13)); if (r(14) < 0.8 && this.eroi.length < 2) metti('decoro' + (r(15) * 3 | 0), -0.01, 2.05, r(16)); this.set = this.W + ',' + this.H;
  }

  // ---------- un fotogramma ----------
  disegna(S, tg, dt, o = {}) {
    if (!this.accendi()) return false; const g = this.g, v = this.v, W = v.W, H = v.H, foes = this.foes = S.foes, s = Math.min(0.06, dt / 1000), calma = v.quieto; this.misura(W, H); if (this.set !== W + ',' + H) this.costruisci(); this.t += s; const st = this.stile, K = this.K = st > 2 ? Math.min(v.px * (window.devicePixelRatio || 1), 1000 / W) * (this.taglia || 1) * (this.leggero > 1 ? 0.75 : 1) : st ? 2 : 1; if (st > 1) this.teleF(Math.round(W * K), Math.round(H * K), st > 2); else this.tele(W * K, H * K); this.disponi(foes); const t = this.t, lista = this.lista = [], zona = AMB[this.zona], PI = Math.PI;
    this.entra = Math.min(1, this.entra + s / 0.55); this.pugno *= Math.pow(0.002, s);
    // --- i mostri
    foes.forEach((e, i) => {
      const a = v.attore(e), D = NEMICI[e.id]; if (a.fuga > 0 && (a.fuga += s / 0.6) >= 1) { a.fuga = 0; a.morte = 1; } if (a.morte >= 1) return; for (const k of ['lampo', 'scossa', 'affondo', 'posa']) if (a[k] > 0) a[k] = Math.max(0, a[k] - dt); if (a.morte >= 0) a.morte = Math.min(1, a.morte + dt / 560); if (a.nasce < 1) a.nasce = Math.min(1, a.nasce + dt / 280);
      const g3 = pronta(figuraDi(e)); if (!g3) return; a.larga = (g3.max[0] - g3.min[0]) * a.k * 0.5; const io = this.eroi[this.ora || 0]?.io, l = Math.min(1, s * 9); if (!(a.va > 0)) { a.wx += (a.px - a.wx) * l; a.wz += (a.z - a.wz) * l; }
      let x = a.wx, z = a.wz, y = 0, piega = 0; if (a.va > 0) { if (a.va < 1 && !a.torna) a.va = Math.min(1, a.va + s / 0.2); else if (a.tieni > 0) a.tieni -= s; else { a.torna = 1; a.va -= s / 0.24; if (a.va <= 0) { a.va = 0; a.torna = 0; } } const q = dolce(Math.max(0, a.va)), bx = (io?.wx ?? -1.5) + 0.6 + a.larga * 0.8, bz = (io?.wz ?? 1) - 0.45; x = lerp(a.px, bx, q); z = lerp(a.z, bz, q); y = Math.sin(q * PI) * (D.alta ? -0.05 : 0.42); a.scatto = Math.max(0, (a.scatto || 0) - s / 0.13); x -= 0.28 * Math.sin((a.scatto || 0) * PI); piega = 0.22 * q; }
      if (a.gonfia > 0) a.gonfia -= s; const f = a.fase || 0, gelato = e.st?.congelato, fermo = calma || gelato || a.morte >= 0, resp = fermo ? 0 : 0.022 * Math.sin(t * 3.1 + f), sx = a.scossa > 0 ? Math.sin(a.scossa * 0.075) * 0.1 * a.scossa / 220 + 0.16 * Math.min(1, a.scossa / 220) : 0; if (D.alta && !fermo) y += 0.09 * Math.sin(t * 2.3 + f); if (a.nasce < 1) y += (1 - fuori(a.nasce)) * 1.1; if (this.entra < 1) x += (1 - fuori(this.entra)) * (1.2 + i * 0.5);
      if (a.fuga > 0) { x += a.fuga * a.fuga * 3.6; y += Math.abs(Math.sin(a.fuga * PI * 4)) * 0.2; }
      const verso = Math.atan2((io?.wx ?? -1.5) - x, (io?.wz ?? 1) - z), ry = a.fuga > 0 ? 1.45 : lerp(g3.profilo ??= profilo(g3), verso, dolce(Math.max(0, a.va || 0)) * 0.5) + (fermo ? 0 : 0.05 * Math.sin(t * 1.3 + f)), k = a.k * (a.nasce < 1 ? 0.35 + 0.65 * a.nasce : 1) * (a.gonfia > 0 ? 1 + 0.1 * Math.sin(a.gonfia / 0.35 * PI) : 1), giu = a.morte >= 0 ? dolce(a.morte) : 0;
      const A = M.per(M.posa(x + sx, a.alza * (1 - giu) + y, z, { gy: ry + (D.gemella && a.tx < W / 2 ? 0 : 0), gx: -1.05 * giu, gz: 0 }), M.posa(0, 0, 0, { gx: piega, k })), p = g3.pose[a.posa > 0 && g3.pose[1] ? 1 : 0]; const c = this.dove(x + sx, 0, z); a.x = c[0]; a.y = c[1] - y * a.pxu;
      const luce = (e.st?.ombra > 0 ? -1.5 : 0) + (e.st?.acceso > 0 ? 0.9 : 0) - (tg >= 0 && i !== tg ? 0.55 : 0) - (e.tec?.furtivo ? 1.5 : 0); if (e.tec && a.morte < 0) this.tecnica(e.tec, x, (a.alza || 0) + y, z, a, calma ? 0 : t, s); if (e.so && a.morte < 0) this.ruolo(e.so, x, (a.alza || 0) + y, z, a, calma ? 0 : t, s); lista.push({ vao: this.vaoMaglia(p), n: p.n, m: da34(A), id: 2 + i, resp, luce, sc: giu, fl: a.lampo > 0 ? [1, 1, 1, 1] : [1, 0.98, 0.9, 0], riga: this.riga(tintaDi(e)), brina: gelato ? 0.62 : e.st?.gelo > 0 ? Math.min(0.3, 0.05 * e.st.gelo) : 0 });
      if (!calma && a.morte < 0) { const st = e.st || {}, q = (n, c) => { if (Math.random() < n * s) this.granello(x + (Math.random() - 0.5) * a.larga * 1.7, (a.alza || 0) + Math.random() * a.alto, z + (Math.random() - 0.2) * a.larga, 0, 0.5 + Math.random() * 0.5, 0, c[Math.random() * c.length | 0], 0.5 + Math.random() * 0.4, 2 + Math.random() * 1.5, -0.3); }; if (st.brucia > 0) q(8 + Math.min(20, st.brucia * 1.6), [86, 85, 48]); if (st.muffa > 0) q(5 + Math.min(12, st.muffa), [23, 89, 22]); if (st.gelo > 0) q(4, [88, 90]); if (e.st?.acceso > 0) q(5, [85, 92]); }
    });
    // --- chi scende
    this.eroi.forEach((E, i) => {
      if (!E.corpo) return; const io = E.io, su = i === (this.ora || 0), [x0, z0] = this.posto(i), l = Math.min(1, s * 8), k0 = (this.eroi.length > 1 && !su ? 0.94 : 1) * this.quantoGrande(E); if (io.hx == null || !io.x) { io.hx = x0; io.hz = z0; io.x = 1; } io.hx += (x0 - io.hx) * l; io.hz += (z0 - io.hz) * l; for (const k of ['lampo', 'scossa', 'scarto']) if (io[k] > 0) io[k] = Math.max(0, io[k] - s); if (io.su > 0) io.su = Math.max(0, io.su - s / 0.38);
      let x = io.hx, z = io.hz, y = 0, gy = 0, piega = 0; if (io.va > 0) { if (io.verso > 0) { io.va = Math.min(1, io.va + s / (io.salto > 0.6 ? 0.22 : 0.17)); if (io.va >= 1) io.verso = 0; } else if (io.tieni > 0) io.tieni -= s; else { io.verso = -1; io.va -= s / 0.24; if (io.va <= 0) io.va = 0; } const w = dolce(io.va); x = lerp(io.hx, io.mx, w); z = lerp(io.hz, io.mz, w); y = Math.sin(w * PI) * io.salto * (io.verso < 0 ? 0.4 : 1); piega = 0.24 * w; if (io.gira) gy = io.verso > 0 ? 0 : io.tieni > 0 ? (0.3 - io.tieni) / 0.3 * PI * 2 : 0; io.scatto = Math.max(0, (io.scatto || 0) - s / 0.12); x += 0.2 * Math.sin((io.scatto || 0) * PI); }
      if (io.scossa > 0) { const w = io.scossa / 0.26; x -= 0.2 * Math.sin(w * PI); piega -= 0.3 * Math.sin(w * PI); } if (io.scarto > 0) { const w = Math.sin(io.scarto / 0.3 * PI); z += 0.6 * w; x -= 0.35 * w; } if (this.entra < 1) x -= (1 - fuori(this.entra)) * 1.6; const caduto = E.giu ? (io.giu = Math.min(1, (io.giu || 0) + s / 0.5)) : (io.giu = 0); if (io.su > 0) y += 0.16 * Math.sin(io.su * PI);
      const f = foes[tg >= 0 ? tg : foes.findIndex(e => e.hp > 0)], a = f && v.attore(f), mira = a ? Math.atan2(a.px - x, a.z - z) : 1.7, ry = io.ry = lerp(io.ry ?? 1.2, Math.min(1.75, mira) * (E.salti ? 0.44 : 0.74), Math.min(1, s * 10)); io.wx = x; io.wz = z; io.wy = y; const resp = calma ? 0 : 0.012 * Math.sin(t * 2.1 + i), R = M.per(M.posa(x, y + (caduto ? 0.16 * caduto : 0), z, { gy: ry + gy, k: k0 }), M.posa(0, 0, 0, { gx: piega, gz: 1.45 * dolce(caduto) })), luce = (su ? 0 : -0.5) + (io.su > 0 ? 1.3 * Math.sin(io.su * PI) : 0) + (caduto ? -1.2 : 0);
      const volo = this.tiri.filter(q => q.parte && q.t > 0).map(q => q.parte); for (const [m, A, p] of E.pezzi(s)) {
        if (volo.includes(p)) continue; let B = M.per(R, A); if (m.nome === 'nana' && this.nana) { const n = this.nana, h = Math.min(1, n.t / n.d), w = h < 0.42 ? h / 0.42 : h < 0.6 ? 1 : 1 - (h - 0.6) / 0.4, e = dolce(w); B = M.posa(lerp(B[3], n.al[0], e), lerp(B[7], n.al[1], e) + Math.sin(w * PI) * 0.7, lerp(B[11], n.al[2], e), { gy: h < 0.6 ? 1.6 : -1.4, k: k0 * 1.05, gx: h < 0.42 ? -0.4 : 0 }); }
        const fa = this.stile > 1 && pieni[m.nome]; lista.push({ ...(fa ? { vao: this.vaoFacce(m, p.mat || m.m, fa), n: fa.pose[0].n } : { vao: this.vaoPunti(m, p.mat || m.m), n: this.rado(m).n, punti: m.fitto * this.rado(m).q }), m: da34(B), id: 20 + i, resp, luce, sp: p.spettro || 0, ti: p.tinta ?? -1, fl: io.lampo > 0 ? [1, 0.45, 0.38, 0.85] : [0, 0, 0, 0], riga: 0 });
      }
      if (!calma) { E.nasce(s); const c = Math.cos(ry), n = Math.sin(ry); E.gr = E.gr.filter(q => { q.t += s; if (q.t > q.d || q.y < -0.05) return false; if (q.g) q.vy -= q.g * s; q.x += q.vx * s; q.y += q.vy * s; q.z += q.vz * s; return true; }); for (const q of E.gr) this.extra.push(x + (c * q.x + n * q.z) * k0, y + q.y * k0, z + (-n * q.x + c * q.z) * k0, E.colore(q), Math.min(3, q.r)); E.archi = E.archi.filter(q => (q.t += s) < q.d); for (const q of E.archi) for (let j = 1; j < q.p.length; j++) for (let h = 0; h < 1; h += 0.16) { const p = [0, 1, 2].map(b => lerp(q.p[j - 1][b], q.p[j][b], h)); this.extra.push(x + (c * p[0] + n * p[2]) * k0, y + p[1] * k0, z + (-n * p[0] + c * p[2]) * k0, h > 0.7 || E.salti && h > 0.3 ? E.correnti[1] : E.correnti[0], q.r + 1); } }
    });
    if (this.nana && (this.nana.t += s) > this.nana.d) this.nana = null; if (this.balzo && (this.balzo.t += s) > this.balzo.d) this.balzo = null;
    this.amica(s, lista); this.sassi(S, s, lista); for (const c of this.cose) { const m = pronta(c.id); if (!m) continue; const k = c.torcia ? c.k : Math.min(1.5, c.alt / (m.max[1] - m.min[1])), p = m.pose[0]; lista.push({ vao: this.vaoMaglia(p), n: p.n, m: da34(M.posa(c.x, c.y - (c.torcia ? 0 : m.min[1] * k), c.z, { gy: c.ry, k })), id: 200, resp: 0, luce: c.torcia ? 0.4 : -1.1, sc: 0, fl: [0, 0, 0, 0], riga: 0, fondo: 1 }); }
    this.volano(s, lista, foes); this.dipingi(zona, tg, o); if (this.entra >= 1 && !o.buio && this.nera()) { this.neri = (this.neri || 0) + 1; this.nuovaTela(); if (this.neri > 2) this.rotto = true; else setTimeout(() => this.tornato?.(), 0); return false; } return true;
  }
  extra = [];
  amica(s, lista) { // la creatura di Tempera
    const q = this.v.amica, m = q && pronta(q.id); if (!q) return; for (const k of ['lampo', 'scossa']) if (q[k] > 0) q[k] = Math.max(0, q[k] - s * 1000); if (q.morte >= 0) { q.morte += s / 0.46; if (q.morte >= 1) { this.v.amica = null; return; } } q.nasce = Math.min(1, (q.nasce ?? 0) + s / 0.32); if (!m) return;
    const z = 1.35, x = this.xDa(0.355, z), h = m.max[1] - m.min[1], k = Math.min(1, 1.05 / Math.max(h, (m.max[0] - m.min[0]) * 0.9)) * (0.62 + 0.06 * Math.min(9, q.n || 1)) * (0.25 + 0.75 * q.nasce), b = this.balzo; let X = x, Y = 0, Z = z; if (b) { const f = Math.min(1, b.t / b.d), w = f < 0.45 ? f / 0.45 : f < 0.62 ? 1 : 1 - (f - 0.62) / 0.38, e = dolce(w); X = lerp(x, b.al[0], e); Z = lerp(z, b.al[2], e); Y = b.al[1] * 0.4 * e + Math.sin(w * Math.PI) * 0.6; }
    const p = m.pose[b && m.pose[1] ? 1 : 0]; lista.push({ vao: this.vaoMaglia(p), n: p.n, m: da34(M.posa(X + (q.scossa > 0 ? Math.sin(q.scossa * 0.09) * 0.07 : 0), Y - m.min[1] * k, Z, { gy: 1.15, k })), id: 30, resp: 0.02 * Math.sin(this.t * 3), luce: 0.4, sc: q.morte >= 0 ? q.morte : 0, fl: q.lampo > 0 ? [1, 1, 1, 1] : [1, 1, 1, 0], riga: this.riga(gamma(q.g)) });
  }
  sassi(S, s, lista) { // la stalattite delle Grotte, appesa sopra chi la prenderà
    const q = S.stal, c = this.cade; if (!c && (!q || q.i == null)) return; const m = pronta('stalt'); if (!m) return; const i = c ? c.i : q.i, f = this.foes[i], a = f && this.v.attore(f), io = this.eroi[this.ora || 0]?.io, x = a ? a.wx : io?.wx ?? 0, z = a ? a.wz : io?.wz ?? 1, alto = (a ? (a.alza || 0) + a.alto : 1.85) + 0.5, k = 0.72; const p = this.sasso ||= { x, y: 4, z }; if (c) { c.t += s; p.y = lerp(c.da, 0.3, Math.min(1, (c.t / 0.21) ** 2)); if (c.t > 0.21) { this.cade = null; this.sasso = null; return; } } else { const l = Math.min(1, s * 9); p.x += (x - p.x) * l; p.z += (z - p.z) * l; p.y += (alto - p.y) * l; }
    const b = m.pose[0]; lista.push({ vao: this.vaoMaglia(b), n: b.n, m: da34(M.posa(p.x + (this.v.quieto ? 0 : 0.03 * Math.sin(this.t * 11)), p.y - m.min[1] * k, p.z, { k })), id: 40, resp: 0, luce: 0, sc: 0, fl: [0, 0, 0, 0], riga: 0 });
  }
  crolla(i) { this.cade = { i, t: 0, da: this.sasso?.y ?? 3 }; const f = this.foes[i]; if (!f) return this.mio(); const a = this.v.attore(f); return this.dove(a.wx, (a.alza || 0) + a.alto * 0.6, a.wz); }
  tecnica(T, x, y, z, a, t, s) { // la Tecnica di un nemico si vede addosso a lui: una bolla se para, un giro di veli, scintille se riflette
    const E = this.extra, R = Math.max(0.45, a.larga * 1.05), h = a.alto * 0.56, w0 = this.eroi[this.ora || 0]?.io, dir = Math.atan2((w0?.wx ?? -1.5) - x, (w0?.wz ?? 1) - z), n = this.leggero ? 0.6 : 1; let q = 0;
    if (T.barriera) for (let k = 0, m = 54 * n; k < m; k++) { const v = 1 - 2 * (k + 0.5) / m, r = Math.sqrt(1 - v * v), w = k * 2.39996 + t * 0.35; E.push(x + Math.cos(w) * r * (R + 0.16), y + h + v * (h + 0.14), z + Math.sin(w) * r * (R + 0.16), (k + (t * 5 | 0)) % 9 ? 88 : 90, 2.6); }
    if (T.velo) for (let k = 0, m = 26 * n; k < m; k++) { const f = k / m, w = f * 12.6 - t * 1.6; E.push(x + Math.cos(w) * (R + 0.1), y + f * h * 2, z + Math.sin(w) * (R + 0.1), k % 3 ? 91 : 90, 2.8); }
    if (T.scorza) for (let k = 0, m = 24 * n; k < m; k++) { const w = dir - 1.1 + 2.2 * (k % 8) / 7, l = (k / 8 | 0); E.push(x + Math.sin(w) * (R + 0.12), y + h * (0.5 + l * 0.5), z + Math.cos(w) * (R + 0.12), l === 1 ? 5 : 4, 4); }
    if (T.provoca) for (let k = 0; k < 14; k++) { const w = k / 14 * 6.283 + t * 0.9; E.push(x + Math.cos(w) * (R + 0.22), 0.05, z + Math.sin(w) * (R + 0.22), k % 2 ? 87 : 86, 4); }
    if (t && s) { const una = (p, c, vy, r) => { if (Math.random() < p * s) this.granello(x + (Math.random() - 0.5) * R * 2, y + Math.random() * h * 2, z + R * 0.6, 0, vy, 0, c[Math.random() * c.length | 0], 0.5, r, 0); }; if (T.specchio) una(26, [90, 88, 92], 0.05, 3); if (T.rigenera) una(14, [89, 23], 0.9, 3.4); if (T.carica) una(34, [86, 85, 87], 1.3, 3.8); if (T.corsa) for (q = 0; q < 2; q++) if (Math.random() < 14 * s) this.granello(x + R, y + Math.random() * h * 2, z, 1.6, 0, 0, [90, 85][q], 0.28, 3, 0); }
  }
  ruolo(k, x, y, z, a, t, s) { // gli scontri con uno scopo si vedono addosso a chi conta: la corona del capo, il cerchio di chi fa il rito, il sacco del ladro
    const E = this.extra; if (k === 'capo') { const Y = y + a.alto + 0.1 + 0.03 * Math.sin(t * 2.2), R = Math.min(0.34, Math.max(0.2, a.larga * 0.42)); for (let i = 0; i < 30; i++) { const w = i / 30 * 6.283 + t * 0.5; E.push(x + Math.cos(w) * R, Y, z + Math.sin(w) * R, i % 6 ? 85 : 90, 4.4); if (i % 5 === 0) for (let h = 1; h < 4; h++) E.push(x + Math.cos(w) * R * (1 + h * 0.05), Y + h * 0.06, z + Math.sin(w) * R * (1 + h * 0.05), h > 2 ? 90 : 85, 4.8 - h * 0.7); } return; }
    if (k === 'rito') { const R = Math.max(0.72, a.larga + 0.3); for (let i = 0; i < 44; i++) { const w = i / 44 * 6.283 - t * 0.7; E.push(x + Math.cos(w) * R, 0.04, z + Math.sin(w) * R, i % 4 ? 91 : 90, 3.6); if (i % 2) E.push(x + Math.cos(-w) * R * 0.78, 0.04, z + Math.sin(-w) * R * 0.78, 41, 3); } for (let i = 0; i < 5; i++) { const w = i / 5 * 6.283 + 0.4, X = x + Math.cos(w) * R, Z = z + Math.sin(w) * R; for (let h = 0; h < 4; h++) E.push(X, 0.05 + h * 0.05, Z, 90, 4); E.push(X, 0.3 + 0.02 * Math.sin(t * 11 + i * 2), Z, 85, 5); E.push(X, 0.35 + 0.03 * Math.sin(t * 9 + i), Z, 86, 3); } if (t && Math.random() < 16 * s) this.granello(x + (Math.random() - 0.5) * R * 1.8, 0.1, z + (Math.random() - 0.5) * R * 1.8, 0, 0.9 + Math.random() * 0.7, 0, Math.random() < 0.5 ? 91 : 90, 0.8, 3, 0); return; }
    const X = x + a.larga * 0.55 + 0.12, Y = y + a.alto * 0.62, Z = z + 0.28, c = { oro: 85, sorso: 23, roba: 88 }[k]; for (let i = 0; i < 60; i++) { const v = 1 - 2 * (i + 0.5) / 60, r = Math.sqrt(1 - v * v), w = i * 2.39996; E.push(X + Math.cos(w) * r * 0.18, Y + v * 0.19 - (v < 0 ? 0.03 : 0), Z + Math.sin(w) * r * 0.2, i % 9 === 0 ? c : [10, 11, 10, 11][i % 4], 5.2); } for (let i = 0; i < 6; i++) E.push(X + Math.cos(i) * 0.05, Y + 0.24, Z + Math.sin(i) * 0.05, c, 4.6); if (t && Math.random() < 5 * s) this.granello(X + (Math.random() - 0.5) * 0.3, Y + 0.2, Z, 0, 0.5, 0, c, 0.5, 3, 0);
  }
  volano(s, lista, foes) { // quello che vola, le schegge, gli scudi
    const E = this.extra; this.tiri = this.tiri.filter(q => { q.t += s; if (q.t < 0) return true; const f = q.t / q.d; if (f >= 1) return false; const p = [0, 1, 2].map(k => lerp(q.da[k], q.al[k], f)); p[1] += Math.sin(f * Math.PI) * q.arco; if (q.parte) { const m = q.parte.m; lista.push({ vao: this.vaoPunti(m, q.parte.mat || m.m), n: this.rado(m).n, punti: m.fitto * this.rado(m).q, m: da34(M.posa(p[0], p[1], p[2], { gz: -f * 11, gy: 0.4, k: 0.95 })), id: 50, resp: 0, luce: 0.5, sp: 0, ti: -1, fl: [0, 0, 0, 0], riga: 0 }); } else for (let j = 0; j < 3; j++) E.push(p[0] + (Math.random() - 0.5) * 0.06, p[1] + (Math.random() - 0.5) * 0.06, p[2], q.col[j % 3], q.gross - j); if (Math.random() < s * 90) this.granello(p[0], p[1], p[2], (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, 0, q.col[Math.random() * 3 | 0], 0.3, 3, 0); return true; });
    this.gr = this.gr.filter(q => { q.t += s; if (q.t > q.d) return false; q.vy -= q.g * s; q.x += q.vx * s; q.y += q.vy * s; q.z += q.vz * s; if (q.y < 0.02) { q.y = 0.02; q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; } E.push(q.x, q.y, q.z, q.c, q.t > q.d * 0.7 ? 1.5 : q.r); return true; });
    this.scudi = this.scudi.filter(q => { q.t += s; const io = this.eroi[q.k]?.io; if (!io || q.t > q.d) return false; const f = q.t / q.d, R = 0.86 + 0.06 * Math.sin(f * 9); for (let a = -0.9; a <= 0.91; a += 0.13) for (let h = 0; h < 11; h++) { const e = -0.62 + h * 0.135, v = Math.abs(a) + Math.abs(e) * 0.7; if (v > 1.12 || (h + Math.round(a * 8)) % 2 && !(v > 0.95) || caso(h, Math.round(a * 50)) < f * f) continue; const w = (io.ry || 1.2) + a; E.push(io.wx + Math.sin(w) * R * Math.cos(e), 0.95 + Math.sin(e) * 1.15, io.wz + Math.cos(w) * R * Math.cos(e), v > 0.95 || q.forte && f < 0.3 ? 90 : f < 0.5 ? 88 : 35, 2.4); } return true; });
    const Q = this.leggero ? 700 : 1500; if (E.length > 5 * Q) E.length = 5 * Q;
  }
  ombre(L) { // le ombre, viste dalla luce
    const g = this.g, P = this.pFig, u = P.u; g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, this.fOm); g.viewport(0, 0, this.OM, this.OM); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tPal); g.uniform1i(u.uPal, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, null); g.uniform1i(u.uOm, 1); g.uniform1i(u.uSolo, 1); g.uniformMatrix4fv(u.uVP, false, this.SVP); g.uniformMatrix4fv(u.uSVP, false, this.SVP);
    for (const q of L) { if (q.sp || q.id === 50) continue; g.uniformMatrix4fv(u.uM, false, q.m); g.uniform1f(u.uResp, q.resp || 0); g.uniform1f(u.uSc, q.sc || 0); g.uniform1i(u.uSp, 0); g.uniform1f(u.uPt, q.punti ? 4 : 2); g.bindVertexArray(q.vao); g.drawArrays(q.punti ? g.POINTS : g.TRIANGLES, 0, q.n); }
  }
  caselle(tg) { // azzurra la tua, rossa la loro, d'oro chi hai scelto
    const v = this.v, cas = new Float32Array(32), col = new Float32Array(24); let nc = 0; const casella = (x, z, r, f, c) => { if (nc > 7) return; cas.set([x, z, r, f], nc * 4); col.set(c, nc++ * 3); }; this.eroi.forEach((E, i) => { if (E.io.hx != null && E.corpo) casella(E.io.hx, E.io.hz, 0.6, i === (this.ora || 0) ? 0.8 : 0.4, [0.36, 0.55, 0.95]); }); this.foes.forEach((e, i) => { const a = v.attore(e); if (e.hp > 0) casella(a.px, a.z, clamp((a.larga || 0.5) + 0.12, 0.5, 1.15), i === tg ? 0.95 : 0.7, i === tg ? [0.98, 0.77, 0.28] : [0.86, 0.3, 0.28]); }); return [cas, col];
  }
  dipingiFacce(tg, o) { // la grafica a facce
    const v = this.v, S = this.sc, una = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), sala = { vao: S.vao, n: S.g.n, m: una, id: 0, fl: [0, 0, 0, 0], pav: 1 }, L = [sala, ...this.lista], VP = this.pugno > 0.02 && !v.quieto ? this.stretta(1 + 0.03 * this.pugno) : this.entra < 1 ? this.stretta(1.12 - 0.12 * fuori(this.entra)) : this.VP;
    const [cas, col] = this.caselle(tg); this.facceDi(L, L, { VP, S, cas, col, k: o.buio ? 0.45 : 1, st: this.stile });
  }
  facceDi(L, om, { VP, S, cas, col, k = 1, st, SVP = this.SVP, occhio = this.occhio, sole = this.luceDa, lont = 0 }) { // L: quello che si vede. om: quello che fa ombra
    const g = this.g, v = this.v, w = this.fw, h = this.fh, S0 = this.SVP;
    if (!this.pFac) { this.pFac = this.pr(V_FAC, F_FAC); this.pLuce = this.pr(V_FINE, F_LUCE); } this.SVP = SVP; this.ombre(om); this.SVP = S0; const P = this.pFac, u = P.u; g.bindFramebuffer(g.FRAMEBUFFER, this.fM); g.viewport(0, 0, w, h); const f = S.fondo.map(q => Math.sqrt(q) * 0.8); g.clearColor(...f, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(P.p);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tPal); g.uniform1i(u.uPal, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tOm); g.uniform1i(u.uOm, 1); g.uniformMatrix4fv(u.uVP, false, VP); g.uniformMatrix4fv(u.uSVP, false, SVP); g.uniform3fv(u.uOcchio, occhio); g.uniform3fv(u.uSole, sole); g.uniform1f(u.uLont, lont); for (const [n, c] of [['uSoleC', S.sole], ['uCielo', S.cielo], ['uTerra', S.terra]]) g.uniform3fv(u[n], c.map(q => q * k)); g.uniform3fv(u.uFondo, S.fondo); g.uniform1f(u.uNebbia, 1); g.uniform1f(u.uFac, st > 2 ? 0.86 : 0.55);
    const la = new Float32Array(18), lc = new Float32Array(24); S.luci.slice(0, 6).forEach(([p, c, q], i) => { la.set(p, i * 3); lc.set([...c, q * k * (0.97 + 0.03 * Math.sin(this.t * 7 + i * 2))], i * 4); }); g.uniform3fv(u.uLa, la); g.uniform4fv(u.uLaC, lc); g.uniform4fv(u.uCas, cas); g.uniform3fv(u.uCol, col.map(q => q * q));
    for (const q of L) { g.uniformMatrix4fv(u.uM, false, q.m); g.uniformMatrix3fv(u.uN, false, normali(q.m)); g.uniform1f(u.uResp, q.resp || 0); g.uniform1f(u.uSc, q.sc || 0); g.uniform1i(u.uSp, q.sp || 0); g.uniform1i(u.uTi, q.ti ?? -1); g.uniform1i(u.uPav, q.pav || 0); g.uniform1f(u.uLuce, q.luce || 0); g.uniform1f(u.uRiga, q.riga || 0); g.uniform1f(u.uBrina, q.brina || 0); g.uniform4fv(u.uFl, q.fl); g.uniform1f(u.uPt, q.punti ? q.punti * Math.cbrt(Math.abs(det(q.m))) * this.kpt / SS * this.K * 1.6 : 2); g.bindVertexArray(q.vao); g.drawArrays(q.punti ? g.POINTS : g.TRIANGLES, 0, q.n); }
    if (this.extra.length) { const G = this.pGra; g.useProgram(G.p); g.uniformMatrix4fv(G.u.uVP, false, VP); g.uniform1f(G.u.uK, this.K * 0.9); g.uniform1i(G.u.uPal, 0); g.bindVertexArray(this.aGra); g.bindBuffer(g.ARRAY_BUFFER, this.bGra); g.bufferData(g.ARRAY_BUFFER, new Float32Array(this.extra), g.DYNAMIC_DRAW); g.drawArrays(g.POINTS, 0, this.extra.length / 5); this.extra.length = 0; }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, this.fM); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, this.fR); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer?.(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tR); g.generateMipmap(g.TEXTURE_2D);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.disable(g.DEPTH_TEST); const F = this.pLuce; g.useProgram(F.p); g.uniform1i(F.u.uC, 0); g.uniform2f(F.u.uD, w, h); g.uniform1f(F.u.uGa, 1 / (v.gamma || 1)); g.uniform1f(F.u.uLume, st > 2 ? 0.38 : 0.3); g.bindVertexArray(this.vuoto); g.drawArrays(g.TRIANGLES, 0, 3); g.bindVertexArray(null); v.aloni.length = 0;
  }
  dipingi(zona, tg, o) {
    if (this.stile > 1) return this.dipingiFacce(tg, o);
    const g = this.g, v = this.v, L = this.lista, w = this.tw * SS, h = this.th * SS, fl = 0.93 + 0.07 * Math.sin(v.t * 0.011) * Math.sin(v.t * 0.0047 + 1), VP = this.pugno > 0.02 && !v.quieto ? this.stretta(1 + 0.035 * this.pugno) : this.entra < 1 ? this.stretta(1.12 - 0.12 * fuori(this.entra)) : this.VP, to = new Float32Array(this.torce.flat()), morb = this.stile ? 1 : 0;
    const fig = (P, l, solo) => { const u = P.u; for (const q of l) { g.uniformMatrix4fv(u.uM, false, q.m); g.uniform1f(u.uResp, q.resp || 0); g.uniform1f(u.uSc, q.sc || 0); g.uniform1i(u.uSp, q.sp || 0); if (q.punti) { const k = Math.cbrt(Math.abs(det(q.m))); g.uniform1f(u.uPt, solo ? 3 * 1 : q.punti * k * this.kpt * this.K * 1.5); } else g.uniform1f(u.uPt, 2); if (!solo) { g.uniformMatrix3fv(u.uN, false, normali(q.m)); g.uniform1f(u.uId, q.id / 255); g.uniform1f(u.uLuce, q.luce || 0); g.uniform1f(u.uRiga, q.riga || 0); g.uniform1f(u.uBrina, q.brina || 0); g.uniform1i(u.uTi, q.ti ?? -1); g.uniform4fv(u.uFl, q.fl); } g.bindVertexArray(q.vao); g.drawArrays(q.punti ? g.POINTS : g.TRIANGLES, 0, q.n); } };
    const tex = (n, k, t, u) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(k, t); if (u) g.uniform1i(u, n); };
    g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.CULL_FACE);
    if (!(this.tocco = (this.tocco || 0) + 1 & (this.leggero ? 3 : 1)) || this.entra < 1) this.ombre(L.filter(q => !q.fondo || !this.leggero && !q.torcia)); /* le ombre un fotogramma sì e uno no: non si nota, e pesano quanto tutta la scena */ let P = this.pFig; g.useProgram(P.p); g.uniformMatrix4fv(P.u.uSVP, false, this.SVP); g.uniformMatrix3fv(P.u.uV, false, this.V3);
    // 2: la scena
    g.bindFramebuffer(g.FRAMEBUFFER, this.f0); g.viewport(0, 0, w, h); const nb = zona.neb.map(q => q / 255); g.clearColor(nb[0] * 0.5, nb[1] * 0.5, nb[2] * 0.5, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniform1i(P.u.uSolo, 0); g.uniformMatrix4fv(P.u.uVP, false, VP); tex(0, g.TEXTURE_2D, this.tPal, P.u.uPal); tex(1, g.TEXTURE_2D, this.tOm, P.u.uOm); g.uniform1f(P.u.uMorb, morb); g.uniform3fv(P.u.uTo, to); g.uniform3fv(P.u.uCal, zona.cald); g.uniform1f(P.u.uAmb, o.buio ? 0.72 : 1); fig(P, L, 0);
    P = this.pPalco; g.useProgram(P.p); g.uniformMatrix4fv(P.u.uVP, false, VP); g.uniformMatrix4fv(P.u.uSVP, false, this.SVP); tex(0, g.TEXTURE_2D, this.tPal, P.u.uPal); tex(1, g.TEXTURE_2D, this.tOm, P.u.uOm); tex(2, g.TEXTURE_2D_ARRAY, this.tTex, P.u.uTex); g.uniform3fv(P.u.uTo, to); g.uniform3fv(P.u.uNeb, nb); g.uniform3fv(P.u.uCal, zona.cald); g.uniform1f(P.u.uTr, fl); g.uniform1f(P.u.uLan, o.buio ? 0.45 : 1.02); g.uniform1f(P.u.uMorb, v.morbide ? 1 : 0); // le caselle: azzurra la tua, rossa la loro, d'oro chi hai scelto
    const [cas, col] = this.caselle(tg); g.uniform4fv(P.u.uCas, cas); g.uniform3fv(P.u.uCol, col); g.bindVertexArray(this.aPalco); g.drawArrays(g.TRIANGLES, 0, this.nPalco);
    if (this.extra.length) { P = this.pGra; g.useProgram(P.p); g.uniformMatrix4fv(P.u.uVP, false, VP); g.uniform1f(P.u.uK, SS); tex(0, g.TEXTURE_2D, this.tPal, P.u.uPal); g.bindVertexArray(this.aGra); g.bindBuffer(g.ARRAY_BUFFER, this.bGra); g.bufferData(g.ARRAY_BUFFER, new Float32Array(this.extra), g.DYNAMIC_DRAW); g.drawArrays(g.POINTS, 0, this.extra.length / 5); this.extra.length = 0; }
    // 3: da quattro campioni a un pixel, coi bordi
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.tw, this.th); g.disable(g.DEPTH_TEST); P = this.pFine; g.useProgram(P.p); tex(0, g.TEXTURE_2D, this.tC, P.u.uC); tex(1, g.TEXTURE_2D, this.tD, P.u.uD); g.uniform1f(P.u.uScelto, tg >= 0 ? 2 + tg : 0); g.uniform3f(P.u.uOro, 0.984, 0.769, 0.278); g.uniform1f(P.u.uGa, 1 / (v.gamma || 1)); g.uniform2f(P.u.uNF, this.n, this.f); g.bindVertexArray(this.vuoto); g.drawArrays(g.TRIANGLES, 0, 3); g.bindVertexArray(null);
    v.aloni.length = 0; for (const c of this.torce) { const [x, y] = this.dove(c[0], c[1] - 0.02, c[2]); v.aloni.push([x, y, 26, 0.3 * fl]); }
  }
  stretta(k) { const m = this.VP.slice(); for (let c = 0; c < 4; c++) { m[c * 4] *= k; m[c * 4 + 1] = m[c * 4 + 1] * k + m[c * 4 + 3] * 0.28 * (k - 1); } return m; } // la camera si avvicina di un soffio
}
const det = m => m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);
