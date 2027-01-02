/* More than 100 questions: show 100 per page with page numbers.
   Self-contained, because view.html also copies it into the quiz frame. */
window.EU_paginate = function (root) {
  var SIZE = 100;
  var qs = [].slice.call(root.querySelectorAll('fieldset, .question-box'));
  if (qs.length <= SIZE) return;
  var pages = Math.ceil(qs.length / SIZE), bars = [];
  function show(n, scroll) {
    qs.forEach(function (q, i) { q.style.display = Math.floor(i / SIZE) === n ? '' : 'none'; });
    bars.forEach(function (bar) {
      [].forEach.call(bar.querySelectorAll('button'), function (b, i) {
        b.setAttribute('aria-current', String(i === n));
        b.style.background = i === n ? '#17734a' : '#fff'; b.style.color = i === n ? '#fff' : '#15231b';
      });
    });
    if (scroll) bars[0].scrollIntoView({ block: 'center' });
  }
  function bar(before) {
    var nav = document.createElement('nav'); nav.className = 'eu-pages'; nav.setAttribute('aria-label', 'Question pages');
    nav.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:14px 0';
    nav.appendChild(document.createTextNode('Page: '));
    for (var i = 0; i < pages; i++) (function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = n + 1;
      b.title = 'Questions ' + (n * SIZE + 1) + '–' + Math.min((n + 1) * SIZE, qs.length);
      b.style.cssText = 'min-width:40px;padding:7px 10px;border:1px solid #9aa5bb;border-radius:8px;cursor:pointer;font:600 15px system-ui';
      b.onclick = function () { show(n, true); };
      nav.appendChild(b);
    })(i);
    before.parentNode.insertBefore(nav, before);
    bars.push(nav);
  }
  bar(qs[0]);
  bar(qs[qs.length - 1].nextSibling || qs[qs.length - 1].parentNode.appendChild(document.createTextNode('')));
  show(0);
};
