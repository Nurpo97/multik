// УАҚЫТ: бүкіл көріністің кестесі. Бәрі тек t-ге тәуелді.
// 54-67,5 с: сәуле сөніп, таң атады. 67,5-78 с: жартас үстіндегі көк бөрі.
// 0-27 с: өзен, түн, ауыл. 27-54 с: Темүжін туған сәт (Делүн-Болдақ етегіндегі ақ үй).
import {ease,clamp} from '../../lib/mult.js';
export const V=1.15,CUT=27,STOP=CUT+5,END=56,CUT2=67.5,DUR=78;                        // V — арба жылдамдығы (м/с), END — тоқтайтын жері (жүрілген метр)
export const ss=(a,b,t)=>ease(clamp((t-a)/(b-a)));
export const way=t=>t<CUT?3+V*t:END-V*(STOP-CUT)/2*(1-clamp((t-CUT)/(STOP-CUT)))**2;   // арбаның жүрген жолы: соңында баяулап тоқтайды
export const pace=t=>t<CUT?1:1-clamp((t-CUT)/(STOP-CUT));
export const calm=t=>ss(34.2,35.4,t)*(1-.65*ss(36.8,40.5,t));                 // бәрі тынады; 35,4-36,4 — толық үнсіздік
export const glow=t=>ss(36.4,40.4,t);                                         // үйдің іші жарқырайды
export const rise=t=>ss(37.8,42.6,t),fade=t=>ss(53.2,57.6,t),beam=t=>rise(t)*(1-fade(t));                                         // сәуле көтеріледі
export const look=t=>ss(37.9,39.7,t),step=t=>ss(39.0,41.4,t),mist=t=>ss(28.5,36,t);
export const dawn=t=>ss(57.6,62.6,t);                                       // түн 5 секундта таңға ауысады
export const line=t=>{const u=clamp((t-60.8)/6.4);return 105*(1-u)**2.3-4;};   // күн жарығының төменгі шегі (м): алдымен тау ұшы, сосын үйлердің төбесі
export const ROCK={x:-150,y:31,z:-78};                                          // көк бөрі тұратын жартас
export const BIG={x:-19,z:-70,s:1.4,ry:-.10,y:1.35};                           // Делүн-Болдақ етегіндегі ақ үй
