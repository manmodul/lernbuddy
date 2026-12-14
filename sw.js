// Offline: erst aus dem Cache liefern, im Hintergrund aktualisieren (neue Version beim nächsten Start)
const C='lernbuddy-v6',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
// Neue Version erst übernehmen, wenn alle Dateien vollständig gespeichert sind (am HTTP-Cache vorbei)
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 const nav=q.mode==='navigate',key=nav?'./':q;// jeder App-Start bekommt die gespeicherte Startseite
 e.respondWith((async()=>{
  const hit=await caches.match(key,{ignoreSearch:true})||(nav&&await caches.match('index.html',{ignoreSearch:true}));
  const net=fetch(q).then(async r=>{if(r.ok&&r.type==='basic')await(await caches.open(C)).put(key,r.clone());return r});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  try{return await net}catch(err){return new Response('Lernbuddy ist offline und noch nicht gespeichert. Bitte einmal mit Internet öffnen.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
 })())});
