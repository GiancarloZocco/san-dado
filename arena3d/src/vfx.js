// Forme disegnate: lampo a stella, scie a mezzaluna, nuvole tonde che si consumano
import * as THREE from 'three';
export function vfx(scene,tween){
  const R=(a,b)=>a+Math.random()*(b-a),fuori=k=>1-Math.pow(1-k,4),molla=k=>1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);
  const via=o=>{scene.remove(o);o.geometry?.dispose?.();o.material.dispose();};
  // stella
  const cv=document.createElement('canvas');cv.width=cv.height=256;{const x=cv.getContext('2d');x.translate(128,128);
    const g=x.createRadialGradient(0,0,0,0,0,60);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,60,0,7);x.fill();
    x.fillStyle='#fff';for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4+.2);const l=i%2?70:126;x.beginPath();x.moveTo(0,-7);x.lineTo(l,0);x.lineTo(0,7);x.fill();x.restore();}}
  const tStella=new THREE.CanvasTexture(cv);tStella.colorSpace=THREE.SRGBColorSpace;
  function stella(p,s,col=0xffffff,d=.32){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tStella,color:col,transparent:true,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false}));
    o.position.copy(p);scene.add(o);const a=R(0,6);tween(d,k=>{o.scale.setScalar(s*(k<.25?fuori(k*4):1-Math.pow((k-.25)/.75,2)));o.material.rotation=a+k*.5;if(k>=1){scene.remove(o);o.material.dispose();}});}
  // mezzaluna: un nastro ad arco con la testa che corre e la coda che la insegue
  const vsArco='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const fsArco=`varying vec2 u;uniform vec3 c1,c2;uniform float t;void main(){
    float testa=t*1.7,coda=testa-.75;if(u.x>testa||u.x<coda)discard;
    float q=(u.x-coda)/.75;float mezzo=1.-abs(u.y-.5)*2.;float spess=q*sin(min(u.x,1.)*3.14159);
    if(mezzo<1.-spess)discard;float nucleo=smoothstep(.45,.95,mezzo*q);
    gl_FragColor=vec4(mix(c2,c1,nucleo),smoothstep(0.,.35,q)*(1.-smoothstep(.75,1.,t)));
    #include <colorspace_fragment>
  }`;
  function arco(p,raggio,larghezza,c1,c2,d,{rx=-Math.PI/2,ry=0,rz=0,da=0,ampio=4.6,segui=null}={}){
    const n=48,pos=[],uv=[],ind=[];
    for(let i=0;i<=n;i++){const u=i/n,a=da+u*ampio;for(const[v,r]of[[0,raggio-larghezza/2],[1,raggio+larghezza/2]]){pos.push(Math.cos(a)*r,Math.sin(a)*r,0);uv.push(u,v);}if(i<n){const b=i*2;ind.push(b,b+1,b+2,b+1,b+3,b+2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ind);
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vsArco,fragmentShader:fsArco,uniforms:{c1:{value:new THREE.Color(c1)},c2:{value:new THREE.Color(c2)},t:{value:0}},transparent:true,side:THREE.DoubleSide,depthWrite:false}));
    o.position.copy(p);o.rotation.set(rx,ry,rz);o.frustumCulled=false;scene.add(o);
    tween(d,k=>{o.material.uniforms.t.value=k;o.scale.setScalar(.8+.3*fuori(k));if(segui)o.position.copy(segui.position);if(k>=1)via(o);});}
  // nuvole: palle bitorzolute a due toni che si consumano a chiazze
  const rumore=`float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float rum(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const vsN=rumore+'varying vec3 n,q;uniform float seme,t;void main(){float b=rum(position*2.6+seme+t*1.3);q=position*3.+seme;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+(b-.5)*.75),1.);}';
  const fsN=rumore+`varying vec3 n,q;uniform vec3 chiaro,scuro,freddo;uniform float t;void main(){
    float mangia=smoothstep(.42,1.,t)*1.08;float r=rum(q)*.65+rum(q*2.3)*.35;if(r<mangia)discard;
    float luce=dot(n,normalize(vec3(-.3,.8,.5)));vec3 c=luce>.35?chiaro:scuro;c=mix(c,freddo*(luce>.35?1.:.55),smoothstep(.12,.6,t));
    if(r<mangia+.07&&t>.42)c=chiaro*1.4;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;
  const palla=new THREE.IcosahedronGeometry(1,4);
  function nuvola(p,dir,dim,d,chiaro=0xffe08a,scuro=0xff6a1e,freddo=0x5a3550){
    const o=new THREE.Mesh(palla,new THREE.ShaderMaterial({vertexShader:vsN,fragmentShader:fsN,uniforms:{seme:{value:R(0,40)},t:{value:0},chiaro:{value:new THREE.Color(chiaro)},scuro:{value:new THREE.Color(scuro)},freddo:{value:new THREE.Color(freddo)}}}));
    o.position.copy(p);o.frustumCulled=false;scene.add(o);
    tween(d,k=>{o.material.uniforms.t.value=k;const a=fuori(Math.min(1,k*1.7));o.position.copy(p).addScaledVector(dir,a);o.position.y+=k*k*.7;o.scale.setScalar(Math.max(.01,dim*molla(Math.min(1,k*2.2))));if(k>=1){scene.remove(o);o.material.dispose();}});}
  // scia di fuoco che sale a spirale: nastro a elica con la testa che corre e il bordo a fiammate
  const fsSpira=rumore+`varying vec2 u;uniform vec3 c1,c2;uniform float t,seme;void main(){
    float testa=t*1.75,coda=testa-.7;if(u.x>testa||u.x<coda)discard;
    float q=(u.x-coda)/.7;float r=rum(vec3(u.x*34.-t*18.,u.y*4.,seme));
    float spess=q*(.1+r*1.6)*smoothstep(0.,.12,u.x)*(1.-smoothstep(.85,1.,u.x));float mezzo=1.-abs(u.y-.5)*2.;
    if(mezzo<1.-spess)discard;float nucleo=smoothstep(.55,.9,mezzo*(.4+q*.7));
    gl_FragColor=vec4(mix(c2,c1,nucleo),(1.-smoothstep(.72,1.,t)));
    #include <colorspace_fragment>
  }`;
  function spirale(base,alto,r0,r1,giri,largo,c1,c2,d,da=0){
    const n=96,pos=[],uv=[],ind=[];
    for(let i=0;i<=n;i++){const u=i/n,a=da+u*giri*6.283,r=r0+(r1-r0)*u,y=alto*u,l=largo*(1-u*.45);
      for(const[w,s]of[[0,-1],[1,1]]){const rr=r+s*l*.22;pos.push(Math.cos(a)*rr,y+s*l*.5,Math.sin(a)*rr);uv.push(u,w);}
      if(i<n){const b=i*2;ind.push(b,b+1,b+2,b+1,b+3,b+2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ind);
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:vsArco,fragmentShader:fsSpira,uniforms:{c1:{value:new THREE.Color(c1)},c2:{value:new THREE.Color(c2)},t:{value:0},seme:{value:R(0,40)}},transparent:true,side:THREE.DoubleSide,depthWrite:false}));
    o.position.copy(base);o.frustumCulled=false;scene.add(o);
    tween(d,k=>{o.material.uniforms.t.value=k;o.rotation.y=-k*2.5;if(k>=1)via(o);});}
  return {stella,arco,nuvola,spirale};
}
