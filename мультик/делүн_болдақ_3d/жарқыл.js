// ЖАРҚЫЛ (bloom): кадр жоғары дәлдікпен түсіріледі, шектен асқан ең жарық нүктелер ғана (жалын, ай) жұмсақ жайылады.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',T=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
export const LIMIT=1.35;                                                         // киіздің жарығы бұдан төмен, сондықтан өрнегі ағармайды
export function makeBloom(W=1920,H=1080){const M=T(W,H,{depthBuffer:true,samples:4}),L=[4,8,16].map(k=>[T(W/k,H/k|0),T(W/k,H/k|0)]);
  const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false});
  const cut=sm({t:{value:M.texture},p:{value:new THREE.Vector2(1/W,1/H)}},`uniform sampler2D t;uniform vec2 p;varying vec2 v;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*p).rgb,vec3(6.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(${LIMIT},${LIMIT}+.9,m);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`);
  const blur=sm({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.1964;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.2969;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}');
  const mix=sm({t:{value:M.texture},a:{value:L[0][0].texture},b:{value:L[1][0].texture},c:{value:L[2][0].texture},k:{value:1}},`uniform float k;uniform sampler2D t,a,b,c;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb+texture2D(a,v).rgb*.34+texture2D(b,v).rgb*.26+texture2D(c,v).rgb*.20,1.);gl_FragColor.rgb*=k;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`),q=new FullScreenQuad();
  const go=(R,m,t)=>{q.material=m;R.setRenderTarget(t);q.render(R);};
  return {render(R,S,cam,k=1){mix.uniforms.k.value=k;R.setRenderTarget(M);R.clear();R.render(S,cam);go(R,cut,L[0][0]);
    L.forEach(([A,B],i)=>{const src=i?L[i-1][0]:A,w=A.width,h=A.height;blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(1/w,0);go(R,blur,B);blur.uniforms.t.value=B.texture;blur.uniforms.d.value.set(0,1/h);go(R,blur,A);});go(R,mix,null);}};}
