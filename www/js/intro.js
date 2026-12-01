/* ============================================================
   FILE:   www/js/intro.js
   Purpose: Drive the one-time opening overlay and reveal the
            existing application. Presentation only — it never
            touches parse/solve/scan or any calculator state.
   ============================================================ */
(function () {
  'use strict';

  var overlay = document.getElementById('intro');
  if (!overlay) return;

  var SEEN_KEY = 'linearsolve.intro.seen';
  var REVEAL_AT_MS = 4100; // brief hold after the last beat, then the dissolve
  var DISSOLVE_MS = 550;   // ~4.65s end to end

  var seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* storage may be unavailable */ }

  var reduced = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var finished = false;
  var revealTimer = null;

  function markSeen() {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }
  }

  function removeOverlay() {
    overlay.classList.add('intro--gone');
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (revealTimer) clearTimeout(revealTimer);
    window.removeEventListener('pointerdown', onSkip, true);
    window.removeEventListener('keydown', onKeyDown, true);

    document.body.classList.remove('intro-active');
    document.body.classList.add('intro-done');
    overlay.classList.add('intro--leaving');
    markSeen();
    setTimeout(removeOverlay, DISSOLVE_MS);
  }

  function onSkip() { finish(); }
  function onKeyDown(event) {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') finish();
  }

  // Reduced motion, or a repeat visit in the same tab: no intro, no waiting.
  if (reduced || seen) {
    document.body.classList.remove('intro-active');
    document.body.classList.add('intro-done');
    removeOverlay();
    markSeen();
    return;
  }

  document.body.classList.add('intro-active');
  revealTimer = setTimeout(finish, REVEAL_AT_MS);
  window.addEventListener('pointerdown', onSkip, true);
  window.addEventListener('keydown', onKeyDown, true);
})();
