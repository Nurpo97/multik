// САХНАЛАР: әр көріністің жинағы, ауа райы және камерасы. Бәрі тек t-ге (сахна ішіндегі секунд) тәуелді. Ауыл бұл жерде жоқ: жер бос, үй біреу ғана.
import * as THREE from 'three';
import {rnd,lerp,clamp,ease} from '../../lib/mult.js';
import {height,riverX,pathX,noise} from '../делүн_болдақ_3d/дала.js';
import {WATER} from '../делүн_болдақ_3d/су.js';
import {add,box,cyl,cap,ball,ring,grp,rope,yurt,horse,rider} from '../делүн_болдақ_3d/арба.js';
import {mat} from '../делүн_болдақ_3d/материал.js';
import {makeFlames,makeSparks,makePools} from '../делүн_болдақ_3d/от.js';
import {makeSmoke} from '../делүн_болдақ_3d/түтін.js';
import {flick} from '../делүн_болдақ_3d/түн.js';
import {V3,person,lightRider,crowd,hawk,wolf,deer,oelunCart,arrow,fist,bigTree,dustCloud,riverMist,wake,skyBeam,khaldun} from './кейіпкер.js';
const PI=Math.PI,S=Math.sin,C=Math.cos;
export const HOME={x:7,z:-34,s:1.15,ry:1.05};                                  // Алан-Гоаның жалғыз үйі: өзен жағасында
export const LONE=[HOME];
const put=(g,x,z,ry=0,dy=0)=>{g.position.set(x,height(x,z)+dy,z);g.rotation.y=ry;return g;};
const look=(cam,p,l,f)=>{cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...p);cam.lookAt(...l);cam.updateMatrixWorld();};
const gy=(x,z,h)=>[x,Math.max(height(x,z),WATER)+h,z];

export function makeScenes(scene,aua,lite){const L={},G=k=>{const g=new THREE.Group();g.visible=false;scene.add(g);return g;};

 // 2. Моңғол даласы: Онон мен Бурхан-Халдун
 {const g=G(),k=khaldun(g,noise,-70,-600);const hs=[[5,-22,.7],[8,-28,-.6],[4,-33,2.1],[-15,-27,1.4],[-18,-34,.2]].map(([x,z,r],i)=>{const h=horse(['#a87550','#7d695c','#cfae84','#8d6248','#e4dccd'][i],'#1f1612',{light:true});g.add(put(h,x,z,r));h.userData.up=-1.05;return h;});
  L.дала={g,aua:'күндіз',at:V3(10,0,-40),span:70,cam:(c,t)=>look(c,[33-.5*t,15.5+.12*t,34-.7*t],[-2,14,-120],40),up:t=>hs.forEach((h,i)=>h.userData.go(0,i*1.3,t,0))};}

 // 3. Көк бөрі мен марал судан өтеді
 {const g=G(),w=wolf(),d=deer(),k1=wake(g,.62),k2=wake(g,.8),ms=riverMist(g,riverX,[.80,.62,.48],.34);g.add(w,d);const ry=-.62,dx=-S(ry),dz=-C(ry);
  L.су={g,aua:'таң',at:V3(24,0,-12),span:30,cam:(c,t)=>look(c,[riverX(1)-3.4,WATER+.82+.02*t,-.2-.10*t],[riverX(-9)-.35,WATER+.95,-9],33),up:t=>{const s=t*.45;ms.update(t);
    const place=(o,k,x,z,dep,ph)=>{o.position.set(x+dx*s,WATER-dep+.03*S(t*2.4+ph),z+dz*s);o.rotation.set(.02*S(t*2.4+ph+1),ry,.02*S(t*1.9+ph));{const w=k===k1?1.61:2.08;k.o.position.x=o.position.x-dx*w;k.o.position.z=o.position.z-dz*w;}k.o.rotation.y=ry;k.update(t+ph);};
    place(w,k1,riverX(-8)-.1,-6.9,.47,0);place(d,k2,riverX(-9)-2.3,-8.6,.74,1.7);w.userData.H.rotation.x=.06*S(t*2.4);d.userData.H.rotation.x=.05*S(t*1.7);}};}

 // 4-5. Алан-Гоаның жалғыз үйі: көктен түңлікке сәуле түседі
 {const g=G(),H=grp(g,HOME.x,height(HOME.x,HOME.z)-.04,HOME.z);H.rotation.y=HOME.ry;H.scale.setScalar(HOME.s);const gm=yurt(H,{open:'ajar',white:true}),al=gm.al,crown=V3(HOME.x,H.position.y+3.17*HOME.s,HOME.z),bm=skyBeam(g,crown,{dx:-.16,dz:-.10,w0:.46});
  const h=horse('#8d6248','#1f1612',{lift:.1});g.add(put(h,HOME.x-6.2,HOME.z+2.8,2.2));h.userData.up=-1.0;
  L.сәуле={g,aua:'түн_айлы',at:V3(HOME.x,1,HOME.z),span:34,cam:(c,t)=>look(c,[riverX(-16)+8.6-.12*t,WATER+2.4+.03*t,-13.5-.1*t],[HOME.x+1.4,4.9,HOME.z],46),PL:(P,t)=>{P[0].position.copy(crown).add(V3(-.9,3.2,1.5));P[0].intensity=70*flick(t,2);P[0].distance=32;P[0].color.set('#ffc873');},
   up:t=>{bm.update(t);bm.u.uK.value=.95+.07*S(t*1.3);al.set(-9,.62,.6,2.0);gm.roof.copy(al);gm.roof.w=2.7;gm.uniforms.uT.value=t;gm.uniforms.uI.value=1.5*flick(t,4);H.updateMatrixWorld(true);gm.uniforms.uYI.value.copy(H.matrixWorld).invert();h.userData.go(0,.4,t,0);}};}

 // 6. Бес жебе: жақыннан. Буылғаны сынбайды, жалғыз жебе сынып жатыр
 {const g=G();g.position.set(0,300,0);const fl=add(g,new THREE.PlaneGeometry(9,9),mat('felt','#8d6a4e',{u:7,v:7}),0,0,0,-PI/2);fl.castShadow=false;add(g,box(2.6,.05,1.5),mat('band','#c9a58c',{u:3,v:5}),0,.02,-.25);
  const B=grp(g,0,.62,0),O=[[0,0],[.0155,.004],[-.0155,.004],[.008,-.013],[-.008,-.013]].map(([z,y],i)=>{const a=arrow(0,['#c9a673','#b98f5c','#d6b684','#c39a68','#cfae7c'][i],['#e9e2d4','#d9cbb0','#efe6d6','#cbb79a','#e4d6bd'][i]);a.position.set((rnd(i)-.5)*.03,y,z);a.rotation.x=i*1.3;B.add(a);return a;});
  for(const x of [-.105,.105])for(let i=0;i<7;i++)add(B,ring(.0265,.0030,6,22),mat('rope','#8f6b45'),x+(i-3)*.0056,-.003,0,.04*(i%2),PI/2);const F=[-1,1].map(s=>{const f=fist(s<0?'#5f4030':'#5f4030');f.scale.setScalar(1.18);f.position.set(s*.225,-.004,0);f.rotation.set(-.42,s*-.10,s*.62);B.add(f);return f;});
  const br=[[.15,.052,-.24,.30,1],[-.15,.052,-.13,-.24,2]].map(([x,y,z,r,p])=>{const a=arrow(p);a.position.set(x,y+.008,z);a.rotation.y=r;g.add(a);return a;});
  const fm=makeFlames(g,[0,1,2].map(j=>({x:S(j*2.1)*.17-1.35,y:300.04,z:C(j*2.1)*.17-2.5,w:.36,h:.86-.12*j,sd:j*7})));for(let i=0;i<9;i++){const a=i/9*2*PI;add(g,ball(.11,10,8),mat('stone','#4a443d'),-1.35+S(a)*.46,.02,-2.5+C(a)*.46).scale.set(1.2,.62,1);}const sp=makeSparks(g,[{x:-1.35,y:300.4,z:-2.5,h:1}],22);const WL=grp(g,0,0,-.6),wr=3.5;const wm=add(WL,new THREE.CylinderGeometry(wr,wr,2.4,48,1,true,PI*.45,PI*1.1),mat('felt','#a58a72',{side:1,u:9,v:3}),0,1.2,0);wm.castShadow=false;for(let i=0;i<34;i++)for(const s of [-1,1]){const a=PI*.5+i/33*PI,p=u=>[S(a+s*u*.34)*(wr-.05-.02*s),.02+u*1.9,C(a+s*u*.34)*(wr-.05-.02*s)];rope(WL,p(0),p(.5),.016,mat('pole','#a5572f'));rope(WL,p(.5),p(1),.016,mat('pole','#a5572f'));}add(WL,new THREE.CylinderGeometry(wr-.09,wr-.09,.20,48,1,true,PI*.45,PI*1.1),mat('band','#e6c9a8',{u:16,side:1}),0,2.0,0);
  L.жебе={g,aua:'іш',at:V3(0,300,0),span:3,cam:(c,t)=>look(c,[.10-.01*t,301.06,1.26-.012*t],[.01,300.47,0],40),PL:(P,t)=>{const f=flick(t,1);P[0].position.set(-1.2,301.0,-1.75);P[0].intensity=11*f;P[0].distance=9;P[0].color.set('#ff9a48');P[1].position.set(1.5,301.9,1.2);P[1].intensity=5.2;P[1].distance=8;P[1].color.set('#ffd2a0');P[2].position.set(-1.7,301.5,.9);P[2].intensity=1.1;P[2].distance=7;P[2].color.set('#8fa8e0');},
   up:t=>{fm.update(t);sp.update(t);const k=.5+.5*S(t*2.1),j=.0012*S(t*31);B.position.y=.62+j;B.rotation.z=.01*S(t*1.7);F[0].rotation.z=-.62-.10*k;F[1].rotation.z=.62+.10*k;}};}

 // 7. Бодончар: қарда, арық атпен жалғыз, қолында қаршыға
 {const g=G(),r=rider('#6b5038','#4f3a2c',{h:'#8d7355',m:'#2a211a',torch:-1,f:'#6d5a48',f2:'#5b4838'}),hk=hawk();r.userData.tip.parent.visible=false;r.scale.set(.74,.98,1);g.add(r);const s=r.userData.tip.parent.parent;s.scale.x=1/.74;s.add(hk);hk.position.set(-.52,.50,-.40);hk.scale.setScalar(1.1);
  const Z=-46;const tr=[];const sg=new THREE.CircleGeometry(.10,10);sg.rotateX(-PI/2);for(let i=0;i<70;i++){const z=Z+2+i*.55,x=pathX(z)+((i%2)*2-1)*.17;const o=new THREE.Mesh(sg,mat('stone','#8c98ae'));o.position.set(x,height(x,z)+.022,z);o.scale.set(1,1,1.5);o.receiveShadow=true;g.add(o);}
  L.бодончар={g,aua:'қар',at:V3(pathX(Z),0,Z),span:26,cam:(c,t)=>{const z=Z-.9*t;look(c,gy(pathX(z)-4.3,z+4.7,2.0),[pathX(z)+.75,height(pathX(z),z)+1.42,z-1.2],38);},up:t=>{const z=Z-.9*t,x=pathX(z);r.position.set(x,height(x,z),z);r.rotation.y=Math.atan2(-(pathX(z-.5)-pathX(z+.5)),1);r.userData.up=-.42;r.userData.go(.9*t,0,t,1);hk.userData.fly(.5+.06*S(t*1.2),.2);hk.rotation.set(-.15,.5,0);}};}

 // 8а. Қабыл хан Цзинь сарайында
 {const g=G();g.position.set(400,300,0);const red=mat('wood','#a3281c'),gold=mat('metal','#d8a640'),dk=mat('wood','#3d2219'),grn=mat('band','#5f8a7c',{u:6}),fl=add(g,new THREE.PlaneGeometry(26,44),mat('stone','#6d5e54',{u:9,v:15}),0,0,-10,-PI/2);fl.castShadow=false;
  add(g,box(3.4,.02,30),mat('band','#b3372a',{u:2,v:14}),0,.012,-6);add(g,box(26,12,.3),mat('wood','#5c2018'),0,6,-20.5);for(const s of [-1,1]){add(g,box(.3,12,44),mat('wood','#4a1c16'),s*9.6,6,-6);
   for(let i=0;i<6;i++){const z=3-i*4.1;add(g,cyl(.36,.40,8.4,22),red,s*4.9,4.2,z);add(g,cyl(.52,.60,.32,22),mat('stone','#b7ab9a'),s*4.9,.16,z);for(const y of [.55,7.2])add(g,ring(.385,.035,8,26),gold,s*4.9,y,z,PI/2);add(g,box(.42,.62,4.2),grn,s*4.9,8.1,z-2);
    const l=grp(g,s*3.7,5.0,z-2);add(l,cyl(.012,.012,3,5),dk,0,1.9,0);const lm=new THREE.MeshBasicMaterial({color:new THREE.Color(1.65,.50,.13)});lm.userData.fire=1;add(l,ball(.32,18,14),lm).scale.set(1,1.12,1).castShadow;l.children[1].castShadow=false;for(const y of [-.36,.36])add(l,cyl(.17,.17,.07,16),gold,0,y,0);add(l,cyl(.03,.05,.42,8),red,0,-.62,0);}}
  for(let i=0;i<8;i++)add(g,box(10.2,.5,.42),i%2?grn:red,0,8.5,3-i*3.2);const cl=add(g,new THREE.PlaneGeometry(26,44),dk,0,9.2,-10,PI/2);cl.castShadow=false;
  [[7.4,.26,-15.6,5.2],[6.6,.26,-16.0,4.6],[5.8,.26,-16.4,4.0]].forEach(([w,h,z,d],i)=>{add(g,box(w,h,d),mat('stone','#c9bba6'),0,.13+i*.26,z);add(g,box(w+.02,.05,.05),gold,0,.25+i*.26,z+d/2);});
  // тақ: алтын перде мен орындық
  for(const [x,w,r,h] of [[0,2.4,0,3.4],[-2.05,1.8,.38,2.9],[2.05,1.8,-.38,2.9]]){const p=grp(g,x,.78,-17.6+Math.abs(x)*.17);p.rotation.y=r;add(p,box(w,h,.09),mat('wood','#8a5a1c'),0,h/2,0);add(p,box(w-.26,h-.3,.10),mat('band','#e0b04c',{u:2,v:8}),0,h/2,.012);for(const s of [-1,1])add(p,box(.09,h+.1,.14),gold,s*w/2,h/2,.01);add(p,box(w+.1,.12,.16),gold,0,h,.01);}
  add(g,box(1.7,.55,.95),mat('wood','#8f2318'),0,1.05,-16.3);add(g,box(1.7,.75,.12),gold,0,1.7,-16.75);for(const s of [-1,1])add(g,box(.12,.38,.95),gold,s*.85,1.5,-16.3);
  const em=person({jin:1,kind:'jin',robe:'#d09a2c',trim:'#e9c768',sash:'#8f2318',lo:1,L:[.55,.2,.9],R:[.55,.2,.9]});em.position.set(0,.86,-16.1);em.rotation.y=PI;em.scale.set(1.15,.92,1.05);g.add(em);
  // уәзірлер: екі қатар, ортаға қарап тұр
  const O=[];for(const s of [-1,1])for(let i=0;i<6;i++){const o=person({jin:1,kind:'jin',robe:s>0?'#2f4a6a':'#7a2a2c',trim:'#cdb27a',sash:'#1c1a20',lo:1,L:[.62,-.20,1.15],R:[.62,-.20,1.15]});o.position.set(s*(3.3+.1*rnd(i)),0,-2.4-i*1.85);o.rotation.y=s*(PI/2-.80);g.add(o);O.push(o);}
  const kh=person({robe:'#2c5a56',hat:'#8a3f38',trim:'#efe0c4',fur:'#6a5644',L:[.05,.16,.25],R:[1.15,.12,.95]});kh.position.set(-.55,0,1.35);kh.scale.setScalar(1.08);g.add(kh);{const sg=new THREE.CircleGeometry(1,28);sg.rotateX(-PI/2);const cv=document.createElement('canvas');cv.width=cv.height=64;const q=cv.getContext('2d'),r=q.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.5,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,64,64);const sm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false});for(const o of [...O,kh]){const m=new THREE.Mesh(sg,sm);m.position.set(o.position.x*1.03,.03,o.position.z+.05);m.scale.setScalar(.72);g.add(m);}}const cup=kh.userData.A[1].h;add(cup,cyl(.075,.045,.06,18),gold,0,-.06,-.02);
  L.сарай={g,aua:'іш',at:V3(400,300,-8),span:16,cam:(c,t)=>look(c,[401.15-.03*t,302.05,5.6-.12*t],[399.95,302.0,-8],43),PL:(P,t)=>{const f=flick(t*.5,1);P[0].position.set(400,305.6,-13);P[0].intensity=75*f;P[0].distance=30;P[0].color.set('#ffb765');P[1].position.set(402.8,304.6,1.5);P[1].intensity=26*f;P[1].distance=18;P[1].color.set('#ffb060');P[2].position.set(397.2,304.8,-4.8);P[2].intensity=40*f;P[2].distance=20;P[2].color.set('#ffa850');},over:{hemi:['#8a5a3c','#4a2a1c',.75]},
   up:t=>{kh.userData.h.rotation.x=.04*S(t*.9);kh.userData.A[1].a.rotation.x=1.15+.10*ease(clamp(t/3));O.forEach((o,i)=>{o.userData.h.rotation.y=.06*S(t*.7+i*1.9);});}};}

 // 8ә. Амбағай ханды жолда қоршап алады: тек алыстан
 {const g=G(),cx=-3,cz=-92,c=oelunCart();g.add(put(c,cx+1.5,cz+1,.95));const am=person({robe:'#8a6a34',hat:'#8a3f38',fur:'#57473a'});g.add(put(am,cx-2.6,cz+4.2,.1));const R=[];for(let i=0;i<17;i++){const a=.62+i/16*(2*PI-1.24)+.10*rnd(i),r=9.6+1.6*rnd(i+4),x=cx+S(a)*r,z=cz+2+C(a)*r*.85;R.push({x,z,y:height(x,z),ry:a+(rnd(i+7)-.5)*.35,s:1});}
  const cr=crowd(g,[lightRider({it:'spear',h:'#4f3a2e',m:0,robe:'#3f3a3c',hat:'#33403c'}),lightRider({it:'banner',h:'#6a4c38',m:0,robe:'#4c4436',hat:'#2f4a48',ph:1}),lightRider({it:'spear',h:'#2f2723',m:0,robe:'#55483a',hat:'#3a3436',ph:2})],R);
  L.амбағай={g,aua:'жаңбыр_алды',at:V3(cx,0,cz),span:34,cam:(k,t)=>look(k,gy(7-.12*t,cz+31,5.6),[cx-.5,height(cx,cz)+3.9,cz-6],33),up:t=>{c.userData.go(0,t);am.userData.h.rotation.y=.15*S(t*.6);cr.put(o=>({...o,rx:0,y:o.y+.012*S(t*1.7+o.x)}));}};}

 // 9а. Құтұла: жалғыз ағашты айнала билеу
 {const g=G(),cx=-16,cz=-4,T=bigTree();g.add(put(T,cx,cz,.4,-.1));const N=20,cs=['#8e2f2a','#2c5a6a','#b07a2c','#4d6b3c','#6b3a5a','#3f4f8a'],D=[];for(let i=0;i<N;i++){const o=person({lo:1,robe:cs[i%6],hat:['#8a3f38','#2c4a58','#7a5a2c'][i%3],kind:i%4===1?'boqta':undefined,veil:'#e8dcc4',L:[.1,1.35,.1],R:[.1,1.35,.1]});g.add(o);D.push(o);}
  // тепкілеп ойылған із: ашық топырақ сақинасы
  const rg=new THREE.RingGeometry(5.2,8.6,96,6);rg.rotateX(-PI/2);const P=rg.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)+cx,z=P.getZ(i)+cz;P.setXYZ(i,x,height(x,z)+.05,z);}rg.computeVertexNormals();const rm=mat('dirt'in{}?'stone':'mud','#c9ab84',{u:30,v:3}).clone();rm.transparent=true;rm.opacity=.72;rm.polygonOffset=true;rm.polygonOffsetFactor=-2;const ro=new THREE.Mesh(rg,rm);ro.receiveShadow=true;g.add(ro);
  const du=dustCloud(g,Array.from({length:16},(_,i)=>{const a=i/16*2*PI,x=cx+S(a)*7,z=cz+C(a)*7;return {x,z,y:height(x,z),s:1.1+.6*rnd(i),a:.09,ph:i*1.7};}),[.85,.66,.42]);
  L.ағаш={g,aua:'күз_алтын',at:V3(cx,0,cz),span:26,cam:(c,t)=>{const a=.62-.012*t,r=25;look(c,gy(cx+S(a)*r,cz+C(a)*r,3.3),[cx,height(cx,cz)+4.7,cz],40);},up:t=>{du.update(t);D.forEach((o,i)=>{const a=i/N*2*PI+t*.16,r=6.9,x=cx+S(a)*r,z=cz+C(a)*r,k=t*4.4+i%2*PI;o.position.set(x,height(x,z)+.10*Math.abs(S(k)),z);o.rotation.set(.05*S(k),a,.07*S(k));const [l,q]=o.userData.A;l.a.rotation.z=-1.35-.14*S(k);q.a.rotation.z=1.35-.14*S(k);});}};}

 // 9ә. Аттылы шайқас: алыстан, шаң ішінде
 {const g=G(),cx=-14,cz=-168,A=[],B=[];for(const [Q,s] of [[A,-1],[B,1]])for(let i=0;i<62;i++){const u=Math.floor(i/9),x=s*(7+u*4.2+2.2*rnd(i*1.3+s)),z=(i%9-4)*4.6+2.4*rnd(i+s*9);Q.push({x:cx+x,z:cz+z,s:1,i,sp:.9+.2*rnd(i+3)});}
  const p1=[lightRider({it:'spear',h:'#5b4334',m:1.9,ph:.4,robe:'#5a4636'}),lightRider({it:'banner',h:'#3a2d26',m:1.9,ph:2,hat:'#a8442f'}),lightRider({it:'spear',h:'#7a5a44',m:1.9,ph:3.6,arm:.8}),lightRider({h:'#8a7460',m:1.9,ph:5,arm:1.3})],p2=[lightRider({it:'spear',h:'#2f2723',m:1.9,ph:1,robe:'#33413f',hat:'#2f4a58'}),lightRider({h:'#6a4c38',m:1.9,ph:2.6,robe:'#3c3a42',arm:1.2}),lightRider({it:'banner',h:'#4b3a30',m:1.9,ph:4,hat:'#2f5a7a'}),lightRider({it:'spear',h:'#8d6f58',m:1.9,ph:5.4,robe:'#444a3a'})];
  const cA=crowd(g,p1,A),cB=crowd(g,p2,B),du=dustCloud(g,Array.from({length:66},(_,i)=>{const x=cx+(rnd(i+.3)-.5)*76,z=cz+(rnd(i+.7)-.5)*46-4;return {x,z,y:height(x,z)-.4,s:2.2+3.4*rnd(i+.1),a:.34+.22*rnd(i),ph:i*2.3,vx:.3*(rnd(i+5)-.5)};}),[.74,.40,.20]);
  const mv=s=>(t,o)=>{const x=o.x-s*Math.min(3.2*t,16)*o.sp,z=o.z;return {x,z,y:height(x,z)+.14*Math.abs(S(t*9+o.i)),ry:s*PI/2,rx:.05*S(t*9+o.i),s:1};};const ma=mv(-1),mb=mv(1);
  L.шайқас={g,aua:'ымырт_шаң',at:V3(cx,0,cz),span:52,cam:(c,t)=>look(c,gy(cx-6+.5*t,cz+62,5.2),[cx+1,height(cx,cz)+3.6,cz],38),up:t=>{cA.put(o=>ma(t,o));cB.put(o=>mb(t,o));du.update(t);}};}

 // 10а. Есукей Онон жағасында қаршыға салып тұр, арғы бетте Оэлунның арбасы
 {const g=G(),Z=-52,x0=riverX(Z)-12.4,y=person({robe:'#4d6890',hat:'#8a3f38',fur:'#4a3a2d',L:[.1,.14,.25],R:[1.75,.35,.35]}),hk=hawk(),h=horse('#d9cdbb','#4a3d33',{lift:.1}),c=oelunCart(),sh=rider('#5a6b3c','#3f5a34',{h:'#6f4a34'});g.add(put(y,x0,Z,-.95),put(h,x0-3.4,Z-1.6,-1.25),hk);const cx=riverX(Z-14)+15.5,cz=Z-17;g.add(c,sh);
  L.есукей={g,aua:'ерте_күн',at:V3(riverX(Z),0,Z-6),span:34,cam:(k,t)=>look(k,gy(x0-3.7+.04*t,Z+5.4,2.15),[x0+5.4,height(x0,Z)+1.75,Z-6.2],38),up:t=>{h.userData.up=-.3;h.userData.go(0,.7,t,0);const z=cz-.7*t;c.position.set(cx,height(cx,z),z);c.rotation.y=.18;c.userData.go(.7*t,t);sh.position.set(cx-3.4,height(cx-3.4,z-7.5),z-7.5);sh.rotation.y=.18;sh.userData.go(.7*t,1,t,1);
    const u=ease(clamp(t/4));hk.position.set(x0+1.35+3.6*u,height(x0,Z)+2.55+1.5*u,Z-1.2-3*u);hk.rotation.set(.25,-.95,.12*S(t*2));hk.scale.setScalar(1.25);hk.userData.fly(1,t);y.userData.h.rotation.x=.12;}};}

 // 10ә. Шіледу қырдан асып кетеді, Оэлун арба жанында
 {const g=G(),x0=-30,z0=-52,c=oelunCart(),o=person({robe:'#9a3a34',kind:'boqta',hat:'#b5452f',veil:'#c9a873',trim:'#f0dfbe',collar:0,L:[.2,.15,.3],R:[2.35,.25,.25]}),r=rider('#5a6b3c','#3f5a34',{h:'#6f4a34'});
  L.шіледу={g,aua:'жел',at:V3(-34,0,-52),span:34,cam:null,up:null};L.шіледу.make=()=>{const cx=-14,cz=-47;g.add(put(c,cx+3.9,cz-2.2,-.62),put(o,cx+.2,cz-.2,.35),r);L.шіледу.at=V3(cx-6,0,cz-20);L.шіледу.cam=(k,t)=>look(k,gy(cx+2.4,cz+7.2+.05*t,1.55),[cx-2.2,height(cx,cz)+3.0,cz-9],33);L.шіледу.up=t=>{const s=1.6*t,x=-24.5-s*.45,z=-88-s*.5;r.position.set(x,height(x,z),z);r.rotation.y=.67;r.userData.go(3*t,0,t,1.6);c.userData.go(0,t);o.userData.A[1].a.rotation.z=.25+.12*S(t*2.2);o.userData.h.rotation.y=.1;};};L.шіледу.make();}
 return L;}
