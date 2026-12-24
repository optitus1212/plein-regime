import * as T from './three.js';import{corps}from'./corps.js';import{anim,interp,materiel}from'./mv.js';import EX from'./ex.js';
export{EX,T};
const un=(L,v=1)=>Object.fromEntries((L||[]).map(k=>[k,v]));
export const colorer=(c,P,S)=>c.muscles(un(P),un((S||[]).filter(k=>!(P||[]).includes(k))));
export function lumieres(s){s.add(new T.HemisphereLight(0xffffff,0x9a8f86,1.7));const l=new T.DirectionalLight(0xfff3e6,2.1);l.position.set(1.8,3.4,2.6);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.radius=9;l.shadow.blurSamples=16;l.shadow.bias=-.0008;l.shadow.normalBias=.016;Object.assign(l.shadow.camera,{left:-1.7,right:1.7,top:2.4,bottom:-1.2,near:.5,far:8});s.add(l);const f=new T.DirectionalLight(0xdfe8ff,.8);f.position.set(-2.6,1.6,1.4);s.add(f);const r=new T.DirectionalLight(0xffffff,1.1);r.position.set(-1.2,2.4,-2.8);s.add(r);
 const om=new T.Mesh(new T.CircleGeometry(2.4,64),new T.ShadowMaterial({opacity:.2}));om.rotation.x=-Math.PI/2;s.add(om)}
export function rendu(opt){const r=new T.WebGLRenderer({antialias:true,alpha:true,...opt});r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=T.VSMShadowMap;return r}
export function mettre(sc,c,pose,n){const e=EX[n],m=pose(interpE(e,0));const mt=materiel(sc,e.e,m);return{e,mt,maj(t){const p=pose(interpE(e,t));if(e.lateral)lateral(c);mt.maj(p);return p}}}
export const interpE=(e,t)=>{const o={},A=e.A,B=e.B;for(const k in{...A,...B}){let a=A[k],b=B[k];const base={L:1,R:1}[k.slice(-1)]&&k.length>1?k.slice(0,-1):null;if(a==null&&base)a=A[base];if(b==null&&base)b=B[base];if(Array.isArray(a)&&Array.isArray(b)&&typeof a[0]==='number')o[k]=Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0)+((b[i]||0)-(a[i]||0))*t);else if(typeof a==='number'&&typeof b==='number')o[k]=a+(b-a)*t;else o[k]=b??a}return o};
// boîte englobante des articulations, pour cadrer
export function cadre(c,maj){const b=new T.Box3,v=new T.Vector3;for(const t of[0,.5,1]){maj(t);c.mesh.updateMatrixWorld(true);for(const o of Object.values(c.os))b.expandByPoint(o.getWorldPosition(v));b.expandByPoint(c.os.head.localToWorld(v.set(0,.19,0)))}b.min.y=Math.min(b.min.y,0);return b}
function lateral(c){}
