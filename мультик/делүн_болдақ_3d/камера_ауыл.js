// КАМЕРА (ауыл): өзеннің арғы жағынан, су бетінен басталады (арба, артында ауыл, судағы бейне); түн түскен соң арбаға жақындайды
// (іші жанған киіз үй, торы көрінеді); соңында көтеріліп, түнгі ауыл мен өзенді ашады. Арбаның тура артына келмейді (≥25°),
// салт аттыларды тек артынан, бүйірінен не алыстан көреді.
import * as THREE from 'three';
import {lerp,ease,clamp} from '../../lib/mult.js';
import {pose,height,riverX} from './дала.js';
import {V} from './арба.js';
import {WATER} from './су.js';
export const DUR=27,GO=[10.4,14.6],UP=[16.2,25.6];
export function makeCamera(){
  const cam=new THREE.PerspectiveCamera(42,16/9,.2,1200),L=new THREE.Vector3(),E=new THREE.Vector3(8,8,-112),A=new THREE.Vector3(),B=new THREE.Vector3();
  return {cam,update(t){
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
