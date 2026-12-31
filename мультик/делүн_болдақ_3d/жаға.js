// ЖАҒА: жартас, ұсақ тас, қамыс және даланың шоқ-шоқ шөбі. Бәрі InstancedMesh, орындары rnd(n)-нен шығады.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rnd,ease,clamp} from '../../lib/mult.js';
import {mat,strands} from './материал.js';
import {WATER} from './су.js';
import {U,AUTUMN} from './түн.js';
const uFar={value:78};                                                        // шөп көрінетін қашықтық, камера көтерілгенде біртіндеп азаяды
const PI=Math.PI,S=Math.sin,C=Math.cos;
// жартас: көп жазықтықпен кесілген, қырлары мүжілген тас
export function boulder(sd,det,flat=.72){const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,U=new Float32Array(P.count*2),v=new THREE.Vector3(),pl=[];
  for(let i=0;i<15;i++){const y=1-2*(i+.5)/15,a=i*2.4+rnd(sd+i)*1.2,r=Math.sqrt(1-y*y);pl.push([new THREE.Vector3(C(a)*r,y,S(a)*r),.70+.30*rnd(sd*3+i*.7)]);}
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();let k=0;for(const [n,d] of pl)k+=Math.max(0,v.dot(n)/d)**14;const r=k**(-1/14)*(1+.03*S(v.x*9+sd)*S(v.y*11)*S(v.z*8));P.setXYZ(i,v.x*r,v.y*r*flat,v.z*r);}
  g.computeVertexNormals();
  // тегіс нормаль: бірдей нүктелердің орташасы
  const m=new Map(),N=g.attributes.normal,key=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(x=>Math.round(x*2e3)).join();for(let i=0;i<P.count;i++){const k=key(i),a=m.get(k)||[0,0,0];a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);m.set(k,a);}
  for(let i=0;i<P.count;i++){const a=m.get(key(i)),l=Math.hypot(...a);N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);U.set([P.getX(i),P.getZ(i)],i*2);}
  g.setAttribute('uv',new THREE.BufferAttribute(U,2));return g;}
// суға тиген жері қарайып, ылғал көрінеді
export const wetMat=(inst=true)=>{const m=mat('stone','#e2cdab').clone();m.emissive.set('#1c1712');m.onBeforeCompile=h=>{const IM=inst?'instanceMatrix':'mat4(1.)',SC=inst?'length(instanceMatrix[0].xyz)':'length(modelMatrix[0].xyz)';h.vertexShader='varying float vWy;varying vec3 vOp,vOn;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvWy=(modelMatrix*${IM}*vec4(position,1.)).y;vOp=position*max(.35,${SC})*1.1;vOn=normal;`);
  h.fragmentShader='varying float vWy;varying vec3 vOp,vOn;\n'+h.fragmentShader.replace('#include <map_fragment>',`vec3 tn=pow(abs(normalize(vOn)),vec3(4.));tn/=tn.x+tn.y+tn.z;vec3 tc=texture2D(map,vOp.yz).rgb*tn.x+texture2D(map,vOp.xz).rgb*tn.y+texture2D(map,vOp.xy).rgb*tn.z;tc=mix(vec3(dot(tc,vec3(.34))),tc,.25);diffuseColor.rgb*=tc;\nfloat wt=1.-smoothstep(.04,.26,vWy-(${WATER.toFixed(2)}));diffuseColor.rgb*=1.-.58*wt;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.45,wt);');};m.customProgramCacheKey=()=>'tas'+inst;return m;};
// алыста пиксельден жіңішкеріп жыпылықтамасын: лента қашықтыққа қарай сәл жалпаяды; желмен t бойынша тербеледі
function blades(m,uT,amp,far=0){m.customProgramCacheKey=()=>'shop'+far;m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uFar=uFar;s.uniforms.uWind=U.uWind;s.uniforms.uNg=U.uN;s.uniforms.uSnow=U.uSnow;s.vertexShader='uniform float uT,uFar,uWind;attribute vec2 off;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ip=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;float dc=length(ip-cameraPosition);transformed.xz+=off*max(0.,dc*.00030/max(length(off),.0005)-1.)*min(1.,40./max(dc,1.));${far?`transformed*=1.-smoothstep(uFar*.6,uFar,dc);`:''}
   float hh=position.y*position.y;transformed.x+=uWind*hh*${amp.toFixed(3)}*(sin(uT*1.5+ip.x*.35+ip.z*.22)+.45*sin(uT*3.6+ip.x*1.3+position.x*9.));transformed.z+=uWind*hh*${(amp*.35).toFixed(3)}*sin(uT*2.1+ip.z*.9);`);
  // нормалі жоғары қарайды: артқы беті қарайып, ала-құла болмасын
  s.fragmentShader='uniform float uNg,uSnow;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=mix(vec3(1.),vec3(.24,.24,.20),uNg);')).replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>',AUTUMN(far?'.88*(1.-.7*uSnow)':'.45')+'\n#include <opaque_fragment>');};return m;}
const withOff=(g)=>{const P=g.attributes.position,o=new Float32Array(P.count*2);for(let i=0;i<P.count;i+=2){const x=(P.getX(i+1)-P.getX(i))/2,z=(P.getZ(i+1)-P.getZ(i))/2;o.set([-x,-z,x,z],i*2);}g.setAttribute('off',new THREE.BufferAttribute(o,2));return g;};
const upN=g=>{const N=g.attributes.normal;for(let i=0;i<N.count;i++){const x=N.getX(i)*.5,z=N.getZ(i)*.5,l=Math.hypot(x,1,z);N.setXYZ(i,x/l,1/l,z/l);}return g;};

// судағы және жағадағы жартастар: [z, өзен ортасынан x, радиус]
export const bigRocks=riverX=>{const L=[[3.5,7.7,.62],[1.9,8.6,.36],[-2.2,-7.4,.55],[-9,6.2,.85],[-10.6,7.5,.42],[-15,-6.6,.7],[-21,3.2,.5],[-24,7.3,.75],[-31,-7,.9],[-32.6,-5.7,.4],[-40,6,.8],[12,-6.8,.7],[17,5.2,.8]];
  for(let i=0;i<22;i++){const sd=rnd(i+.4)>.5?1:-1;L.push([-46-i*5.5-rnd(i)*3,sd*(4.5+3.8*rnd(i+.7)),.45+.7*rnd(i+.2)**2]);}return L.map(([z,x,r])=>({x:riverX(z)+x,z,r}));};

export function makeJaga(scene,{riverX,pathX,height,fbm,yurts=[]},rocks){
  const O=new THREE.Object3D(),q=new THREE.Color(),uT={value:0},G=new THREE.Group(),lite=new THREE.Group();scene.add(G,lite);
  const inst=(g,m,L,p,sh=true)=>{const I=new THREE.InstancedMesh(g,m,L.length);L.forEach((o,i)=>{O.position.set(o.x,o.y,o.z);O.rotation.set(o.rx||0,o.ry||0,o.rz||0);O.scale.set(o.sx||o.s,o.sy||o.s,o.sz||o.s);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(o.c)I.setColorAt(i,o.c);});I.castShadow=sh;I.receiveShadow=true;I.computeBoundingSphere();p.add(I);return I;};
  const st=wetMat(),cl=(c,k)=>new THREE.Color(c).multiplyScalar(k);
  for(let v=0;v<4;v++)inst(boulder(v*7+3,7,.62+.12*v),st,rocks.map((o,i)=>({x:o.x,z:o.z,y:WATER+.10*o.r,s:o.r*1.06,ry:rnd(i)*6.3,rz:(rnd(i+.3)-.5)*.3,c:cl('#ffffff',.8+.35*rnd(i+.8)),i})).filter(o=>o.i%4===v),G);
  // ұсақ тас: су жиегінде топталып жатады
  const pb=[[],[],[]];for(let i=0;i<5200;i++){const z=26-rnd(i+.13)**1.3*120,sd=rnd(i+.57)>.45?1:-1,r=8.1+3.6*rnd(i+.31),x=riverX(z)+sd*r,y=height(x,z);if(y<WATER-.35||y>WATER+.75||fbm(x*.35+9,z*.35,2)<.40+.2*rnd(i+.77))continue;const s=.022+.085*rnd(i+.91)**3.2;pb[i%3].push({x,z,y:y+s*.18,s,ry:rnd(i)*6.3,rx:(rnd(i+.2)-.5)*.5,c:cl(['#e4d6c4','#b3a698','#efdcbc','#c2a288'][i%4],.85+.5*rnd(i+.44))});}
  const gr=[];for(let i=0;i<30000;i++){const z=26-rnd(i+.19)**1.5*100,sd=rnd(i+.53)>.4?1:-1,x=riverX(z)-sd*(8.0+3.9*rnd(i+.37)),y=height(x,z);if(y<WATER-.25||y>WATER+.6||fbm(x*.6+3,z*.6,2)<.36+.25*rnd(i+.73))continue;const s=.008+.020*rnd(i+.97)**2;gr.push({x,z,y:y+s*.2,s,ry:rnd(i)*6.3,c:cl(['#e6d8c2','#b5a48c','#8d7c6a','#cdb893'][i%4],.8+.5*rnd(i+.41))});}
  inst(boulder(77,0,.7),st,gr,lite,false);                                     // қиыршық тас
  pb.forEach((L,v)=>inst(boulder(40+v*5,1,.6),st,L,lite,false));
  // қамыс: сабақ, жапырақ, шашақ бас
  const reed=sd=>{const n=11,tp=[],A=strands(n,(i,a,b,c)=>{const an=i*2.4+sd,r=.32*Math.sqrt((i+.5)/n),l=1.15+.85*c,p=[C(an)*r,-.25,S(an)*r],d=[(a-.5)*.22,1,(b-.5)*.22];tp.push([p,d,l]);return {p,d,l,g:.05,w:.0095,curl:0};},'#8c8450',5),
    at=(k,u)=>{const [p,d,l]=tp[k];return [p[0]+d[0]*l*u,p[1]+d[1]*l*u-.05*l*u*u,p[2]+d[2]*l*u];};
    const B=strands(n*5,(i,a,b,c)=>{const an=a*6.28;return {p:at(i%n,.22+.13*Math.floor(i/n)+.08*b),d:[C(an)*.55,.95,S(an)*.55],l:.42+.32*c,g:.62,w:.0150,curl:.05};},'#7d8146',4);
    const T=strands(n*16,(i,a,b,c)=>{const an=a*6.28;return {p:at(i%n,.93+.08*b),d:[C(an)*.32+.18,.8,S(an)*.32],l:.13+.10*c,g:.55,w:.007,curl:.05};},'#8f6f55',2);
    return upN(mergeGeometries([withOff(A),withOff(B),withOff(T)]));};
  const rm=blades(mat('hair','#fff',{k:1}).clone(),uT,.028),RL=[[],[],[]];
  for(let i=0;i<1300;i++){const z=24-rnd(i+.17)*150,sd=rnd(i+.63)>.5?1:-1,r=7.7+2.0*rnd(i+.39),x=riverX(z)+sd*r,y=height(x,z);if(y<WATER-.42||y>WATER+.10||fbm(z*.16+sd*20,3.3,2)<.47)continue;if(sd<0&&z<-2&&z>-24&&rnd(i+.11)<.45)continue;if(rocks.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.3))continue;
    RL[i%3].push({x,z,y,s:.72+.5*rnd(i+.05),ry:rnd(i)*6.3,c:cl('#ffffff',.8+.4*rnd(i+.7))});}
  RL.forEach((L,v)=>inst(reed(v*9+1),rm,L,G));
  // шөп: жіңішке қылтанақтан тұратын шоқтар, 14 м бөліктерге бөлінген (алысы салынбайды)
  const tuft=sd=>upN(withOff(strands(15,(i,a,b,c)=>{const an=i*2.4+sd,r=.085*Math.sqrt(i/15)+.01;return {p:[C(an)*r,-.02,S(an)*r],d:[C(an)*(.12+.34*a),1,S(an)*(.12+.34*a)],l:.55+.45*c,g:.10+.16*b,w:.0042,curl:.10};},'#ffffff',3)));
  const gt=[tuft(0),tuft(5),tuft(11)];for(const g of gt){const P=g.attributes.position,c=g.attributes.color;for(let i=0;i<P.count;i++){const k=.42+.75*clamp(P.getY(i)/.8);c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}}
  const gm=blades(mat('hair','#fff',{k:2}).clone(),uT,.20,78),CH=new Map(),A=new THREE.Color('#7a6838'),B=new THREE.Color('#a08a50');let n=0;
  for(let i=0;i<150000&&n<52000;i++){const x=-52+rnd(i+.11)*112,z=26-rnd(i+.37)*136,p=Math.abs(x-pathX(z)),r=Math.abs(x-riverX(z));if(p<3.7||r<10.6)continue;
    const cl2=fbm(x*.55,z*.55,2),big=fbm(x*.11,z*.11,2);if(rnd(i+.71)>ease((cl2-.36)/.26)*(.35+1.1*big)*(r<12?.5:1)*(p<4.6?.45:1))continue;if(yurts.some(h=>Math.abs(h.x-x)<3&&Math.abs(h.z-z)<3&&Math.hypot(h.x-x,h.z-z)<2.72*h.s))continue;
    const k=Math.floor(x/14)+','+Math.floor(z/14);if(!CH.has(k))CH.set(k,[[],[],[]]);const mid=x>pathX(z)&&x<riverX(z),s=(.30+.42*rnd(i+.29)**1.6+.22*(cl2-.4))*(mid?.62:1);CH.get(k)[i%3].push({x,z,y:height(x,z)-.02,sx:.8+.5*rnd(i+.21),sy:s,sz:.8+.5*rnd(i+.61),ry:rnd(i+.51)*6.3,rx:(rnd(i+.13)-.5)*.2,c:q.copy(A).lerp(B,clamp(rnd(i+.83)*.6+big*.6)).multiplyScalar(.75+.5*rnd(i+.97)).clone()});n++;}
  const chunks=[];for(const L of CH.values())L.forEach((a,v)=>{if(a.length)chunks.push(inst(gt[v],gm,a,lite,false));});
  return {lite,n,update(t){uT.value=t;},cull(cam){uFar.value=78-52*ease((cam.position.y-7)/22);for(const c of chunks){const b=c.boundingSphere;c.visible=b.center.distanceTo(cam.position)-b.radius<uFar.value;}}};}
