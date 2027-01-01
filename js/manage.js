/* One list editor for menu, courses, packages and themes: add, edit, delete, reorder. */
window.EU_list = function (box, spec, items, upload) {
  var el = EU_el, list = el('div'), add = el('button', 'eu-small', '+ Add ' + spec.name.toLowerCase());
  function row(data) {
    var r = el('div', 'eu-block'), head = el('div', 'eu-block-head'), handle = EU_blocks.grip(), del = el('button', 'eu-small', 'Delete'), getters = {};
    add.type = del.type = 'button';
    del.onclick = function () { if (confirm('Delete this ' + spec.name.toLowerCase() + '?')) r.remove(); };
    head.append(handle, el('b', '', spec.name)); head.append.apply(head, EU_blocks.arrows(r)); head.appendChild(del); r.appendChild(head);
    spec.fields.forEach(function (f) {
      var label = el('label', '', f.label), value = data[f.key];
      if (f.type === 'list') {
        var sub = el('div', 'eu-sub'); r.append(label, sub);
        getters[f.key] = EU_list(sub, f.spec, value, upload).get;
        return;
      }
      if (f.type === 'image') {
        var img = el('img'), file = el('input'), url = value || '';
        img.alt = ''; img.hidden = !url; if (url) img.src = url; file.type = 'file'; file.accept = 'image/*';
        file.onchange = async function () { try { url = img.src = await upload(file.files[0]); img.hidden = false; } catch (e) { alert(e.message); } };
        label.appendChild(file); r.append(label, img); getters[f.key] = function () { return url; };
        return;
      }
      var input = el(f.type === 'area' ? 'textarea' : 'input');
      if (f.type === 'area') input.rows = 3; else input.type = f.type || 'text';
      input.value = value || (f.type === 'color' ? '#17734a' : ''); if (f.hint) input.placeholder = f.hint;
      label.appendChild(input); r.appendChild(label); getters[f.key] = function () { return input.value.trim(); };
    });
    r.value = function () { var o = { id: data.id || Math.random().toString(36).slice(2, 9) }; Object.keys(getters).forEach(function (k) { o[k] = getters[k](); }); return o; };
    EU_blocks.sortable(list, r, handle); list.appendChild(r);
  }
  (items || []).forEach(row);
  add.onclick = function () { row({}); };
  box.textContent = ''; box.append(list, add);
  return {
    get: function () { return [].map.call(list.children, function (r) { return r.value(); }).filter(function (o) { return o.title; }); },
    set: function (next) { list.textContent = ''; (next || []).forEach(row); }
  };
};
