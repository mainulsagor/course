/* admin-extra.js — Admin panel tabs: Exams, Courses & payments, Plugins (Updated). */
addEventListener('eu-ready', function () {
  if (!EU.isAdmin()) return;
  var el = EUX.el, btn = EUX.btn;
  function box(tab) { return document.querySelector('[data-tab="' + tab + '"]'); }
  function panel(parent, title, help) { var p = el('div', 'eu-panel'); p.appendChild(el('h2', '', title)); if (help) p.appendChild(el('p', 'eu-note', help)); parent.appendChild(p); return p; }
  function field(parent, label, type, value) {
    var l = el('label', '', label), i = el(type === 'textarea' || type === 'select' ? type : 'input');
    if (i.tagName === 'INPUT') i.type = type || 'text';
    if (type === 'checkbox') { l.textContent = ''; l.className = 'eu-inline'; i.checked = !!value; l.append(i, document.createTextNode(' ' + label)); }
    else { if (value != null) i.value = value; l.appendChild(i); }
    parent.appendChild(l); return i;
  }
  function status(parent) { var p = el('p', 'eu-ok'); p.setAttribute('role', 'status'); parent.appendChild(p); return function (text, bad) { p.className = bad ? 'eu-error' : 'eu-ok'; p.textContent = text; }; }
  function row(parent, label, buttons) { var r = el('div', 'x-row'); r.appendChild(el('span', 'grow', label)); buttons.forEach(function (b) { r.appendChild(b); }); parent.appendChild(r); return r; }
  async function attempt(say, fn, done) { say(''); try { await fn(); if (done) say(done); return true; } catch (e) { say('Error: ' + e.message, true); return false; } }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function warn(parent) { if (EU.needsUpdate) parent.prepend(el('p', 'eu-error', 'Run database/update-v8.sql in Supabase (SQL Editor) once. These features cannot save before that.')); }

  function applyAnswerKey(questions, keyText) {
    if (!keyText || !keyText.trim()) return questions;
    var map = {};
    keyText.split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^\s*(\d+)\s*[:.)-]?\s*([A-Da-d1-4])\b/);
      if (m) {
        var qIdx = parseInt(m[1], 10) - 1;
        var raw = m[2].toUpperCase();
        var ansIdx = raw === 'A' || raw === '1' ? 0 : raw === 'B' || raw === '2' ? 1 : raw === 'C' || raw === '3' ? 2 : 3;
        map[qIdx] = ansIdx;
      }
    });
    return questions.map(function (q, idx) {
      var copy = Object.assign({}, q);
      if ((copy.a == null || copy.a < 0) && map[idx] != null) copy.a = map[idx];
      return copy;
    });
  }

  /* ================= exams ================= */
  (function () {
    var tab = box('Exams'); warn(tab);
    var make = panel(tab, 'Add an exam', 'Type questions, choose PDF/HTML/TXT files, or paste an answer sheet (1. A, 2. C).');
    var form = el('form'), g = el('div', 'eu-grid'); form.appendChild(g); make.appendChild(form);
    var cat = field(g, 'Subject', 'select'), title = field(g, 'Title', 'text'), topic = field(g, 'Topic', 'text'), date = field(g, 'Date', 'date', EUX.today());
    var timeLimit = field(g, 'Time limit (minutes, 0 = no limit)', 'number'); timeLimit.min = 0; timeLimit.max = 600; timeLimit.value = 0;
    title.maxLength = 70; topic.maxLength = 60;
    var holder = el('div'); form.appendChild(holder);
    var ansKey = field(form, 'Answer sheet / key (optional: 1. A, 2. C)', 'textarea'); ansKey.rows = 3;
    var imp = EUX.importer(holder, { multiple: true, onFile: function (f) { if (!title.value) title.value = f.name.replace(/\.\w+$/, '').slice(0, 70); }, onMany: many });
    var actions = el('p', 'x-actions'), save = el('button', 'eu-btn', 'Publish exam'), cancel = btn('Cancel editing', 'eu-small', reset); cancel.hidden = true; actions.append(save, cancel); form.appendChild(actions);
    var say = status(form), editing = null;

    function cats() { var keep = cat.value; cat.textContent = ''; EUX.cats().forEach(function (c) { var o = el('option', '', c.name); o.value = c.id; cat.appendChild(o); }); if (keep) cat.value = keep; }
    function reset() { editing = null; title.value = topic.value = ansKey.value = ''; timeLimit.value = 0; imp.clear(); cancel.hidden = true; save.textContent = 'Publish exam'; }
    async function publish(examId, meta, questions) {
      var fixed = applyAnswerKey(questions, ansKey.value);
      if (!fixed.length || fixed.some(function (x) { return x.a == null || x.a < 0; })) {
        throw new Error('Question 1 has no right answer. Put * before the right option or fill the answer sheet.');
      }
      var size = new Blob([JSON.stringify(fixed)]).size;
      if (size > 900000) throw new Error('This exam is too large. Split it into smaller exams.');
      await EU.saveContent('examq:' + examId, { questions: fixed }, true);
      await EU.saveContent('exam:' + examId, meta);
    }
    async function many(files) {
      var ok = 0, failed = [];
      for (var f of files) {
        say('Reading ' + f.name);
        try {
          var list = applyAnswerKey(await EUX.readFile(f), ansKey.value);
          if (!list.length || list.some(function (x) { return x.a == null || x.a < 0; })) throw new Error('no questions, or an answer is missing');
          await publish(id(), { cat: cat.value, title: f.name.replace(/\.\w+$/, '').slice(0, 70), topic: topic.value.trim(), date: date.value, timeLimit: Number(timeLimit.value) || 0, n: list.length }, list);
          ok++;
        } catch (e) { failed.push(f.name + ' (' + e.message + ')'); }
      }
      say(ok + ' exam(s) added.' + (failed.length ? ' Not added: ' + failed.join(', ') : ''), failed.length > 0);
      imp.clear(); draw();
    }
    form.onsubmit = function (e) {
      e.preventDefault(); save.disabled = true;
      attempt(say, async function () {
        if (!title.value.trim()) throw new Error('Enter a title.');
        var list = imp.questions();
        await publish(editing || id(), { cat: cat.value, title: title.value.trim(), topic: topic.value.trim(), date: date.value || EUX.today(), timeLimit: Number(timeLimit.value) || 0, n: list.length }, list);
        reset(); draw();
      }, 'Exam saved.').then(function () { save.disabled = false; });
    };

    var lp = panel(tab, 'Exams (100 per page)'), filter = field(lp, 'Find', 'search'), pager = el('div', 'x-actions'), prevBtn = btn('Prev', 'eu-small'), nextBtn = btn('Next', 'eu-small'), pageInfo = el('span', 'eu-note'), list = el('div'), listSay = status(lp);
    pager.append(prevBtn, nextBtn, pageInfo); lp.append(pager, list);
    var pageIdx = 0, totalPages = 1;
    prevBtn.onclick = function () { if (pageIdx > 0) { pageIdx--; draw(); } };
    nextBtn.onclick = function () { if (pageIdx + 1 < totalPages) { pageIdx++; draw(); } };

    async function draw() {
      var all = [];
      if (!await attempt(listSay, async function () { all = await EU.content('exam:'); })) return;
      var q = filter.value.trim().toLowerCase();
      var shown = all.filter(function (r) { return (r.data.title + ' ' + r.data.topic + ' ' + r.data.cat + ' ' + r.data.date).toLowerCase().indexOf(q) >= 0; })
        .sort(function (a, b) { return String(b.data.date).localeCompare(String(a.data.date)); });
      totalPages = Math.max(1, Math.ceil(shown.length / 100));
      if (pageIdx >= totalPages) pageIdx = totalPages - 1;
      var slice = shown.slice(pageIdx * 100, (pageIdx + 1) * 100);
      list.textContent = '';
      slice.forEach(function (r) {
        var eid = r.key.slice(5), d = r.data;
        row(list, d.date + ' · ' + d.cat + ' · ' + (d.topic ? d.topic + ' · ' : '') + d.title + ' · ' + d.n + ' questions' + (d.timeLimit ? ' · ' + d.timeLimit + 'm' : ' · No limit'), [
          btn('Edit', 'eu-small', function () { attempt(listSay, async function () {
            var body = await EU.contentGet('examq:' + eid);
            cats(); editing = eid; cat.value = d.cat; title.value = d.title; topic.value = d.topic || ''; date.value = d.date; timeLimit.value = d.timeLimit || 0; imp.set(body ? body.data.questions : []);
            cancel.hidden = false; save.textContent = 'Save changes'; make.scrollIntoView();
          }); }),
          btn('Delete', 'eu-small', function () { if (confirm('Delete the exam "' + d.title + '"?')) attempt(listSay, async function () { await EU.deleteContent(r.key); await EU.deleteContent('examq:' + eid); draw(); }); })]);
      });
      pageInfo.textContent = 'Page ' + (pageIdx + 1) + ' of ' + totalPages + ' (' + shown.length + ' exams)';
      if (!shown.length) list.appendChild(el('p', 'eu-note', 'No exams yet.'));
    }
    filter.oninput = function () { pageIdx = 0; draw(); };

    var cp = panel(tab, 'Subjects', 'Each subject gets its own exam page and menu link.'), cl = el('div'), cg = el('form', 'x-tools'), name = el('input'), catSay;
    name.type = 'text'; name.placeholder = 'New subject name'; name.required = true; name.maxLength = 30; name.setAttribute('aria-label', 'New subject name');
    cg.append(name, el('button', 'eu-small', 'Add subject')); cp.append(cl, cg); catSay = status(cp);
    async function saveCats(next) { if (await attempt(catSay, function () { return EU.patchSettings({ examCats: next }); }, 'Saved. Reload to update the menu.')) { drawCats(); cats(); } }
    function drawCats() {
      cl.textContent = '';
      EUX.cats().forEach(function (c) {
        var a = el('a', 'eu-small', 'Open'); a.href = 'exams.html?cat=' + encodeURIComponent(c.id);
        row(cl, c.name, [a,
          btn('Rename', 'eu-small', function () { var n = prompt('New name:', c.name); if (n && n.trim()) saveCats(EUX.cats().map(function (x) { return x.id === c.id ? { id: x.id, name: n.trim().slice(0, 30) } : x; })); }),
          btn('Delete', 'eu-small', function () { if (EUX.cats().length > 1 && confirm('Remove the subject "' + c.name + '"? Its exams are kept but hidden.')) saveCats(EUX.cats().filter(function (x) { return x.id !== c.id; })); })]);
      });
    }
    cg.onsubmit = function (e) {
      e.preventDefault(); var n = name.value.trim(); if (!n) return;
      var key = n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id();
      if (EUX.cats().some(function (c) { return c.id === key; })) key += '-' + id().slice(-3);
      name.value = ''; saveCats(EUX.cats().concat({ id: key, name: n }));
    };
    cats(); drawCats(); draw();
  })();

  /* ================= courses and payments ================= */
  (function () {
    var tab = box('Courses and payments'); warn(tab);
    function pay() { return Object.assign({ on: false, plans: [] }, (EU.settings.plugins || {}).pay); }
    function savePay(next) { var all = Object.assign({}, EU.settings.plugins); all.pay = next; return EU.patchSettings({ plugins: all }); }

    var np = panel(tab, '1. Your payment numbers', 'A member sends money to your number and submits the Transaction ID. Check it in your app, then approve it below.');
    var f = el('form'), g = el('div', 'eu-grid'); f.appendChild(g); np.appendChild(f);
    var now = pay(), bkash = field(g, 'bKash number', 'tel', now.bkash || ''), nagad = field(g, 'Nagad number', 'tel', now.nagad || ''), rocket = field(g, 'Rocket number', 'tel', now.rocket || '');
    var help = field(f, 'Instructions shown to the member', 'textarea', now.help || 'Use "Send Money".'); help.rows = 2;
    f.appendChild(el('button', 'eu-btn', 'Save numbers')); var ns = status(f);
    f.onsubmit = function (e) {
      e.preventDefault();
      attempt(ns, function () { var p = pay(); p.bkash = bkash.value.trim(); p.nagad = nagad.value.trim(); p.rocket = rocket.value.trim(); p.help = help.value.trim(); p.on = !!(p.bkash || p.nagad || p.rocket); return savePay(p); }, 'Saved. Leave all three empty to close payments.');
    };

    var wp = panel(tab, '2. Payments waiting for approval'), wait = el('div'), ws = status(wp); wp.insertBefore(wait, wp.lastChild);
    async function drawPayments() {
      var users = [], all = [];
      if (!await attempt(ws, async function () { users = await EU.users(); all = await EU.payments(); })) return;
      var who = {}; users.forEach(function (u) { who[u.id] = u.name + ' (' + u.username + ')'; });
      wait.textContent = '';
      function set(r, s) { attempt(ws, function () { return EU.setPayment(r.id, s); }, 'Done.').then(drawPayments); }
      all.forEach(function (r) {
        var buttons = [];
        if (r.status === 'pending') buttons.push(btn('Approve', 'eu-small', function () { if (confirm('Did you receive ৳' + r.amount + ' with TrxID ' + r.trx_id + '?')) set(r, 'approved'); }), btn('Reject', 'eu-small', function () { if (confirm('Reject this payment?')) set(r, 'rejected'); }));
        if (r.status === 'approved') buttons.push(btn('Cancel access', 'eu-small', function () { if (confirm('Cancel this access?')) set(r, 'rejected'); }));
        row(wait, (who[r.user_id] || 'Deleted user') + ' · ' + r.plan_name + ' · ৳' + r.amount + ' · ' + r.method + ' · from ' + r.sender + ' · TrxID ' + r.trx_id + ' · ' + r.status, buttons);
      });
      if (!all.length) wait.appendChild(el('p', 'eu-note', 'No payments yet.'));
    }

    var cp = panel(tab, '3. Courses'), cf = el('form'), cg = el('div', 'eu-grid'); cf.appendChild(cg); cp.appendChild(cf);
    var title = field(cg, 'Course name', 'text'), price = field(cg, 'Price (৳), 0 = free', 'number', 0), days = field(cg, 'Access for (days)', 'number', 365), summary = field(cg, 'Short description', 'text');
    title.maxLength = 80; title.required = true; summary.maxLength = 200; price.min = 0; days.min = 1; days.max = 3650;
    var lessons = field(cf, 'Lessons, one per line:  Lesson name | YouTube link or page | notes | free', 'textarea'); lessons.rows = 8;
    lessons.placeholder = 'Introduction | https://youtu.be/xxxxxxxxxxx | Read this first | free\nPercentage | exam.html?id=... |';
    var draft = field(cf, 'Hide from students (still working on it)', 'checkbox');
    var acts = el('p', 'x-actions'), submit = el('button', 'eu-btn', 'Save course'), cancel = btn('Cancel editing', 'eu-small', reset); cancel.hidden = true; acts.append(submit, cancel); cf.appendChild(acts);
    var cs = status(cf), list = el('div'); cp.appendChild(list);
    var editing = null, oldLessons = [];
    function reset() { editing = null; oldLessons = []; cf.reset(); cancel.hidden = true; }
    function planOf(cid) { return (pay().plans || []).find(function (p) { return p.id === 'c_' + cid; }); }
    cf.onsubmit = function (e) {
      e.preventDefault(); submit.disabled = true;
      attempt(cs, async function () {
        var cid = editing || 'c' + id(), amount = Number(price.value) || 0, used = [];
        var parsed = lessons.value.split('\n').filter(function (l) { return l.trim(); }).map(function (line, i) {
          var p = line.split('|').map(function (x) { return x.trim(); }), name = p[0], link = p[1] || '', free = /^free$/i.test(p[p.length - 1] || '') && p.length > 1;
          var old = oldLessons.find(function (o) { return o.title === name && used.indexOf(o.id) < 0; });
          var lid = old ? old.id : 'l' + id() + i; used.push(lid);
          var isVideo = /youtu\.?be/.test(link), notes = p.slice(2, free ? -1 : undefined).join(' | ');
          return { id: lid, title: name, free: free, body: { video: isVideo ? link : '', link: isVideo ? '' : link, text: notes } };
        });
        var existing = EU.row('course:' + cid);
        for (var l of parsed) await EU.saveLesson(cid, l.id, l.body);
        for (var o of oldLessons) if (used.indexOf(o.id) < 0) await EU.deleteLesson(cid, o.id);
        await EU.saveContent('course:' + cid, Object.assign({}, existing && existing.data, { title: title.value.trim(), summary: summary.value.trim(), free: amount === 0, draft: draft.checked, order: existing ? existing.data.order || 0 : EU.courses().length, lessons: parsed.map(function (x) { return { id: x.id, title: x.title, free: x.free }; }) }));
        var p = pay(); p.plans = (p.plans || []).filter(function (x) { return x.id !== 'c_' + cid; });
        if (amount > 0) p.plans.push({ id: 'c_' + cid, name: title.value.trim(), price: amount, days: parseInt(days.value, 10) || 365, features: summary.value.trim(), courses: [cid] });
        await savePay(p); reset(); drawCourses();
      }, 'Course saved.').then(function () { submit.disabled = false; });
    };
    function drawCourses() {
      list.textContent = '';
      EU.courses().forEach(function (c) {
        var plan = planOf(c.id), view = el('a', 'eu-small', 'View'); view.href = 'course.html?id=' + encodeURIComponent(c.id);
        row(list, c.title + ' · ' + (plan ? '৳' + plan.price : c.free ? 'free' : 'in packages') + ' · ' + c.lessons.length + ' lessons' + (c.draft ? ' · hidden' : ''), [view,
          btn('Edit', 'eu-small', function () { attempt(cs, async function () {
            var lines = [];
            for (var l of c.lessons) { var b = (await EU.lesson(c.id, l.id)) || {}; lines.push([l.title, b.video || b.link || '', (b.text || '').replace(/\s*\n\s*/g, ' ')].concat(l.free ? ['free'] : []).join(' | ')); }
            editing = c.id; oldLessons = c.lessons; title.value = c.title; summary.value = c.summary || ''; price.value = plan ? plan.price : 0; days.value = plan ? plan.days : 365; draft.checked = !!c.draft; lessons.value = lines.join('\n'); cancel.hidden = false; cp.scrollIntoView();
          }); }),
          btn('Delete', 'eu-small', function () { if (confirm('Delete the course "' + c.title + '"? People who bought it lose access.')) attempt(cs, async function () {
            for (var l of c.lessons) await EU.deleteLesson(c.id, l.id);
            await EU.deleteContent('course:' + c.id);
            var p = pay(); p.plans = (p.plans || []).filter(function (x) { return x.id !== 'c_' + c.id; }); await savePay(p); drawCourses();
          }); })]);
      });
      if (!list.children.length) list.appendChild(el('p', 'eu-note', 'No courses yet.'));
    }
    drawCourses(); drawPayments();
  })();

  /* ================= plugins ================= */
  (function () {
    var tab = box('Plugins'); warn(tab);
    var SAMPLE = "// Countdown to your exam date. Change the date and the name.\nvar examDate = '2027-06-30';\nvar name = 'Bank Job Exam';\n\nif (site.page === 'index.html' || site.page === 'planner.html') {\n  var left = Math.ceil((new Date(examDate) - new Date()) / 86400000);\n  if (left >= 0) site.addNotice(name + ': ' + left + ' days left');\n}\n";
    var mp = panel(tab, 'Add a plugin', 'A plugin is a JavaScript file that adds a feature to every page.');
    var f = el('form'), g = el('div', 'eu-grid'); f.appendChild(g); mp.appendChild(f);
    var name = field(g, 'Plugin name', 'text'), desc = field(g, 'What it does', 'text'), file = field(g, 'Load from a .js file', 'file');
    name.maxLength = 60; name.required = true; file.accept = '.js';
    var code = field(f, 'Code', 'textarea'); code.rows = 12; code.spellcheck = false; code.style.fontFamily = 'monospace';
    var acts = el('p', 'x-actions'), submit = el('button', 'eu-btn', 'Save plugin'), cancel = btn('Cancel', 'eu-small', reset);
    acts.append(submit, btn('Use the sample plugin', 'eu-small', function () { name.value = name.value || 'Exam countdown'; desc.value = desc.value || 'Days left, shown under the menu'; code.value = SAMPLE; }), cancel); f.appendChild(acts);
    var say = status(f), editing = null;
    var lp = panel(tab, 'Your plugins', 'Pause, edit, download, or delete plugins here.'), list = el('div'); lp.appendChild(list); var ls = status(lp);
    function reset() { editing = null; f.reset(); say(''); }
    file.onchange = async function () { var x = file.files[0]; if (!x) return; code.value = await x.text(); name.value = name.value || x.name.replace(/\.js$/i, ''); };
    f.onsubmit = function (e) {
      e.preventDefault();
      attempt(say, async function () {
        if (!code.value.trim()) throw new Error('Add the code.');
        try { new Function('site', code.value); } catch (err) { throw new Error('The code has a mistake: ' + err.message); }
        var key = editing || 'plugin:' + id(), old = EU.row(key);
        await EU.saveContent(key, { name: name.value.trim(), description: desc.value.trim(), code: code.value, on: old ? old.data.on : true });
        reset(); draw();
      }, 'Plugin saved. Open any page to see it.');
    };
    function draw() {
      list.textContent = '';
      EU.contentRows('plugin:').forEach(function (r) {
        var d = r.data;
        row(list, d.name + (d.on ? '' : ' (paused)') + (d.description ? ' · ' + d.description : ''), [
          btn(d.on ? 'Pause' : 'Resume', 'eu-small', function () { attempt(ls, function () { return EU.saveContent(r.key, Object.assign({}, d, { on: !d.on })); }).then(draw); }),
          btn('Edit', 'eu-small', function () { editing = r.key; name.value = d.name; desc.value = d.description || ''; code.value = d.code; mp.scrollIntoView(); }),
          btn('Download', 'eu-small', function () { EUX.download(d.name.replace(/[^\w]+/g, '-') + '.js', d.code); }),
          btn('Delete', 'eu-small', function () { if (confirm('Delete the plugin "' + d.name + '"?')) attempt(ls, function () { return EU.deleteContent(r.key); }).then(draw); })]);
      });
      if (!list.children.length) list.appendChild(el('p', 'eu-note', 'No plugins yet.'));
    }
    draw();
  })();

  function openTab() {
    var wanted = decodeURIComponent(location.hash.slice(1));
    Array.from(document.getElementById('tabs').children).forEach(function (b) { if (b.textContent === wanted) b.click(); });
  }
  addEventListener('hashchange', openTab); openTab();
});