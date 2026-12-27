// Turns a level into a finished place: light, land, water, trees, landmarks and target positions
import * as T from 'three';
import {U,SUN,EYE,H,shore,paintSky,plant,rng} from './world.js';
import {landmark} from './stands.js';
import {PLACES} from './places.js';
const raw=(c,h)=>c.setStyle(h,T.LinearSRGBColorSpace),B=U.uB.value,h=U.uH.value;let marks=[];
export const wet=()=>h[7]!=0||B.w>0;
export const surf=(x,z)=>wet()?Math.max(H(x,z),0):H(x,z);
const clearLine=(x,y,z)=>{const dx=x-EYE.x,dy=y-EYE.y,dz=z-EYE.z,L=Math.hypot(dx,dz);for(let s=5;s<L-1.2;s+=3){const t=s/L;if(H(EYE.x+dx*t,EYE.z+dz*t)>EYE.y+dy*t-.12)return false}return true};
export function goTo(scene,sun,L,menu,sea){
 const r=rng(L.i*17+3),[zen,hor,hz,sc,cb,cs,am,li,sp,pw,cl,day]=L.sky,far=Math.max(...L.s.map(q=>q[2])),sc0=L.scene;let view=L.view??[0,60,120,200,300][L.i%5];
 h.fill(0);L.shape.forEach((v,i)=>h[i]=v);h[5]=r()*6;B.set(0,0,0,0);
 if(sc0=='beach'||sc0=='fort'){h[7]=L.i%2?-1:1;B.x=42+r()*8;B.y=-.04-r()*.1;view=(h[7]>0?160:340)-h[7]*Math.atan(B.y)*57.3}
 if(sc0=='water'){B.z=46;B.w=Math.max(86,far*.78-12)}
 sea.visible=wet();EYE.set(0,H(0,0)+1.65,0);
 const az=(sp[0]+(r()-.5)*16-view)*Math.PI/180,el=(sp[1]+(r()-.5)*sp[1]*.25)*Math.PI/180;SUN.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
 for(const[k,v]of[['uZen',zen],['uHor',hor],['uHz',hz],['uSunC',sc],['uCb',cb],['uCs',cs],['uAm',am],['uLi',li],['uGA',L.look[0]],['uGB',L.look[1]],['uSC',L.look[2]],['uSea',L.look[3]],['uHill',L.look[4]]])raw(U[k].value,v);
 U.uCl.value=cl+(r()-.5)*.25;U.uVA.value=view*Math.PI/180;U.uSeed.value=r()*40;U.uDay.value=day;U.uGh.value=L.look[5];U.uSand.value=sc0=='beach'?1:sc0=='fort'?.6:0;U.uRow.value=sc0=='tea'?1:0;U.uPad.value=sc0=='paddy'?1:0;
 const mist=(L.time=='dawn'?1.7:L.time=='rain'?1.5:L.time=='noon'?.7:1)*(sc0=='forest'?1.15:1);U.uFg.value.set(2.2e-6*mist,560,656);scene.fog.density=Math.sqrt(2.2e-6*mist);scene.fog.color.set(hz);
 sun.color.set(sc);sun.intensity=pw;const env=paintSky(scene,L.i,L);
 // targets
 const out=[],W={table:1.6,bales:1.6,fence:2.2,wall:2.6,house:5,boat:9,zip:5,swing:2};
 if(!menu)L.s.forEach(([k,,d,n],i)=>{let best=null;const water=k=='boat'||k=='house';
  for(let t=0;t<900&&!best;t++){const kk=t>600?(water?k:'post'):k,wide=W[kk]||1.2;let D=d*(1+(r()-.5)*Math.min(.5,t/500)),x;
   if(sc0=='water')D=water?B.z+22+r()*Math.max(0,B.w-B.z-44):B.w+7+wide*.4+r()*Math.max(4,far-B.w-7)*(1+t/600);
   x=(r()-.5)*2*(.12+Math.min(.1,t/3000))*D+(i-(L.s.length-1)/2)*4;
   if(sc0!='water'&&water)x=h[7]*(B.x+B.y*D+(k=='boat'?26:30)+r()*16);if(Math.abs(x)>(water?.3:.23)*D)continue;
   const g=[-wide,0,wide].map(o=>H(x+o,-D));if(water?g.some(v=>v>-.75):(wet()&&g.some(v=>v<.55))||Math.max(...g)-Math.min(...g)>(kk=='post'||kk=='rock'?9:.22*wide+.25))continue;
   if(out.some(o=>Math.abs(Math.atan2(o.x,o.d)-Math.atan2(x,D))<(wide+(W[o.k]||1.2)+1.2)/Math.min(D,o.d)))continue;
   if(!water&&[-wide,0,wide].some(o=>!clearLine(x+o,H(x,-D)+.75,-D)))continue;best={k:kk,x,d:D,n:Math.min(n,kk==k?n:1)}}
  if(best)out.push(best)});
 const list=menu||out.map(o=>[o.k,o.x,o.d,o.n]),mx=menu?160:Math.max(...list.map(o=>o[2]));
 // landmarks
 for(const m of marks){scene.remove(m);m.traverse(o=>o.geometry?.dispose())}marks=[];
 const place=(k,x,d,big)=>{const m=landmark(k,x,-d,big);marks.push(m);scene.add(m);return m},free=(x,d,w)=>list.every(o=>Math.abs(Math.atan2(o[1],o[2])-Math.atan2(x,d))>w/d+3/o[2]||o[2]>=mx+1e3),find=(f,w)=>{for(let t=0;t<400;t++){const[x,d]=f();if(free(x,d,w))return[x,d]}};
 const land=h[7]||1;let p;
 if(L.mark=='light'&&(p=find(()=>{const d=210+r()*170;return[-land*d*(.12+r()*.28),d]},5)))place('light',...p);
 if(L.mark=='net'){if(sc0=='water')p=find(()=>[(r()-.5)*.6*(B.w-8),B.w-9],24);else p=find(()=>{const d=120+r()*90;return[land*(B.x+B.y*d+2),d]},26);if(p){const m=place('net',p[0],p[1],3);m.position.y=.4;if(land<0&&sc0!='water')m.rotation.y=Math.PI}}
 if(sc0=='fort')place('fort',-land*8,Math.min(mx+20,540),70);
 if(sc0=='water'||L.mark=='boat'||L.mark=='house'){const kd=L.mark=='house'?'house':'boat';if(p=find(()=>{const d=sc0=='water'?B.z+20+r()*(B.w-B.z-40):110+r()*160;return[sc0=='water'?(r()<.5?-1:1)*d*(.2+r()*.25):land*(B.x+B.y*d+30+r()*20),d]},12)){const m=place(kd,...p);m.rotation.y=(r()-.5)*.8}}
 // trees: [kind, x, z, height, turn]
 const TR=[],ok=(x,d,m=0)=>(Math.abs(x)>.24*d+7+m||d>mx+16+m)&&(!wet()||H(x,-d)>.75)&&marks.every(k=>Math.hypot(k.position.x-x,k.position.z+d)>(L.scene=='fort'?1:9))&&!(sc0=='fort'&&Math.abs(d-mx-20)<9&&Math.abs(x)<48),many=(n,f)=>{for(let i=0,t=0;i<n&&t<n*12;t++){const q=f();if(q&&ok(q[1],q[2],q[5]||0)){TR.push([q[0],q[1],-q[2],q[3],r()*6.28]);i++}}},ang=(a,b)=>{const d=a+(b-a)*Math.sqrt(r()),t=(r()-.5)*1.5;return[Math.sin(t)*d,Math.cos(t)*d]};
 const palmy=()=>r()<.5?4:5;
 if(sc0=='beach'||sc0=='fort'){many(sc0=='fort'?90:150,()=>{const[x,d]=ang(26,630);return shore(x,-d)>30?[palmy(),x,d,11+r()*8]:0});many(26,()=>{const[x,d]=ang(40,560);return shore(x,-d)>44?[r()<.7?3:1,x,d,2+r()*3]:0})}
 if(sc0=='water'){many(190,()=>{const[x,d]=ang(B.w,B.w+170);return d>B.w+2?[palmy(),x,d,11+r()*8]:0});many(10,()=>{const[x,d]=ang(14,44);return Math.abs(x)>12?[palmy(),x,d,12+r()*5]:0});many(60,()=>{const[x,d]=ang(B.w,B.w+120);return d>B.w+3?[r()<.6?3:r()*2|0,x,d,r()<.6?2.4+r()*2:9+r()*5]:0})}
 if(sc0=='paddy'){many(120,()=>{const d=(1+(r()*22|0))*26,x=(r()-.5)*1.5*d;return d>70?[palmy(),x+(r()-.5)*4,d+(r()-.5)*4,11+r()*7]:0});many(90,()=>{const[x,d]=ang(mx+40,640);return[r()<.75?palmy():r()*2|0,x,d,11+r()*7]})}
 if(sc0=='forest'){many(230,()=>{const[x,d]=ang(34,640),k=r();return[k<.46?0:k<.86?1:k<.93?4:5,x,d,13+r()*11]});many(120,()=>{const[x,d]=ang(24,520);return[3,x,d,1.8+r()*2.6]})}
 if(sc0=='tea'){many(75,()=>{const[x,d]=ang(40,620);return[r()<.7?2:0,x,d,10+r()*8]})}
 if(sc0=='hill'){let cx=0,cd=0,c=0;many(130,()=>{if(c--<=0){[cx,cd]=ang(70,620);c=6+r()*14}const x=cx+(r()-.5)*34,d=cd+(r()-.5)*34;return d>30?[r()<.55?1:r()<.6?0:3,x,d,r()<.4?3+r()*2:7+r()*5]:0})}
 plant(TR,sun,env);return{list,env,mx}}
