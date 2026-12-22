import {chromium} from 'playwright';import fs from 'fs';import path from 'path';
const out=process.argv[2],only=process.argv[3]?.split(',');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CH||'/opt/pw-browsers/chromium'}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+path.resolve('мультик/халифат/scenes.html'));
for(const n of await p.evaluate(()=>names)){if(only&&!only.includes(n))continue;for(let k=0;k<3;k++)for(const cum of[1,0]){if(!k&&!cum)continue;const d=await p.evaluate(([n,k,q])=>layer(n,k,q),[n,k,cum]);fs.writeFileSync(`${out}/${n}_${k}${cum?'':'a'}.png`,Buffer.from(d.split(',')[1],'base64'));}}
await b.close();
