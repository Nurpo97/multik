// Толық видео: 1920x1080, 25 кадр/с, 30 секундтық бөліктер. Үзілсе, дәл осы команда қалған жерінен жалғастырады.
// 4 дана қатар: node мультик/шыңғысхан_1_3d/толық.mjs   (дайын бөлік бар болса, аттап өтеді)
import {chromium} from 'playwright';import {spawn,execFileSync} from 'child_process';import {once} from 'events';import http from 'http';import fs from 'fs';import path from 'path';
const ROOT=process.cwd(),OUT=process.env.OUT||'дайын/шыңғысхан_3d_серия/бөліктер',D='.tmp/seg',F=25,CH=750,AU=[1,2,3,4,46,47,48,49,52,53],KS=JSON.parse(fs.readFileSync('мультик/шыңғысхан_1_3d/кесте.json')),N=Math.round(306.92*F);
const ty={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.woff2':'font/woff2'},p2=n=>String(n).padStart(2,'0');
fs.mkdirSync(D,{recursive:true});fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':ty[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const segs=[];for(let c=0;c*CH<N;c++)for(const k of KS){const a=Math.max(c*CH,Math.ceil(k.t*F-1e-6)),e=Math.min((c+1)*CH,N,k.n===KS.length?N:Math.ceil(k.e*F-1e-6));if(e>a)segs.push({c,n:k.n,a,e,f:`${D}/${p2(c+1)}_${p2(k.n)}.mp4`});}
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']}),pg=[];
const page=async m=>{if(pg[m])return pg[m];const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(`http://localhost:${srv.address().port}/`+encodeURI('мультик/шыңғысхан_1_3d.html'+(m?'?ауыл':'')));await p.waitForFunction(()=>window.MULT?.ready,null,{timeout:180000});return pg[m]=p;};
const lock=f=>{try{fs.writeFileSync(f,String(process.pid),{flag:'wx'});return true;}catch{return false;}};
// бір көріністі басынан аяғына дейін бір ғана терезе салады, әйтпесе 30 секундтық түйісте өрнегі секіреді
const own=new Set(),claim=n=>own.has(n)||(lock(`${D}/көрініс_${p2(n)}.lock`)&&!!own.add(n));
const join=c=>{const L=segs.filter(s=>s.c===c),o=`${OUT}/бөлік_${p2(c+1)}.mp4`;if(fs.existsSync(o)||!L.every(s=>fs.existsSync(s.f))||!lock(`${D}/${c}.jlock`))return;fs.writeFileSync(`${D}/${c}.txt`,L.map(s=>`file '${path.basename(s.f)}'`).join('\n'));execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${D}/${c}.txt`,'-c','copy','-tag:v','hvc1','-movflags','+faststart',`${D}/${c}.join.mp4`]);fs.copyFileSync(`${D}/${c}.join.mp4`,o+'.part');fs.renameSync(o+'.part',o);console.log('БӨЛІК',c+1);};
for(const s of segs){if(fs.existsSync(`${OUT}/бөлік_${p2(s.c+1)}.mp4`)||fs.existsSync(s.f)||!claim(s.n))continue;const p=await page(AU.includes(s.n)?1:0),t0=Date.now(),tmp=s.f.replace('.mp4','.part.mp4');
 const c=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','25','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx265','-crf','15','-preset','fast','-x265-params','log-level=error:pools=2','-tag:v','hvc1','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',tmp],{stdio:['pipe','inherit','inherit']});
 for(let i=s.a;i<s.e;i++){await p.evaluate(t=>{MULT.draw(t);SAHNA.R.getContext().finish();},i/F+1e-4);const im=await p.screenshot({type:'jpeg',quality:98});if(!c.stdin.write(im))await once(c.stdin,'drain');}
 c.stdin.end();const [code]=await once(c,'close');if(code)throw new Error('ffmpeg '+code);fs.renameSync(tmp,s.f);console.log(`${s.c+1}-бөлік ${s.n}-кадр ${s.e-s.a} к ${((Date.now()-t0)/(s.e-s.a)).toFixed(0)} мс`);join(s.c);}
for(let c=0;c*CH<N;c++)join(c);
await b.close();process.exit();
