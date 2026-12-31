// Елдердің туы: drawFlag(x, 'KZ', X, Y, w, h) — тікбұрыш; flagCircle(x, 'KZ', cx, cy, r) — дөңгелек
function kzEagle(x,cx,cy,s){
 // бүркіт: қанаттары жайылған, ұштары қауырсынды; s — қанатының жартысы
 for(const d of [-1,1]){x.beginPath();x.moveTo(cx,cy-s*.06);
  x.bezierCurveTo(cx+d*s*.25,cy-s*.30,cx+d*s*.62,cy-s*.42,cx+d*s*1.0,cy-s*.36);
  const tips=6;for(let k=0;k<tips;k++){const u=k/(tips-1),tx=cx+d*s*(1.0-u*.62),ty=cy-s*.36+u*s*.42;
   x.lineTo(tx,ty);x.lineTo(cx+d*s*(0.93-u*.60),ty+s*.07);}
  x.quadraticCurveTo(cx+d*s*.22,cy+s*.10,cx+d*s*.08,cy+s*.08);x.lineTo(cx,cy+s*.06);x.closePath();x.fill();}
 x.beginPath();x.ellipse(cx,cy+s*.10,s*.09,s*.20,0,0,7);x.fill();
 x.beginPath();x.moveTo(cx-s*.10,cy+s*.24);x.lineTo(cx,cy+s*.40);x.lineTo(cx+s*.10,cy+s*.24);x.fill();
 x.beginPath();x.arc(cx+s*.02,cy-s*.12,s*.075,0,7);x.fill();
 x.beginPath();x.moveTo(cx+s*.08,cy-s*.14);x.lineTo(cx+s*.16,cy-s*.10);x.lineTo(cx+s*.07,cy-s*.08);x.fill();}
function kzSun(x,cx,cy,r){x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 for(let k=0;k<32;k++){const a=k/32*Math.PI*2+Math.PI/32,b=Math.PI/32*0.42;x.beginPath();
  x.moveTo(cx+Math.cos(a-b)*r*1.18,cy+Math.sin(a-b)*r*1.18);x.lineTo(cx+Math.cos(a)*r*1.75,cy+Math.sin(a)*r*1.75);x.lineTo(cx+Math.cos(a+b)*r*1.18,cy+Math.sin(a+b)*r*1.18);x.fill();}}
function kzOrnament(x,X,Y,w,h){const n=4,u=h/n;x.lineWidth=Math.max(1,w*.12);x.strokeStyle='#FEC50C';x.lineCap='round';
 for(let i=0;i<n;i++){const cy=Y+u*(i+.5),cx=X+w/2;
  x.beginPath();x.moveTo(cx,cy-u*.45);x.lineTo(cx,cy+u*.45);x.stroke();
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{x.beginPath();x.moveTo(cx,cy+sy*u*.05);x.quadraticCurveTo(cx+sx*w*.5,cy+sy*u*.05,cx+sx*w*.42,cy+sy*u*.3);x.quadraticCurveTo(cx+sx*w*.2,cy+sy*u*.38,cx+sx*w*.18,cy+sy*u*.22);x.stroke();});}}
// Ресми тулар (SVG, lib/flags/): алдымен await loadFlags([...]) шақыр, сонда суреттер қолданылады
const IMG={};
export async function loadFlags(codes){await Promise.all(codes.map(c=>new Promise(res=>{const im=new Image();im.onload=()=>{IMG[c]=im;res();};im.onerror=()=>res();im.src=new URL('./flags/'+c.toLowerCase()+'.svg',import.meta.url).href;})));}
export function drawFlag(x,c,X,Y,w,h){
 if(IMG[c]){x.drawImage(IMG[c],X,Y,w,h);return;}
 if(c==='KZ'){x.fillStyle='#00AFCA';x.fillRect(X,Y,w,h);x.fillStyle='#FEC50C';
  kzSun(x,X+w*.5,Y+h*.40,h*.16);kzEagle(x,X+w*.5,Y+h*.75,w*.2);kzOrnament(x,X+w*.035,Y+h*.06,w*.07,h*.88);}
 if(c==='KG'){x.fillStyle='#E8112D';x.fillRect(X,Y,w,h);x.fillStyle='#FFEF00';const cx=X+w/2,cy=Y+h/2,r=h*.2;
  for(let k=0;k<40;k++){const a=k/40*Math.PI*2,b=Math.PI/40*.6;x.beginPath();x.moveTo(cx+Math.cos(a-b)*r,cy+Math.sin(a-b)*r);x.lineTo(cx+Math.cos(a)*r*1.55,cy+Math.sin(a)*r*1.55);x.lineTo(cx+Math.cos(a+b)*r,cy+Math.sin(a+b)*r);x.fill();}
  x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle='#E8112D';x.beginPath();x.arc(cx,cy,r*.72,0,7);x.fill();
  x.strokeStyle='#FFEF00';x.lineWidth=Math.max(1,r*.12);x.beginPath();x.arc(cx,cy,r*.72,0,7);x.stroke();
  for(const d of [-.3,0,.3]){x.beginPath();x.moveTo(cx-r*.68,cy+d*r);x.quadraticCurveTo(cx,cy+d*r-r*.25,cx+r*.68,cy+d*r);x.stroke();}}
 if(c==='UZ'){x.fillStyle='#1EB3E7';x.fillRect(X,Y,w,h/3);x.fillStyle='#fff';x.fillRect(X,Y+h/3,w,h/3);x.fillStyle='#1EB53A';x.fillRect(X,Y+2*h/3,w,h/3);
  x.fillStyle='#CE1126';x.fillRect(X,Y+h/3-h*.02,w,h*.04);x.fillRect(X,Y+2*h/3-h*.02,w,h*.04);
  x.fillStyle='#fff';x.beginPath();x.arc(X+w*.2,Y+h*.17,h*.11,0,7);x.fill();x.fillStyle='#1EB3E7';x.beginPath();x.arc(X+w*.235,Y+h*.17,h*.1,0,7);x.fill();}
 if(c==='TJ'){x.fillStyle='#CC0000';x.fillRect(X,Y,w,h*.286);x.fillStyle='#fff';x.fillRect(X,Y+h*.286,w,h*.428);x.fillStyle='#006600';x.fillRect(X,Y+h*.714,w,h*.286);
  x.fillStyle='#F8C300';const cx=X+w/2,cy=Y+h*.5;x.beginPath();x.arc(cx,cy+h*.04,h*.1,Math.PI,0);x.lineTo(cx+h*.1,cy+h*.07);x.lineTo(cx-h*.1,cy+h*.07);x.fill();
  for(let k=0;k<7;k++){const a=Math.PI*(1.1+k*0.8/6);x.beginPath();x.arc(cx+Math.cos(a)*h*.19,cy+h*.06+Math.sin(a)*h*.19,h*.022,0,7);x.fill();}}
 if(c==='TM'){x.fillStyle='#28AE66';x.fillRect(X,Y,w,h);x.fillStyle='#C8102E';x.fillRect(X+w*.12,Y,w*.2,h);
  x.fillStyle='#fff';x.beginPath();x.arc(X+w*.5,Y+h*.2,h*.11,0,7);x.fill();x.fillStyle='#28AE66';x.beginPath();x.arc(X+w*.535,Y+h*.18,h*.1,0,7);x.fill();}
 const tri=(cs,vert)=>{cs.forEach((c,i)=>{x.fillStyle=c;vert?x.fillRect(X+i*w/cs.length,Y,w/cs.length+0.5,h):x.fillRect(X,Y+i*h/cs.length,w,h/cs.length+0.5);});};
 if(c==='JP'){x.fillStyle='#fff';x.fillRect(X,Y,w,h);x.fillStyle='#BC002D';x.beginPath();x.arc(X+w/2,Y+h/2,h*.3,0,7);x.fill();}
 if(c==='DE')tri(['#000','#DD0000','#FFCE00']);
 if(c==='RU')tri(['#fff','#0039A6','#D52B1E']);
 if(c==='FR')tri(['#0055A4','#fff','#EF4135'],1);
 if(c==='IT')tri(['#009246','#fff','#CE2B37'],1);
 if(c==='UA')tri(['#0057B7','#FFD700']);
 if(c==='SU'){x.fillStyle='#CC0000';x.fillRect(X,Y,w,h);x.fillStyle='#FFD700';x.beginPath();x.arc(X+w*.5,Y+h*.5,h*.2,0,7);x.lineWidth=h*.08;x.strokeStyle='#FFD700';x.stroke();
  const cx=X+w*.5,cy=Y+h*.5,r=h*.32;x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.42:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();}
 if(c==='CN'){x.fillStyle='#DE2910';x.fillRect(X,Y,w,h);x.fillStyle='#FFDE00';const st=(cx,cy,r)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.4:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();};
  st(X+w*.5,Y+h*.5,h*.3);[[.72,.2],[.8,.38],[.8,.62],[.72,.8]].forEach(([a,b])=>st(X+w*a,Y+h*b,h*.08));}
 if(c==='KR'){x.fillStyle='#fff';x.fillRect(X,Y,w,h);const cx=X+w/2,cy=Y+h/2,r=h*.25;x.fillStyle='#CD2E3A';x.beginPath();x.arc(cx,cy,r,Math.PI,0);x.fill();x.fillStyle='#0047A0';x.beginPath();x.arc(cx,cy,r,0,Math.PI);x.fill();
  x.fillStyle='#CD2E3A';x.beginPath();x.arc(cx-r/2,cy,r/2,0,7);x.fill();x.fillStyle='#0047A0';x.beginPath();x.arc(cx+r/2,cy,r/2,0,7);x.fill();}
 if(c==='US'){for(let k=0;k<13;k++){x.fillStyle=k%2?'#fff':'#B22234';x.fillRect(X,Y+k*h/13,w,h/13+0.5);}x.fillStyle='#3C3B6E';x.fillRect(X,Y,w*.45,h*.54);
  x.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(X+w*(.05+i*.085),Y+h*(.08+j*.13),h*.025,0,7);x.fill();}}
 if(c==='GB'){x.fillStyle='#012169';x.fillRect(X,Y,w,h);x.strokeStyle='#fff';x.lineWidth=h*.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+w,Y+h);x.moveTo(X+w,Y);x.lineTo(X,Y+h);x.stroke();
  x.strokeStyle='#C8102E';x.lineWidth=h*.07;x.stroke();x.fillStyle='#fff';x.fillRect(X+w*.42,Y,w*.16,h);x.fillRect(X,Y+h*.36,w,h*.28);x.fillStyle='#C8102E';x.fillRect(X+w*.455,Y,w*.09,h);x.fillRect(X,Y+h*.42,w,h*.16);}
 if(c==='CZ'){x.fillStyle='#fff';x.fillRect(X,Y,w,h/2);x.fillStyle='#D7141A';x.fillRect(X,Y+h/2,w,h/2);x.fillStyle='#11457E';x.beginPath();x.moveTo(X,Y);x.lineTo(X+w*.5,Y+h/2);x.lineTo(X,Y+h);x.fill();}
 if(c==='SE'){x.fillStyle='#006AA7';x.fillRect(X,Y,w,h);x.fillStyle='#FECC00';x.fillRect(X+w*.3,Y,w*.13,h);x.fillRect(X,Y+h*.42,w,h*.16);}

 const cres=(cx,cy,r,dx,col,bg)=>{x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle=bg;x.beginPath();x.arc(cx+dx,cy,r*.82,0,7);x.fill();};
 const star=(cx,cy,r,col,rot=-Math.PI/2)=>{x.fillStyle=col;x.beginPath();for(let k=0;k<10;k++){const a=rot+k*Math.PI/5,rr=k%2?r*.4:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();};
 if(c==='UZ'){for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)star(X+w*(.44-j*.045),Y+h*(.08+i*.075),h*.025,'#fff');}
 if(c==='BY'){x.fillStyle='#C8313E';x.fillRect(X,Y,w,h*.67);x.fillStyle='#4AA657';x.fillRect(X,Y+h*.67,w,h*.33);x.fillStyle='#fff';x.fillRect(X,Y,w*.11,h);
  x.fillStyle='#C8313E';for(let k=0;k<8;k++){const cy=Y+h*(k+.5)/8,cx=X+w*.055,r=w*.04;x.beginPath();x.moveTo(cx,cy-r*1.4);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r*1.4);x.lineTo(cx-r,cy);x.fill();}}
 if(c==='AZ'){tri(['#0092BC','#E4002B','#00AF66']);cres(X+w*.47,Y+h*.5,h*.13,h*.03,'#fff','#E4002B');star(X+w*.56,Y+h*.5,h*.06,'#fff',0);}
 if(c==='TR'){x.fillStyle='#E30A17';x.fillRect(X,Y,w,h);cres(X+w*.36,Y+h*.5,h*.25,h*.06,'#fff','#E30A17');star(X+w*.52,Y+h*.5,h*.12,'#fff',0);}
 if(c==='PL'){x.fillStyle='#fff';x.fillRect(X,Y,w,h/2);x.fillStyle='#DC143C';x.fillRect(X,Y+h/2,w,h/2);}
 if(c==='TT'){x.fillStyle='#00A651';x.fillRect(X,Y,w,h*.47);x.fillStyle='#fff';x.fillRect(X,Y+h*.47,w,h*.06);x.fillStyle='#ED1C24';x.fillRect(X,Y+h*.53,w,h*.47);}
 if(c==='CE'){x.fillStyle='#00A651';x.fillRect(X,Y,w,h*.7);x.fillStyle='#fff';x.fillRect(X,Y+h*.7,w,h*.06);x.fillStyle='#E30613';x.fillRect(X,Y+h*.76,w,h*.24);
  x.fillStyle='#fff';x.fillRect(X,Y,w*.12,h);x.fillStyle='#C8A000';for(let k=0;k<6;k++){x.beginPath();x.arc(X+w*.06,Y+h*(k+.5)/6,w*.03,0,7);x.fill();}}
 if(c==='KU'){tri(['#ED2024','#fff','#278E43']);const cx=X+w/2,cy=Y+h/2,r=h*.1;x.fillStyle='#FEBD11';
  for(let k=0;k<21;k++){const a=k/21*Math.PI*2,b=Math.PI/21*.6;x.beginPath();x.moveTo(cx+Math.cos(a-b)*r,cy+Math.sin(a-b)*r);x.lineTo(cx+Math.cos(a)*r*1.6,cy+Math.sin(a)*r*1.6);x.lineTo(cx+Math.cos(a+b)*r,cy+Math.sin(a+b)*r);x.fill();}x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
}


export function flagCircle(x,c,cx,cy,r){x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
 if(IMG[c]){const im=IMG[c],dw=2*r*im.width/im.height,X={UZ:cx-r,BY:cx-r,CE:cx-r}[c]??cx-dw/2;x.drawImage(im,X,cy-r,dw,2*r);}
 else if(c==='KZ'){x.fillStyle='#00AFCA';x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle='#FEC50C';kzSun(x,cx,cy-r*.18,r*.34);kzEagle(x,cx,cy+r*.52,r*.62);}
 else drawFlag(x,c,cx-r*({UZ:1,BY:1,CE:1}[c]||1.5),cy-r,r*3,r*2);
 x.restore();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=Math.max(2.5,r*.1);x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();}
