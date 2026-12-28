// Çevrimdışı çalışma için servis çalışanı. Dosyaları güncellediğinizde SURUM değerini artırın.
const SURUM = 'pendant-sim-v1';
const DOSYALAR = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a.startsWith('pendant-sim-') && a !== SURUM).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const kaydet = yanit => {
    if (yanit.ok) { const kopya = yanit.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)); }
    return yanit;
  };
  if (e.request.mode === 'navigate') {
    // Sayfa: önce ağ (güncellemeler gelsin), ağ yoksa önbellek
    e.respondWith(fetch(e.request).then(kaydet)
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(y => y || caches.match('./index.html'))));
  } else {
    // Diğer dosyalar: önce önbellek
    e.respondWith(caches.match(e.request).then(y => y || fetch(e.request).then(kaydet)));
  }
});
