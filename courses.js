// Liste de courses par enseigne : comparaison des prix, relevés actualisés en ligne, liens vers les magasins
const SITE={Leclerc:q=>'https://www.e.leclerc/recherche?q='+q,Carrefour:q=>'https://www.carrefour.fr/s?q='+q,Auchan:q=>'https://www.auchan.fr/recherche?text='+q,Lidl:q=>'https://www.lidl.fr/q/search?q='+q,'Super U':q=>'https://www.coursesu.com/recherche?q='+q,
  'Intermarché':q=>'https://duckduckgo.com/?q=site%3Aintermarche.com+'+q,Aldi:q=>'https://duckduckgo.com/?q=site%3Aaldi.fr+'+q,Monoprix:q=>'https://duckduckgo.com/?q=site%3Acourses.monoprix.fr+'+q,Franprix:q=>'https://duckduckgo.com/?q=site%3Afranprix.fr+'+q};
const site=(m,n)=>SITE[m](encodeURIComponent(n.replace(/ \d+ %/,'').replace(/ (en boîte|surgelée?s?|frais|fraîche)$/,'')));
const jma=d=>d?dl(`20${d.slice(0,2)}-${d.slice(2,4)}-${d.slice(4)}`,{day:'numeric',month:'short',...(d.slice(0,2)===today().slice(2,4)?{}:{year:'2-digit'})}):'';
const src=p=>p.src==='perso'?'ton prix'+(p.d?', '+jma(p.d):''):p.src==='est'?'estimé':p.src==='fr'?'prix bas':'relevé le '+jma(p.d);
// l'article le moins cher relevé pour un ingrédient dans une enseigne
function article(id,m){const l=(S.op?.p?.[id]?.[m]||[]).filter(x=>x[2]).map(x=>({v:x[0],d:x[1],n:x[2],e:x[3],g:x[4],o:x[5]})),b=window.ART?.[id]?.[m];if(b)l.push({v:b[2]/b[3]*1000,d:b[4],n:b[0]+(b[1]&&!nrm(b[0]).includes(nrm(b[1]))?', '+b[1]:''),e:b[2],g:b[3]});return l.sort((x,y)=>x.v-y.v)[0]}
const artT=a=>`${a.n}, ${eur(a.e)} les ${kg(a.g)}`;

// tout ce qu'il faut acheter : la semaine prévue et ce que tu ajoutes
function panier(c){const by={};let conso=0;
  if(S.plan&&!S.profile.seul){const s=shopping(solve(S.plan,c),S.plan,c);conso=s.conso;for(const r of s.rows)by[r.id]={...r,sem:r.n}}
  for(const x of S.list||[])if(x.id&&FOOD[x.id]){const r=by[x.id]||(by[x.id]={id:x.id,need:0,have:c.pantry[x.id]||0,n:0,pack:FOOD[x.id][6],sem:0,pr:price(x.id,c)});r.n+=x.q||1;r.plus=x.q||1;r.cost=r.n*r.pack/1000*r.pr.v}
  const rows=Object.values(by),libre=(S.list||[]).map((x,i)=>({...x,i})).filter(x=>!x.id),pm=x=>prixLibre(x,S.profile.magasin);
  return{rows,libre,caisse:rows.reduce((a,r)=>a+(r.n?r.cost:0),0)+libre.reduce((a,x)=>a+(pm(x)?.v||0)*(x.q||1),0),conso}}
function prixLibre(x,m){const P=x.px||{},a=P[m];if(a)return{v:a[0],d:a[1],src:'rel'};const l=Object.entries(P);if(!l.length)return null;if(!MAGS.includes(m))return{v:Math.min(...l.map(e=>e[1][0])),src:'fr'};return{v:l.reduce((s,[k,e])=>s+e[0]/(NIV[k]||1),0)/l.length*NIV[m],src:'est'}}
// total de la liste dans une enseigne
function chez(m,P,c){let t=0,rel=0,est=0,sans=0;for(const r of P.rows){if(!r.n||S.shop[r.id])continue;const p=prixChez(r.id,m,c);t+=r.n*r.pack/1000*p.v;p.src==='est'?est++:rel++}
  for(const x of P.libre){if(x.ok)continue;const p=prixLibre(x,m);if(!p){sans++;continue}t+=p.v*(x.q||1);p.src==='est'?est++:rel++}return{m,t,rel,est,sans}}
// une enseigne dont moins de 4 prix sur 10 sont relevés passe à la fin : son total est surtout une estimation
const classer=(P,c)=>MAGS.map(m=>{const x=chez(m,P,c);x.flou=x.rel<(x.rel+x.est)*.4;return x}).sort((a,b)=>a.flou-b.flou||a.t-b.t);

function coursesV(c){const P=panier(c),m=nomMag(),fr=m==='France',R0=P.rows.filter(r=>r.n),ok=R0.filter(r=>S.shop[r.id]).length+P.libre.filter(x=>x.ok).length,nb=R0.length+P.libre.length,by={};
  P.rows.forEach(r=>(by[FOOD[r.id][1]]=by[FOOD[r.id][1]]||[]).push(r));
  const aj=`<div class="row">${btn('ajart',ic('plus')+'Ajouter un article','','p')}${btn('sub','Voir les rayons','ingr')}</div>`;
  if(!P.rows.length&&!P.libre.length)return`<p>Ta liste est vide. Ajoute des articles un par un, ou pars d’une semaine de repas : les quantités se calculent toutes seules.</p>${aj}${S.plan?S.profile.seul?`<div class="row">${btn('seul','Reprendre les repas de ma semaine')}</div>`:'':`<div class="row">${btn('sub','Créer une semaine de repas','semaine')}</div>`}${majV()}`;
  const K=classer(P,c),reste=R0.filter(r=>!S.shop[r.id]).reduce((a,r)=>a+r.cost,0)+P.libre.filter(x=>!x.ok).reduce((a,x)=>a+(prixLibre(x,m)?.v||0)*(x.q||1),0),moi=K.find(x=>x.m===m),fini=ok===nb;
  return`${fini?'':`<div class="mgs" role="group" aria-label="Choisir l’enseigne">${K.map((x,i)=>`<button data-a="setmag" data-v="${x.m}" aria-pressed="${x.m===m}"${x.flou?' class="flou"':''}><small>${x.flou?'Surtout estimé':i?'':'Le moins cher'}</small><b>${x.m}</b><span class="n">${eur(x.t)}</span><small>${x.rel} prix relevé${x.rel>1?'s':''} sur ${x.rel+x.est}</small></button>`).join('')}</div>`}
  <div class="kp"><div class="hi"><b class="n">${eur(P.caisse)}</b><small>${fr?'au prix bas en France':'chez '+m}${S.plan&&!S.profile.seul?`, budget ${nf(S.profile.budget)} €`:''}</small></div><div><b class="n">${eur(reste)}</b><small>encore à prendre</small></div><div><b class="n">${ok}/${nb}</b><small>articles pris</small></div></div>
  ${moi&&moi.sans?`<p><small>${moi.sans} article${moi.sans>1?'s':''} sans prix connu, non compté${moi.sans>1?'s':''}.</small></p>`:''}${aj.replace('</div>',btn('compare','Comparer')+'</div>')}${majV()}
  ${Object.entries(by).sort((a,b)=>AISLE.indexOf(a[0])-AISLE.indexOf(b[0])).map(([a,l])=>`<h2>${a}</h2><ul class="l">${l.sort((x,y)=>!!y.n-!!x.n||y.cost-x.cost).map(r=>{const at=!fr&&r.n&&article(r.id,m);return`<li class="${r.n&&!S.shop[r.id]?'':'done'}">${ck('tick',r.id,!r.n||S.shop[r.id],FOOD[r.id][0]+' pris',!r.n)}${vi(r.id)}<div class="g"><button data-a="item" data-v="${r.id}">${esc(FOOD[r.id][0])}<small>${r.n?`${r.n} x ${qte(r.id,r.pack)}`:'tu en as déjà assez'}</small>${at?`<small>${esc(artT(at))}</small>`:''}</button></div><div class="r">${r.n?eur(r.cost)+`<br><small>${src(r.pr)}</small>`:''}</div></li>`}).join('')}</ul>`).join('')}
  ${P.libre.length?`<h2>Autres articles</h2><ul class="l">${P.libre.map(x=>{const p=prixLibre(x,m);return`<li class="${x.ok?'done':''}">${ck('ltick',x.i,x.ok,x.n)}<div class="g">${x.cb?`<button data-a="lart" data-v="${x.i}">`:''}${esc(x.n)}${x.q>1?`<small>${x.q} fois</small>`:''}${x.cb?'</button>':''}</div>${p?`<div class="r">${eur(p.v*(x.q||1))}<br><small>${src(p)}</small></div>`:''}${ib('ldel','x','Retirer '+esc(x.n),x.i)}</li>`}).join('')}</ul>`:''}
  <div class="row" style="margin-top:22px">${btn('store','J’ai fini mes courses','','p')}${btn('copylist','Copier la liste')}${btn('receipt','Lire un ticket')}${S.plan?btn('seul',S.profile.seul?'Ajouter les repas de ma semaine':'Retirer les repas de ma semaine'):''}</div>
  <p><small>Les enseignes ne publient pas leurs prix. Ceux-ci viennent de tickets et d’étiquettes photographiés en magasin, réunis par <a href="https://prices.openfoodfacts.org">Open Prices</a> (Open Food Facts, licence ODbL), et peuvent changer d’un magasin à l’autre. « Estimé » : pas de relevé pour cet article, calcul d’après le niveau de prix de l’enseigne. Touche un article pour voir toutes les enseignes ou noter le prix que tu vois.</small></p>`}
const majV=()=>{const t=S.op?.t;return`<div class="maj"><small>${opOn?'Recherche des nouveaux prix…':t?`Prix actualisés ${dl(new Date(t).toLocaleDateString('sv'))===dl(today())?'aujourd’hui':'le '+dl(new Date(t).toLocaleDateString('sv'))} à ${new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:'Prix du 24 décembre 2026, pas encore actualisés'}</small>${opOn?'':btn('maj','Actualiser','','sm')}</div>`};

A.ajart=()=>{ui.aq='';sheet(`<h2>Ajouter un article</h2><input id="aq" aria-label="Chercher un article" data-i="aq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Poulet, café, marque…"><ul class="l" id="al"></ul>`);ajList();foodsDb().then(ajList).catch(()=>{})};
function ajList(){const el=$('#al');if(!el)return;const t=val('aq').trim(),w=nrm(t).split(/\s+/).filter(Boolean),c=ctx(),m=nomMag();
  const id=Object.keys(FOOD).filter(i=>w.every(x=>nrm(FOOD[i][0]).includes(x))).sort((a,b)=>w.length?nrm(FOOD[b][0]).startsWith(w[0])-nrm(FOOD[a][0]).startsWith(w[0]):FOOD[a][0].localeCompare(FOOD[b][0],'fr')).slice(0,w.length?20:200);
  const o=w.length&&IDX?.o.length?IDX.o.filter(x=>w.every(y=>x.s.includes(y))).sort((a,b)=>b.s.startsWith(w[0])-a.s.startsWith(w[0])||a.s.length-b.s.length).filter(uniq()).slice(0,25):[];ui.io=o;
  el.innerHTML=id.map(i=>{const p=price(i,c),n=(S.list||[]).find(x=>x.id===i&&!x.ok)?.q;return`<li>${vi(i)}<div class="g">${esc(FOOD[i][0])}<small>${qte(i,FOOD[i][6])}, ${eur(p.v*FOOD[i][6]/1000)} ${m==='France'?'':'chez '+m}${p.src==='est'?' (estimé)':''}</small></div>${n?`<b class="n">${n}</b>`:''}${ib('ajx','plus','Ajouter '+esc(FOOD[i][0]),'f|'+i)}</li>`}).join('')+(t?`<li><div class="g">« ${esc(t)} »<small>article libre, sans prix</small></div>${ib('ajx','plus','Ajouter cet article','t|')}</li>`:'')+o.map((x,i)=>`<li><div class="g">${esc(x.n)}<small>${esc([x.b,x.pk?kg(x.pk):''].filter(Boolean).join(', '))}</small></div>${ib('ajx','plus','Ajouter '+esc(x.n),'o|'+i)}</li>`).join('')}
I.aq=()=>{clearTimeout(ajList.t);ajList.t=setTimeout(ajList,140)};
A.ajx=v=>{const [k,i]=v.split('|');if(k==='f')ajouter({id:i});else if(k==='o'){const x=ui.io[+i];ajouter({n:[x.n,x.b].filter(Boolean).join(', ').slice(0,80),cb:x.cb})}else{const n=val('aq').trim().slice(0,60);if(!n)return;ajouter({n})}ajList();render();toast('Ajouté à ta liste.')};
A.seul=()=>{S.profile.seul=S.profile.seul?0:1;save('profile');render()};

A.compare=()=>{const c=ctx(),P=panier(c),K=classer(P,c);if(!K[0]||!(K[0].t>0))return toast('Ta liste est vide ou déjà toute cochée.');
  // meilleur partage entre deux enseignes, article par article
  const L=P.rows.filter(r=>r.n&&!S.shop[r.id]).map(r=>({n:FOOD[r.id][0],p:Object.fromEntries(MAGS.map(m=>{const x=prixChez(r.id,m,c);return[m,[x.v*r.n*r.pack/1000,x.src!=='est']]}))}));let B=null;
  const sur=K.filter(x=>!x.flou).map(x=>x.m);
  for(const a of sur)for(const b of sur)if(a<b){let t=0,na=[],nb=[];for(const x of L){const g=x.p[a][1]||x.p[b][1],pa=x.p[a],pb=x.p[b],k=g&&pa[1]!==pb[1]?(pa[1]?pa[0]<=pb[0]*1.1:pb[0]>pa[0]*1.1):pa[0]<=pb[0];k?na.push(x.n):nb.push(x.n);t+=k?pa[0]:pb[0]}if(!B||t<B.t)B={a,b,t,na,nb}}
  const ap=K[0].t-chezL(K[0].m,L),ec=K[0].t-(B?B.t+ap:0),mx=Math.max(...K.map(x=>x.t));
  sheet(`<h2>Comparer les enseignes</h2><p>Total de ce qu’il te reste à prendre.</p><ul class="l cmp">${K.map((x,i)=>`<li><div class="g"><b>${x.m}</b>${bar(x.t/mx,x.flou?'#77746e':i?'':'var(--ok)')}<small>${x.flou?'Surtout estimé : ':''}${x.rel} prix relevé${x.rel>1?'s':''}, ${x.est} estimé${x.est>1?'s':''}${x.sans?`, ${x.sans} sans prix`:''}</small></div><b class="n">${eur(x.t)}</b>${x.m===nomMag()?'<small>choisi</small>':kbtn('setmag','Choisir',x.m)}</li>`).join('')}</ul>
  ${B&&L.length>3&&ec>.5&&B.na.length&&B.nb.length?`<h3>En deux magasins : ${eur(B.t+ap)}</h3><p>${eur(ec)} de moins que tout prendre chez ${K[0].m}.</p><ul class="l"><li><div class="g"><b>${B.a}</b><small>${esc(B.na.join(', '))}</small></div></li><li><div class="g"><b>${B.b}</b><small>${esc(B.nb.join(', '))}</small></div></li></ul>`:''}
  <p><small>Plus il y a de prix relevés, plus le total est fiable. Une enseigne surtout estimée passe en bas de la liste, même si son total paraît plus bas.</small></p><div class="row">${btn('setmag','Prix bas en France, toutes enseignes','France','sm')}</div>`)};
const chezL=(m,L)=>L.reduce((a,x)=>a+x.p[m][0],0);
A.setmag=v=>{S.profile.magasin=v;save('profile');if(dlg.open)dlg.close();const s=document.querySelector('.mgs')?.scrollLeft;render();const e=document.querySelector('.mgs');if(e)e.scrollLeft=s||0};
A.tick=v=>{S.shop[v]?delete S.shop[v]:S.shop[v]=1;save('shop');const s=document.querySelector('.mgs')?.scrollLeft;render();const e=document.querySelector('.mgs');if(e)e.scrollLeft=s||0};
A.ldel=v=>{S.list.splice(+v,1);save('list');render()};A.ltick=v=>{S.list[+v].ok=!S.list[+v].ok;save('list');render()};

// ---------- fiche d'un ingrédient : enseignes, valeurs, recettes
A.item=id=>{const c=ctx(),rp=panier(c).rows.find(r=>r.id===id),nr=rp?rp.n-(rp.plus||0):0,f=FOOD[id],L=MAGS.map(m=>({m,p:prixChez(id,m,c),a:article(id,m)})).sort((a,b)=>a.p.v-b.p.v),e=(S.list||[]).find(x=>x.id===id&&!x.ok),rs=recs().filter(r=>r.ing.some(x=>x[0]===id)),mi=MICRO[id]||[];ui.it=id;
  sheet(`<h2>${esc(f[0])}</h2><div class="vt">${vi(id,'gd')}<div><b class="n">${eur(L[0].p.v)}</b><small>le ${LIQ.has(id)?'litre':'kilo'} chez ${L[0].m}, le moins cher${L[0].p.src==='est'?', estimé':''}</small></div></div><div class="kp"><div class="hi"><b class="n">${nf(f[2])}</b><small>kcal pour 100 g</small></div><div><b class="n">${n1(f[3])} g</b><small>protéines</small></div><div><b class="n">${n1(f[4])} g</b><small>glucides</small></div><div><b class="n">${n1(f[5])} g</b><small>lipides</small></div></div><p><small>${n1(mi[0]||0)} g de fibres, ${n1(mi[1]||0)} g de sucres, ${n1(mi[3]||0)} g de sel. Table Ciqual.</small></p>
  <div class="qte"><div class="g"><b>${nr?'En plus de mes repas':'Dans ma liste'}</b><small>${nr?`déjà ${nr} pour mes repas, `:''}paquet de ${qte(id,f[6])}</small></div>${btn('qmoins','−',id,'sm')}<b class="n">${e?.q||0}</b>${btn('qplus','+',id,'sm')}</div>
  <h3>Prix par enseigne</h3><ul class="l">${L.map(x=>`<li><div class="g"><button data-a="pxed" data-v="${id}|${x.m}">${x.m}<small>${src(x.p)}${x.p.n>1?`, ${x.p.n} relevés`:''}</small>${x.a?`<small>${esc(artT(x.a))}${x.a.o?', '+esc(x.a.o):''}, le ${jma(x.a.d)}</small>`:''}</button></div><div class="r">${eur(x.p.v)}<br><small>le ${LIQ.has(id)?'litre':'kilo'}</small></div><a class="ib" href="${site(x.m,f[0])}" aria-label="Voir ${esc(f[0])} sur le site ${x.m}">${ic('lien')}</a></li>`).join('')}</ul><p><small>Touche une enseigne pour noter le prix vu en rayon. La flèche ouvre le site du magasin, où le prix est celui du moment.</small></p>
  ${F('ih','Quantité déjà chez toi (g ou ml)',Math.round(S.pantry[id]||0),'numeric')}<div class="row">${btn('itemok','Enregistrer la quantité',id)}</div>
  ${rs.length?`<h3>${rs.length} recette${rs.length>1?'s':''} avec ${esc(f[0].toLowerCase())}</h3><div class="rg">${rs.slice(0,8).map(r=>card(r)).join('')}</div>${rs.length>8?`<div class="row">${btn('avec','Voir toutes les recettes',id,'wide')}</div>`:''}`:''}`)};
A.avec=id=>{dlg.close();ui.sub='recettes';ui.rc='tout';ui.rfs=[];ui.rq=FOOD[id][0];ui.rn=0;go()};
const reItem=id=>{const y=dlg.scrollTop;A.item(id);dlg.scrollTop=y};
A.qplus=id=>{ajouter({id});render();reItem(id)};
A.qmoins=id=>{const L=S.list||[],i=L.findIndex(x=>x.id===id&&!x.ok);if(i<0)return;if((L[i].q||1)>1)L[i].q--;else L.splice(i,1);save('list');render();reItem(id)};
A.itemok=id=>{S.pantry[id]=clamp(num(val('ih')),0,50000);save('pantry');dlg.close();render();toast('Quantité notée.')};
A.pxed=v=>{const [id,m]=v.split('|'),o=S.px[m]?.[id],p=prixChez(id,m,ctx()),g=o?.g||FOOD[id][6];sheet(`<h2>${esc(FOOD[id][0])}, ${m}</h2><div class="f2">${F('pe','Prix du paquet (€)',nf(o?.e||p.v*g/1000,2))}${F('pg','Poids (g ou ml)',g,'numeric')}</div><div class="row">${btn('pxok','Enregistrer',v,'p')}${o?btn('pxrst','Oublier mon prix',v):''}<a class="b" href="${site(m,FOOD[id][0])}">Ouvrir le site ${m}</a></div><p><small>Ton prix passe devant les relevés pour cette enseigne.</small></p>`)};
A.pxok=v=>{const [id,m]=v.split('|'),e=num(val('pe')),g=num(val('pg')),k=e/g*1000;if(!(e>0&&g>0)||k>500)return toast('Vérifie le prix et le poids.');(S.px[m]=S.px[m]||{})[id]={v:Math.round(k*100)/100,e,g,d:today().slice(2).replace(/-/g,'')};save('px');render();A.item(id);toast('Prix noté chez '+m+'.')};
A.pxrst=v=>{const [id,m]=v.split('|');delete S.px[m][id];save('px');render();A.item(id)};
const mettrePrix=(id,v)=>{const m=S.profile.magasin;if(MAGS.includes(m)){(S.px[m]=S.px[m]||{})[id]={v,d:today().slice(2).replace(/-/g,'')};save('px')}else{S.prices[id]=v;save('prices')}};
IC.lien='<path d="M8 16L18 6M10 6h8v8"/>';

A.store=()=>{const P=panier(ctx()),l=P.rows.filter(r=>r.n&&S.shop[r.id]),k=P.libre.filter(x=>x.ok),n=l.length+k.length,t=l.reduce((a,r)=>a+r.cost,0)+k.reduce((a,x)=>a+(prixLibre(x,S.profile.magasin)?.v||0)*(x.q||1),0);if(!n)return toast('Coche d’abord les articles achetés.');sheet(`<h2>Courses terminées</h2><p>${n>1?n+' articles pris':'1 article pris'}. ${l.length?'Les aliments vont au frigo. ':''}Note le montant payé pour suivre ton budget.</p>${F('sm','Payé en caisse (€)',nf(t,2))}<div class="row">${btn('storeok','Ranger et noter','','p wide')}</div>`)};
A.storeok=()=>{const P=panier(ctx()),l=P.rows.filter(r=>r.n&&S.shop[r.id]),n=l.length+P.libre.filter(x=>x.ok).length;for(const r of l)S.pantry[r.id]=(S.pantry[r.id]||0)+r.n*FOOD[r.id][6]*FOOD[r.id][7];S.list=(S.list||[]).filter(x=>x.id?!S.shop[x.id]:!x.ok);S.shop={};const e=num(val('sm'));if(e>0){const id='d'+Date.now();S.spend[id]={id,date:today(),e:Math.min(e,5000),n:MAGS.includes(S.profile.magasin)?'Courses '+S.profile.magasin:'Courses'};saveI('spend',id)}save('pantry');save('shop');save('list');dlg.close();render();toast(n>1?n+' articles rangés.':'Article rangé.')};
A.copylist=()=>{const c=ctx(),P=panier(c),m=nomMag();copy([...(m==='France'?[]:['Courses '+m]),...P.rows.filter(r=>r.n&&!S.shop[r.id]).map(r=>`- ${FOOD[r.id][0]} : ${r.n} x ${qte(r.id,r.pack)}`),...P.libre.filter(x=>!x.ok).map(x=>'- '+x.n+(x.q>1?' x '+x.q:''))].join('\n'))};

// ---------- prix en ligne : nouveaux relevés Open Prices, sans compte
let opOn=0,RGL=null;const OPU='https://prices.openfoodfacts.org/api/v1/prices?currency=EUR&location__osm_address_country_code=FR';
const enseigne=l=>{const s=((l?.osm_brand||'')+' '+(l?.osm_name||'')).toLowerCase();return/leclerc/.test(s)?'Leclerc':/carrefour/.test(s)?'Carrefour':/lidl/.test(s)?'Lidl':/auchan/.test(s)?'Auchan':/intermarch/.test(s)?'Intermarché':/super u|hyper u|u express|système u|marché u/.test(s)?'Super U':/aldi/.test(s)?'Aldi':/monoprix/.test(s)?'Monoprix':/franprix/.test(s)?'Franprix':''};
// rattache un relevé à un ou plusieurs ingrédients : [[ingrédient, prix au kilo, grammes]]
function lire(x){if(!RGL)RGL=Object.entries(REGLES).map(([id,[t,i,e,v,pc]])=>[id,t.split('|'),i&&RegExp(i),e&&RegExp(e),v?v.split('|'):[],pc]);
  const pr=+x.price,o=[];if(!(pr>0)||x.duplicate_of)return o;
  if(x.type==='CATEGORY'){for(const r of RGL)if(r[4].includes(x.category_tag)){const v=x.price_per==='KILOGRAM'?pr:x.price_per==='UNIT'&&r[5]?pr/r[5]:0;if(v)o.push([r[0],v,0])}}
  else{const p=x.product||{},T=p.categories_tags||[],n=String(p.product_name||'').toLowerCase(),q=+p.product_quantity;
    for(const r of RGL){if(!r[1].some(t=>T.includes(t))||r[2]&&!r[2].test(n)||r[3]&&r[3].test(n))continue;
      if(r[0]==='oeuf'){const k=q>200?q/55:+(n.match(/(?:x ?|^| )(\d{1,2})\b/)||[])[1];if(k>=4&&k<=36)o.push(['oeuf',pr/k*1000/55,k*55])}else if(q>0)o.push([r[0],pr/q*1000,q])}}
  return o.filter(([id,v])=>PRICE[id]&&v>PRICE[id][0]*.4&&v<PRICE[id][0]*3)}
async function majPrix(){if(opOn)return-1;opOn=1;const O=S.op.p?S.op:(S.op={p:{},c:'2026-12-22T00:00:00Z'});let n=0,v=0,pg=1,dep=O.c;majAff();
  try{for(let k=0;k<30;k++){const r=await net(`${OPU}&created__gte=${encodeURIComponent(dep)}&order_by=created&size=100&page=${pg}`),L=r.items||[];
      for(const x of L){if(x.created)O.c=x.created;v++;const m=enseigne(x.location);if(!m)continue;const d=String(x.date||'').slice(2,10).replace(/-/g,'');if(!/^\d{6}$/.test(d)||d<'260601')continue;
        for(const [id,k1,g] of lire(x)){const a=(O.p[id]=O.p[id]||{})[m]||(O.p[id][m]=[]),e=[Math.round(k1*100)/100,d];if(x.type!=='CATEGORY')e.push(String(x.product?.product_name||x.product_name||'').slice(0,60),+x.price,Math.round(g),String(x.location?.osm_address_city||'').slice(0,30));
          if(a.some(y=>y[0]===e[0]&&y[1]===e[1]&&y[2]===e[2]))continue;a.push(e);a.sort((p,q)=>q[1].localeCompare(p[1]));a.length=Math.min(a.length,6);n++}}
      if(L.length<100)break;pg++}
    for(const x of S.list||[])if(x.cb&&!x.ok)await prixMarque(x,1);
    O.t=Date.now();save('op')}catch(e){opOn=0;majAff();if(v)save('op');return-1}
  opOn=0;TUIL();return n}
const TUIL=()=>{if(ui.tab==='repas'&&!dlg.open&&(ui.sub==='courses'||ui.sub==='ingr')&&document.activeElement?.tagName!=='INPUT')render();else majAff()};
const majAff=()=>{const e=document.querySelector('.maj');if(e)e.outerHTML=majV()};
A.maj=async()=>{const n=await majPrix();toast(n<0?'Pas de connexion pour l’instant. Les derniers prix connus restent affichés.':n?`${nf(n)} nouveau${n>1?'x':''} prix trouvé${n>1?'s':''}.`:'Tu as déjà les derniers prix relevés.')};
// prix d'un produit de marque, par son code-barres
async function prixMarque(x,muet){try{const r=await net(`${OPU}&product_code=${encodeURIComponent(x.cb)}&order_by=-date&size=100`),P={};for(const y of r.items||[]){const m=enseigne(y.location),d=String(y.date||'').slice(2,10).replace(/-/g,'');if(m&&+y.price>0&&!P[m]&&d>='250601')P[m]=[+y.price,d,String(y.location?.osm_address_city||'').slice(0,30)]}x.px=P;save('list');if(!muet)TUIL()}catch(e){if(muet)throw e}}
A.lart=i=>{const x=S.list[+i],L=Object.entries(x.px||{}).sort((a,b)=>a[1][0]-b[1][0]);sheet(`<h2>${esc(x.n)}</h2>${L.length?`<h3>Prix relevés</h3><ul class="l">${L.map(([m,p])=>`<li><div class="g"><b>${m}</b><small>${p[2]?esc(p[2])+', ':''}le ${jma(p[1])}</small></div><b class="n">${eur(p[0])}</b></li>`).join('')}</ul>`:'<p>Aucun prix relevé pour ce produit précis.</p>'}<h3>Sur le site du magasin</h3><div class="row">${MAGS.map(m=>`<a class="b sm" href="${site(m,x.n.split(',')[0])}">${m}</a>`).join('')}</div>`)};
// au démarrage puis au plus une fois toutes les 6 heures
const majAuto=()=>{if(S.profile&&Date.now()-(S.op?.t||0)>6*36e5)majPrix()};
