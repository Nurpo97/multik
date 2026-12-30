// АРБА: үстінде киіз үйі бар үлкен арба, өгіздер, екі салт атты. Орын жүрілген жолдан (s = V*t) шығады.
import * as THREE from 'three';
import {rnd,lerp} from '../../lib/mult.js';
import {pose,height} from './дала.js';
export const V=1.15;const PI=Math.PI,S=Math.sin,C=Math.cos;            // V — м/с, өгіз жүрісі
const mats={},M=(c,o={})=>mats[c+JSON.stringify(o)]||(mats[c+JSON.stringify(o)]=new THREE.MeshStandardMaterial({color:c,roughness:.92,...o}));
function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,typeof m==='string'?M(m):m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,5,12);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
function rope(p,a,b,r=.025,c='#8a7350'){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=add(p,cyl(r,r,A.distanceTo(B),6),c);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());return m;}

export const WR=1.15;                                                   // доңғалақ радиусы
function wheel(p,x,z){const w=grp(p,x,WR,z),wd='#5b3c24';add(w,new THREE.TorusGeometry(WR-.09,.09,8,36),wd,0,0,0,0,PI/2,0);add(w,cyl(.2,.2,.5,12),'#3f2917',0,0,0,0,0,PI/2);
  for(let i=0;i<10;i++){const a=i/10*PI*2;add(w,box(.07,WR-.2,.09),wd,0,C(a)*(WR/2),S(a)*(WR/2),a);}return w;}
export function yurt(p){ // R=2.7 м
  const R=2.7,H=1.75,felt=M('#d9ccb2'),red='#8d3026',gold='#c9973f';add(p,cyl(R,R*1.02,H,40),felt,0,H/2);
  const pts=[[R*1.06,-.05],[R*.98,.22],[R*.72,.72],[R*.42,1.16],[.62,1.38],[.56,1.42]].map(a=>new THREE.Vector2(...a));add(p,new THREE.LatheGeometry(pts,40),M('#cfc1a5',{side:THREE.DoubleSide}),0,H);
  const glowM=new THREE.MeshStandardMaterial({color:'#c8742a',emissive:'#ff8a2c',emissiveIntensity:1.0});
  add(p,new THREE.TorusGeometry(.6,.07,8,28),red,0,H+1.42,0,PI/2);add(p,new THREE.CircleGeometry(.56,24),glowM,0,H+1.41,0,-PI/2);for(const a of [0,PI/2])add(p,box(1.2,.05,.05),red,0,H+1.47,0,0,a);
  add(p,cyl(R*1.035,R*1.035,.2,40,1),red,0,H-.12);add(p,cyl(R*1.045,R*1.045,.05,40),gold,0,H-.25);for(let i=0;i<32;i++){const a=i/32*PI*2;add(p,new THREE.OctahedronGeometry(.075),gold,S(a)*R*1.045,H-.11,C(a)*R*1.045);}
  for(const y of [.45,1.0])add(p,new THREE.TorusGeometry(R*1.03,.03,6,48),'#7a6243',0,y,0,PI/2);
  for(let i=0;i<12;i++){const a=i/12*PI*2+.26;rope(p,[S(a)*.62,H+1.43,C(a)*.62],[S(a)*R*1.07,H-.02,C(a)*R*1.07]);}
  // есік: арт жағында (+Z), ішінен от жарығы түсіп тұр
  add(p,box(1.3,1.62,.16),red,0,.8,R+.04);add(p,box(1.02,1.42,.18),glowM,0,.76,R+.07);for(const x of [-.72,.72])add(p,box(.42,1.4,.07),'#a8572a',x*1.08,.76,R+.2,0,x<0?-.9:.9);
  add(p,box(1.35,.5,.05),felt,0,1.72,R+.1,-.35);return glowM;}

function ox(col,horn=1){const g=new THREE.Group(),m=M(col),d=M('#2a2019'),b=grp(g,0,1.02,0);add(b,cap(.42,.95),m,0,0,0,PI/2).scale.set(1,1,1.08);add(b,new THREE.SphereGeometry(.36,12,10),m,0,.27,-.5);add(b,new THREE.SphereGeometry(.4,12,10),m,0,.03,.55);
  const n=grp(b,0,.12,-.85);add(n,cap(.24,.35),m,0,0,-.12,PI/2-.25);const h=grp(n,0,-.02,-.48);add(h,box(.3,.32,.38),m,0,0,-.02);add(h,box(.24,.22,.26),d,0,-.07,-.28);
  for(const s of [-1,1]){add(h,cyl(.02,.055,.34,7),'#d8cbb0',s*.27,.2,.02,0,0,-s*1.15);add(h,cyl(.004,.022,.26,7),'#efe6d2',s*.45,.36,-.02,0,0,-s*.25);add(h,box(.2,.05,.1),m,s*.25,.06,.1,0,0,-s*.4);}
  const tail=grp(b,0,.2,.98);add(tail,cyl(.03,.02,.75,6),m,0,-.36,.05,-.1);add(tail,new THREE.SphereGeometry(.08,8,6),d,0,-.76,.09);
  const L=[[-.24,-.5],[.24,-.5],[-.24,.52],[.24,.52]].map(([x,z])=>{const a=grp(g,x,.84,z);add(a,cyl(.14,.1,.48),m,0,-.2);const k=grp(a,0,-.42,0);add(k,cyl(.085,.07,.4),m,0,-.18);add(k,cyl(.085,.1,.1),d,0,-.38);return [a,k];});
  g.userData.go=(s,ph,t)=>{const w=s*3.1+ph;[0,PI,PI*1.5,PI*.5].forEach((o,i)=>{L[i][0].rotation.x=S(w+o)*.36;L[i][1].rotation.x=-Math.max(0,C(w+o))*.55;});b.position.y=1.02+S(w*2)*.018;n.rotation.x=S(w*2+.6)*.05-.08;tail.rotation.z=S(t*1.7+ph)*.25;};return g;}

export function horse(col,mane){const g=new THREE.Group(),m=M(col),d=M(mane),b=grp(g,0,1.02,0);add(b,cap(.32,.85),m,0,0,0,PI/2);add(b,new THREE.SphereGeometry(.35,12,10),m,0,.05,.48);
  const n=grp(b,0,.16,-.62);add(n,cap(.17,.55),m,0,.3,-.2,-.7);add(n,box(.07,.72,.2),d,0,.42,-.06,-.7);const h=grp(n,0,.62,-.46);add(h,box(.2,.25,.32),m,0,0,-.02,.45);add(h,box(.15,.17,.32),m,0,-.13,-.26,.55);for(const s of [-1,1])add(h,new THREE.ConeGeometry(.045,.15,5),m,s*.07,.18,.08);
  const tail=grp(b,0,.2,.82);add(tail,cap(.07,.6),d,0,-.36,.06,-.12);
  add(b,box(.7,.05,.72),'#7d2c25',0,.33,0);add(b,box(.72,.34,.6),'#7d2c25',0,.14,0);add(b,box(.42,.12,.5),'#4a2f1c',0,.38,0);
  const L=[[-.18,-.46],[.18,-.46],[-.18,.48],[.18,.48]].map(([x,z])=>{const a=grp(g,x,.86,z);add(a,cyl(.11,.07,.46),m,0,-.2);const k=grp(a,0,-.42,0);add(k,cyl(.055,.045,.42),m,0,-.18);add(k,cyl(.06,.075,.08),'#1d1613',0,-.4);return [a,k];});
  g.userData={b,go:(s,ph,t)=>{const w=s*3.9+ph;[0,PI,PI*1.5,PI*.5].forEach((o,i)=>{L[i][0].rotation.x=S(w+o)*.42;L[i][1].rotation.x=-Math.max(0,C(w+o))*.7;});b.position.y=1.02+S(w*2)*.022;n.rotation.x=S(w*2+.7)*.06;tail.rotation.z=S(t*2.1+ph)*.2;}};return g;}
function rider(robe,hat,o={}){const g=horse(o.h||'#6e4429',o.m||'#1c1411'),b=g.userData.b,r=grp(b,0,.42,.04),go=g.userData.go;
  add(r,cyl(.19,.29,.62,14),robe,0,.3);add(r,cyl(.225,.225,.09,14),'#c9973f',0,.2);for(const s of [-1,1]){add(r,cap(.12,.42),robe,s*.29,-.1,-.12,.55,0,s*.28);add(r,box(.13,.14,.32),'#241a14',s*.37,-.44,-.12);add(r,cap(.075,.3),robe,s*.26,.36,-.14,.75,0,s*.25);add(r,cap(.06,.24),robe,s*.2,.2,-.34,1.35,0,-s*.35);}
  const h=grp(r,0,.78,0);add(h,new THREE.SphereGeometry(.145,14,12),'#c98f63');add(h,cyl(.19,.2,.11,14),'#4a3322',0,.09);add(h,new THREE.ConeGeometry(.155,.3,14),hat,0,.28);add(h,cyl(.028,.02,.42,6),'#15100e',0,-.17,.14,-.15);
  if(o.spear){const p=grp(r,.34,.2,-.3);add(p,cyl(.018,.018,2.9,6),'#6b4a2c',0,.75);add(p,new THREE.ConeGeometry(.05,.26,6),'#aeb6bd',0,2.32);const f=grp(p,0,1.95,0);for(let i=0;i<6;i++)add(f,cyl(.012,.005,.5,4),'#201815',S(i)*.05,-.2,C(i)*.05);g.userData.f=f;}
  else{add(r,new THREE.TorusGeometry(.42,.022,6,20,PI*1.05),'#7a5330',-.05,.32,.26,0,PI*.5,-.5);add(r,cyl(.08,.06,.5,8),'#5b3a22',.16,.3,.26,.2,0,.45);}
  g.userData.go=(s,ph,t)=>{go(s,ph,t);r.rotation.x=S(s*7.8+ph)*.025;h.rotation.y=S(t*.45+ph)*.35;if(g.userData.f)g.userData.f.rotation.x=.2+S(t*3)*.12;};return g;}

export function makeArba(scene){
  const cart=new THREE.Group();scene.add(cart);const wd='#6a4629',AX=1.95,wh=[];
  for(const z of [-AX,AX]){add(cart,cyl(.13,.13,7.0,10),'#46301d',0,WR,z,0,0,PI/2);for(const x of [-3.3,3.3])wh.push(wheel(cart,x,z));}
  const body=grp(cart,0,WR+.2,0);for(const x of [-2,-.7,.7,2])add(body,box(.22,.22,6.4),'#54371f',x,0,0);for(let i=0;i<21;i++)add(body,box(6.0,.09,.27),i%3?wd:'#5d3d23',0,.16,-3+i*.3);
  const house=grp(body,0,.21,0),glowM=yurt(house);
  for(const [x,z] of [[-2.7,-2.7],[2.7,-2.7],[-2.7,2.7],[2.7,2.7]]){add(body,cyl(.06,.06,.6,8),'#46301d',x,.42,z);rope(body,[x,.62,z],[x*.72,1.9,z*.72],.03);}
  add(body,box(1.1,.08,.5),wd,0,-.22,3.35);add(body,box(1.1,.08,.4),wd,0,-.62,3.6);      // баспалдақ
  for(const x of [-1,1])rope(cart,[x*1.2,WR+.1,-3],[x*1.2,1.32,-12.6],.085,'#54371f');    // тәртелер
  // шам
  const lamp=grp(body,1.15,1.75,2.95);add(lamp,box(.16,.24,.16),glowM);
  const fire=new THREE.PointLight('#ff9a4a',26,17,1.7);fire.position.set(0,1.3,4.1);body.add(fire);
  // өгіздер: 2 қатар, әрқайсысында 4-тен
  const cols=['#4b3425','#6d4a30','#2f2723','#8a6a48','#5a3b28','#3a2c25','#77563a','#cbb898'],oxen=[],yokes=[];
  for(let r=0;r<2;r++){for(let i=0;i<4;i++){const o=ox(cols[r*4+i]);scene.add(o);oxen.push([o,7.3+r*3.7+rnd(i+r*7)*.25,(i-1.5)*1.45,rnd(i*3+r)*6.3]);}const y=new THREE.Group();scene.add(y);add(y,cyl(.075,.075,6,8),'#54371f',0,1.62,0,0,0,PI/2);for(let i=0;i<4;i++)for(const s of [-1,1])add(y,cyl(.03,.03,.7,6),'#46301d',(i-1.5)*1.45+s*.3,1.3,0);yokes.push([y,7.85+r*3.7]);}
  // салт аттылар
  const riders=[[rider('#2f5276','#23405e',{spear:1,h:'#2b2422'}),8.0,-5.7,.4],[rider('#7a2f27','#8d3026',{h:'#8d5a34'}),-4.2,4.7,2.2]];riders.forEach(r=>{scene.add(r[0]);r[0].traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=r[1]>0?.38:.16;}});}); // салт аттылар сәл жарық
  // түтін мен шаң: жиегі жұмсақ дақтар
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);const soft=new THREE.CanvasTexture(cv);
  const puff=(n,c,op)=>Array.from({length:n},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,opacity:op,depthWrite:false}));scene.add(m);return m;});
  const smoke=puff(360,'#66676d',.2),dust=puff(40,'#a5815f',.1);
  const put=(o,s,side)=>{const p=pose(s,side);o.position.set(p.x,p.y,p.z);o.rotation.y=p.ry;return p;};
  const S0=3;
  return {cart,at:t=>pose(S0+V*t),update(t){
    const s=S0+V*t,p=pose(s),a=pose(s+AX),b=pose(s-AX);cart.rotation.order='YXZ';cart.position.set(p.x,(a.y+b.y)/2,p.z);const L=pose(s,-3.3).y,Rr=pose(s,3.3).y;cart.rotation.set(Math.atan2(a.y-b.y,2*AX),p.ry,(Rr-L)/6.6*.6+S(s*2.3)*.006);
    body.rotation.z=S(s*1.9)*.012;body.rotation.x=S(s*2.7+1)*.006;wh.forEach(w=>w.rotation.x=-s/WR);
    oxen.forEach(([o,f,sd,ph])=>{put(o,s+f,sd);o.userData.go(s,ph,t);});yokes.forEach(([y,f])=>{put(y,s+f,0);});
    riders.forEach(([o,f,sd,ph],i)=>{const u=s+f+S(t*.23+i*2)*.5;put(o,u,sd);o.userData.go(u,ph,t);});
    const fl=1+.10*S(t*11.3)+.07*S(t*17.9+1);fire.intensity=26*fl;glowM.emissiveIntensity=1.0*fl;
    // түтін: жіңішке бұйра екі талшық, желмен (WX,WZ) бір жаққа иіледі, ~3,5 м-де сейіледі
    const WX=.86,WZ=.5;smoke.forEach((m,i)=>{const j=i%2,n=smoke.length,k=(t/5+i/n)%1,b=(t-k*5)*4.2+j*2.6,am=.04+.42*k,cu=am*(S(b)+.45*S(b*2.3+1)),cv=am*(C(b)+.4*S(b*1.7+2)),w=2.3*k**1.6;
      m.position.set(p.x+w*WX-cu*WZ,p.y+WR+3.35+3.1*k**.85+cv*.45,p.z+w*WZ+cu*WX);m.scale.setScalar(.15+.30*k);m.material.opacity=.34*(1-k)**1.2*Math.min(1,k*14);});
    dust.forEach((m,i)=>{const life=2.6,T=t+rnd(i)*life,k=(T%life)/life,born=t-k*life,sd=(i%2?3.3:-3.3)+(rnd(i+20)-.5)*.6,q=pose(S0+V*born-AX*(i%4<2?1:-1),sd);m.position.set(q.x+(rnd(i+50)-.5)*k,q.y+.12+k*.75,q.z+(rnd(i+60)-.5)*k);m.scale.setScalar(.5+k*2.2);m.material.opacity=.3*(1-k)*Math.min(1,k*8);});
  }};}
