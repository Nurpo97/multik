// ДАЛА: жер бедері, жол, Онон өзені, шөп, ағаш, алыс таулар. Бәрі метрмен, керуен -Z бағытына жүреді.
import * as THREE from 'three';
import {rnd,clamp,lerp,ease} from '../../lib/mult.js';
import {mat,fit,tex} from './материал.js';import {U as TU,AUTUMN} from './түн.js';import {BIG} from './жол.js';
import {makeSu,WATER} from './су.js';import {makeJaga,bigRocks,boulder,wetMat} from './жаға.js';
const h2=(i,j)=>rnd(i*1.37+j*57.13);
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v);}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;while(o--){s+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+11;y=y*2.03+7;}return s/n;};
// жолдың ось сызығы және өзен арнасы
export const pathX=z=>5*Math.sin(z*.022)+2*Math.sin(z*.051+1);
export const riverX=z=>25+7*Math.sin(z*.021+.4)+3*Math.sin(z*.047);
const RW=9;
// тау етегі: ауыл тұрған жерден (r<173) әрі қарай баяу көтеріледі, өзен бойы ашық аңғар болып қалады
const foot=(x,z)=>{const r=Math.hypot(x,z+60);return r<173?0:ease((r-173)/75)*ease((Math.abs(x-riverX(z))-13)/45);};
export function height(x,z){
  const p=Math.abs(x-pathX(z)),flat=ease((p-4)/9);                      // жол маңы тегіс
  let y=(fbm(x*.045,z*.045)-.5)*2.6*flat+(fbm(x*.3,z*.3,2)-.5)*.14;
  y+=ease((-x-22)/50)*7*fbm(x*.03+4,z*.03,3);                          // сол жақтағы төбелер
  y+=7.5*Math.exp(-(((x+30)/15)**2+((z+92)/20)**2));                    // Делүн-Болдақ төбесі
  y+=7*foot(x,z);                                                      // тау етегіне жатық көтеріледі
  {const e=Math.hypot(x-BIG.x,z-BIG.z);if(e<11.5)y=lerp(BIG.y,y,ease((e-5)/6.5));}   // ақ үйдің орны тегіс
  const d=x-riverX(z),r=Math.abs(d);if(d<0&&r<21)y=lerp(y,y*.25-.32,ease((x-pathX(z)-3.4)/4));   // жол мен өзен арасы аласа: арба судан көрінеді
  const E=d<0?17.5:13.2;                    // өзен арнасы: жатық жаға (13,2 м-ден әрі ауылдың жері өзгермейді)
  if(r<E){const q=r+(noise(z*.16+(d<0?50:9),d<0?2.5:7.5)-.5)*2.4*(1-ease((r-9)/3)),T=WATER+(q>RW?.075*(q-RW):-1.5*ease((RW-q)/6.5)-.03*(RW-q));y=lerp(T,y,ease((r-9.4)/(E-9.4)));}
  return y;}
// жолдағы орын: s — жүрілген метр, side — оңға ығысу
export function pose(s,side=0){const z=-s,e=.5,dx=(pathX(z-e)-pathX(z+e))/(2*e),l=Math.hypot(dx,1),x=pathX(z)+side/l,zz=z+side*dx/l;return {x,z:zz,y:height(x,zz),ry:Math.atan2(-dx,1)};}

// алыс пен тау етегіне жеңіл тұман: биік жер мен жақын жерге тимейді
const HAZE=`float hz=smoothstep(105.,330.,length(vW-vec3(0.,0.,-20.)))*(.30+.70*exp(-max(vW.y+1.,0.)*.055));`,HC='uHC';
const hazy=(m,vs='',fs='',pars='')=>{m.onBeforeCompile=h=>{Object.assign(h.uniforms,m.userData.u||{},{uHC:TU.uHC,uSnow:TU.uSnow});h.vertexShader=('centroid varying vec3 vW;\n'+h.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'+vs);
  h.fragmentShader=('centroid varying vec3 vW;uniform vec3 uHC;uniform float uSnow;\n'+pars+h.fragmentShader).replace('#include <color_fragment>',`#include <color_fragment>
 float sn=0.;if(uSnow>0.){float q0=.5+.25*sin(vW.x*.9+1.7*sin(vW.z*.43))+.25*sin(vW.z*1.3+2.1*sin(vW.x*.37));sn=uSnow*smoothstep(${(WATER+.12).toFixed(2)},${(WATER+.6).toFixed(2)},vW.y)*mix(.80,1.,smoothstep(.15,.5,q0));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.92),sn);}`).replace('#include <opaque_fragment>',HAZE+`{vec3 hC=uHC;float gl=0.;
#if NUM_DIR_LIGHTS>0
 gl=uSL.z*smoothstep(uSL.x-uSL.y,uSL.x+uSL.y,vW.y)*max(dot(normal,directionalLights[0].direction)+.12,0.);hC+=directionalLights[0].color*gl*vec3(.30,.27,.26);
#endif
outgoingLight=mix(outgoingLight,hC,hz*.56);if(!(dot(outgoingLight,vec3(1.))<1e3))outgoingLight=uHC;}\n#include <opaque_fragment>`);if(fs)h.fragmentShader=fs(h.fragmentShader);};return m;};
// торды ортасында жиі (1 м), шетке қарай сирек қылып, көкжиекке дейін созу
const axis=(a,b,far,n)=>{const L=[];for(let i=n;i>0;i--)L.push(a-(far)*(i/n)**2.4-i);for(let i=a;i<=b;i++)L.push(i);for(let i=1;i<=n;i++)L.push(b+far*(i/n)**2.4+i);return L;};
function ground(){
  const X=axis(-140,120,520,36).flatMap(x=>x>=4&&x<44?[x,x+.5]:[x]),Z=axis(-270,60,420,34),nx=X.length,nz=Z.length,g=new THREE.PlaneGeometry(1,1,nx-1,nz-1),P=g.attributes.position,U=g.attributes.uv;
  const c=new Float32Array(P.count*3),w=new Float32Array(P.count),A=new THREE.Color('#756336'),B=new THREE.Color('#8f7840'),S=new THREE.Color('#7d6f5c'),q=new THREE.Color();
  for(let j=0,i=0;j<nz;j++)for(let k=0;k<nx;k++,i++){const x=X[k],z=Z[j];P.setXYZ(i,x,height(x,z),z);U.setXY(i,x/4.6,-z/4.6);
    q.copy(A).lerp(B,fbm(x*.08,z*.08,3)).multiplyScalar(.75+.5*noise(x*.7,z*.7));w[i]=1-ease((Math.abs(x-riverX(z))-10.4-2*(noise(x*.4,z*.4)-.5))/2.8);q.lerp(S,w[i]);c.set([q.r,q.g,q.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aw',new THREE.BufferAttribute(w,1));g.computeVertexNormals();
  const T=tex('soil');for(const k of [T.map,T.bumpMap,tex('dirt').map])k.anisotropy=2;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:T.map,bumpMap:T.bumpMap,bumpScale:.085,color:new THREE.Color(3.2,3.15,3.0)});
  m.userData.u={uD:{value:tex('dirt').map},uBack:{value:1e4}};
  hazy(m,'vA=aw;',f=>f.replace('#include <map_fragment>',`
   vec2 q=vMapUv;vec3 a=texture2D(map,q).rgb,a2=texture2D(map,mat2(.8,.6,-.6,.8)*q*.19+.37).rgb,dg=texture2D(uD,q*1.35).rgb;float dst=length(vW-cameraPosition),sA=vA*(1.-smoothstep(95.,190.,dst));
   vec3 tx=mix(a,a2,mix(.35,.75,smoothstep(20.,110.,dst)));float nz=dg.r;
   float e=vW.x-pX(vW.z),tr=1.-smoothstep(3.6,5.6,abs(e)+(nz-.3)*3.);tr=max(tr,sA);tx=mix(tx,dg*vec3(1.05,1.,.98),tr*.85);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.53,.43)*1.18,tr*(1.-sA)*.7);diffuseColor.rgb*=tx;
   float ru=ruts(vW,nz);diffuseColor.rgb*=1.-.66*min(ru,1.);diffuseColor.rgb*=1.+.35*berm(vW);
   // жаға: құрғақ құм → ылғал қара құм → су астындағы қоңыр түп
   float wy=vW.y-(${WATER.toFixed(2)}),wet=sA*(1.-smoothstep(.05,.30,wy+(nz-.32)*.35)),dp=smoothstep(0.,1.2,-wy);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.02,.98,.89)*mix(dg,a,.25)*mix(vec3(1.),pow(texture2D(uD,q*4.1).rgb*1.62,vec3(3.2)),.8)*1.06,sA*.8);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.45,.41),wet);diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.72,.50),dp);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,.74,wet*smoothstep(-.02,.03,wy));`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float hh=-.30*ruts(vW,.3);normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh)),faceDirection);}`)
   // су түбіне ағаш пен қамыстың көлеңкесі түспейді: мөлдір судан доға тәрізді жолақ болып көрінетін
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap[^;]*?\) : 1\.0;/,s=>'mix('+s.slice(0,-7)+',1.,smoothstep(-.02,.0,-wy)) : 1.0;'))
   // ылғал құм батқан күннен қызармайды: қара қоңыр-сұр
   .replace('#include <opaque_fragment>',`{float sw=sA*mix(.42,.93,1.-smoothstep(.10,.55,wy+(nz-.32)*.35));outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.34,.50,.16))*vec3(1.27,.99,.79),sw);outgoingLight=mix(outgoingLight,uHC*1.05,smoothstep(.02,.30,-wy)*smoothstep(110.,230.,dst));}\n#include <opaque_fragment>`)
   .replace('float hz=smoothstep(105.',AUTUMN('(1.-sA)*(1.-.55*tr)*.88*(1.-sn)')+'float hz=smoothstep(105.'),
   // доңғалақ ізі: ескі екі із, оған қоса арба өткен жерде жаңа, терең із
   `uniform sampler2D uD;uniform float uBack;centroid varying float vA;
   float pX(float z){return 5.*sin(z*.022)+2.*sin(z*.051+1.);}
   float ruts(vec3 w,float n){float e=abs(w.x-pX(w.z)),j=(n-.3)*.35,o=1.-smoothstep(.10,.42,abs(e-3.3+.10*sin(w.z*.31))+j);o=max(o*.42,.32*(1.-smoothstep(.06,.30,abs(e-2.35+.28*sin(w.z*.17+1.))+j)));
    float f=(1.-smoothstep(.10,.16,abs(e-3.3)+j*.12))*smoothstep(0.,.35,w.z-uBack)*(.80+.20*sin(w.z*30.));return max(o,f*1.25);}
   float berm(vec3 w){float e=abs(abs(w.x-pX(w.z))-3.3);return smoothstep(.20,.30,e)*(1.-smoothstep(.30,.50,e))*(.35+.65*smoothstep(0.,.35,w.z-uBack));}
  `);
  const o0=m.onBeforeCompile;m.onBeforeCompile=h=>{o0(h);h.vertexShader='attribute float aw;centroid varying float vA;\n'+h.vertexShader;};
  const o=new THREE.Mesh(g,m);o.renderOrder=1;o.receiveShadow=true;o.userData.u=m.userData.u;return o;}   // ең соңынан салынады: үй жапқан жерді бекер есептемейді

function mountains(){
  const G=new THREE.Group();
  [[330,95,'#4a4a70',3,.013],[250,48,'#33344c',9,.02],[180,20,'#2f3140',21,.03]].forEach(([dist,H,col,sd,f],ring)=>{
    const n=337,k=24,g=new THREE.PlaneGeometry(1,1,n,k),P=g.attributes.position,U=g.attributes.uv,cc=new Float32Array(P.count*3),A=new THREE.Color('#5a5030'),B=new THREE.Color(col).multiplyScalar(1.35),q=new THREE.Color();
    for(let j=0,i=0;j<=k;j++)for(let a=0;a<=n;a++,i++){const an=lerp(-Math.PI,Math.PI,a/n),v=j/k,r=dist+v*H*1.5,X=Math.sin(an)*r,Z=-Math.cos(an)*r-60;
      const dome=ease(clamp((fbm(X*f*.62+sd,Z*f*.62+sd,2)-.12)/.72));   // жатық, дөңес жоталар (Хэнтэй)
      const gap=ring?ease((Math.abs(X-riverX(Z))-10)/(ring===2?52:70)):1;     // өзен таулардың арасымен кетеді
      const t=Math.min(1,v*1.2),up=.35*Math.sin(t*Math.PI*.5)+.65*ease(t);     // етегі жатық басталады
      P.setXYZ(i,X,H*(.22+.78*dome)*up*(1.05-.25*v)*(.06+.94*gap)-4+7*ease((r-173)/75)*gap*(1-v)+(fbm(X*.03,Z*.03,2)-.5)*H*.1*v-3.5*(1-gap)-(ring===0&&j===0?22:0),Z);U.setXY(i,X/26,(Z+P.getY(i)*1.5)/26);
      q.copy(A).lerp(B,ease((v-.02)/.5));cc.set([q.r,q.g,q.b],i*3);}
    // жазықтық реті төменнен жоғары: үшбұрыштарды екі жақты саламыз
    g.setAttribute('color',new THREE.BufferAttribute(cc,3));g.computeVertexNormals();const T=tex('stone');G.add(new THREE.Mesh(g,hazy(new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(1.7,1.7,1.7),map:T.map,bumpMap:T.bumpMap,bumpScale:.9,roughness:1,side:THREE.DoubleSide}))));});
  return G;}

// ағаш пен тас орны: ауыл үйлері бұларға соқтықпауы үшін бөлек
export const treeAt=i=>{const z=-18-rnd(i+3)*150;return {x:i%2?riverX(z)+16+rnd(i)*36:-26-rnd(i)*42,z};};
export const rockAt=i=>{const z=15-rnd(i+40)*130,sd=rnd(i+9)>.4?1:-1;return {x:sd>0?riverX(z)-RW*(.95+rnd(i)*.35):pathX(z)-7-rnd(i)*30,z};};
export const TREES=64,ROCKS=70;
function trees(yurts=[]){ // балқарағай
  const G=new THREE.Group(),tr=mat('bark','#8a6a52'),lf=['#4c6449','#5b6e46','#7d7440'].map(c=>{const m=mat('needle',c).clone(),o=m.onBeforeCompile,k=m.customProgramCacheKey();   // сәуле шыққанда шыршаның шеті алтындайды
    m.onBeforeCompile=(s,r)=>{o&&o.call(m,s,r);s.uniforms.uBm=TU.uBeam;s.uniforms.uSnow=TU.uSnow;s.uniforms.uBC={value:new THREE.Vector3(BIG.x,BIG.y+9,BIG.z)};s.vertexShader='varying vec3 vBw,vBn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBw=(modelMatrix*vec4(position,1.)).xyz;vBn=normalize(mat3(modelMatrix)*normal);');
      s.fragmentShader='uniform float uBm,uSnow;uniform vec3 uBC;varying vec3 vBw,vBn;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.92),uSnow*.85*smoothstep(.05,.75,normalize(vBn).y+.22*sin(vBw.x*3.1+2.*sin(vBw.y*2.7))*sin(vBw.z*2.9+1.7*sin(vBw.x*3.7))+.10*sin(vBw.x*17.+vBw.z*13.)));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 d=uBC-vBw;float l=length(d),nv=1.-abs(dot(normalize(vBn),normalize(cameraPosition-vBw)));totalEmissiveRadiance+=vec3(1.,.56,.14)*uBm*max(dot(normalize(vBn),d/l),0.)*(.12+1.1*nv*nv)*(.55+.9*diffuseColor.g/.15)*exp(-l/26.)*.55;}');};m.customProgramCacheKey=()=>k+'beam';return m;});
  for(let i=0;i<TREES;i++){const {x,z}=treeAt(i);if(yurts.some(h=>Math.hypot(h.x-x,h.z-z)-2.75*h.s<4))continue;const y=height(x,z),s=.8+rnd(i+7)*.9,T=new THREE.Group();T.position.set(x,y-.1,z);T.scale.setScalar(s);T.rotation.y=i;
    const a=new THREE.Mesh(fit(new THREE.CylinderGeometry(.1,.2,2.2,9),tr),tr);a.position.y=1;T.add(a);
    for(let k=0;k<4;k++){const c=new THREE.Mesh(fit(new THREE.ConeGeometry(1.55-k*.34,1.9,11),lf[i%3]),lf[i%3]);c.position.y=2+k*1.15;c.rotation.y=k;c.castShadow=true;T.add(c);}G.add(T);}
  const rk=wetMat(false),bg=[0,1,2,3].map(v=>boulder(60+v*5,4,.95));
  for(let i=0;i<ROCKS;i++){const {x,z}=rockAt(i);if(Math.hypot(x-BIG.x,z-BIG.z)<11)continue;const r=.15+rnd(i+5)**3*.9,m=new THREE.Mesh(bg[i%4],rk);m.position.set(x,Math.min(height(x,z),height(x+r*.6,z),height(x-r*.6,z))+r*.14,z);m.rotation.set(0,i*2,0);m.scale.set(r,r*.72,r);m.castShadow=m.receiveShadow=true;G.add(m);}
  return G;}

export function makeDala(scene,sky,yurts){const E=ground(),rocks=bigRocks(riverX);scene.add(E,mountains(),trees(yurts));
  const su=makeSu(scene,{riverX,height,sky,HAZE,HC,rocks}),jg=makeJaga(scene,{riverX,pathX,height,fbm,yurts},rocks);
  return {su,jg,rocks,update(t,back=1e4){E.userData.u.uBack.value=back;su.u.uT.value=t;jg.update(t);},
    // негізгі кадр алдында: судағы бейнені түсіру (шөп пен ұсақ тас бейнеге кірмейді)
    mirror(R,S,cam){jg.cull(cam);su.mirror(R,S,cam,[jg.lite]);}};}
