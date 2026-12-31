// ТУҒАН СӘТ: ақ киіз үй, есік алдында Есукей, байлаулы аты, жылқылар, алтын сәуле, өзен тұманы. Бәрі сырттан ғана көрінеді.
import * as THREE from 'three';
import {rnd,lerp,clamp} from '../../lib/mult.js';
import {height,riverX} from './дала.js';
import {yurt,horse,add,box,cyl,cap,ball,ring,grp,rope,furRing,clothL,hood} from './арба.js';
import {mat,strands} from './материал.js';
import {U,NOISE,flick,rimmed} from './түн.js';import {makePools} from './от.js';
import {WATER} from './су.js';
import {BIG,CUT,CUT2,beam,rise,fade,dawn,ss,glow,calm,look,step,mist} from './жол.js';
const PI=Math.PI,S=Math.sin,C=Math.cos,TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const local=(x,z)=>[BIG.x+x*C(BIG.ry)+z*S(BIG.ry),BIG.z-x*S(BIG.ry)+z*C(BIG.ry)];     // үйге қатысты орын: z — есік алды
export const CROWN=new THREE.Vector3(BIG.x,BIG.y+3.17*BIG.s,BIG.z);

// Есукей: ұзын шапан, қасқыр жаға, құлақшын бөрік, белінде қылыш. Камераға үнемі арқасымен
function yesugei(){const g=new THREE.Group(),b=grp(g),Lf=.16,cl=mat('cloth','#4d6890',{lift:Lf}),lea=mat('leather','#80502f',{lift:Lf}),sk=mat('skin','#cf9468',{lift:Lf}),tr=mat('band','#f2e6da',{lift:Lf*.6,u:3}),ir=mat('metal','#c09a50');
  add(b,new THREE.LatheGeometry([[0,.17],[.375,.17],[.36,.34],[.315,.66],[.262,.98],[.268,1.12],[.292,1.26],[.27,1.40],[.17,1.49],[.08,1.53],[0,1.53]].map(a=>new THREE.Vector2(...a)),32),clothL('#4d6890',Lf)).scale.set(1.04,1,.78);
  add(b,cyl(.377,.383,.10,32),tr,0,.22,0).scale.set(1.04,1,.78);                                                    // етегінің оюлы жиегі
  add(b,ring(.262,.036,8,32),lea,0,1.0,0,PI/2).scale.set(1.05,.80,1.35);for(let i=0;i<10;i++){const a=(i+.5)/10*PI*2;add(b,ball(.017,8,6),ir,S(a)*.306,1.0,C(a)*.238);}
  const arm=[];for(const s of [-1,1]){const a=grp(b,s*.285,1.36,0);a.rotation.z=s*.13;add(a,ball(.108),cl,0,0,0);add(a,cap(.088,.24),cl,s*.02,-.17,0);const f=grp(a,s*.03,-.34,0);f.rotation.x=.22;add(f,cap(.074,.2),cl,0,-.13,0);add(f,cyl(.078,.084,.08,14),tr,0,-.26,0);add(f,ball(.052,10,8),sk,0,-.325,0).scale.set(.85,1.25,1);arm.push(a);}
  // қылыш: қайқы қын
  add(b,ring(.95,.022,8,24,.86),lea,-.36,1.80,.05,0,PI/2,PI*1.36).scale.set(1,1,1.5);
  furRing(b,.190,3000,.017,'#4a3a2d',0,1.468,0,.05,.12);
  const h=grp(b,0,1.70,0);add(h,ball(.145,20,16),sk).scale.set(.93,1.06,1);furRing(h,.158,2600,.013,'#4a3827',0,.105,0,0,.085);add(h,new THREE.ConeGeometry(.16,.27,24),mat('cloth','#8a3f38',{lift:Lf}),0,.28);add(h,ball(.024,8,6),ir,0,.42);hood(h,'#3a211b','#4a3827',Lf);
  const legs=[-1,1].map(s=>{const l=grp(g,s*.135,0,0);add(l,cap(.082,.22),lea,0,.22,0);add(l,cap(.062,.16),lea,0,.062,-.07,PI/2).scale.set(1.05,1,.8);return l;});
  // k: 0..1 — бір баяу қадам (оң аяқ, сосын сол аяқ)
  g.userData.pose=(k,t)=>{const D=.78,a=clamp(k/.62),c=clamp((k-.42)/.58),e=x=>x*x*(3-2*x),r=e(a),l=e(c);legs[1].position.z=-D*r;legs[1].position.y=.10*S(PI*a);legs[1].rotation.x=-.25*S(PI*a);legs[0].position.z=-D*l;legs[0].position.y=.08*S(PI*c);legs[0].rotation.x=.35*S(PI*c);
    b.position.z=-D*e(k);b.position.y=-.025*S(PI*k)+.006*S(t*1.5);b.rotation.x=-.035*S(PI*k);arm[0].rotation.x=-.20*S(PI*k);arm[1].rotation.x=.16*S(PI*k);h.rotation.x=.20*U.uBeam.value;h.rotation.y=.03*S(t*.4);};
  return g;}

export function makeBirth(scene,lite){const G=new THREE.Group();scene.add(G);
  const H=grp(G,BIG.x,BIG.y,BIG.z);H.rotation.y=BIG.ry;H.scale.setScalar(BIG.s);const gm=yurt(H,{open:'ajar',white:true}),al=gm.al;   // al: ақ үйдің киізінен өтетін жарық
  const Y=yesugei(),[yx,yz]=local(-1.42,6.95);Y.position.set(yx,0,yz);Y.rotation.y=BIG.ry;G.add(Y);
  // есіктен шыққан жарық шапанының шетін алтындайды, алдындағы жерге түседі
  const RK={value:0},RP=new THREE.Vector3(...[local(.25,5.3)].map(([x,z])=>[x,BIG.y+1.25,z])[0]),RM=new Map();Y.traverse(o=>{if(o.isMesh){const R1=m=>{if(m.userData.kind==='glow')return m;if(!RM.has(m))RM.set(m,rimmed(m,{pos:RP,k:RK,col:[1,.52,.15],far:7,amb:.10,gain:5}));return RM.get(m);};o.material=Array.isArray(o.material)?o.material.map(R1):R1(o.material);}});
  {const [x,z]=local(.25,6.9);makePools(lite,[{x,z,r:3.4,b:9,k:1.15,ph:.4}],height);}
  // жылқылар: Есукейдің байлаулы аты және жақын жайылып жүргендер
  const hs=[],hh=(col,mane,[x,z],ry,low,tied)=>{const o=horse(col,mane,{lift:.14});o.position.set(x,height(x,z),z);o.rotation.y=ry;G.add(o);const w=((Math.atan2(-(BIG.x-x),-(BIG.z-z))-ry+PI*3)%(2*PI))-PI;hs.push({o,low,yaw:clamp(w,-1.15,1.15),ph:x*1.7});if(tied){const px=x-S(ry)*1.9-.5,pz=z-C(ry)*1.9+.1,py=height(px,pz);add(G,cyl(.035,.05,.55,8),mat('pole','#7d6b59'),px,py+.2,pz,.08);return [px,py+.40,pz];}};
  const peg=hh('#d9cdbb','#4a3d33',local(-3.75,7.3),BIG.ry-.42,-.50,1);
  hh('#8d6248','#1f1612',local(-8.6,6.6),-.9,-1.02);hh('#a87550','#2a1c15',local(-10.6,3.4),.9,-1.12);hh('#6f5f55','#17110e',local(7.9,2.2),1.5,-1.05);hh('#b58a62','#2a1c15',local(9.4,-1.2),2.3,-.95);
  const ropes=mat('rope','#a58a62'),tie=add(G,cyl(.012,.012,1,6),ropes),q0=new THREE.Vector3(),q1=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);

  // сәуле: көз сәулесі бойымен жинақталған жұмсақ жарық бағаны. Ортасы ашық алтын, шеті еріп кетеді, ішінде тұман жолақтары жоғары жүреді
  const uB={uT:{value:0},uK:U.uBeam,uH:{value:0},uL:{value:1}},cones=[(()=>{const h=84,g=new THREE.CylinderGeometry(24,2.2,h,64,24,true);g.translate(0,h/2-.3,0);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...uB,uC:{value:CROWN}},
    vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:`uniform float uT,uK,uH,uL;uniform vec3 uC;varying vec3 w;${NOISE}
     void main(){vec3 d=normalize(w-cameraPosition),o=cameraPosition-uC;float a=max(dot(d.xz,d.xz),1e-4),t0=-dot(o.xz,d.xz)/a;vec3 q=o+d*t0;float sd=(q.x*d.z-q.z*d.x)/sqrt(a),y=q.y,W=.50+.088*max(y,0.)*mix(1.,.62,step(1.5,uL)),s=sd/W;
      float core=exp(-s*s*2.6),halo=exp(-s*s*.62),edge=exp(-pow(abs(s)*.52,2.)*1.2);
      // үш тереңдіктегі тұман: бәрі баяу жоғары жылжиды, бүйірге сәл бұралады
      float m=0.;for(int i=0;i<3;i++){float f=float(i),k=s*(1.+.16*f)+.35*sin(y*.22-uT*.35+f*2.1);vec2 p=vec2(k*1.15+f*5.3,y*(.34-.05*f)/(1.+.02*max(y,0.))-uT*(.42+.13*f));m+=fb(p+vec2(fb(p*1.6+f)*.9,0.));}
      m/=3.;float mist=smoothstep(.26,.70,m),thin=smoothstep(.38,.62,fb(vec2(s*3.6+2.,y*.16-uT*.30)));
      float e=exp(-max(y,0.)/(23.*uL))*pow(max(1.-y/(80.*uL),0.),1.2)*smoothstep(-.35,.5,y)*(1.-smoothstep(uH-15.,uH,y));
      vec3 c=vec3(1.,.55,.10)*core*(.10+.46*mist+.14*thin)+vec3(1.,.45,.09)*halo*(.03+.30*mist)*smoothstep(-.2,3.,y)+vec3(1.,.40,.09)*edge*.035;
      c+=vec3(1.,.56,.16)*.34*exp(-dot(vec2(sd,y*.8),vec2(sd,y*.8))*2.4);      // шаңырақтың аузындағы жарқыл
      gl_FragColor=vec4(c*e*uK*.74,1.);${TM}}`});
    const o=new THREE.Mesh(g,m);o.position.copy(CROWN);o.renderOrder=8;o.frustumCulled=false;G.add(o);return o;})()];
  // сәуле ішіндегі шаң мен ұшқын: баяу көтеріледі
  const N=620,A=new Float32Array(N*4);for(let i=0;i<N;i++)A.set([rnd(i+.1),rnd(i+.37),rnd(i+.61),i<110?1:0],i*4);const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));pg.setAttribute('a',new THREE.BufferAttribute(A,4));
  const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...uB,uC:{value:CROWN}},
    vertexShader:`uniform float uT,uK,uH;uniform vec3 uC;attribute vec4 a;varying float o,e;void main(){e=a.w;float sp=mix(.55,1.5,a.w)*(.7+.6*a.z),y=mod(a.y*46.+uT*sp,46.),R=(.75+y*.105)*sqrt(a.x)*.92,an=a.z*6.283+uT*(.10+.12*a.x)+y*.06;
      vec3 p=uC+vec3(cos(an)*R,y,sin(an)*R);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float px=projectionMatrix[1][1]*540./-m.z;gl_PointSize=clamp(mix(.045,.040,a.w)*px,1.3,7.);
      o=uK*smoothstep(0.,1.5,y)*exp(-y/20.)*(1.-smoothstep(uH-10.,uH,y))*(.6+.4*sin(uT*(1.5+a.z*2.)+a.x*40.))*min(1.,60./-m.z);}`,
    fragmentShader:`varying float o,e;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||o<.003)discard;gl_FragColor=vec4(mix(vec3(1.,.66,.28)*.55,vec3(2.6,1.25,.30),e),o*(1.-d*d));${TM}}`});
  const dust=new THREE.Points(pg,pm);dust.frustumCulled=false;dust.renderOrder=9;G.add(dust);

  // өзен бойындағы жеңіл тұман: жағаға тиген жері сейіліп кететін бес жұқа қабат
  const nx=22,nz=170,L=5,pos=[],dp=[],ix=[];for(let l=0;l<L;l++)for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const z=34-j/nz*250,u=i/nx*2-1,x=riverX(z)+u*24,y=WATER+.35+l*.55;pos.push(x,y,z);dp.push(y-Math.max(height(x,z),WATER),1-u*u,l);if(i<nx&&j<nz){const p=l*(nx+1)*(nz+1)+j*(nx+1)+i;ix.push(p,p+1,p+nx+1,p+1,p+nx+2,p+nx+1);}}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('a',new THREE.Float32BufferAttribute(dp,3));fg.setIndex(ix);
  const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:uB.uT,uK:U.uBeam,uD:U.uD,uM:{value:0},uC:{value:CROWN}},vertexShader:'attribute vec3 a;varying vec3 w,q;void main(){w=position;q=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT,uK,uM,uD;uniform vec3 uC;varying vec3 w,q;${NOISE}void main(){vec2 p=w.xz*vec2(.085,.040)+vec2(uT*.030+q.z*3.7,uT*.045-q.z*1.9);float n=fb(p+fb(p*1.7+3.)*.9),d=length(w-cameraPosition);
      float o=smoothstep(.34,.72,n)*smoothstep(0.,.75,q.x)*smoothstep(0.,.45,q.y)*(1.-.13*q.z)*uM*smoothstep(3.,14.,d)*(1.-smoothstep(130.,215.,d));float g=uK*exp(-length(w.xz-uC.xz)/38.);
      gl_FragColor=vec4(mix(vec3(.070,.098,.165),vec3(.36,.345,.36),uD)+vec3(1.,.55,.20)*.30*g,o*mix(.20,.115,uD)*smoothstep(-214.,-160.,w.z));${TM}}`});
  const fog=new THREE.Mesh(fg,fm);fog.frustumCulled=false;fog.renderOrder=4;lite.add(fog);

  const box3=new THREE.Vector3(),DOOR=new THREE.Vector3(...[local(.35,5.35)].map(([x,z])=>[x,BIG.y+1.5,z])[0]),TOP=CROWN.clone().add(new THREE.Vector3(3.5,13,5));
  return {G,hs,Y,cones,ray(L){uB.uL.value=L;if(L>1)uB.uH.value=96*L;cones[0].scale.set(L>1?1.5:1,L>1?4:1,L>1?1.5:1);},update(t,arba){G.visible=true;const b=beam(t),h=rise(t),D=dawn(t),g=glow(t)*(1-.75*fade(t)),f=flick(t,4);uB.uT.value=t;uB.uH.value=lerp(4,96,h);RK.value=t<CUT2?(.45+.9*g)*f*(1-.3*calm(t))*(1-.85*D):0;fm.uniforms.uM.value=mist(t);fog.visible=mist(t)>0;cones.forEach(o=>o.visible=b>0);dust.visible=b>0;
    al.set(3.2,(.33+.62*g)*lerp(1,f,.5),.6,2.0);gm.roof.copy(al);gm.roof.y*=.8;gm.roof.w=2.7;gm.uniforms.uT.value=t;gm.uniforms.uI.value=(.75+2.6*g)*f*(1-.3*calm(t));H.updateMatrixWorld(true);gm.uniforms.uYI.value.copy(H.matrixWorld).invert();
    Y.position.y=height(yx,yz)+.01;Y.userData.pose(step(t),t);const k=look(t);
    hs.forEach((h,i)=>{const kk=clamp(k*1.25-.08*i),e=kk*kk*(3-2*kk);h.o.userData.up=lerp(h.low+.05*S(t*.7+h.ph)*(1-calm(t)),.16,e);h.o.userData.yaw=h.yaw*e;h.o.userData.go(0,h.ph,t,0);});
    // байлау жібі: ноқтадан қазыққа
    hs[0].o.updateMatrixWorld(true);hs[0].o.userData.h.localToWorld(q0.set(0,-.17,-.28));q1.set(...peg);tie.position.copy(q0).lerp(q1,.5);tie.scale.set(1,q0.distanceTo(q1),1);tie.quaternion.setFromUnitVectors(up,q1.sub(q0).normalize());
    // нағыз жарық көзі қосылмайды: арбаның есік жарығы осы көріністе ақ үйге ауысады, сәулемен бірге төбеге көтеріледі
    if(t>=CUT){const l=arba.lights[0];l.position.copy(DOOR).lerp(TOP,h);l.intensity=lerp((5+9*g)*f*(1-.35*calm(t)),165*f,h*h)*(1-.94*fade(t))*(1-D);l.distance=lerp(15,75,h);l.decay=lerp(1.7,1.5,h);l.color.set('#ffc873');}
  }};}
