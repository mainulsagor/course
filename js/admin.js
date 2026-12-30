/* Admin panel. All member-written text is added with textContent, never as HTML. */
addEventListener('eu-ready', function () {
  if (!EU.isAdmin()) return;
  var el = EU_el, view = document.getElementById('view'), note = document.getElementById('note'), side = document.getElementById('side');
  var current = 'Dashboard';

  function say(t) { note.textContent = t || ''; }
  async function run(fn, done) { say(''); try { await fn(); if (done) say(done); return true; } catch (e) { say('Error: ' + e.message); note.scrollIntoView({ block: 'center' }); return false; } }
  function btn(label, fn) { var b = el('button', 'eu-small', label); b.type = 'button'; b.onclick = fn; return b; }
  function del(label, question, fn) { return btn(label, async function () { if (confirm(question) && await run(fn, 'Done.')) show(current, true); }); }
  function panel(title, help) { var p = el('div', 'eu-panel'); p.appendChild(el('h2', '', title)); if (help) p.appendChild(el('p', 'eu-note', help)); view.appendChild(p); return p; }
  function row(box, label, controls) { var r = el('div', 'adm-row'); var s = el('span', 'grow', label); r.appendChild(s); (controls || []).forEach(function (c) { r.appendChild(c); }); box.appendChild(r); return r; }
  function list(box) { var d = el('div', 'adm-scroll'); box.appendChild(d); return d; }
  function empty(box, t) { if (!box.children.length) row(box, t || 'Nothing here yet.'); }
  function field(form, label, type, attrs) {
    var l = el('label', '', label), i = el('input'); i.type = type || 'text'; Object.assign(i, attrs || {});
    if (type === 'checkbox') { l.textContent = ''; l.append(i, document.createTextNode(' ' + label)); } else l.appendChild(i);
    form.appendChild(l); return i;
  }
  function form(box, button, submit) {
    var f = el('form'), body = el('div', 'eu-grid'), p = el('p'), b = el('button', 'eu-btn', button);
    p.appendChild(b); f.append(body, p); box.appendChild(f);
    f.onsubmit = async function (e) { e.preventDefault(); b.disabled = true; await run(submit); b.disabled = false; };
    return body;
  }
  /* drag and drop (and arrows for phones) */
  function sortable(box, onChange, only) {
    (only ? [only] : Array.from(box.children)).forEach(function (r) {
      r.draggable = true;
      r.addEventListener('dragstart', function (e) { box.dragging = r; e.dataTransfer.setData('text/plain', ''); });
      r.addEventListener('dragover', function (e) { if (box.dragging) e.preventDefault(); });
      r.addEventListener('drop', function (e) { e.preventDefault(); var from = box.dragging; if (!from || from === r) return; var b = r.getBoundingClientRect(); box.insertBefore(from, e.clientY < b.top + b.height / 2 ? r : r.nextSibling); box.dragging = null; onChange(); });
      var up = btn('↑', function () { if (r.previousElementSibling) { box.insertBefore(r, r.previousElementSibling); onChange(); } });
      var down = btn('↓', function () { if (r.nextElementSibling) { box.insertBefore(r.nextElementSibling, r); onChange(); } });
      up.setAttribute('aria-label', 'Move up'); down.setAttribute('aria-label', 'Move down');
      r.prepend(el('span', '', '⠿'), up, down);
    });
  }
  async function toggle(listName, id, on) {
    var a = (EU.settings[listName] || []).filter(function (x) { return x !== id; });
    if (on) a.push(id);
    var p = {}; p[listName] = a; await EU.patchSettings(p);
  }
  function owners(users) { var m = {}; users.forEach(function (u) { m[u.id] = u.name + ' (' + u.username + ')'; }); return function (id) { return m[id] || 'Deleted user'; }; }

  /* one flashcard row with edit and delete */
  function cardRow(box, c, extra) {
    var r = row(box, '');
    var s = r.firstChild; s.append(el('b', '', c.word), document.createTextNode(': ' + c.meaning + (extra ? ' · ' + extra : '')));
    if (c.image) { var i = el('img'); i.src = c.image; i.alt = ''; r.prepend(i); }
    r.append(btn('Edit', function () {
      var f = el('form', 'eu-grid'); f.style.width = '100%';
      var inputs = {};
      [['word', 'Word'], ['meaning', 'Meaning'], ['bangla', 'বাংলা meaning'], ['synonym', 'Synonym'], ['antonym', 'Antonym'], ['example', 'Example']].forEach(function (x, n) {
        inputs[x[0]] = field(f, x[1], 'text', { value: c[x[0]] || '', maxLength: 300, required: n < 2 });
      });
      var p = el('p'); p.appendChild(el('button', 'eu-btn', 'Save card')); f.appendChild(p);
      f.onsubmit = async function (e) {
        e.preventDefault(); var v = {}; Object.keys(inputs).forEach(function (k) { v[k] = inputs[k].value.trim(); });
        if (await run(function () { return EU.updateCard(c.id, v); }, 'Card saved.')) show(current, true);
      };
      if (!r.querySelector('form')) r.appendChild(f);
    }), del('Delete', 'Delete the card "' + c.word + '"?', function () { return EU.deleteCard(c); }));
  }

  var SECTIONS = {
    async Dashboard() {
      var users = await EU.users(), cards = await EU.adminCards(), stats = el('div', 'adm-stats');
      [['Members', users.length, 'Members'], ['Site flashcards added', cards.filter(function (c) { return c.is_public; }).length, 'Flashcards'], ['Members\' own flashcards', cards.filter(function (c) { return !c.is_public; }).length, 'Member work'], ['Your pages', EU.customPages().length, 'Pages'], ['Uploaded files', EU.items.length, 'Uploads']].forEach(function (x) {
        var b = btn('', function () { show(x[2]); }); b.className = ''; b.append(el('b', '', String(x[1])), document.createTextNode(x[0])); stats.appendChild(b);
      });
      view.appendChild(stats);
      var p = panel('Edit your site', 'Open a page, then press "Edit this page" (bottom right). Click any marked text to type, drag sections to reorder, or drag new blocks from the bottom bar. Press Save.');
      var l = list(p);
      [['Home', 'index.html'], ['Stories', 'stories.html'], ['Daily quiz', 'days.html'], ['Grammar', 'grammar.html'], ["Barron's 333 (heading only)", 'barrons.html'], ['Word Smart (heading only)', 'wordsmart.html']].forEach(function (x) {
        row(l, x[0], [btn('Edit', function () { location.href = x[1] + '?edit'; })]);
      });
    },

    async Courses() {
      var all = EU.courses();
      var top = panel('Courses', 'Drag to change the order.');
      if (!all.length || !EU.plans().length) top.appendChild(btn('Add sample courses and packages', async function () { if (await run(function () { return EU.addStarter(); })) show(current, true); }));
      var box = el('div'); top.appendChild(box);
      all.forEach(function (c) {
        var r = row(box, c.title + ' · ' + c.lessons.length + ' lessons' + (c.free ? ' · free' : '') + (c.draft ? ' · hidden' : ''), [
          btn('Edit', function () { editCourse(c); }),
          btn('View', function () { location.href = 'course.html?id=' + encodeURIComponent(c.id); }),
          del('Delete', 'Delete the course "' + c.title + '" and its lessons?', async function () { for (var l of c.lessons) await EU.deleteLesson(c.id, l.id); await EU.deleteContent('course:' + c.id); })]);
        r.dataset.id = c.id;
      });
      sortable(box, function () {
        run(async function () {
          var ids = Array.from(box.children).map(function (r) { return r.dataset.id; });
          for (var i = 0; i < ids.length; i++) { var row_ = EU.row('course:' + ids[i]); await EU.saveContent(row_.key, Object.assign({}, row_.data, { order: i })); }
        }, 'Order saved.');
      });
      empty(box, 'No courses yet.');
      var add = panel('New course'), t;
      var g = form(add, 'Create course', async function () {
        var id = 'c' + Date.now().toString(36);
        await EU.saveContent('course:' + id, { title: t.value.trim(), lessons: [], draft: true, order: all.length });
        editCourse(EU.courses().find(function (c) { return c.id === id; }));
      });
      t = field(g, 'Course name', 'text', { required: true, maxLength: 80 });
    },

    async Packages() {
      var courses = EU.courses(), plans = JSON.parse(JSON.stringify(EU.plans()));
      var pages = [['wordsmart.html', 'Word Smart'], ['barrons.html', "Barron's 333"], ['quiz', 'Built-in day quizzes'], ['planner.html', 'Planner'], ['stories.html', 'Stories'], ['vocabulary_flashcards_final.html', 'Flashcards']]
        .concat(EU.menu().filter(function (m) { return m.kind === 'Your page' || m.kind === 'Uploaded'; }).map(function (m) { return [m.id, m.title]; }));
      view.appendChild(el('p', 'eu-note', 'Set the name, price and what each package opens. Ticked pages are closed to people who have not bought a package with that page, while payments are on (Plugins).'));
      var reads = [], holder = el('div'); view.appendChild(holder);
      function card(p) {
        var box = el('div', 'eu-panel'), g = el('div', 'eu-grid'); box.appendChild(g); holder.appendChild(box);
        var id = p.id || 'p' + Date.now().toString(36);
        var name = field(g, 'Package name', 'text', { value: p.name || '' }), price = field(g, 'Price (৳)', 'number', { min: 1, value: p.price || '' }), days = field(g, 'Days', 'number', { min: 1, max: 3650, value: p.days || 30 });
        var fl = el('label', '', 'What the buyer gets (one line each)'), feat = el('textarea'); feat.rows = 4; feat.value = p.features || ''; fl.appendChild(feat); box.appendChild(fl);
        var popular = field(box, 'Mark as most popular', 'checkbox', { checked: !!p.popular });
        function ticks(title, choices, have) {
          box.appendChild(el('h3', '', title)); var d = el('div', 'eu-grid'); box.appendChild(d);
          var list_ = choices.map(function (c) { return [c[0], field(d, c[1], 'checkbox', { checked: (have || []).indexOf(c[0]) >= 0 })]; });
          return function () { return list_.filter(function (x) { return x[1].checked; }).map(function (x) { return x[0]; }); };
        }
        var co = ticks('Courses', [['*', 'All courses, including new ones']].concat(courses.map(function (c) { return [c.id, c.title]; })), p.courses);
        var pg = ticks('Pages', pages, p.pages);
        function read() {
          var v = { id: id, name: name.value.trim(), price: Number(price.value), days: parseInt(days.value, 10), features: feat.value.trim(), popular: popular.checked, courses: co(), pages: pg() };
          if (!v.name || !(v.price > 0) || !(v.days > 0 && v.days <= 3650)) throw new Error('Each package needs a name, price and days.');
          return v;
        }
        reads.push(read);
        box.appendChild(btn('Remove package', function () { if (confirm('Remove this package? After you save, people who bought it lose the access it gave.')) { box.remove(); reads.splice(reads.indexOf(read), 1); } }));
      }
      plans.forEach(card);
      var actions = el('p'); view.appendChild(actions);
      var save = btn('Save packages', function () {
        run(async function () {
          var all = Object.assign({}, EU.settings.plugins); all.pay = Object.assign({ on: false }, all.pay, { plans: reads.map(function (r) { return r(); }) });
          await EU.patchSettings({ plugins: all });
        }, 'Packages saved.').then(function () { note.scrollIntoView({ block: 'center' }); });
      }); save.className = 'eu-btn';
      actions.append(btn('+ Add package', function () { card({}); }), document.createTextNode(' '), save);
    },

    async Pages() {
      var make = panel('Create a new page', 'The page is added to the menu and opens in the drag and drop editor.');
      var g, title, mem;
      g = form(make, 'Create and edit', async function () {
        var t = title.value.trim(); if (!t) throw new Error('Enter a page name.');
        var id = Date.now().toString(36);
        await EU.saveContent('page:' + id, { title: t, order: [], blocks: { b1: { type: 'heading', text: t.replace(/&/g, '&amp;').replace(/</g, '&lt;') } } }, mem.checked);
        location.href = 'page.html?id=' + id + '&edit';
      });
      title = field(g, 'Page name', 'text', { maxLength: 40, required: true }); mem = field(g, 'Only registered members', 'checkbox');

      var mine = list(panel('Your pages'));
      EU.customPages().forEach(function (r) {
        var key = r.key, id = key.slice(5);
        row(mine, r.data.title + (r.members_only ? ' (members)' : ''), [
          btn('Edit', function () { location.href = 'page.html?id=' + id + '&edit'; }),
          btn('Rename', async function () { var t = prompt('New name:', r.data.title); if (t && t.trim() && await run(function () { return EU.saveContent(key, Object.assign({}, r.data, { title: t.trim().slice(0, 40) }), r.members_only); })) show(current, true); }),
          btn(r.members_only ? 'Open to everyone' : 'Members only', async function () { if (await run(function () { return EU.saveContent(key, r.data, !r.members_only); })) show(current, true); }),
          del('Delete', 'Delete the page "' + r.data.title + '" for good?', function () { return EU.deleteContent(key); })]);
      });
      empty(mine);

      var built = list(panel('Built-in pages', 'Removing a page takes it off the menu and closes it to visitors and members. You can restore it.'));
      EU_CONFIG.pages.forEach(function (pg) {
        if (pg.file === 'index.html') return;
        var gone = EU.isRemoved(pg.file), m = EU.settings.membersOnly.indexOf(pg.file) >= 0;
        var r = row(built, pg.title + (gone ? ' (removed)' : m ? ' (members)' : ''), [
          btn(m ? 'Open to everyone' : 'Members only', async function () { if (pg.file === 'planner.html') return say('The planner always needs a login.'); if (await run(function () { return toggle('membersOnly', pg.file, !m); })) show(current, true); }),
          btn(gone ? 'Restore' : 'Remove', async function () { if ((gone || confirm('Remove "' + pg.title + '" from the site?')) && await run(function () { return toggle('removed', pg.file, !gone); })) location.reload(); })]);
        if (gone) r.classList.add('off');
      });
      var q = EU.settings.membersOnly.indexOf('quiz') >= 0;
      row(built, 'Built-in day quizzes' + (q ? ' (members)' : ''), [btn(q ? 'Open to everyone' : 'Members only', async function () { if (await run(function () { return toggle('membersOnly', 'quiz', !q); })) show(current, true); })]);
    },

    async Menu() {
      var p = panel('Menu', 'Drag to change the order, rename, or hide. Press Save menu.');
      var box = el('div'); p.appendChild(box);
      EU.menu().forEach(function (m) {
        var name = el('input'); name.type = 'text'; name.value = m.title; name.maxLength = 40; name.setAttribute('aria-label', 'Menu name');
        var show_ = el('input'); show_.type = 'checkbox'; show_.checked = !m.hidden;
        var lab = el('label'); lab.append(show_, document.createTextNode(' Show'));
        var controls = [name, lab];
        if (m.kind === 'Link') controls.push(del('Delete', 'Delete this link?', function () { return EU.patchSettings({ links: EU.settings.links.filter(function (l) { return l.id !== m.id; }) }); }));
        var r = row(box, m.kind + (m.removed ? ' (removed)' : ''), controls); r.dataset.id = m.id;
      });
      sortable(box, function () { say('Order changed. Press Save menu.'); });
      var save = btn('Save menu', async function () {
        var rows = Array.from(box.children);
        if (await run(function () {
          return EU.patchSettings({
            menu: rows.map(function (r) { return { id: r.dataset.id, title: r.querySelector('input[type=text]').value.trim() }; }),
            hiddenMenu: rows.filter(function (r) { return !r.querySelector('input[type=checkbox]').checked; }).map(function (r) { return r.dataset.id; })
          });
        })) location.reload();
      });
      save.className = 'eu-btn'; var sp = el('p'); sp.appendChild(save); p.appendChild(sp);
      var add = panel('Add a link'), t, h;
      var g = form(add, 'Add to menu', async function () {
        var href = EU_safeUrl(h.value.trim()); if (href === '#') throw new Error('Use a page name or an https:// address.');
        await EU.patchSettings({ links: (EU.settings.links || []).concat({ id: 'link:' + Date.now(), title: t.value.trim(), href: href }) }); location.reload();
      });
      t = field(g, 'Name', 'text', { required: true, maxLength: 40 }); h = field(g, 'Address (https://…)', 'text', { required: true });
    },

    async Media() {
      var p = panel('Media library', 'Pictures you upload here can be used on any page.');
      var input = field(p, 'Upload pictures', 'file', { accept: 'image/*', multiple: true });
      input.onchange = async function () {
        say('Uploading');
        if (await run(async function () { for (var f of input.files) await EU.uploadMedia(await EU.shrinkImage(f, 1600)); }, 'Uploaded.')) show(current, true);
      };
      var box = list(p);
      (await EU.media()).forEach(function (m) {
        var i = el('img'); i.src = m.url; i.alt = '';
        var r = row(box, m.name, [del('Delete', 'Delete this picture? Pages that use it will show an empty space.', function () { return EU.deleteMedia(m.name); })]); r.prepend(i);
      });
      empty(box, 'No pictures yet.');
    },

    async Flashcards() {
      var add = panel('Add a flashcard for everyone'), box = el('div'); add.appendChild(box);
      EU_cardForm(box, true, function () { show(current, true); });
      var mine = list(panel('Cards you added', 'Members\' own cards are not counted here. See "Member work".'));
      (await EU.adminCards()).filter(function (c) { return c.is_public; }).forEach(function (c) { cardRow(mine, c); });
      empty(mine);

      var p = panel('Built-in deck (' + EU_DECK.length + ' words)', 'Search, then edit or delete a word. Deleted words can be restored.');
      var search = field(p, 'Search word', 'text'), out = list(p);
      var change = Object.assign({ hidden: [], edits: {} }, JSON.parse(JSON.stringify((EU.row('deck') || {}).data || {})));
      async function store() { if (await run(function () { return EU.saveContent('deck', change); }, 'Deck saved.')) draw(); }
      function draw() {
        out.textContent = ''; var q = search.value.trim().toLowerCase();
        EU_DECK.filter(function (d) { return q ? d[0].toLowerCase().indexOf(q) === 0 : change.hidden.indexOf(d[0]) >= 0 || change.edits[d[0]]; }).slice(0, 40).forEach(function (d) {
          var key = d[0], now = change.edits[key] || d, gone = change.hidden.indexOf(key) >= 0;
          var r = row(out, now[0] + ': ' + now[4] + (gone ? ' (deleted)' : ''), [
            btn('Edit', function () {
              if (r.querySelector('form')) return;
              var f = el('form', 'eu-grid'); f.style.width = '100%'; var inputs = [];
              [[0, 'Word'], [4, 'Meaning'], [3, 'বাংলা'], [5, 'Synonym'], [6, 'Antonym'], [8, 'Example']].forEach(function (x) { inputs.push([x[0], field(f, x[1], 'text', { value: now[x[0]] })]); });
              var sp = el('p'); sp.appendChild(el('button', 'eu-btn', 'Save word')); f.appendChild(sp);
              f.onsubmit = function (e) { e.preventDefault(); var n = now.slice(); inputs.forEach(function (x) { n[x[0]] = x[1].value.trim(); }); change.edits[key] = n; store(); };
              r.appendChild(f);
            }),
            btn(gone ? 'Restore' : 'Delete', function () { if (gone) change.hidden = change.hidden.filter(function (w) { return w !== key; }); else change.hidden.push(key); store(); })]);
          if (gone) r.classList.add('off');
        });
        empty(out, q ? 'No match.' : 'Type to search. Words you changed or deleted appear here.');
      }
      search.oninput = draw; draw();
    },

    async 'Member work'() {
      var users = await EU.users(), name = owners(users), cards = (await EU.adminCards()).filter(function (c) { return !c.is_public; });
      var p = panel('All members\' flashcards and pictures (' + cards.length + ')', 'Only you and the member who made a card can see it.');
      var search = field(p, 'Filter by member or word', 'text'), box = list(p);
      function draw() {
        box.textContent = ''; var q = search.value.trim().toLowerCase();
        cards.filter(function (c) { return (c.word + ' ' + name(c.owner)).toLowerCase().indexOf(q) >= 0; }).forEach(function (c) { cardRow(box, c, name(c.owner)); });
        empty(box);
      }
      search.oninput = draw; draw();
      var m = list(panel('Tasks, routine and results', 'Choose a member to see and control their work.'));
      users.forEach(function (u) { row(m, name(u.id), [btn('Open', function () { openMember(u); })]); });
    },

    async Members() {
      var add = panel('Create a member'), n, u_, pw;
      var g = form(add, 'Create member', async function () {
        await EU.createMember({ name: n.value, username: u_.value, password: pw.value }); show(current, true); say('Member created.');
      });
      n = field(g, 'Name', 'text', { required: true }); u_ = field(g, 'User name', 'text', { required: true }); pw = field(g, 'Password (8 or more)', 'text', { required: true, minLength: 8 });
      var box = list(panel('Members', 'For a forgotten password, press "New password" and tell it to the member.'));
      (await EU.users()).forEach(function (u) {
        var me = u.id === EU.user.id;
        function set(role, blocked) { return async function () { if (await run(function () { return EU.setUser(u.id, role, blocked); })) show(current, true); }; }
        var controls = [btn('Work', function () { openMember(u); })];
        if (!me) controls.push(
          btn('New password', function () { var v = prompt('New password for ' + u.username + ' (8 characters or more):'); if (v) run(function () { return EU.resetPassword(u.id, v); }, 'Password changed.'); }),
          btn(u.role === 'admin' ? 'Remove admin' : 'Make admin', set(u.role === 'admin' ? 'user' : 'admin', u.blocked)),
          btn(u.blocked ? 'Unblock' : 'Block', set(u.role, !u.blocked)),
          del('Delete', 'Delete ' + u.username + ' with all their results and cards? This cannot be undone.', function () { return EU.deleteUser(u.id); }));
        row(box, u.name + ' · ' + u.username + ' · ' + u.role + (u.blocked ? ' (blocked)' : '') + (me ? ' (you)' : ''), controls);
      });
    },

    async Plugins() {
      view.appendChild(el('p', 'eu-note', 'Switch features on or off. Press Save on each one.'));
      EU_PLUGINS.forEach(function (pl) {
        var saved = (EU.settings.plugins || {})[pl.id] || {}, p = panel(pl.name, pl.description), read = {};
        var g = form(p, 'Save', async function () {
          var v = { on: on.checked }; Object.keys(read).forEach(function (k) { v[k] = read[k](); });
          if (pl.id === 'pay' && v.on) {
            if (!v.bkash && !v.nagad) throw new Error('Enter your bKash or Nagad number.');
            if (!EU.plans().length) throw new Error('Add a package first (Packages).');
            await EU.payments();   // fails if update-v6.sql was not run
          }
          v = Object.assign({}, saved, v);
          var all = Object.assign({}, EU.settings.plugins); all[pl.id] = v;
          await EU.patchSettings({ plugins: all }); say(pl.name + ' saved.'); note.scrollIntoView({ block: 'center' });
        });
        g.className = '';
        var on = field(g, 'On', 'checkbox', { checked: !!saved.on });
        pl.fields.forEach(function (f) {
          var k = f[0], type = f[2];
          if (type === 'text') { var i = field(g, f[1], 'text', { value: saved[k] || '' }); read[k] = function () { return i.value.trim(); }; return; }
          if (type === 'textarea') { var l = el('label', '', f[1]), t = el('textarea'); t.rows = 3; t.value = saved[k] || ''; l.appendChild(t); g.appendChild(l); read[k] = function () { return t.value.trim(); }; return; }
        });
      });
    },

    async Payments() {
      var users = await EU.users(), name = owners(users), all = await EU.payments();
      async function set(r, status) { if (await run(function () { return EU.setPayment(r.id, status); }, 'Done.')) show(current, true); }
      var wait = list(panel('Waiting for approval', 'Before you approve, check in your bKash or Nagad app that the Transaction ID, amount and number match.'));
      all.filter(function (r) { return r.status === 'pending'; }).forEach(function (r) {
        row(wait, name(r.user_id) + ' · ' + r.plan_name + ' · ৳' + r.amount + ' · ' + r.method + ' · from ' + r.sender + ' · TrxID ' + r.trx_id, [
          btn('Approve', function () { if (confirm('Did you receive ৳' + r.amount + ' with TrxID ' + r.trx_id + '?')) set(r, 'approved'); }),
          btn('Reject', function () { if (confirm('Reject this payment?')) set(r, 'rejected'); })]);
      });
      empty(wait, 'No payments waiting.');
      var give = panel('Give access yourself'), who = el('select'), days;
      var g = form(give, 'Give access', async function () { var plan = EU.plans().find(function (x) { return x.id === pack.value; });
        if (!plan) throw new Error('Add a package first.');
        await EU.grantAccess(who.value, plan, parseInt(days.value, 10)); show(current, true); });
      var l = el('label', '', 'Member'); users.forEach(function (u) { var o = el('option', '', name(u.id)); o.value = u.id; who.appendChild(o); }); l.appendChild(who); g.appendChild(l);
      var pl = el('label', '', 'Package'), pack = el('select'); EU.plans().forEach(function (x) { var o = el('option', '', x.name); o.value = x.id; pack.appendChild(o); }); pl.appendChild(pack); g.appendChild(pl);
      days = field(g, 'Days', 'number', { min: 1, max: 3650, value: 30, required: true });
      var done = list(panel('History'));
      all.filter(function (r) { return r.status !== 'pending'; }).forEach(function (r) {
        row(done, name(r.user_id) + ' · ' + r.plan_name + ' · ৳' + r.amount + ' · ' + r.trx_id + ' · ' + r.status + (r.expires_at ? ' until ' + new Date(r.expires_at).toLocaleDateString() : ''),
          r.status === 'approved' ? [btn('Cancel access', function () { if (confirm('Cancel this access?')) set(r, 'rejected'); })] : []);
      });
      empty(done);
    },

    async Uploads() {
      var up = panel('Upload', 'A single-file HTML page, a day quiz, or a story PDF.');
      var kind, fileIn, title, num, mem;
      var g = form(up, 'Upload', async function () {
        var k = kind.value, f = fileIn.files[0], nr = parseInt(num.value, 10), t = title.value.trim();
        if (k === 'story' ? !/\.pdf$/i.test(f.name) : !/\.html?$/i.test(f.name)) throw new Error(k === 'story' ? 'Choose a .pdf file.' : 'Choose an .html file.');
        if (k === 'page' && !t) throw new Error('Enter a menu name.');
        if (k !== 'page' && !(nr > 0)) throw new Error('Enter the number.');
        await EU.addItem({ kind: k, title: k === 'page' ? t : (k === 'day' ? 'Day ' : 'Story ') + nr, number: k === 'page' ? null : nr, members_only: mem.checked }, f);
        location.reload();
      });
      var l = el('label', '', 'What'); kind = el('select'); [['page', 'New page (HTML)'], ['day', 'Day quiz (HTML)'], ['story', 'Story (PDF)']].forEach(function (o) { var x = el('option', '', o[1]); x.value = o[0]; kind.appendChild(x); }); l.appendChild(kind); g.appendChild(l);
      fileIn = field(g, 'File', 'file', { required: true }); title = field(g, 'Menu name (new page)', 'text', { maxLength: 40 }); num = field(g, 'Day or story number', 'number', { min: 1, max: 999 }); mem = field(g, 'Only registered members', 'checkbox');

      /* the upload lists reload the page so the panel shows fresh data */
      var box = list(panel('Uploaded'));
      EU.items.forEach(function (it) {
        row(box, it.title + ' · ' + it.kind + (it.members_only ? ' · members' : ''), [
          btn('Rename', async function () { var t = prompt('New name:', it.title); if (t && t.trim() && await run(function () { return EU.renameItem(it.id, t.trim()); })) location.reload(); }),
          btn('Delete', async function () { if (confirm('Delete "' + it.title + '"?') && await run(function () { return EU.deleteItem(it); })) location.reload(); })]);
      });
      empty(box);
      var b = list(panel('Built-in quizzes and stories'));
      EU_CONFIG.days.map(function (n) { return ['day:' + n, 'Day ' + n]; }).concat(EU_CONFIG.stories.map(function (n) { return ['story:' + n, 'Story ' + n]; })).forEach(function (x) {
        var gone = EU.isRemoved(x[0]);
        var r = row(b, x[1] + (gone ? ' (removed)' : ''), [btn(gone ? 'Restore' : 'Remove', async function () { if ((gone || confirm('Remove ' + x[1] + '?')) && await run(function () { return toggle('removed', x[0], !gone); })) show(current, true); })]);
        if (gone) r.classList.add('off');
      });
    },

    async Settings() {
      var p = panel('Site settings'), s = EU.settings, inputs = {};
      var g = form(p, 'Save settings', async function () {
        var n = {}; Object.keys(inputs).forEach(function (k) { n[k] = inputs[k].value.trim(); });
        await EU.patchSettings(n);
        /* these two fields win over older text typed in the page editor */
        var home = EU.row('edit:index.html');
        if (home && home.data.text) { delete home.data.text.heroTitle; delete home.data.text.heroText; await EU.saveContent(home.key, home.data); }
        location.reload();
      });
      inputs.siteName = field(g, 'Site name', 'text', { value: s.siteName, required: true });
      inputs.tagline = field(g, 'Tagline (footer)', 'text', { value: s.tagline });
      inputs.heroTitle = field(g, 'Home page heading', 'text', { value: s.heroTitle, required: true });
      inputs.heroText = field(g, 'Home page sentence', 'text', { value: s.heroText });
      p.appendChild(el('p', 'eu-note', 'To change pictures, open the page and press "Edit this page".'));
    }
  };

  async function editCourse(c) {
    view.textContent = ''; say('');
    view.appendChild(btn('← All courses', function () { show('Courses'); }));
    view.appendChild(el('h1', '', 'Edit course'));
    var bodies = {};
    if (!(await run(async function () { for (var l of c.lessons) bodies[l.id] = (await EU.lesson(c.id, l.id)) || {}; }))) return;
    var p = panel('Details'), g = el('div', 'eu-grid'); p.appendChild(g);
    var title = field(g, 'Course name', 'text', { value: c.title, maxLength: 80 }), level = field(g, 'Level', 'text', { value: c.level || '' }), summary = field(g, 'Short description', 'text', { value: c.summary || '', maxLength: 200 });
    var cover = c.cover || '', img = el('img'); img.alt = ''; img.style.maxWidth = '220px'; if (cover) img.src = EU_safeUrl(cover);
    p.append(img, el('br'), btn('Choose cover picture', async function () { var u = await EU_pickImage(); if (u) { cover = u; img.src = u; } }));
    var free = field(p, 'Free course (any registered member)', 'checkbox', { checked: !!c.free });
    var draft = field(p, 'Hide from students (still working on it)', 'checkbox', { checked: !!c.draft });
    var lp = panel('Lessons', 'Drag to reorder. A lesson can have a YouTube link (use "Unlisted" videos), notes, a page to open, or all three.');
    var box = el('div'); lp.appendChild(box);
    var removed = [];
    function lesson(l, body) {
      var r = el('div', 'adm-row'), f = el('div', 'eu-grid grow'); r.appendChild(f); box.appendChild(r);
      var t = field(f, 'Lesson name', 'text', { value: l.title || '' }), video = field(f, 'YouTube link', 'text', { value: body.video || '' }), link = field(f, 'Page to open (e.g. wordsmart.html)', 'text', { value: body.link || '' });
      var tl = el('label', '', 'Notes'), text = el('textarea'); text.rows = 3; text.value = body.text || ''; tl.appendChild(text); f.appendChild(tl);
      var fr = field(f, 'Free preview', 'checkbox', { checked: !!l.free });
      r.appendChild(btn('Delete lesson', function () { if (confirm('Delete this lesson?')) { removed.push(l.id); r.remove(); } }));
      r.read = function () { return { id: l.id, title: t.value.trim(), free: fr.checked, body: { video: video.value.trim(), link: link.value.trim(), text: text.value.trim() } }; };
    }
    c.lessons.forEach(function (l) { lesson(l, bodies[l.id]); });
    sortable(box, function () { say('Order changed. Press Save course.'); });
    /* text selection must work inside the lesson fields */
    box.addEventListener('focusin', function (e) { var r = e.target.closest('.adm-row'); if (r) r.draggable = false; });
    box.addEventListener('focusout', function (e) { var r = e.target.closest('.adm-row'); if (r) r.draggable = true; });
    lp.appendChild(btn('+ Add lesson', function () { lesson({ id: 'l' + Date.now().toString(36) }, {}); sortable(box, function () { say('Order changed. Press Save course.'); }, box.lastChild); }));
    var save = btn('Save course', function () {
      run(async function () {
        var rows = Array.from(box.children).map(function (r) { return r.read(); });
        if (!title.value.trim() || rows.some(function (x) { return !x.title; })) throw new Error('Give the course and every lesson a name.');
        for (var x of rows) await EU.saveLesson(c.id, x.id, x.body);
        for (var id of removed) await EU.deleteLesson(c.id, id);
        c = Object.assign(c, { title: title.value.trim(), level: level.value.trim(), summary: summary.value.trim(), cover: cover, free: free.checked, draft: draft.checked, lessons: rows.map(function (x) { return { id: x.id, title: x.title, free: x.free }; }) });
        var d = Object.assign({}, c); delete d.id;
        await EU.saveContent('course:' + c.id, d);
      }, 'Course saved.').then(function () { note.scrollIntoView({ block: 'center' }); });
    }); save.className = 'eu-btn'; var sp = el('p'); sp.appendChild(save); view.appendChild(sp);
  }

  /* everything one member has made */
  async function openMember(u) {
    view.textContent = ''; say('');
    var back = btn('← Back', function () { show(current); }); view.appendChild(back);
    view.appendChild(el('h1', '', u.name + ' (' + u.username + ')'));
    await run(async function () {
      var again = function () { openMember(u); };
      function remove(question, fn) { return btn('Delete', async function () { if (confirm(question) && await run(fn)) again(); }); }
      var planner = await EU.getUserData(u.id, 'planner'), routine = (await EU.getUserData(u.id, 'routine')) || [], results = await EU.results(u.id), target = await EU.getUserData(u.id, 'target');
      var cards = (await EU.adminCards()).filter(function (c) { return !c.is_public && c.owner === u.id; });
      var st = Object.assign({ trashed: {}, exams: [], hoursLogs: [], inbox: [] }, planner || {});
      function savePlanner() { st.updatedAt = Date.now(); st.custom = true; return EU.setUserData(u.id, 'planner', st); }

      var p = panel('Planner tasks', planner ? '' : 'Nothing saved yet. It appears after this member opens the planner.');
      var subject, title, date;
      var g = form(p, 'Give this member a task', async function () {
        var t = { id: 'admin-' + Date.now(), subject: subject.value.trim(), title: title.value.trim(), date: date.value, time: '', v: '–', ad: '–' };
        if (st.topics) st.topics.unshift(t); else st.inbox.push(t);
        await savePlanner(); again();
      });
      subject = field(g, 'Subject', 'text', { required: true, maxLength: 40 }); title = field(g, 'Task', 'text', { required: true, maxLength: 150 }); date = field(g, 'Date', 'date', { required: true });
      var search = field(p, 'Filter tasks', 'text'), tl = list(p);
      function tasks() {
        tl.textContent = ''; var q = search.value.toLowerCase();
        (st.inbox || []).concat(st.topics || []).filter(function (t) { return (t.title + ' ' + t.subject + ' ' + t.date).toLowerCase().indexOf(q) >= 0; }).forEach(function (t) {
          row(tl, t.date + ' · ' + t.subject + ' · ' + t.title + (st.trashed[t.id] ? ' ✓ done' : ''), [
            btn('Edit', async function () {
              var v = prompt('Task:', t.title); if (v === null || !v.trim()) return;
              var d = prompt('Date (YYYY-MM-DD):', t.date); if (d === null) return;
              t.title = v.trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) t.date = d; if (await run(savePlanner)) tasks();
            }),
            btn('Delete', async function () {
              if (!confirm('Delete this task?')) return;
              ['topics', 'inbox'].forEach(function (k) { if (st[k]) st[k] = st[k].filter(function (x) { return x.id !== t.id; }); });
              if (await run(savePlanner)) tasks();
            })]);
        });
        empty(tl);
      }
      search.oninput = tasks; tasks();

      var ex = list(panel('Exam entries and study hours'));
      st.exams.forEach(function (e) { row(ex, e.type + ' · ' + e.topic + ' · ' + e.got + '/' + e.total, [remove('Delete this entry?', function () { st.exams = st.exams.filter(function (x) { return x.id !== e.id; }); return savePlanner(); })]); });
      st.hoursLogs.forEach(function (h) { row(ex, h.date + ' · ' + h.mins + ' min · ' + h.note, [remove('Delete this entry?', function () { st.hoursLogs = st.hoursLogs.filter(function (x) { return x.id !== h.id; }); return savePlanner(); })]); });
      empty(ex);

      var rl = list(panel('Daily routine' + (target ? ' · target ' + target + ' questions a day' : '')));
      routine.forEach(function (r, i) { row(rl, r.from + ' to ' + r.to + ' · ' + r.task, [remove('Delete this time slot?', function () { routine.splice(i, 1); return EU.setUserData(u.id, 'routine', routine); })]); });
      empty(rl);

      var rs = list(panel('Exam results'));
      results.forEach(function (r) { row(rs, new Date(r.taken_at).toLocaleString() + ' · ' + r.exam + ' · ' + r.score + '/' + r.total, [remove('Delete this result?', function () { return EU.deleteResult(r.id); })]); });
      empty(rs);

      var cl = list(panel('Their flashcards'));
      cards.forEach(function (c) { var r = row(cl, c.word + ': ' + c.meaning, [remove('Delete this card?', function () { return EU.deleteCard(c); })]); if (c.image) { var i = el('img'); i.src = c.image; i.alt = ''; r.prepend(i); } });
      empty(cl);
    });
  }

  async function show(name, keepNote) {
    var msg = keepNote ? note.textContent : '';
    current = name; view.textContent = ''; say(msg);
    Array.from(side.children).forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === name)); });
    history.replaceState(null, '', '#' + encodeURIComponent(name));
    view.appendChild(el('h1', '', name));
    await run(SECTIONS[name]); if (msg) say(msg);
  }
  ['Dashboard', 'Courses', 'Packages', 'Payments', 'Members', 'Member work', 'Pages', 'Menu', 'Media', 'Flashcards', 'Uploads', 'Plugins', 'Settings'].forEach(function (n) { side.appendChild(btn(n, function () { show(n); })); side.lastChild.className = ''; });
  addEventListener('hashchange', function () { var n = decodeURIComponent(location.hash.slice(1)); if (SECTIONS[n] && n !== current) show(n); });
  var h = decodeURIComponent(location.hash.slice(1));
  show(SECTIONS[h] ? h : 'Dashboard');
});
