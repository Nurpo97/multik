// КИНО ӨҢДЕУІ: бүкіл көрініске бірдей. ACES-тен кейін қолданылады: көлеңкеге салқын көк, жарыққа жылы реңк, сәл контраст, vignette, түйіршік.
// Эмблема кадрдың үстінде бөлек тұрады, сондықтан түсі өзгермейді. Түйіршік те тек t-ге тәуелді.
export const GRADE=`
 float gh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 vec3 grade(vec3 c,vec2 v,vec2 px,float t){
  float m=max(0.,min(c.r,c.b)-c.g);c+=vec3(-.36,.26,-.32)*m;c.r-=.16*max(0.,c.b-c.g)*c.r/(c.b+.001);{float l=dot(c,vec3(.30,.59,.11));c=mix(vec3(l),c,.80+.20*smoothstep(.03,.30,l));}                                   // қызғылт-күлгін басылады
  float L=dot(c,vec3(.30,.59,.11));
  c*=1.+.34*(1.-smoothstep(.0,.34,L));                                                          // қараңғы жердегі бөлшектер ашылады
  L=dot(c,vec3(.30,.59,.11));vec3 s=c*c*(3.-2.*c);c=mix(c,s,.26*smoothstep(.10,.45,L));         // контраст көлеңкені жұтпайды
  c+=vec3(-.010,.002,.017)*(1.-smoothstep(.02,.42,L));c*=mix(vec3(1.),vec3(1.05,1.005,.925),smoothstep(.30,.90,L));
  vec2 q=(v-.5)*vec2(1.12,1.);c*=1.-.30*smoothstep(.36,.86,length(q));
  float g=gh(vec3(px,floor(t*25.+.5)))+gh(vec3(px+37.,floor(t*25.+.5)+9.))-1.;c+=g*.020*(1.-.6*smoothstep(.5,1.,L));
  return clamp(c,0.,1.);}`;
