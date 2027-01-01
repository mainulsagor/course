/* Flashcard form used by members and the admin. */
window.EU_cardForm = function (box, isPublic, done) {
  var f = document.createElement('form');
  f.innerHTML = '<div class="eu-grid">' +
    [['word','Word',true],['meaning','Meaning',true],['bangla','বাংলা meaning'],['synonym','Synonym'],['antonym','Antonym'],['example','Example sentence']].map(function (x) {
      return '<label>' + x[1] + '<input type="text" name="' + x[0] + '" maxlength="300"' + (x[2] ? ' required' : '') + '></label>';
    }).join('') +
    '<label>Picture (optional)<input type="file" name="image" accept="image/*"></label></div><p><button class="eu-btn">Add flashcard</button></p><p class="eu-ok" role="status"></p>';
  f.onsubmit = async function (e) {
    e.preventDefault(); var msg = f.querySelector('[role=status]'), b = f.querySelector('button'); b.disabled = true; msg.textContent = 'Saving';
    try {
      var c = { is_public: isPublic };
      ['word','meaning','bangla','synonym','antonym','example'].forEach(function (k) { c[k] = f.elements[k].value.trim(); });
      var file = f.elements.image.files[0];
      await EU.addCard(c, file ? await EU.shrinkImage(file) : null);
      f.reset(); msg.textContent = 'Added "' + c.word + '".'; if (done) done();
    } catch (err) { msg.textContent = err.message; }
    b.disabled = false;
  };
  box.appendChild(f);
};
/* list with delete buttons */
window.EU_cardList = async function (box, mineOnlyPublic) {
  var all = (await EU.cards()).filter(function (c) { return mineOnlyPublic ? c.is_public : !c.is_public; });
  box.textContent = all.length ? '' : 'No cards yet.';
  all.forEach(function (c) {
    var row = EU_el('p'), b = EU_el('button', 'eu-small', 'Delete');
    row.append(EU_el('b', '', c.word), document.createTextNode(': ' + c.meaning + (c.image || c.image_path ? ' (with picture) ' : ' ')), b);
    b.onclick = async function () { if (!confirm('Delete "' + c.word + '"?')) return; try { await EU.deleteCard(c); } catch (e) { alert(e.message); } EU_cardList(box, mineOnlyPublic); };
    box.appendChild(row);
  });
};
