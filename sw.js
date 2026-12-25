// Heure de perm, © 2026 TonyEight. Licence GNU GPL 3, voir LICENSE
// Garde une copie du jeu pour jouer sans réseau. Le réseau passe en premier, la copie prend le relais au bout de 2,5 secondes.
const C = 'heure-de-perm', FICHIERS = ['./', 'perm.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-ronde.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FICHIERS))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), nom = u.href.split(/[?#]/)[0].replace(self.registration.scope, ''), page = nom === '' || nom === 'index.html';
  if (e.request.method !== 'GET' || !page && !FICHIERS.includes(nom)) return; // une autre page du site, comme la documentation, ne touche pas à la copie du jeu
  const cle = page ? './' : e.request, copie = () => caches.open(C).then(c => c.match(cle, { ignoreSearch: true }));
  const reseau = fetch(e.request).then(async r => {
    if (!r.ok) throw new Error('réponse inutilisable'); const k = r.clone();
    if (cle === './' && !(await r.clone().text()).trimEnd().endsWith('</html>')) throw new Error('page incomplète'); // une page coupée ne remplace jamais la copie
    e.waitUntil(caches.open(C).then(c => c.put(cle, k)).catch(() => {})); return r;
  });
  if (page && e.request.mode !== 'navigate') return e.respondWith(reseau); // le jeu cherche une mise à jour : seule la vraie réponse du site compte
  e.respondWith((async () => { try { return await Promise.race([reseau, new Promise(ok => setTimeout(ok, 2500)).then(copie).then(r => r || reseau)]); } catch (x) { return (await copie()) || Response.error(); } })());
});
