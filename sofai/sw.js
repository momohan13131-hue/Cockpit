// Garde l'appli sur l'appareil pour qu'elle s'ouvre sans internet. Aucune donnée personnelle ne passe ici.
const V='sofai-d952f7a566',F=["./", "index.html", "depart.html", "agenda.html", "manifest.webmanifest", "icone-180.png", "icone-512.png", "icone-android.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('sofai-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
