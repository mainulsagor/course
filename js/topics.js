/* Study topics, shared by the planner and the daily target exam. */
(function () {
  var START = '2027-01-02';   // the first study day; change this to move the whole schedule
  var FIRST = '2026-12-29';   // first date written in the list below
var RAW = [
  ['t0-0','Math','Number Properties','2026-12-29','9:30 AM–12:30 PM','19, 22 Nov','2 Jan'],
  ['t0-1','Math','Fraction','2026-12-30','9:30 AM–12:30 PM','24 Nov','2 Jan'],
  ['t0-2','Math','Average','2026-12-31','9:30 AM–12:30 PM','–','3 Jan'],
  ['t0-3','Math','LCM and HCF','2027-01-01','9:30 AM–12:30 PM','17 Dec','3 Jan'],
  ['t0-4','Math','Percentage','2027-01-02','9:30 AM–12:30 PM','30 Nov, 3, 6 Dec','4 Jan'],
  ['t0-5','Math','Profit and Loss','2027-01-03','9:30 AM–12:30 PM','8, 10, 12 Dec','5 Jan'],
  ['t0-6','Math','Simple and Compound Interest','2027-01-04','9:30 AM–12:30 PM','14, 15 Dec','6 Jan'],
  ['t0-7','Math','Ratio and Proportion','2027-01-05','9:30 AM–12:30 PM','31 Dec','7 Jan'],
  ['t0-8','Math','Mixture and Alligation','2027-01-06','9:30 AM–12:30 PM','2 Jan','7 Jan'],
  ['t0-9','Math','Unitary Method','2027-01-07','9:30 AM–12:30 PM','19 Dec','9 Jan'],
  ['t0-10','Math','Pipe and Cistern','2027-01-08','9:30 AM–12:30 PM','20 Dec','9 Jan'],
  ['t0-11','Math','Speed, Time and Distance','2027-01-09','9:30 AM–12:30 PM','22 Dec','–'],
  ['t0-12','Math','Train and Speed','2027-01-10','9:30 AM–12:30 PM','27 Dec','10 Jan'],
  ['t0-13','Math','Boat and Stream','2027-01-11','9:30 AM–12:30 PM','29 Dec','10 Jan'],
  ['t0-14','Math','Age','2027-01-12','9:30 AM–12:30 PM','9 Jan','11 Jan'],
  ['t0-15','Math','Partnership','2027-01-13','9:30 AM–12:30 PM','12 Jan','11 Jan'],
  ['t0-16','Math','Algebra','2027-01-14','9:30 AM–12:30 PM','14 Jan','14 Jan'],
  ['t0-17','Math','Set, Function and Venn Diagram','2027-01-15','9:30 AM–12:30 PM','16 Jan','14 Jan'],
  ['t0-18','Math','Equation','2027-01-16','9:30 AM–12:30 PM','26 Jan','16 Jan'],
  ['t0-19','Math','Inequality','2027-01-17','9:30 AM–12:30 PM','28 Jan','16 Jan'],
  ['t0-20','Math','Exponent and Logarithm','2027-01-18','9:30 AM–12:30 PM','19, 21 Jan','17 Jan'],
  ['t0-21','Math','Series','2027-01-19','9:30 AM–12:30 PM','23 Jan','–'],
  ['t0-22','Math','Permutation and Combination','2027-01-20','9:30 AM–12:30 PM','30 Jan, 2 Feb','18 Jan'],
  ['t0-23','Math','Probability','2027-01-21','9:30 AM–12:30 PM','4 Feb','19 Jan'],
  ['t0-24','Math','Line, Angle and Triangle','2027-01-22','9:30 AM–12:30 PM','6, 9 Feb','20 Jan'],
  ['t0-25','Math','Quadrilateral','2027-01-23','9:30 AM–12:30 PM','11 Feb','21 Jan'],
  ['t0-26','Math','Circle','2027-01-24','9:30 AM–12:30 PM','16 Feb','21 Jan'],
  ['t0-27','Math','Solid Geometry and Mensuration','2027-01-25','9:30 AM–12:30 PM','18 Feb','24, 25, 26 Jan'],
  ['t0-28','Math','Trigonometry','2027-01-26','9:30 AM–12:30 PM','20 Feb','23 Jan'],
  ['t0-29','Math','Coordinate Geometry','2027-01-27','9:30 AM–12:30 PM','23 Feb','23 Jan'],
  ['t0-30','Math','Matrices','2027-01-28','9:30 AM–12:30 PM','25 Feb','–'],
  ['t0-31','Math','Math Lecture 40','2027-01-29','9:30 AM–12:30 PM','27 Feb','–'],
  ['t1-0','English Grammar','Parts of Speech','2026-12-29','1:30–2:45 PM','18 Nov','6 Feb'],
  ['t1-1','English Grammar','Article, Determiner, Number, Gender','2026-12-30','1:30–2:45 PM','21 Nov','7 Feb'],
  ['t1-2','English Grammar','Preposition','2026-12-31','1:30–2:45 PM','23, 25 Nov','8 Feb'],
  ['t1-3','English Grammar','Tense and Conditional Sentence','2027-01-01','1:30–2:45 PM','28, 29 Nov','9 Feb'],
  ['t1-4','English Grammar','Voice','2027-01-02','1:30–2:45 PM','1 Dec','13 Feb'],
  ['t1-5','English Grammar','Phrase and Clause','2027-01-03','1:30–2:45 PM','–','14 Feb'],
  ['t1-6','English Grammar','Sentence and Transformation','2027-01-04','1:30–2:45 PM','5, 7 Dec','15, 16 Feb'],
  ['t1-7','English Grammar','Subject-Verb Agreement','2027-01-05','1:30–2:45 PM','9 Dec','17 Feb'],
  ['t1-8','English Grammar','Narration','2027-01-06','1:30–2:45 PM','13 Dec','18 Feb'],
  ['t1-9','English Grammar','Change of Degree, Tag Question','2027-01-07','1:30–2:45 PM','16 Dec','20 Feb'],
  ['t1-10','English Grammar','Right Forms of Verb','2027-01-08','1:30–2:45 PM','21 Dec','21 Feb'],
  ['t1-11','English Grammar','Correction and Pin Point Error','2027-01-09','1:30–2:45 PM','23, 25, 26 Dec','22, 23, 25 Feb'],
  ['t2-0','English Literature','English Literature 01','2026-12-29','5:00–6:30 PM','28 Dec','–'],
  ['t2-1','English Literature','English Literature 02','2026-12-30','5:00–6:30 PM','30 Dec','–'],
  ['t2-2','English Literature','English Literature 03','2027-01-01','5:00–6:30 PM','1 Jan','–'],
  ['t2-3','English Literature','English Literature 04','2027-01-04','5:00–6:30 PM','4 Jan','–'],
  ['t3-0','Vocabulary','How to learn vocabulary','2026-12-29','5:15–6:45 AM','23 Nov','–'],
  ['t3-1','Vocabulary','Learning vocabulary through reading','2026-12-30','5:15–6:45 AM','25 Nov','–'],
  ['t3-2','Vocabulary','GRE high-frequency words','2026-12-31','5:15–6:45 AM','28 Nov, 2 Dec','–'],
  ['t3-3','Vocabulary','One-word Substitution','2027-01-01','5:15–6:45 AM','6 Dec','–'],
  ['t3-4','Vocabulary','Analogy','2027-01-02','5:15–6:45 AM','10, 12 Dec','–'],
  ['t3-5','Vocabulary','Phrases and Idioms','2027-01-03','5:15–6:45 AM','14, 16 Dec','–'],
  ['t3-6','Vocabulary','Phrasal Verbs','2027-01-04','5:15–6:45 AM','17, 19 Dec','–'],
  ['t3-7','Vocabulary','Sentence Completion','2027-01-05','5:15–6:45 AM','20 Dec','–'],
  ['t3-8','Vocabulary','GRE 333 words','2027-01-06','5:15–6:45 AM','–','–'],
  ['t3-9','Vocabulary','Live MCQ 332 words','2027-01-09','5:15–6:45 AM','–','–'],
  ['t3-10','Vocabulary','Masters 300 words','2027-01-12','5:15–6:45 AM','–','–'],
  ['t3-11','Vocabulary','Vocabulary Sheets 1–30','2027-01-15','5:15–6:45 AM','–','–'],
  ['t3-12','Vocabulary','Vocabulary Sheets 31–60','2027-01-21','5:15–6:45 AM','–','–'],
  ['t3-13','Vocabulary','Idioms A–Z','2027-01-27','5:15–6:45 AM','–','–'],
  ['t3-14','Vocabulary','Spelling A–Z','2027-01-29','5:15–6:45 AM','–','–'],
  ['t3-15','Vocabulary','Alokbortita 1–900','2027-01-31','5:15–6:45 AM','–','–'],
  ['t3-16','Vocabulary','Alokbortita 901–1800+','2027-02-06','5:15–6:45 AM','–','–'],
  ['t4-0','English Writing','ABC of Written English','2027-01-11','9:45–10:45 PM','11 Jan','–'],
  ['t4-1','English Writing','Sentences with Non-finite','2027-01-15','9:45–10:45 PM','15 Jan','–'],
  ['t4-2','English Writing','Phrase, Clause and Sentence 1–5','2027-01-18','9:45–10:45 PM','18 Jan–1 Feb','–'],
  ['t4-3','English Writing','Essay and Focus Writing','2027-01-23','9:45–10:45 PM','5, 8, 12 Feb','4 Jan–1 Feb'],
  ['t4-4','English Writing','Passage Solving','2027-01-30','9:45–10:45 PM','16, 19 Feb','–'],
  ['t4-5','English Writing','Summary and Precis','2027-02-03','9:45–10:45 PM','22, 26 Feb','–'],
  ['t4-6','English Writing','Argumentative Essay','2027-02-07','9:45–10:45 PM','5, 15, 19 Mar','8, 13, 15 Feb'],
  ['t4-7','English Writing','Translation','2027-02-11','9:45–10:45 PM','22 Mar–2 Apr','4, 21–24 Feb'],
  ['t5-0','Bangla Grammar','শব্দের শ্রেণিবিভাগ','2027-01-10','1:30–2:45 PM','8, 11 Jan','14 Jan'],
  ['t5-1','Bangla Grammar','ধ্বনি ও বর্ণ','2027-01-11','1:30–2:45 PM','13 Jan','17 Jan'],
  ['t5-2','Bangla Grammar','ধ্বনি পরিবর্তন','2027-01-12','1:30–2:45 PM','15 Jan','17 Jan'],
  ['t5-3','Bangla Grammar','সন্ধি','2027-01-13','1:30–2:45 PM','18 Jan','19 Jan'],
  ['t5-4','Bangla Grammar','প্রকৃতি ও প্রত্যয়','2027-01-14','1:30–2:45 PM','20, 22 Jan','20 Jan'],
  ['t5-5','Bangla Grammar','সমাস','2027-01-15','1:30–2:45 PM','25, 27 Jan','23 Jan'],
  ['t5-6','Bangla Grammar','কারক','2027-01-16','1:30–2:45 PM','29 Jan','24 Jan'],
  ['t5-7','Bangla Grammar','পদ প্রকরণ','2027-01-17','1:30–2:45 PM','1 Feb','24 Jan'],
  ['t5-8','Bangla Grammar','বাক্য প্রকরণ','2027-01-18','1:30–2:45 PM','3 Feb','26 Jan'],
  ['t5-9','Bangla Grammar','বানান ও বাক্য শুদ্ধি','2027-01-19','1:30–2:45 PM','5 Feb','26 Jan'],
  ['t5-10','Bangla Grammar','উপসর্গ ও প্রায় সমোচ্চারিত ভিন্নার্থক শব্দ','2027-01-20','1:30–2:45 PM','8 Feb','31 Jan'],
  ['t5-11','Bangla Grammar','সমার্থক, বিপরীত শব্দ, এককথায় প্রকাশ','2027-01-21','1:30–2:45 PM','10 Feb','2 Feb'],
  ['t5-12','Bangla Grammar','বাগধারা ও প্রবাদ প্রবচন','2027-01-22','1:30–2:45 PM','12 Feb','3 Feb'],
  ['t6-0','Bangla Literature','প্রাচীন যুগ: চর্যাপদ','2027-01-05','5:00–6:30 PM','17 Feb','6 Feb'],
  ['t6-1','Bangla Literature','মধ্যযুগ: শ্রীকৃষ্ণকীর্তন, বৈষ্ণব পদাবলি','2027-01-06','5:00–6:30 PM','19, 22 Feb','6 Feb'],
  ['t6-2','Bangla Literature','মধ্যযুগ: মঙ্গলকাব্য, অনুবাদ সাহিত্য, প্রণয়োপাখ্যান','2027-01-07','5:00–6:30 PM','19, 22 Feb','6 Feb'],
  ['t6-3','Bangla Literature','আধুনিক যুগ ০১','2027-01-08','5:00–6:30 PM','24 Feb','7 Feb'],
  ['t6-4','Bangla Literature','আধুনিক যুগ ০২','2027-01-09','5:00–6:30 PM','26 Feb','9 Feb'],
  ['t6-5','Bangla Literature','আধুনিক যুগ ০৩–০৫','2027-01-10','5:00–6:30 PM','3, 5, 7 Mar','–'],
  ['t6-6','Bangla Literature','ফোর্ট উইলিয়াম কলেজ, বিদ্যাসাগর','2027-01-11','5:00–6:30 PM','–','–'],
  ['t6-7','Bangla Literature','বঙ্কিমচন্দ্র','2027-01-12','5:00–6:30 PM','–','–'],
  ['t6-8','Bangla Literature','মাইকেল মধুসূদন দত্ত','2027-01-13','5:00–6:30 PM','–','–'],
  ['t6-9','Bangla Literature','মীর মশাররফ হোসেন','2027-01-14','5:00–6:30 PM','–','–'],
  ['t6-10','Bangla Literature','রবীন্দ্রনাথ ঠাকুর','2027-01-15','5:00–6:30 PM','–','–'],
  ['t6-11','Bangla Literature','শরৎচন্দ্র','2027-01-16','5:00–6:30 PM','–','–'],
  ['t6-12','Bangla Literature','কাজী নজরুল ইসলাম','2027-01-17','5:00–6:30 PM','–','–'],
  ['t6-13','Bangla Literature','জীবনানন্দ দাশ ও পঞ্চপাণ্ডব','2027-01-18','5:00–6:30 PM','–','–'],
  ['t6-14','Bangla Literature','জসীমউদ্‌দীন','2027-01-19','5:00–6:30 PM','–','–'],
  ['t6-15','Bangla Literature','বেগম রোকেয়া','2027-01-20','5:00–6:30 PM','–','–'],
  ['t6-16','Bangla Literature','ভাষা আন্দোলন ও মুক্তিযুদ্ধভিত্তিক সাহিত্য','2027-01-21','5:00–6:30 PM','–','–'],
  ['t6-17','Bangla Literature','পত্রিকা, ছদ্মনাম ও উপাধি','2027-01-22','5:00–6:30 PM','–','–'],
  ['t7-0','Analytical Ability','Number and Letter Series, Coding-Decoding','2027-01-30','9:30 AM–12:30 PM','–','–'],
  ['t7-1','Analytical Ability','Blood Relation, Direction, Ranking','2027-01-31','9:30 AM–12:30 PM','–','–'],
  ['t7-2','Analytical Ability','Data Sufficiency 1–5','2027-02-01','9:30 AM–12:30 PM','4–22 Mar','14–24 Feb'],
  ['t7-3','Analytical Ability','Analytical Puzzle 1–2','2027-02-02','9:30 AM–12:30 PM','2, 7 Apr','18, 22 Feb'],
  ['t7-4','Analytical Ability','Critical Reasoning 1–3','2027-02-03','9:30 AM–12:30 PM','24, 26, 29 Mar','25 Feb–2 Mar'],
  ['t7-5','Analytical Ability','Quantitative Comparison','2027-02-04','9:30 AM–12:30 PM','31 Mar','1 Mar'],
  ['t7-6','Analytical Ability','IQ','2027-02-05','9:30 AM–12:30 PM','9 Apr','2 Mar'],
  ['t8-0','ICT','Computer Components, Memory, Input/Output','2027-01-23','5:00–6:30 PM','18 Mar','30 Jan'],
  ['t8-1','ICT','Software, Computer Storage','2027-01-24','5:00–6:30 PM','20 Mar','31 Jan'],
  ['t8-2','ICT','Database Management System','2027-01-25','5:00–6:30 PM','23 Mar','1 Feb'],
  ['t8-3','ICT','Number System','2027-01-26','5:00–6:30 PM','27 Mar','1 Feb'],
  ['t8-4','ICT','Data Communication and Networks','2027-01-27','5:00–6:30 PM','25, 30 Mar','2 Feb'],
  ['t8-5','ICT','Programming','2027-01-28','5:00–6:30 PM','30 Mar','3 Feb'],
  ['t8-6','ICT','Website, Cloud Computing','2027-01-29','5:00–6:30 PM','1 Apr','3 Feb'],
  ['t8-7','ICT','Malware and Security','2027-01-30','5:00–6:30 PM','1 Apr','4 Feb'],
  ['t8-8','ICT','Tech Giants, E-commerce, Social Media, AI','2027-01-31','5:00–6:30 PM','3 Apr','4 Feb'],
  ['t9-0','General Knowledge','International Organizations 1–3','2027-02-01','5:00–6:30 PM','8, 14, 15 Apr','–'],
  ['t9-1','General Knowledge','Continents 1–3','2027-02-02','5:00–6:30 PM','16–19 Apr','–'],
  ['t9-2','General Knowledge','Environment','2027-02-03','5:00–6:30 PM','20 Apr','–'],
  ['t9-3','General Knowledge','History of Bangladesh 1–3','2027-02-04','5:00–6:30 PM','21–23 Apr','–'],
  ['t9-4','General Knowledge','Economy of Bangladesh','2027-02-05','5:00–6:30 PM','24 Apr','–'],
  ['t9-5','General Knowledge','Trade of Bangladesh','2027-02-06','5:00–6:30 PM','26 Apr','–'],
  ['t9-6','General Knowledge','Science','2027-02-07','5:00–6:30 PM','27 Apr','–'],
  ['t9-7','General Knowledge','Current Affairs (সাম্প্রতিক)','2027-02-08','9:45–10:45 PM','–','–'],
  ['t10-0','Finance and Banking','Basics of Finance','2027-01-02','5:00–6:30 PM','9 Apr','2 Jan'],
  ['t10-1','Finance and Banking','Financial Instruments and Markets','2027-01-03','5:00–6:30 PM','16 Apr','3 Jan'],
  ['t10-2','Finance and Banking','Currency and Banking','2027-01-05','1:30–2:45 PM','19 Apr','5 Jan'],
  ['t10-3','Finance and Banking','Commercial Banks','2027-01-06','9:45–10:45 PM','23 Apr','6 Jan'],
  ['t10-4','Finance and Banking','Central Bank','2027-01-09','9:45–10:45 PM','26 Apr','9 Jan'],
  ['t10-5','Finance and Banking','Miscellaneous','2027-01-10','9:45–10:45 PM','1 May','10 Jan']
].map(([id,subject,title,date,time,v,ad])=>({id,subject,title,date,time,v,ad}));


  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function day(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  var shift = Math.round((day(START) - day(FIRST)) / 864e5);
  var topics = RAW.map(function (t) { var d = day(t.date); d.setDate(d.getDate() + shift); t.date = iso(d); return t; });
  window.EU_START = START;
  window.EU_TOPICS = topics;
  window.EU_today = function () { return iso(new Date()); };
  window.EU_daysBetween = function (a, b) { return Math.round((day(b) - day(a)) / 864e5); };
  window.EU_plannerKey = function (userId) { return 'eudaimonia_planner_sb_v1_' + userId; };
  /* Saved progress of one member. Old saved copies get the new dates once; done marks and added topics stay. */
  window.EU_plannerState = function (userId) {
    var state = { topics: topics.map(function (t) { return Object.assign({}, t); }), trashed: {}, rev: {}, exams: [], hoursLogs: [], updatedAt: 0, schedule: START };
    try {
      var raw = JSON.parse(localStorage.getItem(EU_plannerKey(userId)) || 'null');
      if (raw && Array.isArray(raw.topics)) state = Object.assign(state, raw, { schedule: raw.schedule, topics: raw.topics.length >= 134 ? raw.topics : state.topics });
    } catch (e) {}
    if (state.schedule !== START) {
      var dates = {}; topics.forEach(function (t) { dates[t.id] = t.date; });
      state.topics.forEach(function (t) { if (dates[t.id]) t.date = dates[t.id]; });
      state.schedule = START;
    }
    return state;
  };
  /* The target of one day. Today = today's topics + every earlier unfinished one (and those finished today). */
  window.EU_target = function (state, date) {
    var today = EU_today();
    return state.topics.filter(function (t) {
      if (t.date === date) return true;
      if (date !== today || t.date > date) return false;
      var done = state.trashed[t.id];
      return !done || iso(new Date(done)) === today;
    }).sort(function (a, b) { return a.date.localeCompare(b.date); });
  };
})();
