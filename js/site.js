/* Menu, footer and page protection for every page. */
(function () {
  var file = location.href.split(/[?#]/)[0].slice(EU.root.length) || 'index.html';
  var html = document.documentElement; html.classList.add('eu-wait');
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  window.EU_el = el;
  var dom = new Promise(function (ok) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ok); else ok(); });

  Promise.all([EU.ready, dom]).then(function () {
    var s = EU.settings, body = document.body;
    var key = file.indexOf('quizzes/') === 0 ? 'quiz' : file;
    var next = encodeURIComponent(file + location.search);
    var dm = /^quizzes\/day(\d+)\.htm$/.exec(file);
    if (dm && (s.hiddenDays || []).indexOf(+dm[1]) >= 0 && !EU.isAdmin()) { location.replace(EU.root + 'days.html'); return; }
    if (key === 'admin.html' && !EU.isAdmin()) { location.replace(EU.root + 'login.html?next=' + next); return; }
    if ((['account.html', 'exam.html', 'target.html', 'mistakes.html', 'upgrade.html'].indexOf(key) >= 0 || s.membersOnly.indexOf(key) >= 0) && !EU.user) { location.replace(EU.root + 'login.html?members=1&next=' + next); return; }

    var bar = el('div', 'eu-header'), inner = el('div', 'eu-bar');
    var brand = el('a', 'eu-brand'); brand.href = EU.root + 'index.html';
    var logo = /^(data:image\/|https:\/\/)/.test(s.logo || '') ? s.logo : EU.root + 'images/logo.svg';
    var mark = el('img'); mark.src = logo; mark.alt = ''; brand.append(mark, el('span', '', s.siteName));
    var icon = document.querySelector('link[rel="icon"]') || document.head.appendChild(el('link'));
    icon.rel = 'icon'; icon.href = logo;
    var touch = el('link'); touch.rel = 'apple-touch-icon'; touch.href = s.logo ? logo : EU.root + 'images/logo-180.png'; document.head.appendChild(touch);
    var bn = !s.noBangla && EU_lang() === 'bn';
    var lang = el('button', 'eu-lang', bn ? 'English' : 'বাংলা'); lang.type = 'button'; lang.lang = bn ? 'en' : 'bn';
    lang.hidden = !!s.noBangla;
    lang.onclick = function () { try { localStorage.setItem('eu_lang', bn ? 'en' : 'bn'); } catch (e) {} location.reload(); };
    var toggle = el('button', 'eu-toggle', 'Menu'); toggle.type = 'button'; toggle.setAttribute('aria-expanded', 'false');
    var nav = el('nav', 'eu-nav'); nav.setAttribute('aria-label', 'Main');
    var here = location.href;
    EU_theme(s);
    function link(title, href, cls) {
      var a = el('a', cls, title); a.href = EU.root + href;
      if (here.split('#')[0] === a.href || (href === file && !location.search)) a.setAttribute('aria-current', 'page');
      nav.appendChild(a); return a;
    }
    link('Home', 'index.html');
    var open = null;
    function close() { if (open) { open.classList.remove('eu-show'); open.firstChild.setAttribute('aria-expanded', 'false'); open = null; } }
    var groups = (s.menu && s.menu.length ? s.menu : EU_defaultMenu()).map(function (g) { return Object.assign({}, g); });
    /* always there, even if the admin saved a custom menu */
    var cats = s.examCats && s.examCats.length ? s.examCats : [{ id: 'math', name: 'Math' }, { id: 'ict', name: 'ICT' }];
    var pay = (s.plugins || {}).pay;
    groups.splice(0, 0, { title: 'Exams', footText: 'All subjects', footLink: 'exams.html', items: cats.slice(0, 8).map(function (c) {
      return { title: c.name + ' exam', desc: 'Daily exams by topic', link: 'exams.html?cat=' + encodeURIComponent(c.id) };
    }).concat([
      { title: 'Daily target exam', desc: 'Make an exam from your PDF or HTML', link: 'target.html' },
      { title: 'My mistakes', desc: 'Practise wrong answers again', link: 'mistakes.html' }]) });
    if (pay && pay.on) groups.push({ title: 'Buy course', footText: '', footLink: '', items: [
      { title: 'Courses', desc: 'Lessons in a set order', link: 'courses.html' }, { title: 'Pay with bKash, Nagad, Rocket', desc: 'Send money and submit the TrxID', link: 'upgrade.html' }] });
    var extra = EU.items.filter(function (i) { return i.kind === 'page'; }).map(function (i) { return { title: i.title, desc: '', link: 'view.html?id=' + i.id }; });
    if (extra.length) groups.push({ title: 'More', items: extra });
    groups.forEach(function (g) {
      var items = (g.items || []).filter(function (i) { return EU_href(i.link) && s.hiddenMenu.indexOf(i.link) < 0; });
      if (!items.length) return;
      var wrap = el('div', 'eu-drop'), top = el('button', 'eu-droptop', g.title), panel = el('div', 'eu-mega'), grid = el('div', 'eu-mega-grid');
      top.type = 'button'; top.setAttribute('aria-expanded', 'false');
      items.forEach(function (i) {
        var a = el('a', 'eu-item'); a.href = EU_href(i.link); a.append(el('b', '', i.title), el('small', '', i.desc));
        if (a.href === here) a.setAttribute('aria-current', 'page'); grid.appendChild(a);
      });
      panel.append(el('p', 'eu-mega-title', g.title), grid);
      if (g.footText && EU_href(g.footLink)) { var foot = el('a', 'eu-mega-foot', g.footText + ' \u203A'); foot.href = EU_href(g.footLink); panel.appendChild(foot); }
      top.onclick = function () { var was = open === wrap; close(); if (!was) { wrap.classList.add('eu-show'); top.setAttribute('aria-expanded', 'true'); open = wrap; } };
      wrap.append(top, panel); nav.appendChild(wrap);
    });
    if (pay && pay.on && (pay.plans || []).length) link('Pricing', 'upgrade.html');
    else if ((s.packages || []).length) link('Pricing', 'packages.html');
    document.addEventListener('click', function (e) { if (open && !open.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (EU.isAdmin()) link('Admin panel', 'admin.html', 'eu-account');
    if (EU.user) {
      link('My account', 'account.html', EU.isAdmin() ? '' : 'eu-account');
      var out = el('button', 'eu-logout', 'Log out'); out.type = 'button';
      out.onclick = async function () { await EU.logout(); location.href = EU.root + 'index.html'; }; nav.appendChild(out);
    } else { link('Log in', 'login.html', 'eu-account'); link('Register', 'login.html?register=1'); }
    toggle.onclick = function () { toggle.setAttribute('aria-expanded', String(bar.classList.toggle('eu-open'))); };
    inner.append(brand, lang, toggle, nav); bar.appendChild(inner);
    if (!EU.live) bar.appendChild(el('div', 'eu-demo', 'Demo mode: accounts and uploads are saved only in this browser.'));
    if (EU.error) bar.appendChild(el('div', 'eu-demo', 'Could not reach the database: ' + EU.error));
    if (s.notice) bar.appendChild(el('div', 'eu-notice', s.notice));
    body.prepend(bar);

    if (body.classList.contains('eu-page') || body.classList.contains('eu-legacy')) {
      var foot = el('div', 'eu-footer');
      foot.append(el('p', 'eu-footer-name', s.siteName), el('p', '', s.tagline));
      body.appendChild(foot);
    }
    var wa = String(s.whatsapp || '').replace(/\D/g, '');
    if (/^01\d{9}$/.test(wa)) wa = '88' + wa;
    if (wa.length >= 10) {
      var chat = el('a', 'eu-wa'); chat.href = 'https://wa.me/' + wa; chat.target = '_blank'; chat.rel = 'noopener'; chat.setAttribute('aria-label', 'Chat on WhatsApp');
      chat.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="#fff" d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 0-1z"/></svg><span>WhatsApp</span>';
      body.appendChild(chat);
    }
    if (bn && file !== 'admin.html' && file !== 'planner.html' && file.indexOf('view.html') !== 0) EU_translate(s.bn);
    html.style.setProperty('--eu-top', bar.offsetHeight + 'px');
    html.classList.remove('eu-wait');
    dispatchEvent(new Event('eu-ready'));
    EU_runPlugins(file);
    dispatchEvent(new Event('resize'));
  });
})();

/* JavaScript plugins added in Admin panel > Plugins. They are skipped on the admin panel,
   so a broken plugin can always be paused. Add ?noplugins to any address to switch them off. */
window.EU_runPlugins = function (file) {
  if (file.indexOf('admin.html') === 0 || /[?&]noplugins/.test(location.search)) return;
  setTimeout(function () {
    EU.contentRows('plugin:').forEach(function (row) {
      var p = row.data;
      if (!p.on) return;
      var site = {
        page: file, user: EU.user, isAdmin: EU.isAdmin(), settings: EU.settings, el: window.EU_el,
        addNotice: function (text) { var n = EU_el('div', 'eu-notice', text); var h = document.querySelector('.eu-header'); if (h) h.appendChild(n); return n; },
        addMenuLink: function (title, href) { var nav = document.querySelector('.eu-nav'); if (!nav) return null; var a = EU_el('a', '', title); a.href = href; nav.appendChild(a); return a; },
        addBox: function (title) { var box = EU_el('div', 'eu-panel eu-plugin'); if (title) box.appendChild(EU_el('h2', '', title)); var host = document.querySelector('.eu-wrap, .shell, main') || document.body; host.appendChild(box); return box; },
        load: function (key, fallback) { try { var v = localStorage.getItem('eu_pl_' + row.key + '_' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
        save: function (key, value) { try { localStorage.setItem('eu_pl_' + row.key + '_' + key, JSON.stringify(value)); } catch (e) {} }
      };
      var failed = function (e) { console.error('Plugin "' + p.name + '" failed:', e); };
      try { var r = new Function('site', p.code)(site); if (r && r.catch) r.catch(failed); } catch (e) { failed(e); }
    });
  }, 0);
};

/* Table of exam results, used by My account and the admin panel. */
window.EU_resultTable = function (table, list) {
  table.textContent = '';
  function row(cells, tag) { var tr = EU_el('tr'); cells.forEach(function (c) { var n = EU_el(tag || 'td'); n.textContent = c; tr.appendChild(n); }); table.appendChild(tr); }
  if (!list.length) return row(['No results yet.']);
  row(['Date', 'Exam', 'Score', 'Percent'], 'th');
  list.forEach(function (r) { row([new Date(r.taken_at).toLocaleString(), r.exam, r.score + ' / ' + r.total, Math.round(r.score / r.total * 100) + '%']); });
};

/* Menu pages in the admin's chosen order. */
window.EU_menu = function (order) {
  var pos = function (p) { var i = (order || []).indexOf(p.file); return i < 0 ? 999 : i; };
  return window.EU_CONFIG.pages.slice().sort(function (a, b) { return pos(a) - pos(b); });
};
/* Home page sections: built-in defaults merged with the admin's changes. */
window.EU_halls = function (saved) {
  var def = [
    ['stories', 'The library', 'Read stories and meet new words inside them, so they stay with you.', 'Read stories', 'images/ancient-library.jpg'],
    ['days', 'A hundred days', 'One vocabulary test a day, with your score and an explanation for every answer.', 'Choose a day', 'images/ancient-scrolls.jpg'],
    ['barrons', "Barron's 333", 'Synonyms, antonyms and fill-in-the-gap questions. Set your own length and timer.', 'Start an exam', 'images/greek-philosophy.jpg'],
    ['wordsmart', 'Word Smart', '1,800 questions, word to meaning and meaning to word, with instant feedback.', 'Start a quiz', 'images/ancient-map.jpg'],
    ['planner', 'The candle hour', "Plan today's topics, time your study and send finished work to revision.", 'Open the planner', 'images/alo.jpg']
  ].map(function (d) { return { id: d[0], name: d[1], title: d[1], text: d[2], button: d[3], original: d[4], image: '', hidden: false }; });
  var out = [];
  (saved || []).forEach(function (s) { var d = def.filter(function (x) { return x.id === s.id; })[0]; if (d) out.push(Object.assign({}, d, s)); });
  return out.concat(def.filter(function (d) { return !out.some(function (o) { return o.id === d.id; }); }));
};

/* ---------- English / Bangla ---------- */
window.EU_BN = `Home=হোম
Stories=গল্প
Daily quiz=দৈনিক কুইজ
Exams=পরীক্ষা
All subjects ›=সব বিষয় ›
Math exam=গণিত পরীক্ষা
ICT exam=আইসিটি পরীক্ষা
English exam=ইংরেজি পরীক্ষা
Bangla exam=বাংলা পরীক্ষা
General Knowledge exam=সাধারণ জ্ঞান পরীক্ষা
Daily exams by topic=বিষয়ভিত্তিক দৈনিক পরীক্ষা
Daily target exam=দৈনিক লক্ষ্য পরীক্ষা
Make an exam from your PDF or HTML=আপনার PDF বা HTML থেকে পরীক্ষা
My mistakes=আমার ভুল উত্তর
Practise wrong answers again=ভুল প্রশ্নগুলো আবার দিন
Buy course=কোর্স কিনুন
Flashcards=ফ্ল্যাশকার্ড
Practise=অনুশীলন
Learn=শিখুন
Plan=পরিকল্পনা
More=আরও
Courses=কোর্স
Pricing=মূল্য
My progress=আমার অগ্রগতি
See all daily quizzes ›=সব দৈনিক কুইজ ›
See all courses ›=সব কোর্স ›
One vocabulary test for each day=প্রতিদিনের একটি শব্দ পরীক্ষা
Synonyms, antonyms and gaps=সমার্থক, বিপরীত ও শূন্যস্থান
1,800 questions with instant feedback=১,৮০০ প্রশ্ন, সঙ্গে সঙ্গে ফল
Short drills with explanations=ব্যাখ্যাসহ ছোট অনুশীলনী
Lessons in a set order=ক্রমানুসারে পাঠ
Read and meet new words=পড়ুন, নতুন শব্দ শিখুন
Main words and your own words=মূল শব্দ ও আপনার শব্দ
Plan topics and time your study=পড়া সাজান, সময় মাপুন
Daily target and results=দৈনিক লক্ষ্য ও ফলাফল
No courses yet.=এখনও কোনো কোর্স নেই।
No packages yet.=এখনও কোনো প্যাকেজ নেই।
Contact us=যোগাযোগ করুন
Grammar=ব্যাকরণ
Planner=পরিকল্পনা
Menu=মেনু
Log in=লগ ইন
Log out=লগ আউট
Register=নিবন্ধন
Admin panel=অ্যাডমিন প্যানেল
My account=আমার অ্যাকাউন্ট
A quiet hall for words, stories and daily practice.=শব্দ, গল্প আর প্রতিদিনের অনুশীলনের এক শান্ত আঙিনা।
Learn. Remember. Improve.=শিখুন। মনে রাখুন। এগিয়ে যান।
Search=খুঁজুন
Search practice=কী অনুশীলন করবেন?
Latest daily quiz=সর্বশেষ দৈনিক কুইজ
Choose what to practise=কী অনুশীলন করবেন বেছে নিন
The library=গ্রন্থাগার
Read stories and meet new words inside them, so they stay with you.=গল্প পড়ুন আর গল্পের ভেতরেই নতুন শব্দ শিখুন, যাতে মনে থাকে।
Read stories=গল্প পড়ুন
A hundred days=একশ দিন
One vocabulary test a day, with your score and an explanation for every answer.=প্রতিদিন একটি শব্দভাণ্ডার পরীক্ষা, স্কোর ও প্রতিটি উত্তরের ব্যাখ্যাসহ।
Choose a day=দিন বেছে নিন
Synonyms, antonyms and fill-in-the-gap questions. Set your own length and timer.=সমার্থক, বিপরীত শব্দ ও শূন্যস্থান পূরণ। প্রশ্নের সংখ্যা ও সময় নিজে ঠিক করুন।
Start an exam=পরীক্ষা শুরু করুন
1,800 questions, word to meaning and meaning to word, with instant feedback.=১,৮০০ প্রশ্ন: শব্দ থেকে অর্থ ও অর্থ থেকে শব্দ, সঙ্গে সঙ্গে ফলাফল।
Start a quiz=কুইজ শুরু করুন
The candle hour=প্রদীপ প্রহর
Plan today's topics, time your study and send finished work to revision.=আজকের পড়া সাজান, সময় মাপুন আর শেষ করা পড়া রিভিশনে পাঠান।
Open the planner=পরিকল্পনা খুলুন
How it works=যেভাবে কাজ করে
1. Register free=১. বিনামূল্যে নিবন্ধন
Choose a user name and password.=একটি ইউজার নেম ও পাসওয়ার্ড বেছে নিন।
2. Practise daily=২. প্রতিদিন অনুশীলন
Take quizzes, read stories and study flashcards.=কুইজ দিন, গল্প পড়ুন আর ফ্ল্যাশকার্ড দেখুন।
3. Track your progress=৩. অগ্রগতি দেখুন
See your results and reach your daily target.=ফলাফল দেখুন আর দৈনিক লক্ষ্য পূরণ করুন।
Also here=আরও আছে
Register free=বিনামূল্যে নিবন্ধন
Take exams, make your own flashcards and routine=পরীক্ষা দিন, নিজের ফ্ল্যাশকার্ড ও রুটিন বানান
User name=ইউজার নেম
Password=পাসওয়ার্ড
Your name=আপনার নাম
User name (letters, numbers or _)=ইউজার নেম (ইংরেজি অক্ষর, সংখ্যা বা _)
Password (8 characters or more)=পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
Create free account=অ্যাকাউন্ট খুলুন
Forgot password?=পাসওয়ার্ড ভুলে গেছেন?
Contact the admin and tell them your user name. The admin will give you a new password. Then log in and change it in My account.=অ্যাডমিনকে আপনার ইউজার নেম জানান। অ্যাডমিন নতুন পাসওয়ার্ড দেবেন। লগ ইন করে 'আমার অ্যাকাউন্ট' থেকে সেটি বদলে নিন।
New here? Register free=নতুন? নিবন্ধন করুন
I already have an account=আমার অ্যাকাউন্ট আছে
Exams and the planner are for registered members. Registration is free.=পরীক্ষা ও পরিকল্পনা নিবন্ধিত সদস্যদের জন্য। নিবন্ধন বিনামূল্যে।
User name or password is wrong.=ইউজার নেম বা পাসওয়ার্ড ভুল।
That user name is taken. Choose another.=এই ইউজার নেম আগেই নেওয়া হয়েছে। অন্যটি বেছে নিন।
This account is blocked. Contact the admin.=এই অ্যাকাউন্ট বন্ধ করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।
Three short drills. Pick one, answer, and read why.=তিনটি ছোট অনুশীলনী। একটি বেছে উত্তর দিন আর কারণ পড়ুন।
Check answers=উত্তর যাচাই করুন
One vocabulary test for each of 100 days.=১০০ দিনের প্রতিদিনের জন্য একটি শব্দভাণ্ডার পরীক্ষা।
Ready now=এখন পাওয়া যাচ্ছে
All 100=সব ১০০টি
All 60=সব ৬০টি
Dashed boxes have no file yet.=ড্যাশ দেওয়া ঘরে এখনও কিছু যোগ হয়নি।
Day=দিন
Story=গল্প
Start quiz=কুইজ দিন
Read PDF=পিডিএফ পড়ুন
Not yet=এখনও নেই
Sixty stories to read as PDF. Each opens in a new tab.=পিডিএফে পড়ার জন্য ষাটটি গল্প। প্রতিটি নতুন ট্যাবে খোলে।
Set up your exam=পরীক্ষা সাজান
Choose the number of questions, timer, and question order. Each question accepts only one answer.=প্রশ্নের সংখ্যা, সময় ও ক্রম বেছে নিন। প্রতিটি প্রশ্নের উত্তর একটিই।
Number of questions=প্রশ্নের সংখ্যা
Time limit=সময়সীমা
No time limit=সময়সীমা নেই
Question order=প্রশ্নের ক্রম
Sequential (original order)=ধারাবাহিক
Shuffle questions=এলোমেলো
Candidate name (optional)=পরীক্ষার্থীর নাম (ঐচ্ছিক)
Start Exam=পরীক্ষা শুরু
Previous=আগের
Next=পরের
Submit Exam=জমা দিন
Exam Result=পরীক্ষার ফলাফল
Print / Save Result=ফলাফল প্রিন্ট / সেভ
Start New Exam=নতুন পরীক্ষা
Question set=প্রশ্নের ধরন
Questions per quiz=প্রতি কুইজে প্রশ্ন
Book order=বইয়ের ক্রম
Finish quiz=কুইজ শেষ করুন
Quiz results=কুইজের ফলাফল
Review answers=উত্তর দেখুন
Start another quiz=আরেকটি কুইজ
● Main words=● মূল শব্দ
○ Main words=○ মূল শব্দ
● My words=● আমার শব্দ
○ My words=○ আমার শব্দ
+ Add my own flashcard=+ নিজের ফ্ল্যাশকার্ড যোগ করুন
Voice:=কণ্ঠ:
Search word...=শব্দ খুঁজুন...
Your exams, flashcards and daily routine.=আপনার পরীক্ষা, ফ্ল্যাশকার্ড ও দৈনিক রুটিন।
Barron's exam=Barron's পরীক্ষা
Word Smart exam=Word Smart পরীক্ষা
My details=আমার তথ্য
Name=নাম
Save details=তথ্য সেভ করুন
Daily target=দৈনিক লক্ষ্য
Questions to answer each day=প্রতিদিন কয়টি প্রশ্নের উত্তর দেবেন
Save target=লক্ষ্য সেভ করুন
Set a target to track your day.=প্রতিদিনের অগ্রগতি দেখতে লক্ষ্য ঠিক করুন।
My results=আমার ফলাফল
No results yet.=এখনও কোনো ফলাফল নেই।
Date=তারিখ
Exam=পরীক্ষা
Score=স্কোর
Percent=শতাংশ
Change password=পাসওয়ার্ড বদলান
New password (8 characters or more)=নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
Password changed.=পাসওয়ার্ড বদলানো হয়েছে।
Saved.=সেভ হয়েছে।
My flashcards=আমার ফ্ল্যাশকার্ড
Only you see these.=এগুলো শুধু আপনি দেখতে পান।
Study them=পড়ুন
Word=শব্দ
Meaning=অর্থ
Synonym=সমার্থক শব্দ
Antonym=বিপরীত শব্দ
Example sentence=উদাহরণ বাক্য
Picture (optional)=ছবি (ঐচ্ছিক)
Add flashcard=ফ্ল্যাশকার্ড যোগ করুন
Delete=মুছুন
No cards yet.=এখনও কোনো কার্ড নেই।
My routine=আমার রুটিন
Your routine is empty. Add your first time slot.=রুটিন খালি। প্রথম সময়টি যোগ করুন।
From=থেকে
To=পর্যন্ত
What you will do=কী করবেন
Fixed (class, job)=নির্দিষ্ট (ক্লাস, চাকরি)
Add to routine=রুটিনে যোগ করুন
Remove=সরান
📘 Barron's GRE Vocabulary Quiz=📘 Barron's GRE শব্দভাণ্ডার কুইজ
666 multiple-choice questions • Synonyms • Antonyms • Fill in the Gaps=৬৬৬টি বহুনির্বাচনী প্রশ্ন • সমার্থক • বিপরীত • শূন্যস্থান পূরণ
Word Smart — 1800 MCQ Quiz=Word Smart — ১৮০০ প্রশ্নের কুইজ
Vocabulary practice • Instant feedback • Score and answer review=শব্দভাণ্ডার অনুশীলন • সঙ্গে সঙ্গে ফলাফল • স্কোর ও উত্তর পর্যালোচনা
666 (All questions)=৬৬৬ (সব প্রশ্ন)`;
window.EU_lang = function () { try { return localStorage.getItem('eu_lang') === 'bn' ? 'bn' : 'en'; } catch (e) { return 'en'; } };
/* Replaces known English words on the page. Exam questions, flashcard words and the admin panel stay as they are.
   extra: the admin's own "English = Bangla" lines from Site settings. */
window.EU_translate = function (extra) {
  var map = new Map();
  (window.EU_BN + '\n' + (extra || '')).split('\n').forEach(function (line) {
    var i = line.indexOf('='); if (i > 0 && line.slice(i + 1).trim()) map.set(line.slice(0, i).trim(), line.slice(i + 1).trim());
  });
  var skip = 'script,style,textarea,#card,#side,#tabs,datalist,option:not([value])';
  function num(s) { return s.replace(/\d/g, function (d) { return '\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF'[d]; }); }
  function tr(s) {
    var t = s.trim(), m, out = map.get(t);
    if (!out && (m = /^Welcome, (.+)$/.exec(t))) out = '\u09B8\u09CD\u09AC\u09BE\u0997\u09A4\u09AE, ' + m[1];
    if (!out && (m = /^Today: (\d+) of (\d+) questions\.( Target reached\.)?$/.exec(t))) out = 'আজ: ' + num(m[2]) + 'টির মধ্যে ' + num(m[1]) + 'টি প্রশ্ন।' + (m[3] ? ' লক্ষ্য পূরণ হয়েছে।' : '');
    return out ? s.replace(t, function () { return out; }) : s;
  }
  function text(n) { var p = n.parentElement; if (!p || p.closest(skip)) return; var v = tr(n.data); if (v !== n.data) n.data = v; }
  function walk(n) {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1) return;
    if (n.placeholder) n.placeholder = tr(n.placeholder);
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  document.documentElement.lang = 'bn';
  walk(document.body);
  new MutationObserver(function (list) {
    list.forEach(function (m) { if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
};

/* ---------- menu, themes ---------- */
window.EU_THEMES = [
  { id: 'green', title: 'Green', accent: '#17734a', dark: '#0f2b1d' },
  { id: 'blue', title: 'Ocean blue', accent: '#1f5fbf', dark: '#10213f' },
  { id: 'purple', title: 'Purple', accent: '#6b3fa0', dark: '#241438' },
  { id: 'maroon', title: 'Maroon', accent: '#9c2f3f', dark: '#2c1015' }
];
window.EU_theme = function (s) {
  var t = window.EU_THEMES.concat(s.themes || []).filter(function (x) { return x.id === s.theme; })[0];
  if (!t || !/^#[0-9a-f]{6}$/i.test(t.accent) || !/^#[0-9a-f]{6}$/i.test(t.dark)) return;
  var st = document.documentElement.style;
  st.setProperty('--gold', t.accent); st.setProperty('--gold-hi', t.accent); st.setProperty('--lapis', t.dark); st.setProperty('--lapis-2', t.dark);
};
window.EU_defaultMenu = function () {
  var i = function (title, desc, link) { return { title: title, desc: desc, link: link }; };
  return [
    { title: 'Practise', footText: 'See all daily quizzes', footLink: 'days.html', items: [
      i('Daily quiz', 'One vocabulary test for each day', 'days.html'), i("Barron's 333", 'Synonyms, antonyms and gaps', 'barrons.html'),
      i('Word Smart', '1,800 questions with instant feedback', 'wordsmart.html'), i('Grammar', 'Short drills with explanations', 'grammar.html')] },
    { title: 'Learn', footText: 'See all courses', footLink: 'courses.html', items: [
      i('Courses', 'Lessons in a set order', 'courses.html'), i('Stories', 'Read and meet new words', 'stories.html'),
      i('Flashcards', 'Main words and your own words', 'vocabulary_flashcards_final.html')] },
    { title: 'Plan', footText: '', footLink: '', items: [
      i('Planner', 'Plan topics and time your study', 'planner.html'), i('My progress', 'Daily target and results', 'account.html')] }
  ];
};
window.EU_href = function (link) {
  link = String(link || '').trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(link)) return link;
  return /^[\w\-./]+\.html?([?#].*)?$/i.test(link) ? EU.root + link : '';
};
