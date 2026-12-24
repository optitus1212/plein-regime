// Réglages, navigation, démarrage
const AV={viande:'Viande',porc:'Porc',poisson:'Poisson',crustace:'Crustacés',lait:'Lait',oeuf:'Œufs',gluten:'Gluten',noix:'Fruits à coque',arachide:'Arachide',soja:'Soja'};
const APP=['tm','af','fo','mo','pl'];
function profForm(p,first){const v=(k,d='')=>p?.[k]??d;return`${first?`<section class="hero sm">${pic('accueil',1)}<div class="w cap"><h1>Mange mieux, bouge plus</h1><small>Une minute de réglages, et ta première semaine de repas est prête.</small></div></section>`:''}<div class="${first?'w':''}">${first?'<h2 style="margin-top:26px">Toi</h2>':'<h2>Réglages</h2>'}
<label for="p-niv">Ton niveau</label><select id="p-niv">${opt({deb:'Je débute : montre-moi l’essentiel',int:'Je connais les bases',exp:'Expert : montre-moi tout'},v('niv',first?'deb':'int'))}</select>
<label for="p-but">Objectif</label><select id="p-but">${opt({perte:'Perdre du gras',maintien:'Rester en forme',prise:'Prendre du muscle'},v('but','maintien'))}</select>
<div class="f2"><div><label for="p-sexe">Sexe (pour le calcul)</label><select id="p-sexe">${opt({h:'Homme',f:'Femme'},v('sexe'))}</select></div>${F('p-age','Âge',v('age'),'numeric')}${F('p-taille','Taille (cm)',v('taille'),'numeric')}${F('p-poids','Poids (kg)',p?nf(p.poids,1):'')}</div>
${first?'<details class="pli"><summary><span><b>Affiner</b><small>Facultatif : sport, budget, appareils, allergies</small></span>'+ic('av')+'</summary><div>':''}<label for="p-travail">Tes journées, sans le sport</label><select id="p-travail">${opt({assis:'Surtout assis',debout:'Souvent debout',physique:'Travail physique'},v('travail','assis'))}</select>
<div class="f2">${first?F('p-muscu','Muscu (séances/sem.)',3,'numeric')+F('p-km','Course (km/sem.)',10,'numeric'):F('p-km','Course (km/sem.)',v('km',10),'numeric')}${F('p-budget','Courses (€/sem.)',v('budget',60))}${F('p-pers','Personnes à table',v('pers',1),'numeric')}${first?'':F('p-kcal','Calories imposées',v('kcalPerso')||'','numeric','automatique')}</div>
<label>Tes appareils</label><div class="chips">${APP.map(k=>`<label><input type="checkbox" id="a-${k}" ${(p?.app||APP).includes(k)?'checked':''}>${DEV[k]}</label>`).join('')}</div>
${first?'':`<div class="ops"><button data-a="gouts"><b>Mes goûts</b><small>Plats, cuisines, ce que tu n’aimes pas</small></button><button data-a="accs"><b>Mon Thermomix ${mTM()}</b><small>${accM().length} accessoire${accM().length>1?'s':''} coché${accM().length>1?'s':''}</small></button></div>`}<label>À éviter</label><div class="chips">${Object.entries(AV).map(([k,t])=>`<label><input type="checkbox" id="e-${k}" ${p?.eviter?.includes(k)?'checked':''}>${t}</label>`).join('')}</div>
${first?'':`<label>Calories</label><div class="chips"><label><input type="checkbox" id="p-cycle" ${p.cycle!==false?'checked':''}>Plus les jours de sport, moins les jours de repos</label></div>`}${first?'</div></details>':''}
<p><small>En cas d’allergie, vérifie toujours les étiquettes. Les objectifs sont des estimations pour un adulte en bonne santé, pas un avis médical.</small></p><div class="row">${btn('saveprof',first?'Créer ma semaine':'Enregistrer',first?'1':'','p wide')}</div></div>`}
A.settings=()=>{if(S.profile)sheet(profForm(S.profile)+`<h3>Apparence</h3>${seg('appar',{clair:'Clair',sombre:'Sombre',auto:'Comme le téléphone'},theme())}`+'<p><small>Photos : domaine public ou CC0, via Wikimedia Commons et le jeu de données PD12M. Aliments : table Ciqual 2025 (Anses). Produits et prix : Open Food Facts et Open Prices (ODbL). Quelques photos d’emballages : contributeurs Open Food Facts (CC BY-SA). Silhouettes : MakeHuman (CC0), modifiées et animées pour cette appli. Carte des muscles : d’après BodyParts3D, © The Database Center for Life Science (CC BY 4.0), via open-anatomy-3d, human-atlas et A Bússola. Moteur 3D : three.js (MIT).</small></p>')};
A.appar=v=>{theme(v);document.querySelectorAll('[data-a=appar]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))};
A.saveprof=v=>{
  const o=S.profile,p={...(o||{magasin:'France'}),sexe:val('p-sexe'),age:Math.round(num(val('p-age'))),taille:num(val('p-taille')),poids:num(val('p-poids')),but:val('p-but'),travail:val('p-travail'),km:clamp(num(val('p-km')),0,200),budget:clamp(num(val('p-budget')),10,1000),pers:clamp(Math.round(num(val('p-pers')))||1,1,8),app:APP.filter(k=>document.getElementById('a-'+k).checked),eviter:Object.keys(AV).filter(k=>document.getElementById('e-'+k).checked)};
  p.niv=val('p-niv')||p.niv;p.v6=1;if(v)p.muscu=clamp(Math.round(num(val('p-muscu'))),0,7);else{p.kcalPerso=num(val('p-kcal'))?clamp(num(val('p-kcal')),1200,6000):0;p.cycle=document.getElementById('p-cycle').checked}
  if(p.age<15||p.age>99||p.taille<120||p.taille>230||p.poids<35||p.poids>250)return toast('Vérifie ton âge (15 ans minimum), ta taille en cm et ton poids en kg.');
  if(!p.app.length)return toast('Coche au moins un appareil.');
  S.profile=p;const t=targets(p);save('profile');if(v){S.sched=autoDays(p.muscu,p.km?clamp(Math.round(p.km/8),1,4):0);save('sched');S.prog=fromTpl('full');save('prog')}
  if(dlg.open)dlg.close();
  if(v||(S.plan&&JSON.stringify([o.app,o.eviter])!==JSON.stringify([p.app,p.eviter]))){const r=makePlan(S.plan?.mode||'batch2',S.plan&&addDays(S.plan.start,6)>=today()?S.plan.start:today(),ctx());if(r.err)toast(r.err);else{S.plan=r;save('plan')}}
  if(v){ui.tab='repas';ui.sub='accueil'}go();if(t.note)toast(t.note);if(v)setTimeout(A.tuto,350)};
A.retry=()=>boot();A.close=()=>dlg.close();
A.tab=v=>{const L=v==='courses';ui.date=today();if(v==='repas')ui.sub='accueil';if(L)ui.sub='courses';if(v==='suivi')ui.su='tableau';ui.tab=L?'repas':v;go()};A.go=v=>{ui.tab=v;if(v==='repas')ui.sub='semaine';go()};
A.plus=()=>{if(ui.tab!=='jour')ui.date=today();A.log()};
const TABS=[['tab','repas','Accueil','maison'],['tab','courses','Courses','panier'],['plus','plus','Noter','plus'],['tab','sport','Sport','sport'],['tab','suivi','Bilan','suivi']];
const onglet=()=>ui.tab==='repas'?COUR[ui.sub]?'courses':'repas':ui.tab==='live'?'sport':ui.tab==='jour'?'suivi':ui.tab;
function render(){if(typeof tuN!=='undefined'&&tuN>=0)setTimeout(tuV,30);
  if(!ready)return;const on=!!S.profile,n=$('#nav');n.hidden=!on;
  n.innerHTML=on?TABS.map(([a,k,t,i])=>`<button data-a="${a}" data-v="${k}" class="${k==='plus'?'plus':''}" ${k===onglet()?'aria-current="page"':''}>${k==='plus'?`<span>${ic(i)}</span>`:ic(i)}${t}</button>`).join(''):'';
  const f=document.activeElement?.id;main.innerHTML=on?V[ui.tab]():profForm(null,true);if(f&&main.querySelector('#'+CSS.escape(f)))document.getElementById(f).focus({preventScroll:true});const tb=main.querySelector('.tabs'),ta=tb?.querySelector('[aria-pressed=true]');if(ta)tb.scrollLeft=ta.offsetLeft-tb.clientWidth/2+ta.offsetWidth/2;if(on){const h=main.querySelector('.hbar,.top');if(h&&!h.querySelector('[data-a=aide]'))h.insertAdjacentHTML('beforeend',ib('aide','aide','Aide de cet écran'));if(ui.tab==='repas'&&(ui.sub==='semaine'||ui.sub==='courses')&&!S.profile.vu?.[ui.sub])vu(ui.sub)}}
let vt=null;
function go(){const f=()=>{render();scrollTo(0,0);main.classList.add('in');clearTimeout(go.t);go.t=setTimeout(()=>main.classList.remove('in'),1300)};
  if(!ready||!document.startViewTransition||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches||dlg.open||full.open)return f();
  vt?.skipTransition?.();vt=document.startViewTransition(f);vt.ready?.catch(()=>{});vt.finished?.catch(()=>{})}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener('input',e=>{const t=e.target;(I[t.dataset.i]||I[t.id])?.(t)});
document.addEventListener('change',e=>{C[e.target.dataset.c]?.(e.target)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ln')A.ladd();if(e.key==='Enter'&&e.target.id==='sc')A.scgo()});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
// feuille : on la ferme en tirant vers le bas
{let y0=null,dy=0;dlg.addEventListener('touchstart',e=>{y0=dlg.scrollTop<=0&&!e.target.closest('input,select,textarea,.sc,.tabs')?e.touches[0].clientY:null;dy=0},{passive:true});
dlg.addEventListener('touchmove',e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy<0||dlg.scrollTop>0){dy=0;dlg.style.transform='';return}dlg.style.transform=`translateY(${dy}px)`},{passive:true});
const end=()=>{if(y0===null)return;y0=null;if(dy>110){dlg.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(100%)'}],{duration:180,easing:'ease-in'}).onfinish=()=>{dlg.style.transform='';dlg.close()}}else if(dy){dlg.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.9,.25,1)'});dlg.style.transform=''}dy=0};dlg.addEventListener('touchend',end);dlg.addEventListener('touchcancel',end)}

// saisies en cours gardées si l'appli se met à jour
const hot=window.claude?.hot;let keep=hot?.data?.ui?hot.data:null;
hot?.snapshot?.(()=>({ui:{tab:ui.tab,sub:ui.sub,sp:ui.sp,su:ui.su,date:ui.date},f:[...main.querySelectorAll('input:not([type=file]),select,textarea')].filter(x=>x.id&&x.type!=='checkbox').map(x=>[x.id,x.value])}));
function restore(){if(!keep)return;const t=keep.ui.tab;Object.assign(ui,keep.ui);if(!V[t])ui.tab='repas';if(!SUB[ui.sub])ui.sub='accueil';render();for(const [i,v] of keep.f||[]){const x=document.getElementById(i);if(x)x.value=v}keep=null}
const late=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('délai')),ms))]);
async function boot(){
  try{
    if(!window.claude?.use)throw Error('hors');
    const [d,u]=await late(Promise.all([claude.use('db'),claude.use('user')]),20000),id=await u?.id?.();if(!d||!id)throw Error('hors');
    db=d;ub='data/users/'+id;await late(load(),15000);ready=true;go();restore();setTimeout(bienvenue,600);
    claude.use('sample').then(s=>{ai=s}).catch(()=>{});
  }catch(e){db=null;main.innerHTML=`<div class="w"><div class="top"><h1>Tes données ne répondent pas</h1></div><p>Ouvre l’appli depuis claude.ai en étant connecté à ton compte, puis réessaie. Rien n’a été effacé.</p><div class="row">${btn('retry','Réessayer','','p')}</div></div>`}}
// retour sur l'appli : reprendre ce qui a été noté sur un autre appareil
let seen=Date.now();
document.addEventListener('visibilitychange',async()=>{if(document.hidden){seen=Date.now();return}if(!ready||pend||dlg.open||full.open||Date.now()-seen<60000||main.contains(document.activeElement))return;if(ui.tab==='jour'&&iso(new Date(seen))!==today())ui.date=today();try{const b=JSON.stringify(S),o=JSON.parse(b);await late(load(),10000);if(pend)Object.assign(S,o);render()}catch{}});

