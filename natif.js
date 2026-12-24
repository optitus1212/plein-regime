// Fonctions propres à l'appli Android : course GPS, rappels, Health Connect, widget, scan en ligne, envoi à Claude
const info=()=>{try{return JSON.parse(N.info())}catch{return{}}};
MAIN.push('phone');S.phone=null;
const PH0={voix:true,auto:true,rem:false,h:{pdj:'08:00',dej:'12:30',col:'16:30',din:'19:30',sport:'18:00',poids:'07:30'},on:{pdj:true,dej:true,col:true,din:true,sport:true,poids:true,frigo:true,batch:true}};
const ph=()=>{const p=S.phone||{};return{...PH0,...p,h:{...PH0.h,...p.h},on:{...PH0.on,...p.on}}},setPh=o=>{S.phone={...ph(),...o};save('phone')};
// barre d'état du téléphone : icônes blanches sur une photo, foncées sur fond clair
let bar0='';function barre(){const c=document.documentElement.classList.contains('clair'),h=main.querySelector('.hero:not(.m3)'),k=(c&&!h)+'|'+c;if(k!==bar0){bar0=k;try{N.barre(c&&!h,c)}catch{}}}
new MutationObserver(()=>barre()).observe(main,{childList:true});
const EV={},when=(k,f)=>EV[k]=f;
window.nat={
  on(k,j){let o={};try{o=JSON.parse(j)}catch{}const f=EV[k];if(/^(net|coeur):/.test(k))delete EV[k];f?.(o)},
  inset(t,b){const s=document.documentElement.style;s.setProperty('--st',t+'px');s.setProperty('--sb',b+'px')},
  back(){if(!ready)return false;if(tuN>=0){A.tustop();return true}if(dlg.open){dlg.close();return true}if(full.open){ui.gps?A.gcache():A.fclose();return true}if(S.profile&&!(ui.tab==='repas'&&ui.sub==='accueil')){A.tab('repas');return true}return false},
  go(v){if(!ready||!S.profile){nat.wait=v;return}if(v==='log'){ui.tab='jour';ui.date=today();render();A.log()}else if(v==='scan'){ui.date=today();ui.slot=slotNow();A.scan();A.camon()}else if(v==='run')A.gps();else if(v==='encours')A.gvoir();else if(v==='poids'){A.tab('jour');A.weigh()}else if(V[v]||v==='sport')A.tab(v);else A.tab('jour')}};

// ---------- après chaque enregistrement : widget, rappels, minuteurs, Health Connect
const put0=put,dirtyD=new Set();
put=function(path,v){put0(path,v);if(path==='timers')N.timers(JSON.stringify(Object.entries(S.timers).filter(x=>!x[1].rang).map(([id,t])=>({id,l:t.l,end:t.end}))));const m=/^lists\/days\/(.+)$/.exec(path);if(m)dirtyD.add(m[1]);clearTimeout(put.t);put.t=setTimeout(after,900)};
function after(){if(!ready||!S.profile)return;for(const d of dirtyD)hcDay(d);dirtyD.clear();try{widget();rappels()}catch(e){console.error(e)}}
const SL=Object.keys(SLOTS);
function hcDay(d){if(!info().sante)return;const L=S.days[d];if(!L||d>today())return;const m={};for(const k of SL){const x=[...(L.meals?.[k]?[L.meals[k]]:[]),...(L.extra||[]).filter(e=>(e.slot||'col')===k)];if(!x.length)continue;const s=f=>x.reduce((a,e)=>a+(+e[f]||0),0);m[k]={n:x.map(e=>e.n).join(', ').slice(0,120),k:s('k'),p:s('p'),c:s('c'),f:s('f')}}
  N.hcDay(JSON.stringify({d,w:L.wsrc?0:L.weight||0,water:L.water||0,meals:m}))}
const planOf=()=>S.plan?solve(S.plan,ctx()):null;
function widget(){const d=today(),T=tgt(d),e=eaten(S.days[d]),s=planOf(),pd=s&&planDay(d,s),l=T.kcal-e.k,nx=pd&&SL.filter(k=>pd.meals[k]&&!S.days[d]?.meals?.[k]);const n=nx?.find(k=>SL.indexOf(k)>=SL.indexOf(slotNow()))||nx?.[0];
  N.widget(JSON.stringify({d,k:nf(Math.abs(l))+' kcal',t:l>=0?`à manger, dont ${nf(Math.max(0,T.P-e.p))} g de protéines`:'au-dessus de ton objectif',m:n?SLOTS[n]+' : '+pd.meals[n].r.name:'Tous tes repas sont notés'}))}
const at=(d,h)=>{const [a,b]=h.split(':').map(Number),x=day(d);x.setHours(a,b,0,0);return+x};
function listR(){const p=ph(),o=[],now=Date.now();if(!p.rem)return o;const s=planOf(),c=ctx(),add=(d,h,k,ti,b,go)=>{const t=at(d,h);if(t>now)o.push({t,k,ti,b,go})};
  for(let i=0;i<7;i++){const d=addDays(today(),i),pd=s&&planDay(d,s),P=planned(d);
    for(const k of SL){const m=pd?.meals[k];if(p.on[k]&&m&&!S.days[d]?.meals?.[k])add(d,p.h[k],k,`${SLOTS[k]} : ${m.r.name}`,`${nf(m.m.k)} kcal, ${nf(m.m.p)} g de protéines, ${tmin(m.r)} min`,'jour')}
    if(p.on.sport){const x=[P.m&&!P.md.length?P.m.n:'',P.r&&!P.r.done&&!P.rd.length?P.r.s.n:''].filter(Boolean);if(x.length)add(d,p.h.sport,'sport','Séance du jour',x.join(', puis '),'sport')}
    if(p.on.poids&&[0,2,5].includes(wd(d))&&!S.days[d]?.weight)add(d,p.h.poids,'poids','Pesée du matin','À jeun, avant le petit-déjeuner. Trois pesées par semaine suffisent.','poids')}
  if(s)for(const b of batch(S.plan,s,c)){if(p.on.batch)add(b.date,'10:00','batch','Batch cooking aujourd’hui',`Environ ${b.total} min pour ${b.st.reduce((a,x)=>a+x.it.n,0)} portions`,'repas');
    if(p.on.frigo)for(const x of b.st)for(const [i,k] of x.it.g.cells.filter(([i])=>i-b.s>=x.it.r.frigo))add(addDays(S.plan.start,i-1),'20:30','frigo','Sors une boîte du congélateur',`${x.it.r.name}, pour demain ${k==='dej'?'midi':'soir'}. Mets-la au frigo.`,'repas')}
  return o.sort((a,b)=>a.t-b.t).slice(0,80)}
const rappels=()=>N.reminders(JSON.stringify(listR()));

// ---------- Health Connect : pas, sommeil et poids arrivent seuls
let hcT=0;const hcSync=f=>{if(info().sante&&(f||Date.now()-hcT>3e5)){hcT=Date.now();N.hcRead(14)}};
when('jours',o=>{if(!S.profile)return;let n=0,last='';for(const d in o){if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today())continue;const x=o[d],L=S.days[d]||{},c={};if(x.steps&&x.steps!==L.steps)c.steps=clamp(Math.round(x.steps),0,99999);if(x.sleep&&!L.sleep)c.sleep=x.sleep;if(x.weight>=35&&x.weight<=250&&(!L.weight||L.wsrc)&&x.weight!==L.weight){c.weight=x.weight;c.wsrc=1}
    if(!Object.keys(c).length)continue;Object.assign(dayOf(d),c);put0('lists/days/'+d,S.days[d]);n++;if(c.weight&&d>last)last=d}
  if(last&&!Object.keys(S.days).some(d=>d>last&&S.days[d].weight)){S.profile.poids=S.days[last].weight;save('profile')}if(n&&!dlg.open&&!full.open&&!main.contains(document.activeElement))render();if(n)after()});
{const w=A.weight;A.weight=()=>{const L=S.days[ui.date];if(L)delete L.wsrc;w()}}
when('resume',()=>{hcSync();gpill();if(ready&&S.profile)after()});
when('sante',o=>{if(o.n){toast('Health Connect est relié.');hcSync(1)}else toast('Aucun accès donné. Tu peux recommencer dans les réglages.');if(dlg.open)A.phone();else render()});
when('notif',o=>{if(o.ok){setPh({rem:true});toast('Rappels activés.')}else toast('Android bloque les notifications de l’appli. Ouvre les réglages du téléphone pour les autoriser.');if(dlg.open)A.phone();else render()});
when('camera',o=>toast(o.ok?'Caméra autorisée. Appuie encore une fois.':'Sans la caméra, tape les chiffres du code.'));

// ---------- réglages du téléphone
A.phone=()=>{const p=ph(),n=info(),R={pdj:'Petit-déjeuner',dej:'Déjeuner',col:'Collation',din:'Dîner',sport:'Séance de sport',poids:'Pesée, 3 fois par semaine',frigo:'Boîte à sortir du congélateur, la veille',batch:'Jour de batch cooking'},on=p.rem&&n.notif;
  sheet(`<h2>Téléphone</h2><h3 style="margin-top:0">Santé</h3>${!n.hc?'<p>Health Connect est intégré à partir d’Android 14. Ton téléphone utilise une version plus ancienne : pas, sommeil et poids restent à noter à la main.</p>':`<p>${n.sante?`Health Connect est relié (${n.sante} accès sur 10). Tes pas, ton sommeil et ton poids arrivent seuls. Tes repas, ton eau et tes courses y sont enregistrés.`:'Relie Health Connect pour recevoir tes pas, ton sommeil, ton poids et le cardio de ta montre.'}</p><div class="row">${btn('sante',n.sante?'Modifier les accès':'Relier Health Connect','',n.sante?'':'p')}${n.sante?btn('santeok','Actualiser'):''}</div>`}
  <h3>Rappels</h3>${on?`<ul class="l">${Object.entries(R).map(([k,t])=>`<li><div class="g">${t}</div>${p.h[k]&&p.on[k]?`<input type="time" aria-label="Heure, ${t}" id="h-${k}" data-c="remh" value="${p.h[k]}" style="width:112px">`:''}${ck('remon',k,p.on[k],'Rappel, '+t)}</li>`).join('')}</ul><p><small>${listR().length?`Prochain rappel : ${dl(iso(new Date(listR()[0].t)),{weekday:'long'})} à ${new Date(listR()[0].t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}. `:''}Les rappels sont prévus pour 7 jours, et prolongés à chaque ouverture de l’appli.</small></p><div class="row">${btn('remoff','Tout couper')}</div>`:`<p>L’appli te prévient pour tes repas, tes séances, ta pesée et les boîtes à décongeler.</p><div class="row">${btn('remask','Activer les rappels','','p')}${!n.notif?btn('sys','Réglages Android'):''}</div>`}
  <h3>Écran d’accueil</h3><p>Un widget affiche tes calories restantes et ton prochain repas.</p><div class="row">${btn('widg','Ajouter le widget')}</div>
  <h3>Course</h3><div class="chips"><label><input type="checkbox" data-c="phvoix" ${p.voix?'checked':''}>Voix à chaque kilomètre</label><label><input type="checkbox" data-c="phauto" ${p.auto?'checked':''}>Pause automatique</label></div>`)};
A.sante=()=>N.askSante();A.santeok=()=>{hcSync(1);toast('Lecture de Health Connect…')};A.remask=()=>N.askNotif();A.sys=()=>N.settings();A.widg=()=>{if(!N.poseWidget())toast('Reste appuyé sur ton écran d’accueil, puis choisis Widgets et Plein régime.')};
A.remoff=()=>{setPh({rem:false});A.phone()};A.remon=v=>{const p=ph();setPh({on:{...p.on,[v]:!p.on[v]}});const y=dlg.scrollTop;A.phone();dlg.scrollTop=y};
C.remh=t=>{if(/^\d\d:\d\d$/.test(t.value))setPh({h:{...ph().h,[t.id.slice(2)]:t.value}})};C.phvoix=t=>setPh({voix:t.checked});C.phauto=t=>setPh({auto:t.checked});
{const s=A.settings;A.settings=()=>{s();if(dlg.open)$('#sheet h2').insertAdjacentHTML('afterend',`<ul class="l"><li><div class="g"><button data-a="tuto">Visite guidée<small>Revoir où tout se trouve</small></button></div></li><li><div class="g"><button data-a="phone">Santé, rappels et course<small>Health Connect, notifications, voix</small></button></div></li><li><div class="g"><button data-a="export">Sauvegarder mes données<small>Un fichier dans Téléchargements</small></button></div></li><li><div class="g"><button data-a="importB">Restaurer une sauvegarde</button></div></li></ul>`)}}
{const f=profForm;profForm=function(p,first){const h=f(p,first);return first?h.replace('<h2 style="margin-top:26px">Toi</h2>',`<div class="tip"><b>Tu utilisais la version dans Claude ?</b>Là-bas, ouvre Suivi puis « Sauvegarder mes données ». Restaure ensuite ce fichier ici.<br>${btn('importB','Restaurer mes données')}</div><h2>Toi</h2>`):h}}
{const c=C.imp;C.imp=async t=>{await c(t);if(S.profile){A.tab('repas');after()}}}
{const v=V.jour,aide=(h,c)=>{const n=info(),p=ph(),y=[n.hc&&!n.sante&&!p.nohc&&btn('sante','Relier Health Connect','','p sm'),!p.rem&&!p.nohc&&btn('remask','Activer les rappels','',n.hc&&!n.sante?'sm':'p sm')].filter(Boolean);
  if(n.sante)h=h.replace('Recopie le total de ton téléphone','Arrivent seuls de Health Connect');
  return y.length?h.replace(c,()=>`<div class="tip"><b>Laisse ton téléphone t’aider</b>Tes pas et ton sommeil arrivent seuls, et l’appli te prévient au bon moment.<div class="row" style="margin:0">${y.join('')}${btn('nohc','Plus tard','','sm q')}</div></div>${c}`):h};V.jour=()=>{const h=v();return ui.date===today()?aide(h,'<div class="cols">'):h};const t=tableauV;tableauV=()=>aide(t(),'<h2>Objectifs de la semaine</h2>')}
A.nohc=()=>{setPh({nohc:true});render()};

// ---------- course GPS
const runSt=f=>{try{const o=JSON.parse(N.runState(!!f));return'ms'in o?o:null}catch{return null}},ZC={e:'e',t:'t',v:'v',m:'m',j:'j',w:'w',c:'c'};
A.gps=v=>{const o=runSt();if(o&&(o.live||o.m>50))return o.live&&!o.fin?A.gvoir():A.greste();N.runClear();const rs=S.runplan?.weeks&&runNext(),k=v||rs?.v;let s=null;if(k){const [w,i]=k.split('|');s=S.runplan.weeks[w]?.[i]}ui.gk=s?k:'';ui.gs=s;const p=ph();
  sheet(`<h2>Partir courir</h2><p>Distance, allure et tracé par GPS, même écran éteint.</p>${s?`<ul class="l"><li><div class="g"><b>${esc(s.n)}</b><small>${nf(s.km,1)} km environ, ${nf(s.sec/60)} min, guidé à la voix</small></div>${btn('gstart','Partir','plan','p')}</li><li><div class="g"><b>Course libre</b><small>Sans consigne</small></div>${btn('gstart','Partir','libre')}</li></ul>`:`<div class="row">${btn('gstart','Démarrer','libre','p wide')}</div>`}
  <div class="chips" style="margin-top:18px"><label><input type="checkbox" data-c="phvoix" ${p.voix?'checked':''}>Voix</label><label><input type="checkbox" data-c="phauto" ${p.auto?'checked':''}>Pause automatique</label></div>${info().gps?'':'<p><small>Android va te demander la position. Choisis « Exacte » et « Lorsque vous utilisez l’appli ».</small></p>'}`)};
A.gstart=v=>{const s=v==='plan'?ui.gs:null;ui.gcfg={n:s?s.n:'Course libre',key:s?ui.gk:'',st:s&&s.st.length>1?s.st.map(x=>({n:ZN[x.z],z:x.z,s:x.s})):[],auto:ph().auto,mute:!ph().voix};if(!info().gps)return N.askGps();gstart()};
when('gps',o=>{if(o.ok&&ui.gcfg)gstart();else if(!o.ok){sheet(`<h2>Position refusée</h2><p>Sans la position exacte, l’appli ne peut pas mesurer ta course. Autorise-la dans les réglages d’Android, rubrique Autorisations.</p><div class="row">${btn('sys','Ouvrir les réglages','','p')}${btn('rungo2','Utiliser le minuteur')}</div>`)}});
const rungo0=A.rungo;A.rungo=v=>A.gps(v);A.rungo2=()=>ui.gk?rungo0(ui.gk):A.rfree();
function gstart(){const c=ui.gcfg;S.gkey=c.key;localStorage.gkey=c.key;localStorage.gz=JSON.stringify(c.st.map(x=>x.z));localStorage.gn=c.n;N.run('start',JSON.stringify(c));gopen()}
function gopen(){ui.gps=true;ui.gt=0;openFull();clearInterval(ui.giv);gdraw();ui.giv=setInterval(()=>presse||gdraw(),1000)}
let presse=0;addEventListener('pointerdown',()=>presse=1,true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>presse=0,60),true);
A.gvoir=()=>{const o=runSt();if(!o)return A.gps();if(!o.live||o.fin)return A.greste();gopen()};
A.gcache=()=>{full.close()};
full.addEventListener('close',()=>{if(full.open)return;clearInterval(ui.giv);ui.gps=false;gpill()});
function gdraw(){const o=runSt(),z=JSON.parse(localStorage.gz||'[]');if(!ui.gps)return;if(!o){if(++ui.gt>6){full.close();toast('La course n’a pas pu démarrer. Vérifie que la position est activée.')}else if(!$('#gd'))$('#fs').innerHTML='<div class="step" id="gd" style="text-align:center">Démarrage du GPS…</div>';return}ui.gt=0;
  const w=o.lost,g=o.step<o.n,Z=paces(best5()||1950,RG[S.runplan?.id]?.km||10),x=z[o.step],av=o.m>100?o.ms/o.m:0,st=o.pause?'En pause':o.auto?'Pause automatique':w?(o.m?'Signal GPS faible':'Recherche du GPS'):'';
  $('#fs').innerHTML=`<div class="hbar"><b id="gd">${esc(localStorage.gn||'Course')}</b><small style="margin-right:6px">${st||`GPS à ${nf(o.acc)} m`}</small>${ib('gcache','x','Réduire, la course continue')}</div>
  ${g?`<div class="gstep z${x}"><div><b>${ZN[x]||''}</b>${Z[x]&&x!=='j'&&best5()?`<small>${pc(Z[x])}</small>`:''}</div><b class="n">${hms(o.left/1000)}</b></div><div class="pg">${z.map((_,i)=>`<i class="${i<=o.step?'on':''}"></i>`).join('')}</div>`:''}
  <div class="gmap">${o.tr.includes(',')?route(o.tr,600,g?300:420):`<p>${o.lost?'Sors à découvert quelques secondes. Le chrono tourne déjà.':'C’est parti.'}</p>`}</div>
  <div class="big n" style="font-size:clamp(76px,25vw,140px)">${nf(o.m/1000,2)}</div><small style="text-align:center;font-size:16px">kilomètres</small>
  <div class="kp gk"><div><b class="n">${hms(o.ms/1000)}</b><small>durée</small></div><div><b class="n">${o.pace?hms(o.pace):'–'}</b><small>allure</small></div><div><b class="n">${av?hms(av):'–'}</b><small>moyenne</small></div></div>
  <div id="tbs"></div><div class="f2" style="gap:10px">${o.pause?btn('gres','Reprendre','','p')+btn('gfin','Terminer','','d q'):btn('gpause','Pause','','p')+(g?btn('gskip','Étape suivante'):btn('gfin','Terminer'))}</div>`}
A.gpause=()=>{N.run('pause','');setTimeout(gdraw,250)};A.gres=()=>{N.run('resume','');setTimeout(gdraw,250)};A.gskip=()=>{N.run('skip','');setTimeout(gdraw,250)};
A.gfin=()=>{const o=runSt();if(!o)return full.close();N.run('pause','');sheet(`<h2>Terminer la course ?</h2><p>${nf(o.m/1000,2)} km en ${hms(o.ms/1000)}.</p><div class="row">${btn('gsave','Enregistrer','','p')}${btn('gcont','Continuer')}${btn('gdel','Supprimer','','q')}</div>`)};
A.gcont=()=>{dlg.close();N.run('resume','');setTimeout(gdraw,250)};
const gend=async()=>{if(!runSt()?.live)return;N.run('stop','');for(let i=0;i<30;i++){const o=runSt();if(!o||!o.live)break;await new Promise(r=>setTimeout(r,100))}};
A.gdel=async()=>{dlg.close();if(full.open)full.close();await gend();N.runClear();gpill();render();toast('Course supprimée.')};
A.gsave=async()=>{if(busy)return;busy=true;try{await gend();const o=runSt(1);if(!o)return toast('Aucune course à enregistrer.');if(o.m<100){dlg.close();toast('Moins de 100 m : la course n’est pas enregistrée.');N.runClear();full.close();return}
  const P=o.tr.split(',').map(p=>p.split(' ').map(Number)),k=Math.max(1,Math.ceil(P.length/500)),Q=P.filter((_,i)=>i%k===0||i===P.length-1),n0=new Set(Object.keys(S.runs)),key=localStorage.gkey;
  addRun({km:Math.round(o.m/10)/100,sec:Math.round(o.ms/1000),up:Math.round(o.up),date:iso(new Date(o.t0)),f:'moyen',tr:Q.map(p=>[p[0],p[1]]),tt:Q.map(p=>Math.round((p[2]-o.t0)/1000)).join(','),t0:o.t0,sp:o.sp,gps:1});
  const id=Object.keys(S.runs).find(x=>!n0.has(x));if(!id)return;if(key&&S.runplan?.weeks&&(!o.n||o.step>=o.n*.6)){(S.runplan.done=S.runplan.done||{})[key.replace('|','-')]=1;save('runplan')}
  const t1=P.at(-1)[2];N.hcRun(JSON.stringify({id,t0:o.t0,t1:Math.max(t1,o.t0+1000),m:o.m,n:localStorage.gn||'Course',tr:o.tr}));N.runClear();localStorage.gkey='';
  when('coeur:'+id,h=>{if(h.hr&&S.runs[id]){S.runs[id].hr=Math.round(h.hr);saveI('runs',id);if(!full.open)render()}});N.hcHeart(id,o.t0,t1);
  if(full.open)full.close();ui.tab='sport';ui.sp='run';go();A.runv(id);
  sheetAdd(`<h3>Comment c’était ?</h3><div class="row">${Object.entries({facile:'Facile',moyen:'Moyen',dur:'Dur'}).map(([k,t])=>btn('gfeel',t,k+'|'+id,'sm')).join('')}</div>`)}finally{busy=false;gpill()}};
const sheetAdd=h=>$('#sheet').insertAdjacentHTML('beforeend',h);
A.gfeel=v=>{const [f,id]=v.split('|');if(S.runs[id]){S.runs[id].f=f;saveI('runs',id)}dlg.close();render();toast('Bien joué, la course est enregistrée.')};
A.greste=()=>{const o=runSt();if(!o)return A.gps();sheet(`<h2>Course retrouvée</h2><p>${nf(o.m/1000,2)} km en ${hms(o.ms/1000)}, le ${dl(iso(new Date(o.t0)))}. ${o.fin?'Elle n’a pas été enregistrée.':'Elle a été interrompue par le téléphone.'}</p><div class="row">${btn('gsave','Enregistrer','','p')}${o.fin?'':btn('greprise','Reprendre la course')}${btn('gdel','Supprimer','','q')}</div>`)};
A.greprise=()=>{N.run('restore','');gopen()};
document.body.insertAdjacentHTML('beforeend','<button id="gpill" data-a="gvoir" hidden></button>');
function gpill(){const e=$('#gpill'),o=ready&&!full.open?runSt():null;e.hidden=!o||!(o.live||o.m>50);if(!e.hidden)e.innerHTML=`<i></i><b class="n">${nf(o.m/1000,2)} km</b><span>${o.live?o.pause?'en pause':hms(o.ms/1000):'à enregistrer'}</span>`}
setInterval(()=>{if(!document.hidden)gpill()},1500);
{const r=runV;runV=function(){return r().replace('<h2>Noter une sortie</h2>',`<h2>Noter une sortie passée</h2>`)}}
{const v=A.runsee;A.runsee=x=>{v(x);const s=[...document.querySelectorAll('#sheet small')].at(-1);if(s&&/Le guide donne/.test(s.textContent))s.textContent='Le GPS mesure la distance et l’allure. La voix annonce chaque étape, même écran éteint.';const b=$('#sheet [data-a=rungo]');if(b)b.textContent='Lancer la séance'}}
{const v=A.rundel;A.rundel=x=>{v(x);N.hcRunDel(x)}}
// carte : fond OpenStreetMap et allure en couleur
addEventListener('error',e=>{if(e.target.tagName==='image')e.target.remove()},true); // carte sans réseau : le tracé reste seul
const hx=s=>{const a=[134,199,154],b=[232,194,122],c=[255,122,82],m=(p,q,t)=>p.map((x,i)=>Math.round(x+(q[i]-x)*t));return'rgb('+(s<.5?m(a,b,s*2):m(b,c,s*2-1))+')'};
function carte(r){const P=r.tr.split(',').map(p=>p.split(' ').map(Number)),W=640,H=440,X=(lo,z)=>(lo+180)/360*2**z*256,Y=(la,z)=>{const s=Math.sin(la*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*2**z*256},lo=P.map(p=>p[1]),la=P.map(p=>p[0]);let z=17;const box=z=>[X(Math.min(...lo),z),Y(Math.max(...la),z),X(Math.max(...lo),z),Y(Math.min(...la),z)];while(z>3){const b=box(z);if(b[2]-b[0]<=W-70&&b[3]-b[1]<=H-70)break;z--}
  const b=box(z),x0=(b[0]+b[2]-W)/2,y0=(b[1]+b[3]-H)/2,T=[];for(let i=Math.floor(x0/256);i*256<x0+W;i++)for(let j=Math.floor(y0/256);j*256<y0+H;j++)if(j>=0&&j<2**z)T.push(`<image href="${window.TUILE||'carte/'}${z}/${(i+2**z)%2**z}/${j}.png" x="${(i*256-x0).toFixed(1)}" y="${(j*256-y0).toFixed(1)}" width="256.6" height="256.6"/>`);
  const q=P.map(p=>[(X(p[1],z)-x0).toFixed(1),(Y(p[0],z)-y0).toFixed(1)]),tt=r.tt?.split(',').map(Number);let L=`<polyline points="${q.map(p=>p.join()).join(' ')}" stroke="var(--acc)"/>`;
  if(tt?.length===P.length&&P.length>8){const n=Math.max(1,Math.floor(P.length/60)),S2=[];for(let i=0;i<P.length-1;i+=n){const e=Math.min(P.length-1,i+n);let d=0;for(let k=i;k<e;k++)d+=Math.hypot((P[k+1][0]-P[k][0])*111.19,(P[k+1][1]-P[k][1])*111.19*Math.cos(P[k][0]*Math.PI/180));S2.push([i,e,d>0?(tt[e]-tt[i])/d:9999])}
    const v=S2.map(s=>s[2]).filter(x=>x<1800).sort((a,b)=>a-b),a=v[Math.floor(v.length*.08)],c=v[Math.floor(v.length*.92)];if(c>a)L=S2.map(([i,e,s])=>`<polyline points="${q.slice(i,e+1).map(p=>p.join()).join(' ')}" stroke="${hx(clamp((s-a)/(c-a),0,1))}"/>`).join('')}
  return`<div class="carte"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Carte de la course"><g class="fond">${T.join('')}</g><g fill="none" stroke="#0b0b0c" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" opacity=".55"><polyline points="${q.map(p=>p.join()).join(' ')}"/></g><g fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${L}</g><circle cx="${q[0][0]}" cy="${q[0][1]}" r="8" fill="#f6f4f0" stroke="#0b0b0c" stroke-width="3"/><circle cx="${q.at(-1)[0]}" cy="${q.at(-1)[1]}" r="8" fill="var(--act)" stroke="#0b0b0c" stroke-width="3"/></svg><small>© contributeurs OpenStreetMap</small></div>${tt?'<p><small>Vert : tes passages les plus rapides. Orange : les plus lents.</small></p>':''}`}
{const v=A.runv;A.runv=x=>{v(x);const r=S.runs[x],c=$('#sheet .card');if(r?.tr&&c)c.outerHTML=carte(r);if(r?.tt)$('#sheet [data-a=rundel]').insertAdjacentHTML('beforebegin',btn('gpxout','Exporter en GPX',x))}}
A.gpxout=x=>{const r=S.runs[x],t=r.tt.split(',').map(Number),g=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Plein regime" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Course</name><type>running</type><trkseg>${r.tr.split(',').map((p,i)=>{const [a,b]=p.split(' ');return`<trkpt lat="${a}" lon="${b}"><time>${new Date(r.t0+t[i]*1000).toISOString()}</time></trkpt>`}).join('')}</trkseg></trk></gpx>`;toast(N.save(`course-${r.date}.gpx`,g)?'GPX enregistré dans Téléchargements.':'Le fichier n’a pas pu être enregistré.')};

// ---------- toute la base Open Food Facts et les derniers prix relevés
let nid=0;const net=u=>new Promise((ok,no)=>{const id='n'+(++nid),t=setTimeout(()=>{delete EV['net:'+id];no(Error('délai'))},20000);when('net:'+id,r=>{clearTimeout(t);if(!r.ok)return no(Error(r.b));try{ok(JSON.parse(r.b))}catch(e){no(e)}});N.fetch(id,u)});
const OFFF='code,product_name,product_name_fr,brands,nutriments,serving_quantity,product_quantity,nutriscore_grade,nova_group';
function offP(p){const n=p.nutriments||{},g=k=>Math.max(0,+n[k+'_100g']||0),k=g('energy-kcal')||g('energy-kj')/4.184||g('energy')/4.184,nm=String(p.product_name_fr||p.product_name||'').trim();if(!nm||!(k>0||n['energy-kcal_100g']===0||n.energy_100g===0)||k>905)return null;
  return{cb:String(p.code||''),n:nm.slice(0,80),b:String(p.brands||'').split(',')[0].trim().slice(0,40),k:Math.round(k),p:clamp(g('proteins'),0,100),c:clamp(g('carbohydrates'),0,100),f:clamp(g('fat'),0,100),mi:[g('fiber'),g('sugars'),g('saturated-fat'),g('salt'),0,0,0,0,0,0,0,0],pt:clamp(Math.round(+p.serving_quantity||0),0,2000),pk:clamp(Math.round(+p.product_quantity||0),0,5000),ns:/^[a-e]$/.test(p.nutriscore_grade||'')?p.nutriscore_grade:'',nv:+p.nova_group||0}}
const garde=x=>{const id='o'+x.cb;if(x.cb&&!S.myfoods[id]){S.myfoods[id]={id2:id,off:1,n:x.n,b:x.b,k:x.k,p:x.p,c:x.c,f:x.f,mi:x.mi,pt:x.pt,pk:x.pk,cb:x.cb,ns:x.ns,nv:x.nv};saveI('myfoods',id)}};
gotCode=async function(c){camOff();c=String(c).replace(/\D/g,'');if(c.length<8)return toast('Un code-barres a 8 à 13 chiffres.');beep(1);toast('Recherche du produit…');const z=x=>String(x).replace(/^0+/,'');
  await foodsDb();for(let i=0;i<80&&!IDX.o.length&&IDX.w;i++)await new Promise(r=>setTimeout(r,150));
  let x=Object.values(S.myfoods).find(y=>y.cb&&z(y.cb)===z(c))||IDX.o.find(y=>z(y.cb)===z(c)),off=0;
  if(!x)try{const r=await net(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${OFFF}`);x=r.product&&offP({...r.product,code:c});if(x)garde(x)}catch(e){off=!/404/.test(e.message)}
  if(!x)return manual({cb:c},off?'Pas de connexion, et ce produit n’est pas dans la base gardée sur le téléphone. Saisis son étiquette, ou réessaie avec du réseau.':'Ce produit ('+c+') n’a pas de valeurs dans Open Food Facts. Saisis son étiquette une fois, il sera reconnu ensuite.');
  qty(x);prix(c)};
async function prix(c){const q0=ui.qx;try{const r=await net(`https://prices.openfoodfacts.org/api/v1/prices?product_code=${c}&currency=EUR&order_by=-date&size=40`),s={},L=(r.items||[]).filter(x=>x.location?.osm_address_country_code==='FR'&&x.price>0).filter(x=>{const k=x.location.osm_name;return s[k]?0:s[k]=1}).slice(0,5);
  if(L.length&&dlg.open&&ui.qx===q0&&$('#qg'))sheetAdd(`<h3>Derniers prix relevés</h3><ul class="l">${L.map(x=>`<li><div class="g"><b>${esc(x.location.osm_brand||x.location.osm_name)}</b><small>${esc(x.location.osm_address_city||'')}, ${dl(String(x.date).slice(0,10),{day:'numeric',month:'short',year:'numeric'})}${x.price_is_discounted?', en promo':''}</small></div><b class="n">${eur(x.price)}</b></li>`).join('')}</ul><p><small>Relevés par les contributeurs d’Open Prices (ODbL), pas en temps réel.</small></p>`)}catch{}}
// ---------- Claude : la question part dans l'appli Claude, la réponse revient par copier-coller
const b64=async f=>{if(!f)return'';const u=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;small(f).then(b=>r.readAsDataURL(b),no)});return u.split(',')[1]};
const lisJ=t=>{const a=t.search(/[{[]/);if(a<0)return null;for(let e=t.length;e>a;e--){const c=t[e-1];if(c!=='}'&&c!==']')continue;try{return JSON.parse(t.slice(a,e))}catch{}}return null};
ask=async function(prompt,file){let img='';try{img=await b64(file)}catch{toast('Photo illisible.');return null}
  return new Promise(ok=>{const fin=v=>{dlg.removeEventListener('close',off);delete A.asko;delete A.askv;delete A.askp;ok(v)},off=()=>{if(!dlg.open)fin(null)};
    A.asko=()=>{N.share(prompt+' Mets la réponse dans un seul bloc de code.',img)};A.askp=()=>N.paste();when('colle',o=>{const e=$('#askt');if(e){e.value=o.t;A.askv?.()}});
    A.askv=()=>{const r=lisJ(val('askt'));if(!r)return toast('Je ne trouve pas la réponse. Copie le bloc de code entier dans Claude.');fin(r)};
    sheet(`<h2>Demander à Claude</h2><ol><li>Ouvre Claude, le message${img?' et la photo sont prêts':' est prêt'}. Envoie-le.</li><li>Copie le bloc de code de sa réponse.</li><li>Reviens ici et colle-le.</li></ol><div class="row">${btn('asko','Ouvrir Claude','','p')}${btn('askp','Coller la réponse')}</div><label for="askt">Réponse de Claude</label><textarea id="askt" rows="4"></textarea><div class="row">${btn('askv','Continuer','','wide')}</div><p><small>Rien ne part sans ton geste. L’appli Android n’a pas d’accès direct à Claude : cela demanderait une clé payante.</small></p>`);dlg.addEventListener('close',off)})};
A.coach=()=>sheet(`<h2>Coach</h2><p>Ta question part dans l’appli Claude avec un résumé de tes repas, tes séances et tes objectifs. La réponse s’affiche là-bas.</p><textarea id="cq" aria-label="Message" placeholder="Pose ta question"></textarea><div class="row">${btn('csend','Ouvrir dans Claude','','p')}</div><h3>Idées</h3><div class="row">${['Fais le bilan de ma semaine','Je mange au resto ce soir, je fais comment ?','Je suis fatigué, j’adapte ma séance ?','Pourquoi mon poids stagne ?'].map(t=>btn('csend',t,t,'sm')).join('')}</div><p><small>Ce sont des conseils généraux, pas un avis médical.</small></p>`);
A.csend=v=>{const t=(v||val('cq')).trim();if(!t)return toast('Écris ta question.');N.share(`Tu es mon coach sport et nutrition. Réponds en français, tutoie-moi, phrases simples, 150 mots maximum. Appuie-toi sur mes données et dis ce que tu ne sais pas. En cas de douleur ou de problème de santé, oriente vers un professionnel.\n\nMa question : ${t}\n\nMes données : ${brief()}`,'')};
copy=function(t){N.copy(t);toast('Copié.')};
ai={};
// une fois les données chargées
{const g=go;let first=1;go=function(){g();if(first&&ready){first=0;setTimeout(()=>{gpill();hcSync(1);if(S.profile)after();majAuto();if(nat.wait){const v=nat.wait;nat.wait=null;nat.go(v)}},400)}}}
