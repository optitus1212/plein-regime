// Carte des recettes par catégories, et catalogue des ingrédients par rayon
const tg=t=>r=>(TAG[r.id]||'').split(' ').includes(t),aIng=(...l)=>r=>r.ing.some(([i])=>l.includes(i)),plat=f=>r=>r.slot==='plat'&&f(r);
const CAT={
  vol:['Par envie','Poulet et volaille',plat(aIng('poulet','dinde','cuisse','canard'))],via:['Par envie','Bœuf, porc et agneau',plat(aIng('boeuf5','steak','bourg','veau','agneau','porc','cotep','jambon','toulouse','merguez','chorizo','lardon','jcru'))],
  poi:['Par envie','Poissons et fruits de mer',plat(r=>r.ing.some(([i])=>/poisson/.test(FOOD[i][9])))],veg:['Par envie','Plats végétariens',plat(r=>isVeg(r))],
  pat:['Par envie','Pâtes et gnocchis',plat(aIng('pates','patescomp','gnocchi'))],riz:['Par envie','Riz et céréales',plat(aIng('riz','rizc','quinoa','boulgour','semoule','polenta','sarrasin'))],
  sou:['Par envie','Soupes et veloutés',tg('sou')],salb:['Par envie','Salades et bowls',r=>plat(tg('bow'))(r)||plat(tg('sal'))(r)],
  san:['Par envie','Burgers, wraps et pizzas',tg('san')],gra:['Par envie','Gratins',tg('gra')],fou:['Par envie','Plats au four',tg('fou')],mij:['Par envie','Plats mijotés',tg('mij')],fam:['Par envie','Classiques en famille',tg('fam')],
  suc:['Matin, desserts et encas','Petit-déjeuner sucré',tg('suc')],psa:['Matin, desserts et encas','Petit-déjeuner salé',r=>r.slot==='pdj'&&tg('sal')(r)],des:['Matin, desserts et encas','Desserts',tg('des')],
  boi:['Matin, desserts et encas','Smoothies et boissons',tg('boi')],enc:['Matin, desserts et encas','Encas sucrés',tg('enc')],sel:['Matin, desserts et encas','Encas salés',tg('sel')],
  fra:['Cuisines du monde','France',tg('fra')],ita:['Cuisines du monde','Italie',tg('ita')],asi:['Cuisines du monde','Asie',tg('asi')],jap:['Cuisines du monde','Japon',tg('jap')],ind:['Cuisines du monde','Inde',tg('ind')],
  ori:['Cuisines du monde','Maghreb et Orient',tg('ori')],mex:['Cuisines du monde','Mexique',tg('mex')],gre:['Cuisines du monde','Grèce et Méditerranée',r=>tg('gre')(r)||tg('med')(r)],esp:['Cuisines du monde','Espagne',tg('esp')],ame:['Cuisines du monde','États-Unis',tg('ame')],mon:['Cuisines du monde','Ailleurs dans le monde',r=>tg('mon')(r)||tg('afr')(r)],
  vgn:['Régimes','100 % végétal',tg('vgn')]};
// une recette inventée se range par ses ingrédients et son repas
for(const [k,s] of[['suc','pdj'],['enc','col']]){const f=CAT[k][2];CAT[k][2]=r=>f(r)||(!TAG[r.id]&&r.slot===s)}
const RFT={fav:'Favoris',vite:'20 min ou moins',prot:'40 g de protéines',eco:'Moins de 2 €',veg:'Sans viande ni poisson',cong:'Se congèle',tm:'Thermomix',af:'Airfryer',fo:'Four',mo:'Micro-ondes'};
RF.eco=r=>cost(r)<(r.slot==='plat'?2:1);
let TUI=null; // une photo différente par catégorie
const COUV={vol:'butterch',via:'keftas',poi:'saumonteri',veg:'tianfeta',pat:'crevpates',riz:'paellap',fra:'basquaise',des:'cremechoc',suc:'pancakes',boi:'smoothiemg'};
function tuiles(){if(TUI)return TUI;const vu=new Set;TUI={};for(const k of Object.keys(CAT)){const l=R.filter(CAT[k][2]),x=l.find(r=>r.id===COUV[k])||l.find(r=>!vu.has(r.id))||l[0];if(x){vu.add(x.id);TUI[k]={n:l.length,ph:x.id}}}return TUI}
function recettesV(){const T=tuiles(),k=ui.rc;
  const ch=`<input id="rq" aria-label="Chercher une recette" data-i="rq" type="search" enterkeyhint="search" value="${esc(ui.rq||'')}" placeholder="Plat, ingrédient, appareil…">`,fl=`<div class="sc" style="margin-top:14px">${Object.entries({...RFT,...(mam()?.t==='enc'?{mam:'Compatible grossesse'}:{})}).map(([f,t])=>`<button class="b sm" data-a="rf" data-v="${f}" aria-pressed="${(ui.rfs||[]).includes(f)}">${t}</button>`).join('')}</div>`;
  const ac=(k||ui.rq||(ui.rfs||[]).length)&&!(ui.rfs||[]).some(x=>x==='tm'||x.startsWith('a_'))?'':accRow();
  if(k)return`<div class="bk">${ib('rcat','ar','Toutes les catégories','')}<h2>${k==='tout'?'Toutes les recettes':CAT[k][1]}</h2></div>${ch}${fl}${ac}<div id="rl">${recList()}</div>`;
  const G={};for(const c in CAT)if(T[c])(G[CAT[c][0]]=G[CAT[c][0]]||[]).push(c);
  return ch+fl+ac+`<div id="rl">${ui.rq||(ui.rfs||[]).length?recList():recHome(G,T)}</div>`}
const recHome=(G,T)=>`<div class="row">${btn('rcat',`Voir les ${nf(recs().length)} recettes`,'tout','p')}${btn('fridge','Avec mon frigo','')}${btn('airec','En inventer une','')}</div>${Object.entries(G).map(([g,l])=>`<h2>${g}</h2><div class="cg">${l.map(c=>`<button class="ct" data-a="rcat" data-v="${c}">${pic(T[c].ph)}<b>${CAT[c][1]}</b><small>${T[c].n} recettes</small></button>`).join('')}</div>`).join('')}${idees()}`;
A.rcat=v=>{ui.rc=v;ui.rn=0;ui.rq='';ui.rfs=[];render();scrollTo(0,0)};
A.rf=v=>{const l=ui.rfs||[];ui.rfs=l.includes(v)?l.filter(x=>x!==v):[...l,v];ui.rn=0;const s=document.querySelector('.w .sc')?.scrollLeft;render();const e=document.querySelector('.w .sc');if(e&&s)e.scrollLeft=s};
A.rmore=()=>{ui.rn=(ui.rn||24)+24;$('#rl').innerHTML=recList()};
I.rq=t=>{ui.rq=t.value;ui.rn=0;const vide=!ui.rc&&!ui.rq&&!(ui.rfs||[]).length;if(vide){const T=tuiles(),G={};for(const c in CAT)if(T[c])(G[CAT[c][0]]=G[CAT[c][0]]||[]).push(c);$('#rl').innerHTML=recHome(G,T)}else $('#rl').innerHTML=recList()};
function recList(){const w=nrm(ui.rq||'').split(/\s+/).filter(Boolean),k=ui.rc,F0=ui.rfs||[];
  const l=recs().filter(r=>(!k||k==='tout'||CAT[k][2](r))&&F0.every(f=>RF[f](r))&&(!w.length||(t=>w.every(x=>t.includes(x)))(nrm([r.name,...r.ing.map(i=>FOOD[i[0]][0]),...Object.keys(r.cook).map(c=>DEV[c]),...Object.keys(CAT).filter(c=>CAT[c][2](r)).map(c=>CAT[c][1])].join(' '))))),n=ui.rn||24;
  if(w.length)l.sort((a,b)=>w.every(x=>nrm(b.name).includes(x))-w.every(x=>nrm(a.name).includes(x)));
  return`<p><small>${l.length?`${nf(l.length)} recette${l.length>1?'s':''}`:'Aucune recette ne réunit tout ça. Retire un filtre ou un mot.'}</small></p><div class="rg">${l.slice(0,n).map(r=>card(r)).join('')}</div>${l.length>n?`<div class="row">${btn('rmore','Voir la suite','','wide')}</div>`:''}`}

// ---------- ingrédients
const AISLE=['Fruits et légumes','Viandes et poissons','Frais','Boulangerie','Épicerie salée','Épicerie sucrée','Surgelés'];
const nomMag=()=>MAGS.includes(S.profile.magasin)?S.profile.magasin:'France';
const LIQ=new Set(['lait','soyalait','bavoine','bamande','huile','colza','coco','creme','coulis','sauce','balsa']);
const qte=(id,g)=>id==='oeuf'?`${nf(g/FOOD[id][8])} œufs`:LIQ.has(id)?(g>=1000?nf(g/1000,g%1000?1:0)+' L':nf(g/10)+' cl'):kg(g);
const uniq=()=>{const v={};return x=>{const k=nrm(x.n+'|'+x.b)+(x.pk||'');return v[k]?0:v[k]=1}};
function ingrV(){return`<input id="iq" aria-label="Chercher un ingrédient ou une marque" data-i="iq" type="search" enterkeyhint="search" autocomplete="off" value="${esc(ui.iq||'')}" placeholder="Aliment ou marque"><div class="sc" style="margin-top:14px">${['','tout',...AISLE].slice(ui.ir?0:0).filter(a=>a||ui.ir).map(a=>`<button class="b sm" data-a="iray" data-v="${a}" aria-pressed="${(ui.ir||'')===a}">${a==='tout'?'Tout':a||'Les rayons'}</button>`).join('')}</div><div id="il">${ingrList()}</div>`}
const ligneF=(id,c)=>{const f=FOOD[id],p=price(id,c),n=(S.list||[]).find(x=>x.id===id&&!x.ok)?.q||0;return`<li><button class="vb" data-a="item" data-v="${id}" aria-label="${esc(f[0])}">${vi(id)}</button><div class="g"><button data-a="item" data-v="${id}">${esc(f[0])}<small>${nf(f[2])} kcal, ${n1(f[3])} g de protéines pour 100 g</small><small>${eur(p.v)} le ${LIQ.has(id)?'litre':'kilo'}${p.src==='est'?', estimé':''}</small></button></div>${n?`<b class="n">${n}</b>`:''}${ib('ajf','plus','Ajouter '+esc(f[0])+' à la liste',id)}</li>`};
function ingrList(){const c=ctx(),w=nrm(ui.iq||'').split(/\s+/).filter(Boolean),ids=Object.keys(FOOD).filter(id=>(!ui.ir||ui.ir==='tout'||FOOD[id][1]===ui.ir)&&w.every(x=>nrm(FOOD[id][0]).includes(x))).sort((a,b)=>FOOD[a][0].localeCompare(FOOD[b][0],'fr'));
  if(!ui.ir&&!w.length)return`<p><small>${ids.length} ingrédients avec leurs prix ${nomMag()==='France'?'bas en France':'chez '+nomMag()}. La recherche couvre aussi 45 000 produits de marque.</small></p><div class="cg ray7">${AISLE.map(a=>{const l=ids.filter(i=>FOOD[i][1]===a);return l.length?`<button data-a="iray" data-v="${a}"><span>${l.slice(0,4).map(i=>vi(i)).join('')}</span><b>${a}</b><small>${l.length} aliments</small></button>`:''}).join('')}</div>`;
  let h=AISLE.map(a=>{const l=ids.filter(i=>FOOD[i][1]===a);return l.length?`<h2>${a} <small style="display:inline">${l.length}</small></h2><ul class="l">${l.map(i=>ligneF(i,c)).join('')}</ul>`:''}).join('');
  if(!w.length)return`<p><small>${ids.length} ingrédients utilisés dans les recettes, prix ${nomMag()==='France'?'bas en France':'chez '+nomMag()}. La recherche couvre aussi 3 385 aliments de la table Ciqual et 45 000 produits de marque.</small></p>`+h;
  if(!IDX){foodsDb().then(()=>{if($('#il'))$('#il').innerHTML=ingrList()}).catch(()=>{});h+='<p><small>Recherche dans les marques…</small></p>'}
  else{const go=(L,m)=>L.filter(x=>w.every(y=>x.s.includes(y))).sort((a,b)=>(b.s.startsWith(w[0])-a.s.startsWith(w[0]))||a.s.length-b.s.length).filter(uniq()).slice(0,m),o=go(IDX.o,40),q=go(IDX.c,30);ui.io=o;ui.ic=q;
    if(!IDX.o.length)attendre();
    if(o.length)h+=`<h2>Produits de marque</h2><ul class="l">${o.map((x,i)=>`<li><div class="g"><button data-a="ivoir" data-v="o|${i}">${esc(x.n)}<small>${esc([x.b,x.pk?kg(x.pk):''].filter(Boolean).join(', '))}</small><small>${nf(x.k)} kcal et ${n1(x.p)} g de protéines pour 100 g</small></button></div>${ib('ajm','plus','Ajouter '+esc(x.n)+' à la liste',i)}</li>`).join('')}</ul>`;
    if(q.length)h+=`<h2>Table Ciqual</h2><ul class="l">${q.map((x,i)=>`<li><div class="g"><button data-a="ivoir" data-v="c|${i}">${esc(x.n)}<small>${nf(x.k)} kcal et ${n1(x.p)} g de protéines pour 100 g</small></button></div></li>`).join('')}</ul>`}
  return h||'<p>Rien trouvé. Essaie un mot plus court.</p>'}
function attendre(){clearTimeout(attendre.t);attendre.t=setTimeout(()=>{if(IDX.o.length){if($('#il'))$('#il').innerHTML=ingrList()}else if(IDX.w&&$('#il'))attendre()},400)}
A.iray=v=>{ui.ir=v;const s=document.querySelector('.w .sc')?.scrollLeft;render();const e=document.querySelector('.w .sc');if(e)e.scrollLeft=s||0};
I.iq=t=>{ui.iq=t.value;clearTimeout(I.iq.t);I.iq.t=setTimeout(()=>{if($('#il'))$('#il').innerHTML=ingrList()},140)};
A.ivoir=v=>{const [t,i]=v.split('|');ui.slot=slotNow();qty((t==='o'?ui.io:ui.ic)[+i])};
A.ajf=id=>{ajouter({id});if($('#il'))$('#il').innerHTML=ingrList();toast(FOOD[id][0]+' : dans ta liste de courses.')};
A.ajm=i=>{const x=ui.io[+i];ajouter({n:[x.n,x.b].filter(Boolean).join(', ').slice(0,80),cb:x.cb});toast('Ajouté à ta liste de courses.')};
// ajoute un paquet : un ingrédient (id), un produit de marque (cb) ou un article libre
function ajouter(x){const L=S.list=S.list||[],e=L.find(y=>!y.ok&&(x.id?y.id===x.id:x.cb?y.cb===x.cb:y.n===x.n&&!y.id));if(e)e.q=(e.q||1)+1;else L.push({...x,q:1});if(x.id&&S.shop[x.id]){delete S.shop[x.id];save('shop')}save('list');if(x.cb&&!e)prixMarque(L.at(-1))}
