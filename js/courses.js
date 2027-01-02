/* Course cards and package cards, shared by the home, courses and packages pages. */
window.EU_courseCards = function (box, list) {
  box.textContent = list.length ? '' : 'Courses are coming soon.';
  list.forEach(function (c) {
    var a = EU_el('a', 'co-card'); a.href = EU.root + 'course.html?id=' + encodeURIComponent(c.id);
    var img = EU_el('img'); img.alt = ''; if (/^(data:image\/|https:\/\/)/.test(c.cover || '')) img.src = c.cover;
    var tag = c.free ? 'Free' : EU.ownsCourse(c) ? 'Enrolled' : 'Paid';
    a.append(img, EU_el('span', 'co-tag', tag), EU_el('h3', '', c.title), EU_el('p', '', c.summary || ''), EU_el('small', '', c.lessons.length + ' lessons' + (c.level ? ' · ' + c.level : '')));
    box.appendChild(a);
  });
};
window.EU_planCards = function (box) {
  var plans = EU.plans(); box.textContent = plans.length ? '' : 'Packages are coming soon.';
  plans.forEach(function (p) {
    var d = EU_el('div', 'plan-card' + (p.popular ? ' popular' : ''));
    if (p.popular) d.appendChild(EU_el('span', 'co-tag', 'Most popular'));
    var price = EU_el('p', 'plan-price', '৳' + p.price); price.appendChild(EU_el('small', '', ' / ' + p.days + ' days'));
    var ul = EU_el('ul'); String(p.features || '').split('\n').filter(Boolean).forEach(function (f) { ul.appendChild(EU_el('li', '', f)); });
    var b = EU_el('a', 'eu-btn', EU.owned.indexOf(p.id) >= 0 ? 'Active · renew' : 'Buy ' + p.name);
    b.href = EU.root + (EU.user ? 'upgrade.html?plan=' + encodeURIComponent(p.id) : 'login.html?register=1&next=' + encodeURIComponent('upgrade.html?plan=' + p.id));
    d.append(EU_el('h3', '', p.name), price, ul, b); box.appendChild(d);
  });
};
