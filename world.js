// Builds each Kerala landscape: sky and real skyline, ground, sea and backwaters, trees
import * as T from 'three';
export const SUN=new T.Vector3(.8,.3,-.5).normalize(),EYE=new T.Vector3();
const h_=new Float32Array(10),B=new T.Vector4(),V3=(a,b,c)=>new T.Vector3(a,b,c),PI=Math.PI;
export const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const rng=s=>{s=(s*7919+17)%2147483647;for(let i=0;i<4;i++)s=s*16807%2147483647;return()=>(s=s*16807%2147483647)/2147483647};
// distance inland from the shore (beach scenes); the same sums run in the shaders below
export const shore=(x,z)=>B.x-B.y*z+6*Math.sin(-z*.02+h_[5])-x*h_[7];
export const H=(x,z)=>{const d=-z,s=Math.sin;let h=h_[0]*Math.exp(-(x*x+z*z)/1444)+h_[1]*s(x*.021+1.3)*s(d*.017+.4)+h_[2]*s(x*.05-d*.03)+h_[3]*ss(380,640,d)+h_[4]*(s(x*.013+h_[5])*s(d*.011+h_[5]*1.7)+.5*s(x*.027-d*.019+h_[5]))+h_[6]*ss(50,260,Math.abs(x));
 if(h_[7]){const k=shore(x,z);h=h*ss(0,45,k)+Math.min(2.4,Math.max(-4,k*.055))}
 if(B.w>0){const b=8*s(x*.03+h_[5]),w=ss(B.z+b,B.z+14+b,d)*(1-ss(B.w-14+b,B.w+b,d));h=(h+1.1)*(1-w)-2.5*w}return h};
const C=()=>({value:new T.Color()});
export const U={tP:{value:null},tG:{value:null},tS:{value:null},uEye:{value:EYE},uH:{value:h_},uB:{value:B},uSun:{value:SUN},uSunC:C(),uAm:C(),uLi:C(),uZen:C(),uHor:C(),uHz:C(),uCb:C(),uCs:C(),uHill:C(),uSea:C(),uGA:C(),uGB:C(),uSC:C(),uCl:{value:.4},uVA:{value:0},uSeed:{value:0},uFg:{value:new T.Vector3(2.6e-6,550,656)},uSand:{value:0},uRow:{value:0},uPad:{value:0},uGh:{value:1},uDay:{value:1},
 uT:{value:0},uC:{value:new T.Vector2()},uS:{value:new T.Vector2(70,130)},uPx:{value:.001},uW:{value:0},uClr:{value:Array.from({length:10},()=>V3(0,0,-1))},uSc:{value:0},uPz:{value:new T.Vector2(4096,2048)}};
const lit=u=>({...T.UniformsUtils.clone(T.UniformsLib.lights),...u});
const NO=`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*N(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const GL=`precision highp float;
uniform sampler2D tP,tG;uniform vec3 uEye,uSun,uSunC,uAm,uLi,uGA,uGB,uSC,uFg,uSea;uniform float uH[10],uSand,uRow,uPad,uT;uniform vec4 uB;${NO}
float shore(vec2 p){return uB.x-uB.y*p.y+6.*sin(-p.y*.02+uH[5])-p.x*uH[7];}
float H(vec2 p){float d=-p.y;float h=uH[0]*exp(-dot(p,p)/1444.)+uH[1]*sin(p.x*.021+1.3)*sin(d*.017+.4)+uH[2]*sin(p.x*.05-d*.03)+uH[3]*smoothstep(380.,640.,d)+uH[4]*(sin(p.x*.013+uH[5])*sin(d*.011+uH[5]*1.7)+.5*sin(p.x*.027-d*.019+uH[5]))+uH[6]*smoothstep(50.,260.,abs(p.x));
 if(uH[7]!=0.){float k=shore(p);h=h*smoothstep(0.,45.,k)+clamp(k*.055,-4.,2.4);}
 if(uB.w>0.){float b=8.*sin(p.x*.03+uH[5]);float w=smoothstep(uB.z+b,uB.z+14.+b,d)*(1.-smoothstep(uB.w-14.+b,uB.w+b,d));h=mix(h+1.1,-2.5,w);}return h;}
vec2 duv(vec3 d){return vec2(.5+atan(d.x,-d.z)/3.14159265,.5+asin(clamp(d.y,-.86,.86))*.47746);}
float sandy(vec2 p,float h){float a=0.;if(uH[7]!=0.)a=uSand*(1.-smoothstep(34.,48.,shore(p)+10.*N(p*.09)));if(uB.w>0.)a=max(a,1.-smoothstep(.3,.75,h+.3*N(p*.4)));return a;}
vec3 gcol(vec2 p,float h,out float sd){float n=N(p*.03)*.6+N(p*.11)*.4;vec3 c=mix(uGA,uGB,smoothstep(.3,.7,n));
 if(uPad>0.){vec2 g=vec2(p.x+4.*sin(p.y*.02),p.y)/vec2(38.,26.);vec2 id=floor(g),f=abs(fract(g)-.5);float r=h1(id);c*=mix(vec3(.86,1.,.8),vec3(1.12,1.03,.82),r);float b=smoothstep(.475,.49,max(f.x,f.y));c=mix(c,vec3(.36,.34,.17),b*.8);}
 sd=sandy(p,h);vec3 s=uSC*(.9+.16*N(p*.8));s*=mix(.58,1.,smoothstep(.12,.55,h));return mix(c,s,sd);}
float row(vec2 p,float h){return max(abs(fract(h*.62+.16*N(p*.16)+p.x*.10-p.y*.36)-.5)*2.,1.-smoothstep(26.,42.,length(p)));}
float fogf(float d){return clamp(1.-exp(-d*d*uFg.x)+smoothstep(uFg.y,uFg.z,d),0.,1.);}
vec3 mist(vec3 w){vec2 q=duv(normalize(w-cameraPosition));return textureLod(tP,q,3.).rgb;}`;

// ---------- sky, clouds and the hills that really stand around each place ----------
const skyF=eq=>`precision highp float;varying vec2 v;uniform sampler2D tS;uniform vec3 uSun,uSunC,uZen,uHor,uHz,uCb,uCs,uHill,uSea,uGA;uniform vec4 uB;uniform float uH[10],uCl,uVA,uSeed,uDay,uE;${NO}
 float line(float b,float r){return texture2D(tS,vec2(b/6.2831853,r)).r;}
 void main(){float a=${eq?'(v.x-.25)*6.2831853':'(v.x-.5)*3.14159265'},e=(v.y-.5)*${eq?'3.14159265':'2.0943951'};vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));float el=degrees(e),b=uVA+a,px=.05;
  float s=max(dot(d,uSun),0.),up=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-up*4.2));c+=uSunC*(pow(s,6.)*.14+pow(s,40.)*.22+pow(s,400.)*.5)*uDay;c+=uSunC*smoothstep(.99988,.99993,s)*(2.+uE*60.)*uDay;
  if(d.y>.004){vec2 p=d.xz/(d.y+.13)*1.25+uSeed;p+=.35*vec2(fbm(p*1.7),fbm(p*1.7+9.));float f=fbm(p),g=fbm(p+normalize(uSun.xz)*.16);float den=smoothstep(.72-uCl*.45,.98-uCl*.45,f);float li=clamp(.55+(f-g)*2.6,0.,1.);vec3 cc=mix(uCs,uCb,li)+uSunC*pow(s,12.)*.25*uDay;cc=mix(cc,uHor,(1.-smoothstep(.0,.3,d.y))*.55);c=mix(c,cc,den*smoothstep(.01,.12,d.y)*.94);}
  bool sea=uH[7]!=0.&&a*uH[7]>atan(uB.y)-.02;
  vec3 hz=mix(uHz,uHz+uSunC*.12,pow(s,5.));
  for(int i=2;i>=0;i--){float fi=float(i);float L=line(b,(fi+.5)/3.);L+=(fbm(vec2(b*(90.+60.*fi),fi*7.))-.5)*(.10+.05*max(L,0.))*(1.4-fi*.3);
   float ee=el;float m=smoothstep(-px,px,L-el);if(m>0.){float t=fbm(vec2(b*46.*(1.+fi*.6)+el*.35,el*.9+fi*4.)),t2=fbm(vec2(b*300.,el*6.));float rg=fbm(vec2(b*24.+fi*5.,el*.2+fi));vec3 k=uHill*(.62+.62*t+.35*(t2-.5))*(.55+.95*rg);float hf=fi>1.5?.86:fi>.5?.62:.34;hf=mix(hf,1.,exp(-max(el,0.)*1.1)*.45);c=mix(c,mix(k,hz,hf),m);}}
  if(!sea){float L=.42+.5*fbm(vec2(b*60.,2.))+.25*N(vec2(b*520.,1.));if(uH[7]!=0.)L*=smoothstep(0.,.16,atan(uB.y)-.02-a*uH[7]);float m=smoothstep(-px,px,L-el);c=mix(c,mix(uHill*(.7+.5*N(vec2(b*700.,el*9.))),hz,.45),m);}
  if(el<0.){vec3 lo=sea?mix(uSea,hz,exp(el*.55)*.85):mix(uGA*.8,hz,.25+.6*exp(el*.35));c=mix(c,lo,sea?smoothstep(0.,-.06,el):smoothstep(.1,-1.6,el));}
  ${eq?'c=pow(max(c,0.),vec3(2.2))*1.25;':''}gl_FragColor=vec4(c,1.);}`;
let rend,quad,qs,qc,panoRT,envRT,pm,pMat,eMat,skyTex,skyBin;
export function initSky(r,bin,w=4096){rend=r;skyBin=new Int16Array(bin);qs=new T.Scene();qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';skyTex=new T.DataTexture(new Uint16Array(512*3*2),512,3,T.RGFormat,T.HalfFloatType);skyTex.wrapS=T.RepeatWrapping;skyTex.minFilter=skyTex.magFilter=T.LinearFilter;U.tS.value=skyTex;
 const mk=(eq,e)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:skyF(eq),uniforms:{...U,uE:{value:e}},depthTest:false,depthWrite:false,toneMapped:false});pMat=mk(0,0);eMat=mk(1,1);quad=new T.Mesh(new T.PlaneGeometry(2,2),pMat);quad.frustumCulled=false;qs.add(quad);
 panoRT=new T.WebGLRenderTarget(w,w/2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false});panoRT.texture.anisotropy=4;envRT=new T.WebGLRenderTarget(512,256,{type:T.HalfFloatType,depthBuffer:false});envRT.texture.mapping=T.EquirectangularReflectionMapping;U.tP.value=panoRT.texture;U.uPz.value.set(w,w/2);pm=new T.PMREMGenerator(r)}
let env;
export function paintSky(scene,i,c){const d=skyTex.image.data,o=i*1536,q=rng(i+5),F=T.DataUtils.toHalfFloat,real=skyBin[o]>-20000,p=[q()*6,q()*6,q()*6,q()*6],am={beach:.5,fort:.6,water:1.2,paddy:1.4,forest:6,tea:6,hill:5}[c.scene];
 for(let r=0;r<3;r++)for(let k=0;k<512;k++){let v;if(real)v=skyBin[o+r*512+k]/100;else{const a=k/512*2*PI,w=c.scene=='beach'||c.scene=='fort'||c.scene=='water'?Math.max(0,Math.cos(a-1.25)):.45+.55*Math.max(0,Math.cos(a-1.2));v=am*[.62,1,.8][r]*w*(.55+.25*Math.sin(a*(3+r*2)+p[r])+.16*Math.sin(a*(7+r*3)+p[3-r])+.09*Math.sin(a*17+p[r]*2)+.05*Math.sin(a*31+p[1]))-.2}
   d[(r*512+k)*2]=F(v)}skyTex.needsUpdate=true;
 const t=rend.getRenderTarget(),tm=rend.toneMapping;rend.toneMapping=T.NoToneMapping;quad.material=pMat;rend.setRenderTarget(panoRT);rend.render(qs,qc);quad.material=eMat;rend.setRenderTarget(envRT);rend.render(qs,qc);rend.setRenderTarget(t);const old=env;env=pm.fromEquirectangular(envRT.texture);rend.toneMapping=tm;scene.environment=env.texture;old?.dispose();return env.texture}
export function sky(){
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,uI:{value:new T.Matrix4()},uV:{value:new T.Matrix4()}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`varying vec2 v;uniform mat4 uI,uV;uniform float uSc;uniform vec2 uPz;${GL}
  vec3 bic(vec2 uv){vec2 s=uPz,p=uv*s-.5,f=fract(p);p=floor(p);vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,c=(p-.5+w1/a)/s,d=(p+1.5+w3/b)/s;
   return textureLod(tP,c,0.).rgb*a.x*a.y+textureLod(tP,vec2(d.x,c.y),0.).rgb*b.x*a.y+textureLod(tP,vec2(c.x,d.y),0.).rgb*a.x*b.y+textureLod(tP,d,0.).rgb*b.x*b.y;}
  void main(){vec4 q=uI*vec4(v,1.,1.);vec3 d=normalize((uV*vec4(q.xyz/q.w,0.)).xyz);vec2 uv=duv(d);
   vec3 c=uSc>.5?bic(uv):texture2D(tP,uv).rgb;c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-10;
  o.onBeforeRender=(r,s,c)=>{m.uniforms.uI.value.copy(c.projectionMatrixInverse);m.uniforms.uV.value.copy(c.matrixWorld)};return o}

// ---------- ground and water ----------
const fan=(R,A)=>{const p=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const r=660*(i/R)**1.7,a=(j/A-.5)*2.9;p.push(Math.sin(a)*r,0,-Math.cos(a)*r);if(i<R&&j<A){const k=i*(A+1)+j;ix.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);return g};
const SH=`\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n`;
export function ground(){
  const m=new T.ShaderMaterial({lights:true,uniforms:lit(U),side:T.DoubleSide,
  vertexShader:`varying vec3 vW;\n#include <common>\n#include <shadowmap_pars_vertex>\n${GL}
  void main(){vec3 transformedNormal=normalMatrix*normal;vec4 worldPosition=vec4(position.x,H(position.xz),position.z,1.);vW=worldPosition.xyz;\n#include <shadowmap_vertex>\ngl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
  fragmentShader:`varying vec3 vW;${SH}${GL}
  void main(){float d=distance(vW,cameraPosition),sd;vec2 p=vW.xz;vec3 b=gcol(p,vW.y,sd);
   vec3 mu=vec3(.29,.47,.10);vec3 a=texture2D(tG,p*.23).rgb/mu,c=texture2D(tG,mat2(.8,.6,-.6,.8)*p*.047).rgb/mu;
   float l=dot(a,vec3(.3,.6,.1))*.75+dot(c,vec3(.3,.6,.1))*.35;l*=.72+.28*dot(texture2D(tG,p*.0113).rgb,vec3(1.03,1.27,1.));
   vec2 fp=fwidth(p);float fd=1.-smoothstep(.02,.35,max(fp.x,fp.y));float rp=sin((p.y+.8*N(p*.7)*3.)*6.+N(p*2.)*3.)*.5+.5;float sl=1.+fd*(.10*(rp-.5)+.22*(N(p*9.)-.5)+.25*(N(p*42.)-.5));sl*=1.-.10*smoothstep(.62,.8,N(p*1.7+3.));
   float g0=dot(b,vec3(.3,.6,.1));b=mix(b,mix(vec3(g0),b,.82)*.88,1.-sd);vec3 k=b*mix(mix(1.,l,.72),sl,sd);
   if(uRow>0.){float e=.35,r=row(p,vW.y),w=fwidth(vW.y*.62+p.x*.10-p.y*.36);float g=smoothstep(.10-w,.30+w,r);g=mix(g,.72,smoothstep(.16,.5,w));float bs=N(p*2.3)*.5+N(p*5.)*.5;k=mix(vec3(.17,.15,.07),b*(.62+.75*bs)*(.75+.5*smoothstep(.2,1.,r)),g);}
   vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(n.y<0.)n=-n;float df=clamp(dot(n,uSun)/max(uSun.y,.25),.5,1.14);
   k*=uAm+uLi*df*getShadowMask();gl_FragColor=vec4(mix(k,mist(vW),fogf(d)),1.);}`});
  const o=new T.Mesh(fan(300,200),m);o.receiveShadow=true;o.frustumCulled=false;return o}
export function water(){
  const m=new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:`varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vW;${GL}
  float wv(vec2 p){float r=uH[7]!=0.?1.:.45;return r*(N(p*vec2(.2,.27)+uT*vec2(.05,.5))*1.4+N(p*vec2(.5,.9)-uT*vec2(.3,.6))*.5+N(p*2.3+uT*vec2(.7,-.9))*.17+N(p*6.1+uT*1.3)*.05);}
  void main(){vec2 p=vW.xz;float hh=H(p),dp=-hh;if(dp<-.3)discard;vec3 e=vW-cameraPosition;float d=length(e);e/=d;float s=.12+d*.0016;float a=wv(p);vec3 n=normalize(vec3((a-wv(p+vec2(s,0)))/s*.42,1.,(a-wv(p+vec2(0,s)))/s*.42));n=normalize(mix(n,vec3(0,1,0),smoothstep(100.,640.,d)*.8));
   vec3 r=reflect(e,n);r.y=abs(r.y)+.01;float f=.03+.97*pow(1.-max(dot(-e,n),0.),5.);f=min(f,.86);
   vec3 sk=textureLod(tP,duv(normalize(r)),2.5).rgb;vec3 body=mix(uSea,mix(uSC*.75,uSea,.35),exp(-max(dp,0.)*1.1))*(uAm+uLi*.75);
   vec3 c=mix(body,sk,f)+uSunC*uLi*(pow(max(dot(r,uSun),0.),260.)*1.6+pow(max(dot(r,uSun),0.),30.)*.12);
   if(uH[7]!=0.){float q=N(p*.05+uT*.04)*2.;float br=sin(dp*7.+uT*.75+q*3.);float fo=smoothstep(.55,1.,br)*smoothstep(1.5,.25,dp)+smoothstep(.16,.02,dp+.05*sin(uT*.75+q*3.));fo*=.35+.95*N(p*1.9+uT*.2)*N(p*7.)*1.7;c=mix(c,vec3(.95,.97,.96)*(uAm+uLi*.8),clamp(fo,0.,.92));}
   gl_FragColor=vec4(mix(c,mist(vW),fogf(d)),smoothstep(-.02,.22,dp));}`});
  const o=new T.Mesh(fan(70,50),m);o.frustumCulled=false;o.renderOrder=2;return o}

export function grass(Nn){
  const Bn=7,pos=[],inf=[],ix=[];let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let b=0;b<Bn;b++){const a=rnd()*6.28,r=.03+rnd()*.13,ox=Math.cos(a)*r,oz=Math.sin(a)*r,f=rnd()*6.28,l=.15+rnd()*.5,h=.55+rnd()*.45,k=pos.length/3;
    for(const[t,w]of[[0,1],[0,-1],[.55,.8],[.55,-.8],[1,0]]){pos.push(ox+Math.cos(a)*l*t*t*.35,h*t,oz+Math.sin(a)*l*t*t*.35);inf.push(Math.cos(f)*w,Math.sin(f)*w,t)}
    ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  const g=new T.InstancedBufferGeometry();g.instanceCount=Nn;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aI',new T.Float32BufferAttribute(inf,3));g.setIndex(ix);
  const o=new Float32Array(Nn*4);for(let i=0;i<Nn*4;i++)o[i]=rnd();g.setAttribute('aR',new T.InstancedBufferAttribute(o,4));
  const m=new T.ShaderMaterial({lights:true,side:T.DoubleSide,uniforms:lit(U),
  vertexShader:`attribute vec3 aI;attribute vec4 aR;uniform vec2 uC,uS;uniform float uPx,uW,uGh;uniform vec3 uClr[10];varying vec3 vC,vW;\n#include <common>\n#include <shadowmap_pars_vertex>\n${GL}
  void main(){vec2 p=uC+mod(aR.xy*uS-uC+uS*.5,uS)-uS*.5;vec2 q=abs(p-uC)/(uS*.5);float s=1.-smoothstep(.7,1.,max(q.x,q.y));float hg=H(p),sd;
   for(int i=0;i<10;i++){if(uClr[i].z>0.)s*=mix(.3,1.,smoothstep(uClr[i].z*.5,uClr[i].z,distance(p,uClr[i].xy)));}
   vec3 c=gcol(p,hg,sd);s*=1.-smoothstep(.3,.7,sd);if(uB.w>0.||uH[7]!=0.)s*=smoothstep(.3,.8,hg);float bush=0.;if(uRow>0.){float r=row(p,hg);s*=smoothstep(.3,.45,r);bush=1.;}
   float cl=sin(p.x*.31+sin(p.y*.23)*2.)*sin(p.y*.27+sin(p.x*.19)*2.);
   float hh=s*(.13+.22*aR.z*aR.z+.10*max(cl,0.))*uGh;float a=aR.w*6.2831;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec3 b=vec3(p.x,hg,p.y);float d=distance(b,cameraPosition);float w=max(mix(.005,.02,bush),uPx*d*.55)*s;
   vec3 o=vec3(R*position.xz*(.7+aR.z)*(1.+bush)+R*aI.xy*w,position.y*hh);
   float t=aI.z;vec2 wd=vec2(.05+uW*.02,.02)*(sin(uT*1.7+p.x*.35+p.y*.21)+.6*sin(uT*3.1+aR.x*40.)*.6+uW*.25)*t*t*hh*3.*(1.-bush*.8);
   vW=vec3(b.x+o.x+wd.x,b.y+o.z-.01,b.z+o.y+wd.y);
   vC=c*mix(vec3(.86,1.04,.78),vec3(1.10,1.03,.84),clamp(aR.w*.8+cl*.3,0.,1.))*mix(.42,1.22+.3*aR.x,t);
   vec3 transformedNormal=vec3(0.,1.,0.);vec4 worldPosition=vec4(vW,1.);\n#include <shadowmap_vertex>\ngl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
  fragmentShader:`varying vec3 vC,vW;${SH}${GL}
  void main(){vec3 k=vC*(uAm+uLi*getShadowMask());gl_FragColor=vec4(mix(k,mist(vW),fogf(distance(vW,cameraPosition))),1.);}`});
  const e=new T.Mesh(g,m);e.frustumCulled=false;e.receiveShadow=true;return e}
export function rain(){const n=1400,p=[],r=rng(3);for(let i=0;i<n;i++){const a=r()*12-6,b=r()*8,c=-1.5-r()*14,l=.22+r()*.3;p.push(a,b,c,0,a,b,c,l)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.filter((_,i)=>i%4!=3),3));g.setAttribute('l',new T.Float32BufferAttribute(p.filter((_,i)=>i%4==3),1));
 const o=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:U,vertexShader:'attribute float l;uniform float uT;varying float a;void main(){float y=mod(position.y-uT*(13.+position.x*.2),8.)-4.;vec3 q=vec3(position.x+l*.12,y+l,position.z);a=.34*(1.-l);gl_Position=projectionMatrix*vec4(q,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.86,.9,.94,a*.9);}'}));o.frustumCulled=false;o.renderOrder=9;o.visible=false;return o}

// ---------- trees: full models close by, pictures of the same models far away ----------
let SP=[],atlas,aS,aC,aSun;const un=(s,A,o,n)=>new A(s,o,n);
function palm(tx,seed){const q=rng(seed),lean=.5+q()*1.6,p=[],n=[],u=[],ix=[],HT=10;const cu=t=>V3(lean*t*t*1.4,HT*t,0);
 for(let i=0;i<=12;i++){const t=i/12,c=cu(t),r=(.16-.055*t+.09*Math.exp(-t*22));for(let j=0;j<=8;j++){const a=j/8*2*PI;p.push(c.x+Math.cos(a)*r,c.y,Math.sin(a)*r);n.push(Math.cos(a),0,Math.sin(a));u.push(j/8*2,t*9);if(i<12&&j<8){const k=i*9+j;ix.push(k,k+9,k+1,k+1,k+9,k+10)}}}
 const tr=new T.BufferGeometry();tr.setAttribute('position',new T.Float32BufferAttribute(p,3));tr.setAttribute('normal',new T.Float32BufferAttribute(n,3));tr.setAttribute('uv',new T.Float32BufferAttribute(u,2));tr.setIndex(ix);
 const P=[],Nn=[],Uv=[],I=[],top=cu(1),F=27;for(let f=0;f<F;f++){const a=f*2.39996+q()*.3,el=1.25-1.75*(f/F)+q()*.15,L=3.3+q()*.9,W=.62+q()*.14,dir=V3(Math.cos(a),0,Math.sin(a)),sd=V3(-Math.sin(a),0,Math.cos(a));let c=top.clone(),e=el;
  for(const s of[-1,1]){c=top.clone();e=el;for(let i=0;i<=8;i++){const t=i/8,up=V3(0,Math.cos(e),0).addScaledVector(dir,-Math.sin(e));const w=W*(t<.1?t*6+.4:1),dr=.55+.25*t;const o=c.clone().addScaledVector(sd,s*w*Math.cos(dr)).addScaledVector(up,-w*Math.sin(dr));const nn=up.clone().addScaledVector(sd,s*.5).add(V3(0,.5,0)).normalize();
    P.push(c.x,c.y,c.z,o.x,o.y,o.z);Nn.push(nn.x,nn.y,nn.z,nn.x,nn.y,nn.z);Uv.push(.5,t,s<0?.02:.98,t);if(i<8){const k=P.length/3-2;I.push(k,k+1,k+2,k+1,k+3,k+2)}
    c.addScaledVector(dir,Math.cos(e)*L/8);c.y+=Math.sin(e)*L/8;e-=.19+.10*t}}}
 const fr=new T.BufferGeometry();fr.setAttribute('position',new T.Float32BufferAttribute(P,3));fr.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));fr.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));fr.setIndex(I);
 const N1=new T.SphereGeometry(.14,8,6),nu=[];for(let i=0;i<7;i++){const a=i*.9,g=N1.clone().translate(top.x+Math.cos(a)*.24,top.y-.18-.12*(i%2),Math.sin(a)*.24);nu.push(g)}
 return{parts:[[tr,new T.MeshStandardMaterial({map:tx.bark_pine,color:'#c9b9a2',roughness:1})],[fr,new T.MeshStandardMaterial({map:tx.frond,alphaTest:.3,side:T.DoubleSide,roughness:.62,emissive:'#ffffff',emissiveMap:tx.frond,emissiveIntensity:.10})],...nu.map(g=>[g,new T.MeshStandardMaterial({color:'#6f7a2c',roughness:.6})])],h:13,leaf:1}}
export function initTrees(scene,js,tx){
  const bin=Uint8Array.from(atob(js.data),c=>c.charCodeAt(0)).buffer;tx.frond.wrapS=tx.frond.wrapT=T.ClampToEdgeWrapping;
  const geo=(q,h)=>{const g=new T.BufferGeometry(),P=un(bin,Int16Array,q.p,q.nv*3),Nn=un(bin,Int8Array,q.n,q.nv*3),V=un(bin,Int16Array,q.uv,q.nv*2);
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P,x=>x/32767*q.m/h*10),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(Nn,x=>x/127),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(V,x=>x/32767*q.um),2));g.setIndex(new T.BufferAttribute(un(bin,Uint16Array,q.i,q.ni),1));return g};
  const tint=['#a9c874','#8fbb5e','#7fa368','#93b85c'],leaf=['oak','ash','pine','ash'];
  SP=js.meta.map((m,s)=>({parts:[[geo(m.branches,m.leaves.h),new T.MeshStandardMaterial({map:tx['bark_'+(s==2?'pine':'oak')],roughness:1,color:'#b0a596'})],[geo(m.leaves,m.leaves.h),new T.MeshStandardMaterial({map:tx['leaf_'+leaf[s]],alphaTest:.16,side:T.DoubleSide,roughness:.8,color:tint[s],emissive:tint[s],emissiveMap:tx['leaf_'+leaf[s]],emissiveIntensity:.22})]],h:10}));
  SP.push(palm(tx,4),palm(tx,11));
  atlas=new T.WebGLRenderTarget(2048,2048,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:4});atlas.texture.anisotropy=4;aS=new T.Scene();aC=new T.OrthographicCamera(-1,1,1,-1,-40,40);aSun=new T.DirectionalLight();aS.add(aSun);
  const bm=new T.MeshBasicMaterial({map:atlas.texture,alphaTest:.34,side:T.DoubleSide});
  SP.forEach((sp,i)=>{const bb=new T.Box3();sp.m=sp.parts.map(([g,m])=>{g.computeBoundingBox();bb.union(g.boundingBox);const o=new T.InstancedMesh(g,m,i>3?46:8);o.count=0;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o});
   const x0=bb.min.x,x1=bb.max.x,y0=Math.min(0,bb.min.y),y1=bb.max.y,pl=new T.PlaneGeometry(x1-x0,y1-y0);pl.translate((x0+x1)/2,(y0+y1)/2,0);const u=pl.attributes.uv,cx=i%3,cy=i/3|0;for(let k=0;k<4;k++)u.setXY(k,(cx+.005+u.getX(k)*.99)/3,(cy+.003+u.getY(k)*.994)/2);sp.bb=[x0,x1,y0,y1];sp.im=new T.InstancedMesh(pl,bm,260);sp.im.count=0;sp.im.frustumCulled=false;scene.add(sp.im)})}
function bake(sun,envTex){aS.environment=envTex;aS.environmentIntensity=1.15;aSun.color.copy(sun.color);aSun.intensity=sun.intensity*.85;aSun.position.copy(SUN);const t=rend.getRenderTarget(),cc=rend.getClearColor(new T.Color()),ca=rend.getClearAlpha(),ac=rend.autoClear,tm=rend.toneMapping,se=rend.shadowMap.enabled;rend.shadowMap.enabled=false;rend.toneMapping=T.NoToneMapping;rend.setRenderTarget(atlas);rend.setClearColor('#2c3d16',0);rend.clear();rend.autoClear=false;
  SP.forEach((sp,i)=>{const[x0,x1,y0,y1]=sp.bb,g=new T.Group();sp.parts.forEach(([q,m])=>g.add(new T.Mesh(q,m)));aS.add(g);aC.left=x0;aC.right=x1;aC.bottom=y0;aC.top=y1;aC.updateProjectionMatrix();const w=2048/3,h=1024;atlas.viewport.set((i%3)*w+w*.005,(i/3|0)*h+h*.003,w*.99,h*.994);atlas.scissorTest=false;rend.setRenderTarget(atlas);rend.render(aS,aC);aS.remove(g)});
  atlas.viewport.set(0,0,2048,2048);rend.setRenderTarget(t);rend.setClearColor(cc,ca);rend.autoClear=ac;rend.toneMapping=tm;rend.shadowMap.enabled=se}
// list of [species, x, z, height, turn]
export function plant(list,sun,envTex){bake(sun,envTex);const M=new T.Matrix4(),q=new T.Quaternion(),Y=V3(0,1,0),n=SP.map(()=>0),f=SP.map(()=>0);
  list.sort((a,b)=>Math.hypot(a[1],a[2])-Math.hypot(b[1],b[2]));
  for(const[s,x,z,h,r]of list){const sp=SP[s],k=h/(s>3?12.5:10),y=H(x,z)-.12,near=Math.hypot(x,z)<(s>3?230:210)&&n[s]<sp.m[0].instanceMatrix.count;
   if(near){M.compose(V3(x,y,z),q.setFromAxisAngle(Y,r),V3(k,k,k));sp.m.forEach(o=>o.setMatrixAt(n[s],M));n[s]++}else if(f[s]<260){const fl=r>PI?-1:1;M.compose(V3(x,y,z),q.setFromAxisAngle(Y,Math.atan2(-x,-z)),V3(k*fl,k,k));sp.im.setMatrixAt(f[s]++,M)}}
  SP.forEach((sp,i)=>{sp.m.forEach(o=>{o.count=n[i];o.instanceMatrix.needsUpdate=true});sp.im.count=f[i];sp.im.instanceMatrix.needsUpdate=true})}
