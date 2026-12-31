// ЖҮРІС: аяқ жерге тигенде сол нүктеде қалады (сырғанамайды). s — жүрілген жол (м), сондықтан қимыл тек t-ге тәуелді.
import * as THREE from 'three';
import {ease} from '../../lib/mult.js';
import {height} from '../делүн_болдақ_3d/дала.js';
const PI=Math.PI,S=Math.sin,C=Math.cos,fr=x=>x-Math.floor(x);
// L — бір цикл ұзындығы (м), b — жерде тұратын үлесі, o — төрт аяқтың кезегі (алдыңғы сол, оң, артқы сол, оң)
export const GA={walk:{L:1.35,b:.62,o:[0,.5,.75,.25],up:.13,bob:.012},trot:{L:2.0,b:.40,o:[0,.5,.5,0],up:.17,bob:.03},gallop:{L:3.3,b:.24,o:[0,.12,.55,.67],up:.27,bob:.07}};
export function foot(s,G,i,k=1){const L=G.L*k,A=L*G.b/2,f=fr(s/L+G.o[i]);if(f<G.b)return [-A+2*A*f/G.b,0];const q=(f-G.b)/(1-G.b);return [A-2*A*ease(q),G.up*k*S(PI*q)];}
// екі буынды аяқ: a — жамбас тобы, k — тізе тобы; z,y — табан орны жамбасқа қатысты
export function ik(a,k,z,y,A,B){let l=Math.hypot(z,y);const M=(A+B)*.992;a.scale.y=l>M?l/M:1;l=Math.min(l,M);const th=Math.atan2(-z,-y),al=Math.acos(Math.min(1,(A*A+l*l-B*B)/(2*A*l))),ka=PI-Math.acos(Math.max(-1,Math.min(1,(A*A+B*B-l*l)/(2*A*B))));a.rotation.x=th+al;k.rotation.x=-ka;}
const HP=[[-.18,-.46],[.18,-.46],[-.18,.48],[.18,.48]];
const gnd=(g,x,z)=>{const c=C(g.rotation.y),s=S(g.rotation.y);return height(g.position.x+x*c+z*s,g.position.z-x*s+z*c)-g.position.y;};
export function horseLegs(g,s,name='walk',{m=1,ground=true}={}){const G=GA[name];for(let i=0;i<4;i++){const a=g.children[1+i],k=a.children[a.children.length-1],[z,y]=foot(s,G,i),d=ground?gnd(g,HP[i][0],HP[i][1]+z*m):0;ik(a,k,z*m,y*m+d-.86,.42,.44);}
  const b=g.userData.b,w=s/G.L*2*PI;b.position.y=1.02+G.bob*S(name==='gallop'?w:2*w)*m;b.rotation.x=(name==='gallop'?.07*S(w+1.2):.012*S(2*w))*m;}
// салт атты не ат: x,z — орны, ry — бағыты, s — жүрген жолы
export function ride(g,x,z,ry,s,t,name='walk',m=1){g.position.set(x,height(x,z),z);g.rotation.y=ry;if(g.userData.go)g.userData.go(0,0,t,0);horseLegs(g,s,name,{m});}
// түзу жол: p0-ден ry бағытымен
export const line=(x,z,ry,s)=>[x-S(ry)*s,z-C(ry)*s];
