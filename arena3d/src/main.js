import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import WIZ from './wizard.js';
import ORC from './orc.js';
import {vfx} from './vfx.js';
import ZOLFO from '../mosse/zolfo.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), R=(a,b)=>a+Math.random()*(b-a), clamp=THREE.MathUtils.clamp;
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25; $('stage').appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x14101c); scene.fog=new THREE.Fog(0x14101c,17,34);
const camera=new THREE.PerspectiveCamera(45,1,.1,60);
const hemi=new THREE.HemisphereLight(0xffe6c4,0x453645,1.35); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdcaa,2.2); sun.position.set(-4.5,9,4); scene.add(sun);
sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.bias=-.0006; sun.shadow.normalBias=.03; Object.assign(sun.shadow.camera,{left:-7,right:7,top:8,bottom:-8,near:1,far:24});
const torchL=[[-2,2.4,-4.4],[2,2.4,-4.4],[-4.2,2.2,.2]].map(([x,y,z])=>{const l=new THREE.PointLight(0xff8a30,14,9,1.8);l.position.set(x,y,z);scene.add(l);return l;});
const flashL=new THREE.PointLight(0xffaa55,0,14,1.6); scene.add(flashL);
let FX=true;
const faro=new THREE.SpotLight(0xb9a0ff,0,16,.75,.55,1.2);faro.castShadow=true;faro.shadow.mapSize.set(1024,1024);faro.shadow.bias=-.0008;faro.shadow.autoUpdate=false;faro.shadow.needsUpdate=true;scene.add(faro,faro.target);
const contro=new THREE.PointLight(0xffd2a0,0,6,1.6);scene.add(contro);

/* ---------- arena ---------- */
const mat=(c,o={})=>new THREE.MeshLambertMaterial({color:c,flatShading:true,...o});
function mesh(g,m,x,y,z,p=scene){const o=new THREE.Mesh(g,m);if(m.isMeshLambertMaterial){o.castShadow=o.receiveShadow=true;}o.position.set(x,y,z);p.add(o);return o;}
{ const g=new THREE.CylinderGeometry(.6,.62,.2,6), n=19*22, inst=new THREE.InstancedMesh(g,mat(0xffffff),n), d=new THREE.Object3D(), c=new THREE.Color(); let i=0;
  for(let z=0;z<22;z++)for(let x=0;x<19;x++){d.position.set((x-9)*1.04+(z%2)*.52,-.1+R(-.02,.015),(z-7)*.9);d.updateMatrix();inst.setMatrixAt(i,d.matrix);inst.setColorAt(i,c.setHSL(R(.06,.1),R(.1,.18),R(.2,.3)));i++;} inst.receiveShadow=true; scene.add(inst);
  const bm=[mat(0x4c4458),mat(0x574e64),mat(0x443d50)], bg=new THREE.BoxGeometry(.96,.5,.5);
  for(let y=0;y<7;y++)for(let k=-5;k<=5;k++){ mesh(bg,bm[(Math.random()*3)|0],k+(y%2)*.5,.25+y*.52,-5.25);
    const a=mesh(bg,bm[(Math.random()*3)|0],-4.85,.25+y*.52,k+(y%2)*.5); a.rotation.y=Math.PI/2; const b=a.clone(); b.position.x=4.85; if(k<1)scene.add(b);} }
const COLS=[[-3.2,-3.4],[3.4,-3.4],[-3.6,1.2]];
for(const[x,z]of COLS){mesh(new THREE.CylinderGeometry(.36,.42,3.4,8),mat(0x6d6378),x,1.7,z);mesh(new THREE.BoxGeometry(1,.25,1),mat(0x7b7088),x,3.45,z);mesh(new THREE.BoxGeometry(1,.25,1),mat(0x7b7088),x,.12,z);}
const TORCH=[[-2,2.4,-4.9],[2,2.4,-4.9],[-4.55,2.2,.2]];
for(const[x,y,z]of TORCH)mesh(new THREE.CylinderGeometry(.06,.1,.5,6),mat(0x5a3a22),x,y-.3,z);

/* ---------- arredo cantina ---------- */
{ const wood=mat(0x6b4326), iron=mat(0x35323c), bone=mat(0xd8ceb0), moss=new THREE.MeshLambertMaterial({color:0x3f5a34,transparent:true,opacity:.75,depthWrite:false});
  // grandi botti sdraiate contro il muro di sinistra
  for(const[z,y]of[[-3.6,.62],[-2.25,.62],[-2.92,1.72]]){const g=new THREE.Group();g.position.set(-4.35,y,z);g.rotation.z=Math.PI/2;scene.add(g);
    mesh(new THREE.CylinderGeometry(.6,.6,.9,12),wood,0,0,0,g);mesh(new THREE.CylinderGeometry(.47,.47,.94,12),mat(0x7d5330),0,0,0,g);for(const k of[-.3,.3])mesh(new THREE.CylinderGeometry(.63,.63,.08,12),iron,0,k,0,g);}
  // mensole con bottiglie
  const glass=[0x3a8a5a,0x8a3a5a,0x3a5a9a,0x9a7a3a].map(c=>mat(c,{emissive:c,emissiveIntensity:.25}));
  for(const y of[1.45,2.15]){mesh(new THREE.BoxGeometry(1.7,.09,.34),wood,0,y,-4.86);for(let i=0;i<7;i++){const x=-.7+i*.23+R(-.03,.03),h=R(.2,.34),m=glass[(Math.random()*4)|0];mesh(new THREE.CylinderGeometry(.07,.075,h,8),m,x,y+.05+h/2,-4.86);mesh(new THREE.CylinderGeometry(.025,.025,.1,6),m,x,y+.1+h,-4.86);}}
  // catene
  for(const[x,z,n]of[[-1.15,-4.92,8],[3,-4.92,11],[-4.75,-.9,9]])for(let i=0;i<n;i++){const t=mesh(new THREE.TorusGeometry(.08,.022,5,8),iron,x,3.6-i*.12,z);t.rotation.y=(i%2)*Math.PI/2;t.scale.y=1.3;}
  // ossa e teschi
  const skull=(x,z,a)=>{const g=new THREE.Group();g.position.set(x,.13,z);g.rotation.y=a;scene.add(g);mesh(new THREE.IcosahedronGeometry(.15,1),bone,0,0,0,g);mesh(new THREE.BoxGeometry(.14,.08,.12),bone,0,-.09,.07,g);for(const e of[-.055,.055])mesh(new THREE.SphereGeometry(.035,6,5),mat(0x1a1418),e,.01,.13,g);};
  const stick=(x,z,a)=>{const g=new THREE.Group();g.position.set(x,.05,z);g.rotation.y=a;scene.add(g);mesh(new THREE.CylinderGeometry(.028,.028,.42,6),bone,0,0,0,g).rotation.z=Math.PI/2;for(const e of[-.21,.21])mesh(new THREE.IcosahedronGeometry(.052,0),bone,e,0,0,g);};
  skull(-3,-4.5,.5);skull(-2.75,-4.3,-.4);skull(3.1,1.7,-2);stick(-2.9,-3.9,.7);stick(-2.4,-4.5,2.2);stick(2.9,2.1,.2);stick(3.3,1.4,1.9);stick(-1.9,.1,1.1);
  // muschio, crepe e sassi
  for(let i=0;i<14;i++){const m=mesh(new THREE.CircleGeometry(R(.14,.5),7),moss,(Math.random()<.5?-1:1)*R(2.4,4.4),.006+i*.0003,R(-4.8,3));m.rotation.x=-Math.PI/2;m.castShadow=false;}
  for(let i=0;i<9;i++){let x=R(-3,3),z=R(-3.5,3),a=R(0,6.3);for(let j=0;j<4;j++){a+=R(-.8,.8);const l=R(.15,.35);const c=mesh(new THREE.BoxGeometry(l,.004,.022),mat(0x17121c),x+Math.cos(a)*l/2,.012,z-Math.sin(a)*l/2);c.rotation.y=a;c.castShadow=false;x+=Math.cos(a)*l;z-=Math.sin(a)*l;}}
  for(let i=0;i<40;i++){const p=mesh(new THREE.DodecahedronGeometry(R(.03,.09),0),mat(0x5a5266),(Math.random()<.5?-1:1)*R(2.2,4.6),.04,R(-4.9,3.5));p.rotation.set(R(0,3),R(0,3),0);}
  // ragnatele negli angoli
  const web=new THREE.LineBasicMaterial({color:0xcfd0e8,transparent:true,opacity:.28});
  for(const s of[-1,1]){const o=V(s*4.72,3.7,-5),ends=[0,1,2,3,4].map(i=>{const a=i/4*Math.PI/2;return V(o.x-s*Math.cos(a)*1.25,o.y-Math.sin(a)*1.25,-4.98);}),pts=[];for(const e of ends)pts.push(o.clone(),e);for(const k of[.35,.6,.85])for(let i=0;i<4;i++)pts.push(o.clone().lerp(ends[i],k),o.clone().lerp(ends[i+1],k));scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),web));}
}

/* ---------- oggetti che si spostano ---------- */
const props=[];
function crate(x,z,s=.62,y=s/2){const g=new THREE.Group(); mesh(new THREE.BoxGeometry(s,s,s),mat(0x8a5a32),0,0,0,g);
  for(const yy of [-.42,.42]) mesh(new THREE.BoxGeometry(s*1.04,s*.12,s*1.04),mat(0x5d3a1f),0,yy*s,0,g); scene.add(g); props.push({o:g,r:s*.55,home:V(x,y,z),p:V(),v:V(),w:V()});}
function barrel(x,z){const g=new THREE.Group(); mesh(new THREE.CylinderGeometry(.27,.27,.72,10),mat(0x7a4a2a),0,0,0,g);
  for(const yy of [-.22,.22]) mesh(new THREE.CylinderGeometry(.29,.29,.07,10),mat(0x3a3540),0,yy,0,g); scene.add(g); props.push({o:g,r:.36,home:V(x,.36,z),p:V(),v:V(),w:V()});}
crate(1.5,-4.4);crate(2.15,-4.3);crate(1.8,-4.35,.55,.91);barrel(.2,-4.4);barrel(-.4,-4.25);crate(3.9,-1.4);barrel(3.9,-.5);crate(-3.9,-1.2);
function resetProps(){for(const d of debris.splice(0))scene.remove(d.o);for(const b of props){b.broken=false;b.o.visible=true;b.p.copy(b.home);b.v.set(0,0,0);b.w.set(0,0,0);b.o.rotation.set(0,0,0);b.o.position.copy(b.p);b.o.scale.setScalar(1);}}
function bounds(p,r,v){ // pareti e colonne; restituisce la forza dell'urto
  let hit=0;
  const wall=(k,lim,s)=>{if((p[k]-lim)*s<0){p[k]=lim;if(v){hit=Math.max(hit,Math.abs(v[k]));v[k]*=-.35;}}};
  wall('x',-4.6+r,1);wall('x',4.6-r,-1);wall('z',-5+r,1);wall('z',5.5-r,-1);
  for(const[x,z]of COLS){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),m=.44+r;if(d<m&&d>1e-4){p.x=x+dx/d*m;p.z=z+dz/d*m;if(v){const n=(v.x*dx+v.z*dz)/d;if(n<0){hit=Math.max(hit,-n);v.x-=1.4*n*dx/d;v.z-=1.4*n*dz/d;}}}}
  return hit;}

/* ---------- particelle ---------- */
function Particles(N,blend){const pos=new Float32Array(N*3),col=new Float32Array(N*4),size=new Float32Array(N),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setAttribute('size',new THREE.BufferAttribute(size,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{s:{value:600}},
   vertexShader:'attribute float size;attribute vec4 color;varying vec4 c;uniform float s;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*s/-p.z;gl_Position=projectionMatrix*p;}',
   fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,.35,d);if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);}'});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);
  const L=[];let next=0;for(let i=0;i<N;i++)L.push({t:0,life:0});
  return {m,emit(o){const q=L[next];next=(next+1)%N;q.p=o.p.clone();q.v=o.v?o.v.clone():V();q.g=o.g||0;q.drag=o.drag||0;q.t=0;q.life=o.life;q.s0=o.s0;q.s1=o.s1??o.s0;q.c=new THREE.Color(o.c);q.c1=new THREE.Color(o.c1??o.c);q.a=o.a??1;q.sw=o.swirl;},
   step(dt){for(let i=0;i<N;i++){const q=L[i];if(q.t>=q.life){if(size[i]){size[i]=0;}continue;}q.t+=dt;const k=Math.min(1,q.t/q.life);
       if(q.sw){const d=V().subVectors(q.sw,q.p),l=d.length()+.01;d.divideScalar(l);q.v.addScaledVector(d,14*dt).addScaledVector(V(-d.z,0,d.x),11*dt).multiplyScalar(1-2.2*dt);if(l<.25)q.t=q.life;}
       q.v.y+=q.g*dt;q.v.multiplyScalar(Math.max(0,1-q.drag*dt));q.p.addScaledVector(q.v,dt);if(q.p.y<.03){q.p.y=.03;q.v.y*=-.3;}
       pos.set([q.p.x,q.p.y,q.p.z],i*3);const c=q.c.clone().lerp(q.c1,k);col.set([c.r,c.g,c.b,q.a*(1-k*k)],i*4);size[i]=q.s0+(q.s1-q.s0)*k;}
     g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.size.needsUpdate=true;}};}
const solid=Particles(1700,THREE.NormalBlending), glow=Particles(3000,THREE.AdditiveBlending);
const rv=s=>V(R(-1,1),R(-1,1),R(-1,1)).normalize().multiplyScalar(s);
function burst(p,n,c,speed,life,s,opt={}){for(let i=0;i<n*(FX?1:.35);i++){const v=rv(R(.3,1)*speed);if(opt.up)v.y=Math.abs(v.y);solid.emit({p,v,g:opt.g??-9,drag:opt.drag??1,life:R(.5,1)*life,s0:R(.6,1.2)*s,s1:opt.s1??s*.3,c,c1:opt.c1});}}
const marks=[];
function scorch(p,r,c=0x0b0807){const m=new THREE.Mesh(new THREE.CircleGeometry(r,14),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.65,depthWrite:false}));const a=m.geometry.attributes.position;for(let i=1;i<a.count;i++){const k=R(.65,1.15);a.setXY(i,a.getX(i)*k,a.getY(i)*k);}m.rotation.x=-Math.PI/2;m.position.set(p.x,.012+marks.length*.0005,p.z);scene.add(m);marks.push(m);}

/* ---------- crepe, casse che si rompono, scia ---------- */
const debris=[],crackMat=new THREE.MeshBasicMaterial({color:0x08060a,transparent:true,opacity:.9,depthWrite:false});
function cracks(p,r){const parts=[];
  for(let i=0;i<9;i++){let x=0,z=0,a=i/9*6.283+R(-.25,.25),w=.055;for(let j=0;j<4;j++){a+=R(-.55,.55);const l=r*R(.18,.34);parts.push(new THREE.BoxGeometry(l,.004,w).rotateY(a).translate(x+Math.cos(a)*l/2,0,z-Math.sin(a)*l/2));x+=Math.cos(a)*l;z-=Math.sin(a)*l;w*=.68;}}
  const m=new THREE.Mesh(mergeGeometries(parts),crackMat);m.position.set(p.x,.018+marks.length*.0004,p.z);scene.add(m);marks.push(m);}
function smash(b,from,force=4){if(b.broken)return;b.broken=true;b.o.visible=false;snd('hit');snd('thud',.6);shake(.3);
  const out=b.p.clone().sub(from).setY(0).normalize(),m=b.o.children[0].material;
  for(let i=0;i<14;i++){const o=mesh(new THREE.BoxGeometry(R(.07,.12),R(.25,.45),.05),m,b.p.x+R(-.2,.2),b.p.y+R(-.2,.25),b.p.z+R(-.2,.2));o.rotation.set(R(0,3),R(0,3),R(0,3));
    debris.push({o,v:out.clone().multiplyScalar(R(.2,1)*force*.6).add(rv(2.2)).add(V(0,R(1,3.5),0)),w:rv(R(4,11))});}
  burst(b.p,22,0xb08a60,4,.8,.14,{up:true,c1:0x4a3020});}
function debrisStep(dt){for(const d of debris){if(d.rest)continue;d.v.y-=13*dt;d.o.position.addScaledVector(d.v,dt);bounds(d.o.position,.1,d.v);
    if(d.o.position.y<.04){d.o.position.y=.04;d.v.y*=-.3;d.v.x*=.7;d.v.z*=.7;d.w.multiplyScalar(.5);if(d.v.lengthSq()<.15){d.rest=true;d.o.rotation.x=Math.PI/2;d.o.rotation.y=0;}}
    if(!d.rest){d.o.rotation.x+=d.w.x*dt;d.o.rotation.y+=d.w.y*dt;d.o.rotation.z+=d.w.z*dt;}}}
const TN=16,trailG=new THREE.BufferGeometry(),trailP=new Float32Array(TN*6),trailC=new Float32Array(TN*8),trailL=[];let trailOn=false;
trailG.setAttribute('position',new THREE.BufferAttribute(trailP,3));trailG.setAttribute('color',new THREE.BufferAttribute(trailC,4));
trailG.setIndex([...Array(TN-1)].flatMap((_,i)=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2]));
const trail=new THREE.Mesh(trailG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));trail.frustumCulled=false;scene.add(trail);
function trailStep(dt,tip,hand){if(!dt)return;if(trailOn&&FX)trailL.unshift([tip,hand.clone().lerp(tip,.35)]);else trailL.pop();if(trailL.length>TN)trailL.pop();
  for(let i=0;i<TN;i++){const q=trailL[Math.min(i,trailL.length-1)];const a=trailL.length>1&&i<trailL.length?1-i/TN:0;if(q){trailP.set([q[0].x,q[0].y,q[0].z,q[1].x,q[1].y,q[1].z],i*6);}trailC.set([.6,.8,1,a*.85,.35,.2,1,0],i*8);}
  trailG.attributes.position.needsUpdate=trailG.attributes.color.needsUpdate=true;}

/* ---------- suono ---------- */
let AC;function snd(type,v=1){if(!AC)return;const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);
  if(type==='thud'){const o=AC.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(35,t+.25);g.gain.setValueAtTime(.5*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);o.start(t);o.stop(t+.32);}
  else{const d=type==='fire'?.8:type==='hole'?2.2:.18,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(type==='hole'?90:type==='fire'?900:2500,t);if(type==='hole')f.frequency.exponentialRampToValueAtTime(700,t+d);g.gain.setValueAtTime(.35*v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g);s.start(t);}}

/* ---------- personaggi ---------- */
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function texture(uri,fix){return new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
  if(fix){const d=x.getImageData(0,0,c.width,c.height),a=d.data,col=new THREE.Color(),h={};for(let i=0;i<a.length;i+=4){col.setRGB(a[i]/255,a[i+1]/255,a[i+2]/255);col.getHSL(h);fix(col,h);a[i]=col.r*255;a[i+1]=col.g*255;a[i+2]=col.b*255;}x.putImageData(d,0,0);}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;res(t);};im.src=uri;});}
const astro=(c,h)=>{ if(h.s>.18&&!(h.h>.02&&h.h<.13&&h.l>.42)) { if(h.h>.1&&h.h<.18) c.setHSL(.125,.85,h.l); else c.setHSL(.64,Math.min(.75,h.s+.1),h.l*.9); } };
async function load(data,height,fix){const g=await new Promise((ok,ko)=>new GLTFLoader().parse(bytes(data.glb),'',ok,ko));
  const tex={};for(const k in data.tex)tex[k]=await texture(data.tex[k],fix);
  const mats=[];g.scene.traverse(o=>{if(o.isMesh){const n=o.material.name;o.material=new THREE.MeshLambertMaterial({map:tex[n]||null,color:tex[n]?0xffffff:o.material.color});mats.push(o.material);o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;}});
  const holder=new THREE.Group(),inner=g.scene;holder.add(inner);inner.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(inner,true),k=height/(box.max.y-box.min.y);inner.scale.multiplyScalar(k);inner.position.y=-box.min.y*k;
  scene.add(holder);const mixer=new THREE.AnimationMixer(inner),act={};for(const a of g.animations)act[a.name]=mixer.clipAction(a);
  const bones={};inner.traverse(o=>{bones[o.name]=o;});
  const ch={root:holder,inner,mixer,act,bones,mats,cur:null,
    play(n,{once=false,fade=.24,speed=1}={}){const a=act[n];if(!a)return 0;a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=once;a.timeScale=speed;a.play();if(ch.cur&&ch.cur!==a)ch.cur.crossFadeTo(a,fade,false);ch.cur=a;return a.getClip().duration/speed;}};
  const sh=new THREE.Mesh(new THREE.CircleGeometry(.6,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.2,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;scene.add(sh);ch.shadow=sh;
  return ch;}

/* ---------- ragdoll ---------- */
const NAMES=['hip','chest','neck','head','shL','elL','haL','shR','elR','haR','thL','knL','ftL','thR','knR','ftR'];
const RAD=[.22,.26,.14,.26,.14,.1,.11,.14,.1,.11,.14,.11,.11,.14,.11,.11];
const LINKS=[['hip','chest'],['chest','neck'],['neck','head'],['chest','head',.7],['hip','neck',.6],['shL','shR'],['neck','shL'],['neck','shR'],['chest','shL'],['chest','shR'],['hip','shL',.4],['hip','shR',.4],
 ['shL','elL'],['elL','haL'],['shR','elR'],['elR','haR'],['hip','thL'],['hip','thR'],['thL','thR'],['chest','thL'],['chest','thR'],['thL','knL'],['knL','ftL'],['thR','knR'],['knR','ftR'],
 ['shL','haL',.04],['shR','haR',.04],['thL','ftL',.05],['thR','ftR',.05],['knL','knR',.02],['chest','knL',.02],['chest','knR',.02]];
function segOf(n){const s=/L$/.test(n)?'L':/R$/.test(n)?'R':'';
  if(/^Head|^Face/.test(n))return ['neck','head'];if(/^Neck/.test(n))return ['chest','neck'];
  if(/UpperArm/.test(n))return ['sh'+s,'el'+s];if(/LowerArm|Fist|Thumb|Index|Middle|Pinky|Weapon\.?R$|^WeaponR|Staff/.test(n))return ['el'+(s||'R'),'ha'+(s||'R')];
  if(/UpperLeg/.test(n))return ['th'+s,'kn'+s];if(/LowerLeg/.test(n))return ['kn'+s,'ft'+s];if(/^Foot/.test(n))return ['kn'+s,'ft'+s,'end'];
  if(/Torso|Shoulder/.test(n))return ['T'];if(/Hips|Abdomen|^Body/.test(n))return ['P'];return null;}
let rag=null;
function basis(up,right){const y=up.clone().normalize(),x=right.clone().addScaledVector(y,-right.dot(y)).normalize(),z=V().crossVectors(x,y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
function startRagdoll(ch){
  ch.root.updateMatrixWorld(true);const b=ch.bones,w=n=>b[n]?b[n].getWorldPosition(V()):null,P={};
  const q=ch.root.getWorldQuaternion(new THREE.Quaternion());
  P.hip=w('Hips');P.chest=w('Torso');P.neck=w('Neck');P.head=w('Head').add(V(0,.35,0));
  for(const s of ['L','R']){P['sh'+s]=w('UpperArm'+s);P['el'+s]=w('LowerArm'+s);P['ha'+s]=P['el'+s].clone().add(P['el'+s].clone().sub(P['sh'+s]).multiplyScalar(.9));
    P['th'+s]=w('UpperLeg'+s);P['kn'+s]=w('LowerLeg'+s);P['ft'+s]=w('Foot'+s);}
  const pts=NAMES.map((n,i)=>({p:P[n].clone(),o:P[n].clone(),r:RAD[i]})),I=n=>NAMES.indexOf(n);
  const links=LINKS.map(([a,c,soft])=>({a:I(a),b:I(c),len:P[a].distanceTo(P[c]),min:soft!==undefined&&soft<.3,mr:/^th|^kn/.test(a)?.8:/head|hip/.test(a+c)?.85:.68,k:soft===undefined||soft<.3?1:soft}));
  const T0=basis(P.chest.clone().sub(P.hip),P.shL.clone().sub(P.shR)),H0=basis(P.chest.clone().sub(P.hip),P.thL.clone().sub(P.thR));
  const list=[];ch.inner.traverse(o=>{if(o.isBone||/Weapon|Staff/.test(o.name)&&!o.isSkinnedMesh){const s=segOf(o.name);if(s&&(o.isBone||!o.parent.isBone))list.push({o,s,W:o.matrixWorld.clone(),local:[o.position.clone(),o.quaternion.clone(),o.scale.clone()]});}});
  ch.mixer.stopAllAction();ch.cur=null;for(const e of list){e.o.position.copy(e.local[0]);e.o.quaternion.copy(e.local[1]);e.o.scale.copy(e.local[2]);}
  rag={ch,pts,links,list,P0:P,T0,H0,t:0,grav:-14,hole:null,I,frozen:false};
}
function ragImpulse(dir,power){for(let i=0;i<rag.pts.length;i++){const q=rag.pts[i],n=NAMES[i],k=/head|chest|neck|sh/.test(n)?1.25:/ft|kn/.test(n)?.55:1;
  const v=dir.clone().multiplyScalar(power*k).add(rv(power*.12));v.y+=power*.42*k;q.o.copy(q.p).addScaledVector(v,-1/120);}rag.frozen=false;}
function ragStep(dt){const r=rag;r.t+=dt;if(r.frozen)return;
  const h=1/120;r.acc=(r.acc||0)+dt;let steps=0;
  while(r.acc>=h&&steps++<6){r.acc-=h;
    for(const q of r.pts){const v=q.p.clone().sub(q.o).multiplyScalar(q.p.y<q.r+.04&&!r.hole?.965:.993);if(v.lengthSq()>.04)v.setLength(.2);q.o.copy(q.p);q.p.add(v);q.p.y+=r.grav*h*h;
      if(r.hole){const d=r.hole.clone().sub(q.p),l=d.length();d.normalize();q.p.addScaledVector(d,Math.min(l,1)*46*h*h);q.p.addScaledVector(V(-d.z,.15,d.x),30*h*h);q.p.lerp(q.p.clone().addScaledVector(v,-1),.012);}}
    for(let it=0;it<8;it++)for(const l of r.links){const a=r.pts[l.a],c=r.pts[l.b],d=c.p.clone().sub(a.p),len=d.length()||1e-4;if(l.min&&len>l.len*l.mr)continue;const want=l.min?l.len*l.mr:l.len;d.multiplyScalar((len-want)/len*.5*l.k*(r.hole?.5:1));a.p.add(d);c.p.sub(d);}
    for(const q of r.pts){
      if(q.p.y<q.r){const vy=q.o.y-q.p.y;if(vy>.05){snd('thud',Math.min(1,vy*8));if(vy>.07&&r.t-(r.lc||0)>.6){r.lc=r.t;cracks(q.p,.8);shake(.3);}burst(V(q.p.x,.05,q.p.z),6,0x8a8090,2,.6,.16,{up:true,g:-2});}q.p.y=q.r;q.o.x+=(q.p.x-q.o.x)*.18;q.o.z+=(q.p.z-q.o.z)*.18;}
      // braccia e gambe non entrano nel busto
      if(!r.hole)for(const n of ['chest','hip']){const c=r.pts[r.I(n)];if(c===q||!/^(ha|ft|el)/.test(NAMES[r.pts.indexOf(q)]))continue;const d=q.p.clone().sub(c.p),l=d.length(),mn=c.r+q.r*.6;if(l<mn&&l>1e-4){d.multiplyScalar((mn-l)/l*.5);q.p.add(d);c.p.sub(d);}}
      const v=q.p.clone().sub(q.o).divideScalar(h),hit=bounds(q.p,q.r,v);if(hit>0){q.o.copy(q.p).addScaledVector(v,-h);if(hit>5){shake(.25);snd('thud');burst(q.p,14,0x9a90a0,3,.7,.15);}}
      for(const b of props){if(b.broken)continue;const d=q.p.clone().sub(b.p),len=d.length(),m=b.r+q.r;if(len<m&&len>1e-4){d.divideScalar(len);const sp=v.length();q.p.addScaledVector(d,(m-len)*.5);b.v.addScaledVector(d,-(m-len)*14-sp*.06);b.v.y+=sp*.03;b.w.set(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(sp);if(sp>3.2)smash(b,q.p,sp);}}
    }}
  applyRag();
  if(r.t>4.5&&!r.hole&&r.dead)r.frozen=true;}
function applyRag(){const r=rag,P=n=>r.pts[r.I(n)].p,P0=r.P0;
  const T=basis(P('chest').clone().sub(P('hip')),P('shL').clone().sub(P('shR'))).multiply(r.T0.clone().invert());
  const H=basis(P('chest').clone().sub(P('hip')),P('thL').clone().sub(P('thR'))).multiply(r.H0.clone().invert());
  const one=V(1,1,1),M=new THREE.Matrix4(),D=new THREE.Matrix4();
  for(const e of r.list){let q,a0,a;const s=e.s;
    if(s[0]==='T'){q=T;a0=P0.chest;a=P('chest');}else if(s[0]==='P'){q=H;a0=P0.hip;a=P('hip');}
    else{const[i,j]=s,base=/^(th|kn)/.test(i)?H:T,d0=P0[j].clone().sub(P0[i]).normalize().applyQuaternion(base),d=P(j).clone().sub(P(i)).normalize();q=new THREE.Quaternion().setFromUnitVectors(d0,d).multiply(base);const end=s[2]?j:i;a0=P0[end];a=P(end);}
    D.compose(a,q,one).multiply(M.makeTranslation(-a0.x,-a0.y,-a0.z));
    const W=D.clone().multiply(e.W),par=e.o.parent;par.updateWorldMatrix(true,false);
    par.matrixWorld.clone().invert().multiply(W).decompose(e.o.position,e.o.quaternion,e.o.scale);e.o.updateMatrixWorld(true);}}
function endRagdoll(){if(!rag)return;for(const e of rag.list){e.o.position.copy(e.local[0]);e.o.quaternion.copy(e.local[1]);e.o.scale.copy(e.local[2]);}rag=null;}

/* ---------- tempo, camera ---------- */
let tip=null,slowT=0,cine=0,spin=null,cloth=null,tasks=[],stop=0,trauma=0,T=0,zoom=0,zoomAt=V(),flashI=0;
const tween=(d,f)=>new Promise(res=>tasks.push({t:0,d,f,res}));
const wait=d=>tween(d,()=>{});
let ferma=false;const shake=a=>{if(FX&&!ferma)trauma=Math.min(1,trauma+a);};
const hitstop=s=>{stop=Math.max(stop,s);};
const flash=(p,c,i)=>{if(!FX)return;flashL.position.copy(p);flashL.color.set(c);flashI=i;};
let follow=0;const camBase=V(),camLook=V(0,.55,-.1);
let regia=null;const occhio=V(),mira=V(),occhioP=V(),miraP=V();let primo=true,passo=5;
const inquadra=(pos,look,rate=4)=>{regia={pos,look,rate:Math.min(rate,4.5)};};
const libera=()=>{regia=null;};
const bande=on=>document.body.classList.toggle('cine',on);
function buio(k,d=.5){const a=hemi.intensity,b=sun.intensity,f=faro.intensity,c=contro.intensity;
  return tween(d,t=>{hemi.intensity=a+(1.35-k*1.05-a)*t;sun.intensity=b+(2.2-k*1.9-b)*t;faro.intensity=f+(k*90-f)*t;contro.intensity=c+(k*6-c)*t;});}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;
  const t=Math.tan(THREE.MathUtils.degToRad(44)/2);camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(w<h?t*Math.min(1.05,.52*h/w):t));camera.updateProjectionMatrix();
  solid.m.uniforms.s.value=glow.m.uniforms.s.value=renderer.domElement.height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2));
  camBase.set(3.5,5,11.6);}
addEventListener('resize',resize);

/* ---------- gioco ---------- */
let wiz,orc,hp=100,busy=false,dead=false,burn=0,burnT=0,charred=0,crit=false;
const WH=V(-1.25,0,1.5),OH=V(1,0,-1.4);
const face=(ch,p)=>{ch.root.rotation.y=Math.atan2(p.x-ch.root.position.x,p.z-ch.root.position.z);};
const yawTo=(ch,p)=>Math.atan2(p.x-ch.root.position.x,p.z-ch.root.position.z);
function turn(ch,p,d=.22){const a=ch.root.rotation.y;let b=yawTo(ch,p)-a;b=Math.atan2(Math.sin(b),Math.cos(b));return tween(d,k=>ch.root.rotation.y=a+b*k*k*(3-2*k));}
const dir=()=>OH.clone().sub(WH).setY(0).normalize();
const orcChest=()=>orc.bones.Torso.getWorldPosition(V());
function number(p,txt,big,color){const d=document.createElement('div');d.className='num';d.textContent=txt;d.style.color=color||(big?'#ffd34d':'#fff');d.style.fontSize=big?'40px':'28px';document.body.appendChild(d);
  const s=p.clone().add(V(0,.9,0)).project(camera);d.style.left=(s.x*.5+.5)*innerWidth+'px';d.style.top=(-s.y*.5+.5)*innerHeight+'px';setTimeout(()=>d.remove(),900);}
function hud(){$('hp').style.width=Math.max(0,hp)+'%';$('hpn').textContent=Math.max(0,Math.ceil(hp))+' / 100';for(const b of document.querySelectorAll('.mv'))b.disabled=busy||dead;}
function damage(n,big,color){hp-=n;number(orcChest(),'-'+n,big,color);hud();if(hp<=0&&!dead){dead=true;return true;}return false;}
const TINTA={r:0x5a2a18,g:0xfff2a0,b:0x7ab8ff,v:0x8fbf3a},tintC=new THREE.Color();let tinta=0,gelato=0,scosso=0;
const F=vfx(scene,tween);
const attivi=new Map();let turnoM=0,quale=null;
const ICONE={r:['\u{1F525}','#c2481c'],b:['\u2744\uFE0F','#2f6fb3'],v:['\u{1F9A0}','#4d7a1e']};
function targa(k,n){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');
  x.fillStyle=ICONE[k][1];x.beginPath();x.arc(48,48,42,0,7);x.fill();x.lineWidth=6;x.strokeStyle='#fff';x.stroke();
  x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ICONE[k][0],48,51);
  if(n){x.fillStyle='#000c';x.beginPath();x.arc(74,74,21,0,7);x.fill();x.fillStyle='#fff';x.font='bold 30px sans-serif';x.fillText(n,74,76);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.renderOrder=9;scene.add(s);return s;}
function togli(){for(const a of attivi.values()){scene.remove(a.s);a.s.material.map.dispose();a.s.material.dispose();}attivi.clear();quale=null;turnoM=0;}
function ghiacci(p){const mt=new THREE.MeshLambertMaterial({color:0xbfe4ff,emissive:0x24507a,flatShading:true});
  for(let i=0;i<9;i++){const a=i/9*6.283+R(-.2,.2),d=R(.65,1.05),h=R(.22,.6),c=new THREE.Mesh(new THREE.ConeGeometry(R(.07,.12),h,5),mt);c.position.set(p.x+Math.cos(a)*d,h*.4,p.z+Math.sin(a)*d);c.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);c.castShadow=true;scene.add(c);marks.push(c);}}
function saetta(a,b,col,d=.18){const pts=[a.clone()];for(let i=1;i<9;i++)pts.push(a.clone().lerp(b,i/9).add(rv(R(.05,.22))));pts.push(b.clone());
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),24,.022,4,false),o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(o);
  tween(d,k=>{o.material.opacity=1-k*k;if(k>=1){scene.remove(o);g.dispose();o.material.dispose();}});}
function stato(k,n){const p=orc.root.position.clone();
  if(k==='g'){scosso=.9;const c=orcChest();for(let i=0;i<3;i++)saetta(c.clone().add(V(R(-.5,.5),2.6,R(-.3,.3))),c,0xfff29a,.3);burst(c,30,0xffe45c,4,.5,.1,{g:0});return;}
  if(k==='r')charred=Math.min(1,charred+.25);
  if(k==='b'&&!attivi.has('b'))ghiacci(p);
  if(k==='v')for(let i=0;i<5;i++)scorch(p.clone().add(V(R(-.8,.8),0,R(-.8,.8))),R(.2,.5),0x4a6a14);
  const old=attivi.get(k);if(old){scene.remove(old.s);}attivi.set(k,{s:targa(k,n)});}
// le icone dicono tutti i malanni; il corpo ne mostra uno alla volta
function malanni(dt){const chiavi=[...attivi.keys()];
  if(!chiavi.length||dead){for(const a of attivi.values())a.s.visible=false;quale=null;return;}
  turnoM+=dt;quale=chiavi[Math.floor(turnoM/1.4)%chiavi.length];
  const testa=rag?rag.pts[3].p:orc.bones.Head.getWorldPosition(V());
  chiavi.forEach((k,i)=>{const s=attivi.get(k).s,su=k===quale?1:0;s.visible=!document.body.classList.contains('cine');
    s.position.set(testa.x+(i-(chiavi.length-1)/2)*.52,testa.y+1.05+su*.06,testa.z);s.scale.setScalar(.4+su*.14);});
  const pts=rag?rag.pts.map(q=>q.p):['Torso','Head','LowerArmL','LowerArmR','LowerLegL','LowerLegR'].map(n=>orc.bones[n].getWorldPosition(V()));
  const a=()=>pts[Math.random()*pts.length|0].clone().add(rv(.28));
  if(quale==='r'&&Math.random()<dt*50)fireFx(a(),2,.28);
  if(quale==='v'&&Math.random()<dt*30)solid.emit({p:a(),v:V(R(-.1,.1),R(.4,.9),R(-.1,.1)),life:R(.6,1.1),s0:.09,s1:.2,c:0x9ad63a,c1:0x3f6a14,a:.85});
  if(quale==='b'&&Math.random()<dt*36)glow.emit({p:a(),v:V(0,R(-.5,-.15),0),life:R(.5,.9),s0:.1,s1:.02,c:0xdff4ff,c1:0x4a90d0,a:.95});}
/* ---------- La Grande Opera: nascita della pietra e botto ---------- */
const COL4=[0xff7a1e,0xffe45c,0x8fd0ff,0x9ad63a];
const sfera=(p,col,r0,r1,d,op=1)=>{const o=mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}),p.x,p.y,p.z);
  o.scale.setScalar(r0);tween(d,k=>{o.scale.setScalar(r0+(r1-r0)*(1-(1-k)**3));o.material.opacity=op*(1-k)*(1-k*.3);if(k>=1){scene.remove(o);o.geometry.dispose();o.material.dispose();}});};
const anello=(p,col,r0,r1,d,piatto)=>{const o=mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}),p.x,p.y,p.z);
  if(piatto)o.rotation.x=-Math.PI/2;else o.lookAt(camera.position);o.scale.setScalar(r0);tween(d,k=>{o.scale.setScalar(r0+(r1-r0)*(1-(1-k)**2));o.material.opacity=1-k;if(k>=1){scene.remove(o);o.geometry.dispose();o.material.dispose();}});};
function nascita(pietra){const c=pietra.position.clone();
  F.stella(c,1.5,0xffe6a0,.4);
  for(let i=0;i<3;i++)wait(i*.4).then(()=>{if(pietra.parent&&pietra.visible){const t=pietra.position;F.spirale(V(t.x,t.y-1.25,t.z),1.45,.9,.2,1.5,.36,0xfff3b0,i%2?0xff4a10:0xff8a1a,.9,i*2.1);}});
  for(let i=0;i<7;i++)wait(i*.13).then(()=>{if(pietra.parent&&pietra.visible)F.arco(pietra.position,.62+(i%3)*.14,.2,0xfffbe0,COL4[i%4],.55,{rx:R(-1.9,-1.1),ry:R(-.5,.5),da:R(0,6),segui:pietra});});
  wait(.62).then(()=>{if(pietra.parent)F.stella(pietra.position.clone(),1.3,0xffffff,.4);});for(let i=0;i<3;i++)wait(i*.14).then(()=>anello(c,COL4[i],1.7,.15,.4));
  let acc=0;tween(3,(k,dt)=>{if(!pietra.parent||!pietra.visible)return;const p=pietra.position;acc+=dt;
    for(let i=0;i<(FX?7:2);i++){const j=Math.random()*4|0,a=T*9+j*1.571+i,d=R(.3,.9),q=p.clone().add(V(Math.cos(a)*d,R(-.5,.5),Math.sin(a)*d));
      glow.emit({p:q,v:p.clone().sub(q).multiplyScalar(2.6).add(V(-Math.sin(a),0,Math.cos(a)).multiplyScalar(1.6)),life:.34,s0:.11,s1:.02,c:COL4[j],c1:0xfff0b0,a:1});}
    glow.emit({p:p.clone().add(rv(.06)),life:.22,s0:.75,s1:.2,c:0xffd060,c1:0xff7a10,a:.55});
    if(acc>.07&&FX){acc=0;saetta(p.clone(),p.clone().add(rv(R(.4,.8))),COL4[Math.random()*4|0],.12);flash(p,0xffc850,14);}});}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function botto(){const p=orcChest(),terra=V(p.x,.06,p.z);
  const l=$('lampo');l.classList.remove('on');void l.offsetWidth;l.classList.add('on');
  F.stella(p,4.6,0xfff4d0,.6);sfera(p,0xffe6b0,.2,1.5,.22,.8);
  const su=V(p.x,.35,p.z);
  for(let i=0;i<9;i++){const a=i/9*6.283+R(-.2,.2);wait(.06+R(0,.16)).then(()=>F.nuvola(su,V(Math.cos(a)*1.5,R(0,.25),Math.sin(a)*1.5),R(.38,.55),R(1.5,2)));}
  for(let i=0;i<6;i++){const a=i*1.05+R(-.3,.3);wait(.1+i*.03).then(()=>F.nuvola(p,V(Math.cos(a)*.75,R(.4,1.4),Math.sin(a)*.6),R(.45,.7),R(1.4,1.9),0xfff0b0,0xff8a2a));}
  F.nuvola(p,V(0,.6,0),1,1.5,0xfff6c8,0xffa030);
  for(let i=0;i<3;i++)wait(.14+i*.07).then(()=>F.spirale(V(p.x,.1,p.z),3.6+i*.35,2.5,1.25,1.25,.95,0xfff6c0,i%2?0xff2a00:0xff6a08,1.3,i*2.09));
  for(let i=0;i<2;i++)wait(.65+i*.12).then(()=>F.spirale(V(p.x,.3,p.z),3.8,1.6,2,1.2,.45,0xd9b8ff,0x6a3a8a,1.1,i*3.14+1));
  for(let i=0;i<4;i++)F.arco(terra,1.5+i*.45,.38-i*.05,0xfff8d0,COL4[i],.75+i*.14,{rz:i*1.57,ampio:5.2});
  for(let i=0;i<4;i++)wait(.05+i*.06).then(()=>F.arco(p,1.2+i*.2,.24,0xffffff,COL4[(i+1)%4],.6,{rx:R(-.6,.6),ry:R(-.6,.6),da:R(0,6)}));
  anello(terra,0xffd080,.3,6,.8,true);anello(terra,0xff7a20,.2,4,1.1,true);anello(p,0xfff0c0,.2,3.4,.55,false);
  for(let i=0;i<12;i++){const d=rv(1);d.y=Math.abs(d.y)+.15;d.normalize();const o=mesh(new THREE.ConeGeometry(.12,3.2,5,1,true),new THREE.MeshBasicMaterial({color:COL4[i%4],transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}),0,0,0);
    o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().negate());tween(.55,k=>{const s=.25+k*.9;o.scale.set(1-k*.6,s,1-k*.6);o.position.copy(p).addScaledVector(d,1.6*s);o.material.opacity=.8*(1-k);if(k>=1){scene.remove(o);o.geometry.dispose();o.material.dispose();}});}
  const q=FX?1:.35;
  for(let i=0;i<260*q;i++){const v=rv(R(2,11));v.y=Math.abs(v.y)*.9;glow.emit({p:p.clone().add(rv(R(0,.3))),v,g:-7,drag:2.2,life:R(.35,1.1),s0:R(.1,.3),s1:.02,c:i%3?0xffd060:COL4[i%4],c1:0xa01800,a:1});}
  for(let j=0;j<4;j++){const[x,z]=dirs[j];for(let i=0;i<40*q;i++)glow.emit({p:p.clone(),v:V(x*R(3,8)+R(-.7,.7),R(.5,3.5),z*R(3,8)+R(-.7,.7)),g:-6,drag:1.6,life:R(.5,1),s0:.2,s1:.03,c:COL4[j],c1:COL4[j],a:1});}
  for(let i=0;i<90*q;i++){const a=R(0,6.3),d=R(0,1.1);solid.emit({p:V(p.x+Math.cos(a)*d,R(.1,.9),p.z+Math.sin(a)*d),v:V(Math.cos(a)*R(.2,1.6),R(.8,2.6),Math.sin(a)*R(.2,1.6)),drag:1.2,life:R(1.1,2.6),s0:R(.2,.4),s1:R(.7,1.3),c:0x4a3430,c1:0x1c1418,a:.5});}
  const sasso=mat(0x6a5a52);for(let i=0;i<26*q;i++){const o=mesh(new THREE.DodecahedronGeometry(R(.05,.13),0),sasso,p.x+R(-.5,.5),R(.1,.5),p.z+R(-.5,.5));const v=rv(R(1.5,5));v.y=R(3,7);debris.push({o,v,w:rv(R(4,12))});}
  tween(2.2,(k,dt)=>{if(Math.random()<(1-k)*dt*90)glow.emit({p:V(p.x+R(-1.6,1.6),R(1.5,3.2),p.z+R(-1.2,1.2)),v:V(R(-.2,.2),R(-.9,-.3),R(-.2,.2)),life:R(.7,1.4),s0:.08,s1:.02,c:0xffb040,c1:0xff3000,a:1});});
  for(const b of props)if(!b.broken&&b.p.distanceTo(terra)<3)smash(b,terra,7);
  hitstop(.05);shake(.85);flash(p,0xffc060,90);}
function kill(power){slowT=1.15;hitstop(.18);if(!rag)startRagdoll(orc);rag.dead=true;rag.hole=null;rag.grav=-14;rag.t=0;burn=0;ragImpulse(dir(),power);msg(power>9?'SCARAVENTATO!':'SCONFITTO');}
const pelle=ch=>{const L=[];ch.inner.traverse(o=>{if(o.isBone)L.push(o);});return L;};
const copia=L=>L.map(o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}));
const posa=(L,a,b,k)=>L.forEach((o,i)=>{o.position.lerpVectors(a[i].p,b[i].p,k);o.quaternion.slerpQuaternions(a[i].q,b[i].q,k);o.scale.lerpVectors(a[i].s,b[i].s,k);});
const dolce=k=>k*k*(3-2*k);
async function getUp(){await wait(1.1);if(dead||!rag)return;const h=rag.pts[0].p,from=V(clamp(h.x,-3.5,3.5),0,clamp(h.z,-4,3));
  const L=pelle(orc);orc.root.updateMatrixWorld(true);const mondo=L.map(o=>o.matrixWorld.clone());
  endRagdoll();orc.mixer.stopAllAction();orc.cur=null;const base=copia(L);
  const campiona=n=>{posa(L,base,base,1);const a=orc.act[n];a.reset().play();orc.mixer.update(n==='Duck'?a.getClip().duration*.5:0);const s=copia(L);orc.mixer.stopAllAction();return s;};
  const giu=campiona('Duck'),su=campiona('Idle');posa(L,base,base,1);
  orc.root.position.copy(from);face(orc,WH);orc.root.updateMatrixWorld(true);
  L.forEach((o,i)=>{o.parent.updateWorldMatrix(true,false);o.parent.matrixWorld.clone().invert().multiply(mondo[i]).decompose(o.position,o.quaternion,o.scale);o.updateMatrixWorld(true);});
  const terra=copia(L);orc.posando=true;
  await tween(.7,k=>posa(L,terra,giu,dolce(k)));await tween(.45,k=>posa(L,giu,su,dolce(k)));
  orc.posando=false;orc.play('Idle',{fade:0});
  const d=from.distanceTo(OH);if(d>.15){await turn(orc,OH);orc.play('Walk');await tween(d/1.9,k=>orc.root.position.lerpVectors(from,OH,dolce(k)));orc.play('Idle');}await turn(orc,WH);}
async function react(n,big,color){const died=damage(n,big,color);
  if(died){kill(big?5+n*.14:3.2);return;}
  if(big){startRagdoll(orc);ragImpulse(dir(),3+n*.08);await getUp();}
  else{orc.play('HitReact',{once:true});const b=orc.root.position.clone(),d=dir();await tween(.25,k=>orc.root.position.copy(b).addScaledVector(d,Math.sin(k*Math.PI)*.35));orc.play('Idle');}}
function msg(t){const m=$('msg');m.textContent=t;m.classList.remove('on');void m.offsetWidth;m.classList.add('on');}

async function attack(){
  const big=Math.random()<.35,to=orc.root.position.clone().addScaledVector(dir(),-1.5);
  face(wiz,orc.root.position);wiz.play('Run_Weapon');await tween(.45,k=>wiz.root.position.lerpVectors(WH,to,k*k*(3-2*k)));
  const d=wiz.play('Staff_Attack',{once:true,speed:big?.9:1.15});if(big)msg('COLPO CRITICO');trailOn=true;
  await wait(d*.42);
  if(FX){const m=new THREE.Mesh(new THREE.RingGeometry(.75,1.05,32,1,.3,2.9),new THREE.MeshBasicMaterial({color:big?0xffd060:0xbfe0ff,transparent:true,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));
    m.position.copy(orcChest()).add(V(-.2,.1,.4));m.lookAt(camera.position);const r0=R(-.5,.5);scene.add(m);
    tween(big?.4:.28,k=>{m.scale.setScalar((big?1.5:1)*(.6+k*.6));m.rotation.z=r0-k*1.4;m.material.opacity=1-k*k;if(k>=1)scene.remove(m);});}
  const p=orcChest();hitstop(big?.16:.07);shake(big?.7:.3);snd('thud');snd('hit');flash(p,0xffe0a0,big?30:10);
  burst(p,big?40:16,0xffe9a8,big?7:4,.45,.14,{drag:3,g:-3,c1:0xff8a30});
  if(big){cracks(orc.root.position,1.5);for(const b of props){if(!b.broken&&b.p.distanceTo(orc.root.position)<2.6)smash(b,WH,6);}}
  const done=react(big?38+(Math.random()*6|0):16+(Math.random()*6|0),big);
  await wait(d*.28);trailOn=false;await wait(d*.27);wiz.play('Run_Weapon');turn(wiz,WH,.16);await tween(.45,k=>wiz.root.position.lerpVectors(to,WH,k*k*(3-2*k)));wiz.play('Idle_Weapon');turn(wiz,OH);await done;}

async function fire(){
  face(wiz,orc.root.position);const d=wiz.play('Spell1',{once:true,speed:1.1});snd('fire',.4);
  const hand=()=>wiz.bones.FistR.getWorldPosition(V());
  const ball=mesh(new THREE.IcosahedronGeometry(.18,0),new THREE.MeshBasicMaterial({color:0xffd27a}),0,0,0);
  await tween(d*.5,k=>{ball.position.copy(hand()).add(V(0,.35,0));ball.scale.setScalar(.2+k*1.3);fireFx(ball.position,1,.18);});
  const a=ball.position.clone(),b=orcChest();
  await tween(.42,k=>{ball.position.lerpVectors(a,b,k);ball.position.y+=Math.sin(k*Math.PI)*1.1;ball.rotation.x+=.3;fireFx(ball.position,3,.22);});
  scene.remove(ball);snd('fire');snd('thud');hitstop(.09);shake(.55);flash(b,0xff7a20,40);
  burst(b,50,0xffb040,6,.7,.2,{c1:0x8a1800,g:-5,drag:2.5});scorch(orc.root.position,1);
  burn=3;burnT=1.3;charred=Math.min(1,charred+.35);msg('BRUCIA!');
  await react(18,false,'#ff9a3c');wiz.play('Idle_Weapon');}
function fireFx(p,n,s){for(let i=0;i<n;i++){const q=p.clone().add(rv(R(0,.14)));(FX?glow:solid).emit({p:q,v:V(R(-.2,.2),R(.5,1.4),R(-.2,.2)),life:R(.2,.45),s0:s*R(.8,1.4),s1:.03,c:0xffa028,c1:0xc01800,a:.85});
  if(Math.random()<.18)solid.emit({p:q.clone().add(V(0,.2,0)),v:V(R(-.15,.15),R(.5,.9),R(-.15,.15)),life:R(.9,1.6),s0:.12,s1:.45,c:0x2a2428,a:.4});}}

async function hole(){
  const c=orc.root.position.clone().add(V(0,2.35,-.3)),w=wiz.root.position.clone(),o=orc.root.position.clone();
  const P=(x,y,z)=>V(x,y,z);faro.color.set(0xb9a0ff);bande(true);buio(1,.6);faro.position.copy(c).add(V(-1.5,2.6,2.2));faro.target.position.copy(o);contro.position.copy(w).add(V(1.3,1.9,.9));
  inquadra(w.clone().add(P(2.6,1,3.4)),w.clone().add(P(0,1.35,0)),6);tween(1.1,k=>{if(regia)regia.pos.copy(w).add(P(2.6-k*.8,1-k*.35,3.4-k*.9));});face(wiz,c);wiz.play('Spell2',{once:true,speed:.7});msg('IL CENTRO DEL MONDO');snd('hole');
  const g=new THREE.Group();g.position.copy(c);scene.add(g);
  mesh(new THREE.SphereGeometry(.55,20,14),new THREE.MeshBasicMaterial({color:0x000000}),0,0,0,g);
  const rim=mesh(new THREE.SphereGeometry(.62,20,14),new THREE.MeshBasicMaterial({color:0x8a5cff,side:THREE.BackSide}),0,0,0,g);
  const disk=mesh(new THREE.TorusGeometry(1,.09,6,40),new THREE.MeshBasicMaterial({color:0xffb45a}),0,0,0,g);disk.rotation.x=1.25;disk.scale.z=.3;
  const ring2=mesh(new THREE.TorusGeometry(1.32,.04,5,40),new THREE.MeshBasicMaterial({color:0x9a7aff}),0,0,0,g);ring2.rotation.x=1.25;
  zoomAt.copy(c).add(V(0,-1,0));
  await wait(.9);inquadra(P(1.8,1.3,6.8),o.clone().add(P(-.2,1.7,0)),3);
  const swirl=()=>{disk.rotation.z+=.14;ring2.rotation.z-=.09;for(let i=0;i<(FX?5:2);i++){const p=c.clone().add(V(R(-3,3),R(-2.1,.8),R(-3,3)));solid.emit({p,life:1.6,s0:.1,s1:.03,c:Math.random()<.5?0xb89cff:0xffc880,swirl:c});}};
  await tween(.9,k=>{g.scale.setScalar(Math.max(.01,k*(1+Math.sin(k*Math.PI)*.4)));zoom=0;swirl();});
  if(!rag)startRagdoll(orc);rag.hole=c;rag.grav=-1.5;ragImpulse(V(0,1,0),1.2);
  await tween(2.6,(k,dt)=>{const a=-.5+k*1.25;inquadra(P(c.x+Math.sin(a)*8.2,1.4+k*1.9,c.z+Math.cos(a)*8.2),o.clone().add(P(0,1.8,0)),5);g.scale.setScalar(1+Math.sin(T*18)*.05);swirl();shake(dt*.5);
    for(const b of props){const d=c.clone().sub(b.p),l=d.length();if(l<4.6){d.normalize();b.v.addScaledVector(d,dt*(18+k*10)*(1-l/6)).addScaledVector(V(-d.z,.35,d.x),dt*9);b.w.x+=dt*3;b.w.z+=dt*2;if(l<.9)b.v.addScaledVector(d,-dt*40);}}});
  const mezzo=c.clone().lerp(rag.pts[0].p,.5);inquadra(mezzo.clone().add(P(1,.4,7.5)),mezzo,9);
  await tween(.35,k=>{g.scale.setScalar(Math.max(.02,1-k));faro.angle=.75-k*.5;});faro.angle=.75;
  await wait(.18);
  scene.remove(g);hitstop(.14);shake(1);snd('thud');snd('hit');flash(c,0xc0a0ff,70);
  burst(c,90,0xd8c4ff,10,1,.2,{c1:0x5a2aff,g:-6,drag:2});burst(c,40,0xffd9a0,6,.9,.16);
  const sw=mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:0xd8c4ff,transparent:true,side:THREE.DoubleSide,depthWrite:false}),c.x,.08,c.z);sw.rotation.x=-Math.PI/2;
  tween(.6,k=>{sw.scale.setScalar(1+k*6);sw.material.opacity=1-k;if(k>=1)scene.remove(sw);});
  props.forEach((b,i)=>{if(b.broken)return;const d=b.p.clone().sub(c).normalize();b.v.addScaledVector(d,R(4,9));b.v.y+=R(1,4);if(i%2)smash(b,c,7);});cracks(c,2.2);
  scorch(c,1.5,0x130826);rag.hole=null;rag.grav=-14;
  $('lampo').classList.remove('on');void $('lampo').offsetWidth;$('lampo').classList.add('on');inquadra(P(4.2,3.6,9),o.clone().add(P(0,.8,0)),2.5);
  const died=damage(55,true,'#c9a8ff');if(died)kill(13);else{ragImpulse(dir(),7);}
  await wait(.9);buio(0,1.2);bande(false);libera();tween(1,k=>{zoom=.7*(1-k);});
  if(!died)await getUp();else await wait(1);
  wiz.play('Idle_Weapon');face(wiz,OH);}

/* ---------- mosse consegnate: adattatore ---------- */
const ANIM={Wave:'Spell1',Yes:'RecieveHit',Punch:'Punch'};
let uscita=null;
async function mossa(chiave,ev={}){
  const f=ZOLFO.mosse[chiave+':'+ev.k]||ZOLFO.mosse[chiave];if(!f)return;
  const messi=[],reazioni=[],mondo=(n,alto=0)=>wiz.bones[n].getWorldPosition(V()).add(V(0,alto,0));
  const nemico={root:orc.root,petto:orcChest,testa:()=>orc.bones.Head.getWorldPosition(V())};
  const ctx={THREE,effetti:FX,audio:AC,uscita,bersaglio:nemico,nemici:[nemico],
    eroe:{root:wiz.root,mano:()=>tip.getWorldPosition(V()),testa:()=>mondo('Head',.3),play:(n,o)=>wiz.play(ANIM[n]||n,o)},
    anima:(d,g)=>tween(d,g),bande,
    // le luci della finale vanno messe al loro posto prima di spegnere la stanza
    buio:(k,d)=>{if(k){const w=wiz.root.position,o=orc.root.position;faro.color.set(0xffd890);faro.position.copy(o).add(V(-1,5,2));faro.target.position.copy(o);contro.position.copy(w).add(V(1.3,2,1.1));}return buio(k,d);},
    regia:{eroe:()=>{const w=wiz.root.position;inquadra(w.clone().add(V(2.4,1,3.2)),w.clone().add(V(0,1.3,0)),6);},
      nemico:()=>{const o=orc.root.position;inquadra(o.clone().add(V(1.6,1.2,5)),o.clone().add(V(0,1.4,0)),5);},largo:()=>{const vista=()=>{const h=rag?rag.pts[0].p:orc.root.position,l=wiz.root.position.clone().lerp(h,.68).add(V(0,.7,0));return [l.clone().add(camBase.clone().sub(camLook).multiplyScalar(1.34)),l];};
        const[p,l]=vista();inquadra(p,l,4);const mia=regia;tween(3,()=>{if(regia===mia){const[a,b]=vista();mia.pos.copy(a);mia.look.copy(b);}});}},attendi:wait,scossa:shake,fermo:s=>hitstop(s*.5),bruciatura:scorch,crepe:cracks,
    lampo:(p,c,forza)=>flash(p,c,forza*20),
    aggiungi:o=>{scene.add(o);messi.push(o);if(chiave==='mitica'&&o.geometry?.type==='OctahedronGeometry')nascita(o);return o;},
    // le mosse usano g>0 = verso il basso, l'arena il contrario
    particelle:o=>(o.additiva&&FX?glow:solid).emit({...o,s0:o.s0*1.5,life:o.life*1.25,g:-(o.g||0)}),
    fiamme:(p,n,s)=>{for(let i=0;i<n;i++)fireFx(p.clone().add(rv(R(0,.25*s))),1,.22*s);},
    // numeri finti da arena di prova: nel gioco arriveranno dagli eventi
    impatto:()=>{if(chiave==='mitica'){botto();stato('g');stato('r',4);stato('v',3);stato('b',1);charred=Math.min(1,charred+.4);reazioni.push(react(40,true,'#ffd34d'));return;}if(chiave==='colpo')botta();for(const x of new Set(chiave==='scoppia'?'r':ev.k||''))if(chiave!=='reagente')stato(x);if(chiave!=='reagente')reazioni.push(react(chiave==='scoppia'?13:(ev.k||'').length===3?36:12,(ev.k||'').length===3));}};
  face(wiz,orc.root.position);ferma=chiave!=='mitica';
  if(chiave==='reagente')goccia(ev.k);
  try{await f(ctx,ev);await Promise.all(reazioni);}finally{ferma=false;libera();bande(false);if(faro.intensity>1)buio(0,.5);for(const o of messi){scene.remove(o);o.traverse(x=>{x.geometry?.dispose();x.material?.dispose();});}wiz.play('Idle_Weapon');face(wiz,OH);}
}
function goccia(k){const c={r:0xff9a2e,g:0xffe45c,b:0x98c3ec,v:0xa7cf55}[k],m=mesh(new THREE.SphereGeometry(.11,12,10),new THREE.MeshBasicMaterial({color:c}),0,0,0);
  const a=tip.getWorldPosition(V()).add(V(.3,0,0));
  tween(.5,t=>{m.position.set(a.x,a.y+(.06-a.y)*t*t,a.z);m.scale.set(1-t*.3,1+t*.9,1-t*.3);if(t>=1){scene.remove(m);burst(V(a.x,.08,a.z),22,c,2.4,.6,.13,{up:true,g:-7});scorch(a,.3,c);snd('hit',.5);}});}
function botta(){F.stella(orcChest(),1.8,0xffffff,.28);const p=orcChest(),m=mesh(new THREE.RingGeometry(.35,.55,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthTest:false,depthWrite:false}),p.x,p.y,p.z);
  m.lookAt(camera.position);tween(.3,k=>{m.scale.setScalar(.5+k*1.8);m.material.opacity=1-k;if(k>=1)scene.remove(m);});
  burst(p,26,0xffffff,5,.45,.13,{drag:3,g:-3});hitstop(.08);shake(.4);flash(p,0xffffff,18);snd('thud');}
async function run(f){if(busy||dead)return;busy=true;hud();try{await f();}catch(e){console.error(e);}busy=false;hud();}
function newEnemy(){tasks=[];libera();bande(false);faro.intensity=0;contro.intensity=0;tinta=0;gelato=0;scosso=0;togli();endRagdoll();orc.posando=false;hp=100;dead=false;busy=false;burn=0;charred=0;zoom=0;slowT=0;cine=0;trailOn=false;trailL.length=0;hemi.intensity=1.35;sun.intensity=2.2;
  for(const m of marks.splice(0))scene.remove(m);resetProps();
  orc.root.position.copy(OH);face(orc,WH);orc.mixer.stopAllAction();orc.cur=null;orc.play('Idle');wiz.root.position.copy(WH);face(wiz,OH);wiz.play('Idle_Weapon');hud();}

/* ---------- ciclo ---------- */
let last=performance.now(),fc=0,ft=0;
function frame(now){requestAnimationFrame(frame);const real=Math.min(.05,(now-last)/1000);fc++;ft+=(now-last)/1000;last=now;
  if(ft>.5){$('fps').textContent=Math.round(fc/ft)+' fps';fc=0;ft=0;}
  step(real);renderer.render(scene,camera);}
function step(real){
  let dt=real;if(stop>0){stop-=real;dt=0;}else if(slowT>0){slowT-=real;dt=real*.35;}T+=dt;
  cine+=((slowT>0?1:0)-cine)*Math.min(1,real*(slowT>0?7:2.5));if(cine>.01&&rag)zoomAt.copy(rag.pts[0].p);
  for(const t of tasks.slice()){t.t+=dt;const k=Math.min(1,t.t/t.d);t.f(k,dt);if(k>=1){const i=tasks.indexOf(t);if(i>=0){tasks.splice(i,1);t.res();}}}
  wiz.mixer.update(dt);if(rag)ragStep(dt);else if(!orc.posando)orc.mixer.update(dt);
  for(const b of props){if(b.broken)continue;if(b.cool)b.cool=Math.max(0,b.cool-dt*2);b.v.y-=12*dt;b.p.addScaledVector(b.v,dt);const floor=b.o.children.length&&b.r*.9;bounds(b.p,b.r*.8,b.v);
    if(b.p.y<floor){if(b.v.y<-5.5){smash(b,V(b.p.x,0,b.p.z+.2),3);continue;}b.p.y=floor;if(b.v.y<0)b.v.y*=-.25;b.v.x*=1-5*dt;b.v.z*=1-5*dt;b.w.multiplyScalar(1-6*dt);}
    for(const o of props){if(o===b||o.broken)continue;const d=b.p.clone().sub(o.p),l=d.length(),m=(b.r+o.r)*.85;if(l<m&&l>1e-4&&b.v.lengthSq()+o.v.lengthSq()>.4){d.divideScalar(l);b.v.addScaledVector(d,(m-l)*6);o.v.addScaledVector(d,-(m-l)*6);}}
    b.o.position.copy(b.p);b.o.rotation.x+=b.w.x*dt;b.o.rotation.z+=b.w.z*dt;}
  // bruciatura
  if(charred>0&&dt){const e=orc.bones;const pts=rag?rag.pts.map(q=>q.p):['Torso','Head','LowerArmL','LowerArmR','LowerLegL','LowerLegR'].map(n=>e[n].getWorldPosition(V()));
    if(burn>0){for(let i=0;i<(FX?4:2);i++)fireFx(pts[Math.random()*pts.length|0].clone().add(rv(.25)),2,.3);burnT-=dt;if(burnT<=0&&!busy){burnT=1.5;burn--;const p=orcChest();if(damage(6,false,'#ff9a3c'))kill(2);}}
    else if(Math.random()<dt*14)solid.emit({p:pts[Math.random()*pts.length|0],v:V(0,R(.4,.8),0),life:R(1,1.8),s0:.1,s1:.4,c:0x3a3438,a:.35});}
  const k=1-charred*.7;malanni(dt);if(quale){tintC.lerp(new THREE.Color(TINTA[quale]),Math.min(1,dt*5));tinta+=(.65-tinta)*Math.min(1,dt*4);}else tinta*=Math.max(0,1-dt*2);for(const m of orc.mats){m.color.setScalar(1).lerp(tintC,tinta*.75).multiplyScalar(k);m.emissive.copy(tintC).multiplyScalar(tinta*.22);}
  orc.mixer.timeScale=attivi.has('b')?.55:1;
  if(scosso>0){scosso-=dt;orc.inner.position.x=scosso>0&&!rag?R(-.09,.09):0;}
  for(const[x,y,z]of TORCH)if(Math.random()<dt*30)fireFx(V(x,y,z),1,.16);
  solid.step(dt);glow.step(dt);debrisStep(dt);spin&&spin();wiz.root.updateMatrixWorld(true);cloth&&cloth(dt);tip&&trailStep(dt,tip.getWorldPosition(V()),wiz.bones.FistR.getWorldPosition(V()));
  torchL.forEach((l,i)=>l.intensity=14+Math.sin(T*11+i*2)*2+Math.sin(T*23+i)*1.5);
  const sp=rag?rag.pts[0].p:orc.root.position;orc.shadow.position.set(sp.x,.02,sp.z);wiz.shadow.position.set(wiz.root.position.x,.02,wiz.root.position.z);
  flashI*=Math.exp(-real*9);flashL.intensity=flashI;
  trauma=Math.max(0,trauma-real*1.5);const s=trauma*trauma*.35;
  follow+=((rag&&!ferma?clamp(rag.pts[0].p.x-.6,-1.6,1.8)*.45:0)-follow)*Math.min(1,real*3);const zz=Math.max(zoom,ferma?0:cine*.72),look=camLook.clone().lerp(zoomAt,Math.max(zoom*.6,ferma?0:cine*.8));look.x+=follow;const pos=camBase.clone().lerp(zoomAt.clone().add(camBase.clone().sub(camLook).multiplyScalar(.82)),zz);
  const tp=regia?regia.pos:pos,tl=regia?regia.look:look,voluto=regia?regia.rate:4;passo+=(voluto-passo)*Math.min(1,real*5);const s2=primo?1:1-Math.exp(-real*passo*1.7);
  if(primo){occhioP.copy(tp);miraP.copy(tl);}primo=false;occhioP.lerp(tp,s2);miraP.lerp(tl,s2);occhio.lerp(occhioP,s2);mira.lerp(miraP,s2);
  if(faro.intensity>1)faro.shadow.needsUpdate=true;
  camera.position.copy(occhio).add(V(Math.sin(now()*71)*s,Math.sin(now()*93)*s,0));camera.lookAt(mira);}
const now=()=>performance.now()/1000;

(async()=>{
  wiz=await load(WIZ,1.95,astro);orc=await load(ORC,2.35);
  // cappello da astrologo
  { const h=new THREE.Group(), blue=mat(0x1c2a78), gold=new THREE.MeshBasicMaterial({color:0xffd46a});
    mesh(new THREE.CylinderGeometry(.37,.37,.05,14),blue,0,0,0,h);mesh(new THREE.ConeGeometry(.3,.8,10),blue,0,.4,0,h);mesh(new THREE.TorusGeometry(.29,.035,5,16),gold,0,.07,0,h).rotation.x=Math.PI/2;
    for(const[a,y,r]of[[0,.25,.23],[2.2,.4,.17],[4.1,.22,.235]])mesh(new THREE.OctahedronGeometry(.06),gold,Math.sin(a)*r,y,Math.cos(a)*r,h);
    const head=wiz.bones.Head;wiz.root.updateMatrixWorld(true);const hb=new THREE.Box3();wiz.inner.traverse(o=>{if(o.isMesh&&o.name!=='Wizard_Staff'){hb.union(new THREE.Box3().setFromObject(o,true));}});
    scene.add(h);h.position.set(wiz.root.position.x,hb.max.y-.16,wiz.root.position.z);head.attach(h);}
  resize();newEnemy();
  // astrolabio in cima al bastone
  const astrolabe=new THREE.Group(), gold=new THREE.MeshBasicMaterial({color:0xffd46a});
  const rings=[0,1,2].map(i=>mesh(new THREE.TorusGeometry(.2-i*.04,.012,5,28),gold,0,0,0,astrolabe));
  mesh(new THREE.IcosahedronGeometry(.065,1),new THREE.MeshBasicMaterial({color:0x8fe8ff}),0,0,0,astrolabe);
  wiz.mixer.update(0);wiz.root.updateMatrixWorld(true);
  const staff=wiz.inner.getObjectByName('Wizard_Staff');const sb=new THREE.Box3().setFromObject(staff,true);
  astrolabe.position.set((sb.min.x+sb.max.x)/2,sb.max.y+.05,(sb.min.z+sb.max.z)/2);scene.add(astrolabe);staff.attach(astrolabe);tip=astrolabe;
  spin=()=>rings.forEach((r,i)=>r.rotation.set(T*(1+i*.6),T*(.7+i*.4),i));
  // mantello stellato
  const cv=document.createElement('canvas');cv.width=128;cv.height=192;const x=cv.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,192);gr.addColorStop(0,'#16205e');gr.addColorStop(1,'#2a1458');x.fillStyle=gr;x.fillRect(0,0,128,192);
  const star=(cx,cy,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.fill();};
  x.fillStyle='#ffd46a';star(64,62,17);for(const[a,c,r]of[[26,30,6],[102,40,7],[34,112,8],[96,106,5],[66,146,9],[22,160,5],[108,164,7]])star(a,c,r);
  x.strokeStyle='#ffd46a';x.lineWidth=2;x.beginPath();x.arc(64,62,28,0,7);x.stroke();x.fillRect(0,182,128,10);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const cg=new THREE.PlaneGeometry(1,1,6,9),cape=new THREE.Mesh(cg,new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide}));cape.castShadow=true;cape.frustumCulled=false;scene.add(cape);
  const base=cg.attributes.position.array.slice(),prev=V().copy(wiz.root.position);let wind=0;
  cloth=dt=>{const p=cg.attributes.position,yaw=wiz.root.rotation.y,back=V(-Math.sin(yaw),0,-Math.cos(yaw)),side=V(Math.cos(yaw),0,-Math.sin(yaw));
    const top=wiz.bones.Neck.getWorldPosition(V()),sp=dt?prev.distanceTo(wiz.root.position)/dt:0;prev.copy(wiz.root.position);wind+=(Math.min(1,sp/4)-wind)*Math.min(1,dt*6);
    for(let i=0;i<p.count;i++){const u=base[i*3],k=.5-base[i*3+1],wave=Math.sin(T*(3+wind*9)-k*5+u*3)*(.025+wind*.08)*k;
      const q=top.clone().addScaledVector(side,u*(.46+k*.42)).addScaledVector(back,.25+k*(.22+wind*.6)+wave-u*u*k*.25);q.y-=.06+k*(1.12-wind*.35);p.setXYZ(i,q.x,Math.max(.04,q.y),q.z);}
    p.needsUpdate=true;cg.computeVertexNormals();};
  $('load').remove();
  const unlock=()=>{if(!AC)try{AC=new AudioContext();uscita=AC.createGain();uscita.connect(AC.destination);}catch(e){}};
  for(const[id,f]of[['a',attack],['f',fire],['h',hole]])$(id).onclick=()=>{unlock();run(f);};
  for(const[id,c,ev]of[['z1','ricetta',{k:'r'}],['z2','ricetta',{k:'rrr'}],['z3','ricetta',{k:'gb'}],['z4','scoppia',{}],['z5','colpo',{}],['z6','reagente',{k:'b'}]])$(id).onclick=()=>{unlock();run(()=>mossa(c,ev));};
  $('z7').hidden=!ZOLFO.mosse.mitica;$('z7').onclick=()=>{unlock();run(()=>mossa('mitica'));};
  $('n').onclick=newEnemy;$('e').onclick=()=>{FX=!FX;$('e').textContent='Effetti: '+(FX?'sì':'no');};
  window.__t={step:(s)=>{for(let i=0;i<s*30;i++){step(1/30);}renderer.render(scene,camera);},run:(id)=>$(id).click(),info:()=>({hp,busy,dead,tri:renderer.info.render.triangles,calls:renderer.info.render.calls}),freeze:()=>{requestAnimationFrame=()=>0;}};
  requestAnimationFrame(frame);
})().catch(e=>{$('load').textContent='Errore: '+e.message;console.error(e);});
