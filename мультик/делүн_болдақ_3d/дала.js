// ДАЛА: жер бедері, жол, Онон өзені, шөп, ағаш, алыс таулар. Бәрі метрмен, керуен -Z бағытына жүреді.
import * as THREE from 'three';
import {rnd,clamp,lerp,ease} from '../../lib/mult.js';
const h2=(i,j)=>rnd(i*1.37+j*57.13);
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v);}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;while(o--){s+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+11;y=y*2.03+7;}return s/n;};
// жолдың ось сызығы және өзен арнасы
export const pathX=z=>5*Math.sin(z*.022)+2*Math.sin(z*.051+1);
export const riverX=z=>25+7*Math.sin(z*.021+.4)+3*Math.sin(z*.047);
const RW=9,WATER=-1.15;
export function height(x,z){
  const p=Math.abs(x-pathX(z)),flat=ease((p-4)/9);                      // жол маңы тегіс
  let y=(fbm(x*.045,z*.045)-.5)*2.6*flat+(fbm(x*.3,z*.3,2)-.5)*.14;
  y+=ease((-x-22)/50)*7*fbm(x*.03+4,z*.03,3);                          // сол жақтағы төбелер
  y+=7.5*Math.exp(-(((x+30)/15)**2+((z+92)/20)**2));                    // Делүн-Болдақ төбесі
  const r=Math.abs(x-riverX(z));y-=2.7*(1-ease((r-RW*.62)/(RW*.75)));   // өзен арнасы
  return y;}
// жолдағы орын: s — жүрілген метр, side — оңға ығысу
export function pose(s,side=0){const z=-s,e=.5,dx=(pathX(z-e)-pathX(z+e))/(2*e),l=Math.hypot(dx,1),x=pathX(z)+side/l,zz=z+side*dx/l;return {x,z:zz,y:height(x,zz),ry:Math.atan2(-dx,1)};}

function ground(){
  const g=new THREE.PlaneGeometry(260,330,260,330);g.rotateX(-Math.PI/2);g.translate(-10,0,-105);
  const P=g.attributes.position,c=new Float32Array(P.count*3),A=new THREE.Color('#65693a'),B=new THREE.Color('#8b7c44'),R=new THREE.Color('#4a3a2a'),S=new THREE.Color('#7d6f5c'),q=new THREE.Color();
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,height(x,z));
    q.copy(A).lerp(B,fbm(x*.08,z*.08,3)).multiplyScalar(.75+.5*noise(x*.7,z*.7));
    const d=Math.abs(Math.abs(x-pathX(z))-2.3);q.lerp(R,.75*clamp(1.25-d));            // доңғалақ ізі
    q.lerp(S,1-ease((Math.abs(x-riverX(z))-RW*.95)/2.5));c.set([q.r,q.g,q.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;return m;}

function mountains(){
  const G=new THREE.Group();
  [[330,95,'#4a4a70',3,.013],[250,48,'#33344c',9,.02],[180,20,'#2f3140',21,.03]].forEach(([dist,H,col,sd,f])=>{
    const n=220,k=16,g=new THREE.PlaneGeometry(1,1,n,k),P=g.attributes.position;
    for(let j=0,i=0;j<=k;j++)for(let a=0;a<=n;a++,i++){const an=lerp(-2.05,2.05,a/n),v=j/k,r=dist+v*H*1.5,X=Math.sin(an)*r,Z=-Math.cos(an)*r-60;
      const dome=ease(clamp((fbm(X*f*.62+sd,Z*f*.62+sd,2)-.12)/.72));   // жатық, дөңес жоталар (Хэнтэй)
      P.setXYZ(i,X,H*(.22+.78*dome)*Math.sin(Math.min(1,v*1.35)*Math.PI*.5)*(1.05-.25*v)-4+(fbm(X*.03,Z*.03,2)-.5)*H*.1*v,Z);}
    // жазықтық реті төменнен жоғары: үшбұрыштарды екі жақты саламыз
    g.computeVertexNormals();G.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:1,side:THREE.DoubleSide})));});
  const far=new THREE.Mesh(new THREE.CircleGeometry(520,64),new THREE.MeshStandardMaterial({color:'#5c5638',roughness:1}));far.rotation.x=-Math.PI/2;far.position.set(0,-3.2,-60);G.add(far);return G;}

function river(sky){
  const g=new THREE.PlaneGeometry(RW*3.4,330,24,330);g.rotateX(-Math.PI/2);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const z=P.getZ(i)-105;P.setXYZ(i,P.getX(i)+riverX(z),WATER,z);}
  const u={uT:{value:0},...sky};
  const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform float uT;uniform vec3 uSun,uLow,uMid,uTop,uFog;varying vec3 w;
   void main(){vec2 p=w.xz;float a=sin(p.x*1.7+p.y*.6+uT*1.1)+sin(p.x*-.9+p.y*2.3-uT*1.7)+.6*sin(p.x*4.1+p.y*3.3+uT*2.6);float b=cos(p.y*1.9-p.x*.7+uT*1.4)+.6*cos(p.y*4.7+p.x*2.2-uT*2.2);
   float dist=length(w-cameraPosition);float k=.05/(1.+dist*.02);vec3 n=normalize(vec3(a*k,1.,b*k)),v=normalize(w-cameraPosition),r=reflect(v,n);r.y=abs(r.y);
   vec3 s=mix(uLow,uMid,smoothstep(0.,.28,r.y));s=mix(s,uTop,smoothstep(.2,.8,r.y));float d=max(dot(normalize(r),normalize(uSun)),0.);s+=vec3(1.,.5,.2)*(pow(d,12.)*.35+pow(d,180.)*1.3);
   float f=.12+.88*pow(1.-max(dot(-v,n),0.),3.);vec3 c=mix(vec3(.02,.05,.08),s,f);c=mix(c,uFog,1.-exp(-pow(dist*.0038,2.)));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(g,m);o.userData.u=u;return o;}

function grass(){
  const N=90000,g=new THREE.ConeGeometry(.02,1,3);g.translate(0,.5,0);const u={value:0};
  const m=new THREE.MeshStandardMaterial({roughness:1});m.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;transformed.x+=position.y*position.y*(.16*sin(uT*1.6+ip.x*.35+ip.z*.22)+.07*sin(uT*3.7+ip.x*1.3));');};
  const I=new THREE.InstancedMesh(g,m,N),o=new THREE.Object3D(),q=new THREE.Color(),A=new THREE.Color('#7d7a3c'),B=new THREE.Color('#b59a55');let n=0;
  for(let i=0;n<N&&i<N*2.5;i++){const x=-55+rnd(i)*75,z=22-rnd(i+.37)*135,p=Math.abs(x-pathX(z)),r=Math.abs(x-riverX(z));
    if(p<3.4||r<RW*1.15||rnd(i+.71)>.25+fbm(x*.13,z*.13,2)*1.1)continue;
    o.position.set(x,height(x,z)-.03,z);o.rotation.set((rnd(i+.13)-.5)*.5,rnd(i+.51)*6.3,(rnd(i+.93)-.5)*.5);const s=.18+rnd(i+.29)**2*.5;o.scale.set(1,s,1);o.updateMatrix();I.setMatrixAt(n,o.matrix);I.setColorAt(n,q.copy(A).lerp(B,rnd(i+.83)));n++;}
  I.count=n;I.frustumCulled=false;I.receiveShadow=true;I.userData.u=u;return I;}

// ағаш пен тас орны: ауыл үйлері бұларға соқтықпауы үшін бөлек
export const treeAt=i=>{const z=-18-rnd(i+3)*150;return {x:i%2?riverX(z)+16+rnd(i)*36:-26-rnd(i)*42,z};};
export const rockAt=i=>{const z=15-rnd(i+40)*130,sd=rnd(i+9)>.4?1:-1;return {x:sd>0?riverX(z)-RW*(.95+rnd(i)*.35):pathX(z)-7-rnd(i)*30,z};};
export const TREES=64,ROCKS=70;
function trees(){ // балқарағай
  const G=new THREE.Group(),tr=new THREE.MeshStandardMaterial({color:'#3a2a20',roughness:1}),lf=['#2f4030','#3b4a30','#56502c'].map(color=>new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));
  for(let i=0;i<TREES;i++){const {x,z}=treeAt(i),y=height(x,z),s=.8+rnd(i+7)*.9,T=new THREE.Group();T.position.set(x,y-.1,z);T.scale.setScalar(s);T.rotation.y=i;
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.1,.2,2.2,6),tr);a.position.y=1;T.add(a);
    for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(1.55-k*.34,1.9,7),lf[i%3]);c.position.y=2+k*1.15;c.rotation.y=k;c.castShadow=true;T.add(c);}G.add(T);}
  const rk=new THREE.MeshStandardMaterial({color:'#7d6a56',roughness:1,flatShading:true});
  for(let i=0;i<ROCKS;i++){const {x,z}=rockAt(i),r=.15+rnd(i+5)**3*.9,m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),rk);m.position.set(x,height(x,z)+r*.2,z);m.rotation.set(i,i*2,0);m.scale.y=.65;m.castShadow=m.receiveShadow=true;G.add(m);}
  return G;}

export function makeDala(scene,sky){const R=river(sky),G=grass();scene.add(ground(),mountains(),R,G,trees());
  return {update(t){R.userData.u.uT.value=t;G.userData.u.value=t;}};}
