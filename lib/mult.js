// Көмекшілер. Ереже: draw(t) тек t-ге тәуелді болсын (Math.random, Date жоқ), сонда видео жыпылықтамайды.
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const prog=(t,a,d)=>ease((t-a)/d);
export const lerp=(a,b,k)=>a+(b-a)*k;
export const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
// Мәтін: subs=[[басы,соңы,'Сөз'],…]
export function subtitle(subs){let d=document.getElementById('sub');if(!d){d=document.createElement('div');d.id='sub';d.style.cssText='position:absolute;left:90px;right:90px;top:1545px;text-align:center;font:900 72px/1.12 M;color:#fff;z-index:5';const g=document.createElement('div');g.style.cssText='position:absolute;left:0;right:0;bottom:0;height:780px;z-index:4;background:linear-gradient(transparent,rgba(10,13,20,.9) 55%)';document.body.append(g);document.body.append(d);}
 return t=>{const s=subs.find(s=>t>=s[0]&&t<s[1]);d.textContent=s?s[2]:'';d.style.opacity=s?Math.min(prog(t,s[0],.2),1-prog(t,s[1]-.15,.15)):0;};}
// QYZYQ KZ эмблемасы: әр видеода оң жақ жоғарғы бұрышта (міндетті). logo:false десе ғана жоқ.
function logo(){if(document.getElementById('logo'))return;const i=document.createElement('img');i.id='logo';i.src=new URL('logo.png',import.meta.url).href;i.style.cssText='position:absolute;top:150px;right:50px;width:170px;height:170px;border-radius:28px;z-index:20;box-shadow:0 6px 20px rgba(0,0,0,.35)';document.body.append(i);return i.decode?i.decode().catch(()=>{}):null;}
export function start({dur,fps=30,draw,logo:L=true}){if(L)logo();window.MULT={dur,fps,draw:t=>{draw(clamp(t,0,dur));},ready:true};draw(0);
 if(!navigator.webdriver){const k=()=>{const s=Math.min(innerWidth/W,innerHeight/H);document.body.style.transform=`scale(${s})`;};k();addEventListener('resize',k);const a=performance.now();(function f(n){draw(((n-a)/1000)%dur);requestAnimationFrame(f);})(a);}}
