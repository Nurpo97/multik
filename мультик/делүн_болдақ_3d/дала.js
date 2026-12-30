// ДАЛА: жер бедері, жол, Онон өзені, шөп, ағаш, алыс таулар. Бәрі метрмен, керуен -Z бағытына жүреді.
import * as THREE from 'three';
import {rnd,clamp,lerp,ease} from '../../lib/mult.js';
import {mat,fit,tex} from './материал.js';
const h2=(i,j)=>rnd(i*1.37+j*57.13);
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v);}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;while(o--){s+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+11;y=y*2.03+7;}return s/n;};
// жолдың ось сызығы және өзен арнасы
export const pathX=z=>5*Math.sin(z*.022)+2*Math.sin(z*.051+1);
export const riverX=z=>25+7*Math.sin(z*.021+.4)+3*Math.sin(z*.047);
const RW=9,WATER=-1.15;
// тау етегі: ауыл тұрған жерден (r<173) әрі қарай баяу көтеріледі, өзен бойы ашық аңғар болып қалады
const foot=(x,z)=>{const r=Math.hypot(x,z+60);return r<173?0:ease((r-173)/75)*ease((Math.abs(x-riverX(z))-13)/45);};
export function height(x,z){
  const p=Math.abs(x-pathX(z)),flat=ease((p-4)/9);                      // жол маңы тегіс
  let y=(fbm(x*.045,z*.045)-.5)*2.6*flat+(fbm(x*.3,z*.3,2)-.5)*.14;
  y+=ease((-x-22)/50)*7*fbm(x*.03+4,z*.03,3);                          // сол жақтағы төбелер
  y+=7.5*Math.exp(-(((x+30)/15)**2+((z+92)/20)**2));                    // Делүн-Болдақ төбесі
  const r=Math.abs(x-riverX(z));y-=2.7*(1-ease((r-RW*.62)/(RW*.75)));   // өзен арнасы
  y+=7*foot(x,z);                                                      // тау етегіне жатық көтеріледі
  return y;}
// жолдағы орын: s — жүрілген метр, side — оңға ығысу
export function pose(s,side=0){const z=-s,e=.5,dx=(pathX(z-e)-pathX(z+e))/(2*e),l=Math.hypot(dx,1),x=pathX(z)+side/l,zz=z+side*dx/l;return {x,z:zz,y:height(x,zz),ry:Math.atan2(-dx,1)};}

// алыс пен тау етегіне жеңіл тұман: биік жер мен жақын жерге тимейді
const HAZE=`float hz=smoothstep(105.,330.,length(vW-vec3(0.,0.,-20.)))*(.30+.70*exp(-max(vW.y+1.,0.)*.055));`,HC='vec3(.215,.205,.255)';
const hazy=(m,vs='',fs='',pars='')=>{m.onBeforeCompile=h=>{Object.assign(h.uniforms,m.userData.u||{});h.vertexShader=('varying vec3 vW;\n'+h.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'+vs);
  h.fragmentShader=('varying vec3 vW;\n'+pars+h.fragmentShader).replace('#include <opaque_fragment>',HAZE+`outgoingLight=mix(outgoingLight,${HC},hz*.56);\n#include <opaque_fragment>`);if(fs)h.fragmentShader=fs(h.fragmentShader);};return m;};
// торды ортасында жиі (1 м), шетке қарай сирек қылып, көкжиекке дейін созу
const axis=(a,b,far,n)=>{const L=[];for(let i=n;i>0;i--)L.push(a-(far)*(i/n)**2.4-i);for(let i=a;i<=b;i++)L.push(i);for(let i=1;i<=n;i++)L.push(b+far*(i/n)**2.4+i);return L;};
function ground(){
  const X=axis(-140,120,520,36),Z=axis(-270,60,420,34),nx=X.length,nz=Z.length,g=new THREE.PlaneGeometry(1,1,nx-1,nz-1),P=g.attributes.position,U=g.attributes.uv;
  const c=new Float32Array(P.count*3),w=new Float32Array(P.count),A=new THREE.Color('#65693a'),B=new THREE.Color('#8b7c44'),S=new THREE.Color('#7d6f5c'),q=new THREE.Color();
  for(let j=0,i=0;j<nz;j++)for(let k=0;k<nx;k++,i++){const x=X[k],z=Z[j];P.setXYZ(i,x,height(x,z),z);U.setXY(i,x/4.6,-z/4.6);
    q.copy(A).lerp(B,fbm(x*.08,z*.08,3)).multiplyScalar(.75+.5*noise(x*.7,z*.7));w[i]=1-ease((Math.abs(x-riverX(z))-RW*.95)/3.2);q.lerp(S,w[i]);c.set([q.r,q.g,q.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aw',new THREE.BufferAttribute(w,1));g.computeVertexNormals();
  const T=tex('soil');for(const k of [T.map,T.bumpMap,tex('dirt').map])k.anisotropy=2;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:T.map,bumpMap:T.bumpMap,bumpScale:.085,color:new THREE.Color(3.2,3.15,3.0)});
  m.userData.u={uD:{value:tex('dirt').map},uBack:{value:1e4}};
  hazy(m,'vA=aw;',f=>f.replace('#include <map_fragment>',`
   vec2 q=vMapUv;vec3 a=texture2D(map,q).rgb,a2=texture2D(map,mat2(.8,.6,-.6,.8)*q*.19+.37).rgb,dg=texture2D(uD,q*1.35).rgb;float dst=length(vW-cameraPosition);
   vec3 tx=mix(a,a2,mix(.35,.75,smoothstep(20.,110.,dst)));float nz=dg.r;
   float e=vW.x-pX(vW.z),tr=1.-smoothstep(3.6,5.6,abs(e)+(nz-.3)*3.);tr=max(tr,vA);tx=mix(tx,dg*vec3(1.05,1.,.98),tr*.85);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.53,.43)*1.18,tr*(1.-vA)*.7);diffuseColor.rgb*=tx;
   float ru=ruts(vW,nz);diffuseColor.rgb*=1.-.66*min(ru,1.);diffuseColor.rgb*=1.+.35*berm(vW);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float hh=-.30*ruts(vW,.3);normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh)),faceDirection);}`),
   // доңғалақ ізі: ескі екі із, оған қоса арба өткен жерде жаңа, терең із
   `uniform sampler2D uD;uniform float uBack;varying float vA;
   float pX(float z){return 5.*sin(z*.022)+2.*sin(z*.051+1.);}
   float ruts(vec3 w,float n){float e=abs(w.x-pX(w.z)),j=(n-.3)*.35,o=1.-smoothstep(.10,.42,abs(e-3.3+.10*sin(w.z*.31))+j);o=max(o*.42,.32*(1.-smoothstep(.06,.30,abs(e-2.35+.28*sin(w.z*.17+1.))+j)));
    float f=(1.-smoothstep(.10,.16,abs(e-3.3)+j*.12))*smoothstep(0.,.35,w.z-uBack)*(.80+.20*sin(w.z*30.));return max(o,f*1.25);}
   float berm(vec3 w){float e=abs(abs(w.x-pX(w.z))-3.3);return smoothstep(.20,.30,e)*(1.-smoothstep(.30,.50,e))*(.35+.65*smoothstep(0.,.35,w.z-uBack));}
  `);
  const o0=m.onBeforeCompile;m.onBeforeCompile=h=>{o0(h);h.vertexShader='attribute float aw;varying float vA;\n'+h.vertexShader;};
  const o=new THREE.Mesh(g,m);o.renderOrder=1;o.receiveShadow=true;o.userData.u=m.userData.u;return o;}   // ең соңынан салынады: үй жапқан жерді бекер есептемейді

function mountains(){
  const G=new THREE.Group();
  [[330,95,'#4a4a70',3,.013],[250,48,'#33344c',9,.02],[180,20,'#2f3140',21,.03]].forEach(([dist,H,col,sd,f],ring)=>{
    const n=337,k=24,g=new THREE.PlaneGeometry(1,1,n,k),P=g.attributes.position,U=g.attributes.uv,cc=new Float32Array(P.count*3),A=new THREE.Color('#5a5030'),B=new THREE.Color(col).multiplyScalar(1.35),q=new THREE.Color();
    for(let j=0,i=0;j<=k;j++)for(let a=0;a<=n;a++,i++){const an=lerp(-Math.PI,Math.PI,a/n),v=j/k,r=dist+v*H*1.5,X=Math.sin(an)*r,Z=-Math.cos(an)*r-60;
      const dome=ease(clamp((fbm(X*f*.62+sd,Z*f*.62+sd,2)-.12)/.72));   // жатық, дөңес жоталар (Хэнтэй)
      const gap=ring?ease((Math.abs(X-riverX(Z))-10)/(ring===2?52:70)):1;     // өзен таулардың арасымен кетеді
      const t=Math.min(1,v*1.2),up=.35*Math.sin(t*Math.PI*.5)+.65*ease(t);     // етегі жатық басталады
      P.setXYZ(i,X,H*(.22+.78*dome)*up*(1.05-.25*v)*(.06+.94*gap)-4+7*ease((r-173)/75)*gap*(1-v)+(fbm(X*.03,Z*.03,2)-.5)*H*.1*v-(ring===0&&j===0?22:0),Z);U.setXY(i,X/26,(Z+P.getY(i)*1.5)/26);
      q.copy(A).lerp(B,ease((v-.02)/.5));cc.set([q.r,q.g,q.b],i*3);}
    // жазықтық реті төменнен жоғары: үшбұрыштарды екі жақты саламыз
    g.setAttribute('color',new THREE.BufferAttribute(cc,3));g.computeVertexNormals();const T=tex('stone');G.add(new THREE.Mesh(g,hazy(new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(1.7,1.7,1.7),map:T.map,bumpMap:T.bumpMap,bumpScale:.9,roughness:1,side:THREE.DoubleSide}))));});
  return G;}

function river(sky){
  const g=new THREE.PlaneGeometry(RW*3.4,480,24,480);g.rotateX(-Math.PI/2);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const z=P.getZ(i)-180;P.setXYZ(i,P.getX(i)+riverX(z),WATER,z);}
  const u={uT:{value:0},...sky};
  const m=new THREE.ShaderMaterial({transparent:true,uniforms:u,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform float uT;uniform vec3 uSun,uLow,uMid,uTop,uFog;varying vec3 w;
   void main(){vec2 p=w.xz;float a=sin(p.x*1.7+p.y*.6+uT*1.1)+sin(p.x*-.9+p.y*2.3-uT*1.7)+.6*sin(p.x*4.1+p.y*3.3+uT*2.6);float b=cos(p.y*1.9-p.x*.7+uT*1.4)+.6*cos(p.y*4.7+p.x*2.2-uT*2.2);
   float dist=length(w-cameraPosition);float k=.05/(1.+dist*.02);vec3 n=normalize(vec3(a*k,1.,b*k)),v=normalize(w-cameraPosition),r=reflect(v,n);r.y=abs(r.y);
   vec3 s=mix(uLow,uMid,smoothstep(0.,.28,r.y));s=mix(s,uTop,smoothstep(.2,.8,r.y));float d=max(dot(normalize(r),normalize(uSun)),0.);s+=vec3(1.,.5,.2)*(pow(d,12.)*.35+pow(d,180.)*1.3);
   float f=.12+.88*pow(1.-max(dot(-v,n),0.),3.);vec3 c=mix(vec3(.02,.05,.08),s,f);c=mix(c,uFog,1.-exp(-pow(dist*.0038,2.)));{vec3 vW=w;${HAZE}c=mix(c,${HC},hz*.45);c=mix(c,uFog*1.12,smoothstep(170.,360.,dist));}gl_FragColor=vec4(c,1.-smoothstep(215.,330.,dist));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(g,m);o.renderOrder=-1;o.userData.u=u;return o;}

function grass(){
  const N=90000,g=new THREE.ConeGeometry(.02,1,3);g.translate(0,.5,0);const u={value:0};
  const m=new THREE.MeshStandardMaterial({roughness:1,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;transformed.x+=position.y*position.y*(.16*sin(uT*1.6+ip.x*.35+ip.z*.22)+.07*sin(uT*3.7+ip.x*1.3));');};
  const I=new THREE.InstancedMesh(g,m,N),o=new THREE.Object3D(),q=new THREE.Color(),A=new THREE.Color('#7d7a3c'),B=new THREE.Color('#b59a55');let n=0;
  for(let i=0;n<N&&i<N*2.5;i++){const x=-55+rnd(i)*75,z=22-rnd(i+.37)*135,p=Math.abs(x-pathX(z)),r=Math.abs(x-riverX(z));
    if(p<3.4||r<RW*1.15||rnd(i+.71)>.25+fbm(x*.13,z*.13,2)*1.1)continue;
    o.position.set(x,height(x,z)-.03,z);o.rotation.set((rnd(i+.13)-.5)*.5,rnd(i+.51)*6.3,(rnd(i+.93)-.5)*.5);const s=.18+rnd(i+.29)**2*.5;o.scale.set(1,s,1);o.updateMatrix();I.setMatrixAt(n,o.matrix);I.setColorAt(n,q.copy(A).lerp(B,rnd(i+.83)));n++;}
  I.count=n;I.frustumCulled=false;I.receiveShadow=true;I.userData.u=u;return I;}

// ағаш пен тас орны: ауыл үйлері бұларға соқтықпауы үшін бөлек
export const treeAt=i=>{const z=-18-rnd(i+3)*150;return {x:i%2?riverX(z)+16+rnd(i)*36:-26-rnd(i)*42,z};};
export const rockAt=i=>{const z=15-rnd(i+40)*130,sd=rnd(i+9)>.4?1:-1;return {x:sd>0?riverX(z)-RW*(.95+rnd(i)*.35):pathX(z)-7-rnd(i)*30,z};};
export const TREES=64,ROCKS=70;
function trees(yurts=[]){ // балқарағай
  const G=new THREE.Group(),tr=mat('bark','#8a6a52'),lf=['#4c6449','#5b6e46','#7d7440'].map(c=>mat('needle',c));
  for(let i=0;i<TREES;i++){const {x,z}=treeAt(i);if(yurts.some(h=>Math.hypot(h.x-x,h.z-z)-2.75*h.s<4))continue;const y=height(x,z),s=.8+rnd(i+7)*.9,T=new THREE.Group();T.position.set(x,y-.1,z);T.scale.setScalar(s);T.rotation.y=i;
    const a=new THREE.Mesh(fit(new THREE.CylinderGeometry(.1,.2,2.2,9),tr),tr);a.position.y=1;T.add(a);
    for(let k=0;k<4;k++){const c=new THREE.Mesh(fit(new THREE.ConeGeometry(1.55-k*.34,1.9,11),lf[i%3]),lf[i%3]);c.position.y=2+k*1.15;c.rotation.y=k;c.castShadow=true;T.add(c);}G.add(T);}
  const rk=mat('stone','#a8957f');
  for(let i=0;i<ROCKS;i++){const {x,z}=rockAt(i),r=.15+rnd(i+5)**3*.9,m=new THREE.Mesh(fit(new THREE.DodecahedronGeometry(r,1),rk),rk);m.position.set(x,height(x,z)+r*.2,z);m.rotation.set(i,i*2,0);m.scale.y=.65;m.castShadow=m.receiveShadow=true;G.add(m);}
  return G;}

export function makeDala(scene,sky,yurts){const R=river(sky),G=grass(),E=ground();scene.add(E,mountains(),R,G,trees(yurts));
  return {update(t,back=1e4){E.userData.u.uBack.value=back;R.userData.u.uT.value=t;G.userData.u.value=t;}};}
