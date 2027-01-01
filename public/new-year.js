/* A fresh, silent celebration on page entry. No cookies or visit suppression. */
(function () {
  'use strict';
  const body = document.body;
  const start = Date.parse(body.dataset.seasonStart);
  const end = Date.parse(body.dataset.seasonEnd);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 3.4;
  let canvas = null;
  let frameId = 0;
  let expiryId = 0;
  let played = false;
  let width = 0;
  let height = 0;
  let context = null;

  function active() {
    const now = Date.now();
    return Number.isFinite(start) && Number.isFinite(end) && now >= start && now < end;
  }
  function stop() {
    if (frameId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frameId);
    frameId = 0;
    window.removeEventListener('resize', resize);
    if (canvas) canvas.remove();
    canvas = null;
    context = null;
  }
  function syncSeason() {
    if (active()) return true;
    body.removeAttribute('data-seasonal');
    stop();
    return false;
  }
  function scheduleExpiry() {
    clearTimeout(expiryId);
    if (!syncSeason()) return;
    expiryId = setTimeout(() => {
      if (syncSeason()) scheduleExpiry();
    }, Math.min(end - Date.now(), 86400000));
  }
  function resize() {
    if (!canvas || !context) return;
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 1 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function celebrate() {
    if (!syncSeason() || document.hidden || played) return;
    played = true;
    if (reduced.matches || typeof requestAnimationFrame !== 'function') return;
    stop();
    canvas = document.createElement('canvas');
    canvas.id = 'new-year-confetti';
    canvas.className = 'new-year-confetti';
    canvas.setAttribute('aria-hidden', 'true');
    try { context = canvas.getContext('2d'); } catch { context = null; }
    if (!context) { stop(); return; }
    body.appendChild(canvas);
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const colours = ['#162DAF', '#F5CC00', '#FFFFFF', '#C9D0E5'];
    const count = width < 700 ? 72 : 120;
    const pieces = Array.from({ length: count }, (_, i) => ({
      left: i % 2 === 0,
      origin: .04 + Math.random() * .08,
      speed: .14 + Math.random() * .3,
      lift: .8 + Math.random() * .55,
      delay: Math.random() * .12,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * 10,
      size: 5 + Math.random() * 5,
      colour: colours[i % colours.length]
    }));
    const began = performance.now();
    function draw(timestamp) {
      if (!canvas || !context || !active() || reduced.matches || document.hidden) { syncSeason(); stop(); return; }
      const elapsed = Math.max(0, (timestamp - began) / 1000);
      if (elapsed >= duration) { stop(); return; }
      context.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        const t = elapsed - piece.delay;
        if (t < 0) continue;
        const travel = piece.origin + piece.speed * t;
        const x = width * (piece.left ? travel : 1 - travel) + Math.sin(t * 8 + piece.rotation) * 10;
        const y = height * (.74 - piece.lift * t + .525 * t * t);
        context.save();
        context.globalAlpha = Math.min(1, Math.max(0, (duration - elapsed) / 1.1));
        context.translate(x, y);
        context.rotate(piece.rotation + piece.spin * t);
        context.scale(1, .25 + .75 * Math.abs(Math.cos(t * 9 + piece.rotation)));
        context.fillStyle = piece.colour;
        context.fillRect(-piece.size / 2, -piece.size, piece.size, piece.size * 1.7);
        context.restore();
      }
      frameId = requestAnimationFrame(draw);
    }
    frameId = requestAnimationFrame(draw);
  }

  scheduleExpiry();
  celebrate();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else { syncSeason(); if (!played) celebrate(); }
  });
  reduced.addEventListener('change', () => { if (reduced.matches) stop(); });
  window.addEventListener('pagehide', () => { stop(); clearTimeout(expiryId); });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { played = false; scheduleExpiry(); celebrate(); }
  });
})();
