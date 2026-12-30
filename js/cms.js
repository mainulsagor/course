/* Visual page editor. Admin changes are stored in the database and applied for everyone. */
(function () {
  var file = location.pathname.split('/').pop() || 'index.html';
  var customId = file === 'page.html' ? new URLSearchParams(location.search).get('id') : null;
  var KEY = customId ? 'page:' + customId : 'edit:' + file;

  /* keep only simple formatting and safe links */
  var TAGS = /^(B|I|U|EM|STRONG|BR|A|UL|OL|LI|P|DIV|SPAN)$/;
  function safeUrl(u) { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|data:image\/(png|jpeg|webp|gif);)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : '#'; }
  function clean(htmlText) {
    var doc = new DOMParser().parseFromString('<body>' + (htmlText || ''), 'text/html');
    (function walk(node) {
      Array.from(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE|SVG|MATH)$/i.test(c.nodeName)) return c.remove();
        walk(c);
        if (!TAGS.test(c.nodeName)) return c.replaceWith.apply(c, Array.from(c.childNodes));
        Array.from(c.attributes).forEach(function (a) { if (!(c.nodeName === 'A' && a.name === 'href')) c.removeAttribute(a.name); });
        if (c.getAttribute('href') !== null) c.setAttribute('href', safeUrl(c.getAttribute('href')));
      });
    })(doc.body);
    return doc.body.innerHTML;
  }
  window.EU_safeUrl = safeUrl;

  var TYPES = {
    heading: { name: 'Heading', make: function () { return { text: 'New heading' }; } },
    text: { name: 'Text', make: function () { return { text: 'Write your text here.' }; } },
    image: { name: 'Picture', make: function () { return { src: '' }; } },
    button: { name: 'Button', make: function () { return { text: 'Button', href: 'index.html' }; } },
    card: { name: 'Picture + text', make: function () { return { src: '', title: 'Title', text: 'Describe it here.' }; } },
    line: { name: 'Divider', make: function () { return {}; } }
  };

  var data, editing = false, dirty = false, zone, bar;
  function $all(sel) { return Array.from(document.querySelectorAll(sel)); }
  function blank(d) { d = d || {}; return Object.assign({}, d, { text: d.text || {}, img: d.img || {}, hidden: d.hidden || [], order: d.order || [], blocks: d.blocks || {} }); }
  function el(tag, cls, text) { return EU_el(tag, cls, text); }

  function picture(src) {
    var i = el('img'); i.alt = '';
    if (src) i.src = safeUrl(src); else i.className = 'cms-empty';
    return i;
  }
  function renderBlock(id) {
    var b = data.blocks[id], box = el('div', 'cms-block cms-' + b.type);
    box.dataset.block = id;
    function field(tag, name, cls) { var n = el(tag, cls); n.innerHTML = clean(b[name]); n.dataset.field = name; box.appendChild(n); return n; }
    if (b.type === 'heading') field('h2', 'text');
    else if (b.type === 'text') field('div', 'text');
    else if (b.type === 'image') box.appendChild(picture(b.src));
    else if (b.type === 'button') { var a = field('a', 'text', 'eu-btn'); a.href = safeUrl(b.href); }
    else if (b.type === 'card') { box.appendChild(picture(b.src)); var t = el('div'); box.appendChild(t); var h = el('h3'); h.innerHTML = clean(b.title); h.dataset.field = 'title'; var p = el('div'); p.innerHTML = clean(b.text); p.dataset.field = 'text'; t.append(h, p); }
    else box.appendChild(el('hr'));
    return box;
  }

  function apply() {
    zone = document.querySelector('[data-zone]');
    $all('[data-edit]').forEach(function (n) { if (data.text[n.dataset.edit] != null) n.innerHTML = clean(data.text[n.dataset.edit]); });
    $all('[data-img]').forEach(function (n) { if (data.img[n.dataset.img]) n.src = safeUrl(data.img[n.dataset.img]); });
    if (zone) {
      Object.keys(data.blocks).forEach(function (id) { zone.appendChild(renderBlock(id)); });
      var wanted = data.order.map(function (id) { return zone.querySelector(':scope > [data-block="' + CSS.escape(id) + '"]'); }).filter(Boolean);
      var slots = Array.from(zone.children).filter(function (n) { return wanted.indexOf(n) >= 0; }).map(function (n) { var m = document.createComment(''); zone.replaceChild(m, n); return m; });
      slots.forEach(function (m, i) { zone.replaceChild(wanted[i], m); });
    }
    data.hidden.forEach(function (k) {
      $all('[data-block="' + CSS.escape(k) + '"],[data-edit="' + CSS.escape(k) + '"]').forEach(function (n) { n.classList.add('cms-hidden'); });
    });
  }

  /* ---------- editor ---------- */
  function touch() { dirty = true; bar.querySelector('.cms-status').textContent = 'Not saved yet'; }

  /* pick a picture: upload a new one or reuse one from the library */
  window.EU_pickImage = function () {
    return new Promise(function (done) {
      var shade = el('div', 'cms-shade'), box = el('div', 'cms-dialog'), input = el('input'), grid = el('div', 'cms-media'), msg = el('p');
      input.type = 'file'; input.accept = 'image/*';
      var close = el('button', 'eu-small', 'Cancel'); close.type = 'button';
      function finish(url) { shade.remove(); done(url); }
      close.onclick = function () { finish(null); };
      input.onchange = async function () {
        msg.textContent = 'Uploading';
        try { finish(await EU.uploadMedia(await EU.shrinkImage(input.files[0], 1600))); } catch (e) { msg.textContent = e.message; }
      };
      box.append(el('h3', '', 'Choose a picture'), input, msg, grid, close); shade.appendChild(box); document.body.appendChild(shade);
      EU.media().then(function (list) {
        list.forEach(function (m) { var b = el('button'); b.type = 'button'; b.appendChild(picture(m.url)); b.onclick = function () { finish(m.url); }; grid.appendChild(b); });
      }).catch(function (e) { msg.textContent = e.message; });
    });
  };

  var dragged = null;
  function order() { return Array.from(zone.children).map(function (n) { return n.dataset.block; }).filter(Boolean); }
  function addBlock(type, before) {
    var id = 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    data.blocks[id] = Object.assign({ type: type }, TYPES[type].make());
    var n = renderBlock(id); zone.insertBefore(n, before || null); decorate(n); data.order = order(); touch();
    n.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function move(n, step) {
    var other = step < 0 ? n.previousElementSibling : n.nextElementSibling;
    if (!other) return;
    zone.insertBefore(n, step < 0 ? other : other.nextElementSibling); data.order = order(); touch();
  }
  function tool(label, title, fn) { var b = el('button', '', label); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fn(); }; return b; }

  function editText(n, save) {
    n.contentEditable = 'true'; n.classList.add('cms-text');
    n.addEventListener('input', function () { save(clean(n.innerHTML)); touch(); });
    n.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  }
  function decorate(n) {
    var id = n.dataset.block, b = data.blocks[id], tools = el('div', 'cms-tools');
    var grip = el('span', 'cms-grip', '⠿ Drag'); grip.draggable = true;
    grip.addEventListener('dragstart', function (e) { dragged = { node: n }; e.dataTransfer.setData('text/plain', id); e.dataTransfer.setDragImage(n, 20, 20); });
    grip.addEventListener('dragend', function () { dragged = null; });
    tools.append(grip, tool('↑', 'Move up', function () { move(n, -1); }), tool('↓', 'Move down', function () { move(n, 1); }));
    if (b && b.type === 'button') tools.append(tool('Link', 'Change where the button goes', function () {
      var u = prompt('Button link (page file or https:// address):', b.href);
      if (u !== null) { b.href = safeUrl(u); n.querySelector('a').setAttribute('href', b.href); touch(); }
    }));
    tools.append(tool('Delete', 'Delete this section', function () {
      if (b) { delete data.blocks[id]; n.remove(); data.order = order(); }
      else { data.hidden.push(id); n.classList.add('cms-hidden'); }
      touch();
    }));
    if (!b) tools.append(tool('Restore', 'Restore this section', function () { data.hidden = data.hidden.filter(function (k) { return k !== id; }); n.classList.remove('cms-hidden'); touch(); }));
    n.prepend(tools); n.classList.add('cms-section');
    if (b) {
      n.querySelectorAll('[data-field]').forEach(function (f) { editText(f, function (v) { b[f.dataset.field] = v; }); });
      var img = n.querySelector('img');
      if (img) imageButton(n, img, function (url) { b.src = url; img.className = ''; }, false);
    } else {
      n.querySelectorAll('img[data-img]').forEach(function (i) { imageButton(n, i, function (url) { data.img[i.dataset.img] = url; }, true); });
    }
  }
  function imageButton(section, img, save) {
    var b = tool('Change picture', 'Change picture', async function () { var url = await EU_pickImage(); if (url) { img.src = url; save(url); touch(); } });
    section.querySelector('.cms-tools').appendChild(b);
  }

  async function save() {
    var status = bar.querySelector('.cms-status'); status.textContent = 'Saving';
    try {
      var row = EU.row(KEY);
      await EU.saveContent(KEY, data, row && row.members_only);
      dirty = false; status.textContent = 'Saved';
    } catch (e) { status.textContent = 'Not saved: ' + e.message; }
  }

  function start() {
    editing = true; document.body.classList.add('cms-editing');
    bar.textContent = '';
    var add = el('div', 'cms-palette');
    if (zone) {
      add.appendChild(el('span', '', 'Add:'));
      Object.keys(TYPES).forEach(function (t) {
        var b = tool(TYPES[t].name, 'Drag onto the page, or click to add at the end', function () { addBlock(t); });
        b.draggable = true;
        b.addEventListener('dragstart', function (e) { dragged = { type: t }; e.dataTransfer.setData('text/plain', t); });
        add.appendChild(b);
      });
    }
    var done = tool('Close editor', 'Close editor', function () { if (!dirty || confirm('Leave without saving your changes?')) { dirty = false; location.href = location.pathname + (customId ? '?id=' + customId : ''); } });
    var saveB = tool('Save', 'Save changes', save); saveB.className = 'cms-save';
    var right = el('div', 'cms-actions');
    if (!customId) right.appendChild(tool('Reset page', 'Undo every change on this page', async function () {
      if (!confirm('Put this page back to its original content?')) return;
      try { await EU.deleteContent(KEY); dirty = false; location.href = location.pathname; } catch (e) { alert(e.message); }
    }));
    right.append(el('span', 'cms-status'), saveB, done);
    bar.append(add, right);

    $all('[data-edit]').forEach(function (n) {
      var k = n.dataset.edit;
      editText(n, function (v) { data.text[k] = v; });
    });
    if (zone) {
      Array.from(zone.querySelectorAll(':scope > [data-block]')).forEach(decorate);
      zone.addEventListener('dragover', function (e) { if (dragged) e.preventDefault(); });
      zone.addEventListener('drop', function (e) {
        if (!dragged) return; e.preventDefault();
        var before = Array.from(zone.querySelectorAll(':scope > [data-block]')).find(function (n) { var r = n.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
        if (dragged.type) addBlock(dragged.type, before);
        else if (dragged.node !== before) { zone.insertBefore(dragged.node, before || null); data.order = order(); touch(); }
        dragged = null;
      });
    } else {
      $all('img[data-img]').forEach(function (i) { i.onclick = async function () { var url = await EU_pickImage(); if (url) { i.src = url; data.img[i.dataset.img] = url; touch(); } }; });
    }
    /* links must not leave the page while editing */
    document.addEventListener('click', function (e) { if (e.target.closest('a') && !e.target.closest('.eu-header,.cms-bar')) e.preventDefault(); }, true);
    addEventListener('beforeunload', function (e) { if (dirty) e.preventDefault(); });
    dispatchEvent(new Event('resize'));
  }

  addEventListener('eu-ready', function () {
    /* run after the page's own script has filled in its content */
    setTimeout(function () {
      var row = EU.row(KEY);
      if (customId && !row) return;
      data = blank(row && JSON.parse(JSON.stringify(row.data)));
      apply();
      if (!EU.isAdmin() || (!document.querySelector('[data-zone]') && !document.querySelector('[data-edit]')) || EU.needsUpdate) return;
      bar = el('div', 'cms-bar');
      var b = el('button', 'cms-save', '✎ Edit this page'); b.type = 'button'; b.onclick = start;
      bar.appendChild(b); document.body.appendChild(bar);
      if (/[?&]edit/.test(location.search)) start();
    }, 0);
  });
})();
