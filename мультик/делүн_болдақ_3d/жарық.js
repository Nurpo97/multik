// ЖАРЫҚ: ымырт аспаны, батқан күннің қызғылт жарығы, көк көлеңке, алғашқы жұлдыздар, тұман.
import * as THREE from 'three';
import {rnd} from '../../lib/mult.js';
const col=c=>new THREE.Color(c);
export const FOG='#666a80';
// аспан түстері: өзен де осыны шағылыстырады
export const sky={uSun:{value:new THREE.Vector3(-.42,.075,-.9).normalize()},uLow:{value:col('#ffa95e')},uMid:{value:col('#4f6c94')},uTop:{value:col('#050f3a')},uFog:{value:col(FOG)}};
export function makeLight(scene,wide=false){
  scene.fog=new THREE.FogExp2(FOG,.0038);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...sky,uT:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform vec3 uSun,uLow,uMid,uTop;uniform float uT;varying vec3 d;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.),a=max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.);
   vec3 low=mix(vec3(.50,.27,.19),uLow,pow(a,2.));vec3 c=mix(low,uMid,smoothstep(.03,.30,y));c=mix(c,uTop,smoothstep(.12,.36,y));
   float g=max(dot(v,uSun),0.);c+=vec3(1.,.55,.22)*(pow(g,26.)*.5+pow(g,420.)*1.2);
   vec2 p=v.xz/(v.y+.16);float q=smoothstep(.5,.78,fb(vec2(p.x*.55+uT*.006,p.y*1.5)));q*=smoothstep(.02,.14,y)*(1.-smoothstep(.5,.85,y));
   c=mix(c,mix(vec3(.17,.20,.32),vec3(1.,.58,.34),pow(a,1.5)*(1.-smoothstep(.1,.5,y))),q*.75);gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));scene.add(dome);
  const N=420,P=new Float32Array(N*3);for(let i=0;i<N;i++){const a=rnd(i)*6.283,y=.28+rnd(i+.4)*.7,r=Math.sqrt(1-Math.min(.98,y*y));P.set([Math.cos(a)*r*850,y*850,Math.sin(a)*r*850],i*3);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(P,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff4e0',size:2.2,sizeAttenuation:false,transparent:true,opacity:.7,fog:false}));scene.add(stars);
  scene.add(new THREE.HemisphereLight('#8a88ac','#4a3a34',1.25));
  const sun=new THREE.DirectionalLight('#ff9a5c',3.0);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-34,right:34,top:22,bottom:-22,near:1,far:160});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  // wide: көлеңке бүкіл ауылға түседі (бағыты, түсі, күші сол күйі), орны қозғалмайды
  if(wide){sun.shadow.mapSize.set(8192,4096);Object.assign(sun.shadow.camera,{left:-150,right:150,top:52,bottom:-46,near:1,far:460});sun.shadow.bias=-.00022;}
  const fill=new THREE.DirectionalLight('#8b93d6',.75);scene.add(fill,fill.target);                  // камера жақтан салқын жарық
  return {update(t,p){dome.position.set(p.x,0,p.z);stars.position.copy(dome.position);dome.material.uniforms.uT.value=t;stars.material.opacity=.45+.3*Math.min(1,t/16);
    const d=new THREE.Vector3(-.42,.24,-.9).normalize();if(wide)sun.target.position.set(0,1,-105);else sun.target.position.set(p.x,p.y+1,p.z-4);sun.position.copy(sun.target.position).addScaledVector(d,wide?230:70);fill.target.position.copy(sun.target.position);fill.position.set(p.x+18,p.y+22,p.z+34);}};}
