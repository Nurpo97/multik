// АУА РАЙЫ: әр көріністің өз уақыты мен ауа райы (аспан, күн, бұлт, тұман, қар, жаңбыр). Бәрі тек t-ге тәуелді.
import * as THREE from 'three';
import {rnd} from '../../lib/mult.js';
import {sky} from '../делүн_болдақ_3d/жарық.js';
import {U,SL} from '../делүн_болдақ_3d/түн.js';
const TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n',A3=a=>new THREE.Vector3(...a),dir=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));};
// low/mid/top — көкжиек, орта, төбе; cl — бұлт [мөлшері, қалыңдығы, көлеңкесі, жарығы]; az: 0 — солтүстік (−Z), 90 — шығыс
const B={low:[.62,.66,.70],mid:[.26,.40,.62],top:[.055,.13,.34],sun:[140,48],sunC:'#fff0d8',sunI:3.3,glow:.4,disc:0,cl:[.45,.8,[.46,.50,.57],[1.05,1.03,1.0]],hemi:['#a9bfe0','#7a6a48',1.35],fill:['#a8b8dc',.55],fog:['#9fb0c4',.0020],hc:[.40,.47,.56],n:0,lamp:.25,star:0,moon:[-40,20],snow:0,wind:1,ex:1.15,fall:0,shade:0};
export const AUA={
 күндіз:{},                                                                    // ашық күн, ақша бұлт
 таң:{low:[1.0,.62,.36],mid:[.52,.52,.60],top:[.12,.20,.40],sun:[38,9],sunC:'#ffc58a',sunI:2.6,glow:1,disc:1,cl:[.35,.6,[.40,.36,.42],[1.15,.75,.50]],hemi:['#b3b6cc','#6d5c48',1.15],fill:['#a9b0cc',.5],fog:['#b9a798',.0062],hc:[.52,.45,.41]},
 түн_айлы:{low:[.040,.066,.145],mid:[.014,.028,.085],top:[.004,.010,.038],sun:[-28,34],sunC:'#8fb0ff',sunI:1.05,glow:0,cl:[.30,.5,[.012,.020,.045],[.05,.075,.13]],hemi:['#5570b4','#20243a',.95],fill:['#5f78c8',.32],fog:['#1d2742',.0038],hc:[.020,.031,.066],n:1,lamp:1,star:1,moon:[-28,23]},
 қар:{low:[.62,.66,.72],mid:[.50,.55,.63],top:[.36,.42,.52],sun:[-60,24],sunC:'#e8ecf6',sunI:.85,glow:.12,cl:[.95,.9,[.44,.49,.57],[.68,.72,.78]],hemi:['#c3cfe2','#aab2c0',1.75],fill:['#d2dae8',1.0],fog:['#a7b2c2',.0088],hc:[.46,.52,.60],snow:1,fall:1,wind:1.6},
 жаңбыр_алды:{low:[.44,.45,.40],mid:[.13,.155,.185],top:[.060,.075,.10],sun:[-75,16],sunC:'#ffdca0',sunI:2.6,glow:.25,cl:[1.0,1.0,[.048,.058,.078],[.22,.235,.26]],hemi:['#a3b0c4','#6e6650',1.75],fill:['#93a2bc',.8],fog:['#6d7780',.0044],hc:[.20,.225,.245],wind:2.4,shade:1},
 күз_алтын:{low:[1.0,.76,.42],mid:[.45,.52,.60],top:[.10,.20,.42],sun:[-62,17],sunC:'#ffc070',sunI:3.7,glow:.8,cl:[.38,.6,[.50,.44,.42],[1.2,.92,.66]],hemi:['#a8b4cc','#7d6640',1.10],fill:['#a3b0d0',.45],fog:['#c0a27c',.0030],hc:[.55,.43,.31]},
 ымырт_шаң:{low:[1.15,.46,.15],mid:[.50,.24,.18],top:[.080,.075,.16],sun:[8,4.5],sunC:'#ff9446',sunI:2.6,glow:1.3,disc:1,cl:[.55,.7,[.17,.10,.12],[1.1,.42,.17]],hemi:['#7d6f86','#5a3a28',.85],fill:['#8a7f9e',.35],fog:['#96603c',.0068],hc:[.46,.23,.115],wind:1.6},
 ерте_күн:{low:[.80,.80,.74],mid:[.30,.47,.66],top:[.065,.16,.38],sun:[64,24],sunC:'#ffe2b0',sunI:3.4,glow:.6,cl:[.30,.6,[.52,.55,.60],[1.1,1.04,.95]],hemi:['#a9c0de','#7d6c48',1.25],fill:['#a8b8dc',.5],fog:['#a9b4bc',.0026],hc:[.44,.48,.51]},
 тұман:{low:[.74,.68,.60],mid:[.52,.54,.57],top:[.24,.31,.42],sun:[52,11],sunC:'#ffd9ac',sunI:1.9,glow:.7,cl:[.55,.6,[.46,.45,.48],[.95,.82,.68]],hemi:['#b9bfca','#7b6d58',1.35],fill:['#b3b8c6',.6],fog:['#b4aca0',.024],hc:[.54,.51,.47],wind:.5},
 таң_ашық:{low:[1.0,.68,.40],mid:[.44,.52,.63],top:[.10,.20,.42],sun:[62,13],sunC:'#ffc890',sunI:3.0,glow:.9,cl:[.32,.6,[.42,.40,.45],[1.15,.82,.58]],hemi:['#adb8d0','#75634a',1.15],fill:['#a9b4d0',.5],fog:['#b3a596',.0034],hc:[.47,.44,.43]},
 кеш:{low:[.95,.44,.20],mid:[.35,.30,.29],top:[.055,.075,.17],sun:[-52,6],sunC:'#ff9f5a',sunI:1.9,glow:1.1,cl:[.5,.7,[.16,.13,.13],[.95,.55,.27]],hemi:['#8a8a96','#5a4634',.98],fill:['#8790b4',.45],fog:['#7f6e5c',.0040],hc:[.31,.245,.185],n:.18,lamp:.8},
 кеш_соңы:{low:[.42,.25,.14],mid:[.10,.12,.17],top:[.022,.034,.095],sun:[-60,3],sunC:'#c98a78',sunI:.75,glow:.5,cl:[.6,.8,[.055,.060,.08],[.32,.22,.14]],hemi:['#6673a0','#3e3638',1.0],fill:['#6f7fb4',.45],fog:['#3c4350',.0050],hc:[.095,.112,.145],n:.5,lamp:1,star:.35},
 түн_қою:{low:[.036,.055,.115],mid:[.012,.023,.070],top:[.003,.008,.030],sun:[60,40],sunC:'#8fb0ff',sunI:.95,glow:0,cl:[.42,.6,[.010,.017,.038],[.040,.060,.105]],hemi:['#566fae','#262a40',1.0],fill:['#6680c8',.4],fog:['#1a2340',.0044],hc:[.018,.028,.060],n:1,lamp:1,star:1,moon:[60,30]},
 дауыл:{low:[.26,.28,.28],mid:[.085,.105,.13],top:[.038,.05,.072],sun:[-60,24],sunC:'#c8d4de',sunI:1.25,glow:.15,cl:[1,1,[.032,.040,.054],[.15,.165,.185]],hemi:['#7f90a6','#4a4a42',1.25],fill:['#7a8ba4',.5],fog:['#4b555f',.0060],hc:[.135,.155,.175],wind:3.2,shade:1},
 найзағай:{low:[.24,.25,.27],mid:[.075,.09,.12],top:[.03,.04,.062],sun:[-70,20],sunC:'#b8c8dc',sunI:1.15,glow:.1,cl:[1,1,[.028,.036,.052],[.13,.145,.175]],hemi:['#7688a6','#454540',1.15],fill:['#7488a8',.5],fog:['#434c58',.0062],hc:[.12,.14,.165],wind:2.8,shade:1},
 қыс_сұр:{low:[.50,.53,.57],mid:[.36,.40,.46],top:[.25,.29,.36],sun:[70,18],sunC:'#dfe5f0',sunI:.6,glow:.05,cl:[1,.9,[.33,.37,.43],[.52,.55,.60]],hemi:['#b3bfd0','#98a1b0',1.35],fill:['#b0bccf',.7],fog:['#8b95a4',.0125],hc:[.36,.41,.48],snow:.92,fall:1,wind:2.0,ex:1.0},
 бұлтты:{low:[.60,.60,.57],mid:[.36,.39,.43],top:[.18,.21,.27],sun:[-58,30],sunC:'#fff0d6',sunI:1.9,glow:.2,cl:[.95,1,[.21,.23,.26],[.66,.66,.65]],hemi:['#a4b0c2','#6c614a',1.35],fill:['#a0aec4',.55],fog:['#8c949b',.0036],hc:[.32,.345,.37],wind:1.8},
 жел:{low:[.72,.70,.62],mid:[.30,.36,.44],top:[.10,.14,.22],sun:[-50,28],sunC:'#ffe6bd',sunI:2.6,glow:.35,cl:[.78,1,[.16,.185,.225],[.86,.84,.80]],hemi:['#9fb0ca','#6e6146',1.15],fill:['#9aaccc',.4],fog:['#93a0ab',.0030],hc:[.33,.375,.42],wind:2.6},
 іш:{low:[.02,.012,.008],mid:[.01,.007,.006],top:[.004,.004,.006],sunI:0,cl:[0,0,[0,0,0],[0,0,0]],hemi:['#6a4a34','#2a1810',.42],fill:['#5a6a9a',.14],fog:['#000000',0],hc:[.03,.02,.015],n:.9,lamp:1,wind:0}
};
const RAIN={value:0};
export function makeAua(scene){scene.fog=new THREE.FogExp2('#888',.003);
  const u={uTp:{value:A3([0,0,0])},uMd:{value:A3([0,0,0])},uLw:{value:A3([0,0,0])},uSC:{value:A3([1,.8,.5])},uSd:{value:A3([0,1,0])},uGw:{value:0},uDk:{value:0},uCl:{value:A3([0,0,0])},uC0:{value:A3([0,0,0])},uC1:{value:A3([0,0,0])},uT:{value:0},uMn:U.uMoon,uNt:{value:0},uW:{value:1}};
  const dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform vec3 uTp,uMd,uLw,uSC,uSd,uCl,uC0,uC1,uMn;uniform float uGw,uDk,uT,uNt,uW;varying vec3 d;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.),g=max(dot(v,uSd),0.),aa=.5+.5*dot(normalize(vec3(v.x,0.,v.z)+1e-4),normalize(vec3(uSd.x,0.,uSd.z)));
    vec3 lw=mix(mix(uLw,uMd,.45),uLw,mix(1.,pow(aa,2.),clamp(uGw,0.,1.))),c=mix(lw,uMd,smoothstep(.015,.24,y));c=mix(c,uTp,smoothstep(.14,.62,y));
    c+=uSC*uGw*(pow(g,9.)*.10+pow(g,60.)*.28+pow(g,600.)*.8)+uSC*uDk*7.*smoothstep(.99982,.99992,dot(v,uSd));
    // бұлт: екі қабат, күн жақ шеті ашық
    if(uCl.x>0.){vec2 p=v.xz/(v.y+.13),w=vec2(uT*.010*uW,uT*.004*uW);float a=fb(p*.62+w),b=fb(p*1.5+w*1.7+a*1.3),q=a*.68+b*.32,e=mix(.66,.24,uCl.x),k=smoothstep(e,e+.20,q),q2=fb((p+normalize(uSd.xz+1e-4)*.22)*.62+w)*.68+b*.32,li=clamp(.45+(q-q2)*5.5,0.,1.);
     vec3 cc=mix(uC0,uC1,li*(1.-.55*uCl.y*smoothstep(e+.05,e+.42,q)));cc+=uSC*uGw*pow(g,10.)*.35*(1.-k*.6);k*=smoothstep(.0,.10,y)*mix(.92,1.,uCl.x);c=mix(c,mix(cc,lw,exp(-y*11.)*.75),k);}
    if(uNt>0.){float m=max(dot(v,uMn),0.);c+=vec3(.20,.30,.52)*(pow(m,1400.)*.22+pow(m,140.)*.10+pow(m,14.)*.06)*uNt;vec3 X=normalize(cross(vec3(0.,1.,0.),uMn)),Y=cross(uMn,X);vec2 e=vec2(dot(v,X),dot(v,Y))/.0185;float r=length(e),disc=1.-smoothstep(.93,1.,r);
     float mr=n(e*2.3+4.)*.6+n(e*5.+9.)*.4;c=mix(c,vec3(1.75,1.68,1.42)*(.62+.55*mr),disc*step(0.,dot(v,uMn))*uNt);}
    gl_FragColor=vec4(c,1.);${TM}}`}));dome.renderOrder=-10;scene.add(dome);
  const N2=1900,P2=new Float32Array(N2*3),C2=new Float32Array(N2*3);for(let i=0;i<N2;i++){const a=rnd(i+.17)*6.283,y=.05+rnd(i+.63)**1.25*.92,r=Math.sqrt(1-Math.min(.98,y*y)),k=.25+.95*rnd(i+.29)**3,w=rnd(i+.81);P2.set([Math.cos(a)*r*850,y*850,Math.sin(a)*r*850],i*3);C2.set([k*(.80+.3*w),k*.92,k*(1.12-.3*w)],i*3);}
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(P2,3));g2.setAttribute('color',new THREE.BufferAttribute(C2,3));const st=new THREE.Points(g2,new THREE.PointsMaterial({vertexColors:true,size:2.1,sizeAttenuation:false,transparent:true,fog:false}));scene.add(st);
  const hemi=new THREE.HemisphereLight('#fff','#888',1),sun=new THREE.DirectionalLight('#fff',1),fill=new THREE.DirectionalLight('#fff',1);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target,fill,fill.target);
  // үш нағыз от жарығы: әр көрініс өзіне қояды
  const PL=[0,1,2].map(()=>{const l=new THREE.PointLight('#ffb35c',0,20,1.6);scene.add(l);return l;});
  // қар мен жаңбыр: камера айналасындағы қорапта айналып түседі
  const fall=(n,rain)=>{const a=new Float32Array(n*(rain?2:1)*4),p=new Float32Array(n*(rain?2:1)*3);for(let i=0;i<n;i++)for(let k=0;k<(rain?2:1);k++)a.set([rnd(i+.1),rnd(i+.37),rnd(i+.61),rain?k:rnd(i+.83)],(i*(rain?2:1)+k)*4);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('a',new THREE.BufferAttribute(a,4));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:u.uT,uO:{value:1},uC:{value:A3([0,0,0])}},vertexShader:`uniform float uT;attribute vec4 a;varying float o;void main(){vec3 B=vec3(${rain?'34.,18.,34.':'30.,16.,30.'}),v=${rain?'vec3(-3.2,-15.,1.2)':'vec3(-2.6-1.2*a.w,-1.5-.9*a.w,.9)'},p=a.xyz*B+v*uT;${rain?'':'p.x+=.5*sin(uT*1.1+a.w*40.);p.z+=.4*cos(uT*.9+a.w*31.);'}
      p=mod(p-cameraPosition,B)-B*.5+cameraPosition;${rain?'p+=vec3(.07,.33,-.025)*a.w;':''}vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float D=-m.z;o=smoothstep(.8,2.5,D)*(1.-smoothstep(9.,16.,D));${rain?'':'gl_PointSize=clamp((.035+.03*a.w)*projectionMatrix[1][1]*540./D,1.5,13.);'}}`,
     fragmentShader:`uniform float uO;uniform vec3 uC;varying float o;void main(){${rain?'gl_FragColor=vec4(uC,o*uO*.30);':'float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(uC,o*uO*(1.-d*d)*.85);'}${TM}}`});const o=rain?new THREE.LineSegments(g,m):new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=12;o.visible=false;scene.add(o);return o;};
  const snowF=fall(5200,false),rainF=fall(5200,true);let own=null,cur=null;const C=new THREE.Color();
  return {PL,sun,dome,hemi,adopt(g){if(own)g.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isMeshStandardMaterial&&!m.userData.fire&&!own.has(m))own.set(m,[m.emissiveIntensity,m.envMapIntensity]);});},set(name,t,at,{R,span=60,rain=0,over={}}={}){const p={...B,...AUA[name],...over};cur=p;u.uT.value=t;for(const [k,a] of [['uTp',p.top],['uMd',p.mid],['uLw',p.low],['uC0',p.cl[2]],['uC1',p.cl[3]]])u[k].value.set(...a);u.uCl.value.set(p.cl[0],p.cl[1],0);u.uSC.value.set(...C.set(p.sunC).toArray());u.uSd.value.copy(dir(...p.sun));u.uGw.value=p.glow;u.uDk.value=p.disc;u.uNt.value=p.n>.95?1:0;u.uW.value=p.wind||.3;
    sky.uSun.value.copy(p.n>.5?dir(180,-20):u.uSd.value);U.uMoon.value.copy(dir(...p.moon));st.visible=p.star>0;st.material.opacity=p.star;
    sun.color.set(p.sunC);sun.intensity=p.sunI;sun.target.position.copy(at);sun.position.copy(at).addScaledVector(dir(...p.sun),130);{const c=sun.shadow.camera;c.left=c.bottom=-span;c.right=c.top=span;c.near=1;c.far=300;c.updateProjectionMatrix();}
    hemi.color.set(p.hemi[0]);hemi.groundColor.set(p.hemi[1]);hemi.intensity=p.hemi[2];fill.color.set(p.fill[0]);fill.intensity=p.fill[1];fill.target.position.copy(at);fill.position.set(at.x+18,at.y+22,at.z+34);
    scene.fog.color.set(p.fog[0]);scene.fog.density=p.fog[1];sky.uFog.value.copy(scene.fog.color);U.uHC.value.setRGB(...p.hc);
    const n=p.n;U.uT.value=t;U.uN.value=n;U.uL.value=p.lamp;U.uWind.value=p.wind;U.uSnow.value=p.snow;U.uCalm.value=0;U.uBeam.value=0;U.uD.value=0;U.uGl.value=.5;SL.z=0;const k=(a,b)=>a+(b-a)*n;U.uK.value.setRGB(k(1,.13),k(1,.17),k(1,.27));if(R)R.toneMappingExposure=p.ex;
    snowF.visible=p.fall>0;rainF.visible=rain>0;rainF.material.uniforms.uO.value=rain;snowF.material.uniforms.uC.value.set(.86,.90,.98);rainF.material.uniforms.uC.value.set(.62,.68,.76);
    if(!own){own=new Map();this.adopt(scene);}if(over.flash){hemi.intensity+=over.flash;}
    own.forEach((v,m)=>{m.emissiveIntensity=v[0]*k(1,.10);m.envMapIntensity=v[1]*k(1,.25);});
    PL.forEach(l=>{l.intensity=0;});return p;},
   follow(c){dome.position.set(c.x,0,c.z);st.position.copy(dome.position);}};}
