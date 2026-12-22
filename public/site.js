// ROVARD STUDIOS, Chris Do edition. One small script: menu, header line, work filter, contact form.
(function () {
  // Every page opens at the top (unless the link points to a section).
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'back_forward') return;   // the Back button keeps its place
  var top = function () { if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
  top();
  window.addEventListener('DOMContentLoaded', top);
  window.addEventListener('load', top);
})();
(function () {
  var hdr = document.querySelector('.hdr');
  var menu = document.querySelector('.menu');
  var nav = document.getElementById('nav');

  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); menu.focus(); }
    });
  }

  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Work filter
  var filters = document.querySelectorAll('.filters button');
  var items = document.querySelectorAll('#grid li');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-k');
      filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      items.forEach(function (li) { li.hidden = !(k === 'all' || li.getAttribute('data-k') === k); });
    });
  });

  // Accordions (Services and FAQ): one open at a time, with a short slide on open and close.
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = 'cubic-bezier(.22, .61, .36, 1)';
  var accordion = function (box, bodySel) {
    if (!box) return;
    var items = box.querySelectorAll('details');
    var bodyOf = function (d) { return d.querySelector(bodySel); };
    var shut = function (d) {
      if (!d.open || d.classList.contains('closing')) return;
      var b = bodyOf(d);
      if (still || !b.animate) { d.open = false; return; }
      var pb = getComputedStyle(b).paddingBottom;
      d.classList.add('closing');
      var a = b.animate([{ height: b.offsetHeight + 'px', paddingBottom: pb, opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { duration: 300, easing: ease });
      a.onfinish = function () { d.open = false; d.classList.remove('closing'); };
    };
    var show = function (d) {
      d.open = true;
      var b = bodyOf(d);
      if (still || !b.animate) return;
      var pb = getComputedStyle(b).paddingBottom;
      b.animate([{ height: '0px', paddingBottom: '0px', opacity: 0, transform: 'translateY(-8px)' }, { height: b.offsetHeight + 'px', paddingBottom: pb, opacity: 1, transform: 'none' }], { duration: 360, easing: ease });
    };
    items.forEach(function (d) {
      d.querySelector('summary').addEventListener('click', function (e) {
        e.preventDefault();
        if (d.open && !d.classList.contains('closing')) { shut(d); return; }
        items.forEach(function (o) { if (o !== d) shut(o); });
        d.classList.remove('closing');
        show(d);
      });
    });
  };
  accordion(document.querySelector('.svcs-list'), '.svcs-b');
  accordion(document.querySelector('.faq'), 'p');

  // "By when?": show a date picker only for "Custom date".
  var when = document.querySelector('[data-when]');
  if (when) {
    var dateBox = document.querySelector('.f-date'), dateIn = dateBox && dateBox.querySelector('input');
    if (dateIn) { var t = new Date(); dateIn.min = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
    var syncWhen = function () { var c = when.value === 'Custom date'; dateBox.hidden = !c; dateIn.required = c; if (c && document.activeElement === when) dateIn.focus(); };
    when.addEventListener('change', syncWhen); syncWhen();
  }

  // Contact form: plain POST works without JavaScript; with it, we stay on the page.
  var form = document.querySelector('.form');
  if (form && window.fetch) {
    var ok = form.querySelector('.form-ok');
    var err = form.querySelector('.form-err');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var v = f.value.trim();
        var invalid = !v || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) || (f.hasAttribute('data-reach') && !/^\S+@\S+\.\S+$/.test(v) && (v.replace(/\D/g, '').length < 7));
        f.setAttribute('aria-invalid', String(invalid));
        if (invalid && !bad) bad = f;
      });
      if (bad) { err.textContent = bad.type === 'date' ? 'Please pick a date, or choose another option.' : 'Please add your name and an email or phone number we can reach you on.'; err.hidden = false; bad.focus(); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      var gs = /script\.google\.com/.test(form.action);
      fetch(form.action, gs ? { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) } : { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!gs && !r.ok) throw new Error(); form.reset(); ok.hidden = false; btn.hidden = true; ok.focus && ok.setAttribute('tabindex', '-1'); ok.focus(); })
        .catch(function () { err.textContent = 'That didn’t send. Please email hello@rovardstudio.com instead.'; err.hidden = false; btn.disabled = false; });
    });
  }
})();
// Flyer wall: open a design full size, close with the X, Escape or a click outside.
(function () {
  var lb = document.getElementById('lb');
  var items = [].slice.call(document.querySelectorAll('.wall-it'));
  if (!lb || !items.length) return;
  var img = lb.querySelector('.lb-img'), cap = lb.querySelector('.lb-cap'), x = lb.querySelector('.lb-x');
  var cur = 0, last = null;
  function show(i) {
    cur = (i + items.length) % items.length;
    var b = items[cur];
    img.src = b.getAttribute('data-full'); img.alt = b.getAttribute('data-cap') || '';
    cap.textContent = (b.getAttribute('data-cap') || '') + '  ·  ' + (cur + 1) + ' / ' + items.length;
  }
  function open(i) { last = items[i]; show(i); lb.hidden = false; document.body.classList.add('lb-open'); x.focus(); }
  function close() { lb.hidden = true; document.body.classList.remove('lb-open'); img.removeAttribute('src'); if (last) last.focus(); }
  items.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
  x.addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-fig')) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'Tab') {
      var f = [x, lb.querySelector('.lb-prev'), lb.querySelector('.lb-next')], j = f.indexOf(document.activeElement);
      e.preventDefault(); f[(j + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); sx = null; });
})();

// Hero strip: on hover, ease down to a slow drift instead of stopping, so it still feels alive.
(function () {
  document.querySelectorAll('.hstrip, .lmq').forEach(function (s) {
    if (!s.getAnimations) return;
    var t = s.querySelector('.hstrip-t, .lmq-t'); var raf, rate = 1;
    function ease(to) { cancelAnimationFrame(raf); (function step() { var a = t.getAnimations()[0]; if (!a) return; rate += (to - rate) * 0.08; if (Math.abs(to - rate) < 0.01) rate = to; a.playbackRate = rate; if (rate !== to) raf = requestAnimationFrame(step); })(); }
    s.addEventListener('mouseenter', function () { ease(0.25); });
    s.addEventListener('mouseleave', function () { ease(1); });
  });
})();

// Floating "back to top": appears once the visitor has scrolled well down, so they never have to reach the footer.
(function () {
  var b = document.createElement('a');
  b.href = '#top'; b.className = 'fab-top'; b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>';
  document.body.appendChild(b);
  var on = false, tick = false;
  function upd() { tick = false; var s = window.scrollY > window.innerHeight * 1.2; if (s !== on) { on = s; b.classList.toggle('is-on', s); } }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
  b.addEventListener('click', function (e) {
    e.preventDefault();
    var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
    var t = document.getElementById('top') || document.body; if (t.focus) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });
})();

// Floating WhatsApp chat button. Set WA to the business number in international format, digits only (e.g. 2376XXXXXXXX).
(function () {
  var WA = '237677088703';
  if (!WA) return;
  var a = document.createElement('a');
  var MSG = 'Hello Rovard Studios, I would like to start a project.\n\nMy name: \nBusiness or brand: \nWhat I need (logo, flyer, website, video...): \nBy when: \nA few details about the project: ';
  var href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(MSG);
  a.href = href;
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (l) { l.href = href; });
  a.className = 'fab-wa'; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Chat with us on WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.7 5.8 5.1 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5l-.6-.4z"/></svg><span>Chat with us</span>';
  document.body.appendChild(a);
  document.documentElement.classList.add('has-wa');
})();

// Work filter: a dropdown that shows one service group (or all). Links to #s-<group> also set it.
(function () {
  var f = document.querySelector('[data-svc-filter]'); if (!f) return;
  var secs = [].slice.call(document.querySelectorAll('section.svc'));
  function apply(k, scroll) {
    f.value = k;
    secs.forEach(function (s) { s.hidden = !!k && s.id !== 's-' + k; });
    if (scroll) { var top = f.closest('.svc-filter').getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > top || scroll === 'force') window.scrollTo({ top: top, behavior: 'auto' }); }
  }
  f.addEventListener('change', function () { apply(f.value, true); if (history.replaceState) history.replaceState(null, '', f.value ? '#s-' + f.value : location.pathname + location.search); });
  function fromHash(force) { var m = /^#s-([a-z0-9-]+)$/.exec(location.hash); if (m && document.getElementById('s-' + m[1])) { apply(m[1], false); if (force) document.getElementById('s-' + m[1]).scrollIntoView(); } }
  window.addEventListener('hashchange', function () { fromHash(true); });
  fromHash(false);
})();

// Showreel: pause/play button; stays paused for people who prefer reduced motion.
(function () {
  var v = document.querySelector('.reel-v'), b = document.querySelector('.reel-btn'); if (!v || !b) return;
  var label = b.querySelector('.sr');
  function set(paused) { b.setAttribute('aria-pressed', paused ? 'true' : 'false'); label.textContent = paused ? 'Play film' : 'Pause film'; }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); set(true); }
  b.addEventListener('click', function () { if (v.paused) { v.play(); set(false); } else { v.pause(); set(true); } });
})();

// Brand film: sound toggle (starts muted so it can autoplay).
(function () {
  var v = document.querySelector('.reel-v'), b = document.querySelector('.reel-snd'); if (!v || !b) return;
  var t = b.querySelector('.reel-snd-t');
  b.addEventListener('click', function () {
    v.muted = !v.muted;
    if (!v.muted) { if (v.paused) v.play(); var pb = document.querySelector('.reel-btn'); if (pb) { pb.setAttribute('aria-pressed', 'false'); pb.querySelector('.sr').textContent = 'Pause film'; } }
    b.setAttribute('aria-pressed', v.muted ? 'false' : 'true'); t.textContent = v.muted ? 'Sound on' : 'Sound off';
  });
})();

// Services: on phones start with every item closed, so the list stays short.
(function () {
  if (!window.matchMedia('(max-width: 759px)').matches) return;
  document.querySelectorAll('.svcs-list details[open]').forEach(function (d) { d.removeAttribute('open'); });
})();

// Team bios on phones: "See more" / "See less".
(function () {
  document.querySelectorAll('.tcard-tog').forEach(function (b) {
    var m = document.getElementById(b.getAttribute('aria-controls')); if (!m) return;
    b.addEventListener('click', function () {
      var open = m.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'See less' : 'See more';
      if (!open) b.closest('.tcard').scrollIntoView({ block: 'nearest' });
    });
  });
})();

// Case pages on phones: Problem shows, Approach + Result open with "See more".
(function () {
  document.querySelectorAll('.par-tog').forEach(function (b) {
    var d = document.getElementById(b.getAttribute('aria-controls')); if (!d) return;
    b.addEventListener('click', function () {
      var open = d.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'See less' : 'See more';
    });
  });
})();
