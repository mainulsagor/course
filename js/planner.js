/* Daily planner: the member's own plan + the admin plan, pending carry-over and a recycle bin. */
addEventListener('eu-ready', async function () {
  var $ = function (i) { return document.getElementById(i); }, el = EUX.el, btn = EUX.btn;
  var KEY = 'eu_planner2_' + EU.user.id, OLD = 'eudaimonia_planner_sb_v1_' + EU.user.id;
  var today = EUX.today();
  function local(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function id(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function defaults() { return { v: 2, tasks: [], done: {}, doneOn: {}, bin: [], removed: {}, edits: {}, due: {}, rev: {}, exams: [], hoursLogs: [], follow: true, since: today, updatedAt: 0 }; }

  /* ---------- load: newest of account copy and browser copy; bring over the old planner ---------- */
  var remote = null, syncMsg = $('sync');
  try { remote = await EU.getData('planner'); } catch (e) { syncMsg.textContent = 'Your account copy could not be loaded: ' + e.message; }
  var mine = local(KEY);
  var saved = [remote, mine].filter(function (x) { return x && x.v === 2; }).sort(function (a, b) { return b.updatedAt - a.updatedAt; })[0];
  var state = Object.assign(defaults(), saved);
  if (!saved) {
    var old = local(OLD) || remote;
    if (old && (old.topics || old.inbox)) {
      state.tasks = (old.topics || []).concat(old.inbox || []).filter(function (t) { return !/^t\d+-\d+$/.test(t.id); }).map(function (t) { return { id: t.id, title: t.title, subject: t.subject, date: t.date, time: t.time || '' }; });
      Object.keys(old.trashed || {}).forEach(function (k) { state.done[k] = old.trashed[k]; });
      state.rev = old.rev || {}; state.exams = old.exams || []; state.hoursLogs = old.hoursLogs || [];
      state.since = '2026-12-29';
    }
  }

  var adminTopics = function () { var r = EU.row('plan:admin'); return r ? r.data.topics : EU_DEFAULT_PLAN; };

  var timer;
  function save() {
    state.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    clearTimeout(timer); timer = setTimeout(push, 700);
  }
  async function push() {
    clearTimeout(timer); timer = null;
    try { await EU.setData('planner', state); syncMsg.textContent = ''; }
    catch (e) { syncMsg.textContent = 'Saved in this browser only. Not saved to your account: ' + e.message; }
  }
  addEventListener('pagehide', function () { if (timer) push(); });
  function change() { save(); render(); }

  /* ---------- the combined list ---------- */
  function tasks() {
    var list = state.tasks.map(function (t) { return Object.assign({ source: 'mine' }, t); });
    if (state.follow) adminTopics().forEach(function (t) {
      if (!state.removed[t.id]) list.push(Object.assign({}, t, state.edits[t.id], { source: 'admin' }));
    });
    /* "revise again" gives a topic a new date without changing the plan itself */
    list.forEach(function (t) { if (state.due[t.id]) t.date = state.due[t.id]; });
    return list.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.time).localeCompare(String(b.time)); });
  }
  function isPending(t) { return !state.done[t.id] && t.date < today && t.date >= state.since; }
  function setDone(t, on) { if (on) { state.done[t.id] = Date.now(); state.doneOn[t.id] = today; } else { delete state.done[t.id]; delete state.doneOn[t.id]; } change(); }
  function toBin(t) {
    var copy = { id: t.id, title: t.title, subject: t.subject, date: t.date, time: t.time, source: t.source };
    state.bin.unshift({ task: copy, at: Date.now() });
    if (t.source === 'admin') state.removed[t.id] = true;
    else state.tasks = state.tasks.filter(function (x) { return x.id !== t.id; });
    change();
  }
  function restore(i) {
    var item = state.bin.splice(i, 1)[0], t = item.task;
    if (t.source === 'admin') delete state.removed[t.id];
    else state.tasks.push({ id: t.id, title: t.title, subject: t.subject, date: t.date, time: t.time });
    change();
  }

  /* ---------- drawing ---------- */
  function fill(list, items, empty, make) {
    var ul = $(list); ul.textContent = '';
    items.forEach(function (x, i) { ul.appendChild(make(x, i)); });
    if (!items.length) ul.appendChild(el('li', 'pl-empty', empty));
  }
  function line(title, sub, buttons, first) {
    var li = el('li'), text = el('span', 'grow', title); text.appendChild(el('small', '', sub));
    if (first) li.appendChild(first); li.appendChild(text); (buttons || []).forEach(function (b) { li.appendChild(b); }); return li;
  }
  function topicLine(t) {
    var check = el('input'); check.type = 'checkbox'; check.checked = !!state.done[t.id]; check.setAttribute('aria-label', 'Done: ' + t.title);
    check.onchange = function () { setDone(t, check.checked); };
    var late = isPending(t);
    var li = line(t.title, [t.subject, t.date, t.time, state.rev[t.id] ? 'Revision ' + state.rev[t.id] : '', late ? 'Pending since ' + t.date : ''].filter(Boolean).join(' · '),
      [btn('Edit', 'eu-small', function () { edit(t); }), btn('Delete', 'eu-small', function () { toBin(t); })], check);
    li.querySelector('.grow').insertBefore(el('span', 'pl-tag', t.source === 'admin' ? 'Admin' : 'Mine'), li.querySelector('small'));
    if (late) li.className = 'pl-late';
    return li;
  }

  function render() {
    var all = tasks(), day = $('day').value || today;
    var pending = day === today ? all.filter(isPending) : [];
    var ofDay = all.filter(function (t) { return t.date === day && !state.done[t.id]; });
    var doneDay = all.filter(function (t) { return state.done[t.id] && (state.doneOn[t.id] === day || (!state.doneOn[t.id] && t.date === day)); });
    $('dayTitle').textContent = day === today ? 'Today, ' + today : day;
    $('pendTitle').hidden = $('pending').hidden = day !== today;
    fill('pending', pending, 'Nothing pending.', topicLine);
    fill('today', ofDay, 'No topics left for this day.', topicLine);
    fill('doneToday', doneDay, 'Nothing finished yet.', topicLine);

    var mins = state.hoursLogs.reduce(function (n, h) { return n + (h.mins || 0); }, 0);
    var k = $('kpis'); k.textContent = '';
    [[all.filter(function (t) { return t.date === today && !state.done[t.id]; }).length, 'Left for today'], [all.filter(isPending).length, 'Pending'],
      [all.filter(function (t) { return state.done[t.id]; }).length + ' / ' + all.length, 'Completed'], [Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm', 'Study time']].forEach(function (x) {
      var d = el('div'); d.append(el('b', '', String(x[0])), document.createTextNode(x[1])); k.appendChild(d);
    });

    var subs = Array.from(new Set(all.map(function (t) { return t.subject; }))).sort(), sel = $('subject'), keep = sel.value;
    sel.textContent = ''; $('subjects').textContent = '';
    [''].concat(subs).forEach(function (s) { var o = el('option', '', s || 'All subjects'); o.value = s; sel.appendChild(o); if (s) { var d = el('option'); d.value = s; $('subjects').appendChild(d); } });
    sel.value = subs.indexOf(keep) >= 0 ? keep : '';
    var q = $('search').value.trim().toLowerCase(), src = $('source').value;
    var shown = all.filter(function (t) { return !state.done[t.id] && (!sel.value || t.subject === sel.value) && (!src || t.source === src) && (t.title + ' ' + t.subject).toLowerCase().indexOf(q) >= 0; });
    fill('all', shown, 'No topics.', topicLine);

    var done = all.filter(function (t) { return state.done[t.id]; }).sort(function (a, b) { return state.done[b.id] - state.done[a.id]; });
    fill('completed', done, 'Nothing completed yet.', function (t) {
      return line(t.title, [t.subject, 'finished ' + (state.doneOn[t.id] || t.date)].join(' · '), [
        btn('Revise again', 'eu-small', function () { state.rev[t.id] = (state.rev[t.id] || 0) + 1; state.due[t.id] = today; setDone(t, false); }),
        btn('Delete', 'eu-small', function () { toBin(t); })]);
    });
    fill('bin', state.bin, 'The bin is empty.', function (b, i) {
      return line(b.task.title, [b.task.subject, b.task.date, b.task.source === 'admin' ? 'Admin plan' : 'My plan', 'deleted ' + new Date(b.at).toLocaleDateString()].join(' · '), [
        btn('Restore', 'eu-small', function () { restore(i); }),
        btn('Delete for ever', 'eu-small', function () { if (confirm('Delete "' + b.task.title + '" for ever?')) { state.bin.splice(i, 1); change(); } })]);
    });
    fill('hours', state.hoursLogs.slice(0, 60), 'No study time yet.', function (h) {
      return line(h.note, h.date + ' · ' + Math.floor(h.mins / 60) + 'h ' + (h.mins % 60) + 'm', [btn('Delete', 'eu-small', function () { state.hoursLogs = state.hoursLogs.filter(function (x) { return x.id !== h.id; }); change(); })]);
    });
    fill('exams', state.exams.slice(0, 60), 'No exams logged.', function (x) {
      return line(x.topic, x.date + ' · ' + x.got + '/' + x.total + ' (' + Math.round(x.got / (x.total || 1) * 100) + '%)', [btn('Delete', 'eu-small', function () { state.exams = state.exams.filter(function (y) { return y.id !== x.id; }); change(); })]);
    });
    if (EU.isAdmin()) drawAdmin();
  }

  /* ---------- tabs ---------- */
  var views = Array.from(document.querySelectorAll('[data-view]'));
  function show(name) { views.forEach(function (v) { v.hidden = v.dataset.view !== name; }); Array.from($('tabs').children).forEach(function (b) { b.setAttribute('aria-current', String(b.textContent === name)); }); }
  views.forEach(function (v) { if (v.dataset.view === 'Admin plan' && !EU.isAdmin()) return; var b = btn(v.dataset.view, 'eu-small pl-tab', function () { show(v.dataset.view); }); $('tabs').appendChild(b); });
  $('tabs').classList.add('x-cats'); show('Today');

  /* ---------- my topics ---------- */
  var editing = null;
  function edit(t) {
    editing = t; $('fTitle').value = t.title; $('fSubject').value = t.subject; $('fDate').value = t.date; $('fTime').value = t.time || '';
    $('formTitle').textContent = 'Edit topic'; $('fSave').textContent = 'Save changes'; $('fCancel').hidden = false; show('All topics'); $('topicForm').scrollIntoView();
  }
  function resetForm() { editing = null; $('topicForm').reset(); $('fDate').value = today; $('formTitle').textContent = 'Add a topic to my plan'; $('fSave').textContent = 'Add topic'; $('fCancel').hidden = true; }
  $('fCancel').onclick = resetForm;
  $('topicForm').onsubmit = function (e) {
    e.preventDefault();
    var v = { title: $('fTitle').value.trim(), subject: $('fSubject').value.trim(), date: $('fDate').value, time: $('fTime').value.trim() };
    if (!v.title || !v.subject) return;
    if (!editing) state.tasks.push(Object.assign({ id: id('m-') }, v));
    else {
      delete state.due[editing.id];
      if (editing.source === 'admin') state.edits[editing.id] = v;
      else state.tasks = state.tasks.map(function (t) { return t.id === editing.id ? Object.assign({}, t, v) : t; });
    }
    resetForm(); change();
  };
  $('search').oninput = $('subject').onchange = $('source').onchange = render;

  /* ---------- day, settings, backup ---------- */
  $('day').value = today; $('day').onchange = render;
  $('goToday').onclick = function () { $('day').value = today; render(); };
  /* a page left open overnight moves to the new day by itself */
  setInterval(function () { var now = EUX.today(); if (now !== today) { if ($('day').value === today) $('day').value = now; today = now; render(); } }, 30000);
  $('follow').checked = state.follow; $('follow').onchange = function () { state.follow = this.checked; change(); };
  $('since').value = state.since; $('since').onchange = function () { state.since = this.value || today; change(); };
  $('emptyBin').onclick = function () { if (state.bin.length && confirm('Delete everything in the bin for ever?')) { state.bin = []; change(); } };
  $('export').onclick = function () { var a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' })); a.download = 'planner-backup.json'; a.click(); };
  $('import').onchange = async function () {
    var f = this.files[0]; if (!f) return;
    try { var p = JSON.parse(await f.text()); if (p.v !== 2 || !Array.isArray(p.tasks)) throw new Error('This is not a planner backup.'); if (confirm('Replace your planner with this backup?')) { state = Object.assign(defaults(), p); $('follow').checked = state.follow; $('since').value = state.since; change(); } }
    catch (e) { alert(e.message); }
    this.value = '';
  };

  /* ---------- study timer and logs ---------- */
  var running = null, secs = 0, started = 0;
  function elapsed() { return secs + (running ? Math.floor((Date.now() - started) / 1000) : 0); }
  function clock() { var s = elapsed(); $('clock').textContent = [s / 3600, s % 3600 / 60, s % 60].map(function (n) { return String(Math.floor(n)).padStart(2, '0'); }).join(':'); }
  function pause() { if (running) { secs = elapsed(); clearInterval(running); running = null; } clock(); }
  function log(mins, note) { state.hoursLogs.unshift({ id: id('h-'), date: today, mins: mins, note: note || 'Study' }); change(); }
  $('tStart').onclick = function () { if (!running) { started = Date.now(); running = setInterval(clock, 500); } };
  $('tPause').onclick = pause;
  $('tReset').onclick = function () { pause(); secs = 0; clock(); };
  $('tSave').onclick = function () { pause(); if (secs < 5) return; log(Math.max(1, Math.round(secs / 60)), $('note').value.trim()); secs = 0; clock(); };
  $('manual').onsubmit = function (e) { e.preventDefault(); var m = Number($('mMins').value); if (m > 0) { log(m, $('mNote').value.trim()); this.reset(); } };
  $('examForm').onsubmit = function (e) { e.preventDefault(); state.exams.unshift({ id: id('e-'), topic: $('eTopic').value.trim(), got: Number($('eGot').value), total: Number($('eTotal').value) || 100, date: today }); this.reset(); change(); };

  /* ---------- admin plan ---------- */
  var aEditing = null;
  async function saveAdmin(topics) {
    try { await EU.saveContent('plan:admin', { topics: topics }); syncMsg.textContent = ''; render(); return true; }
    catch (e) { syncMsg.textContent = 'Admin plan not saved: ' + e.message + (EU.needsUpdate ? ' (run database/update-v8.sql in Supabase)' : ''); syncMsg.scrollIntoView(); return false; }
  }
  function aReset() { aEditing = null; $('adminForm').reset(); $('aDate').value = today; $('aTitle').textContent = 'Add a topic to the admin plan'; $('aSave').textContent = 'Add to admin plan'; $('aCancel').hidden = true; }
  function drawAdmin() {
    var q = $('aSearch').value.trim().toLowerCase();
    var list = adminTopics().filter(function (t) { return (t.title + ' ' + t.subject + ' ' + t.date).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    fill('adminList', list, 'No topics.', function (t) {
      return line(t.title, [t.subject, t.date, t.time].filter(Boolean).join(' · '), [
        btn('Edit', 'eu-small', function () { aEditing = t.id; $('aName').value = t.title; $('aSubject').value = t.subject; $('aDate').value = t.date; $('aTime').value = t.time || ''; $('aTitle').textContent = 'Edit admin topic'; $('aSave').textContent = 'Save changes'; $('aCancel').hidden = false; $('adminForm').scrollIntoView(); }),
        btn('Delete', 'eu-small', function () { if (confirm('Delete "' + t.title + '" from the admin plan for everyone?')) saveAdmin(adminTopics().filter(function (x) { return x.id !== t.id; })); })]);
    });
  }
  $('aCancel').onclick = aReset;
  $('aSearch').oninput = drawAdmin;
  $('adminForm').onsubmit = async function (e) {
    e.preventDefault();
    var v = { id: aEditing || id('a-'), title: $('aName').value.trim(), subject: $('aSubject').value.trim(), date: $('aDate').value, time: $('aTime').value.trim() };
    if (!v.title || !v.subject) return;
    var next = aEditing ? adminTopics().map(function (t) { return t.id === aEditing ? v : t; }) : adminTopics().concat(v);
    if (await saveAdmin(next)) aReset();
  };
  $('doShift').onclick = function () {
    var n = parseInt($('shift').value, 10); if (!n || !confirm('Move every admin topic by ' + n + ' day(s)?')) return;
    saveAdmin(adminTopics().map(function (t) { var d = new Date(t.date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return Object.assign({}, t, { date: d.toISOString().slice(0, 10) }); }));
  };

  resetForm(); aReset();
  EU_routine($('routine'));
  render(); save();
});
