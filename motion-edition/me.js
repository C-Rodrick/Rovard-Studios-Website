/* Rovard Studios — Motion Edition behaviour */
(function () {
  var d = document;
  // scroll reveals
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
  d.querySelectorAll('.rv, .wipe, .mask').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  // hero lines play on load
  requestAnimationFrame(function () { d.querySelectorAll('.stage.home .mask').forEach(function (m) { m.classList.add('in'); }); });

  // pause looping heroes while off-screen
  var st = d.querySelector('.stage.film');
  if (st && io) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { st.classList.toggle('paused', !e.isIntersecting); }); }, { threshold: 0 }).observe(st);
  }

  // header: solid after hero, hide on scroll down
  var hd = d.querySelector('.hd'), last = 0;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    hd.classList.toggle('solid', y > vh - 80);
    hd.classList.toggle('hide', y > last && y > vh * .6);
    last = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // category filters
  var fs = d.querySelectorAll('.filters button');
  fs.forEach(function (b) {
    b.addEventListener('click', function () {
      fs.forEach(function (x) { x.classList.toggle('on', x === b); });
      var c = b.dataset.cat;
      d.querySelectorAll('.card').forEach(function (k) { k.classList.toggle('hidden', c !== 'all' && k.dataset.cat !== c); });
    });
  });

  // slow pointer parallax on stage pattern
  var pat = d.querySelector('.stage .pat');
  if (pat && matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    d.querySelector('.stage').addEventListener('pointermove', function (e) {
      var x = (e.clientX / innerWidth - .5) * 40, y = (e.clientY / innerHeight - .5) * 40;
      pat.style.translate = x + 'px ' + y + 'px';
    });
  }
})();
