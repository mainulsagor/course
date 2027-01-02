/* Time limit for exams. "No limit" is always the first choice. */
(function () {
  var TIMES = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180];
  function el(t, x) { var n = document.createElement(t); if (x) n.textContent = x; return n; }
  window.EU_timeSelect = function () {
    var s = el('select'); s.className = 'eu-time'; s.setAttribute('aria-label', 'Time limit');
    TIMES.forEach(function (m) { var o = el('option', m ? m + ' minutes' : 'No limit'); o.value = m; s.appendChild(o); });
    return s;
  };
  /* Shows a countdown in `box`; calls done() once at zero. Returns stop(). Uses the clock, so a sleeping phone cannot pause it. */
  window.EU_countdown = function (box, minutes, done) {
    if (!minutes) { box.textContent = '⏱ No time limit'; return function () {}; }
    var end = Date.now() + minutes * 60000, id;
    function tick() {
      var left = Math.max(0, Math.round((end - Date.now()) / 1000));
      box.textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      if (!left) { clearInterval(id); box.textContent = '⏱ সময় শেষ (Time is up)'; done(); }
    }
    id = setInterval(tick, 500); tick();
    return function () { clearInterval(id); };
  };
  /* A small bar for ready-made quiz pages: choose a time, press Start. */
  window.EU_timerBar = function (done) {
    var bar = el('div'), sel = EU_timeSelect(), go = el('button', 'Start timer'), out = el('b', '⏱ No time limit');
    bar.style.cssText = 'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:60;display:flex;gap:8px;align-items:center;white-space:nowrap;background:#fff;color:#15231b;border:1px solid #9aa5bb;border-radius:30px;padding:6px 12px;box-shadow:0 4px 14px #0003;font:15px system-ui';
    go.type = 'button'; bar.append(sel, go, out); document.body.appendChild(bar);
    var stop = function () {};
    go.onclick = function () { if (!+sel.value) return; sel.hidden = go.hidden = true; stop = EU_countdown(out, +sel.value, done); };
    return function () { stop(); bar.remove(); };
  };
})();
