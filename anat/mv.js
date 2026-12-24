// Animation du corps anatomique : cinématique inverse à partir de positions de mains et de pieds.
import * as T from './three.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,X=V(1,0,0),Q=()=>new T.Quaternion;
const base=(y,n)=>{const a=y.clone().normalize(),b=n.clone().addScaledVector(a,-n.dot(a)).normalize(),c=V().crossVectors(a,b);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b,a,c.negate()))};
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
export function anim(os,J){
 const rest={};for(const b of J.b)rest[b[0]]=V(b[2],b[3],b[4]);
 const L=(a,b)=>rest[a].distanceTo(rest[b]),dir=(a,b)=>rest[b].clone().sub(rest[a]).normalize();
 const wq={},wp={};                         // rotations et positions monde calculées à la main
 const par=Object.fromEntries(J.b.map(b=>[b[0],b[1]<0?null:J.b[b[1]][0]]));
 const set=(n,q)=>{const p=par[n];wq[n]=q.clone();os[n].quaternion.copy(p?wq[p].clone().invert().multiply(q):q);wp[n]=p?rest[n].clone().sub(rest[p]).applyQuaternion(wq[p]).add(wp[p]):os[n].position.clone();return wp[n]};
 const eul=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x*D,y*D,z*D,'YXZ'));
 function membre(c,H,cible,pole,haut,aide,bas,bout,nr){ // os à deux segments ; nr : normale de pliage au repos
  const l1=L(haut,bas),l2=L(bas,bout),d=cible.clone().sub(H);let r=Math.min(d.length(),(l1+l2)*.9995);r=Math.max(r,Math.abs(l1-l2)+.02);d.normalize();
  const po=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),ca=(l1*l1+r*r-l2*l2)/(2*l1*r),sa=Math.sqrt(Math.max(0,1-ca*ca)),e=H.clone().addScaledVector(d,l1*ca).addScaledVector(po,l1*sa),w=H.clone().addScaledVector(d,r);
  const u=e.clone().sub(H).normalize(),f=w.clone().sub(e).normalize();let n=V().crossVectors(u,po.clone().negate());n.normalize();
  const q1=base(u,n).multiply(base(dir(haut,bas),nr).invert()),q2=base(f,n).multiply(base(dir(bas,bout),nr).invert());return{q1,q2,e,w,f,n}}
 return function pose(k){ // k : valeurs déjà interpolées
  if(k.paume&&!k.plat)k={...k,plat:[.12,0,1]};const m={};os.pelvis.position.set(k.r[0]||0,k.r[1],k.r[2]);
  const q0=eul(k.r[3]||0,k.r[4]||0,k.r[5]||0);set('pelvis',q0);
  const c=k.c||[0,0,0,0],ql=q0.clone().multiply(eul(c[0],(c[2]||0)*.4,(c[3]||0)*.5));set('lumbar',ql);const qc=ql.clone().multiply(eul(c[1],(c[2]||0)*.6,(c[3]||0)*.5));set('chest',qc);
  const h=k.h||[0,0];const qn=qc.clone().multiply(eul(h[0]*.5,(h[1]||0)*.5));set('neck',qn);set('head',qn.clone().multiply(eul(h[0]*.5,(h[1]||0)*.5)));
  for(const s of[1,-1]){const z=s>0?'_l':'_r',pi=(n)=>{const v=k[n+(s>0?'L':'R')]||k[n];return v},mx=v=>V(v[0]*s,v[1],v[2]);
   // bras
   const g=mx(pi('m')),po=mx(pi('co')),th=mx(pi('p')).normalize();if(k.loc){g.sub(rest.chest).applyQuaternion(qc).add(wp.chest);if(k.loc>1){po.applyQuaternion(qc);th.applyQuaternion(qc)}}
   const cl=k.cl||[0,0];let qcl=qc.clone();set('clav'+z,qcl);
   for(let it=0;it<2;it++){ // la clavicule suit la main
     const S0=rest['arm'+z].clone().sub(rest['clav'+z]).applyQuaternion(qc).add(wp['clav'+z]),dl=g.clone().sub(S0).normalize().applyQuaternion(qc.clone().invert());
     const up=Math.max(0,Math.asin(T.MathUtils.clamp(dl.y,-1,1))/D+25)*.27,av=T.MathUtils.clamp(dl.z*14-2,-12,14);
     qcl=qc.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,(-(av+cl[1]))*D*s,(up+cl[0])*D*s,'YZX')));set('clav'+z,qcl)}
   const S=rest['arm'+z].clone().sub(rest['clav'+z]).applyQuaternion(qcl).add(wp['clav'+z]);
   const hd=dir('hand'+z,'fA'+z),dA=dir('arm'+z,'fore'+z),dF=dir('fore'+z,'hand'+z),nr=V(-1,0,0);
   const lib=k.mainLibre;let W=g.clone(),R,qh,tw=0;
   for(let it=0;it<5;it++){R=membre(s,S,W,po,'arm'+z,'shH'+z,'fore'+z,'hand'+z,nr);
     // rotation de l'avant-bras pour amener le pouce dans l'axe demandé
     const p0=V(s,0,0).applyQuaternion(R.q2),a=p0.addScaledVector(R.f,-p0.dot(R.f)).normalize(),b=th.clone().addScaledVector(R.f,-th.dot(R.f));
     if(b.length()>.05){b.normalize();tw=Math.atan2(V().crossVectors(a,b).dot(R.f),a.dot(b));}
     // amplitude réelle : de supination (0) à pronation (environ 170 degrés)
     let t=tw*s;if(t<-Math.PI*.35)t+=2*Math.PI;t=T.MathUtils.clamp(t,-35*D,175*D);tw=t*s;
     qh=new T.Quaternion().setFromAxisAngle(R.f,tw).multiply(R.q2);
     if(k.po!=null){const ax=V(1,0,0).applyQuaternion(qh);qh=new T.Quaternion().setFromAxisAngle(ax,(pi('po'))*D).multiply(qh)}
     if(k.mur)qh=base(V(-.12*s,1,0),V(0,0,-1)).multiply(base(hd,V(0,0,-1)).invert());else if(k.plat){const f=mx(k.plat).normalize(),n0=V(0,0,1);qh=base(f,V(0,1,0)).multiply(base(hd,V(0,0,-1)).invert())}
     const off=(k.paume||k.mur?V().copy(hd).multiplyScalar(.055).add(V(0,0,-.008)):hd.clone().multiplyScalar(.074).add(V(0,0,.027))).applyQuaternion(qh);
     W=g.clone().sub(off)}
   set('arm'+z,R.q1);set('shH'+z,qcl.clone().slerp(R.q1,.5));set('fore'+z,R.q2);set('elH'+z,R.q1.clone().slerp(R.q2,.5));
   set('tw'+z,new T.Quaternion().setFromAxisAngle(R.f,tw*.55).multiply(R.q2));set('hand'+z,qh);
   const F=(n,a)=>set(n+z,wq[par[n+z]].clone().multiply(new T.Quaternion().setFromAxisAngle(X,-a*D)));const fe=k.plat||k.paume||k.mur?0:(k.poing??1);F('fA',k.plat||k.paume||k.mur?-34:62*fe);F('fB',50*fe);
   set('th'+z,wq['hand'+z].clone().multiply(new T.Quaternion().setFromEuler(new T.Euler((-15)*D*fe,(-55)*D*s*fe,(-55)*D*s*fe))));
   m['g'+z]=hd.clone().multiplyScalar(.074).add(V(0,0,.027)).applyQuaternion(qh).add(wp['hand'+z]);m['ax'+z]=V(s,0,0).applyQuaternion(qh);m['w'+z]=wp['hand'+z].clone();m['e'+z]=R.e;
   // jambe
   const a=mx(pi('f')),kp=mx(pi('gx')||[.15,0,1]),fy=(pi('fy')??12)*s,fp=pi('fp')||0,H=rest['thigh'+z].clone().sub(rest.pelvis).applyQuaternion(q0).add(wp.pelvis);
   const G=membre(s,H,a,kp,'thigh'+z,'hiH'+z,'shin'+z,'foot'+z,V(1,0,0));
   set('thigh'+z,G.q1);set('hiH'+z,q0.clone().slerp(G.q1,.5));set('shin'+z,G.q2);set('knH'+z,G.q1.clone().slerp(G.q2,.5));
   const pf=k.fl?G.q2.clone().multiply(eul(fp)):eul(0,fy).multiply(eul(fp));set('foot'+z,pf);set('toe'+z,pf.clone().multiply(eul(-(pi('ft')||0))));
   m['k'+z]=G.e;m['a'+z]=wp['foot'+z].clone();m['h'+z]=H}
  m.chest=wp.chest;m.pel=wp.pelvis;m.qc=qc;m.q0=q0;m.nk=wp.neck.clone();return m}}
export const interp=(E,t)=>{const o={};for(const[k,v]of Object.entries(E)){if(Array.isArray(v)&&v.length===2&&(Array.isArray(v[0])||(v.ab)))o[k]=mix(v[0],v[1],t);else o[k]=v}return o};
// matériel
const M={ac:new T.MeshStandardMaterial({color:0xc9ccd2,metalness:.35,roughness:.35}),no:new T.MeshStandardMaterial({color:0x34363d,metalness:.1,roughness:.62}),cu:new T.MeshStandardMaterial({color:0x3b3e46,roughness:.85}),co:new T.MeshStandardMaterial({color:0xff5a3c,roughness:.6}),bo:new T.MeshStandardMaterial({color:0x4a4d56,roughness:.9,metalness:0}),ca:new T.MeshStandardMaterial({color:0x7d8088,metalness:.35,roughness:.55}),kb:new T.MeshStandardMaterial({color:0x34363d,metalness:.5,roughness:.4})};
const cyl=(r,h,m,seg=28)=>new T.Mesh(new T.CylinderGeometry(r,r,h,seg),m);
const box=(x,y,z,m,r=.012)=>{const s=new T.Shape,a=x/2-r,b=y/2-r;s.moveTo(-a,-y/2);s.lineTo(a,-y/2);s.absarc(a,-b,r,-Math.PI/2,0);s.lineTo(x/2,b);s.absarc(a,b,r,0,Math.PI/2);s.lineTo(-a,y/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.lineTo(-x/2,-b);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);const g=new T.ExtrudeGeometry(s,{depth:z-.012,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:5});g.translate(0,0,-(z-.012)/2);return new T.Mesh(g,m)};
const tube=(a,b,r,m)=>{const d=b.clone().sub(a),c=cyl(r,1,m,14);pt(c,a,b);return c},pt=(c,a,b)=>{const d=b.clone().sub(a);c.position.copy(a).addScaledVector(d,.5);c.scale.set(1,Math.max(.001,d.length()),1);c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
const disque=(r,e)=>{const g=new T.Group,a=cyl(r,e,M.no,48),b=cyl(r*.72,e*1.04,M.cu,48),c=cyl(.028,e*1.3,M.ac);g.add(a,b,c);return g};
function barre(o){const g=new T.Group,l=o.l||1.9;const b=cyl(.0135,l,M.ac);b.rotation.z=Math.PI/2;g.add(b);for(const s of[1,-1]){const m=cyl(.024,.30,M.ac);m.rotation.z=Math.PI/2;m.position.x=s*(l/2-.15);g.add(m);let x=l/2-.27;for(const r of o.d||[.205,.16]){const d=disque(r,.035);d.rotation.z=Math.PI/2;d.position.x=s*x;g.add(d);x+=.04}}return g}
function haltere(){const g=new T.Group,b=cyl(.0145,.15,M.ac);b.rotation.z=Math.PI/2;g.add(b);for(const s of[1,-1]){const a=cyl(.058,.075,M.no,8);a.rotation.z=Math.PI/2;a.position.x=s*.107;const c=cyl(.05,.09,M.cu,8);c.rotation.z=Math.PI/2;c.position.x=s*.107;g.add(a,c)}return g}
function kettle(){const g=new T.Group,s=new T.Mesh(new T.SphereGeometry(.095,32,24),M.kb);s.position.y=-.155;s.scale.y=.95;const t=new T.Mesh(new T.TorusGeometry(.058,.0145,12,32,Math.PI*1.15),M.kb);t.rotation.z=-Math.PI*.075;t.position.y=-.052;t.scale.y=1.0;g.add(s,t);return g}
export function materiel(sc,E,m0){const up=[],g=new T.Group;sc.add(g);const mo=n=>{const a=m0['g_l'],b=m0['g_r'];return a.clone().add(b).multiplyScalar(.5)};
 const add=o=>{g.add(o);o.traverse(x=>{x.castShadow=true;x.receiveShadow=true});return o};
 for(const e of E||[]){const[t,...a]=e;
  if(t==='barre'){const b=add(barre(a[0]||{})),o=(a[0]||{}).o||[0,0,0];up.push(m=>{b.position.copy(m.g_l).add(m.g_r).multiplyScalar(.5).add(V(...o));const d=m.g_l.clone().sub(m.g_r).normalize();b.quaternion.setFromUnitVectors(X,d)})}
  if(t==='barreH'){const b=add(barre(a[0]||{}));up.push(m=>{b.position.copy(m.h_l).add(m.h_r).multiplyScalar(.5).add(V(0,a[1]||.13,a[2]||.02))})}
  if(t==='halt')for(const z of a[0]?[a[0]]:['_l','_r']){const h=add(haltere());up.push(m=>{h.position.copy(m['g'+z]);h.quaternion.setFromUnitVectors(X,m['ax'+z])})}
  if(t==='haltV'){const h=add(haltere());h.scale.setScalar(1.25);up.push(m=>{h.position.copy(m.g_l).add(m.g_r).multiplyScalar(.5).add(V(0,-.02,0));h.rotation.z=Math.PI/2})}
  if(t==='kb'){const h=add(kettle());up.push(m=>{h.position.copy(a[0]?m['g'+a[0]]:m.g_l.clone().add(m.g_r).multiplyScalar(.5));const f=a[0]?V(0,-1,0):m.g_l.clone().add(m.g_r).multiplyScalar(.5).sub(m.e_l.clone().add(m.e_r).multiplyScalar(.5)).normalize();h.quaternion.setFromUnitVectors(V(0,-1,0),f)})}
  if(t==='banc'){const[z,y,an,l,x=0]=a,b=add(box(.29,.075,l||1.1,M.cu,.02));b.position.set(x,y,z);b.rotation.x=-an*D;const c=add(box(.06,.05,(l||1.1)*.8,M.ca));c.position.set(x,y-.065,z);c.rotation.x=-an*D;for(const k of[-.36,.36]){const w=(l||1.1)*k,py=y+w*Math.sin(an*D)-.08,pz=z+w*Math.cos(an*D);if(py>.05){add(tube(V(x,py,pz),V(x,.02,pz),.022,M.ca));const p=add(box(.4,.035,.05,M.ca));p.position.set(x,.02,pz)}}}
  if(t==='dossier'){const[z,y,an,l]=a,b=add(box(.29,l,.075,M.cu,.02));b.position.set(0,y,z);b.rotation.x=an*D}
  if(t==='siege'){const[z,y,p=.38]=a,b=add(box(.36,.075,p,M.cu,.02));b.position.set(0,y,z);add(tube(V(0,y-.03,z),V(0,.02,z),.03,M.ca));const q=add(box(.45,.03,.4,M.ca));q.position.set(0,.015,z)}
  if(t==='bloc'){const[x,y,z,w,h,d,mt]=a,b=add(box(w,h,d,M[mt]||M.bo));b.position.set(x,y,z)}
  if(t==='fixe'){const[y,z,l=1.3]=a,b=add(cyl(.016,l,M.ac));b.rotation.z=Math.PI/2;b.position.set(0,y,z);for(const s of[1,-1]){add(tube(V(s*l/2,0,z),V(s*l/2,y+.03,z),.028,M.no))}}
  if(t==='para'){const[y,x,z=0]=a;for(const s of[1,-1]){const b=add(cyl(.018,.55,M.ac));b.rotation.x=Math.PI/2;b.position.set(s*x,y,z);for(const w of[-.24,.24])add(tube(V(s*x,y,z+w),V(s*x,0,z+w),.02,M.no))}}
  if(t==='poignee'){const w=a[0]||.5;const b=add(cyl(.014,w,M.ac));up.push(m=>{b.position.copy(m.g_l).add(m.g_r).multiplyScalar(.5);b.quaternion.setFromUnitVectors(V(0,1,0),m.g_l.clone().sub(m.g_r).normalize())})}
  if(t==='poignees')for(const z of['_l','_r']){const b=add(cyl(.015,.13,M.no));up.push(m=>{b.position.copy(m['g'+z]);b.quaternion.setFromUnitVectors(V(0,1,0),m['ax'+z])})}
  if(t==='corde'){for(const z of['_l','_r']){const c=add(cyl(.011,1,M.co,10)),n=add(new T.Mesh(new T.SphereGeometry(.02,12,10),M.no));up.push(m=>{const k=nœud(m,a);pt(c,k,m['g'+z]);n.position.copy(m['g'+z])})}}
  if(t==='cable'){const[p,mode]=a;const y=add(cyl(.045,.03,M.no));y.rotation.z=Math.PI/2;y.position.set(...p);const c=add(cyl(.0045,1,M.ac,8));up.push(m=>{const k=mode==='corde'?nœud(m,[p]):mode?m[mode]:m.g_l.clone().add(m.g_r).multiplyScalar(.5);pt(c,V(...p),k)});if(!a[2]){const h=Math.max(2.1,p[1]+.1),z=p[2]+Math.sign(p[2]||1)*.07;const t1=add(box(.09,h,.07,M.no));t1.position.set(p[0],h/2,z);const pd=add(box(.5,.04,.3,M.no));pd.position.set(p[0],.02,z)}}
  if(t==='cable2'){const[p]=a;for(const[s,z]of[[1,'_l'],[-1,'_r']]){const q=V(p[0]*s,p[1],p[2]),c=add(cyl(.0045,1,M.ac,8));up.push(m=>pt(c,q,m['g'+z]));const h=2.15,t1=add(box(.09,h,.09,M.no));t1.position.set((p[0]+.07)*s,h/2,p[2]);const po=add(cyl(.045,.03,M.ca));po.rotation.x=Math.PI/2;po.position.copy(q)}}
  if(t==='elas'){const[p,mode]=a;for(const[s,z]of[[1,'_l'],[-1,'_r']]){const c=add(cyl(.0085,1,M.co,10));up.push(m=>pt(c,V(p[0]*s,p[1],p[2]),m[(mode||'g')+z]))}}
  if(t==='rouleau'){const k=a[0],o=a[1]||[0,0,0],b=add(cyl(.05,a[2]||.42,M.cu));b.rotation.z=Math.PI/2;const ax=a[3]&&V(...a[3]),br=ax&&add(cyl(.018,1,M.ca)),br2=ax&&add(cyl(.018,1,M.ca));up.push(m=>{const p=m[k+'_l'].clone().add(m[k+'_r']).multiplyScalar(.5).add(V(...o));b.position.copy(p);if(ax){const w=(a[2]||.42)/2+.02;pt(br,V(w,ax.y,ax.z),p.clone().add(V(w,0,0)));pt(br2,V(-w,ax.y,ax.z),p.clone().add(V(-w,0,0)))}})}
  if(t==='pads'){for(const[s,z]of[[1,'_l'],[-1,'_r']]){const b=add(box(.05,.16,.12,M.cu,.015));up.push(m=>{b.position.copy(m['k'+z]).add(V(a[0]*s,.0,-.02))})}}
  if(t==='plateau'){const b=add(box(.62,.5,.045,M.bo));up.push(m=>{const f=m.a_l.clone().add(m.a_r).multiplyScalar(.5);b.position.copy(f).add(V(0,...a[0]));b.rotation.x=a[1]*D})}
  if(t==='roue'){const b=add(cyl(.09,.05,M.no,40));b.rotation.z=Math.PI/2;const x=add(cyl(.014,.36,M.ac));x.rotation.z=Math.PI/2;up.push(m=>{const p=m.g_l.clone().add(m.g_r).multiplyScalar(.5);b.position.copy(p);x.position.copy(p)})}
  if(t==='dossierM'){const b=add(box(.30,.70,.07,M.cu,.02)),e1=add(box(.09,.09,.22,M.cu,.02)),e2=add(box(.09,.09,.22,M.cu,.02));up.push(m=>{const q=m.qc,f=V(0,.10,-.125).applyQuaternion(q).add(m.chest);b.position.copy(f);b.quaternion.copy(q);[[e1,.13],[e2,-.13]].forEach(([e,x])=>{e.position.copy(V(x,.325,-.01).applyQuaternion(q).add(m.chest));e.quaternion.copy(q)})});for(const x of[.36,-.36])add(tube(V(x,.05,.18),V(x,1.75,-.95),.022,M.ca))}
  if(t==='pepaules'){for(const x of[.13,-.13]){const e=add(box(.09,.09,.24,M.cu,.02));up.push(m=>e.position.copy(V(x,.335,-.0).applyQuaternion(m.qc).add(m.chest)))}for(const x of[.42,-.42])add(tube(V(x,0,-.12),V(x,2.0,-.12),.03,M.no))}
  if(t==='rouleau2'){const b=add(cyl(.085,.42,M.cu));b.rotation.z=Math.PI/2;b.position.set(0,.80,.115);add(tube(V(0,.78,.115),V(0,.02,.0),.03,M.ca));const q=add(box(.6,.04,1.1,M.bo));q.position.set(0,.02,-.15);add(tube(V(.0,.05,-.62),V(0,.36,-.70),.025,M.ca))}
  if(t==='velo'){const r=add(new T.Mesh(new T.TorusGeometry(.24,.03,14,48),M.no));r.rotation.y=Math.PI/2;r.position.set(0,.34,.62);const s=add(box(.17,.05,.26,M.cu,.02));s.position.set(0,.90,-.17);add(tube(V(0,.88,-.17),V(0,.44,.08),.025,M.ca));add(tube(V(0,.44,.08),V(0,.34,.62),.03,M.ca));add(tube(V(0,.34,.62),V(0,1.13,.46),.025,M.ca));add(tube(V(0,.44,.08),V(0,.03,-.30),.025,M.ca));for(const z of[-.32,.78]){const p=add(box(.5,.035,.06,M.ca));p.position.set(0,.02,z)}const pl=add(cyl(.085,.02,M.ac));pl.rotation.z=Math.PI/2;pl.position.set(0,.40,.13);for(const[k,x]of[['_l',.055],['_r',-.055]]){const c=add(cyl(.011,1,M.ac)),pd=add(box(.09,.02,.09,M.no,.008));up.push(m=>{const p=m['a'+k].clone().add(V(0,-.075,.09));pt(c,V(x,.40,.13),V(x,p.y,p.z));pd.position.copy(p)})}}
  if(t==='tapis'){const b=add(box(a[1]||.75,.018,a[0]||1.9,M.bo,.006));b.position.set(0,.009,a[2]||0)}
 }
 return{maj:m=>up.forEach(f=>f(m)),ote:()=>{sc.remove(g);g.traverse(o=>o.geometry?.dispose())}}}
const nœud=(m,a)=>{const p=V(...a[0]),c=m.g_l.clone().add(m.g_r).multiplyScalar(.5),d=p.clone().sub(c).normalize();return c.addScaledVector(d,.13+.0*m.g_l.distanceTo(m.g_r))};
