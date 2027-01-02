/* Example plugin: a daily task list. The body of this function is what goes into the plugin box. */
window.EU_EXAMPLE_PLUGIN = function (EU, el, plugin) {
  if (!EU.user) return;
  var KEY = 'plugin_daily_tasks', tasks = [];
  var today = new Date().toDateString();
  var open = el('button', 'eu-btn', '✓ Tasks'), box = el('div'), list = el('div'), form = document.createElement('form'), input = el('input'), msg = el('p');
  open.type = 'button'; open.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:70';
  box.hidden = true; box.style.cssText = 'position:fixed;left:14px;bottom:70px;z-index:70;width:min(340px,calc(100vw - 28px));max-height:65vh;overflow:auto;background:#fff;color:#15231b;border:1px solid #9aa5bb;border-radius:14px;padding:14px;box-shadow:0 8px 30px #0004';
  input.placeholder = 'New daily task'; input.required = true; input.maxLength = 120; input.style.cssText = 'flex:1;min-width:0';
  form.style.cssText = 'display:flex;gap:6px'; form.append(input, el('button', 'eu-small', 'Create'));
  box.append(el('b', '', 'Daily tasks'), list, form, msg); document.body.append(open, box);
  async function save() { draw(); try { await EU.setData(KEY, tasks); msg.textContent = ''; } catch (e) { msg.textContent = 'Not saved: ' + e.message; } }
  function button(label, fn) { var b = el('button', 'eu-small', label); b.type = 'button'; b.onclick = fn; return b; }
  function draw() {
    list.textContent = tasks.length ? '' : 'No tasks yet.';
    tasks.forEach(function (t, i) {
      var row = el('div'), tick = el('input'), name = el('span', '', t.text + (t.paused ? ' (paused)' : ''));
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-bottom:1px solid #ddd;padding:8px 0';
      tick.type = 'checkbox'; tick.checked = t.done === today; tick.disabled = !!t.paused; tick.style.width = 'auto';
      tick.onchange = function () { t.done = tick.checked ? today : ''; save(); };
      name.style.cssText = 'flex:1;min-width:120px' + (t.done === today ? ';text-decoration:line-through' : '') + (t.paused ? ';opacity:.5' : '');
      row.append(tick, name,
        button('Edit', function () { var v = prompt('Edit task', t.text); if (v && v.trim()) { t.text = v.trim(); save(); } }),
        button(t.paused ? 'Resume' : 'Pause', function () { t.paused = !t.paused; save(); }),
        button('Delete', function () { if (confirm('Delete "' + t.text + '"?')) { tasks.splice(i, 1); save(); } }));
      list.appendChild(row);
    });
  }
  form.onsubmit = function (e) { e.preventDefault(); tasks.push({ text: input.value.trim(), done: '', paused: false }); input.value = ''; save(); };
  open.onclick = function () { box.hidden = !box.hidden; };
  EU.getData(KEY).then(function (v) { tasks = v || []; draw(); }).catch(function (e) { msg.textContent = e.message; });
};
