// Loaded from index.html as a file (not inline) so the CSP can forbid inline script.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  // Ask the browser not to evict the database under storage pressure. Safari
  // grants this to home-screen apps; in a normal tab it may be refused.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }
})();
