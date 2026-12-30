/* Plugins. Each one is switched on and set up in Admin panel > Plugins.
   To add a plugin, copy one EU_plugin({...}) block and change it.
   fields: [key, label, type]   type: text, textarea, plans, pages
   run(settings, header) runs on every page while the plugin is on. */
window.EU_PLUGINS = [];
window.EU_plugin = function (p) { EU_PLUGINS.push(p); };

EU_plugin({
  id: 'pay', name: 'bKash / Nagad payments',
  description: 'Members pay to your number and send the Transaction ID. You approve it under Payments.',
  fields: [['bkash', 'Your bKash number', 'text'], ['nagad', 'Your Nagad number', 'text'], ['help', 'Instructions shown to the member', 'textarea']],
  run: function (s, header) {
    if (EU.isAdmin() || EU.premium) return;
    var a = EU_el('a', '', 'Upgrade'); a.href = EU.root + 'upgrade.html'; header.querySelector('.eu-nav').prepend(a);
  }
});

EU_plugin({
  id: 'notice', name: 'Announcement bar',
  description: 'A short message under the menu on every page.',
  fields: [['text', 'Message', 'text']],
  run: function (s, header) { if (s.text) header.appendChild(EU_el('div', 'eu-demo', s.text)); }
});

EU_plugin({
  id: 'chat', name: 'WhatsApp button',
  description: 'A floating button so visitors can message you.',
  fields: [['number', 'WhatsApp number with country code, e.g. 8801XXXXXXXXX', 'text']],
  run: function (s) {
    var n = String(s.number || '').replace(/\D/g, ''); if (!n) return;
    var a = EU_el('a', 'eu-chat', 'WhatsApp'); a.href = 'https://wa.me/' + n; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a);
  }
});
