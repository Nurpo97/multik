// КАМЕРА (ауыл): су бетінен, өзеннің арғы жағынан басталады (арба, екі жаға, судағы бейне), сосын көтеріліп, бүкіл ауыл мен өзенді ашады.
// Арбаның тура артына келмейді (≥25°), салт аттыларды тек артынан, бүйірінен не алыстан көреді.
import * as THREE from 'three';
import {lerp,ease,clamp} from '../../lib/mult.js';
import {pose,height,riverX} from './дала.js';
import {V} from './арба.js';
import {WATER} from './су.js';
export function makeCamera(){
  const cam=new THREE.PerspectiveCamera(42,16/9,.2,1200),L=new THREE.Vector3(),E=new THREE.Vector3(10,2,-112);
  return {cam,update(t){
    const k=ease(clamp((t-6.5)/12)),b=pose(3+V*t),z0=b.z+lerp(17,13.5,ease(clamp(t/7))),x0=riverX(z0)+4.2,a=b.ry+.56,x1=b.x+Math.sin(a)*66,z1=b.z+Math.cos(a)*66;
    const x=lerp(x0,x1,k),z=lerp(z0,z1,k),y=lerp(WATER+1.6,b.y+45,k**1.25);
    cam.position.set(x+.04*Math.sin(t*.9),Math.max(y+.03*Math.sin(t*1.1),WATER+.6,height(x,z)+.8),z);
    const f=pose(3+V*t+3.2);L.set(f.x,f.y+.55,f.z).lerp(E,k**1.4);cam.fov=lerp(29,50,k);cam.updateProjectionMatrix();cam.lookAt(L);cam.updateMatrixWorld();}};}
