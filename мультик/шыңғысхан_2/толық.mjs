// 2-бөлімнің толық видеосы: 1920x1080, 25 кадр/с, 5 секундтық бөліктер. 4 дана қатар іске қосылады, үзілсе жалғастырады.
import {chromium} from 'playwright';import {spawn} from 'child_process';import {once} from 'events';import http from 'http';import fs from 'fs';import path from 'path';
const ROOT=process.cwd(),D='.tmp/seg2',F=25,CH=125,N=Math.round(JSON.parse(fs.readFileSync('мультик/шыңғысхан_2/timeline.json')).dur*F),LIM=+(process.env.LIM||1e9);
const ty={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.woff2':'font/woff2'};fs.mkdirSync(D,{recursive:true});
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':ty[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.log('ERR',e.stack.slice(0,500));process.exit(1);});
await p.goto(`http://localhost:${srv.address().port}/`+encodeURI('мультик/шыңғысхан_2_карта.html'));await p.waitForFunction(()=>window.MULT?.ready,null,{timeout:180000});
const lock=f=>{try{fs.writeFileSync(f,String(process.pid),{flag:'wx'});return true;}catch{return false;}};
for(let c=0;c*CH<N&&c<LIM;c++){const f=`${D}/${String(c).padStart(3,'0')}.mp4`;if(fs.existsSync(f)||!lock(f+'.lock'))continue;const t0=Date.now(),e=Math.min(N,(c+1)*CH);
 const x=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','25','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','12','-preset','veryfast','-threads','1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f+'.part.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let i=c*CH;i<e;i++){await p.evaluate(t=>{MULT.draw(t);SAHNA.R.getContext().finish();},i/F+1e-4);const im=await p.screenshot({type:'jpeg',quality:97});if(!x.stdin.write(im))await once(x.stdin,'drain');}
 x.stdin.end();const [k]=await once(x,'close');if(k)throw new Error('ffmpeg '+k);fs.renameSync(f+'.part.mp4',f);console.log(c,((Date.now()-t0)/(e-c*CH)).toFixed(0),'мс/кадр');}
await b.close();process.exit();
