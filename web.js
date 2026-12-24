// Version web : remplace ce que fait l'appli Android. Données gardées sur l'appareil, sans compte ni serveur.
{const WL=navigator.wakeLock,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1,seul=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
document.documentElement.style.setProperty('--st','env(safe-area-inset-top,0px)');document.documentElement.style.setProperty('--sb','env(safe-area-inset-bottom,0px)');
window.TUILE='https://tile.openstreetmap.org/';
const ev=(k,o)=>setTimeout(()=>window.nat?.on(k,JSON.stringify(o)),0),dire=m=>typeof toast==='function'&&toast(m);

// ---------- données : base du navigateur, avec un double dans localStorage. La plus récente des deux gagne.
const M={},T={};let bd=null,alerte=0;
const lire=()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('pr:'))continue;try{const {t,v}=JSON.parse(localStorage[k]);garder(k.slice(3),t,v)}catch{}}};
const garder=(k,t,v)=>{if(t>=(T[k]||0)){T[k]=t;if(v===null)delete M[k];else M[k]=v}};
const ouvre=()=>new Promise(ok=>{let r;const fin=setTimeout(()=>ok(null),4000);try{r=indexedDB.open('plein-regime',1)}catch{return ok(null)}r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>{clearTimeout(fin);ok(r.result)};r.onerror=r.onblocked=()=>{clearTimeout(fin);ok(null)}});
const ecrit=(k,v)=>{const t=Math.max(Date.now(),(T[k]||0)+1);T[k]=t;let l=false;try{localStorage.setItem('pr:'+k,JSON.stringify({t,v}));l=true}catch{localStorage.removeItem('pr:'+k)}
  const rate=()=>{if(!l&&!alerte){alerte=1;dire('La mémoire du navigateur est pleine. Sauvegarde tes données dans un fichier.')}};
  if(!bd)return rate();try{const q=bd.transaction('d','readwrite');q.objectStore('d').put({t,v},k);q.onerror=q.onabort=rate}catch{rate()}};
window.PRET=(async()=>{try{lire()}catch{}bd=await ouvre();if(bd)await new Promise(ok=>{const c=bd.transaction('d').objectStore('d').openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return ok();garder(x.key,x.value.t,x.value.v);x.continue()};c.onerror=()=>ok()});
  // une copie absente de la base y est remise
  for(const k in T){if(bd)try{bd.transaction('d','readwrite').objectStore('d').put({t:T[k],v:k in M?M[k]:null},k)}catch{}}
  try{navigator.storage?.persist?.()}catch{}})();

// ---------- course : même calcul que l'appli Android, tant que l'écran reste allumé
const metres=(la,lo,lb,lp)=>{const r=Math.PI/180,h=Math.sin((la-lb)*r/2)**2+Math.cos(la*r)*Math.cos(lb*r)*Math.sin((lo-lp)*r/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))};
const parle=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return[h&&h+(h>1?' heures':' heure'),m&&m+(m>1?' minutes':' minute'),(r||!h&&!m)&&r+(r>1?' secondes':' seconde')].filter(Boolean).join(' ')};
let R=null,muet=false,garde=null,veille=null,dernier=0;
const dit=t=>{if(muet||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';speechSynthesis.speak(u)};
const kal=(s,z,dt,r)=>{const q=.5,d2=dt*dt;s[0]+=s[1]*dt;const a=s[2]+2*dt*s[3]+d2*s[4]+q*d2*d2/4,b=s[3]+dt*s[4]+q*d2*dt/2,c=s[4]+q*d2,k=a/(a+r),g=b/(a+r),e=z-s[0];s[0]+=k*e;s[1]+=g*e;s[2]=(1-k)*a;s[3]=(1-k)*b;s[4]=c-g*b};
const remet=(t,la,lo,ac)=>{const v=Math.max(2,ac/2)**2;Object.assign(R,{la0:la,lo0:lo,ft:t,fx:[0,0,v,0,9],fy:[0,0,v,0,9]})};
const ajoute=(t,la,lo,alt,cut)=>{R.pts.push([+la.toFixed(6),+lo.toFixed(6),t,cut?1:0]);R.cut=false;if(alt==null)return;R.as=R.as==null?alt:R.as*.8+alt*.2;if(R.ar==null)R.ar=R.as;else if(Math.abs(R.as-R.ar)>=4){if(R.as>R.ar)R.up+=R.as-R.ar;R.ar=R.as}};
const tic=n=>{const d=n-R.tick;if(d<=0)return;R.tick=n;if(R.pause||R.auto||R.fin||!R.live)return;R.ms+=d;if(R.step>=R.st.length)return;R.left-=d;const s=R.st[R.step+1];
  if(R.left<=1e4&&R.left>0&&R.averti!==R.step+1&&R.st[R.step].s>=45&&s){R.averti=R.step+1;dit(`Dans 10 secondes, ${s.n.toLowerCase()}.`)}
  while(R.left<=0&&R.step<R.st.length){R.step++;if(R.step>=R.st.length){R.left=0;dit('Séance terminée. Bravo.');break}R.left+=R.st[R.step].s*1000;dit(`${R.st[R.step].n}, ${parle(R.st[R.step].s)}.`)}};
const point=(n,la,lo,alt,ac,sp0)=>{tic(n);R.acc=ac;R.fix=n;if(R.pause||R.fin||ac<=0||ac>25)return;const der=R.pts.at(-1);if(!der||R.cut){if(der||ac<=20){remet(n,la,lo,ac);ajoute(n,la,lo,alt,true)}return}
  const dt=(n-R.ft)/1000,k0=Math.PI/180*6371000,kx=k0*Math.cos(R.la0*Math.PI/180);if(dt<=0)return;const mx=(lo-R.lo0)*kx,my=(la-R.la0)*k0;
  if(Math.hypot(mx-R.fx[0]-R.fx[1]*dt,my-R.fy[0]-R.fy[1]*dt)>Math.max(20,ac*2)+6*Math.min(dt,60)){if(++R.rej>=4){R.rej=0;if(!R.m)R.pts=[];remet(n,la,lo,ac);ajoute(n,la,lo,alt,true)}return}
  R.rej=0;R.ft=n;const v=Math.max(2,ac/2)**2;kal(R.fx,mx,dt,v);kal(R.fy,my,dt,v);const vf=Math.hypot(R.fx[1],R.fy[1]),sp=sp0==null||sp0<0||sp0<.6&&vf>1.5?vf:sp0,fixe=sp<.6;
  if(R.aut){if(!fixe){R.stop=0;if(R.auto){R.auto=false;remet(n,la,lo,ac);ajoute(n,la,lo,alt,true);return}}else if(!R.auto){if(!R.stop)R.stop=n;else if(n-R.stop>=8000){R.auto=true;R.ms=Math.max(0,R.ms-(n-R.stop));return}}}
  if(fixe||R.auto)return;la=R.la0+R.fy[0]/k0;lo=R.lo0+R.fx[0]/kx;const d=metres(der[0],der[1],la,lo);if(d<6)return;const av=R.m;R.m+=d;
  for(let k=Math.floor(av/1000)+1;k*1000<=R.m;k++){const at=R.ms-(R.m-k*1000)/d*Math.min(n-der[2],R.ms),s=Math.round((at-R.sa)/1000);R.sp.push(s);R.sa=at;dit(`${k} ${k>1?'kilomètres':'kilomètre'}. Dernier kilomètre en ${parle(s)}. Temps total, ${parle(at/1000)}.`)}
  ajoute(n,la,lo,alt,false)};
const allure=n=>{if(R.pause||R.auto||R.pts.length<2)return 0;let d=0,t0=0;for(let i=R.pts.length-1;i>0&&!R.pts[i][3]&&n-R.pts[i-1][2]<=35000;i--){const a=R.pts[i-1],b=R.pts[i];d+=metres(a[0],a[1],b[0],b[1]);t0=a[2]}if(d<15)return 0;const s=(R.pts.at(-1)[2]-t0)/d;return s>1800?0:Math.round(s)};
const note=f=>{const n=Date.now();if(!f&&n-dernier<5000)return;dernier=n;try{R?localStorage.setItem('course',JSON.stringify(R)):localStorage.removeItem('course')}catch{}};
const suit=()=>{fini();garde=navigator.geolocation.watchPosition(p=>{if(!R?.live)return;const c=p.coords;point(Date.now(),c.latitude,c.longitude,c.altitude,c.accuracy,c.speed);note()},()=>{},{enableHighAccuracy:true,maximumAge:0,timeout:20000});N.awake(true)};
const fini=()=>{if(garde!=null)navigator.geolocation.clearWatch(garde);garde=null};
try{R=JSON.parse(localStorage.getItem('course')||'null');if(R)R.live=false}catch{}
setInterval(()=>{if(R?.live){tic(Date.now());note()}},1000);

// ---------- fichiers et partage
const envoie=async(nom,data,type)=>{const b=new Blob([data],{type}),f=new File([b],nom,{type});if(ios&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true};
window.WEB={ios,seul,envoie,inst:null};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();WEB.inst=e});
let tenir=false;const allume=async()=>{if(!tenir||document.hidden||!WL)return;try{veille=await WL.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(R)note(1)}else{allume();window.nat?.on('resume','{}')}});

window.N={all:()=>JSON.stringify(M),set:(k,v)=>{M[k]=v;ecrit(k,v)},del:k=>{delete M[k];ecrit(k,null)},
  info:()=>JSON.stringify({sdk:0,hc:false,sante:0,notif:false,gps:!!localStorage.getItem('gpsok'),web:true}),
  askGps(){if(!navigator.geolocation)return ev('gps',{ok:false});navigator.geolocation.getCurrentPosition(()=>{localStorage.setItem('gpsok','1');ev('gps',{ok:true})},e=>ev('gps',{ok:e.code!==1}),{enableHighAccuracy:true,timeout:15000})},
  askNotif(){},askSante(){},settings(){},reminders(){},timers(){},widget(){},poseWidget:()=>false,barre(){},
  run(a,c){const n=Date.now();if(a==='start'){const o=JSON.parse(c);muet=!!o.mute;R={live:true,fin:false,t0:n,tick:n,ms:0,m:0,up:0,acc:-1,pause:false,auto:false,aut:!!o.auto&&!o.st.length,st:o.st||[],step:0,left:(o.st?.[0]?.s||0)*1000,sp:[],sa:0,pts:[],cut:true,rej:0,stop:0,fix:0,averti:0,as:null,ar:null};if(R.st.length)dit(`${R.st[0].n}, ${parle(R.st[0].s)}.`);suit()}
    else if(R){if(R.live)tic(n);if(a==='pause'){R.pause=true;R.cut=true}if(a==='resume'||a==='restore'){R.tick=n;R.pause=R.auto=false;R.cut=true;R.stop=0;if(a==='restore'){R.live=true;R.fin=false}suit()}if(a==='skip'&&R.step<R.st.length){R.step++;R.left=(R.st[R.step]?.s||0)*1000;dit(R.st[R.step]?`${R.st[R.step].n}, ${parle(R.st[R.step].s)}.`:'Séance terminée. Bravo.')}if(a==='stop'){R.live=false;R.fin=true;fini();N.awake(false)}}note(1)},
  runState(f){if(!R)return'{}';const n=Date.now();if(R.live)tic(n);const k=Math.max(1,Math.floor(R.pts.length/(f?4000:250))),z=R.pts.length-1;return JSON.stringify({live:R.live,fin:R.fin,t0:R.t0,ms:R.ms,m:R.m,up:R.up,acc:Math.max(0,R.acc),pause:R.pause,auto:R.auto,pace:allure(n),lost:!R.fix||n-R.fix>12000||R.acc>25,step:R.step,left:R.left,n:R.st.length,sp:R.sp,tr:R.pts.filter((_,i)=>i%k===0||i===z).map(p=>f?p[0]+' '+p[1]+' '+p[2]:p[0]+' '+p[1]).join(',')})},
  runClear(){if(!R?.live){R=null;note(1)}},
  awake(v){tenir=v;if(v)allume();else{veille?.release?.().catch(()=>{});veille=null}},
  hcRead(){},hcHeart(){},hcDay(){},hcRun(){},hcRunDel(){},
  fetch(id,u){if(!/^https:\/\/(prices|world)\.openfoodfacts\.org\//.test(u))return ev('net:'+id,{ok:false,b:'adresse'});fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'}).then(async r=>ev('net:'+id,r.ok?{ok:true,b:await r.text()}:{ok:false,b:'HTTP '+r.status}),()=>ev('net:'+id,{ok:false,b:'réseau'}))},
  save(n,d){envoie(n,d,/\.gpx$/.test(n)?'application/gpx+xml':/\.ics$/.test(n)?'text/calendar':'application/json');return true},
  share(t,img){const o={text:t};if(img){const s=atob(img),b=Uint8Array.from(s,c=>c.charCodeAt(0));o.files=[new File([b],'photo.jpg',{type:'image/jpeg'})]}N.copy(t);
    if(navigator.share&&(!o.files||navigator.canShare?.(o)))navigator.share(o).catch(()=>{});else{window.open('https://claude.ai/new','_blank','noopener');dire(img?'Message copié. Colle-le dans Claude et ajoute ta photo.':'Message copié. Colle-le dans Claude.')}},
  copy(t){navigator.clipboard?.writeText(t).catch(()=>{})},paste(){const r=navigator.clipboard?.readText?.();r?r.then(t=>ev('colle',{t}),()=>dire('Colle la réponse à la main dans le cadre.')):dire('Colle la réponse à la main dans le cadre.')}};
}
