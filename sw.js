/* الصفحة: من النت ولو مفيش فمن المخزّن. باقي الملفات: من المخزّن الأول. */
const C='mawqef';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
 const page=r.mode==='navigate'||/\.(html|json|webmanifest)$/.test(u.pathname)&&!u.pathname.includes('/data/');
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(r,{ignoreSearch:r.mode==='navigate'});
  if(!page&&hit)return hit;
  try{const n=await fetch(r);if(n.ok&&n.status===200)c.put(r,n.clone());return n}catch(err){if(hit)return hit;if(r.mode==='navigate'){const h=await c.match('./')||await c.match('index.html');if(h)return h}throw err}})())});
