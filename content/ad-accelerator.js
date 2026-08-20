/**
 * yourVID - Ad Accelerator & Auto-Skipper
 * Accelerates ad video 16x and mutes audio, then clicks skip instantly.
 */

class AdAccelerator {
  constructor() {
    this.enabled = true;
    this.interval = null;
    this.originalPlaybackRate = 1.0;
    this.isAdHandling = false;

    this.init();
  }

  init() {
    this.startWatch();
  }

  startWatch() {
    clearInterval(this.interval);
    this.interval = setInterval(() => {
      if (!this.enabled) return;

      const player = document.querySelector('#movie_player') || document.querySelector('.html5-video-player');
      const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
      if (!player || !video) return;

      const isAdShowing = player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting') || document.querySelector('.video-ads.ytp-ad-module')?.childElementCount > 0;

      if (isAdShowing) {
        if (!this.isAdHandling) {
          this.isAdHandling = true;
          this.originalPlaybackRate = video.playbackRate || 1.0;
        }
        // Accelerate ad to max possible speed and mute
        video.playbackRate = 16.0;
        video.muted = true;

        // Try clicking skip button
        const skipBtn = 
          document.querySelector('.ytp-ad-skip-button') ||
          document.querySelector('.ytp-skip-ad-button') ||
          document.querySelector('.ytp-ad-skip-button-modern');
        
        if (skipBtn) {
          skipBtn.click();
        }
      } else {
        if (this.isAdHandling) {
          this.isAdHandling = false;
          video.playbackRate = this.originalPlaybackRate || 1.0;
          video.muted = false;
        }
      }
    }, 250);
  }
}

window.yteAdAccelerator = new AdAccelerator();