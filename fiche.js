// Fiche recette détaillée, cuisine guidée et session de batch cooking
const hasTM=r=>!!DET[r.id]?.T;
// découpe : ce qu'on fait de chaque ingrédient avant d'allumer le feu
const CUT={em:'en fines tranches',de:'en petits dés de 1 cm',ro:'en rondelles de 5 mm',la:'en lanières',mo:'en morceaux de 3 cm',qu:'en quartiers',ra:'à râper',fr:'en frites de 1 cm',ha:'à hacher finement',ba:'en bâtonnets'};
const CUTX={'oignon.em':'éplucher, en fines demi-lunes','oignon.ha':'éplucher, hacher finement','oignon.de':'éplucher, en petits dés','echalote.em':'éplucher, émincer','echalote.ha':'éplucher, ciseler finement','brocoli.mo':'en petits bouquets, pied épluché en dés','choufleur.mo':'en petits bouquets','poireau.em':'fendre, bien laver, émincer','poireau.ro':'laver, en rondelles','champi.em':'essuyer sans mouiller, en lamelles','champi.ha':'essuyer, hacher','champi.qu':'essuyer, en quartiers','chou.em':'retirer le cœur, émincer très fin','chourouge.em':'retirer le cœur, émincer très fin','pakchoi.mo':'laver, séparer les côtes et les feuilles','poulet.mo':'sécher, en cubes de 3 cm','poulet.la':'sécher, en lanières de 1 cm','dinde.la':'sécher, en lanières de 1 cm','steak.la':'en tranches très fines, contre les fibres','gingembre.ra':'éplucher à la cuillère, râper','hvert.mo':'équeuter, couper en deux','asperge.mo':'casser le pied, en tronçons','kale.mo':'retirer les côtes, déchirer','avocat.de':'en dés, au dernier moment','avocat.la':'en lamelles, au dernier moment','tomate.de':'épépiner, en dés','concombre.de':'épépiner, en dés','concombre.ba':'épépiner, en bâtonnets','poivron.la':'épépiner, en lanières','poivron.de':'épépiner, en dés','poivron.mo':'épépiner, en morceaux','tofu.mo':'presser, en cubes','tofu.de':'presser, en dés','olive.ro':'dénoyauter, en rondelles','butternut.de':'éplucher, en dés de 1 cm','potiron.mo':'éplucher, en morceaux','fenouil.em':'retirer le cœur, émincer très fin','endive.em':'retirer le cône amer, émincer','pain.de':'en dés pour des croûtons'};
const cutsOf=r=>Object.fromEntries((DET[r.id]?.M||'').split(';').filter(Boolean).map(x=>{const [i,c]=x.trim().split(' ');return[i,CUTX[i+'.'+c]||CUT[c]]}));
// gestes de base, partagés par beaucoup de recettes
const MAC={
  riz:'Cuis le riz: Rince-le jusqu’à ce que l’eau soit presque claire, puis verse-le dans une grande casserole d’eau bouillante salée. @11 Égoutte, remets-le 2 min dans la casserole chaude avec le couvercle : il finit de sécher et ne colle pas.',
  rizT:'Cuis le riz: Le plus simple est la casserole, pendant que le bol travaille. @11 Si tu veux tout faire au Thermomix, commence par lui : 1 L d’eau salée dans le bol, riz rincé dans le panier <20 min/100/v4>, puis garde-le au chaud.',
  pates:'Cuis les pâtes: Compte 1 L d’eau pour 100 g et sale quand elle bout. Remue la première minute, cuis 1 min de moins que le paquet. @9 Garde un verre d’eau de cuisson avant d’égoutter.',
  semoule:'Prépare la semoule: Verse le même volume d’eau bouillante salée, couvre et n’y touche plus. @5 Égrène à la fourchette avec un filet d’huile, grain par grain.',
  quinoa:'Cuis le quinoa: Rince-le bien, il perd son amertume. Eau bouillante salée jusqu’à ce que le petit germe se détache. @13 Égoutte et laisse gonfler 5 min à couvert.',
  oeufdur:'Cuis les œufs: Plonge-les à la cuillère dans l’eau frémissante. @9 Passe-les 3 min dans l’eau glacée, puis écale-les sous un filet d’eau.',
  oeufdurT:'Cuis les œufs: 500 g d’eau dans le bol, œufs dans le panier <14 min/Varoma/v1>. Passe-les 3 min dans l’eau glacée, puis écale-les.'};
const FEC={riz:'riz',rizc:0,pates:'pates',patescomp:'pates',semoule:'semoule',quinoa:'quinoa'};
const cut=t=>t.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ0-9])/).filter(Boolean);
const mins=t=>{const m=[...t.matchAll(/(?:(\d+)\s*à\s*)?(\d+)\s*min(?:\s*(\d{2})(?!\d))?/g)];return m.map(x=>(+x[2])*60+(+x[3]||0))};
const vol0=g=>g>=1000?nf(g/1000,g%1000?1:0)+' L':nf(g)+' ml';
// une étape : titre, texte, réglages du Thermomix, minuteurs
function lire1(s,n,mc){const i=s.indexOf(':'),h=s.slice(0,i).trim();let t=s.slice(i+1).trim();
  t=t.replace(/\[(\d+) (ml|g)\]/g,(_,q,u)=>{const x=Math.round(q*n/5)*5;return u==='ml'?vol0(x):kg(x)});
  const T=[...t.matchAll(/@(\d+)/g)].map(m=>+m[1]*60),R=[...t.matchAll(/<([^>]*)>/g)].map(m=>regl(m[1]));
  t=t.replace(/([.!?]?)\s*@(\d+)/g,(m,p,x,o)=>o===0||!t.slice(0,o).trim()?(+x>=60?hm(+x):x+' min')+'.':` (${+x>=60?hm(+x):x+' min'})${p||''}`).replace(/\)([.!?])\s*\./g,')$1');
  return{h,t,m:T,s:R,mc}}
const hm=m=>m%60?`${Math.floor(m/60)}\u00a0h\u00a0${String(m%60).padStart(2,'0')}`:m/60+'\u00a0h';
function regl(x){const o={d:'',c:'',v:'',i:0};x.split('/').forEach((p,i)=>{if(!i)o.d=p.replace('.',',');else if(p==='Varoma')o.c='Varoma';else if(p==='inv')o.i=1;else if(p==='mij')o.v='mijotage';else if(p==='petrin')o.v='pétrissage';else if(p[0]==='v')o.v=p.slice(1).replace('.',',');else o.c=p+' °C'});return o}
const reglT=o=>[o.d,o.c,o.i?'sens inverse':'',/^\d/.test(o.v)?'vitesse '+o.v:o.v].filter(Boolean).join(', ');
const puce=o=>`<span class="rg1"><b>${o.d}</b>${o.c?`<b>${o.c}</b>`:''}<b>${o.i?'↺ ':''}${/^\d/.test(o.v)?'vit. ':''}${o.v}</b></span>`;
const plain=s=>{let i=0;return s.t.replace(/<[^>]*>/g,()=>'('+reglT(s.s[i++])+')')};
const rich=s=>{let i=0;return esc(s.t).replace(/&lt;.*?&gt;/g,()=>puce(s.s[i++]))};
const GUIDE={af:'Prépare l’airfryer: Préchauffe 3 min si ton modèle le demande. Range tout en une seule couche : l’air doit circuler, sinon cuis en deux fois.',
  mo:'Prépare le plat: Prends un plat large adapté au micro-ondes et couvre en laissant une ouverture. Remue à mi-temps et attends 1 min avant de goûter, la cuisson continue toute seule.',
  pl:'Chauffe la poêle: Choisis-la assez large pour ne pas entasser les aliments. L’huile doit onduler avant d’ajouter quoi que ce soit.'};
// étapes d'une recette pour un appareil ; n sert à ajuster les quantités d'eau
function etapes(r,d,n=1){const D=DET[r.id],src=D&&(d==='tm'&&D.T||d===D.D&&D.P);
  if(src)return[...(d==='tm'?accE(r,n):[]),...src.split('|').map(x=>x[0]==='#'?lire1(d==='tm'&&MAC[x.slice(1)+'T']||MAC[x.slice(1)],n,x.slice(1)):lire1(x,n))];
  const o=[],C=r.cook[d]||Object.values(r.cook)[0],G=x=>({...x,s:[],m:[]});
  if(d==='fo'){const t=/(\d{3}) ?°/.exec(C[1]);o.push(G({h:'Préchauffe',t:`Four à ${t?t[1]+' °C':'la température indiquée'}, chaleur tournante si possible, grille au milieu. Compte 10 à 15 min.`}))}
  cut(r.pre).forEach(t=>o.push(G({h:'Prépare',t})));
  if(GUIDE[d])o.push(lire1(GUIDE[d],n));
  const tout=r.pre+C[1]+r.fin;for(const [i] of r.ing){const k=FEC[i];if(k&&!/cuit|eau salée|à l’eau/.test(tout)&&!o.some(x=>x.mc===k))o.push(lire1(MAC[k],n,k))}
  cut(C[1]).forEach(t=>o.push({h:d==='tm'?'Cuis au Thermomix':d==='fr'?'Assemble':'Cuis',t,s:d==='tm'?anc(t):[],m:mins(t).slice(-2)}));
  cut(r.fin).forEach(t=>o.push({...G({h:/^servir|manger|boire/i.test(t)?'Sers':'Termine',t}),m:mins(t).slice(-1)}));return o}
const anc=t=>[...t.matchAll(/(\d+(?:,\d+)?)\s*(s|min)\s*(?:\/\s*(Varoma|\d+\s*°C))?\s*(\/\s*sens inverse)?\s*\/\s*vitesse\s*(\d+(?:,\d+)?|mijotage)/g)].map(x=>({d:x[1]+' '+x[2],c:x[3]||'',i:x[4]?1:0,v:x[5]}));
const VOLA=['poulet','dinde','cuisse'];
function conserve(r){const j=r.frigo;return`${j>1?`${j} jours`:'Un jour'} au frigo dans une boîte fermée, rangée dans les 2 h.${r.congel?' Se congèle 3 mois : passe la boîte au frigo la veille.':' Ne se congèle pas bien.'}${r.slot==='plat'?' Réchauffe à couvert avec une cuillère d’eau, jusqu’à ce que ce soit brûlant au centre.':''}`}
function ustens(r,d,E){const t=nrm(E.map(x=>x.h+' '+x.t).join(' ')+' '+Object.values(cutsOf(r)).join(' ')),o=[];const a=(k,re)=>{if(re.test(t))o.push(k)};
  if(d==='tm'){o.push('Thermomix '+mTM());if(aAcc('dis')&&besoinA(r).dis)o.push('Découpe-Minute');if(aAcc('epl')&&besoinA(r).epl)o.push('Couvre-lame éplucheur');a('Varoma',/varoma/);a('Panier de cuisson',/panier/);a('Papillon',/papillon/);a('Spatule',/./)}
  if(d==='af')o.push('Airfryer');if(d==='fo'||/\bfour\b|enfourne|gril\b/.test(t))o.push('Four');if(d==='mo')o.push('Micro-ondes');
  a('Couteau et planche',/ des |tranche|quartier|lanier|morceau|baton|eminc|rondelle/);a('Poêle',/poele|saisis|dore/);a('Casserole',/casserole|eau bouillante|fremiss|mijote/);a('Saladier',/marine|melange|fouette|saladier|pane\b/);a('Râpe',/rap/);if(d!=='tm')a('Mixeur',/mixe/);a('Fouet',/fouette|fouet/);a('Passoire',/egoutte|passoire|rince/);a('Plat à gratin',/ plat\b|gratin/);a('Moule ou ramequins',/moule|ramequin/);a('Papier cuisson',/papier/);a('Thermomètre à viande',/ a coeur|°c a coeur/);return[...new Set(o)].slice(0,8)}
const uses=(t,ing,n)=>{const s=nrm(t);return ing.filter(([id])=>nrm(FOOD[id][0]).split(' ').concat({boeuf5:['boeuf','viande'],bourg:['viande','boeuf'],steak:['boeuf','steak','viande'],agneau:['agneau','viande'],veau:['viande'],pbeurre:['cacahuete'],corail:['lentilles'],colin:['poisson'],cabillaud:['poisson'],lieu:['poisson'],fblanc:['fromage blanc'],emmental:['fromage'],cheddar:['fromage'],ffrais:['fromage frais'],pelees:['tomates'],pdt:['pommes de terre'],hrouge:['haricots'],hvert:['haricots'],hnoir:['haricots'],hblanc:['haricots'],pchiche:['pois chiches'],pois:['petits pois'],poulet:['poulet'],cuisse:['poulet'],porc:['porc','filet'],avoine:['flocons'],soja:['soja'],nouille:['nouilles'],vermi:['vermicelles'],frouges:['fruits'],pain:['pain'],mie:['pain','mie'],ail:[' ail '],oeuf:['oeuf','jaune','blancs'],lait:['lait '],mozza:['mozzarella'],yaourt:['yaourt'],erable:['sirop'],mais:[' mais ']}[id]||[]).some(w=>w.length>3&&!['filet','boite','nature','surgeles','surgelees','surgele','verts','vert','crus','pain','legere','sans','sucres','texturees','blanc','noir','noirs','rouge','rouges','frais','secs','doux','douce','moulu','entier','entiers','demi','hache','cuisse','cuits','complet','petits'].includes(w)&&(' '+s+' ').includes(w.trim().length<w.length?w:w.replace(/s$/,'')))).map(([id,g])=>FOOD[id][0]+' '+qtyT(id,g*n))};
const ficheDev=r=>{const o=ownDev(r).filter(k=>k!=='tm'||r.cook.tm||hasTM(r));if(hasTM(r)&&S.profile.app.includes('tm')&&!o.includes('tm'))o.unshift('tm');return o.length>1&&manqueA(r).length?o.filter(k=>k!=='tm'):o};
const devDe=r=>{const k=ficheDev(r);return k.includes(ui.dev)?ui.dev:k.includes(DET[r.id]?.D)?DET[r.id].D:k[0]};
const chaud=(r,d,E)=>r.cook[d]?.[0]??Math.round(E.reduce((a,x)=>a+x.s.reduce((b,y)=>b+(/min/.test(y.d)?parseFloat(y.d):0),0)+x.m.reduce((b,y)=>b+y/60,0),0));

function recipe(r,ing,n=1){
  const m=mac(ing),ks=ficheDev(r),d=devDe(r),mi=mic(ing),E=etapes(r,d,n),D=DET[r.id],K=cutsOf(r),tps=chaud(r,d,E);ui.cur={r,ing,n};const aut=!D||d!=='tm'&&d!==D.D;
  sheet(`<div class="cov">${plate(r,1)}</div><h2>${esc(r.name)}</h2><div class="kp"><div class="hi"><b class="n">${nf(m.k)}</b><small>kcal</small></div><div><b class="n">${nf(m.p)} g</b><small>protéines</small></div><div><b class="n">${nf(m.c)} g</b><small>glucides</small></div><div><b class="n">${nf(m.f)} g</b><small>lipides</small></div></div>
  <div class="inf"><div><b>${r.prep} min</b><small>de travail</small></div><div><b>${tps} min</b><small>de cuisson</small></div><div><b>${eur(cost(r,ing))}</b><small>la portion</small></div><div><b>${nf(mi[0])} g</b><small>de fibres</small></div></div>
  <div class="row">${btn('cookcur','Cuisiner pas à pas','','p')}${btn('logcur','Noter comme mangé')}${ib('fav','coeur',S.favs[r.id]?'Retirer des favoris':'Ajouter aux favoris',r.id)}</div>
  ${ks.length>1?`<h3>Avec quel appareil ?</h3>${seg('dev',Object.fromEntries(ks.map(k=>[k,DEV[k]])),d)}`:''}
  <div class="hq"><h3>Ingrédients</h3>${btn('port','−',-1,'sm')}<b class="n">${n} portion${n>1?'s':''}</b>${btn('port','+',1,'sm')}</div>
  <ul class="l ing">${ing.map(([id,g])=>`<li>${vi(id)}<div class="g"><button data-a="item" data-v="${id}">${esc(FOOD[id][0])}${K[id]?`<small>${K[id]}</small>`:''}</button></div>${(S.pantry[id]||0)>=g*n?'<small class="ok">au frigo</small>':''}<b class="n">${qtyT(id,g*n)}</b></li>`).join('')}</ul><div class="row">${btn('rlist',ic('plus')+'Ajouter ce qui manque à mes courses','','sm')}</div>
  ${mamNote(r)}
  <h3>Ustensiles</h3><div class="ig">${ustens(r,d,E).map(x=>`<span>${x}</span>`).join('')}</div>
  <h3>Préparation${d==='tm'?' au Thermomix '+mTM():''}</h3><ol class="et">${E.map((s,i)=>`<li><b>${esc(s.h)}</b><p>${rich(s)}</p>${s.m.length?`<div class="mt">${[...new Set(s.m)].map(x=>btn('timer',ic('minut')+dureeT(x),x+'|'+r.name+' : '+s.h,'sm q')).join('')}</div>`:''}</li>`).join('')}</ol>
  ${d==='tm'?spiT(r):''}${D?.A?`<div class="tip as"><b>L’astuce</b>${esc(D.A)}</div>`:''}${D?.V?`<h3>Pour changer</h3><p>${esc(D.V)}</p>`:''}
  <h3>À l’avance et conservation</h3><p>${conserve(r)}${d==='tm'&&n>4?' Au-delà de 4 portions, fais deux fournées : le bol est limité à 2,2 L.':''}</p>
  <p><small>${r.ing.some(x=>VOLA.includes(x[0]))?'Volaille : 74 °C à cœur, jus clair. ':''}Temps indicatifs, à ajuster selon ton appareil.${aut&&D?` Le pas à pas le plus complet est celui ${D.D==='pl'?'à la poêle ou casserole':'avec : '+DEV[D.D]}${D.T?' ou au Thermomix':''}.`:''} Photo indicative.${r.ia?' Recette inventée par Claude, à vérifier avant de cuisiner.':''}</small></p><div class="row">${btn('ban',(S.profile.non||[]).includes(r.id)?'Remettre dans mes semaines':'Ne plus me la proposer',r.id,'sm')}${S.recipes[r.id]?btn('recdel','Supprimer',r.id,'sm'):''}</div>`)}
const dureeT=s=>s>=3600?hm(Math.round(s/60)):s%60?hms(s):s/60+' min';
A.rlist=()=>{const {ing,n}=ui.cur;let k=0;for(const [id,g] of ing){const l=(S.list||[]).find(x=>x.id===id&&!x.ok),h=(S.pantry[id]||0)+(l?(l.q||1)*FOOD[id][6]*FOOD[id][7]:0);let miss=g*n-h;while(miss>g*n*.1){ajouter({id});miss-=FOOD[id][6]*FOOD[id][7];k++}}
  render();toast(k?`${k} paquet${k>1?'s':''} ajouté${k>1?'s':''} à ta liste de courses.`:'Tu as déjà tout, au frigo ou dans ta liste.')};

// ---------- cuisine guidée
const dials=L=>L.length?`<div class="dl">${L.slice(0,3).map(x=>`<div class="tm"><div><b>${x.d}</b>temps</div><div><b>${x.c||'Sans'}</b>chaleur</div><div><b>${x.i?'↺ ':''}${x.v||'1'}</b>${x.i?'inverse':'vitesse'}</div></div>`).join('')}</div>`:'';
function cook(r,ing,n=1){const d=devDe(r),K=cutsOf(r),E=etapes(r,d,n);
  ui.ck={name:r.name,ph:phId(r),i:0,ok:{},st:[{h:'Mise en place',t:`Pour ${n} portion${n>1?'s':''}. Coche au fur et à mesure.`,L:ing.map(([id,g])=>[FOOD[id][0],K[id]||'',qtyT(id,g*n)])},...E.map(s=>({h:s.h,t:plain0(s),s:s.s,m:s.m,l:r.name+' : '+s.h,g:uses(s.t,ing,n)})),{h:'À table',t:'Goûte, rectifie le sel et le poivre, puis sers.'+(DET[r.id]?.A?' Pour la prochaine fois : '+DET[r.id].A:''),z:conserve(r)}],end:r.id};openFull();cookV()}
// dans le pas à pas, les réglages sont affichés en grands cadrans et retirés du texte
const plain0=s=>s.t.replace(/\s*<[^>]*>/g,'').replace(/ ,/g,',').replace(/ \./g,'.').replace(/,\s*\./g,'.').trim();
function cookV(){const k=ui.ck,s=k.st[k.i],L=k.i===k.st.length-1,nx=k.st[k.i+1],D=s.s?.length||0,court=!D&&!s.L&&s.t.length<190;
  $('#fs').innerHTML=`${k.ph&&court?pic(k.ph,1):''}<div class="hbar"><b>${esc(k.name)}</b>${ib('fclose','x','Quitter')}</div><div class="pg">${k.st.map((_,i)=>`<i class="${i<=k.i?'on':''}"></i>`).join('')}</div><div id="tbs"></div>
  <div class="step ${k.ph&&court?'end':''} ${s.L?'mep':''}"><small class="nb">Étape ${k.i+1} sur ${k.st.length}${s.w?', '+esc(s.w):''}</small><h2>${esc(s.h)}</h2>${D?dials(s.s):''}${s.t?`<div class="tx">${esc(s.t)}</div>`:''}${s.L?`<ul class="l">${s.L.map(([a,b,c],i)=>`<li class="${k.ok[k.i+'.'+i]?'done':''}">${ck('cok',i,k.ok[k.i+'.'+i],a+' prêt')}<div class="g"><b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:''}</div><b class="n">${esc(c)}</b></li>`).join('')}</ul>`:''}${s.g?.length?`<div class="ig">${s.g.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}${s.m?.length?`<div class="row" style="font-size:16px">${[...new Set(s.m)].map(x=>btn('timer',ic('minut')+'Minuteur '+dureeT(x),x+'|'+(s.l||s.h),'p')).join('')}</div>`:''}${s.z?`<p class="z">${esc(s.z)}</p>`:''}</div>
  ${nx?`<p class="nx"><small>Ensuite</small> ${esc(nx.h)}</p>`:''}<div class="f2" style="gap:10px">${btn('cstep','Retour',-1)}${L?btn('cdone','Terminé','','p'):btn('cstep','Suivant',1,'p')}</div>`;full.scrollTop=0;bars()}
A.cok=v=>{const k=ui.ck,i=k.i+'.'+v;k.ok[i]?delete k.ok[i]:k.ok[i]=1;const y=full.scrollTop;cookV();full.scrollTop=y};
// glisser vers la gauche ou la droite pour changer d'étape
{let x0=null,y0=0;full.addEventListener('touchstart',e=>{x0=ui.ck&&e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});full.addEventListener('touchend',e=>{if(x0===null||!ui.ck)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dy)<60)A.cstep(dx<0?1:-1)},{passive:true})}

// ---------- batch cooking
const totB=x=>{const t={};x.it.ings.flat().forEach(([id,g])=>t[id]=(t[id]||0)+g);return Object.entries(t)};
// tous les légumes et viandes à couper, regroupés entre les recettes de la session
function mepB(b){const o={};for(const x of b.st){const K=cutsOf(x.it.r);for(const [id,g] of totB(x)){const e=o[id]=o[id]||{g:0,l:[]};e.g+=g;if(K[id])e.l.push([K[id],g,x.it.r.name])}}return Object.entries(o).sort((a,c)=>!!c[1].l.length-!!a[1].l.length||AISLE.indexOf(FOOD[a[0]][1])-AISLE.indexOf(FOOD[c[0]][1]))}
const coupeB=e=>{const u=[...new Set(e.l.map(x=>x[0]))];return u.length>1?e.l.map(x=>`${kg(Math.round(x[1]))} ${x[0]} pour ${x[2]}`).join(' ; '):u[0]||''};
function batchV(s,c){const B=batch(S.plan,s,c);if(!B.length)return`<p>Ta semaine est en mode « un peu chaque soir ». Passe en batch cooking pour tout cuisiner en une ou deux fois.</p><div class="row">${btn('regen','Changer','','p')}</div>`;
  return B.map((b,bi)=>{const N=b.st.reduce((a,x)=>a+x.it.n,0),M=mepB(b),C=M.filter(x=>x[1].l.length);return`<section class="hero sm">${plate(b.st[0].it.r,1)}<div class="w cap"><small>${esc(Dl(b.date))}</small><h1>${N} portions en ${b.total>=60?hm(b.total):b.total+' min'}</h1><small>${b.st.length} recettes cuisinées en parallèle</small><div class="row">${btn('bgo','Lancer la session guidée',bi,'p')}</div></div></section>
  <h2>Le déroulé</h2><div class="gantt">${b.st.map(x=>`<div><b>${esc(x.it.r.name)}</b> <small>${x.it.n} portion${x.it.n>1?'s':''}, ${DEV[x.dev]}</small><i><b style="left:${x.a/b.total*100}%;width:${x.prep/b.total*100}%"></b><b style="left:${x.c/b.total*100}%;width:${x.min/b.total*100}%"></b></i></div>`).join('')}<small>${document.documentElement.classList.contains('clair')?'Foncé':'Blanc'} : tu prépares. Orange : ça cuit tout seul, pendant ce temps tu avances sur la suite.</small></div>
  <h2>Tout couper en une fois</h2><p><small>Regroupé entre les recettes : tu ne sors la planche qu’une fois. Légumes d’abord, viande et poisson à la fin.</small></p><ul class="l ing">${C.map(([id,e])=>`<li>${vi(id)}<div class="g"><b>${esc(FOOD[id][0])}</b><small>${esc(coupeB(e))}</small></div><b class="n">${qtyT(id,e.g)}</b></li>`).join('')||'<li><small>Rien à découper cette fois.</small></li>'}</ul>
  ${Object.keys(b.dry).length?`<h2>Féculents à cuire</h2><ul class="l">${Object.entries(b.dry).map(([id,g])=>`<li><div class="g">${esc(FOOD[id][0])}</div><b class="n">${kg(Math.round(g))} secs</b></li>`).join('')}</ul>`:''}
  <h2>Où ranger les boîtes</h2><ul class="l">${b.st.map(x=>`<li><button class="th" data-a="rec" data-v="${esc(x.it.r.id)}" aria-label="Voir la recette">${plate(x.it.r)}</button><div class="g"><b>${esc(x.it.r.name)}</b><small>${boxes(b,x)}</small></div></li>`).join('')}</ul>`}).join('')+`<div class="tip"><b>Les trois règles</b>Refroidis en couche fine et mets au froid dans les 2 h. Garde 3 jours au frigo au maximum, congèle le reste. Réchauffe jusqu’à ce que ce soit brûlant au centre.</div>`}
A.bgo=v=>{const c=ctx(),b=batch(S.plan,solve(S.plan,c),c)[+v],E=[],N=b.st.reduce((a,x)=>a+x.it.n,0),M=mepB(b),fo=b.st.some(x=>x.dev==='fo'),q=x=>x>=0?'à '+x+' min':'';
  E.push({at:-4,h:'Prépare ta cuisine',t:`${b.st.length} recettes, ${N} portions. Vide l’évier et le lave-vaisselle, sors ${N} boîtes, deux planches (une pour la viande) et un saladier pour les épluchures.${fo?' Préchauffe le four.':''}`,g:b.st.map(x=>x.it.r.name)});
  const nv=M.filter(x=>x[1].l.length&&!/viande|poisson/.test(FOOD[x[0]][9])),vi=M.filter(x=>/viande|poisson/.test(FOOD[x[0]][9])),au=M.filter(x=>!x[1].l.length&&!vi.includes(x)),li=l=>l.map(([id,e])=>[FOOD[id][0],coupeB(e),qtyT(id,e.g)]);
  if(nv.length)E.push({at:-3.5,h:'Coupe tous les légumes',t:'Une fois pour toutes. Un bol par légume, et la planche rincée entre les oignons et le reste.',L:li(nv)});
  if(vi.length)E.push({at:-3.2,h:'Prépare viandes et poissons',t:'En dernier, sur la deuxième planche. Lave-toi les mains, puis garde au froid jusqu’à la cuisson.',L:li(vi)});
  if(au.length)E.push({at:-3,h:'Sors le reste',t:'Tout à portée de main.',L:li(au)});
  const D=Object.entries(b.dry);if(D.length)E.push({at:-1,h:'Lance les féculents',t:'Eau bouillante salée, une casserole par féculent. Égoutte dès qu’ils sont cuits et étale-les pour les refroidir vite.',g:D.map(([id,g])=>FOOD[id][0]+' '+kg(Math.round(g))+' (sec)'),m:[...new Set(D.map(([id])=>({riz:660,pates:540,patescomp:600,semoule:300,quinoa:780}[id])))],l:'Féculents'});
  for(const x of b.st){const T=totB(x),r=x.it.r,k=Math.ceil(x.it.n/CAP[x.dev]),P=etapes(r,x.dev,x.it.n).filter(s=>!(s.mc&&b.dry[s.mc]!==undefined)&&!(s.mc==='pates'&&b.dry.patescomp)),i0=P.findIndex(s=>s.s.length||s.m.length),w=r.name+', '+x.it.n+' portion'+(x.it.n>1?'s':'');
   const last=P.length>1&&/^(sers|dresse|a table|coupe)/i.test(nrm(P.at(-1).h))?P.pop():null;
   P.forEach((s,i)=>{const cu=i0>=0&&i>=i0;E.push({at:(cu?x.c:x.a)+i*.01,h:s.h,w:`${w}, ${q(cu?x.c:x.a)}${cu&&k>1?`, en ${k} fournées`:''}`,t:plain0(s),s:s.s,m:s.m,l:r.name+' : '+s.h,g:uses(s.t,T,1)})});
   E.push({at:x.end+.5,h:'Mets en boîte',w,t:`Répartis en ${x.it.n} boîte${x.it.n>1?'s':''}, couvercle entrouvert. ${boxes(b,x)}${last?' Au moment de manger : '+plain0(last):''}`,g:[]})}
  E.sort((a,b)=>a.at-b.at);E.push({h:'Tout au froid',t:'Ferme les boîtes tièdes, écris la date dessus et range-les dans les 2 h. Ce qui sera mangé après 3 jours part au congélateur.'});ui.ck={ph:'cuisine',name:'Batch du '+dl(b.date,{weekday:'long'}),i:0,ok:{},st:E};openFull();cookV()};
