// ОТ: көп тілді жалын, ұшқын, жердегі жарық дағы. Бәрі instancing, тек t-ге тәуелді.
import * as THREE from 'three';
import {rnd} from '../../lib/mult.js';
import {U,NOISE,FLAME} from './түн.js';
import {tex} from './материал.js';
const TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// L: [{x,y,z,w,h,sd,b}] — түбінің орны, жарты ені, биіктігі, туған уақыты. dyn: алғашқы dyn дана әр кадрда жылжиды
export function makeFlames(scene,L){const n=L.length,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,1,1,1);q.translate(0,.5,0);g.index=q.index;g.setAttribute('position',q.attributes.position);
  const P=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),Q=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),uT={value:0};
  const set=(i,o)=>{P.setXYZW(i,o.x,o.y,o.z,o.w);Q.setXYZW(i,o.h,o.sd||0,o.b??-9,o.lean||0);P.needsUpdate=Q.needsUpdate=true;};L.forEach((o,i)=>set(i,o));g.setAttribute('aP',P);g.setAttribute('aQ',Q);g.instanceCount=n;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT,uCalm:U.uCalm},
   vertexShader:`uniform float uT,uCalm;attribute vec4 aP,aQ;varying vec2 p;varying float s;void main(){float k=clamp((uT-aQ.z)*1.4,0.,1.)*(1.-.42*uCalm);p=vec2(position.x,position.y);s=aQ.y;vec3 R=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
    vec3 w=aP.xyz+R*position.x*aP.w*k+vec3(0.,position.y*aQ.x*k,0.)+vec3(0.,0.,aQ.w*position.y*position.y*aQ.x);vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;}`,
   fragmentShader:'uniform float uT,uCalm;varying vec2 p;varying float s;'+NOISE+FLAME+'void main(){vec4 f=flame(p,s,uT+s*3.1);if(f.a<.004)discard;gl_FragColor=vec4(f.rgb*(1.-.30*uCalm),1.);'+TM+'gl_FragColor=vec4(gl_FragColor.rgb*f.a,f.a*.8);}'});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;scene.add(o);return {o,set,update(t){uT.value=t;}};}
// ұшқын: жалын үстінен бұратылып көтеріліп, сөнеді. L: [{x,y,z,h,b}]
export function makeSparks(scene,L,PN=16){const N=L.length*PN,A=new Float32Array(N*3),B=new Float32Array(N*4),uT={value:0};const put=(i,o)=>{for(let j=0;j<PN;j++)A.set([o.x,o.y,o.z],(i*PN+j)*3);};
  L.forEach((o,i)=>{put(i,o);for(let j=0;j<PN;j++)B.set([rnd(i*7.3+j*1.9),rnd(i*3.1+j*2.7+.4),o.h,o.b??-9],(i*PN+j)*4);});
  const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(A,3);g.setAttribute('position',pa);g.setAttribute('a',new THREE.BufferAttribute(B,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT,uCalm:U.uCalm},
   vertexShader:`uniform float uT,uCalm;attribute vec4 a;varying float o;void main(){float L=1.1+1.3*a.y,k=fract(uT/L+a.x),c=floor(uT/L+a.x),r=fract(sin(c*12.9+a.x*78.2)*43758.5),an=r*6.28+k*(3.+4.*a.y);
    vec3 p=position+vec3(cos(an)*(.07+.26*k)+.4*k*k,a.z*(.35+k*(1.6+1.6*a.y)),sin(an)*(.07+.26*k)+.22*k*k);o=(1.-k)*smoothstep(0.,.08,k)*step(a.w+1.,uT)*step(.25,r)*(.7+.3*sin(uT*31.+a.x*40.))*(1.-.8*uCalm);
    vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.030*projectionMatrix[1][1]*540./-m.z,1.5,4.6);o*=min(1.,45./-m.z);}`,
   fragmentShader:'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||o<=0.)discard;gl_FragColor=vec4(vec3(2.8,1.05,.20),o*(1.-d*d));'+TM+'}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=7;scene.add(o);return {o,set(i,v){put(i,v);pa.needsUpdate=true;},update(t){uT.value=t;}};}
// жердегі жарық дағы: бедермен бірге иіледі, топырақтың өз текстурасын жылы түспен ашады. L: [{x,z,r,b,k,ph}]
export function makePools(parent,L,height){const S=10,pos=[],uv=[],a=[],ix=[];L.forEach(o=>{const b0=pos.length/3;for(let j=0;j<=S;j++)for(let i=0;i<=S;i++){const u=i/S*2-1,v=j/S*2-1,x=o.x+u*o.r,z=o.z+v*o.r;pos.push(x,height(x,z)+.05,z);uv.push(u,v);a.push(o.b,o.k,o.ph,o.l?1:0);}
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=b0+j*(S+1)+i;ix.push(p,p+S+1,p+1,p+1,p+S+1,p+S+2);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('a',new THREE.Float32BufferAttribute(a,4));g.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{uT:U.uT,uN:U.uL,uCalm:U.uCalm,uS:{value:tex('soil').map}},
   vertexShader:'attribute vec4 a;varying vec2 u;varying vec4 q;varying vec3 w;void main(){u=uv;q=a;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float uT,uN,uCalm;uniform sampler2D uS;varying vec2 u;varying vec4 q;varying vec3 w;void main(){float r=length(u),f=pow(max(1.-r,0.),2.)*(.55+.9/(1.+r*r*22.));float fl=1.+.09*sin(uT*11.3+q.z*6.3)+.07*sin(uT*7.7+q.z*17.);
    vec3 s=texture2D(uS,vec2(w.x,-w.z)/4.6).rgb;gl_FragColor=vec4(s*vec3(1.,.53,.17)*2.1,f*q.y*fl*smoothstep(q.x,q.x+.9,uT)*mix(.18,1.,uN)*(1.-.35*uCalm));${TM}}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=2;parent.add(o);return o;}
