// The 100 levels: which place, what light and weather, and where the melons go
import {PLACES} from './places.js';
import {rng} from './world.js';
export const N=100;
// sky colours by time of day: zenith, horizon, haze, sun, cloud light, cloud shade, ambient, sunlight, [sun bearing, sun height], sun strength, cloud cover, day
const TIME={
 dawn:['#5779a6','#f3cfae','#dcc3b0','#ffc489','#fff0df','#a79aa6','#767c94','#a8875c',[100,9],3.6,.42,1],
 morning:['#3f7cc4','#d3e2ea','#c4d4da','#ffeac8','#ffffff','#b4c2d2','#7c8794','#9a8f74',[108,27],4.2,.55,.8],
 noon:['#2466be','#bcd9ec','#b7cfdc','#fff6e2','#ffffff','#a9bccf','#7d8892','#a49f8b',[190,58],4.4,.62,.55],
 afternoon:['#3a78bf','#dfe3da','#cfd3c8','#ffe3b4','#fffaf0','#a8b0ba','#78808a','#a69272',[242,26],4.2,.6,.85],
 golden:['#4d78ae','#fbcf9e','#e3bf9c','#ffb163','#ffe6c6','#a58f98','#757a92','#a5835a',[250,8],3.7,.5,1],
 rain:['#7c8b94','#bfc9cb','#b4bfc1','#e8eef0','#c6cfd2','#7e8a92','#a0a8aa','#2c2e2e',[200,48],1.1,1.25,.1]};
const LOOK={ // grass a, grass b, sand or soil, water, far hills, grass height
 beach:['#567030','#7c7d44','#cbb184','#1f6f86','#4d6b4c',.9],fort:['#587334','#84834a','#c4a87a','#1f6b80','#4d6b4c',.6],water:['#517432','#738242','#8d7a58','#3a5f56','#4a6b45',1.2],paddy:['#648c30','#8a9a40','#8a7650','#4a6a58','#4a6b45',1.9],
 forest:['#4c6a2a','#77783a','#7d6a4a','#3e5c50','#36552f',1.1],tea:['#4c7029','#65873a','#7c5c3a','#41605a','#41643a',.75],hill:['#6c853c','#929350','#8a6a48','#41605a','#587444',.8]};
const SHAPE={beach:[8,.35,.15,0],fort:[8,.4,.15,0],water:[7,.3,.12,0],paddy:[8,.12,.06,0],forest:[13,1.3,.7,0,0,0,16],tea:[19,1.6,.6,5,5,0,24],hill:[18,2,.8,4,6,0,15]};
const KIND={beach:['post','table','boat','crate','swing','rock','zip'],fort:['wall','crate','post','table','swing','boat'],water:['boat','post','house','crate','zip','fence','boat'],paddy:['bales','fence','post','table','zip','bales'],forest:['post','rock','swing','crate','zip'],tea:['crate','fence','table','zip','rock','swing'],hill:['rock','fence','post','swing','bales','zip']};
const TIMES={beach:['golden','morning','afternoon','dawn','noon'],fort:['golden','afternoon','morning'],water:['dawn','golden','morning','afternoon'],paddy:['morning','golden','dawn','afternoon'],forest:['morning','afternoon','rain','dawn'],tea:['dawn','morning','afternoon','golden'],hill:['morning','golden','afternoon','dawn']};
export const CAP={post:1,rock:1,crate:1,swing:1,zip:1,table:3,bales:3,fence:3,wall:3,boat:2,house:3};
export const MOVES={swing:1,zip:1,boat:1};
const cache={};let seen={};
{const c={};PLACES.forEach((p,i)=>{c[p[4]]=(c[p[4]]||0)+1;seen[i]=c[p[4]]-1})}
export function level(i){if(cache[i])return cache[i];const p=PLACES[i],sc=p[4],r=rng(i*31+7),k=i/99,T=TIMES[sc];
 // distance grows quickly at first, then slowly; every tenth level is a festival with more melons and a clock
 const fest=(i+1)%10==0,ease=(i%10)==0&&i?-25:0,far=92+(i<3?i*28:60+345*Math.pow((i-2)/97,.72))+ease+(fest?-30:0),near=far*(i<3?.92:.72);
 const want=fest?6+Math.round(k*3):Math.min(8,3+Math.round(k*3.2)+(i%4==3?1:0)),ks=KIND[sc],s=[];let left=want,n=0;
 while(left>0&&s.length<6){const kd=ks[(i+n*2+(r()<.4?1:0))%ks.length],c=Math.min(left,CAP[kd],i<2?2:3);if(kd=='house'&&s.some(q=>q[0]=='house')){n++;continue}s.push([kd,0,near+(far-near)*(s.length?r():1),c]);left-=c;n++}
 const time=T[(seen[i]+(i%3==2?1:0))%T.length],small=i<18?1:i%5==2?.66:i%3==1&&i>45?.72:i>70?.85:1;
 return cache[i]={i,name:p[0],district:p[1],lat:p[2],lon:p[3],scene:sc,mark:p[5],view:p[6],s,time,fest,small,secs:fest?Math.round(75-k*15):0,w:i<4?0:.5+k*5.5*(.6+.4*r()),max:Math.max(...s.map(q=>q[2])),
  sky:TIME[time],look:LOOK[sc],shape:SHAPE[sc]}}
