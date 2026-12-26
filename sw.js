// Garde Lucarne utilisable sans connexion. La page et les nouvelles viennent du réseau d'abord.
const CACHE='lucarne-2',FILES=['./','index.html','news.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/rond-192.png','icons/rond-512.png','fonts/figtree.woff2','fonts/caprasimo.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lucarne-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'index.html':e.request;
  // Chaque réponse est remise en réserve : Épopée, sur la même adresse, vide toutes les réserves quand elle se met à jour
  const get=()=>fetch(e.request.mode==='navigate'?e.request.url:e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,k)))}return r});
  if(e.request.mode==='navigate'||u.pathname.endsWith('news.json'))e.respondWith(get().catch(()=>caches.match(key)));
  else e.respondWith(caches.match(e.request).then(r=>r||get()));
});
