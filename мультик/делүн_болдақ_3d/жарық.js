// ЖАРЫҚ: ымырт аспаны, батқан күннің қызғылт жарығы, көк көлеңке, алғашқы жұлдыздар, тұман.
import * as THREE from 'three';
import {rnd} from '../../lib/mult.js';
import {U,night,moment} from './түн.js';
import {CUT,dawn,ss} from './жол.js';
const col=c=>new THREE.Color(c),SUN0=new THREE.Vector3(-.42,.075,-.9).normalize();
export const FOG='#666a80';
// аспан түстері: өзен де осыны шағылыстырады
export const sky={uSun:{value:new THREE.Vector3(-.42,.075,-.9).normalize()},uLow:{value:col('#ffa95e')},uMid:{value:col('#4f6c94')},uTop:{value:col('#050f3a')},uFog:{value:col(FOG)}};
export function makeLight(scene,wide=false){
  scene.fog=new THREE.FogExp2(FOG,.0038);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...sky,uT:{value:0},uN:U.uN,uD:U.uD,uMoon:U.uMoon},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform vec3 uSun,uLow,uMid,uTop,uMoon;uniform float uT,uN,uD;varying vec3 d;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.),a=max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.);
   vec3 low=mix(vec3(.50,.27,.19),uLow,pow(a,2.));vec3 c=mix(low,uMid,smoothstep(.03,.30,y));c=mix(c,uTop,smoothstep(.12,.36,y));
   float g=max(dot(v,uSun),0.);c+=vec3(1.,.55,.22)*(pow(g,26.)*.5+pow(g,420.)*1.2);
   vec2 p=v.xz/(v.y+.16);float q=smoothstep(.5,.78,fb(vec2(p.x*.55+uT*.006,p.y*1.5)));q*=smoothstep(.02,.14,y)*(1.-smoothstep(.5,.85,y));
   c=mix(c,mix(vec3(.17,.20,.32),vec3(1.,.58,.34),pow(a,1.5)*(1.-smoothstep(.1,.5,y))),q*.75);
   // таң: көкжиекте алтын-қызғылт, жоғарысы қою көк, күн шыққан жақ ең жарық
   if(uD>0.){float aa=.5+.5*dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(uSun.x,0.,uSun.z)));vec3 l=mix(vec3(.60,.345,.235),vec3(1.05,.50,.175),pow(aa,3.)),m=mix(vec3(.30,.31,.36),vec3(.66,.46,.27),pow(aa,3.));
    vec3 dc=mix(l,m,smoothstep(.05,.20,y));dc=mix(dc,vec3(.060,.125,.270),smoothstep(.12,.29,y));dc=mix(dc,vec3(.014,.038,.125),smoothstep(.24,.62,y));
    dc=mix(dc,mix(vec3(.20,.21,.27),vec3(1.0,.52,.24),pow(aa,2.)*(1.-smoothstep(.12,.5,y))),q*.55);
    dc+=vec3(1.,.52,.18)*(pow(g,14.)*.16+pow(g,120.)*.40+pow(g,1100.)*1.0)+vec3(9.,6.2,2.9)*smoothstep(.99985,.99993,dot(v,uSun));c=mix(c,dc,uD);}
   if(uN>0.){vec3 nc=mix(vec3(.036,.060,.135),vec3(.013,.026,.080),smoothstep(.0,.22,y));nc=mix(nc,vec3(.0045,.010,.040),smoothstep(.15,.6,y));nc+=vec3(.055,.045,.05)*pow(a,3.)*exp(-y*16.);   // күн батқан жақта әлсіз жарық қалады
    float m=max(dot(v,uMoon),0.);nc=mix(nc,vec3(.034,.050,.095),q*.42);nc+=vec3(.20,.30,.52)*(pow(m,1400.)*.22+pow(m,140.)*.10+pow(m,14.)*.06);
    vec3 X=normalize(cross(vec3(0.,1.,0.),uMoon)),Y=cross(uMoon,X);vec2 e=vec2(dot(v,X),dot(v,Y))/.0185;float r=length(e),disc=1.-smoothstep(.93,1.,r);
    float sh=smoothstep(-.02,.22,dot(vec3(e,sqrt(max(1.-r*r,0.))),normalize(vec3(-.80,-.52,-.30))));   // ай шар тәрізді: күн батқан жағы ғана жарық
   
    float mr=n(e*2.3+4.)*.6+n(e*5.+9.)*.4;nc=mix(nc,mix(nc*.92+vec3(.004,.005,.007),vec3(1.75,1.68,1.42)*(.62+.55*mr),sh),disc*step(0.,dot(v,uMoon)));
    c=mix(c,nc,uN);}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));scene.add(dome);
  const N=420,P=new Float32Array(N*3);for(let i=0;i<N;i++){const a=rnd(i)*6.283,y=.28+rnd(i+.4)*.7,r=Math.sqrt(1-Math.min(.98,y*y));P.set([Math.cos(a)*r*850,y*850,Math.sin(a)*r*850],i*3);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(P,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff4e0',size:2.2,sizeAttenuation:false,transparent:true,opacity:.7,fog:false}));scene.add(stars);
  // түнгі қосымша жұлдыздар: түн қоюланған сайын ашылады
  const N2=1500,P2=new Float32Array(N2*3),C2=new Float32Array(N2*3);for(let i=0;i<N2;i++){const a=rnd(i+.17)*6.283,y=.10+rnd(i+.63)**1.25*.86,r=Math.sqrt(1-Math.min(.98,y*y)),k=.25+.95*rnd(i+.29)**3,w=rnd(i+.81);P2.set([Math.cos(a)*r*850,y*850,Math.sin(a)*r*850],i*3);C2.set([k*(.80+.3*w),k*.92,k*(1.12-.3*w)],i*3);}
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(P2,3));g2.setAttribute('color',new THREE.BufferAttribute(C2,3));const st2=new THREE.Points(g2,new THREE.PointsMaterial({vertexColors:true,size:2.1,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));st2.visible=false;if(wide)scene.add(st2);
  const hemi=new THREE.HemisphereLight('#8a88ac','#4a3a34',1.25);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#ff9a5c',3.0);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-34,right:34,top:22,bottom:-22,near:1,far:160});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  // wide: көлеңке бүкіл ауылға түседі (бағыты, түсі, күші сол күйі), орны қозғалмайды
  if(wide){sun.shadow.mapSize.set(8192,4096);Object.assign(sun.shadow.camera,{left:-150,right:150,top:52,bottom:-46,near:1,far:460});sun.shadow.bias=-.00022;}
  const fill=new THREE.DirectionalLight('#8b93d6',.75);scene.add(fill,fill.target);                  // камера жақтан салқын жарық
  // ымырт → түн: сол үш жарықтың түсі мен күші ғана ауысады (күн орнына ай), жаңа көз қосылмайды
  const day={h:hemi.color.clone(),g:hemi.groundColor.clone(),s:sun.color.clone(),f:fill.color.clone(),fog:col(FOG),hc:U.uHC.value.clone()},dw={h:col('#8fa9cf'),g:col('#5a4d3a'),s:col('#ffb469'),f:col('#93a9d2'),fog:col('#5b6470'),hc:new THREE.Color(.135,.150,.185)},nt={h:col('#5570b4'),g:col('#20243a'),s:col('#8fb0ff'),f:col('#5f78c8'),fog:col('#1d2742'),hc:new THREE.Color(.020,.031,.066)};let own=null;
  const toNight=t=>{const n0=night(t),d=dawn(t),n=n0*(1-.90*d),up=ss(60.8,63.4,t);moment(t);U.uT.value=t;U.uN.value=n;U.uL.value=n0*(1-.74*ss(59,67.5,t));const L=(o,a,b,c)=>o.copy(a).lerp(b,n0).lerp(c,d),k0=(a,b)=>a+(b-a)*n0,k=(a,b)=>a+(b-a)*n;L(hemi.color,day.h,nt.h,dw.h);L(hemi.groundColor,day.g,nt.g,dw.g);L(sun.color,day.s,nt.s,nt.s);L(fill.color,day.f,nt.f,dw.f);hemi.intensity=k0(1.25,.90)+.45*d;sun.intensity=k0(3.0,.80)*(1-ss(57.6,59.4,t));fill.intensity=k0(.75,.32)+.38*d;
    if(t>=59.5){sun.color.copy(dw.s);sun.intensity=3.6*up;}   // ай сөніп болған соң сол жарық күнге айналады
    if(t>=CUT){const a=78*Math.PI/180,e=(1.5+5.2*ss(60,77,t))*Math.PI/180;sky.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));}else sky.uSun.value.copy(SUN0);
    L(scene.fog.color,day.fog,nt.fog,dw.fog);L(U.uHC.value,day.hc,nt.hc,dw.hc);sky.uFog.value.copy(scene.fog.color);scene.fog.density=.0038-.0016*d;U.uK.value.setRGB(k(1,.13),k(1,.17),k(1,.27));st2.visible=n>.02;st2.material.opacity=n*n;
    if(!own){own=new Map();scene.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isMeshStandardMaterial&&!m.userData.fire&&!own.has(m))own.set(m,[m.emissiveIntensity,m.envMapIntensity]);if(o.isSprite)own.set(o.material,o.material.color.clone());});}   // өз түсінен сәл жарық бөлшектер мен темірдің жылтыры түнде басылады
    own.forEach((v,m)=>{if(v.isColor)m.color.copy(v).multiply(U.uK.value);else{m.emissiveIntensity=v[0]*k(1,.10);m.envMapIntensity=v[1]*k(1,.14);}});};
  return {lights:[hemi,sun,fill],update(t,p){if(wide)toNight(t);dome.position.set(p.x,0,p.z);stars.position.copy(dome.position);dome.material.uniforms.uT.value=t;stars.material.opacity=(.45+.3*Math.min(1,t/16))*(wide?1-.96*dawn(t):1);
    const d=(wide&&t>=59.5?new THREE.Vector3(.978,.23,-.208):new THREE.Vector3(-.42,.24,-.9)).normalize();if(wide)sun.target.position.set(0,1,-105);else sun.target.position.set(p.x,p.y+1,p.z-4);sun.position.copy(sun.target.position).addScaledVector(d,wide?230:70);fill.target.position.copy(sun.target.position);fill.position.set(p.x+18,p.y+22,p.z+34);}};}
