/**
 * yourVID - Zen / Distraction-Free Mode & Shorts Converter
 */

class ZenModeController {
  constructor() {
    this.zenActive = false;
    this.convertShortsEnabled = true;

    this.init();
  }

  init() {
    this.checkShortsRedirect();
  }

  checkShortsRedirect() {
    if (this.convertShortsEnabled && location.pathname.startsWith('/shorts/')) {
      const videoId = location.pathname.split('/shorts/')[1]?.split('?')[0];
      if (videoId) {
        window.location.replace(`https://www.youtube.com/watch?v=${videoId}`);
      }
    }
  }

  toggleZen(active) {
    this.zenActive = typeof active === 'boolean' ? active : !this.zenActive;
    document.body.classList.toggle('yte-zen-active', this.zenActive);
    return this.zenActive;
  }
}

window.yteZenMode = new ZenModeController();