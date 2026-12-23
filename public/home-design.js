/* Content is visible without animation or JavaScript. Each reveal plays once. */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !Element.prototype.animate) return;
  const running = new Set();
  function reveal(element, distance) {
    if (reduced.matches || document.hidden) return;
    const animation = element.animate([
      { opacity: .55, transform: 'translateY(' + distance + 'px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 650, easing: 'cubic-bezier(.22,.61,.36,1)' });
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
  }
  const title = document.querySelector('#hero-title');
  if (title) reveal(title, 10);
  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        reveal(entry.target, 16);
      });
    }, { threshold: .08 });
    document.querySelectorAll('.home-refined .preview-card').forEach(el => observer.observe(el));
  }
  function stop() {
    running.forEach(animation => animation.cancel());
    running.clear();
    if (observer) observer.disconnect();
  }
  reduced.addEventListener('change', stop);
  window.addEventListener('pagehide', stop, { once: true });
})();
