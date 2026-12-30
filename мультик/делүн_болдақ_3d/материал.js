// МАТЕРИАЛ: барлық текстура осы жерде canvas-та кодпен салынады (түс + бедер). Кездейсоқ сан жоқ: бәрі тұрақты.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,fl=Math.floor,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const hs=(i,j,s)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(s,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
export const R1=n=>hs(fl(n),17,91);                                         // реттік саннан 0..1
const vn=(x,y,px,py,s)=>{const i=fl(x),j=fl(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const w=(a,p)=>((a%p)+p)%p,a=w(i,px),b=w(i+1,px),c=w(j,py),d=w(j+1,py);return mix(mix(hs(a,c,s),hs(b,c,s),u),mix(hs(a,d,s),hs(b,d,s),u),v);};
const fb=(u,v,fx,fy,o,s)=>{let r=0,a=.5,n=0;for(let k=0;k<o;k++){r+=a*vn(u*fx,v*fy,fx,fy,s+k);n+=a;a*=.5;fx*=2;fy*=2;}return r/n;};   // жиексіз қайталанатын шу
const hex=c=>{const q=parseInt(c.slice(1),16);return [(q>>16&255)/255,(q>>8&255)/255,(q&255)/255];};

function make(w,h,px,draw){const cv=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},A=cv(),B=cv(),a=A.getContext('2d',{willReadFrequently:true}),b=B.getContext('2d',{willReadFrequently:true}),ia=a.createImageData(w,h),ib=b.createImageData(w,h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const p=px(x/w,1-y/h);ia.data[i]=p[0]*255;ia.data[i+1]=p[1]*255;ia.data[i+2]=p[2]*255;ia.data[i+3]=255;ib.data[i]=ib.data[i+1]=ib.data[i+2]=p[3]*255;ib.data[i+3]=255;}
  a.putImageData(ia,0,0);b.putImageData(ib,0,0);
  // сызық: түс пен бедерге бірдей, жиектен асса екінші жағынан шығады
  const line=(x,y,dx,dy,wd,c,hc,bend=0)=>{for(const ox of [0,-w,w])for(const oy of [0,-h,h]){const X=x+ox,Y=y+oy,m=Math.abs(dx)+Math.abs(dy)+wd+Math.abs(bend);if(X<-m||X>w+m||Y<-m||Y>h+m)continue;for(const [g,s] of [[a,c],[b,hc]]){if(!s)continue;g.strokeStyle=s;g.lineWidth=wd;g.lineCap='round';g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+dx/2-dy*bend/40,Y+dy/2+dx*bend/40,X+dx,Y+dy);g.stroke();}}};
  if(draw)draw({a,b,w,h,line});
  const tx=(c,s)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;if(s)t.colorSpace=THREE.SRGBColorSpace;return t;};
  return {map:tx(A,1),bumpMap:tx(B,0)};}

// қошқармүйіз: сабақ пен екі жаққа оралған мүйіз
function muiz(g,x,y,s,c,lw=.17,fy=1){g.strokeStyle=c;g.lineWidth=s*lw;g.lineCap=g.lineJoin='round';for(const d of [-1,1]){g.beginPath();g.moveTo(x,y+fy*s*.95);g.lineTo(x,y+fy*s*.1);for(let i=0;i<=34;i++){const k=i/34,an=PI-k*PI*2.15,r=s*(.46-.33*k);g.lineTo(x+d*(s*.47+Math.cos(an)*r),y+fy*(-s*.12-Math.sin(an)*r));}g.stroke();}
  g.fillStyle=c;g.beginPath();g.moveTo(x,y-fy*s*.62);g.lineTo(x+s*.13,y-fy*s*.4);g.lineTo(x,y-fy*s*.18);g.lineTo(x-s*.13,y-fy*s*.4);g.fill();}
const g3=(v,t=[1,1,1])=>[cl(v*t[0]),cl(v*t[1]),cl(v*t[2])];
const fibres=(k,n,len,wd,al,sd=1)=>{for(let i=0;i<n;i++){const an=R1(i*7+sd)*PI*2,l=len*(.4+R1(i*7+sd+1)),d=R1(i*7+sd+2)>.5;k.line(R1(i*7+sd+3)*k.w,R1(i*7+sd+4)*k.h,Math.cos(an)*l,Math.sin(an)*l,wd,d?`rgba(255,248,230,${al})`:`rgba(60,45,30,${al})`,d?`rgba(255,255,255,${al*1.6})`:`rgba(0,0,0,${al*1.6})`,(R1(i*7+sd+5)-.5)*60);}};
const feltPx=(u,v,s=3)=>{const n=fb(u,v,6,6,5,s),d=fb(u,v,3,3,4,s+20),f=fb(u,v,90,90,2,s+40),k=.80+.16*(n-.5)-.13*ss(.52,.8,d)+.10*(f-.5);return [k,k*.955,k*.86,.5+.35*(n-.5)+.3*(f-.5)];};
const woodPx=(u,v,s=5,wear=1)=>{const w=u+.05*(fb(u,v,2,2,3,s)-.5),g=fb(w,v,60,3,3,s+3),r=fb(w,v,14,2,3,s+7),k=.66+.42*(g-.5)+.36*(r-.5),gr=ss(.5,.8,fb(u,v,4,3,3,s+11))*wear;return [cl(mix(k,k*.92+.05,gr)),cl(mix(k*.95,k*.94+.03,gr)),cl(mix(k*.88,k*.92+.02,gr)),cl(.55+.7*(g-.5)+.3*(r-.5))];};
const cracks=(k,n,sd,L=.35)=>{for(let i=0;i<n;i++){const x=R1(i*5+sd)*k.w,y=R1(i*5+sd+1)*k.h,l=k.h*L*(.25+R1(i*5+sd+2)),w=.8+2.4*R1(i*5+sd+3);k.line(x,y,(R1(i*5+sd+4)-.5)*10,l,w,'rgba(22,13,8,.75)','rgba(0,0,0,.95)',(R1(i+sd)-.5)*6);}};

const DEF={
 felt:()=>make(512,512,(u,v)=>feltPx(u,v),k=>fibres(k,5600,20,1.1,.17)),
 // қабырға киізі: v = биіктік (етегі шаң), арқан y=.45 және 1.0 м-де батып тұр
 wall:()=>make(1536,640,(u,v)=>{let [r,g,b,h]=feltPx(u,v,31);const y=v*1.75;let sh=0;for(const ry of [.45,1.0]){const d=y-ry,p=fb(u,.5,46,1,2,60+fl(ry*9)),q=Math.exp(-Math.abs(d)*7);sh+=q*(p-.5)*1.5-Math.exp(-((d/.045)**2))*.75;h+=.55*q*(p-.5);h-=.55*Math.exp(-((d/.05)**2));}
   h+=.16*(fb(u,v*.4,9,1,2,70)-.5);const e=u*2%1,seam=Math.exp(-(((e-.5)/.006)**2));sh-=.5*seam;h+=.25*(e>.5?1:0)*Math.exp(-(e-.5)*22)-.2*seam;let k=1+.16*sh;
   const top=.13+.42*fb(u,.3,11,1,4,80),dr=1-ss(0,top,y),sp=ss(.6,.85,fb(u,v,30,14,3,90))*(1-ss(.1,.7,y)),dk=cl(dr*.9+sp*.25);k*=1-.05*ss(1.45,1.75,y);return [cl(mix(r*k,.50,dk*.8)),cl(mix(g*k,.41,dk*.8)),cl(mix(b*k,.30,dk*.8)),cl(h)];},k=>fibres(k,12000,22,1.3,.17,5)),
 // шатыр киізі: u ширек айналым, 3 арқан ізі
 roof:()=>make(1024,768,(u,v)=>{let [r,g,b,h]=feltPx(u,v,33),sh=0;for(let i=0;i<3;i++){let d=(u-(i+.4966)/3);d-=Math.round(d);const m=d*4.2*(1-.75*v),p=fb(.5,v,1,34,2,50+i),q=Math.exp(-Math.abs(m)*8);sh+=q*(p-.5)*1.7-Math.exp(-((m/.035)**2))*.8;h+=.5*q*(p-.5)-.5*Math.exp(-((m/.04)**2));}
   const st=fb(u,v*.25,26,1,3,95);const soot=ss(.78,1,v)*.32;let k=(1+.17*sh)*(1-.13*ss(.5,.75,st))*(1-soot);return [cl(r*k),cl(g*k*(1-.03*soot)),cl(b*k*(1-.08*soot)),cl(h)];},k=>fibres(k,9000,20,1.3,.17,9)),
 wood:()=>make(512,1024,(u,v)=>{const p=woodPx(u,v),e=u*3%1,s=Math.min(e,1-e);const k=1-.6*(1-ss(0,.02,s));return [p[0]*k*(.88+.24*hs(fl(u*3),1,8)),p[1]*k*(.88+.24*hs(fl(u*3),1,8)),p[2]*k*(.88+.24*hs(fl(u*3),1,8)),p[3]*ss(0,.035,s)];},k=>{cracks(k,46,11);for(let i=0;i<5;i++){const x=R1(i+300)*k.w,y=R1(i+310)*k.h;for(let r=11;r>1;r-=2.4){k.a.strokeStyle=`rgba(35,20,11,${.5-r*.02})`;k.b.strokeStyle='rgba(0,0,0,.35)';for(const g of [k.a,k.b]){g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,r,r*1.7,0,0,7);g.stroke();}}}}),
 pole:()=>make(256,1024,(u,v)=>woodPx(u,v,15),k=>cracks(k,20,51,.4)),
 // доңғалақ ағашы: балшық жұққан
 mud:()=>make(512,1024,(u,v)=>{const p=woodPx(u,v,25),n=fb(u,v,7,14,5,130),m=ss(.44,.66,n)*.9,c=.75+.5*(fb(u,v,40,80,2,140)-.5);return [mix(p[0],.66*c,m),mix(p[1],.58*c,m),mix(p[2],.47*c,m),cl(mix(p[3]*.6,.72+.5*(c-.75),m))];},k=>cracks(k,26,81)),
 // белдеу: өңген қызыл, мүйіз өрнек
 band:()=>make(512,256,(u,v)=>{const n=fb(u,v,6,3,4,150),w=.5+.5*Math.sin(u*2*PI*64)*Math.sin(v*2*PI*32),k=.86+.3*(n-.5)+.10*(w-.5),f=ss(.55,.8,fb(u,v,4,3,4,160));return [mix(.52,.60,f)*k,mix(.25,.42,f)*k,mix(.20,.34,f)*k,.35+.2*w];},k=>{const c='rgba(214,186,136,.88)';for(const [g,s] of [[k.a,c],[k.b,'rgba(235,235,235,.9)']]){muiz(g,128,136,78,s);muiz(g,384,120,78,s,.17,-1);g.fillStyle=s;g.fillRect(0,14,512,9);g.fillRect(0,233,512,9);for(const x of [0,256,512]){g.beginPath();g.moveTo(x,96);g.lineTo(x+20,128);g.lineTo(x,160);g.lineTo(x-20,128);g.fill();}}fibres(k,1500,13,1.1,.2,21);}),
 // есік жармасы: қызыл бояуы өшкен тақтай, мүйіз өрнек
 door:()=>make(512,1536,(u,v)=>{const p=woodPx(u,v,45),e=u*3%1,s=Math.min(e,1-e),n=fb(u,v,5,14,5,170),ed=Math.min(u,1-u)*3.2,wr=ss(.5,.64,n+.18*(1-ss(0,.5,Math.min(ed,v*5)))),k=(.8+.55*(p[3]-.5))*(1-.55*(1-ss(0,.018,s)));return [mix(.50*k,p[0]*.76,wr),mix(.235*k,p[1]*.67,wr),mix(.19*k,p[2]*.6,wr),cl(p[3]*ss(0,.03,s)*(1-.15*wr))];},k=>{for(const [g,c] of [[k.a,'rgba(208,172,112,.8)'],[k.b,'rgba(240,240,240,.75)']]){g.strokeStyle=c;g.lineWidth=9;g.strokeRect(38,38,436,1460);g.lineWidth=4;g.strokeRect(58,58,396,1420);for(const y of [330,1206]){muiz(g,256,y-88,128,c,.15,-1);muiz(g,256,y+88,128,c,.15,1);}muiz(g,256,768-70,104,c,.15,1);muiz(g,256,768+70,104,c,.15,-1);}
   for(let i=0;i<620;i++)k.line(R1(i*4+900)*k.w,R1(i*4+901)*k.h,(R1(i*4+902)-.5)*5,20+90*R1(i*4+903),1+2*R1(i+77),'rgba(96,52,34,.42)','rgba(60,60,60,.4)');cracks(k,20,121,.22);}),
 cloth:()=>make(512,512,(u,v)=>{const w=Math.sin(u*2*PI*96)*Math.sin(v*2*PI*96),n=fb(u,v,5,5,4,180),k=.66+.10*w+.22*(n-.5);return [k,k,k,.45+.3*w];},k=>{for(const [g,c] of [[k.a,'rgba(244,222,170,.85)'],[k.b,'rgba(230,230,230,.6)']])for(const [x,y] of [[128,128],[384,384]]){muiz(g,x,y-34,56,c,.17,-1);muiz(g,x,y+34,56,c,.17,1);g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(x,y-118);g.lineTo(x+118,y);g.lineTo(x,y+118);g.lineTo(x-118,y);g.closePath();g.stroke();}fibres(k,1400,9,.9,.14,31);}),
 hide:()=>make(512,512,(u,v)=>{const n=fb(u,v,5,4,4,190),s=fb(u,v,70,9,3,195),k=.70+.30*(n-.5)+.34*(s-.5);return [k,k*.97,k*.92,.5+.7*(s-.5)];},k=>{for(let i=0;i<7000;i++){const d=R1(i*5+1)>.5,l=14+22*R1(i*5+2);k.line(R1(i*5+3)*k.w,R1(i*5+4)*k.h,(R1(i*5+5)-.5)*9,l,1,d?'rgba(255,236,205,.13)':'rgba(25,14,8,.12)',d?'rgba(255,255,255,.3)':'rgba(0,0,0,.3)',20);}}),
 wool:()=>make(256,256,(u,v)=>{const n=fb(u,v,16,16,3,200),k=.74+.4*(n-.5);return [k,k*.96,k*.88,cl(.5+1.1*(n-.5))];},k=>fibres(k,1800,8,1.6,.2,41)),
 leather:()=>make(256,256,(u,v)=>{const n=fb(u,v,8,8,4,210),c=Math.abs(fb(u,v,20,20,3,215)-.5),k=.62+.4*(n-.5)-.22*(1-ss(0,.05,c));return [k,k*.95,k*.88,.4+.5*ss(0,.06,c)];},k=>{for(let y=0;y<256;y+=16)for(const x of [16,240])k.line(x,y+3,0,7,2.2,'rgba(225,200,150,.75)','rgba(255,255,255,.8)');}),
 rope:()=>make(64,64,(u,v)=>{const s=.5+.5*Math.sin((u*2+v*2)*2*PI),n=fb(u,v,16,16,2,220),k=.45+.42*s+.2*(n-.5);return [k,k*.93,k*.8,s];}),
 metal:()=>make(256,256,(u,v)=>{const n=fb(u,v,12,12,4,230),r=ss(.55,.75,fb(u,v,5,5,4,235)),k=.78+.3*(n-.5);return [mix(k,k*.62,r),mix(k,k*.48,r),mix(k,k*.38,r),.5+.6*(n-.5)];},k=>fibres(k,260,30,.8,.2,61)),
 horn:()=>make(128,256,(u,v)=>{const s=fb(u,v,20,3,3,240),r=.5+.5*Math.sin(v*2*PI*7),k=.84+.2*(s-.5)-.05*r;return [k,k*.95,k*.84,.4+.3*r+.3*(s-.5)];}),
 skin:()=>make(128,128,(u,v)=>{const n=fb(u,v,9,9,4,250),k=.86+.16*(n-.5);return [k,k*.96,k*.93,n];}),
 stone:()=>make(512,512,(u,v)=>{const n=fb(u,v,5,5,6,260),c=Math.abs(fb(u,v,6,6,4,266)-.5),li=ss(.6,.72,fb(u,v,9,9,4,270)),k=.72+.55*(n-.5)-.25*(1-ss(0,.03,c));return [mix(k,k*.93,li),mix(k*.98,k*1.0,li),mix(k*.95,k*.66,li),cl(n*.8+.2*ss(0,.04,c))];}),
 bark:()=>make(256,512,(u,v)=>{const n=fb(u,v,14,5,4,280),k=.35+.8*(n-.2);return [k,k*.85,k*.7,n];}),
 needle:()=>make(512,512,(u,v)=>{const n=fb(u,v,12,12,4,290),k=.6+.6*(n-.5);return [k,k,k*.9,n];},k=>{for(let i=0;i<5200;i++){const l=9+15*R1(i*4+3),d=R1(i*4+4);k.line(R1(i*4+1)*k.w,R1(i*4+2)*k.h,(d-.5)*18,l,1.3,d>.5?'rgba(205,225,165,.30)':'rgba(8,16,10,.42)',d>.5?'rgba(255,255,255,.5)':'rgba(0,0,0,.45)');}}),
 // жер: топырақ, шөп түбі, ұсақ тас
 soil:()=>make(1024,1024,(u,v)=>{const n=fb(u,v,6,6,6,300),g=ss(.44,.62,fb(u,v,9,9,5,310)),f=fb(u,v,130,130,2,320),k=.60+.34*(n-.5)+.22*(f-.5);return [mix(k*1.08,k*.92,g),mix(k*.93,k*.98,g),mix(k*.72,k*.56,g),cl(.4+.5*(n-.5)+.35*(f-.5)+.08*g)];},k=>{for(let i=0;i<12000;i++){const x=R1(i*6+1)*1024,y=R1(i*6+2)*1024;if(fb(x/1024,1-y/1024,9,9,5,310)<.47)continue;const an=-PI/2+(R1(i*6+3)-.5)*2.6,l=7+15*R1(i*6+4),d=R1(i*6+5);k.line(x,y,Math.cos(an)*l,Math.sin(an)*l,1.4,d>.6?'rgba(214,196,118,.55)':d>.25?'rgba(126,128,62,.55)':'rgba(48,44,22,.5)',d>.25?'rgba(255,255,255,.5)':'rgba(0,0,0,.4)',30);}peb(k,240,5,400);}),
 dirt:()=>make(1024,1024,(u,v)=>{const n=fb(u,v,5,5,6,330),f=fb(u,v,150,150,2,340),k=.62+.36*(n-.5)+.26*(f-.5);return [k,k*.92,k*.79,cl(.4+.5*(n-.5)+.35*(f-.5))];},k=>{peb(k,520,5,500);cracks(k,14,700,.08);}),
 inner:()=>make(256,384,(u,v)=>{                                                    // есіктен көрінетін іші: от, кереге
   const d=Math.hypot((u-.5)*1.1,(v-.16)*.85),f=Math.exp(-d*3.0),la=Math.min(Math.abs(((u*4+v*6)%1)-.5),Math.abs(((u*4-v*6+9)%1)-.5)),ker=v>.34&&v<.8?.62+.38*ss(.02,.09,la):1,fire=Math.exp(-(((u-.5)/.09)**2)-(((v-.15)/.12)**2)),sh=1-.75*Math.exp(-(((u-.5)/.2)**2)-(((v-.045)/.045)**2));const k=(.16+.95*f)*ker*sh;return [cl(k*1.0+fire),cl(k*.56+fire*.75),cl(k*.22+fire*.3),.5];})
};
function peb(k,n,r0,sd){for(let i=0;i<n;i++){const x=R1(i*6+sd)*k.w,y=R1(i*6+sd+1)*k.h,r=1.4+r0*R1(i*6+sd+2)**3,a=R1(i*6+sd+3)*3,v=95+90*R1(i*6+sd+4);for(const [g,c,d] of [[k.a,`rgb(${v},${v*.93},${v*.84})`,'rgba(20,14,8,.3)'],[k.b,'#f4f4f4','rgba(0,0,0,.45)']]){g.fillStyle=d;g.beginPath();g.ellipse(x+1,y+1.4,r*1.15,r*.95,a,0,7);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*.75,a,0,7);g.fill();}}}

const TX={};export const tex=k=>TX[k]||(TX[k]=DEF[k]());
// темірге ғана: ымырт аспанының шағылысы
let ENV;const env=()=>{if(ENV)return ENV;const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256);[[0,'#0d1a40'],[.3,'#4f5f88'],[.46,'#e0a878'],[.5,'#f0b070'],[.53,'#4a3826'],[1,'#2a2018']].forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(0,0,512,256);ENV=new THREE.CanvasTexture(c);ENV.mapping=THREE.EquirectangularReflectionMapping;ENV.colorSpace=THREE.SRGBColorSpace;return ENV;};

// түр: [текстура, қайталану м (u,v), бедер м, кедір-бұдыр]
const K={felt:['felt',1.1,1.1,.010,1],wall:['wall',0,0,.045,1],roof:['roof',0,0,.045,1],wood:['wood',.75,1.5,.012,.94],pole:['pole',.3,1.3,.008,.94],mud:['mud',.4,1.1,.014,1],band:['band',0,0,.008,.97],door:['door',0,0,.012,.93],cloth:['cloth',.34,.34,.003,.96],hide:['hide',.55,.55,.008,1],wool:['wool',.35,.35,.03,1],leather:['leather',.25,.25,.004,.82],rope:['rope',.07,.07,.010,1],metal:['metal',.2,.2,.002,.5],horn:['horn',.12,.4,.003,.8],skin:['skin',.2,.2,.002,.85],stone:['stone',.9,.9,.05,1],bark:['bark',.6,1.2,.04,1],needle:['needle',1.3,1.3,.05,1],hair:[null,0,0,0,.95]};
const MC={};
export function mat(kind,color='#fff',o={}){const key=kind+color+JSON.stringify(o);if(MC[key])return MC[key];const [t,tu,tv,b,r]=K[kind],m=new THREE.MeshStandardMaterial({color,roughness:r,metalness:0});
  if(t){const x=tex(t);m.map=x.map;m.bumpMap=x.bumpMap;if(o.u||o.v){m.map=x.map.clone();m.bumpMap=x.bumpMap.clone();m.map.repeat.set(o.u||1,o.v||1);m.bumpMap.repeat.copy(m.map.repeat);}m.bumpScale=b*(o.bump??1);}
  if(kind==='metal'){m.metalness=.85;m.envMap=env();m.envMapIntensity=.8;}
  if(kind==='hair'){m.vertexColors=true;m.side=THREE.DoubleSide;}
  if(o.side)m.side=THREE.DoubleSide;if(o.lift)lift(m,o.lift);
  m.userData={kind,tu:o.u?0:tu,tv,tint:!!o.tint};return MC[key]=m;}
// көлеңкеде қарайып кетпесін: өз түсінен сәл жарық
export function lift(m,k){if(m.userData.kind==='metal')return m;m.emissive.copy(m.color);m.emissiveMap=m.map;m.emissiveIntensity=k;return m;}
export function glowMat(tint){const m=new THREE.MeshStandardMaterial({color:'#000',roughness:1,emissive:'#ffffff',emissiveMap:tex('inner').map,emissiveIntensity:1.15});m.userData={kind:'glow',tu:0,tint};if(tint)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance*=vColor;\n#endif');};return m;}

// ---- UV: текстура метрмен жатады, ағаш талшығы бөлшектің ұзын бойымен жүреді
let seq=0;
export function fit(g,m){const {tu,tv,kind}=m.userData||{};if(!tu)return g;const P=g.parameters||{},U=g.attributes.uv,rn=(l,t)=>Math.max(1,Math.round(l/t)),o1=R1(seq*2+5),o2=R1(seq++*2+6),sc=(a,b,sw)=>{for(let i=0;i<U.count;i++){const u=U.getX(i),v=U.getY(i);sw?U.setXY(i,v*b+o1,u*a+o2):U.setXY(i,u*a+o1,v*b+o2);}};
  switch(g.type){
   case 'CylinderGeometry':case 'ConeGeometry':{const r=Math.max(P.radiusTop??0,P.radiusBottom??P.radius??0);sc(rn(2*PI*r,tu),P.height/tv);return g;}
   case 'TorusGeometry':sc(rn(2*PI*P.radius,tv),rn(2*PI*P.tube,tu),true);return g;
   case 'CapsuleGeometry':{const k=rn(2*PI*P.radius,tu),p=g.attributes.position;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*k+o1,p.getY(i)/tv+o2);return g;}
   case 'TubeGeometry':sc(P.path.getLength()/tv,rn(2*PI*P.radius,tu),true);return g;
   case 'Loft':sc(rn(P.circ,tu),1/tv);return g;
   case 'SphereGeometry':sc(rn(2*PI*P.radius,tu),PI*P.radius/tv);return g;}
  const p=g.attributes.position,n=g.attributes.normal;g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()).toArray(),a=[0,0,0],q=[0,0,0];const uv=U||new THREE.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++){a[0]=Math.abs(n.getX(i));a[1]=Math.abs(n.getY(i));a[2]=Math.abs(n.getZ(i));const ax=a[0]>a[1]&&a[0]>a[2]?0:a[1]>a[2]?1:2;let [x,y]=[[2,1],[0,2],[0,1]][ax];if(s[x]>s[y])[x,y]=[y,x];q[0]=p.getX(i);q[1]=p.getY(i);q[2]=p.getZ(i);uv.setXY(i,q[x]/tu+o1,q[y]/tv+o2);}
  if(!U)g.setAttribute('uv',uv);return g;}

// ---- жатық дене: қималар (орны p, жарты ені a, жарты биіктігі b) арқылы өтетін бүтін пішін
export function loft(sec,n=18,k=5){const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),Q=[],at=i=>sec[Math.max(0,Math.min(sec.length-1,i))];
  for(let i=0;i<sec.length-1;i++)for(let j=0;j<(i===sec.length-2?k+1:k);j++){const t=j/k,f=g=>cr(g(at(i-1)),g(at(i)),g(at(i+1)),g(at(i+2)),t);Q.push([f(s=>s[0][0]),f(s=>s[0][1]),f(s=>s[0][2]),Math.max(.002,f(s=>s[1])),Math.max(.002,f(s=>s[2]))]);}
  const m=Q.length,pos=[],uv=[],ix=[];let L=0,circ=0;for(let i=0;i<m;i++){const q=Q[i],a=Q[Math.max(0,i-1)],b=Q[Math.min(m-1,i+1)],T=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),X=new THREE.Vector3(1,0,0);X.addScaledVector(T,-X.dot(T)).normalize();const Y=new THREE.Vector3().crossVectors(T,X);if(i)L+=Math.hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1],q[2]-Q[i-1][2]);circ=Math.max(circ,PI*(q[3]+q[4]));
    for(let j=0;j<=n;j++){const w=j/n*2*PI,c=Math.cos(w)*q[3],s=Math.sin(w)*q[4];pos.push(q[0]+X.x*c+Y.x*s,q[1]+X.y*c+Y.y*s,q[2]+X.z*c+Y.z*s);uv.push(j/n,L);}}
  for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1);}
  for(const e of [0,m-1]){const c=pos.length/3;pos.push(Q[e][0],Q[e][1],Q[e][2]);uv.push(.5,e?L:0);for(let j=0;j<n;j++){const a=e*(n+1)+j;e?ix.push(a,a+1,c):ix.push(a+1,a,c);}}
  const g=new THREE.BufferGeometry();g.type='Loft';g.parameters={circ};g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let i=0;i<m;i++){const a=i*(n+1),b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}return g;}

// ---- жіңішке талшықтар (жал, құйрық, жүн жаға): әрқайсысы бөлек иілген лента
export function strands(n,f,col='#2a1f19',seg=4){const c=new THREE.Color(col),pos=[],nor=[],uv=[],cc=[],ix=[];let b=0;
  for(let i=0;i<n;i++){const s=f(i,R1(i*13+3),R1(i*13+4),R1(i*13+5)),[x,y,z]=s.p,[dx,dy,dz]=s.d,g=s.g??.6,L=s.l,W=s.w??.012,an=R1(i*13+6)*PI,wx=Math.cos(an)*W,wz=Math.sin(an)*W,sh=.65+.8*R1(i*13+7),w2=(R1(i*13+8)-.5)*(s.curl??.12)*L;
    for(let k=0;k<=seg;k++){const u=k/seg,t=1-u*.88,X=x+dx*L*u+w2*Math.sin(u*3),Y=y+dy*L*u-g*L*u*u,Z=z+dz*L*u+w2*Math.cos(u*3+i);for(const e of [-1,1]){pos.push(X+wx*e*t,Y,Z+wz*e*t);const l=Math.hypot(dx,.5,dz);nor.push(dx/l,.5/l,dz/l);uv.push(0,0);const q=sh*(.75+.5*u);cc.push(c.r*q,c.g*q,c.b*q);}}
    for(let k=0;k<seg;k++){const a=b+k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}b+=(seg+1)*2;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));G.setIndex(ix);return G;}

// ---- көп бөлшекті материалы бойынша біріктіру: instancing үшін бір геометрия + материал тізімі
const notint=m=>{const c=m.clone();c.userData={...m.userData};c.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz/=instanceColor.xyz;\n#endif');};c.customProgramCacheKey=()=>'notint';return c;};
const NT=new Map();
export function bake(root,skip=()=>false){root.updateMatrixWorld(true);const by=new Map();root.traverse(o=>{if(!o.isMesh||skip(o))return;let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);g.clearGroups();
  if(!g.attributes.color)g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g);});
  const ms=[...by.keys()],geo=mergeGeometries(ms.map(m=>mergeGeometries(by.get(m))),true);return {geo,mats:ms.map(m=>{if(m.userData.tint)return m;if(!NT.has(m))NT.set(m,notint(m));return NT.get(m);})};}
