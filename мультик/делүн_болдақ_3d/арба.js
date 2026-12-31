// АРБА: үстінде киіз үйі бар үлкен арба, өгіздер, екі салт атты. Орын жүрілген жолдан (s = V*t) шығады.
import * as THREE from 'three';
import {rnd,lerp} from '../../lib/mult.js';
import {pose,height} from './дала.js';
import {V,CUT,BIG,way,pace,look} from './жол.js';
export {V};const PI=Math.PI,S=Math.sin,C=Math.cos;            // V — м/с, өгіз жүрісі
import {mat,fit,loft,strands,glowMat} from './материал.js';import {flick,U} from './түн.js';import {makeSmoke} from './түтін.js';import {makeFlames,makeSparks} from './от.js';
// m: материал.js-тегі mat(...)
export function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(fit(g,m),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
export const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16),ball=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b),ring=(r,t,a=8,b=28,arc=PI*2)=>new THREE.TorusGeometry(r,t,a,b,arc);
export const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
export function rope(p,a,b,r=.025,m=mat('rope','#a58a62')){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(p,cyl(r,r,A.distanceTo(B),7),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());return o;}
// бүгілген тұтас арқан: нүктелер арқылы өтетін түтік
const tube=(p,L,r,m,seg=22,n=7)=>add(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(a=>new THREE.Vector3(...a)),false,'centripetal'),seg,r,n),m);
const RED='#93594c',W1='#b0977c',W2='#94806a',W3='#7d6b59';
// белдеу арқан: есік тұсында үзіледі
const wrap=(r,t,seg,gap=.29)=>{const g=new THREE.TorusGeometry(r,t,6,seg,PI*2-2*gap);g.rotateZ(PI/2+gap);return g;};

export const WR=1.15;                                                   // доңғалақ радиусы
export function wheel(p,x,z){const w=grp(p,x,WR,z),md=mat('mud','#b8a48c');add(w,ring(WR-.09,.09,10,44),md,0,0,0,0,PI/2,0);add(w,cyl(.2,.2,.5,16),mat('pole',W3),0,0,0,0,0,PI/2);for(const s of [-.2,.2])add(w,ring(.2,.018,6,20),mat('metal','#6d675f'),s,0,0,0,PI/2);
  for(let i=0;i<10;i++){const a=i/10*PI*2;add(w,box(.07,WR-.2,.09),i%2?md:mat('pole',W1),0,C(a)*(WR/2),S(a)*(WR/2),a);}return w;}
// киіз үй: open — есігі ашық, ішінен от жарығы көрінеді; жабық болса, екі жармасы орнында
export function yurt(p,{open=true,glow=null,light=false,white=false}={}){ // R=2.7 м; light: инстанс үшін жеңілірек
  const R=2.7,H=1.75,felt=mat('felt',white?'#fffaf0':'#e2d7bf',{tint:1}),wm=white?mat('wall','#fffdf6',{tint:1,u:4}):wallM(),rm=white?mat('roof','#fffcf4',{tint:1,side:1,u:4}):roofM(),rp=mat('rope','#a58a62'),red=mat('wood',RED),g44=light?40:64;
  add(p,new THREE.CylinderGeometry(R,R*1.02,H,g44,1,true),wm,0,H/2);
  const pts=[[R*1.06,-.05],[R*.98,.22],[R*.72,.72],[R*.42,1.16],[.62,1.38],[.56,1.42]].map(a=>new THREE.Vector2(...a));add(p,new THREE.LatheGeometry(pts,g44),rm,0,H);add(p,ring(R*1.06,.028,6,g44),felt,0,H-.05,0,PI/2);
  const gm=glow||glowMat(false);if(white){gm.al=wm.al;rm.al.copy(wm.al);gm.roof=rm.al;}
  add(p,ring(.6,.07,8,28),red,0,H+1.42,0,PI/2);for(const a of [0,PI/2])add(p,box(1.2,.05,.05),red,0,H+1.47,0,0,a);
  if(open)add(p,new THREE.CircleGeometry(.56,24),gm,0,H+1.41,0,-PI/2).userData.glow=1;else add(p,new THREE.CircleGeometry(.58,20),mat('felt','#5b4c3b'),0,H+1.43,0,-PI/2);
  add(p,new THREE.CylinderGeometry(R*1.04,R*1.04,.27,g44,1,true),bandM(),0,H-.17);add(p,wrap(R*1.045,.022,g44),rp,0,H-.31,0,PI/2);
  if(!light)for(let i=0;i<16;i++){const a=(i+.5)/16*PI*2;add(p,ball(.035,8,6),mat('metal','#a8813f'),S(a)*R*1.05,H-.31,C(a)*R*1.05);}
  for(const y of [.45,1.0])add(p,wrap(R*1.018,.028,g44),rp,0,y,0,PI/2);
  for(let i=0;i<12;i++){const a=i/12*PI*2+.26;const L=[[.655,1.395]];   // төбе арқаны: киіздің бетімен шаңырақтан белдеуге дейін тұтас жүреді
    for(let j=4;j>0;j--){const A=pts[j],B=pts[j-1],nx=B.y-A.y,l=Math.hypot(nx,B.x-A.x),ox=-nx/l*.017,oy=(B.x-A.x)/l*.017;for(const u of j>1?[.12,.5,.88]:[.12,.5,.95])L.push([A.x+(B.x-A.x)*u+ox,A.y+(B.y-A.y)*u+oy]);}
    L.push([R*1.076,-.075]);if(C(a)<.9)L.push([R*1.07,-.19],[R*1.056,-.31]);tube(p,L.map(([r,y])=>[S(a)*r,H+y,C(a)*r]),.02,rp,light?16:44,light?5:8);}
  // есік: арт жағында (+Z)
  for(const x of [-.6,.6])add(p,box(.16,1.66,.2),red,x,.82,R+.03);add(p,box(1.36,.16,.2),red,0,1.58,R+.03);add(p,box(1.36,.12,.26),mat('wood',W2),0,.05,R+.05);
  if(open==='ajar'){add(p,box(1.06,1.42,.1),gm,0,.8,R+.0).userData.glow=1;for(const s of [-1,1])add(p,box(.515,1.42,.06),doorM(),s*(.53-.2575*C(1.05)),.8,R+.07+.2575*S(1.05),0,s*1.05);}
  else if(open){add(p,box(1.06,1.42,.1),gm,0,.8,R+.0).userData.glow=1;for(const s of [-1,1])add(p,box(.5,1.42,.06),doorM(),s*.84,.8,R+.24,0,s*-.95);}
  else for(const s of [-1,1])add(p,box(.515,1.42,.07),doorM(),s*.262,.8,R+.07);
  const f=grp(p,0,1.70,R+.25);f.rotation.x=-.35;add(f,box(1.4,.5,.05),felt);add(f,box(1.4,.13,.06),mat('band','#e8d8c8',{u:5}),0,-.19,.002);for(const x of [-.55,.55])add(f,ball(.03,8,6),mat('metal','#a8813f'),x,.17,.04);
  return gm;}
// өз UV-і бар материалдар: айналымға бүтін рет қайталанады
const wallM=()=>mat('wall','#eee5d0',{tint:1,u:4}),roofM=()=>mat('roof','#ece2cb',{tint:1,side:1,u:4}),bandM=()=>mat('band','#f2e6da',{u:34}),doorM=()=>mat('door','#f0e4d8');

function eye(p,x,y,z,r=.022){add(p,ball(r,8,6),mat('horn','#15100d',{bump:0}),x,y,z);}
export function ox(col,i0){const L0=.20,g=new THREE.Group(),m=mat('hide',col,{lift:L0}),d=mat('hide','#6a5748',{lift:L0}),lt=mat('hide','#b99f80',{lift:L0}),hf=mat('horn','#4a4038',{lift:L0}),b=grp(g,0,1.02,0);
  const z3=(z,y,a,c)=>[[0,y,z],a,c];
  add(b,loft([z3(1.0,.12,.05,.08),z3(.93,.10,.22,.24),z3(.72,.06,.38,.38),z3(.35,.0,.44,.43),z3(-.05,-.02,.46,.46),z3(-.35,.05,.42,.49),z3(-.58,.12,.35,.45),z3(-.8,.08,.26,.36),z3(-1.0,.06,.14,.2)],24),m);
  const n=grp(b,0,.12,-.85);add(n,loft([z3(.25,-.02,.26,.36),z3(.0,-.05,.23,.33),z3(-.25,-.05,.185,.25),z3(-.5,-.02,.13,.17)],18),m);const h=grp(n,0,-.02,-.48);
  add(h,loft([z3(.13,.07,.05,.06),z3(.08,.07,.13,.13),z3(-.02,.05,.168,.17),z3(-.15,-.01,.14,.15),z3(-.28,-.06,.105,.115),z3(-.34,-.08,.10,.105)],18),m);add(h,loft([z3(-.31,-.07,.098,.104),z3(-.38,-.095,.112,.104),z3(-.45,-.115,.10,.085),z3(-.485,-.12,.045,.04)],16),lt);
  for(const s of [-1,1]){eye(h,s*.148,.06,-.10,.026);eye(h,s*.055,-.085,-.468,.018);add(h,loft([[[s*.13,.06,.08],.03,.025],[[s*.24,.04,.10],.03,.055],[[s*.34,-.01,.11],.012,.04],[[s*.38,-.03,.11],.003,.006]],10,4),m);
    const H=[];for(let k=0;k<7;k++){const u=k/6,a=u*1.45;H.push([[s*(.09+.27*Math.sin(a)),.17+.30*(1-Math.cos(a))*1.15+.02*u,.02-.10*u],.044*(1-u*.93),.044*(1-u*.93)]);}add(h,loft(H,12,3),mat('horn','#f3e8cd',{lift:.22,bump:.5}));}
  add(n,ring(.30,.024,7,26),mat('pole',W2),0,-.05,-.12).scale.set(.83,1.10,1);add(n,cap(.055,.24),mat('leather','#7a5236'),0,.262,-.12,0,0,PI/2).scale.set(.62,1,1.5);   // мойын доғасы мен былғары жастықша
  rope(h,[-.13,-.07,-.27],[.13,-.07,-.27],.012);add(h,ring(.135,.014,6,18),mat('rope','#a58a62'),0,-.07,-.25,.2);
  const hr=(n,f,c)=>{const o=new THREE.Mesh(strands(n,f,c,3),mat('hair','#fff',{lift:.0}));o.castShadow=true;return o;},cc='#'+new THREE.Color(col).multiplyScalar(.95).getHexString();
  h.add(hr(70,(i,a,q,r)=>({p:[(a-.5)*.2,.17+q*.03,.02+r*.08],d:[(a-.5)*.5,.35,-1],l:.16+.1*q,g:.9,w:.009}),cc));                                   // маңдай жүні
  b.add(hr(110,(i,a,q,r)=>({p:[(a-.5)*.16,.55-.28*ease0(q),-.72+q*.9],d:[(a-.5)*1.6,.45,.5],l:.09+.07*r,g:.7,w:.009}),cc));                         // арқа жүні
  const tail=grp(b,0,.2,.98);add(tail,cyl(.03,.02,.75,8),m,0,-.36,.05,-.1);tail.add(hr(60,(i,a,q)=>({p:[(a-.5)*.03,-.68+q*.06,.08],d:[(a-.5)*.5,-1,(q-.5)*.5],l:.26+.1*q,g:.05,w:.007}),'#3a2c22'));
  const L=[[-.24,-.5],[.24,-.5],[-.24,.52],[.24,.52]].map(([x,z])=>{const a=grp(g,x,.84,z),e=z>0?1:.82;add(a,loft([[[0,.2,0],.13,.24*e],[[0,.02,0],.14,.21*e],[[0,-.2,0],.105,.135*e],[[0,-.42,0],.078,.09]],14,4),m);const k=grp(a,0,-.42,0);add(k,loft([[[0,.05,0],.07,.08],[[0,-.02,0],.08,.09],[[0,-.16,0],.058,.064],[[0,-.28,0],.06,.066],[[0,-.36,0],.075,.082]],14,4),m);add(k,cyl(.085,.105,.1,12),hf,0,-.38);return [a,k];});
  g.userData.go=(s,ph,t,m=1)=>{const w=s*3.1+ph;[0,PI,PI*1.5,PI*.5].forEach((o,i)=>{L[i][0].rotation.x=S(w+o)*.36*m;L[i][1].rotation.x=-Math.max(0,C(w+o))*.55*m;});b.position.y=1.02+S(w*2)*.018*m;n.rotation.x=S(w*2+.6)*.05*m-.08;tail.rotation.z=S(t*1.7+ph)*.25;};return g;}
const ease0=x=>x*x*(3-2*x);

// жылқы: жалы мен құйрығы жіңішке талшықтан, былғары ноқта-ер, темір үзеңгі
export function horse(col,mane,{light=false,lift:Lf=0,tint=false}={}){const g=new THREE.Group(),o1=tint?{tint:1}:{lift:Lf},m=mat('hide',col,{...o1,bump:.6}),lea=mat('leather','#8a5a3a',{lift:Lf}),ir=mat('metal','#8d8a85'),hf=mat('horn','#3a322c'),b=grp(g,0,1.02,0),K=light?.38:1;
  const z3=(z,y,a,c)=>[[0,y,z],a,c],nr=light?12:20,nk=light?3:5;
  add(b,loft([z3(.86,.12,.04,.06),z3(.80,.11,.17,.19),z3(.62,.08,.29,.31),z3(.38,.04,.32,.34),z3(.05,-.02,.325,.345),z3(-.28,-.02,.31,.35),z3(-.55,.04,.26,.33),z3(-.74,.08,.17,.24),z3(-.83,.09,.05,.08)],nr,nk),m);
  const n=grp(b,0,.16,-.62);add(n,loft([[[0,-.18,.16],.20,.30],[[0,.08,.0],.165,.255],[[0,.33,-.18],.12,.19],[[0,.55,-.35],.095,.145],[[0,.68,-.46],.07,.10]],nr-2,nk),m);const h=grp(n,0,.62,-.46);
  add(h,loft([[[0,.10,.09],.03,.04],[[0,.08,.05],.085,.09],[[0,.02,-.04],.10,.135],[[0,-.05,-.15],.092,.125],[[0,-.13,-.27],.068,.09],[[0,-.20,-.38],.064,.075],[[0,-.24,-.44],.052,.055],[[0,-.255,-.462],.02,.02]],nr-2,nk),m);
  for(const s of [-1,1]){add(h,new THREE.ConeGeometry(.042,.17,8),m,s*.07,.17,.07,-.1,0,-s*.15).scale.z=.55;eye(h,s*.09,.03,-.10,.02);eye(h,s*.04,-.20,-.425,.011);}
  const hair=(p,n,f)=>{const o=new THREE.Mesh(strands(Math.round(n*K),f,mane,light?3:5),mat('hair','#fff'));o.castShadow=true;p.add(o);};
  hair(n,420,(i,a,q,r)=>{const u=a,s=q>.35?1:-1;return {p:[s*.02*r,.06+u*.62+.13,.05-u*.52+.03],d:[s*(.35+.35*r),.32,.35],l:.24+.16*r,g:1.05,w:light?.02:.0075};});   // жал
  hair(h,60,(i,a,q,r)=>({p:[(a-.5)*.07,.12,.03-q*.05],d:[(a-.5)*.4,.3,-.8],l:.18+.1*r,g:.8,w:light?.016:.007}));                                                     // кекіл
  const tail=grp(b,0,.2,.82);hair(tail,300,(i,a,q,r)=>({p:[(a-.5)*.08,.02+(q-.5)*.08,-.02],d:[(a-.5)*.30,-.12+.1*q,.34+.16*r],l:.80+.18*q,g:.95-.05*r,w:light?.022:.0085,curl:.09}));
  // ер-тұрман
  add(b,box(.7,.035,.72),mat('cloth',RED,{lift:Lf}),0,.325,0);for(const s of [-1,1]){add(b,box(.035,.40,.70),mat('cloth',RED,{lift:Lf}),s*.345,.14,0,0,0,s*.10);add(b,box(.04,.08,.71),mat('band','#f2e6da',{u:4}),s*.368,-.04,0,0,0,s*.10);
    add(b,box(.03,.36,.05),lea,s*.375,.02,-.08);add(b,ring(.07,.012,6,16),ir,s*.385,-.24,-.1,0,PI/2);add(b,cap(.03,.02),lea,s*.33,.3,.2);}
  add(b,cap(.13,.24),lea,0,.38,.02,PI/2).scale.set(1.55,1,.62);for(const [z,H] of [[-.24,.2],[.27,.15]]){const q=add(b,ring(.15,.032,8,16,PI),mat('pole',W2),0,.36,z);q.scale.set(1,H/.15,1);}
  add(b,ring(.352,.012,4,28),lea,0,-.02,-.12).scale.z=2.4;
  add(h,ring(.098,.011,5,18),lea,0,-.11,-.24,.52).scale.set(1,1.1,1.6);add(h,ring(.128,.011,5,18),lea,0,.02,.0,.9).scale.set(1,1.15,1.6);
  for(const s of [-1,1]){rope(h,[s*.115,.03,-.02],[s*.096,-.13,-.24],.010,lea);add(h,ring(.026,.007,5,12),ir,s*.1,-.15,-.27,0,PI/2);if(!light)rope(n,[s*.10,.47,-.72],[s*.09,.42,.42],.009,lea);}
  const L=[[-.18,-.46],[.18,-.46],[-.18,.48],[.18,.48]].map(([x,z])=>{const a=grp(g,x,.86,z);const e=z>0?1.25:.95;add(a,loft([[[0,.2,0],.10,.17*e],[[0,.03,0],.105,.15*e],[[0,-.18,0],.075,.098*e],[[0,-.42,0],.052,.062]],nr-6,nk),m);const k=grp(a,0,-.42,0);add(k,loft([[[0,.05,0],.05,.056],[[0,-.01,0],.055,.062],[[0,-.13,0],.036,.043],[[0,-.27,0],.036,.043],[[0,-.33,.005],.048,.054],[[0,-.38,-.01],.045,.052]],nr-6,nk),m);add(k,cyl(.055,.075,.08,12),hf,0,-.4);return [a,k];});
  g.userData={b,h,up:0,yaw:0,go:(s,ph,t,m=1)=>{const w=s*3.9+ph,D=g.userData;[0,PI,PI*1.5,PI*.5].forEach((o,i)=>{L[i][0].rotation.x=S(w+o)*.42*m;L[i][1].rotation.x=-Math.max(0,C(w+o))*.7*m;});b.position.y=1.02+S(w*2)*.022*m;n.rotation.set(S(w*2+.7)*.06*m+D.up,D.yaw*.55,0,'YXZ');h.rotation.set(D.up<0?-D.up*.18:0,D.yaw*.45,0);tail.rotation.z=S(t*2.1+ph)*.2;}};return g;}
// жүн жиек: шеңбер бойымен қысқа талшық
export const furRing=(p,r,n,l,c,x,y,z,rx=0,th=.05)=>{const o=new THREE.Mesh(strands(n,(i,a,q,v)=>{const w=i/n*PI*2,e=q*PI*2,k=C(e);return {p:[S(w)*(r+k*th*.5),S(e)*th*.5,C(w)*(r+k*th*.5)],d:[S(w)*(.5+k)+(a-.5)*.7,S(e)*.9+(v-.5)*.6,C(w)*(.5+k)+(q-.5)*.7],l:l*(.6+.7*v),g:.25,w:.007};},c,2),mat('hair','#fff'));o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;p.add(o);add(p,ring(r,th*.62,8,24),mat('wool',c),x,y,z,PI/2+rx);};
// құлақшын: тегіс иленген тері, желкесі басқа сай дөңгелек (цилиндр емес), мойында сәл тартылады. Желке мен құлақты жауып, жағаға тиеді; шеті анық, қысқа жүнмен жиектелген; беті ғана (−Z) ашық
export function hood(h,skin,fur,Lf){const A=2.02,P=[[.152,.13],[.184,.075],[.201,.015],[.201,-.035],[.184,-.09],[.156,-.135],[.146,-.165],[.176,-.198],[.236,-.228]],V=P.map(a=>new THREE.Vector2(...a)),m=mat('leather',skin,{lift:Lf*.6,side:1}).clone();m.side=THREE.DoubleSide;
  add(h,new THREE.LatheGeometry(new THREE.SplineCurve(V).getPoints(24),40,-A,A*2),m);
  const dk=mat('leather','#3a2417',{lift:Lf*.4}),at=(w,r)=>[S(w)*r,C(w)*r];for(const w of [-.95,0,.95])for(let i=1;i<P.length;i++){const [x,z]=at(w,P[i-1][0]+.002),[u,v]=at(w,P[i][0]+.002);rope(h,[x,P[i-1][1],z],[u,P[i][1],v],.0045,dk);}   // тігісі
  const e=add(h,ring(.250,.015,10,56,A*2),mat('wool',fur),0,-.228,0);e.rotation.set(PI/2,0,PI/2-A);
  const o=new THREE.Mesh(strands(2400,(i,a,q,v)=>{const w=(a*2-1)*A,f=q*PI*2,k=C(f);return {p:[S(w)*(.250+k*.013),-.228+S(f)*.013,C(w)*(.250+k*.013)],d:[S(w)*k,S(f),C(w)*k],l:.009+.006*v,g:.1,w:.005};},fur,2),mat('hair','#fff'));o.castShadow=true;h.add(o);}
export function rider(robe,hat,o={}){const Lf=o.lift||.16,g=horse(o.h||'#9a6a48',o.m||'#1c1411',{lift:Lf}),b=g.userData.b,r=grp(b,0,.42,.04),go=g.userData.go,cl=mat('cloth',robe,{lift:Lf}),lea=mat('leather','#80502f',{lift:Lf}),sk=mat('skin','#cf9468',{lift:Lf}),tr=mat('band','#f2e6da',{lift:Lf*.6,u:2}),ir=mat('metal','#b08a4c');
  add(r,new THREE.LatheGeometry([[.0,-.02],[.29,-.02],[.275,.1],[.225,.2],[.235,.32],[.245,.46],[.2,.57],[.09,.63],[0,.63]].map(a=>new THREE.Vector2(...a)),24),clothL(robe,Lf)).scale.set(1.06,1,.82);
  add(r,box(.075,.46,.02),tr,.045,.42,-.193,-.05,0,.42);                                                     // шапанның өңірі
  add(r,ring(.228,.034,8,28),lea,0,.2,0,PI/2).scale.set(1.06,.85,1.3);add(r,box(.085,.075,.025),ir,0,.2,-.225);for(let i=0;i<8;i++){const a=(i+.5)/8*PI*2;add(r,ball(.016,8,6),ir,S(a)*.275,.2,C(a)*.215);}
  // алау: көтерілген қолда, ұшына қара майлы киіз оралған сап
  if(o.torch){const s=o.torch,q=grp(r,s*.50,.30,-.40);q.rotation.set(-.10,0,-s*.16);add(q,cyl(.020,.026,.95,8),mat('pole',W1,{lift:Lf*.5}),0,.22);add(q,cyl(.050,.036,.17,12),mat('felt','#4a3a2c'),0,.72);for(const y of [.655,.70,.745])add(q,ring(.049,.008,5,16),mat('rope','#6d5638'),0,y,0,PI/2);const e=grp(q,0,.77,0);g.userData.tip=e;
    add(r,cap(.080,.24),cl,s*.33,.44,-.12,.85,0,s*.75);add(r,ball(.088),cl,s*.41,.37,-.24);add(r,cap(.064,.16),cl,s*.455,.33,-.33,1.25,0,-s*.25);add(r,ball(.055,10,8),sk,s*.50,.315,-.41);}
  for(const s of [-1,1]){const q=add(r,cap(.125,.42),cl,s*.29,-.1,-.12,.55,0,s*.28);q.scale.set(1.05,1,1.25);add(r,cap(.085,.16),lea,s*.375,-.36,-.10,.15);add(r,cap(.062,.17),lea,s*.38,-.47,-.17,PI/2-.12);
    add(r,ball(.1),cl,s*.215,.5,-.0);if(s===o.torch)continue;add(r,cap(.082,.3),cl,s*.26,.36,-.14,.75,0,s*.25);add(r,cap(.066,.22),cl,s*.2,.21,-.33,1.35,0,-s*.35);add(r,cyl(.074,.07,.075,14),tr,s*.158,.225,-.445,1.35,0,-s*.35);add(r,ball(.052,10,8),sk,s*.125,.235,-.52);}
  furRing(r,.125,900,.05,o.f||'#b39a7a',0,.63,-.005,.12,.085);
  const h=grp(r,0,.78,0);add(h,ball(.145,20,16),sk).scale.set(.93,1.06,1);add(h,ball(.024,8,8),sk,0,-.02,-.148).scale.set(.9,1.3,1);for(const s of [-1,1]){eye(h,s*.05,.018,-.129,.0135);add(h,box(.046,.010,.012),mat('hair','#17110e'),s*.05,.05,-.134,0,0,-s*.12);add(h,ball(.03,8,6),sk,s*.134,-.01,.005);}for(const s of [-1,1])add(h,cap(.006,.028),mat('hair','#3a2a20'),s*.02,-.058,-.139,0,0,PI/2+s*.3);add(h,cap(.005,.03),mat('skin','#a8604c'),0,-.078,-.132,0,0,PI/2);
  furRing(h,.156,1500,.020,o.f2||'#80634a',0,.112,0,0,.082);add(h,new THREE.ConeGeometry(.158,.3,20),mat('cloth',hat,{lift:Lf}),0,.30);add(h,ball(.022,8,6),ir,0,.46);hood(h,'#54301f','#4a3625',Lf);
  const br=new THREE.Mesh(strands(46,(i,a,q,v)=>({p:[(a-.5)*.05,-.04,.14],d:[(a-.5)*.03,-1,.12],l:.42+.06*q,g:.02,w:.007,curl:.05}),'#3a2b22',5),mat('hair','#fff'));br.castShadow=true;h.add(br);
  if(o.spear){const p=grp(r,.34,.2,-.3);add(p,cyl(.018,.018,2.9,8),mat('pole',W1),0,.75);add(p,new THREE.ConeGeometry(.045,.26,8),mat('metal','#aeb6bd'),0,2.32).scale.z=.4;const f=grp(p,0,2.0,0),k=new THREE.Mesh(strands(120,(i,a,q,v)=>({p:[S(i)*.03,0,C(i)*.03],d:[S(i)*.35,-.6,C(i)*.35],l:.34+.14*v,g:.35,w:.006}),'#2a1e18'),mat('hair','#fff'));k.castShadow=true;f.add(k);g.userData.f=f;}
  else{add(r,ring(.42,.018,8,24,PI*1.05),mat('pole',W2),-.05,.32,.26,0,PI*.5,-.5);}
  add(r,cyl(.075,.055,.46,12),lea,.16,.3,.26,.2,0,.45);for(let i=0;i<5;i++)add(r,cyl(.007,.007,.6,5),mat('pole',W1),.13+.02*i-.05,.36,.25+.02*(i%2),.2,0,.45);
  g.userData.go=(s,ph,t,m=1)=>{go(s,ph,t,m);r.rotation.x=S(s*7.8+ph)*.025*m;h.rotation.y=(o.look||0)+S(t*.45+ph)*.16;if(g.userData.f)g.userData.f.rotation.x=.2+S(t*3)*.12;};return g;}
export const clothL=(c,l)=>mat('cloth',c,{lift:l,u:4,v:3});

export function makeArba(scene,wide=false){
  const cart=new THREE.Group();scene.add(cart);const wd=mat('wood',W1),w2=mat('wood',W2),w3=mat('pole',W3),AX=1.95,wh=[];
  for(const z of [-AX,AX]){add(cart,cyl(.13,.13,7.0,14),mat('mud','#a8957e'),0,WR,z,0,0,PI/2);for(const x of [-3.3,3.3])wh.push(wheel(cart,x,z));}
  const body=grp(cart,0,WR+.2,0);for(const x of [-2,-.7,.7,2])add(body,box(.22,.22,6.4),w3,x,0,0);for(let i=0;i<21;i++)add(body,box(6.0,.09,.27),i%3?wd:w2,0,.16,-3+i*.3);
  const house=grp(body,0,.21,0),glowM=yurt(house);
  for(const [x,z] of [[-2.7,-2.7],[2.7,-2.7],[-2.7,2.7],[2.7,2.7]]){add(body,cyl(.06,.06,.6,10),w3,x,.42,z);rope(body,[x,.62,z],[Math.sign(x)*2.06,1.90,Math.sign(z)*2.06],.026);for(const y of [.5,.56])add(body,ring(.066,.018,6,16),mat('rope','#a58a62'),x,y,z,PI/2);}
  add(body,box(1.1,.08,.5),wd,0,-.22,3.35);add(body,box(1.1,.08,.4),wd,0,-.62,3.6);      // баспалдақ
  for(const x of [-.5,.5])rope(body,[x,.1,3.13],[x,-.66,3.62],.03);
  for(const x of [-1,1])rope(cart,[x*1.2,WR+.1,-3],[x*1.2,1.32,-12.6],.085,w3);    // тәртелер
  // ілулі май шам: ағаш кронштейнге үш жіппен ілінген қола табақша, ішінде кішкентай жалын
  const br=mat('metal','#a8813f'),lamp=grp(house,1.5,1.28,3.0);rope(house,[1.40,1.22,2.28],[1.52,1.33,3.04],.028,w3);
  add(lamp,new THREE.SphereGeometry(.10,20,8,0,PI*2,PI*.52,PI*.48),mat('metal','#a8813f',{side:1}),0,-.36);add(lamp,ring(.10,.010,6,22),br,0,-.367,0,PI/2);for(let i=0;i<3;i++){const a=i/3*PI*2+.5;rope(lamp,[S(a)*.098,-.36,C(a)*.098],[0,.02,0],.005);}
  const wick=grp(lamp,0,-.385,0);
  const fire=new THREE.PointLight('#ffb765',26,17,1.7),FP=grp(body,0,1.3,4.1);scene.add(fire);
  // өгіздер: 2 қатар, әрқайсысында 4-тен
  const cols=['#85705e','#a88a6c','#73675d','#b59c7c','#8d7461','#7d6c61','#ab906f','#d6cab3'],oxen=[],yokes=[],YH=1.445;
  for(let r=0;r<2;r++){for(let i=0;i<4;i++){const o=ox(cols[r*4+i],r*4+i);scene.add(o);oxen.push([o,7.3+r*3.7,(i-1.5)*1.45,rnd(i*3+r)*6.3]);}const y=new THREE.Group();scene.add(y);add(y,cyl(.07,.07,5.5,12),w3,0,YH,0,0,0,PI/2);for(let i=0;i<4;i++)for(const s of [-1,1])add(y,ring(.082,.016,6,16),mat('rope','#a58a62'),(i-1.5)*1.45+s*.17,YH,0,0,PI/2);for(const x of [-1.2,1.2])for(const d of [-.05,0,.05])add(y,ring(.125,.018,6,18),mat('rope','#a58a62'),x+d,YH-.065,0,0,PI/2).scale.y=1.35;yokes.push([y,7.3+r*3.7+.97]);}
  // салт аттылар
  const riders=[[rider('#5d7a9a','#506c8c',{spear:1,torch:-1,h:'#8d7462',lift:.20}),8.0,-5.7,.4],[rider('#a85a4e','#a0564a',{h:'#b9814f',f:'#917a60',torch:1,look:.62}),-4.2,4.7,2.2]];riders.forEach(r=>scene.add(r[0])); // салт аттылар сәл жарық
  // түтін мен шаң: жиегі жұмсақ дақтар
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);const soft=new THREE.CanvasTexture(cv);
  const puff=(n,c,op)=>Array.from({length:n},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,opacity:op,depthWrite:false}));scene.add(m);return m;});
  const smoke=makeSmoke(scene,[{x:0,y:0,z:0,ph:1.7,s:1}],.85),dust=puff(40,'#a5815f',.1);
  const put=(o,s,side)=>{const p=pose(s,side);o.position.set(p.x,p.y,p.z);o.rotation.y=p.ry;return p;};
  // от: екі алау, есік алдындағы жарық — үш нағыз көз; шамның жалыны мен ұшқындар жарықсыз
  const TL=riders.map(()=>{const l=new THREE.PointLight('#ffb35c',0,24,1.55);scene.add(l);return l;}),FD=[0,1,2,3,4].map(i=>({x:0,y:-50,z:0,w:.19,h:.62,sd:i*2.3+1})),fl_=makeFlames(scene,FD),sp=makeSparks(scene,[0,1].map(()=>({x:0,y:-50,z:0,h:.55})),14),W3_=new THREE.Vector3();
  const S0=3;
  return {cart,riders,lights:[fire,...TL],at:t=>pose(wide?way(t):S0+V*t),update(t){
    const wy=wide?way:t=>S0+V*t,pc=wide?pace(t):1,qt=wide?1-.35*U.uCalm.value:1,s=wy(t),p=pose(s),a=pose(s+AX),b=pose(s-AX);cart.rotation.order='YXZ';cart.position.set(p.x,(a.y+b.y)/2,p.z);const L=pose(s,-3.3).y,Rr=pose(s,3.3).y;cart.rotation.set(Math.atan2(a.y-b.y,2*AX),p.ry,(Rr-L)/6.6*.6+S(s*2.3)*.006);
    body.rotation.z=S(s*1.9)*.012;body.rotation.x=S(s*2.7+1)*.006;wh.forEach(w=>w.rotation.x=-s/WR);
    oxen.forEach(([o,f,sd,ph])=>{put(o,s+f,sd);o.userData.go(s,ph,t,pc);});yokes.forEach(([y,f])=>{const c=put(y,s+f,0),h=[-2.175,-.725,.725,2.175].map(d=>pose(s+f-.97,d).y);y.position.y=(h[0]+h[1]+h[2]+h[3])/4;y.rotation.set(0,c.ry,(3*(h[3]-h[0])+h[2]-h[1])/14.5,'YXZ');});   // мойынтұрық өгіздердің мойнына жатады
    riders.forEach(([o,f,sd,ph],i)=>{const u=s+f+S((s-S0)*.2+i*2)*.5;put(o,u,sd);if(wide){const k=look(t),q=o.position;o.userData.up=.14*k;o.userData.yaw=k*Math.max(-1.1,Math.min(1.1,((Math.atan2(q.x-BIG.x,q.z-BIG.z)-o.rotation.y+PI*3)%(2*PI))-PI));}o.userData.go(u,ph,t,pc);});
    const fl=1+.10*S(t*11.3)+.07*S(t*17.9+1);fire.intensity=(24-12*U.uN.value)*fl;fire.distance=17;fire.decay=1.7;fire.color.set('#ffb765');glowM.uniforms.uT.value=t;glowM.uniforms.uI.value=fl;cart.updateMatrixWorld(true);FP.getWorldPosition(fire.position);glowM.uniforms.uYI.value.copy(house.matrixWorld).invert();lamp.rotation.set(S(t*1.3)*.05,0,S(t*1.7+1)*.06);
    smoke.set(0,p.x,cart.position.y+WR+3.35,p.z);smoke.update(t);
    // алаулар: жалын қозғалысқа қарсы сәл шалқаяды, жарығы дірілдейді, түн түскен сайын күшейеді
    riders.forEach(([o],i)=>{const e=o.userData.tip;e.updateWorldMatrix(true,false);W3_.setFromMatrixPosition(e.matrixWorld);const k=.5+.5*U.uN.value,f=flick(t,i*2.7+1);for(const j of [0,1])fl_.set(i*2+j,{x:W3_.x+(j-.5)*.05,y:W3_.y-.07,z:W3_.z+(j-.5)*.04,w:.20-.03*j,h:.66*(1-.12*j),sd:1+i*5.3+j*2.1,lean:.42});
      sp.set(i,{x:W3_.x,y:W3_.y,z:W3_.z});TL[i].position.set(W3_.x+Math.sin(t*7.3+i)*.05,W3_.y+.62,W3_.z+Math.sin(t*9.1+i)*.05);TL[i].intensity=13*k*f*qt;});
    wick.updateWorldMatrix(true,false);W3_.setFromMatrixPosition(wick.matrixWorld);fl_.set(4,{x:W3_.x,y:W3_.y,z:W3_.z,w:.055,h:.20,sd:7});fl_.update(t);sp.update(t);
    dust.forEach((m,i)=>{const life=2.6,T=t+rnd(i)*life,k=(T%life)/life,born=wide&&t>=CUT?Math.max(CUT,t-k*life):t-k*life,sd=(i%2?3.3:-3.3)+(rnd(i+20)-.5)*.6,q=pose(wy(born)-AX*(i%4<2?1:-1),sd);m.position.set(q.x+(rnd(i+50)-.5)*k,q.y+.12+k*.75,q.z+(rnd(i+60)-.5)*k);m.scale.setScalar(.5+k*2.2);m.material.opacity=.3*(1-k)*Math.min(1,k*8)*(wide?pace(born):1);});
  }};}
