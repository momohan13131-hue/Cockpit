/* Version locale. Tout reste dans le navigateur de cet ordinateur : les lignes et les fichiers vont dans IndexedDB.
   Même usage que la base d'une page en ligne, pour que app.js ne voie pas la différence. Aucune connexion : la page se l'interdit
   elle-même, avec la balise Content-Security-Policy tout en haut du fichier. */
window.COCKPIT_LOCAL=true;
(()=>{
 const mem=new Map(),ecoutes=new Set(),alea=()=>Array.from(crypto.getRandomValues(new Uint8Array(15)),b=>(b%36).toString(36)).join(''),copie=o=>JSON.parse(JSON.stringify(o));
 const fini=tx=>new Promise((ok,ko)=>{tx.oncomplete=()=>ok();tx.onerror=tx.onabort=()=>ko(tx.error)}),rend=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
 let bd=null,canal=null,secours=false;const demo=window.COCKPIT_DEMO,sacs=new Map(); // la démo vit en mémoire : elle ne lit rien et n'écrit rien sur l'appareil
 if(!demo)try{canal=new BroadcastChannel('mon-cockpit');canal.onmessage=async e=>{const p=e.data;if(p==='*')return location.reload();if(!bd)return;const v=await rend(bd.transaction('lignes').objectStore('lignes').get(p));v===undefined?mem.delete(p):mem.set(p,v);prevenir()}}catch{}
 const prevenir=()=>ecoutes.forEach(f=>f());
 const lsGarde=()=>localStorage.setItem('mon-cockpit',JSON.stringify([...mem]));
 async function charger(){
  if(demo){for(const [k,v] of Object.entries(demo()))mem.set(k,v);return true}
  try{bd=await new Promise((ok,ko)=>{const r=indexedDB.open('mon-cockpit',1);r.onupgradeneeded=()=>{r.result.createObjectStore('lignes');r.result.createObjectStore('fichiers')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);r.onblocked=()=>ko('bloque');setTimeout(()=>ko('lent'),6000)});
   const st=bd.transaction('lignes').objectStore('lignes'),[k,v]=await Promise.all([rend(st.getAllKeys()),rend(st.getAll())]);k.forEach((x,i)=>mem.set(x,v[i]));navigator.storage?.persist?.().catch(()=>{})}
  catch(e){bd=null;secours=true;for(const [k,v] of JSON.parse(localStorage.getItem('mon-cockpit')||'[]'))mem.set(k,v);lsGarde()}
  if(!mem.has('_/ouvert')){const d=JSON.parse(document.getElementById('depart')?.textContent||'{}');await poser([...Object.entries(d),['_/ouvert',{le:new Date().toISOString().slice(0,10)}]])}
  menage();return true;
 }
 async function poser(l){ // plusieurs lignes d'un coup ; null efface
  const anc=l.map(([p])=>[p,mem.get(p)]);for(const [p,v] of l)v===null?mem.delete(p):mem.set(p,copie(v));prevenir();
  if(demo)return;
  try{if(secours)lsGarde();else{const tx=bd.transaction('lignes','readwrite'),st=tx.objectStore('lignes');for(const [p,v] of l)v===null?st.delete(p):st.put(copie(v),p);await fini(tx)}for(const [p] of l)canal?.postMessage(p)}
  catch(e){for(const [p,v] of anc)v===undefined?mem.delete(p):mem.set(p,v);prevenir();throw {code:'unavailable',message:String(e)}}
 }
 async function menage(){if(!bd)return;const vus=new Set([...mem.values()].map(v=>v.fichier).filter(Boolean)),k=await rend(bd.transaction('fichiers').objectStore('fichiers').getAllKeys()),m=k.filter(x=>!vus.has(x));if(m.length){const tx=bd.transaction('fichiers','readwrite');m.forEach(x=>tx.objectStore('fichiers').delete(x));await fini(tx)}}
 const vue=p=>({id:p.split('/').pop(),exists:mem.has(p),data:()=>mem.has(p)?copie(mem.get(p)):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
 const ecoute=f=>{ecoutes.add(f);setTimeout(f,0);return ()=>ecoutes.delete(f)};
 const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>vue(p),set:v=>poser([[p,v]]),delete:()=>poser([[p,null]]),onSnapshot:f=>ecoute(()=>f(vue(p)))});
 const db={doc,collection:c=>({path:c,doc:i=>doc(c+'/'+(i||alea())),onSnapshot:f=>ecoute(()=>{const docs=[...mem.keys()].filter(k=>k.startsWith(c+'/')).sort().map(vue);f({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}})})})};
 // la lecture du fichier se fait avant d'ouvrir la transaction, sinon elle se ferme toute seule
 const assets={upload:async b=>{const data=await b.arrayBuffer(),i=alea();if(demo){sacs.set(i,new Blob([data],{type:b.type}));return {id:i,contentType:b.type,sizeBytes:b.size}}const tx=bd.transaction('fichiers','readwrite');tx.objectStore('fichiers').put({type:b.type,data},i);await fini(tx);return {id:i,contentType:b.type,sizeBytes:b.size}}};
 const downloads={async save({filename,data}){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'})),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
 const b64=a=>{let s='';const u=new Uint8Array(a);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},deB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 let pret=null;
 window.claude={
  use:async n=>{try{await (pret??=charger())}catch{return null}return {db,assets:bd||demo?assets:null,downloads}[n]??null},
  async fichier(i){if(demo)return sacs.get(i)||null;const f=bd&&await rend(bd.transaction('fichiers').objectStore('fichiers').get(i));return f?new Blob([f.data],{type:f.type}):null},
  async copie(){const fichiers={};if(bd){const st=bd.transaction('fichiers').objectStore('fichiers'),[k,v]=await Promise.all([rend(st.getAllKeys()),rend(st.getAll())]);k.forEach((x,i)=>fichiers[x]={type:v[i].type,b64:b64(v[i].data)})}return JSON.stringify({cockpit:1,date:new Date().toISOString(),lignes:Object.fromEntries(mem),fichiers})},
  async recharge(o){if(![1,2,3].includes(o?.cockpit)||typeof o.lignes!=='object'||!o.lignes['reglages/app'])throw 'pas une copie';
   if(demo)throw 'demo';if(bd){const tx=bd.transaction(['lignes','fichiers'],'readwrite'),l=tx.objectStore('lignes'),f=tx.objectStore('fichiers');l.clear();f.clear();for(const [p,v] of Object.entries(o.lignes))l.put(v,p);for(const [i,x] of Object.entries(o.fichiers||{}))f.put({type:x.type,data:deB64(x.b64)},i);await fini(tx)}
   mem.clear();for(const [p,v] of Object.entries(o.lignes))mem.set(p,v);if(secours)lsGarde();prevenir();canal?.postMessage('*')}
 };
})();
