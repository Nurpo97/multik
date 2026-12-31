// Дайын ауылдағы кадрлар (кестедегі нөмірімен): q(t) — сахнаның өз уақыты, w(t) — көк бөрінің уақыты, cam — жаңа камера.
import {lerp,clamp,ease} from '../../lib/mult.js';
import {height,riverX} from '../делүн_болдақ_3d/дала.js';
import {BIG,ROCK} from '../делүн_болдақ_3d/жол.js';
import {WATER} from '../делүн_болдақ_3d/су.js';
const look=(c,p,l,f)=>{c.fov=f;c.updateProjectionMatrix();c.position.set(...p);c.lookAt(...l);c.updateMatrixWorld();};
const mv=(c,u,p0,p1,l0,l1,f0,f1=f0)=>{const L=(a,b)=>a.map((x,i)=>lerp(x,b[i],u));look(c,L(p0,p1),L(l0,l1),lerp(f0,f1,u));};
const R=(x,y,z)=>[ROCK.x+x,ROCK.y+y,ROCK.z+z],B=(x,y,z)=>[BIG.x+x,Math.max(height(BIG.x+x,BIG.z+z),0)+y,BIG.z+z];
export const KA={
 1:{q:t=>47.5+t,cam:(c,t,u)=>mv(c,u,[78,27,-6],[72,28,-14],[-14,15.5,-82],[-14,16,-82],46)},
 2:{q:t=>63.4+.6*t,cam:(c,t,u)=>mv(c,u,[-62,19,-28],[-46,20,-22],[-6,7,-92],[4,7,-92],42)},
 3:{q:t=>43.8+.6*t,ttl:1,cam:(c,t,u)=>{const e=ease(u);mv(c,e,B(3.4,1.0,13.2),B(3.0,2.2,12.0),B(-.4,2.6,0),B(-.2,6.6,0),42,48);}},
 4:{q:t=>46.5+t,w:t=>70+t,wolf:1,cam:(c,t,u)=>mv(c,u,R(-6.0,1.75,4.3),R(-5.1,1.6,3.6),R(16,-.6,-4.6),R(16,-.2,-4.0),36)},
 46:{q:t=>45.5+t,cam:(c,t,u)=>{const e=ease(u);mv(c,e,[riverX(-22)+4.5,WATER+1.6,-22],[riverX(-22)+13,33,-6],[-6,5,-66],[-10,9,-84],44,50);}},
 47:{q:t=>43.6+t*.4,cam:(c,t,u)=>{const x=BIG.x+6.4,z=BIG.z+lerp(17.5,16.6,u);look(c,[x,Math.max(height(x,z),0)+1.75,z],[BIG.x+.2,6.1,BIG.z],46);}},
 48:{q:t=>48+t,ray:5,cam:(c,t,u)=>{const e=ease(clamp(u*1.1));mv(c,e,B(5.4,2.0,9.4),B(5.2,1.9,9.0),B(0,6.5,0),B(.3,17.5,-1),50,56);}},
 49:{q:t=>55.2+1.12*t,cam:(c,t,u)=>{const e=ease(u);mv(c,e,[-70,34,-60],[-74,36,-66],[-20,17,-88],[30,17,-70],50);}},
 52:{q:t=>70+t,btn:1,cam:(c,t,u)=>mv(c,u,R(-3.9,1.3,-4.2),R(-3.5,1.2,-3.5),R(8,.9,5),R(8,.95,5),40)},
 53:{q:t=>74.3+t,end:1,cam:(c,t,u)=>mv(c,ease(u),R(-4.7,1.2,1.35),R(-6.6,1.9,1.9),R(10,.4,-2.3),R(10,.2,-1.7),42)}
};
