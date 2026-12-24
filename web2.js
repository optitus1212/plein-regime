window.POIDS=38;
// Version web : textes et écrans propres au navigateur (installation, sauvegarde, photos hors connexion)
PH0.nohc=true;
const WT=[['Distance, allure et tracé par GPS, même écran éteint.','Distance, allure et tracé par GPS. Garde l’appli ouverte et l’écran allumé : un navigateur coupe le GPS dès que l’écran s’éteint.'],['Android va te demander la position. Choisis « Exacte » et « Lorsque vous utilisez l’appli ».','Le navigateur va te demander ta position. Accepte la position exacte.'],['dans les réglages d’Android, rubrique Autorisations','dans les réglages du navigateur, rubrique Position'],
  ['L’appli Android n’a pas d’accès direct','L’appli n’a pas d’accès direct'],['<small>Health Connect, notifications, voix</small>','<small>Rappels dans ton calendrier, photos hors connexion, voix</small>'],['Santé, rappels et course','Téléphone, rappels et course'],['Un fichier dans Téléchargements','Un fichier à garder sur ton téléphone ou ton cloud'],
  ['<b>Tu utilisais la version dans Claude ?</b>Là-bas, ouvre Suivi puis « Sauvegarder mes données ». Restaure ensuite ce fichier ici.','<b>Tu as déjà une sauvegarde ?</b>Restaure le fichier pour retrouver tes repas, tes séances et tes réglages.'],[btn('sys','Ouvrir les réglages','','p'),'']];
const wt=h=>{for(const [a,b] of WT)h=h.split(a).join(b);return h};
{const s=sheet;sheet=function(h,...a){return s(wt(String(h)),...a)};const t=toast;toast=function(m,...a){return t(String(m).replace(' dans Téléchargements',''),...a)}}
{const f=profForm;profForm=(p,first)=>wt(f(p,first))}
{const v=A.runsee;A.runsee=x=>{v(x);const s=[...document.querySelectorAll('#sheet small')].at(-1);if(s)s.textContent=s.textContent.replace(', même écran éteint','. Garde l’écran allumé')}}

// ---------- sauvegarde
A.export=async()=>{const t=JSON.stringify({v:2,date:today(),...S});if(await WEB.envoie(`plein-regime-${today()}.json`,t,'application/json')){localStorage.setItem('sauv',Date.now());toast('Sauvegarde prête.');render()}};
A.sauvtard=()=>{localStorage.setItem('sauv',Date.now()-7*864e5);render()};
const aSauver=()=>{const n=Object.keys(S.days).length,d=+localStorage.getItem('sauv')||0;return S.profile&&n>=7&&Date.now()-d>14*864e5};
{const t=tableauV;tableauV=()=>{const h=t(),c='<h2>Objectifs de la semaine</h2>';return aSauver()?h.replace(c,()=>`<div class="tip"><b>Mets tes données à l’abri</b>Elles sont seulement sur cet appareil. Garde un fichier de sauvegarde toutes les deux semaines.<div class="row" style="margin:0">${btn('export','Sauvegarder','','p sm')}${btn('sauvtard','Plus tard','','sm q')}</div></div>${c}`):h}}

// ---------- rappels : un fichier pour le calendrier
const icsT=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''),icsX=s=>String(s).replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n');
A.agenda=()=>{const sv=S.phone;S.phone={...ph(),rem:true};let L=[];try{L=listR()}finally{S.phone=sv}if(!L.length)return toast('Prépare d’abord ta semaine de repas ou ton programme.');
  WEB.envoie('plein-regime-rappels.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Plein regime//FR',...L.flatMap(x=>['BEGIN:VEVENT',`UID:${x.t}-${x.k}@plein-regime`,'DTSTAMP:'+icsT(Date.now()),'DTSTART:'+icsT(x.t),'DTEND:'+icsT(x.t+15*6e4),'SUMMARY:'+icsX(x.ti),'DESCRIPTION:'+icsX(x.b),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+icsX(x.ti),'END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n'),'text/calendar')};
A.phone=()=>{const p=ph();sheet(`<h2>Téléphone</h2>${WEB.seul()?'':`<h3 style="margin-top:0">Installation</h3><p>Ajoute l’appli à l’écran d’accueil : elle s’ouvre en plein écran et tes données sont mieux protégées.</p><div class="row">${btn('instal','Installer l’appli','','p')}</div>`}
  <h3>Hors connexion</h3><p id="hlt">Les écrans marchent déjà sans réseau. Tu peux aussi garder toutes les photos et les mannequins, environ ${window.POIDS||40} Mo.</p><div class="row">${btn('horsl','Tout garder sur le téléphone')}</div>
  <h3>Rappels</h3><p>Un navigateur ne peut pas te prévenir quand l’appli est fermée. Tu peux ajouter tes repas et tes séances des 7 prochains jours dans ton calendrier, avec une alerte.</p><div class="row">${btn('agenda','Ajouter à mon calendrier')}</div>
  <h3>Course</h3><div class="chips"><label><input type="checkbox" data-c="phvoix" ${p.voix?'checked':''}>Voix à chaque kilomètre</label><label><input type="checkbox" data-c="phauto" ${p.auto?'checked':''}>Pause automatique</label></div>
  <h3>Montre et santé</h3><p>Une page web n’a pas le droit de lire Apple Santé, Huawei Santé ni une montre. Pas, sommeil et poids se notent à la main.</p>`)};
A.horsl=async()=>{const sw=(await navigator.serviceWorker?.ready)?.active;if(!sw)return toast('Ce navigateur ne permet pas de garder les photos.');const c=new MessageChannel;c.port1.onmessage=e=>{const e1=$('#hlt'),{f,n,r}=e.data;if(e1)e1.textContent=f<n?`${Math.round(f/n*100)} % gardé. Laisse l’appli ouverte.`:r?`${n-r} fichiers sur ${n} sont gardés. Réessaie avec un meilleur réseau pour le reste.`:'Tout est gardé sur ton téléphone.'};sw.postMessage('tout',[c.port2])};

// ---------- installation sur l'écran d'accueil
const partage='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17"/></svg>',plusC='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM12 8.5v7M8.5 12h7"/></svg>';
const etI=()=>WEB.ios?[[partage,'Touche Partager','En bas de Safari, ou dans le menu à trois points si tu ne le vois pas.'],[plusC,'Choisis « Sur l’écran d’accueil »','Fais défiler la liste si besoin. Laisse « Ouvrir comme app web » activé.'],[ic('coche'),'Touche Ajouter','Ouvre ensuite Plein régime depuis son icône.']]:[[ic('plus'),'Ouvre le menu du navigateur','Les trois points en haut à droite.'],[plusC,'Choisis « Installer l’application »','Ou « Ajouter à l’écran d’accueil ».'],[ic('coche'),'Confirme','Ouvre ensuite Plein régime depuis son icône.']];
const pageI=dans=>`<div class="inst"><img src="icone-192.png" width="84" height="84" alt=""><h1>${dans?'Installer Plein régime':'Plein régime'}</h1><p>${WEB.ios?'Sur iPhone, installe d’abord l’appli. Tes données seront gardées dans l’icône, pas dans Safari.':'Installe l’appli pour l’ouvrir en plein écran, même sans réseau.'}</p>
  ${WEB.inst&&!WEB.ios?`<div class="row">${btn('instgo','Installer maintenant','','p wide')}</div>`:`<ol>${etI().map(([i,t,s])=>`<li>${i}<div><b>${t}</b><small>${s}</small></div></li>`).join('')}</ol>`}${dans?'':`<div class="row">${btn('instnon','Continuer sans installer','','wide q')}</div>`}</div>`;
A.instal=()=>sheet(pageI(1));A.instgo=async()=>{const e=WEB.inst;if(!e)return;e.prompt();const r=await e.userChoice.catch(()=>0);WEB.inst=null;if(r?.outcome==='accepted'){localStorage.setItem('sansinst','1');document.querySelector('#inst')?.remove()}};
A.instnon=()=>{localStorage.setItem('sansinst','1');document.querySelector('#inst')?.remove()};
const mobile=WEB.ios||/Android/.test(navigator.userAgent);
if(mobile&&!WEB.seul()&&!localStorage.getItem('sansinst'))PRET.then(()=>{const p=JSON.parse(N.all()).profile;if(p)return;const e=document.createElement('div');e.id='inst';e.innerHTML=pageI();document.body.append(e);addEventListener('beforeinstallprompt',()=>setTimeout(()=>{if(e.isConnected)e.innerHTML=pageI()},0))});

// ---------- geste retour : ferme l'écran ouvert avant de quitter
{let arme=0;const arm=()=>{if(!arme){arme=1;history.pushState({r:1},'')}};if(!WEB.ios){addEventListener('pointerup',()=>setTimeout(arm,0));addEventListener('popstate',()=>{arme=0;if(nat.back())arm();else history.back()})}}

// ---------- hors connexion et mises à jour
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(r=>{const neuf=performance.now();const maj=()=>{if(r.waiting&&navigator.serviceWorker.controller&&performance.now()-neuf<6000&&!dlg.open&&!full.open){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});r.waiting.postMessage('maj')}};maj();r.update().catch(()=>{})}).catch(()=>{});
PRET.then(boot);
