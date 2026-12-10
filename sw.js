const C="justus-v10",F=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const ver=r=>r&&(r.headers.get("etag")||r.headers.get("last-modified"));
// Open instantly from saved files, then quietly check for a newer version in the background.
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(async r=>{
      if(r.ok&&r.type==="basic"){
        const changed=hit&&ver(hit)&&ver(r)&&ver(hit)!==ver(r);
        await c.put(e.request,r.clone());
        if(changed&&e.request.mode==="navigate")(await self.clients.matchAll({type:"window"})).forEach(w=>w.postMessage("updated"));
      }
      return r;
    }).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||(await c.match("./"))||Response.error();
  })());
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./")))});
