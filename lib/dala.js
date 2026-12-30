// Дала әлемі: көлденең (1920x1080) тарихи мультикке арналған сурет кітапханасы. Бәрі canvas, бәрі тек t-ге тәуелді.
import {clamp,ease,prog,lerp,rnd} from './mult.js';
export {clamp,ease,prog,lerp,rnd};
export const W=1920,H=1080;export let c;let sil=null;export const use=x=>{const p=c;c=x;return p;};
const S=Math.sin,C=Math.cos,PI=Math.PI,cache={},pc={};
export const path=d=>pc[d]||(pc[d]=new Path2D(d));
export function P(d,f,s,lw=2){const p=typeof d==='string'?path(d):d;if(f){c.fillStyle=sil||f;c.fill(p);}if(s){c.strokeStyle=sil||s;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.stroke(p);}}
export function E(x,y,rx,ry,f,rot=0,s,lw){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,7);if(f){c.fillStyle=sil||f;c.fill();}if(s){c.strokeStyle=sil||s;c.lineWidth=lw||2;c.stroke();}}
export function G(x,y,s,r,fn){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)Array.isArray(s)?c.scale(s[0],s[1]):c.scale(s,s);fn();c.restore();}
export function silh(col,fn){const p=sil;sil=col;fn();sil=p;}
export function A(a,fn){if(a<=.003)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore();}
export function glow(x,y,r,col,a=1){c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.35,col+'66');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();}
export function grade(col,mode='multiply',a=1){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha*=a;c.globalCompositeOperation=mode;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore();}
export const lin=(x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g;};
export function cam(z,x,y,fn,free){if(!free&&z>=1){x=clamp(x,W/2/z,W-W/2/z);y=clamp(y,H/2/z,H-H/2/z);}c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-x,-y);fn();c.restore();}
export function lay(k,w,h,fn){if(!cache[k]){const v=document.createElement('canvas');v.width=w;v.height=h;const p=use(v.getContext('2d')),q=sil;sil=null;fn(v);use(p);sil=q;cache[k]=v;}return cache[k];}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*k);
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;for(;o--;){s+=a*vn(x,y);n+=a;a*=.5;x=x*2.03+17;y=y*2.03+9;}return s/n;};
export const pix=(k,w,h,fn)=>lay(k,w,h,()=>{const d=c.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const q=fn(x,y);if(q){d.data[i]=q[0];d.data[i+1]=q[1];d.data[i+2]=q[2];d.data[i+3]=q[3]===undefined?255:q[3];}}c.putImageData(d,0,0);});
// ---------- орта ----------
export const ENV={
 dawn:{s:['#26335F','#B9657A','#F9C784'],m:['#8A6684','#54466B'],g:['#97774A','#33291F'],l:'#FFDDA0',sun:[1260,600,54,'#FFE9BD'],gr:'#2B221B'},
 day:{s:['#2F78B5','#93C8E2','#F3E9CC'],m:['#7FA0BA','#557A74'],g:['#A6AC58','#475A2A'],l:'#FFF6D8',sun:[430,210,46,'#FFFBE8'],gr:'#2F4220'},
 dusk:{s:['#1B1942','#8C3A63','#F6964F'],m:['#6B3F69','#3B2848'],g:['#7A4B3A','#1F161D'],l:'#FFB877',sun:[600,640,70,'#FFD08A'],gr:'#170F17'},
 night:{s:['#040919','#10254F','#33568A'],m:['#23406F','#13244A'],g:['#21405A','#081220'],l:'#A9C8FF',moon:[1420,230,58],stars:1,gr:'#060D18'},
 blood:{s:['#160408','#6A1215','#E2602B'],m:['#571518','#2C0A10'],g:['#4A1713','#100507'],l:'#FF8A4A',sun:[960,650,90,'#FFB26A'],gr:'#0B0304'},
 snow:{s:['#5F7590','#AFC0D0','#EDF0F1'],m:['#A3B4C6','#73879F'],g:['#EEF3F7','#9DB0C4'],l:'#FFFFFF',snow:1,gr:'#8296AC'}};
function mtn(k,e,i){const col=hex(e.m[i]),L=hex(e.l),fog=hex(e.s[2]),w=1500,h=300,am=i?150:220,sd=i*50+k.length*7+3;
 const top=[];const T0=x=>h-40-am*Math.pow(fbm(x/(i?230:190)+sd,sd,5),1.35)*1.25,sk=x=>clamp((x-w+260)/260);for(let x=0;x<w;x++)top.push(lerp(T0(x),T0(x-w),ease(sk(x))));
 return pix('m'+k+i,w,h,(x,y)=>{const d=y-top[x];if(d<0)return null;const X=(x+d*.35*S(x*.02+sd))/30+sd,Y=d/70+sd,q0=sk(x),n2=(u,v)=>q0?lerp(fbm(u,v,5),fbm(u-w/30,v,5),q0):fbm(u,v,5),a=n2(X,Y),b=n2(X+.22,Y-.05);let s=clamp(.4+(a-b)*3.1+(top[Math.min(w-1,x+4)]-top[Math.max(0,x-4)])*.022);const snow=e.snow||(!i&&!/blood/.test(k))?clamp((26-d+a*22)/14)*.5:0;let q=mix(col,L,s*.42+snow*s);q=mix(q,fog,clamp((y-(h-150))/150)*(i?.35:.6));q=mix(q,[0,0,0],(1-s)*.2);return [...q,clamp(d/1.5)*255];});}
function ground(k,e){const a=hex(e.g[0]),b=hex(e.g[1]),L=hex(e.l);return pix('g'+k,1300,210,(x,y)=>{const f=gc(k,a,b,L,x,y);if(x<1100)return f;const u=(x-1100)/200,h=gc(k,a,b,L,x-1300,y);return !f||!h?(f||h):mix(f,h,u);});}
function gc(k,a,b,L,x,y){const p=y/210,z=1/(p*3+.22),n=fbm(x*z*.018+5,z*9,4),m=fbm(x*z*.12,z*50,2),r=y-6+fbm(x/90,3,3)*14;if(r<0)return null;let q=mix(a,b,clamp(p*1.15+(n-.5)*.9));q=mix(q,L,clamp((n-.55)*1.4)*(1-p)*.6);return mix(q,[0,0,0],(1-m)*.28);}
function clouds(k,e){const L=hex(e.l),D=hex(e.s[1]);return pix('c'+k,1400,330,(x,y)=>{const n=fbm(x/170,y/52+7,5),v=clamp((n-.5)*3.6)*ease(clamp(Math.min(x,1400-x)/230))*(1-Math.abs(y/165-1)**2);if(v<=0)return null;const s=clamp((n-fbm(x/170,y/52+7.22,5))*5+.55);return [...mix(D,L,s),v*215];});}
export function sky(k,t=0,pan=0){const e=ENV[k];c.fillStyle=lin(0,0,0,760,...e.s);c.fillRect(-300,-300,W+600,H+600);
 if(e.stars)for(let i=0;i<170;i++){const x=rnd(i)*2100-90,y=rnd(i+500)**1.4*620;c.globalAlpha=.35+.6*Math.abs(S(t*(.6+rnd(i+9))+i));c.fillStyle='#fff';const r=rnd(i+77)**4*2.6+.8;c.fillRect(x,y,r,r);}c.globalAlpha=1;
 if(e.sun){const [x,y,r,q]=e.sun;glow(x-pan*.03,y,r*9,q,.55);E(x-pan*.03,y,r,r,q);}
 if(e.moon){const [x,y,r]=e.moon;glow(x,y,r*7,'#9DBEFF',.45);E(x,y,r,r,'#F2F4E6');E(x-15,y-12,13,11,'#D8DCCB');E(x+18,y+16,16,13,'#DBDECD');E(x+10,y-24,7,6,'#DCE0D0');}
 const cl=clouds(k,e);A(e.stars?.35:.85,()=>{const o=(((t*7+pan*.08)%2500)+2500)%2500;for(let X=-o-300;X<W+60;X+=2500)c.drawImage(cl,X,30,2800,540);});}
// толық дала: pan — көлденең жылжу (параллакс)
export function env(k,t=0,pan=0,o={}){const e=ENV[k];sky(k,t,pan);const hz=o.hz||0;c.save();c.translate(0,hz);
 [.1,.22].forEach((v,i)=>{const m=mtn2(k,e,i),q=((pan*v+i*300)%3000+3000)%3000,y=i?290:225;for(let X=-q-60;X<W+60;X+=2999)c.drawImage(m,X,y,3000,600);});
 const g=ground(k,e),q=((pan*.5)%2600+2600)%2600;for(let X=-q-60;X<W+60;X+=2599)c.drawImage(g,X,775,2600,620);c.restore();
 if(!o.nofog){c.fillStyle=lin(0,700+hz,0,850+hz,e.s[2]+'00',e.s[2]+'70',e.s[2]+'00');c.fillRect(-300,700+hz,W+600,150);}}
function mtn2(k,e,i){return mtn(k,e,i);}
export function grass(k,t,pan=0,y=H,s=1){const col=ENV[k].gr,g=lay('gr'+k,2600,240,()=>{for(let i=0;i<950;i++){const x=rnd(i)*2600,h=60+rnd(i+3)*150*(.5+.5*fbm(x/120,2,2)),l=(rnd(i+7)-.5)*90;const q=hex(col),z=rnd(i+11)*34;c.strokeStyle=`rgb(${q.map(v=>v+z|0)})`;c.lineWidth=2+rnd(i+5)*4;c.lineCap='round';c.beginPath();c.moveTo(x,250);c.quadraticCurveTo(x+l*.2,250-h*.6,x+l,250-h);c.stroke();}});
 c.save();c.translate(0,y);c.transform(1,0,S(t*1.6)*.06+S(t*.7)*.04,1,0,0);const q=((pan*1.5)%2400+2400)%2400;c.drawImage(g,-q-100,-200*s,2600,240*s);c.drawImage(g,2300-q,-200*s,2600,240*s);c.restore();}
export function snowfall(t,n=170,wind=60){c.fillStyle='#fff';for(let i=0;i<n;i++){const z=.4+rnd(i+4),x=((rnd(i)*2200+t*wind*z+S(t+i)*20)%2200)-140,y=(rnd(i+90)*1200+t*110*z)%1200-60;c.globalAlpha=.35+.5*rnd(i+8);c.beginPath();c.arc(x,y,z*3.6,0,7);c.fill();}c.globalAlpha=1;}
export function embers(t,n=60,col='#FFB04A',x0=0,x1=W,y0=H){c.save();c.globalCompositeOperation='lighter';c.fillStyle=col;for(let i=0;i<n;i++){const l=2.5+rnd(i)*3,p=((t+rnd(i+20)*l)%l)/l,x=lerp(x0,x1,rnd(i+40))+S(t*1.3+i)*40+p*70,y=y0-p*(500+rnd(i+60)*450);c.globalAlpha=(1-p)*Math.min(1,p*8)*.9;c.beginPath();c.arc(x,y,1.5+rnd(i+80)*3,0,7);c.fill();}c.restore();}
export function dust(x,y,t,n=9,s=1,col='#C9A67A'){for(let i=0;i<n;i++){const p=(t*.9+i/n)%1;c.globalAlpha=(1-p)*.22;E(x-p*150*s-rnd(i)*50*s,y-p*42*s-rnd(i+5)*10,(16+p*50)*s,(10+p*30)*s,col);}c.globalAlpha=1;}
export function fire(x,y,s,t){glow(x,y-30*s,330*s,'#FF8A2E',.55+.07*S(t*13)+.05*S(t*7.3));G(x,y,s,0,()=>{P('M-60 4L46 -14L52 -2L-52 16Z','#3B2417');P('M60 4L-46 -14L-52 -2L52 16Z','#4C2F1D');for(const [q,w,h] of [['#E2461C',46,125],['#FF8A1F',33,92],['#FFD65A',18,55]]){const a=S(t*9+w)*9,b=S(t*13+w*2)*8;c.fillStyle=sil||q;c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w*1.2,-h*.45,-w*.2+a,-h*.5,a+b,-h*(1+.1*S(t*11+w)));c.bezierCurveTo(w*.4+b,-h*.55,w*1.25,-h*.4,w,0);c.closePath();c.fill();}});}
// су: өзен жолағы, y0..y1, жылтыр сызықтар
export function water(y0,y1,t,a='#3E6E93',b='#16314C',hl='#CFE6FF',amp=1){c.fillStyle=lin(0,y0,0,y1,a,b);c.beginPath();c.moveTo(-200,y0);for(let x=-200;x<=2140;x+=40)c.lineTo(x,y0+S(x*.01+t)*5*amp+S(x*.023-t*1.6)*6*(amp-1));c.lineTo(2140,y1);c.lineTo(-200,y1);c.fill();c.strokeStyle=hl;c.lineCap='round';for(let i=0;i<110;i++){const p=rnd(i)**1.3,y=lerp(y0+8,y1,p),w=(18+rnd(i+3)*90)*(.4+p),x=((rnd(i+6)*2300+t*(14+40*p))%2300)-190;c.globalAlpha=.1+.32*Math.abs(S(t*1.4+i));c.lineWidth=1.5+p*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-4-6*amp*Math.abs(S(t*2+i)),x+w,y);c.stroke();}c.globalAlpha=1;}
export function tree(x,y,s,k=1,t=0){const g=lay('tree'+k,260,430,()=>{const q=k==1?['#1E3A2C','#2F5A3C','#4C7C48']:k==2?['#7A4A18','#B5762B','#E0A544']:['#0B1628','#122239','#1B3150'];P('M122 420L128 60L134 60L142 420Z','#3A281C');for(let r=0;r<17;r++){const yy=50+r*21,w=14+r*6.3;for(let j=0;j<16;j++){const d=(j/15-.5)*2;c.strokeStyle=q[Math.min(2,Math.floor(rnd(r*20+j)*2+(d<-.1?1:0)))];c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(131+d*w*.3,yy-10);c.quadraticCurveTo(131+d*w*.8,yy-2,131+d*w,yy+15+rnd(r+j*9)*12);c.stroke();}}});c.save();c.translate(x,y);c.transform(1,0,S(t*1.1+x)*.018,1,0,0);if(sil)c.filter='brightness(.15)';c.drawImage(g,-131*s,-420*s,260*s,430*s);c.restore();}
// ---------- киіз үй ----------
export function yurt(x,y,s,o={}){const n=o.lit||0;G(x,y,s,0,()=>{E(0,2,175,14,'rgba(0,0,0,.35)');
 P('M-140 0C-146 -40 -144 -80 -138 -102L138 -102C144 -80 146 -40 140 0Z',lin(-140,0,140,0,'#FFF6E4','#EADBC0','#B9A283'));
 P('M-146 -98C-110 -140 -70 -166 -34 -176L34 -176C70 -166 110 -140 146 -98Q0 -84 -146 -98Z',lin(-140,0,140,0,'#FFFBEF','#EFE2C9','#C2AB8C'));
 P('M-36 -174Q0 -192 36 -174Q0 -164 -36 -174Z',n?'#FFD37A':'#5E3A24','#8A3B22',4);
 P('M-146 -99Q0 -85 146 -99L143 -83Q0 -69 -143 -83Z','#A5352B');for(let i=-6;i<=6;i++){const yy=-77-Math.abs(i)*1.8+ (6-Math.abs(i))*.1;P(`M${i*21-8} ${yy}l8 -6l8 6l-8 6Z`,'#F2C45A');}
 c.lineWidth=2;for(const i of [-100,-52,52,100]){P(`M${i*.36} -172Q${i*.8} -140 ${i} -92`,null,'rgba(90,60,40,.45)',2.5);}
 P('M-140 -42Q0 -30 140 -42','','rgba(120,85,55,.55)',3);
 P('M-32 2L-32 -80L32 -80L32 2Z','#7C2B1E');P('M-25 2L-25 -73L25 -73L25 2Z',n?'#FFC45E':'#C8662C');if(!n){P('M0 -73V2','', '#7C2B1E',3);for(const d of [-12.5,12.5]){P(`M${d} -58l8 10l-8 10l-8 -10Z`,'#F2C45A');P(`M${d} -30l8 10l-8 10l-8 -10Z`,'#F2C45A');}}
 });if(n){glow(x,y-35*s,250*s,'#FFB347',.5*n);glow(x,y-175*s,140*s,'#FFC870',.45*n);}}
// ---------- ат ----------
function leg(x,y,a,b,q,f){G(x,y,1,a,()=>{P(f?'M-16 -14C-15 16 -9 36 -7 54L8 54C10 34 15 14 16 -14Z':'M-22 -18C-20 18 -10 34 -7 52L8 54C12 34 24 10 24 -18Z',q);G(0,51,1,b,()=>{P('M-7.5 -4L-5 40L5 40L7.5 -4Z',q);P('M-6 37L-9 53L10 53L6 37Z','#241A15');});});}
export const HC={bay:['#7A4424','#5B2F18','#1E1310'],grey:['#C9C6C0','#9C9892','#6E6A66'],black:['#3A302D','#231C1B','#0E0A0A'],dun:['#C69A5E','#9A7340','#3A2614'],white:['#F1ECE2','#CFC6B8','#DAD2C4'],chest:['#A95A2B','#7D3D1B','#5E2A12']};
// g: 0 тұр, 1 жүру, 2 шабу
export function horse(t,o={}){const [a,b,m]=HC[o.c||'bay'],g=o.g||0,w=t*(g==2?13:5.5)+(o.ph||0),k=g==2?1:g?.42:0,bob=g==2?S(w)*9:g?S(w*2)*2.5:S(t*1.7)*1;
 E(0,2,118,11,'rgba(0,0,0,.3)');G(0,bob-(g==2?8:0),1,g==2?C(w)*.045:0,()=>{
 const L=(x,y,p,col,f)=>{const s=S(w+p),q=C(w+p);leg(x,y,-s*.75*k,(f?1:.75)*Math.max(0,q)*1.35*k*(f?1:.8)+(f?0:-.08*k),col,f);};
 const ps=g==2?[0,.7,2.7,3.4]:[0,PI,PI*1.5,PI*.5];
 L(58,-106,ps[1],b,1);L(-68,-106,ps[3],b,0);
 G(-92,-150,1,0,()=>{const d=g==2?1:.1,s=S(t*(g==2?9:2))*8;P(`M4 -8C${-30*d-10} ${-20*d+8+s} ${-70*d-14} ${10+30*(1-d)+s} ${-105*d-8} ${95-65*d+s*1.4}C${-60*d-2} ${98-62*d+s} ${-30*d+8} ${80-50*d} 14 14Z`,m);});
 P('M62 -162C20 -150 -30 -152 -62 -164C-98 -166 -106 -122 -90 -98C-70 -76 -20 -78 20 -74C58 -70 88 -86 90 -115C92 -140 82 -156 62 -162Z',sil||lin(0,-165,0,-74,a,a,b));
 L(66,-104,ps[0],a,1);L(-74,-108,ps[2],a,0);
 const hd=(g==2?.18:0)+S(w+1)*(g?.04:.02)+(o.head||0);G(66,-130,1,hd,()=>{P('M-22 -32C2 -56 22 -86 36 -108L66 -88C60 -56 46 -14 24 24C-2 30 -26 4 -22 -32Z',sil||lin(0,-110,0,20,a,b));
  P('M30 -112C46 -126 62 -118 68 -104C80 -90 98 -78 104 -66C106 -54 92 -50 82 -56C70 -62 58 -72 48 -82Z',a);P('M88 -72C98 -70 106 -64 102 -56C96 -50 84 -54 82 -60Z',b);P('M36 -112L34 -134L48 -116Z',a);P('M44 -114L46 -134L56 -112Z',b);E(65,-94,3.6,4,'#0C0807');E(97,-63,2.4,2,'#0C0807');
  const f=S(t*(g?9:2))*5;P(`M42 -122C18 ${-112+f} ${-18-f} -80 -34 -28C-26 -36 -20 -32 -12 -44C-8 -52 2 -54 6 -64C14 -70 22 -86 44 -100Z`,m);P('M42 -124Q58 -118 60 -98Q48 -100 40 -112Z',m);
  if(!o.free){P('M74 -90L70 -66M50 -110L76 -62','', '#8A2C22',3.5);P(`M72 -64Q30 -40 -20 -34`,'', '#4A2417',3);}});
 if(!o.free){P('M-34 -160Q0 -146 36 -160L32 -112Q0 -104 -30 -112Z','#9E2F27');P('M-34 -118Q0 -108 32 -118','', '#EDBB4F',4);P('M-38 -166Q-34 -186 -22 -168Q4 -160 24 -170Q30 -190 38 -170L34 -156Q0 -146 -34 -156Z','#4A2A18');}
 if(o.rider)o.rider(w);});}
// ---------- салт атты ----------
export function rider(x,y,s,t,o={}){G(x,y,o.flip?[-s,s]:s,0,()=>horse(t,{...o,c:o.h,rider:w=>{const r=o.robe||'#2F5D8C',tr=o.trim||'#E8B54C',sk='#D79B6C',ln=(o.g==2?.2:.02)+S(w)*.02;
 P('M-8 -176C14 -166 26 -140 20 -112L18 -96L2 -96C2 -120 -12 -140 -22 -156Z',r);P('M0 -100L20 -98L22 -84L36 -78L36 -72L4 -72Z','#2A1B14');
 G(0,-166,1,ln,()=>{if(o.cape){const f=S(t*8)*8;P(`M-10 -84C${-40-f} -70 ${-80} ${-30+f} ${-104} ${-6-f}C-70 ${4+f} -40 6 -14 -6Z`,o.cape);}
  const arm=(a,b,col)=>G(4,-72,1,a,()=>{P('M-10 -4C-13 18 -11 30 -8 38L9 38C12 24 12 8 10 -4Z',col);G(0,34,1,b,()=>{P('M-8 -4L-7 32L7 32L9 -4Z',col);P('M-8 26L-8 34L8 34L8 26Z',tr);E(0,39,7,7,sk);if(o.itemF)o.itemF();});});
  if(o.back)o.back();
  P('M-24 6C-28 -30 -24 -66 -12 -82L12 -84C24 -66 24 -30 22 6Z',sil||lin(-24,0,24,0,r,r,'rgba(0,0,0,.35)'));if(!sil)P('M-24 6C-28 -30 -24 -66 -12 -82L12 -84C24 -66 24 -30 22 6Z',null,r,1);P('M-25 -14L23 -14L23 -3L-25 -3Z',tr);P('M12 -84Q8 -50 22 -36','', tr,5);
  G(4,-100,1,.02,()=>{P('M-14 6C-24 20 -20 40 -26 54','', '#17100E',7);P('M-8 8L-8 22L10 22L10 4Z',sk);P('M-17 -10C-18 -26 14 -28 18 -12L19 -3L25 4L19 7C19 16 12 21 4 20C-10 20 -16 6 -17 -10Z',sk);E(12,-4,2,2.4,'#120B08');P('M6 -10L16 -10','', '#17100E',2.6);if(o.beard)P('M2 12C8 10 18 9 19 13C18 26 12 32 8 36C4 28 2 20 2 12Z',o.beard===2?'#B9B4AC':'#17100E');else P('M10 11L19 11','', '#17100E',2.6);
   if(o.hat=='helm'){P('M-20 -8C-22 -40 22 -40 20 -8Z','#8E959C');P('M-20 -8L-24 22L-8 18L-10 -8Z','#5C4634');P('M0 -36L0 -54','', '#8E959C',4);P('M0 -54C-14 -58 -22 -46 -28 -34C-16 -38 -8 -40 0 -44Z','#B3261E');}
   else if(o.hat=='veil'){P('M-22 -8C-24 -44 24 -44 20 -10L-2 -14C-12 0 -14 40 -34 66L-44 50C-28 30 -24 10 -22 -8Z',o.veil||'#E9E1D0');}
   else if(o.hat=='jin'){P('M-20 -8L-18 -34L16 -34L20 -10Z','#191417');P('M-18 -14L-50 -8','', '#191417',6);}
   else{P('M-14 -20C-10 -48 6 -52 8 -52C12 -46 18 -36 18 -20Z',o.hc||'#A5352B');P('M-22 -8C-26 -26 26 -28 24 -8C18 -16 -14 -16 -22 -8Z','#5A3B26');E(8,-54,4,4,tr);}
  });
  arm(o.a1===undefined?-.55:o.a1,o.a2===undefined?-.95:o.a2,r);if(o.front)o.front();});}}));}
export const spear=(l=190,col='#C22F26')=>()=>G(0,38,1,1.72,()=>{P(`M0 60L0 ${-l}`,'', '#6B4528',5);P(`M-7 ${-l}L0 ${-l-34}L7 ${-l}Z`,'#C9D0D6');P(`M0 ${-l+4}q-14 10 -20 34q14 -8 22 -20Z`,col);});
export const banner=(t,col='#B3261E')=>()=>G(0,38,1,1.5,()=>{P('M0 60L0 -260','', '#6B4528',5);const a=S(t*7)*10,b=S(t*7+1.5)*12;c.fillStyle=sil||col;c.beginPath();c.moveTo(0,-256);c.bezierCurveTo(-45,-262+a,-80,-240-a,-132,-250+b);c.lineTo(-112,-222+b);c.lineTo(-136,-190+b);c.bezierCurveTo(-85,-182-a,-45,-200+a,0,-190);c.fill();if(!sil)E(-52,-222+a*.4,14,14,'#F2C45A');});
export const sabre=()=>()=>G(0,40,1,0,()=>P('M-3 -6C6 30 2 66 -26 98C-2 74 14 34 6 -8Z','#DDE3E8'));
// ---------- жан-жануар ----------
export function hawk(x,y,s,t,o={}){G(x,y,o.flip?[-s,s]:s,o.r||0,()=>{const f=o.perch?0:S(t*(o.f||9));if(!o.perch){const w=(d,q)=>P(`M${-4} 0C${-10} ${-30*f*d} ${-34} ${-74*f} ${-74} ${-96*f-6}C${-66} ${-60*f} ${-52} ${-30*f+14} 24 8Z`,q);G(6,-2,[.9,1],.25,()=>w(1,'#4A3626'));P('M-60 8L-100 0L-98 14L-52 16Z','#6E5138');P('M-62 6C-30 -14 20 -16 42 -4C30 12 -20 22 -62 6Z','#8A6A4A');E(44,-6,13,11,'#6E5138');P('M54 -8Q66 -6 62 4Q56 2 52 0Z','#E9B63F');E(48,-9,2.6,2.6,'#F8D040');w(1,'#6E5138');}
 else{P('M-14 4C-24 -30 -14 -62 6 -66C24 -60 22 -20 10 8L-10 40Z','#8A6A4A');P('M-14 4C-22 -26 -14 -52 -4 -56C4 -30 -2 6 -12 38Z','#5A412C');for(let i=0;i<6;i++)P(`M${4+i%2*5} ${-44+i*8}l6 3`,'', '#4A3626',2);E(8,-68,13,12,'#6E5138');P('M18 -70Q31 -67 27 -57Q21 -60 17 -62Z','#E9B63F');E(12,-71,3,3,'#F8D040');E(12.6,-71,1.5,1.5,'#111');}});}
export function wolf(x,y,s,t,o={}){const a=o.col||['#8FA6C4','#5E779B','#2C3F5E','#D5E0EE'],g=o.g||0,w=t*6,h=o.howl||0;G(x,y,o.flip?[-s,s]:s,0,()=>{E(0,2,105,9,'rgba(0,0,0,.35)');
 const L=(lx,p,q,f)=>{const v=S(w+p)*g*.5,b=Math.max(0,C(w+p))*g*.7;G(lx,-74,1,-v,()=>{P(f?'M-13 -12L-8 36L7 36L12 -12Z':'M-20 -14C-18 14 -14 24 -10 38L4 36C10 20 18 6 18 -14Z',q);G(f?0:-3,34,1,f?b:b*.8+.0,()=>{P('M-6 -2L-5 34L-6 40L13 40L11 34L6 32L7 -2Z',q);});});};
 L(44,0,a[2],1);L(-54,PI,a[2],0);
 G(-80,-98,1,S(t*2)*.08+(g?.2:.5),()=>P('M10 -14C-20 -22 -56 -4 -84 28C-60 30 -20 26 14 14Z',a[1]));
 P('M-88 -98C-80 -122 -40 -124 0 -120C30 -130 62 -128 74 -108C82 -86 64 -60 46 -56C10 -62 -30 -78 -62 -62C-84 -62 -96 -80 -88 -98Z',sil||lin(0,-128,0,-56,a[2],a[1],a[3]));
 for(let i=0;i<16;i++)P(`M${-70+i*8.5} ${-118+S(i)*4}l-11 ${-5-rnd(i)*5}l15 1Z`,a[2]);
 L(56,PI*.8,a[1],1);L(-62,PI*1.8,a[1],0);
 G(58,-112,1,-h*.95+S(t*1.4)*.03,()=>{P('M-26 26C-24 -8 -6 -34 16 -40L44 -14C36 14 20 38 2 44Z',sil||lin(-20,0,40,20,a[2],a[3]));for(let i=0;i<7;i++)P(`M${-22+i*4} ${18-i*8}l-14 -2l12 -9Z`,a[2]);
  G(24,-32,1,.1,()=>{P('M-22 6C-22 -18 0 -26 16 -18C26 -12 40 -6 58 -2C62 4 58 9 50 10C34 14 20 22 4 22C-12 22 -22 16 -22 6Z',sil||lin(0,-20,0,22,a[1],a[3]));if(h>.05)G(12,12,1,h*.35,()=>P('M0 -2L40 -2C44 4 36 8 26 8C14 12 6 10 0 -2Z',a[1]));P('M-14 -14L-18 -44L2 -20Z',a[2]);P('M0 -20L2 -46L15 -19Z',a[1]);P('M4 -21L5 -36L11 -19Z','#D9A9A0');E(57,0,5,4.4,'#0A0D14');if(h>.6)P('M14 -7Q20 -3 26 -6','', '#0A0D14',3);else{P('M12 -8Q20 -13 27 -5Q19 -3 12 -8Z','#FFD65A');E(20,-7.5,2.6,3,'#0A0D14');if(!sil)glow(20,-7,16,'#FFD65A',.5);}P('M34 8Q46 8 56 4','', a[2],2);});});});}
export function deer(x,y,s,t,o={}){const a=['#E9DCC4','#CDB48E','#9C7E58','#FFF8EA'],g=o.g||0,w=t*5;G(x,y,o.flip?[-s,s]:s,0,()=>{E(0,2,90,8,'rgba(0,0,0,.35)');
 const L=(lx,p,q)=>{const v=S(w+p)*g*.42,b=Math.max(0,C(w+p))*g*.7;G(lx,-92,1,-v,()=>{P('M-13 -14L-5 46L5 46L12 -14Z',q);G(0,44,1,b,()=>{P('M-4.5 -2L-3 40L4 40L4.5 -2Z',q);P('M-4 38L-5 48L8 48L4 38Z','#33261B');});});};
 L(42,0,a[2]);L(-52,PI,a[2]);P('M-72 -130C-92 -126 -90 -108 -80 -98L-66 -112Z',a[3]);
 P('M-76 -112C-76 -140 -40 -144 0 -138C30 -142 60 -138 62 -114C62 -92 36 -82 6 -84C-30 -84 -76 -80 -76 -112Z',sil||lin(0,-142,0,-82,a[1],a[0],a[3]));
 for(let i=0;i<15;i++)E(-58+rnd(i)*96,-130+rnd(i+9)*24,3.6,3,a[3]);L(50,PI*.9,a[0]);L(-60,PI*1.9,a[0]);
 G(50,-124,1,S(t*1.2)*.04+(o.head||0),()=>{P('M-18 18C-6 -14 2 -48 12 -72L32 -62C32 -30 28 8 10 30Z',sil||lin(-10,0,30,0,a[1],a[0]));P('M4 -76C10 -92 30 -94 38 -82C48 -74 60 -68 62 -60C60 -52 48 -52 40 -54C26 -54 8 -58 4 -76Z',a[0]);P('M8 -84C-6 -104 -22 -106 -28 -100C-20 -88 -6 -78 8 -76Z',a[1]);P('M14 -88C6 -110 -6 -118 -12 -114C-10 -100 0 -88 10 -82Z',a[0]);E(32,-77,4.6,4.6,'#1B120C');E(33,-78.4,1.4,1.4,'#fff');E(60,-61,3.6,3,'#1B120C');});});}
export function sheep(x,y,s,q='#EFE7D8'){G(x,y,s,0,()=>{for(const i of [-22,-12,14,24])P(`M${i} -20L${i} 0`,'', '#3A2C22',5);for(let i=0;i<9;i++)E(-26+rnd(i+x)*54,-36+rnd(i+x+4)*16,16,14,q);E(36,-40,10,13,'#3A2C22',.5);});}
export function cart(x,y,s,t,o={}){G(x,y,s,0,()=>{E(0,2,170,12,'rgba(0,0,0,.3)');P('M60 -52L250 -84','', '#5B3A22',9);P('M-120 -70L120 -70L120 -50L-120 -50Z','#6E4528');
 P('M-108 -70C-114 -150 -80 -196 0 -200C80 -196 114 -150 108 -70Z',sil||lin(-108,0,108,0,o.felt||'#F4E9D2','#C2AB8C'));P('M-46 -70C-48 -130 -30 -160 4 -160C40 -158 54 -130 52 -70Z',o.in||'#4A1D18');P('M-108 -92Q0 -80 108 -92','', '#A5352B',8);if(o.who)o.who();P('M-120 -74L120 -74L120 -62L-120 -62Z','#8A5A34');
 for(const wx of [-66,70])G(wx,-46,1,t*(o.v===undefined?1.6:o.v),()=>{E(0,0,46,46,null,0,'#4A2E1B',10);E(0,0,9,9,'#8A5A34');for(let i=0;i<8;i++)G(0,0,1,i*PI/4,()=>P('M0 -8L0 -42','', '#6E4528',5));});});}
// ---------- адам (алдынан) ----------
// o: robe,trim,hat,hc,skin,hair,beard(1|2|3),mus,look,eye(0 жабық..1.3),brow(-1 ашулы..1 мұңды),smile,talk,aL:[a,b],aR:[a,b],sit,woman,kid,item*
export function face(t,o){const sk=o.skin||'#DFA273',sh=o.skin2||'#BC7B50',L=(o.look||0)*9,hair='#17110F',bl=o.blink===0?1:(((t+(o.sd||0))%3.7)<.13?.08:1),ey=(o.eye===undefined?1:o.eye)*bl,br=o.brow||0;
 G(0,-352,1,(o.tilt||0)+S(t*.9+(o.sd||0))*.012,()=>{
 if(o.woman)P('M-46 -14C-58 26 -52 66 -46 104L-24 104L-20 0ZM46 -14C58 26 52 66 46 104L24 104L20 0Z',hair);
 else if(!o.jin){for(const d of [-1,1])E(d*46,34,10,17,null,0,hair,7);}
 E(-45+L*.3,4,8,12,sh);E(45+L*.3,4,8,12,sh);
 P(o.kid?'M-45 -8C-46 -56 46 -56 45 -8C46 22 26 46 0 47C-26 46 -46 22 -45 -8Z':o.woman?'M-42 -8C-42 -56 42 -56 42 -8C42 20 20 50 0 53C-20 50 -42 20 -42 -8Z':'M-44 -8C-44 -56 44 -56 44 -8C45 16 34 40 16 53Q0 59 -16 53C-34 40 -45 16 -44 -8Z',sil||lin(-44,0,46,0,sk,sk,sh));
 if(!sil){A(.3,()=>{E(-25+L*.6,19,11,7,'#D3574A');E(25+L*.6,19,11,7,'#D3574A');});}
 if(o.old)P(`M${-34+L} 6q-6 4 -7 9M${34+L} 6q6 4 7 9M${-16+L} -32q16 -5 32 0M${-20+L} 22q-5 6 -5 12M${20+L} 22q5 6 5 12`,'', 'rgba(110,60,35,.55)',2);
 for(const d of [-1,1])G(d*18+L,-2,1,0,()=>{if(ey<.15){P(`M-11 0Q0 ${o.smile>0.5?-6:5} 11 0`,'', '#2A1712',3);}else{const e=ey;c.save();const p=new Path2D(`M-12 ${1-d*1}C-6 ${-8*e} 6 ${-8*e} 12 ${1+d*1-2}C6 ${6*e} -6 ${6*e} -12 ${1-d}Z`);c.fillStyle='#FBF3E8';c.fill(p);c.clip(p);const lx=(o.gx===undefined?(o.look||0):o.gx)*4;E(lx,-.6,5.7,5.9,o.iris||'#4A2A18');E(lx,-.6,3,3.1,'#0C0705');E(lx+2,-2.6,1.5,1.5,'#fff');c.restore();P(`M-13 ${1-d}C-6 ${-8.6*e} 6 ${-8.6*e} 13 ${-1+d}`,'', '#1C100C',o.woman?3.4:2.8);P(`M-9 ${5*e}Q0 ${7.5*e} 9 ${5*e}`,'', 'rgba(110,60,40,.5)',1.4);}
  const bi=br*-5,bo=br*3;P(d<0?`M-15 ${-14+bo}Q-3 ${-20} 12 ${-13+bi}`:`M15 ${-14+bo}Q3 ${-20} -12 ${-13+bi}`,'', o.beard==2?'#8D8780':hair,o.woman||o.kid?3:5);});
 P(`M${-3+L*1.3} 2Q${-9+L*1.5} 17 ${-5+L*1.5} 20Q${L*1.5} 24 ${6+L*1.5} 19`,'', 'rgba(130,70,45,.75)',2.4);
 const tk=o.talk?Math.abs(S(t*10.5)*.6+S(t*6.3)*.4):0,sm=o.smile||0;G(L*1.2,33,1,0,()=>{if(tk>.12)P(`M-11 0Q0 ${-4} 11 0Q0 ${5+tk*15} -11 0Z`,'#5E1C1A');P(`M-12 ${-sm*4}Q0 ${tk>.12?-4:sm*6} 12 ${-sm*4}`,'', o.woman?'#B23A3A':'#7A3A2C',o.woman?4:3);if(o.woman&&tk<=.12)P(`M-7 ${sm*3+1}Q0 ${sm*6+5} 7 ${sm*3+1}`,'#C24A46');});
 const bc=o.beard==2?'#CFCAC2':o.beard==3?'#6B625B':hair;
 if(o.beard){const w=S(t*1.5)*2;P(`M${-40} 10C-38 34 -26 44 -16 40C-8 46 8 46 16 40C26 44 38 34 40 10C44 44 26 66 ${10+w} ${o.bl||92}Q${w} ${(o.bl||92)+8} ${-10+w} ${o.bl||92}C-26 66 -44 44 -40 10Z`,bc);for(let i=-2;i<3;i++)P(`M${i*9} 50Q${i*6+w} 70 ${i*3+w} ${(o.bl||92)-8}`,'', 'rgba(255,255,255,.13)',2);}
 if(o.mus||o.beard)P(`M${L*1.2} 25C${-10+L} 23 -20 30 -25 40C-14 37 -6 32 ${L*1.2} 30C6 32 14 37 25 40C20 30 ${10+L} 23 ${L*1.2} 25Z`,bc);
 hat(t,o,hair);});}
function fur(y,w,h,q='#6B4A30'){for(let i=0;i<30;i++){const a=i/29*2-1;P(`M${a*w-7} ${y+Math.abs(a)**2*10-h/2}l7 ${h+4+rnd(i)*6}l7 ${-h-4}Z`,i%2?q:'#553822');}P(`M${-w-4} ${y+9}C${-w} ${y-h} ${w} ${y-h} ${w+4} ${y+9}C${w*.6} ${y+h*.1+4} ${-w*.6} ${y+h*.1+4} ${-w-4} ${y+9}Z`,q);for(let i=0;i<34;i++){const a=rnd(i)*2-1;P(`M${a*w} ${y-h*.5+rnd(i+5)*h*.7+a*a*8}l${a*4} 7`,'', i%2?'#8A6443':'#4B311D',2);}}
function hat(t,o,hair){const q=o.hc||'#A5352B';switch(o.hat){
 case'boqta':P('M-44 -10C-46 -58 46 -58 44 -10C30 -34 -30 -34 -44 -10Z',hair);P('M-46 -26Q0 -48 46 -26L40 -52Q0 -66 -40 -52Z',q);P('M-15 -56L-21 -148Q0 -158 21 -148L15 -56Z',sil||lin(-20,0,20,0,q,'#D65B3E',q));P('M-26 -146Q0 -162 26 -146L24 -136Q0 -150 -24 -136Z','#F2C45A');for(let i=0;i<4;i++)E(0,-74-i*18,4.5,4.5,'#F2C45A');P(`M0 -154C10 -176 ${20+S(t*2)*5} -190 ${30+S(t*2)*8} -196C22 -178 14 -164 6 -152Z`,'#EDE6D6');for(const d of [-1,1])for(let i=0;i<5;i++)E(d*46,-14+i*11,4,4,i%2?'#D5483A':'#F2F0E6');break;
 case'band':P('M-44 -6C-48 -60 48 -60 44 -6C34 -32 6 -40 0 -44C-6 -40 -34 -32 -44 -6Z',hair);P('M-45 -22Q0 -48 45 -22L45 -32Q0 -58 -45 -32Z',q);E(0,-43,6,6,'#5AC6C0');for(const d of [-1,1])for(let i=0;i<6;i++)E(d*47,-8+i*10,3.8,3.8,i%2?'#5AC6C0':'#F4F1E6');break;
 case'loop':P('M-18 -46Q0 -56 18 -46Q12 -28 0 -24Q-12 -28 -18 -46Z',hair);P('M-44 -8C-46 -34 -40 -44 -36 -44L-36 -8ZM44 -8C46 -34 40 -44 36 -44L36 -8Z',hair);break;
 case'khan':P('M-34 -40C-34 -84 -10 -108 0 -112C10 -108 34 -84 34 -40Z',sil||lin(-34,0,34,0,q,'#D65B3E',q));P('M-3 -112L-3 -42L3 -42L3 -112Z','#F2C45A');P('M-20 -62l20 -16l20 16l-20 14Z','#F2C45A');E(0,-62,7,7,'#2FA39A');E(0,-116,7,7,'#F2C45A');fur(-36,52,26);break;
 case'jin':P('M-44 -18L-40 -62Q0 -72 40 -62L44 -18Q0 -36 -44 -18Z','#17131A');P('M-26 -62L-22 -92Q0 -100 22 -92L26 -62Z','#17131A');P('M-44 -40L-110 -34L-110 -26L-44 -30ZM44 -40L110 -34L110 -26L44 -30Z','#17131A');P('M-44 -26Q0 -44 44 -26','', '#F2C45A',5);E(0,-50,8,8,'#C22F26');break;
 case'kid':P('M-10 -46Q0 -60 10 -46Q8 -34 0 -30Q-8 -34 -10 -46Z',hair);break;
 case'white':P('M-48 0C-52 -64 52 -64 48 0C38 -34 -38 -34 -48 0Z','#EFE8D8');P('M-48 0C-60 40 -50 80 -58 118L-30 118C-28 70 -40 30 -40 -10ZM48 0C60 40 50 80 58 118L30 118C28 70 40 30 40 -10Z','#E2D9C5');break;
 default:P('M-32 -40C-30 -78 -8 -96 0 -100C8 -96 30 -78 32 -40Z',q);E(0,-103,6,6,'#F2C45A');fur(-36,48,22,o.fc||'#6B4A30');}}
export function person(x,y,s,t,o={}){const r=o.robe||'#2F5D8C',tr=o.trim||'#E8B54C',sk=o.skin||'#DFA273',br=S(t*1.6+(o.sd||0))*2;G(x,y,o.flip?[-s,s]:s,o.lean||0,()=>{const dy=o.sit?165:0;if(!o.bust)E(0,4,o.sit?150:100,12,'rgba(0,0,0,.35)');c.save();c.translate(0,dy);
 if(o.sit)P('M-70 -235C-130 -215 -160 -185 -150 -166L150 -166C160 -185 130 -215 70 -235Z',sil||lin(0,-235,0,-166,r,'#1a1210'));
 else{P('M-44 -24L-50 2L-8 2L-10 -24ZM44 -24L50 2L8 2L10 -24Z','#2A1B14');P('M-54 -300C-60 -200 -76 -90 -86 -16Q0 2 86 -16C76 -90 60 -200 54 -300Z',sil||lin(-86,0,86,0,r,r,o.r2||'#2a1c1a'));P('M-85 -26Q0 -8 85 -26','', tr,9);for(const i of [-46,-18,24,52])P(`M${i*.6} -176Q${i*.9} -100 ${i*1.05} -26`,'', 'rgba(0,0,0,.18)',4);P('M8 -180Q18 -100 20 -14','', tr,6);}
 const arm=(d,a,it)=>{if(!a)return;G(d*52,-282+br*.4,[d,1],-a[0],()=>{P('M-20 -14C-22 20 -20 50 -17 74L17 74C22 46 22 10 16 -12Z',r);P('M12 0Q17 36 14 66','', 'rgba(0,0,0,.2)',5);G(0,70,1,-a[1],()=>{E(0,72,12,14,sk);P('M-17 -6C-18 24 -19 44 -20 60L20 60C21 40 20 20 17 -6Z',r);P('M-21 50L-21 64L21 64L21 50Z',tr);if(it)it();});});};
 if(o.armsBack){arm(-1,o.aL||[.08,-.1],o.iL);arm(1,o.aR||[.08,-.1],o.iR);}
 P(`M-22 ${-316+br}C-50 ${-310+br} -68 -296 -68 -268L-60 -184L60 -184L68 -268C68 -296 50 ${-310+br} 22 ${-316+br}Z`,sil||lin(-68,0,68,0,r,r,o.r2||'#2a1c1a'));
 P('M-17 -326L-17 -300L0 -290L17 -300L17 -326Z',o.skin2||'#BC7B50');P(`M-20 ${-316+br}L4 -278L44 -240`,'', tr,10);P(`M20 ${-316+br}L4 -280`,'', tr,10);
 if(!o.nobelt){P('M-62 -204L62 -204L62 -184L-62 -184Z',o.belt||'#7A2A20');P('M-14 -207L14 -207L14 -181L-14 -181Z','#F2C45A');}
 if(o.furC)G(0,-306,1,0,()=>{for(let i=0;i<22;i++){const a=i/21*2-1;P(`M${a*62-9} ${a*a*18-12}l9 ${26+rnd(i)*8}l9 -26Z`,i%2?'#6B4A30':'#553822');}});
 if(!o.armsBack){arm(-1,o.aL||[.08,-.1],o.iL);arm(1,o.aR||[.08,-.1],o.iR);}
 G(0,br*.8,1,0,()=>face(t,o));if(o.over)o.over();c.restore();});}
// ірі план: бас y-ке, ені ~ s*90
export const bust=(x,y,s,t,o)=>person(x,y+352*s,s,t,{...o,bust:1});
// нәресте
export function baby(x,y,s,t,o={}){G(x,y,s,o.r||0,()=>{E(0,30,190,40,'rgba(0,0,0,.35)');P('M-150 20C-170 -60 -60 -120 60 -96C150 -80 190 -20 176 20C150 62 -120 70 -150 20Z',sil||lin(0,-110,0,60,'#F3E7CF','#C9AF87'));P('M-30 -104Q20 -30 -10 56M50 -98Q100 -30 70 52','', '#A5352B',12);
 G(-104,-34,1,-.25,()=>{E(0,0,60,56,'#F6EAD3');E(4,2,46,45,'#EDB48D');A(.4,()=>{E(-18,18,11,7,'#E0604F');E(30,18,11,7,'#E0604F');});const cr=o.cry||0;P('M-20 -4Q-11 3 -2 -4M14 -4Q23 3 32 -4','', '#4A2A1C',3.4);P(cr?`M-6 20Q6 ${10} 18 20Q6 ${26+cr*14*Math.abs(S(t*6))} -6 20Z`:'M-4 22Q6 27 16 22',cr?'#7E2A26':null,'#A5483C',2.6);P('M0 -44Q8 -54 16 -44','', '#1C1210',4);});
 G(18,-88,1,-.35+S(t*2.2)*.09,()=>{P('M-17 30C-20 0 -16 -24 -14 -36L16 -36C18 -20 20 6 18 30Z','#EDB48D');fist(0,-52,.36,t,o.clot||0);});});}
// жұмылған жұдырық: k — арасынан көрінген қызыл жарық
export function fist(x,y,s,t,k=1){G(x,y,s,0,()=>{if(k)glow(0,0,190+S(t*4)*16,'#E0221C',.75*k);P('M-66 40C-86 0 -80 -50 -44 -66C0 -84 60 -74 76 -34C88 4 74 52 40 66C0 78 -48 72 -66 40Z',sil||lin(-70,-70,60,70,'#F6C6A0','#D98E66'));
 for(let i=0;i<4;i++){const xx=-46+i*30;P(`M${xx-15} -46C${xx-16} -74 ${xx+16} -74 ${xx+16} -44L${xx+14} 4C${xx+12} 22 ${xx-12} 22 ${xx-14} 4Z`,sil||lin(0,-70,0,20,'#F9CDA8','#E09C74'),'rgba(150,80,55,.6)',3);P(`M${xx-7} 6Q${xx} 14 ${xx+8} 6`,'', 'rgba(255,235,220,.9)',4);}
 if(k){P('M-54 20C-20 34 30 34 62 16C54 40 -36 46 -54 20Z','#8E0F12');P('M-30 27Q8 36 44 24','', '#FF4A3A',5);const d=(t*.5)%1;A((1-d)*k,()=>P(`M20 ${36+d*70}q-8 14 0 20q8 -6 0 -20Z`,'#A31216'));}
 P('M-72 10C-60 -8 -10 14 24 12C40 16 40 38 22 40C-14 46 -60 44 -72 10Z',sil||lin(0,0,0,44,'#F6C6A0','#D58A62'),'rgba(150,80,55,.6)',3);P('M6 20Q22 16 28 26','', 'rgba(255,235,220,.8)',4);});}
export function arrow(x,y,s,r,o={}){G(x,y,s,r,()=>{const b=o.brk||0,bd=o.bend||0;const half=(d)=>G(0,0,1,d*(b*.75),()=>{G(d*b*26,b*b*40,1,0,()=>{P(d<0?`M-230 ${bd*0}Q-110 ${-bd*.2} 0 ${-bd}`:`M0 ${-bd}Q110 ${-bd*.2} 230 0`,'', '#8A5A30',9);P(d<0?`M-230 -2Q-110 ${-bd*.2-2} 0 ${-bd-2}`:`M0 ${-bd-2}Q110 ${-bd*.2-2} 230 -2`,'', '#C98F55',3);if(d<0){P('M-236 0L-262 -20L-196 -20L-176 -2ZM-236 0L-262 20L-196 20L-176 2Z','#EEE4D2');P('M-250 -14L-200 -14M-250 14L-200 14','', '#A5352B',4);}else{P('M222 -14L272 0L222 14L232 0Z','#C9D0D6','#7E878E',2);}if(b>.05)P(`M${-d*2} -8l${-d*9} 4l${d*6} 4l${-d*10} 6l${d*9} 4Z`,'#E7BD86');});});half(-1);half(1);});}
// ---------- үй іші ----------
export function inside(night,t){const g=lay('in'+(night?1:0),W,H,()=>{c.fillStyle=night?'#1C1220':'#7A4A2A';c.fillRect(0,0,W,H);c.fillStyle=lin(0,0,0,560,night?'#241729':'#B98550',night?'#33202B':'#D9AE76');c.fillRect(0,0,W,560);
  for(let i=-24;i<=24;i++)P(`M${960+i*5.5} ${108+Math.abs(i)*.5}L${960+i*62} 520`,'', night?'#5A2C25':'#A23B26',i%2?9:11);E(960,96,190,46,night?'#0C1733':'#CFE6F2');E(960,96,190,46,null,0,night?'#4A241C':'#7C2B1E',20);P('M780 96Q960 60 1140 96M960 50V142M860 58Q900 100 860 134M1060 58Q1020 100 1060 134','', night?'#4A241C':'#7C2B1E',8);
  c.fillStyle=night?'#2A1A22':'#C99A62';c.fillRect(0,515,W,280);for(let i=-6;i<42;i++){P(`M${i*50} 515L${i*50+300} 800`,'', night?'#58342A':'#9A5B32',8);P(`M${i*50+300} 515L${i*50} 800`,'', night?'#4A2C26':'#84492A',8);}
  P('M0 500H1920V530H0Z',night?'#6A2A25':'#A5352B');for(let i=0;i<49;i++)P(`M${i*40} 515l12 -10l12 10l-12 10Z`,night?'#A37A3A':'#F2C45A');
  for(const [x,q] of [[120,'#7E2A2A'],[1480,'#23566B']]){P(`M${x} 560H${x+320}V800H${x}Z`,q);P(`M${x+14} 574H${x+306}V786H${x+14}Z`,null,'#E2B04A',7);for(let i=0;i<3;i++){P(`M${x+66+i*94} 620c34 0 34 40 0 60c-34 -20 -34 -60 0 -60Zm0 60c34 20 34 60 0 60c-34 0 -34 -40 0 -60Z`,'#E2B04A');}}
  c.fillStyle=lin(0,795,0,H,night?'#3A1E1E':'#8E3A2A',night?'#160D14':'#4A1F1A');c.fillRect(0,795,W,300);for(let i=-14;i<15;i++){P(`M${960+i*90} 830l34 -16l34 16l-34 16Z`,night?'#6E4326':'#D9A648');P(`M${960+i*150} 930l60 -28l60 28l-60 28Z`,night?'#274456':'#2F6E86');P(`M${960+i*150+30} 930l30 -14l30 14l-30 14Z`,night?'#6E4326':'#D9A648');}
  c.fillStyle=lin(0,0,W,0,'rgba(0,0,0,.45)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,.45)');c.fillRect(0,0,W,H);});c.drawImage(g,0,0);}
export function palace(t){const g=lay('pal',W,H,()=>{c.fillStyle=lin(0,0,0,H,'#2B0A0E','#7E1D1B','#3A0E10');c.fillRect(0,0,W,H);for(let i=0;i<9;i++){const x=i*230;P(`M${x+70} 150H${x+190}V640H${x+70}Z`,'#4E1212');for(let j=0;j<9;j++){P(`M${x+70} ${150+j*55}L${x+190} ${205+j*55}M${x+190} ${150+j*55}L${x+70} ${205+j*55}`,'', '#B9832F',4);}P(`M${x+70} 150H${x+190}V640H${x+70}Z`,null,'#D9A648',7);}
  for(const x of [60,520,1330,1790]){P(`M${x-38} 0H${x+38}V800H${x-38}Z`,lin(x-38,0,x+38,0,'#7A1614','#D2392B','#6A1010'));P(`M${x-54} 780H${x+54}V820H${x-54}Z`,'#C08B35');P(`M${x-46} 90H${x+46}V130H${x-46}Z`,'#C08B35');}
  P('M0 0H1920V60H0Z','#1F4E52');for(let i=0;i<40;i++)P(`M${i*50} 60q25 40 50 0Z`,'#D9A648');c.fillStyle=lin(0,800,0,H,'#6E2A1E','#1C0A0A');c.fillRect(0,800,W,300);for(let i=-9;i<10;i++)P(`M${960+i*80} 800L${960+i*260} 1080`,'', 'rgba(0,0,0,.3)',4);});c.drawImage(g,0,0);
 for(const x of [290,1625])G(x,60,1,S(t*.9+x)*.04,()=>{P('M0 0V90','', '#D9A648',4);E(0,150,58,66,'#E33A25');P('M-30 92H30M-30 208H30','', '#F2C45A',12);P('M0 212V270','', '#E33A25',6);glow(0,150,210,'#FF7A3A',.5);});}
// ---------- мәтін ----------
export function txt(s,x,y,sz,col='#fff',o={}){c.save();c.font=`${o.w||900} ${sz}px M`;c.textAlign=o.al||'center';c.textBaseline='alphabetic';if(o.ls)c.letterSpacing=o.ls+'px';if(!o.ns){c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=o.sb||18;c.shadowOffsetY=3;}c.fillStyle=col;c.fillText(s,x,y);c.restore();}
export function vignette(){const g=lay('vig',W,H,()=>{const q=c.createRadialGradient(960,500,520,960,540,1180);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.62)');c.fillStyle=q;c.fillRect(0,0,W,H);const d=c.getImageData(0,0,W,H);c.putImageData(d,0,0);});c.drawImage(g,0,0);}
export function grain(f){const g=pix('grain',512,512,(x,y)=>{const v=rnd(x*1.7+y*513.3);return v>.5?[255,255,255,(v-.5)*34]:[0,0,0,(.5-v)*40];});const ox=Math.floor(rnd(f)*512),oy=Math.floor(rnd(f+9)*512);for(let x=-ox;x<W;x+=512)for(let y=-oy;y<H;y+=512)c.drawImage(g,x,y);}
