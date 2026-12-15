// Заттар: ат, киіз үй, бесік, ошақ, бу, шаң, қар, садақ, бөлме.
import * as THREE from 'three';
import {mat} from './кейіпкер.js';
import {rnd} from '../lib/mult.js';

export const mk=(geo,c,parent,r)=>{const m=new THREE.Mesh(geo,typeof c==='string'?mat(c,r):c);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
const G=p=>{const g=new THREE.Group();p&&p.add(g);return g;};
// Кенеп текстура (бір рет сызылады)
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}

// Ат. set(walk): аяқтар қадам басады
export function horse(S,col='#8A5A3B',mane='#2B1D16'){
 const g=G(S),b=G(g);b.position.y=1.55;
 const body=mk(new THREE.CapsuleGeometry(.55,1.5,10,24),col,b);body.rotation.z=Math.PI/2;body.scale.set(1,1,.85);
 const nk=G(b);nk.position.set(1.0,.25,0);nk.rotation.z=-.55;
 mk(new THREE.CapsuleGeometry(.3,.8,8,16),col,nk).position.y=.5;
 const hd=G(nk);hd.position.set(0,1.0,0);const h=mk(new THREE.CapsuleGeometry(.24,.55,8,16),col,hd);h.rotation.z=-1.81;h.position.set(.27,-.07,0);
 mk(new THREE.SphereGeometry(.21,12,10),'#3A2A22',hd).position.set(.6,-.15,0);
 for(const s of[-1,1]){const e=mk(new THREE.ConeGeometry(.08,.25,8),col,hd);e.position.set(-.08,.28,s*.12);
  const ey=mk(new THREE.SphereGeometry(.06,10,8),'#111',hd);ey.position.set(.18,.08,s*.2);}
 const mn=mk(new THREE.BoxGeometry(.14,1.0,.1),mane,nk);mn.position.set(-.25,.55,0);
 const tail=mk(new THREE.CapsuleGeometry(.1,.7,6,10),mane,b);tail.position.set(-1.25,-.2,0);tail.rotation.z=-.5;
 const saddle=mk(new THREE.CylinderGeometry(.5,.5,.12,24),'#7A2E2E',b);saddle.scale.set(1,1,1.25);saddle.position.set(.05,.5,0);
 const legs=[];for(const [x,z] of[[.75,.3],[.75,-.3],[-.75,.3],[-.75,-.3]]){const l=G(b);l.position.set(x,-.3,z);const m=mk(new THREE.CylinderGeometry(.11,.09,1.25,10),col,l);m.position.y=-.62;
  const hf=mk(new THREE.CylinderGeometry(.11,.12,.14,10),'#2A2220',l);hf.position.y=-1.25;legs.push(l);}
 g.userData={seat:new THREE.Vector3(.05,2.15,0)};
 g.set=(t)=>{legs.forEach((l,i)=>{l.rotation.z=Math.sin(t*6+(i%2?Math.PI:0)+(i>1?1.3:0))*.35;});b.position.y=1.55+Math.abs(Math.sin(t*6))*.05;nk.rotation.z=-.55+Math.sin(t*6)*.05;};
 return g;}

// Киіз үй (сырты)
export function yurt(S,glow=false){const g=G(S),felt='#EDE3CF';
 mk(new THREE.CylinderGeometry(2.4,2.4,1.6,48),felt,g).position.y=.8;
 const roof=mk(new THREE.ConeGeometry(2.6,1.4,48),felt,g);roof.position.y=2.3;
 const band=mk(new THREE.CylinderGeometry(2.42,2.42,.18,48),'#9B3B32',g);band.position.y=1.35;
 const band2=mk(new THREE.CylinderGeometry(2.42,2.42,.12,48),'#9B3B32',g);band2.position.y=.5;
 const sh=mk(new THREE.TorusGeometry(.42,.08,8,24),'#6B4A2E',g);sh.rotation.x=Math.PI/2;sh.position.y=2.95;
 const door=mk(new THREE.BoxGeometry(.9,1.3,.1),glow?new THREE.MeshBasicMaterial({color:'#FFB35C'}):mat('#9B3B32'),g);door.position.set(0,.66,2.38);
 if(glow){const l=new THREE.PointLight('#FFB35C',6,8,1.5);l.position.set(0,.9,3);g.add(l);}
 return g;}

// Киіз үйдің іші: кереге, уықтар, шаңырақ, кілем
export function yurtInside(S){const g=G(S);
 const ker=tex(512,256,(x,w,h)=>{x.fillStyle='#E8D9BC';x.fillRect(0,0,w,h);x.strokeStyle='#A0703F';x.lineWidth=7;for(let i=-h;i<w;i+=48){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i+h,0);x.lineTo(i,h);x.stroke();}});
 ker.repeat.set(6,1);const wall=new THREE.Mesh(new THREE.CylinderGeometry(5,5,2.4,64,1,true),new THREE.MeshStandardMaterial({map:ker,side:THREE.BackSide,roughness:.9}));wall.position.y=1.2;wall.receiveShadow=true;g.add(wall);
 const roofT=new THREE.Mesh(new THREE.ConeGeometry(5,2.2,64,1,true),mat('#CDBB98',.95));roofT.material.side=THREE.BackSide;roofT.position.y=3.5;g.add(roofT);
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2,u=mk(new THREE.CylinderGeometry(.04,.04,5.2,6),'#B5492F',g);const x0=Math.cos(a)*4.95,z0=Math.sin(a)*4.95,x1=Math.cos(a)*.7,z1=Math.sin(a)*.7;u.position.set((x0+x1)/2,(2.4+4.5)/2-.02,(z0+z1)/2);u.lookAt(x1,4.5,z1);u.rotateX(Math.PI/2);}
 const sh=mk(new THREE.TorusGeometry(.72,.1,10,32),'#6B4A2E',g);sh.rotation.x=Math.PI/2;sh.position.y=4.5;
 const rug=tex(512,512,(x,w,h)=>{x.fillStyle='#9E2B25';x.fillRect(0,0,w,h);x.strokeStyle='#E9C46A';x.lineWidth=14;x.strokeRect(30,30,w-60,h-60);x.fillStyle='#2D4A6B';for(let i=0;i<4;i++){x.save();x.translate(w/2,h/2);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(0,-60);x.quadraticCurveTo(70,-150,0,-200);x.quadraticCurveTo(-70,-150,0,-60);x.fill();x.restore();}});
 const r=new THREE.Mesh(new THREE.CircleGeometry(4.95,64),new THREE.MeshStandardMaterial({map:rug,roughness:.95}));r.rotation.x=-Math.PI/2;r.position.y=.01;r.receiveShadow=true;g.add(r);
 return g;}

// Бесік және нәресте
export function cradle(S){const g=G(S),wood='#9A6236';
 const box=mk(new THREE.BoxGeometry(1.5,.45,.75),wood,g);box.position.y=.65;
 for(const s of[-1,1]){const leg=mk(new THREE.BoxGeometry(.1,.6,.9),wood,g);leg.position.set(s*.75,.3,0);
  const rk=mk(new THREE.TorusGeometry(.6,.05,8,24,Math.PI),wood,g);rk.rotation.z=Math.PI;rk.rotation.y=Math.PI/2;rk.position.set(s*.75,.62,0);}
 const blank=mk(new THREE.CapsuleGeometry(.24,.65,8,16),'#C94F4F',g);blank.rotation.z=Math.PI/2;blank.position.set(-.1,.9,0);
 const hg=new THREE.Group();hg.position.set(.5,1.0,0);hg.rotation.x=-.75;g.add(hg);
 mk(new THREE.SphereGeometry(.28,24,16),'#F1C39E',hg);
 const cap=mk(new THREE.SphereGeometry(.31,24,16,0,Math.PI*2,0,Math.PI*.55),'#E9C46A',hg);cap.rotation.x=-Math.PI/2-.35;
 for(const s of[-1,1]){const e=mk(new THREE.TorusGeometry(.055,.014,6,12,Math.PI),'#3A2622',hg);e.position.set(s*.1,.02,.27);e.rotation.z=Math.PI;
  const ch=mk(new THREE.SphereGeometry(.05,10,8),'#F2A0A0',hg);ch.position.set(s*.16,-.07,.23);}
 const mo=mk(new THREE.TorusGeometry(.035,.01,6,12,Math.PI),'#8A3A3A',hg);mo.position.set(0,-.1,.27);mo.rotation.z=Math.PI;
 g.rock=(t)=>{g.rotation.x=Math.sin(t*2.2)*.12;};return g;}

// Ошақ: үш аяқ + қазан. set(open, wobble, glow[3])
export function oshaq(S){const g=G(S),iron='#2F2B2B';
 const ring=mk(new THREE.TorusGeometry(.95,.07,10,40),iron,g);ring.rotation.x=Math.PI/2;ring.position.y=1.6;
 const legs=[],legM=[];for(let i=0;i<3;i++){const a=i/3*Math.PI*2+Math.PI/2,p=G(g);p.position.set(Math.cos(a)*.95,1.6,Math.sin(a)*.95);p.rotation.y=-a;
  const m=new THREE.MeshStandardMaterial({color:iron,roughness:.5,emissive:'#000'});const l=mk(new THREE.CylinderGeometry(.07,.06,1.75,10),m,p);l.position.y=-.85;l.rotation.z=0;legs.push(p);legM.push(m);}
 const kz=G(g);kz.position.y=1.6;
 const pot=mk(new THREE.SphereGeometry(1.05,40,20,0,Math.PI*2,Math.PI/2,Math.PI/2),'#1F1C1C',kz);pot.material.side=THREE.DoubleSide;pot.material.roughness=.4;
 const rim=mk(new THREE.TorusGeometry(1.05,.06,8,40),'#3A3434',kz);rim.rotation.x=Math.PI/2;
 const soup=mk(new THREE.CircleGeometry(1.0,40),'#D9A441',kz);soup.rotation.x=-Math.PI/2;soup.position.y=-.12;
 const fire=G(g);for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.22,.8,10),new THREE.MeshBasicMaterial({color:i%2?'#FFB13B':'#FF6A2B'}));f.position.set((rnd(i)-.5)*.6,.4,(rnd(i+9)-.5)*.6);fire.add(f);}
 const logs=[0,1,2].map(i=>{const l=mk(new THREE.CylinderGeometry(.09,.09,1.2,8),'#5A3A22',g);l.rotation.set(Math.PI/2,i*1.05,0);l.rotation.order='YXZ';l.rotation.y=i*1.05;l.position.y=.09;return l;});
 const fl=new THREE.PointLight('#FF9A3B',4,6,1.5);fl.position.y=.6;g.add(fl);
 g.set=({open=0,wobble=0,glow=[0,0,0],t=0,fireOn=1})=>{legs.forEach((p,i)=>{p.children[0].rotation.z=.28+open*(.5+.25*i);legM[i].emissive.set(glow[i]>0?'#FFD45C':'#000');legM[i].emissiveIntensity=glow[i]*1.5;});
  kz.rotation.set(Math.sin(t*7)*wobble*.18+wobble*.2,0,Math.cos(t*5)*wobble*.15);kz.position.y=1.6-open*.35;ring.position.y=1.6-open*.35;ring.rotation.x=Math.PI/2+wobble*.2;
  fire.visible=fireOn>.5;fire.children.forEach((f,i)=>{f.scale.y=.8+.3*Math.sin(t*9+i*2);});fl.intensity=4*fireOn;};
 return g;}

// Бу: көтерілген ақ шарлар
export function steam(S,n=10){const g=G(S),m=new THREE.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.6,roughness:1});const p=[];
 for(let i=0;i<n;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),m.clone());g.add(s);p.push(s);}
 g.set=(t,k=1)=>{p.forEach((s,i)=>{const u=((t*.45+rnd(i)*1)%1);s.position.set(Math.sin(i*2.3+t)*.4*u+(rnd(i+3)-.5)*.6,u*2.8,(rnd(i+7)-.5)*.6);s.scale.setScalar((.5+u*1.4)*k);s.material.opacity=.65*(1-u)*k;s.visible=k>.02;});};return g;}

// Шаң бұлты (жау келеді)
export function dust(S){const g=G(S),p=[];
 for(let i=0;i<46;i++){const s=mk(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:i%3?'#B8865A':'#9C6C47',roughness:1,transparent:true,opacity:.92}),g);s.castShadow=false;s.position.set((rnd(i)-.5)*30,rnd(i+1)*3,(rnd(i+2)-.5)*5);s.scale.setScalar(1+rnd(i+3)*2.2);p.push(s);}
 for(let i=0;i<26;i++){const sp=mk(new THREE.CylinderGeometry(.06,.06,4.5,6),'#2A1E1A',g);sp.position.set((rnd(i+50)-.5)*26,4+rnd(i+60)*1.2,(rnd(i+70)-.5)*3);sp.rotation.z=(rnd(i+80)-.5)*.3;
  const tip=mk(new THREE.ConeGeometry(.15,.5,6),'#555',sp);tip.position.y=2.4;
  const fl=mk(new THREE.PlaneGeometry(.8,.5),new THREE.MeshStandardMaterial({color:'#5B1F1F',side:THREE.DoubleSide}),sp);fl.position.set(.4,1.8,0);}
 g.set=t=>{p.forEach((s,i)=>{s.position.y=rnd(i+1)*3+Math.sin(t*2+i)*.2;});};return g;}

// Қар ұшқындары (уақытқа тәуелді)
export function snow(S,n=600,box=[30,14,30]){const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#fff',size:.09,transparent:true,opacity:.9}));S.add(pts);
 pts.set=t=>{for(let i=0;i<n;i++){const y=box[1]-((rnd(i+1)*box[1]+t*(1.2+rnd(i+2)))%box[1]);pos[i*3]=(rnd(i)-.5)*box[0]+Math.sin(t+i)*.3+t*1.5%box[0]*0;pos[i*3+1]=y;pos[i*3+2]=(rnd(i+3)-.5)*box[2];}geo.attributes.position.needsUpdate=true;};return pts;}

// Жұлдыздар
export function stars(S,n=500){const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(i)*Math.PI*2,e=.08+rnd(i+1)*1.2,r=80;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(geo,new THREE.PointsMaterial({color:'#fff',size:.35,fog:false}));S.add(p);return p;}

// Садақ
export function bow(parent){const g=G(parent);const a=mk(new THREE.TorusGeometry(.7,.05,8,32,Math.PI*.9),'#7A4A22',g);a.rotation.z=Math.PI/2+Math.PI*.05;
 const s=mk(new THREE.CylinderGeometry(.01,.01,1.3,4),'#EEE',g);s.position.x=-.08;return g;}

// Бүгінгі бөлме
export function room(S){const g=G(S);
 const wp=tex(256,256,(x,w,h)=>{x.fillStyle='#F3E6D3';x.fillRect(0,0,w,h);x.fillStyle='#E9D6BC';for(let i=0;i<w;i+=32)x.fillRect(i,0,12,h);});wp.repeat.set(6,2);
 const wm=new THREE.MeshStandardMaterial({map:wp,roughness:.9});
 const back=new THREE.Mesh(new THREE.PlaneGeometry(14,7),wm);back.position.set(0,3.5,-3);back.receiveShadow=true;g.add(back);
 const side=new THREE.Mesh(new THREE.PlaneGeometry(10,7),wm);side.position.set(4.2,3.5,1.5);side.rotation.y=-Math.PI/2;side.receiveShadow=true;g.add(side);
 const fl=tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#B9875A':'#A87749';x.fillRect(0,i*32,w,32);}});fl.repeat.set(4,4);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(14,12),new THREE.MeshStandardMaterial({map:fl,roughness:.8}));f.rotation.x=-Math.PI/2;f.position.z=2;f.receiveShadow=true;g.add(f);
 // Терезе
 const win=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.8),new THREE.MeshBasicMaterial({color:'#9FD3F2'}));win.position.set(-2.2,3.6,-2.98);g.add(win);
 const fr=mk(new THREE.BoxGeometry(2.4,.12,.1),'#fff',g);fr.position.set(-2.2,3.6,-2.95);const fr2=mk(new THREE.BoxGeometry(.12,1.9,.1),'#fff',g);fr2.position.set(-2.2,3.6,-2.95);
 // Диван, кілем, сурет
 const sofa=mk(new THREE.BoxGeometry(2.8,.6,1),'#3E6B8A',g);sofa.position.set(-2.2,.5,-2.3);const sb=mk(new THREE.BoxGeometry(2.8,1,.3),'#355D78',g);sb.position.set(-2.2,1.1,-2.75);
 const pic=mk(new THREE.BoxGeometry(1.2,.9,.06),'#7A4A22',g);pic.position.set(.2,3.9,-2.95);const pi=new THREE.Mesh(new THREE.PlaneGeometry(1,.7),new THREE.MeshBasicMaterial({color:'#E9C46A'}));pi.position.set(.2,3.9,-2.91);g.add(pi);
 // Есік (бүйір қабырғада)
 const dp=new THREE.Group();dp.position.set(1.75,0,-2.95);g.add(dp);const door=mk(new THREE.BoxGeometry(1.3,2.6,.08),'#8B5A34',dp);door.position.set(.65,1.3,.04);
 const kn=mk(new THREE.SphereGeometry(.07,10,8),'#E9C46A',door);kn.position.set(.5,0,.08);
 const gap=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.6),new THREE.MeshBasicMaterial({color:'#5A3E2A'}));gap.position.set(2.4,1.3,-2.97);g.add(gap);
 g.door=dp;return g;}

// Қарапайым отбасының киіз үйі: жамалған киіз, өрнекті бау, ағаш есік, түтін шығатын шаңырақ
export function homeYurt(S){const g=G(S),felt='#E6D6B8',felt2='#D9C6A2';
 const band=tex(1024,64,(x,w,h)=>{x.fillStyle='#A33A2E';x.fillRect(0,0,w,h);x.fillStyle='#F0D27A';for(let i=0;i<w;i+=64){x.beginPath();x.moveTo(i+8,h/2);x.lineTo(i+32,10);x.lineTo(i+56,h/2);x.lineTo(i+32,h-10);x.closePath();x.fill();}});band.repeat.set(3,1);
 const wall=mk(new THREE.CylinderGeometry(2.4,2.45,1.7,64),felt,g);wall.position.y=.85;
 const roof=mk(new THREE.CylinderGeometry(.55,2.55,1.3,64),felt2,g);roof.position.y=2.33;
 // Жамаулар
 [[.6,1.1,'#CDB892'],[-1.0,.6,'#C9B289'],[1.4,2.2,'#CDB892']].forEach(([a,y,c],i)=>{const p=mk(new THREE.CylinderGeometry(i==2?1.8:2.46,i==2?1.8:2.46,.45,16,1,true,a,.45),c,g);p.position.y=y;p.material.side=THREE.DoubleSide;if(i==2){p.geometry=new THREE.CylinderGeometry(1.55,2.0,.4,16,1,true,a,.5);}});
 const b1=new THREE.Mesh(new THREE.CylinderGeometry(2.47,2.47,.22,64,1,true),new THREE.MeshStandardMaterial({map:band,roughness:.8}));b1.position.y=1.45;g.add(b1);
 const b2=b1.clone();b2.position.y=.35;b2.scale.setScalar(1.005);g.add(b2);
 const b3=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.62,.16,64,1,true),b1.material);b3.position.y=2.65;g.add(b3);
 const sh=mk(new THREE.TorusGeometry(.55,.09,10,32),'#6B4A2E',g);sh.rotation.x=Math.PI/2;sh.position.y=2.98;
 const cr=mk(new THREE.BoxGeometry(1.1,.06,.08),'#6B4A2E',g);cr.position.y=2.98;const cr2=cr.clone();cr2.rotation.y=Math.PI/2;g.add(cr2);
 // Есік: ағаш, өрнекті
 const dt=tex(256,384,(x,w,h)=>{x.fillStyle='#B5652E';x.fillRect(0,0,w,h);x.strokeStyle='#F0D27A';x.lineWidth=10;x.strokeRect(14,14,w-28,h-28);x.beginPath();x.moveTo(w/2,14);x.lineTo(w/2,h-14);x.stroke();
  x.lineWidth=8;for(const cy of[h*.3,h*.7])for(const cx of[w*.28,w*.72]){x.beginPath();x.arc(cx-14,cy,14,Math.PI*.5,Math.PI*1.9);x.stroke();x.beginPath();x.arc(cx+14,cy,14,Math.PI*1.1,Math.PI*.5);x.stroke();}});
 const door=new THREE.Mesh(new THREE.BoxGeometry(.95,1.4,.12),new THREE.MeshStandardMaterial({map:dt,roughness:.7}));door.position.set(0,.72,2.42);door.castShadow=true;g.add(door);
 const fr=mk(new THREE.BoxGeometry(1.15,1.6,.1),'#6B4A2E',g);fr.position.set(0,.8,2.38);
 // Түтін
 const sm=steam(g,8);sm.position.y=3.0;sm.children.forEach(c=>c.material.color.set('#C9C4BE'));
 g.set=t=>sm.set(t,.7);return g;}

// Қой
export function sheep(S,wool='#F4EFE6'){const g=G(S);
 for(let i=0;i<7;i++){const b=mk(new THREE.SphereGeometry(.32,14,10),wool,g);b.position.set((i%4-1.5)*.2,.62+(i>3?.12:0),(i%2-.5)*.25);}
 const h=mk(new THREE.SphereGeometry(.17,14,10),'#3A302B',g);h.scale.set(1.3,1,1);h.position.set(.55,.7,0);
 for(const s of[-1,1]){const e=mk(new THREE.SphereGeometry(.07,8,6),'#3A302B',g);e.scale.set(1.6,.6,.6);e.position.set(.5,.76,s*.17);}
 for(const [x,z] of[[.3,.15],[.3,-.15],[-.3,.15],[-.3,-.15]]){const l=mk(new THREE.CylinderGeometry(.05,.05,.45,6),'#3A302B',g);l.position.set(x,.22,z);}
 return g;}

// Аспан: тік градиент (текстура)
export function skyTex(top,bottom){return tex(4,512,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(1,bottom);x.fillStyle=gr;x.fillRect(0,0,w,h);});}
