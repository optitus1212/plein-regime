// Lecteur 3D des exercices : un seul moteur, déplacé d'une fiche à l'autre
import{EX,T,colorer,lumieres,rendu,mettre,cadre,interpE}from'./scene.js';import{corps}from'./corps.js';import{anim}from'./mv.js';
const B=new URL('./',import.meta.url).href;// téléphone trop lent pour la 3D en direct : on garde l'animation préparée d'avance
let trop=false;let P=null,V=null,raf=0;
const sexe=()=>window.SEXE==='f'?'f':'h',PR={};let rd=null;
const pret=(x=sexe())=>PR[x]=PR[x]||(async()=>{const s=new T.Scene;lumieres(s);rd=rd||rendu({powerPreference:'high-performance'});const sol=s.children.filter(o=>o.isMesh),c=await corps(B,x);s.add(c.mesh);return{s,r:rd,c,sol,pose:anim(c.os,c.J)}})().catch(e=>{delete PR[x];throw e});
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const connu=n=>!!EX[n];
const doux=t=>t*t*(3-2*t);
// position dans le mouvement (0 à 1) à l'instant x, en secondes
function phase(k,x){const T0=k[0]+k[1]+k[2]+k[3];x%=T0;if(x<k[0])return doux(x/k[0]);x-=k[0];if(x<k[1])return 1;x-=k[1];if(x<k[2])return doux(1-x/k[2]);return 0}
function place(){const v=V,{r}=v.m,w=v.el.clientWidth,h=v.el.clientHeight;if(!w||!h)return;if(w!==v.w||h!==v.h){v.w=w;v.h=h;r.setPixelRatio(Math.min(devicePixelRatio||1,v.dpr));r.setSize(w,h,false)}
  const R=Math.max(v.sz.y,Math.hypot(v.sz.x,v.sz.z)*.92*Math.min(1.25,h/w+.12),1.15)*.5+.13,d=R/Math.tan(13*Math.PI/180)*1.08/v.zoom*Math.max(1,.86*h/w);v.cam.aspect=w/h;v.cam.updateProjectionMatrix();const cp=Math.cos(v.py),sy=Math.sin(v.py);v.cam.position.set(v.ce.x+Math.sin(v.ya)*d*cp,Math.max(.12,v.ce.y+d*sy),v.ce.z+Math.cos(v.ya)*d*cp);v.cam.lookAt(v.ce)}
function image(t){if(!V)return;raf=requestAnimationFrame(image);const v=V;if(!v.el.isConnected)return fermer();const bb=v.el.getBoundingClientRect(),dg=document.querySelector('dialog[open]');if(document.hidden||!bb.height||bb.bottom<0||bb.top>innerHeight||dg&&!dg.contains(v.el)){v.l=t;return}
  const dt=Math.min(.1,(t-(v.l||t))/1000);v.l=t;
  // appareil lent : on baisse la définition plutôt que la fluidité
  if(dt){v.moy=v.moy?v.moy*.94+dt*.06:dt;if(++v.nb===24&&v.moy>.03){if(v.dpr>1){v.dpr=Math.max(1,v.dpr-.5);v.w=0;v.nb=0;v.moy=0;if(v.dpr<=1)v.m.r.shadowMap.enabled=false}else if(v.moy>.085){trop=true;return fermer()}}}
  if(v.go){v.x+=dt*v.vit;v.t=phase(v.k,v.x);const C=v.k[0]+v.k[1]+v.k[2]+v.k[3];if(v.x>=C*v.rep){v.go=false;v.x=0;v.t=0;v.sale=1;v.fin?.()}}else if(!v.sale&&v.ya===v.cy&&v.py===v.cp)return;
  v.ya+=(v.cy-v.ya)*Math.min(1,dt*9);v.py+=(v.cp-v.py)*Math.min(1,dt*9);if(Math.abs(v.cy-v.ya)<.001)v.ya=v.cy;if(Math.abs(v.cp-v.py)<.001)v.py=v.cp;
  v.sale=0;v.mv.maj(v.t);place();v.m.r.render(v.m.s,v.cam)}
export function fermer(){cancelAnimationFrame(raf);if(!V)return;V.off();V.mv.mt.ote();V.m.r.domElement.remove();V.el.classList.remove('pret');delete V.el.dataset.ok;V=null}
export const actif=()=>V?.el
export async function ouvrir(el,n,prim,sec,o={}){if(trop)return null;const m=await pret();if(!el.isConnected||trop)return null;fermer();m.c.ventre(o.ventre||0);colorer(m.c,prim,sec);const mv=mettre(m.s,m.c,m.pose,n),b=cadre(m.c,mv.maj),c=m.r.domElement;m.r.setClearColor(0,0);m.r.shadowMap.enabled=true;
  const a=(mv.e.v??35)*Math.PI/180,v=V={m,mv,el,ce:b.getCenter(new T.Vector3),sz:b.getSize(new T.Vector3),cam:new T.PerspectiveCamera(26,1,.1,40),ya:a,cy:a,py:.17,cp:.17,a0:a,zoom:1,k:(mv.e.k||[1.5,.35,1.5,.35]).map((x,i)=>i%2?x+.25:x*1.3),rep:o.rep||4,fin:o.fin,x:0,t:0,go:o.go!==false&&!calme,vit:1,dpr:Math.min(2,devicePixelRatio||1),nb:0,w:0,sale:1};
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab';el.prepend(c);let p=null;
  const dn=e=>{p={x:e.clientX,y:e.clientY,a:v.cy,b:v.cp};c.setPointerCapture?.(e.pointerId)},mo=e=>{if(!p)return;v.cy=p.a-(e.clientX-p.x)*.011;v.cp=Math.max(-.05,Math.min(1.15,p.b+(e.clientY-p.y)*.006));v.sale=1},up=()=>{p=null};
  c.addEventListener('pointerdown',dn);c.addEventListener('pointermove',mo);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);v.off=()=>{c.removeEventListener('pointerdown',dn);c.removeEventListener('pointermove',mo);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up)};
  raf=requestAnimationFrame(image);return{jouer(x){if(x&&!v.go&&v.t===0)v.x=0;v.go=x;v.sale=1;return v.go},vitesse(x){v.vit=x},vue(x){v.cy=x==='init'?v.a0:x*Math.PI/180;v.cp=.12;v.sale=1},pas(t){v.go=false;v.t=t;v.sale=1},moy:()=>v.moy}}
// corps entier, de face et de dos, muscles colorés selon leur part (0 à 1)
const cache={};
export async function bilan(parts){const cle=sexe()+JSON.stringify(parts);if(cache[cle])return cache[cle];const m=await pret();fermer();const {r,s,c}=m;c.ventre(0);c.muscles(Object.fromEntries(Object.entries(parts).map(([k,x])=>[k,Math.max(0,Math.min(1,x))])));
  m.pose({r:[0,.94,-.03,0],c:[0,0],h:[0,0],f:[.12,.066,-.03],gx:[.15,0,1],m:[.33,.80,.02],co:[.3,0,-1],p:[.3,0,1],fy:14,poing:.15});c.mesh.updateMatrixWorld(true);const W=360,H=760,cam=new T.PerspectiveCamera(20,W/H,.1,30);r.setPixelRatio(1);r.setSize(W,H,false);r.setClearColor(0,0);m.sol.forEach(x=>x.visible=false);const o=[];
  for(const a of[.12,Math.PI-.12]){cam.position.set(Math.sin(a)*5.3,1.05,Math.cos(a)*5.3);cam.lookAt(0,.86,0);r.render(s,cam);o.push(await new Promise(ok=>{const v=document.createElement('canvas');v.width=W;v.height=H;v.getContext('2d').drawImage(r.domElement,0,0);v.toBlob(b=>ok(URL.createObjectURL(b)),'image/webp',.9)}))}
  m.sol.forEach(x=>x.visible=true);return cache[cle]=o}
// une image fixe d'un mouvement (préparation des miniatures)
export async function fixe(x,n,prim,sec,W,H,t,ventre=0){const m=await pret(x);fermer();m.c.ventre(ventre);colorer(m.c,prim,sec);const mv=mettre(m.s,m.c,m.pose,n),b=cadre(m.c,mv.maj),ce=b.getCenter(new T.Vector3),sz=b.getSize(new T.Vector3),a=(mv.e.v??35)*Math.PI/180,R=Math.max(sz.y,Math.hypot(sz.x,sz.z)*.95*H/W,1.15)*.5+.07,d=R/Math.tan(13*Math.PI/180)*1.03,cam=new T.PerspectiveCamera(26,W/H,.1,40);m.r.setPixelRatio(1);m.r.setSize(W*2,H*2,false);m.r.setClearColor(0,0);cam.position.set(ce.x+Math.sin(a)*d*.98,ce.y+d*.15,ce.z+Math.cos(a)*d*.98);cam.lookAt(ce);const v=document.createElement('canvas');v.width=W;v.height=H;const g=v.getContext('2d');g.imageSmoothingQuality='high';mv.maj(t);m.r.render(m.s,cam);g.drawImage(m.r.domElement,0,0,W,H);mv.mt.ote();return v.toDataURL('image/webp',.82)}
