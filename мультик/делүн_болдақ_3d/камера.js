// КАМЕРА: арбаның артынан ереді. Үнемі сол бүйірден (54° -> 38°), тура артына келмейді: өгіздер көрініп тұрады.
import * as THREE from 'three';
import {lerp,ease,clamp} from '../../lib/mult.js';
import {pose,height} from './дала.js';
import {V} from './арба.js';
export function makeCamera(dur){
  const cam=new THREE.PerspectiveCamera(42,16/9,.2,1200),L=new THREE.Vector3();
  return {cam,update(t){
    const k=ease(clamp(t/dur)),s=3+V*t,b=pose(s-1.2);                        // нысананың сәл артында: жұмсақ еру
    const a=b.ry+lerp(-.94,-.66,k),r=lerp(19.5,23,k),x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;
    const sway=.05*Math.sin(t*.9)+.03*Math.sin(t*1.7+1);
    cam.position.set(x+sway,Math.max(height(x,z)+1.5,b.y+lerp(4.6,7.0,k))+.03*Math.sin(t*1.3),z);
    const f=pose(s+5.5);L.set(f.x,f.y+lerp(3.2,5.0,k),f.z);cam.lookAt(L);cam.updateMatrixWorld();}};}
