/* Moves elements with data-speed while scrolling. Higher number = stronger effect. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = Array.from(document.querySelectorAll('[data-speed]')), waiting = false;
  function draw() {
    waiting = false;
    items.forEach(function (el) {
      var box = el.closest('.eu-par-box').getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      var speed = +el.dataset.speed, max = box.height * 0.2;
      var y = el.dataset.from === 'top'
        ? -box.top * speed
        : Math.max(-max, Math.min(max, (box.top + box.height / 2 - innerHeight / 2) * -speed));
      var x = el.dataset.part ? Math.max(0, -box.top) * +el.dataset.part : 0;
      el.style.transform = 'translate3d(' + x + 'px,' + (el.dataset.part ? 0 : y) + 'px,0)';
    });
  }
  function ask() { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();
})();
