// АУЫЛ: 400 киіз үй (арбадағы үйдің үлгісі), бос арба, байлаулы жылқы, қой, ошақ, қос пен ту. Бәрі InstancedMesh.
// Орындары rnd(n)-нен шығады, қозғалысы тек t-ге тәуелді. Алыстағысы жеңіл үлгіге ауысады.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rnd,clamp,lerp} from '../../lib/mult.js';
import {height,pathX,riverX,pose,treeAt,rockAt,TREES,ROCKS} from './дала.js';
import {yurt,horse,V} from './арба.js';
export const COUNT=400,GROW0=5.5,GROW=3;                    // үйлер 5,5-секундтан бастап 3 секундта шығады
const PI=Math.PI,S=Math.sin,C=Math.cos,V3=(...a)=>new THREE.Vector3(...a);

// ---- пішіндер: көп бөлшекті бір геометрияға біріктіру, түсі төбелерге жазылады
function bake(root,keep=()=>true){root.updateMatrixWorld(true);const L=[];root.traverse(o=>{if(!o.isMesh||!keep(o))return;let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');
  const n=g.attributes.position.count,c=new Float32Array(n*3),q=o.material.color;for(let i=0;i<n;i++)c.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));L.push(g);});return mergeGeometries(L);}
const mt=c=>new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide});
const kit=()=>{const G=new THREE.Group();return {G,a(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const m=new THREE.Mesh(g,mt(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);G.add(m);return m;},
  rod(a,b,r,c,n=5){const A=V3(...a),B=V3(...b),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),n),mt(c));m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(V3(0,1,0),B.sub(A).normalize());G.add(m);}};};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);
const WD='#6a4629',DK='#46301d';

function yurtGeo(){const G=new THREE.Group(),glow=yurt(G);return [bake(G,o=>o.material!==glow),bake(G,o=>o.material===glow)];}
function yurtFar(){const k=kit(),R=2.7,H=1.75;k.a(cyl(R,R*1.02,H,14,true),'#d9ccb2',0,H/2);k.a(new THREE.LatheGeometry([[R*1.06,-.05],[R*.72,.72],[.6,1.4]].map(a=>new THREE.Vector2(...a)),14),'#cfc1a5',0,H);k.a(cyl(R*1.05,R*1.05,.24,14,true),'#8d3026',0,H-.14);k.a(cyl(.64,.64,.12,8,true),'#8d3026',0,H+1.42);k.a(box(1.3,1.62,.16),'#8d3026',0,.8,R+.04);
  const g=kit();g.a(box(1.02,1.42,.18),'#fff',0,.76,R+.07);g.a(new THREE.CircleGeometry(.56,8),'#fff',0,H+1.41,0,-PI/2);return [bake(k.G),bake(g.G)];}
function cartGeo(n){const k=kit(),W=.72;for(const x of [-.95,.95]){k.a(new THREE.TorusGeometry(W-.05,.055,n>12?6:3,n),'#5b3c24',x,W,0,0,PI/2);for(let i=0;i<(n>12?4:2);i++)k.a(box(.05,W*1.85,.06),'#5b3c24',x,W,0,i/(n>12?4:2)*PI);k.a(cyl(.11,.11,.28,6),DK,x,W,0,0,0,PI/2);}
  k.a(cyl(.06,.06,2,6),DK,0,W,0,0,0,PI/2);k.a(box(1.5,.08,2.5),WD,0,W+.13,.1,.17);for(const x of [-.72,.72]){k.a(box(.07,.3,2.5),DK,x,W+.32,.1,.17);k.rod([x,W+.0,-.9],[x*.72,.08,-3.4],.05,DK);}return bake(k.G);}   // тәртесі жерге түсіп тұр
function horseGeo(near){let G;if(near){G=horse('#ffffff','#2a1f19');G.userData.go(.4,0,0);}
  const k=kit();if(!near){k.a(box(.6,.62,1.5),'#fff',0,1.05);k.a(box(.24,.8,.36),'#fff',0,1.5,-.85,-.6);k.a(box(.22,.24,.6),'#fff',0,1.78,-1.25,.5);for(const x of [-.18,.18])for(const z of [-.55,.55])k.a(box(.13,.85,.13),'#fff',x,.42,z);k.a(box(.1,.7,.1),'#2a1f19',0,.85,.85);}
  else k.G.add(G);k.rod([0,1.55,-1.5],[0,.82,-2.75],.016,'#8a7350',3);return bake(k.G);}      // ноқта жібі арбаға байланған
function sheepGeo(near){const k=kit(),d=near?1:0;k.a(ball(.34,d),'#fff',0,.52,0,0,0,0,.85,.82,1.3);k.a(ball(.14,d),'#3a2f28',0,.56,-.52,0,0,0,.8,1,1.4);if(near)for(const x of [-.14,.14])for(const z of [-.25,.25])k.a(cyl(.035,.03,.32,4),'#3a2f28',x,.16,z);return bake(k.G);}
function hearthGeo(){const k=kit();for(let i=0;i<7;i++){const a=i/7*2*PI;k.a(ball(.17,0),'#6b6058',S(a)*.52,.08,C(a)*.52,i,i);}for(let i=0;i<3;i++){const a=i/3*2*PI;k.rod([S(a)*.42,0,C(a)*.42],[S(a)*.36,.52,C(a)*.36],.025,'#2a2422');}k.a(new THREE.SphereGeometry(.44,12,6,0,2*PI,PI/2,PI/2),'#26221f',0,.78);k.a(new THREE.TorusGeometry(.44,.035,4,14),'#38322e',0,.78,0,PI/2);return bake(k.G);}
function fireGeo(){const k=kit();for(let i=0;i<5;i++)k.a(new THREE.ConeGeometry(.1,.34+.1*(i%2),5),i%2?'#ffb347':'#ff7a22',S(i*2.5)*.17,.17,C(i*2.5)*.17);return bake(k.G);}
function qosGeo(){const k=kit(),n=9;                               // қос: шошақ жеңіл баспана, жанында қыл шашақты ту
  k.a(new THREE.ConeGeometry(1.55,2.2,n,1,true),'#a08a68',0,1.1);k.a(new THREE.ConeGeometry(.62,1.35,3,1,true),'#33251b',0,.68,1.02,-.38);for(let i=0;i<4;i++){const a=i/4*2*PI+.4;k.rod([S(a)*.12,2.0,C(a)*.12],[-S(a)*.2,2.55,-C(a)*.2],.025,DK,4);}
  k.rod([2.1,0,.3],[2.1,3.3,.3],.028,WD);k.a(new THREE.ConeGeometry(.06,.3,5),'#aeb6bd',2.1,3.45,.3);k.a(cyl(.07,.2,.62,8),'#1d1714',2.1,2.86,.3);k.a(cyl(.09,.09,.07,8),'#c9973f',2.1,3.2,.3);return bake(k.G);}

// ---- орналастыру
const occ=[];for(let i=0;i<TREES;i++)occ.push({...treeAt(i),r:2.3});for(let i=0;i<ROCKS;i++)occ.push({...rockAt(i),r:.8});
export function free(x,z,r){
  if(Math.abs(x-pathX(z))<7+r||Math.abs(x-riverX(z))<12.6+r)return false;            // жол, су
  if(((x+30)/(15+r))**2+((z+92)/(20+r))**2<2.6)return false;                          // Делүн-Болдақ
  if(x<pathX(z)&&x>pathX(z)-23&&z>-24)return false;                                    // камера өтетін жер
  if(z>16||x<-128+r||x>112-r||Math.hypot(x,z+60)>172-r)return false;
  return occ.every(o=>(o.x-x)**2+(o.z-z)**2>(o.r+r)**2);}
const low=(x,z,r)=>Math.min(height(x,z),height(x+r,z),height(x-r,z),height(x,z+r),height(x,z-r));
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
  const {Y,K}=layout(),o0=pose(3+V*GROW0),carts=[],horses=[],hearths=[],qos=[],sheep=[];
  const near=(k,r,seed,ex)=>{for(let j=0;j<90;j++){const a=rnd(seed+j*1.3)*2*PI,q=(k.R+ex)*Math.sqrt(rnd(seed*1.9+j*.7)),x=k.x+C(a)*q,z=k.z+S(a)*q;if(free(x,z,r)){occ.push({x,z,r});return {x,z,y:height(x,z),s:1,ry:rnd(seed+.5)*2*PI};}}return null;};
  K.forEach((k,i)=>{let o;if((o=near(k,1.1,i*11+1,2)))hearths.push(o);if(i%3===0&&(o=near(k,2.6,i*11+2,5)))qos.push({...o,ry:(rnd(i)-.5)*1.2});
    if((o=near(k,3.4,i*11+3,6)))carts.push(o);else if((o=near(k,2.4,i*11+4,7)))carts.push({...o,solo:1});});
  carts.forEach((c,i)=>{if(c.solo)return;for(const sd of i%3?[-1,1]:[1]){const l=3.55,ry=c.ry+sd*PI/2,x=c.x+C(c.ry)*sd*l,z=c.z-S(c.ry)*sd*l;if(Math.abs(x-riverX(z))<13||Math.abs(x-pathX(z))<8||Y.some(y=>Math.hypot(y.x-x,y.z-z)<2.9*y.s+1.1))continue;horses.push({x,z,y:height(x,z),s:1,ry,h:i*2+(sd>0)});}});
  let fl=0;for(let c=0;c<1500&&fl<16;c++){const x=lerp(-110,100,rnd(c*1.31+70)),z=lerp(0,-190,rnd(c*2.17+31)),r=5.2;if(!free(x,z,r))continue;occ.push({x,z,r});fl++;
    for(let j=0;j<24;j++){const a=j*2.4,q=r*.92*Math.sqrt((j+.5)/24),px=x+C(a)*q*1.1+rnd(c+j*.3)*.5,pz=z+S(a)*q*.85+rnd(c+j*.7)*.5;sheep.push({x:px,z:pz,y:height(px,pz),s:.85+.3*rnd(c+j),ry:c+(rnd(c+j*1.7)-.5)*2.2,j:c+j});}}
  // шығу кезегі: арбаға жақынынан алысқа
  const all=[Y,carts,horses,hearths,qos,sheep],D=o=>Math.hypot(o.x-o0.x,o.z-o0.z),far=Math.max(...all.flat().map(D)),UP=.95;
  all.forEach((L,q)=>L.forEach((o,i)=>{o.b=GROW0+(GROW-UP-.1)*(D(o)/far)**.85+.1*rnd(i+q*9.1);}));
  const grow=(o,t)=>{const u=clamp((t-o.b)/UP);return u<=0?0:1+2.1*(u-1)**3+1.1*(u-1)**2;};      // сәл асып барып орнығады

  // бір түр: жақын және алыс үлгі. Әр кадрда қашықтыққа қарай бөлінеді
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V3(0,1,0),p=V3(),sc=V3(),std=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide}),bas=()=>new THREE.MeshBasicMaterial({vertexColors:true});
  function kind(L,geos,mat,col,dist,mv){const ms=geos.map(g=>{const m=new THREE.InstancedMesh(g,mat,L.length);m.frustumCulled=false;m.castShadow=m.receiveShadow=!mat.isMeshBasicMaterial;if(col)m.setColorAt(0,col[0]);scene.add(m);return m;});
    return (t,cam)=>{const n=[0,0];L.forEach((o,i)=>{const g=grow(o,t);if(g<=0)return;const f=geos.length>1&&(o.x-cam.x)**2+(o.y-cam.y)**2+(o.z-cam.z)**2>dist*dist?1:0;let x=o.x,z=o.z,ry=o.ry,y=o.y;if(mv){const d=mv(o,t);x+=d[0];z+=d[1];ry+=d[2];y=height(x,z);}
        const w=o.s*(.55+.45*Math.min(1,g));M.compose(p.set(x,y,z),q.setFromAxisAngle(up,ry),sc.set(w,o.s*g,w));ms[f].setMatrixAt(n[f],M);if(col)ms[f].setColorAt(n[f],col[i]);n[f]++;});
      ms.forEach((m,f)=>{m.count=n[f];m.visible=n[f]>0;m.instanceMatrix.needsUpdate=true;if(col)m.instanceColor.needsUpdate=true;});};}
  const Cc=(a,b=1)=>new THREE.Color(a).multiplyScalar(b),pal=['#ffffff','#fffaf0','#f1ece2','#c4c3c4','#a9a8aa','#cfae88','#b08c68'];
  const tint=Y.map((o,i)=>Cc(pal[Math.floor(rnd(i*1.9+.4)*pal.length)],.86+.2*rnd(i+.3)));
  const open=Y.map((o,i)=>i%10===0||rnd(i*2.7+.8)<.05?Cc('#e8812f',.8):Cc('#3a1a12'));            // есігі ашық үйден от жарығы түседі
  const [yn,gn]=yurtGeo(),[yf,gf]=yurtFar();[gn,gf].forEach(g=>g.attributes.color.array.fill(1));
  const hc=horses.map(o=>Cc(['#6e4429','#8d5a34','#3a2c26','#a98a63','#d3cbbd','#59392a'][o.h%6])),wc=sheep.map((o,i)=>Cc(rnd(i+.9)<.12?'#4a3a30':'#e6dcc8',.85+.25*rnd(i)));
  const K1=[kind(Y,[yn,yf],std(),tint,70),kind(Y,[gn,gf],bas(),open,70),kind(carts,[cartGeo(24),cartGeo(9)],std(),null,60),kind(horses,[horseGeo(true),horseGeo(false)],std(),hc,55),
    kind(sheep,[sheepGeo(true),sheepGeo(false)],std(),wc,45,(o,t)=>[S(t*.21+o.j)*.35,C(t*.17+o.j*1.7)*.35,S(t*.3+o.j)*.3]),kind(hearths,[hearthGeo()],std(),null,0),kind(hearths,[fireGeo()],bas(),null,0),kind(qos,[qosGeo()],std(),null,0)];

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
  const info={үй:Y.length,топ:K.length,түтін:src.length,арба:carts.length,жылқы:horses.length,қой:sheep.length,ошақ:hearths.length,қос:qos.length,соңы:Math.max(...all.flat().map(o=>o.b+UP))};
  return {info,Y,K,update(t,cam){K1.forEach(f=>f(t,cam.position));sm.uniforms.uT.value=t;sm.uniforms.uF.value=1080/(2*Math.tan(cam.fov*PI/360));pts.visible=t>GROW0;}};}
