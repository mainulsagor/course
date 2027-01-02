/* Runs the JavaScript plugins the admin added (Admin panel > Plugins). */
addEventListener('eu-ready', function () {
  var file = location.pathname.split('/').pop() || 'index.html';
  // never on the admin or login page, so a broken plugin can always be paused; ?noplugins switches all off
  if (file === 'admin.html' || file === 'login.html' || /[?&]noplugins/.test(location.search)) return;
  (EU.settings.plugins || []).forEach(function (p) {
    if (p.paused) return;
    try { new Function('EU', 'el', 'plugin', p.code)(window.EU, window.EU_el, { id: p.id, name: p.name, page: file }); }
    catch (e) { console.error('Plugin "' + p.name + '" failed: ' + e.message); }
  });
});
