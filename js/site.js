/* Menu, footer and page protection for every page. */
(function () {
  var file = location.href.split(/[?#]/)[0].slice(EU.root.length) || 'index.html';
  var html = document.documentElement; html.classList.add('eu-wait');
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  window.EU_el = el;
  var dom = new Promise(function (ok) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ok); else ok(); });

  Promise.all([EU.ready, dom]).then(function () {
    var s = EU.settings, body = document.body;
    var key = file.indexOf('quizzes/') === 0 ? 'quiz' : file;
    var next = encodeURIComponent(file + location.search);
    if (key === 'admin.html' && !EU.isAdmin()) { location.replace(EU.root + 'login.html?next=' + next); return; }
    if ((key === 'account.html' || key === 'upgrade.html' || s.membersOnly.indexOf(key) >= 0) && !EU.user) { location.replace(EU.root + 'login.html?members=1&next=' + next); return; }

    if (file !== 'index.html' && EU.isRemoved(file) && !EU.isAdmin()) { location.replace(EU.root + 'index.html'); return; }

    var id = new URLSearchParams(location.search).get('id');
    var lockKey = key === 'view.html' ? 'item:' + id : key === 'page.html' ? 'page:' + id : key;
    if (EU.isLocked(lockKey)) { location.replace(EU.root + (EU.user ? 'upgrade.html' : 'login.html?members=1&next=upgrade.html')); return; }

    var bar = el('div', 'eu-header'), inner = el('div', 'eu-bar');
    var brand = el('a', 'eu-brand', s.siteName); brand.href = EU.root + 'index.html';
    var toggle = el('button', 'eu-toggle', 'Menu'); toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false');
    var nav = el('nav', 'eu-nav'); nav.setAttribute('aria-label', 'Main');
    var here = location.href;
    function link(title, href, cls) {
      var a = el('a', cls, title); a.href = EU.root + href;
      if (here.split('#')[0] === a.href || (href === file && !location.search)) a.setAttribute('aria-current', 'page');
      nav.appendChild(a); return a;
    }
    EU.menu().forEach(function (m) {
      if (m.hidden || m.removed) return;
      if (m.kind !== 'Link') return link(m.title, m.href);
      var a = el('a', '', m.title); a.href = new URL(m.href, EU.root).href; nav.appendChild(a);
    });
    if (EU.isAdmin()) link('Admin panel', 'admin.html', 'eu-account');
    if (EU.user) {
      link('My account', 'account.html', EU.isAdmin() ? '' : 'eu-account');
      var out = el('button', 'eu-logout', 'Log out'); out.type = 'button';
      out.onclick = async function () { await EU.logout(); location.href = EU.root + 'index.html'; }; nav.appendChild(out);
    } else { link('Log in', 'login.html', 'eu-account'); link('Register', 'login.html?register=1'); }
    toggle.onclick = function () { toggle.setAttribute('aria-expanded', String(bar.classList.toggle('eu-open'))); };
    inner.append(brand, toggle, nav); bar.appendChild(inner);
    if (!EU.live) bar.appendChild(el('div', 'eu-demo', 'Demo mode: accounts and uploads are saved only in this browser.'));
    if (EU.error) bar.appendChild(el('div', 'eu-demo', 'Could not reach the database: ' + EU.error));
    if (EU.needsUpdate && EU.isAdmin()) bar.appendChild(el('div', 'eu-demo', 'One step left: run database/update-v5.sql in the Supabase SQL Editor.'));
    body.prepend(bar);
    window.EU_PLUGINS.forEach(function (p) { var on = EU.plugin(p.id); if (on) try { p.run(on, bar); } catch (e) { console.warn(p.id, e); } });

    if (body.classList.contains('eu-page') || body.classList.contains('eu-legacy')) {
      var foot = el('div', 'eu-footer');
      foot.append(el('p', 'eu-footer-name', s.siteName), el('p', '', s.tagline));
      body.appendChild(foot);
    }
    html.style.setProperty('--eu-top', bar.offsetHeight + 'px');
    html.classList.remove('eu-wait');
    dispatchEvent(new Event('eu-ready'));
    dispatchEvent(new Event('resize'));
  });
})();

/* Table of exam results, used by My account and the admin panel. */
window.EU_resultTable = function (table, list) {
  table.textContent = '';
  function row(cells, tag) { var tr = EU_el('tr'); cells.forEach(function (c) { var n = EU_el(tag || 'td'); n.textContent = c; tr.appendChild(n); }); table.appendChild(tr); }
  if (!list.length) return row(['No results yet.']);
  row(['Date', 'Exam', 'Score', 'Percent'], 'th');
  list.forEach(function (r) { row([new Date(r.taken_at).toLocaleString(), r.exam, r.score + ' / ' + r.total, Math.round(r.score / r.total * 100) + '%']); });
};
