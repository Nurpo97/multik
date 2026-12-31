// ТҮН: ымырттан түнге ауысудың ортақ сандары, жалын мен киіздің ішкі жарығының шейдерлері. Бәрі тек t-ге тәуелді.
import * as THREE from 'three';
import {ease,clamp} from '../../lib/mult.js';
import {CUT,calm,beam,dawn,line} from './жол.js';
// күн жарығының төменгі шегі: барлық қалыпты материалға ортақ (x — биіктік, y — жұмсақтығы, z — қосулы ма)
export const SL={x:0,y:1,z:0};
for(const k of ['standard','physical'])THREE.ShaderLib[k].uniforms.uSL={value:SL};
// шет тегістегенде түс үшбұрыштың сыртына шығып, жалған жарқыл бермесін: түс тек үшбұрыштың ішінен алынады
for(const k of ['color_pars_vertex','color_pars_fragment'])THREE.ShaderChunk[k]=THREE.ShaderChunk[k].replace(/varying/g,'centroid varying');
THREE.ShaderChunk.lights_pars_begin='uniform vec3 uSL;\n'+THREE.ShaderChunk.lights_pars_begin;
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );if(UNROLLED_LOOP_INDEX==0)directLight.color*=mix(1.,smoothstep(uSL.x-uSL.y,uSL.x+uSL.y,cameraPosition.y-dot(vViewPosition,viewMatrix[1].xyz)),uSL.z);');
export const NIGHT0=4,NIGHT=4,LIT0=5.2,LIT=6.2;                              // түн 4-8 секундта түседі; үйлер 5,2-ден бастап бірінен соң бірі жанады
export const night=t=>ease(clamp((t-NIGHT0)/NIGHT));
export const flick=(t,p=0)=>1+.09*Math.sin(t*11.3+p)+.06*Math.sin(t*17.9+1+p*2)+.05*Math.sin(t*5.3+p*3);
const c3=(...a)=>new THREE.Color(...a);
// uT — түн сахнасының уақыты, uN — 0 ымырт … 1 түн, uHC — алыстағы тұман түсі, uK — өзі жарық шығармайтын көбік, түтіннің жарықтығы
export const U={uT:{value:-1e3},uN:{value:0},uHC:{value:c3(.215,.205,.255)},uK:{value:c3(1,1,1)},uMoon:{value:new THREE.Vector3(-.735,.196,-.675).normalize()},
 // uCalm — бәрі тынған сәт, uBeam — алтын сәуленің күші, uWind — желдің күші, uGl — жоғарыдан қарағанда ай жарығының өзенге шашырауы
 uCalm:{value:0},uBeam:{value:0},uWind:{value:1},uFi:{value:Array.from({length:9},()=>new THREE.Vector3(0,-99,0))},uGl:{value:.85},
 // uD — таң (0 түн … 1 таң)
 uD:{value:0},
 // uL — үйлер мен оттың түнгі жарығы: таңда аспаннан кешірек, біртіндеп бәсеңдейді
 uL:{value:0},
 // uSnow — жердегі қар (0 жоқ … 1 қалың)
 uSnow:{value:0}};
const M1=U.uMoon.value.clone(),M2=new THREE.Vector3(-.352,.196,-.915).normalize();
export function moment(t){U.uCalm.value=calm(t);U.uBeam.value=beam(t);U.uWind.value=1-.9*calm(t);U.uGl.value=t<CUT?.72:.12;U.uMoon.value.copy(t<CUT?M1:M2);U.uD.value=dawn(t);SL.x=line(t);SL.y=.7+Math.max(0,SL.x)*.38;SL.z=t>=59.5?1:0;}   // 27-секундтан кейін түн ортасы: ай өзен үстіне ауысқан
// күзгі шөп: түсі жарықтың реңіне қарамай, тәулік бойы бірдей сары-қоңыр (k — қаншалықты)
export const AUTUMN=k=>`{float gL=dot(outgoingLight,vec3(.30,.56,.14));outgoingLight=mix(outgoingLight,gL*vec3(2.12,1.18,.44),${k});}`;
export const NOISE=`
 float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return .54*vn(p)+.29*vn(p*2.07+5.2)+.17*vn(p*4.2+9.7);}`;
// жалын: p.x -1..1, p.y 0..1. Алты тіл бірінің үстіне бірі түседі, шеті қызыл, ортасы сары
export const FLAME=`
 vec4 flame(vec2 p,float sd,float t){if(p.y<-.02||p.y>1.||abs(p.x)>1.)return vec4(0.);float inv=1.,core=0.;
  for(int i=0;i<6;i++){float f=float(i),r=h1(vec2(f+sd,3.7)),r2=h1(vec2(f*1.7+sd,8.1));float hh=(.42+.56*(1.-abs(f-2.5)/3.1))*(.78+.22*sin(t*(3.1+r*3.)+r2*6.3+sd))*(.85+.25*r),y=p.y/hh;if(y>=1.)continue;
   float n=fb(vec2(p.x*1.9+f*7.3+sd,p.y*2.6-t*(1.9+.5*r)))-.5,x=p.x-(f-2.5)*.21*(1.-.55*y)-n*1.0*y-.10*sin(t*(2.3+r)+f*2.1+p.y*5.)*y;
   float w=(.23+.13*r2)*pow(1.-y,.62)*smoothstep(-.12,.16,p.y),k=1.-smoothstep(.25,1.,abs(x)/max(w,.001));inv*=1.-.62*k;core+=k*(1.-y)*.55;}
  float e=1.-inv;e*=smoothstep(.12,.42,fb(vec2(p.x*3.4+sd,p.y*3.2-t*2.7))+(1.-p.y)*.62-.18);
  vec3 c=mix(vec3(1.0,.20,.018),vec3(2.15,.80,.095),smoothstep(.15,.72,e));c=mix(c,vec3(2.7,1.55,.34),smoothstep(.65,1.4,core)*smoothstep(.5,.95,e));
  return vec4(c*(1.-.35*p.y),smoothstep(.04,.42,e)*smoothstep(-.02,.05,p.y));}`;
// киіз арқылы өтетін жарық: aL = (жанатын уақыты, жарықтығы, фазасы, жылылығы); арбадағы үйге тұрақты мән
const ON=`float onL(vec4 L,float t){float d=t-L.x;return d<0.?0.:smoothstep(0.,.9,d)*(1.+.35*sin(d*21.)*exp(-d*2.6))*(.95+.05*sin(t*6.1+L.z*6.3)+.03*sin(t*13.7+L.z*11.));}\n`;
export const ATTR=`#ifdef USE_INSTANCING\nattribute vec4 aL;\n#define AL aL\n#else\nuniform vec4 uAL;\n#define AL uAL\n#endif\n`;
export function translucent(m,kind){const uAL={value:new THREE.Vector4(4.1,.80,.3,.22)};m.al=uAL.value;const body={
  wall:`float a=vU.x*40.,b=vU.y*3.5,w=max(fwidth(a),fwidth(b)),l=min(abs(fract(a+b)-.5),abs(fract(a-b)-.5));
    g=1.-.80*(1.-smoothstep(.04,.13+w,l))*(1.-smoothstep(.25,.8,w));g*=mix(.62,1.12,smoothstep(.02,.55,vU.y))*(1.-.22*smoothstep(.7,1.,vU.y));
    float y=vU.y*1.75,u=vU.x*17.;g*=1.-.55*(1.-smoothstep(.0,.10,y-.12-.62*smoothstep(.45,.62,vn(vec2(u*.55,1.5)))));`,             // төменде сандық пен жүктің көлеңкесі
  roof:`float a=vU.x*76.,w=fwidth(a),l=abs(fract(a)-.5);g=1.-.62*(1.-smoothstep(.07,.24+w,l))*(1.-smoothstep(.35,.9,w));g*=.82+.30*smoothstep(0.,.6,vU.y)-.25*smoothstep(.8,1.,vU.y);`,
  far:`g=.74+.18*smoothstep(.0,.8,vU.y);`}[kind];
  m.onBeforeCompile=s=>{s.uniforms.uTn=U.uT;s.uniforms.uAL=uAL;s.uniforms.uN=U.uL;s.vertexShader=ATTR+'varying vec4 vL;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=AL;vU=uv;');
   s.fragmentShader='uniform float uTn,uN;varying vec4 vL;varying vec2 vU;\n'+NOISE+ON+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {float g=1.;${body}g*=.42+.72*pow(abs(dot(normalize(vNormal),normalize(vViewPosition))),1.3);totalEmissiveRadiance+=min(vec3(1.05),mix(vec3(1.,.31,.056),vec3(1.,.45,.13),vL.w)*diffuseColor.rgb*onL(vL,uTn)*vL.y*g*uN*1.45);}`);};
  m.customProgramCacheKey=()=>'kiiz'+kind;return m;}
// есіктен көрінетін шынайы іш: дөңгелек қабырға, кереге, еден, ортада ошақ пен жалын (көру бұрышына қарай жылжиды)
export function insideMat(){const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uTn:U.uT,uN:U.uN,uHC:U.uHC,uI:{value:1},uAL:{value:new THREE.Vector4(4.1,1,.3,.3)},uYI:{value:new THREE.Matrix4()}},
  vertexShader:ATTR+`uniform mat4 uYI;varying vec3 vP,vC;varying vec4 vL;void main(){vL=AL;vec4 w=vec4(position,1.);
   #ifdef USE_INSTANCING
   vP=position;vC=(inverse(modelMatrix*instanceMatrix)*vec4(cameraPosition,1.)).xyz;w=modelMatrix*instanceMatrix*w;
   #else
   w=modelMatrix*w;vP=(uYI*w).xyz;vC=(uYI*vec4(cameraPosition,1.)).xyz;
   #endif
   gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uTn,uI,uN;uniform vec3 uHC;varying vec3 vP,vC;varying vec4 vL;`+NOISE+FLAME+ON+`
   void main(){vec3 d=normalize(vP-vC);float a=max(dot(d.xz,d.xz),1e-4),b=dot(vP.xz,d.xz),c=dot(vP.xz,vP.xz)-6.4,t=(-b+sqrt(max(b*b-a*c,0.)))/a;vec3 h=vP+d*t,al;
    if(h.y<.1&&d.y<-.001){t=(.1-vP.y)/d.y;h=vP+d*t;float r=length(h.xz);al=mix(vec3(.088,.044,.032),vec3(.106,.056,.038),smoothstep(.40,.60,abs(fract(r*1.15)-.5)*2.))*(r<.62?.45:1.);}
    else{float u=atan(h.x,-h.z)/6.2832,p=u*40.,q=h.y*2.,l=min(abs(fract(p+q)-.5),abs(fract(p-q)-.5));al=vec3(.78,.62,.43);
     if(h.y<1.72){float s=smoothstep(.05,.13,l);al*=mix(.30,1.,s);if(abs(u)<.075&&h.y>.55&&h.y<1.45){vec2 z=vec2(u/.075,(h.y-1.)/.45);float e=max(abs(z.x),abs(z.y)),m=abs(z.x)+abs(z.y);al=e>.86?vec3(.62,.42,.18):(abs(m-.62)<.09?vec3(.62,.42,.18):vec3(.38,.055,.04));}}
     else al*=.45+.4*smoothstep(.1,.3,abs(fract(u*76.)-.5));}
    vec3 q0=h-vec3(0.,.45,0.);vec3 col=al*vec3(1.,.36,.075)*(2.5/(.8+dot(q0,q0)*.55))*(.96+.04*sin(uT*9.));
    vec2 dh=d.xz/sqrt(a);float tf=-dot(vP.xz,dh)/max(dot(d.xz,dh),1e-3);if(tf<t&&tf>0.){vec3 q=vP+d*tf;float s=dot(q.xz,vec2(-dh.y,dh.x));
     vec4 f=flame(vec2(s/.52,(q.y-.17)/1.0),2.3,uT);col=mix(col,f.rgb,f.a*.92);col+=vec3(1.,.38,.08)*.35*exp(-(s*s+pow(q.y-.5,2.))*3.);
     float st=smoothstep(.06,0.,q.y-.17-.05*sin(s*17.))*step(abs(s),.46);col=mix(col,vec3(.05,.022,.012),st*step(.0,q.y));}
    #ifdef USE_INSTANCING
    col*=mix(.10,1.,min(1.,onL(vL,uTn)))*mix(.8,1.,vL.y);
    #endif
    float D=length(vP-vC),fg=1.-exp(-pow(D*.0038,2.));gl_FragColor=vec4(mix(col*uI,uHC,fg*.6),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});m.userData={kind:'glow',tu:0,tint:1};return m;}

// жиек жарығы: pos жақтан түскен жарық заттың шетін ғана алтындайды (нағыз жарық көзі қосылмайды)
export function rimmed(src,{pos,k,col,far=20,amb=.1,gain=1,smooth=false}){const m=src.clone(),o=src.onBeforeCompile,key=src.customProgramCacheKey();m.userData=src.userData;m.onBeforeCompile=(s,r)=>{o.call(m,s,r);Object.assign(s.uniforms,{uRp:{value:pos},uRk:k,uRc:{value:new THREE.Vector3(...col).multiplyScalar(gain)}});
  s.vertexShader='varying vec3 vRw,vRn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRw=(modelMatrix*vec4(position,1.)).xyz;vRn=mat3(modelMatrix)*normal;');
  if(smooth)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');   // жүн дененің бетімен бірдей көлеңкеленеді
  s.fragmentShader='uniform vec3 uRp,uRc;uniform float uRk;varying vec3 vRw,vRn;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{vec3 d=uRp-vRw,N=normalize(vRn);float l=length(d),e=1.-abs(dot(N,normalize(cameraPosition-vRw)));totalEmissiveRadiance+=uRc*uRk*(diffuseColor.rgb+.06)*max(dot(N,d/l)+.15,0.)*(${amb.toFixed(2)}+2.2*e*e*e)*exp(-l/${far.toFixed(1)});}`);};
  m.customProgramCacheKey=()=>key+'rim'+amb+'_'+far+smooth;return m;}
