/* Content blocks (heading, text, picture, button): a drag-and-drop editor and a safe viewer. */
(function () {
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function safeImg(u) { return /^(data:image\/|https:\/\/)/.test(u || '') ? u : ''; }
  function safeLink(u) { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:)/i.test(u) || /^[\w\-./]+\.html?([?#].*)?$/i.test(u) ? u : ''; }

  /* drag a row by its handle, or use the arrows (works on every phone) */
  function sortable(list, item, handle, changed) {
    handle.draggable = true;
    handle.addEventListener('dragstart', function (e) { list.dragged = item; e.dataTransfer.setData('text/plain', ''); e.dataTransfer.effectAllowed = 'move'; });
    handle.addEventListener('dragend', function () { list.dragged = null; if (changed) changed(); });
    item.addEventListener('dragover', function (e) {
      var d = list.dragged; if (!d || d === item || d.parentNode !== item.parentNode) return;
      e.preventDefault(); var r = item.getBoundingClientRect();
      item.parentNode.insertBefore(d, e.clientY > r.top + r.height / 2 ? item.nextSibling : item);
    });
  }
  function arrows(item, changed) {
    return [['\u25B2', 'Move up', -1], ['\u25BC', 'Move down', 1]].map(function (a) {
      var b = el('button', 'eu-small', a[0]); b.type = 'button'; b.setAttribute('aria-label', a[1]);
      b.onclick = function () {
        var other = a[2] < 0 ? item.previousElementSibling : item.nextElementSibling; if (!other) return;
        item.parentNode.insertBefore(item, a[2] < 0 ? other : other.nextSibling); if (changed) changed();
      };
      return b;
    });
  }
  function grip() { var h = el('span', 'eu-grip', '\u2630 Drag'); h.title = 'Drag to move'; return h; }

  /* upload(file) must return a picture address */
  function editor(box, upload) {
    var list = el('div'), bar = el('p', 'eu-addbar');
    var names = { heading: 'Heading', text: 'Text', image: 'Picture', button: 'Button' };
    function add(b) {
      var row = el('div', 'eu-block'), head = el('div', 'eu-block-head'), handle = grip(), del = el('button', 'eu-small', 'Delete');
      del.type = 'button'; del.onclick = function () { row.remove(); };
      head.append(handle, el('b', '', names[b.type]));
      head.append.apply(head, arrows(row)); head.appendChild(del); row.appendChild(head);
      function field(key, label, tag) {
        var f = el(tag || 'input'); if (!tag) f.type = 'text'; else f.rows = 4;
        f.value = b[key] || ''; f.placeholder = label; f.setAttribute('aria-label', label); f.dataset.key = key; row.appendChild(f);
      }
      if (b.type === 'heading') field('text', 'Heading');
      if (b.type === 'text') field('text', 'Write here', 'textarea');
      if (b.type === 'button') { field('text', 'Button name'); field('url', 'Link, for example https://... or days.html'); }
      if (b.type === 'image') {
        var img = el('img'), file = el('input'), note = el('p', 'eu-error');
        img.alt = ''; img.hidden = !safeImg(b.src); if (!img.hidden) img.src = b.src; row.dataset.src = b.src || '';
        file.type = 'file'; file.accept = 'image/*'; file.setAttribute('aria-label', 'Choose a picture');
        async function take(f) { if (!f) return; note.textContent = 'Adding picture'; try { row.dataset.src = img.src = await upload(f); img.hidden = false; note.textContent = ''; } catch (e) { note.textContent = e.message; } }
        file.onchange = function () { take(file.files[0]); };
        row.addEventListener('drop', function (e) { if (e.dataTransfer.files.length) { e.preventDefault(); take(e.dataTransfer.files[0]); } });
        row.addEventListener('dragover', function (e) { if (!list.dragged) e.preventDefault(); });
        row.append(img, el('p', 'eu-note', 'Choose a picture, or drop one here.'), file, note);
        field('alt', 'Short description of the picture');
      }
      row.dataset.type = b.type; sortable(list, row, handle); list.appendChild(row);
    }
    Object.keys(names).forEach(function (t) { var b = el('button', 'eu-small', '+ ' + names[t]); b.type = 'button'; b.onclick = function () { add({ type: t }); }; bar.append(b, ' '); });
    box.textContent = ''; box.append(list, bar);
    return {
      set: function (blocks) { list.textContent = ''; (blocks || []).forEach(add); },
      get: function () {
        return [].map.call(list.children, function (row) {
          var b = { type: row.dataset.type };
          row.querySelectorAll('[data-key]').forEach(function (f) { b[f.dataset.key] = f.value.trim(); });
          if (b.type === 'image') b.src = row.dataset.src;
          return b;
        }).filter(function (b) { return b.type === 'image' ? b.src : b.text; });
      }
    };
  }

  function render(box, blocks) {
    (blocks || []).forEach(function (b) {
      var n;
      if (b.type === 'heading') n = el('h2', '', b.text);
      else if (b.type === 'text') { n = el('p', '', b.text); n.style.whiteSpace = 'pre-line'; }
      else if (b.type === 'image' && safeImg(b.src)) { n = el('img'); n.src = b.src; n.alt = b.alt || ''; n.style.cssText = 'display:block;max-width:100%;height:auto;margin:16px auto'; }
      else if (b.type === 'button' && safeLink(b.url)) { n = el('p'); var a = el('a', 'eu-btn', b.text); a.href = safeLink(b.url); if (/^https?:/i.test(b.url)) { a.target = '_blank'; a.rel = 'noopener'; } n.appendChild(a); }
      if (n) box.appendChild(n);
    });
  }
  window.EU_blocks = { editor: editor, render: render, sortable: sortable, arrows: arrows, grip: grip };
})();
