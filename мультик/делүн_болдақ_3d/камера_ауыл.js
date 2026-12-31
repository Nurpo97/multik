// КАМЕРА (ауыл): өзеннің арғы жағынан, су бетінен басталады (арба, артында ауыл, судағы бейне); түн түскен соң арбаға жақындайды
// (іші жанған киіз үй, торы көрінеді); соңында көтеріліп, түнгі ауыл мен өзенді ашады. Арбаның тура артына келмейді (≥25°),
// салт аттыларды тек артынан, бүйірінен не алыстан көреді.
import * as THREE from 'three';
import {lerp,ease,clamp} from '../../lib/mult.js';
import {pose,height,riverX} from './дала.js';
import {V,CUT,ss,BIG} from './жол.js';
import {WATER} from './су.js';
export {DUR} from './жол.js';export const GO=[10.4,14.6],UP=[16.2,25.6];
export function makeCamera(){
  const cam=new THREE.PerspectiveCamera(42,16/9,.2,1200),L=new THREE.Vector3(),E=new THREE.Vector3(8,8,-112),A=new THREE.Vector3(),B=new THREE.Vector3();
  // туған сәт: арба мен ақ үй бірге көрінеді → Есукейдің артына баяу жақындайды → сәулемен бірге көтеріліп, өзеннің арғы жағынан бүкіл ауылды ашады
  const loc=(x,y,z)=>new THREE.Vector3(BIG.x+x*Math.cos(BIG.ry)+z*Math.sin(BIG.ry),y,BIG.z-x*Math.sin(BIG.ry)+z*Math.cos(BIG.ry));
  const b0=new THREE.Vector3(-23,3.3,-41.5),b1=loc(1.25,2.75,12.4),b2=loc(1.05,2.5,10.9),b3=new THREE.Vector3(62,43,6),l0=new THREE.Vector3(-8.2,2.6,-66),l1=loc(-.35,3.0,0),l2=loc(-.35,4.6,0),l3=new THREE.Vector3(5,16.5,-78),P=new THREE.Vector3();
  const birth=t=>{const a=ss(CUT+4,37.6,t),c=ss(38.8,43.4,t),k=ss(41.8,52.8,t),h=ss(41.8,50.8,t);P.copy(b0).lerp(b1,a).lerp(b2,c);const x=lerp(P.x,b3.x,k**1.35),z=lerp(P.z,b3.z,k**1.1),y=lerp(P.y,b3.y,h);
    cam.position.set(x+.03*Math.sin(t*.9),Math.max(y+.02*Math.sin(t*1.1),height(x,z)+.9),z);L.copy(l0).lerp(l1,a).lerp(l2,c);A.copy(l2);A.y=lerp(4.6,17,h);L.lerp(A,h*(1-k)).lerp(l3,k);cam.fov=lerp(lerp(52,40,a),50,k);cam.updateProjectionMatrix();cam.lookAt(L);cam.updateMatrixWorld();};
  return {cam,update(t){if(t>=CUT)return birth(t);
    const g=ease(clamp((t-GO[0])/(GO[1]-GO[0]))),k=ease(clamp((t-UP[0])/(UP[1]-UP[0]))),b=pose(3+V*t),lo=(x,z)=>[b.x+x*Math.cos(b.ry)+z*Math.sin(b.ry),b.z-x*Math.sin(b.ry)+z*Math.cos(b.ry)];
    // өзен жақ
    const z0=b.z+lerp(17,13.5,ease(clamp(t/7))),x0=riverX(z0)+4.2;
    // арбаға жақын: оң жақ артынан
    const [x1,z1]=lo(8.6,11.6),y1=b.y+2.7;
    // биіктен
    const a=b.ry+.56,x2=b.x+Math.sin(a)*66,z2=b.z+Math.cos(a)*66;
    let x=lerp(lerp(x0,x1,g),x2,k),z=lerp(lerp(z0,z1,g),z2,k),y=lerp(lerp(WATER+1.6,y1,g),b.y+45,k**1.15);
    cam.position.set(x+.04*Math.sin(t*.9),Math.max(y+.03*Math.sin(t*1.1),WATER+.6,height(x,z)+.8),z);
    const f=pose(3+V*t+3.2),[hx,hz]=lo(.6,-.6);A.set(f.x,f.y+.55,f.z);B.set(hx,b.y+2.35,hz);L.copy(A).lerp(B,g).lerp(E,k**1.4);
    cam.fov=lerp(lerp(29,36,g),54,k);cam.updateProjectionMatrix();cam.lookAt(L);cam.updateMatrixWorld();}};}
