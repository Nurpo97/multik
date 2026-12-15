// Дауыстың қаттылығын кадр сайын санайды (ауыз қимылына).
//   node қаттылық.mjs дауыс/нұр.mp3  ->  дауыс/нұр_қаттылық.json  {fps, dur, v:[0..1,…]}
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import ffi from '@ffmpeg-installer/ffmpeg';
const f=process.argv[2],fps=+(process.argv[3]||30),sr=16000;
if(!f||!fs.existsSync(f)){console.log('Аудио табылмады: '+f);process.exit(1);}
const raw=execFileSync(ffi.path,['-loglevel','error','-i',f,'-ac','1','-ar',String(sr),'-f','s16le','-'],{maxBuffer:1<<28});
const s=new Int16Array(raw.buffer,raw.byteOffset,raw.length>>1),n=Math.floor(sr/fps),v=[];
for(let i=0;i+n<=s.length;i+=n){let e=0;for(let j=i;j<i+n;j++)e+=(s[j]/32768)**2;v.push(Math.sqrt(e/n));}
// Қалыпқа келтіру: 95-перцентиль = 1, тыныштық шегі алып тасталады
const srt=[...v].sort((a,b)=>a-b),hi=srt[Math.floor(srt.length*.95)]||1,lo=hi*.08;
const out=v.map(x=>Math.min(1,Math.max(0,(x-lo)/(hi-lo))));
const o=f.replace(/\.[^.]+$/,'')+'_қаттылық.json';fs.writeFileSync(o,JSON.stringify({fps,dur:v.length/fps,v:out.map(x=>+x.toFixed(3))}));
console.log(o+' · '+(v.length/fps).toFixed(2)+' с');
