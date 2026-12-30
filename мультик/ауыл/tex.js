// Текстуралар: бәрі canvas-та кодпен салынады
import * as THREE from 'three';import {rnd,lerp,clamp} from '../../lib/mult.js';
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;};
export const tex=(c,{srgb=true,rx=1,ry=1}={})=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
let sd=1;const R=()=>rnd(sd++);
// қошқар мүйіз: екі жаққа бұралған мүйіз
export function muiz(g,x,y,s,col,flip=1){g.save();g.translate(x,y);g.scale(s,s*flip);g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.lineWidth=.13;
 for(const k of [-1,1]){g.beginPath();g.moveTo(0,.62);g.quadraticCurveTo(0,-.05,k*.1,-.25);for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI*2.5,r=.3*(1-i/40*.72);g.lineTo(k*(.4+Math.cos(a)*r),-.25+Math.sin(a)*r);}g.stroke();}
 g.fillStyle=col;g.beginPath();g.moveTo(0,-.62);g.lineTo(.1,-.45);g.lineTo(0,-.28);g.lineTo(-.1,-.45);g.fill();g.restore();}
// жұмсақ шуыл (қайталанатын)
export function noiseCanvas(n,oct,seed=0,ct=1){const d=new Float32Array(n*n);let am=1,sum=0;for(let o=0,f=4;o<oct;o++,f*=2,am*=.55){sum+=am;const h=(x,y)=>rnd((x%f)*17.3+(y%f)*91.7+o*37+seed);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);d[y*n+x]+=am*lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b);}}
 return cv(n,n,g=>{const im=g.createImageData(n,n);for(let i=0;i<n*n;i++){const v=clamp((d[i]/sum-.5)*ct+.5)*255;im.data.set([v,v,v,255],i*4);}g.putImageData(im,0,0);});}
export const noise=noiseCanvas(512,6,3,1.7);
const over=(g,w,h,a,mode='overlay')=>{g.globalAlpha=a;g.globalCompositeOperation=mode;g.drawImage(noise,0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';};
export const felt=cv(1024,512,(g,w,h)=>{g.fillStyle='#efe5d0';g.fillRect(0,0,w,h);over(g,w,h,.2,'multiply');for(let i=0;i<9000;i++){const x=R()*w,y=R()*h,a=R()*7,l=6+R()*16;g.strokeStyle=R()>.5?'rgba(255,250,235,.22)':'rgba(90,72,50,.2)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+1)*l,y+Math.sin(a+1)*l);g.stroke();}});
// кереге мен уықтың іштен түскен көлеңкесі. v: 0–.4 қабырға, .4–1 шатыр
export const feltGlow=cv(2048,1024,(g,w,h)=>{const y0=h*.6;let gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,'#c9701c');gr.addColorStop(.3,'#ffb04a');gr.addColorStop(.6,'#ffc566');gr.addColorStop(1,'#ffdc92');g.fillStyle=gr;g.fillRect(0,0,w,h);over(g,w,h,.5,'multiply');
 g.strokeStyle='rgba(74,28,6,.8)';g.lineWidth=9;g.save();g.beginPath();g.rect(0,y0,w,h);g.clip();const s=w/28;for(let i=-14;i<44;i++)for(const k of [-1,1]){g.beginPath();g.moveTo(i*s,h);g.lineTo(i*s+k*s*5,y0);g.stroke();}g.restore();
 g.lineWidth=8;for(let i=0;i<48;i++){g.beginPath();g.moveTo((i+.5)*w/48,y0);g.lineTo((i+.5)*w/48,0);g.stroke();}g.lineWidth=12;for(const y of [.36,.1]){g.beginPath();g.moveTo(0,h*y);g.lineTo(w,h*y);g.stroke();}});
export const band=cv(2048,128,(g,w,h)=>{g.fillStyle='#8f1420';g.fillRect(0,0,w,h);g.fillStyle='#e9c678';g.fillRect(0,5,w,6);g.fillRect(0,h-11,w,6);const n=20;for(let i=0;i<n;i++)muiz(g,(i+.5)*w/n,h/2+(i%2?-6:6),50,'#f1ddae',i%2?-1:1);});
export const wood=cv(512,512,(g,w,h)=>{g.fillStyle='#7a5231';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const y=R()*h;g.strokeStyle=R()>.5?'rgba(40,20,8,.28)':'rgba(190,140,90,.2)';g.lineWidth=.6+R()*2.4;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=64)g.lineTo(x,y+Math.sin(x*.012+i)*5);g.stroke();}over(g,w,h,.5);});
export const paint=cv(512,512,(g,w,h)=>{g.fillStyle='#a90f12';g.fillRect(0,0,w,h);over(g,w,h,.28);for(let i=0;i<70;i++){const x=R()*w,y=R()*h,l=8+R()*38;g.strokeStyle=`rgba(235,190,175,${.1+R()*.22})`;g.lineWidth=.6+R();g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*14,y+l);g.stroke();}
 for(let i=0;i<34;i++){const x=R()*w,y=h-R()*R()*h*.8,r=3+R()*13;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(78,34,12,.75)');q.addColorStop(1,'rgba(78,34,12,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}});
export const gate=cv(1024,288,(g,w,h)=>{g.drawImage(paint,0,0,w,h);g.strokeStyle='#e8c98a';g.lineWidth=7;g.strokeRect(20,20,w-40,h-40);for(let i=0;i<5;i++)muiz(g,(i+.5)*(w-80)/5+40,h/2+(i%2?-8:8),104,'#f1ddae',i%2?-1:1);});
export const door=cv(512,512,(g,w,h)=>{g.drawImage(wood,0,0,w,h);g.fillStyle='rgba(120,20,16,.62)';g.fillRect(0,0,w,h);g.strokeStyle='#e8b65a';g.lineWidth=10;for(const x of [18,266]){g.strokeRect(x,18,228,476);for(let j=0;j<3;j++)muiz(g,x+114,110+j*146,112,'#f0c873',j%2?-1:1);}});
export const plaster=cv(512,512,(g,w,h)=>{g.fillStyle='#e9e6e0';g.fillRect(0,0,w,h);over(g,w,h,.5,'multiply');for(let i=0;i<60;i++){g.strokeStyle='rgba(90,85,80,.25)';g.lineWidth=.8;let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-.5)*26;y+=R()*22;g.lineTo(x,y);}g.stroke();}});
export const brick=cv(256,256,(g,w,h)=>{g.fillStyle='#b9a897';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=R();g.fillStyle=`rgb(${120+v*50},${50+v*24},${36+v*16})`;g.fillRect(i*64+(j%2)*32+3,j*32+3,58,26);}});
export const snowT=cv(512,512,(g,w,h)=>{g.fillStyle='#f2f5fb';g.fillRect(0,0,w,h);over(g,w,h,.22,'multiply');});
export const asphalt=cv(1024,1024,(g,w,h)=>{g.fillStyle='#43464c';g.fillRect(0,0,w,h);over(g,w,h,.6);for(let i=0;i<16000;i++){const v=R();g.fillStyle=v>.5?'rgba(170,172,180,.22)':'rgba(8,10,14,.3)';g.fillRect(R()*w,R()*h,2,2);}
 for(const x of [.3,.7]){const q=g.createLinearGradient((x-.1)*w,0,(x+.1)*w,0);q.addColorStop(0,'rgba(20,22,28,0)');q.addColorStop(.5,'rgba(20,22,28,.55)');q.addColorStop(1,'rgba(20,22,28,0)');g.fillStyle=q;g.fillRect((x-.1)*w,0,w*.2,h);}});
export const glow=cv(128,128,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w);});
export const plate=cv(256,64,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#17a2b8';g.fillRect(0,0,38,h);g.fillStyle='#111';g.font='900 38px M';g.textAlign='center';g.textBaseline='middle';g.fillText('QYZYQ',146,35);});
