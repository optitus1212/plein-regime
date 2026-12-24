// Calculs purs : objectifs, semaine de repas, courses, batch cooking, sport.
const SLOTS={pdj:'Petit-déjeuner',dej:'Déjeuner',col:'Collation',din:'Dîner'};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const addDays=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());

// grossesse et après : semaine d'aménorrhée (terme = 41 SA), trimestre, ou semaines depuis l'accouchement
function mamE(p,d=today()){const m=p?.mam;if(!m)return null;if(m.t==='enc'){const j=287-Math.round((day(m.terme)-day(d))/864e5),sa=Math.max(1,Math.floor(j/7));return{t:'enc',j,sa,jr:((j%7)+7)%7,tri:sa<15?1:sa<28?2:3,ok:!!m.ok}}
  const s=Math.max(0,Math.floor((day(d)-day(m.d))/6048e5));return{t:'post',s,ph:!m.visite?0:!m.peri?1:2,cesa:m.v==='cesa',allait:!!m.allait}}
// aliments écartés pendant la grossesse, et précautions à rappeler sur la recette
const ENC0={chevre:'fromage à croûte',reblochon:'fromage au lait cru',camembert:'fromage à croûte',bleu:'fromage bleu',jcru:'charcuterie crue',chorizo:'charcuterie crue',sfume:'poisson fumé',surimi:'produit de la mer prêt à manger',tofu:'produit au soja',soja:'produit au soja',tempeh:'produit au soja',soyalait:'produit au soja'};
const encNon=r=>{const x=r.ing.find(([i])=>ENC0[i]);return x?ENC0[x[0]]:''};
function targets(p0){
  const M=mamE(p0),p=M?.t==='enc'&&p0.mam.p0?{...p0,poids:p0.mam.p0}:p0;
  const bmr=10*p.poids+6.25*p.taille-5*p.age+(p.sexe==='h'?5:-161);
  const job={assis:1.35,debout:1.5,physique:1.65}[p.travail];
  const tdee=bmr*job+(p.muscu*250+p.km*p.poids)/7;
  const bmi=p.poids/(p.taille/100)**2;
  let goal=p.but,note='',pp=0,kk=0;
  if(M){if(M.t==='enc'){goal='maintien';kk=[70,260,500][M.tri-1];pp=[1,9,28][M.tri-1];note='Grossesse : pas de régime, les besoins augmentent au fil des trimestres.'}else{if(M.allait||!M.ph||M.s<8)goal=goal==='prise'?goal:'maintien';if(M.allait){kk=500;pp=M.s<26?19:13}note=goal==='maintien'?'Après l’accouchement : on récupère d’abord, la perte de poids attendra.':''}}
  if(p.age<18&&goal!=='maintien'){goal='maintien';note='Avant 18 ans, l’appli reste sur le maintien : vois un professionnel de santé pour un objectif de poids.'}
  else if(goal==='perte'&&bmi<18.5){goal='maintien';note='Ton poids est déjà bas pour ta taille : l’appli reste sur le maintien.'}
  let kcal=tdee*{perte:{doux:.9,vif:.8}[p.rythme]||.85,maintien:1,prise:1.1}[goal]+(M?kk:p.ajust||0);
  if(goal==='perte')kcal=Math.max(kcal,bmr,p.sexe==='h'?1500:1200);
  if(p.kcalPerso&&!M)kcal=Math.max(p.kcalPerso,p.sexe==='h'?1500:1200);
  kcal=Math.round(kcal/10)*10;
  const ref=Math.min(p.poids,27*(p.taille/100)**2);
  const P=Math.round(ref*{perte:2,maintien:1.7,prise:1.8}[goal])+pp,F=Math.round(Math.max(ref*.8,kcal*.27/9));
  return{kcal,P,F,C:Math.max(80,Math.round((kcal-P*4-F*9)/4)),bmr:Math.round(bmr),tdee:Math.round(tdee),goal,note};
}
// kcal en plus ou en moins ce jour-là selon les séances prévues (moyenne nulle sur la semaine)
const loadOf=(p,sc,i)=>(sc.m.includes(i)?250:0)+(sc.r.includes(i)?(p.km/Math.max(1,sc.r.length))*p.poids*(i===6&&sc.r.length>2?1.4:.9):0);
function dayDelta(p,sc,i){if(!sc||p.cycle===false)return 0;const l=Array.from({length:7},(_,j)=>loadOf(p,sc,j)),a=l.reduce((x,y)=>x+y,0)/7;return Math.round(clamp((l[i]-a)*.6,-220,220)/10)*10}
const dayT=(p,sc,i)=>{const t=targets(p),d=dayDelta(p,sc,i);return{...t,kcal:t.kcal+d,C:Math.max(60,t.C+Math.round(d/4)),delta:d}};
const mac=(ings)=>{let k=0,p=0,c=0,f=0;for(const [id,g] of ings){const x=FOOD[id];if(!x)continue;k+=x[2]*g/100;p+=x[3]*g/100;c+=x[4]*g/100;f+=x[5]*g/100}return{k,p,c,f}};
const roundG=(id,g)=>{const pc=FOOD[id][8];if(pc&&id!=='compote')return Math.max(1,Math.round(g/pc))*pc;return g<15?Math.max(1,Math.round(g)):Math.round(g/5)*5};
function parts(r){ if(r._p)return r._p; const o={p:[0,0,0],c:[0,0,0],f:[0,0,0],v:[0,0,0]};
  for(const [id,q,g] of r.ing)for(let i=0;i<3;i++)o[g][i]+=FOOD[id][3+i]*q/100;
  Object.defineProperty(r,'_p',{value:o});return o}
// multiplicateurs (protéines, glucides, lipides) les plus proches de la cible, bornés
function fit(rs,T,lo=.45,hi=2.3){
  const w=[4*1.6,4,9],G=['p','c','f'],M=G.map(()=>[0,0,0]),fix=[0,0,0];
  for(const r of rs){const o=parts(r);for(let i=0;i<3;i++){fix[i]+=o.v[i];G.forEach((g,j)=>M[j][i]+=o[g][i])}}
  const k=[1,1,1];
  for(let n=0;n<14;n++)for(let j=0;j<3;j++){let a=0,b=0;for(let i=0;i<3;i++){const rest=T[i]-fix[i]-M.reduce((s,m,q)=>q===j?s:s+m[i]*k[q],0);a+=w[i]*w[i]*M[j][i]*rest;b+=(w[i]*M[j][i])**2}k[j]=b?clamp(a/b,lo,hi):1}
  return k}
const scale=(r,k)=>r.ing.map(([id,q,g])=>[id,roundG(id,q*(g==='v'?1:k['pcf'.indexOf(g)]))]);

function usable(r,p){
  const av=new Set(p.eviter||[]);
  if(r.ing.some(([id])=>FOOD[id][9].split(' ').some(t=>av.has(t))))return false;
  if((p.non||[]).includes(r.id)||p.gout?.pas?.includes(r.id))return false;
  if(p.gout?.no?.length&&r.ing.some(([id])=>p.gout.no.includes(id)))return false;
  if(p.mam?.t==='enc'&&encNon(r))return false;
  return Object.keys(r.cook).some(c=>c==='fr'||p.app.includes(c))}
function groups(mode,rep=4){
  const g=[],c1=(slot,days,s=0)=>g.push({type:slot==='dej'||slot==='din'?'plat':slot,cells:days.map(d=>[d,slot]),s});
  // rep : nombre de fois où un même plat peut revenir ; on alterne pour ne pas le servir deux jours de suite
  const c=(slot,days,s=0)=>{const n=Math.ceil(days.length/rep);if((slot==='dej'||slot==='din')&&n>1)for(let i=0;i<n;i++)c1(slot,days.filter((_,j)=>j%n===i),s);else c1(slot,days,s)};
  if(mode==='batch1'){c('dej',[0,2,4,6]);c('dej',[1,3,5]);c('din',[0,2,4,6]);c('din',[1,3,5])}
  else if(mode==='batch2'){c('dej',[0,1,2,3]);c('din',[0,1,2,3]);c('dej',[4,5,6],4);c('din',[4,5,6],4)}
  else{c('dej',[0]);for(let d=0;d<7;d++)g.push({type:'plat',s:d,cells:d<6?[[d,'din'],[d+1,'dej']]:[[d,'din']]})}
  c('pdj',[0,1,2,3]);c('pdj',[4,5,6]);c('col',[0,2,4,6]);c('col',[1,3,5]);
  return g}
// une recette convient à un groupe si chaque portion tient au frigo ou se congèle
const keeps=(r,g)=>g.type!=='plat'||g.cells.every(([d])=>d-g.s<r.frigo||r.congel);

// Enseignes comparées, et leur niveau de prix : écart sur les mêmes articles relevés dans plusieurs enseignes (octobre 2025 à décembre 2026)
const MAGS=['Leclerc','Carrefour','Lidl','Auchan','Intermarché','Super U','Aldi','Monoprix','Franprix'];
const NIV={Leclerc:.9,Lidl:.9,Aldi:.89,'Intermarché':.99,Auchan:1,Carrefour:1.02,'Super U':1.05,Monoprix:1.13,Franprix:1.25};
const quart=a=>{const b=[...a].sort((x,y)=>x-y),i=(b.length-1)*.25,k=Math.floor(i);return b[k]+(i-k)*((b[k+1]??b[k])-b[k])};
// prix au kilo d'un ingrédient dans une enseigne : le tien, sinon les relevés, sinon une estimation
function prixChez(id,m,ctx){const own=ctx.px?.[m]?.[id];if(own)return{v:own.v,src:'perso',d:own.d};
  const b=PRICE[id][2][m],f=ctx.op?.p?.[id]?.[m]||[],d=f.reduce((a,x)=>x[1]>a?x[1]:a,b?.[2]||'');
  if(f.length>=3)return{v:quart(f.map(x=>x[0])),src:'rel',n:f.length,d};
  if(b||f.length)return{v:quart([...Array(b?Math.min(4,b[1]):0).fill(b?.[0]),...f.map(x=>x[0])]),src:'rel',n:(b?.[1]||0)+f.length,d};
  return{v:PRICE[id][0]*(NIV[m]||1),src:'est'}}
function price(id,ctx){const m=ctx.profile.magasin;if(MAGS.includes(m)){const c=ctx._pc||(ctx._pc={});return c[m+id]||(c[m+id]=prixChez(id,m,ctx))}
  const u=ctx.prices[id],p=PRICE[id];return u?{v:u,src:'perso'}:{v:p[0],src:p[1]<4?'est':'fr'}}
function solve(plan,ctx){
  const T=targets(ctx.profile),t=[T.P,T.C*.95,T.F],D=Array.from({length:7},()=>({})),G=groups(plan.mode,plan.rep);
  G.forEach((g,i)=>g.cells.forEach(([d,s])=>D[d][s]=plan.skip?.[d+'|'+s]?null:ctx.byId[plan.ids[i]]||null));
  const all=D.flatMap(d=>Object.values(d)).filter(Boolean),k=fit(all,t.map(x=>x*7));
  const w0=(day(plan.start).getDay()+6)%7,days=D.map((d,di)=>{const dl=ctx.sched?dayDelta(ctx.profile,ctx.sched,(w0+di)%7)/4*.95:0,o={},main=[d.dej,d.din].filter(Boolean);
    for(const s of['dej','din'])if(d[s])o[s]={r:d[s],ing:scale(d[s],k)};
    const m=mac(Object.values(o).flatMap(x=>x.ing)),side=['pdj','col'].filter(s=>d[s]);
    const k2=fit(side.map(s=>d[s]),[t[0]-m.p,t[1]+dl-m.c,t[2]-m.f]);
    for(const s of side)o[s]={r:d[s],ing:scale(d[s],k2)};
    for(const s in o)o[s].m=mac(o[s].ing);
    return{meals:o,m:mac(Object.values(o).flatMap(x=>x.ing))}});
  return{T,G,days,dT:D.map((_,i)=>ctx.sched?dayT(ctx.profile,ctx.sched,(w0+i)%7):T)}}
function shopping(sol,plan,ctx){
  const need={},P=ctx.profile.pers||1;
  sol.days.forEach((d,i)=>{const log=ctx.days[addDays(plan.start,i)];for(const s in d.meals){if(log?.meals?.[s])continue;for(const [id,g] of d.meals[s].ing)need[id]=(need[id]||0)+g*P}});
  let caisse=0,conso=0;
  const rows=Object.entries(need).map(([id,g])=>{const f=FOOD[id],have=ctx.pantry[id]||0,buy=Math.max(0,g-have),net=f[6]*f[7],n=buy>net*.02?Math.ceil(buy/net-.03):0,pr=price(id,ctx),cost=n*f[6]/1000*pr.v;
    caisse+=cost;conso+=g/f[7]/1000*pr.v;return{id,need:g,have,n,pack:f[6],cost,pr,left:Math.max(0,have+n*net-g)}});
  return{rows,caisse,conso}}
function score(plan,ctx){
  const s=solve(plan,ctx),c=shopping(s,plan,{...ctx,days:{}}),T=s.T;let e=0;
  s.days.forEach((d,i)=>e+=Math.abs(d.m.k-s.dT[i].kcal)/T.kcal*100+Math.max(0,T.P-d.m.p)/T.P*150+Math.abs(d.m.f-T.F)/T.F*18);
  for(const x of new Set(plan.ids))if(ctx.favs?.[x])e-=9;
  const go=ctx._go||(ctx._go=goutS(ctx.profile));let gx=0;if(go)plan.ids.forEach(x=>{gx+=go(ctx.byId[x])});
  return e/7-gx/1.6+Math.max(0,c.caisse-ctx.profile.budget)*2+c.caisse*.12}
// ce que la personne aime : plats choisis, cuisines préférées, ingrédients en commun
function goutS(p){const g=p.gout;if(!g||!(g.aime?.length||g.cui?.length))return null;const A=new Set(g.aime||[]),f={};for(const id of A){const r=R.find(x=>x.id===id);if(r)for(const [i] of r.ing)if(!['oignon','ail','huile','citron','persil','beurre'].includes(i))f[i]=(f[i]||0)+1}const c={};return r=>{if(!r)return 0;if(r.id in c)return c[r.id];let v=A.has(r.id)?10:0;v+=Math.min(6,r.ing.reduce((a,[i])=>a+(f[i]||0),0)*1.2);if(typeof CAT!=='undefined'&&g.cui?.some(k=>CAT[k]?.[2](r)))v+=6;return c[r.id]=r.slot==='plat'?v:v*.6}}
function makePlan(mode,start,ctx,rnd=Math.random,lock=[]){
  const rep=ctx.profile.rep||3,A=new Set(ctx.profile.gout?.aime||[]),G=groups(mode,rep),pool=G.map(g=>ctx.recipes.filter(r=>r.slot===g.type&&usable(r,ctx.profile)&&keeps(r,g)&&(g.cells.length<2||mode!=='jour'||g.type!=='plat'||r.frigo>=2)));
  const miss=G.findIndex((g,i)=>!pool[i].length);if(miss>=0)return{err:'Aucune recette ne convient pour : '+({plat:'les plats',pdj:'le petit-déjeuner',col:'la collation'})[G[miss].type]+'. Retire un filtre ou ajoute un appareil dans les réglages.'};
  // jusqu'à la moitié des plats viennent de ceux qui ont été choisis, tirés au sort d'une semaine à l'autre
  if(A.size){lock=[...lock];let n=Math.ceil(G.filter(g=>g.type==='plat').length/2);const L=[...A].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);for(const id of L){if(!n)break;if(lock.includes(id))continue;const i=G.map((g,j)=>[rnd(),j]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).find(j=>!lock[j]&&G[j].type==='plat'&&pool[j].some(r=>r.id===id));if(i!==undefined){lock[i]=id;n--}}}
  const pick=(i,ids)=>{if(lock[i]&&pool[i].some(r=>r.id===lock[i]))return lock[i];const used=new Set;ids.forEach((x,j)=>{if(j!==i&&G[j].type===G[i].type)used.add(x)});lock.forEach((x,j)=>{if(x&&j!==i)used.add(x)});const fr=pool[i].filter(r=>!used.has(r.id));let l=fr.length?fr:pool[i];if(A.size&&rnd()<.4){const q=l.filter(r=>A.has(r.id));if(q.length)l=q}return l[Math.floor(rnd()*l.length)].id};
  let best=null,bs=1e9;
  const N=260,H=420;
  for(let a=0;a<N;a++){const ids=[];G.forEach((g,i)=>ids[i]=pick(i,ids));const p={mode,rep,start,ids},s=score(p,ctx);if(s<bs){bs=s;best=p}}
  for(let a=0;a<H*3;a++){const i=Math.floor(rnd()*G.length),ids=[...best.ids];ids[i]=pick(i,ids);const p={mode,rep,start,ids},s=score(p,ctx);if(s<bs){bs=s;best=p}}
  return best}
function swaps(plan,gi,ctx){const G=groups(plan.mode,plan.rep),g=G[gi];
  return ctx.recipes.filter(r=>r.slot===g.type&&usable(r,ctx.profile)&&keeps(r,g)&&r.id!==plan.ids[gi]&&!(plan.mode==='jour'&&g.cells.length>1&&g.type==='plat'&&r.frigo<2)&&!plan.ids.some((x,j)=>x===r.id&&G[j].type===g.type))
   .map(r=>{const p={...plan,ids:plan.ids.map((x,j)=>j===gi?r.id:x)};const s=solve(p,ctx),c=shopping(s,p,{...ctx,days:{}});return{r,p,s:score(p,ctx),caisse:c.caisse,m:(s.days[g.cells[0][0]].meals[g.cells[0][1]]||Object.values(s.days[g.cells.at(-1)[0]].meals)[0]).m}}).sort((a,b)=>a.s-b.s)}

// Batch cooking : une seule personne prépare, les appareils cuisent en parallèle.
const CAP={af:3,mo:2,fo:8,tm:4,pl:6,fr:99};
function batch(plan,sol,ctx){
  const by={};sol.G.forEach((g,i)=>{if(g.type!=='plat'||plan.mode==='jour')return;const r=ctx.byId[plan.ids[i]];if(r){const cells=g.cells.filter(([d,s])=>sol.days[d].meals[s]),P=ctx.profile.pers||1;if(cells.length)(by[g.s]=by[g.s]||[]).push({r,g:{...g,cells},n:cells.length*P,ings:cells.flatMap(([d,s])=>Array(P).fill(sol.days[d].meals[s].ing))})}});
  return Object.entries(by).map(([s,items])=>{
    const opts=items.map(it=>Object.keys(it.r.cook).filter(c=>c==='fr'||ctx.profile.app.includes(c)));let best=null;
    const run=ch=>{const free={};let me=0;const st=items.map((it,i)=>({it,dev:ch[i],min:it.r.cook[ch[i]][0]*Math.ceil(it.n/CAP[ch[i]])})).sort((a,b)=>b.min-a.min).map(x=>{const prep=x.it.r.prep+3*(x.it.n-1),a=me;me+=prep;const c=Math.max(me,free[x.dev]||0);free[x.dev]=c+x.min;return{...x,a,prep,c,end:c+x.min}});return{st,total:Math.max(me,...st.map(x=>x.end))+10}};
    const rec=(i,ch)=>{if(i===items.length){const o=run(ch);if(!best||o.total<best.total)best=o;return}for(const c of opts[i])rec(i+1,[...ch,c])};rec(0,[]);
    const dry={};for(const it of items)for(const l of it.ings)for(const [id,g] of l)if(['riz','pates','patescomp','semoule','quinoa'].includes(id))dry[id]=(dry[id]||0)+g;
    return{s:+s,date:addDays(plan.start,+s),dry,...best}})}

// Sport
const e1rm=(kg,r)=>kg*(1+Math.min(r,12)/30);
const riegel=(km,sec,to)=>sec*(to/km)**1.06;
const hms=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+' h '+String(m).padStart(2,'0'):m+':'+x};
const parseT=t=>{const a=String(t).trim().split(/[:h ]+/).filter(Boolean).map(Number);if(!a.length||a.some(isNaN))return 0;return a.length===3?a[0]*3600+a[1]*60+a[2]:a.length===2?a[0]*60+a[1]:a[0]*60};
function gpx(text){
  const x=new DOMParser().parseFromString(text,'text/xml'),pt=[...x.getElementsByTagNameNS('*','trkpt')];if(pt.length<2)throw Error('Aucun tracé dans ce fichier.');
  let km=0,up=0,t0,t1,pe=null;const rad=Math.PI/180;
  pt.forEach((p,i)=>{const la=+p.getAttribute('lat'),lo=+p.getAttribute('lon'),e=parseFloat(p.getElementsByTagNameNS('*','ele')[0]?.textContent),t=Date.parse(p.getElementsByTagNameNS('*','time')[0]?.textContent);
    if(t){t0=t0||t;t1=t}
    if(i){const a=pt[i-1],l2=+a.getAttribute('lat'),o2=+a.getAttribute('lon'),h=Math.sin((la-l2)*rad/2)**2+Math.cos(la*rad)*Math.cos(l2*rad)*Math.sin((lo-o2)*rad/2)**2;km+=12742*Math.asin(Math.sqrt(h))}
    if(!isNaN(e)){if(pe===null)pe=e;else if(Math.abs(e-pe)>=3){if(e>pe)up+=e-pe;pe=e}}});
  return{...trace(pt),km:Math.round(km*100)/100,sec:t0?Math.round((t1-t0)/1000):0,up:Math.round(up),date:t0?iso(new Date(t0)):null}}
// dépense réelle estimée : apports notés moins variation de poids (7 700 kcal par kg)
function realTdee(days){
  const k=Object.keys(days).sort().slice(-28),w=k.filter(d=>days[d].weight).map(d=>[(day(d)-day(k[0]))/864e5,days[d].weight]);
  const full=k.filter(d=>eaten(days[d]).k>800);
  if(w.length<6||w.at(-1)[0]-w[0][0]<13||full.length<12)return null;
  const mx=w.reduce((s,a)=>s+a[0],0)/w.length,my=w.reduce((s,a)=>s+a[1],0)/w.length,sl=w.reduce((s,a)=>s+(a[0]-mx)*(a[1]-my),0)/w.reduce((s,a)=>s+(a[0]-mx)**2,0);
  return{tdee:full.reduce((s,d)=>s+eaten(days[d]).k,0)/full.length-sl*7700,week:sl*7,n:full.length}}
const eaten=d=>{const o={k:0,p:0,c:0,f:0};for(const x of[...Object.values(d?.meals||{}),...(d?.extra||[])])for(const m in o)o[m]+=+x[m]||0;return o};

// tracé réduit à 160 points, temps de chaque kilomètre, fréquence cardiaque moyenne
function trace(pt){const rad=Math.PI/180,P=pt.map(p=>[+p.getAttribute('lat'),+p.getAttribute('lon'),Date.parse(p.getElementsByTagNameNS('*','time')[0]?.textContent)||0]),k=Math.max(1,Math.ceil(P.length/160));
  let d=0,nx=1,last=P[0][2],sp=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],h=Math.sin((b[0]-a[0])*rad/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2;d+=12742*Math.asin(Math.sqrt(h));if(d>=nx&&b[2]){sp.push(Math.round((b[2]-last)/1000));last=b[2];nx=Math.floor(d)+1}}
  const hr=pt.map(p=>+p.getElementsByTagNameNS('*','hr')[0]?.textContent).filter(x=>x>40&&x<230);
  return{tr:P.filter((_,i)=>i%k===0).map(p=>[Math.round(p[0]*1e5)/1e5,Math.round(p[1]*1e5)/1e5]),sp:sp.slice(0,60),hr:hr.length?Math.round(hr.reduce((a,b)=>a+b,0)/hr.length):0}}
// ce qui comble le mieux ce qu'il reste à manger aujourd'hui
function fillLeft(L,ctx,slot){return ctx.recipes.filter(r=>usable(r,ctx.profile)&&(!slot||r.slot===slot)).map(r=>{const k=fit([r],[Math.max(5,L.p),Math.max(5,L.c),Math.max(2,L.f)],.5,1.8),ing=scale(r,k),m=mac(ing);return{r,ing,m,s:Math.abs(m.k-L.k)+Math.abs(m.p-L.p)*5+Math.abs(m.f-L.f)*4}}).sort((a,b)=>a.s-b.s)}
