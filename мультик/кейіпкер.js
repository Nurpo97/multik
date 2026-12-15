// Кейіпкер «Нұр» (28 жас, үнсіз, көңілді, ақылды, кекілі көзіне түседі) және басқа адамдар.
// hero(S) — Нұр. hero(S,{...}) — басқа адам: киім түсі, бас киім, сақал, бойы.
import * as THREE from 'three';
import {W,H,lerp} from '../lib/mult.js';

export const COL={hood:'#F2A93B',hoodDark:'#D98E25',pants:'#2E3A59',skin:'#F1C39E',hair:'#2B2226',shoe:'#F4F1EA',bg:'#BFE3F7',floor:'#A9D4EE'};
export const mat=(c,r=.62)=>new THREE.MeshStandardMaterial({color:c,roughness:r});

export function renderer(){const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;document.body.append(R.domElement);return R;}
// Жарығы бар бос сахна
export function stage({bg=COL.bg,fog=[14,30],sky='#ffffff',ground='#7FA6C4',hemi=1.6,sun='#fff4e2',sunI=2.6,sunPos=[3,7,6],floor=COL.floor,floorR=30,box=6}={}){
 const S=new THREE.Scene();S.background=new THREE.Color(bg);if(fog)S.fog=new THREE.Fog(bg,fog[0],fog[1]);
 S.add(new THREE.HemisphereLight(sky,ground,hemi));
 const L=new THREE.DirectionalLight(sun,sunI);L.position.set(...sunPos);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-box,right:box,top:box,bottom:-box,far:60});L.shadow.bias=-.0005;L.shadow.radius=4;S.add(L);S.add(L.target);
 const Rim=new THREE.DirectionalLight('#dff2ff',1.0);Rim.position.set(-4,5,-5);S.add(Rim);
 if(floor){const g=new THREE.Mesh(new THREE.CircleGeometry(floorR,64),mat(floor,.95));g.rotation.x=-Math.PI/2;g.receiveShadow=true;S.add(g);S.userData.floor=g;}
 S.userData.sun=L;return S;}
export function scene(){const R=renderer(),S=stage(),C=new THREE.PerspectiveCamera(30,W/H,.1,100);return {R,S,C};}

// Бас бетіндегі нүктеге қойып (эллипсоид 1×1.06×.96), бетке қаратып бұру
function onHead(m,x,y,off=0){const k=Math.max(0,1-x*x-(y/1.06)**2),z=.96*Math.sqrt(k);const n=new THREE.Vector3(x,y/1.12,z/.92).normalize();m.position.set(x,y,z).addScaledVector(n,off);m.lookAt(m.position.clone().add(n));return m;}

export function hero(S,o={}){
 const c={...COL,...(o.col||{})},fringe=o.fringe??!o.hat;
 const root=new THREE.Group();S.add(root);root.scale.setScalar(o.scale||1);
 const mk=(geo,cc,parent,r)=>{const m=new THREE.Mesh(geo,typeof cc==='string'?mat(cc,r):cc);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 // Аяқ: жамбастан бұрылады
 const legs=[];for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*.25,1.35,0);root.add(g);
  const l=mk(new THREE.CapsuleGeometry(.2,1.05,8,16),c.pants,g);l.position.y=-.57;
  const sh=mk(new THREE.SphereGeometry(.24,24,16),c.shoe,g);sh.scale.set(1,.6,1.45);sh.position.set(.01*s,-1.22,.08);legs.push(g);}
 const body=new THREE.Group();body.position.y=1.45;root.add(body);
 const hip=mk(new THREE.CapsuleGeometry(.45,.25,8,24),c.pants,body);hip.scale.set(1,1,.75);hip.position.y=.08;
 const torso=mk(new THREE.CapsuleGeometry(.5,.75,10,32),c.hood,body);torso.scale.set(1,1,.78);torso.position.y=.78;
 if(o.robe){// Шапан: ұзын етек, белбеу, жаға
  const r=mk(new THREE.CylinderGeometry(.5,.74,1.7,32,1,true),mat(c.hood).clone(),body);r.material.side=THREE.DoubleSide;r.scale.z=.82;r.position.y=.1;
  mk(new THREE.TorusGeometry(.5,.07,10,32),c.belt||'#7A4A22',body).rotation.x=Math.PI/2;body.children.at(-1).position.y=.42;body.children.at(-1).scale.set(1.02,.82,1);
  const tr=mk(new THREE.BoxGeometry(.12,1.5,.04),c.hoodDark,body);tr.position.set(.05,.45,.42);tr.rotation.set(-.08,0,.05);
 } else {
  const pocket=mk(new THREE.BoxGeometry(.62,.26,.08),c.hoodDark,body);pocket.position.set(0,.5,.43);pocket.rotation.x=-.12;
  const hood=mk(new THREE.TorusGeometry(.36,.13,12,32),c.hoodDark,body);hood.rotation.x=Math.PI/2-.25;hood.position.set(0,1.38,-.05);
  for(const s of[-1,1]){const st=mk(new THREE.CylinderGeometry(.025,.025,.32,8),'#ffffff',body);st.position.set(s*.12,1.2,.4);st.rotation.x=-.15;}}
 // Бас
 const neck=new THREE.Group();neck.position.y=1.45;body.add(neck);
 mk(new THREE.CylinderGeometry(.16,.18,.25,16),c.skin,neck).position.y=.05;
 const head=new THREE.Group();head.position.y=.55;neck.add(head);
 const skull=mk(new THREE.SphereGeometry(1,48,32),c.skin,head);
 head.scale.setScalar(.47*(o.head||1));skull.scale.set(1,1.06,.96);skull.castShadow=false;skull.receiveShadow=false;
 for(const s of[-1,1]){const e=mk(new THREE.SphereGeometry(.2,16,12),c.skin,head);e.position.set(s*.97,-.02,0);e.scale.set(.6,1,.8);}
 onHead(mk(new THREE.SphereGeometry(.12,16,12),c.nose||'#E7AD86',head),0,-.2,.0).scale.set(1,.85,.9);
 // Шаш
 const hairM=mat(c.hair,.5);
 if(o.hair!==false){
  const cap=mk(new THREE.SphereGeometry(1.07,48,24,0,Math.PI*2,0,Math.PI*.55),hairM,head);cap.rotation.x=-.42;cap.scale.set(1,1.06,1);
  const back=mk(new THREE.SphereGeometry(1.05,32,24),hairM,head);back.scale.set(1,.95,.9);back.position.set(0,.1,-.12);}
 if(fringe){const fr=[[-.7,.42,.42,.25],[-.48,.48,.42,.3],[-.25,.5,.44,.35],[0,.5,.46,.4],[.24,.48,.5,.45],[.47,.42,.75,.42],[.7,.36,.4,.5]];
  for(const [x,y,l,rz] of fr){const g=new THREE.Group();onHead(g,x,y,.07);head.add(g);
   const m=mk(new THREE.SphereGeometry(1,20,14),hairM,g);m.scale.set(.2,l*.5,.11);m.rotation.z=rz;m.position.set(-Math.sin(rz)*l*.2,-l*.2,0);}}
 // Бас киім
 if(o.hat==='borik'){// Бөрік: биік төбе, түкті жиек
  const t=mk(new THREE.CylinderGeometry(.72,.88,.9,32),c.hat||'#8E2B2B',head);t.position.y=.95;t.rotation.x=-.12;
  const top=mk(new THREE.SphereGeometry(.72,32,16,0,Math.PI*2,0,Math.PI/2),c.hat||'#8E2B2B',head);top.position.y=1.4;top.scale.y=.5;top.rotation.x=-.12;
  const f=mk(new THREE.TorusGeometry(.98,.26,16,40),c.fur||'#6B4A2E',head);f.rotation.x=Math.PI/2-.12;f.position.y=.6;
  const gem=mk(new THREE.SphereGeometry(.12,12,10),'#F2C14E',head);gem.position.set(0,1.05,.72);}
 if(o.hat==='kalpak'){// Ақ қалпақ, жиегі қара
  const t=mk(new THREE.ConeGeometry(.95,1.5,32),c.hat||'#F3EEE3',head);t.position.y=1.2;t.rotation.x=-.1;
  const b=mk(new THREE.TorusGeometry(.95,.12,10,40),'#1E1A1A',head);b.rotation.x=Math.PI/2-.1;b.position.y=.55;}
 if(o.hat==='kimeshek'||o.hat==='oramal'){// Кимешек / орамал: бетті ашық қалдырып басты орайды
  const col=c.hat||(o.hat==='kimeshek'?'#F7F4EE':'#B83A4B');
  const sh=mk(new THREE.SphereGeometry(1.16,40,28,Math.PI/2+.95,Math.PI*2-1.9,0,Math.PI*.78),col,head);sh.scale.set(1,1.05,1);
  const top=mk(new THREE.SphereGeometry(1.17,40,20,0,Math.PI*2,0,Math.PI*.3),col,head);top.position.y=.02;
  if(o.hat==='kimeshek'){const tur=mk(new THREE.TorusGeometry(.8,.32,14,32),col,head);tur.rotation.x=Math.PI/2-.2;tur.position.y=.95;
   const bib=mk(new THREE.SphereGeometry(.7,24,16),col,head);bib.scale.set(1.1,.9,.5);bib.position.set(0,-1.15,.45);}
  else{const k=mk(new THREE.SphereGeometry(.25,12,10),col,head);k.position.set(0,-.2,-1.1);}}
 // Сақал, мұрт
 if(o.beard){const b=mk(new THREE.SphereGeometry(.45,24,16),o.beard,head);b.scale.set(1,1.1,.6);b.position.set(0,-.95,.55);
  for(const s of[-1,1]){const m=mk(new THREE.CapsuleGeometry(.07,.32,6,10),o.beard,head);m.rotation.z=s*(Math.PI/2-.35);onHead(m,s*.2,-.36,.06);m.rotation.z+=s*1.2;}}
 // Көз
 const eyes=[],look=[];
 for(const s of[-1,1]){const g=new THREE.Group();onHead(g,s*.34,.0,-.04);g.lookAt(g.position.clone().add(new THREE.Vector3(s*.12,.05,1)));head.add(g);
  const w=mk(new THREE.SphereGeometry(.22,24,16),'#ffffff',g,.3);w.scale.set(.85,1.15,.55);w.receiveShadow=false;
  const p=new THREE.Group();g.add(p);const ir=mk(new THREE.SphereGeometry(.13,20,14),c.eye||'#5A3A26',p,.3);ir.scale.set(1,1.15,.5);ir.position.z=.06;
  const pu=mk(new THREE.SphereGeometry(.075,16,12),'#140E0C',p,.2);pu.scale.set(1,1.15,.5);pu.position.z=.1;
  const hl=mk(new THREE.SphereGeometry(.03,10,8),new THREE.MeshBasicMaterial({color:'#fff'}),p);hl.position.set(.04,.06,.13);
  eyes.push(g);look.push(p);}
 // Қас
 const brows=[];for(const s of[-1,1]){const g=new THREE.Group();onHead(g,s*.34,.27,.0);head.add(g);const b=mk(new THREE.CapsuleGeometry(.045,.22,6,10),c.brow||'#1A1416',g);b.position.z=fringe?.14:.03;b.rotation.z=Math.PI/2;brows.push(g);}
 // Ауыз
 const mouthG=new THREE.Group();onHead(mouthG,0,-.46,.012);head.add(mouthG);if(o.beard)mouthG.position.z+=.04;
 const mouth=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:'#6B2430',side:THREE.DoubleSide}));mouthG.add(mouth);
 const tongue=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:'#E0727C'}));tongue.position.z=.002;mouthG.add(tongue);
 const teeth=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#fff'}));teeth.position.z=.003;mouthG.add(teeth);
 // Қол
 const arms=[];
 for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*.56,1.18,0);body.add(sh);
  mk(new THREE.SphereGeometry(.2,16,12),c.hood,sh);
  const up=mk(new THREE.CapsuleGeometry(.17,.42,8,16),c.hood,sh);up.position.y=-.3;
  const el=new THREE.Group();el.position.y=-.6;sh.add(el);
  const lo=mk(new THREE.CapsuleGeometry(.155,.38,8,16),c.hood,el);lo.position.y=-.26;
  const cuff=mk(new THREE.CylinderGeometry(.16,.16,.08,16),c.hoodDark,el);cuff.position.y=-.5;
  const hand=new THREE.Group();hand.position.y=-.62;el.add(hand);
  const palm=mk(new THREE.SphereGeometry(.15,20,14),c.skin,hand);palm.scale.set(1,1.05,.75);
  const fing=mk(new THREE.CapsuleGeometry(.055,.28,6,10),c.skin,hand);fing.position.set(0,-.2,0);
  const th=mk(new THREE.CapsuleGeometry(.045,.1,6,10),c.skin,hand);th.position.set(-s*.12,-.04,.06);th.rotation.z=s*.7;
  arms.push({s,sh,el,hand,fing});}

 function set(p){
  body.position.y=1.45+(p.bounce||0);body.rotation.set(p.bodyX||0,p.bodyY||0,p.bodyZ||0);
  legs.forEach((l,i)=>{const q=(i?p.legR:p.legL)||{};l.rotation.set(q.x||0,0,(i?1:-1)*(q.z||0));});
  neck.rotation.set(p.headX||0,p.headY||0,p.headZ||0);
  eyes.forEach(e=>e.scale.set(p.eyeBig||1,Math.max(.06,p.eye??1)*(p.eyeBig||1),1));
  look.forEach(l=>l.position.set((p.lookX||0)*.06,(p.lookY||0)*.07,0));
  brows.forEach((b,i)=>{const s=i?1:-1,up=i?(p.browR??p.brow??0):(p.browL??p.brow??0);b.position.y=browY0+up*.12;b.rotation.z=s*-(p.browTilt||0);});
  const w=(p.mw??.24),o=Math.max(0,p.open||0),sm=p.smile||0,N=24,top=[],bot=[];
  for(let i=0;i<=N;i++){const u=i/N*2-1,x=u*w,base=sm*.12*(u*u-.35)+(p.mSkew||0)*u*.05,e=1-u*u;top.push([x,base+o*.08*e+.012*e]);bot.push([x,base-o*.25*e-.012*e-sm*.03*e]);}
  const pts=[...top,...bot.reverse()].map(([x,y])=>new THREE.Vector2(x+(p.mx||0),y));
  mouth.geometry.dispose();mouth.geometry=new THREE.ShapeGeometry(new THREE.Shape(pts));
  tongue.visible=o>.25;tongue.scale.set(w*.55,o*.25*.35,1);tongue.position.set(p.mx||0,-.12*.12-o*.15,.002);
  teeth.visible=sm>.3&&o>.15;teeth.scale.set(w*1.1,.045,1);teeth.position.set(p.mx||0,sm*.12*(-.35)+o*.055,.003);
  arms.forEach((a,i)=>{const q=(i?p.armR:p.armL)||{};ik(a,q.t||[a.s*.78,.05,.12]);a.fing.visible=(q.point||0)>.5;a.fing.position.y=-.27;});
 }
 const U=.6,Lo=.62,v=new THREE.Vector3(),d0=new THREE.Vector3(),q=new THREE.Quaternion();
 function ik(a,t){v.set(t[0],t[1],t[2]).sub(a.sh.position);const d=Math.min(v.length(),(U+Lo)*.995),cc=(U*U+Lo*Lo-d*d)/(2*U*Lo),inner=Math.acos(Math.max(-1,Math.min(1,cc)));
  const bend=-(Math.PI-inner);a.el.rotation.set(bend,0,0);
  d0.set(0,-U-Lo*Math.cos(bend),-Lo*Math.sin(bend)).normalize();v.normalize();q.setFromUnitVectors(d0,v);a.sh.quaternion.copy(q);}
 const browY0=brows[0].position.y;
 set(POSE.calm);
 return {root,body,head,neck,arms,legs,set};
}

// Позаларды араластыру. Қолдың әдепкі орны бар, сондықтан ауысу кезінде қол секірмейді.
const DEF=p=>({...p,armL:{t:[-.78,.05,.12],...(p.armL||{})},armR:{t:[.78,.05,.12],...(p.armR||{})}});
function mx(a,b,k){const o=Array.isArray(a)||Array.isArray(b)?[]:{};for(const key of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[key],y=b[key];
 if(typeof x==='object'||typeof y==='object')o[key]=mx(x||{},y||{},k);else if(typeof x==='boolean'||typeof y==='boolean')o[key]=k<.5?x:y;else o[key]=lerp(x??0,y??0,k);}return o;}
export const mix=(a,b,k)=>mx(DEF(a),DEF(b),k);

// Сезімдер
export const POSE={
 calm:{smile:.25,open:0,mw:.2,eye:1},
 happy:{smile:1,open:.45,mw:.27,eye:.5,lookY:.3,brow:.35,headZ:.08,headX:-.04,bounce:.02,armL:{t:[-.95,.25,.3]},armR:{t:[.95,.25,.3]}},
 surprised:{smile:0,open:.75,mw:.11,eye:1.1,eyeBig:1.15,brow:1,headX:-.1,bodyX:-.05,armL:{t:[-.42,1.55,.6]},armR:{t:[.42,1.55,.6]}},
 thinking:{smile:-.15,open:0,mw:.13,mx:.1,mSkew:.6,eye:.85,lookX:1,lookY:1,browL:.05,browR:.6,browTilt:.2,headZ:-.12,headY:.15,
  armR:{t:[.12,1.62,.5]},armL:{t:[.15,.75,.5]}},
 angry:{smile:-.7,open:.25,mw:.2,eye:.8,brow:-.4,browTilt:-.45,headX:.08,armL:{t:[-.7,.6,.5]},armR:{t:[.7,.6,.5]}},
 sad:{smile:-.6,open:0,mw:.16,eye:.75,lookY:-1,brow:.2,browTilt:.4,headX:.2,bodyX:.08},
 scared:{smile:-.5,open:.4,mw:.14,eye:1.1,eyeBig:1.1,brow:.8,browTilt:.35,headX:-.05,bodyX:.05,armL:{t:[-.35,1.1,.55]},armR:{t:[.35,1.1,.55]}},
 worried:{smile:-.3,open:0,mw:.15,eye:.9,lookY:-.6,brow:.3,browTilt:.35,headZ:.1,headX:.12},
 brave:{smile:.3,open:0,mw:.18,eye:.85,brow:-.1,browTilt:-.15,headX:-.05},
 proud:{smile:1,open:.3,mw:.26,eye:.7,brow:.3,headX:-.12,bodyX:-.06},
};
