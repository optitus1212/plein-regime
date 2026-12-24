// Course à pied : plans calculés selon ton volume, tes jours et ta date, séances en étapes pour le guide audio.
// zones : e endurance, t seuil, v vite, m allure course, j trot ou marche
const RG={c5:{n:'Courir 5 km sans s’arrêter',km:5,w:8,deb:1},k5:{n:'Progresser sur 5 km',km:5,w:8},k10:{n:'Progresser sur 10 km',km:10,w:8},semi:{n:'Semi-marathon',km:21.1,w:12},mara:{n:'Marathon',km:42.195,w:16},forme:{n:'Courir pour la forme',km:0,w:8}};
const ZN={e:'Endurance',t:'Seuil',v:'Rapide',m:'Allure course',j:'Récupération',w:'Marche',c:'Course facile'};
const paces=(best5,km=10)=>{const p=best5/5;return{e:[p*1.35,p*1.22],t:[p*1.09,p*1.05],v:[p*.98,p*.94],m:km?[riegel(5,best5,km)/km*1.01,riegel(5,best5,km)/km*.99]:[p*1.1,p*1.06],j:[p*1.6,p*1.4]}};
const st=(z,s)=>({z,s}),rep=(n,a)=>Array.from({length:n},()=>a.map(x=>({...x}))).flat();
const C5=[[8,1,2],[8,1.5,2],[7,2,2],[6,3,2],[5,4,2],[4,6,2],[3,9,2],[1,30,0]];
// une séance : {t type, n nom, st étapes [{z,s}], km estimés}
function mkS(t,n,steps,p){const sp=z=>{const x=p[z==='c'?'e':z==='w'?'j':z];return z==='w'?660:(x[0]+x[1])/2};return{t,n,st:steps,sec:steps.reduce((a,x)=>a+x.s,0),km:Math.round(steps.reduce((a,x)=>a+x.s/sp(x.z),0)*10)/10}}
function runWeeks(o,best5){ // o : {id, days, km0, start}
 const g=RG[o.id],p=paces(best5||1950,g.km),W=[],eP=(p.e[0]+p.e[1])/2,maxL={k5:12,k10:16,semi:20,mara:32,forme:12}[o.id]||8;
 for(let w=0;w<g.w;w++){
  if(g.deb){const [r,a,b]=C5[w],s=[st('w',300),...(b?rep(r,[st('c',a*60),st('w',b*60)]):[st('c',a*60)]),st('w',180)];
   const easy=w<7?[st('w',300),...rep(Math.max(2,r-1),[st('c',a*60),st('w',(b+.5)*60)]),st('w',180)]:[st('w',300),st('c',1200),st('w',180)];
   const l=b?`${r} x (${String(a).replace('.',',')} min course, ${b} min marche)`:'30 min en continu, vers les 5 km';
   W.push([mkS('e',b?l:'20 min faciles',b?s:easy,p),...(o.days>2?[mkS('e','Plus facile, même format',easy,p)]:[]),mkS('l',l,s,p)]);continue}
  const taper=g.km&&w>=g.w-(g.km>=21?2:1),cut=(w+1)%4===0&&!taper,peak={k5:1.5,k10:1.6,semi:1.8,mara:2.1,forme:1.35}[o.id];
  const grow=Math.min(peak,1+w*.08-Math.floor(w/4)*.04),km=Math.max(8,o.km0)*grow*(taper?(w===g.w-1?.5:.7):cut?.75:1),d=clamp(o.days,2,6);
  const out=[],long=Math.min(maxL,Math.max(4,km*(d<=2?.6:d===3?.45:.36)));
  const q=d<=3?1:2,race=w===g.w-1&&g.km;let left=km-long;
  const warm=[st('e',720)],cool=[st('e',480)],k=Math.min(4,Math.floor(w/2));
  const Q={
   v:()=>{const m=[[8,60,60],[6,120,90],[5,180,120],[6,180,120],[5,240,150]][k];return mkS('v',`${m[0]} x ${m[1]/60} min vite, récup ${m[2]>=120?m[2]/60+' min'+(m[2]%60?' '+m[2]%60:''):m[2]+' s'}`.replace('2.5 min 30','2 min 30'),[...warm,...rep(m[0],[st('v',m[1]),st('j',m[2])]),...cool],p)},
   t:()=>{const m=[[3,480],[2,720],[3,600],[2,900],[1,1500]][k];return mkS('t',m[0]>1?`${m[0]} x ${m[1]/60} min au seuil, récup 2 min`:`${m[1]/60} min au seuil`,[...warm,...rep(m[0],m[0]>1?[st('t',m[1]),st('j',120)]:[st('t',m[1])]),...cool],p)},
   m:()=>{const m=[[2,600],[3,600],[2,1200],[3,1200],[2,1800]][k];return mkS('m',`${m[0]} x ${m[1]/60} min à allure course`,[...warm,...rep(m[0],[st('m',m[1]),st('j',120)]),...cool],p)},
   s:()=>mkS('v','Footing et 6 lignes droites de 20 s',[st('e',1200),...rep(6,[st('v',20),st('j',60)]),st('e',300)],p)};
  const seq=o.id==='forme'?['s','t']:o.id==='mara'?['t','m']:['v','t'];
  if(race){out.push(mkS('e','25 min tranquilles',[st('e',1500)],p));if(d>2)out.push(Q.s());out.push({t:'c',n:`Jour J : ${String(g.km===21.1?21.1:g.km===42.195?42.2:g.km).replace('.',',')} km`,st:[st('m',Math.round(riegel(5,best5||1950,g.km)))],sec:Math.round(riegel(5,best5||1950,g.km)),km:g.km});W.push(out);continue}
  for(let i=0;i<q&&out.length<d-1;i++){const s=(cut||taper)?(i?null:Q.s()):Q[seq[(w+i)%2]]();if(s){out.push(s);left-=s.km}}
  const n=d-1-out.length;for(let i=0;i<n;i++){const s=clamp(Math.round(left/n*eP/300)*300,1500,4200);out.splice(i*2,0,mkS('e',`${s/60} min en endurance`,[st('e',s)],p))}
  const ls=Math.round(long*eP/300)*300;out.push(mkS('l',`Sortie longue, ${Math.round(ls/60)} min`,[st('e',ls)],p));W.push(out)}
 return W}
// jours de la semaine : muscu et course réparties, sortie longue le dimanche par défaut
function autoDays(nm,nr){const R=[[],[6],[2,6],[1,3,6],[1,3,5,6],[1,2,3,5,6],[0,1,2,3,5,6]][clamp(nr,0,6)],pref=[0,2,4,5,1,3,6],free=pref.filter(d=>!R.includes(d)),M=[...free,...pref.filter(d=>R.includes(d))].slice(0,clamp(nm,0,7)).sort();return{m:M,r:R}}
const wd=s=>(day(s).getDay()+6)%7;
// regroupe les étapes identiques pour l'affichage
function fold(s){const o=[];for(let i=0;i<s.length;){if(i+3<s.length&&s[i].z===s[i+2].z&&s[i].s===s[i+2].s&&s[i+1].z===s[i+3].z&&s[i+1].s===s[i+3].s){let n=1;while(i+2*n+1<s.length&&s[i+2*n].z===s[i].z&&s[i+2*n].s===s[i].s&&s[i+2*n+1].z===s[i+1].z&&s[i+2*n+1].s===s[i+1].s)n++;o.push({n,a:[s[i],s[i+1]]});i+=2*n}else o.push({n:1,a:[s[i++]]})}return o}
const HRZ=(max,rest)=>[['Récupération',.5,.6],['Endurance',.6,.72],['Allure soutenue',.72,.82],['Seuil',.82,.9],['Rapide',.9,1]].map(([n,a,b])=>[n,Math.round(rest+(max-rest)*a),Math.round(rest+(max-rest)*b)]);
