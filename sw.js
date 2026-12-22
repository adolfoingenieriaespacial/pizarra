/* PIZARRA: deja una copia del juego en el teléfono para que abra sin internet.
   Siempre abre la copia guardada (rápido) y por detrás revisa si hay versión nueva: esa entra la próxima vez.
   Solo toca sus propias cajas: en el mismo dominio puede haber otras aplicaciones. */
const CAJA='pizarra-1';
const TODO=['./','manifest.webmanifest','icono-192.png','icono-512.png','icono-mask.png','icono-apple.png'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(TODO)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(x=>x.startsWith('pizarra-')&&x!==CAJA).map(x=>caches.delete(x))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const clave=e.request.mode==='navigate'?TODO[0]:e.request.url.split(/[?#]/)[0];
  if(e.request.method!=='GET'||!TODO.includes(clave))return;
  e.respondWith((async()=>{
    const c=await caches.open(CAJA), guardada=await c.match(clave);
    const nueva=fetch(clave,{cache:'no-cache'}).then(async r=>{ if(r.ok)await c.put(clave,r.clone()); return r; });
    if(!guardada)return nueva;
    e.waitUntil(nueva.catch(()=>{}));
    return guardada;
  })());
});
