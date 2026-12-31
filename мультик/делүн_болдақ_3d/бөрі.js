// СОҢҒЫ КАДР: жартас үстіндегі көк бөрі (бүйірінен, сұлба), артында таң, ауыл, өзен. Тек CUT2-ден кейін көрінеді.
import * as THREE from 'three';
import {rnd} from '../../lib/mult.js';
import {mat,strands} from './материал.js';
import {boulder} from './жаға.js';
import {U,rimmed} from './түн.js';
import {CUT2,ROCK} from './жол.js';
const PI=Math.PI,S=Math.sin,C=Math.cos;
// қима бойынша дене: p=[x,y,z,ені,биіктігі], қима омыртқаға тік
export function loft(L,n=18){const pos=[],uv=[],ix=[],T=new THREE.Vector3(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(),R=[],cr=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),M=(L.length-1)*4;
  for(let j=0;j<=M;j++){const u=j/M,f=u*(L.length-1),i=Math.min(L.length-2,Math.floor(f)),k=f-i,e=k*k*(3-2*k),c=cr.getPoint(u);cr.getTangent(u,T);Y.crossVectors(T,X).normalize();if(Y.lengthSq()<.1)Y.set(0,1,0);const w=L[i][3]+(L[i+1][3]-L[i][3])*e,h=L[i][4]+(L[i+1][4]-L[i][4])*e;R.push({c,Y:Y.clone(),T:T.clone(),w,h});
    for(let a=0;a<=n;a++){const A=a/n*2*PI;pos.push(c.x+C(A)*w,c.y+Y.y*S(A)*h,c.z+Y.z*S(A)*h);uv.push(a/n*2,j/M*4);if(j<M&&a<n){const b=j*(n+1)+a;ix.push(b,b+1,b+n+1,b+1,b+n+2,b+n+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.userData.R=R;return g;}
// бетінен өсетін жүн: артқа қарай жатады
export const furOn=(R,n,col,len,back=.85,out=.45)=>{const N=[],g=strands(n,(i,a,q,v)=>{const f=a*(R.length-1.001),j=Math.floor(f),k=f-j,r=R[j],e=R[j+1],m=(u,w)=>u+(w-u)*k,w=m(r.w,e.w),h=m(r.h,e.h),A=q*2*PI,x=C(A),y=S(A),l=len(a,y,v);N.push(x,r.Y.y*y,r.Y.z*y);return {p:[m(r.c.x,e.c.x)+x*w*.96,m(r.c.y,e.c.y)+r.Y.y*y*h*.96,m(r.c.z,e.c.z)+r.Y.z*y*h*.96],d:[x*out-r.T.x*back+(v-.5)*.3,r.Y.y*y*out-r.T.y*back,r.Y.z*y*out-r.T.z*back],l,g:.25,w:.0065};},col,3),M=g.attributes.normal,c=M.count/n;
  for(let i=0;i<M.count;i++){const o=Math.floor(i/c)*3;M.setXYZ(i,N[o],N[o+1],N[o+2]);}return g;};
export function makeWolf(scene,ry=.10){const G=new THREE.Group();scene.add(G);G.visible=false;const sunP=new THREE.Vector3(),bk=new THREE.Vector3(),k={value:0};
  const rk=rimmed(mat('stone','#8b8478'),{pos:sunP,k,col:[1,.55,.22],far:1e5,amb:0,gain:.35}),rock=(x,y,z,r,fl,sd,ry=0,d=5)=>{const g=boulder(sd,d,fl),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*2.4,uv.getY(i)*r*2.4);const m=new THREE.Mesh(g,rk);m.position.set(ROCK.x+x,ROCK.y+y,ROCK.z+z);m.scale.setScalar(r);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;G.add(m);return m;};
  const top=[rock(.3,-.62,0,1.75,.36,71,.5,12),rock(1.1,-1.75,1.5,2.3,.5,75,1.2,9),rock(.6,-1.9,-1.9,2.2,.5,83,2.1,9),rock(.4,-4.2,.2,4.4,.62,90,.4,9)];rock(1,-12,0,9,.95,94,.2);rock(1,-24,0,14,.9,97,1.1);rock(1.7,-.98,2.6,.42,.7,66,.3,6);rock(1.2,-1.05,-2.7,.5,.65,68,.9,6);
  G.updateMatrixWorld(true);const ray=new THREE.Raycaster(),gy=(x,z)=>{ray.set(new THREE.Vector3(x,ROCK.y+4,z),new THREE.Vector3(0,-1,0));const h=ray.intersectObjects(top)[0];return h?h.point.y:ROCK.y-1;};
  // көк бөрі: арқасы қою көк-сұр, бауыры ақшылдау
  const W=new THREE.Group();W.position.set(ROCK.x,ROCK.y,ROCK.z);W.rotation.y=ry;W.scale.setScalar(1.12);G.add(W);const at=(x,z)=>gy(ROCK.x+(x*C(ry)+z*S(ry))*1.12,ROCK.z+(-x*S(ry)+z*C(ry))*1.12)-ROCK.y;
  const ft=[[-.085,-.31],[.085,-.27],[-.085,.40],[.085,.47]].map(([x,z])=>[x,z,at(x,z)/1.12-.012]),B=ft.reduce((a,f)=>a+f[2],0)/4;
  const skin=rimmed(mat('hair','#565c63').clone(),{pos:bk,k,col:[1,.46,.10],far:1e5,amb:.0,gain:1.2}),hair=rimmed(mat('hair','#fff'),{pos:bk,k,col:[1,.44,.09],far:1e5,amb:.0,gain:8.5,smooth:true});skin.vertexColors=false;
  const body=new THREE.Group();body.position.y=B;W.add(body);const put=(g,m,p=body)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;p.add(o);return o;};
  const sp=[[0,.66,.58,.05,.06],[0,.685,.52,.105,.13],[0,.70,.40,.13,.165],[0,.69,.20,.12,.155],[0,.67,0,.135,.185],[0,.66,-.20,.15,.22],[0,.69,-.36,.14,.225],[0,.78,-.48,.118,.19],[0,.88,-.575,.10,.15],[0,.95,-.64,.09,.12]];
  const g1=loft(sp,22);put(g1,skin);put(furOn(g1.userData.R,17000,'#70777e',(a,y,v)=>(.034+.022*v)*(a>.60?1.45:1)*(y<-.5?1.4:1)),hair);
  // бас бөлек: баяу көтеріліп, иіс алады
  const H=new THREE.Group();H.position.set(0,.93,-.60);body.add(H);const g2=loft([[0,-.04,.10,.095,.135],[0,.01,.0,.112,.135],[0,.045,-.09,.108,.120],[0,.040,-.165,.090,.098],[0,.008,-.225,.066,.074],[0,-.012,-.29,.054,.060],[0,-.022,-.35,.045,.049],[0,-.024,-.385,.024,.027]],18);put(g2,skin,H);
  put(furOn(g2.userData.R.slice(0,20),4200,'#757c83',(a,y,v)=>(.022+.014*v)*(a<.35?2.1:1)*(y<0&&a<.5?1.5:1)),hair,H);put(new THREE.SphereGeometry(.029,14,10),mat('leather','#1a1512'),H).position.set(0,-.016,-.376);
  for(const s of [-1,1]){const e=put(new THREE.ConeGeometry(.058,.155,16),skin,H);e.position.set(s*.062,.205,-.030);e.rotation.set(-.10,0,-s*.16);e.scale.z=.95;const f=put(strands(140,(i,a,q,v)=>({p:[(a-.5)*.06*(1-q),-.06+.11*q,(v-.5)*.02],d:[(a-.5)*.7,.5,.4],l:.022,g:.1,w:.004}),'#434a52',2),hair,e);f.scale.z=1.6;}
  // аяқтар: алдыңғысы тік, артқысының тізесі бүгілген
  ft.forEach(([x,z,y],i)=>{const h=y-B,fr=i<2,L=fr?[[x*.9,.66,z-.01,.07,.10],[x,.50,z,.058,.075],[x,.36,z+.012,.042,.050],[x,.22+h*.5,z+.005,.032,.036],[x,.09+h,z,.030,.032],[x,.035+h,z-.025,.040,.034],[x,.022+h,z-.075,.028,.020]]:[[x*.8,.70,z-.03,.085,.15],[x,.55,z-.055,.080,.125],[x,.42,z-.045,.055,.080],[x,.30+h*.5,z+.045,.034,.045],[x,.19+h,z+.055,.028,.034],[x,.08+h,z+.015,.029,.032],[x,.032+h,z-.02,.040,.032],[x,.020+h,z-.07,.027,.018]];
    const g=loft(L,12);put(g,skin);put(furOn(g.userData.R.slice(0,fr?14:15),1500,'#686f76',(a,y,v)=>.018+.012*v),hair);});
  // табан: жастықшасы мен саусақтары жартастың өз бетіне жатады, астында жанасу көлеңкесі
  const pawF=new THREE.SphereGeometry(1,14,10),sh=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u-.5)*2.;gl_FragColor=vec4(0.,0.,0.,.62*pow(max(1.-r,0.),1.1));}'});
  ft.forEach(([x,z])=>{const gl=(a,b)=>at(a,b)/1.12-B,p=(dx,dz,sx,sy,sz)=>{const o=put(pawF,skin);o.scale.set(sx,sy,sz);o.position.set(x+dx,gl(x+dx,z+dz)+sy*.72,z+dz);};p(0,-.022,.047,.036,.058);for(const [dx,dz] of [[-.033,-.068],[-.012,-.084],[.012,-.084],[.033,-.068]])p(dx,dz,.0165,.021,.030);
    const g=new THREE.PlaneGeometry(.30,.36,10,10);g.rotateX(-PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const a=x+P.getX(i),b=z-.035+P.getZ(i);P.setXYZ(i,a,gl(a,b)+.004,b);}const o=new THREE.Mesh(g,sh);o.renderOrder=2;body.add(o);});
  const Tl=new THREE.Group();Tl.position.set(0,.70,.56);body.add(Tl);const g3=loft([[0,0,-.03,.045,.05],[0,-.06,.065,.052,.055],[0,-.17,.125,.064,.068],[0,-.30,.150,.060,.064],[0,-.42,.150,.035,.038],[0,-.47,.145,.008,.008]],14);put(g3,skin,Tl);put(furOn(g3.userData.R,4200,'#686f76',(a,y,v)=>.045+.028*v,-1.0,.5),hair,Tl);
  // жартас жарығындағы шөп шоғырлары
  const tf=put(strands(520,(i,a,q,v)=>{const c=i%5,cx=[1.5,1.35,.9,-.35,1.7][c],cz=[1.1,-1.3,1.95,1.45,-.4][c],x=ROCK.x+cx+(a-.5)*.34,z=ROCK.z+cz+(q-.5)*.34;return {p:[x,gy(x,z)-.02,z],d:[(a-.5)*1.1,1,(q-.5)*1.1],l:.16+.20*v,g:.25,w:.006};},'#7d7340',4),rimmed(mat('hair','#fff'),{pos:sunP,k,col:[1,.62,.25],far:1e5,amb:.2,gain:.9}),G);
  return {G,W,H,update(t,sun,rise){G.visible=t>=CUT2;if(!G.visible)return;sunP.copy(sun).multiplyScalar(4e3);bk.set(sun.x,1.1,sun.z).multiplyScalar(4e3);k.value=.35+.65*rise;const b=S(t*1.9);body.scale.set(1+.010*b,1+.005*b,1);H.rotation.set(.05+.05*S(t*.55),.05*S(t*.37+1),0);Tl.rotation.set(.05*S(t*.8),0,.10*S(t*.63));tf.position.x=0;}};}
