/* Each member's own daily routine, saved with their account. */
window.EU_routine = async function (box, onChange) {
  var rows = (await EU.getData('routine')) || [];
  function fmt(t) { if (!t) return ''; var p = t.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + (h < 12 ? ' AM' : ' PM'); }
  var list = EU_el('div', 'routine-list'), form = document.createElement('form'), msg = EU_el('p', 'eu-error');
  form.innerHTML = '<div class="routine-form"><label>From<input type="time" name="from" required></label><label>To<input type="time" name="to" required></label>' +
    '<label class="wide">What you will do<input type="text" name="task" maxlength="120" required></label>' +
    '<label class="tick"><input type="checkbox" name="fixed"> Fixed (class, job)</label><button class="eu-btn">Add to routine</button></div>';
  function draw() {
    list.textContent = rows.length ? '' : 'Your routine is empty. Add your first time slot.';
    rows.forEach(function (r, i) {
      var d = EU_el('div', 'routine-row' + (r.fixed ? ' is-fixed' : '')), b = EU_el('button', 'eu-small', 'Remove');
      b.type = 'button'; b.onclick = function () { rows.splice(i, 1); save(); };
      d.append(EU_el('b', '', fmt(r.from) + ' to ' + fmt(r.to)), EU_el('span', '', r.task), b); list.appendChild(d);
    });
    if (onChange) onChange(rows, fmt);
  }
  async function save() { draw(); try { await EU.setData('routine', rows); msg.textContent = ''; } catch (e) { msg.textContent = 'Not saved: ' + e.message; } }
  form.onsubmit = function (e) {
    e.preventDefault(); var f = form.elements;
    rows.push({ from: f.from.value, to: f.to.value, task: f.task.value.trim(), fixed: f.fixed.checked });
    rows.sort(function (a, b) { return a.from.localeCompare(b.from); }); form.reset(); save();
  };
  box.textContent = ''; box.append(list, form, msg); draw();
};
