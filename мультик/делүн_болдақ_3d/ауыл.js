// АУЫЛ: 400 киіз үй (арбадағы үйдің үлгісі), бос арба, байлаулы жылқы, қой, ошақ, қос пен ту. Бәрі InstancedMesh.
// Орындары rnd(n)-нен шығады, қозғалысы тек t-ге тәуелді. Алыстағысы жеңіл үлгіге ауысады.
import * as THREE from 'three';
import {rnd,clamp,lerp} from '../../lib/mult.js';
import {height,pathX,riverX,pose,treeAt,rockAt,TREES,ROCKS} from './дала.js';
import {yurt,horse,V} from './арба.js';
import {mat,fit,bake,strands,glowMat} from './материал.js';
export const COUNT=400,GROW0=5.5,GROW=3;                    // үйлер 5,5-секундтан бастап 3 секундта шығады
const PI=Math.PI,S=Math.sin,C=Math.cos,V3=(...a)=>new THREE.Vector3(...a);

// ---- пішіндер. Жақын үлгі: толық материал. Алыс үлгі: түсі төбеде, бір ғана жеңіл текстура
const kit=()=>{const G=new THREE.Group();return {G,a(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(fit(g,m),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);G.add(o);return o;},
  rod(a,b,r,m,n=5){const A=V3(...a),B=V3(...b),o=new THREE.Mesh(fit(new THREE.CylinderGeometry(r,r,A.distanceTo(B),n),m),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(V3(0,1,0),B.sub(A).normalize());G.add(o);}};};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);
// алысқа: әр бөлшектің түсін төбеге жазып, бәрін бір материалға жинау
const FM=(t,o={})=>{const m=mat(t,'#ffffff',{far:1,...o}).clone();m.vertexColors=true;m.bumpMap=null;m.color.setScalar(t==='wool'?2.1:1.22);m.userData={kind:t,tint:1};return m;};
function flat(k,t){k.G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,n=g.attributes.position.count,q=o.material.color,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));o.material=t;});return bake(k.G);}
const WD=mat('wood','#a89078'),DK=mat('pole','#7d6b59'),wt=(k,c,o)=>mat(k,c,{tint:1,...o});

function yurtNear(open,gm){const G=new THREE.Group();yurt(G,{open,glow:gm,light:true});return G;}
function yurtFar(open){const k=kit(),R=2.7,H=1.75,f=wt('felt','#e0d6bf'),rf=wt('felt','#dacfb6'),d=wt('felt','#7a4136');k.a(cyl(R,R*1.02,H*.86,14,true),f,0,H*.57);k.a(cyl(R*1.02,R*1.022,H*.16,14,true),wt('felt','#b3a184'),0,H*.07);k.a(new THREE.LatheGeometry([[R*1.06,-.05],[R*.72,.72],[.6,1.4]].map(a=>new THREE.Vector2(...a)),14),rf,0,H);k.a(cyl(R*1.05,R*1.05,.27,14,true),d,0,H-.17);k.a(cyl(.64,.64,.12,8,true),d,0,H+1.42);k.a(box(1.36,1.66,.18),d,0,.82,R+.03);
  if(!open)k.a(new THREE.CircleGeometry(.6,8),wt('felt','#3a3026'),0,H+1.42,0,-PI/2);return flat(k,FAR);}
const gfar=gm=>{const k=kit();k.a(box(1.02,1.42,.18),gm,0,.8,2.76);k.a(new THREE.CircleGeometry(.56,8),gm,0,3.16,0,-PI/2);return k.G;};
function cart(n){const k=kit(),W=.72,far=n<12,md=far?mat('pole','#9a8872'):mat('mud','#a98a6c');for(const x of [-.95,.95]){k.a(new THREE.TorusGeometry(W-.05,.055,far?3:7,n),md,x,W,0,0,PI/2);for(let i=0;i<(far?2:4);i++)k.a(box(.05,W*1.85,.06),md,x,W,0,i/(far?2:4)*PI);k.a(cyl(.11,.11,.28,far?5:10),DK,x,W,0,0,0,PI/2);}
  k.a(cyl(.06,.06,2,6),DK,0,W,0,0,0,PI/2);if(far)k.a(box(1.5,.08,2.5),WD,0,W+.13,.1,.17);else for(let i=0;i<6;i++)k.a(box(.24,.06,2.5),WD,-.625+i*.25,W+.13,.1,.17);
  for(const x of [-.72,.72]){k.a(box(.07,.3,2.5),WD,x,W+.32,.1,.17);k.rod([x,W+.0,-.9],[x*.72,.08,-3.4],.05,DK);}return k;}   // тәртесі жерге түсіп тұр
function horseNear(){const G=horse('#ffffff','#2a1f19',{light:true,tint:true}),k=kit();G.userData.go(.4,0,0);k.G.add(G);k.rod([0,1.55,-1.5],[0,.82,-2.75],.016,mat('rope','#a58a62'),4);return bake(k.G);}      // ноқта жібі арбаға байланған
function horseFar(){const k=kit(),h=mat('hide','#fff'),d=mat('hide','#2a1f19');k.a(new THREE.CapsuleGeometry(.32,.85,3,7),h,0,1.05,0,PI/2);k.a(box(.24,.8,.34),h,0,1.5,-.85,-.6);k.a(box(.1,.7,.2),d,0,1.62,-.70,-.6);k.a(box(.2,.22,.6),h,0,1.78,-1.25,.5);for(const x of [-.18,.18])for(const z of [-.48,.5])k.a(cyl(.08,.05,.9,5),h,x,.44,z);k.a(box(.1,.75,.12),d,0,.85,.88,-.1);k.a(box(.72,.3,.6),mat('hide','#7a3a30'),0,1.24,.05);k.rod([0,1.55,-1.5],[0,.82,-2.75],.016,mat('hide','#8a7350'),3);return k;}
function sheepNear(){const k=kit(),w=wt('wool','#efe5d0'),f=mat('hide','#5a483c');k.a(ball(.34,2),w,0,.52,0,0,0,0,.85,.82,1.3);k.a(ball(.2,1),w,0,.62,-.38);k.a(ball(.12,1),f,0,.58,-.56,.3,0,0,.8,1,1.5);for(const x of [-1,1]){k.a(ball(.05,1),f,x*.12,.63,-.5,0,0,0,1.5,.5,.8);for(const z of [-.25,.25])k.a(cyl(.035,.03,.32,5),f,x*.14,.16,z);}return bake(k.G);}
function sheepFar(){const k=kit();k.a(ball(.34,0),mat('wool','#e0d6c2'),0,.52,0,0,0,0,.85,.82,1.3);k.a(ball(.14,0),mat('wool','#3a2f28'),0,.56,-.52,0,0,0,.8,1,1.4);return k;}
function hearth(){const k=kit(),st=mat('stone','#a09080'),ir=mat('metal','#5a5550',{side:1});for(let i=0;i<7;i++){const a=i/7*2*PI;k.a(ball(.17,1),st,S(a)*.52,.08,C(a)*.52,i,i);}for(let i=0;i<3;i++){const a=i/3*2*PI;k.rod([S(a)*.42,0,C(a)*.42],[S(a)*.36,.52,C(a)*.36],.02,ir);}k.a(new THREE.SphereGeometry(.44,18,8,0,2*PI,PI/2,PI/2),ir,0,.78);k.a(new THREE.TorusGeometry(.44,.03,6,20),ir,0,.78,0,PI/2);return bake(k.G);}
function fire(m){const k=kit();for(let i=0;i<5;i++)k.a(new THREE.ConeGeometry(.1,.34+.1*(i%2),6),m,S(i*2.5)*.17,.17,C(i*2.5)*.17);return bake(k.G);}
function qos(){const k=kit(),n=11,f=mat('felt','#b79f7c',{side:1}),p=mat('pole','#8a6242');                               // қос: шошақ жеңіл баспана, жанында қыл шашақты ту
  k.a(new THREE.ConeGeometry(1.55,2.2,n,1,true),f,0,1.1);k.a(new THREE.ConeGeometry(.62,1.35,3,1,true),mat('felt','#3d3026',{side:1}),0,.68,1.02,-.38);for(let i=0;i<4;i++){const a=i/4*2*PI+.4;k.rod([S(a)*.12,2.0,C(a)*.12],[-S(a)*.2,2.55,-C(a)*.2],.025,p,5);}
  k.rod([2.1,0,.3],[2.1,3.3,.3],.028,p);k.a(new THREE.ConeGeometry(.06,.3,6),mat('metal','#aeb6bd'),2.1,3.45,.3);k.a(cyl(.07,.08,.07,8),mat('leather','#80502f'),2.1,3.2,.3);
  const t=new THREE.Mesh(strands(70,(i,a,q,v)=>({p:[S(i)*.06,0,C(i)*.06],d:[S(i)*.3,-.7,C(i)*.3],l:.55+.2*v,g:.3,w:.014}),'#2a1e18',3),mat('hair','#fff'));t.position.set(2.1,3.18,.3);k.G.add(t);return bake(k.G);}
let FAR;

// ---- орналастыру
const occ=[];for(let i=0;i<TREES;i++)occ.push({...treeAt(i),r:2.3});for(let i=0;i<ROCKS;i++)occ.push({...rockAt(i),r:.8});
export function free(x,z,r){
  if(Math.abs(x-pathX(z))<7+r||Math.abs(x-riverX(z))<12.6+r)return false;            // жол, су
  if(((x+30)/(15+r))**2+((z+92)/(20+r))**2<2.6)return false;                          // Делүн-Болдақ
  if(x<pathX(z)&&x>pathX(z)-23&&z>-24)return false;                                    // камера өтетін жер
  if(z>16||x<-128+r||x>112-r||Math.hypot(x,z+60)>172-r)return false;
  return occ.every(o=>(o.x-x)**2+(o.z-z)**2>(o.r+r)**2);}
const low=(x,z,r)=>Math.min(height(x,z),height(x+r,z),height(x-r,z),height(x,z+r),height(x,z-r));
let PLAN;export const plan=()=>PLAN||(PLAN=layout());
function layout(){const Y=[],K=[];
  for(let c=0;c<40000&&Y.length<COUNT;c++){const x=lerp(-126,110,rnd(c*1.7+.3)),z=lerp(16,-230,rnd(c*2.3+.9)),n=Math.min(5+Math.floor(rnd(c+.77)**.6*6),COUNT-Y.length),R=2.95*Math.sqrt(n)+.6;
    if(K.some(k=>Math.hypot(k.x-x,k.z-z)<k.R+R+(c<16000?6.5:5)))continue;
    const el=.75+.25*rnd(c+.2),an=rnd(c+.6)*PI,m=[];                                   // топ пішіні: әртүрлі созылған сопақ
    for(let j=0;j<420&&m.length<n;j++){const a=rnd(c*3.1+j*1.9)*2*PI,q=R*Math.sqrt(rnd(c*5.3+j*.71)),u=C(a)*q/el*.95,v=S(a)*q*el,px=x+u*C(an)-v*S(an),pz=z+u*S(an)+v*C(an),s=.72+.27*rnd(c*7.7+j*.37);
      if(m.every(o=>Math.hypot(o.x-px,o.z-pz)>3.05*(o.s+s))&&free(px,pz,2.85*s))m.push({x:px,z:pz,s});}
    const rem=COUNT-Y.length-m.length;if(rem>0&&rem<5)m.length=Math.max(0,m.length-5+rem);if(m.length<5)continue;   // әр топта 5-10 үй
    K.push({x,z,R,c});m.forEach((o,j)=>{o.ry=(rnd(c+j*.61)-.5)*1.5;o.y=low(o.x,o.z,2*o.s)-.03;o.k=K.length-1;Y.push(o);});}
  Y.forEach(o=>occ.push({x:o.x,z:o.z,r:2.9*o.s}));return {Y,K};}

export function makeAul(scene){
  const {Y,K}=plan(),o0=pose(3+V*GROW0),carts=[],horses=[],hearths=[],qos_=[],sheep=[];
  const near=(k,r,seed,ex)=>{for(let j=0;j<90;j++){const a=rnd(seed+j*1.3)*2*PI,q=(k.R+ex)*Math.sqrt(rnd(seed*1.9+j*.7)),x=k.x+C(a)*q,z=k.z+S(a)*q;if(free(x,z,r)){occ.push({x,z,r});return {x,z,y:height(x,z),s:1,ry:rnd(seed+.5)*2*PI};}}return null;};
  K.forEach((k,i)=>{let o;if((o=near(k,1.1,i*11+1,2)))hearths.push(o);if(i%3===0&&(o=near(k,2.6,i*11+2,5)))qos_.push({...o,ry:(rnd(i)-.5)*1.2});
    if((o=near(k,3.4,i*11+3,6)))carts.push(o);else if((o=near(k,2.4,i*11+4,7)))carts.push({...o,solo:1});});
  carts.forEach((c,i)=>{if(c.solo)return;for(const sd of i%3?[-1,1]:[1]){const l=3.55,ry=c.ry+sd*PI/2,x=c.x+C(c.ry)*sd*l,z=c.z-S(c.ry)*sd*l;if(Math.abs(x-riverX(z))<13||Math.abs(x-pathX(z))<8||Y.some(y=>Math.hypot(y.x-x,y.z-z)<2.9*y.s+1.1))continue;horses.push({x,z,y:height(x,z),s:1,ry,h:i*2+(sd>0)});}});
  let fl=0;for(let c=0;c<1500&&fl<16;c++){const x=lerp(-110,100,rnd(c*1.31+70)),z=lerp(0,-190,rnd(c*2.17+31)),r=5.2;if(!free(x,z,r))continue;occ.push({x,z,r});fl++;
    for(let j=0;j<24;j++){const a=j*2.4,q=r*.92*Math.sqrt((j+.5)/24),px=x+C(a)*q*1.1+rnd(c+j*.3)*.5,pz=z+S(a)*q*.85+rnd(c+j*.7)*.5;sheep.push({x:px,z:pz,y:height(px,pz),s:.85+.3*rnd(c+j),ry:c+(rnd(c+j*1.7)-.5)*2.2,j:c+j});}}
  // шығу кезегі: арбаға жақынынан алысқа
  const all=[Y,carts,horses,hearths,qos_,sheep],D=o=>Math.hypot(o.x-o0.x,o.z-o0.z),far=Math.max(...all.flat().map(D)),UP=.95;
  all.forEach((L,q)=>L.forEach((o,i)=>{o.b=GROW0+(GROW-UP-.1)*(D(o)/far)**.85+.1*rnd(i+q*9.1);}));
  const grow=(o,t)=>{const u=clamp((t-o.b)/UP);return u<=0?0:1+2.1*(u-1)**3+1.1*(u-1)**2;};      // сәл асып барып орнығады

  // бір түр: жақын және алыс үлгі. Әр кадрда қашықтыққа қарай бөлінеді
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V3(0,1,0),p=V3(),sc=V3();
  function kind(L,lv,col,dist,mv){const ms=lv.map(({geo,mats})=>{const m=new THREE.InstancedMesh(geo,mats,L.length);m.frustumCulled=false;m.castShadow=m.receiveShadow=mats[0].userData.kind!=='glow';if(col)m.setColorAt(0,col[0]);scene.add(m);return m;});
    return (t,cam)=>{const n=[0,0];L.forEach((o,i)=>{const g=grow(o,t);if(g<=0)return;const f=lv.length>1&&(o.x-cam.x)**2+(o.y-cam.y)**2+(o.z-cam.z)**2>dist*dist?1:0;let x=o.x,z=o.z,ry=o.ry,y=o.y;if(mv){const d=mv(o,t);x+=d[0];z+=d[1];ry+=d[2];y=height(x,z);}
        const w=o.s*(.55+.45*Math.min(1,g));M.compose(p.set(x,y,z),q.setFromAxisAngle(up,ry),sc.set(w,o.s*g,w));ms[f].setMatrixAt(n[f],M);if(col)ms[f].setColorAt(n[f],col[i]);n[f]++;});
      ms.forEach((m,f)=>{m.count=n[f];m.visible=n[f]>0;m.instanceMatrix.needsUpdate=true;if(col)m.instanceColor.needsUpdate=true;});};}
  const Cc=(a,b=1)=>new THREE.Color(a).multiplyScalar(b),pal=['#fffaf0','#fbf3e4','#f1e9da','#cbc8c4','#b0adab','#d3b591','#b8946e'];
  const tint=Y.map((o,i)=>Cc(pal[Math.floor(rnd(i*1.9+.4)*pal.length)],.86+.2*rnd(i+.3)));
  const isO=(o,i)=>i%10===0||rnd(i*2.7+.8)<.05,O=Y.filter(isO),N0=Y.filter((o,i)=>!isO(o,i)),tO=tint.filter((c,i)=>isO(Y[i],i)),tN=tint.filter((c,i)=>!isO(Y[i],i));   // есігі ашық үйден от жарығы түседі
  FAR=FM('felt',{side:1});const FH=FM('hide'),FW=FM('wool'),FP=FM('pole'),gm=glowMat(false),isG=o=>o.material.userData.kind==='glow';gm.emissiveIntensity=.95;
  const fm=new THREE.MeshStandardMaterial({color:'#000',emissive:'#ff8a2c',emissiveIntensity:1.6});fm.userData={kind:'glow'};
  const near1=yurtNear(true,gm),glowN=new THREE.Group();near1.traverse(o=>{if(o.isMesh&&isG(o))glowN.add(o.clone());});
  const hc=horses.map(o=>Cc(['#a87550','#c08a5c','#7d695c','#cfae84','#e4dccd','#946a50'][o.h%6])),wc=sheep.map((o,i)=>Cc(rnd(i+.9)<.12?'#6a5748':'#fff6e4',.85+.25*rnd(i)));
  const K1=[kind(O,[bake(near1,isG),yurtFar(true)],tO,70),kind(O,[bake(glowN),bake(gfar(gm))],null,70),kind(N0,[bake(yurtNear(false)),yurtFar(false)],tN,70),
    kind(carts,[bake(cart(26).G),flat(cart(9),FP)],null,60),kind(horses,[horseNear(),flat(horseFar(),FH)],hc,55),
    kind(sheep,[sheepNear(),flat(sheepFar(),FW)],wc,45,(o,t)=>[S(t*.21+o.j)*.35,C(t*.17+o.j*1.7)*.35,S(t*.3+o.j)*.3]),kind(hearths,[hearth()],null,0),kind(hearths,[fire(fm)],null,0),kind(qos_,[qos()],null,0)];

  // түтін: әр оныншы үйден, арбадағы түтінмен бірдей жіңішке бұйра талшық (бәрі бір Points)
  const src=Y.filter((o,i)=>i%10===0),PN=240,N=src.length*PN,a0=new Float32Array(N*3),a1=new Float32Array(N*3);
  src.forEach((o,i)=>{for(let j=0;j<PN;j++){a0.set([o.x,o.y+3.2*o.s,o.z],(i*PN+j)*3);a1.set([j/PN,rnd(i+.5)*6.28,o.b+UP],(i*PN+j)*3);}});
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(a0,3));sg.setAttribute('a',new THREE.BufferAttribute(a1,3));
  const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uF:{value:1},uC:{value:new THREE.Color('#66676d')}},
   vertexShader:`uniform float uT,uF;attribute vec3 a;varying float o;void main(){float k=fract(uT/5.+a.x+a.y),age=k*5.,j=mod(floor(a.x*${PN}.+.5),2.),b=(uT-age)*4.2+j*2.6+a.y,am=.04+.42*k;
    float cu=am*(sin(b)+.45*sin(b*2.3+1.)),cv=am*(cos(b)+.4*sin(b*1.7+2.)),w=2.3*pow(k,1.6);vec3 p=position+vec3(w*.86-cu*.5,3.1*pow(k,.85)+cv*.45,w*.5+cu*.86);
    o=.3*pow(1.-k,1.2)*min(1.,k*14.)*step(a.z,uT-age);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.5,(.24+.42*k)*uF/-m.z);}`,
   fragmentShader:`uniform vec3 uC;varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||o<=0.)discard;gl_FragColor=vec4(uC,o*(1.-d)*(1.-d*.5));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const pts=new THREE.Points(sg,sm);pts.frustumCulled=false;scene.add(pts);
  const info={үй:Y.length,топ:K.length,түтін:src.length,арба:carts.length,жылқы:horses.length,қой:sheep.length,ошақ:hearths.length,қос:qos_.length,соңы:Math.max(...all.flat().map(o=>o.b+UP))};
  return {info,Y,K,update(t,cam){K1.forEach(f=>f(t,cam.position));sm.uniforms.uT.value=t;sm.uniforms.uF.value=1080/(2*Math.tan(cam.fov*PI/360));pts.visible=t>GROW0;}};}
