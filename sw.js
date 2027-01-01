// Guarda la app para que abra sin internet.
// Si cambias index.html, sube también este archivo con otro número de versión.
const CACHE='fullbody-v19';
// Los videos van en su propio guardado: no se vuelven a descargar con cada versión.
const VCACHE='fullbody-videos-1';
const VID=['goblet','press-suelo','remo-mano'];
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./img/anat-frente.webp','./img/anat-espalda.webp',...VID.flatMap(v=>[`./vid/${v}.webp`,`./vid/${v}-p.webp`])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==VCACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const url=new URL(r.url);
  // La página: primero internet (para ver siempre la última versión); sin señal, la copia guardada.
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res;})
      .catch(()=>caches.match('./index.html')));
    return;
  }
  if(url.origin===location.origin&&url.pathname.endsWith('.mp4')){
    if(r.headers.has('range')) return;
    e.respondWith(caches.open(VCACHE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.status===200) c.put(r,res.clone()); return res;}))));
    return;
  }
  // Íconos y tipografías: primero la copia guardada.
  if(url.origin===location.origin||url.hostname.endsWith('fonts.googleapis.com')||url.hostname.endsWith('fonts.gstatic.com')){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res;})));
  }
});
