// Apparence et silhouette
const theme=v=>{if(v)localStorage.setItem('apparence',v);const c=localStorage.getItem('apparence')||'clair',k=c==='auto'?!matchMedia('(prefers-color-scheme:dark)').matches:c==='clair';document.documentElement.classList.toggle('clair',k);document.querySelector('meta[name=theme-color]').content=k?'#faf7f2':'#0b0b0c';if(typeof barre==='function')barre();return c};
theme();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>theme());
const sil=()=>window.SEXE=(typeof S!=='undefined'&&S.profile?.sexe)==='f'?'f':'h';
