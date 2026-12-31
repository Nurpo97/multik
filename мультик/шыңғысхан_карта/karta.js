// КАРТА: рельеф, аумақтың жұмсақ жайылуы (қашықтық өрісі), әлем картасы. Бәрі бір шейдерлік бетте.
import * as THREE from 'three';
const B=new URL('./',import.meta.url).href;
export async function makeMap(){
 const J=await(await fetch(B+'map.json')).json(),buf=async f=>(await fetch(B+f)).arrayBuffer(),TL=new THREE.TextureLoader(),img=async f=>{const t=await TL.loadAsync(B+f);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=false;return t;};
 const hf=(b,w,h)=>{const t=new THREE.DataTexture(new Uint16Array(b),w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
 const [m,s,l,w,a,b,v,uv]=await Promise.all([img('map.jpg'),img('shade.jpg'),img('land.png'),img('world.webp'),buf('sa.bin'),buf('sb.bin'),buf('sv.bin'),buf('wuv.bin')]);
 const ut=new THREE.DataTexture(new Float32Array(uv),J.uw,J.uh,THREE.RGFormat,THREE.FloatType);ut.minFilter=ut.magFilter=THREE.LinearFilter;ut.needsUpdate=true;
 const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1080,1920,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;
 const U={uM:{value:m},uS:{value:s},uL:{value:l},uW:{value:w},uA:{value:hf(a,J.sw,J.sh)},uB:{value:hf(b,J.sw,J.sh)},uV:{value:hf(v,J.sw,J.sh)},uUV:{value:ut},uC:{value:new THREE.Vector3()},uSz:{value:new THREE.Vector2(J.W,J.H)},uP:{value:0},uOld:{value:0},uF:{value:0},uVas:{value:new THREE.Vector2()},uPan:{value:0},uH:{value:0}};
 const mat=new THREE.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 precision highp float;uniform sampler2D uM,uS,uL,uW,uA,uB,uV,uUV;uniform vec3 uC;uniform vec2 uSz,uVas;uniform float uP,uOld,uF,uPan,uH;
 float at(vec4 a,vec4 b,float i){return i<.5?a.x:i<1.5?a.y:i<2.5?a.z:i<3.5?a.w:i<4.5?b.x:i<5.5?b.y:b.z;}
 float lin(vec4 a,vec4 b,float p){float i=floor(p);return mix(at(a,b,i),at(a,b,min(i+1.,6.)),p-i);}
 // o: rgb — жаңа түс. k — экран пикселі / карта пикселі
 vec3 terr(vec3 base,vec2 uv,float sh,float land,float k,vec2 px){vec4 a=texture2D(uA,uv),b=texture2D(uB,uv),v=texture2D(uV,uv);float d=lin(a,b,uP)*k-uH*900.,d0=lin(a,b,uOld)*k;
  float i=smoothstep(-1.,1.,d)*land,old=smoothstep(-1.,1.,d0);
  float sd=.5+sh*1.15;vec3 red=mix(vec3(.30,.02,.05),vec3(.80,.07,.11),clamp(sd-.1,0.,1.)),org=mix(vec3(.55,.13,.03),vec3(1.,.45,.13),clamp(sd-.1,0.,1.));
  red*=.80+.3*sh;org*=.85+.3*sh;vec3 t=mix(red,org,(1.-old)*uF);
  float vd=max(v.x-(1.-uVas.x)*(uVas.x>0.?160.:9e3),-9e3)*k,vx=max(v.y-(1.-uVas.y)*(uVas.y>0.?160.:9e3),-9e3)*k,vv=max(vd,vx);if(uVas.x+uVas.y>.0){float q=smoothstep(-1.,1.,vv)*land*(1.-i),st=smoothstep(.30,.42,abs(fract((px.x+px.y)/15.)-.5));base=mix(base,mix(base*.86,red,st),q*.9);base=mix(base,vec3(.98,.55,.36),q*(1.-smoothstep(1.,2.6,vv))*.8);}
  float out1=exp(min(d,0.)/16.)*(1.-i)*land*(1.-uH);base*=1.-.55*out1;
  vec3 c=mix(base,t,i*.93);float e=(1.-smoothstep(1.2,3.2,abs(d-1.5)));c=mix(c,vec3(1.,.66,.45),e*land*.95);c+=vec3(.5,.16,.08)*i*exp(-max(d,0.)/11.)*.55;return c;}
 void main(){vec2 p=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y);vec3 c;
  // негізгі карта: uC — орта (карта пикселі), масштаб
  float cy=mix(840.,1130.,uPan);vec2 q=uC.xy+(p-vec2(540.,cy))/uC.z,uv=q/uSz;vec3 g=texture2D(uM,uv).rgb;float sh=texture2D(uS,uv).r,ld=texture2D(uL,uv).r;c=terr(g,uv,(sh-.5)*2.,smoothstep(.35,.65,ld),uC.z,p);
  float gr=fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);c*=.985+.03*gr;vec2 z=(p-vec2(540.,900.))/vec2(760.,900.);c*=1.-.28*smoothstep(.3,1.3,dot(z,z));
  // әлем картасы тақтасы
  float top=340.-(1.-uPan)*640.,yb=top+590.;if(p.y<yb){vec3 bg=mix(vec3(.016,.055,.062),vec3(.03,.10,.105),smoothstep(top,yb,p.y));vec2 w=(p-vec2(14.,top+8.))/vec2(1052.,534.);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec4 t=texture2D(uW,w);vec2 mu=texture2D(uUV,w).rg;vec3 wc=t.rgb;if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)wc=terr(wc,mu,0.,step(.3,wc.r),.12,p);wc*=1.06;bg=mix(bg,wc,smoothstep(.3,.8,t.a));float rim=smoothstep(.02,.3,t.a)*(1.-smoothstep(.6,.98,t.a));bg=mix(bg,vec3(.78,.68,.46),rim*.7);}c=bg;}
  else if(p.y<yb+14.&&uPan>0.)c*=mix(.45,1.,(p.y-yb)/14.);
  gl_FragColor=vec4(c,1.);}`});
 const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;sc.add(q);const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const X=lo=>(lo+180)/360*J.S-J.X0,Y=la=>{const r=la*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*J.S-J.Y0;};
 const view={x:0,y:0,k:1,pan:0};
 return {el:R.domElement,X,Y,view,scr:(lo,la)=>[540+(X(lo)-view.x)*view.k,840+290*view.pan+(Y(la)-view.y)*view.k],
  // Робинсон: әлем картасындағы нүкте
  wscr:(lo,la)=>{const RX=[1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322],RY=[0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1],i=Math.floor(la/5),f=la/5-i,x=lo/180*(RX[i]+(RX[i+1]-RX[i])*f),y=RY[i]+(RY[i+1]-RY[i])*f;return [14+1052*(x+1)/2,340-(1-view.pan)*640+8+534*(1-y)/2];},
  draw(o){Object.assign(view,{x:X(o.lo),y:Y(o.la),k:o.k,pan:o.pan});U.uC.value.set(view.x,view.y,o.k);U.uPan.value=o.pan;U.uP.value=o.P;U.uH.value=o.hide||0;U.uOld.value=o.old;U.uF.value=o.fresh;U.uVas.value.set(o.uy,o.xi);R.render(sc,cam);}};
}
