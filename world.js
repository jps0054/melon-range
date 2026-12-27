// The place: photographed field, ground, grass, trees, stands
import * as T from 'three';
export const U0=.385, EL=13*Math.PI/180, AZ=(.605-U0)*2*Math.PI;
export const SUN=new T.Vector3(Math.sin(AZ)*Math.cos(EL),Math.sin(EL),-Math.cos(AZ)*Math.cos(EL));
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const H=(x,z)=>{const d=-z;return 20*Math.exp(-(x*x+z*z)/1444)+1.6*Math.sin(x*.021+1.3)*Math.sin(d*.017+.4)+.8*Math.sin(x*.05-d*.03)+9*ss(380,640,d)};
export const EYE=new T.Vector3(0,H(0,0)+1.65,0);
const GL=`
uniform sampler2D tP;uniform vec3 uEye;
float H(vec2 p){float d=-p.y;return 20.*exp(-dot(p,p)/1444.)+1.6*sin(p.x*.021+1.3)*sin(d*.017+.4)+.8*sin(p.x*.05-d*.03)+9.*smoothstep(380.,640.,d);}
vec2 duv(vec3 d){return vec2(${U0}+atan(d.x,-d.z)/6.2831853,.5+asin(clamp(d.y,-1.,1.))/3.14159265);}
vec3 gcol(vec3 w){vec2 q=duv(normalize(w-uEye));float e=.5-q.y;return textureLod(tP,vec2(q.x,.5-(.035+e*.9)),3.6).rgb*vec3(1.16,1.22,1.12);}
float fogf(float d){return clamp(1.-exp(-d*d*2.6e-6)+smoothstep(470.,640.,d),0.,1.);}
vec3 mist(vec3 w){vec2 q=duv(normalize(w-cameraPosition));return textureLod(tP,q,2.5).rgb;}`;
export const U={tP:{value:null},uEye:{value:EYE},tG:{value:null},uT:{value:0},uC:{value:new T.Vector2()},uS:{value:new T.Vector2(70,130)},uPx:{value:.001},uW:{value:0},uClr:{value:Array.from({length:10},()=>new T.Vector3(0,0,-1))},uSc:{value:0},uG:{value:1}};
const lit=u=>({...T.UniformsUtils.clone(T.UniformsLib.lights),...u});

export function sky(){
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,uI:{value:new T.Matrix4()},uV:{value:new T.Matrix4()}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`varying vec2 v;uniform mat4 uI,uV;uniform float uSc,uT;${GL}
  vec3 bic(vec2 uv){vec2 s=vec2(4096.,2048.),p=uv*s-.5,f=fract(p);p=floor(p);vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,c=(p-.5+w1/a)/s+0./s,d=(p+1.5+w3/b)/s;c+=0./s;
   return (textureLod(tP,vec2(c.x,c.y),0.).rgb*a.x*a.y+textureLod(tP,vec2(d.x,c.y),0.).rgb*b.x*a.y+textureLod(tP,vec2(c.x,d.y),0.).rgb*a.x*b.y+textureLod(tP,d,0.).rgb*b.x*b.y);}
  void main(){vec4 q=uI*vec4(v,1.,1.);vec3 d=normalize((uV*vec4(q.xyz/q.w,0.)).xyz);vec2 uv=duv(d);
   vec3 c=uSc>.5?bic(uv):mix(bic(uv),textureLod(tP,uv,0.).rgb,.55);
   c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-10;
  o.onBeforeRender=(r,s,c)=>{m.uniforms.uI.value.copy(c.projectionMatrixInverse);m.uniforms.uV.value.copy(c.matrixWorld)};return o}

export function ground(){
  const R=300,A=200,p=[],ix=[];
  for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const r=660*(i/R)**1.7,a=(j/A-.5)*2.9,x=Math.sin(a)*r,z=-Math.cos(a)*r;p.push(x,H(x,z),z);if(i<R&&j<A){const k=i*(A+1)+j;ix.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);
  const m=new T.ShaderMaterial({lights:true,uniforms:lit(U),side:T.DoubleSide,
  vertexShader:`varying vec3 vW;\n#include <common>\n#include <shadowmap_pars_vertex>\nvoid main(){vec3 transformedNormal=normalMatrix*normal;vec4 worldPosition=vec4(position,1.);vW=position;\n#include <shadowmap_vertex>\ngl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
  fragmentShader:`varying vec3 vW;uniform sampler2D tG;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n${GL}
  void main(){float d=distance(vW,cameraPosition);vec3 b=gcol(vW);vec2 p=vW.xz;
   vec3 mu=vec3(.29,.47,.10);vec3 a=texture2D(tG,p*.23).rgb/mu,c=texture2D(tG,mat2(.8,.6,-.6,.8)*p*.047).rgb/mu;
   float l=dot(a,vec3(.3,.6,.1))*.75+dot(c,vec3(.3,.6,.1))*.35;
   l*=.72+.28*dot(texture2D(tG,p*.0113).rgb,vec3(1.03,1.27,1.));
   float cl=sin(p.x*.31+sin(p.y*.23)*2.)*sin(p.y*.27+sin(p.x*.19)*2.);
   vec3 k=b*mix(1.,l,.85)*(1.+.13*cl);k*=mix(vec3(1.),vec3(1.12,1.02,.8),smoothstep(-.2,.9,cl)*.6);
   k*=mix(vec3(.40,.47,.60),vec3(1.06),getShadowMask());
   gl_FragColor=vec4(mix(k,mist(vW),fogf(d)),1.);}`});
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;return o}

export function grass(N){
  const B=7,pos=[],inf=[],ix=[];let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let b=0;b<B;b++){const a=rnd()*6.28,r=.03+rnd()*.13,ox=Math.cos(a)*r,oz=Math.sin(a)*r,f=rnd()*6.28,h=.55+rnd()*.45,l=.15+rnd()*.5,k=pos.length/3;
    for(const[t,w]of[[0,1],[0,-1],[.55,.8],[.55,-.8],[1,0]]){pos.push(ox+Math.cos(a)*l*t*t*.35,h*t,oz+Math.sin(a)*l*t*t*.35);inf.push(Math.cos(f)*w,Math.sin(f)*w,t)}
    ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  const g=new T.InstancedBufferGeometry();g.instanceCount=N;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aI',new T.Float32BufferAttribute(inf,3));g.setIndex(ix);
  const o=new Float32Array(N*4);for(let i=0;i<N*4;i++)o[i]=rnd();g.setAttribute('aR',new T.InstancedBufferAttribute(o,4));
  const m=new T.ShaderMaterial({lights:true,side:T.DoubleSide,uniforms:lit(U),
  vertexShader:`attribute vec3 aI;attribute vec4 aR;uniform vec2 uC,uS;uniform float uT,uPx,uW;uniform vec3 uClr[10];varying vec3 vC,vW;\n#include <common>\n#include <shadowmap_pars_vertex>\n${GL}
  void main(){vec2 p=uC+mod(aR.xy*uS-uC+uS*.5,uS)-uS*.5;vec2 q=abs(p-uC)/(uS*.5);float s=1.-smoothstep(.7,1.,max(q.x,q.y));
   for(int i=0;i<10;i++){if(uClr[i].z>0.)s*=mix(.3,1.,smoothstep(uClr[i].z*.5,uClr[i].z,distance(p,uClr[i].xy)));}
   float cl=sin(p.x*.31+sin(p.y*.23)*2.)*sin(p.y*.27+sin(p.x*.19)*2.);
   float hh=s*(.13+.22*aR.z*aR.z+.10*max(cl,0.));float a=aR.w*6.2831;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec3 b=vec3(p.x,H(p),p.y);float d=distance(b,cameraPosition);float w=max(.005,uPx*d*.55)*s;
   vec3 o=vec3(R*position.xz*(.7+aR.z)+R*aI.xy*w,position.y*hh);
   float t=aI.z;vec2 wd=vec2(.05+uW*.02,.02)*(sin(uT*1.7+p.x*.35+p.y*.21)+.6*sin(uT*3.1+aR.x*40.)*.6+uW*.25)*t*t*hh*3.;
   vW=vec3(b.x+o.x+wd.x,b.y+o.z-.01,b.z+o.y+wd.y);
   vec3 c=gcol(b);vec3 dry=vec3(1.22,1.04,.68),grn=vec3(.86,1.04,.78);
   vC=c*mix(grn,dry,clamp(aR.w*.8+cl*.3,0.,1.))*mix(.45,1.55+.35*aR.x,t);
   vec3 transformedNormal=vec3(0.,1.,0.);vec4 worldPosition=vec4(vW,1.);\n#include <shadowmap_vertex>\ngl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
  fragmentShader:`varying vec3 vC,vW;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n${GL}
  void main(){vec3 k=vC*mix(vec3(.42,.48,.6),vec3(1.05),getShadowMask());gl_FragColor=vec4(mix(k,mist(vW),fogf(distance(vW,cameraPosition))),1.);}`});
  const e=new T.Mesh(g,m);e.frustumCulled=false;e.receiveShadow=true;return e}

const un=(s,A,o,n)=>new A(s,o,n);
export function trees(scene,js,tx){
  const bin=Uint8Array.from(atob(js.data),c=>c.charCodeAt(0)).buffer;
  const geo=q=>{const g=new T.BufferGeometry(),P=un(bin,Int16Array,q.p,q.nv*3),N=un(bin,Int8Array,q.n,q.nv*3),V=un(bin,Int16Array,q.uv,q.nv*2);
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P,x=>x/32767*q.m),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(N,x=>x/127),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(V,x=>x/32767*q.um),2));g.setIndex(new T.BufferAttribute(un(bin,Uint16Array,q.i,q.ni),1));return g};
  // species, x, distance, height
  const L=[[0,-34,150,11],[1,62,176,12],[0,-92,232,14],[2,-104,262,15],[1,-60,330,13],[0,96,262,13],[2,118,300,16],[2,126,288,13],[1,-150,360,15],[2,-128,395,17],[0,58,408,13],[1,20,520,14],[2,-40,505,16],[2,-52,520,13],[0,150,440,15],[1,-190,470,16],[2,92,500,17],[0,-95,480,13],
    [3,-26,146,1.7],[3,20,196,1.5],[3,-22,268,2],[3,38,300,1.8],[3,-70,226,2.2],[3,12,345,1.7],[3,-30,410,2.2],[3,44,398,2.3],[3,70,184,1.8],[3,-8,470,2.4],[3,84,340,2.4]];
  const tint=['#e8c05a','#dba543','#a5b57c','#b4ba68'],leaf=['oak','ash','pine','ash'];
  js.meta.forEach((m,s)=>{const it=L.filter(t=>t[0]==s),bm=new T.MeshStandardMaterial({map:tx['bark_'+(s==2?'pine':'oak')],roughness:1,color:'#b0a596'}),
    lm=new T.MeshStandardMaterial({map:tx['leaf_'+leaf[s]],alphaTest:.16,side:T.DoubleSide,roughness:.85,color:tint[s],emissive:tint[s],emissiveMap:tx['leaf_'+leaf[s]],emissiveIntensity:.3});
    for(const[q,mt]of[[m.branches,bm],[m.leaves,lm]]){const g=geo(q);const o=new T.InstancedMesh(g,mt,it.length),M=new T.Matrix4();
      it.forEach((t,i)=>{const k=t[3]*(s==3?1.25:1.4)/m.leaves.h;M.compose(new T.Vector3(t[1],H(t[1],-t[2])-.05,-t[2]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i*2.4+s),new T.Vector3(k,k,k));o.setMatrixAt(i,M)});
      o.castShadow=o.receiveShadow=true;scene.add(o)}})}

// ---------- stands ----------
let M;
export function mats(tx){M={wood:new T.MeshStandardMaterial({map:tx.wood,roughness:.85,bumpMap:tx.wood,bumpScale:2}),bark:new T.MeshStandardMaterial({map:tx.bark_oak,normalMap:tx.bark_n,roughness:1,color:'#cbb9a4'}),
  end:new T.MeshStandardMaterial({color:'#b98f60',roughness:.9}),hay:new T.MeshStandardMaterial({map:tx.hay,roughness:1,bumpMap:tx.hay,bumpScale:5}),straw:new T.MeshStandardMaterial({color:'#cfa95a',roughness:1,side:T.DoubleSide}),rope:new T.MeshStandardMaterial({color:'#8d7450',roughness:1})};
  // tree-ring end grain
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b9925f';x.fillRect(0,0,128,128);for(let r=62;r>2;r-=2.5+Math.random()*2){x.strokeStyle=`rgba(90,58,28,${.25+Math.random()*.4})`;x.lineWidth=1+Math.random();x.beginPath();x.ellipse(64+Math.random(),64,r,r*.97,0,0,7);x.stroke()}
  x.strokeStyle='#4a2f1888';x.beginPath();x.moveTo(64,64);x.lineTo(118,40);x.moveTo(64,64);x.lineTo(20,90);x.stroke();M.end.map=new T.CanvasTexture(c);M.end.map.colorSpace=T.SRGBColorSpace;M.end.color.set('#d8c3a4')}
const sh=o=>{o.castShadow=o.receiveShadow=true;return o};
export function plank(w,h,d){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,s=[w,h,d],L=s.indexOf(Math.max(...s)),row=Math.floor(Math.random()*8)/8+.008,o=Math.random();
  for(let i=0;i<p.count;i++){const P=[p.getX(i),p.getY(i),p.getZ(i)],N=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs),k=N.indexOf(1),cr=[0,1,2].filter(a=>a!=L&&a!=k),c=cr[0]??0;u.setXY(i,k==L?o+P[cr[0]]*.2:o+P[L]*.7,row+(P[c]/s[c]+.5)*.108)}
  return sh(new T.Mesh(g,M.wood))}
const log=(r,h)=>{const g=new T.CylinderGeometry(r,r*1.06,h,20,1),u=g.attributes.uv;for(let i=0;i<40&&i<u.count;i++)u.setXY(i,u.getX(i)*2,u.getY(i)*h*.9);return sh(new T.Mesh(g,[M.bark,M.end,M.end]))};
function bale(){const w=1.15,h=.5,d=.56,G=new T.Group(),g=new T.BoxGeometry(w,h,d,10,5,5),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,o=Math.random();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),N=[n.getX(i),n.getY(i)].map(Math.abs);u.setXY(i,(N[0]?z:x)*.9+o,(N[1]?z:y)*.9+o);const b=.018*Math.sin(x*9+y*14+z*11+o*9)-.03*(Math.abs(x/w*2)**6*Math.abs(y/h*2)**6+Math.abs(z/d*2)**6*Math.abs(y/h*2)**6);p.setXYZ(i,x*(1+b),y*(1+b*1.6),z*(1+b))}
  g.computeVertexNormals();G.add(sh(new T.Mesh(g,M.hay)));
  const s=new T.InstancedMesh(new T.PlaneGeometry(.005,.13),M.straw,260),q=new T.Object3D();for(let i=0;i<260;i++){const f=i%3,r=()=>Math.random()-.5;q.position.set(f==0?Math.sign(r())*w/2:r()*w,f==1?h/2:r()*h,f==2?Math.sign(r())*d/2:r()*d);q.rotation.set(r()*3+1.57,r()*3,r()*3);q.scale.setScalar(.5+Math.random());q.updateMatrix();s.setMatrixAt(i,q.matrix)}G.add(sh(s));
  for(const x of[-.3,.3]){const t=sh(new T.Mesh(new T.BoxGeometry(.012,h*1.01,d*1.01),M.rope));t.position.x=x;G.add(t)}return G}
function crate(s){const G=new T.Group(),t=.022;const f=(x,y,z,w,h,d)=>{const p=plank(w,h,d);p.position.set(x,y,z);G.add(p)};
  for(const z of[-1,1])for(let i=0;i<3;i++)f(0,s*(.17+i*.33),z*s/2,s,s*.29,t);for(const x of[-1,1])for(let i=0;i<3;i++)f(x*s/2,s*(.17+i*.33),0,t,s*.29,s);
  for(let i=0;i<4;i++)f(-s*.375+i*s*.25,s,0,s*.235,t,s*1.03);for(const x of[-1,1])for(const z of[-1,1])f(x*s*.47,s/2,z*(s/2+t),s*.1,s,t);return G}
// returns {g, spots:[[x,y,z]], swing?}
export function stand(kind,x,z){const g=new T.Group(),y0=H(x,z);g.position.set(x,y0,z);g.rotation.y=(Math.random()-.5)*.3;let spots=[],clear=1.3;const add=(o,a,b,c)=>{o.position.set(a,b,c);g.add(o);return o};
  if(kind=='post'){add(log(.19,1.3),0,.35,0);spots=[[0,1,0]]}
  if(kind=='table'){for(let i=0;i<4;i++)add(plank(2.5,.04,.19),0,.86,-.3+i*.2);for(const a of[-1,1])for(const b of[-1,1]){const l=add(plank(.09,1.1,.09),a*.98,.32,b*.27);l.rotation.z=a*.09}add(plank(1.9,.1,.03),0,.76,.3);add(plank(1.9,.1,.03),0,.76,-.3);spots=[[-.8,.88,0],[0,.88,.04],[.82,.88,-.03]];clear=2}
  if(kind=='bales'){add(bale(),-.59,.22,0);add(bale(),.6,.22,.03).rotation.y=.05;add(bale(),.04,.71,0).rotation.y=-.08;spots=[[.04,.95,0],[-.85,.47,.02],[.88,.47,.02]];clear=2}
  if(kind=='crate'){add(crate(.62),0,-.03,0);add(crate(.46),.03,.6,0).rotation.y=.35;spots=[[.03,1.07,0]]}
  if(kind=='fence'){for(const a of[-1.7,0,1.7])add(log(.11,1.35),a,.4,0);for(const b of[.45,.85]){const r=add(log(.055,3.9),0,b,.13);r.rotation.z=Math.PI/2+.015}spots=[[-1.7,1.06,0],[0,1.06,0],[1.7,1.06,0]];clear=2.4}
  if(kind=='swing'){for(const a of[-1.5,1.5]){const l=add(log(.1,3.5),a,1.5,0);l.rotation.z=-a*.03}const b=add(log(.09,3.6),0,3.2,0);b.rotation.z=Math.PI/2;clear=1.8;spots=[[0,3.12,0]]}
  return{g,spots,clear,kind}}
export const ropeMat=()=>M.rope;
