// Countdown to your exam date. Add it in Admin panel > Plugins > Load from a .js file.
// Change the date and the name.
var examDate = '2027-06-30';
var name = 'Bank Job Exam';

if (site.page === 'index.html' || site.page === 'planner.html') {
  var left = Math.ceil((new Date(examDate) - new Date()) / 86400000);
  if (left >= 0) site.addNotice(name + ': ' + left + ' days left');
}
