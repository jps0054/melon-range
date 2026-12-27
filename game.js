import * as T from 'three';
import {sky,initSky,ground,water,rain,grass,initTrees,U,H,EYE,SUN} from './world.js';
import {mats,stand,plank,ropeMat} from './stands.js';
import {goTo,surf} from './scene.js';
import {level,N as LEVELS} from './levels.js';
import {PLACES,DISTRICTS} from './places.js';
import {melon,melonMat,Bursts,R} from './melon.js';
import {GUNS,SCOPES,buildGun} from './guns.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ez=t=>t*t*(3-2*t);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,test=location.hash=='#test';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('melon-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('melon-'+k,JSON.stringify(v))}catch{}}};

// ---------- load ----------
let done=0;const total=16,tick=()=>{$('lb').style.width=Math.round(++done/total*100)+'%'};
const tx={},TL=new T.TextureLoader();
const rend=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.toneMapping=T.ACESFilmicToneMapping;rend.toneMappingExposure=.95;
const tex=async(f,srgb=true)=>{const t=await TL.loadAsync('assets/'+f);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(16,rend.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=T.SRGBColorSpace;tx[f.split('.')[0]]=t;tick();return t};
const [js,bin]=await Promise.all([fetch('assets/trees.json').then(r=>r.json()).then(j=>(tick(),j)),fetch('assets/skyline.bin').then(r=>r.arrayBuffer()).then(j=>(tick(),j)),tex('grass.jpg',false),tex('rind.jpg'),tex('hay.jpg'),tex('wood.jpg'),tex('laterite.jpg'),tex('weave.jpg'),tex('frond.png'),tex('bark_oak.jpg'),tex('bark_pine.jpg'),tex('bark_n.jpg',false),tex('leaf_oak.png'),tex('leaf_ash.png'),tex('leaf_pine.png')]);
U.tG.value=tx.grass;

// ---------- scene ----------
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,1400);cam.rotation.order='YXZ';scene.add(cam);
scene.environmentIntensity=1.1;
scene.fog=new T.FogExp2('#8e8f98',.00155);
const sun=new T.DirectionalLight('#ffd3a0',4.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.camera.near=1;sun.shadow.camera.far=700;scene.add(sun,sun.target);
initSky(rend,bin,+(new URLSearchParams(location.search).get('w')||4096));const rainy=rain();cam.add(rainy);
const sea=water();scene.add(sky(),ground(),sea,grass(24000));initTrees(scene,js,tx);mats(tx);
const mMat=melonMat(tx.rind),bursts=new Bursts(scene,mMat);
const bullet=new T.Group();{const pr=[[0,.034],[.0012,.032],[.0026,.024],[.0039,.012],[.0041,0],[.0041,-.008],[.0035,-.014],[0,-.014]].map(a=>new T.Vector2(...a));const g=new T.LatheGeometry(pr,24);g.rotateX(Math.PI/2);const b=new T.Mesh(g,new T.MeshStandardMaterial({color:'#d08a55',metalness:1,roughness:.22,side:T.DoubleSide}));b.scale.setScalar(2.6);bullet.add(b);
 for(let i=1;i<7;i++){const r=new T.Mesh(new T.TorusGeometry(.02+i*.012,.0016,6,28),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.17/i,depthWrite:false,fog:false}));r.position.z=-i*.11;bullet.add(r)}bullet.visible=false;scene.add(bullet)}

// ---------- your rifle and what you have unlocked ----------
const inRange=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0;
let cleared=inRange(store.get('cleared',0),999),gi=inRange(store.get('gun',0),4),si=inRange(store.get('scope',0),4);
// keep anything unlocked before the Kerala journey was added
let kept=store.get('kept',null);if(!kept){kept={g:[0,1,3,5].filter(a=>a<=cleared).length-1,s:[0,2,4,6].filter(a=>a<=cleared).length-1};store.set('kept',kept)}
cleared=Math.min(cleared,LEVELS);const hasG=i=>GUNS[i].at<=cleared||i<=kept.g,hasS=i=>SCOPES[i].at<=cleared||i<=kept.s;
if(!hasG(gi))gi=0;if(!hasS(si))si=0;const stars=store.get('stars',{});
const gun=new T.Group();cam.add(gun);
function equip(){while(gun.children.length){const o=gun.children[0];o.traverse(m=>m.geometry?.dispose());gun.remove(o)}gun.add(buildGun(gi,si,tx,scene.environment));store.set('gun',gi);store.set('scope',si);const g=GUNS[gi];V0=g.v;DR=g.dr;ZERO=-drop(120,0)[0]/1000;mag=cl(mag,SCOPES[si].lo,SCOPES[si].hi);zoomUI()}

// ---------- sound ----------
let ac,master,verb,on=store.get('sound',true);
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=on?.8:0;const cp=ac.createDynamicsCompressor();master.connect(cp).connect(ac.destination);
 const n=ac.sampleRate*2.6,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*6)*(i%9000<1400?1.4:.5)}verb=ac.createConvolver();verb.buffer=b;const w=ac.createGain();w.gain.value=.32;verb.connect(w).connect(master);
 const wl=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),d=wl.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*5*(.6+.4*Math.sin(i/d.length*6.283))}const s=ac.createBufferSource();s.buffer=wl;s.loop=true;const g=ac.createGain();g.gain.value=.16;s.connect(g).connect(master);s.start();chirp()}
function chirp(){setTimeout(()=>{if(ac&&on&&!document.hidden){const t=ac.currentTime,f=2600+Math.random()*1900,p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){p.pan.value=Math.random()*1.6-.8;p.connect(master);p.connect(verb)}for(let i=0,n=2+Math.random()*5|0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),a=t+i*.13;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f*(1.25-Math.random()*.5),a+.07);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.022,a+.015);g.gain.linearRampToValueAtTime(0,a+.08);o.connect(g).connect(p||master);o.start(a);o.stop(a+.1)}}chirp()},2500+Math.random()*6000)}
function noise(at,dur,type,f0,f1,vol,wet=.5){if(!ac)return;const t=ac.currentTime+at,n=ac.sampleRate*dur|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*5);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type=type;q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.value=vol;s.connect(q).connect(g).connect(master);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w).connect(verb)}s.start(t)}
function thump(at,f0,f1,dur,vol){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur)}
const sfx={shot(k=0){const b=[1,.8,.7,1.5][k];noise(0,k==3?.9:.5,'lowpass',k==2?2600:9000,300,1.3*b,1);noise(0,.06,'highpass',2500,1500,.8*b,.3);thump(0,k==3?105:150,k==3?24:32,.35*b,1.2);if(k==1)return;noise(.62,.05,'bandpass',2600,1800,.5,.05);noise(.8,.06,'bandpass',1500,2300,.45,.05);noise(.98,.05,'bandpass',3000,2100,.55,.05)},
 splat(a,v=1){noise(a,.32,'lowpass',2600,240,.9*v,.25);noise(a+.02,.4,'bandpass',900,300,.5*v,.2);thump(a,190,55,.16,.8*v)},dirt(a){noise(a,.2,'lowpass',1300,200,.4,.2)},click(){noise(0,.03,'bandpass',3200,2600,.3,0)}};

// ---------- playing a level ----------
let G={stage:0,score:0,ammo:0,shots:0,hits:0,mode:store.get('mode','easy'),state:'menu',wind:0,base:0};
let stands=[],mel=[],yaw=0,pit=-.1,scoped=0,sTarget=0,mag=12,fov=45,drawn='',T0=0,ts=1,breath=1,holding=false,kick=0,kv=0,cool=0,pend=null,cine=null,focus=100,near=null,later=[],shake=0;
const after=(t,f)=>later.push({t,f});
function clearStage(){for(const s of stands){scene.remove(s.g);s.g.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}for(const m of mel){scene.remove(m.o);m.rope&&scene.remove(m.rope);m.el?.remove()}stands=[];mel=[];bursts.clear();U.uClr.value.forEach(c=>c.z=-1)}
let small=1,moveT=0;
function build(list,s0=1){small=s0;clearStage();list.forEach(([k,x,d,n],i)=>{const s=stand(k,x,-d);scene.add(s.g);s.g.updateMatrixWorld();stands.push(s);U.uClr.value[i].set(x,-d,s.clear);
  s.spots.slice(0,n).forEach((p,j)=>{const o=melon(mMat);o.scale.multiplyScalar(small);const w=s.g.localToWorld(V(...p)),m={o,alive:true,ph:Math.random()*6,s:small};
   if(k=='swing'){m.piv=w;m.len=1.55;m.amp=.42;m.w=Math.sqrt(9.81/1.55)*.75;m.rope=new T.Mesh(new T.CylinderGeometry(.009,.009,1.32,6).translate(0,-.66,0),ropeMat());m.rope.position.copy(w);m.rope.castShadow=true;m.rotY=s.g.rotation.y;scene.add(m.rope)}
   else if(k=='zip'){m.base=w;m.slide=3.5;m.w=.5;m.rotY=s.g.rotation.y;m.rope=new T.Mesh(new T.CylinderGeometry(.009,.009,.4,6),ropeMat());scene.add(m.rope)}
   else{const lie=(k!='post'&&k!='rock')||i%2;o.position.copy(w);o.position.y+=(lie?R.x:R.y)*small-.015;if(k=='boat'){m.base=o.position.clone();m.slide=6;m.w=.22;m.ph=i;m.rotY=0;m.bob=1;m.stand=s;s.x0=x;s.g.rotation.y=0;w.x=x+(p[0]);m.base.set(x+p[0],m.base.y,-d);o.position.copy(m.base)}o.rotation.set(lie?.0:.1,Math.random()*6,lie?Math.PI/2-.1:.08,'YXZ')}
   scene.add(o);const el=document.createElement('div');el.className='mk';el.hidden=true;$('marks').append(el);m.el=el;m.st=i;m.d=Math.round(o.position.lengthSq()?w.distanceTo(EYE):d);mel.push(m)})})}
const swingAt=(m,t,p)=>{const a=m.amp*Math.sin(t*m.w+m.ph);p.set(Math.sin(a)*m.len,-Math.cos(a)*m.len,0).applyAxisAngle(V(0,1,0),m.rotY).add(m.piv);return a};
const at=(m,t,p)=>{if(m.piv)return swingAt(m,t,p);const a=Math.sin(t*m.w+m.ph)*m.slide;p.copy(m.base).add(V(Math.cos(m.rotY)*a,m.bob?.05*Math.sin(t*1.3+m.ph):-.42,-Math.sin(m.rotY)*a));return 0};
function pose(m,t){if(m.slide){at(m,t,m.o.position);if(m.rope){m.rope.position.copy(m.o.position).y+=.24;m.o.rotation.set(0,m.rotY,.12*Math.cos(t*m.w+m.ph))}if(m.stand){m.stand.g.position.x=m.stand.x0+Math.sin(t*m.w+m.ph)*m.slide;m.stand.g.position.y=.05*Math.sin(t*1.3+m.ph)}return}
 if(!m.piv)return;const a=swingAt(m,t,m.o.position);m.o.rotation.set(0,m.rotY,a);m.rope.rotation.set(0,m.rotY,a)}

// ---------- ballistics ----------
let V0=820,DR=.0006;const real=()=>G.mode=='real';
function fly(p,v,h,g,w){const s=v.length();v.x+=(-DR*s*(v.x-w))*h;v.y+=(-DR*s*v.y-g)*h;v.z+=-DR*s*v.z*h;p.addScaledVector(v,h)}
function drop(range,w){const p=V(),v=V(0,0,-V0);while(-p.z<range)fly(p,v,.002,9.81,w);return[p.y/range*1000,p.x/range*1000]}
let ZERO=-drop(120,0)[0]/1000;
function simulate(o,dir){const p=o.clone(),v=dir.clone();if(real())v.applyAxisAngle(V(1,0,0).applyQuaternion(cam.quaternion),ZERO);v.multiplyScalar(V0);const h=1/500,path=[p.clone()],inv=new T.Matrix4(),a=V(),b=V(),q=V(),c=V(),mt=new T.Object3D();mt.rotation.order='XYZ';let t=0;
 let miss=null,md=1e9;
 while(t<1.6){a.copy(p);fly(p,v,h,real()?9.81:0,real()?G.wind:0);t+=h;path.push(p.clone());
  for(const m of mel){if(!m.alive)continue;mt.position.copy(m.o.position);mt.quaternion.copy(m.o.quaternion);mt.scale.copy(R).multiplyScalar(1.05*m.s);if(m.piv||m.slide){const an=at(m,T0+t,mt.position);if(m.piv)mt.rotation.set(0,m.rotY,an)}mt.updateMatrix();
   c.copy(p).sub(a);const k=cl(q.copy(mt.position).sub(a).dot(c)/c.lengthSq(),0,1);q.copy(a).addScaledVector(c,k);const di=q.distanceTo(mt.position);if(k>0&&k<1&&di<md){md=di;miss=q.clone().sub(mt.position)}
   if(di<.4){inv.copy(mt.matrix).invert();const A=a.clone().applyMatrix4(inv),D=p.clone().applyMatrix4(inv).sub(A),aa=D.dot(D),bb=A.dot(D),cc=A.dot(A)-1,ds=bb*bb-aa*cc;if(ds>=0){const s=(-bb-Math.sqrt(ds))/aa;if(s>=0&&s<=1){const pt=a.clone().lerp(p,s);path[path.length-1]=pt;return{m,pt,t:t-h+s*h,dir:v.clone().normalize(),path,ctr:Math.sqrt(ds>=0?Math.max(0,1-ds/aa):1)}}}}}
  if(p.y<surf(p.x,p.z)||p.z<-650)return{pt:p.clone(),t,path,dir:v.clone().normalize(),miss:md<6?miss:null,gone:p.z<-650}}
 return{pt:p,t,path,dir:v,gone:true}}
const along=(r,s)=>{const f=cl(s,0,1)*(r.path.length-1),i=Math.min(f|0,r.path.length-2);return r.path[i].clone().lerp(r.path[i+1],f-i)};
const fwd=()=>V(0,0,-1).applyQuaternion(cam.quaternion);

// ---------- play ----------
function hud(){$('stage').textContent='Level '+(G.stage+1);$('pl').textContent=L.name;const n=mel.filter(m=>m.alive).length;$('goal').textContent=n==1?'1 melon left':n+' melons left';$('pips').innerHTML=mel.map(m=>`<i class="${m.alive?'':'x'}"></i>`).join('');$('score').textContent=G.score.toLocaleString();$('bestl').textContent='Best '+Math.max(store.get('best-'+G.mode+'-'+G.stage,0),G.score).toLocaleString();$('rounds').innerHTML=Array.from({length:G.max},(_,i)=>`<i class="${i<G.ammo?'':'x'}"></i>`).join('');
 $('wnd').textContent=Math.abs(G.wind)<.1||!real()?'None':Math.abs(G.wind).toFixed(1)+' m/s '+(G.wind>0?'→':'←');$('hbox').hidden=!real()}
let mt=0,blind=0;function say(b,s='',t=1.8){$('msg').innerHTML=`<b>${b}</b>${s}`;$('msg').style.opacity=1;mt=t}
let L=level(0);
// paint the place behind a dark screen, then start
function travel(i,menuList,then){L=level(i);const go=()=>{const r=goTo(scene,sun,L,menuList,sea);rainy.visible=L.time=='rain';build(r.list,menuList?1:L.small);equip();then()};
 if(test){go();return}blind=1.6;$('black').style.opacity=1;requestAnimationFrame(()=>setTimeout(go,30))}
function begin(i){i=Math.min(i,LEVELS-1);G.stage=i;pick=i;G.base=0;G.score=0;G.state='travel';later=[];pend=cine=null;ts=1;sTarget=scoped=0;$('menu').hidden=$('end').hidden=$('map').hidden=true;$('play').hidden=true;$('msg').style.opacity=0;
 travel(i,null,()=>{G.wind=L.w*(i%2?1:-1);G.max=G.ammo=mel.length+Math.max(2,Math.ceil(mel.length*(L.fest?.5:.7)))+GUNS[gi].extra;G.shots=G.hits=0;G.clock=L.secs;G.state='play';yaw=0;pit=-.1;breath=1;cool=0;const ds=mel.map(m=>m.d);mag=cl(Math.min(...ds)/14,SCOPES[si].lo,SCOPES[si].hi);$('play').hidden=false;ui();hud();zoomUI();say(L.name,`${L.fest?'Festival round: '+L.secs+' seconds, ':''}${mel.length} melons, ${Math.min(...ds)} to ${Math.max(...ds)} m`,3.4)})}
function ui(){const s=sTarget>0;$('hold').hidden=$('zoom').hidden=$('info').hidden=!s;$('scope').classList.toggle('on',s);const c=!!cine;document.body.classList.toggle('cine',c);$('skip').hidden=!c;$('play').style.visibility=c?'hidden':''}
function finish(win,late){if(G.state!='play')return;G.state='end';sTarget=0;ui();$('play').hidden=true;const bonus=win?G.ammo*50:0;G.score+=bonus;if(win)pick=Math.min(G.stage+1,LEVELS-1);const st=win?(G.hits==G.shots?3:G.ammo>=2?2:1):0;if(st>(stars[G.stage]||0)){stars[G.stage]=st;store.set('stars',stars)}$('ep').textContent=`${L.name}, ${L.district}`;$('er').innerHTML=win?[0,1,2].map(i=>`<i class="${i<st?'on':''}"></i>`).join(''):'';
 const got=[];if(win&&G.stage+1>cleared){cleared=G.stage+1;store.set('cleared',cleared);GUNS.forEach((g,i)=>g.at==cleared&&i>kept.g&&got.push(`New rifle: ${g.n}. Pick it up in the gun rack.`));SCOPES.forEach((c,i)=>{if(c.at==cleared&&i>kept.s){got.push(`New scope: ${c.n}. It is on your rifle now.`);si=i;equip()}})}$('got').textContent=got.join(' ');$('got').hidden=!got.length;const old=store.get('best-'+G.mode+'-'+G.stage,0);if(G.score>old)store.set('best-'+G.mode+'-'+G.stage,G.score);
 $('eh').textContent=win?(G.hits==G.shots?'Every shot hit':'Level cleared'):late?'Time is up':'Out of rounds';const left=mel.filter(m=>m.alive).length;
 $('es').innerHTML=[[G.score.toLocaleString(),G.score>old?'New best score':'Score'],[G.hits+' of '+G.shots,'Shots on target'],win?[bonus,'Unused round bonus']:[left,left==1?'Melon left':'Melons left']].map(a=>`<div><b>${a[0]}</b>${a[1]}</div>`).join('');
 const last=win&&G.stage==LEVELS-1;if(last)$('eh').textContent='Kerala complete';$('next').textContent=last?'See the map':win?'Next level':'Try again';$('next').onclick=()=>{sfx.click();if(last){$('end').hidden=true;openMap();return}begin(win?G.stage+1:G.stage)};$('end').hidden=false}
function fire(){if(G.state!='play'||cool>0||pend||cine)return;if(!G.ammo)return;audio();G.ammo--;G.shots++;cool=GUNS[gi].wait;const o=EYE.clone().addScaledVector(fwd(),.8),r=simulate(o,fwd());sfx.shot(gi);
 const last=r.m&&mel.filter(m=>m.alive).length==1;pend={r,at:T0+r.t,t0:T0};
 if(r.m&&!calm&&(last||(r.m.d>240&&Math.random()<.35))){cine={r,k:0,ph:0,t0:T0};bullet.visible=true;ui()}
 kv+=calm?0:(scoped>.5?fov*.05:1.2)*GUNS[gi].kick*Math.PI/180*9;hud()}
function impact(){const r=pend.r;pend=null;bullet.visible=false;
 if(r.m){const m=r.m;m.alive=false;G.hits++;pose(m,T0);bursts.burst(m.o,r.pt,r.dir,GUNS[gi].pow);m.o.visible=false;m.el.hidden=true;if(m.rope)m.amp*=.4;sfx.splat(cine?0:Math.min(m.d/343,.9),cine?1:.7);
  const bull=r.ctr<.35,pts=Math.round(m.d*(m.piv||m.slide?1.5:1)*(m.s<.8?1.3:1)*(bull?1.5:1)*(real()?1.5:1));G.score+=pts;say('+'+pts,`${m.d} m${m.piv||m.slide?', moving':''}${bull?', dead centre':''}`,cine?2.8:2);ts=cine?.05:.3;if(cine){cine.ph=2;cine.k=0}else after(.9,()=>ts=1)}
 else{if(!r.gone){if(H(r.pt.x,r.pt.z)<0)bursts.splash(r.pt);else bursts.dust(r.pt);sfx.dirt(.2)}if(r.miss){const cm=v=>Math.round(Math.abs(v)*100)+' cm ',a=[];if(Math.abs(r.miss.y)>.1)a.push(cm(r.miss.y)+(r.miss.y>0?'high':'low'));const x=r.miss.dot(V(1,0,0).applyQuaternion(cam.quaternion));if(Math.abs(x)>.1)a.push(cm(x)+(x>0?'right':'left'));say('Miss',a.join(', ')||'Just wide')}else say('Miss')}
 hud();const win=mel.every(m=>!m.alive);if(win)after(cine?4.2:2.4,()=>{endCine();finish(true)});else if(!G.ammo)after(2.2,()=>finish(false))}
function endCine(){if(!cine)return;if(cine.ph<2){T0=pend.at;impact()}cine=null;ts=1;bullet.visible=false;ui()}

// ---------- controls ----------
const pts=new Map();let pinch=0;const A=$('aim');
A.onpointerdown=e=>{e.preventDefault();audio();if(cine){endCine();return}try{A.setPointerCapture(e.pointerId)}catch{}if(e.button==2){toggle();return}pts.set(e.pointerId,[e.clientX,e.clientY])};
A.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||G.state!='play'||cine)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
 if(pts.size>1){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&sTarget){mag=cl(mag*d/pinch,SCOPES[si].lo,SCOPES[si].hi);zoomUI()}pinch=d;return}
 const k=fov*Math.PI/180/innerHeight*(scoped>.5?.8:1);yaw=cl(yaw+dx*k,-.5,.5);pit=cl(pit-dy*k,-.42,.12)};
A.onpointerup=A.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0};A.oncontextmenu=e=>e.preventDefault();
for(const n of['touchstart','touchmove','gesturestart'])document.addEventListener(n,e=>{if(!e.target.closest?.('.panel'))e.preventDefault()},{passive:false});
const press=(id,f)=>{$(id).onpointerdown=e=>{e.preventDefault();e.stopPropagation();f(e)}};
function toggle(){if(G.state!='play'||cine)return;sfx.click();sTarget=sTarget?0:1;if(sTarget&&near&&near.ang<.09){const d=near.p.clone().sub(EYE);yaw=Math.atan2(d.x,-d.z)+(Math.random()-.5)*.008;pit=Math.asin(d.y/d.length())+.005}ui()}
press('fire',fire);press('scope',()=>{audio();toggle()});press('hold',e=>{holding=true;try{$('hold').setPointerCapture(e.pointerId)}catch{}});$('hold').onpointerup=$('hold').onpointercancel=()=>holding=false;
const zv=()=>Math.log(mag/SCOPES[si].lo)/Math.log(SCOPES[si].hi/SCOPES[si].lo);function zoomUI(){$('knob').textContent=(mag<10?mag.toFixed(1):Math.round(mag))+'×';$('knob').style.top=(1-zv())*100+'%';drawn=''}
const Z=$('zoom'),zs=e=>{const b=Z.getBoundingClientRect();mag=SCOPES[si].lo*(SCOPES[si].hi/SCOPES[si].lo)**cl(1-(e.clientY-b.top)/b.height,0,1);zoomUI()};Z.onpointerdown=e=>{e.preventDefault();try{Z.setPointerCapture(e.pointerId)}catch{}Z.d=1;zs(e)};Z.onpointermove=e=>Z.d&&zs(e);Z.onpointerup=Z.onpointercancel=()=>Z.d=0;
addEventListener('wheel',e=>{if(sTarget){mag=cl(mag*Math.exp(-e.deltaY*.0015),SCOPES[si].lo,SCOPES[si].hi);zoomUI()}});
addEventListener('keydown',e=>{if(e.repeat)return;if(G.state!='play')return;if(e.code=='Space'){e.preventDefault();fire()}if(e.key=='z'||e.key=='e')toggle();if(e.key=='Shift')holding=true});addEventListener('keyup',e=>{if(e.key=='Shift')holding=false});
function mode(m){G.mode=m;store.set('mode',m);$('easy').setAttribute('aria-pressed',m=='easy');$('real').setAttribute('aria-pressed',m=='real')}$('easy').onclick=()=>mode('easy');$('real').onclick=()=>mode('real');mode(G.mode);
function snd(){$('snd').textContent=on?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',on);if(master)master.gain.value=on?.8:0}$('snd').onclick=()=>{on=!on;store.set('sound',on);audio();snd()};snd();
let pick=Math.min(cleared,LEVELS-1);
$('start').onclick=()=>{audio();begin(pick)};
function levels(){const l=level(pick);$('start').textContent='Start level '+(pick+1);$('here').textContent=`${l.name}, ${l.district}. ${cleared} of ${LEVELS} levels cleared.`}
// map of Kerala
const SC={beach:'Beach',fort:'Fort by the shore',water:'Lake or backwater',paddy:'Paddy fields',forest:'Forest',tea:'Tea hills',hill:'Grass hills'},TM={dawn:'dawn mist',morning:'morning',noon:'midday',afternoon:'afternoon',golden:'sunset light',rain:'monsoon rain'};SC.fort='Fort';
const NS='http://www.w3.org/2000/svg',svg=$('ker');{let q='';for(const k in DISTRICTS)q+=`<path d="${DISTRICTS[k]}" data-d="${k}"/>`;const shapes=`<g class="land">${q}</g><polyline class="way" points="${PLACES.map(p=>p[7]+','+p[8]).join(' ')}"/>`;
 const dots=k=>PLACES.map((p,i)=>`<circle cx="${p[7]}" cy="${p[8]}" r="${k}" data-i="${i}"/>`).join('');svg.innerHTML=shapes+dots(2.5)+'<circle class="cur" r="6"/>';$('zoomed').innerHTML=shapes+dots(1.1)+PLACES.map((p,i)=>`<text x="${p[7]+2.8}" y="${p[8]+.7}" data-i="${i}">${i+1} ${p[0]}</text>`).join('')+'<circle class="cur" r="2.3"/>'}
function drawMap(){const l=level(pick),p=PLACES[pick],lock=pick>cleared;for(const v of[svg,$('zoomed')]){v.querySelectorAll('[data-i]').forEach(c=>{const i=+c.dataset.i;c.setAttribute('class',i<cleared?'done':i==cleared?'now':'lock')});const c=v.querySelector('.cur');c.setAttribute('cx',p[7]);c.setAttribute('cy',p[8]);v.querySelectorAll('[data-d]').forEach(q=>q.classList.toggle('on',q.dataset.d==l.district))}
 $('zoomed').setAttribute('viewBox',`${p[7]-24} ${p[8]-13} 56 26`);const T2=$('zoomed').querySelectorAll('text');const put=[];T2.forEach(t=>t.style.display='none');[...T2].sort((a,b)=>(+b.dataset.i==pick)-(+a.dataset.i==pick)).forEach(t=>{const x=+t.getAttribute('x'),y=+t.getAttribute('y');if(put.every(q=>Math.abs(q[1]-y)>2.1||Math.abs(q[0]-x)>19)){t.style.display='';put.push([x,y])}});
 $('mn').textContent=l.name;$('md').textContent=`Level ${pick+1} of ${LEVELS}, ${l.district} district`;$('mc').textContent=`${l.lat.toFixed(3)}° N, ${l.lon.toFixed(3)}° E`;
 const n=l.s.reduce((a,q)=>a+q[3],0);$('mi').innerHTML=[['Scenery',`${SC[l.scene]}, ${TM[l.time]}`],['Melons',`${n}${l.small<.8?' small':''}, up to about ${Math.round(l.max/5)*5} m`],[l.fest?'Festival round':'Wind in Real mode',l.fest?l.secs+' seconds on the clock':l.w<.1?'None':l.w.toFixed(1)+' m/s']].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('');
 const st=stars[pick]||0;$('ms').innerHTML=pick<cleared?[0,1,2].map(i=>`<i class="${i<st?'on':''}"></i>`).join(''):lock?'Locked. Clear level '+(cleared+1)+' next.':'Not cleared yet';$('mgo').disabled=lock;$('mgo').textContent=lock?'Locked':'Start level '+(pick+1);$('mp').disabled=pick==0;$('mx').disabled=pick==LEVELS-1}
let mback='menu';function openMap(){mback=G.state=='end'?'end':'menu';G.state='map';for(const i of['menu','end','play'])$(i).hidden=true;$('map').hidden=false;drawMap()}
const near2=(e,v,lim)=>{const q=v.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const w=q.matrixTransform(v.getScreenCTM().inverse());let b=-1,bd=lim;PLACES.forEach((p,i)=>{const d=Math.hypot(p[7]-w.x,p[8]-w.y);if(d<bd){bd=d;b=i}});if(b>=0){pick=b;sfx.click();drawMap()}};
svg.onclick=e=>near2(e,svg,22);$('zoomed').onclick=e=>near2(e,$('zoomed'),6);$('mp').onclick=()=>{pick=Math.max(0,pick-1);drawMap()};$('mx').onclick=()=>{pick=Math.min(LEVELS-1,pick+1);drawMap()};$('mgo').onclick=()=>{audio();begin(pick)};
$('mb').onclick=()=>{sfx.click();$('map').hidden=true;if(pick>cleared)pick=Math.min(cleared,LEVELS-1);menu()};$('mapb').onclick=$('mapc').onclick=()=>{sfx.click();openMap()};
// gun rack
let back='menu',spin=0;
const need=n=>n==1?'Clear level 1':'Clear level '+n;
function rack(){const g=GUNS[gi],lv=back=='menu'?pick:back=='end'&&$('next').textContent=='Next level'?G.stage+1:G.stage,far=Math.round(level(lv).max);const bestS=SCOPES.findIndex(c=>parseInt(c.to)>=far),rec=bestS<0?3:bestS;
 $('guns').innerHTML=GUNS.map((q,i)=>`<button data-g="${i}" ${hasG(i)?'':'disabled'} aria-pressed="${i==gi}"><b>${q.n}</b><span>${!hasG(i)?need(q.at):['Bolt-action','Semi-automatic','Heavy barrel','Big bore'][i]}</span></button>`).join('');
 $('gd').textContent=g.d;$('bars').innerHTML=['Flat, fast bullet','Rate of fire','Steadiness'].map((t,i)=>`<span>${t}</span><i style="--v:${g.bars[i]*100}%"></i>`).join('');
 $('scopes').innerHTML=SCOPES.map((q,i)=>`<button data-s="${i}" ${hasS(i)?'':'disabled'} aria-pressed="${i==si}"><b>${q.n}</b><span>${!hasS(i)?need(q.at):'Good to '+q.to}</span></button>`).join('');
 $('sd').textContent=`${SCOPES[si].d}. Level ${lv+1} reaches about ${far} m, `+(si>=rec?'and this scope covers it.':hasS(rec)?`so the ${SCOPES[rec].n} suits it better.`:'so aim with care: a stronger scope unlocks soon.')}
function openRack(){if(G.state=='play'&&(pend||cine||later.length))return;sfx.click();back=G.state;G.state='rack';sTarget=scoped=0;holding=false;ui();for(const i of['play','menu','end'])$(i).hidden=true;$('rack').hidden=false;$('msg').style.opacity=0;$('quit').hidden=back!='play';spin=0;rack()}
function shut(){G.state=back;$('rack').hidden=true;$(back).hidden=false;sfx.click();if(back=='play'){const m=mel.length+Math.max(2,Math.ceil(mel.length*.7))+GUNS[gi].extra;G.max=m;G.ammo=Math.max(0,m-G.shots);ui();hud();if(!G.ammo)finish(false)}if(back=='menu')levels()}
$('guns').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){gi=+b.dataset.g;equip();sfx.click();rack()}};$('scopes').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){si=+b.dataset.s;equip();sfx.click();rack()}};
$('rk1').onclick=$('rk2').onclick=openRack;press('rk3',openRack);$('shut').onclick=shut;$('quit').onclick=()=>{$('rack').hidden=true;menu()};
function menu(){G.state='menu';G.score=0;cine=pend=null;later=[];sTarget=scoped=0;ts=1;ui();$('play').hidden=$('end').hidden=$('map').hidden=true;$('menu').hidden=false;pick=Math.min(pick,cleared,LEVELS-1);levels();
 let i=pick;while(i>0&&level(i).scene=='water')i--;G.state='travel';travel(i,[['table',0,118,3],['bales',5.2,124,2],['swing',-7,132,1]],()=>{stands[0].g.rotation.y=0;G.state='menu'})}
$('home').onclick=menu;

// ---------- scope picture ----------
const rc=$('ret'),rx=rc.getContext('2d');let W=1,Hh=1,dpr=1;
function reticle(){const f=scoped>.5&&!cine,k=f+'|'+si+'|'+W+'|'+Hh+'|'+fov.toFixed(3);if(k==drawn)return;drawn=k;const D=Math.min(devicePixelRatio||1,2);if(rc.width!=W*D||rc.height!=Hh*D){rc.width=W*D;rc.height=Hh*D}rx.setTransform(D,0,0,D,0,0);rx.clearRect(0,0,W,Hh);if(!f)return;const c=[W/2,Hh/2],r=Math.min(W,Hh)*.485;
 rx.fillStyle='#030403';rx.beginPath();rx.rect(0,0,W,Hh);rx.moveTo(c[0]+r,c[1]);rx.arc(...c,r,0,Math.PI*2);rx.fill('evenodd');
 let g=rx.createRadialGradient(...c,r*.72,...c,r);g.addColorStop(0,'#0000');g.addColorStop(.75,'#0006');g.addColorStop(.95,'#000d');g.addColorStop(1,'#000');rx.fillStyle=g;rx.beginPath();rx.arc(...c,r+1,0,7);rx.fill();
 g=rx.createLinearGradient(c[0]-r,c[1]-r,c[0]+r,c[1]+r);g.addColorStop(0,'#5a6a6055');g.addColorStop(.35,'#0000');g.addColorStop(.8,'#0000');g.addColorStop(1,'#a8825555');rx.strokeStyle=g;rx.lineWidth=7;rx.beginPath();rx.arc(...c,r+4,0,7);rx.stroke();
 const mil=Hh/2/Math.tan(fov*Math.PI/360)*.001;rx.strokeStyle='#050505';rx.fillStyle='#050505';const L=(a,b,d,e,w)=>{rx.lineWidth=w;rx.beginPath();rx.moveTo(c[0]+a,c[1]+b);rx.lineTo(c[0]+d,c[1]+e);rx.stroke()};
 const gp=Math.min(mil*.25,5),far=Math.max(r*.62,Math.min(mil*10,r*.8));for(const s of[-1,1]){L(s*gp,0,s*r,0,1.3);L(0,s*gp,0,s*r,1.3);L(s*far,0,s*r,0,5)}L(0,far,0,r,5);
 // each scope has its own marks: plain, numbered, numbered with wind dots, and lit
 rx.font='600 12px "Saira Semi Condensed",sans-serif';rx.textBaseline='middle';const st=mil<9?5:mil<16?2:1;
 if(si==0){for(let i=2;i<=8;i+=2)if(i*mil<r*.6){L(-5,i*mil,5,i*mil,1.4);for(const s of[-1,1])L(s*i*mil,-4,s*i*mil,4,1.2)}}
 else{for(let i=1;i*mil<r*.8&&i<=12;i++){const b=i%st==0;if(mil<7&&!b)continue;const l=b?8:4.5;L(-l,i*mil,l,i*mil,1.2);L(-l*.6,-i*mil,l*.6,-i*mil,1);for(const s of[-1,1])L(s*i*mil,-l*.8,s*i*mil,l*.8,1.2);if(b)rx.fillText(i,c[0]+12,c[1]+i*mil);
   if(si>1&&mil>14)for(let j=1;j<=Math.min(5,1+i);j++)for(const s of[-1,1]){rx.beginPath();rx.arc(c[0]+s*j*mil,c[1]+i*mil,1.4,0,7);rx.fill()}}}
 rx.fillStyle=rx.strokeStyle='#e8242f';if(si==3){rx.shadowColor='#ff3040';rx.shadowBlur=6;const q=Math.min(mil*.5,11);L(gp,0,q+gp,0,1.6);L(-gp,0,-q-gp,0,1.6);L(0,gp,0,q+gp,1.6);L(0,-gp,0,-q-gp,1.6)}rx.beginPath();rx.arc(...c,si==3?2.2:1.7,0,7);rx.fill();rx.shadowBlur=0}
function size(){W=innerWidth;Hh=innerHeight;rend.setPixelRatio(dpr);rend.setSize(W,Hh,false);cam.aspect=W/Hh;drawn=''}
dpr=Math.min(devicePixelRatio||1,2);addEventListener('resize',size);size();

// ---------- frame ----------
let slow=0;const hb=43;
function frame(dt){const wd=dt*ts;if(!(cine&&cine.ph<2))T0+=wd;U.uT.value+=wd;U.uW.value=real()?G.wind*.25:0;
 for(const l of later)l.t-=dt;const due=later.filter(l=>l.t<=0);later=later.filter(l=>l.t>0);due.forEach(l=>l.f());
 if(mt>0&&(mt-=dt)<=0)$('msg').style.opacity=0;if(cool>0)cool-=dt;$('fire').classList.toggle('wait',cool>0||!G.ammo);
 for(const m of mel)pose(m,T0);
 // scope in and out
 scoped+=(sTarget-scoped)*(1-Math.exp(-dt*11));if(Math.abs(sTarget-scoped)<.003)scoped=sTarget;if(blind>0&&G.state!='travel')blind-=dt*2.2;$('black').style.opacity=Math.max(cl(blind,0,1),cine?0:cl(1-Math.abs(scoped-.5)*5,0,1));
 if(G.state=='play'&&L.secs&&!cine&&!pend&&mel.some(m=>m.alive)){G.clock-=dt;const c=Math.max(0,Math.ceil(G.clock));if($('clock').textContent!=c+' s')$('clock').textContent=c+' s';if(G.clock<=0){later=[];finish(false,true)}}$('clock').hidden=!(L.secs&&G.state=='play');
 const zf=2*Math.atan(Math.tan(22.5*Math.PI/180)/mag)*180/Math.PI,inS=scoped>.5;const port=W<Hh?1.25:1;fov=inS?zf*Math.max(1,mix(1.5,1,(scoped-.5)*2)):hb*port*mix(1,.62,scoped*2);
 // breathing
 const hs=holding&&breath>0&&inS;breath=cl(breath+(hs?-dt/5:dt/4),0,1);if(breath<=0)holding=false;shake+=((hs?.1:1)-shake)*(1-Math.exp(-dt*5));$('hold').style.setProperty('--b',breath.toFixed(3));$('hold').classList.toggle('on',hs);
 const am=(inS?zf*.026:.1)*Math.PI/180*shake*GUNS[gi].sway*(calm?.4:1),t=U.uT.value,sx=(Math.sin(t*.83)+.5*Math.sin(t*1.71+1)+.15*Math.sin(t*5.3))*am,sy=(Math.sin(t*1.13+.6)+.45*Math.sin(t*2.07)+.15*Math.sin(t*6.1))*am;
 kv+=-kick*120*dt-kv*13*dt;kick+=kv*dt;
 near=null;let show=G.state=='play'&&!cine;
 if(cine)cinema(dt);
 else if(G.state=='rack'){cam.position.copy(EYE);spin+=dt;cam.rotation.set(-.03,-.1,0);cam.updateMatrixWorld();fov=36;focus=60;scoped=0}
 else if(G.state=='menu'){const a=Math.sin(t*.12)*.12;const c=stands[0].g.position;cam.position.set(c.x-1.1+a*2.4,c.y+1.28,c.z+2.45);cam.lookAt(c.x-.62,c.y+1.17+(W<Hh?-.4:0),c.z);fov=W<Hh?52:36;focus=3}
 else{cam.position.copy(EYE);cam.rotation.set(pit+sy+kick,-(yaw+sx),0);cam.updateMatrixWorld();const f=fwd();
  for(const m of mel)if(m.alive){const d=m.o.position.clone().sub(EYE),a=d.angleTo(f);if(!near||a<near.ang)near={m,ang:a,p:m.o.position,d:d.length()}}
  let g=640;for(let r=6;r<640;r+=r*.02){const p=f.clone().multiplyScalar(r).add(EYE);if(p.y<surf(p.x,p.z)){g=r;break}}
  const u=near&&near.ang<fov*Math.PI/360*.75;focus=u?near.d:g;const rg=near&&near.ang<Math.max(.002,.25/near.d*1.5)?near.d:u?near.d:g;
  if(inS){$('rng').textContent=rg>=630?'Far':Math.round(rg)+' m';if(real()){const[y,x]=drop(rg>=630?600:rg,G.wind),up=-(y+ZERO*1000);$('hld').textContent=`${Math.abs(up).toFixed(1)} ${up>=0?'up':'down'}, ${Math.abs(x).toFixed(1)} ${x>0?'left':'right'}`}}}
 const fnow=cine?cine.fov:fov;cam.fov=fnow;cam.near=inS&&!cine?4:.05;cam.updateProjectionMatrix();cam.updateMatrixWorld();gun.visible=!inS&&(G.state=='play'||G.state=='rack')&&!cine;
 if(G.state=='rack'){const up=W<Hh*1.1,L=[1.42,1.36,1.68,1.72][gi],mid=[-.29,-.38,-.54,-.54][gi],a=1.3+(calm?0:Math.sin(spin*.5)*.2),hw=.325*cam.aspect,z=L/(hw*(up?1.75:1.04));gun.rotation.set(0,a,0);gun.position.set((up?0:.44*hw*z)-Math.sin(a)*mid,up?.17*z:.07*z,-z-Math.cos(a)*mid)}
 else{gun.rotation.set(.012,.055,0);gun.position.set(.125,-.17-scoped*.12-(gi>1?.012:0),-.34+kick*2.2)}U.uSc.value=inS||cine?1:0;U.uPx.value=fnow*Math.PI/180/(Hh*dpr);
 // grass and shadows follow whatever is in view
 const f=fwd(),fl=V(f.x,0,f.z).normalize(),wide=!inS&&!cine&&G.state!='menu',c=cam.position.clone().addScaledVector(f,wide?55:focus);if(wide){U.uS.value.set(76,120);c.copy(EYE).addScaledVector(fl,60)}else if(inS&&!cine)U.uS.value.set(cl(focus*fnow*.03,14,60),150);else{U.uS.value.set(34,52);c.copy(cam.position).addScaledVector(fl,20)}U.uC.value.set(c.x,c.z);
 const w=focus*Math.tan(fnow*Math.PI/360)*cam.aspect,sc=sun.shadow.camera,k=wide?150:cine||G.state=='menu'?13:cl(w*5,22,60),v=wide?70:cine||G.state=='menu'?7:cl(w*.4+9,10,22);const sp=wide?EYE.clone().addScaledVector(fl,190):cine||G.state=='menu'?cam.position.clone().addScaledVector(fl,3):c;sp.y=surf(sp.x,sp.z);
 sun.target.position.copy(sp);sun.position.copy(sp).addScaledVector(SUN,300);sc.left=-k;sc.right=k;sc.top=v;sc.bottom=-v;sc.updateProjectionMatrix();
 // hits
 if(pend&&!cine&&T0>=pend.at)impact();
 if(wd>0){const n=Math.ceil(wd/.017);for(let i=0;i<n;i++)bursts.step(wd/n)}
 // markers
 const seen={};for(const m of mel)if(m.alive)seen[m.st]=(seen[m.st]||0)+1;const used={};for(const m of mel){const e=m.el;if(!show||!m.alive||inS||used[m.st]){e.hidden=true;continue}const p=m.o.position.clone().project(cam);if(p.z>1||Math.abs(p.x)>1.1){e.hidden=true;continue}used[m.st]=1;e.hidden=false;e.style.transform=`translate(${(p.x+1)*W/2}px,${(1-p.y)*Hh/2-4}px)`;e.textContent=m.d+' m'+(seen[m.st]>1?' ×'+seen[m.st]:'')}
 const ar=show&&inS&&near&&near.ang>fov*Math.PI/360*.92;$('arrow').hidden=!ar;if(ar){const p=near.p.clone().applyMatrix4(cam.matrixWorldInverse),a=Math.atan2(-p.y,p.x);$('arrow').style.transform=`rotate(${a}rad) translateX(${Math.min(W,Hh)*.42}px)`}
 reticle();rend.render(scene,cam)}
// follow the bullet, then watch the melon go
function cinema(dt){const c=cine,r=c.r,d=r.dir;c.fov=46;const side=V(-d.z,0,d.x).normalize();
 if(c.ph==0){c.k+=dt/1.5;const s=c.k<1?mix(.01,.965,c.k**1.6):.965;T0=c.t0+s*r.t;const b=along(r,s);bullet.position.copy(b);bullet.lookAt(b.clone().add(d));bullet.children[0].rotation.z+=dt*30;cam.position.copy(b).addScaledVector(d,-.62).addScaledVector(side,.13*Math.cos(c.k*2.5)).add(V(0,.085,0));cam.lookAt(b.clone().addScaledVector(d,1.6));c.fov=52;if(c.k>=1){c.ph=1;c.k=0}}
 else{const m=r.m.o.position;if(c.ph==1){c.k+=dt/.75;const s=mix(.965,1,Math.min(1,c.k));T0=c.t0+s*r.t;const b=along(r,s);bullet.position.copy(b);bullet.lookAt(b.clone().add(d));if(!c.p)c.p=r.pt.clone()}
  else{c.k+=dt;ts=c.k<1.7?.055+.03*c.k:Math.min(1,ts+dt*.7)}
  const o=(c.o=(c.o||0)+dt)*.13;cam.position.copy(c.p||m).addScaledVector(side,1.35-o*.25).addScaledVector(d,-.95+o*1.5).add(V(0,.28,0));cam.position.y=Math.max(cam.position.y,surf(cam.position.x,cam.position.z)+.4);cam.lookAt((c.p||m).clone().addScaledVector(d,.15));
  if(c.ph==1&&c.k>=1){T0=pend.at;impact()}if(c.ph==2&&c.k>3.6){const w=mel.every(m=>!m.alive);if(!w)endCine();else c.k=3.6}}
 focus=3}

equip();menu();
if(test){window.G={simulate,at,T,get T0(){return T0},get stands(){return stands},scene,cam,frame,begin,fire,menu,openMap,level,surf,H,U,EYE,get L(){return L},pickLevel(i){pick=i;drawMap()},toggle,finish,st:G,get mel(){return mel},unlock(n,g,s){cleared=n;gi=g;si=s;kept.g=3;kept.s=3;equip();levels()},openRack,shut,set(o){if('sh'in o)shake=0;if('yaw'in o)yaw=o.yaw;if('pit'in o)pit=o.pit;if('mag'in o){mag=o.mag;zoomUI()}if('s'in o){scoped=sTarget=o.s;ui()}if('dpr'in o){dpr=o.dpr;size()}},aim(i,m){const d=mel[i].o.position.clone().sub(EYE);yaw=Math.atan2(d.x,-d.z);pit=Math.asin(d.y/d.length());shake=0;if(m)mag=m;zoomUI()},cine:()=>cine,rend}}
else{let l=performance.now();const loop=n=>{const raw=(n-l)/1000,dt=Math.min(.05,raw);l=n;frame(dt);
  // step the sharpness down if this device cannot hold a smooth rate
  if(raw<.2){slow=slow*.97+raw*.03;if(slow>.0245&&dpr>1.05&&U.uT.value>3){dpr=Math.max(1,dpr-.25);slow=.012;size()}}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
frame(.016);$('load').style.opacity=0;$('load').style.pointerEvents='none';setTimeout(()=>$('load').remove(),700);
