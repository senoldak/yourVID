/**
 * yourVID - Player Enhancements
 * Frame-by-Frame, Auto-HD quality locker, and smart auto-pause.
 */

class PlayerEnhancements {
  constructor() {
    this.targetQuality = 'hd1080';
    this.autoPauseEnabled = false;
    this.init();
  }

  init() {
    this.bindTabVisibility();
    this.bindFrameKeys();
  }

  stepFrame(direction) {
    const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
    if (!video) return;

    if (!video.paused) {
      video.pause();
    }
    const frameTime = 1 / 30; // ~30 fps standard step
    video.currentTime = Math.max(0, video.currentTime + (direction * frameTime));
  }

  lockQuality(quality) {
    this.targetQuality = quality || 'hd1080';
    const player = document.querySelector('#movie_player');
    if (player && typeof player.setPlaybackQualityRange === 'function') {
      player.setPlaybackQualityRange(this.targetQuality, this.targetQuality);
    }
  }

  bindTabVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (!this.autoPauseEnabled) return;
      const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
      if (!video) return;

      if (document.hidden) {
        if (!video.paused) {
          video.pause();
          this._wasAutoPaused = true;
        }
      } else {
        if (this._wasAutoPaused) {
          video.play();
          this._wasAutoPaused = false;
        }
      }
    });
  }

  bindFrameKeys() {
    window.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
        return;
      }
      // , key -> Frame Backward
      if (e.key === ',') {
        this.stepFrame(-1);
      }
      // . key -> Frame Forward
      if (e.key === '.') {
        this.stepFrame(1);
      }
    });
  }
}

window.ytePlayerEnhancements = new PlayerEnhancements();