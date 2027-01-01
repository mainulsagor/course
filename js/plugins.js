/* Plugins. Each one is switched on and set up in Admin panel > Plugins.
   To add a plugin, copy one EU_plugin({...}) block and change it.
   fields: [key, label, type]   type: text, textarea, plans, pages
   run(settings, header) runs on every page while the plugin is on. */
window.EU_PLUGINS = [];
window.EU_plugin = function (p) { EU_PLUGINS.push(p); };

EU_plugin({
  id: 'pay', name: 'bKash / Nagad payments',
  description: 'Members pay to your number and send the Transaction ID. You approve it under Payments.',
  fields: [['bkash', 'Your bKash number', 'text'], ['nagad', 'Your Nagad number', 'text'], ['help', 'Instructions shown to the member', 'textarea']],
  run: function (s, header) {
    if (EU.isAdmin() || EU.premium) return;
    var a = EU_el('a', '', 'Upgrade'); a.href = EU.root + 'upgrade.html'; header.querySelector('.eu-nav').prepend(a);
  }
});

EU_plugin({
  id: 'notice', name: 'Announcement bar',
  description: 'A short message under the menu on every page.',
  fields: [['text', 'Message', 'text']],
  run: function (s, header) { if (s.text) header.appendChild(EU_el('div', 'eu-demo', s.text)); }
});

EU_plugin({
  id: 'chat', name: 'WhatsApp button',
  description: 'A floating button so visitors can message you.',
  fields: [['number', 'WhatsApp number with country code, e.g. 8801XXXXXXXXX', 'text']],
  run: function (s) {
    var n = String(s.number || '').replace(/\D/g, ''); if (!n) return;
    var a = EU_el('a', 'eu-chat', 'WhatsApp'); a.href = 'https://wa.me/' + n; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a);
  }
});
EU_plugin({
  id: 'exam_mode',
  name: 'Question viewer & timed exam',
  description: 'Adds View Question (PDF/HTML) and Take Exam modes with countdown timer and auto-submit.',
  fields: [
    ['question_url', 'Question PDF / HTML URL', 'text'],
    ['exam_url', 'Exam HTML URL (optional, defaults to question_url)', 'text'],
    ['default_timer_min', 'Default timer in minutes (if ?timer= not in URL)', 'text'],
    ['warning_sec', 'Warning threshold in seconds', 'text']
  ],
  run: function (s, header) {
    if (!/view\.html/i.test(location.pathname)) return;
    var qUrl = (s && s.question_url || '').trim();
    var eUrl = (s && s.exam_url || '').trim() || qUrl;
    if (!qUrl && !eUrl) return;

    var host = document.getElementById('host');
    if (!host) return;

    // Toolbar: View Question + Take Exam
    var bar = document.createElement('div');
    bar.id = 'eu-exam-bar';
    bar.style.cssText = 'display:flex;gap:8px;align-items:center;padding:10px 16px;background:#111827;color:#fff;position:sticky;top:0;z-index:999;';

    var btnView = document.createElement('button');
    btnView.type = 'button';
    btnView.textContent = 'View Question';
    btnView.style.cssText = 'padding:6px 12px;border:0;border-radius:6px;cursor:pointer;background:#374151;color:#fff;font-weight:600;';

    var btnExam = document.createElement('button');
    btnExam.type = 'button';
    btnExam.textContent = 'Take Exam';
    btnExam.style.cssText = 'padding:6px 12px;border:0;border-radius:6px;cursor:pointer;background:#2563eb;color:#fff;font-weight:600;';

    var timerEl = document.createElement('span');
    timerEl.id = 'eu-timer';
    timerEl.style.cssText = 'margin-left:auto;padding:4px 10px;border-radius:6px;background:#000;font-weight:700;display:none;';

    bar.append(btnView, btnExam, timerEl);
    host.prepend(bar);

    var frame = document.createElement('iframe');
    frame.style.cssText = 'display:block;width:100%;height:calc(100vh - 116px);border:0;background:#fff;';
    host.appendChild(frame);

    var interval = null;
    var warnAt = parseInt((s && s.warning_sec) || '60', 10);
    if (isNaN(warnAt) || warnAt < 0) warnAt = 60;

    function stopTimer() {
      if (interval) { clearInterval(interval); interval = null; }
    }

    function fmt(sec) {
      var m = Math.max(0, Math.floor(sec / 60));
      var r = Math.max(0, sec % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    }

    function openView() {
      stopTimer();
      timerEl.style.display = 'none';
      frame.src = qUrl;
    }

    function startExam() {
      stopTimer();
      frame.src = eUrl;

      var params = new URLSearchParams(location.search);
      var timerMin = parseInt(params.get('timer') || (s && s.default_timer_min) || '0', 10);
      if (!(timerMin > 0)) return;

      var remainingSec = timerMin * 60;
      timerEl.style.display = 'inline-block';
      timerEl.style.background = '#000';
      timerEl.textContent = fmt(remainingSec);

      interval = setInterval(function () {
        remainingSec--;
        timerEl.textContent = fmt(remainingSec);
        if (remainingSec <= warnAt) timerEl.style.background = '#b91c1c';

        if (remainingSec <= 0) {
          stopTimer();
          timerEl.textContent = "Time's up!";
          if (frame.contentWindow) {
            frame.contentWindow.postMessage({ eu: 'auto-submit' }, '*');
          }
        }
      }, 1000);
    }

    addEventListener('message', function (e) {
      var d = e.data;
      if (e.source === frame.contentWindow && d && d.eu === 'result') {
        stopTimer();
      }
    });

    btnView.addEventListener('click', openView);
    btnExam.addEventListener('click', startExam);

    // Default: show question first
    openView();
  }
});
