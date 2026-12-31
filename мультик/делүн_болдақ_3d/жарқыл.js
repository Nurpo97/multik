// ЖАРҚЫЛ (bloom): кадр жоғары дәлдікпен түсіріледі, шектен асқан ең жарық нүктелер ғана (жалын, ай) жұмсақ жайылады.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',T=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
import {GRADE} from './өңдеу.js';
export const LIMIT=1.35;                                                         // киіздің жарығы бұдан төмен, сондықтан өрнегі ағармайды
// жалғыз қалған бір пиксельдік жылт (шет тегістеудің ақауы) көршілерінен асып кетпейді
const FF=`vec3 px(sampler2D t,vec2 v,vec2 p){vec3 c=texture2D(t,v).rgb;float m=max(c.r,max(c.g,c.b));if(m<=1.3)return c;vec3 a=texture2D(t,v+vec2(p.x,0.)).rgb,b=texture2D(t,v-vec2(p.x,0.)).rgb,d=texture2D(t,v+vec2(0.,p.y)).rgb,e=texture2D(t,v-vec2(0.,p.y)).rgb;
  vec3 lo=min(max(a,b),max(d,e)),av=min(a,b)+min(d,e);return min(c,max(lo*1.6,av)+.12);}\n`;
export function makeBloom(W=1920,H=1080){const M=T(W,H,{depthBuffer:true,samples:4}),L=[4,8,16].map(k=>[T(W/k,H/k|0),T(W/k,H/k|0)]);
  const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false});
  const cut=sm({t:{value:M.texture},p:{value:new THREE.Vector2(1/W,1/H)}},FF+`uniform sampler2D t;uniform vec2 p;varying vec2 v;vec3 g(vec2 o){vec3 c=min(px(t,v+o*p,p),vec3(6.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(${LIMIT},${LIMIT}+.9,m);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`);
  const blur=sm({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.1964;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.2969;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}');
  const mix=sm({t:{value:M.texture},a:{value:L[0][0].texture},b:{value:L[1][0].texture},c:{value:L[2][0].texture},k:{value:1},uT:{value:0}},GRADE+FF+`uniform float k,uT;uniform sampler2D t,a,b,c;varying vec2 v;void main(){gl_FragColor=vec4(px(t,v,vec2(${(1/W).toFixed(8)},${(1/H).toFixed(8)}))+texture2D(a,v).rgb*.34+texture2D(b,v).rgb*.26+texture2D(c,v).rgb*.20,1.);gl_FragColor.rgb*=k;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb=grade(gl_FragColor.rgb,v,gl_FragCoord.xy,uT);
  }`),q=new FullScreenQuad();
  const go=(R,m,t)=>{q.material=m;R.setRenderTarget(t);q.render(R);};
  return {render(R,S,cam,k=1,t=0){mix.uniforms.k.value=k;mix.uniforms.uT.value=t;R.setRenderTarget(M);R.clear();R.render(S,cam);go(R,cut,L[0][0]);
    L.forEach(([A,B],i)=>{const src=i?L[i-1][0]:A,w=A.width,h=A.height;blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(1/w,0);go(R,blur,B);blur.uniforms.t.value=B.texture;blur.uniforms.d.value.set(0,1/h);go(R,blur,A);});go(R,mix,null);}};}
