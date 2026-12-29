// Merkt sich Kartenkacheln, Bilder und Sportorte. Programmdateien kommen immer frisch aus dem Netz
const N={t:'ap-k',o:'ap-o',b:'ap-b'},MAX={'ap-k':2500,'ap-o':600,'ap-b':300};
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
const art=u=>u.hostname=='sgx.geodatenzentrum.de'&&/\.png$/.test(u.pathname)?N.t:u.origin!=location.origin?null:/\/o\/(?!i\.json)[^/]+\.json$/.test(u.pathname)?N.o:/\/(m|f|s)\/[^/]+\.(webp|jpg)$/.test(u.pathname)?N.b:null;
let n=0;async function kurz(c,m){const k=await c.keys();for(let i=0;i<k.length-m;i++)await c.delete(k[i])}
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;const a=art(new URL(e.request.url));if(!a)return;e.respondWith((async()=>{const c=await caches.open(a),h=await c.match(e.request.url);if(h)return h;const r=await fetch(e.request);if(r.ok&&r.type!='opaque'){e.waitUntil(c.put(e.request.url,r.clone()).catch(()=>{}));if(++n%200==0)e.waitUntil(kurz(c,MAX[a]))}return r})())});
