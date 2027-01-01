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
    var dm = /^quizzes\/day(\d+)\.htm$/.exec(file);
    if (dm && (s.hiddenDays || []).indexOf(+dm[1]) >= 0 && !EU.isAdmin()) { location.replace(EU.root + 'days.html'); return; }
    if (key === 'admin.html' && !EU.isAdmin()) { location.replace(EU.root + 'login.html?next=' + next); return; }
    if ((key === 'account.html' || s.membersOnly.indexOf(key) >= 0) && !EU.user) { location.replace(EU.root + 'login.html?members=1&next=' + next); return; }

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
    EU_menu(s.menuOrder).forEach(function (p) { if (s.hiddenMenu.indexOf(p.file) < 0) link(p.title, p.file); });
    EU.items.filter(function (i) { return i.kind === 'page'; }).forEach(function (i) { link(i.title, 'view.html?id=' + i.id); });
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
    body.prepend(bar);

    if (body.classList.contains('eu-page') || body.classList.contains('eu-legacy')) {
      var foot = el('div', 'eu-footer');
      foot.append(el('p', 'eu-footer-name', s.siteName), el('p', '', s.tagline));
      body.appendChild(foot);
    }
    var wa = String(s.whatsapp || '').replace(/\D/g, '');
    if (/^01\d{9}$/.test(wa)) wa = '88' + wa;
    if (wa.length >= 10) {
      var chat = el('a', 'eu-wa'); chat.href = 'https://wa.me/' + wa; chat.target = '_blank'; chat.rel = 'noopener'; chat.setAttribute('aria-label', 'Chat on WhatsApp');
      chat.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="#fff" d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 0-1z"/></svg><span>WhatsApp</span>';
      body.appendChild(chat);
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

/* Menu pages in the admin's chosen order. */
window.EU_menu = function (order) {
  var pos = function (p) { var i = (order || []).indexOf(p.file); return i < 0 ? 999 : i; };
  return window.EU_CONFIG.pages.slice().sort(function (a, b) { return pos(a) - pos(b); });
};
/* Home page sections: built-in defaults merged with the admin's changes. */
window.EU_halls = function (saved) {
  var def = [
    ['stories', 'The library', 'Read stories and meet new words inside them, so they stay with you.', 'Read stories', 'images/ancient-library.jpg'],
    ['days', 'A hundred days', 'One vocabulary test a day, with your score and an explanation for every answer.', 'Choose a day', 'images/ancient-scrolls.jpg'],
    ['barrons', "Barron's 333", 'Synonyms, antonyms and fill-in-the-gap questions. Set your own length and timer.', 'Start an exam', 'images/greek-philosophy.jpg'],
    ['wordsmart', 'Word Smart', '1,800 questions, word to meaning and meaning to word, with instant feedback.', 'Start a quiz', 'images/ancient-map.jpg'],
    ['planner', 'The candle hour', "Plan today's topics, time your study and send finished work to revision.", 'Open the planner', 'images/alo.jpg']
  ].map(function (d) { return { id: d[0], name: d[1], title: d[1], text: d[2], button: d[3], original: d[4], image: '', hidden: false }; });
  var out = [];
  (saved || []).forEach(function (s) { var d = def.filter(function (x) { return x.id === s.id; })[0]; if (d) out.push(Object.assign({}, d, s)); });
  return out.concat(def.filter(function (d) { return !out.some(function (o) { return o.id === d.id; }); }));
};
