// Тарих мультигіне музыка + дыбыс эффектілері + дауыспен араластыру.
// node мультик/тарих_музыка.mjs  ->  дауыс/тарих_музыка.wav, дауыс/тарих_микс.wav
import fs from 'fs';import {execFileSync} from 'child_process';import ffi from '@ffmpeg-installer/ffmpeg';
const NOMUS=process.argv.includes('--музыкасыз'); // тек ауысу дыбыстары қалады
const ff=ffi.path,SR=48000;
const V=JSON.parse(fs.readFileSync('дауыс/тарих_дауыс.json'));const S=V.sents,DUR=V.dur,N=Math.ceil(DUR*SR);
const B=[0,...S.slice(1).map(s=>s.a-0.15)];
const L=new Float32Array(N),R=new Float32Array(N);const FX_L=new Float32Array(N),FX_R=new Float32Array(N);
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
let seed=1;const noise=()=>rnd(seed++)*2-1;
function add(buf,t,arr,g,pan=0,dst=[L,R]){const o=Math.round(t*SR),gl=g*(1-Math.max(0,pan)),gr=g*(1+Math.min(0,pan));
 for(let i=0;i<arr.length;i++){const k=o+i;if(k<0||k>=N)continue;dst[0][k]+=arr[i]*gl;dst[1][k]+=arr[i]*gr;}}
// Домбыра шертпесі (Karplus-Strong)
function pluck(f,dur=1.4,bright=.5){const n=Math.round(dur*SR),p=Math.max(2,Math.round(SR/f)),buf=new Float32Array(p),out=new Float32Array(n);
 for(let i=0;i<p;i++)buf[i]=noise();let lp=0;for(let i=0;i<p;i++){lp=lp+(buf[i]-lp)*(.25+bright*.6);buf[i]=lp;}
 for(let i=0;i<n;i++){const j=i%p,nx=(j+1)%p,v=buf[j];buf[j]=.996*(.5*(v+buf[nx]));out[i]=v*(i<48?i/48:1)*(1-i/n);}return out;}
// Пэд (жұмсақ аккорд)
function pad(fs_,dur,det=1.003){const n=Math.round(dur*SR),out=new Float32Array(n);let lp=0;
 for(let i=0;i<n;i++){const t=i/SR;let v=0;for(const f of fs_){v+=((t*f)%1*2-1)+((t*f*det)%1*2-1);}
  lp+=(v/fs_.length-lp)*.03;const e=Math.min(1,t/.6)*Math.min(1,(dur-t)/.6);out[i]=lp*e;}return out;}
function kick(g=1){const n=Math.round(.45*SR),o=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/SR,f=45+90*Math.exp(-t*28);ph+=f/SR;o[i]=Math.sin(ph*2*Math.PI)*Math.exp(-t*7)*g;}return o;}
function tick(){const n=Math.round(.06*SR),o=new Float32Array(n);let hp=0,pr=0;for(let i=0;i<n;i++){const x=noise();hp=x-pr;pr=x;o[i]=hp*Math.exp(-i/SR*70);}return o;}
function boom(){const n=Math.round(2.2*SR),o=new Float32Array(n);let ph=0,lp=0;for(let i=0;i<n;i++){const t=i/SR,f=38+70*Math.exp(-t*10);ph+=f/SR;lp+=(noise()-lp)*.04;
 o[i]=Math.sin(ph*2*Math.PI)*Math.exp(-t*2.2)*.9+lp*Math.exp(-t*3)*1.2;}return o;}
function whoosh(len=.8){const n=Math.round(len*SR),o=new Float32Array(n);let lp=0;for(let i=0;i<n;i++){const u=i/n,c=.01+.12*Math.sin(u*Math.PI);lp+=(noise()-lp)*c;o[i]=lp*Math.pow(Math.sin(u*Math.PI),2)*2.2;}return o;}
function chime(f){const n=Math.round(2.5*SR),o=new Float32Array(n);for(let i=0;i<n;i++){const t=i/SR;o[i]=(Math.sin(2*Math.PI*f*t)+.4*Math.sin(2*Math.PI*f*2.76*t)*Math.exp(-t*3))*Math.exp(-t*1.8);}return o;}

const H={D2:73.42,F2:87.31,G2:98,A2:110,Bb2:116.54,C3:130.81,D3:146.83,E3:164.81,F3:174.61,G3:196,A3:220,Bb3:233.08,B3:246.94,C4:261.63,Cs4:277.18,D4:293.66,E4:329.63,F4:349.23,Fs4:369.99,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,Fs5:739.99,A5:880};
const CH={Dm:['D2','A3','D4','F4'],C:['C3','G3','C4','E4'],F:['F2','C4','F4','A4'],Bb:['Bb2','F3','Bb3','D4'],Gm:['G2','D3','G3','Bb3'],A:['A2','E3','A3','Cs4'],D:['D2','A3','D4','Fs4'],G:['G2','D3','G3','B3']};
// Бөлімдер: [басы, аккордтар, сипаты]
const SEC=[[0,'Dm Dm C Dm Dm F C Dm Bb C Dm Dm','hero'],[B[4],'Dm Bb Gm A A','dark'],[B[5],'Dm C Dm','gallop'],[B[6],'Dm Bb F A Dm Gm Dm A Dm Bb Gm A','sad'],
 [B[9],'Bb C A A','build'],[B[10],'D G D A D G A D D','joy']];
const BAR=1.5,E8=BAR/6;
SEC.forEach(([t0,chs,mood],si)=>{const t1=si<SEC.length-1?SEC[si+1][0]:DUR;const list=chs.split(' ');let bi=0;
 for(let t=t0;t<t1-.05;t+=BAR,bi++){const c=CH[list[bi%list.length]].map(n=>H[n]),bl=Math.min(BAR,t1-t);
  const pv={hero:.55,dark:.35,gallop:.6,sad:.25,build:.45,joy:.65}[mood];
  add(L,t,pad(c.slice(1),bl+.3),{hero:.05,dark:.07,gallop:.04,sad:.08,build:.06,joy:.06}[mood],0,[L,R]);
  add(L,t,pluck(c[0],1.6,.2),.35,0,[L,R]);
  const acc=mood==='sad'?[1,0,0,.6,0,0]:mood==='dark'?[1,0,.4,.7,0,.4]:[1,.45,.65,.9,.45,.65];
  for(let k=0;k<6;k++){const tk=t+k*E8;if(tk>=t1||!acc[k])continue;const a=acc[k]*pv;
   add(L,tk,pluck(c[1]*(k%3===0?1:2),.9,.55),a*.5,-.25,[L,R]);add(L,tk+.012,pluck(c[2]*(k%3===0?1:1),.9,.6),a*.45,.25,[L,R]);
   if(mood==='gallop'||mood==='joy'||mood==='build')add(L,tk,tick(),.12*acc[k],0,[L,R]);}
  if(mood==='gallop'||mood==='joy'){add(L,t,kick(),.55,0,[L,R]);add(L,t+3*E8,kick(),.45,0,[L,R]);}
  if(mood==='build')for(let k=0;k<6;k++)if(t+k*E8<t1)add(L,t+k*E8,kick(),.15+.08*k*(bi+1)/4,0,[L,R]);
  if(mood==='hero'&&bi%2===0)add(L,t,kick(),.4,0,[L,R]);
  if(mood==='hero'||mood==='joy'){const top=c[3]*2,m=[top,0,c[2]*2,top*1.122,0,top];for(let k=0;k<6;k++)if(m[k]&&t+k*E8<t1)add(L,t+k*E8,pluck(m[k],1.1,.8),.16,(k%2?.35:-.35),[L,R]);}
  if(mood==='sad'&&bi%2===1)add(L,t+2*E8,pluck(c[3]*2,2,.4),.18,.3,[L,R]);}});
// Эффектілер
for(let i=1;i<B.length;i++)add(null,B[i]-.55,whoosh(.8),NOMUS?.17:.09,(i%2?.3:-.3),[FX_L,FX_R]);
const HITS=[0,1,4,7,9,10].map(i=>B[i]+(i?0.12:0.05));
HITS.forEach(h=>add(null,h,boom(),.38,0,[FX_L,FX_R]));
const flip=S[11].w[3].t-0.35+0.25;add(null,flip,boom(),.32,0,[FX_L,FX_R]);if(!NOMUS)[1174.66,1479.98,1760].forEach((f,i)=>add(null,flip+.1+i*.12,chime(f),.05,(i-1)*.4,[FX_L,FX_R]));
fs.writeFileSync('мультик/тарих_соққы.json',JSON.stringify([...HITS,flip]));
// Деңгей: музыка RMS ~ -27 dB, дауыс кезінде бәсеңдейді
let ss=0;for(let i=0;i<N;i++)ss+=L[i]*L[i]+R[i]*R[i];const rms=Math.sqrt(ss/N/2),gm=NOMUS?0:0.045/rms;
const duck=new Float32Array(N);for(let i=0;i<N;i++){const t=i/SR;let d=1;for(const s of S){const k=Math.min(Math.max(0,(t-(s.a-.25))/.25),Math.max(0,(s.b+.3-t)/.3),1);d=Math.min(d,1-.5*k);}duck[i]=d;}
const voice=execFileSync(ff,['-v','error','-i','дауыс/тарих_дауыс.mp3','-f','f32le','-ac','1','-ar',String(SR),'-'],{maxBuffer:1e9});const vf=new Float32Array(voice.buffer,voice.byteOffset,voice.length/4);
const mus=Buffer.alloc(N*4),mix=Buffer.alloc(N*4);const fade=i=>Math.min(1,(N-i)/SR/1.2);
for(let i=0;i<N;i++){const m=[L[i]*gm*duck[i]*fade(i)+FX_L[i]*duck[i]**.5,R[i]*gm*duck[i]*fade(i)+FX_R[i]*duck[i]**.5],v=i<vf.length?vf[i]:0;
 for(let c=0;c<2;c++){mus.writeInt16LE(Math.round(Math.tanh(m[c])*32000),i*4+c*2);mix.writeInt16LE(Math.round(Math.tanh(v*1.0+m[c])*32000),i*4+c*2);}}
const wav=(d)=>{const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(SR,24);h.writeUInt32LE(SR*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);return Buffer.concat([h,d]);};
if(!NOMUS)fs.writeFileSync('дауыс/тарих_музыка.wav',wav(mus));fs.writeFileSync(NOMUS?'дауыс/тарих_микс_музыкасыз.wav':'дауыс/тарих_микс.wav',wav(mix));console.log('ok',DUR,'music rms',rms.toFixed(4));
