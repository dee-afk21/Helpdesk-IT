// Daftarkan service worker + tombol "Install aplikasi" (muncul otomatis bila browser mendukung).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstall = e;
  document.querySelectorAll('[data-install]').forEach(b => b.classList.remove('hidden'));
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  document.querySelectorAll('[data-install]').forEach(b => b.classList.add('hidden'));
});
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-install]') || !deferredInstall) return;
  deferredInstall.prompt();
  await deferredInstall.userChoice;
  deferredInstall = null;
  document.querySelectorAll('[data-install]').forEach(b => b.classList.add('hidden'));
});
// Penanda offline sederhana
function updateOnline() { document.documentElement.classList.toggle('is-offline', !navigator.onLine); }
window.addEventListener('online', updateOnline);
window.addEventListener('offline', updateOnline);
updateOnline();
