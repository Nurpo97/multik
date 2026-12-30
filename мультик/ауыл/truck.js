// Жүк көлігі мен киіз үй. Алды -z жаққа қарайды
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import * as T from './tex.js';
export const mats=[];// әр материал: күйі (саты) өзгергенде set(n) шақырылады
export function M(o,o2={},glowLvl=0){const m=new THREE.MeshPhysicalMaterial({roughness:.8,...o});const full={roughness:o.roughness??.8,metalness:o.metalness??0,clearcoat:o.clearcoat??0,...o2};const base=new THREE.Color(o.color??'#fff'),col2=new THREE.Color(o2.color??o.color??'#fff');
 if(!o.clearcoat&&!o2.clearcoat){const s=new THREE.MeshStandardMaterial({roughness:.8,...o});return reg(s,full,base,col2,glowLvl);}return reg(m,full,base,col2,glowLvl);}
function reg(m,full,base,col2,glowLvl){m.dithering=false;const ph=new THREE.Texture();const g=m.emissive.clone();mats.push(n=>{const p=n>=2;m.color.copy(p?col2:base);m.roughness=p?full.roughness:.85;m.metalness=p?full.metalness:0;if('clearcoat' in m)m.clearcoat=p?Math.max(full.clearcoat,.001):.001;
  if(full.map)m.map=p?full.map:white;if(full.bumpMap){m.bumpMap=p?full.bumpMap:white;m.bumpScale=full.bumpScale??1;}m.envMapIntensity=p?1:.35;m.emissiveIntensity=n>=4?glowLvl:0;});return m;}
const white=T.tex(T.cv(4,4,g=>{g.fillStyle='#fff';g.fillRect(0,0,4,4);}));
export const mesh=(g,m,p=[0,0,0],r=[0,0,0],par)=>{const x=new THREE.Mesh(g,m);x.position.set(...p);x.rotation.set(...r);x.castShadow=x.receiveShadow=true;if(par)par.add(x);return x;};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),RB=(w,h,d,r=.08)=>new RoundedBoxGeometry(w,h,d,3,r),CY=(a,b,h,n=24,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o);
const PI=Math.PI;
export function yurt(door=true,rs=1){const g=new THREE.Group();const pts=[];for(let i=0;i<=4;i++)pts.push(new THREE.Vector2(1.16+.03*Math.sin(i/4*PI),i/4*.86));for(let i=1;i<=6;i++){const k=i/6;pts.push(new THREE.Vector2(1.2-(1.2-.3)*k+.1*Math.sin(k*PI),.86+.82*Math.pow(k,.92)));}
 const f=M({color:'#e6ddca',emissive:'#ffffff',emissiveMap:T.tex(T.feltGlow),side:2},{color:'#ffffff',map:FT,bumpMap:FB,bumpScale:3,roughness:1},1.25*rs);mesh(new THREE.LatheGeometry(pts,56),f,[0,0,0],[0,0,0],g);
 const b=M({color:'#8f1a22',emissive:'#ff5a20',emissiveMap:BT,side:2},{color:'#ffffff',map:BT,roughness:.95},.32*rs);mesh(CY(1.215,1.215,.17,56,true),b,[0,.83,0],[0,0,0],g);mesh(CY(1.2,1.21,.07,56,true),b,[0,.12,0],[0,0,0],g);
 const w=M({color:'#6b3a1e'},{color:'#8a5a34',roughness:.7});mesh(new THREE.TorusGeometry(.31,.045,8,40),w,[0,1.7,0],[PI/2,0,0],g);for(let i=0;i<4;i++)for(const k of [0,1]){mesh(new THREE.TorusGeometry(.3,.014,6,20,PI),w,[k?(i-1.5)*.09:0,1.7,k?0:(i-1.5)*.09],[0,k?PI/2:0,0],g).scale.y=.45;}
 const rope=M({color:'#9a7c55'},{roughness:1});for(let i=0;i<12;i++){const a=(i+.5)/12*PI*2,c=new THREE.CatmullRomCurve3(pts.slice(4).map(p=>new THREE.Vector3(Math.cos(a+(p.y-.86)*.25)*(p.x+.012),p.y,Math.sin(a+(p.y-.86)*.25)*(p.x+.012))));mesh(new THREE.TubeGeometry(c,8,.012,5),rope,[0,0,0],[0,0,0],g);}
 if(door){mesh(B(.66,.8,.06),M({color:'#8c2b1c',emissive:'#ff7a28',emissiveMap:DT},{color:'#ffffff',map:DT,roughness:.6},.4*rs),[0,.41,1.17],[0,0,0],g);const fr=M({color:'#5a2d15'},{color:'#6e4020',roughness:.6});for(const x of [-.37,.37])mesh(B(.08,.86,.1),fr,[x,.43,1.18],[0,0,0],g);mesh(B(.82,.08,.12),fr,[0,.86,1.18],[0,0,0],g);}
 return g;}
const FT=T.tex(T.felt,{rx:3,ry:1}),FB=T.tex(T.felt,{srgb:false,rx:3,ry:1}),BT=T.tex(T.band),DT=T.tex(T.door);
export function truck(){const G=new THREE.Group(),body=new THREE.Group();G.add(body);
 const PT=T.tex(T.paint),red=M({color:'#b01518'},{color:'#ffffff',map:PT,clearcoat:.8,clearcoatRoughness:.18,roughness:.42});red.clearcoatRoughness=.18;
 const chr=M({color:'#b9bdc4'},{color:'#e8ecf2',metalness:1,roughness:.12}),blk=M({color:'#1b1c20'},{roughness:.65}),rub=M({color:'#17181b'},{roughness:.95}),gls=M({color:'#26323f',emissive:'#ff9a40'},{color:'#0c141c',metalness:.2,roughness:.05},.12);
 const WT=T.tex(T.wood),wd=M({color:'#8a5c34'},{color:'#c9a27c',map:WT,bumpMap:T.tex(T.wood,{srgb:false}),bumpScale:2,roughness:.8});
 // капот: екі шеті дөңгеленген
 const ex=(pts,depth,bev=.06)=>{const s=new THREE.Shape();pts(s);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:16});return g;};
 const uv=g=>{g.computeBoundingBox();const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+p.getZ(i))*.4,p.getY(i)*.4);return g;};
 mesh(uv(ex(s=>{s.moveTo(-.5,.62);s.lineTo(-.52,1.2);s.quadraticCurveTo(-.5,1.62,0,1.66);s.quadraticCurveTo(.5,1.62,.52,1.2);s.lineTo(.5,.62);},1.75,.07)),red,[0,0,-3.2],[0,0,0],body);
 // кабина: бүйір пішіні, ені бойынша созылған
 const cab=uv(ex(s=>{s.moveTo(0,.62);s.lineTo(0,1.5);s.quadraticCurveTo(.06,1.62,.16,1.7);s.lineTo(.42,2.3);s.quadraticCurveTo(.52,2.5,.75,2.52);s.lineTo(1.3,2.5);s.quadraticCurveTo(1.52,2.46,1.52,2.2);s.lineTo(1.52,.62);},1.72,.1));mesh(cab,red,[.86,0,-1.56],[0,-PI/2,0],body);
 // терезелер
 mesh(RB(1.5,.6,.05,.02),gls,[0,2.03,-1.33],[-.41,0,0],body).position.z=-1.36;mesh(B(.04,.6,.07),red,[0,2.03,-1.37],[-.41,0,0],body);
 mesh(RB(1.1,.42,.05,.02),gls,[0,2.05,.07],[0,0,0],body);
 for(const k of [-1,1]){const sh=new THREE.Shape();sh.moveTo(-.98,1.62);sh.lineTo(-.72,2.27);sh.lineTo(-.2,2.27);sh.lineTo(-.2,1.62);const g=new THREE.ShapeGeometry(sh);g.rotateY(PI/2);g.scale(1,1,-1);const m=mesh(g,gls,[k*.975,0,0],[0,0,0],body);gls.side=2;
  mesh(B(.02,.035,1.25),chr,[k*.975,1.53,-.75],[0,0,0],body);mesh(B(.04,.04,.18),chr,[k*.99,1.36,-.3],[0,0,0],body);mesh(B(.012,.86,.014),blk,[k*.966,1.1,-.18],[0,0,0],body);mesh(B(.012,.7,.014),blk,[k*.966,1.18,-1.12],[0,0,0],body);
  mesh(RB(.1,.3,.16,.04),chr,[k*1.2,1.86,-1.22],[0,0,0],body);mesh(CY(.015,.015,.26,6),chr,[k*1.08,1.72,-1.2],[0,0,PI/2],body);
  // алдыңғы қанат: доға тәрізді, артқа қарай баспалдаққа түседі
  const fs=new THREE.Shape();fs.moveTo(-3.25,.72);fs.bezierCurveTo(-3.2,1.18,-2.95,1.34,-2.55,1.34);fs.bezierCurveTo(-1.95,1.34,-1.75,.9,-1.45,.6);fs.lineTo(-1.72,.55);fs.absarc(-2.45,.55,.68,0,PI,false);fs.lineTo(-3.25,.55);const fg=uv(new THREE.ExtrudeGeometry(fs,{depth:.42,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:4,curveSegments:14}));fg.rotateY(-PI/2);mesh(fg,red,[k*.78+.21,0,0],[0,0,0],body);
  mesh(RB(.42,.07,1.5,.03),blk,[k*.98,.58,-.72],[0,0,0],body);
  // фар
  mesh(new THREE.SphereGeometry(.2,20,14),red,[k*.76,1.24,-3.08],[0,0,0],body).scale.z=1.5;mesh(new THREE.TorusGeometry(.18,.03,10,28),chr,[k*.76,1.24,-3.33],[0,0,0],body);
  mesh(new THREE.SphereGeometry(.17,20,12),M({color:'#f3f0dc',emissive:'#ffdf9e'},{roughness:.1},9),[k*.76,1.24,-3.27],[0,0,0],body).scale.z=.5;
  // артқы қанат, шам
  const rf=new THREE.TorusGeometry(.62,.2,8,20,PI);mesh(rf,red,[k*1.02,.56,2.3],[0,PI/2,0],body).scale.set(1,1,1.1);
  mesh(CY(.11,.11,.08,20),M({color:'#a51414',emissive:'#ff1a10'},{roughness:.2},5),[k*1.12,.98,3.72],[PI/2,0,0],body);mesh(new THREE.TorusGeometry(.115,.022,8,24),chr,[k*1.12,.98,3.75],[0,0,0],body);
 }
 // радиатор торы, бампер
 mesh(RB(.86,.82,.1,.04),blk,[0,1.12,-3.26],[0,0,0],body);for(let i=0;i<8;i++)mesh(B(.8,.03,.05),chr,[0,.8+i*.092,-3.33],[0,0,0],body);mesh(B(.05,.84,.07),chr,[0,1.12,-3.33],[0,0,0],body);
 mesh(CY(.085,.085,2.25,16),chr,[0,.62,-3.52],[0,0,PI/2],body);mesh(CY(.07,.07,2.1,16),chr,[0,.62,3.86],[0,0,PI/2],body);
 const pl=M({color:'#eeeeee'},{map:T.tex(T.plate),color:'#ffffff',roughness:.5});mesh(B(.52,.13,.02),pl,[0,.64,3.95],[0,0,0],body);mesh(B(.52,.13,.02),pl,[0,.62,-3.62],[0,PI,0],body);
 // рама, қорап
 mesh(B(.8,.16,6.6),blk,[0,.62,.2],[0,0,0],body);mesh(B(2.5,.1,3.6),wd,[0,1.05,1.9],[0,0,0],body);
 for(const k of [-1,1]){for(let i=0;i<3;i++)mesh(B(.05,.16,3.56),wd,[k*1.24,1.2+i*.2,1.9],[0,0,0],body);for(let i=0;i<4;i++)mesh(B(.06,.68,.1),blk,[k*1.28,1.38,.2+i*1.13],[0,0,0],body);}
 for(let i=0;i<3;i++)mesh(B(2.44,.16,.05),wd,[0,1.2+i*.2,.12],[0,0,0],body);
 mesh(B(2.5,.58,.06),M({color:'#b01518'},{color:'#ffffff',map:T.tex(T.gate),roughness:.45,clearcoat:.6}),[0,1.38,3.7],[0,0,0],body);
 // дөңгелектер
 const wheels=[];const tr=[];for(let i=0;i<22;i++){const g=B(.34,.07,.1);g.translate(0,.5,0);g.rotateX(i/22*PI*2);tr.push(g);}const tread=mergeGeometries(tr);const tyre=new THREE.TorusGeometry(.385,.135,12,32);tyre.rotateY(PI/2);tyre.scale(1.15,1,1);
 for(const [x,z] of [[-.98,-2.45],[.98,-2.45],[-1.02,2.3],[1.02,2.3]]){const w=new THREE.Group();w.position.set(x,.53,z);mesh(tyre,rub,[0,0,0],[0,0,0],w);mesh(tread,rub,[0,0,0],[0,0,0],w);mesh(CY(.3,.3,.2,28),chr,[0,0,0],[0,0,PI/2],w);const s=Math.sign(x);mesh(CY(.24,.27,.05,28),blk,[s*.1,0,0],[0,0,PI/2],w);mesh(new THREE.SphereGeometry(.11,16,10),chr,[s*.13,0,0],[0,0,0],w);for(let i=0;i<6;i++){const a=i/6*PI*2;mesh(CY(.028,.028,.05,8),chr,[s*.14,Math.cos(a)*.18,Math.sin(a)*.18],[0,0,PI/2],w);}G.add(w);wheels.push(w);}
 const y=yurt();y.position.set(0,1.1,1.95);body.add(y);
 // 0-саты: қарапайым пішін
 const S=new THREE.Group(),L=c=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:1,envMapIntensity:.35});const r=L('#c8191c'),br=L('#a8743c'),dk=L('#22252b'),cr=L('#e7dcc3');
 mesh(B(1.7,.9,1.7),r,[0,1.05,-2.3],[0,0,0],S);mesh(B(1.9,1.8,1.4),r,[0,1.5,-.75],[0,0,0],S);mesh(B(1.95,.55,1.0),dk,[0,1.95,-.8],[0,0,0],S);mesh(B(2.5,.25,3.7),r,[0,.95,1.9],[0,0,0],S);for(const k of [-1,1])mesh(B(.1,.55,3.6),br,[k*1.22,1.33,1.9],[0,0,0],S);mesh(B(2.5,.5,.1),r,[0,1.32,3.7],[0,0,0],S);
 mesh(CY(1.15,1.15,.9,8),cr,[0,1.55,1.95],[0,0,0],S);mesh(CY(.2,1.25,.8,8),cr,[0,2.4,1.95],[0,0,0],S);mesh(B(.55,.75,.1),L('#8c2b1c'),[0,1.5,3.1],[0,0,0],S);
 const sw=[];for(const [x,z] of [[-1,-2.45],[1,-2.45],[-1,2.3],[1,2.3]]){const w=mesh(CY(.53,.53,.32,8),dk,[x,.53,z],[0,0,0],S);w.geometry=w.geometry.clone().rotateZ(PI/2);sw.push(w);}G.add(S);
 return {G,body,simple:S,wheels,sw,set(n){body.visible=n>0;S.visible=n<1;wheels.forEach(w=>w.visible=n>0);}};}
