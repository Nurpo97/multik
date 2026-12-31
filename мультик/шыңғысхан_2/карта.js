// 2-БӨЛІМ КАРТАСЫ: теріге салынған үлкен карта. Өзен, көл — ашық деректен (Natural Earth, OpenStreetMap). 1° ендік = 3 бірлік.
import * as THREE from 'three';
import {rnd,lerp,clamp,ease} from '../../lib/mult.js';
import {mat,tex} from '../делүн_болдақ_3d/материал.js';
export const LO=[100,121.6],LA=[44.6,52.9],K=3,KX=K*.67,PX=430,W=(LO[1]-LO[0])*KX,H=(LA[1]-LA[0])*K;
export const at=(l,b)=>[(l-(LO[0]+LO[1])/2)*KX,((LA[0]+LA[1])/2-b)*K];
// жол: ендік-бойлық нүктелерінен өтетін жатық қисық; at(s) — басынан s қашықтықтағы орын мен бағыт
export function path(L,tight=.5){const c=new THREE.CatmullRomCurve3(L.map(p=>{const [x,z]=at(...p);return new THREE.Vector3(x,0,z);}),false,'centripetal',tight),n=Math.max(60,L.length*14);c.arcLengthDivisions=n*3;const Q=c.getSpacedPoints(n),len=c.getLength(),d=len/n;
 return {Q,len,n,d,at(s){const u=clamp(s/len)*n,i=Math.min(n-1,Math.floor(u)),f=u-i,a=Q[i],b=Q[i+1],p=Q[Math.max(0,i-2)],q=Q[Math.min(n,i+3)];return {x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),ry:Math.atan2(p.x-q.x,p.z-q.z)};}};}
// таспа: ортаңғы сызық + көлденең бағыт, ені шейдерде беріледі
export function ribbon(P,w0=null){const pos=[],nr=[],uv=[],ix=[],n=P.length-1;let s=0;for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;if(i)s+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);const w=w0?w0(i/n):1;for(const q of [-1,1]){pos.push(P[i].x,0,P[i].z);nr.push(-dz/l*q*w,0,dx/l*q*w);uv.push(s,q);}if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('nr',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return {g,len:s};}
const TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n',VS='uniform float uW,uY;attribute vec3 nr;varying vec2 v;void main(){v=uv;vec4 p=vec4(position+nr*uW+vec3(0.,uY,0.),1.);gl_Position=projectionMatrix*modelViewMatrix*p;}';
export function route(g,P,col){const {g:q,len}=ribbon(P.Q),u={uW:{value:.05},uY:{value:.075},k:{value:0},o:{value:1},c:{value:new THREE.Color(col)},T:{value:0}};const m=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:u,vertexShader:VS,
  fragmentShader:'uniform float k,o,uW,T;uniform vec3 c;varying vec2 v;void main(){if(v.x>k)discard;float e=1.-smoothstep(.62,.95,abs(v.y)),ed=smoothstep(.45,.75,abs(v.y)),h=exp(-(k-v.x)*1.6)*step(.001,k),w=.5+.5*sin(v.x*7.-T*5.);gl_FragColor=vec4(mix(c*(1.05+.22*w+.55*h),c*.30,ed),e*o);'+TM+'}'}));m.frustumCulled=false;m.renderOrder=4;g.add(m);return {P,u,len,m,set(k,o=1){u.k.value=k*len;u.o.value=o;m.visible=k>0&&o>.01;}};}
export async function makeMap(scene){const geo=await (await fetch(new URL('./geo.json',import.meta.url))).json(),g=new THREE.Group();scene.add(g);
 const c=document.createElement('canvas');c.width=Math.round(W/K*PX);c.height=Math.round(H/K*PX);const x=c.getContext('2d'),X=l=>(l-LO[0])/(LO[1]-LO[0])*c.width,Y=b=>(LA[1]-b)/(LA[1]-LA[0])*c.height;
 x.fillStyle='#dcbd8e';x.fillRect(0,0,c.width,c.height);x.globalAlpha=.55;x.globalCompositeOperation='multiply';{const t=tex('hide').map.image,s=1000;for(let i=0;i<c.width;i+=s)for(let j=0;j<c.height;j+=s)x.drawImage(t,i,j,s,s);}x.globalCompositeOperation='source-over';x.globalAlpha=1;
 for(let i=0;i<320;i++){const r=90+420*rnd(i+.3),px=rnd(i+.1)*c.width,py=rnd(i+.7)*c.height,q=x.createRadialGradient(px,py,0,px,py,r),d=i%3?'120,78,40':'250,226,180';q.addColorStop(0,`rgba(${d},.11)`);q.addColorStop(1,`rgba(${d},0)`);x.fillStyle=q;x.fillRect(px-r,py-r,2*r,2*r);}
 // солтүстік орманды, оңтүстік құмды: жұмсақ реңк
 {const q=x.createLinearGradient(0,0,0,c.height);q.addColorStop(0,'rgba(70,92,52,.42)');q.addColorStop(.42,'rgba(110,112,58,.20)');q.addColorStop(.7,'rgba(160,120,60,0)');q.addColorStop(1,'rgba(206,150,84,.30)');x.fillStyle=q;x.fillRect(0,0,c.width,c.height);}
 // ескі карта тәсілі: ұсақ төбе белгілері
 x.strokeStyle='rgba(96,62,34,.42)';x.lineWidth=5;x.lineCap='round';for(let i=0;i<260;i++){const l=lerp(LO[0]+.6,LO[1]-.6,rnd(i+.21)),b=lerp(LA[0]+.6,LA[1]-.5,rnd(i+.57)),e=Math.exp(-(((l-107.8)/3.4)**2)-(((b-49.3)/1.3)**2));if(rnd(i+.9)>.16+.8*e)continue;const px=X(l),py=Y(b),r=22+26*rnd(i+.4);x.beginPath();x.moveTo(px-r,py);x.quadraticCurveTo(px-r*.2,py-r*1.5,px+r*.25,py-r*.55);x.quadraticCurveTo(px+r*.7,py-r*.6,px+r,py);x.stroke();}
 const line=(p,w,q)=>{x.strokeStyle=q;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach(([l,b],i)=>i?x.lineTo(X(l),Y(b)):x.moveTo(X(l),Y(b)));x.stroke();};
 const RW={Onon:1.25,Herlen:1.2,Tuul:.95,Selenga:1.25,Orhon:1,Argun:1,Ingoda:.9,Shilka:1.1,Hailar:.8,Ideriyn:.7,Angara:1.2};
 for(const n in geo.r){line(geo.r[n],34*RW[n],'rgba(74,92,48,.35)');line(geo.r[n],25*RW[n],'rgba(236,214,166,.75)');}
 for(const [n,P] of geo.l){x.beginPath();P.forEach(([l,b],i)=>i?x.lineTo(X(l),Y(b)):x.moveTo(X(l),Y(b)));x.closePath();x.strokeStyle='#ecd6a6';x.lineWidth=16;x.stroke();x.fillStyle='#2d7396';x.fill();}
 {const [l,b]=[109.32,48.06];x.beginPath();x.ellipse(X(l),Y(b),30,20,.3,0,7);x.strokeStyle='#ecd6a6';x.lineWidth=11;x.stroke();x.fillStyle='#2f7fae';x.fill();}
 {x.strokeStyle='#7a4a26';x.lineWidth=26;x.strokeRect(80,80,c.width-160,c.height-160);x.lineWidth=8;x.strokeRect(122,122,c.width-244,c.height-244);}
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;const pg=new THREE.PlaneGeometry(W,H,130,60);pg.rotateX(-Math.PI/2);{const P=pg.attributes.position;for(let i=0;i<P.count;i++){const e=Math.max(Math.abs(P.getX(i))-(W/2-1.2),Math.abs(P.getZ(i))-(H/2-1.2),0)/1.2;P.setY(i,.45*e*e*rnd(Math.round(P.getX(i)*.8)*.3+Math.round(P.getZ(i)*.8)));}pg.computeVertexNormals();}
 const o=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:T,roughness:.92,side:2}));o.receiveShadow=true;g.add(o);
 const tb=new THREE.Mesh(new THREE.PlaneGeometry(170,130),mat('felt','#5d4032',{u:85,v:65}));tb.rotation.x=-Math.PI/2;tb.position.y=-.03;tb.receiveShadow=true;g.add(tb);
 // тірі өзен: ағыс бастауынан сағасына қарай жылжиды
 const uT={value:0},uN={value:0},riv={};for(const n in geo.r){const Q=geo.r[n].map(p=>{const [a,b]=at(...p);return new THREE.Vector3(a,0,b);}),cv=new THREE.CatmullRomCurve3(Q,false,'centripetal'),pts=[];for(let i=0;i<Q.length-1;i++)for(let j=0;j<4;j++)pts.push(cv.getPoint((i+j/4)/(Q.length-1)));pts.push(Q[Q.length-1]);
  const {g:q}=ribbon(pts,u=>RW[n]*(.45+.55*Math.min(1,u*3)));const m=new THREE.Mesh(q,new THREE.ShaderMaterial({side:2,uniforms:{uW:{value:.058},uY:{value:.022},uT,uN},vertexShader:VS,fragmentShader:`uniform float uT,uN;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float e=1.-v.y*v.y,a=n(vec2(v.x*5.-uT*1.1,v.y*2.6)),b=n(vec2(v.x*13.-uT*1.9,v.y*5.+7.)),s=smoothstep(.62,.86,a*.62+b*.38);vec3 c=mix(vec3(.10,.27,.36),vec3(.045,.19,.33),e)+s*vec3(.30,.40,.42)*e;c*=mix(1.,.34,uN);gl_FragColor=vec4(c,1.);${TM}}`}));m.frustumCulled=false;m.renderOrder=1;g.add(m);riv[n]=geo.r[n];}
 return {g,riv,update(t,n){uT.value=t;uN.value=n;}};}
// өзен бойымен жүретін жол: a..b бойлықтары арасы, d — жағадан қашықтығы (бірлік)
export function along(R,a,b,d=.22){const nr=(l)=>{let k=0,m=1e9;R.forEach((p,i)=>{const e=Math.hypot((p[0]-l[0])*.67,p[1]-l[1]);if(e<m){m=e;k=i;}});return k;},i=nr(a),j=nr(b),s=i<j?R.slice(i,j+1):R.slice(j,i+1).reverse(),o=[];
 // жатық болуы үшін сирек нүкте мен орташалау
 const st=Math.max(1,Math.round(s.length/9)),q=[];for(let k=0;k<s.length;k+=st){let x=0,y=0,c=0;for(let e=-st;e<=st;e++){const p=s[clamp(k+e,0,s.length-1)];x+=p[0];y+=p[1];c++;}q.push([x/c,y/c]);}
 for(let k=0;k<q.length;k++){const A=q[Math.max(0,k-1)],B=q[Math.min(q.length-1,k+1)],dx=(B[0]-A[0])*.67,dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;o.push([q[k][0]+dy/l*d/K/.67,q[k][1]-dx/l*d/K]);}return o;}
