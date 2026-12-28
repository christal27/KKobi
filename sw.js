/* 우리 반 놀이판: 교실 와이파이가 느리거나 끊겨도 놀이판과 앱이 열리게 하는 저장소.
   교실 앱 폴더만 다루고, 꼬비 게임 등 다른 파일은 건드리지 않아요.
   인터넷이 3.5초 안에 답하면 항상 최신 파일을 쓰고, 늦거나 끊기면 저장해 둔 파일을 보여줘요. */
const CACHE='uriban-v1';
const APPS=['play','speak','winter','dokkaebi','paint','curling','snowman','tangram','magicblock','magiccube','schools','giraffe'];
const BASE=new URL('./',self.location).pathname; // /KKobi/
const mine=u=>{if(u.origin!==self.location.origin||!u.pathname.startsWith(BASE))return false;const seg=u.pathname.slice(BASE.length).split('/')[0];return APPS.includes(seg)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll([BASE+'play/',BASE+'play/manifest.webmanifest',BASE+'play/icon-192.png'])).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('uriban-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(!mine(u))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone()).catch(()=>{});return res});
    const cached=await c.match(r)||await c.match(r,{ignoreSearch:true});
    if(!cached)return net;
    const late=new Promise(ok=>setTimeout(()=>ok(cached),3500));
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.catch(()=>cached),late]);
  })());
});
