// Елдердің туы: drawFlag(x, 'KZ', X, Y, w, h) — тікбұрыш; flagCircle(x, 'KZ', cx, cy, r) — дөңгелек
function kzEagle(x,cx,cy,s){x.beginPath();
 x.moveTo(cx,cy-s*.10);
 x.bezierCurveTo(cx-s*.25,cy-s*.30,cx-s*.55,cy-s*.32,cx-s*1.0,cy-s*.42);
 x.bezierCurveTo(cx-s*.80,cy-s*.18,cx-s*.55,cy-s*.02,cx-s*.30,cy+s*.04);
 x.lineTo(cx-s*.12,cy+s*.10);x.lineTo(cx-s*.10,cy+s*.30);x.lineTo(cx,cy+s*.22);x.lineTo(cx+s*.10,cy+s*.30);x.lineTo(cx+s*.12,cy+s*.10);
 x.lineTo(cx+s*.30,cy+s*.04);
 x.bezierCurveTo(cx+s*.55,cy-s*.02,cx+s*.80,cy-s*.18,cx+s*1.0,cy-s*.42);
 x.bezierCurveTo(cx+s*.55,cy-s*.32,cx+s*.25,cy-s*.30,cx,cy-s*.10);x.fill();
 x.beginPath();x.arc(cx+s*.03,cy-s*.16,s*.08,0,7);x.fill();}
function kzSun(x,cx,cy,r){x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 for(let k=0;k<32;k++){const a=k/32*Math.PI*2,b=Math.PI/32*0.55;x.beginPath();
  x.moveTo(cx+Math.cos(a-b)*r*1.18,cy+Math.sin(a-b)*r*1.18);x.lineTo(cx+Math.cos(a)*r*1.8,cy+Math.sin(a)*r*1.8);x.lineTo(cx+Math.cos(a+b)*r*1.18,cy+Math.sin(a+b)*r*1.18);x.fill();}}
function kzOrnament(x,X,Y,w,h){const n=4,u=h/n;x.lineWidth=Math.max(1,w*.12);x.strokeStyle='#FEC50C';x.lineCap='round';
 for(let i=0;i<n;i++){const cy=Y+u*(i+.5),cx=X+w/2;
  x.beginPath();x.moveTo(cx,cy-u*.45);x.lineTo(cx,cy+u*.45);x.stroke();
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{x.beginPath();x.moveTo(cx,cy+sy*u*.05);x.quadraticCurveTo(cx+sx*w*.5,cy+sy*u*.05,cx+sx*w*.42,cy+sy*u*.3);x.quadraticCurveTo(cx+sx*w*.2,cy+sy*u*.38,cx+sx*w*.18,cy+sy*u*.22);x.stroke();});}}
export function drawFlag(x,c,X,Y,w,h){
 if(c==='KZ'){x.fillStyle='#00AFCA';x.fillRect(X,Y,w,h);x.fillStyle='#FEC50C';
  kzSun(x,X+w*.5,Y+h*.40,h*.15);kzEagle(x,X+w*.5,Y+h*.74,w*.2);kzOrnament(x,X+w*.035,Y+h*.06,w*.07,h*.88);}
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
  x.fillStyle='#fff';x.beginPath();x.arc(X+w*.5,Y+h*.2,h*.11,0,7);x.fill();x.fillStyle='#28AE66';x.beginPath();x.arc(X+w*.535,Y+h*.18,h*.1,0,7);x.fill();}}
export function flagCircle(x,c,cx,cy,r){x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
 if(c==='KZ'){x.fillStyle='#00AFCA';x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle='#FEC50C';kzSun(x,cx,cy-r*.22,r*.30);kzEagle(x,cx,cy+r*.5,r*.55);}
 else drawFlag(x,c,cx-r*1.5,cy-r,r*3,r*2);
 x.restore();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=Math.max(2.5,r*.1);x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();}
