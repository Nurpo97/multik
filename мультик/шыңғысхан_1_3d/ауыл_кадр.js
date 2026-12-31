// Дайын ауыл сахнасының осы серияға арналған жаңа кадрлары: t — сахнаның өз уақыты, cam — жаңа камера (ескі кадрлар қайталанбайды).
import {height,riverX} from '../делүн_болдақ_3d/дала.js';
import {BIG} from '../делүн_болдақ_3d/жол.js';
import {WATER} from '../делүн_болдақ_3d/су.js';
const look=(c,p,l,f)=>{c.fov=f;c.updateProjectionMatrix();c.position.set(...p);c.lookAt(...l);c.updateMatrixWorld();};
export const KA={
 кіріспе:{t:t=>47.5+t*.5,cam:(c,t)=>look(c,[78-.4*t,27+.15*t,-6-.3*t],[-14,15.5,-82],46)},
 туған:{t:t=>43.6+t*.4,cam:(c,t)=>{const x=BIG.x+6.4,z=BIG.z+17.5-.1*t;look(c,[x,Math.max(height(x,z),0)+1.75,z],[BIG.x+.2,6.1,BIG.z],46);}},
 таң:{t:t=>74.5+t*.5,end:1}
};
