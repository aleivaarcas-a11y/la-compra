// Primero la red (así llegan las mejoras) y, sin cobertura en el supermercado, la copia guardada.
const C="lacompra-2",F=["./","index.html","estilo.css","datos.js","recetas2.js","alergia.js","app.js","iconos/icono-180.png","iconos/icono-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("lacompra-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 const red=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
 e.respondWith(Promise.race([red,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||red)))});
