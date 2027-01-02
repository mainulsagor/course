/* Shared exam tools: read questions from text/HTML/PDF, run an exam, print the answer sheet,
   and keep the member's wrong answers. A question is { q, o: [options], a: rightIndex, e: explanation }. */
(function () {
  var X = window.EUX = {};
  var root = new URL('..', document.currentScript.src).href;
  var BN = 'কখগঘঙ', LAT = 'ABCDE', DIG = '০১২৩৪৫৬৭৮৯';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(text, cls, fn) { var b = el('button', cls || 'eu-small', text); b.type = 'button'; if (fn) b.onclick = fn; return b; }
  X.el = el; X.btn = btn;
  X.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  X.today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  X.cats = function () {
    var c = EU.settings.examCats;
    return c && c.length ? c : [{ id: 'math', name: 'Math' }, { id: 'ict', name: 'ICT' }, { id: 'english', name: 'English' }, { id: 'bangla', name: 'Bangla' }, { id: 'gk', name: 'General Knowledge' }];
  };

  /* ---------- reading questions ---------- */
  function letterIndex(ch) { var i = BN.indexOf(ch); return i >= 0 ? i : LAT.indexOf(String(ch).toUpperCase()); }
  function answerIndex(value, options) {
    if (typeof value === 'number') return value >= 0 && value < options.length ? value : -1;
    var v = String(value == null ? '' : value).trim();
    var exact = options.indexOf(v); if (exact >= 0) return exact;
    var m = /^\(?\s*([কখগঘঙ]|[A-Ea-e])\s*(?:[).।:]|$)/.exec(v);
    if (m) { var i = letterIndex(m[1]); return i < options.length ? i : -1; }
    return -1;
  }
  var OPT = /^(\*)?\s*\(?([কখগঘঙ]|[A-Ea-e])\s*[).]\s*(\S.*)$/;
  var NUM = /^(?:প্রশ্ন\s*|Q(?:uestion)?\.?\s*)?([0-9০-৯]{1,3})\s*[).।:]\s*(\S.*)$/i;
  var ANS = /^(?:correct\s+answer|answer|ans|সঠিক\s*উত্তর|উত্তর)\s*[.:：=\-–]\s*(.+)$/i;
  var EXP = /^(?:=|(?:explanation|exp|solution|ব্যাখ্যা|সমাধান)\s*[:：\-–])\s*(.*)$/i;
  var KEY_HEAD = /^(answer\s*(key|sheet)|answers|উত্তরমালা|উত্তরপত্র)\s*[:：]?$/i;

  /* "ক) x  খ) y  গ) z" on one line becomes three lines */
  function splitInline(line) {
    var re = /(^|\s)(\*?\s*\(?([কখগঘঙ]|[A-Ea-e])[).])(?=\s*\S)/g, marks = [], m;
    while ((m = re.exec(line))) marks.push({ at: m.index + m[1].length, i: letterIndex(m[3]) });
    var run = [];
    marks.forEach(function (x) { if (x.i === run.length) run.push(x); });
    if (run.length < 2) return [line];
    var out = [line.slice(0, run[0].at)];
    run.forEach(function (x, n) { out.push(line.slice(x.at, n + 1 < run.length ? run[n + 1].at : line.length)); });
    return out.map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function parseLettered(text) {
    var lines = [];
    text.split('\n').forEach(function (l) { l = l.trim(); if (l) lines.push.apply(lines, splitInline(l)); });
    var list = [], cur = null, key = {}, inKey = false;
    function push() { if (cur && cur.o.length >= 2) list.push(cur); cur = null; }
    function start(q, no) { push(); cur = { q: q, o: [], a: -1, e: '', no: no }; }
    lines.forEach(function (line, n) {
      var m;
      if (KEY_HEAD.test(line)) { inKey = true; return; }
      if (inKey) {
        var re = /([0-9০-৯]{1,3})\s*[-–.:)=]\s*\(?([কখগঘঙ]|[A-Ea-e])(?![\wঀ-৿])/g;
        while ((m = re.exec(line))) key[toNumber(m[1])] = letterIndex(m[2]);
        return;
      }
      if (cur && (m = ANS.exec(line))) { cur.raw = m[1]; return; }
      if (cur && cur.o.length && (m = EXP.exec(line))) { cur.e = m[1]; cur.inExp = true; return; }
      if (cur && (m = OPT.exec(line))) { if (m[1]) cur.a = cur.o.length; cur.o.push(m[3].trim()); return; }
      if (cur && cur.o.length && line.charAt(0) === '*') { cur.a = cur.o.length; cur.o.push(line.slice(1).trim()); return; }
      if ((m = NUM.exec(line))) return start(m[2], toNumber(m[1]));
      if (!cur) return start(line);
      if (!cur.o.length) { cur.q += ' ' + line; return; }
      if (lines[n + 1] && OPT.test(lines[n + 1])) return start(line);
      if (cur.inExp) cur.e += ' ' + line;
      else if (cur.raw == null) cur.o[cur.o.length - 1] += ' ' + line;
    });
    push();
    return list.map(function (c) {
      var a = c.a;
      if (a < 0 && c.raw != null) a = answerIndex(c.raw, c.o);
      if (a < 0 && key[c.no] != null && key[c.no] < c.o.length) a = key[c.no];
      return { q: c.q, o: c.o, a: a, e: c.e };
    });
  }
  function toNumber(s) { return Number(String(s).replace(/[০-৯]/g, function (d) { return DIG.indexOf(d); })); }

  /* the simple format: question, options (one per line, * before the right one), = explanation, blank line */
  function parseBlocks(text) {
    return text.split(/\n\s*\n/).map(function (block) {
      var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), q = lines.shift(), o = [], a = -1, e = '';
      lines.forEach(function (l) {
        if (l.charAt(0) === '=') e = l.slice(1).trim();
        else if (l.charAt(0) === '*') { a = o.length; o.push(l.slice(1).trim()); }
        else o.push(l);
      });
      return { q: String(q || '').replace(NUM, '$2'), o: o, a: a, e: e };
    }).filter(function (x) { return x.q && x.o.length >= 2; });
  }

  X.parseText = function (text) {
    text = String(text || '').replace(/\r/g, '').replace(/ /g, ' ');
    var lettered = text.split('\n').some(function (l) { return splitInline(l.trim()).some(function (s) { return OPT.test(s); }); });
    var list = lettered ? parseLettered(text) : parseBlocks(text);
    return list.length ? list : (lettered ? parseBlocks(text) : parseLettered(text));
  };

  X.toText = function (list) {
    return list.map(function (x) {
      return [x.q].concat(x.o.map(function (o, i) { return (i === x.a ? '* ' : '') + o; }), x.e ? ['= ' + x.e] : []).map(function (l) { return String(l).replace(/\s*\n\s*/g, ' '); }).join('\n');
    }).join('\n\n');
  };

  /* reads a JavaScript array/object written as data, without running it */
  function readLiteral(src, start) {
    var i = start;
    function ws() { for (;;) { var m = /^(\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.exec(src.slice(i, i + 4000)); if (!m) return; i += m[0].length; } }
    function str(q) {
      var out = ''; i++;
      while (i < src.length && src[i] !== q) {
        if (src[i] === '\\') { var n = src[i + 1]; if (n === 'u') { out += String.fromCharCode(parseInt(src.substr(i + 2, 4), 16)); i += 6; continue; } out += n === 'n' ? '\n' : n === 't' ? ' ' : n; i += 2; continue; }
        out += src[i++];
      }
      i++; return out;
    }
    function value(depth) {
      if (depth > 6) throw new Error('deep');
      ws(); var c = src[i];
      if (c === '"' || c === "'" || c === '`') return str(c);
      if (c === '[' || c === '{') {
        var arr = c === '[', out = arr ? [] : {}, end = arr ? ']' : '}'; i++;
        for (;;) {
          ws(); if (src[i] === end) { i++; return out; }
          if (arr) out.push(value(depth + 1));
          else {
            var k; if (src[i] === '"' || src[i] === "'") k = str(src[i]);
            else { var km = /^[\w$]+/.exec(src.slice(i, i + 80)); if (!km) throw new Error('key'); k = km[0]; i += k.length; }
            ws(); if (src[i++] !== ':') throw new Error('colon');
            out[k] = value(depth + 1);
          }
          ws(); if (src[i] === ',') i++; else if (src[i] !== end) throw new Error('comma');
        }
      }
      var m = /^(-?\d+(\.\d+)?|true|false|null)/.exec(src.slice(i, i + 40)); if (!m) throw new Error('value');
      i += m[0].length; return JSON.parse(m[0]);
    }
    return value(0);
  }

  function fromObjects(arr) {
    return arr.map(function (x) {
      if (!x || typeof x !== 'object') return null;
      var q = x.q || x.question || x.prompt, opts = x.opts || x.options || x.o, ans = [x.ans, x.answer, x.correct, x.a].filter(function (v) { return v != null; })[0];
      if (!q || !Array.isArray(opts) || opts.length < 2) return null;
      var keys = opts.map(function (o) { return o && typeof o === 'object' ? o.key : null; });
      var o = opts.map(function (v) { return String(v && typeof v === 'object' ? v.text : v).replace(OPT, '$3'); });
      var a = typeof ans === 'string' && keys.indexOf(ans) >= 0 ? keys.indexOf(ans) : answerIndex(ans, o);
      return { q: String(q).replace(NUM, '$2'), o: o, a: a, e: String(x.exp || x.explanation || x.why || x.e || '') };
    }).filter(Boolean);
  }

  X.parseHtml = function (html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var src = doc.getElementById('eu-src');
    if (src) try { var d = JSON.parse(src.textContent); if (d.kind !== 'text') return X.parseText(d.body); } catch (e) {}
    /* questions kept in a script, e.g. const allQuestions = [ {q:"..", opts:[..], ans:"..", exp:".."} ] */
    var best = [], re = /=\s*(?=\[\s*\{)/g, m;
    while ((m = re.exec(html))) { try { var found = fromObjects(readLiteral(html, m.index + m[0].length)); if (found.length > best.length) best = found; } catch (e) {} }
    if (best.length) return best;
    /* questions written in the page itself */
    var boxes = Array.from(doc.querySelectorAll('.question-box[data-correct], fieldset[data-a]'));
    var list = boxes.map(function (b) {
      var o = Array.from(b.querySelectorAll('label')).map(function (l) { return l.textContent.trim().replace(OPT, '$3'); });
      var c = b.getAttribute('data-correct'), a = c != null ? answerIndex(c, o) : Number(b.getAttribute('data-a'));
      var t = b.querySelector('.question-title, legend'), w = b.querySelector('.explanation, .why');
      return { q: (t ? t.textContent : '').trim().replace(NUM, '$2'), o: o, a: a, e: w ? w.textContent.trim() : '' };
    }).filter(function (x) { return x.q && x.o.length >= 2; });
    if (list.length) return list;
    doc.querySelectorAll('script,style').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('br,p,div,li,tr,h1,h2,h3,h4,label,legend').forEach(function (n) { n.after(doc.createTextNode('\n')); });
    return X.parseText(doc.body.textContent);
  };

  var pdfjs;
  X.pdfText = async function (file) {
    if (!pdfjs) {
      pdfjs = await import(root + 'js/vendor/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = root + 'js/vendor/pdf.worker.min.mjs';
    }
    var pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise, out = [];
    for (var p = 1; p <= pdf.numPages; p++) {
      var items = (await (await pdf.getPage(p)).getTextContent()).items, lines = [];
      items.forEach(function (it) {
        if (!it.str) return;
        var y = it.transform[5], line = lines.find(function (l) { return Math.abs(l.y - y) < 4; });
        if (!line) lines.push(line = { y: y, parts: [] });
        line.parts.push({ x: it.transform[4], end: it.transform[4] + it.width, s: it.str });
      });
      lines.sort(function (a, b) { return b.y - a.y; }).forEach(function (l) {
        var end = null;
        out.push(l.parts.sort(function (a, b) { return a.x - b.x; }).map(function (w) { var gap = end != null && w.x - end > 1.5 ? ' ' : ''; end = w.end; return gap + w.s; }).join(''));
      });
    }
    return out.join('\n');
  };

  X.readFile = async function (file) {
    var name = file.name.toLowerCase();
    if (/\.pdf$/.test(name)) return X.parseText(await X.pdfText(file));
    var text = await file.text();
    return /\.html?$/.test(name) ? X.parseHtml(text) : X.parseText(text);
  };

  /* Optional: Google Gemini reads scanned pages and old Bangla fonts. The user's own key stays in this browser. */
  X.gemini = async function (files, key) {
    var parts = [{ text: 'Extract all multiple-choice questions from the attached files and give the correct answers (solve them if there is no answer key).\nOutput ONLY this format with an empty line between questions, no intro and no code fences:\nQuestion text\n* correct option\nwrong option\nwrong option\nwrong option\n= short explanation\nPut "* " only before the correct option. Keep the original language.' }];
    for (var f of files) parts.push(await new Promise(function (ok, no) {
      var r = new FileReader(); r.onerror = no;
      var type = /\.pdf$/i.test(f.name) ? 'application/pdf' : /^image\//.test(f.type) ? f.type : 'text/plain';
      r.onload = function () { ok({ inlineData: { mimeType: type, data: r.result.split(',')[1] } }); };
      r.readAsDataURL(f);
    }));
    var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: parts }] }) });
    var data = await res.json();
    if (!res.ok || data.error) throw new Error((data.error && data.error.message) || 'HTTP ' + res.status);
    var c = data.candidates && data.candidates[0];
    var text = ((c && c.content && c.content.parts) || []).filter(function (p) { return p.text && !p.thought; }).map(function (p) { return p.text; }).join('\n');
    return X.parseText(text.replace(/^\s*```[a-z]*\s*|\s*```\s*$/gi, ''));
  };

  /* ---------- "choose a file, check the questions" box, used by Daily target and the admin ---------- */
  X.importer = function (box, opts) {
    var file = el('input'), note = el('p', 'eu-note'), area = el('textarea'), count = el('p', 'x-count');
    file.type = 'file'; file.accept = '.pdf,.html,.htm,.txt,image/*'; file.multiple = !!opts.multiple; file.setAttribute('aria-label', 'Question file');
    area.rows = 12; area.setAttribute('aria-label', 'Questions');
    area.placeholder = 'Meaning of Abate?\n* decrease\nincrease\nremain\n= Abate means to become less.';
    var more = el('details'), sum = el('summary', '', 'Scanned PDF or broken Bangla? Read it with Google Gemini (your own API key)');
    var key = el('input'); key.type = 'password'; key.placeholder = 'Gemini API key'; key.setAttribute('aria-label', 'Gemini API key');
    try { key.value = localStorage.getItem('pandulipi_gemini_key') || ''; } catch (e) {}
    var ai = btn('Read with Gemini', 'eu-small', async function () {
      if (!key.value.trim() || !file.files.length) { note.textContent = 'Choose a file and paste your key first.'; return; }
      try { localStorage.setItem('pandulipi_gemini_key', key.value.trim()); } catch (e) {}
      note.textContent = 'Gemini is reading. This can take a minute.'; ai.disabled = true;
      try { fill(await X.gemini(Array.from(file.files), key.value.trim())); } catch (e) { note.textContent = 'Error: ' + e.message; }
      ai.disabled = false;
    });
    more.append(sum, key, ai);
    function check() {
      var list = X.parseText(area.value), no = [];
      list.forEach(function (x, i) { if (x.a < 0) no.push(i + 1); });
      count.textContent = area.value.trim() ? list.length + ' questions found.' + (no.length ? ' No right answer marked in: ' + no.slice(0, 30).join(', ') + '. Put * before the right option.' : '') : '';
      count.className = 'x-count' + (no.length ? ' eu-error' : ' eu-ok');
    }
    function fill(list) { area.value = X.toText(list); note.textContent = list.length ? 'Check the questions and answers below before you continue.' : 'No questions were found in this file.'; check(); }
    file.onchange = async function () {
      if (!file.files.length) return;
      if (file.files.length > 1 && opts.onMany) return opts.onMany(Array.from(file.files));
      if (/\.(png|jpe?g|webp)$/i.test(file.files[0].name)) { note.textContent = 'A photo can only be read with Gemini (below).'; more.open = true; return; }
      note.textContent = 'Reading the file';
      try { fill(await X.readFile(file.files[0])); if (opts.onFile) opts.onFile(file.files[0]); }
      catch (e) { note.textContent = 'Could not read this file: ' + e.message; }
    };
    area.oninput = check;
    box.append(file, note, area, count, more);
    return {
      questions: function () {
        var list = X.parseText(area.value);
        if (!list.length) throw new Error('Add at least one question.');
        var bad = list.findIndex(function (x) { return x.a < 0; });
        if (bad >= 0) throw new Error('Question ' + (bad + 1) + ' has no right answer. Put * before the right option.');
        return list;
      },
      set: function (list) { area.value = X.toText(list || []); note.textContent = ''; check(); },
      clear: function () { area.value = ''; file.value = ''; note.textContent = ''; count.textContent = ''; }
    };
  };

  /* ---------- wrong answers ---------- */
  function idOf(x) { var s = x.q + '|' + x.o.join('|'), h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); }
  X.mistakes = async function () { var d = await EU.getData('mistakes'); return (d && d.items) || []; };
  X.saveMistakes = async function (items) {
    items = items.slice(0, 500);
    while (items.length && new Blob([JSON.stringify(items)]).size > 300000) items.pop();
    await EU.setData('mistakes', { items: items });
  };
  /* wrong: added to the list (newest first). right: answered correctly now, so removed from it. */
  X.record = async function (wrong, right, source) {
    await EU.ready; if (!EU.user || (!wrong.length && !right.length)) return;
    var old = await X.mistakes(), gone = {};
    right.forEach(function (x) { gone[idOf(x)] = true; });
    var fresh = wrong.map(function (x) {
      var id = idOf(x), was = old.find(function (m) { return m.id === id; }); gone[id] = true;
      return { id: id, q: x.q, o: x.o, a: x.a, e: x.e || '', src: x.src || source || '', times: ((was && was.times) || 0) + 1, at: Date.now() };
    });
    await X.saveMistakes(fresh.concat(old.filter(function (m) { return !gone[m.id]; })));
  };

  /* ---------- answer sheet ---------- */
  function sheet(res) {
    var d = el('div', 'x-review');
    res.list.forEach(function (x, i) {
      var mine = res.answers[i], state = mine == null ? 'skip' : mine === x.a ? 'right' : 'wrong';
      var c = el('article', 'x-q x-' + state);
      c.appendChild(el('h3', '', (i + 1) + '. ' + x.q));
      var ol = el('ol', 'x-opts');
      x.o.forEach(function (o, j) {
        var mark = j === x.a ? '  ✓ Right answer' : j === mine ? '  ✗ Your answer' : '';
        if (j === x.a && j === mine) mark = '  ✓ Your answer is right';
        ol.appendChild(el('li', j === x.a ? 'is-right' : j === mine ? 'is-wrong' : '', o + mark));
      });
      c.appendChild(ol);
      if (mine == null) c.appendChild(el('p', 'x-skipped', 'You did not answer this one.'));
      if (x.e) c.appendChild(el('p', 'x-why', 'Explanation: ' + x.e));
      d.appendChild(c);
    });
    return d;
  }
  function headline(res) { return 'Score ' + res.score + ' / ' + res.list.length + ' · Wrong ' + res.wrong + ' · Not answered ' + res.skipped + ' · ' + new Date(res.at).toLocaleString(); }
  X.download = function (name, html) {
    var a = el('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  };
  X.sheetFile = function (res) {
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + X.esc(res.title) + '</title><style>body{font:16px/1.6 system-ui,"Noto Sans Bengali",sans-serif;max-width:760px;margin:20px auto;padding:0 16px;color:#111}h3{font-size:17px;margin:18px 0 4px}.is-right{color:#1b6b3a;font-weight:700}.is-wrong{color:#a4222f;font-weight:700}.x-why{background:#f3f1ea;padding:8px 10px}ol{list-style:upper-alpha;margin:4px 0}article{break-inside:avoid}</style></head><body><h1>' + X.esc(res.title) + '</h1><p>' + X.esc(headline(res)) + '</p>' + sheet(res).innerHTML + '</body></html>';
  };

  /* ---------- the exam ---------- */
  X.run = function (box, opt) {
    var timer = null, TIMES = [0, 5, 10, 15, 20, 25, 30, 45, 60, 90, 120, 180];
    function stop() { clearInterval(timer); timer = null; onbeforeunload = null; }

    function setup() {
      stop(); box.textContent = '';
      var p = el('form', 'eu-panel x-setup');
      p.appendChild(el('h2', '', opt.title));
      if (opt.subtitle) p.appendChild(el('p', 'eu-note', opt.subtitle));
      var g = el('div', 'eu-grid'); p.appendChild(g);
      function select(label, options) { var l = el('label', '', label), s = el('select'); options.forEach(function (o) { var x = el('option', '', o[1]); x.value = o[0]; s.appendChild(x); }); l.appendChild(s); g.appendChild(l); return s; }
      var n = opt.questions.length, counts = [[n, 'All (' + n + ')']].concat([10, 20, 25, 30, 50, 100].filter(function (c) { return c < n; }).map(function (c) { return [c, String(c)]; }));
      var count = select('Number of questions', counts);
      var time = select('Time limit', TIMES.map(function (t) { return [t, t ? t + ' minutes' : 'No limit']; }).concat([['x', 'Custom…']]));
      var own = el('label', '', 'Minutes'), mins = el('input'); mins.type = 'number'; mins.min = 1; mins.max = 600; own.appendChild(mins); own.hidden = true; g.appendChild(own);
      time.onchange = function () { own.hidden = time.value !== 'x'; };
      if (opt.minutes) { if (TIMES.indexOf(opt.minutes) >= 0) time.value = opt.minutes; else { time.value = 'x'; own.hidden = false; mins.value = opt.minutes; } }
      var order = select('Question order', [['keep', 'Original order'], ['mix', 'Shuffle']]);
      var go = el('p'); go.appendChild(el('button', 'eu-btn', 'Start exam')); p.appendChild(go);
      p.onsubmit = function (e) {
        e.preventDefault();
        var list = opt.questions.slice();
        if (order.value === 'mix') for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
        take(list.slice(0, Number(count.value)), time.value === 'x' ? Math.max(0, Number(mins.value) || 0) : Number(time.value));
      };
      box.appendChild(p);
    }

    function take(list, minutes) {
      stop(); box.textContent = '';
      var answers = list.map(function () { return null; }), done = false;
      var bar = el('div', 'x-bar'), clock = el('b', '', minutes ? '' : 'No time limit'), answered = el('span', '', '0 / ' + list.length + ' answered');
      var submit = btn('Submit', 'eu-btn', function () { var left = answers.filter(function (a) { return a == null; }).length; if (!left || confirm(left + ' question(s) not answered. Submit anyway?')) finish(false); });
      bar.append(clock, answered, submit); box.appendChild(bar);
      var form = el('form'); form.onsubmit = function (e) { e.preventDefault(); };
      list.forEach(function (x, i) {
        var f = el('fieldset', 'x-q'); f.appendChild(el('legend', '', (i + 1) + '. ' + x.q));
        x.o.forEach(function (o, j) {
          var l = el('label', 'x-opt'), r = el('input'); r.type = 'radio'; r.name = 'q' + i;
          r.onchange = function () { answers[i] = j; answered.textContent = answers.filter(function (a) { return a != null; }).length + ' / ' + list.length + ' answered'; };
          l.append(r, el('span', '', o)); f.appendChild(l);
        });
        form.appendChild(f);
      });
      var end = el('p'); end.appendChild(btn('Submit exam', 'eu-btn', function () { submit.click(); }));
      box.append(form, end);
      onbeforeunload = function (e) { e.preventDefault(); e.returnValue = ''; };
      if (minutes) {
        var until = Date.now() + minutes * 60000;
        var tick = function () {
          var s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
          clock.textContent = 'Time left ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
          bar.classList.toggle('is-low', s <= 60);
          if (!s) finish(true);
        };
        timer = setInterval(tick, 500); tick();
      }
      scrollTo(0, 0);
      function finish(auto) {
        if (done) return; done = true; stop();
        var res = { title: opt.title, list: list, answers: answers, at: Date.now(), auto: auto, score: 0, wrong: 0, skipped: 0 };
        list.forEach(function (x, i) { if (answers[i] == null) res.skipped++; else if (answers[i] === x.a) res.score++; else res.wrong++; });
        result(res);
      }
    }

    function result(res) {
      box.textContent = '';
      var wrong = res.list.filter(function (x, i) { return res.answers[i] != null && res.answers[i] !== x.a; });
      var right = res.list.filter(function (x, i) { return res.answers[i] === x.a; });
      var skipped = res.list.filter(function (x, i) { return res.answers[i] == null; });
      var p = el('div', 'eu-panel');
      p.appendChild(el('h2', '', res.title));
      if (res.auto) p.appendChild(el('p', 'eu-error', 'Time is up. Your answers were submitted.'));
      p.appendChild(el('p', 'x-score', headline(res)));
      var saved = el('p', 'eu-note'); var row = el('p', 'x-actions noprint');
      row.append(btn('Print / Save as PDF', 'eu-btn', function () { print(); }),
        btn('Download answer sheet', 'eu-small', function () { X.download((res.title.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'answer') + '-answers.html', X.sheetFile(res)); }),
        btn('Take again', 'eu-small', setup));
      if (wrong.length) row.appendChild(btn('Retry wrong answers (' + wrong.length + ')', 'eu-small', function () { take(wrong, 0); }));
      var list = el('a', 'eu-small', 'My mistakes'); list.href = root + 'mistakes.html'; row.appendChild(list);
      if (skipped.length) {
        var keep = btn('Add unanswered to My mistakes (' + skipped.length + ')', 'eu-small', async function () {
          keep.disabled = true;
          try { await X.record(skipped, [], res.title); saved.textContent = 'Added.'; } catch (e) { saved.textContent = 'Not saved: ' + e.message; keep.disabled = false; }
        });
        row.appendChild(keep);
      }
      p.append(row, saved);
      box.append(p, sheet(res));
      scrollTo(0, 0);
      EU.saveResult(res.title, res.score, res.list.length);
      X.record(wrong, right, res.title).then(function () { if (wrong.length) saved.textContent = wrong.length + ' wrong answer(s) saved in My mistakes.'; })
        .catch(function (e) { saved.textContent = 'Wrong answers were not saved: ' + e.message + ' (the site owner must run database/update-v8.sql)'; });
      if (opt.onResult) opt.onResult(res);
    }
    setup();
  };

  /* for the older quiz pages: save wrong answers and add a print button after they are submitted */
  X.afterLegacy = function (title, items, place) {
    var wrong = [], right = [];
    items.forEach(function (x) { if (x.user == null || x.user < 0 || x.a < 0) return; (x.user === x.a ? right : wrong).push(x); });
    X.record(wrong, right, title).catch(function (e) { console.warn(e); });
    if (!place || place.querySelector('.x-actions')) return;
    var res = { title: title, list: items, answers: items.map(function (x) { return x.user == null || x.user < 0 ? null : x.user; }), at: Date.now(), score: right.length, wrong: wrong.length };
    res.skipped = items.length - right.length - wrong.length;
    var row = el('p', 'x-actions noprint'), a = el('a', 'eu-small', 'My mistakes'); a.href = root + 'mistakes.html';
    row.append(btn('Print / Save answer sheet as PDF', 'eu-small', function () { X.printSheet(res); }), btn('Download answer sheet', 'eu-small', function () { X.download(title.replace(/[^\w]+/g, '-') + '-answers.html', X.sheetFile(res)); }), a);
    place.appendChild(row);
  };
  X.printSheet = function (res) {
    var f = el('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px';
    f.onload = function () { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 60000); };
    f.srcdoc = X.sheetFile(res); document.body.appendChild(f);
  };
})();
