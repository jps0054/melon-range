// Rifles and scopes: what they do, when they unlock, how they look
import * as T from 'three';
// at = levels cleared to unlock. v speed m/s, dr drag, wait seconds between shots, sway drift, kick recoil, extra rounds, pow burst strength
export const GUNS=[
 {n:'Ranger',d:'Wooden bolt-action. A good all-rounder.',at:0,v:820,dr:.0006,wait:1.25,sway:1,kick:1,extra:0,pow:1,bars:[.5,.45,.55]},
 {n:'Quickfire',d:'Semi-automatic. Fast follow-up shots and three spare rounds, but it drifts more.',at:3,v:790,dr:.00068,wait:.38,sway:1.35,kick:.65,extra:3,pow:.9,bars:[.42,1,.32]},
 {n:'Longshot',d:'Heavy barrel and bipod. Very steady, with less drop and wind drift.',at:10,v:930,dr:.0004,wait:1.4,sway:.5,kick:.9,extra:0,pow:1.1,bars:[.75,.4,.95]},
 {n:'Thunder',d:'Big-bore giant. The flattest shot and the biggest burst, with a slow reload.',at:22,v:1020,dr:.00026,wait:2,sway:.75,kick:1.9,extra:0,pow:1.6,bars:[1,.2,.72]}];
export const SCOPES=[
 {n:'3–9×',d:'Clear, simple crosshair',at:0,lo:3,hi:9,to:'200 m'},{n:'4–16×',d:'Numbered hold marks',at:5,lo:4,hi:16,to:'300 m'},
 {n:'5–25×',d:'Hold marks plus wind dots',at:14,lo:5,hi:25,to:'400 m'},{n:'8–40×',d:'Lit red centre, finest detail',at:28,lo:8,hi:40,to:'500 m'}];
let M;const box=(w,h,d,x,y,z,m,G,rx=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.x=rx;G.add(o);return o};
const cyl=(a,b,z0,z1,y,m,G,x=0)=>{const g=new T.CylinderGeometry(a,b,Math.abs(z1-z0),32);g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.set(x,y,(z0+z1)/2);G.add(o);return o}; // a = radius at front (z0)
function side(pts,depth,m,G,holes=[],bev=.008){const s=new T.Shape();const go=(q,p)=>p.forEach((a,i)=>i?(a.length==4?q.quadraticCurveTo(-a[0],a[1],-a[2],a[3]):q.lineTo(-a[0],a[1])):q.moveTo(-a[0],a[1]));go(s,pts);s.closePath();for(const h of holes){const p=new T.Path();go(p,h);p.closePath();s.holes.push(p)}
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:5,curveSegments:14}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.9,.012+((u.getY(i)*.5+.09)%.1+.1)%.1);
 const o=new T.Mesh(g,m);o.rotation.y=Math.PI/2;o.position.x=-depth/2;G.add(o);return o}
export function buildGun(gi,si,tx,env){const first=!M;
 M??={st:new T.MeshStandardMaterial({color:'#4a4d52',metalness:.9,roughness:.34,envMapIntensity:1.7}),mt:new T.MeshStandardMaterial({color:'#2b2c2f',metalness:.6,roughness:.48,envMapIntensity:1.7}),po:new T.MeshStandardMaterial({color:'#232426',roughness:.7,envMapIntensity:1.6}),rb:new T.MeshStandardMaterial({color:'#141414',roughness:.95}),
  wd:new T.MeshPhysicalMaterial({map:tx.wood,color:'#c4783f',roughness:.45,clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:1.4}),tan:new T.MeshStandardMaterial({color:'#8f7a57',roughness:.62,envMapIntensity:1.4}),gr:new T.MeshStandardMaterial({color:'#4b5540',roughness:.62,envMapIntensity:1.5}),
  gl:new T.MeshPhysicalMaterial({color:'#1a2440',metalness:1,roughness:.05,envMapIntensity:2.2}),red:new T.MeshStandardMaterial({color:'#c22a35',roughness:.4,metalness:.4})};
 for(const k in M){M[k].envMap=env;if(first)M[k].envMapIntensity*=.62}
 const G=new T.Group(),{st,mt,po,rb,wd,tan,gr,gl,red}=M;
 const bolt=(z,k=1)=>{const b=new T.Mesh(new T.CapsuleGeometry(.0045*k,.05*k,4,10),st);b.rotation.z=-1.05;b.position.set(.042*k,-.006,z);const h=new T.Mesh(new T.SphereGeometry(.0105*k,20,14),st);h.position.set(.066*k,-.02,z);G.add(b,h)};
 const guard=(z,y,m)=>{const t=new T.Mesh(new T.TorusGeometry(.026,.003,8,24,Math.PI),m);t.rotation.set(Math.PI,Math.PI/2,0,'YXZ');t.position.set(0,y,z);G.add(t);box(.005,.022,.005,0,y-.008,z+.003,st,G,.25)};
 const grip=(m,z=-.09)=>side([[z-.018,-.03],[z+.022,-.03],[z+.055,-.125],[z+.012,-.132]],.018,m,G,[],.007);
 const rail=(a,b,y=.021)=>{box(.02,.008,b-a,0,y,(a+b)/2,mt,G);for(let z=a+.008;z<b;z+=.016)box(.021,.005,.008,0,y+.006,z,mt,G)};
 const legs=(z,m)=>{for(const s of[-1,1]){const l=cyl(.0055,.007,z-.24,z,-.058,m,G,s*.02);const f=cyl(.009,.009,z-.262,z-.238,-.058,rb,G,s*.02)}box(.05,.02,.03,0,-.052,z,m,G)};
 if(gi==0){cyl(.0095,.0135,-1.05,-.4,0,st,G);cyl(.0165,.0165,-.41,-.14,0,st,G);box(.004,.012,.02,0,.014,-1.02,st,G);
  side([[-.80,0],[-.83,-.01,-.80,-.026],[-.4,-.044],[-.17,-.048],[-.11,-.052,-.075,-.1],[-.06,-.122,-.035,-.112],[-.01,-.085,.05,-.083],[.24,-.142],[.246,-.012],[.05,.002],[-.02,-.0,-.055,-.028],[-.085,-.036,-.12,-.004]],.022,wd,G,[],.0105);
  side([[.248,-.147],[.262,-.147],[.268,-.008],[.254,-.008]],.026,rb,G,[],.008);guard(-.15,-.055,st);bolt(-.17)}
 if(gi==1){cyl(.009,.011,-.95,-.66,0,st,G);cyl(.0155,.0155,-1.02,-.95,0,mt,G);for(let i=0;i<4;i++)box(.034,.004,.007,0,.003,-1.005+i*.014,rb,G);
  const hg=cyl(.026,.026,-.7,-.36,-.004,po,G);for(let i=0;i<6;i++)for(const s of[-1,1])box(.008,.012,.034,s*.0235,-.004,-.66+i*.05,rb,G);
  side([[-.36,.022],[-.1,.022],[-.08,.0],[-.09,-.03],[-.2,-.045],[-.35,-.045]],.026,mt,G,[],.006);side([[-.275,-.045],[-.205,-.045],[-.215,-.13],[-.225,-.165,-.25,-.19],[-.315,-.172],[-.285,-.13,-.275,-.045]],.014,po,G,[],.005);
  grip(po);guard(-.145,-.045,mt);cyl(.014,.014,-.085,.08,-.006,mt,G);side([[.0,.012],[.235,.012],[.235,-.125],[.2,-.125],[.12,-.04],[.0,-.03]],.022,po,G,[[[.12,-.012],[.205,-.012],[.205,-.085]]],.007);box(.034,.145,.014,0,-.056,.25,rb,G);rail(-.68,-.1,.027)}
 if(gi==2){cyl(.0145,.0165,-1.1,-.4,0,st,G);cyl(.024,.024,-1.34,-1.09,0,mt,G);for(let i=0;i<8;i++){const a=i/8*6.283,o=cyl(.0032,.0032,-1.06,-.52,Math.sin(a)*.0145,rb,G,Math.cos(a)*.0145)}
  cyl(.0185,.0185,-.41,-.12,0,st,G);side([[-.74,.008],[-.12,.008],[-.1,-.01],[-.09,-.035],[-.2,-.052],[-.72,-.044]],.034,tan,G,[],.008);for(let i=0;i<5;i++)box(.053,.014,.045,0,-.018,-.69+i*.062,rb,G);
  side([[-.29,-.05],[-.215,-.05],[-.222,-.125],[-.3,-.12]],.018,po,G,[],.004);grip(tan);guard(-.145,-.05,po);side([[-.08,.0],[.07,.0],[.23,-.0],[.235,-.13],[.17,-.13],[.11,-.055],[-.06,-.035]],.026,tan,G,[[[.1,-.025],[.2,-.025],[.2,-.1],[.165,-.1]]],.008);box(.036,.022,.14,0,.018,.13,po,G);box(.036,.145,.018,0,-.062,.255,rb,G);bolt(-.165,1.1);rail(-.7,-.12,.0225);legs(-.7,mt)}
 if(gi==3){cyl(.0155,.021,-1.28,-.42,0,st,G);box(.062,.04,.1,0,0,-1.32,mt,G);for(let i=0;i<3;i++)box(.064,.024,.013,0,0,-1.35+i*.028,rb,G);cyl(.026,.026,-.45,-.1,0,mt,G);
  side([[-.78,.012],[-.1,.012],[-.08,-.03],[-.2,-.062],[-.74,-.052]],.044,gr,G,[],.009);for(let i=0;i<4;i++)box(.064,.016,.06,0,-.02,-.71+i*.085,rb,G);side([[-.34,-.06],[-.21,-.06],[-.22,-.165],[-.35,-.158]],.028,po,G,[],.005);
  grip(gr);guard(-.15,-.058,po);side([[-.08,.004],[.08,.012],[.24,.012],[.25,-.15],[.18,-.15],[.1,-.06],[-.06,-.036]],.032,gr,G,[[[.11,-.03],[.205,-.03],[.205,-.115],[.175,-.115]]],.009);box(.044,.17,.026,0,-.068,.275,rb,G);bolt(-.16,1.3);rail(-.74,-.1,.03);legs(-.72,mt)}
 // scope: grows with its power
 const k=[1,1.12,1.25,1.42][si],yb=[.058,.066,.066,.074][gi],y=yb+.006*(k-1)*4,L=.13*k,c=-.235;const o0=c-L-.09*k,o1=c-L;
 cyl(.0145*k**.5,.0145*k**.5,c-L,c+L,y,mt,G);cyl(.0265*k,.0155*k**.5,o1-.055*k,o1,y,mt,G);cyl(.0265*k,.0265*k,o0-.02*k,o1-.054*k,y,mt,G);cyl(.0155,.0215,c+L-.04,c+L+.01,y,mt,G);cyl(.0215,.0225,c+L+.01,c+L+.058,y,mt,G);cyl(.0235,.0235,c+L+.02,c+L+.036,y,rb,G);
 const f=new T.Mesh(new T.CircleGeometry(.0245*k,40),gl);f.rotation.y=Math.PI;f.position.set(0,y,o0-.0205*k);G.add(f);const e=new T.Mesh(new T.CircleGeometry(.019,40),gl);e.position.set(0,y,c+L+.0585);G.add(e);
 for(const z of[c-L*.6,c+L*.5]){cyl(.0195*k**.5,.0195*k**.5,z-.011,z+.011,y,st,G);box(.019,y-.016,.02,0,(y+.012)/2-.004,z,st,G)}
 const tur=(r,h,rz)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r*1.08,h,28),mt);o.rotation.z=rz;const d=.0145+h/2;o.position.set(-Math.sin(rz)*d,y+Math.cos(rz)*d,c);G.add(o);const q=new T.Mesh(new T.CylinderGeometry(r*1.09,r*1.09,h*.35,28),rb);q.rotation.z=rz;q.position.set(-Math.sin(rz)*d*1.15,y+Math.cos(rz)*d*1.15,c);G.add(q)};tur(.011*k,.022*k,0);tur(.010*k,.018*k,-Math.PI/2);if(si>1)tur(.012*k,.018*k,Math.PI/2);if(si>2)cyl(.0385,.0385,o0-.004,o0+.004,y,red,G);
 return G}
