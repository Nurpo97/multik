// ТҮТІН: біртұтас жұмсақ лента. Ортасы желмен иіледі, ішіндегі бұйрасы үздіксіз шумен жоғары ағады.
import * as THREE from 'three';
import {U,NOISE} from './түн.js';
export function makeSmoke(scene,L,k0=1){const S=44,n=L.length,g=new THREE.InstancedBufferGeometry(),v=[],ix=[];for(let j=0;j<=S;j++)for(const u of [-1,0,1])v.push(u,j/S,0);for(let j=0;j<S;j++)for(const i of [0,1]){const p=j*3+i;ix.push(p,p+1,p+3,p+1,p+4,p+3);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);const P=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3),Q=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
  L.forEach((o,i)=>{P.setXYZ(i,o.x,o.y,o.z);Q.setXYZ(i,o.b??-99,o.ph,o.s||1);});g.setAttribute('aP',P);g.setAttribute('aQ',Q);g.instanceCount=n;const uT={value:0};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT,uA:{value:k0},uK:U.uK,uN:U.uN},
   vertexShader:`uniform float uT;attribute vec3 aP,aQ;varying vec2 p;varying float ph,liv;
    vec3 ce(float k){float a=.03+.34*k,b=k*8.5-uT*1.15+aQ.y,w=2.5*pow(k,1.55);float cu=a*(sin(b)+.4*sin(b*2.1+1.)),cv=a*.6*cos(b*1.3+2.);return aP+aQ.z*vec3(w*.86-cu*.5+cv*.3,3.9*pow(k,.88),w*.5+cu*.86+cv*.2);}
    void main(){float k=position.y;p=position.xy;ph=aQ.y;liv=smoothstep(0.,.6,(uT-aQ.x)-k*4.);vec3 c=ce(k),T=ce(k+.02)-ce(k-.02),V=c-cameraPosition;vec3 s=normalize(cross(T,V));c+=s*position.x*aQ.z*(.13+.80*pow(k,.8));gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
   fragmentShader:`uniform float uT,uA,uN;uniform vec3 uK;varying vec2 p;varying float ph,liv;`+NOISE+`void main(){float k=p.y,v=pow(k,.88)*5.2-uT*.95,z=.35+.9*k;
    float n=fb(vec2(p.x*1.1*z+ph,v*1.25)),n1=fb(vec2(p.x*1.5*z+ph+4.,v*1.7+n*2.));float x=p.x+(n-.5)*1.25+(n1-.5)*.7;   // бұйра: шу шуды бұрады
    float c=fb(vec2(x*2.1+ph*2.,v*2.3+n1*2.4));float d=exp(-x*x*5.5)*(.30+1.05*smoothstep(.28,.74,c));d*=1.-smoothstep(.62,1.,abs(p.x));
    d*=smoothstep(0.,.05,k)*pow(1.-k,1.25)*liv;vec3 col=vec3(.150,.153,.176)*min(uK*2.1,vec3(1.))+vec3(.55,.20,.05)*uN*.30*pow(1.-k,7.);gl_FragColor=vec4(col,d*uA);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o);return {o,set(i,x,y,z){P.setXYZ(i,x,y,z);P.needsUpdate=true;},update(t){uT.value=t;}};}
