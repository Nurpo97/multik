// СУ: Онон өзенінің беті. Сахна су деңгейіне қарай айналдырылып, жарты өлшемді бейнеге түсіріледі, су оны экран орнымен оқиды.
// Бәрі тек t-ге тәуелді. Ағын +Z жаққа (таудан бері) жүреді.
import * as THREE from 'three';
import {BIG} from './жол.js';
import {rnd,ease} from '../../lib/mult.js';
import {U} from './түн.js';
export const WATER=-1.15,FLOW=.85;                                          // су деңгейі (м), ағын жылдамдығы (м/с)
const PI=Math.PI;

// ұсақ толқынның еңісі: жиексіз қайталанатын синустар қосындысы (R — x бойынша, G — z бойынша, B — биіктігі)
function waves(){const N=256,h=new Float32Array(N*N),W=[];for(let i=0;i<46;i++){const k=2+Math.floor(20*rnd(i+.2)**1.5),a=PI/2+(rnd(i+.6)-.5)*2.5;W.push([Math.round(k*Math.cos(a)),Math.round(k*Math.sin(a))||1,rnd(i+.9)*6.283,1/(1+k*.55)]);}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0;for(const [a,b,p,m] of W)s+=m*Math.sin(2*PI*(a*i+b*j)/N+p);h[j*N+i]=s;}
  const d=new Uint8Array(N*N*4),g=(i,j)=>h[((j+N)%N)*N+(i+N)%N];let mx=0,mh=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){mx=Math.max(mx,Math.abs(g(i+1,j)-g(i-1,j)),Math.abs(g(i,j+1)-g(i,j-1)));mh=Math.max(mh,Math.abs(h[j*N+i]));}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)d.set([127.5+127.5*(g(i+1,j)-g(i-1,j))/mx,127.5+127.5*(g(i,j+1)-g(i,j-1))/mx,127.5+127.5*h[j*N+i]/mh,255],(j*N+i)*4);
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;}

const RX='float rX(float z){return 25.+7.*sin(z*.021+.4)+3.*sin(z*.047);}\n';     // дала.js-тегі riverX-пен бірдей
export function makeSu(scene,{riverX,height,sky,HAZE,HC,rocks}){
  const RT=new THREE.WebGLRenderTarget(960,540,{type:THREE.HalfFloatType,samples:0}),N=waves(),W=36,nx=48,nz=480;
  const g=new THREE.PlaneGeometry(W,480,nx,nz);g.rotateX(-PI/2);const P=g.attributes.position,dp=new Float32Array(P.count);
  for(let i=0;i<P.count;i++){const z=P.getZ(i)-180,x=P.getX(i)+riverX(z);P.setXYZ(i,x,WATER,z);dp[i]=WATER-height(x,z);}g.setAttribute('dp',new THREE.BufferAttribute(dp,1));g.computeBoundingSphere();
  const u={uT:{value:0},tR:{value:RT.texture},uW:{value:N},uRes:{value:new THREE.Vector2(1920,1080)},uSun:sky.uSun,uFog:sky.uFog,uHC:U.uHC,uK:U.uK,uN:U.uN,uMoon:U.uMoon,uGl:U.uGl,uFi:U.uFi,uBm:U.uBeam,uBC:{value:new THREE.Vector3(BIG.x,BIG.y,BIG.z)}};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'attribute float dp;varying vec3 w;varying float vD;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vD=dp;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`uniform float uT;uniform sampler2D tR,uW;uniform vec2 uRes;uniform vec3 uSun,uFog,uHC,uK,uMoon;uniform float uN,uGl;uniform vec3 uFi[9],uBC;uniform float uBm;varying vec3 w;varying float vD;${RX}
   void main(){float dist=length(w-cameraPosition),dep=max(vD,0.);vec2 q=vec2(w.x-rX(w.z),w.z);
    // үш қабат толқын, бәрі ағынмен бір бағытта жүреді
    vec3 a=texture2D(uW,vec2(q.x,q.y-uT*${FLOW.toFixed(2)})/6.1).xyz*2.-1.,b=texture2D(uW,vec2(q.x*1.02+.13*q.y,q.y-uT*${(FLOW*1.35).toFixed(2)})/2.3+.37).xyz*2.-1.,c=texture2D(uW,vec2(q.x*.8-.1*q.y,q.y-uT*${(FLOW*.8).toFixed(2)})/19.+.61).xyz*2.-1.;
    float calm=.30+.70*smoothstep(.05,.8,dep);vec2 s=(a.xy*.50+b.xy*.34*exp(-dist*.02)+c.xy*.50)*calm;
    vec3 n=normalize(vec3(-s.x*.17,1.,-s.y*.17)),v=normalize(cameraPosition-w);
    float F=.03+.97*pow(1.-clamp(dot(n,v),0.,1.),2.5)+.26*uN*pow(clamp(dot(n,v),0.,1.),.5);                                  // Fresnel: қиғаш қарағанда айна, тік қарағанда мөлдір
    // бейне: экран координатасы, айналған камера кадрды көлденең аударады
    vec2 uv=vec2(1.-gl_FragCoord.x/uRes.x,gl_FragCoord.y/uRes.y),k=vec2(.020,.050)*(.35+1./(1.+dist*.06)),o=s*k;
    float hi=smoothstep(6.,24.,cameraPosition.y);vec3 fire=vec3(0.);
    vec3 r=.5*texture2D(tR,clamp(uv+o,.002,.998)).rgb+.5*texture2D(tR,clamp(uv+o*.45+vec2(0.,.004),.002,.998)).rgb;
    // түнде от, терезесіз үйлер мен ай толқында тік созылып жылтырайды
    if(uN>.01){vec3 g=vec3(0.);for(int i=0;i<6;i++){float f=(float(i)-2.5)/2.5;vec3 e=texture2D(tR,clamp(uv+vec2(o.x*(1.+f)+a.x*.004,o.y*(.6+f)+f*.050*(.35+1./(1.+dist*.05)+.35*hi)),.002,.998)).rgb;g+=min(e*smoothstep(.34,.8,max(e.r,e.g)),vec3(1.6))*(1.-.35*abs(f));}g*=uN*(.35+1.1*smoothstep(-.15,.55,b.z+.5*a.z));r+=g*.30;fire=g*.42*hi;}   // жоғарыдан: жағадағы оттар мен сәуле тік жолақ болып жылтырайды
    vec3 h=normalize(v+normalize(uSun));r+=vec3(1.,.52,.22)*pow(max(dot(n,h),0.),420.)*.5*(1.-uN);h=normalize(v+uMoon);{vec3 ns=normalize(vec3(-(s.x+.6*b.x)*.42,1.,-(s.y+.6*b.y)*.42));r+=vec3(.55,.72,1.)*pow(max(dot(ns,h),0.),900.)*.55*uN;
     // биіктен: ай жарығы толқын қырларына шашырап, өзен бойымен күміс жол салады
     if(hi>0.){vec3 mv=normalize(mix(uMoon,vec3(-v.x,uMoon.y,-v.z),uGl));mat2 r1=mat2(.80,.60,-.60,.80),r2=mat2(.45,-.89,.89,.45);vec2 q2=vec2(q.x,q.y-uT*.85);vec3 e1=texture2D(uW,r1*q2/5.3).xyz*2.-1.,e2=texture2D(uW,r2*q2/2.17+.3).xyz*2.-1.,e3=texture2D(uW,q2/23.).xyz*2.-1.;vec2 sl=(e1.xy+.8*e2.xy)*.40;float pt=smoothstep(-.35,.55,e3.x+e3.y);
      vec3 nn=normalize(vec3(-sl.x,1.,-sl.y)),hm=normalize(v+mv);float lobe=pow(max(dot(n,hm),0.),30.);fire+=vec3(.46,.62,.95)*hi*uN*(pow(max(dot(nn,hm),0.),160.)*1.5*mix(.25,1.,pt)*lobe+.10*lobe);
      // жағадағы оттардың судағы ізі: толқынға шашыраған жылы жолақ
      for(int i=0;i<9;i++){vec3 d=uFi[i]-w;float D=length(d);if(D>26.)continue;vec3 h=normalize(v+d/D);vec3 nf=normalize(vec3(-sl.x*.42,1.,-sl.y*.42));float k=pow(max(dot(nf,h),0.),130.);fire+=vec3(1.,.42,.07)*k*uN*hi*5./(1.+D*.16);}
      // алтын сәуленің судағы бейнесі: биік жарық сызыққа қарай шағылған сәуле
      if(uBm>.001){vec3 nf=normalize(vec3(-sl.x*.13,1.,-sl.y*.13)),R=reflect(-v,nf);vec2 c=uBC.xz-w.xz;float rl=max(length(R.xz),.01),al2=dot(c,R.xz)/rl,dd=(c.x*R.z-c.y*R.x)/rl,yy=al2*R.y/rl,wd=1.1+yy*.085;if(al2>0.)fire+=vec3(1.,.55,.15)*uBm*exp(-dd*dd/(wd*wd))*exp(-yy/26.)*1.0;}}}
    float ab=1.-exp(-dep*.80);vec3 body=mix(vec3(.105,.068,.036),vec3(.040,.040,.034),smoothstep(.2,1.5,dep))*uK;   // түбі қоңырқай, тереңі күңгірт
    float al=F+(1.-F)*ab;vec3 col=(r*F+body*(1.-F)*ab)/max(al,.001)+fire;
    // ағын іздері мен жағадағы жіңішке ақ жиек
    float st=smoothstep(.30,.75,texture2D(uW,vec2(q.x*.33,(q.y-uT*${FLOW.toFixed(2)})*.035)).b*2.-1.+.35*a.z)*exp(-dist*.018);col+=vec3(.10,.085,.075)*st*.16*uK;
    float ed=smoothstep(.0,.02,dep)*(1.-smoothstep(.03,.10,dep+.05*b.z+.02*sin(uT*1.1+q.y*.7)))*exp(-dist*.03);col=mix(col,vec3(.36,.31,.28)*uK,ed*.45);al=max(al,ed*.45);
    al*=smoothstep(0.,.03,dep);
    float fg=1.-exp(-pow(dist*.0038,2.));col=mix(col,uFog,fg);{vec3 vW=w;${HAZE}col=mix(col,${HC},hz*.45);col=mix(col,uFog*1.12,.75*smoothstep(170.,400.,dist));col=mix(uHC*1.05,col,smoothstep(-320.,-215.,w.z));}
    gl_FragColor=vec4(col,al*smoothstep(-352.,-285.,w.z));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(g,m);o.renderOrder=-2;scene.add(o);

  // тастардың айналасындағы ақшыл көбік: алдында жиек, артында екі құйрық
  const fp=new THREE.PlaneGeometry(1,1);fp.rotateX(-PI/2);const FI=new THREE.InstancedMesh(fp,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:u.uT,uN:u.uW,uK:U.uK},
   vertexShader:'attribute float rr;varying vec2 p;varying float R;varying vec3 w;void main(){R=rr;vec3 S=vec3(length(instanceMatrix[0].xyz),1.,length(instanceMatrix[2].xyz));p=position.xz*S.xz+vec2(0.,S.z*.5-rr-.8);w=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`uniform float uT;uniform vec3 uK;uniform sampler2D uN;varying vec2 p;varying float R;varying vec3 w;void main(){
    vec2 f=vec2(w.x,w.z-uT*${FLOW.toFixed(2)});float n=texture2D(uN,f/1.3).b,n2=texture2D(uN,f/.47+.3).b,nn=n*.6+n2*.4;float d=length(p)+(n-.5)*.10;
    float ring=exp(-pow(max(d-R*.98,0.)/.17,2.))*(p.y<0.?1.:.75);
    float wk=0.;if(p.y>0.){float e=abs(p.x)-R*.82-.10*p.y;wk=exp(-pow(e/(.09+.05*p.y),2.))*exp(-p.y/(R*2.2+.5))+.5*exp(-pow(p.x/(R*.7),2.))*exp(-p.y/(R*1.6+.3));}
    float k=max(ring*(.55+.6*nn),wk*smoothstep(.42,.72,nn)*1.1),dist=length(w-cameraPosition);
    gl_FragColor=vec4(vec3(.60,.53,.49)*uK,clamp(k,0.,1.)*.88*(1.-smoothstep(60.,130.,dist))*(1.-.65*smoothstep(8.,26.,cameraPosition.y)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),rocks.length),M=new THREE.Matrix4(),rr=new Float32Array(rocks.length);
  rocks.forEach((k,i)=>{const L=k.r*2+5.2;rr[i]=k.r;M.makeScale(k.r*2+1.8,1,L).setPosition(k.x,WATER+.012,k.z+L*.5-k.r-.8);FI.setMatrixAt(i,M);});fp.setAttribute('rr',new THREE.InstancedBufferAttribute(rr,1));FI.frustumCulled=false;FI.renderOrder=-1;scene.add(FI);

  // айналған камера: M(су деңгейі) * камера * diag(-1,1,1); су астындағысы қиғаш жазықтықпен кесіледі
  const vc=new THREE.PerspectiveCamera(),mir=new THREE.Matrix4().set(1,0,0,0, 0,-1,0,2*WATER, 0,0,1,0, 0,0,0,1),flip=new THREE.Matrix4().makeScale(-1,1,1),pl=new THREE.Plane(),cp=new THREE.Vector4(),q=new THREE.Vector4();
  vc.matrixAutoUpdate=vc.matrixWorldAutoUpdate=false;
  return {u,RT,mirror(R,S,cam,hide=[]){
    vc.matrixWorld.copy(mir).multiply(cam.matrixWorld).multiply(flip);vc.matrixWorldInverse.copy(vc.matrixWorld).invert();vc.fov=cam.fov;vc.aspect=cam.aspect;vc.near=cam.near;vc.far=5000;vc.updateProjectionMatrix();
    pl.set(new THREE.Vector3(0,1,0),-WATER+.02).applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;
    q.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
    R.getDrawingBufferSize(u.uRes.value);const st=S.children.filter(x=>x.isPoints&&!x.material.sizeAttenuation&&!x.material.uniforms);   // жұлдыз суда нүкте болып қалмасын
    const H=[o,FI,...st,...hide],vis=H.map(x=>x.visible);H.forEach(x=>x.visible=false);
    const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;R.setRenderTarget(RT);R.clear();R.render(S,vc);R.setRenderTarget(null);   // көлеңке картасы кадрда бір-ақ рет есептеледі
    H.forEach((x,i)=>x.visible=vis[i]);R.shadowMap.needsUpdate=false;return au;}};}
