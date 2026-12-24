// Guide : premiers pas, visite, aide de chaque écran, recherche d'une action
const vi=(id,g='')=>`<img class="vi ${g}" src="ph/i-${id}.webp" alt="" loading="lazy" decoding="async">`;
IC.loupe='<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>';IC.aide='<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 0c0 2-2.500 2-2.500 4M12 17h.01"/>';IC.maison='<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>';
// ---------- premiers pas : étapes cochées toutes seules
const PAS=[
['niveau','Choisis ton niveau','L’appli montre l’essentiel, ou tout.','niveau','',()=>!!S.profile.niv],
['repas','Regarde ta semaine de repas','Touche un plat pour voir la recette, ou change-le.','gvu','semaine',()=>S.profile.vu?.semaine],
['courses','Prépare tes courses','La liste est déjà faite. Choisis l’enseigne la moins chère.','gvu','courses',()=>S.profile.vu?.courses||Object.values(S.spend).length],
['note','Note ton premier repas','Un appui sur « Je l’ai mangé », ou sur le bouton + en bas.','gnote','',()=>Object.values(S.days).some(d=>eaten(d).k>0)],
['prog','Crée ton programme de sport','7 questions : objectif, temps, matériel, zones sensibles.','wz','',()=>!!S.prog?.o||S.prog?.id&&S.prog.id!=='perso'||S.profile.vu?.prog]];
const pasFaits=()=>PAS.filter(p=>p[5]()).length;
const guideC=()=>{if(S.profile.guide==='fin')return'';const n=pasFaits(),nx=PAS.find(p=>!p[5]());if(!nx)return`<section class="card gui"><b>Tu es prêt</b><p>Les premiers pas sont faits. À partir de maintenant, suis simplement la liste du jour.</p><div class="row">${btn('gfin','Ranger le guide','','p')}</div></section>`;
  return`<section class="card gui"><small>Premiers pas, étape ${n+1} sur ${PAS.length}</small><div class="pg">${PAS.map(p=>`<i class="${p[5]()?'on':''}"></i>`).join('')}</div><b>${nx[1]}</b><p>${nx[2]}</p><div class="row">${btn(nx[3],'On y va',nx[4],'p')}${btn('guide','Voir les étapes')}</div></section>`};
A.guide=()=>sheet(`<h2>Tes premiers pas</h2><p>Fais-les dans l’ordre, dix minutes en tout. Chaque étape se coche toute seule.</p><ul class="l">${PAS.map(p=>{const f=p[5]();return`<li class="${f?'done':''}"><span class="pt ${f?'ok':''}">${TICK}</span><div class="g"><button data-a="${p[3]}" data-v="${p[4]}">${p[1]}<small>${p[2]}</small></button></div>${ic('av')}</li>`}).join('')}</ul><div class="row">${btn('tuto','Visite guidée de l’appli','','wide')}</div><div class="row">${btn('gfin','Je me débrouille, ranger le guide','','wide')}</div>`);
A.gfin=()=>{S.profile.guide='fin';save('profile');if(dlg.open)dlg.close();render();toast('Guide rangé. Tu le retrouves dans l’aide, le point d’interrogation en haut.')};
const vu=k=>{S.profile.vu={...(S.profile.vu||{}),[k]:1};save('profile')};
A.gvu=v=>{vu(v);A.sub(v)};A.gnote=()=>{if(dlg.open)dlg.close();A.log()};
A.niveau=()=>sheet(`<h2>Ton niveau</h2><p>Il règle ce que l’appli affiche et la façon dont elle construit tes séances. Tu peux changer quand tu veux.</p><div class="ops">${[['deb','Je débute','L’essentiel à l’écran, exercices guidés, explications simples'],['int','Je connais les bases','Écrans complets, les réglages fins restent repliés'],['exp','Je suis expert','Tout est ouvert : volumes, techniques, courbes, cycles']].map(([v,t,s])=>`<button data-a="niveau1" data-v="${v}" aria-pressed="${S.profile.niv===v}"><b>${t}</b><small>${s}</small></button>`).join('')}</div>`);
A.niveau1=v=>{const neuf=!S.profile.v6;S.profile.niv=v;S.profile.v6=1;save('profile');ui.pli=null;dlg.close();render();if(neuf)A.tuto();else toast('Niveau réglé : '+NIVO[v].toLowerCase()+'.')};

// ---------- la journée en une liste
function aFaire(c,s,nx,P,na,b){const M=mam(),d=today(),L=[],D=S.days[d]||{},pd=S.plan&&planDay(d,s),K=pd?Object.keys(SLOTS).filter(k=>pd.meals[k]):[],mg=K.filter(k=>D.meals?.[k]).length,p=planned(d),W=pesees(),dj=W.length?Math.round((day(d)-day(W.at(-1)[0]))/864e5):99,w=(t,x,a,v,f,i)=>L.push({t,x,a,v,f,i});
  if(S.live)w('Reprendre ta séance',esc(S.live.name),'live','',0,'sport');
  if(!S.plan||pIdx(d)<0)w('Créer ta semaine de repas','Une minute, les courses suivent','sub','semaine',0,'repas');
  if(M&&S.profile.mam.prog)w('Respiration et périnée, 5 minutes',D.mam?'C’est fait':M.t==='enc'?'Grossesse, chaque jour':'Reprise en douceur, chaque jour',D.mam?'mamoui':'mamres','',!!D.mam,'bebe');
  if(!S.plan||pIdx(d)<0);else if(K.length&&(!nx||pd.meals[nx.k]?.r!==nx.m.r))w(mg===K.length?'Repas du jour notés':'Manger : '+(nx?esc(nx.m.r.name):'ton prochain repas'),`${mg} repas sur ${K.length} noté${mg>1?'s':''}`,nx?'recjour':'su',nx?nx.k:'jour',mg===K.length,'repas');
  if(b&&b.date===d&&!D.batch)w('Cuisiner pour les jours suivants',`Batch cooking, ${b.st.reduce((a,x)=>a+x.it.n,0)} portions en ${hm(b.total)}`,'sub','batch',0,'toque');
  if(na)w('Faire les courses',`${na} article${na>1?'s':''}, ${eur(P.caisse)}`,'sub','courses',0,'panier');
  if(p.md.length)w('Séance faite',esc(p.md[0].name),'wk',p.md[0].id,1,'sport');else if(p.m&&!S.live){const x=nextW(),r=pretS(x);w('Séance : '+esc(x.n),`${durOf(x)} min, muscles prêts à ${nf(r.p)} %`,'tab','sport',0,'sport')}
  if(p.r)w('Courir : '+esc(p.r.s.n),`${nf(p.r.s.km,1)} km`,'runsee',p.r.w+'|'+p.r.k,p.r.done,'av');
  if(dj>=7)w('Te peser',W.length?`Dernière pesée il y a ${dj} jours`:'Le matin, à jeun, une fois par semaine suffit','weighT','',0,'suivi');
  return L}
const faireL=L=>`<ul class="l fj">${L.map(x=>`<li class="${x.f?'done':''}"><span class="pt ${x.f?'ok':''}">${x.f?TICK:ic(x.i)}</span><div class="g"><button data-a="${x.a}" data-v="${esc(x.v)}">${x.t}<small>${x.x}</small></button></div>${ic('av')}</li>`).join('')}</ul>`;
A.recjour=k=>{const c=ctx(),m=S.plan&&planDay(today(),solve(S.plan,c))?.meals[k];if(m)recipe(m.r,m.ing);else A.sub('semaine')};

// ---------- recherche : une action, une recette, un ingrédient, un exercice
const ACT=[['Cuisiner','Voir ma semaine de repas','sub','semaine','planning menu repas prevoir'],['Cuisiner','Trouver une recette','sub','recettes','plat cuisiner manger idee'],['Cuisiner','Cuisiner avec mon frigo','fridge','','restes reste ingredients'],['Cuisiner','Batch cooking','sub','batch','avance portions congeler dimanche'],['Cuisiner','Techniques de base','techs','','thermomix airfryer cuisson aide'],
['Courses','Ma liste de courses','sub','courses','acheter magasin panier'],['Courses','Comparer les enseignes','compare','','prix lidl carrefour auchan leclerc moins cher'],['Courses','Ingrédients et prix','sub','ingr','aliment rayon kilo'],['Courses','Mon frigo','sub','frigo','stock placard'],['Courses','Lire un ticket de caisse','receipt','','photo depense'],
['Noter','Noter un repas','log','','manger calories ajouter'],['Noter','Scanner un produit','scan','','code barre produit'],['Noter','Me peser','weighT','','poids balance'],['Noter','Noter mon sommeil','feel','','dormir nuit forme'],['Noter','Noter mes mensurations','msr','','tour de taille bras'],['Noter','Noter mes courbatures','courb','','mal muscle douleur'],
['Sport','Démarrer ma séance','tab','sport','muscu entrainement musculation'],['Sport','Créer un programme sur mesure','wz','','muscu plan objectif'],['Sport','Voir ma récupération','recup','','repos fatigue pret'],['Sport','J’ai mal quelque part','mal','','blessure douleur epaule dos genou coude'],['Sport','Ma morphologie','morph','','bras longs femur corps'],['Sport','Rattraper un point faible','pfaib','','muscle retard'],['Sport','Tous les exercices','sp','exos','mouvement technique'],['Sport','Aller courir','gps','','course running footing gps'],['Sport','Plan de course','sp','run','marathon semi 5 km 10 km'],['Sport','Étirements','etir','','souplesse'],['Sport','Décompresser mon dos','decomp','','lombaires suspendre'],
['Suivi','Mon tableau de bord','su','tableau','bilan statistiques progres'],['Suivi','Fixer un poids visé','goalw','','objectif maigrir perdre prendre'],['Suivi','Mon budget','su','budget','argent depenses'],['Suivi','Vitamines et nutrition','su','nutri','fibres macros'],['Suivi','Mes performances','su','perf','records force'],
['Réglages','Mes réglages','settings','','profil allergie appareils age taille'],['Réglages','Changer de niveau','niveau','','debutant expert simple'],['Réglages','Visite guidée','tuto','','aide tutoriel comment'],['Réglages','Sauvegarder mes données','export','','fichier copie']];
A.cherche=()=>{sheet(`<h2>Que veux-tu faire ?</h2><input id="gq" aria-label="Chercher" data-i="gq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Poulet, squat, mal au dos, budget…"><div id="gl">${chercheL('')}</div>`)};
I.gq=t=>{$('#gl').innerHTML=chercheL(t.value)};
A.gact=i=>{const x=ACT[+i];if(dlg.open)dlg.close();A[x[2]](x[3])};
function chercheL(t){const w=nrm(t).split(/\s+/).filter(x=>x.length>1||/\d/.test(x)),ok=s=>w.every(x=>nrm(s).includes(x)),li=(a,v,n,s,im='')=>`<li>${im}<div class="g"><button data-a="${a}" data-v="${esc(v)}">${esc(n)}${s?`<small>${esc(s)}</small>`:''}</button></div>${ic('av')}</li>`,AL=ACT.map((x,i)=>[x,i]).filter(([x])=>ok(x[1]+' '+x[4]+' '+x[0]));
  if(!w.length)return[...new Set(ACT.map(x=>x[0]))].map(g=>`<h3>${g}</h3><ul class="l">${AL.filter(([x])=>x[0]===g).slice(0,niv()==='deb'?5:20).map(([x,i])=>li('gact',i,x[1])).join('')}</ul>`).join('');
  const r=recs().filter(x=>ok(x.name)).slice(0,6),f=Object.keys(FOOD).filter(i=>ok(FOOD[i][0])).slice(0,6),e=Object.values(EXO).filter(x=>ok(x.n+' '+MUS[x.m])).slice(0,6),h=(AL.length?`<h3>Actions</h3><ul class="l">${AL.slice(0,6).map(([x,i])=>li('gact',i,x[1],x[0])).join('')}</ul>`:'')+(f.length?`<h3>Ingrédients</h3><ul class="l">${f.map(i=>li('item',i,FOOD[i][0],nf(FOOD[i][2])+' kcal pour 100 g',vi(i))).join('')}</ul>`:'')+(r.length?`<h3>Recettes</h3><ul class="l">${r.map(x=>li('rec',x.id,x.name,tmin(x)+' min',`<div class="th">${plate(x)}</div>`)).join('')}</ul>`:'')+(e.length?`<h3>Exercices</h3><ul class="l">${e.map(x=>li('exo',x.n,x.n,MUS[x.m],mini(x))).join('')}</ul>`:'');
  return h||'<p>Rien trouvé. Essaie un mot plus simple, comme « courses » ou « dos ».</p>'}
A.techs=()=>sheet(`<h2>Techniques de base</h2><ul class="l">${Object.entries(TECH).map(([k,t])=>`<li><div class="g"><button data-a="tech" data-v="${k}">${t[0]}<small>${t[1]}</small></button></div>${ic('av')}</li>`).join('')}</ul>`);

// ---------- aide de l'écran affiché
const AID={
accueil:['Ton point de départ','Tu n’as qu’une chose à suivre : la liste « À faire aujourd’hui ». Elle se remplit et se coche toute seule.',['Touche une ligne pour y aller directement.','La loupe en haut trouve une action, une recette, un aliment ou un exercice.','Les quatre photos ouvrent les grandes parties de la cuisine.']],
semaine:['Ta semaine de repas','Sept jours de repas calculés pour tes calories, tes protéines et ton budget.',['Choisis un jour en haut, touche un plat pour la recette.','Les trois points sur un plat : remplacer, verrouiller, manger dehors.','« Refaire » crée une nouvelle semaine. Les courses suivent.']],
recettes:['Les recettes','Choisis une envie, ou combine des filtres comme airfryer et moins de 20 minutes.',['Ouvre une recette et touche « Cuisiner pas à pas » pour être guidé, minuteurs compris.','Change le nombre de portions et l’appareil dans la recette.','Le cœur la fait revenir plus souvent dans tes semaines.']],
batch:['Le batch cooking','Tout cuisiner en une ou deux fois, dans le bon ordre.',['Lance la session : l’appli te dit quoi couper, quoi enfourner, et quand.','Chaque boîte est attribuée à un jour, au frigo ou au congélateur.']],
courses:['Ta liste de courses','Elle vient de ta semaine de repas, moins ce que tu as déjà.',['Choisis une enseigne en haut pour voir ses prix.','Coche en rayon. À la fin, « J’ai fini mes courses » remplit ton frigo.','« Estimé » veut dire que personne n’a encore relevé ce prix.']],
ingr:['Les ingrédients','Tous les aliments, avec photo, valeurs et prix.',['Le + ajoute un paquet à ta liste.','Touche un aliment pour comparer les enseignes et voir les recettes qui l’utilisent.']],
frigo:['Ton frigo','Ce que tu as déjà est utilisé en premier et retiré de la liste de courses.',['« Que cuisiner ? » classe les recettes selon ce que tu possèdes.']],
muscu:['Ta musculation','La séance prévue est en haut. Touche « Démarrer » et note tes séries.',['L’appli te dit la charge à mettre, d’après la dernière fois.','« Réserve » : combien de répétitions tu aurais encore pu faire.','Machine prise ? Les trois points d’un exercice le remplacent.']],
run:['La course à pied','Choisis une distance, l’appli construit les semaines.',['« Courir » mesure ta sortie au GPS.','Tes allures s’ajustent à chaque sortie notée.']],
coach:['Le coach','Six portes d’entrée selon ton besoin.',['Commence par « Mon programme sur mesure ».','« J’ai mal quelque part » modifie tes séances pour contourner la zone.','« Ma morphologie » choisit les exercices faits pour tes proportions.']],
recup:['La récupération','Pour chaque muscle, une estimation de ce qui est déjà récupéré.',['Vert : charge normalement. Orange ou rouge : prends la séance de remplacement.','Note tes courbatures, l’estimation se corrige.']],
maman:['Grossesse et après','Tes séances changent toutes seules à chaque étape.',['Demande d’abord l’accord de ta sage-femme ou de ton médecin.','Les signes d’arrêt sont toujours affichés sur cette page.','Les recettes à éviter disparaissent de ta semaine pendant la grossesse.']],
exos:['Les exercices','127 mouvements animés, avec installation, geste et erreurs.',['Filtre par muscle ou cherche par matériel.','Dans une fiche, tourne le corps avec le doigt et ralentis le geste.']],
tableau:['Ton bilan','Une seule courbe compte : ton poids de tendance, pas la pesée du jour.',['Fixe un poids visé pour obtenir une date d’arrivée.','Les anneaux montrent ta semaine. Ouvre les blocs du dessous pour le détail.']],
compl:['Les compléments','Trente produits classés par niveau de preuve.',['Indique ta situation : les fiches t’alertent si un produit ne te convient pas.','Filtre par objectif, puis ouvre une fiche pour la dose et les précautions.']],
jour:['Ton journal','Tout ce que tu as mangé, bu et fait aujourd’hui.',['Le + ajoute un aliment, un produit scanné ou un repas du plan.','Change de jour avec les flèches.']]};
const ecran=()=>ui.tab==='repas'?ui.sub:ui.tab==='sport'?ui.sp:ui.tab==='suivi'?ui.su==='compl'?'compl':'tableau':ui.tab==='live'?'muscu':ui.tab;
A.aide=()=>{const x=AID[ecran()]||AID.accueil;sheet(`<h2>${x[0]}</h2><p>${x[1]}</p><ul class="pc">${x[2].map(t=>`<li>${t}</li>`).join('')}</ul><div class="grid" style="margin-top:22px">${btn('tuto','Visite guidée','','p wide')}${btn('guide','Mes premiers pas','','wide')}${btn('cherche','Chercher une action','','wide')}${btn('niveau','Changer de niveau : '+NIVO[niv()].toLowerCase(),'','wide')}</div>`)};

// ---------- visite guidée : l'écran s'assombrit autour de l'élément expliqué
const TUT=[
[null,'Bienvenue','En une minute, tu sauras où tout se trouve. Il n’y a rien à retenir : l’aide reste en haut de chaque écran.'],
['.fj','À faire aujourd’hui','C’est ici que tu commences chaque jour. Repas, courses, séance, pesée : touche une ligne, l’appli t’y emmène.'],
['[data-a=cherche]','Cherche, sans fouiller','Tape « poulet », « mal au dos » ou « budget ». Tu arrives directement au bon endroit.'],
['.quatre','La cuisine','Recettes, courses, ingrédients et batch cooking. Ta semaine de repas remplit la liste de courses toute seule.'],
['#nav [data-v=courses]','Tes courses','La liste, les prix par enseigne et ton frigo.'],
['#nav .plus','Noter en deux secondes','Un repas, un produit scanné, un verre d’eau. C’est le bouton le plus utile.'],
['#nav [data-v=sport]','Le sport','Ta séance du jour, la course à pied, et le coach pour créer ton programme, récupérer ou contourner une douleur.'],
['#nav [data-v=suivi]','Ton bilan','Le poids, l’objectif et la date d’arrivée estimée.'],
['.gui','Et maintenant ?','Suis les premiers pas dans l’ordre. Dix minutes, et l’appli est réglée pour toi.']];
let tuN=-1;
A.tuto=()=>{if(dlg.open)dlg.close();if(S.profile.guide==='fin'){S.profile.guide='';save('profile')}ui.tab='repas';ui.sub='accueil';render();scrollTo(0,0);tuN=0;tuV()};
A.tusuiv=()=>{tuN++;if(tuN>=TUT.length)return A.tustop();tuV()};A.tuprec=()=>{tuN=Math.max(0,tuN-1);tuV()};
A.tustop=()=>{tuN=-1;$('#tuto')?.remove();scrollTo(0,0)};
function tuV(){if(tuN<0)return;let e=$('#tuto');if(!e){e=document.createElement('div');e.id='tuto';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','Visite guidée');document.body.append(e)}
  const [q,t,x]=TUT[tuN],el=q&&document.querySelector(q);if(q&&!el)return A.tusuiv();
  if(el&&!el.closest('#nav')){const r=el.getBoundingClientRect(),h=Math.min(r.height,innerHeight*.42);scrollBy(0,r.top-Math.max(70,(innerHeight-h)*.18))}
  let st='left:50%;top:40%;width:0;height:0',haut=false;if(el){const r=el.getBoundingClientRect(),m=8,b=Math.min(r.bottom,r.top+innerHeight*.46);st=`left:${r.left-m}px;top:${r.top-m}px;width:${r.width+2*m}px;height:${b-r.top+2*m}px`;haut=(r.top+b)/2>innerHeight*.5}
  e.innerHTML=`<i style="${st}"></i><div class="tuc ${el?haut?'tuh':'tub':'tum'}"><small>${tuN+1} sur ${TUT.length}</small><h2>${t}</h2><p>${x}</p><div class="row">${tuN?btn('tuprec','Retour','','sm'):btn('tustop','Passer','','sm')}${btn('tusuiv',tuN===TUT.length-1?'C’est parti':'Suivant','','p sm')}</div></div>`;
  e.querySelector('.p').focus({preventScroll:true})}
addEventListener('resize',()=>tuN>=0&&tuV());
// après la mise à jour : le niveau, une seule fois, puis la visite
const bienvenue=()=>{if(S.profile&&!S.profile.v6&&!dlg.open&&!full.open)A.niveau()};
