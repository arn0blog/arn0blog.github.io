/* Keep the top menu bar following the page: fixed bar, backdrop once scrolled,
   hides while scrolling down and comes back as soon as the user scrolls up. */
(function () {
  var head = document.querySelector('.site-head');
  if (!head) return;

  var queued = false;
  var lastY = window.scrollY || window.pageYOffset || 0;
  /* small dead zone so trackpad jitter cannot flip the bar on and off */
  var DELTA = 6;
  /* near the top the bar is always shown */
  var TOP_ZONE = 96;
  /* anchor jumps keep the bar visible long enough to read the landing offset */
  var HOLD_MS = 1600;
  var holdUntil = 0;

  /* the bar is taller than the --head-h design token once padding is added,
     so publish its real height for anchor scroll offsets */
  function publishHeight() {
    var h = Math.round(head.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--head-real-h', h + 'px');
  }

  function sync() {
    var y = window.scrollY || window.pageYOffset || 0;
    /* a small threshold keeps the bar clean while it still sits over the hero */
    var stuck = y > 24;
    head.classList.toggle('is-stuck', stuck);

    var delta = y - lastY;
    lastY = y;

    if (y <= TOP_ZONE || Date.now() < holdUntil) {
      head.classList.remove('is-hidden');
    } else if (delta > DELTA && stuck) {
      head.classList.add('is-hidden');
    } else if (delta < -DELTA) {
      head.classList.remove('is-hidden');
    }
    queued = false;
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }

  function onResize() {
    publishHeight();
    onScroll();
  }

  /* keep the bar on screen while an in-page jump is running */
  function hold() {
    holdUntil = Date.now() + HOLD_MS;
    head.classList.remove('is-hidden');
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('a[href^="#"]') || t.closest('[data-hero-scroll]')) hold();
  });
  /* keyboard users must never lose the bar they are tabbing through */
  document.addEventListener('focusin', function (e) {
    if (head.contains(e.target)) hold();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') hold();
  }, true);
  window.addEventListener('hashchange', hold);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('load', publishHeight, { passive: true });
  publishHeight();
  sync();
})();
