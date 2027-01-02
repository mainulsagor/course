/* Math questions are generated, so every exam is new and the answer is computed.
   Keys are the planner topic names. Each generator: (r) -> [question, right, [3 wrong], explanation]. */
(function () {
  function int(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function num(v) { return String(Math.round(v * 100) / 100); }
  function frac(n, d) { var g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; }
  /* numeric question: wrong answers are near the right one and never equal to it */
  function N(r, q, ans, why, unit) {
    unit = unit || '';
    var right = num(ans), wrong = [], step = Math.abs(ans) >= 100 ? Math.max(5, Math.round(Math.abs(ans) / 20)) : Math.abs(ans) >= 10 ? 2 : 1;
    for (var i = 0; wrong.length < 3 && i < 100; i++) {
      var w = ans + (r() < 0.5 && ans - 4 * step > 0 ? -1 : 1) * step * int(r, 1, 4), s = num(w);
      if (s !== right && wrong.indexOf(s) < 0) wrong.push(s);
    }
    return [q, right + unit, wrong.map(function (s) { return s + unit; }), why];
  }
  function T(q, right, wrong, why) { return [q, right, wrong, why]; }

  var M = window.EU_MATH = {};
  M['Number Properties'] = function (r) {
    if (r() < 0.5) { var n = int(r, 10, 40); return N(r, 'প্রথম ' + n + 'টি স্বাভাবিক সংখ্যার যোগফল কত?', n * (n + 1) / 2, 'n(n+1)/2 = ' + n + '×' + (n + 1) + '/2'); }
    var a = int(r, 2, 5), b = int(r, 2, 4), c = int(r, 1, 3), x = Math.pow(2, a) * Math.pow(3, b) * Math.pow(5, c);
    return N(r, x + ' সংখ্যাটির মোট ভাজক (divisor) কয়টি?', (a + 1) * (b + 1) * (c + 1), x + ' = 2^' + a + ' × 3^' + b + ' × 5^' + c + '; ভাজক = (' + a + '+1)(' + b + '+1)(' + c + '+1)');
  };
  M['Fraction'] = function (r) {
    var b = pick(r, [3, 4, 5]), d = pick(r, [7, 8, 11]), a = int(r, 1, b - 1), c = int(r, 1, d - 1), n = a * d + c * b, m = b * d, right = frac(n, m);
    var wrong = [frac(a + c, b + d), frac(n + 1, m), frac(n, m + b), frac(n + 2, m), frac(n + 3, m)].filter(function (v, i, l) { return v !== right && l.indexOf(v) === i; }).slice(0, 3);
    return T(a + '/' + b + ' + ' + c + '/' + d + ' = ?', right, wrong, 'লসাগু ' + m + ' নিয়ে: (' + a * d + ' + ' + c * b + ')/' + m);
  };
  M['Average'] = function (r) { var n = int(r, 5, 12), avg = int(r, 20, 60), x = avg + int(r, 1, 5) * (n + 1); return N(r, n + 'টি সংখ্যার গড় ' + avg + '। আরেকটি সংখ্যা ' + x + ' যোগ হলে নতুন গড় কত?', (n * avg + x) / (n + 1), '(' + n + '×' + avg + ' + ' + x + ') / ' + (n + 1)); };
  M['LCM and HCF'] = function (r) {
    var h = int(r, 3, 15), p = pick(r, [[2, 3], [3, 4], [4, 5], [3, 5], [5, 7], [2, 7]]), a = h * p[0], b = h * p[1];
    if (r() < 0.5) return N(r, a + ' ও ' + b + ' এর ল.সা.গু কত?', h * p[0] * p[1], 'গ.সা.গু ' + h + '; ল.সা.গু = ' + a + '×' + b + '/' + h);
    return N(r, a + ' ও ' + b + ' এর গ.সা.গু কত?', h, a + ' = ' + h + '×' + p[0] + ', ' + b + ' = ' + h + '×' + p[1]);
  };
  M['Percentage'] = function (r) {
    var p = pick(r, [10, 20, 25, 50]);
    if (r() < 0.5) { var x = int(r, 4, 40) * 20; return N(r, x + ' এর ' + p + '% কত?', x * p / 100, x + ' × ' + p + '/100'); }
    return N(r, 'চালের দাম ' + p + '% বাড়লে ব্যবহার শতকরা কত কমালে খরচ একই থাকবে?', p * 100 / (100 + p), p + '/(100+' + p + ') × 100', '%');
  };
  M['Profit and Loss'] = function (r) { var cp = int(r, 2, 30) * 100, p = pick(r, [5, 10, 15, 20, 25]); if (r() < 0.5) return N(r, cp + ' টাকায় কেনা পণ্য ' + p + '% লাভে বিক্রয়মূল্য কত?', cp * (100 + p) / 100, cp + ' × ' + (100 + p) + '/100', ' টাকা'); return N(r, 'একটি পণ্য ' + cp * (100 - p) / 100 + ' টাকায় বিক্রি করায় ' + p + '% ক্ষতি হলো। ক্রয়মূল্য কত?', cp, 'SP × 100/' + (100 - p), ' টাকা'); };
  M['Simple and Compound Interest'] = function (r) { var P = int(r, 2, 20) * 1000, R = pick(r, [5, 8, 10, 12]); if (r() < 0.5) { var t = int(r, 2, 5); return N(r, P + ' টাকার ' + R + '% হারে ' + t + ' বছরের সরল সুদ কত?', P * R * t / 100, 'I = Prn = ' + P + '×' + R + '%×' + t, ' টাকা'); } return N(r, P + ' টাকার ' + R + '% হারে ২ বছরের চক্রবৃদ্ধি সুদ কত?', P * Math.pow(1 + R / 100, 2) - P, 'P(1+r)² − P', ' টাকা'); };
  M['Ratio and Proportion'] = function (r) { var a = int(r, 2, 5), b = a + int(r, 1, 4), k = int(r, 5, 30); return N(r, (a + b) * k + ' টাকা ' + a + ':' + b + ' অনুপাতে ভাগ করলে বড় অংশ কত?', b * k, 'বড় অংশ = ' + (a + b) * k + ' × ' + b + '/' + (a + b), ' টাকা'); };
  M['Mixture and Alligation'] = function (r) { var a = int(r, 3, 7), b = int(r, 1, 2), k = int(r, 3, 8), add = int(r, 1, 5) * b; var milk = a * k, water = b * k; return N(r, (milk + water) + ' লিটার মিশ্রণে দুধ:পানি = ' + a + ':' + b + '। আরও ' + add + ' লিটার পানি মেশালে পানির শতকরা হার কত?', (water + add) * 100 / (milk + water + add), 'পানি = ' + water + '+' + add + ', মোট = ' + (milk + water + add), '%'); };
  M['Unitary Method'] = function (r) { var m = int(r, 4, 12), k = int(r, 2, 4), d = int(r, 3, 10) * k; return N(r, m + ' জন লোক একটি কাজ ' + d + ' দিনে করে। ' + m * k + ' জন লোক কত দিনে করবে?', d / k, m + '×' + d + ' / ' + m * k, ' দিন'); };
  M['Pipe and Cistern'] = function (r) { var p = pick(r, [[10, 15], [12, 24], [20, 30], [15, 30], [6, 12], [30, 45]]); return N(r, 'দুটি নল আলাদাভাবে একটি চৌবাচ্চা ' + p[0] + ' ও ' + p[1] + ' মিনিটে ভরে। একসাথে খুললে কত মিনিট লাগবে?', p[0] * p[1] / (p[0] + p[1]), '(' + p[0] + '×' + p[1] + ')/(' + p[0] + '+' + p[1] + ')', ' মিনিট'); };
  M['Speed, Time and Distance'] = function (r) { var s = int(r, 6, 18) * 5, t = int(r, 2, 6); return r() < 0.5 ? N(r, 'ঘণ্টায় ' + s + ' কিমি বেগে ' + t + ' ঘণ্টায় কত দূরত্ব যাবে?', s * t, 'দূরত্ব = বেগ × সময়', ' কিমি') : N(r, 'ঘণ্টায় ' + s + ' কিমি = সেকেন্ডে কত মিটার?', s * 5 / 18, s + ' × 5/18', ' মি./সে.'); };
  M['Train and Speed'] = function (r) { var v = int(r, 2, 6) * 5, t = int(r, 8, 20), len = int(r, 2, t - 3) * v, kmh = v * 18 / 5; return N(r, len + ' মিটার লম্বা ট্রেন ঘণ্টায় ' + kmh + ' কিমি বেগে ' + (v * t - len) + ' মিটার লম্বা সেতু কত সেকেন্ডে পার হবে?', t, 'সময় = (ট্রেন + সেতু) / ' + v + ' মি./সে.', ' সেকেন্ড'); };
  M['Boat and Stream'] = function (r) { var c = int(r, 1, 5), b = c + int(r, 4, 12); return r() < 0.5 ? N(r, 'স্রোতের অনুকূলে নৌকার বেগ ' + (b + c) + ' ও প্রতিকূলে ' + (b - c) + ' কিমি/ঘণ্টা। স্রোতের বেগ কত?', c, '(অনুকূল − প্রতিকূল)/2', ' কিমি/ঘণ্টা') : N(r, 'স্থির পানিতে নৌকার বেগ ' + b + ' এবং স্রোতের বেগ ' + c + ' কিমি/ঘণ্টা। ভাটিতে ' + (b + c) * 3 + ' কিমি যেতে কত ঘণ্টা?', 3, 'ভাটিতে বেগ = ' + (b + c), ' ঘণ্টা'); };
  M['Age'] = function (r) { var s = int(r, 6, 20), k = int(r, 3, 5), n = int(r, 3, 10); return N(r, 'বর্তমানে পিতার বয়স পুত্রের বয়সের ' + k + ' গুণ। পুত্রের বয়স ' + s + ' বছর হলে ' + n + ' বছর পর দুজনের বয়সের সমষ্টি কত?', k * s + s + 2 * n, '(' + k * s + '+' + n + ') + (' + s + '+' + n + ')', ' বছর'); };
  M['Partnership'] = function (r) { var a = int(r, 2, 5), b = a + int(r, 1, 3), k = int(r, 2, 9) * 100; return N(r, 'A ' + a * 1000 + ' টাকা ও B ' + b * 1000 + ' টাকা একই সময়ের জন্য বিনিয়োগ করল। মোট লাভ ' + (a + b) * k + ' টাকা হলে A পাবে কত?', a * k, 'লাভ ভাগ হবে ' + a + ':' + b, ' টাকা'); };
  M['Algebra'] = function (r) { var s = int(r, 3, 12); return r() < 0.5 ? N(r, 'x + 1/x = ' + s + ' হলে x² + 1/x² = ?', s * s - 2, '(x+1/x)² − 2') : N(r, 'x + 1/x = ' + s + ' হলে x³ + 1/x³ = ?', s * s * s - 3 * s, '(x+1/x)³ − 3(x+1/x)'); };
  M['Set, Function and Venn Diagram'] = function (r) { var both = int(r, 5, 15), a = both + int(r, 10, 30), b = both + int(r, 10, 30), n = int(r, 3, 15), total = a + b - both + n; return N(r, total + ' জন ছাত্রের ' + a + ' জন ফুটবল, ' + b + ' জন ক্রিকেট ও ' + both + ' জন দুটোই খেলে। কতজন কোনোটিই খেলে না?', n, total + ' − (' + a + ' + ' + b + ' − ' + both + ')', ' জন'); };
  M['Equation'] = function (r) { var x = int(r, 2, 15), a = int(r, 3, 9), b = int(r, 1, 20); return N(r, a + 'x + ' + b + ' = ' + (a * x + b) + ' হলে x = ?', x, 'x = (' + (a * x + b) + ' − ' + b + ')/' + a); };
  M['Inequality'] = function (r) { var x = int(r, 2, 15), a = int(r, 2, 6), b = int(r, 1, 10); return T(a + 'x − ' + b + ' > ' + (a * x - b) + ' অসমতার সমাধান কোনটি?', 'x > ' + x, ['x < ' + x, 'x > ' + (x + b), 'x < ' + (x + b)], a + 'x > ' + a * x + ', তাই x > ' + x); };
  M['Exponent and Logarithm'] = function (r) { var b = pick(r, [2, 3, 5]), n = int(r, 2, 5), m = int(r, 1, 3); return r() < 0.5 ? N(r, 'log_' + b + ' (' + Math.pow(b, n) + ') = ?', n, Math.pow(b, n) + ' = ' + b + '^' + n) : N(r, b + '^' + (n + m) + ' ÷ ' + b + '^' + m + ' = ?', Math.pow(b, n), b + '^(' + (n + m) + '−' + m + ')'); };
  M['Series'] = function (r) { var a = int(r, 2, 15), d = int(r, 2, 9); if (r() < 0.5) { var n = int(r, 10, 25); return N(r, a + ', ' + (a + d) + ', ' + (a + 2 * d) + ' ... ধারার ' + n + '-তম পদ কত?', a + (n - 1) * d, 'a + (n−1)d'); } var q = pick(r, [2, 3]); return N(r, a + ', ' + a * q + ', ' + a * q * q + ', ' + a * q * q * q + ', ?', a * Math.pow(q, 4), 'প্রতি পদ আগেরটির ' + q + ' গুণ'); };
  M['Permutation and Combination'] = function (r) { var n = int(r, 5, 9), k = int(r, 2, 3), p = 1, f = 1; for (var i = 0; i < k; i++) { p *= n - i; f *= i + 1; } return r() < 0.5 ? N(r, n + ' জন থেকে ' + k + ' জনের কমিটি কতভাবে করা যায়?', p / f, n + 'C' + k) : N(r, n + ' জন থেকে ' + k + 'টি ভিন্ন পদে কতভাবে বাছাই করা যায়?', p, n + 'P' + k); };
  M['Probability'] = function (r) { var s = int(r, 4, 10), ways = 6 - Math.abs(s - 7), right = frac(ways, 36); return T('দুটি ছক্কা একবার নিক্ষেপ করলে যোগফল ' + s + ' হওয়ার সম্ভাবনা কত?', right, [frac(ways + 1, 36), frac(ways + 2, 36), frac(ways + 7, 36)], 'অনুকূল ফল ' + ways + ', মোট 36'); };
  M['Line, Angle and Triangle'] = function (r) { var a = int(r, 30, 80), b = int(r, 20, 70); return N(r, 'ত্রিভুজের দুটি কোণ ' + a + '° ও ' + b + '° হলে তৃতীয় কোণ কত?', 180 - a - b, '180° − (' + a + '° + ' + b + '°)', '°'); };
  M['Quadrilateral'] = function (r) { var w = int(r, 4, 15), l = w + int(r, 2, 10); return r() < 0.5 ? N(r, 'আয়তক্ষেত্রের দৈর্ঘ্য ' + l + ' মি. ও প্রস্থ ' + w + ' মি. হলে ক্ষেত্রফল কত?', l * w, 'দৈর্ঘ্য × প্রস্থ', ' বর্গমি.') : N(r, 'রম্বসের কর্ণ দুটি ' + 2 * l + ' ও ' + w + ' সে.মি. হলে ক্ষেত্রফল কত?', l * w, '½ × d₁ × d₂', ' বর্গসে.মি.'); };
  M['Circle'] = function (r) { var x = 7 * int(r, 1, 6); return r() < 0.5 ? N(r, x + ' সে.মি. ব্যাসার্ধের বৃত্তের পরিধি কত? (π = 22/7)', 44 * x / 7, '2πr', ' সে.মি.') : N(r, x + ' সে.মি. ব্যাসার্ধের বৃত্তের ক্ষেত্রফল কত? (π = 22/7)', 22 * x * x / 7, 'πr²', ' বর্গসে.মি.'); };
  M['Solid Geometry and Mensuration'] = function (r) { var a = int(r, 3, 12); return r() < 0.5 ? N(r, a + ' সে.মি. বাহুর ঘনকের আয়তন কত?', a * a * a, 'a³', ' ঘনসে.মি.') : N(r, a + ' সে.মি. বাহুর ঘনকের সমগ্র পৃষ্ঠের ক্ষেত্রফল কত?', 6 * a * a, '6a²', ' বর্গসে.মি.'); };
  M['Trigonometry'] = function (r) {
    var t = pick(r, [['sin 30°', '1/2'], ['cos 60°', '1/2'], ['tan 45°', '1'], ['sin 60°', '√3/2'], ['cos 30°', '√3/2'], ['tan 60°', '√3'], ['tan 30°', '1/√3'], ['sin 45°', '1/√2'], ['sin 90°', '1'], ['cos 90°', '0']]);
    var all = ['0', '1/2', '1', '√3/2', '√3', '1/√3', '1/√2'].filter(function (v) { return v !== t[1]; }), s = int(r, 0, 3);
    return T(t[0] + ' এর মান কত?', t[1], all.slice(s, s + 3), t[0] + ' = ' + t[1]);
  };
  M['Coordinate Geometry'] = function (r) { var t = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), x = int(r, 1, 9), y = int(r, 1, 9); return N(r, '(' + x + ', ' + y + ') ও (' + (x + t[0]) + ', ' + (y + t[1]) + ') বিন্দুর দূরত্ব কত?', t[2], '√(' + t[0] + '² + ' + t[1] + '²)'); };
  M['Matrices'] = function (r) { var a = int(r, 2, 9), b = int(r, 1, 6), c = int(r, 1, 6), d = int(r, 2, 9); return N(r, 'ম্যাট্রিক্স [' + a + ' ' + b + '; ' + c + ' ' + d + '] এর নির্ণায়ক (determinant) কত?', a * d - b * c, 'ad − bc'); };
  M['Math Lecture 40'] = function (r) { var keys = Object.keys(M).filter(function (k) { return k !== 'Math Lecture 40'; }); return M[pick(r, keys)](r); };

  /* Analytical ability uses the same idea. */
  window.EU_ANALYTICAL = function (r) {
    var type = int(r, 0, 2);
    if (type === 0) { var a = int(r, 1, 9), d = int(r, 2, 5), s = [a], i; for (i = 1; i < 5; i++) s.push(s[i - 1] + d * i); return N(r, 'পরের সংখ্যাটি কত? ' + s.join(', ') + ', ?', s[4] + d * 5, 'পার্থক্য ' + d + ' করে বাড়ছে'); }
    if (type === 1) {
      var word = pick(r, ['BANK', 'CASH', 'LOAN', 'BOND', 'GOLD', 'DEBT']), k = int(r, 1, 3);
      var code = function (n) { return word.split('').map(function (ch) { return String.fromCharCode((ch.charCodeAt(0) - 65 + n) % 26 + 65); }).join(''); };
      return T('প্রতিটি অক্ষর ' + k + ' ঘর সামনে সরালে "' + word + '" এর কোড কী?', code(k), [code(k + 1), code(k + 2), code(k + 25)], 'A→' + String.fromCharCode(65 + k));
    }
    var t = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    return N(r, 'এক ব্যক্তি ' + t[0] + ' কিমি উত্তরে গিয়ে ডানে ঘুরে ' + t[1] + ' কিমি গেল। শুরুর স্থান থেকে তার সরল দূরত্ব কত?', t[2], '√(' + t[0] + '² + ' + t[1] + '²)', ' কিমি');
  };
})();
