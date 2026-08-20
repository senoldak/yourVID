/**
 * yourVID - Content Coordinator
 * Handles SPA navigation, video initialization, and feature hooks.
 */

(function () {
  console.log('[yourVID] Superpowers Content Script Initialized.');

  function initPlayerFeatures() {
    if (window.yteToolbar) {
      window.yteToolbar.create();
    }

    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');

    if (videoId) {
      if (window.yteSponsorBlock) window.yteSponsorBlock.fetchSegments(videoId);
      if (window.yteDislikes) window.yteDislikes.checkAndFetch();
    }

    if (window.yteZenMode) window.yteZenMode.checkShortsRedirect();
    if (window.yteFilters) window.yteFilters.applyFilters();
  }

  // Keyboard Shortcuts Listener
  window.addEventListener('keydown', (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
      return;
    }

    // Alt + A: Set Loop Point A
    if (e.altKey && (e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      if (window.yteCapture) window.yteCapture.setPointA();
    }

    // Alt + B: Set Loop Point B
    if (e.altKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      if (window.yteCapture) window.yteCapture.setPointB();
    }

    // Alt + L: Toggle Loop
    if (e.altKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      if (window.yteCapture) window.yteCapture.toggleLoop();
    }

    // Alt + S: Take Screenshot
    if (e.altKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      if (window.yteCapture) window.yteCapture.takeScreenshot(false, false);
    }

    // Alt + Z: Toggle Zen Mode
    if (e.altKey && (e.key === 'n' || e.key === 'N')) { e.preventDefault(); if (window.yteNotes) window.yteNotes.togglePanel(); } if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
      e.preventDefault();
      if (window.yteZenMode) window.yteZenMode.toggleZen();
    }
  });

  function scheduleCheck() {
    initPlayerFeatures();
    setTimeout(initPlayerFeatures, 400);
    setTimeout(initPlayerFeatures, 1000);
    setTimeout(initPlayerFeatures, 2500);
  }

  window.addEventListener('yt-navigate-finish', scheduleCheck);
  window.addEventListener('spfdone', scheduleCheck);
  window.addEventListener('load', scheduleCheck);

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    scheduleCheck();
  } else {
    document.addEventListener('DOMContentLoaded', scheduleCheck);
  }

  let checkDebounce = null;
  const observer = new MutationObserver(() => {
    if (location.pathname === '/watch' || location.pathname.startsWith('/live')) {
      if (!document.querySelector('.yte-toolbar-container')) {
        clearTimeout(checkDebounce);
        checkDebounce = setTimeout(initPlayerFeatures, 200);
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
})();