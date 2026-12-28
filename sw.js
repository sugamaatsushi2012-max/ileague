const CACHE='ileague-v6';
const FILES=['./','./index.html','./manifest.webmanifest?v=3','./icon-192.png?v=3','./icon-512.png?v=3','./icon-maskable-512.png?v=3','./apple-touch-icon.png?v=3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
// 古い版の保存データを消す（同じアドレスにある別のアプリのデータは消さない）
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ileague-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  e.respondWith(fetch(req).then(r=>{
    // エラー画面は保存しない
    if(r.ok){const cp=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{}))}
    return r;
  }).catch(async()=>{
    const c=await caches.open(CACHE);
    return (await c.match(req))||(req.mode==='navigate'&&await c.match('./index.html'))||Response.error();
  }));
});
