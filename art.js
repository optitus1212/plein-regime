// Photos (domaine public ou CC0), choisies pour chaque recette
const SANSPHOTO=['defaut','defaut2','defaut3'];
function phId(r){if(R.some(x=>x.id===r.id))return r.id;
  // recette inventée : la photo de la recette la plus proche par ses ingrédients
  const a=new Set(r.ing.map(x=>x[0]));let b=null,m=.25;for(const x of R){if(x.slot!==r.slot)continue;const n=x.ing.filter(y=>a.has(y[0])).length,q=n/(a.size+x.ing.length-n);if(q>m){m=q;b=x.id}}return b||SANSPHOTO[r.id.length%3]}
const pic=(f,big,alt='')=>`<img class="art" src="ph/${f}${big?'':'-s'}.webp" alt="${alt}" ${big?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
const plate=(r,big)=>pic(phId(r),big);
// Silhouette de face et de dos, muscles colorés selon leur part (0 à 1)
function sil0(v){const c=m=>{const x=clamp(v[m]||0,0,1);return x?`fill="var(--acc)" fill-opacity="${.25+.75*x}"`:'fill="var(--mus)"'};
 const sil='M50 21L54 24Q58 30 66 31Q75 33 76 42L80 62L85 86L81 88L75 68L70 53L67 68L66 84Q71 98 69 116L66 140Q69 154 64 176L70 184H58L57 150L54 118L50 101Z';
 const F=`<ellipse cx="70" cy="38" rx="6" ry="7" ${c('ep')}/><path d="M51 36Q60 32 65 38Q66 49 58 50Q52 50 51 46Z" ${c('pec')}/><ellipse cx="73.5" cy="53" rx="3.4" ry="8" transform="rotate(-10 73.5 53)" ${c('bi')}/><ellipse cx="79" cy="72" rx="3" ry="9" transform="rotate(-12 79 72)" ${c('avb')}/><path d="M51 53h6v28l-6 6zM58.500 53l6-2-1 26-5 4z" ${c('abd')}/><path d="M55 97Q62 88 67.500 98Q69 116 64 137Q59 140 57 130Z" ${c('qua')}/><path d="M51 100l3-2 3 28-2-4z" ${c('add')}/><ellipse cx="62" cy="159" rx="3.6" ry="13" ${c('mol')}/>`;
 const B=`<path d="M50 23Q56 30 62 32L52 53H50Z" ${c('trap')}/><ellipse cx="70" cy="38" rx="6" ry="7" ${c('ep')}/><path d="M52 55L63 38L68 50L65 68L52 74Z" ${c('dos')}/><ellipse cx="73.500" cy="53" rx="3.600" ry="8.500" transform="rotate(-10 73.500 53)" ${c('tri')}/><ellipse cx="79" cy="72" rx="3" ry="9" transform="rotate(-12 79 72)" ${c('avb')}/><path d="M51 76l11-4-1 11-10 2z" ${c('lom')}/><ellipse cx="59" cy="93" rx="8.500" ry="8.500" ${c('fes')}/><path d="M53 105Q60 101 67.500 105L64 136H57Z" ${c('isc')}/><ellipse cx="61.500" cy="155" rx="5" ry="13" ${c('mol')}/>`;
 const fig=(m,x)=>`<g transform="translate(${x} 0)"><circle cx="50" cy="12" r="8.500" fill="var(--sil)"/>${['','translate(100 0) scale(-1 1)'].map(t=>`<g transform="${t}"><path d="${sil}" fill="var(--sil)"/>${m}</g>`).join('')}</g>`;
 return`<svg class="body" viewBox="8 0 184 190" role="img" aria-label="Muscles travaillés, face et dos">${fig(F,0)}${fig(B,100)}</svg>`}

const FRONT=['pec','bi','abd','qua','add','avb','ep'];
const LEG=['qua','add','isc','mol','fes'];
// miniature animée, rendue à l'avance à partir du modèle 3D
let miN;const imgX=n=>{miN=miN||Object.fromEntries(Object.keys(EXO).map((n,i)=>[n,i]));const x=sil();return`anat/m/${x==='f'&&DOUXM.has(n)&&ventre7()>.35?'e':x}/${miN[n]}.webp`};const mini=e=>{return`<span class="an" style="background-image:url(${imgX(e.n)})" aria-hidden="true"></span>`};
// corps en 3D ; la silhouette dessinée reste si le téléphone n'a pas la 3D
const body=v=>`<div class="b3" data-ws="${JSON.stringify(Object.fromEntries(Object.entries(v).map(([k,x])=>[k,Math.round(clamp(x,0,1)*100)/100]))).replace(/"/g,'&quot;')}">${sil0(v)}</div>`;
