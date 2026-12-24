// Garde une copie du jeu pour jouer sans réseau. Le réseau passe en premier, la copie prend le relais au bout de 2,5 secondes.
const C = 'heure-de-perm', FICHIERS = ['./', 'perm.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-ronde.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FICHIERS))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request, copie = () => caches.open(C).then(c => c.match(cle, { ignoreSearch: true }));
  const reseau = fetch(e.request).then(async r => {
    if (!r.ok) throw new Error('réponse inutilisable'); const k = r.clone();
    if (cle === './' && !(await r.clone().text()).trimEnd().endsWith('</html>')) throw new Error('page incomplète'); // une page coupée ne remplace jamais la copie
    e.waitUntil(caches.open(C).then(c => c.put(cle, k)).catch(() => {})); return r;
  });
  e.respondWith((async () => { try { return await Promise.race([reseau, new Promise(ok => setTimeout(ok, 2500)).then(copie).then(r => r || reseau)]); } catch (x) { return (await copie()) || Response.error(); } })());
});
