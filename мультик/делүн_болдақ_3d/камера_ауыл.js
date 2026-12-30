// КАМЕРА (ауыл): арбаның қасында төменнен басталып, баяу көтеріліп, бүкіл ауылды, өзенді, тауды жоғарыдан ашады.
import * as THREE from 'three';
import {lerp,ease,clamp} from '../../lib/mult.js';
import {pose,height} from './дала.js';
import {V} from './арба.js';
export function makeCamera(){
  const cam=new THREE.PerspectiveCamera(42,16/9,.2,1200),L=new THREE.Vector3(),E=new THREE.Vector3(12,4,-112);
  return {cam,update(t){
    const k=ease(clamp((t-2.5)/16)),s=3+V*t,b=pose(s),a=b.ry+lerp(-1.12,-.5,k),r=lerp(17,66,k),x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;
    cam.position.set(x+.04*Math.sin(t*.9),Math.max(height(x,z)+1.35,b.y+lerp(1.5,45,k))+.02*Math.sin(t*1.3),z);
    const f=pose(s+4.2);L.set(f.x,f.y+2.5,f.z).lerp(E,k**1.5);cam.fov=lerp(42,50,k);cam.updateProjectionMatrix();cam.lookAt(L);cam.updateMatrixWorld();}};}
