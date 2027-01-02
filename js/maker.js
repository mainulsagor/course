/* Builds a single-file quiz or text page from what the admin types. */
window.EU_build = function (kind, title, body) {
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var src = JSON.stringify({ kind: kind, body: body }).replace(/</g, '\\u003c');
  var head = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title>' +
    '<style>body{font:18px/1.6 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:20px;color:#1a2233}fieldset{border:1px solid #d5dae4;margin:0 0 16px}legend{font-weight:700}label{display:block;padding:6px}.ok{background:#e7efdc}.no{background:#f6e1e3}button{font:600 17px system-ui;background:#c9a24b;border:0;padding:12px 22px;cursor:pointer}.why{color:#59627a}</style></head><body>' +
    '<script type="application/json" id="eu-src">' + src + '</scr' + 'ipt><h1>' + esc(title) + '</h1>';
  if (kind === 'text') {
    if (!body.length) throw new Error('Add some content to the page.');
    var box = document.createElement('div'); EU_blocks.render(box, body);
    box.querySelectorAll('a').forEach(function (a) { a.setAttribute('href', a.href); a.target = '_blank'; a.rel = 'noopener'; });
    return head.replace('</style>', 'img{max-width:100%}.eu-btn{display:inline-block;background:#c9a24b;color:#10213f;padding:10px 20px;text-decoration:none}</style>') + box.innerHTML + '</body></html>';
  }
  var blocks = body.trim().split(/\n\s*\n/).filter(Boolean);
  if (!blocks.length) throw new Error('Add at least one question.');
  var qs = blocks.map(function (block, i) {
    var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), q = lines.shift(), why = '', opts = [], right = [];
    lines.forEach(function (l) {
      if (l.charAt(0) === '=') why = l.slice(1).trim();
      else if (l.charAt(0) === '*') { right.push(opts.length); opts.push(l.slice(1).trim()); }
      else opts.push(l);
    });
    if (opts.length < 2 || right.length !== 1) throw new Error('Question ' + (i + 1) + ': give at least 2 options and put * before exactly one.');
    return '<fieldset data-a="' + right[0] + '"><legend>' + (i + 1) + '. ' + esc(q) + '</legend>' +
      opts.map(function (o, j) { return '<label><input type="radio" name="q' + i + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') +
      (why ? '<p class="why" hidden>' + esc(why) + '</p>' : '') + '</fieldset>';
  }).join('');
  return head + '<form>' + qs + '<button>Submit</button><h2 id="r"></h2></form><script>' +
    'document.querySelector("form").onsubmit=function(e){e.preventDefault();var s=0,f=document.querySelectorAll("fieldset"),k=[];f.forEach(function(x){var a=+x.dataset.a,p=x.querySelector("input:checked"),l=x.querySelectorAll("label");l[a].className="ok";k.push(p?+p.value:-1);if(p){if(+p.value===a)s++;else l[+p.value].className="no"}var w=x.querySelector(".why");if(w)w.hidden=false;x.disabled=true});' +
    'document.querySelector("button").hidden=true;document.getElementById("r").textContent="Your score: "+s+" of "+f.length;parent.postMessage({eu:"result",score:s,total:f.length,picks:k},"*")}</scr' + 'ipt></body></html>';
};
