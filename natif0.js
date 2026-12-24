// Relie les écrans au téléphone : les données sont gardées dans l'appli, sans serveur.
{let M=null;const all=()=>{if(!M){M={};for(const [k,v] of Object.entries(JSON.parse(N.all())))M[k]=JSON.parse(v)}return M};
const db={doc:p=>({get:async()=>({exists:p in all(),metadata:{},data:()=>all()[p]}),set:async v=>{N.set(p,JSON.stringify(v));all()[p]=v},delete:async()=>{N.del(p);delete all()[p]}}),
  collection:p=>({get:async()=>({metadata:{},docs:Object.keys(all()).filter(k=>k.startsWith(p+'/')).map(k=>({id:k.slice(p.length+1),data:()=>all()[k]}))})})};
const caps={db,user:{id:async()=>'moi'},downloads:{save:async({filename,data})=>{if(!N.save(filename,data)){toast('Le fichier n’a pas pu être enregistré.');throw Error('fichier')}}}};
window.claude={use:async n=>{if(caps[n])return caps[n];throw Error(n)}};
Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{N.awake(true);return{release:async()=>N.awake(false)}}}})}
