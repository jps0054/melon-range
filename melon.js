// Watermelons: whole, and pre-cut into pieces that share the same surface
import * as T from 'three';import {surf as H,wet} from './scene.js';import {H as G0} from './world.js';
export const R=new T.Vector3(.195,.235,.195);
export function melonMat(rind){const m=new T.MeshPhysicalMaterial({roughness:.4,clearcoat:.35,clearcoatRoughness:.35});
  m.onBeforeCompile=s=>{s.uniforms.tR={value:rind};
   s.vertexShader='attribute vec3 aO;attribute float aF;varying vec3 vO;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=aO;vF=aF;');
   s.fragmentShader=`uniform sampler2D tR;varying vec3 vO;varying float vF;
   vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
   float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,o);a+=h3(i+o).x*w.x*w.y*w.z;}return a;}\n`+s.fragmentShader
   .replace('#include <map_fragment>',`vec3 o=vO;float rr=length(o);vec3 od=o/max(rr,1e-4);float lod=log2(max(length(fwidth(o))*230.,1.));
    vec3 rc=textureLod(tR,vec2(atan(od.z,od.x)/6.2831853+.5,acos(clamp(od.y,-1.,1.))/3.14159265),lod).rgb;
    float g1=n3(o*9.),g2=n3(o*34.),g3=n3(o*90.);
    vec3 fl=mix(vec3(.62,.022,.03),vec3(.86,.075,.07),g1*.6+g2*.5);fl*=.72+.5*g3;
    fl=mix(fl,vec3(.92,.33,.27),smoothstep(.80,.88,rr+g1*.04)*.8);fl=mix(fl,vec3(.86,.88,.66),smoothstep(.87,.92,rr+g2*.02));fl=mix(fl,vec3(.42,.58,.24),smoothstep(.945,.975,rr));fl=mix(fl,vec3(.05,.13,.04),smoothstep(.985,.995,rr));
    vec3 sp=o*8.5,si=floor(sp);vec3 so=h3(si+3.7);float sd=length((fract(sp)-.5-(so-.5)*.35)*vec3(1.6,1.,1.6));float seed=(1.-smoothstep(.17,.21,sd))*step(.62,so.x)*step(rr,.84)*step(.3,rr);fl=mix(fl,vec3(.018,.010,.008),seed);
    diffuseColor.rgb=mix(rc,fl,step(.5,vF));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.42,.3+.25*n3(vO*60.),step(.5,vF));')
   .replace('#include <normal_fragment_maps>','if(vF>.5)normal=normalize(normal+(vec3(n3(vO*40.),n3(vO*40.+9.),n3(vO*40.+19.))-.5)*.9);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=step(.5,vF)*diffuseColor.rgb*.16;')};return m}
const stem=()=>{const c=new T.CatmullRomCurve3([[0,.98,0],[.01,1.08,.01],[.05,1.17,.03],[.13,1.2,.02],[.17,1.15,-.02]].map(a=>new T.Vector3(...a)));return new T.TubeGeometry(c,14,.028,7)};
let whole,stemG,stemM;
export function melon(mat){if(!whole){whole=new T.SphereGeometry(1,64,44);whole.setAttribute('aO',whole.attributes.position.clone());whole.setAttribute('aF',new T.Float32BufferAttribute(new Float32Array(whole.attributes.position.count),1));stemG=stem();stemM=new T.MeshStandardMaterial({color:'#6f6a35',roughness:.9})}
  const o=new T.Group(),b=new T.Mesh(whole,mat),s=new T.Mesh(stemG,stemM);b.castShadow=b.receiveShadow=true;s.castShadow=true;o.add(b,s);o.scale.copy(R);return o}
function fracture(){const N=30,C=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,a=i*2.39996,r=Math.sqrt(1-y*y);C.push(new T.Vector3(r*Math.cos(a)+(Math.random()-.5)*.38,y+(Math.random()-.5)*.34,r*Math.sin(a)+(Math.random()-.5)*.38).normalize())}
  const wob=d=>{const f=(a,b,c)=>Math.sin(d.x*a+d.y*b+1.3)*Math.cos(d.z*c-d.x*b);return d.clone().add(new T.Vector3(f(9,7,8),f(8,11,6),f(6,9,12)).multiplyScalar(.055)).add(new T.Vector3(f(31,27,22),f(24,33,28),f(29,21,35)).multiplyScalar(.018)).normalize()};
  return C.map((c,i)=>{const t=new T.Vector3(1,0,0);if(Math.abs(c.x)>.8)t.set(0,1,0);const e1=t.cross(c).normalize(),e2=c.clone().cross(e1);
    let P=[[-2,-2],[2,-2],[2,2],[-2,2]].map(([a,b])=>c.clone().addScaledVector(e1,a).addScaledVector(e2,b));
    C.forEach((q,j)=>{if(j==i)return;const n=c.clone().sub(q),O=[];P.forEach((p,k)=>{const r=P[(k+1)%P.length],a=p.dot(n),b=r.dot(n);if(a>=0)O.push(p);if(a*b<0)O.push(p.clone().lerp(r,a/(a-b)))});P=O});
    const E=[];P.forEach((p,k)=>{const r=P[(k+1)%P.length];for(let s=0;s<5;s++)E.push(p.clone().lerp(r,s/5))});const n=E.length;
    const pos=[],fl=[],nor=[],ix=[];const put=(v,f,nn)=>{pos.push(v.x,v.y,v.z);fl.push(f);nor.push(nn.x,nn.y,nn.z);return pos.length/3-1};
    const rg=5;const c0=put(wob(c),0,wob(c));const rings=[];for(let r=1;r<=rg;r++)rings.push(E.map(p=>{const v=wob(c.clone().lerp(p,r/rg).normalize());return put(v,0,v)}));
    for(let k=0;k<n;k++){const l=(k+1)%n;ix.push(c0,rings[0][k],rings[0][l]);for(let r=0;r<rg-1;r++)ix.push(rings[r][k],rings[r+1][k],rings[r][l],rings[r][l],rings[r+1][k],rings[r+1][l])}
    const rimN=ix.length,deep=.42+Math.random()*.3,Z=new T.Vector3();const F=[1,.95,.88,(1+deep)/2-.03,deep].map((q,a)=>E.map((p,k)=>{const v=wob(p.clone().normalize());const w=v.clone().multiplyScalar(q);if(a>1)w.lerp(wob(c).multiplyScalar(q),.06*a).multiplyScalar(1+.05*Math.sin(k*2.3+a*4+i));return put(w,1,Z)}));
    const ce=put(wob(c).multiplyScalar(deep*(.86+Math.random()*.2)),1,Z);const md=E.map((p,k)=>put(wob(c.clone().lerp(p,.5).normalize()).multiplyScalar(deep*(.93+.12*Math.sin(k*1.7+i))),1,Z));
    for(let k=0;k<n;k++){const l=(k+1)%n;for(let r=0;r<4;r++)ix.push(F[r][k],F[r+1][k],F[r][l],F[r][l],F[r+1][k],F[r+1][l]);ix.push(F[4][k],md[k],F[4][l],F[4][l],md[k],md[l],md[k],ce,md[l])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aO',new T.Float32BufferAttribute(pos.slice(),3));g.setAttribute('aF',new T.Float32BufferAttribute(fl,1));g.setIndex(ix);g.computeVertexNormals();
    for(let k=0;k<fl.length;k++)if(!fl[k])g.attributes.normal.setXYZ(k,nor[k*3],nor[k*3+1],nor[k*3+2]);
    const mid=c.clone().multiplyScalar(.8);g.translate(-mid.x,-mid.y,-mid.z);return{g,mid,c}})}
const V=()=>new T.Vector3(),rn=(a=1)=>(Math.random()-.5)*2*a;
export class Bursts{constructor(scene,mat){this.scene=scene;this.cells=fracture();this.pool=[];this.i=0;
   for(let k=0;k<5;k++){const ps=this.cells.map(c=>{const m=new T.Mesh(c.g,mat);m.castShadow=m.receiveShadow=true;m.visible=false;m.scale.copy(R);scene.add(m);return{m,c,v:V(),w:V(),q:new T.Quaternion(),rest:true}});this.pool.push(ps)}
   const D=this.D=420;this.drop=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshPhysicalMaterial({color:'#b3121c',roughness:.12,clearcoat:1,emissive:'#4a0206'}),D);this.drop.frustumCulled=false;this.drop.castShadow=true;scene.add(this.drop);this.d=Array.from({length:D},()=>({p:V(),v:V(),s:0}));this.di=0;
   this.seed=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:'#120b07',roughness:.3}),90);this.seed.frustumCulled=false;scene.add(this.seed);this.s=Array.from({length:90},()=>({p:V(),v:V(),s:0,r:rn(3)}));this.si=0;
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<60;i++){const a=Math.random()*6.3,r=Math.random()*34,X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,q=8+Math.random()*20,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'#ffffff2e');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128)}
   this.tex=new T.CanvasTexture(c);this.puffs=Array.from({length:46},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:this.tex,transparent:true,depthWrite:false,opacity:0}));m.visible=false;scene.add(m);return{m,v:V(),t:9,l:1,g:1,o:.5}});this.pi=0;
   const sg=new T.CircleGeometry(1,14);sg.rotateX(-Math.PI/2);this.stain=new T.InstancedMesh(sg,new T.MeshStandardMaterial({color:'#5e0a0e',roughness:.25,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),160);this.stain.frustumCulled=false;this.sti=0;scene.add(this.stain);
   this.o=new T.Object3D();this.o.scale.setScalar(0);this.o.updateMatrix();for(const[m,n]of[[this.drop,D],[this.seed,90],[this.stain,160]])for(let i=0;i<n;i++)m.setMatrixAt(i,this.o.matrix)}
  puff(p,col,n,sp,l,g,o){for(let i=0;i<n;i++){const u=this.puffs[this.pi++%46];u.m.position.copy(p).add(V().set(rn(.08),rn(.08),rn(.08)));u.v.set(rn(sp),Math.random()*sp,rn(sp));u.t=0;u.l=l*(.6+Math.random()*.7);u.g=g*(.6+Math.random()*.8);u.o=o;u.m.material.color.set(col);u.m.material.rotation=rn(3);u.m.visible=true}}
  burst(obj,pt,dir,pw=1){const ps=this.pool[this.i++%5],kk=obj.scale.x/R.x,q=obj.getWorldQuaternion(new T.Quaternion()),c0=obj.getWorldPosition(V());
   for(const p of ps){p.m.scale.copy(R).multiplyScalar(kk);const o=p.c.mid.clone().multiply(R).multiplyScalar(kk).applyQuaternion(q);p.m.position.copy(c0).add(o);p.m.quaternion.copy(q);p.m.visible=true;p.rest=false;const away=p.m.position.clone().sub(pt),dd=away.length();const out=o.clone().normalize();
    const f=1.6+3.4*Math.random();p.v.copy(out).multiplyScalar(f).addScaledVector(away.normalize(),1.6/(dd*3+.35)).addScaledVector(dir,1.5+3.2*Math.random()*Math.max(0,.35+out.dot(dir)));p.v.y+=1.2+Math.random()*1.4;p.v.multiplyScalar(pw);p.w.set(rn(14),rn(14),rn(14))}
   for(let i=0;i<170;i++){const d=this.d[this.di++%this.D],u=V().set(rn(),rn(),rn()).normalize();d.p.copy(c0).addScaledVector(u,.12*Math.random());d.v.copy(u).multiplyScalar(2+7*Math.random()**2).addScaledVector(dir,Math.random()*Math.random()*11-1.5);d.v.y+=1.4;d.v.multiplyScalar(pw);d.s=.0025+.011*Math.random()**3}
   for(let i=0;i<30;i++){const d=this.s[this.si++%90],u=V().set(rn(),rn(),rn()).normalize();d.p.copy(c0).addScaledVector(u,.1);d.v.copy(u).multiplyScalar(1.5+4*Math.random()).addScaledVector(dir,3*Math.random());d.v.y+=1.5;d.s=1}
   this.puff(c0,'#d98a80',10,1.8,.6,1.4,.3);this.puff(c0,'#f0c5b8',4,.7,1.1,1.8,.2)}
  splash(p){this.puff(p,'#f2f8f8',12,1.6,.9,1.5,.8)}
  dust(p){this.puff(p,'#8a7450',9,1.1,1.1,1.6,.75)}
  clear(){for(const a of this.pool)for(const p of a){p.m.visible=false;p.rest=true}for(const d of this.d)d.s=0;for(const d of this.s)d.s=0;this.o.scale.setScalar(0);this.o.position.set(0,0,0);this.o.updateMatrix();for(let i=0;i<160;i++)this.stain.setMatrixAt(i,this.o.matrix);this.stain.instanceMatrix.needsUpdate=true}
  step(dt){const q=new T.Quaternion(),ax=V();
   for(const a of this.pool)for(const p of a){if(p.rest)continue;p.v.y-=9.81*dt;p.v.multiplyScalar(1-.25*dt);p.m.position.addScaledVector(p.v,dt);const w=p.w.length();if(w>.01){q.setFromAxisAngle(ax.copy(p.w).divideScalar(w),w*dt);p.m.quaternion.premultiply(q)}
     const g=H(p.m.position.x,p.m.position.z)+.055;if(p.m.position.y<g){p.m.position.y=g;if(p.v.y<0)p.v.y*=-.24;p.v.x*=.62;p.v.z*=.62;p.w.multiplyScalar(.5);if(p.v.lengthSq()<.06)p.rest=true}}
   const o=this.o;let st=false;
   this.d.forEach((d,i)=>{if(d.s>0){d.v.y-=9.81*dt;d.v.multiplyScalar(1-.9*dt);d.p.addScaledVector(d.v,dt);const sp=d.v.length();if(d.p.y<H(d.p.x,d.p.z)+.01){if(d.s>.005&&G0(d.p.x,d.p.z)>.05){o.position.set(d.p.x,H(d.p.x,d.p.z)+.03,d.p.z);o.rotation.set(0,rn(3),0);o.scale.set(d.s*4,1,d.s*3);o.updateMatrix();this.stain.setMatrixAt(this.sti++%160,o.matrix);st=true}d.s=0}
     o.position.copy(d.p);o.scale.set(d.s,d.s,d.s*(1+Math.min(sp*.35,3)));o.lookAt(ax.copy(d.p).add(d.v))}else{o.scale.setScalar(0);o.position.set(0,-9,0)}o.updateMatrix();this.drop.setMatrixAt(i,o.matrix)});
   this.s.forEach((d,i)=>{if(d.s&&d.p.y>H(d.p.x,d.p.z)+.01){d.v.y-=9.81*dt;d.p.addScaledVector(d.v,dt);d.r+=dt*9}o.position.copy(d.p);o.rotation.set(d.r,d.r*.7,i);o.scale.set(.0045*d.s,.0075*d.s,.003*d.s);o.updateMatrix();this.seed.setMatrixAt(i,o.matrix)});
   this.drop.instanceMatrix.needsUpdate=this.seed.instanceMatrix.needsUpdate=true;if(st)this.stain.instanceMatrix.needsUpdate=true;
   for(const u of this.puffs)if(u.m.visible){u.t+=dt;const k=u.t/u.l;if(k>=1){u.m.visible=false;continue}u.v.multiplyScalar(1-2.5*dt);u.m.position.addScaledVector(u.v,dt);u.m.scale.setScalar(u.g*(.18+.6*Math.sqrt(k)));u.m.material.opacity=u.o*(1-k)*(1-k)}}
}
