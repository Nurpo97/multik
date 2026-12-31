// 2-бөлімнің қимылы: кім, қашан, қай жолмен жүреді. Бәрі тек T (секунд) уақытына тәуелді.
import * as THREE from 'three';
import {rnd,lerp,clamp,ease} from '../../lib/mult.js';
import {add,cyl,ball,box,ring,grp,yurt,horse} from '../делүн_болдақ_3d/арба.js';
import {mat,strands} from '../делүн_болдақ_3d/материал.js';
import {makeFlames} from '../делүн_болдақ_3d/от.js';
import {person,lightRider,crowd,herd,oelunCart,khaldun} from '../шыңғысхан_1_3d/кейіпкер.js';
import {horseLegs} from '../шыңғысхан_1_3d/жүріс.js';
import {at,path,route,along} from './карта.js';
const PI=Math.PI,S=Math.sin,C=Math.cos,V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const PL={DB:[111.42,48.98],BK:[108.98,48.80],Q:[118.55,47.32],TT:[116.35,47.86],TC:[113.95,49.86],FR:[110.75,49.36],BL:[109.62,48.08],TG:[106.95,47.62],MK:[107.15,50.45],JM:[112.95,48.55],JN:[110.05,48.98],MT:[107.75,51.25]};
export function makeStory(scene,M,TL){const g=M.g,w=(k,q,n=0)=>TL.scenes[k].w.filter(x=>x[2].replace(/[«»]/g,'').startsWith(q))[n][0],sc=k=>TL.scenes[k].t,P2=PL,p=(T,a,b)=>clamp((T-a)/(b-a)),E=(T,a,b)=>ease(p(T,a,b)),IN=(T,a,b,f=.45)=>clamp((T-a)/f)*(1-clamp((T-b)/f)),pop=(T,a,b=1e9)=>{const u=clamp((T-a)/.6),v=1-clamp((T-b)/.5);return Math.max(0,1+2.2*(u-1)**3+1.2*(u-1)**2)*(u>0?1:0)*v*v*(3-2*v);};
 const W=l=>at(...l),up=[];                                                  // up: әр кадрда шақырылатын қимылдар
 const fs={v:.15};                                                             // мүсіннің өлшемі камераның алыстығына қарай
 // ---- тау, орман ----
 {const [x,z]=W(P2.BK),k=khaldun(g,(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=ease(a-i),v=ease(b-j),q=(m,n)=>rnd(m*1.37+n*57.13);return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v);},x,z);k.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});k.scale.set(.0036,.0062,.0040);k.position.set(x,-.015,z);k.castShadow=k.receiveShadow=true;
  // Хэнтэй жотасы: қарсыз аласа төбелер
  const lg=k.geometry.clone(),c=lg.attributes.color,P=lg.attributes.position;for(let i=0;i<c.count;i++){const y=clamp(P.getY(i)/120);c.setXYZ(i,lerp(.30,.20,y),lerp(.26,.24,y),lerp(.13,.15,y));}const lm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
  for(const [l,b,s,r] of [[107.9,49.35,.0028,.5],[109.1,49.65,.0030,2.2],[110.0,49.75,.0022,1.1],[107.3,48.85,.0021,2.8],[108.4,50.05,.0024,.2],[110.9,50.2,.0022,1.9]]){const o=new THREE.Mesh(lg,lm),[a,d]=W([l,b]);o.scale.set(s,s*.78,s*1.3);o.rotation.y=r;o.position.set(a,-.012,d);o.castShadow=o.receiveShadow=true;g.add(o);}}
 const pine=()=>{const q=new THREE.Group();add(q,cyl(.06,.08,.5,6),mat('bark','#4a382a'),0,.25,0);for(let i=0;i<3;i++)add(q,new THREE.ConeGeometry(.62-.15*i,.85,8),mat('needle',i%2?'#6d9460':'#7ba36c',{lift:.35}),0,.72+i*.45,0);return q;};
 {const L=[],put=(l,b,r,n,sd,ex=0)=>{for(let i=0;i<n;i++){const a=rnd(i+sd)*2*PI,q=ex+(r-ex)*Math.sqrt(rnd(i*1.7+sd+.3)),[x,z]=W([l,b]);L.push({x:x+C(a)*q*1.2,y:0,z:z+S(a)*q,s:.15+.09*rnd(i+sd+.6),ry:i});}};put(110.72,49.42,.62,70,3,.16);put(108.9,49.25,.9,34,40);put(107.75,49.7,1.1,36,90);put(109.6,49.95,1.1,36,140);put(108.2,50.6,.8,26,190);put(105.4,51.6,1.6,30,240);put(110.6,51.4,1.8,40,300);put(113.2,52,1.3,24,350);crowd(g,[pine()],L);}
 // ---- ауылдар ----
 const yp=()=>{const q=new THREE.Group();yurt(q,{open:false,light:true});return q;},Y=yp(),camp=(l,n,col,r=.62,sd=1,s=.085)=>{const [x,z]=W(l),G=grp(g,x,0,z),L=[];const n1=n<5?n:Math.ceil(n*.42);for(let i=0;i<n;i++){const f=i<n1,k=f?i:i-n1,m=f?n1:n-n1,a=PI+PI*(m>1?lerp(.02,.98,k/(m-1)):.5),q=f?r*.78:r*1.45;L.push({x:C(a)*q*(n<2?0:1.05),y:0,z:n<2?-.02:S(a)*q*.62+(f?.02:-.10)+.05*(rnd(i+sd)-.5),s:s*(.86+.22*rnd(i+sd)),ry:PI+(rnd(i+sd*3)-.5)*.9});}G.userData.L=L;crowd(G,[Y],L);
  if(col){const f=grp(G,r*.40,0,-r*.62);add(f,cyl(.010,.013,1.0,8),mat('pole','#6d5638'),0,.5,0);const q=new THREE.PlaneGeometry(.50,.28,12,3),P=q.attributes.position;for(let j=0;j<P.count;j++)P.setZ(j,.03*S(P.getX(j)*13));add(f,q,mat('cloth',col,{side:1,lift:.9}),.26,.84,0);}return G;};
 const cDB=camp(P2.DB,1,null,.3,1,.10),cDB2=camp([P2.DB[0]-.05,P2.DB[1]+.02],8,'#c8963c',.80,2.3),cQ=camp(P2.Q,7,'#c07a2a'),cTT=camp([P2.TT[0]+.02,P2.TT[1]+.22],7,'#a8342a'),cTC=camp(P2.TC,8,'#6b5a48',.72,.4),cBL=camp(P2.BL,3,'#c8963c',.34,1.2),cTG=camp(P2.TG,9,'#2c7a7b',.75),cMK=camp(P2.MK,8,'#5f7a3a',.7,2),cJM=camp(P2.JM,7,'#5b4a8a',.62,3);
 const s2=k=>w('s02',k)-.1;
 up.push(T=>{const st=(o,k)=>{o.visible=k>.002;o.scale.setScalar(Math.max(k,.001));};const lv=w('s05','тастап')-.2;
  st(cDB,pop(T,s2('Делүн')-.4,w('s08','көшіп')));st(cDB2,pop(T,s2('Делүн')-.2,lv+1.2)); st(cTT,pop(T,s2('татарлар')));st(cMK,pop(T,s2('солтүстік')));st(cTG,pop(T,s2('керейлер')));st(cQ,pop(T,w('s03','қоңырат')-.3));st(cTC,pop(T,w('s05','көшеді')+.2));st(cBL,pop(T,w('s08','Көк')-.2));st(cJM,pop(T,w('s11','Темүжіннің')-.2));});
 // ---- кейіпкерлер ----
 const R=(robe,hat,h,o={})=>{const r=lightRider({robe,hat,h,m:.2,lean:.06,...o});g.add(r);r.visible=false;return r;},F=o=>{const q=person({lo:1,...o});g.add(q);q.visible=false;return q;};
 const GOLD='#d9a02e',tem=R(GOLD,'#b03a24','#d9c8a8'),yes=R('#3f5f8f','#8a3f38','#7a5a44'),boo=R('#5f7a4a','#c8a050','#8d6248'),msg=R('#6b5a48','#6d3a30','#5a4636'),empty=horse('#7a5a44','#17110e',{light:true});g.add(empty);empty.visible=false;
 const tF=F({robe:GOLD,hat:'#b03a24',L:[.2,.25,.5],R:[.2,.25,.5]}),yF=F({robe:'#3f5f8f',hat:'#8a3f38',L:[.5,.1,1.0],R:[.5,.1,1.0]}),dF=F({robe:'#8a5a2a',hat:'#c07a2a',R:[1.0,.25,.5]}),bF=F({robe:'#a83a34',hat:'#a83a34',kind:'scarf'}),oF=F({robe:'#7a3a5a',hat:'#d9c8b0',kind:'scarf'}),kF=[.62,.55,.46,.38].map((s,i)=>F({robe:['#5f7a4a','#8a6a3a','#4a6a8a','#a05a4a'][i],hat:'#7a4a34',s})),sF=F({robe:'#6a6f4a',hat:'#d8cbb0',R:[1.5,.1,.3]}),gF=F({robe:'#4a3a30',hat:'#4a3a30'}),hF=F({robe:'#2c7a7b',hat:'#d9b45a',L:[.6,.3,.9],R:[.6,.3,.9]}),bB=F({robe:'#a83a34',hat:'#a83a34',kind:'boqta',veil:'#e8dcc4',L:[.9,.1,.3],R:[.9,.1,.3]});
 // бұғау: мойындағы ағаш тақта
 const cg=grp(tF,0,1.52,0);{const wd=mat('wood','#a58460');for(const s of [-1,1])add(cg,box(.44,.09,.74),wd,s*.225,0,0);add(cg,box(.95,.04,.07),mat('metal','#5a5048'),0,.055,.24);add(cg,box(.95,.04,.07),mat('metal','#5a5048'),0,.055,-.24);}
 const on0=M.riv.Onon,RV=(()=>{const q=W([113.70,50.43]);let b=null,d=1e9;const O=on0.map(a=>W(a));for(let i=1;i<O.length;i++)for(let k=0;k<1;k+=.05){const x=lerp(O[i-1][0],O[i][0],k),z=lerp(O[i-1][1],O[i][1],k),e=(x-q[0])**2+(z-q[1])**2;if(e<d){d=e;b=[x,z];}}return b;})();
 const place=(o,x,z,ry,k=1,y=0)=>{o.visible=true;o.position.set(x,y,z);o.rotation.set(0,ry,0);const b=o.userData.s0||(o.userData.s0=o.scale.x);o.scale.setScalar(b*fs.v*k);return o;};
 const NY=.02,GA=(o,s,sp)=>{const n=sp>1.5?'gallop':sp>.6?'trot':'walk';horseLegs(o,s/.15,n,{ground:false,m:sp<.02?.35:1});};
 // жолмен жүру: a..b уақыты, өз жолында қалыптан шегініс off (мүсін өлшемінде)
 const go=(o,q,T,a,b,{off=0,side=0,k=1,from=0,to=1}={})=>{const f=x=>lerp(from,to,ease(p(x,a,b)))*q.len,s=f(T)-off*fs.v,sp=(f(T+.05)-f(T-.05))/.1,u=q.at(Math.max(0,s));place(o,u.x+C(u.ry)*side*fs.v,u.z-S(u.ry)*side*fs.v,u.ry,k,NY);if(o.children.length>4&&o.userData.go)GA(o,s,sp);return u;};
 const hide=[tem,yes,boo,msg,empty,tF,yF,dF,bF,oF,...kF,sF,gF,hF,bB];
 // ---- жолдар ----
 const on=M.riv.Onon,he=M.riv.Herlen,se=M.riv.Selenga;
 const J={out:path([P2.DB,[112.5,48.42],[114.2,47.62],[116.2,47.05],[P2.Q[0]-.30,P2.Q[1]-.15]]),yb:path([[P2.Q[0]-.30,P2.Q[1]-.13],[117.4,47.55],[P2.TT[0]+.36,P2.TT[1]-.10]]),yh:path([[P2.TT[0]-.1,P2.TT[1]-.16],[115.1,47.78],[113.4,48.22],[112.2,48.68],[P2.DB[0]+.24,P2.DB[1]-.13]]),
  tb:path([[P2.Q[0]-.25,P2.Q[1]-.15],[116.4,47.32],[114.5,47.72],[112.7,48.42],[P2.DB[0]+.20,P2.DB[1]-.13]]),ty:path([[P2.DB[0]+.2,P2.DB[1]+.05],...along(on,[111.95,49.15],[113.1,50.15],.70).slice(1),[P2.TC[0]-.62,P2.TC[1]-.02],[P2.TC[0]-.30,P2.TC[1]-.13]]),
  fr:path([P2.DB,[111.15,49.22],[P2.FR[0]+.05,P2.FR[1]+.02]]),cp:path([[P2.FR[0]+.1,P2.FR[1]-.12],[111.3,49.12],...along(on,[111.95,49.15],[113.1,50.15],.70).slice(1),[P2.TC[0]-.62,P2.TC[1]-.02],[P2.TC[0]-.30,P2.TC[1]-.13]]),
  up:path([[P2.TC[0]-.32,P2.TC[1]-.15],...along(on,[111.95,49.15],[113.1,50.2],.45).slice(1).reverse(),[P2.DB[0]+.22,P2.DB[1]-.12]]),bl:path([[P2.DB[0]+.05,P2.DB[1]-.16],[110.75,48.42],[110.2,48.12],[P2.BL[0]+.22,P2.BL[1]-.13]]),
  hs:path([[P2.BL[0]+.1,P2.BL[1]-.05],[110.6,47.72],[111.9,47.98],[113.2,48.28]]),
  ker:path([[P2.BL[0]-.08,P2.BL[1]-.06],[108.85,47.95],...along(he,[108.5,47.8],[114.6,48.1],-.26),[116.2,47.68],[P2.Q[0]-.32,P2.Q[1]-.14]]),
  tg:path([[P2.BL[0]-.1,P2.BL[1]-.05],[108.9,47.92],[107.9,47.62],[P2.TG[0]+.42,P2.TG[1]-.13]]),tg2:path([[P2.BL[0]-.1,P2.BL[1]-.12],[108.8,47.72],[107.9,47.45],[P2.TG[0]+.30,P2.TG[1]-.17]]),
  mr:path([[P2.MK[0]+.1,P2.MK[1]-.1],[107.35,49.85],[107.0,49.25],[107.75,48.55],[108.7,48.18],[P2.BL[0]-.30,P2.BL[1]-.14]]),bk:path([[P2.BL[0]+.05,P2.BL[1]-.13],[109.92,48.12],[109.75,48.40],[109.28,48.62]]),
  mb:path([[P2.BL[0]-.25,P2.BL[1]+.1],[108.4,48.28],[107.6,48.62],[106.75,49.2],[106.95,49.85],[P2.MK[0]-.02,P2.MK[1]-.14]]),
  a1:path([[P2.TG[0]+.1,P2.TG[1]-.15],[108.0,48.02],[108.95,48.32],[109.85,48.55],[P2.JN[0]-.06,P2.JN[1]-.04]]),a2:path([[P2.JM[0]-.1,P2.JM[1]-.15],[112.0,48.42],[111.0,48.38],[110.4,48.66],[P2.JN[0]+.1,P2.JN[1]-.02]]),
  nn:path([P2.JN,[109.75,49.35],[109.45,50.0],[108.9,50.5],[108.1,50.62],[P2.MK[0]+.25,P2.MK[1]+.02]]),fl:path([[P2.MK[0]-.05,P2.MK[1]+.1],...along(se,[106.42,50.98],[107.55,51.95],-.30).slice(1)]),mt:path([[P2.MK[0]+.1,P2.MK[1]+.08],[107.25,50.85],P2.MT])};
 // ағыс бағытын тексеру: тайчиут жолы Ононмен төмен, меркіт қашуы Селенгімен төмен
 const RT=[],rt=(k,a,b,z,col=GOLD,x=null,fr=0)=>{const r=route(g,J[k],col);RT.push(T=>{const u=ease(p(T,a,b)),o=(x!=null&&T>=x?0:1)*(1-clamp((T-z)/.8));r.u.uW.value=.026*Math.min(1.25,fs.v/.15);r.set(T<a?0:fr+(1-fr)*u,Math.min(o,1)*(T>b+1.5?.62:1));});};
 const t={o0:w('s03','Екеуі')-1.6,o1:w('s03','Жолда')+.1,y0:sc('s04'),y1:w('s04','кезігеді')+.2,h0:w('s04','Есукей',1)-.2,h1:w('s04','жетеді')+.2,m0:w('s04','Темүжінді')-.6,b1:w('s05','Бірақ')-.1,l0:w('s05','Тайчиуттар')-.7,l1:w('s05','Жесір')+.3,f0:w('s06','қалың')-.3,f1:w('s06','кіріп')+.3,c0:w('s06','түседі')+.4,c1:w('s06','бұғау')+1.0,
  u0:w('s07','Сосын')-.1,u1:w('s08','отбасын')+.8,g0:w('s08','маңындағы')-.6,g1:w('s08','көшіп')+.7,k0:sc('s09'),k1:w('s09','Дей-Шешен')+.3,x0:w('s09','Темүжін',1)-.1,x1:w('s09','ханы')+.3,r0:w('s10','Енді')-.6,r1:w('s10','лап')+.2,e0:w('s10','Темүжін')-.2,e1:w('s10','үлгереді')+.4,z0:w('s10','Темүжінді')+.4,z1:w('s11','Темүжін')-.2,a0:w('s11','Тоғрыл')-.1,a1:w('s11','қосылады')+.3,j0:w('s11','Жамұқа')+.2,n0:w('s11','Олар')-.2,n1:w('s11','тиеді')+.2,q0:sc('s12'),q1:w('s12','Екеуі')};
 const FIN=sc('s13')-.3,END=TL.dur+9;
 rt('out',t.o0,t.o1,t.m0+3);rt('yb',t.y0+.2,t.y1,t.m0+1,'#4f86c6');rt('yh',t.h0,t.h1,t.m0+1.5,'#4f86c6');rt('tb',t.m0+1.2,t.b1,sc('s06'));rt('ty',t.l0,t.l1+2.5,sc('s06')+.3,'#b9573c');rt('fr',t.f0,t.f1,t.c0+3);rt('cp',t.c0,t.c1,sc('s07')-.2);
 rt('up',t.u0,t.u1,sc('s09')+1);rt('bl',t.g0,t.g1,sc('s09')+1);rt('ker',t.k0,t.k1,t.x0-1);rt('tg',t.x0,t.x1,sc('s10'));rt('mr',t.r0,t.r1,t.z0,'#b8402c');rt('bk',t.e0,t.e1,t.z0+1);rt('mb',t.z0,t.z1,sc('s11')+5,'#b8402c');rt('tg2',sc('s11')-.2,t.a0+.4,t.a0+4);rt('a1',t.a0+.6,t.a1,sc('s12')+2,'#2fa3a0');rt('a2',t.j0,t.a1,sc('s12')+2,'#8f6fd0');rt('nn',t.n0,t.n1,sc('s13')-1);rt('mt',t.q0+1.2,t.q1-1.5,sc('s13')-.8);
 // қорытындыда Темүжіннің бүкіл жолы қайта жанады
 ['out','tb','cp','up','bl','ker','tg','bk','nn','mt'].forEach((k,i)=>{const r=route(g,J[k],GOLD);RT.push(T=>{r.u.uW.value=.026*fs.v/.15;r.set(ease(p(T,FIN+.35*i,FIN+.35*i+1.6)),1);});});
 ['out','tb','cp','up','bl','ker','tg','bk','nn','mt'].forEach((k,i)=>{const r=route(g,J[k],GOLD),a=w('s01','Алтын')-.3;RT.push(T=>{r.u.uW.value=.024*fs.v/.15;r.set(ease(p(T,a+.22*i,a+.22*i+1.5)),1-clamp((T-sc('s02')-.8)/.8));});});
 // ---- жасақ: бір топ үлгі, төрт түс (меркіт, керей, жамұқа, тайчиут) ----
 const HG=grp(g),N=46,H4=herd(HG,[lightRider({robe:'#5a6a3a',hat:'#5f7a3a',h:'#6b4c36',it:'spear'}),lightRider({robe:'#2c6a6b',hat:'#2c9a96',h:'#b08a62',it:'banner'}),lightRider({robe:'#54458a',hat:'#7a5fc0',h:'#5a4636',it:'banner'}),lightRider({robe:'#6b5444',hat:'#a8553a',h:'#8d6248',it:'spear'})],N*4);
 const row=(i,c)=>[(i%c-(c-1)/2)*1.25+.3*(rnd(i+.3)-.5),Math.floor(i/c)*2.7+.8*rnd(i+.7)];
 const on1=(q,s,i,c)=>{const [a,b]=row(i,c),d=s-b*fs.v;if(d<0)return null;const u=q.at(d);return {x:(u.x+C(u.ry)*a*fs.v)/fs.v,y:NY/fs.v,z:(u.z-S(u.ry)*a*fs.v)/fs.v,ry:u.ry,s:d/.15+rnd(i)*3.3};};
 const blk=(q,T,a,b,i,c,z=0,from=0)=>{const f=x=>lerp(from,q.len-z,ease(p(x,a,b))),o=on1(q,f(T),i,c),dt=rnd(i*3.7+c);if(o)o.stop=T<a+.5*dt||T>b-.6+1.5*dt;return o;};
 // бір саптан екіншісіне секірмей, шауып өтеді
 const mix=(A,B,u,sp)=>{if(!A)return B;if(!B)return A;if(u<=0)return A;if(u>=1)return B;const e=ease(u),dx=B.x-A.x,dz=B.z-A.z,D=Math.hypot(dx,dz),h=Math.atan2(dx,dz),tn=(a,b,k)=>a+Math.atan2(S(b-a),C(b-a))*k,k1=clamp(u/.22),k2=clamp((u-.78)/.22);return {x:A.x+dx*e,y:A.y,z:A.z+dz*e,stop:u<.02&&A.stop||u>.98&&B.stop,ry:D<.6?tn(A.ry,B.ry,e):tn(tn(A.ry,h,ease(k1)),B.ry,ease(k2)),s:lerp(A.s,A.s+D,e)};};
 const bk=W(P2.BK),rgM=(i,T)=>{const a=i/30*2*PI+(T-t.e1)*.62,r=1.62,x=bk[0]+C(a)*r*1.12,z=bk[1]+S(a)*r*.98;return {x:x/fs.v,y:NY/fs.v,z:z/fs.v,ry:Math.atan2(S(a),-C(a))+0,s:(T-t.e1)*.62*r/.15*.8+rnd(i)*3};};
 // шеңбердегі орын: әр салт атты өзіне ең жақын бос орынға барады (бұрышы бойынша реттелген)
 // тау арқылы емес, айналып өтеді
 const offM=o=>{if(!o)return o;const x=o.x*fs.v-bk[0],z=o.z*fs.v-bk[1],d=Math.hypot(x,z),r=1.12+.35*Math.max(0,d-.2);return d<1.55&&d>1e-4&&r>d?{...o,x:(bk[0]+x/d*r)/fs.v,z:(bk[1]+z/d*r)/fs.v}:o;};
 const frr=(i,T)=>{const [x,z]=W(P2.FR),a=i/12*2*PI+.12*S(T*.5+i),r=lerp(1.35,.98,E(T,w('s06','Ақыры'),t.c0));return {x:(x+C(a)*r*1.15)/fs.v,y:NY/fs.v,z:(z+S(a)*r)/fs.v,ry:Math.atan2(-C(a),-S(a)),s:0,stop:1};};
 const back=(i,T)=>{const u=1-ease(p(T,w('s06','Тайчиуттар')-1,t.f0+.5)),q=J.ty.at(clamp(u*J.ty.len+row(i,2)[1]*fs.v,0,J.ty.len)),a=row(i,2)[0];return {x:(q.x+C(q.ry)*a*fs.v)/fs.v,y:NY/fs.v,z:(q.z-S(q.ry)*a*fs.v)/fs.v,ry:q.ry+PI,s:(1-u)*J.ty.len/.15+i,stop:u<=0};};
 // екі жолды жалғап жүру: q1-дің соңынан q2-ге
 const two=(q1,q2,z,T,a,b,i,c,sd)=>{const [x,o]=row(i,c),e=q1.len-z,s=e+ease(p(T,a,b))*(q2.len+z)-o*fs.v;if(s<0)return null;const J2=s>=q1.len,u=J2?q2.at(s-q1.len):q1.at(s),v0=q1.at(q1.len-.001),v1=q2.at(0),f=clamp((s-q1.len+.8)/1.6),tn=Math.atan2(S(v1.ry-v0.ry),C(v1.ry-v0.ry)),ry=J2?u.ry-tn*(1-ease(f))*1:u.ry+tn*ease(f),k=x+sd*2.5*ease(clamp((s-q1.len+.5)/1.8)),dt=rnd(i*3.7+c);return {x:(u.x+C(ry)*k*fs.v)/fs.v,y:NY/fs.v,z:(u.z-S(ry)*k*fs.v)/fs.v,ry,s:s/.15+rnd(i)*3.3,stop:T<a+.5*dt||T>b-.6+1.5*dt};};
 const mbL=()=>Math.min(9.6*2.7*fs.v,J.mb.len*.55),cpL=()=>7*2.7*fs.v,te=t.e1-.6,army=(k,i,T)=>{
  if(k===0){if(i<30&&T>t.r0&&T<t.z0-.5){const A=blk(J.mr,Math.min(T,te+2.4),t.r0,t.r1,i,3,.25);return T<te?A:offM(mix(A,rgM((i*7)%30,T),p(T,te,te+2.4)));}
   if(i<30&&T>=t.z0-.5&&T<sc('s11')+1)return offM(mix(rgM((i*7)%30,T),blk(J.mb,T,t.z0-.2,t.z1,i,3,0,mbL()),p(T,t.z0-.5,t.z0+1.8)));
   if(i<26&&T>t.n1-.2&&T<FIN)return blk(J.fl,T,t.n1+.6,t.q1+2,i,3);}
  if(k===1){if(T>t.a0&&T<t.n0)return blk(J.a1,T,t.a0+.6,t.a1,i,4,.1);if(T>=t.n0&&T<t.q1-3)return two(J.a1,J.nn,.1,T,t.n0,t.n1+.6,i,4,1);}
  if(k===2){if(T>t.j0-.2&&T<t.n0)return blk(J.a2,T,t.j0,t.a1,i,4,.1);if(T>=t.n0&&T<t.q1-3)return two(J.a2,J.nn,.1,T,t.n0,t.n1+.6,i,4,-1);}
  if(k===3&&i<12){const tb=w('s06','Тайчиуттар')-1,ts=t.f0+.1,cc=t.c0-.5;if(T>t.l0&&T<sc('s06')-.2)return blk(J.ty,T,t.l0,t.l1+2.5,i+6,3);
   if(T>tb&&T<cc)return T<ts?back(i,T):mix(back(i,T),frr((i*5)%12,T),p(T,ts,ts+2.3));
   if(T>=cc&&T<t.c1+5.2){const A=mix(frr((i*5)%12,T),blk(J.cp,T,t.c0+.3,t.c1,i<4?i:i+4,2,0,cpL()),p(T,cc,cc+1.7));if(T<t.c1+.4)return A;return A&&mix(A,{x:A.x-5.2/fs.v,y:A.y,z:A.z+.9/fs.v,ry:-PI*.45,s:A.s},p(T,t.c1+.4+.5*rnd(i),t.c1+4.6+.5*rnd(i)));}}
  return null;};
 // ---- арбалар, жылқы, мал ----
 const cart=()=>{const c=oelunCart();g.add(c);c.visible=false;return c;},cA=[cart(),cart(),cart()],wool=grp(cA[0]);for(let i=0;i<46;i++)add(wool,ball(.34+.14*rnd(i),8,6),mat('wool','#efe6d6'),(rnd(i+.2)-.5)*1.5,1.55+1.25*rnd(i+.5)*(1-Math.abs(rnd(i+.2)-.5)),(rnd(i+.8)-.5)*2.3);
 const crt=(c,q,T,a,b,o={})=>{const {off=0,k=.62,side=0}=o,s=ease(p(T,a,b))*q.len-off*fs.v;if(s<0){c.visible=false;return;}const u=q.at(s);place(c,u.x+C(u.ry)*side*fs.v,u.z-S(u.ry)*side*fs.v,u.ry,k,NY);c.userData.go(s/.12,T);};
 const HR=Array.from({length:8},(_,i)=>{const h=horse(i%3?'#e6dfd0':'#cfc6b4','#a89a88',{light:true});g.add(h);h.visible=false;return h;}),th=[R('#3a3030','#2a2020','#4a3a30'),R('#3a3030','#2a2020','#5a4636')];
 // ---- оттар ----
 const fl=makeFlames(g,Array.from({length:14},()=>({x:0,y:-99,z:0,w:.1,h:.3,sd:1}))),FL=[],fire=(l,f,h=.30,dx=0,dz=0)=>{const [x,z]=W(l),i=FL.length;FL.push(T=>{const k=f(T);fl.set(i,{x:x+dx,y:k>.01?.03:-99,z:z+dz,w:h*.36*k+.0001,h:h*k+.0001,sd:1+i*2.7});return [x+dx,z+dz,k,i];});};
 fire([P2.TT[0]-.02,P2.TT[1]],T=>IN(T,sc('s04')+.5,t.h0+2),.26);
 const nTC=T=>IN(T,sc('s07')-.6,t.u0+2.5);fire(P2.TC,nTC,.40,.22,.34);fire(P2.TC,nTC,.26,-.22,.52);fire(P2.TC,nTC,.26,.72,.42);
 fire(P2.DB,T=>IN(T,w('s05','Жесір')-.3,sc('s06')+1),.20,.02,.42);
 for(const [dx,dz] of [[-.50,.20],[.40,.26],[.05,-.10],[.85,-.05],[-.20,.42]])fire(P2.MK,T=>IN(T,t.n1-.9,FIN-.4,1.2),.55,dx,dz);fire(P2.TG,T=>IN(T,t.x1-.5,sc('s10')),.26,-.22,.44);
 // дастарқан, тостаған
 const FE=grp(g,...(([x,z])=>[x,0,z])(W(P2.TT)));const guests=Array.from({length:7},(_,i)=>{const a=(i+1)/9*2*PI+PI*.5,o=person({lo:1,sit:1,robe:['#8a3a2e','#6a4a34','#a0522d','#5a3a3a'][i%4],hat:'#a8342a',L:[.7,.12,1.1],R:[.7,.12,1.1]});o.position.set(C(a)*.40,.012,S(a)*.36);o.rotation.y=Math.atan2(C(a),S(a));o.scale.setScalar(.15);FE.add(o);return o;});
 const bowl=grp(g),BW={value:0},lq=new THREE.MeshStandardMaterial({color:'#d8cfb8',roughness:.25,emissive:'#3f9a2a',emissiveIntensity:0});add(bowl,new THREE.LatheGeometry([[0,0],[.15,0],[.17,.03],[.33,.10],[.44,.24],[.46,.30],[.42,.30],[.38,.22],[.2,.10],[0,.08]].map(a=>new THREE.Vector2(...a)),40),mat('wood','#8a5a34'));{const q=new THREE.Mesh(new THREE.CircleGeometry(.405,36),lq);q.rotation.x=-PI/2;q.position.y=.245;bowl.add(q);add(bowl,ring(.445,.016,6,40),mat('metal','#b08a4c'),0,.30,0,PI/2);}
 const drop=add(bowl,ball(.05,14,10),new THREE.MeshStandardMaterial({color:'#4faa2e',emissive:'#4faa2e',emissiveIntensity:1.2}));
 // қара бұлғын тон: кереге ағашқа ілінген
 const coat=grp(g);{const dk=mat('hide','#1d1613',{bump:.8,lift:.10}),pl=mat('pole','#8a6a48');add(coat,new THREE.LatheGeometry([[.0,1.52],[.12,1.50],[.30,1.42],[.33,1.2],[.34,.9],[.42,.45],[.50,.12],[.46,.10],[0,.12]].map(a=>new THREE.Vector2(...a)),28),dk).scale.set(1.08,1,.62);for(const s of [-1,1]){const q=grp(coat,s*.30,1.40,0);q.rotation.z=s*1.18;add(q,cyl(.13,.17,.74,16),dk,0,-.36,0);const f=new THREE.Mesh(strands(900,(i,a,b,v)=>{const u=a*2*PI;return {p:[C(u)*.165,-.72+.10*b,S(u)*.165],d:[C(u),-.4,S(u)],l:.06+.04*v,g:.3,w:.007};},'#3a2c24',3),mat('hair','#fff'));q.add(f);}
  const f=new THREE.Mesh(strands(5200,(i,a,b,v)=>{const u=a*2*PI,y=.14+1.26*b,r=y<.9?.50-.18*(y-.14)/.76:.335;return {p:[C(u)*r*1.08,y,S(u)*r*.62],d:[C(u)*.7,-1,S(u)*.7],l:.07+.05*v,g:.25,w:.007};},'#2a1f1a',3),mat('hair','#fff'));coat.add(f);const c=new THREE.Mesh(strands(1800,(i,a,b,v)=>{const u=a*2*PI,e=b*2*PI;return {p:[C(u)*(.15+.05*C(e)),1.50+.06*S(e),S(u)*(.12+.05*C(e))],d:[C(u)*C(e)+.2*C(u),S(e),S(u)*C(e)+.2*S(u)],l:.06+.03*v,g:.2,w:.007};},'#4a382e',3),mat('hair','#fff'));coat.add(c);add(coat,box(.05,1.22,.012),mat('cloth','#b8862e',{lift:.3}),.02,.80,-.265,.06);add(coat,cyl(.025,.03,.3,8),pl,0,.05,0);}
 // ---- кадр ----
 return {t,w,sc,FIN,fs,J,army:(T,o)=>{},update(T,o){for(const q of hide)q.visible=false;for(const q of [...cA,...HR,...th])q.visible=false;cg.visible=false;up.forEach(f=>f(T));RT.forEach(f=>f(T));wool.visible=false;tF.rotation.order='YXZ';
  const DB=W(P2.DB),Q=W(P2.Q),TT=W(P2.TT),TC=W(P2.TC),FR=W(P2.FR),BL=W(P2.BL),TG=W(P2.TG),MT=W(P2.MT);let foc=null;
  // 2: туған жер
  if(T<sc('s03')-.2&&T>s2('Делүн')){const k=pop(T,s2('Делүн')+.2);if(k>0){place(oF,DB[0]-.05,DB[1]+.36,PI+.2,k);place(kF[2],DB[0]+.07,DB[1]+.40,PI-.2,k);}}
  // 3: Есукей мен Темүжін шығысқа
  if(T>=sc('s03')-.2&&T<sc('s04')-.1){const n=w('s03','Есукей',1);foc=go(yes,J.out,T,t.o0,t.o1,{side:-.7});go(tem,J.out,T,t.o0,t.o1,{off:.5,side:.8,k:.78});const k=pop(T,w('s03','Дей-Шешен')-.3);if(k>0)place(dF,Q[0]-.12,Q[1]+.26,PI*.5+.2,k);const b=pop(T,w('s03','қызы')-.2);if(b>0)place(bF,Q[0]+.06,Q[1]+.40,PI*.62,b*.82);}
  // 4: дастарқан
  FE.visible=T>sc('s04')&&T<t.h0+4;const fk=pop(T,sc('s04')+.3,t.h0+3);FE.scale.setScalar(Math.max(.001,fk*fs.v/.15*.95));
  if(T>=sc('s04')-.1&&T<t.m0){if(T<t.y1+.9)foc=go(yes,J.yb,T,t.y0+.2,t.y1);else if(T<t.h0){const e=J.yb.at(J.yb.len);place(empty,e.x+.12,e.z+.16,e.ry);horseLegs(empty,0,'walk',{ground:false,m:.35});const k=pop(T,t.y1+.9);place(yF,TT[0]+.02,TT[1]+.40,0,k*.98);yF.position.y=-.01;}
   else if(T<w('s04','көз')-.1)foc=go(yes,J.yh,T,t.h0,t.h1);else {const e=J.yh.at(J.yh.len);place(empty,e.x,e.z,e.ry);horseLegs(empty,0,'walk',{ground:false,m:.35});empty.userData.b.rotation.x=.05;}
   if(T<w('s04','көз')-1.2===false&&T<t.m0){}}
  const bk0=pop(T,w('s04','асына')-.8,t.h0-.35);bowl.visible=bk0>0;bowl.scale.setScalar(Math.max(.001,bk0*fs.v/.15*.80));bowl.position.set(TT[0]-.72,.05+.015*S(T*2),TT[1]+.36);bowl.rotation.y=T*.5;{const d=w('s04','асына')-.35,u=p(T,d,d+.45);drop.visible=u<1;drop.position.set(0,lerp(1.05,.26,u*u),0);lq.emissiveIntensity=.12*E(T,d+.4,d+1.4);lq.color.set('#d8cfb8').lerp(new THREE.Color('#3c5a1e'),E(T,d+.4,d+1.4));}
  // 5: елге қайту, ауылдың көшуі
  if(T>=t.m0-.05&&T<sc('s06')){const m=t.m0+1.2;if(T<m){place(tF,Q[0]-.12,Q[1]+.30,PI*.6,.8);}else if(T<t.b1+1.2){foc=go(tem,J.tb,T,m,t.b1,{k:.82});go(msg,J.tb,T,m,t.b1,{off:2.6,side:.5});}
   const k=pop(T,sc('s05')+.3);if(k>0){place(oF,DB[0]-.12,DB[1]+.40,PI*.9,k);kF.forEach((q,i)=>place(q,DB[0]+.10+.13*i,DB[1]+.46+.05*(i%2),PI+.25*(i-1.5),k));if(T>=t.b1+1.2)place(tF,DB[0]+.02,DB[1]+.36,PI,.78);}
   if(T>t.l0)cA.forEach((c,i)=>crt(c,J.ty,T,t.l0,t.l1+2.5,{off:i*6.5}));}
  // 6: орман, тұтқын
  if(T>=sc('s06')&&T<sc('s07')-.2){place(oF,DB[0]-.12,DB[1]+.40,PI*.9,1);kF.forEach((q,i)=>place(q,DB[0]+.10+.13*i,DB[1]+.46+.05*(i%2),PI+.25*(i-1.5),1));
   if(T<t.f0)place(tF,DB[0]+.02,DB[1]+.36,PI,.9);else if(T<t.f1){const s=ease(p(T,t.f0,t.f1))*J.fr.len,u=J.fr.at(s);place(tF,u.x,u.z,u.ry,.92,NY+.02*Math.abs(S(T*11)));foc=u;}
   else if(T<t.c0){const s=E(T,w('s06','Ақыры')+.6,t.c0-.3),u=[lerp(FR[0]+.03,FR[0]+.42,s),lerp(FR[1]+.03,FR[1]+.62,s)];place(tF,u[0],u[1],PI-.6,.95,.012);}
   else if(T<t.c1){const s=lerp(0,J.cp.len,ease(p(T,t.c0+.3,t.c1)))+(1-ease(p(T,t.c0+.3,t.c1)))*cpL()*.62-4.4*fs.v,u=J.cp.at(Math.max(0,s));place(tF,u.x,u.z,u.ry,1,NY);cg.visible=true;foc=u;}
   else{cg.visible=true;const a=w('s06','әр')-.2,n=clamp(Math.floor((T-a)/.95),0,4),f=clamp((T-a)/.95-n),CL=cTC.userData.L,h=[0,2,1,3,0,2].map(i=>[CL[i].x+.04,CL[i].z+.36]),q=ease(f*1.6),x=lerp(h[n][0],h[n+1][0],q),z=lerp(h[n][1],h[n+1][1],q);place(tF,TC[0]+x,TC[1]+z,PI,1.05,.05*S(PI*clamp(f*1.6)));}}
  // 7: қашу, өзен, Сорқан-Шира
  if(T>=sc('s07')-.2&&T<t.u0+.2){const a=w('s07','ұрып'),b=w('s07','қараңғыға')-.1,c=w('s07','суға')+.2,d=w('s07','Қайта')-.1,e=w('s07','жүн')-.2,rv=RV,yh=[TC[0]+cTC.userData.L[0].x,TC[1]+cTC.userData.L[0].z];
   if(T<c+.2){place(gF,TC[0]-.02,TC[1]+.16,-PI*.5,1);gF.rotation.z=-1.45*E(T,a,a+.4);gF.position.y=.03*E(T,a,a+.4);}
   if(T<d){const u=E(T,b,c),z=E(T,c,c+.7);place(tF,lerp(TC[0]-.22,rv[0],u),lerp(TC[1]+.12,rv[1],u),PI*.55,1,.03*Math.abs(S(T*10))*(u>0&&u<1?1:0));cg.visible=true;if(z>0){tF.rotation.set(-1.45*z,PI*.55,0);tF.position.y=lerp(0,-.012,z);tF.position.x+=.11*z;}if(T>a-.3&&T<a+.5)tF.rotation.y+=.9*S(PI*p(T,a-.3,a+.5));}
   else if(T<e){place(tF,yh[0]+.16,yh[1]+.36,PI-.3,1);cg.visible=T<w('s07','отқа');}
   const k=pop(T,w('s07','Сорқан-Шира')-.3);if(k>0){const u=E(T,d-.5,d+.4);place(sF,lerp(rv[0]+.34,yh[0]-.10,u),lerp(rv[1]+.26,yh[1]+.40,u),lerp(PI*.35,PI+.3,u),k);}
   if(T>=e-.4){place(cA[0],yh[0]+.10,yh[1]+.62,PI*.5,.62*pop(T,e-.4),0);cA[0].userData.go(0,T);wool.visible=true;}}
  // 8: отбасы, Көк көл, сегіз ат
  if(T>=t.u0+.2&&T<sc('s09')){const a=w('s08','ұрылар')-.3,b=w('s08','Боорчу')-.4,c=w('s08','Екеуі')-.1,d=w('s08','алады',1)+.3;
   if(T<w('s08','көшіп')){place(oF,DB[0]-.12,DB[1]+.40,PI*.9,1);kF.forEach((q,i)=>place(q,DB[0]+.10+.13*i,DB[1]+.46+.05*(i%2),PI+.25*(i-1.5),1));}else{const k=pop(T,t.g1-.4);if(k>0){place(oF,BL[0]-.25,BL[1]+.36,PI*.9,k);kF.forEach((q,i)=>place(q,BL[0]-.08+.13*i,BL[1]+.42+.05*(i%2),PI+.25*(i-1.5),k));}}
   if(T<t.g0-.1)foc=go(tem,J.up,T,t.u0,t.u1);else if(T<b-2.6)foc=go(tem,J.bl,T,t.g0,t.g1);
   const E1=x=>E(x,a,b),ret=x=>E(x,c,d+1.6),hs=x=>x<c?lerp(.10,.90,E1(x)):lerp(.90,.10,ret(x)),dr=T<c?1:-1;
   if(T>t.g1-.2)HR.forEach((h,i)=>{const [x,o]=row(i,3),k=pop(T,t.g1-.2),s=clamp(hs(T)*J.hs.len+(4-o)*fs.v*.8,0,J.hs.len),sp=Math.abs(hs(T+.05)-hs(T-.05))*J.hs.len/.1,u=J.hs.at(s),idle=T<a?1:0;place(h,u.x+C(u.ry)*x*fs.v*1.2,u.z-S(u.ry)*x*fs.v*1.2,u.ry+(dr<0?PI*E(T,c-.1,c+.5):0)+idle*(rnd(i)*2-1),k*.95,NY);GA(h,s*dr+i*.1,sp);});
   if(T>a-.6&&T<c+.8)th.forEach((r,i)=>{const s=clamp(hs(T)*J.hs.len-(4+2*i)*fs.v,0,99),sp=(hs(T+.05)-hs(T-.05))*J.hs.len/.1,u=J.hs.at(s),k=pop(T,a-.6,c+.2);if(k<=0)return;const f=E(T,c-.3,c+.8);place(r,u.x+C(u.ry)*(i?1.6:-1.6)*fs.v,u.z-S(u.ry)*(i?1.6:-1.6)*fs.v+(i?.5:-.6)*f,u.ry,k,NY);GA(r,s,Math.max(sp,f*.8));});
   if(T>=b-2.6){const f=x=>x<c?lerp(0,.80,E(x,b-2.2,c)):lerp(.80,.02,ret(x)),s=f(T)*J.hs.len,sp=Math.abs(f(T+.05)-f(T-.05))*J.hs.len/.1,u=J.hs.at(s),q=dr<0?PI*E(T,c,c+.6):0;place(tem,u.x-C(u.ry)*.8*fs.v,u.z+S(u.ry)*.8*fs.v,u.ry+q,1,NY);GA(tem,s*dr,sp);foc=u;const k=pop(T,b);if(k>0){place(boo,u.x+C(u.ry)*1.0*fs.v,u.z-S(u.ry)*1.0*fs.v,u.ry+q,k,NY);GA(boo,s*dr+.1,sp);}}}
  // 9: Бөрте, тон, Тоғрыл
  if(T>=sc('s09')&&T<sc('s10')-.1){if(T<t.x0-.15){foc=go(tem,J.ker,T,t.k0,t.k1);const k=pop(T,t.k1-1);if(k>0){place(dF,Q[0]-.20,Q[1]+.34,PI*.62,k);place(bB,Q[0]+.02,Q[1]+.42,PI*.7,k);}}else{foc=go(tem,J.tg,T,t.x0,t.x1);const k=pop(T,w('s09','Тоғрыл')-1.2);if(k>0)place(hF,TG[0]+.14,TG[1]+.44,-PI*.35+PI*.0+PI,k);}}
  {const a=pop(T,w('s09','Бөртенің')-.2,t.x0-.4),b=pop(T,t.x1-.2,w('s09','Риза')+.6),k=Math.max(a,b);coat.visible=k>0;if(k>0){const q=a>0?[Q[0]+.44,Q[1]+.42]:[TG[0]+.44,TG[1]+.42];coat.position.set(q[0],.01,q[1]);coat.rotation.y=.25*S(T*.9);coat.scale.setScalar(k*fs.v*1.55);}}
  // 10: меркіт шабуылы
  if(T>=sc('s10')-.1&&T<sc('s11')-.1){if(T<t.e0)place(tF,BL[0]+.05,BL[1]+.40,PI,pop(T,sc('s10')-.1));else if(T<t.e1+.05)foc=go(tem,J.bk,T,t.e0,t.e1);else{place(tF,bk[0]+.16,bk[1]+.30,PI,1,.36);}
   const m=t.z0-.5;if(T<w('s10','Ал')-.1)place(bB,BL[0]-.12,BL[1]+.42,PI,pop(T,sc('s10')+.1));else if(T<m){place(cA[1],BL[0]-.30,BL[1]+.40,PI*.5,.62*pop(T,w('s10','Ал')-.3),0);cA[1].userData.go(0,T);}else crt(cA[1],J.mb,T,m,t.z1,{off:3.5});}
  // 11: көмек, қырық мың
  if(T>=sc('s11')-.1&&T<sc('s12')){if(T<t.a0+1.6)foc=go(tem,J.tg2,T,sc('s11')-.2,t.a0+.4);else if(T<t.n0)go(tem,J.a1,T,t.a0+.6,t.a1,{off:-1.8});else foc=go(tem,J.nn,T,t.n0,t.n1+.6,{off:-2.2});if(T>sc('s11')&&T<t.a0+3.5)place(hF,TG[0]+.14,TG[1]+.44,PI*.65,1);}
  // 12: қауышу
  if(T>=sc('s12')&&T<FIN){const a=t.q0+1.2,b=t.q1-1.5;foc=go(tem,J.mt,T,a,b);cA.forEach((c,i)=>{if(i<2)crt(c,J.fl,T,t.n1+.6,t.q1+2,{off:8+i*7,side:i?1.6:-1.4});});const k=pop(T,w('s12','арбадан')-.8);if(k>0){const e=J.mt.at(J.mt.len),u=E(T,w('s12','арбадан')-.2,w('s12','жармасады')+.2);place(cA[2],MT[0]+.75,MT[1]-.30,PI*.35,.62*k,0);cA[2].userData.go(0,T);place(bB,lerp(MT[0]+.58,e.x+.09,u),lerp(MT[1]-.18,e.z-.10,u),lerp(PI*.6,PI*.72,u),k,.012*Math.abs(S(T*9))*(u>0&&u<1?1:0));}}
  // 13: қорытынды
  if(T>=FIN){const e=J.mt.at(J.mt.len);place(tem,DB[0]+.05,DB[1]+.5,PI*.6,pop(T,w('s13','Бірақ')-.2));horseLegs(tem,0,'walk',{ground:false,m:.35});}
  HG.scale.setScalar(fs.v);H4.put(i=>army(i%4,Math.floor(i/4),T));
  fl.update(T);const L=FL.map(f=>f(T)).filter(a=>a[2]>.01).sort((a,b)=>b[2]-a[2]||a[3]-b[3]);o.PL.forEach((l,i)=>{const a=L[i];if(!a)return;l.position.set(a[0],.30,a[1]+.06);l.color.set('#ffa850');l.distance=3.2;l.decay=1.5;l.intensity=(.45+.55*o.n)*a[2]*(1+.06*S(T*7+i*2)+.04*S(T*11.3+i));});
  if(T>w('s12','арбадан')-1.5&&T<FIN){const l=o.PL[2];l.position.set(MT[0]-.1,1.1,MT[1]+.5);l.color.set('#a9c4ff');l.distance=3.5;l.intensity=1.7*E(T,w('s12','арбадан')-1.4,w('s12','Екеуі'))*(1-E(T,sc('s13')-1,FIN));}
  return foc;}};}
