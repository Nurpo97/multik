// Ауыл: үй, қоршау, ағаш, бағана (инстансинг), жер, жол, тау, аспан
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {rnd,clamp,ease,lerp} from '../../lib/mult.js';import * as T from './tex.js';import {M,mesh,yurt} from './truck.js';
const B=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),PI=Math.PI;
const ni=g=>{const n=g.index?g.toNonIndexed():g;for(const k in n.attributes)if(!['position','normal','uv'].includes(k))n.deleteAttribute(k);return n;},mg=a=>mergeGeometries(a.map(ni));
const prism=(w,h,d,y)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,y,-d/2);return g;};
const slab=(hw,h,d,y,th)=>{const s=new THREE.Shape();s.moveTo(-hw,0);s.lineTo(0,h);s.lineTo(hw,0);s.lineTo(hw,th);s.quadraticCurveTo(hw*.5,h*.5+th*1.25,0,h+th);s.quadraticCurveTo(-hw*.5,h*.5+th*1.25,-hw,th);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,y,-d/2);return g;};
const Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),SC=new THREE.Vector3(),MX=new THREE.Matrix4();
export const LEN=420,Z0=70;
export function world(S){const W={};const CH=60,groups=[];
 // инстанс жиыны: ұзындық бойынша бөлінген, камерадан тыс бөлігі салынбайды
 function inst(geo,mat,items,{cast=true,min=1,recv=true}={}){const by={};items.forEach(o=>(by[Math.floor((Z0-o.z)/CH)]??=[]).push(o));for(const k in by){const a=by[k],m=new THREE.InstancedMesh(geo,mat,a.length);m.castShadow=cast;m.receiveShadow=recv;a.forEach((o,i)=>{put(m,i,o,1);if(o.c)m.setColorAt(i,o.c);});m.computeBoundingSphere();m.boundingSphere.radius+=4;S.add(m);groups.push({m,a,min,zc:Z0-(+k+.5)*CH});}}
 function put(m,i,o,k){E.set(0,o.r||0,0);MX.compose(V.set(o.x,o.y||0,o.z),Q.setFromEuler(E),SC.set(o.s*k||1e-4,(o.sy||o.s)*k||1e-4,o.s*k||1e-4));m.setMatrixAt(i,MX);}
 const pal=a=>a.map(c=>new THREE.Color(c)),wallC=pal(['#f1ece2','#d9e6ee','#f0d9a8','#cfe0cf','#eac9b4','#e6e6ea']),roofC=pal(['#2f6b52','#8c2f2a','#35608f','#5b4a42','#3f7f8a']),frC=pal(['#2f6fc4','#2b8a6b','#ffffff','#3b7fd0']);
 const houses=[];let n=1;for(let r=0;r<5;r++)for(let z=Z0;z>Z0-LEN;z-=9.2)for(const k of [-1,1]){n++;const s=.92+rnd(n)*.3;houses.push({x:k*(16+r*13.5+rnd(n+.3)*2.5),z:z+(rnd(n+.7)-.5)*2.4+(r%2)*4,y:.25,s,sy:s*(.92+rnd(n+.1)*.2),r:k*-PI/2+(rnd(n+.5)-.5)*.3,n,row:r,k});}
 W.count=houses.length;const col=p=>houses.map(h=>({...h,c:p[Math.floor(rnd(h.n*3.1+p.length)*p.length)]}));
 const PL=T.tex(T.plaster,{rx:.25,ry:.25}),PB=T.tex(T.plaster,{srgb:false,rx:.25,ry:.25}),SN=T.tex(T.snowT,{rx:.3,ry:.3});
 const boxUV=g=>{const p=g.attributes.position,u=g.attributes.uv,q=g.attributes.normal;for(let i=0;i<p.count;i++)u.setXY(i,Math.abs(q.getX(i))>.5?p.getZ(i):p.getX(i),p.getY(i));return g;};
 const snowM=M({color:'#f4f7fc'},{color:'#ffffff',map:SN,roughness:.9});
 // үй: алды +z
 const wall=boxUV(mg([B(6.4,2.7,5,0,1.35,0),prism(5,1.75,6.3,0).rotateY(PI/2).translate(0,2.7,0)]));
 inst(wall,M({color:'#ffffff'},{map:PL,bumpMap:PB,bumpScale:2.5,roughness:.95}),col(wallC));
 inst(mg([slab(3,2.05,6.9,2.38,.14).rotateY(PI/2)]),M({color:'#ffffff'},{roughness:.55,metalness:.15}),col(roofC));
 inst(mg([slab(2.92,2,6.7,2.55,.26).rotateY(PI/2),B(.86,.13,.86,1.7,5.33,-.7),B(6.4,.12,.4,0,.1,2.75),B(1.2,.1,.24,-1.9,1.1,2.6),B(1.2,.1,.24,1.9,1.1,2.6)]),snowM,houses);
 inst(boxUV(B(.7,1.7,.7,1.7,4.45,-.7)),M({color:'#a5543c'},{color:'#ffffff',map:T.tex(T.brick,{rx:1.2,ry:1.2}),roughness:.95}),houses.filter(h=>h.row<4),{cast:false});
 const fr=[],gl=[];for(const x of [-1.9,1.9]){fr.push(B(1.3,.12,.12,x,2.2,2.53),B(1.3,.12,.12,x,1.02,2.53),B(.12,1.3,.12,x-.6,1.6,2.53),B(.12,1.3,.12,x+.6,1.6,2.53),B(.06,1.1,.08,x,1.6,2.54),B(1.1,.06,.08,x,1.85,2.54),B(.3,1.25,.05,x-.82,1.6,2.53),B(.3,1.25,.05,x+.82,1.6,2.53));gl.push(new THREE.PlaneGeometry(1.1,1.1).translate(x,1.6,2.515));}fr.push(B(1.1,2,.08,0,1.05,2.52));for(const k of [-1,1]){gl.push(new THREE.PlaneGeometry(1,1).rotateY(k*PI/2).translate(k*3.215,1.6,.3));fr.push(B(.1,.1,1.2,k*3.23,2.15,.3),B(.1,.1,1.2,k*3.23,1.05,.3),B(.1,1.2,.1,k*3.23,1.6,.85),B(.1,1.2,.1,k*3.23,1.6,-.25),B(.08,1,.05,k*3.23,1.6,.3));}
 inst(mg(fr),M({color:'#ffffff'},{roughness:.6}),col(frC),{cast:false});
 inst(mg(gl),M({color:'#5b7488',emissive:'#ffb04c'},{color:'#22303c',roughness:.08,metalness:.3},2.4),houses,{cast:false,recv:false});
 // терезеден қарға түскен жарық
 const gm=new THREE.MeshBasicMaterial({map:T.tex(T.glow),color:'#ff8a2a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55});W.pools=[];{const h=houses.filter(h=>h.row<3);const m0=groups.length;inst(mg([-1.9,1.9].map(x=>new THREE.PlaneGeometry(3.2,5).rotateX(-PI/2).translate(x,.17,4.6))),gm,h,{cast:false,min:4,recv:false});W.pools=groups.slice(m0).map(g=>g.m);}
 // қоршау
 const fe=[];for(let i=0;i<9;i++){fe.push(B(.11,.95,.05,-1.2+i*.3,.5,0));}fe.push(B(2.7,.09,.05,0,.32,-.05),B(2.7,.09,.05,0,.74,-.05));const fences=[];for(let z=Z0;z>Z0-LEN;z-=2.7)for(const k of [-1,1]){n++;if(rnd(n)<.1)continue;fences.push({x:k*9.6,z,y:.22,s:1,r:PI/2*k,c:pal(['#4f9bd0','#e8eef2'])[Math.floor(z/27)&1]});}
 inst(mg(fe),M({color:'#ffffff'},{roughness:.8}),fences);const fs=[];for(let i=0;i<9;i++)fs.push(B(.14,.07,.08,-1.2+i*.3,1,0));inst(mg(fs),snowM,fences,{cast:false});
 // терек: жалаңаш бұтақтар
 const po=[new THREE.CylinderGeometry(.05,.19,8.5,6).translate(0,4.25,0)];for(let i=0;i<46;i++){const h=1.5+i*.145,l=2.3*(1-i/62),g=new THREE.CylinderGeometry(.008,.045,l,4);g.translate(0,l/2,0);g.rotateZ(-.34-rnd(i)*.12);g.rotateY(i*2.4);g.translate(0,h,0);po.push(g);}
 const trees=[],firs=[];for(let z=Z0;z>Z0-LEN;z-=6.4)for(const k of [-1,1]){n++;const o={x:k*(11.2+rnd(n+.4)),z:z+rnd(n+.2)*3,y:.2,s:.8+rnd(n+.6)*.4,r:rnd(n)*6};(rnd(n+.9)<.55?trees:firs).push(o);}for(let i=0;i<170;i++){const k=i%2?1:-1;firs.push({x:k*(24+rnd(i+900)*62),z:Z0-rnd(i+400)*LEN,y:.2,s:.9+rnd(i+33)*.7,r:i});}
 inst(mg(po),M({color:'#4a3a30'},{color:'#3a2c24',roughness:.95}),trees);
 const f1=[new THREE.CylinderGeometry(.12,.16,1,6).translate(0,.5,0)],f2=[];for(let i=0;i<7;i++){const y=1.1+i*.62,r=1.45-i*.19;f1.push(new THREE.ConeGeometry(r,1,11).translate(0,y,0));f2.push(new THREE.ConeGeometry(r*.74,.62,11).translate(0,y+.24,0));}
 inst(mg(f1),M({color:'#2f7048'},{color:'#1f4a35',roughness:.95}),firs);inst(mg(f2),snowM,firs,{cast:false});
 // бағана, сым
 const poles=[];for(let z=Z0;z>Z0-LEN;z-=24)poles.push({x:8.4,z,y:.1,s:1,r:0});inst(mg([new THREE.CylinderGeometry(.09,.14,8.2,8).translate(0,4.1,0),B(2,.12,.12,0,7.5,0),...[-.9,-.3,.3,.9].map(x=>B(.07,.18,.07,x,7.65,0))]),M({color:'#5a4838'},{color:'#40332a',roughness:.95}),poles);
 const wires=[];for(let i=0;i<poles.length-1;i++)for(const x of [-.9,-.3,.3,.9]){const a=poles[i].z,p=[];for(let j=0;j<=8;j++){const q=j/8;p.push(new THREE.Vector3(8.4+x,7.8-2.6*q*(1-q),a-24*q));}wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),8,.016,3));}W.wires=mesh(mg(wires),new THREE.MeshStandardMaterial({color:'#15161a'}));W.wires.castShadow=false;S.add(W.wires);
 // аулада тұрған киіз үйлер
 W.yurts=[];for(const [x,z] of [[-13.5,-22],[13,-64],[-13.5,-104],[13.5,-140],[-13.5,-178],[13.5,-206]]){const y=yurt(true,.8);y.position.set(x,.2,z);y.scale.setScalar(1.75);y.rotation.y=x>0?-PI/2:PI/2;S.add(y);W.yurts.push(y);}
 const near=(o)=>W.yurts.some(y=>Math.abs(y.position.x-o.x)<8&&Math.abs(y.position.z-o.z)<5);for(const g of groups)g.a.forEach(o=>{if(near(o)&&Math.abs(o.x)>10.5)o.hide=true;});
 W.smokeSrc=houses.filter(h=>h.row<2&&!near(h)).map(h=>{const v=new THREE.Vector3(1.7,5.4,-.7).multiply(new THREE.Vector3(h.s,h.sy,h.s)).applyAxisAngle(new THREE.Vector3(0,1,0),h.r);return [h.x+v.x,h.y+v.y,h.z+v.z];});
 let key='';W.grow=(k,zc)=>{const q=k>=1?'1':k.toFixed(4)+'|'+zc.toFixed(2);if(q===key)return;key=q;for(const g of groups){g.a.forEach((o,i)=>{const d=Math.hypot(o.x,o.z-zc),e=clamp(k*3.2-d/75);const u=1-e;put(g.m,i,o,o.hide?0:e>=1?1:e<=0?0:1-u*u*u*(1-e*2.2));});g.m.instanceMatrix.needsUpdate=true;}};
 // 0-саты: қарапайым үйлер
 const sg=new THREE.Group(),L=c=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:1,envMapIntensity:.35});const cc=['#d8a63c','#4a90b8','#d6d2c6','#c96a4a','#7da35c'],rc=['#b8323a','#35608f','#2f8a5a'];for(let i=0;i<30;i++){const k=i%2?1:-1,z=Z0-20-Math.floor(i/2)*17,x=k*(14.5+rnd(i)*3);mesh(B(5.5,3,5),L(cc[i%5]),[x,1.6,z],[0,0,0],sg);mesh(new THREE.ConeGeometry(4.6,2.2,4).rotateY(PI/4),L(rc[i%3]),[x,4.2,z],[0,0,0],sg);mesh(new THREE.ConeGeometry(1.3,3.8,6),L('#2f8a4c'),[k*(10.5+rnd(i+5)),2.3,z-8],[0,0,0],sg);}
 const dash=L('#e8e8e8');for(let z=Z0;z>Z0-LEN;z-=5)mesh(B(.2,.02,2.2),dash,[0,.02,z],[0,0,0],sg);S.add(sg);W.simple=sg;W.groups=groups;
 // қар басқан жер: жолдың екі жағы
 W.ground=[];const snowG=M({color:'#eef2f8'},{color:'#ffffff',map:T.tex(T.snowT,{rx:20,ry:90}),bumpMap:T.tex(T.noise,{srgb:false,rx:26,ry:110}),bumpScale:5,roughness:.92});for(const k of [-1,1]){const g=new THREE.PlaneGeometry(150,LEN+120,70,220).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){let u=(p.getX(i)+75)/150;const z=p.getZ(i);u=u*u;const x=u*150,e=ease(x/1.3);p.setXYZ(i,k*(4.35+x+(x<.01?0:Math.sin(z*.6)*.12)),x<.01?-.03:e*(.24+.14*Math.sin(z*.5+x)*Math.sin(x*1.1)*Math.min(1,x/3)+.1*Math.sin(z*1.7)*Math.exp(-x*.6)),z);}if(k<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a;}}g.computeVertexNormals();const m=mesh(g,snowG,[0,0,Z0-LEN/2]);m.castShadow=false;S.add(m);W.ground.push(m);}
 // жол
 const rm=M({color:'#6a6d73'},{color:'#8d9097',map:T.tex(T.asphalt,{rx:1,ry:60}),roughness:.6});W.ru={tR:{value:null},tN:{value:T.tex(T.noise,{srgb:false})},uM:{value:new THREE.Matrix4()},uI:{value:0},uSn:{value:0}};
 rm.onBeforeCompile=s=>{Object.assign(s.uniforms,W.ru);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vR;varying vec3 vW;uniform mat4 uM;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vR=uM*vec4(vW,1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vR;varying vec3 vW;uniform sampler2D tR,tN;uniform float uI,uSn;')
  .replace('#include <map_fragment>',`#include <map_fragment>
   float n1=texture2D(tN,vW.xz*.045).r,n2=texture2D(tN,vW.xz*vec2(.23,.11)+.3).r,edge=smoothstep(2.9,4.5,abs(vW.x));float snow=uSn*smoothstep(.62,.76,n1*.62+n2*.38+edge*.36-.07);diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.42,uI),vec3(.86,.9,.97),snow);`)
  .replace('#include <opaque_fragment>',`if(uI>0.){vec2 w=vec2(texture2D(tN,vW.xz*.7).r-.5,texture2D(tN,vW.zx*.55+.4).r-.5);float dist=length(cameraPosition-vW);vec2 uv=vR.xy/vR.w+w*vec2(.022,.05);vec3 c=vec3(0.);float bl=.004+.012*n2;for(int i=-3;i<=3;i++)c+=texture2D(tR,uv+vec2(float(i)*.0009,float(i)*bl)).rgb*(4.-abs(float(i)))/16.;
   vec3 vd=normalize(cameraPosition-vW);float fr=.3+.7*pow(1.-max(vd.y,0.),3.);float ice=smoothstep(.3,.62,n2*.55+n1*.45);outgoingLight=mix(outgoingLight,c*vec3(.9,.95,1.),uI*fr*mix(.5,.95,ice)*(1.-snow));}\n#include <opaque_fragment>`);};
 W.road=mesh(new THREE.PlaneGeometry(9.4,LEN+120).rotateX(-PI/2),rm,[0,0,Z0-LEN/2]);W.road.castShadow=false;S.add(W.road);
 // тау: бөлек шейдер
 W.mu={sh:{value:new THREE.Color()},li:{value:new THREE.Color()},rk:{value:new THREE.Color()},hz:{value:new THREE.Color()},gl:{value:0},fl:{value:0}};
 {const g=new THREE.PlaneGeometry(1,1,260,26),p=g.attributes.position,fb=(x,y)=>{let a=0,m=1,s=0;for(let o=0;o<6;o++){const f=2**o,X=x*f,Y=y*f,i=Math.floor(X),j=Math.floor(Y);let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const h=(a,b)=>rnd(a*13.7+b*71.3+o*9);const q=lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v);a+=m*(1-Math.abs(q*2-1));s+=m;m*=.5;}return a/s;};
  for(let i=0;i<p.count;i++){const a=(p.getX(i)+.5)*PI*2,k=p.getY(i)+.5,r=300+k*150,x=Math.sin(a)*r,z=-Math.cos(a)*r;const ff=q=>fb(q*4.2+9,k*2+3),sw=ease((a/(PI*2)-.86)/.14),h=Math.pow(k,1.05)*(30+110*Math.pow(lerp(ff(a),ff(a-PI*2),sw),2.1))-6;p.setXYZ(i,x,h,z);}const g2=g.toNonIndexed();g2.computeVertexNormals();g.computeVertexNormals();
  W.mount=new THREE.Mesh(g,new THREE.ShaderMaterial({side:2,uniforms:W.mu,vertexShader:'varying vec3 n,w;void main(){n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 n,w;uniform vec3 sh,li,rk,hz;uniform float gl,fl;void main(){vec3 N=normalize(n);if(fl>.5)N=normalize(cross(dFdx(w),dFdy(w)));if(N.y<0.)N=-N;float d=clamp(dot(N,normalize(vec3(-.75,.35,.3)))*.8+.35,0.,1.);float r=smoothstep(.62,.42,N.y+sin(w.y*.6)*.03);vec3 c=mix(sh,li,d);c=mix(c,rk*(.45+d),r*.75);c+=gl*vec3(1.,.36,.12)*smoothstep(38.,85.,w.y)*smoothstep(.35,.8,d);c=mix(hz,c,smoothstep(-6.,46.,w.y)*.85);gl_FragColor=vec4(c,1.);}`}));W.mount.frustumCulled=false;S.add(W.mount);}
 // аспан
 W.su={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},st:{value:0},cl:{value:0},cc:{value:new THREE.Color()},tN:W.ru.tN};
 W.sky=new THREE.Mesh(new THREE.SphereGeometry(600,48,32),new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:W.su,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 w;uniform vec3 a,b,c,cc;uniform float st,cl;uniform sampler2D tN;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
  void main(){vec3 d=normalize(w);float y=max(d.y,0.);vec3 k=mix(c,b,smoothstep(.02,.24,y));k=mix(k,a,smoothstep(.18,.62,y));vec2 u=d.xz/(d.y+.28);float n=texture2D(tN,u*vec2(.16,.42)).r*.65+texture2D(tN,u*vec2(.5,1.1)+.2).r*.35;float m=smoothstep(.5,.78,n)*smoothstep(.06,.2,y)*(1.-smoothstep(.4,.75,y));k=mix(k,cc,m*cl);
  vec3 g=d*150.;vec3 i=floor(g);float q=h(i);float s=step(.993,q)*smoothstep(.42,.06,length(fract(g)-.5));k+=st*s*(.5+2.2*fract(q*991.))*smoothstep(.2,.45,y)*(1.-m*.8);gl_FragColor=vec4(k,1.);}`}));W.sky.frustumCulled=false;W.sky.renderOrder=-1;S.add(W.sky);
 return W;}
