// Outils communs, sauvegarde, minuteurs, Claude
const $=s=>document.querySelector(s),main=$('#main'),dlg=$('#dlg'),full=$('#full');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>(+x||0).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}),n1=x=>nf(x,Math.abs(x%1)>.04?1:0),eur=x=>nf(x,2)+' €';
const num=v=>{const x=parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'));return isFinite(x)?x:0};
const kg=g=>g>=1000?nf(g/1000,g%1000?(g%100?2:1):0)+'\u00a0kg':nf(g)+'\u00a0g';
const dl=(s,o={weekday:'long',day:'numeric',month:'long'})=>day(s).toLocaleDateString('fr-FR',o),up1=t=>t[0].toUpperCase()+t.slice(1),Dl=s=>up1(dl(s)),dC=s=>dl(s,{day:'numeric',month:'short'});
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[’']/g,' ');
const IC={jour:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',repas:'<path d="M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-3 2-3 8 0 9v9"/>',sport:'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',suivi:'<path d="M4 19V5M4 19h16M7 15l4-5 3 3 5-7"/>',plus:'<path d="M12 5v14M5 12h14"/>',reg:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',av:'<path d="M9 5l7 7-7 7"/>',ar:'<path d="M15 5l-7 7 7 7"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',scan:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8"/>',cam:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>',coeur:'<path d="M12 20C5 15 3 11 4 8c1-3 6-4 8 0 2-4 7-3 8 0 1 3-1 7-8 12z"/>',lock:'<path d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3"/>',pts:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',son:'<path d="M5 10v4h3l5 4V6l-5 4zM17 9c1.500 2 1.500 4 0 6"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
IC.x='<path d="M6 6l12 12M18 6L6 18"/>';
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
const opt=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${esc(k)}" ${k===String(v)?'selected':''}>${esc(t)}</option>`).join('');
const btn=(a,t,v='',c='')=>`<button class="b ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const ib=(a,i,t,v='')=>`<button class="ib" data-a="${a}" data-v="${esc(v)}" aria-label="${t}">${ic(i)}</button>`;
const seg=(a,o,cur)=>`<div class="sc" role="group">${Object.entries(o).map(([k,t])=>`<button class="b sm" data-a="${a}" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
const tabs=(a,o,cur)=>`<div class="tabs" role="group">${Object.entries(o).map(([k,t])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
const ck=(a,v,on,t,dis)=>`<button class="ck" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}" aria-label="${esc(t)}" ${dis?'disabled':''}>${TICK}</button>`;
const mtx=m=>`${nf(m.k)} kcal, ${nf(m.p)} g prot., ${nf(m.c)} g gluc., ${nf(m.f)} g lip.`;
const bar=(v,c)=>`<div class="bar"><i style="width:${clamp(v*100,0,100)}%${c?';background:'+c:''}"></i></div>`;

const MAIN=['profile','plan','pantry','prices','shop','runplan','live','prog','sched','timers','chat','favs','list','px','op'],LIST=['recipes','days','workouts','runs','myfoods','spend'],OBJ=['pantry','prices','shop','timers','favs','px','op'];
const S={profile:null,plan:null,pantry:{},prices:{},shop:{},runplan:null,live:null,prog:null,sched:null,timers:{},chat:null,favs:{},list:null,px:{},op:{},recipes:{},days:{},workouts:{},runs:{},myfoods:{},spend:{}};
const ui={tab:'repas',date:today(),sub:'accueil',sp:'muscu',su:'tableau',ex:'',np:0,rs:'',rf:''};
let db=null,ub='',ready=false,pend=0,ai=null,busy=false;
const A={},V={},C={},I={};
const q={};
function put(path,val){if(!db)return;const e=q[path]=q[path]||{run:false};e.val=val===undefined||val===null?null:JSON.parse(JSON.stringify(val));e.dirty=true;if(!e.run)flush(path,e)}
async function flush(path,e){
  e.run=true;pend++;
  while(e.dirty){e.dirty=false;try{const r=db.doc(ub+'/'+path);e.val===null?await r.delete():await r.set({v:e.val});e.fail=0}
    catch(x){e.fail=(e.fail||0)+1;if(e.fail>4){e.run=false;pend--;toast('La dernière modification n’a pas été sauvegardée. Vérifie ta connexion puis refais-la.');return}e.dirty=true;await new Promise(r=>setTimeout(r,1500*e.fail))}}
  e.run=false;pend--}
const save=k=>put(k,S[k]),saveI=(l,id)=>put('lists/'+l+'/'+id,S[l][id]??null);
async function load(){
  const sn=await Promise.all([...MAIN.map(k=>db.doc(ub+'/'+k).get()),...LIST.map(l=>db.collection(ub+'/lists/'+l).get())]);
  if(sn.some(s=>s.metadata?.fromCache)&&!sn[0].exists)throw Error('cache');
  const cp=x=>JSON.parse(JSON.stringify(x));
  MAIN.forEach((k,i)=>{S[k]=sn[i].exists?cp(sn[i].data().v):OBJ.includes(k)?{}:null});
  LIST.forEach((l,i)=>{S[l]={};sn[MAIN.length+i].docs.forEach(d=>S[l][d.id]=cp(d.data().v))});migrate()}
function migrate(){ // données des versions précédentes
  const mg=S.profile?.magasin;if(MAGS.includes(mg)&&Object.keys(S.prices).length){S.px[mg]=S.px[mg]||{};for(const k in S.prices)S.px[mg][k]=S.px[mg][k]||{v:S.prices[k],d:''};S.prices={};save('px');save('prices')}
  if(!S.profile)return;if(!S.sched)S.sched=autoDays(S.profile.muscu,S.runplan?S.runplan.days||3:S.profile.km?Math.min(4,Math.max(1,Math.round(S.profile.km/8))):0);
  if(!S.prog)S.prog=fromTpl(S.profile.prog||'full');
  if(S.runplan&&!S.runplan.weeks)S.runplan=null;
  if(S.live&&!S.live.t0)S.live=null}
const fromTpl=k=>({name:PROG[k].n,days:Object.entries(PROG[k].s).map(([n,ex])=>({n,ex:ex.map(e=>({...e}))}))});

const recs=()=>[...R,...Object.values(S.recipes)];
const ctx=()=>{const l=recs();return{profile:S.profile,recipes:l,byId:Object.fromEntries(l.map(r=>[r.id,r])),prices:S.prices,px:S.px,op:S.op,pantry:S.pantry,days:S.days,sched:S.sched,favs:S.favs}};
const dayOf=d=>{const L=S.days[d]||(S.days[d]={});L.meals=L.meals||{};L.extra=L.extra||[];L.water=L.water||0;return L};
const pIdx=d=>{if(!S.plan)return-1;const i=Math.round((day(d)-day(S.plan.start))/864e5);return i>=0&&i<7?i:-1};
const planDay=(d,s)=>{const i=pIdx(d);return i<0?null:s.days[i]};
const tgt=d=>dayT(S.profile,S.sched,wd(d));

function toast(t){const e=$('#toast');e.textContent=t;try{e.hidePopover()}catch{}try{e.showPopover()}catch{}clearTimeout(toast.t);toast.t=setTimeout(()=>{try{e.hidePopover()}catch{}},4200)}
function sheet(h){$('#sheet').innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const val=id=>document.getElementById(id)?.value??'';
const F=(id,l,v='',m='decimal',ph='')=>`<div><label for="${id}">${l}</label><input id="${id}" ${m==='text'?'maxlength="80"':m==='date'?'type="date"':`inputmode="${m}"`} value="${esc(v)}" placeholder="${esc(ph)}"></div>`;

// son : quelques bips, sans fichier
let ac;const snd=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}};
function beep(n=1,f=880){try{navigator.vibrate?.(n>2?[300,120,300]:120)}catch{}if(!ac)return;for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.26;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)}}
let wl=null;const awake=async on=>{try{if(on)wl=await navigator.wakeLock?.request('screen');else{await wl?.release();wl=null}}catch{}};
// minuteurs : ils survivent à un rechargement
function timer(l,sec,k){snd();const id=k||'t'+Date.now();S.timers[id]={l,end:Date.now()+sec*1000,s:sec};save('timers');bars()}
A.tstop=v=>{delete S.timers[v];save('timers');bars()};A.tadd=v=>{const t=S.timers[v];if(t){t.end=Math.max(Date.now(),t.end)+60000;t.rang=0;save('timers');bars()}};
A.timer=v=>{const i=v.indexOf('|');timer(v.slice(i+1),+v.slice(0,i));toast('Minuteur lancé.')};
function bars(){
  const T=Object.entries(S.timers).sort((a,b)=>a[1].end-b[1].end);let ch=0;
  for(const [id,t] of T){if(t.end<=Date.now()&&!t.rang){t.rang=1;ch=1;if(Date.now()-t.end<60000)beep(id==='rest'?2:5)}if(Date.now()-t.end>(id==='rest'?8000:9e5)){delete S.timers[id];ch=1}}
  if(ch)save('timers');
  const h=Object.entries(S.timers).sort((a,b)=>a[1].end-b[1].end).slice(0,4).map(([id,t])=>{const s=Math.ceil((t.end-Date.now())/1000);return`<div class="tb ${s<=0?'fin':''}"><b>${s>0?hms(s):'Fini'}</b><span>${esc(t.l)}</span>${s>0&&id==='rest'?'<button data-a="tadd" data-v="rest">+1 min</button>':''}<button data-a="tstop" data-v="${esc(id)}">${s>0?'Arrêter':'OK'}</button></div>`}).join('');
  const el=full.open&&$('#tbs')?$('#tbs'):$('#bars'),o=el.id==='tbs'?$('#bars'):null;if(el.innerHTML!==h)el.innerHTML=h;if(o&&o.innerHTML)o.innerHTML=''}
setInterval(()=>{if(ready)bars()},500);

// ---------- Claude dans l'appli
async function ask(prompt,file){
  if(!ai){toast('Claude n’est pas disponible ici. Ouvre l’appli depuis claude.ai.');return null}
  if(busy)return null;busy=true;toast('Claude réfléchit…');
  try{return await ai.json(prompt,file?{images:[await small(file)]}:{})}
  catch(e){toast(aiErr(e));return null}finally{busy=false}}
const aiErr=e=>e?.code==='rate_limited'?'Limite Claude atteinte, réessaie plus tard.':e?.code==='not_granted'?'Tu as refusé l’accès à Claude pour cette appli.':'Claude n’a pas pu répondre. Réessaie.';
const small=(f,mx=1400)=>new Promise((ok,no)=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(Error('image')),'image/jpeg',.85)};i.onerror=()=>no(Error('image'));i.src=u});
const js1={};const lib=f=>js1[f]=js1[f]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{delete js1[f];no(Error(f))};document.head.append(s)});

// ---------- graphiques
function chart(P,u,dec,goal){
  const w=Math.min(innerWidth-32,innerWidth>=820?480:900),h=200,x0=46,ys=P.map(p=>p[1]).concat(goal?[goal]:[]);let a=Math.min(...ys),b=Math.max(...ys);const pad=Math.max((b-a)*.15,.5);a-=pad;b+=pad;
  const t0=+day(P[0][0]),t1=+day(P.at(-1)[0]),X=d=>x0+(+day(d)-t0)/((t1-t0)||1)*(w-x0-12),Y=v=>12+(b-v)/(b-a)*(h-40);
  const avg=P.map(([d],i)=>{const l=P.filter(([e],j)=>j<=i&&day(d)-day(e)<7*864e5);return[d,l.reduce((s,x)=>s+x[1],0)/l.length]});
  return`<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="De ${nf(P[0][1],dec)} à ${nf(P.at(-1)[1],dec)} ${u}">${[a+pad,(a+b)/2,b-pad].map(v=>`<path d="M${x0} ${Y(v)}H${w}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}">${nf(v,dec)}</text>`).join('')}<defs><linearGradient id="gr" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M${X(avg[0][0])} ${h-28}L${avg.map(p=>X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("L")}L${X(avg.at(-1)[0])} ${h-28}Z" fill="url(#gr)"/>${goal?`<path d="M${x0} ${Y(goal)}H${w}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 5"/>`:''}${P.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="var(--mute)" opacity=".55"><title>${dC(p[0])} : ${nf(p[1],dec)} ${u}</title></circle>`).join('')}<polyline fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${avg.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')}"/><text x="${x0}" y="${h-4}">${dC(P[0][0])}</text><text x="${w-4}" y="${h-4}" text-anchor="end">${dC(P.at(-1)[0])}</text></svg>`}
const hbars=(L,f=n1,c)=>{const m=Math.max(...L.map(x=>x[1]),.001);return`<div class="hc">${L.map(([t,v,k])=>`<div><span>${v?f(v):''}</span><i style="height:${Math.max(4,v/m*100)}px;background:${v?k||c||'var(--ink)':'var(--card2)'}"></i>${t}</div>`).join('')}</div>`};
