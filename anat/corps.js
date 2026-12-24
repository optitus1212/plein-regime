// Mannequin en tenue de sport, femme ou homme (base MakeHuman, CC0). Les muscles sont une teinte douce sur la peau.
import * as T from './three.js';
export async function corps(base='',sexe='h'){
 const [J,B]=await Promise.all([fetch(base+sexe+'.json').then(r=>r.json()),fetch(base+sexe+'.bin').then(r=>r.arrayBuffer())]),n=J.nv,O=J.o,g=new T.BufferGeometry,at=(k,a,z,no)=>g.setAttribute(k,new T.BufferAttribute(a,z,no));
 const P=new Uint16Array(B,O.p,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=P[i]/65535*J.sc+J.lo[i%3];
 at('position',p,3);at('normal',new Int8Array(B,O.n,n*3),3,true);at('skinIndex',new Uint8Array(B,O.si,n*4),4);at('skinWeight',new Uint8Array(B,O.sw,n*4),4,true);
 const M=new Uint8Array(B,O.m,n*16);for(let k=0;k<4;k++){const a=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<4;j++)a[i*4+j]=M[i*16+k*4+j];at('mu'+k,a,4,true)}
 const F=new Int8Array(B,O.f,n*2),A=new Uint8Array(B,O.a,n),f=new Float32Array(n*3);for(let i=0;i<n;i++){f[i*3]=F[i*2]/2000;f[i*3+1]=F[i*2+1]/2000;f[i*3+2]=A[i]}at('tis',f,3);
 const v=new Float32Array(n*3);if(O.g){const G=new Int16Array(B,O.g,n*3);for(let i=0;i<n*3;i++)v[i]=G[i]/20000}at('ventre',v,3);
 g.setIndex(new T.BufferAttribute(new Uint16Array(B,O.i,J.nf*3),1));
 const bones=J.b.map(b=>{const o=new T.Bone;o.name=b[0];return o});J.b.forEach((b,i)=>{const q=b[1]<0?[0,0,0]:J.b[b[1]].slice(2);bones[i].position.set(b[2]-q[0],b[3]-q[1],b[4]-q[2]);if(b[1]>=0)bones[b[1]].add(bones[i])});
 const C=c=>new T.Color(c),v4=()=>[0,1,2,3].map(()=>new T.Vector4),U={uP:{value:v4()},uS:{value:v4()},uV:{value:0},uE:{value:new T.Vector3(...J.e)},cPeau:{value:C(sexe==='f'?'#c99b80':'#bd8c70')},cHaut:{value:C('#e9e5de')},cBas:{value:C('#2b2e36')},cChev:{value:C(sexe==='f'?'#3a2620':'#2a211d')},cSem:{value:C('#f4f2ee')},cPri:{value:C('#f0502e')},cSec:{value:C('#f0a868')}};
 const mat=new T.MeshStandardMaterial({roughness:.78,metalness:0,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute vec4 mu0,mu1,mu2,mu3;attribute vec3 tis;attribute vec3 ventre;uniform vec4 uP[4];uniform vec4 uS[4];uniform float uV;varying vec2 vM;varying vec3 vT;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;transformed+=ventre*uV;vT=tis;vM=vec2(dot(mu0,uP[0])+dot(mu1,uP[1])+dot(mu2,uP[2])+dot(mu3,uP[3]),dot(mu0,uS[0])+dot(mu1,uS[1])+dot(mu2,uS[2])+dot(mu3,uS[3]));');
  s.fragmentShader='uniform vec3 uE;uniform vec3 cPeau,cHaut,cBas,cChev,cSem,cPri,cSec;varying vec2 vM;varying vec3 vT;varying vec3 vO;float bord(float d){float w=max(fwidth(d),.0004);return smoothstep(-w,w,d);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 co=cPeau;float ti=0.;
  if(vT.z<.5){float b=bord(vT.y),h=bord(vT.x);co=mix(co,cBas,b);co=mix(co,cHaut,h);ti=max(b,h);
   float ou=(1.-smoothstep(.0,.0035,abs(vT.x-.004)))*h*.10;co*=1.-ou;
   vec2 so=vec2(abs(vO.x)-uE.x-.002,vO.y-uE.y-.0195);so.y+=so.x*so.x*9.;float sb=(1.-smoothstep(.55,1.15,length(so/vec2(.021,.0042))))*step(uE.z-.01,vO.z);co=mix(co,cChev,sb*.75);
   vec2 le=vec2(vO.x,vO.y-uE.y+.0645);co=mix(co,co*vec3(.93,.70,.68),(1.-smoothstep(.6,1.1,length(le/vec2(.024,.0085))))*step(uE.z,vO.z)*.6);
   co=mix(co,cSec,smoothstep(.22,.8,vM.y)*.72);co=mix(co,cPri,smoothstep(.2,.75,vM.x)*.9);
  }else if(vT.z<2.5)co=cChev;else if(vT.z<3.5)co=mix(cBas,cSem,smoothstep(.0,.012,abs(vO.y-.03)-.001));else{float e=vT.x;co=mix(vec3(.05,.03,.025),mix(vec3(.22,.12,.07),vec3(.82,.79,.76),smoothstep(.0052,.0060,e)),smoothstep(.0020,.0026,e));}
  diffuseColor.rgb=co;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=vT.z<.5?mix(.62,.92,ti):.7;')};
 const m=new T.SkinnedMesh(g,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));
 const put=(V,L)=>{V.forEach(x=>x.set(0,0,0,0));for(const k in L){const i=J.k.indexOf(k);if(i>=0)V[i>>2].setComponent(i&3,L[k])}};
 return{mesh:m,os:Object.fromEntries(bones.map(b=>[b.name,b])),J,U,muscles(P,S={}){put(U.uP.value,P);put(U.uS.value,S)},ventre(x){U.uV.value=x}}}
