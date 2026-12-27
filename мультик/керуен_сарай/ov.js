const{chromium}=require('playwright'),fs=require('fs');(async()=>{fs.mkdirSync('ov',{recursive:true});const N=495,b=await chromium.launch();
await Promise.all([0,1,2,3].map(async j=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/t.html');await p.evaluate(()=>document.fonts.ready);
for(let i=j;i<N;i+=4){await p.evaluate(t=>draw(t),i/30);await p.screenshot({path:`ov/${String(i).padStart(4,'0')}.png`,omitBackground:true})}}));await b.close()})()
