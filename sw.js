/* เก็บหน้าแอป (.html) ในโฟลเดอร์นี้ไว้ในเครื่อง เพื่อเปิดได้แม้ไม่มีอินเทอร์เน็ต
   ใช้ไฟล์เดียวร่วมกันได้ทั้ง personal_finance.html และ bill_splitter.html ไม่ส่งข้อมูลออกไปไหน */
const CACHE = 'my-apps-v2';
const isPage = u => { const x = new URL(u); return x.origin === location.origin && x.pathname.endsWith('.html'); };
const key = u => new URL(u).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  /* เก็บหน้าที่กำลังเปิดอยู่ตั้งแต่ครั้งแรก */
  const cache = await caches.open(CACHE);
  for (const c of await self.clients.matchAll({ type: 'window' })) {
    if (!isPage(c.url)) continue;
    try { const r = await fetch(key(c.url), { cache: 'reload' }); if (r.ok) await cache.put(key(c.url), r); } catch {}
  }
})()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || !isPage(e.request.url)) return;
  /* มีเน็ต: ใช้หน้าล่าสุดแล้วเก็บสำเนา / ไม่มีเน็ต: ใช้สำเนาในเครื่อง */
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key(e.request.url), copy))); }
    return r;
  }).catch(async () => (await caches.match(key(e.request.url))) || Response.error()));
});
